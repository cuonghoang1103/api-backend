/**
 * infrastructure-as-code — Chapter 4 — State: the heart and the danger / Chương 4 — State: trái tim và mối nguy
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T14:14. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 4 — State: the heart and the danger|||Chương 4 — State: trái tim và mối nguy",
  description: "State là thứ Terraform tin — mất hay lộ state đều đau.",
  lessons: [
    {
      title: "4.1 — What state is and why Terraform needs it|||4.1 — State là gì và vì sao Terraform cần nó",
      slug: "iac-4-1-state-la-gi",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc state bằng state list/show, tự tay thấy chuyện mất sổ, sửa tay và bí mật nằm dạng rõ trong tệp state.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · What state is</span>
<h2>State is the ledger that ties each line of code to exactly one real object, and losing or leaking it costs you</h2>
<p class="lead">The code already describes the whole infrastructure, so why does Terraform also create <code>terraform.tfstate</code>? After this lesson you can read the ledger with <code>state list</code> and <code>state show</code>, understand the main fields of the file, see for yourself what happens when it is lost or edited by hand, and know where secrets sit inside it.</p>
<div class="callout ok"><p>↪ Covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: state is a JSON file that maps addresses in code to real resources; <code>sensitive</code> only hides values on screen; do not edit it by hand. This lesson does not redo the AWS part. It goes inside: why state is needed, what the file contains, and the ways it breaks.</p></div>
<p><strong>You need:</strong> the <code>iac-lab</code> folder and tools from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, plus <code>jq</code> (a JSON filter), <code>git</code>, and for one section <a href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">gitleaks</a> (a secret scanner). No cloud account. Output was produced with Terraform <strong>1.5.7</strong> (an old release) on the authoring Mac; your IDs, <code>serial</code> numbers and times will differ. Shell commands work on macOS, Linux or WSL2 (Linux inside Windows).</p>

<h3>The land title: why code alone is not enough</h3>
<p>A house drawing says "a two-storey house stands here". It does not say <em>which house on the street</em> is yours. For that you need the land title: which plot, whose. Terraform code is the drawing. State is the title: <code>terraform_data.server["api"]</code> in code <strong>is</strong> the object with ID <code>e3d06aa8-…</code> in the real world.</p>
<p>So every <code>plan</code> looks at <strong>three</strong> things, not two:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Code</span><span class="lz-t">What you want</span><span class="lz-d">Resource blocks in .tf files: addresses and desired values.</span></div>
<div class="lz-step"><span class="lz-k">2 · State</span><span class="lz-t">Which ones are yours</span><span class="lz-d">For each address: the real ID and the attributes recorded last time.</span></div>
<div class="lz-step"><span class="lz-k">3 · Real object</span><span class="lz-t">What it looks like now</span><span class="lz-d">Terraform asks the provider using the exact ID in the ledger (refresh).</span></div>
<div class="lz-step"><span class="lz-k">4 · Plan</span><span class="lz-t">What to do</span><span class="lz-d">The gap between "wanted" and "present" becomes +, ~, -/+, -.</span></div>
</div>
<p>Note step 3: Terraform does <strong>not scan your whole account</strong> to discover what exists. It asks about what is written in the ledger. A server someone created by hand, absent from state, does not exist as far as Terraform is concerned.</p>

<h3>Why not just look things up by name?</h3>
<p>"Just find the server called <code>api</code>?" That does not work. Many object types allow duplicate names (two DNS <code>A</code> records with the same name are normal). Not every provider has tags to mark things with. And when you <em>delete</em> a block from code, there is nothing left to search for. The official docs list four jobs state does:</p>
<table><thead><tr><th>Job</th><th>Meaning</th><th>Without it</th></tr></thead><tbody>
<tr><td>Mapping</td><td>Each address is bound to exactly one real object, and vice versa</td><td>Nobody knows which one to change or delete</td></tr>
<tr><td>Metadata</td><td>Remembers dependencies and which provider manages each object</td><td>A removed block cannot be destroyed in a safe order</td></tr>
<tr><td>Performance</td><td>Caches attributes; large estates can skip the read-back with <code>-refresh=false</code></td><td>Everything must be queried every time</td></tr>
<tr><td>Syncing</td><td>The whole team shares one ledger</td><td>Everyone has a different memory</td></tr>
</tbody></table>
<p>The key rule: <strong>one real object is bound to only one address</strong>. Bind it to two addresses (or two states) and both sides will fight over it. Sharing state in a team is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>.</p>

<h3>Run 1: build a "fake cloud" to see ledger and reality</h3>
<p><code>terraform_data</code> (a built-in resource) only records values in state and creates nothing outside. To get a visible "real object", we make it create a file in <code>cloud/</code> with <code>local-exec</code> (run a command on your machine). Each file plays one server. This is a lab trick; in real life the provider creates the machine.</p>
<p>Create <code>~/iac-lab/state/so/main.tf</code>:</p>
<pre><code class="language-text">variable "sites" {
  type = map(string)
  default = {
    api = "api.labflow.test"
    web = "labflow.test"
  }
}

# Each file in cloud/ plays the part of a real server.
resource "terraform_data" "server" {
  for_each = var.sites
  input    = each.value

  provisioner "local-exec" {
    command = "mkdir -p cloud &amp;&amp; echo &#36;{each.key} &gt; cloud/srv-&#36;{self.id}.txt"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "rm -f cloud/srv-&#36;{self.id}.txt"
  }
}

module "dns" {
  source  = "./modules/dns"
  records = var.sites
}

output "server_ids" {
  value = { for k, s in terraform_data.server : k =&gt; s.id }
}</code></pre>
<p>and <code>~/iac-lab/state/so/modules/dns/main.tf</code> (a module is a reusable group of configuration):</p>
<pre><code class="language-text">variable "records" {
  type = map(string)
}

resource "terraform_data" "record" {
  for_each = var.records
  input    = each.value
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/state/so
terraform init
terraform apply -auto-approve
ls cloud</code></pre>
<div class="out">…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

server_ids = {
  "api" = "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9"
  "web" = "0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a"
}
$ ls cloud
srv-0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a.txt
srv-e3d06aa8-6b48-d9c3-b282-4f5174e00cf9.txt</div>
<p>Four resources in the ledger, two "servers" in the "cloud". The file names carry exactly the IDs Terraform recorded.</p>

<h3>state list and state show: read the ledger without touching it</h3>
<p><code>state list</code> prints every <strong>address</strong> (the full name of a resource in the ledger). <code>state show</code> opens one entry:</p>
<pre><code class="language-bash">terraform state list
terraform state list module.dns
terraform state show 'terraform_data.server["api"]'</code></pre>
<div class="out">$ terraform state list
terraform_data.server["api"]
terraform_data.server["web"]
module.dns.terraform_data.record["api"]
module.dns.terraform_data.record["web"]
$ terraform state list module.dns
module.dns.terraform_data.record["api"]
module.dns.terraform_data.record["web"]
$ terraform state show 'terraform_data.server["api"]'
# terraform_data.server["api"]:
resource "terraform_data" "server" {
    id     = "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9"
    input  = "api.labflow.test"
    output = "api.labflow.test"
}</div>
<p>Read an address from the left: <code>module.dns</code> (which module) · <code>terraform_data</code> (type) · <code>record</code> (your name for it) · <code>["api"]</code> (the <code>for_each</code> key; with <code>count</code> it is a number, like <code>[0]</code>). Always wrap an address in <strong>single quotes</strong>, otherwise the shell eats the brackets and double quotes. PowerShell and cmd on Windows escape differently; see the <code>state show</code> command page.</p>
<p>The reverse direction is common too: you see an object in a dashboard and want to know which code manages it. Use <code>-id</code> (put your own ID):</p>
<div class="out">$ terraform state list -id=e3d06aa8-6b48-d9c3-b282-4f5174e00cf9
terraform_data.server["api"]</div>
<p>No output means no address in <em>this</em> ledger has that ID. Both commands only read and do not modify state. "Read-only" does not mean the printed result is harmless, though: it can contain secrets (see "State holds secrets in plain text"). (<code>state show -json</code> needs Terraform 1.16 or later according to the docs, so it is not run here.)</p>

<h3>Opening the state file: what is inside</h3>
<p>By default the ledger is the file <code>terraform.tfstate</code> in the folder. We <strong>read</strong> it once to remove the mystery:</p>
<pre><code class="language-bash">jq '{version, terraform_version, serial, lineage}' terraform.tfstate
jq '.resources[] | select(.type == "terraform_data" and .name == "server") | {mode, type, name, provider, instances: [.instances[0]]}' terraform.tfstate</code></pre>
<div class="out">$ jq '{version, terraform_version, serial, lineage}' terraform.tfstate
{
  "version": 4,
  "terraform_version": "1.5.7",
  "serial": 2,
  "lineage": "71535920-cf23-c7d9-8732-8d7f67f0bc2c"
}
$ jq '.resources[] | select(.type == "terraform_data" and .name == "server") | {mode, type, name, provider, instances: [.instances[0]]}' terraform.tfstate
{
  "mode": "managed",
  "type": "terraform_data",
  "name": "server",
  "provider": "provider[&#92;"terraform.io/builtin/terraform&#92;"]",
  "instances": [
    {
      "index_key": "api",
      "schema_version": 0,
      "attributes": {
        "id": "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9",
        "input": {
          "value": "api.labflow.test",
          "type": "string"
        },
        "output": {
          "value": "api.labflow.test",
          "type": "string"
        },
        "triggers_replace": null
      },
      "sensitive_attributes": []
    }
  ]
}</div>
<table><thead><tr><th>Field</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>version</code></td><td>Version of the <em>file format</em>, not of your infrastructure</td></tr>
<tr><td><code>serial</code>, <code>lineage</code></td><td>Write counter and ledger identity (next section)</td></tr>
<tr><td><code>mode</code></td><td><code>managed</code> is managed by Terraform; <code>data</code> is read-only</td></tr>
<tr><td><code>type</code>, <code>name</code>, <code>index_key</code></td><td>Together they form the address</td></tr>
<tr><td><code>provider</code></td><td>Which provider handles the resource</td></tr>
<tr><td><code>attributes</code></td><td>Every recorded attribute, above all <code>id</code></td></tr>
<tr><td><code>sensitive_attributes</code></td><td>Which attributes must be hidden when printed</td></tr>
</tbody></table>
<p>The docs are explicit: this format may change between versions. Your scripts should read through commands (<code>terraform output -json</code>, <code>terraform show -json</code>) instead of depending on the raw file layout. We point <code>jq</code> at the file here only to learn.</p>

<h3>serial and lineage: page number and ledger identity</h3>
<p><code>lineage</code> is generated once when the ledger is born, like a code printed on the cover. <code>serial</code> goes up when new content is written, like a page number. Watch them:</p>
<pre><code class="language-bash">jq -c '{serial, lineage}' terraform.tfstate
terraform plan
jq -c '{serial, lineage}' terraform.tfstate
terraform apply -auto-approve -var 'sites={api="api2.labflow.test",web="labflow.test"}'
jq -c '{serial, lineage}' terraform.tfstate
jq -c '{serial, lineage}' terraform.tfstate.backup
terraform apply -auto-approve      <span class="tok-comment"># back to the default value</span></code></pre>
<div class="out">$ jq -c '{serial, lineage}' terraform.tfstate
{"serial":2,"lineage":"71535920-cf23-c7d9-8732-8d7f67f0bc2c"}
$ terraform plan
terraform_data.server["web"]: Refreshing state... [id=0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a]
terraform_data.server["api"]: Refreshing state... [id=e3d06aa8-6b48-d9c3-b282-4f5174e00cf9]
module.dns.terraform_data.record["api"]: Refreshing state... [id=776cd069-d670-55ae-c744-a8c5e85f8abd]
module.dns.terraform_data.record["web"]: Refreshing state... [id=2cf179bc-0288-7853-8028-8980e847e94d]

No changes. Your infrastructure matches the configuration.
…
$ jq -c '{serial, lineage}' terraform.tfstate
{"serial":2,"lineage":"71535920-cf23-c7d9-8732-8d7f67f0bc2c"}
…
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.server["api"] will be updated in-place
  ~ resource "terraform_data" "server" {
        id     = "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9"
      ~ input  = "api.labflow.test" -&gt; "api2.labflow.test"
      ~ output = "api.labflow.test" -&gt; (known after apply)
…
Plan: 0 to add, 2 to change, 0 to destroy.
…
Apply complete! Resources: 0 added, 2 changed, 0 destroyed.

Outputs:

server_ids = {
  "api" = "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9"
  "web" = "0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a"
}
$ jq -c '{serial, lineage}' terraform.tfstate
{"serial":5,"lineage":"71535920-cf23-c7d9-8732-8d7f67f0bc2c"}
$ jq -c '{serial, lineage}' terraform.tfstate.backup
{"serial":2,"lineage":"71535920-cf23-c7d9-8732-8d7f67f0bc2c"}
…</div>
<p>After <code>plan</code> the number is unchanged. After an apply that changes something, <code>serial</code> is higher (not necessarily by one) and <code>lineage</code> is the same. <code>terraform.tfstate.backup</code> is the previous copy: local state gives you <strong>one step back</strong>, not a history.</p>

<h3>Run 2: lose the ledger, then press apply</h3>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">Lesson 2.1</a> showed that without state, plan wants to create everything again. Now take the more dangerous step: <em>really apply</em>. Scenario: a teammate clones your project repo onto another machine. The code is all there; the ledger is on your laptop.</p>
<pre><code class="language-bash">mv terraform.tfstate ../cat-di.tfstate     <span class="tok-comment"># put the ledger aside, do NOT delete it</span>
rm -f terraform.tfstate.backup
terraform state list
terraform plan</code></pre>
<div class="out">$ mv terraform.tfstate ../cat-di.tfstate
$ rm -f terraform.tfstate.backup
$ terraform state list
No state file was found!

State management commands require a state file. Run this command
in a directory where Terraform has been run or use the -state flag
to point the command to a specific state location.
…
Plan: 4 to add, 0 to change, 0 to destroy.
…</div>
<pre><code class="language-bash">terraform apply -auto-approve
ls cloud</code></pre>
<div class="out">…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

server_ids = {
  "api" = "6614ca00-176f-25fb-d160-a01411c58e9b"
  "web" = "503a27ad-e496-085f-792b-545c3587755b"
}
$ ls cloud
srv-0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a.txt
srv-503a27ad-e496-085f-792b-545c3587755b.txt
srv-6614ca00-176f-25fb-d160-a01411c58e9b.txt
srv-e3d06aa8-6b48-d9c3-b282-4f5174e00cf9.txt</div>
<p>Two servers became <strong>four</strong>. Not one warning: to Terraform this is the very first build. Put the old ledger back:</p>
<pre><code class="language-bash">cp ../cat-di.tfstate terraform.tfstate
terraform plan
ls cloud | wc -l
terraform output server_ids</code></pre>
<div class="out">…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ ls cloud | wc -l
       4
$ terraform output server_ids
{
  "api" = "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9"
  "web" = "0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a"
}</div>
<p>Plan says "No changes" while the "cloud" holds 4 files. The two servers built without a ledger are now <strong>orphans</strong>: still running, still billed on a real cloud, unknown to any ledger, untouched by <code>destroy</code>. You delete them by hand, or take them back with import (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ledger A records servers 1 and 2</div><div class="lz-nsub">Everything matches.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ledger A lost, apply</div><div class="lz-nsub">Terraform builds servers 3 and 4 and opens ledger B.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ledger A found and copied over B</div><div class="lz-nsub">Servers 1 and 2 are managed again. Nobody remembers 3 and 4.</div></div></div>
</div>
<p>A real incident points the same way: on 31/01/2017 GitLab.com deleted data by mistake and found that several backup mechanisms did not work as assumed (from their own postmortem, the write-up after an incident). That was a database, not Terraform, but it carries over: a copy of state is trustworthy only once you <strong>have tried restoring</strong> it. The drill is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</p>

<h3>Do not edit by hand: three tries on a copy</h3>
<p>State is JSON, so editing it is easy, and that is the trap. Try it on a <strong>throwaway copy</strong>. Each experiment starts like this (use <code>thu-khoa</code> and <code>thu-hong</code> instead of <code>thu-id</code> for the next two):</p>
<pre><code class="language-bash">cd ~/iac-lab/state
mkdir thu-id &amp;&amp; cp -R so/main.tf so/modules thu-id/ &amp;&amp; cd thu-id
terraform init &amp;&amp; terraform apply -auto-approve</code></pre>
<p><strong>Try 1: change an ID.</strong> Open <code>terraform.tfstate</code> and replace every occurrence of the <code>api</code> server's ID with <code>go-tay-0000</code> ("typed by hand"). Before editing, note the real IDs:</p>
<div class="out">$ terraform output server_ids
{
  "api" = "24d1f638-0313-a827-c6a1-09310fc8c999"
  "web" = "814b35b8-e7a1-7b70-6aa7-ca2ecba938e6"
}</div>
<p>After editing, run:</p>
<pre><code class="language-bash">terraform state show 'terraform_data.server["api"]'
terraform plan
terraform destroy -auto-approve
ls cloud</code></pre>
<div class="out">$ terraform state show 'terraform_data.server["api"]'
# terraform_data.server["api"]:
resource "terraform_data" "server" {
    id     = "go-tay-0000"
    input  = "api.labflow.test"
    output = "api.labflow.test"
…
No changes. Your infrastructure matches the configuration.
…
terraform_data.server["api"] (local-exec): Executing: ["/bin/sh" "-c" "rm -f cloud/srv-go-tay-0000.txt"]
…
Destroy complete! Resources: 4 destroyed.
$ ls cloud
srv-24d1f638-0313-a827-c6a1-09310fc8c999.txt</div>
<p>Plan <strong>says nothing</strong>. Destroy reports all 4 destroyed, yet one "server" survives: Terraform went to delete <code>srv-go-tay-0000</code> because the ledger said so. The leftover file name is exactly the real <code>api</code> ID you noted before editing. With a real provider the result of a wrong ID depends on that provider (often it treats the object as gone, or errors, or at worst points at someone else's object). The common point: <strong>Terraform trusts the ledger</strong>.</p>
<p><strong>Try 2: change one capital letter.</strong> Turn every <code>"index_key": "api"</code> into <code>"index_key": "Api"</code>:</p>
<div class="out">$ terraform state list
terraform_data.server["Api"]
terraform_data.server["web"]
module.dns.terraform_data.record["Api"]
module.dns.terraform_data.record["web"]
…
  # terraform_data.server["Api"] will be destroyed
  # (because key ["Api"] is not in for_each map)
…
  # terraform_data.server["api"] will be created
…
Plan: 2 to add, 0 to change, 2 to destroy.
…</div>
<p>One letter ⇒ "destroy 2, create 2". Had that been a database, you would have just planned the deletion of real data.</p>
<p><strong>Try 3: delete one comma</strong> after <code>"version": 4</code>:</p>
<div class="out">$ terraform plan

Error: Error acquiring the state lock

Error message: 2 problems:

- Unsupported state file format: The state file could not be parsed as JSON:
syntax error at byte offset 20.
- Unsupported state file format: The state file does not have a "version"
attribute, which is required to identify the format version.

Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[exit 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading the headline "Error acquiring the state lock" and going off to remove a lock.</strong> The real error is further down: the file cannot be parsed as JSON, at byte 20. The headline mentions the lock only because Terraform failed during the locking step. Read the whole message before thinking about <code>-lock=false</code> or <code>force-unlock</code>.</p></div>

<h3>The overwrite guard: serial and lineage at work</h3>
<p><code>terraform state pull</code> prints the current ledger (even when it lives on a remote server). <code>terraform state push</code> writes a file over the ledger, and according to the docs it checks two things first. Work in a fresh copy called <code>thu-push</code>; do <strong>not</strong> carry on in <code>thu-hong</code>, where the ledger is broken. The first line below creates that copy:</p>
<pre><code class="language-bash">cd ~/iac-lab/state &amp;&amp; mkdir thu-push &amp;&amp; cp -R so/main.tf so/modules thu-push/ &amp;&amp; cd thu-push &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve

terraform state pull &gt; ban-cu.tfstate
terraform apply -auto-approve -var 'sites={api="api2.labflow.test",web="labflow.test"}'
terraform state pull &gt; hien-tai.tfstate
jq '.lineage = "00000000-0000-0000-0000-000000000000" | .serial += 1' hien-tai.tfstate &gt; la.tfstate

jq -c '{serial}' ban-cu.tfstate hien-tai.tfstate
terraform state push ban-cu.tfstate
terraform state push la.tfstate</code></pre>
<div class="out">$ jq -c '{serial}' ban-cu.tfstate hien-tai.tfstate
{"serial":5}
{"serial":8}
$ terraform state push ban-cu.tfstate
Failed to write state: cannot import state with serial 5 over newer state with serial 8
[exit 1]
$ terraform state push la.tfstate
Failed to write state: cannot import state with lineage "00000000-0000-0000-0000-000000000000" over unrelated state with lineage "577f900d-d5b7-ac4d-d49e-94c364af44ce"
[exit 1]</div>
<p>The older ledger is refused for its lower <code>serial</code>. The "stranger" ledger is refused for its different <code>lineage</code>. A <code>-force</code> flag skips both; the docs advise against it. When you hit this error, the right move is to <strong>stop and find out who wrote the newer copy</strong>.</p>
<p>So how do you change the ledger when you need to? There is an official tool for each job:</p>
<table><thead><tr><th>You want to</th><th>Use</th><th>Lesson</th></tr></thead><tbody>
<tr><td>Rename in code without destroying the object</td><td><code>moved</code> block, <code>state mv</code></td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4</a></td></tr>
<tr><td>Stop managing without destroying</td><td><code>state rm</code>, <code>removed</code> block (Terraform ≥ 1.7)</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4</a></td></tr>
<tr><td>Take an existing object into the ledger</td><td><code>import</code> block</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a></td></tr>
<tr><td>Update the ledger from reality</td><td><code>apply -refresh-only</code></td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a></td></tr>
</tbody></table>

<h3>State holds secrets in plain text: a "secret" label is not a safe</h3>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">Lesson 3.1</a> already found a password in state and in the plan file. Here we look at the <em>mechanism</em>: how the <code>sensitive</code> flag is stored, and where the old value goes when you rotate a password. Create <code>~/iac-lab/state/bi-mat/main.tf</code>:</p>
<pre><code class="language-text">variable "db_password" {
  type      = string
  sensitive = true
}

resource "terraform_data" "db" {
  input = var.db_password
}

output "db_password" {
  value     = terraform_data.db.output
  sensitive = true
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/state/bi-mat &amp;&amp; terraform init
export TF_VAR_db_password=lab-only-old-111      <span class="tok-comment"># a FAKE password</span>
terraform apply -auto-approve
terraform output -raw db_password; echo
terraform show -json | jq -c '.values.root_module.resources[0] | {values, sensitive_values}'
jq -c '.resources[0].instances[0] | {attributes, sensitive_attributes}' terraform.tfstate
jq -c '.outputs' terraform.tfstate</code></pre>
<div class="out">$ terraform output -raw db_password; echo
lab-only-old-111
$ terraform show -json | jq -c '.values.root_module.resources[0] | {values, sensitive_values}'
{"values":{"id":"6999d7dc-1dc0-b2b4-5af8-7ae877e166bd","input":"lab-only-old-111","output":"lab-only-old-111","triggers_replace":null},"sensitive_values":{"input":true}}
$ jq -c '.resources[0].instances[0] | {attributes, sensitive_attributes}' terraform.tfstate
{"attributes":{"id":"6999d7dc-1dc0-b2b4-5af8-7ae877e166bd","input":{"value":"lab-only-old-111","type":"string"},"output":{"value":"lab-only-old-111","type":"string"},"triggers_replace":null},"sensitive_attributes":[[{"type":"get_attr","value":"input"}]]}
$ jq -c '.outputs' terraform.tfstate
{"db_password":{"value":"lab-only-old-111","type":"string","sensitive":true}}</div>
<p>Look at the first two JSON lines: the value is intact, and next to it sits a <strong>note</strong> saying "attribute <code>input</code> is sensitive" (<code>sensitive_values</code>, <code>sensitive_attributes</code>). The note tells the interface what to hide. It encrypts nothing. The docs say it plainly: values marked <code>sensitive</code> are still stored in both state and plan files.</p>
<p><strong>And how far does the screen hiding go?</strong> During apply, the plan printed <code>input = (sensitive value)</code> and the run ended with <code>db_password = &lt;sensitive&gt;</code>, which looks reassuring. Now type one more "read-only" command:</p>
<pre><code class="language-bash">terraform state show terraform_data.db</code></pre>
<div class="out">…
$ terraform state show terraform_data.db
# terraform_data.db:
resource "terraform_data" "db" {
    id     = "6999d7dc-1dc0-b2b4-5af8-7ae877e166bd"
    input  = (sensitive value)
    output = "lab-only-old-111"
}
…</div>
<p>The password appears verbatim on the <code>output</code> line. The reason: <code>terraform_data</code> copies <code>input</code> into its <code>output</code> attribute, while the "sensitive" note above names only <code>input</code> (<code>"sensitive_values":{"input":true}</code>). In this 1.5.7 release, the <code>output</code> of <code>terraform_data</code> is <strong>not hidden even though <code>input</code> is sensitive</strong>. The <code>output "db_password"</code> block with <code>sensitive = true</code> hides only the output value named <code>db_password</code>, not the resource's <code>output</code> attribute. Other Terraform releases were not tried here.</p>
<p>Now "rotate the password to be safe":</p>
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-new-222
terraform apply -auto-approve
grep -o 'lab-only-[a-z]*-[0-9]*' terraform.tfstate | sort | uniq -c
grep -o 'lab-only-[a-z]*-[0-9]*' terraform.tfstate.backup | sort | uniq -c
ls -l terraform.tfstate terraform.tfstate.backup | awk '{print &#36;1, &#36;NF}'
unset TF_VAR_db_password</code></pre>
<p>Before asking for your approval (here <code>-auto-approve</code> skips the question), apply prints the plan. That plan contains this part:</p>
<div class="out">…
  # terraform_data.db will be updated in-place
  ~ resource "terraform_data" "db" {
        id     = "6999d7dc-1dc0-b2b4-5af8-7ae877e166bd"
      ~ input  = (sensitive value)
      ~ output = "lab-only-old-111" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p>The <code>input</code> line is hidden, but the <code>output</code> line right below prints the <strong>old password</strong>. Someone only has to run <code>plan</code> in CI (an automation server) for the password currently in use to be able to stay in a log, which more people can usually read than the state file. So do not paste <code>state show</code> or plan output into a chat or ticket without reading it through, and treat Terraform's CI logs as sensitive data.</p>
<p>The rest of that apply and the three checks:</p>
<div class="out">…
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.

Outputs:

db_password = &lt;sensitive&gt;
$ grep -o 'lab-only-[a-z]*-[0-9]*' terraform.tfstate | sort | uniq -c
   3 lab-only-new-222
$ grep -o 'lab-only-[a-z]*-[0-9]*' terraform.tfstate.backup | sort | uniq -c
   3 lab-only-old-111
$ ls -l terraform.tfstate terraform.tfstate.backup | awk '{print $1, $NF}'
-rw-r--r--@ terraform.tfstate
-rw-r--r--@ terraform.tfstate.backup</div>
<p>The new ledger holds the new password three times. The <code>.backup</code> copy keeps the <strong>old</strong> one. On the authoring machine the file mode is <code>-rw-r--r--</code>: other users on the same machine can read it if they can reach the folder (the default mode depends on your <code>umask</code>). With versioned state, old passwords live even longer. So a leaked state means <strong>rotating the real secret at the service</strong>; deleting the file is not enough.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Screen</span><span class="lz-v">Partly hidden: <code>input</code> and <code>terraform output</code> are masked; the <code>output</code> attribute of <code>terraform_data</code> prints in the clear in <code>state show</code> and in the plan (release 1.5.7).</span></div>
<div class="lz-layer"><span class="lz-k">Asking by name</span><span class="lz-v"><code>output -raw</code> and <code>show -json</code> print it in the clear.</span></div>
<div class="lz-layer"><span class="lz-k">terraform.tfstate</span><span class="lz-v">Plain text: the current value.</span></div>
<div class="lz-layer"><span class="lz-k">.backup and old versions</span><span class="lz-v">Plain text: the value you thought you had dropped.</span></div>
</div>
<div class="callout warn"><p>Terraform 1.10 and later has <code>ephemeral</code> values (alive only during a run), and 1.11 and later has write-only arguments; per the docs they do not enter state or plan. The authoring machine has 1.5.7, so this is not run here. Details: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>.</p></div>

<h3>Attacker's view: state committed to Git by mistake</h3>
<p>An attacker does not need to break anything. They read a public repo (or a leaked private one), open <code>terraform.tfstate</code> and get a map of the infrastructure: IDs, addresses, and every secret that passed through Terraform. Deleting the file in a later commit does not help, because Git history keeps it.</p>
<p>"We have a secret scanner, so why worry?" Let us try <code>gitleaks</code> on two throwaway repos. Repo A puts a <em>fake token generated at run time</em>, with a GitHub-style prefix (<code>ghp_****</code>), into state. Repo B puts in an ordinary password made of Vietnamese words.</p>
<pre><code class="language-bash">mkdir -p /tmp/kho-a &amp;&amp; cp ~/iac-lab/state/bi-mat/main.tf /tmp/kho-a/ &amp;&amp; cd /tmp/kho-a
git init -q &amp;&amp; terraform init
FAKE="gh""p_$(openssl rand -hex 18)"        <span class="tok-comment"># fake token, works nowhere</span>
TF_VAR_db_password="$FAKE" terraform apply -auto-approve
git add main.tf terraform.tfstate &amp;&amp; git commit -qm "add state by mistake"
gitleaks git --redact --no-banner -v
<span class="tok-comment"># clean up afterwards: cd ~ &amp;&amp; rm -rf /tmp/kho-a</span></code></pre>
<p>Output for repo A (one of three findings, and the summary line):</p>
<div class="out">…
$ gitleaks git --redact --no-banner -v
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.653056
File:        terraform.tfstate
Line:        8
…
8:09PM WRN leaks found: 3</div>
<p>Repo B does the same, with <code>mua-thu-ha-noi</code> instead of the token:</p>
<div class="out">$ gitleaks git --redact --no-banner
8:09PM INF 1 commits scanned.
8:09PM INF scanned ~1274 bytes (1.27 KB) in 36.8ms
8:09PM INF no leaks found
$ grep -c mua-thu-ha-noi terraform.tfstate
3</div>
<p>The scanner catches secrets with a <strong>familiar shape</strong>. The ordinary password got through (default configuration of gitleaks 8.30.1, in this run) although it appears three times in the file. The stronger barrier is <strong>never letting state into Git</strong>:</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan</code></pre>
<p>Test that <code>.gitignore</code> in a folder containing <code>main.tf</code>, <code>terraform.tfstate</code>, <code>terraform.tfstate.backup</code>, <code>ban-sao.tfstate</code> and <code>state-pull.json</code>:</p>
<div class="out">$ git status --porcelain --untracked-files=all
?? .gitignore
?? main.tf
?? state-pull.json</div>
<p><code>state-pull.json</code> still gets through: it is the whole ledger under another name. When you <code>state pull</code> into a file, give it a <code>.tfstate</code> ending, keep it outside the repo, and delete it afterwards.</p>

<h3>What it looks like with a real provider</h3>
<p>Same mechanism; the only difference is that the provider's service issues the ID. A Cloudflare DNS record (passes <code>terraform fmt -check</code>). You need a <strong>test</strong> zone (domain) on Cloudflare and a token that may only edit DNS in that zone (how to create and keep the token: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">lesson 2.5</a>). Create a separate folder, apart from the lab above:</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/state/cf</code></pre>
<p>Save the file below as <code>~/iac-lab/state/cf/main.tf</code>. <strong>Change <code>api.example.com</code></strong> to an unused name in your test zone; if the zone is <code>your-name.dev</code>, use <code>state-lab.your-name.dev</code>. <code>example.com</code> is not your zone, so leaving it will not create the record you mean.</p>
<pre><code class="language-text">terraform {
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

resource "cloudflare_dns_record" "api" {
  zone_id = var.zone_id
  # Change to an unused name in YOUR test zone.
  name    = "api.example.com"
  type    = "A"
  content = "203.0.113.10"
  ttl     = 300
  proxied = false
}</code></pre>
<p>Run it <strong>one line at a time</strong> (do not paste the whole block: <code>read</code> and the <code>yes</code> prompt would swallow the next line). <code>zone_id</code> is the zone's identifier, copied from the zone's overview page in the Cloudflare dashboard; Terraform reads this variable from <code>TF_VAR_zone_id</code>.</p>
<pre><code class="language-bash">cd ~/iac-lab/state/cf
read -rs CLOUDFLARE_API_TOKEN &amp;&amp; export CLOUDFLARE_API_TOKEN   <span class="tok-comment"># paste the token, Enter (nothing is echoed)</span>
export TF_VAR_zone_id="paste-the-test-zone-id"
terraform init                                   <span class="tok-comment"># downloads the provider, needs network</span>
terraform apply                                  <span class="tok-comment"># read the plan; if it is 1 to add, type yes</span>
terraform state list
terraform state show cloudflare_dns_record.api
terraform destroy                                <span class="tok-comment"># type yes to delete the test record</span></code></pre>
<p>Afterwards run <code>unset CLOUDFLARE_API_TOKEN TF_VAR_zone_id</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Cloudflare account and downloads no provider) — on your machine you should see:</strong> <code>state list</code> prints the address <code>cloudflare_dns_record.api</code>; <code>state show</code> prints the arguments you declared plus attributes returned by Cloudflare, including the record's <code>id</code>. <strong>Done when:</strong> you can match the record in the dashboard to that address, and after <code>terraform destroy</code> the test record is gone.</p></div>

<h3>What about cuongthai.com, and when you do not need this yet</h3>
<p>cuongthai.com runs one VPS with Docker Compose and deploys with a script. Its "ledger" is currently scattered: the compose file, <code>.env</code> on the VPS, the Cloudflare dashboard and memory. Docker Compose also recognises its own containers, but through labels on the containers, so it needs no separate ledger file. Terraform needs one because it manages many things that cannot be labelled that way.</p>
<p>A real story in the same spirit: on 23/09/2026 the deploy script pushed whatever <code>HEAD</code> was at push time instead of the commit actually deployed, so 26 undeployed commits reached GitHub. The fix was to pin the commit hash at the start. Every system needs an exact record of "what I did to which thing".</p>
<p><strong>When it is worth it:</strong> when you have several DNS records, buckets or machines that must be rebuildable, or two or more people changing them. With one VPS and a few records that rarely change, a script plus documentation is still enough; adding Terraform adds one more thing to protect and back up.</p>

<h3>How it is done at work</h3>
<ul>
<li>State does <strong>not live on a laptop</strong>; it sits in a remote backend (the place state is stored) with locking, encryption, versioning and few readers.</li>
<li>Each environment (dev, staging, prod) has its own state so mistakes do not spread.</li>
<li>State changes go through code (<code>moved</code>, <code>import</code>) so someone reviews them in a PR. Hand-typed <code>state</code> commands follow a runbook, with a backup first and two pairs of eyes.</li>
<li>An intern's first week on an inherited project: ask "where is state, and what am I allowed to do", then run <code>terraform state list</code> to learn what Terraform manages. Do <strong>not</strong> apply until you understand why the plan is not empty. A plan that wants to create everything again is a sign you are pointed at the wrong ledger or an empty one.</li>
</ul>

<h3>What an interviewer will ask</h3>
<p><strong>1. (Intern) "What is state and why does Terraform need it?"</strong> Sample: a record that binds each address in code to one real object by ID, with attributes and dependencies; that is how plan knows what to change or delete. <em>Follow-up:</em> "Why not search by name?" — names can repeat, not everything has tags, and a removed block leaves no name to search for. <em>Common mistake:</em> calling state "a backup of the infrastructure". It does not contain your database rows or bucket files.</p>
<p><strong>2. (Intern/fresher) "What if the state file is lost?"</strong> Sample: the real objects remain, Terraform forgets them; apply will duplicate or be refused; restore an earlier state version, and if there is none, import again. <em>Follow-up:</em> "What is the risk of restoring a slightly older version?" — anything created after it becomes orphaned. <em>Common mistake:</em> "just run apply again".</p>
<p><strong>3. (1–2 years) "Does <code>sensitive = true</code> protect a password?"</strong> Sample: it only hides display; state and plan still contain it; restrict who can read, encrypt at rest, or keep the value out of state. <em>Follow-up:</em> "State was committed by mistake, now what?" — rotate every secret first, then clean history. <em>Common mistake:</em> only deleting the file in a new commit.</p>
<p><strong>4. (3+ years) "<code>state push</code> says your serial is older. What do you do?"</strong> Sample: stop, find who wrote the newer copy, compare both, back both up; no <code>-force</code> before knowing what you would lose. <em>Follow-up:</em> "What does a different <code>lineage</code> tell you?" — the two ledgers do not share an origin, quite possibly the wrong project or environment. <em>Common mistake:</em> treating both guards as an annoyance.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Work in a <strong>new</strong> folder <code>th</code>, so the orphan files left in <code>so/cloud/</code> by "Run 2" do not get into your count (you need <code>so/main.tf</code> and <code>so/modules</code> from "Run 1"). Note the ID of the <code>web</code> server.<pre><code class="language-bash">cd ~/iac-lab/state &amp;&amp; mkdir th &amp;&amp; cp -R so/main.tf so/modules th/ &amp;&amp; cd th
terraform init &amp;&amp; terraform apply -auto-approve
terraform output server_ids</code></pre></li>
<li>Starting from that ID only, find the address with <code>terraform state list -id=…</code>, then <code>state show</code> it.</li>
<li>Add the key <code>docs = "docs.labflow.test"</code> to the <code>default</code> of variable <code>sites</code>. Note <code>serial</code> and <code>lineage</code>, apply, note them again.</li>
<li>Repeat "losing the ledger" inside <code>th</code>: put state aside, apply, restore it, count the files in <code>cloud/</code> and identify the orphans by comparing with <code>terraform output server_ids</code>.<pre><code class="language-bash">mv terraform.tfstate ../cat-th.tfstate
rm -f terraform.tfstate.backup
terraform apply -auto-approve
cp ../cat-th.tfstate terraform.tfstate
ls cloud | wc -l
ls cloud
terraform output server_ids</code></pre></li>
<li>Delete the orphan files by hand, then <code>terraform destroy -auto-approve</code>.</li>
</ol><p><strong>Done when:</strong> step 2 prints <code>terraform_data.server["web"]</code>; step 3 shows a higher <code>serial</code> and the same <code>lineage</code>; step 4 counts 6 files, 3 of them absent from the output; after step 5 <code>ls cloud</code> (in <code>th</code>) is empty and <code>state list</code> prints no address.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">State</span><span class="v">The ledger mapping addresses in code to real objects.</span></div>
<div class="kv"><span class="k">Resource address</span><span class="v">The full name in the ledger, e.g. module.dns.terraform_data.record["api"].</span></div>
<div class="kv"><span class="k">Refresh</span><span class="v">Asking the provider for the current condition of the IDs in the ledger.</span></div>
<div class="kv"><span class="k">Serial</span><span class="v">Goes up when new content is written.</span></div>
<div class="kv"><span class="k">Lineage</span><span class="v">Identity of one ledger since it was created.</span></div>
<div class="kv"><span class="k">Orphan</span><span class="v">An object that exists but no ledger manages.</span></div>
<div class="kv"><span class="k">Backend</span><span class="v">Where state is stored, local or remote; see lesson 4.2.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Plan compares three things: code, state, real objects; Terraform only knows what is in the ledger.</li>
<li><code>state list</code> and <code>state show</code> only read and do not modify state, but what they print can still contain secrets; <code>state list -id</code> looks up from an ID.</li>
<li>Apply after losing state creates duplicates; restoring the old copy orphans them.</li>
<li>Hand-editing one ID or one capital letter is enough to make Terraform delete or miss things without telling you.</li>
<li>State and its backup hold secrets in plain text; keep them out of Git and treat them like a password file.</li>
<li><code>serial</code> and <code>lineage</code> block accidental overwrites; do not <code>-force</code> without understanding.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform: State</span><span class="lc-sub">The root page: what state is for, its format, and the warning against direct edits.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/purpose" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Terraform: Purpose of state</span><span class="lc-sub">The four reasons: mapping, metadata, performance, syncing.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/sensitive-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Terraform: sensitive data</span><span class="lc-sub">sensitive, ephemeral, write-only: which of them still end up in state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/state/show" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">terraform state show</span><span class="lc-sub">Address syntax and quoting rules per shell.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/state/push" target="_blank" rel="noopener">
  <span class="lc-ico">🛑</span>
  <span class="lc-body"><span class="lc-title">terraform state push</span><span class="lc-sub">The lineage and serial guards, and why not to use -force.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem of 31 January 2017</span><span class="lc-sub">Why a backup you have never restored is not yet trustworthy.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · State là gì</span>
<h2>State là cuốn sổ nối từng dòng code với đúng một vật thật, mất sổ hay lộ sổ đều phải trả giá</h2>
<p class="lead">Code đã mô tả hết hạ tầng, sao Terraform còn đẻ ra tệp <code>terraform.tfstate</code>? Học xong bài này bạn đọc được sổ bằng <code>state list</code> và <code>state show</code>, hiểu từng trường chính trong tệp, tự tay thấy chuyện gì xảy ra khi mất sổ hoặc sửa tay, và biết bí mật nằm ở đâu trong đó.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: state (trạng thái đã ghi lại) là tệp JSON nối địa chỉ trong code với tài nguyên thật; <code>sensitive</code> chỉ che trên màn hình; đừng sửa tay. Bài này không làm lại phần AWS, mà đi vào bên trong: tại sao cần, tệp gồm gì, và hỏng theo những kiểu nào.</p></div>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> và công cụ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, thêm <code>jq</code> (công cụ lọc JSON), <code>git</code>, và cho một mục là <a href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">gitleaks</a> (máy quét bí mật). Không cần tài khoản cloud. Output chạy bằng Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn macOS; ID, số <code>serial</code> và giờ của bạn sẽ khác. Lệnh shell trong bài chạy trên macOS, Linux hoặc WSL2 (Linux bên trong Windows).</p>

<h3>Cuốn sổ đỏ: vì sao có code rồi vẫn chưa đủ</h3>
<p>Bản vẽ nhà nói "ở đây có một căn hai tầng". Nó không nói <em>căn nào ngoài phố</em> là căn của bạn. Muốn biết phải có sổ đỏ: thửa số mấy, của ai. Code Terraform là bản vẽ. State là sổ đỏ: <code>terraform_data.server["api"]</code> trong code <strong>chính là</strong> vật mang ID <code>e3d06aa8-…</code> ngoài đời.</p>
<p>Vì thế mỗi lần <code>plan</code>, Terraform nhìn <strong>ba</strong> thứ chứ không phải hai:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Code</span><span class="lz-t">Bạn muốn gì</span><span class="lz-d">Các khối resource trong tệp .tf: địa chỉ và giá trị mong muốn.</span></div>
<div class="lz-step"><span class="lz-k">2 · State</span><span class="lz-t">Cái nào là của mình</span><span class="lz-d">Với mỗi địa chỉ: ID thật và các thuộc tính ghi ở lần gần nhất.</span></div>
<div class="lz-step"><span class="lz-k">3 · Vật thật</span><span class="lz-t">Giờ nó ra sao</span><span class="lz-d">Terraform hỏi nhà cung cấp theo đúng ID trong sổ (bước refresh — đọc lại).</span></div>
<div class="lz-step"><span class="lz-k">4 · Plan</span><span class="lz-t">Việc cần làm</span><span class="lz-d">Chênh giữa "muốn" và "đang có" thành dấu +, ~, -/+, -.</span></div>
</div>
<p>Để ý bước 3: Terraform <strong>không đi quét cả tài khoản</strong> để tìm xem có gì. Nó hỏi về những thứ đã ghi trong sổ. Một máy chủ ai đó tạo tay, không có trong sổ, thì với Terraform nó không tồn tại.</p>

<h3>Sao không tìm theo tên cho nhanh?</h3>
<p>"Cứ tìm máy nào tên <code>api</code> là được chứ gì?" Không được. Nhiều loại vật cho phép trùng tên (hai bản ghi DNS <code>A</code> cùng một tên là chuyện bình thường). Không phải nhà cung cấp nào cũng có nhãn (tag) để đánh dấu. Và khi bạn <em>xoá</em> một khối khỏi code, code không còn gì để mà tìm. Tài liệu chính thức nêu bốn việc state gánh:</p>
<table><thead><tr><th>Việc</th><th>Nghĩa là</th><th>Không có thì sao</th></tr></thead><tbody>
<tr><td>Mapping (ánh xạ)</td><td>Mỗi địa chỉ gắn với đúng một vật thật, và ngược lại</td><td>Không biết sửa hay xoá cái nào</td></tr>
<tr><td>Metadata (thông tin kèm)</td><td>Nhớ phụ thuộc giữa các vật, nhớ provider (trình điều khiển nhà cung cấp) nào quản</td><td>Xoá khối khỏi code thì không biết xoá theo thứ tự nào</td></tr>
<tr><td>Performance (tốc độ)</td><td>Giữ bản sao thuộc tính; hạ tầng lớn có thể bỏ bước đọc lại bằng <code>-refresh=false</code></td><td>Lần nào cũng phải hỏi lại mọi thứ</td></tr>
<tr><td>Syncing (đồng bộ)</td><td>Cả đội dùng chung một sổ</td><td>Mỗi người một trí nhớ khác nhau</td></tr>
</tbody></table>
<p>Quy tắc quan trọng: <strong>một vật thật chỉ được gắn với một địa chỉ</strong>. Gắn một vật vào hai địa chỉ (hay hai state) thì hai bên sẽ giành nhau sửa nó. Chuyện đồng bộ cho cả đội là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>.</p>

<h3>Chạy thử 1: dựng một "đám mây giả" để thấy sổ và vật thật</h3>
<p><code>terraform_data</code> (tài nguyên dựng sẵn) chỉ ghi giá trị vào state, không tạo gì bên ngoài. Để có "vật thật" nhìn được, ta bắt nó tạo một tệp trong thư mục <code>cloud/</code> bằng <code>local-exec</code> (chạy lệnh trên máy bạn). Mỗi tệp đóng vai một máy chủ. Đây là mẹo cho lab; ngoài đời việc tạo máy do provider làm.</p>
<p>Tạo <code>~/iac-lab/state/so/main.tf</code>:</p>
<pre><code class="language-text">variable "sites" {
  type = map(string)
  default = {
    api = "api.labflow.test"
    web = "labflow.test"
  }
}

# Mỗi tệp trong cloud/ đóng vai một máy chủ thật.
resource "terraform_data" "server" {
  for_each = var.sites
  input    = each.value

  provisioner "local-exec" {
    command = "mkdir -p cloud &amp;&amp; echo &#36;{each.key} &gt; cloud/srv-&#36;{self.id}.txt"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "rm -f cloud/srv-&#36;{self.id}.txt"
  }
}

module "dns" {
  source  = "./modules/dns"
  records = var.sites
}

output "server_ids" {
  value = { for k, s in terraform_data.server : k =&gt; s.id }
}</code></pre>
<p>và <code>~/iac-lab/state/so/modules/dns/main.tf</code> (một module — nhóm cấu hình dùng lại được):</p>
<pre><code class="language-text">variable "records" {
  type = map(string)
}

resource "terraform_data" "record" {
  for_each = var.records
  input    = each.value
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/state/so
terraform init
terraform apply -auto-approve
ls cloud</code></pre>
<div class="out">…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

server_ids = {
  "api" = "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9"
  "web" = "0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a"
}
$ ls cloud
srv-0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a.txt
srv-e3d06aa8-6b48-d9c3-b282-4f5174e00cf9.txt</div>
<p>Bốn tài nguyên trong sổ, hai "máy chủ" trên "đám mây". Tên tệp chứa đúng ID mà Terraform ghi lại.</p>

<h3>state list và state show: đọc sổ mà không đụng vào</h3>
<p><code>state list</code> liệt kê mọi <strong>địa chỉ</strong> (address — tên đầy đủ của một tài nguyên trong sổ). <code>state show</code> mở một dòng ra xem:</p>
<pre><code class="language-bash">terraform state list
terraform state list module.dns
terraform state show 'terraform_data.server["api"]'</code></pre>
<div class="out">$ terraform state list
terraform_data.server["api"]
terraform_data.server["web"]
module.dns.terraform_data.record["api"]
module.dns.terraform_data.record["web"]
$ terraform state list module.dns
module.dns.terraform_data.record["api"]
module.dns.terraform_data.record["web"]
$ terraform state show 'terraform_data.server["api"]'
# terraform_data.server["api"]:
resource "terraform_data" "server" {
    id     = "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9"
    input  = "api.labflow.test"
    output = "api.labflow.test"
}</div>
<p>Đọc địa chỉ từ trái sang: <code>module.dns</code> (nằm trong module nào) · <code>terraform_data</code> (loại) · <code>record</code> (tên bạn đặt) · <code>["api"]</code> (khoá của <code>for_each</code>; dùng <code>count</code> thì là số, như <code>[0]</code>). Luôn bọc địa chỉ trong <strong>nháy đơn</strong>, không thì shell ăn mất dấu ngoặc và dấu nháy kép. PowerShell và cmd trên Windows có cách thoát ký tự riêng, xem trang lệnh <code>state show</code>.</p>
<p>Chiều ngược lại cũng hay gặp: trên dashboard (trang quản trị web) thấy một vật, muốn biết dòng code nào đang quản nó. Dùng <code>-id</code> (thay ID bằng ID của bạn):</p>
<div class="out">$ terraform state list -id=e3d06aa8-6b48-d9c3-b282-4f5174e00cf9
terraform_data.server["api"]</div>
<p>Không in gì nghĩa là không địa chỉ nào trong sổ <em>này</em> mang ID đó. Cả hai lệnh chỉ đọc, không sửa state. Nhưng "chỉ đọc" không có nghĩa là kết quả in ra vô hại: nó có thể chứa bí mật (xem mục "State chứa bí mật dạng rõ"). (<code>state show -json</code> theo tài liệu cần Terraform 1.16 trở lên, nên bài không chạy.)</p>

<h3>Mổ tệp state: bên trong có gì</h3>
<p>Mặc định sổ là tệp <code>terraform.tfstate</code> ngay trong thư mục. Ta <strong>đọc</strong> nó một lần cho hết bí ẩn:</p>
<pre><code class="language-bash">jq '{version, terraform_version, serial, lineage}' terraform.tfstate
jq '.resources[] | select(.type == "terraform_data" and .name == "server") | {mode, type, name, provider, instances: [.instances[0]]}' terraform.tfstate</code></pre>
<div class="out">$ jq '{version, terraform_version, serial, lineage}' terraform.tfstate
{
  "version": 4,
  "terraform_version": "1.5.7",
  "serial": 2,
  "lineage": "71535920-cf23-c7d9-8732-8d7f67f0bc2c"
}
$ jq '.resources[] | select(.type == "terraform_data" and .name == "server") | {mode, type, name, provider, instances: [.instances[0]]}' terraform.tfstate
{
  "mode": "managed",
  "type": "terraform_data",
  "name": "server",
  "provider": "provider[&#92;"terraform.io/builtin/terraform&#92;"]",
  "instances": [
    {
      "index_key": "api",
      "schema_version": 0,
      "attributes": {
        "id": "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9",
        "input": {
          "value": "api.labflow.test",
          "type": "string"
        },
        "output": {
          "value": "api.labflow.test",
          "type": "string"
        },
        "triggers_replace": null
      },
      "sensitive_attributes": []
    }
  ]
}</div>
<table><thead><tr><th>Trường</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>version</code></td><td>Phiên bản của <em>định dạng tệp</em>, không phải của hạ tầng bạn</td></tr>
<tr><td><code>serial</code>, <code>lineage</code></td><td>Số thứ tự bản ghi và "mã cuốn sổ" (mục sau)</td></tr>
<tr><td><code>mode</code></td><td><code>managed</code> là thứ Terraform quản; <code>data</code> là thứ chỉ đọc</td></tr>
<tr><td><code>type</code>, <code>name</code>, <code>index_key</code></td><td>Ghép lại thành địa chỉ</td></tr>
<tr><td><code>provider</code></td><td>Provider nào lo tài nguyên này</td></tr>
<tr><td><code>attributes</code></td><td>Mọi thuộc tính đã ghi, quan trọng nhất là <code>id</code></td></tr>
<tr><td><code>sensitive_attributes</code></td><td>Danh sách thuộc tính cần che khi in</td></tr>
</tbody></table>
<p>Tài liệu nói rõ: định dạng này có thể đổi giữa các phiên bản. Script của bạn nên đọc qua lệnh (<code>terraform output -json</code>, <code>terraform show -json</code>) chứ đừng bám vào cấu trúc tệp thô. Ta dùng <code>jq</code> lên tệp ở đây chỉ để học.</p>

<h3>serial và lineage: số tờ và mã cuốn sổ</h3>
<p><code>lineage</code> (dòng dõi) được sinh một lần khi sổ ra đời, giống mã in trên bìa. <code>serial</code> tăng lên khi sổ được ghi nội dung mới, giống số tờ. Xem chúng đổi thế nào:</p>
<pre><code class="language-bash">jq -c '{serial, lineage}' terraform.tfstate
terraform plan
jq -c '{serial, lineage}' terraform.tfstate
terraform apply -auto-approve -var 'sites={api="api2.labflow.test",web="labflow.test"}'
jq -c '{serial, lineage}' terraform.tfstate
jq -c '{serial, lineage}' terraform.tfstate.backup
terraform apply -auto-approve      <span class="tok-comment"># trả về giá trị mặc định</span></code></pre>
<div class="out">$ jq -c '{serial, lineage}' terraform.tfstate
{"serial":2,"lineage":"71535920-cf23-c7d9-8732-8d7f67f0bc2c"}
$ terraform plan
terraform_data.server["web"]: Refreshing state... [id=0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a]
terraform_data.server["api"]: Refreshing state... [id=e3d06aa8-6b48-d9c3-b282-4f5174e00cf9]
module.dns.terraform_data.record["api"]: Refreshing state... [id=776cd069-d670-55ae-c744-a8c5e85f8abd]
module.dns.terraform_data.record["web"]: Refreshing state... [id=2cf179bc-0288-7853-8028-8980e847e94d]

No changes. Your infrastructure matches the configuration.
…
$ jq -c '{serial, lineage}' terraform.tfstate
{"serial":2,"lineage":"71535920-cf23-c7d9-8732-8d7f67f0bc2c"}
…
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.server["api"] will be updated in-place
  ~ resource "terraform_data" "server" {
        id     = "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9"
      ~ input  = "api.labflow.test" -&gt; "api2.labflow.test"
      ~ output = "api.labflow.test" -&gt; (known after apply)
…
Plan: 0 to add, 2 to change, 0 to destroy.
…
Apply complete! Resources: 0 added, 2 changed, 0 destroyed.

Outputs:

server_ids = {
  "api" = "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9"
  "web" = "0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a"
}
$ jq -c '{serial, lineage}' terraform.tfstate
{"serial":5,"lineage":"71535920-cf23-c7d9-8732-8d7f67f0bc2c"}
$ jq -c '{serial, lineage}' terraform.tfstate.backup
{"serial":2,"lineage":"71535920-cf23-c7d9-8732-8d7f67f0bc2c"}
…</div>
<p>Sau <code>plan</code>, số không đổi. Sau apply có sửa, <code>serial</code> lớn hơn (không nhất thiết đúng một đơn vị), <code>lineage</code> giữ nguyên. Tệp <code>terraform.tfstate.backup</code> là bản trước đó: state cục bộ giữ cho bạn <strong>một bước lùi</strong>, không phải cả lịch sử.</p>

<h3>Chạy thử 2: mất sổ, rồi lỡ bấm apply</h3>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">Bài 2.1</a> đã cho bạn thấy mất state thì plan đòi tạo lại hết. Giờ đi tiếp một bước nguy hiểm hơn: <em>apply thật</em>. Tình huống: đồng đội clone repo đồ án về máy khác. Code có đủ, sổ thì nằm ở máy bạn.</p>
<pre><code class="language-bash">mv terraform.tfstate ../cat-di.tfstate     <span class="tok-comment"># cất sổ đi chỗ khác, ĐỪNG xoá</span>
rm -f terraform.tfstate.backup
terraform state list
terraform plan</code></pre>
<div class="out">$ mv terraform.tfstate ../cat-di.tfstate
$ rm -f terraform.tfstate.backup
$ terraform state list
No state file was found!

State management commands require a state file. Run this command
in a directory where Terraform has been run or use the -state flag
to point the command to a specific state location.
…
Plan: 4 to add, 0 to change, 0 to destroy.
…</div>
<pre><code class="language-bash">terraform apply -auto-approve
ls cloud</code></pre>
<div class="out">…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

server_ids = {
  "api" = "6614ca00-176f-25fb-d160-a01411c58e9b"
  "web" = "503a27ad-e496-085f-792b-545c3587755b"
}
$ ls cloud
srv-0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a.txt
srv-503a27ad-e496-085f-792b-545c3587755b.txt
srv-6614ca00-176f-25fb-d160-a01411c58e9b.txt
srv-e3d06aa8-6b48-d9c3-b282-4f5174e00cf9.txt</div>
<p>Hai máy chủ thành <strong>bốn</strong>. Không một dòng cảnh báo: với Terraform đây là lần dựng đầu tiên. Trả sổ cũ về:</p>
<pre><code class="language-bash">cp ../cat-di.tfstate terraform.tfstate
terraform plan
ls cloud | wc -l
terraform output server_ids</code></pre>
<div class="out">…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ ls cloud | wc -l
       4
$ terraform output server_ids
{
  "api" = "e3d06aa8-6b48-d9c3-b282-4f5174e00cf9"
  "web" = "0eb6fe5a-3439-3cd0-ee08-fde0fb6ec11a"
}</div>
<p>Plan báo "No changes" trong khi trên "đám mây" có 4 tệp. Hai máy dựng lúc mất sổ giờ <strong>mồ côi</strong> (orphan): vẫn chạy, vẫn tính tiền nếu là cloud thật, không sổ nào biết, <code>destroy</code> không đụng tới. Phải xoá tay, hoặc nhận lại vào sổ bằng import (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sổ A ghi máy 1, máy 2</div><div class="lz-nsub">Mọi thứ khớp.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mất sổ A, apply</div><div class="lz-nsub">Terraform dựng máy 3, máy 4 và mở sổ B.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tìm lại sổ A, chép đè lên sổ B</div><div class="lz-nsub">Máy 1, 2 được quản lại. Máy 3, 4 không còn ai nhớ.</div></div></div>
</div>
<p>Bài học nối với sự cố thật: ngày 31/01/2017, GitLab.com xoá nhầm dữ liệu và phát hiện nhiều cơ chế sao lưu không chạy như tưởng (theo postmortem — bản tường trình sau sự cố — của chính họ). Đó là chuyện CSDL, không phải Terraform, nhưng áp thẳng được: bản sao state chỉ đáng tin khi bạn <strong>đã thử khôi phục</strong> nó. Diễn tập là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</p>

<h3>Đừng sửa tay: ba lần thử trên bản sao</h3>
<p>State là JSON nên mở ra sửa rất dễ, và đó là cái bẫy. Thử trên <strong>bản sao dùng xong bỏ</strong>. Mỗi thí nghiệm bắt đầu như sau (đổi <code>thu-id</code> thành <code>thu-khoa</code>, <code>thu-hong</code> cho hai lần sau):</p>
<pre><code class="language-bash">cd ~/iac-lab/state
mkdir thu-id &amp;&amp; cp -R so/main.tf so/modules thu-id/ &amp;&amp; cd thu-id
terraform init &amp;&amp; terraform apply -auto-approve</code></pre>
<p><strong>Lần 1: sửa ID.</strong> Mở <code>terraform.tfstate</code>, thay mọi chỗ ghi ID của server <code>api</code> bằng <code>go-tay-0000</code>. Trước khi sửa, ghi lại ID thật:</p>
<div class="out">$ terraform output server_ids
{
  "api" = "24d1f638-0313-a827-c6a1-09310fc8c999"
  "web" = "814b35b8-e7a1-7b70-6aa7-ca2ecba938e6"
}</div>
<p>Sửa xong, chạy:</p>
<pre><code class="language-bash">terraform state show 'terraform_data.server["api"]'
terraform plan
terraform destroy -auto-approve
ls cloud</code></pre>
<div class="out">$ terraform state show 'terraform_data.server["api"]'
# terraform_data.server["api"]:
resource "terraform_data" "server" {
    id     = "go-tay-0000"
    input  = "api.labflow.test"
    output = "api.labflow.test"
…
No changes. Your infrastructure matches the configuration.
…
terraform_data.server["api"] (local-exec): Executing: ["/bin/sh" "-c" "rm -f cloud/srv-go-tay-0000.txt"]
…
Destroy complete! Resources: 4 destroyed.
$ ls cloud
srv-24d1f638-0313-a827-c6a1-09310fc8c999.txt</div>
<p>Plan <strong>không kêu gì</strong>. Destroy báo xoá đủ 4, nhưng một "máy chủ" vẫn còn: Terraform đã đi xoá <code>srv-go-tay-0000</code> vì sổ bảo thế. Tên tệp còn sót đúng là ID thật của <code>api</code> mà bạn ghi trước khi sửa. Với provider thật, kết quả khi ID sai tuỳ provider (thường là coi như vật đã mất, hoặc báo lỗi, hoặc tệ nhất là trỏ trúng vật của người khác). Điểm chung: <strong>Terraform tin sổ</strong>.</p>
<p><strong>Lần 2: sửa một chữ hoa.</strong> Đổi mọi <code>"index_key": "api"</code> thành <code>"index_key": "Api"</code>:</p>
<div class="out">$ terraform state list
terraform_data.server["Api"]
terraform_data.server["web"]
module.dns.terraform_data.record["Api"]
module.dns.terraform_data.record["web"]
…
  # terraform_data.server["Api"] will be destroyed
  # (because key ["Api"] is not in for_each map)
…
  # terraform_data.server["api"] will be created
…
Plan: 2 to add, 0 to change, 2 to destroy.
…</div>
<p>Một chữ cái ⇒ "xoá 2, tạo 2". Nếu đó là CSDL thì bạn vừa lên kế hoạch xoá dữ liệu thật.</p>
<p><strong>Lần 3: xoá một dấu phẩy</strong> sau <code>"version": 4</code>:</p>
<div class="out">$ terraform plan

Error: Error acquiring the state lock

Error message: 2 problems:

- Unsupported state file format: The state file could not be parsed as JSON:
syntax error at byte offset 20.
- Unsupported state file format: The state file does not have a "version"
attribute, which is required to identify the format version.

Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[exit 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc dòng đầu "Error acquiring the state lock" rồi đi gỡ khoá.</strong> Lỗi thật nằm ở đoạn sau: tệp không đọc được như JSON, tại byte 20. Tiêu đề nói về khoá chỉ vì Terraform hỏng đúng ở bước lấy khoá. Đọc hết thông báo trước khi nghĩ tới <code>-lock=false</code> hay <code>force-unlock</code>.</p></div>

<h3>Chốt chống ghi đè: serial và lineage làm việc</h3>
<p><code>terraform state pull</code> in sổ hiện tại ra màn hình (kể cả khi sổ nằm trên máy chủ xa). <code>terraform state push</code> ghi một tệp đè lên sổ, và theo tài liệu nó kiểm hai thứ trước. Làm trong một bản sao mới tên <code>thu-push</code>, <strong>đừng</strong> làm tiếp trong <code>thu-hong</code> vì sổ ở đó đang hỏng. Dòng đầu tiên dưới đây tạo bản sao ấy:</p>
<pre><code class="language-bash">cd ~/iac-lab/state &amp;&amp; mkdir thu-push &amp;&amp; cp -R so/main.tf so/modules thu-push/ &amp;&amp; cd thu-push &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve

terraform state pull &gt; ban-cu.tfstate
terraform apply -auto-approve -var 'sites={api="api2.labflow.test",web="labflow.test"}'
terraform state pull &gt; hien-tai.tfstate
jq '.lineage = "00000000-0000-0000-0000-000000000000" | .serial += 1' hien-tai.tfstate &gt; la.tfstate

jq -c '{serial}' ban-cu.tfstate hien-tai.tfstate
terraform state push ban-cu.tfstate
terraform state push la.tfstate</code></pre>
<div class="out">$ jq -c '{serial}' ban-cu.tfstate hien-tai.tfstate
{"serial":5}
{"serial":8}
$ terraform state push ban-cu.tfstate
Failed to write state: cannot import state with serial 5 over newer state with serial 8
[exit 1]
$ terraform state push la.tfstate
Failed to write state: cannot import state with lineage "00000000-0000-0000-0000-000000000000" over unrelated state with lineage "577f900d-d5b7-ac4d-d49e-94c364af44ce"
[exit 1]</div>
<p>Sổ cũ hơn bị từ chối vì <code>serial</code> thấp. Sổ "người lạ" bị từ chối vì khác <code>lineage</code>. Có cờ <code>-force</code> để bỏ qua cả hai; tài liệu khuyên không dùng. Gặp lỗi này, việc đúng là <strong>dừng lại tìm xem ai đã ghi bản mới</strong>.</p>
<p>Vậy cần đổi sổ thì làm sao? Có lệnh chính thức cho từng việc:</p>
<table><thead><tr><th>Bạn muốn</th><th>Dùng</th><th>Học ở</th></tr></thead><tbody>
<tr><td>Đổi tên trong code mà không xoá vật</td><td>khối <code>moved</code>, <code>state mv</code></td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4</a></td></tr>
<tr><td>Thôi quản mà không xoá vật</td><td><code>state rm</code>, khối <code>removed</code> (Terraform ≥ 1.7)</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4</a></td></tr>
<tr><td>Nhận một vật có sẵn vào sổ</td><td>khối <code>import</code></td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a></td></tr>
<tr><td>Cập nhật sổ theo vật thật</td><td><code>apply -refresh-only</code></td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a></td></tr>
</tbody></table>

<h3>State chứa bí mật dạng rõ: nhãn "mật" không phải cái két</h3>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">Bài 3.1</a> đã tìm thấy mật khẩu trong state và tệp plan. Ở đây xem <em>cơ chế</em>: cờ <code>sensitive</code> được lưu thế nào, và bản cũ đi đâu khi bạn đổi mật khẩu. Tạo <code>~/iac-lab/state/bi-mat/main.tf</code>:</p>
<pre><code class="language-text">variable "db_password" {
  type      = string
  sensitive = true
}

resource "terraform_data" "db" {
  input = var.db_password
}

output "db_password" {
  value     = terraform_data.db.output
  sensitive = true
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/state/bi-mat &amp;&amp; terraform init
export TF_VAR_db_password=lab-only-old-111      <span class="tok-comment"># mật khẩu GIẢ</span>
terraform apply -auto-approve
terraform output -raw db_password; echo
terraform show -json | jq -c '.values.root_module.resources[0] | {values, sensitive_values}'
jq -c '.resources[0].instances[0] | {attributes, sensitive_attributes}' terraform.tfstate
jq -c '.outputs' terraform.tfstate</code></pre>
<div class="out">$ terraform output -raw db_password; echo
lab-only-old-111
$ terraform show -json | jq -c '.values.root_module.resources[0] | {values, sensitive_values}'
{"values":{"id":"6999d7dc-1dc0-b2b4-5af8-7ae877e166bd","input":"lab-only-old-111","output":"lab-only-old-111","triggers_replace":null},"sensitive_values":{"input":true}}
$ jq -c '.resources[0].instances[0] | {attributes, sensitive_attributes}' terraform.tfstate
{"attributes":{"id":"6999d7dc-1dc0-b2b4-5af8-7ae877e166bd","input":{"value":"lab-only-old-111","type":"string"},"output":{"value":"lab-only-old-111","type":"string"},"triggers_replace":null},"sensitive_attributes":[[{"type":"get_attr","value":"input"}]]}
$ jq -c '.outputs' terraform.tfstate
{"db_password":{"value":"lab-only-old-111","type":"string","sensitive":true}}</div>
<p>Nhìn hai dòng JSON đầu tiên: giá trị nằm nguyên, bên cạnh là một <strong>ghi chú</strong> "thuộc tính <code>input</code> nhạy cảm" (<code>sensitive_values</code>, <code>sensitive_attributes</code>). Ghi chú để giao diện biết đường che. Nó không mã hoá gì. Tài liệu nói thẳng: giá trị có <code>sensitive</code> vẫn được lưu trong cả state lẫn plan.</p>
<p><strong>Còn màn hình thì che được tới đâu?</strong> Lúc apply, plan in <code>input = (sensitive value)</code> và cuối cùng in <code>db_password = &lt;sensitive&gt;</code>, trông rất yên tâm. Giờ gõ thêm một lệnh "chỉ đọc":</p>
<pre><code class="language-bash">terraform state show terraform_data.db</code></pre>
<div class="out">…
$ terraform state show terraform_data.db
# terraform_data.db:
resource "terraform_data" "db" {
    id     = "6999d7dc-1dc0-b2b4-5af8-7ae877e166bd"
    input  = (sensitive value)
    output = "lab-only-old-111"
}
…</div>
<p>Mật khẩu hiện nguyên văn ở dòng <code>output</code>. Lý do: <code>terraform_data</code> chép <code>input</code> sang thuộc tính <code>output</code>, còn ghi chú "nhạy cảm" ở trên chỉ có tên <code>input</code> (<code>"sensitive_values":{"input":true}</code>). Ở bản 1.5.7 này, <code>output</code> của <code>terraform_data</code> <strong>không được che dù <code>input</code> là sensitive</strong>. Khối <code>output "db_password"</code> có <code>sensitive = true</code> chỉ che giá trị đầu ra tên <code>db_password</code>, không che thuộc tính <code>output</code> của tài nguyên. Bản Terraform khác bài chưa chạy thử.</p>
<p>Giờ "đổi mật khẩu cho an toàn":</p>
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-new-222
terraform apply -auto-approve
grep -o 'lab-only-[a-z]*-[0-9]*' terraform.tfstate | sort | uniq -c
grep -o 'lab-only-[a-z]*-[0-9]*' terraform.tfstate.backup | sort | uniq -c
ls -l terraform.tfstate terraform.tfstate.backup | awk '{print &#36;1, &#36;NF}'
unset TF_VAR_db_password</code></pre>
<p>Trước khi hỏi bạn có đồng ý không (ở đây <code>-auto-approve</code> bỏ qua câu hỏi), apply in plan. Trong plan đó có đoạn này:</p>
<div class="out">…
  # terraform_data.db will be updated in-place
  ~ resource "terraform_data" "db" {
        id     = "6999d7dc-1dc0-b2b4-5af8-7ae877e166bd"
      ~ input  = (sensitive value)
      ~ output = "lab-only-old-111" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p>Dòng <code>input</code> được che, nhưng dòng <code>output</code> ngay dưới in <strong>mật khẩu cũ</strong>. Chỉ cần ai đó chạy <code>plan</code> trong CI (máy chạy tự động) là mật khẩu đang dùng có thể nằm lại trong log, nơi nhiều người đọc được hơn tệp state. Vì thế đừng dán kết quả <code>state show</code> hay plan vào chat, ticket mà chưa đọc lại, và coi log CI của Terraform là dữ liệu nhạy cảm.</p>
<p>Phần còn lại của lượt apply và ba lệnh kiểm:</p>
<div class="out">…
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.

Outputs:

db_password = &lt;sensitive&gt;
$ grep -o 'lab-only-[a-z]*-[0-9]*' terraform.tfstate | sort | uniq -c
   3 lab-only-new-222
$ grep -o 'lab-only-[a-z]*-[0-9]*' terraform.tfstate.backup | sort | uniq -c
   3 lab-only-old-111
$ ls -l terraform.tfstate terraform.tfstate.backup | awk '{print $1, $NF}'
-rw-r--r--@ terraform.tfstate
-rw-r--r--@ terraform.tfstate.backup</div>
<p>Sổ mới chứa mật khẩu mới ba lần. Bản <code>.backup</code> giữ mật khẩu <strong>cũ</strong>. Và trên máy soạn, quyền tệp là <code>-rw-r--r--</code>: người dùng khác trên cùng máy đọc được nếu vào được thư mục (quyền mặc định tuỳ <code>umask</code> của máy bạn). Sổ có versioning (giữ nhiều phiên bản) thì mật khẩu cũ còn sống lâu hơn nữa. Vì vậy lộ state là phải <strong>đổi bí mật thật ở dịch vụ</strong>, xoá tệp là không đủ.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Màn hình</span><span class="lz-v">Che một phần: <code>input</code> và <code>terraform output</code> được che; thuộc tính <code>output</code> của <code>terraform_data</code> thì in rõ trong <code>state show</code> và plan (bản 1.5.7).</span></div>
<div class="lz-layer"><span class="lz-k">Gọi đích danh</span><span class="lz-v"><code>output -raw</code> và <code>show -json</code> in rõ.</span></div>
<div class="lz-layer"><span class="lz-k">terraform.tfstate</span><span class="lz-v">Chữ rõ: giá trị hiện tại.</span></div>
<div class="lz-layer"><span class="lz-k">.backup và phiên bản cũ</span><span class="lz-v">Chữ rõ: giá trị bạn tưởng đã bỏ.</span></div>
</div>
<div class="callout warn"><p>Terraform 1.10 trở lên có giá trị <code>ephemeral</code> (chỉ sống trong lượt chạy), 1.11 trở lên có đối số write-only (chỉ ghi); theo tài liệu chúng không vào state và plan. Máy soạn là 1.5.7 nên bài không chạy. Chi tiết: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>.</p></div>

<h3>Góc kẻ xấu: lỡ commit state lên Git</h3>
<p>Kẻ xấu không cần phá gì. Họ đọc repo (kho mã) công khai (hoặc repo nội bộ bị lộ), mở <code>terraform.tfstate</code> và được cả bản đồ hạ tầng: ID, địa chỉ, và mọi bí mật đã đi qua Terraform. Xoá tệp ở commit sau không cứu được, vì lịch sử Git vẫn giữ.</p>
<p>"Có máy quét bí mật rồi, lo gì?" Ta thử <code>gitleaks</code> trên hai kho tạm. Kho A nhét vào state một token <em>giả, sinh lúc chạy</em>, có tiền tố kiểu GitHub (<code>ghp_****</code>). Kho B nhét một mật khẩu tiếng Việt thường.</p>
<pre><code class="language-bash">mkdir -p /tmp/kho-a &amp;&amp; cp ~/iac-lab/state/bi-mat/main.tf /tmp/kho-a/ &amp;&amp; cd /tmp/kho-a
git init -q &amp;&amp; terraform init
FAKE="gh""p_$(openssl rand -hex 18)"        <span class="tok-comment"># token giả, không dùng được ở đâu</span>
TF_VAR_db_password="$FAKE" terraform apply -auto-approve
git add main.tf terraform.tfstate &amp;&amp; git commit -qm "add state by mistake"
gitleaks git --redact --no-banner -v
<span class="tok-comment"># xong thì dọn: cd ~ &amp;&amp; rm -rf /tmp/kho-a</span></code></pre>
<p>Đầu ra của kho A (một trong ba phát hiện, và dòng tổng kết):</p>
<div class="out">…
$ gitleaks git --redact --no-banner -v
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.653056
File:        terraform.tfstate
Line:        8
…
8:09PM WRN leaks found: 3</div>
<p>Kho B làm y hệt, chỉ thay token bằng <code>mua-thu-ha-noi</code>:</p>
<div class="out">$ gitleaks git --redact --no-banner
8:09PM INF 1 commits scanned.
8:09PM INF scanned ~1274 bytes (1.27 KB) in 36.8ms
8:09PM INF no leaks found
$ grep -c mua-thu-ha-noi terraform.tfstate
3</div>
<p>Máy quét bắt được bí mật <strong>có hình dạng quen</strong>. Mật khẩu thường thì lọt (với cấu hình mặc định của gitleaks 8.30.1, trong lần chạy này), dù nó nằm ba lần trong tệp. Lớp chặn chắc hơn là <strong>không cho state vào Git ngay từ đầu</strong>:</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan</code></pre>
<p>Kiểm <code>.gitignore</code> đó với một thư mục có sẵn <code>main.tf</code>, <code>terraform.tfstate</code>, <code>terraform.tfstate.backup</code>, <code>ban-sao.tfstate</code> và <code>state-pull.json</code>:</p>
<div class="out">$ git status --porcelain --untracked-files=all
?? .gitignore
?? main.tf
?? state-pull.json</div>
<p><code>state-pull.json</code> vẫn lọt: nó là nguyên cuốn sổ, chỉ khác tên. Đã <code>state pull</code> ra tệp thì đặt đuôi <code>.tfstate</code>, để ngoài repo, và xoá khi xong.</p>

<h3>Với provider thật trông thế nào</h3>
<p>Cùng cơ chế, chỉ khác là ID do nhà cung cấp cấp. Một bản ghi DNS Cloudflare (đã qua <code>terraform fmt -check</code>). Bạn cần một zone (tên miền) <strong>để thử</strong> trên Cloudflare và một token chỉ có quyền sửa DNS của zone đó (cách tạo và giữ token: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">bài 2.5</a>). Tạo thư mục riêng, không dùng chung với lab ở trên:</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/state/cf</code></pre>
<p>Lưu tệp sau thành <code>~/iac-lab/state/cf/main.tf</code>. <strong>Đổi <code>api.example.com</code></strong> thành một tên chưa dùng thuộc zone thử của bạn, ví dụ zone là <code>ten-cua-ban.dev</code> thì đặt <code>state-lab.ten-cua-ban.dev</code>. <code>example.com</code> không phải zone của bạn nên để nguyên sẽ không tạo được đúng bản ghi.</p>
<pre><code class="language-text">terraform {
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

resource "cloudflare_dns_record" "api" {
  zone_id = var.zone_id
  # Đổi thành tên chưa dùng trong zone thử CỦA BẠN.
  name    = "api.example.com"
  type    = "A"
  content = "203.0.113.10"
  ttl     = 300
  proxied = false
}</code></pre>
<p>Chạy <strong>từng dòng một</strong> (đừng dán cả khối: <code>read</code> và câu hỏi <code>yes</code> sẽ nuốt mất dòng kế). <code>zone_id</code> là mã của zone, chép từ trang tổng quan của zone trên dashboard Cloudflare; Terraform lấy biến này từ <code>TF_VAR_zone_id</code>.</p>
<pre><code class="language-bash">cd ~/iac-lab/state/cf
read -rs CLOUDFLARE_API_TOKEN &amp;&amp; export CLOUDFLARE_API_TOKEN   <span class="tok-comment"># dán token, Enter (không hiện ra màn hình)</span>
export TF_VAR_zone_id="dan-zone-id-cua-zone-thu"
terraform init                                   <span class="tok-comment"># tải provider, cần mạng</span>
terraform apply                                  <span class="tok-comment"># đọc plan, đúng 1 to add thì gõ yes</span>
terraform state list
terraform state show cloudflare_dns_record.api
terraform destroy                                <span class="tok-comment"># gõ yes để xoá bản ghi thử</span></code></pre>
<p>Xong thì <code>unset CLOUDFLARE_API_TOKEN TF_VAR_zone_id</code>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Cloudflare và không tải provider) — trên máy bạn, cần thấy:</strong> <code>state list</code> in địa chỉ <code>cloudflare_dns_record.api</code>; <code>state show</code> in các đối số bạn khai cùng những thuộc tính do Cloudflare trả về, trong đó có <code>id</code> của bản ghi. <strong>Đạt khi:</strong> bạn đối chiếu được bản ghi trên dashboard với đúng địa chỉ đó, và <code>terraform destroy</code> xong thì bản ghi thử biến mất.</p></div>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com chạy một VPS + Docker Compose, deploy bằng script. "Sổ" hiện tại nằm rải rác: tệp compose, <code>.env</code> trên VPS, dashboard Cloudflare và trí nhớ. Docker Compose cũng nhận ra container của mình, nhưng nhờ nhãn gắn trên container nên không cần tệp sổ riêng. Terraform phải có sổ vì nó quản nhiều thứ không đánh nhãn được kiểu đó.</p>
<p>Một chuyện thật cùng tinh thần: ngày 23/09/2026, script deploy đẩy <code>HEAD</code> tại thời điểm đẩy thay vì đúng commit đã deploy, nên 26 commit chưa deploy lọt lên GitHub. Cách sửa là ghi chốt mã commit ngay từ đầu. Hệ thống nào cũng cần một ghi chép chính xác "tôi đã làm gì với cái nào".</p>
<p><strong>Khi nào đáng:</strong> khi có vài bản ghi DNS, bucket, máy phải dựng lại được, hoặc từ hai người trở lên cùng sửa. Nếu chỉ có một VPS, vài bản ghi hiếm khi đổi, thì script + tài liệu vẫn đủ; thêm Terraform nghĩa là thêm một thứ phải giữ an toàn và sao lưu.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>State <strong>không nằm trên laptop</strong> mà ở backend (nơi cất state) từ xa, có khoá, mã hoá, giữ phiên bản và ít người đọc được.</li>
<li>Mỗi môi trường (dev, staging, prod) một state riêng để lỗi không lan.</li>
<li>Đổi state đi qua code (<code>moved</code>, <code>import</code>) để có người review (đọc duyệt) trong PR (pull request — yêu cầu gộp mã). Lệnh <code>state</code> gõ tay thì có runbook (sổ tay xử lý), sao lưu trước, hai người cùng nhìn.</li>
<li>Tuần đầu intern ở dự án nhận lại: hỏi "state nằm đâu, mình được quyền gì", rồi <code>terraform state list</code> để biết Terraform đang quản những gì. <strong>Đừng</strong> apply khi chưa hiểu vì sao plan khác rỗng. Plan đòi tạo lại mọi thứ là dấu hiệu đang trỏ nhầm sổ hoặc sổ trống.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) "State là gì, sao Terraform cần nó?"</strong> Trả lời mẫu: bản ghi nối mỗi địa chỉ trong code với một vật thật qua ID, kèm thuộc tính và phụ thuộc; nhờ đó plan biết sửa, xoá cái nào. <em>Đào sâu:</em> "Sao không tìm theo tên?" — tên có thể trùng, không phải đâu cũng có tag, xoá khối khỏi code thì không còn tên để tìm. <em>Lỗi hay gặp:</em> nói "state là bản sao lưu hạ tầng". Nó không chứa dữ liệu trong CSDL hay bucket.</p>
<p><strong>2. (Intern/fresher) "Mất tệp state thì sao?"</strong> Mẫu: vật thật vẫn còn, Terraform quên; apply sẽ tạo trùng hoặc bị từ chối; khôi phục phiên bản cũ của state, không có thì import lại. <em>Đào sâu:</em> "Khôi phục bản cũ hơn một chút thì rủi ro gì?" — thứ tạo sau bản đó thành mồ côi. <em>Lỗi hay gặp:</em> "chạy apply lại là xong".</p>
<p><strong>3. (1–2 năm) "<code>sensitive = true</code> bảo vệ được mật khẩu không?"</strong> Mẫu: chỉ che hiển thị; state và plan vẫn chứa rõ; phải khoá quyền đọc, mã hoá khi lưu, hoặc không để giá trị đi qua state. <em>Đào sâu:</em> "Đã lỡ commit state, làm gì?" — đổi mọi bí mật trước, rồi mới dọn lịch sử. <em>Lỗi hay gặp:</em> chỉ xoá tệp bằng commit mới.</p>
<p><strong>4. (3+ năm) "<code>state push</code> báo serial cũ hơn, bạn làm gì?"</strong> Mẫu: dừng, tìm ai ghi bản mới, so hai bản, sao lưu cả hai; không <code>-force</code> khi chưa biết mình sẽ mất gì. <em>Đào sâu:</em> "<code>lineage</code> khác nhau nói lên điều gì?" — hai cuốn sổ không cùng gốc, rất có thể trỏ nhầm dự án hay môi trường. <em>Lỗi hay gặp:</em> coi hai chốt là phiền toái.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm trong thư mục <strong>mới</strong> <code>th</code>, để tệp mồ côi còn lại từ "Chạy thử 2" trong <code>so/cloud/</code> không lẫn vào phép đếm (cần đã tạo <code>so/main.tf</code> và <code>so/modules</code> ở "Chạy thử 1"). Ghi lại ID của server <code>web</code>.<pre><code class="language-bash">cd ~/iac-lab/state &amp;&amp; mkdir th &amp;&amp; cp -R so/main.tf so/modules th/ &amp;&amp; cd th
terraform init &amp;&amp; terraform apply -auto-approve
terraform output server_ids</code></pre></li>
<li>Từ riêng ID đó, tìm ra địa chỉ bằng <code>terraform state list -id=…</code>, rồi <code>state show</code> địa chỉ ấy.</li>
<li>Thêm khoá <code>docs = "docs.labflow.test"</code> vào <code>default</code> của biến <code>sites</code>. Ghi <code>serial</code> và <code>lineage</code>, apply, ghi lại lần nữa.</li>
<li>Làm lại "mất sổ" ngay trong <code>th</code>: cất state, apply, trả sổ, đếm tệp trong <code>cloud/</code> và chỉ ra tệp nào mồ côi bằng cách so với <code>terraform output server_ids</code>.<pre><code class="language-bash">mv terraform.tfstate ../cat-th.tfstate
rm -f terraform.tfstate.backup
terraform apply -auto-approve
cp ../cat-th.tfstate terraform.tfstate
ls cloud | wc -l
ls cloud
terraform output server_ids</code></pre></li>
<li>Xoá tay các tệp mồ côi, rồi <code>terraform destroy -auto-approve</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in <code>terraform_data.server["web"]</code>; bước 3 có <code>serial</code> lớn hơn và <code>lineage</code> không đổi; bước 4 đếm được 6 tệp, trong đó 3 tệp không có trong output; sau bước 5, <code>ls cloud</code> (trong <code>th</code>) trống và <code>state list</code> không in địa chỉ nào.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">State (trạng thái đã ghi lại)</span><span class="v">Sổ nối địa chỉ trong code với vật thật.</span></div>
<div class="kv"><span class="k">Resource address (địa chỉ tài nguyên)</span><span class="v">Tên đầy đủ trong sổ, ví dụ module.dns.terraform_data.record["api"].</span></div>
<div class="kv"><span class="k">Refresh (đọc lại)</span><span class="v">Hỏi nhà cung cấp tình trạng hiện tại của các ID trong sổ.</span></div>
<div class="kv"><span class="k">Serial (số thứ tự bản ghi)</span><span class="v">Tăng khi sổ được ghi nội dung mới.</span></div>
<div class="kv"><span class="k">Lineage (dòng dõi)</span><span class="v">Mã nhận diện một cuốn sổ từ lúc sinh ra.</span></div>
<div class="kv"><span class="k">Orphan (mồ côi)</span><span class="v">Vật đang tồn tại mà không sổ nào quản.</span></div>
<div class="kv"><span class="k">Backend (nơi cất state)</span><span class="v">Cục bộ hoặc từ xa; học ở bài 4.2.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Plan so ba thứ: code, state, vật thật; Terraform chỉ biết những gì có trong sổ.</li>
<li><code>state list</code> và <code>state show</code> chỉ đọc, không sửa state, nhưng kết quả in ra vẫn có thể chứa bí mật; <code>state list -id</code> tra ngược từ ID.</li>
<li>Mất sổ rồi apply sinh bản trùng; trả sổ cũ thì bản trùng thành mồ côi.</li>
<li>Sửa tay một ID hay một chữ hoa đủ làm Terraform xoá nhầm hoặc bỏ sót mà không báo.</li>
<li>State và bản backup chứa bí mật dạng rõ; giữ ngoài Git và coi như tệp mật khẩu.</li>
<li><code>serial</code> và <code>lineage</code> chặn ghi đè nhầm; đừng <code>-force</code> khi chưa hiểu.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform: State</span><span class="lc-sub">Trang gốc: state để làm gì, định dạng, lời dặn không sửa trực tiếp.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/purpose" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Terraform: Purpose of state</span><span class="lc-sub">Bốn lý do: ánh xạ, thông tin kèm, tốc độ, đồng bộ.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/sensitive-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Terraform: dữ liệu nhạy cảm</span><span class="lc-sub">sensitive, ephemeral, write-only: cái nào còn nằm trong state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/state/show" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Lệnh terraform state show</span><span class="lc-sub">Cú pháp địa chỉ, cách đặt nháy trên từng shell.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/state/push" target="_blank" rel="noopener">
  <span class="lc-ico">🛑</span>
  <span class="lc-body"><span class="lc-title">Lệnh terraform state push</span><span class="lc-sub">Hai chốt lineage và serial, và vì sao đừng -force.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem sự cố 31/01/2017</span><span class="lc-sub">Vì sao bản sao lưu chưa thử khôi phục thì chưa đáng tin.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.2 — Remote state and locking: S3-compatible backends (R2), Terraform Cloud, pg backend|||4.2 — State từ xa và khoá: backend tương thích S3 (R2), Terraform Cloud, backend pg",
      slug: "iac-4-2-remote",
      type: "LESSON",
      isFreePreview: true,
      description: "Đưa state lên kho chung, tự tay thấy khoá chặn người thứ hai, mất cập nhật khi không khoá, gỡ khoá kẹt, cấu hình R2, backend pg, HCP Terraform và tự giữ phiên bản state.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · Remote state and locking</span>
<h2>A team must share one ledger, and only one person may hold the pen at a time</h2>
<p class="lead">A ledger on your laptop is invisible to teammates and dies with the disk. After this lesson you can move state to a remote backend (the place that stores state), watch a lock stop the second person, release a stuck lock properly, configure Cloudflare R2, PostgreSQL and HCP Terraform, and keep old versions of the ledger yourself.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: on AWS you put state in a versioned S3 bucket and turn on <code>use_lockfile</code>; a second apply is refused. This lesson does not repeat the AWS part. We open up the locking mechanism, watch it fail, and then move to other homes for the ledger: R2, PostgreSQL, HCP Terraform.</p></div>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Node 22 or newer, <code>jq</code>, and <code>serial</code>/<code>lineage</code> from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">lesson 4.1</a>. The sections that really run need no network and no cloud account. Output comes from Terraform <strong>1.5.7</strong> (an old release) on the authoring machine (macOS); your IDs and times will differ. User and machine names in lock information are masked as <code>you@your-machine</code>.</p>

<h3>A shared cabinet and a "being edited, keep out" sign</h3>
<p>Picture a land registry office. The title register is not in one clerk's bag; it lives in a <strong>shared cabinet</strong>. Whoever edits it hangs a "being edited, keep out" sign on the cabinet and removes it when done. The next person sees the sign and waits or leaves.</p>
<p>In Terraform the cabinet is the <strong>backend</strong> (where state is stored and served from). The sign is the <strong>state lock</strong>. A backend that suits a team handles four jobs:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Shared storage</span><span class="lz-v">Everyone, including CI (automated build machines), reads the same state.</span></div>
<div class="lz-layer"><span class="lz-k">Locking</span><span class="lz-v">Only one run may write at a time.</span></div>
<div class="lz-layer"><span class="lz-k">Versions</span><span class="lz-v">Old copies are kept, so there is a way back when a new one is broken.</span></div>
<div class="lz-layer"><span class="lz-k">Access and encryption</span><span class="lz-v">Few people can read it, because state holds secrets in clear text. Lesson 4.3 goes deep.</span></div>
</div>
<p>Not every backend does all four. Ask that question every time you choose one.</p>

<h3>Build a tiny state server so you can see everything</h3>
<p>R2 and S3 work behind your back, which makes them hard to picture. Terraform has a built-in <code>http</code> backend: it just sends a few HTTP requests to an address. We write that server in Node, about 60 lines, to <strong>watch</strong> Terraform take the lock, read, write and release. Save it as <code>~/iac-lab/remote/kho-state.mjs</code>:</p>
<pre><code class="language-javascript">// Tiny state server for the Terraform "http" backend. Lab only: 127.0.0.1, no auth, no TLS.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.PORT ?? 20320);
const ROOT = process.env.STORE ?? 'store';

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, 'http://localhost');
  const name = url.pathname.slice(1).replace(/[^a-z0-9-]/gi, '_');
  const dir = path.join(ROOT, name);
  fs.mkdirSync(dir, { recursive: true });
  const lock = path.join(dir, 'lock.json');
  let body = '';
  for await (const chunk of req) body += chunk;
  const versions = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.tfstate')).sort();

  let status = 200;
  let reply = '';
  if (req.method === 'GET') {
    if (versions.length) reply = fs.readFileSync(path.join(dir, versions.at(-1)));
    else status = 404;
  } else if (req.method === 'LOCK') {
    try {
      fs.writeFileSync(lock, body, { flag: 'wx' }); // create only if it does not exist
    } catch {
      status = 423; // Locked: tell the caller who holds it
      reply = fs.readFileSync(lock);
    }
  } else if (req.method === 'UNLOCK') {
    fs.rmSync(lock, { force: true });
  } else if (req.method === 'POST') {
    const holder = fs.existsSync(lock) ? JSON.parse(fs.readFileSync(lock)).ID : null;
    if (holder &amp;&amp; holder !== url.searchParams.get('ID')) {
      status = 409; // someone else holds the lock: refuse the write
    } else {
      const next = String(versions.length + 1).padStart(3, '0'); // never overwrite
      fs.writeFileSync(path.join(dir, &#96;v&#36;{next}.tfstate&#96;), body);
    }
  } else {
    status = 405;
  }
  fs.appendFileSync(path.join(ROOT, 'access.log'), &#96;&#36;{req.method} /&#36;{name} -&gt; &#36;{status}&#92;n&#96;);
  res.writeHead(status);
  res.end(reply);
});

server.listen(PORT, '127.0.0.1', () =&gt; console.log(&#96;state server on http://127.0.0.1:&#36;{PORT}&#96;));
setTimeout(() =&gt; server.close(() =&gt; process.exit(0)), 30 * 60 * 1000).unref();</code></pre>
<p>Four moves: <code>GET</code> reads the newest copy, <code>LOCK</code> hangs the sign, <code>POST</code> writes a new copy, <code>UNLOCK</code> takes the sign down. The key is the <code>wx</code> flag ("create the file, but fail if it exists"). Checking and creating happen in <strong>one step</strong>, so two people cannot both win. Every lock in this lesson is a variation of that idea. This lab server has no password and no encryption in transit; never expose it to a network. It stops itself after 30 minutes.</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/remote/an ~/iac-lab/remote/binh
cd ~/iac-lab/remote
node kho-state.mjs          <span class="tok-comment"># leave this window running, open another for the rest</span></code></pre>

<h3>Move the ledger from laptop to server: init -migrate-state</h3>
<p>Start like every student project: one person, local state. Create <code>~/iac-lab/remote/an/main.tf</code> (An is the first person). The <code>terraform_data</code> resource plays "deploy the backend" and can be made slow so collisions are easy to cause:</p>
<pre><code class="language-text">variable "release" {
  type    = string
  default = "v1"
}

variable "seconds" {
  type        = number
  default     = 0
  description = "How long the fake deploy takes"
}

# Plays the part of "deploy the backend": slow on purpose.
resource "terraform_data" "backend" {
  triggers_replace = [var.release]

  provisioner "local-exec" {
    command = "sleep &#36;{var.seconds}"
  }
}

output "release" {
  value = var.release
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/remote/an
terraform init
terraform apply -auto-approve
ls</code></pre>
<div class="out">…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

release = "v1"
$ ls
main.tf
terraform.tfstate</div>
<p>The ledger sits next to the code. Now add <code>backend.tf</code> in the same folder:</p>
<pre><code class="language-text">terraform {
  backend "http" {
    address        = "http://127.0.0.1:20320/labflow-dev"
    lock_address   = "http://127.0.0.1:20320/labflow-dev"
    unlock_address = "http://127.0.0.1:20320/labflow-dev"
  }
}</code></pre>
<p>Try <code>plan</code> right away and Terraform stops you:</p>
<div class="out">$ terraform plan

Error: Backend initialization required, please run "terraform init"

Reason: Initial configuration of the requested backend "http"
…</div>
<p>Changing where the ledger lives must be deliberate, through <code>init</code>:</p>
<pre><code class="language-bash">terraform init -migrate-state      <span class="tok-comment"># read the question; type yes only if it is right</span>
wc -c terraform.tfstate terraform.tfstate.backup
ls ../store/labflow-dev
terraform state list</code></pre>
<p>The authoring machine added <code>-force-copy</code> to answer "yes" automatically; leave it out and read the question yourself.</p>
<div class="out">…
Successfully configured the backend "http"! Terraform will automatically
use this backend unless the backend configuration changes.
…
$ wc -c terraform.tfstate terraform.tfstate.backup
       0 terraform.tfstate
     921 terraform.tfstate.backup
     921 total
$ ls ../store/labflow-dev
v001.tfstate
$ terraform state list
terraform_data.backend</div>
<p>The local file is now 0 bytes, the server has <code>v001.tfstate</code>, and <code>state list</code> still sees the resource because it now asks the server. Note <code>terraform.tfstate.backup</code>: it is <strong>still on your machine</strong> with the full old content. If it holds secrets, treat it like a password file.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Back up the current ledger</span><span class="lz-d">terraform state pull into a file outside the repo.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Write the backend block</span><span class="lz-d">Nothing has moved yet. plan refuses to run.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">init -migrate-state</span><span class="lz-d">Terraform copies the old ledger to the new place.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Verify with plan</span><span class="lz-d">It must say "No changes". "to add" means you are reading an empty ledger.</span></div>
</div>

<h3>A teammate joins: same code, same ledger</h3>
<p>Binh only has the two <code>.tf</code> files (from Git) and no state file at all:</p>
<pre><code class="language-bash">cd ~/iac-lab/remote/binh
cp ../an/main.tf ../an/backend.tf .
terraform init
terraform plan</code></pre>
<div class="out">…
$ terraform plan
terraform_data.backend: Refreshing state... [id=52c91567-c32b-d592-fa91-013adc80d994]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<p>"No changes", and the <code>Refreshing state</code> line carries the very ID An created. In lesson 4.1, cloning the repo to another machine made Terraform want to create everything again. Not here, because the ledger no longer travels with a laptop.</p>

<h3>Two applies at once: the lock at work</h3>
<p>Open two windows. An's window runs an apply that takes 8 seconds. Meanwhile Binh presses apply:</p>
<pre><code class="language-bash"><span class="tok-comment"># An's window</span>
cd ~/iac-lab/remote/an
terraform apply -auto-approve -var release=v2 -var seconds=8
<span class="tok-comment"># Binh's window, within those 8 seconds</span>
cd ~/iac-lab/remote/binh
terraform apply -auto-approve -var release=v3
jq . ../store/labflow-dev/lock.json</code></pre>
<div class="out">$ terraform apply -auto-approve -var release=v3

Error: Error acquiring the state lock

Error message: HTTP remote state already locked:
ID=097a37b8-d4e0-6893-5bc0-f4e9f5b31520
Lock Info:
  ID:        b1ead088-cbb3-e270-1de5-f5641e844502
  Path:      
  Operation: OperationTypeApply
  Who:       you@your-machine
  Version:   1.5.7
  Created:   2026-12-08 13:19:01.43505 +0000 UTC
  Info:      


Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[exit 1]</div>
<div class="out">$ jq . ../store/labflow-dev/lock.json
{
  "ID": "097a37b8-d4e0-6893-5bc0-f4e9f5b31520",
  "Operation": "OperationTypeApply",
  "Info": "",
  "Who": "you@your-machine",
  "Version": "1.5.7",
  "Created": "2026-12-08T13:18:58.4331Z",
  "Path": ""
}</div>
<p>Binh is refused <strong>before</strong> reading the ledger or making a plan. An is unaffected and runs to the end:</p>
<div class="out">…
terraform_data.backend: Creation complete after 8s [id=363edb49-1dab-a3b3-4e0a-5985aa3e8bb2]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.

Outputs:

release = "v2"</div>
<p>The server log tells the whole story in five lines. <code>423</code> is the HTTP status "Locked":</p>
<div class="out">$ cat ../store/access.log
LOCK /labflow-dev -&gt; 200
GET /labflow-dev -&gt; 200
LOCK /labflow-dev -&gt; 423
POST /labflow-dev -&gt; 200
UNLOCK /labflow-dev -&gt; 200</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">LOCK</span><span class="lz-t">Hang the sign</span><span class="lz-d">Record who, what, when. If a sign is already there, stop.</span></div>
<div class="lz-step"><span class="lz-k">GET</span><span class="lz-t">Read the ledger</span><span class="lz-d">Take the newest copy, then refresh and plan.</span></div>
<div class="lz-step"><span class="lz-k">apply</span><span class="lz-t">Do the work</span><span class="lz-d">Create, change, delete resources. The sign stays up.</span></div>
<div class="lz-step"><span class="lz-k">POST</span><span class="lz-t">Write the ledger</span><span class="lz-d">Save a new copy with a higher serial.</span></div>
<div class="lz-step"><span class="lz-k">UNLOCK</span><span class="lz-t">Remove the sign</span><span class="lz-d">Only now can the next person enter.</span></div>
</div>
<p><code>plan</code> takes the lock too, so someone merely looking at a plan can make others wait briefly.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading the "Lock Info" block and believing it names the lock holder.</strong> Compare the two outputs above: the ID in <code>lock.json</code> (the real holder) matches the <code>ID=…</code> line right under "Error message", <em>not</em> the <code>ID</code> inside "Lock Info". With the <code>http</code> backend in this run, "Lock Info" describes the very run that was just refused. That is the behaviour of old versions such as 1.5.7: <strong>from Terraform 1.15 the <code>http</code> backend puts the real holder in "Lock Info"</strong>, so on your machine the two IDs are the same. Other backends may present it differently. The reliable way to learn who holds it: read the whole message, then check the lock store itself or the CI history.</p></div>

<h3>Wait instead of giving up: -lock-timeout</h3>
<p>The default lock wait is <code>0s</code>: see the sign, quit. <code>-lock-timeout=30s</code> tells Terraform to keep retrying for up to 30 seconds. The authoring machine let An run <code>release=v2b</code> for 6 seconds, then Binh ran:</p>
<pre><code class="language-bash">terraform apply -auto-approve -var release=v3 -lock-timeout=30s</code></pre>
<div class="out">$ terraform apply -auto-approve -var release=v3 -lock-timeout=30s
Acquiring state lock. This may take a few moments...
terraform_data.backend: Refreshing state... [id=65ccaacc-d89b-fe5e-fd7b-5eb11938774e]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.backend must be replaced
-/+ resource "terraform_data" "backend" {
      ~ id               = "65ccaacc-d89b-fe5e-fd7b-5eb11938774e" -&gt; (known after apply)
      ~ triggers_replace = [
          - "v2b",
          + "v3",
        ]
    }

Plan: 1 to add, 0 to change, 1 to destroy.
…
Changes to Outputs:
  ~ release = "v2b" -&gt; "v3"
…
Apply complete! Resources: 1 added, 0 changed, 1 destroyed.

Outputs:

release = "v3"</div>
<p>Binh waited, then planned <strong>after</strong> An had written, so the plan saw <code>v2b</code>. The ledger is intact. But look closely: the <code>v2b</code> that had just gone up was replaced by Binh's <code>v3</code>, and <code>-auto-approve</code> meant nobody read the plan.</p>
<div class="callout warn"><p><strong>A lock only queues people; it does not judge who is right.</strong> If Binh's code is older, after waiting Binh still overwrites An's work. Preventing that is the job of Git and process: merge the main branch first, apply from a single place, have someone read the plan.</p></div>
<p>cuongthai.com has met this kind of problem without any Terraform. On 19–20/08/2026, while releasing the desktop app, several working sessions all pressed release; GitHub Actions <code>concurrency:</code> only <em>queues</em> runs, it does not <em>block</em> duplicates. The fix was one single script that checks "no build is currently running" and "this version number has never been published".</p>

<h3>What if there is no lock: a change disappears</h3>
<p>The <code>http</code> backend only locks when you declare <code>lock_address</code>. Leave it out and you have a store without locking. Create this <code>main.tf</code> and put it in two folders, <code>nl-an</code> and <code>nl-binh</code>:</p>
<pre><code class="language-text">terraform {
  # No lock_address: this backend does not lock.
  backend "http" {
    address = "http://127.0.0.1:20320/no-lock"
  }
}

variable "records" {
  type = set(string)
}

variable "seconds" {
  type    = number
  default = 0
}

resource "terraform_data" "record" {
  for_each = var.records
  input    = each.key

  provisioner "local-exec" {
    command = "sleep &#36;{var.seconds}"
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ~/iac-lab/remote/nl-an ~/iac-lab/remote/nl-binh   <span class="tok-comment"># save the main.tf above into nl-an</span>
cp ~/iac-lab/remote/nl-an/main.tf ~/iac-lab/remote/nl-binh/
cd ~/iac-lab/remote/nl-an   &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve -var 'records=["www"]'
cd ~/iac-lab/remote/nl-binh &amp;&amp; terraform init

<span class="tok-comment"># An's window (slow, adds record api)</span>
cd ~/iac-lab/remote/nl-an
terraform apply -auto-approve -var 'records=["www","api"]' -var seconds=8
<span class="tok-comment"># Binh's window, right after (adds record docs)</span>
cd ~/iac-lab/remote/nl-binh
terraform apply -auto-approve -var 'records=["www","docs"]'
terraform state list</code></pre>
<p>Binh finishes first and everything looks fine:</p>
<div class="out">…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.record["docs"]
terraform_data.record["www"]</div>
<p>Then An finishes and also reports success:</p>
<div class="out">…
terraform_data.record["api"]: Creation complete after 8s [id=560c2ad5-0e07-d1f2-57bb-f785cb101739]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.</div>
<p>Ask the ledger again:</p>
<div class="out">$ terraform state list
terraform_data.record["api"]
terraform_data.record["www"]</div>
<p><code>docs</code> has vanished from the ledger. Both people saw "Apply complete!" and not one red line. On a real cloud the <code>docs</code> record would still exist with nobody managing it: an orphan.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">An reads ledger {www}</div><div class="lz-nsub">Starts creating api, which takes 8 seconds.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Binh also reads {www}</div><div class="lz-nsub">An has written nothing, so Binh does not know api is coming.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Binh writes {www, docs}</div><div class="lz-nsub">Finishes first.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">An writes {www, api}</div><div class="lz-nsub">Overwrites the whole ledger. docs is forgotten.</div></div></div>
</div>
<p>This is called a <strong>lost update</strong>. On 03/07/2026 cuongthai.com met the real-world version of "two runs racing": two deploy processes started automatically on a push to <code>main</code>, and the feed returned 500 errors because the database schema lagged behind the new image. On 06/07 they raced again; the backend container died with <code>Exited (137)</code> and orphan containers were left. The fix was to remove deploy-on-push and deploy only through one manually run script with a fixed order, which creates "one at a time" by hand.</p>

<h3>A stuck lock: the run died and the sign stayed</h3>
<p>A laptop runs out of battery, a CI job is cancelled, a process is killed: nobody takes the sign down. The authoring machine staged it by letting An run <code>release=v4</code> for 40 seconds and killing it halfway (<code>kill -9</code>). The last lines An managed to print:</p>
<div class="out">…
terraform_data.backend: Destroying... [id=857d22ca-2584-fb22-928c-0609ebd5b687]
terraform_data.backend: Destruction complete after 0s
terraform_data.backend: Creating...
terraform_data.backend: Provisioning with 'local-exec'...
terraform_data.backend (local-exec): Executing: ["/bin/sh" "-c" "sleep 40"]</div>
<p>From then on, anyone running <code>plan</code> is blocked:</p>
<div class="out">$ terraform plan

Error: Error acquiring the state lock

Error message: HTTP remote state already locked:
ID=c580adb3-69b2-afc9-7221-33e66944e025
…</div>
<p>Release it with <code>force-unlock</code> and the ID of <strong>the holder</strong> (the <code>ID=…</code> line). The authoring machine added <code>-force</code> to skip the confirmation; you should let it ask.</p>
<div class="out">$ terraform force-unlock -force c580adb3-69b2-afc9-7221-33e66944e025
Terraform state has been successfully unlocked!
…
$ terraform plan -var release=v4
terraform_data.backend: Refreshing state... [id=857d22ca-2584-fb22-928c-0609ebd5b687]
…
  # terraform_data.backend must be replaced
-/+ resource "terraform_data" "backend" {
      ~ id               = "857d22ca-2584-fb22-928c-0609ebd5b687" -&gt; (known after apply)
      ~ triggers_replace = [
          - "v3",
          + "v4",
        ]
    }

Plan: 1 to add, 0 to change, 1 to destroy.
…</div>
<p>Read this plan carefully. Before being killed, An had <strong>already destroyed</strong> the old resource (<code>Destruction complete</code>), but the ledger was never written, so the plan still lists the old ID as if it were alive. <code>terraform_data</code> has nothing in the real world to ask. With a real provider, refresh usually notices that an object is gone, but an object <em>created and never recorded</em> is noticed by nobody. After unlocking, compare against reality; do not apply right away.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Who holds it?</span><span class="lz-d">ID, creation time, operation, CI history.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Is it really dead?</span><span class="lz-d">Ask that person. Check whether the job still runs. If unsure, wait.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Back up the ledger</span><span class="lz-d">state pull into a file before touching anything.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">force-unlock ID</span><span class="lz-d">Only removes the lock; it does not change infrastructure.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">plan and read every line</span><span class="lz-d">Look for half-done work before you apply.</span></div>
</div>
<p><strong>Will a wrong ID be rejected?</strong> Do not count on it. The authoring machine tried: An's apply was still running and Binh typed a made-up ID:</p>
<pre><code class="language-bash"><span class="tok-comment"># An: terraform apply -auto-approve -var release=v5 -var seconds=8</span>
<span class="tok-comment"># the line above runs in An's window and is still in progress</span>
<span class="tok-comment"># the command below is typed in Bình's window, within those 8 seconds</span>
terraform force-unlock -force wrong-id</code></pre>
<div class="out">$ terraform force-unlock -force wrong-id
Terraform state has been successfully unlocked!
…</div>
<p>An's lock was removed while An was still running. The reason here: with the <code>http</code> backend in 1.5.7, <code>force-unlock</code> sends <code>UNLOCK</code> with an empty body, so the lab server has no ID to compare. Other backends may check more strictly; this lesson did not test them. And An's apply? It <strong>still finished and still wrote the ledger</strong> with <code>release=v5</code>, despite having lost its lock; during those 8 seconds anyone else could have got in. The conclusion stands: <strong>the safety catch is step 2, not the tool.</strong></p>
<div class="pitfall co-tieu-de"><p><strong>Trap — meeting a lock and adding <code>-lock=false</code> or <code>force-unlock</code> to save time.</strong> A "being edited" sign means someone may well be editing. Removing it unchecked takes you straight back to the lost update above. <code>-lock=false</code> is worse: you walk past the sign and leave it hanging.</p></div>

<h4>The apply changed infrastructure but the ledger could not be written: errored.tfstate</h4>
<p>This situation is specific to remote state. Resources have been created, changed or deleted, and just as the ledger is being written the network drops or the token expires. The store still holds the old ledger. So that the new one is not lost, Terraform writes it to a file called <code>errored.tfstate</code> in the directory you are running in.</p>
<p>The authoring machine ran this for real: An applies for 8 seconds, the tiny state server is stopped halfway (you can do that with Ctrl+C in the server window), then started again.</p>
<pre><code class="language-bash">terraform apply -auto-approve -var release=v2 -var seconds=8   <span class="tok-comment"># stop the store while this is running</span>
<span class="tok-comment"># start the store again: node kho-state.mjs (in ~/iac-lab/remote)</span>
ls
terraform plan -var release=v2                  <span class="tok-comment"># refused: the lock was not returned either, take ID= here</span>
terraform force-unlock &lt;ID&gt;
terraform state push errored.tfstate
terraform plan -var release=v2                  <span class="tok-comment"># compare</span></code></pre>
<p>The main part of the error message (trimmed):</p>
<div class="out">…
terraform_data.backend: Creation complete after 8s [id=0fac4815-a9b3-f8a8-91e5-718a63ea45e1]

Error: Failed to save state
…
Error: Failed to persist state to backend

The error shown above has prevented Terraform from writing the updated state
to the configured backend. To allow for recovery, the state has been written
to the file "errored.tfstate" in the current working directory.

Running "terraform apply" again at this point will create a forked state,
making it harder to recover.

To retry writing this state, use the following command:
    terraform state push errored.tfstate
…
Error: Error releasing the state lock
…</div>
<p><strong>Do not delete <code>errored.tfstate</code> and do not apply again.</strong> Right now it is the only record of what was just done. Applying again on the old ledger forks the ledger into two different histories, which is hard to untangle. Once the server is back:</p>
<div class="out">$ ls
backend.tf
errored.tfstate
main.tf
$ terraform plan -var release=v2

Error: Error acquiring the state lock

Error message: HTTP remote state already locked:
ID=588b9bf1-2076-f424-b146-ef93d7f30005
…</div>
<div class="out">$ terraform force-unlock -force 588b9bf1-2076-f424-b146-ef93d7f30005
Terraform state has been successfully unlocked!

The state has been unlocked, and Terraform commands should now be able to
obtain a new lock on the remote state.
$ terraform state push errored.tfstate
$ terraform plan -var release=v2
terraform_data.backend: Refreshing state... [id=0fac4815-a9b3-f8a8-91e5-718a63ea45e1]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Keep the file</span><span class="lz-d">Do not delete, do not apply. On CI, get the file out before the runner is destroyed.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Restore the connection</span><span class="lz-d">Fix the network or issue a new token.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Release a leftover lock</span><span class="lz-d">Follow the runbook above: force-unlock only once you are sure the run is dead.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">state push</span><span class="lz-d">terraform state push errored.tfstate uploads the new ledger.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">plan to compare</span><span class="lz-d">Expect "No changes". Otherwise read every line before doing anything else.</span></div>
</div>
<p><code>state push</code> refuses if the <code>lineage</code> differs or the ledger in the store has a higher <code>serial</code>, meaning someone wrote after you. In that case do not add <code>-force</code>; stop and compare the two. Once everything has been checked, delete <code>errored.tfstate</code>.</p>
<div class="callout danger"><p><code>errored.tfstate</code> is a full copy of the state, with <strong>secrets in clear text</strong>. Do not commit it or paste it into a chat or ticket. Check that <code>.gitignore</code> has <code>*.tfstate</code> (that pattern covers it too).</p></div>

<h3>Three traps in the backend block: variables, secrets, moving</h3>
<p><strong>First: the <code>backend</code> block accepts no variables.</strong> Writing <code>site-&#36;{var.env}</code> in the address gives:</p>
<div class="out">…
Error: Variables not allowed

  on backend.tf line 8, in terraform:
   8:     address = "http://127.0.0.1:20320/site-&#36;{var.env}"

Variables may not be used here.
…</div>
<p>The backend is read at <code>init</code>, before any variable exists. The standard answer is <strong>partial configuration</strong>: leave the block empty in code and put what differs per environment into a <code>.tfbackend</code> file.</p>
<pre><code class="language-text">terraform {
  backend "http" {} # the rest comes from -backend-config
}

resource "terraform_data" "site" {
  input = "labflow"
}</code></pre>
<p>The file <code>dev.http.tfbackend</code> (the <code>prod</code> one is identical except <code>site-dev</code> becomes <code>site-prod</code>):</p>
<pre><code class="language-text">address        = "http://127.0.0.1:20320/site-dev"
lock_address   = "http://127.0.0.1:20320/site-dev"
unlock_address = "http://127.0.0.1:20320/site-dev"</code></pre>
<p><strong>Second: a password passed with <code>-backend-config</code> is written to disk.</strong> Try it with a fake password (the lab server does not check it). In a new folder with the three files above:</p>
<pre><code class="language-bash">terraform init -backend-config=dev.http.tfbackend -backend-config=password=lab-only-pass-123
jq '.backend.config | {address, password}' .terraform/terraform.tfstate
terraform apply -auto-approve</code></pre>
<div class="out">…
$ jq '.backend.config | {address, password}' .terraform/terraform.tfstate
{
  "address": "http://127.0.0.1:20320/site-dev",
  "password": "lab-only-pass-123"
}
…</div>
<p>The file <code>.terraform/terraform.tfstate</code> is not your infrastructure state; it remembers the backend configuration, and it keeps the password in clear text. The documentation warns that values given with <code>-backend-config</code> or written in code also end up in plan files. So supply credentials through <strong>environment variables</strong>, and never commit the <code>.terraform/</code> folder.</p>
<p><strong>Third: moving the ledger.</strong> Point at <code>prod</code> without stating your intent and Terraform stops to ask:</p>
<pre><code class="language-bash">terraform init -backend-config=prod.http.tfbackend
terraform init -reconfigure -backend-config=prod.http.tfbackend
terraform plan</code></pre>
<div class="out">…
Error: Backend configuration changed

A change in the backend configuration has been detected, which may require
migrating existing state.

If you wish to attempt automatic migration of the state, use "terraform init
-migrate-state".
If you wish to store the current configuration with no changes to the state,
use "terraform init -reconfigure".
…
$ terraform plan

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.site will be created
  + resource "terraform_data" "site" {
      + id     = (known after apply)
      + input  = "labflow"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<table><thead><tr><th>Flag</th><th>What it does</th><th>Use when</th></tr></thead><tbody>
<tr><td><code>-migrate-state</code></td><td>Copies the ledger from the old place to the new one</td><td>Moving <em>the same infrastructure</em> to another store</td></tr>
<tr><td><code>-reconfigure</code></td><td>Disregards the old configuration, copies nothing</td><td>Switching to look at <em>another</em> ledger that already exists</td></tr>
</tbody></table>
<p>Above, <code>prod</code> is empty, so the plan wants to create. Had you run <code>-migrate-state</code> there, you would have copied the <code>dev</code> ledger into <code>prod</code>'s place: two environments managing one object.</p>

<h3>The s3 backend pointed at Cloudflare R2</h3>
<p>R2 speaks the S3 protocol, so you use the <code>s3</code> backend itself. First the chicken-and-egg problem: the bucket (a container for files) that holds state must exist <em>before</em> <code>init</code>. Create it in the dashboard, or with a small separate "bootstrap" configuration that uses local state. Use a <strong>dedicated bucket</strong>, not the web app's image bucket:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

variable "account_id" {
  type = string
}

# The bucket that will hold the state of OTHER configurations.
# This small configuration itself keeps local state.
resource "cloudflare_r2_bucket" "tfstate" {
  account_id = var.account_id
  name       = "labflow-tfstate"

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>The <code>cloudflare</code> provider takes its credentials from the environment variable <code>CLOUDFLARE_API_TOKEN</code>. It must be a <strong>Cloudflare API token allowed to edit R2 Storage</strong> at account level (permission group "Workers R2 Storage Write", usually shown as Edit in the dashboard). Save the <code>main.tf</code> above in its own directory and run:</p>
<pre><code class="language-bash">cd ~/iac-lab/remote/bootstrap          <span class="tok-comment"># a directory holding only this main.tf (mkdir first)</span>
read -rs CLOUDFLARE_API_TOKEN &amp;&amp; export CLOUDFLARE_API_TOKEN   <span class="tok-comment"># paste the token, Enter</span>
terraform init                          <span class="tok-comment"># downloads the provider, needs network</span>
terraform apply -var account_id=YOUR_ACCOUNT_ID
unset CLOUDFLARE_API_TOKEN              <span class="tok-comment"># done: drop the token from the shell</span></code></pre>
<p>The account needs an R2 subscription first (dashboard → R2 → complete the checkout): it has free monthly usage, and anything above that is billed. <code>YOUR_ACCOUNT_ID</code> is your account ID. This directory produces a local <code>terraform.tfstate</code>: <strong>keep it</strong> (lose it and Terraform no longer knows it manages the bucket) and <strong>do not commit it</strong>. This part was not run in this lesson.</p>
<p>Only once the bucket exists do you create the <strong>second token</strong>, for the backend: an R2 API token with <strong>Object Read &amp; Write</strong> permission, scoped to exactly this bucket. It only reads and writes objects and cannot create buckets, so it is no use for the bootstrap step above. The dashboard gives you an Access Key ID and a Secret Access Key; the backend reads them from <code>AWS_ACCESS_KEY_ID</code> and <code>AWS_SECRET_ACCESS_KEY</code> (the names say AWS because this is the s3 backend). The configuration:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.11.0" # use_lockfile is GA from 1.11

  backend "s3" {
    bucket = "labflow-tfstate"
    key    = "dns/dev/terraform.tfstate"
    region = "auto"

    # Your Cloudflare account ID goes here (an identifier, not a password).
    endpoints = { s3 = "https://ACCOUNT_ID.r2.cloudflarestorage.com" }

    use_lockfile   = true
    use_path_style = true

    # R2 is not AWS: turn off the AWS-only checks.
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
  }
}</code></pre>
<p>Read it in three groups. <code>bucket</code> and <code>key</code> are the drawer and the ledger's name; <code>region = "auto"</code> is the value R2 uses. <code>endpoints</code> and <code>use_path_style</code> send Terraform to R2 instead of AWS. The <code>skip_*</code> flags turn off checks R2 does not have. The example on Cloudflare's page writes the keys straight into the backend block; do not copy that part, for the reason in the previous section.</p>
<p><strong>Versions matter.</strong> The authoring machine's 1.5.7 does not know <code>use_lockfile</code>:</p>
<div class="out">…
Error: Unsupported argument

  on backend.tf line 6, in terraform:
   6:     use_lockfile = true

An argument named "use_lockfile" is not expected here.
…</div>
<table><thead><tr><th>Terraform version</th><th>What arrived (per the official CHANGELOG)</th></tr></thead><tbody>
<tr><td>1.6.0</td><td>The <code>endpoints</code> block and <code>use_path_style</code> replace <code>endpoint</code> and <code>force_path_style</code></td></tr>
<tr><td>1.6.1 / 1.6.3</td><td><code>skip_requesting_account_id</code> (described in 1.6.1 for compatible APIs) / <code>skip_s3_checksum</code> added</td></tr>
<tr><td>1.10.0</td><td>S3 can lock by itself, no DynamoDB needed</td></tr>
<tr><td>1.11.0</td><td>That locking is generally available (GA); DynamoDB arguments are deprecated</td></tr>
</tbody></table>
<pre><code class="language-bash">read -rs AWS_ACCESS_KEY_ID &amp;&amp; export AWS_ACCESS_KEY_ID           <span class="tok-comment"># paste, Enter</span>
read -rs AWS_SECRET_ACCESS_KEY &amp;&amp; export AWS_SECRET_ACCESS_KEY
terraform version                     <span class="tok-comment"># must be 1.11 or newer</span>
terraform init                        <span class="tok-comment"># with existing local state: terraform init -migrate-state</span>
terraform plan</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no R2 account and its Terraform is 1.5.7; the backend block only passed <code>terraform fmt -check</code>) — on your machine you should see:</strong> <code>init</code> reports the <code>s3</code> backend configured; after the first apply the bucket holds the object <code>dns/dev/terraform.tfstate</code>; while an apply is running there is also <code>terraform.tfstate.tflock</code>. <strong>Done when:</strong> you run two applies at once from two windows and the second is refused because of the lock. Until you have seen that refusal, do not believe you have locking.</p></div>
<p>This kind of lock is a <strong>conditional write</strong>: "create the <code>.tflock</code> file only if it does not exist". R2's documentation lists <code>If-None-Match</code> as supported on <code>PutObject</code>. It is the same idea as the <code>wx</code> flag in the tiny server. A small simulation shows the difference between with and without the condition:</p>
<pre><code class="language-javascript">// MÔ PHỎNG of a conditional write ("create only if absent"), the idea behind use_lockfile.
import http from 'node:http';

const objects = new Map();
const server = http.createServer(async (req, res) =&gt; {
  let body = '';
  for await (const chunk of req) body += chunk;
  if (req.method === 'PUT') {
    if (req.headers['if-none-match'] === '*' &amp;&amp; objects.has(req.url)) res.statusCode = 412;
    else objects.set(req.url, body);
  } else if (req.method === 'DELETE') {
    objects.delete(req.url);
    res.statusCode = 204;
  }
  res.end();
});

await new Promise((ok) =&gt; server.listen(20330, '127.0.0.1', ok));
const lock = 'http://127.0.0.1:20330/labflow-tfstate/dns/dev/terraform.tfstate.tflock';
const put = (who, headers) =&gt; fetch(lock, { method: 'PUT', body: who, headers });

try {
  console.log('MÔ PHỎNG (không phải R2/S3 thật) — quy tắc theo developers.cloudflare.com/r2/api/s3/api/');
  for (const headers of [{}, { 'If-None-Match': '*' }]) {
    await fetch(lock, { method: 'DELETE' });
    console.log(headers['If-None-Match'] ? '&#92;nPUT with If-None-Match: *' : 'PUT without a condition');
    const results = await Promise.all(['an', 'binh'].map((who) =&gt; put(who, headers)));
    const codes = results.map((r) =&gt; r.status).sort();
    console.log(&#96;  two writers at once -&gt; HTTP &#36;{codes.join(' and ')}&#96;);
    console.log(&#96;  writers who think they hold the lock: &#36;{codes.filter((c) =&gt; c === 200).length}&#96;);
  }
} finally {
  server.close();
}</code></pre>
<pre><code class="language-bash">node sim-s3-lock.mjs</code></pre>
<div class="out">$ node sim-s3-lock.mjs
MÔ PHỎNG (không phải R2/S3 thật) — quy tắc theo developers.cloudflare.com/r2/api/s3/api/
PUT without a condition
  two writers at once -&gt; HTTP 200 and 200
  writers who think they hold the lock: 2

PUT with If-None-Match: *
  two writers at once -&gt; HTTP 200 and 412
  writers who think they hold the lock: 1</div>
<p>(The first line of the output is Vietnamese for "SIMULATION, not real R2/S3, rules follow" that page.) The simulation keeps exactly one rule: with <code>If-None-Match: *</code> and the lock already present, answer <code>412</code>. It skips request signing, permissions, flaky networks and everything else about real R2.</p>
<div class="callout danger"><p><strong>R2 lacks something important: bucket versioning.</strong> R2's S3 compatibility page lists <code>GetBucketVersioning</code> and <code>PutBucketVersioning</code> as unimplemented (read on 08/12/2026, check again). Meanwhile Terraform's documentation highly recommends enabling versioning on the state bucket. On R2 you must <strong>keep copies yourself</strong> (see "Versioning the state"). R2 "bucket locks" are something else: they block overwriting and deleting and keep no old copies, so putting one on the state file would stop Terraform from writing.</p></div>

<h3>The PostgreSQL backend: use what you already know</h3>
<p>You already run PostgreSQL for your projects. The <code>pg</code> backend stores state in a table named <code>states</code>, one row per workspace (the default one is named <code>default</code>). The documentation requires PostgreSQL 10 or newer.</p>
<pre><code class="language-text">terraform {
  backend "pg" {
    schema_name = "labflow_dev" # connection string comes from PG_CONN_STR
  }
}</code></pre>
<pre><code class="language-bash">createdb tfstate_lab                                  <span class="tok-comment"># the database must already exist</span>
export PG_CONN_STR='postgres://localhost/tfstate_lab?sslmode=disable'   <span class="tok-comment"># local machine only</span>
<span class="tok-comment"># in a new folder, copy an's main.tf and save the backend.tf above:</span>
terraform init
terraform apply -var seconds=30
<span class="tok-comment"># type yes; then in another window (same folder, same PG_CONN_STR), while apply is running:</span>
psql tfstate_lab -c "select locktype, objid, pid, granted from pg_locks where locktype = 'advisory'"
terraform plan
<span class="tok-comment"># after the apply finishes:</span>
psql tfstate_lab -c "select name, length(data) from labflow_dev.states"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine could not start a temporary PostgreSQL server at writing time; the backend block only passed <code>terraform fmt -check</code>) — on your machine you should see:</strong> after apply, one row <code>default</code> in the <code>states</code> table of schema <code>labflow_dev</code>; during apply, an <code>advisory</code> lock in <code>pg_locks</code>; <code>terraform plan</code> in a second window refused. <strong>Done when:</strong> you saw all three. If <code>createdb</code> or <code>psql</code> asks for a user, add the user name to the commands and the connection string.</p></div>
<p>An <strong>advisory lock</strong> is a lock the application names itself and asks PostgreSQL to hold; it is tied to the connection. For that reason, per the documentation, the <code>pg</code> backend does <em>not</em> support <code>force-unlock</code>: when the connection drops, the lock is released automatically. That beats a lock file left behind forever. The price:</p>
<p><strong>When the lock stays although the run is broken.</strong> A sleeping laptop or a half-dead network can leave the server unaware that the connection is gone, so the lock is not released. Then:</p>
<ol>
<li>Run the <code>pg_locks</code> query above again, in the database that holds the state, and note the <code>pid</code> (the server process number of the holding connection). Other applications may use advisory locks too, so do not pick blindly.</li>
<li>See whose connection it is, then <strong>confirm the run is really dead</strong>: ask whoever ran it, check the CI job.</li>
<li>End the connection. The lock goes with it. Then run <code>terraform plan</code> and read it carefully.</li>
</ol>
<pre><code class="language-sql">-- replace &lt;pid&gt; with the number from pg_locks: whose connection is it, since when?
select pid, usename, client_addr, backend_start, state
from pg_stat_activity
where pid = &lt;pid&gt;;

-- run only once you are sure that run is dead; t means the termination was sent
select pg_terminate_backend(&lt;pid&gt;);</code></pre>
<p>To terminate it you must be a superuser, a member of the role that owns the connection, or have the privileges of <code>pg_signal_backend</code>. This part was not run in this lesson.</p>
<ul>
<li>The table keeps only the <strong>current copy</strong>, no history. You must back it up yourself.</li>
<li>For a remote server do not use <code>sslmode=disable</code>, and do not expose the PostgreSQL port to the Internet just to hold state.</li>
<li>Do not store state in the very database that the same configuration builds. If the VPS dies you lose both the infrastructure and the ledger describing it.</li>
</ul>

<h3>HCP Terraform (formerly Terraform Cloud)</h3>
<p>This is a service run by HashiCorp: it stores state, locks, keeps history, controls access and can also run plan/apply for you. You use a <code>cloud</code> block instead of a <code>backend</code> block; a configuration cannot have both.</p>
<pre><code class="language-text">terraform {
  cloud {
    organization = "labflow-lab" # your HCP Terraform organization

    workspaces {
      name = "labflow-dev"
    }
  }
}

# Something to record, so that the first apply writes a state version.
resource "terraform_data" "hello" {
  input = "labflow"
}</code></pre>
<p><strong>Read this before typing: where will your <code>plan</code> run?</strong> HCP has an <strong>execution mode</strong>. A new workspace follows its project's default, and the project follows the organization; that is usually <strong>Remote</strong>, unless the organization or project says otherwise. So you type <code>terraform plan</code> on your laptop, but plan and apply run on HashiCorp's machines.</p>
<table><thead><tr><th>Mode</th><th>Where plan/apply run</th><th>Where Cloudflare or VPS tokens go</th><th>State</th></tr></thead><tbody>
<tr><td>Remote</td><td>HashiCorp's machines</td><td>Workspace variables in HCP</td><td>Held by the workspace</td></tr>
<tr><td>Local</td><td>Your machine</td><td>Your machine (environment variables)</td><td>Held by the workspace</td></tr>
</tbody></table>
<p>To use HCP only for keeping state: open the <code>labflow-dev</code> workspace → <strong>Settings</strong> → <strong>General</strong> → <strong>Execution Mode</strong> → choose <strong>Local</strong> (Custom) → <strong>Save settings</strong>. Do it after <code>init</code> (when the workspace exists) and before <code>plan</code>.</p>
<pre><code class="language-bash">terraform login      <span class="tok-comment"># opens a browser to create a token; the token is saved on your machine</span>
terraform init
<span class="tok-comment"># stop here: check Execution Mode in the workspace's Settings</span>
terraform plan
terraform apply      <span class="tok-comment"># read the plan, then type yes</span></code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no HCP Terraform account) — on your machine you should see:</strong> after <code>init</code>, a workspace <code>labflow-dev</code> in your organization; after an apply, the workspace's States page gains a version. <strong>Done when:</strong> you can open that version on the web. The organization name is your own. The free plan and its limits change over time, so check the current pricing page.</p></div>
<p>In Local mode, variables declared on the workspace are not used. Per the documentation you can also roll back to an older state version in the UI; it warns that this can produce orphaned or duplicated resources.</p>

<h3>Versioning the state: keep a way back</h3>
<p>Versioning means keeping every write instead of overwriting. The tiny server does exactly that, one new file per <code>POST</code>. The authoring machine ran the <code>errored.tfstate</code> scene against a separate store, so the list and the <code>serial</code> numbers below do not include it. If you did it on the same store, you will have more versions and a higher <code>serial</code>: that does not mean you did something wrong. This is the store after the other experiments above:</p>
<pre><code class="language-bash">for f in ../store/labflow-dev/v*.tfstate; do jq -r --arg f "&#36;{f##*/}" '"&#92;($f)  serial=&#92;(.serial)  release=&#92;(.outputs.release.value)"' "$f"; done</code></pre>
<div class="out">$ for f in ../store/labflow-dev/v*.tfstate; do jq -r --arg f "&#36;{f##*/}" '"&#92;($f)  serial=&#92;(.serial)  release=&#92;(.outputs.release.value)"' "$f"; done
v001.tfstate  serial=1  release=v1
v002.tfstate  serial=2  release=v2
v003.tfstate  serial=3  release=v2b
v004.tfstate  serial=4  release=v3
v005.tfstate  serial=5  release=v5</div>
<p>The <code>release</code> column has no value <code>v4</code>: the killed run never wrote the ledger. The value <code>v5</code> is there: that is An's <code>-var release=v5</code> run from "A stuck lock", whose lock was removed halfway with a wrong ID but which still finished. Each store handles history its own way:</p>
<table><thead><tr><th>Store</th><th>Locking</th><th>Version history</th><th>Clearing a stuck lock</th></tr></thead><tbody>
<tr><td>Local</td><td>Only on your machine</td><td>One <code>.backup</code> copy</td><td>—</td></tr>
<tr><td>Amazon S3</td><td><code>use_lockfile</code> (1.11+)</td><td>Bucket versioning</td><td><code>force-unlock</code></td></tr>
<tr><td>R2 (s3 backend)</td><td><code>use_lockfile</code>, test it yourself</td><td><strong>Back up yourself</strong></td><td><code>force-unlock</code></td></tr>
<tr><td>PostgreSQL</td><td>Advisory lock</td><td><strong>Back up yourself</strong></td><td>End the holding connection with <code>pg_terminate_backend</code> (see the PostgreSQL section)</td></tr>
<tr><td>HCP Terraform</td><td>Built in</td><td>Built in</td><td>Unlock in the workspace UI</td></tr>
</tbody></table>
<p>Where there is no history, use <code>terraform state pull</code> (prints the current ledger wherever it lives). The script <code>backup-state.sh</code> below names copies by time and <code>serial</code>, and passed <code>shellcheck</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Keep a dated copy of the current state. Run inside a configuration directory.
set -euo pipefail
umask 077 # new files readable by you only

dir="&#36;{STATE_BACKUP_DIR:-$HOME/iac-state-backup}"
mkdir -p "$dir"
tmp="$dir/.pulling"
terraform state pull &gt;"$tmp"
serial="$(jq -er '.serial' "$tmp")" # fails on an empty or broken file
out="$dir/$(date -u +%Y%m%dT%H%M%SZ)-serial&#36;{serial}.tfstate"
mv "$tmp" "$out"
echo "saved $out"</code></pre>
<p>Save it as <code>~/iac-lab/remote/backup-state.sh</code>, run <code>chmod +x</code>, then call it from a configuration folder (for example <code>binh</code>). By default copies go to <code>~/iac-state-backup</code>; the authoring machine set <code>STATE_BACKUP_DIR</code> so they land in <code>remote/backup</code>:</p>
<pre><code class="language-bash">cd ~/iac-lab/remote/binh
STATE_BACKUP_DIR=../backup ../backup-state.sh
ls -l ../backup | awk 'NR&gt;1 {print $1, $NF}'</code></pre>
<div class="out">$ ../backup-state.sh
saved ~/iac-lab/remote/backup/20261208T131927Z-serial5.tfstate
$ ls -l ../backup | awk 'NR&gt;1 {print $1, $NF}'
-rw-------@ 20261208T131927Z-serial5.tfstate</div>
<p>The <code>-rw-------</code> permission comes from <code>umask 077</code>. It is still clear text: keep it outside the repo and encrypt it before sending it elsewhere (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>). A copy never test-restored is not known to work; restoring and rehearsing is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</p>

<h3>The attacker's view: the key to the ledger opens the whole infrastructure</h3>
<p>Whoever gets the R2 key pair or the <code>PG_CONN_STR</code> string can <em>read</em> every secret in state and <em>write</em> a forged ledger so that your next apply deletes the wrong thing. Where would they find it? A <code>.terraform/</code> folder packaged by mistake, shell history, and CI logs. In March 2025 the action <code>tj-actions/changed-files</code> (a popular reusable block for GitHub Actions) had code injected that leaked secrets into CI logs (CVE-2025-30066).</p>
<p>Defences: a token that opens only the state bucket; different tokens for dev and prod; keys read from environment variables; actions pinned by SHA (the full commit hash); and if it leaks, revoke the token, then rotate every secret that was ever in state.</p>

<h3>What about cuongthai.com, and when you do not need this yet</h3>
<p>cuongthai.com is one VPS running Docker Compose, one operator, deployed by a script; images and video live on R2. If DNS and buckets move into Terraform, the lightest choice is to add <em>one dedicated R2 bucket</em> for state, since R2 is already familiar and no extra server needs care. Never share the bucket or the key with web data: on 10/10/2026, running tests on a personal machine with real R2 keys left junk in the production bucket, and 98 files had to be cleaned up by hand.</p>
<p><strong>Not needed yet:</strong> you are learning alone, resources are fake as in this lesson, and losing them is harmless. Local state is enough, as long as you do not commit it. <strong>Needed at once when:</strong> a second person appears, CI runs apply, or rebuilding after losing the ledger would hurt. A SWP391 team project where two people change infrastructure already qualifies.</p>

<h3>How companies do it</h3>
<ul>
<li>State lives in a remote backend with locking, encryption, history and narrow read access. Each environment and each layer has its own ledger (different <code>key</code> or workspace).</li>
<li>Apply runs from CI, one run at a time, with an approver (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a>). Laptops only plan; many places do not even let a laptop write prod state.</li>
<li>There is a <strong>runbook</strong> for stuck locks: who may <code>force-unlock</code> and what must be confirmed first.</li>
<li>Outsourcing projects: the state store is usually dictated by the client (S3, Azure Storage, GitLab, HCP…). Your job is to read the backend block, not to change it.</li>
<li><strong>Intern, week one:</strong> ask "where is the state, what access do I have, which Terraform version runs". Open <code>backend.tf</code> and the <code>.tfbackend</code> files and check which environment you point at <em>before</em> typing <code>plan</code>. On a lock error, tell your mentor; do not remove it yourself.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern) "Where is state stored, and why not commit it to Git?"</strong> Sample answer: in a remote backend with locking and narrow access; Git cannot lock, goes stale easily, and state holds secrets in clear text. <em>Follow-up:</em> "A private repo is fine, right?" No: whoever reads the repo reads the secrets, history keeps them forever, and two branches produce two ledgers. <em>Common mistake:</em> saying only "so the team can share" and forgetting locks and secrets.</p>
<p><strong>2. (Intern/fresher) "What if two people apply at once?"</strong> Sample: with a locking backend the second is refused or waits per <code>-lock-timeout</code>; without locking you can get a lost update and orphaned objects. <em>Follow-up:</em> "With locks, why can they still overwrite each other?" A lock only queues; older code running later still reverts. <em>Common mistake:</em> "Terraform merges both changes".</p>
<p><strong>3. (1–2 years) "CI has reported a stuck lock since yesterday. What do you do?"</strong> Sample: see who holds it, confirm the job is dead, back up state, <code>force-unlock</code> the right ID, plan and compare with reality. <em>Follow-up:</em> "Why plan again?" A half-done apply may have created or deleted things without recording them. <em>Common mistake:</em> answering "<code>-lock=false</code>" straight away.</p>
<p><strong>4. (3+ years) "How would you choose a backend for a team already on Cloudflare?"</strong> Sample: compare the four jobs: sharing, locking, history, access. R2 is cheap to operate but lacks bucket versioning, so it needs separate backups; PostgreSQL must be run by you; HCP has much built in but adds one more vendor holding secrets. <em>Follow-up:</em> "How do you verify locking on an S3-compatible service?" Overlap two applies against a test bucket. <em>Common mistake:</em> assuming "S3-compatible" means identical to S3 in every feature.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save <code>kho-state.mjs</code> in <code>~/iac-lab/remote</code> and run it. To start over, stop it and delete the <code>store</code>, <code>an</code> and <code>binh</code> folders, then <code>mkdir</code> those two again.</li>
<li>In <code>an</code>: create <code>main.tf</code>, apply, add <code>backend.tf</code>, run <code>terraform init -migrate-state</code>. In <code>binh</code>: copy both files, <code>init</code>, <code>plan</code>.</li>
<li>Cause a collision: <code>an</code> runs <code>terraform apply -auto-approve -var release=v2 -var seconds=20</code>, <code>binh</code> runs <code>terraform plan</code>. Read <code>../store/labflow-dev/lock.json</code> and point to the line in the error message that identifies the holder.</li>
<li>Cause a stuck lock: run again with <code>release=v3 -var seconds=60</code>, then from another window <code>kill -9</code> that terraform process (find its number with <code>pgrep -fl terraform</code>). Follow the five runbook steps to unlock.</li>
<li>Run <code>backup-state.sh</code> in <code>binh</code>, then open the copy with <code>jq .serial</code>.</li>
</ol><p><strong>Done when:</strong> in step 2 <code>binh</code>'s plan prints "No changes"; step 3 shows "Error acquiring the state lock" and you point at the ID matching <code>lock.json</code>; in step 4 <code>plan</code> works again after unlocking; in step 5 the <code>serial</code> in your copy equals the <code>serial</code> of the newest <code>.tfstate</code> file in <code>store/labflow-dev</code>.</p></div>
<p>Applying this to your own project is Milestone 4 in the <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-5-lab">chapter 4 lab</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Backend</span><span class="v">Decides where state lives and whether it can lock.</span></div>
<div class="kv"><span class="k">State lock</span><span class="v">The "being edited" sign: one writing run at a time.</span></div>
<div class="kv"><span class="k">Lost update</span><span class="v">A later writer wipes out an earlier writer's change.</span></div>
<div class="kv"><span class="k">Partial configuration</span><span class="v">The missing parts of a backend block are supplied at init.</span></div>
<div class="kv"><span class="k">Conditional write</span><span class="v">Write only if a condition holds, such as the object not existing yet.</span></div>
<div class="kv"><span class="k">Advisory lock</span><span class="v">A lock an application asks PostgreSQL to hold, tied to the connection.</span></div>
<div class="kv"><span class="k">Versioning</span><span class="v">Keeping old copies so there is a way back.</span></div>
<div class="kv"><span class="k">Bootstrap</span><span class="v">Building what must exist first, such as the state bucket.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Move state to a shared store with a backend block and <code>init -migrate-state</code>; afterwards plan must say "No changes".</li>
<li>A lock makes the second run stop or wait; without one a change can vanish while everyone sees "success".</li>
<li><code>force-unlock</code> only after you are sure the holder is dead; then read the plan.</li>
<li>Keep secret keys out of the backend block and <code>-backend-config</code>: they sit in clear text under <code>.terraform/</code>.</li>
<li>R2 uses the <code>s3</code> backend with <code>use_lockfile</code> (Terraform 1.11+) but has no bucket versioning, so back up yourself.</li>
<li><code>pg</code> locks with advisory locks and keeps no history; HCP Terraform has both locking and history built in.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Terraform: backend configuration</span><span class="lc-sub">Partial configuration, credential warnings, why variables are not allowed.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Terraform: s3 backend</span><span class="lc-sub">use_lockfile, endpoints, skip_* flags, permissions for the lock file.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/terraform/advanced-topics/remote-backend/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare: R2 as a remote backend</span><span class="lc-sub">Cloudflare's official example; remember to move the keys into environment variables.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/api/s3/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">R2: S3 API compatibility</span><span class="lc-sub">Which operations exist and which do not, including versioning and conditional writes.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/pg" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Terraform: pg backend</span><span class="lc-sub">Arguments, environment variables, advisory locks, table layout.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/locking" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Terraform: State locking</span><span class="lc-sub">When locking happens, force-unlock and its warning.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cloud-docs/workspaces/state" target="_blank" rel="noopener">
  <span class="lc-ico">🕘</span>
  <span class="lc-body"><span class="lc-title">HCP Terraform: workspace state</span><span class="lc-sub">Version history and how to roll back.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory CVE-2025-30066 (tj-actions/changed-files)</span><span class="lc-sub">Why CI logs and third-party actions are a path for leaked secrets.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · State từ xa và khoá</span>
<h2>Cả đội phải dùng chung một cuốn sổ, và mỗi lúc chỉ một người được cầm bút</h2>
<p class="lead">Sổ nằm trên laptop của bạn thì đồng đội không thấy, máy hỏng là mất. Học xong bài này bạn chuyển được state lên backend (nơi cất state) từ xa, tự tay thấy khoá chặn người thứ hai, biết gỡ khoá kẹt cho đúng, cấu hình được Cloudflare R2, PostgreSQL và HCP Terraform, và tự giữ được các phiên bản cũ của sổ.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State: backend S3, khoá và lệch cấu hình</a>: trên AWS, bạn để state trong bucket S3 có versioning (giữ phiên bản) và bật <code>use_lockfile</code>; người apply thứ hai bị từ chối. Bài này không làm lại phần AWS. Ta mổ cơ chế khoá, xem nó hỏng ra sao, rồi sang những nơi cất sổ khác: R2, PostgreSQL, HCP Terraform.</p></div>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Node 22 trở lên, <code>jq</code>, và hiểu <code>serial</code>/<code>lineage</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">bài 4.1</a>. Các mục chạy thật không cần mạng hay tài khoản cloud. Output chạy bằng Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn macOS; ID, giờ của bạn sẽ khác. Tên người và tên máy trong thông tin khoá đã được che thành <code>you@your-machine</code>.</p>

<h3>Tủ sổ chung và tấm biển "đang sửa, đừng vào"</h3>
<p>Hình dung văn phòng địa chính. Sổ đỏ không nằm trong cặp của một cán bộ mà ở <strong>tủ chung</strong>. Ai mở sổ ra sửa thì treo biển "đang sửa, đừng vào" lên tủ. Sửa xong mới gỡ biển. Người đến sau thấy biển thì chờ hoặc quay về.</p>
<p>Trong Terraform, cái tủ là <strong>backend</strong> (nơi cất và phục vụ state). Tấm biển là <strong>state lock</strong> (khoá state). Một backend tốt cho đội cần lo bốn việc:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cất chung</span><span class="lz-v">Mọi người và máy CI (máy chạy tự động) đọc cùng một bản state.</span></div>
<div class="lz-layer"><span class="lz-k">Khoá</span><span class="lz-v">Mỗi lúc chỉ một lượt chạy được ghi.</span></div>
<div class="lz-layer"><span class="lz-k">Phiên bản</span><span class="lz-v">Giữ bản cũ để còn đường lùi khi bản mới hỏng.</span></div>
<div class="lz-layer"><span class="lz-k">Quyền và mã hoá</span><span class="lz-v">Ít người đọc được, vì state chứa bí mật dạng rõ. Học kỹ ở bài 4.3.</span></div>
</div>
<p>Không phải backend nào cũng đủ cả bốn. Đó là câu hỏi bạn phải đặt ra mỗi lần chọn.</p>

<h3>Tự dựng một kho state tí hon để nhìn thấy mọi thứ</h3>
<p>R2 hay S3 làm việc sau lưng bạn nên khó hình dung. Terraform có sẵn backend <code>http</code>: nó chỉ gửi vài request (yêu cầu) HTTP tới một địa chỉ. Ta viết máy chủ đó bằng Node, khoảng 60 dòng, để <strong>nhìn thấy</strong> Terraform xin khoá, đọc, ghi, trả khoá. Lưu thành <code>~/iac-lab/remote/kho-state.mjs</code>:</p>
<pre><code class="language-javascript">// Kho state tí hon cho backend "http" của Terraform. Chỉ cho lab: 127.0.0.1, không xác thực, không TLS.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.PORT ?? 20320);
const ROOT = process.env.STORE ?? 'store';

const server = http.createServer(async (req, res) =&gt; {
  const url = new URL(req.url, 'http://localhost');
  const name = url.pathname.slice(1).replace(/[^a-z0-9-]/gi, '_');
  const dir = path.join(ROOT, name);
  fs.mkdirSync(dir, { recursive: true });
  const lock = path.join(dir, 'lock.json');
  let body = '';
  for await (const chunk of req) body += chunk;
  const versions = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.tfstate')).sort();

  let status = 200;
  let reply = '';
  if (req.method === 'GET') {
    if (versions.length) reply = fs.readFileSync(path.join(dir, versions.at(-1)));
    else status = 404;
  } else if (req.method === 'LOCK') {
    try {
      fs.writeFileSync(lock, body, { flag: 'wx' }); // chỉ tạo khi tệp chưa tồn tại
    } catch {
      status = 423; // Locked (đang khoá): trả về thông tin người đang giữ
      reply = fs.readFileSync(lock);
    }
  } else if (req.method === 'UNLOCK') {
    fs.rmSync(lock, { force: true });
  } else if (req.method === 'POST') {
    const holder = fs.existsSync(lock) ? JSON.parse(fs.readFileSync(lock)).ID : null;
    if (holder &amp;&amp; holder !== url.searchParams.get('ID')) {
      status = 409; // người khác đang giữ khoá: từ chối ghi
    } else {
      const next = String(versions.length + 1).padStart(3, '0'); // không bao giờ ghi đè
      fs.writeFileSync(path.join(dir, &#96;v&#36;{next}.tfstate&#96;), body);
    }
  } else {
    status = 405;
  }
  fs.appendFileSync(path.join(ROOT, 'access.log'), &#96;&#36;{req.method} /&#36;{name} -&gt; &#36;{status}&#92;n&#96;);
  res.writeHead(status);
  res.end(reply);
});

server.listen(PORT, '127.0.0.1', () =&gt; console.log(&#96;state server on http://127.0.0.1:&#36;{PORT}&#96;));
setTimeout(() =&gt; server.close(() =&gt; process.exit(0)), 30 * 60 * 1000).unref();</code></pre>
<p>Bốn động tác: <code>GET</code> đọc bản mới nhất, <code>LOCK</code> treo biển, <code>POST</code> ghi bản mới, <code>UNLOCK</code> gỡ biển. Mấu chốt là cờ <code>wx</code> ("tạo tệp, nhưng thất bại nếu đã có"). Việc kiểm và việc tạo xảy ra trong <strong>một bước</strong>, nên hai người không thể cùng thắng. Mọi loại khoá trong bài đều là biến thể của ý này. Máy chủ lab không có mật khẩu và không mã hoá đường truyền; đừng bao giờ đưa nó ra mạng. Nó tự tắt sau 30 phút.</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/remote/an ~/iac-lab/remote/binh
cd ~/iac-lab/remote
node kho-state.mjs          <span class="tok-comment"># để cửa sổ này chạy, mở cửa sổ khác cho phần sau</span></code></pre>

<h3>Chuyển sổ từ laptop lên kho: init -migrate-state</h3>
<p>Bắt đầu như mọi đồ án: một người, state cục bộ. Tạo <code>~/iac-lab/remote/an/main.tf</code> (An là người thứ nhất). Tài nguyên <code>terraform_data</code> đóng vai "deploy backend", có thể cho chạy chậm để dễ tạo va chạm:</p>
<pre><code class="language-text">variable "release" {
  type    = string
  default = "v1"
}

variable "seconds" {
  type        = number
  default     = 0
  description = "How long the fake deploy takes"
}

# Đóng vai "deploy backend": cố ý chạy chậm.
resource "terraform_data" "backend" {
  triggers_replace = [var.release]

  provisioner "local-exec" {
    command = "sleep &#36;{var.seconds}"
  }
}

output "release" {
  value = var.release
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/remote/an
terraform init
terraform apply -auto-approve
ls</code></pre>
<div class="out">…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

release = "v1"
$ ls
main.tf
terraform.tfstate</div>
<p>Sổ đang nằm cạnh code. Giờ thêm tệp <code>backend.tf</code> trong cùng thư mục:</p>
<pre><code class="language-text">terraform {
  backend "http" {
    address        = "http://127.0.0.1:20320/labflow-dev"
    lock_address   = "http://127.0.0.1:20320/labflow-dev"
    unlock_address = "http://127.0.0.1:20320/labflow-dev"
  }
}</code></pre>
<p>Thử <code>plan</code> ngay, Terraform chặn lại:</p>
<div class="out">$ terraform plan

Error: Backend initialization required, please run "terraform init"

Reason: Initial configuration of the requested backend "http"
…</div>
<p>Đổi chỗ cất sổ là việc phải làm có chủ ý, qua <code>init</code>:</p>
<pre><code class="language-bash">terraform init -migrate-state      <span class="tok-comment"># đọc câu hỏi, đúng chỗ thì gõ yes</span>
wc -c terraform.tfstate terraform.tfstate.backup
ls ../store/labflow-dev
terraform state list</code></pre>
<p>Máy soạn chạy thêm cờ <code>-force-copy</code> để tự trả lời "yes"; bạn nên bỏ cờ đó và tự đọc câu hỏi.</p>
<div class="out">…
Successfully configured the backend "http"! Terraform will automatically
use this backend unless the backend configuration changes.
…
$ wc -c terraform.tfstate terraform.tfstate.backup
       0 terraform.tfstate
     921 terraform.tfstate.backup
     921 total
$ ls ../store/labflow-dev
v001.tfstate
$ terraform state list
terraform_data.backend</div>
<p>Tệp cục bộ còn 0 byte, kho đã có <code>v001.tfstate</code>, và <code>state list</code> vẫn thấy tài nguyên vì giờ nó hỏi kho. Để ý <code>terraform.tfstate.backup</code>: nó <strong>vẫn nằm trên máy bạn</strong> với toàn bộ nội dung cũ. Có bí mật trong đó thì xử lý nó như tệp mật khẩu.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sao lưu sổ hiện tại</span><span class="lz-d">terraform state pull ra một tệp để ngoài repo.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Viết khối backend</span><span class="lz-d">Chưa có gì di chuyển. plan sẽ từ chối chạy.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">init -migrate-state</span><span class="lz-d">Terraform chép sổ cũ sang chỗ mới.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Kiểm bằng plan</span><span class="lz-d">Phải ra "No changes". Ra "to add" nghĩa là đang đọc một sổ trống.</span></div>
</div>

<h3>Đồng đội vào cuộc: cùng code, cùng sổ</h3>
<p>Bình chỉ có hai tệp <code>.tf</code> (lấy từ Git), không có tệp state nào:</p>
<pre><code class="language-bash">cd ~/iac-lab/remote/binh
cp ../an/main.tf ../an/backend.tf .
terraform init
terraform plan</code></pre>
<div class="out">…
$ terraform plan
terraform_data.backend: Refreshing state... [id=52c91567-c32b-d592-fa91-013adc80d994]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<p>"No changes", và dòng <code>Refreshing state</code> mang đúng ID mà An tạo. Ở bài 4.1, người clone repo sang máy khác bị đòi tạo lại hết. Ở đây thì không, vì sổ không còn đi theo laptop.</p>

<h3>Hai người apply cùng lúc: khoá làm việc</h3>
<p>Mở hai cửa sổ. Cửa sổ An chạy một lượt apply mất 8 giây. Trong lúc đó, cửa sổ Bình bấm apply:</p>
<pre><code class="language-bash"><span class="tok-comment"># cửa sổ An</span>
cd ~/iac-lab/remote/an
terraform apply -auto-approve -var release=v2 -var seconds=8
<span class="tok-comment"># cửa sổ Bình, trong vòng 8 giây đó</span>
cd ~/iac-lab/remote/binh
terraform apply -auto-approve -var release=v3
jq . ../store/labflow-dev/lock.json</code></pre>
<div class="out">$ terraform apply -auto-approve -var release=v3

Error: Error acquiring the state lock

Error message: HTTP remote state already locked:
ID=097a37b8-d4e0-6893-5bc0-f4e9f5b31520
Lock Info:
  ID:        b1ead088-cbb3-e270-1de5-f5641e844502
  Path:      
  Operation: OperationTypeApply
  Who:       you@your-machine
  Version:   1.5.7
  Created:   2026-12-08 13:19:01.43505 +0000 UTC
  Info:      


Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[exit 1]</div>
<div class="out">$ jq . ../store/labflow-dev/lock.json
{
  "ID": "097a37b8-d4e0-6893-5bc0-f4e9f5b31520",
  "Operation": "OperationTypeApply",
  "Info": "",
  "Who": "you@your-machine",
  "Version": "1.5.7",
  "Created": "2026-12-08T13:18:58.4331Z",
  "Path": ""
}</div>
<p>Bình bị từ chối <strong>trước khi</strong> đọc sổ hay lập plan. An không hề hấn gì và chạy tới cuối:</p>
<div class="out">…
terraform_data.backend: Creation complete after 8s [id=363edb49-1dab-a3b3-4e0a-5985aa3e8bb2]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.

Outputs:

release = "v2"</div>
<p>Nhật ký của kho cho thấy toàn bộ câu chuyện bằng năm dòng. <code>423</code> là mã HTTP "Locked" (đang khoá):</p>
<div class="out">$ cat ../store/access.log
LOCK /labflow-dev -&gt; 200
GET /labflow-dev -&gt; 200
LOCK /labflow-dev -&gt; 423
POST /labflow-dev -&gt; 200
UNLOCK /labflow-dev -&gt; 200</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">LOCK</span><span class="lz-t">Treo biển</span><span class="lz-d">Ghi ai, làm gì, lúc nào. Đã có biển thì dừng ngay.</span></div>
<div class="lz-step"><span class="lz-k">GET</span><span class="lz-t">Đọc sổ</span><span class="lz-d">Lấy bản mới nhất, rồi refresh và lập plan.</span></div>
<div class="lz-step"><span class="lz-k">apply</span><span class="lz-t">Làm thật</span><span class="lz-d">Tạo, sửa, xoá tài nguyên. Biển vẫn treo.</span></div>
<div class="lz-step"><span class="lz-k">POST</span><span class="lz-t">Ghi sổ</span><span class="lz-d">Lưu bản mới với serial lớn hơn.</span></div>
<div class="lz-step"><span class="lz-k">UNLOCK</span><span class="lz-t">Gỡ biển</span><span class="lz-d">Người tiếp theo mới vào được.</span></div>
</div>
<p><code>plan</code> cũng xin khoá, nên người đang xem plan có thể làm người khác phải chờ một chút.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc khối "Lock Info" rồi tưởng đó là người đang giữ khoá.</strong> So hai output trên: ID trong <code>lock.json</code> (người giữ thật) trùng dòng <code>ID=…</code> ngay dưới "Error message", <em>không</em> trùng <code>ID</code> trong "Lock Info". Với backend <code>http</code> ở lượt chạy này, "Lock Info" mô tả chính lượt vừa bị từ chối. Đó là cách của bản cũ như 1.5.7: <strong>từ Terraform 1.15, backend <code>http</code> ghi đúng người đang giữ vào "Lock Info"</strong>, nên trên máy bạn hai ID sẽ trùng nhau. Backend khác có thể trình bày khác. Cách chắc nhất để biết ai đang giữ: đọc hết thông báo, rồi kiểm trên chính nơi cất khoá hoặc lịch sử CI.</p></div>

<h3>Chờ thay vì bỏ cuộc: -lock-timeout</h3>
<p>Mặc định thời gian chờ khoá là <code>0s</code>: thấy biển là thôi. Cờ <code>-lock-timeout=30s</code> bảo Terraform thử lại trong tối đa 30 giây. Máy soạn cho An chạy <code>release=v2b</code> mất 6 giây, rồi Bình chạy:</p>
<pre><code class="language-bash">terraform apply -auto-approve -var release=v3 -lock-timeout=30s</code></pre>
<div class="out">$ terraform apply -auto-approve -var release=v3 -lock-timeout=30s
Acquiring state lock. This may take a few moments...
terraform_data.backend: Refreshing state... [id=65ccaacc-d89b-fe5e-fd7b-5eb11938774e]

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.backend must be replaced
-/+ resource "terraform_data" "backend" {
      ~ id               = "65ccaacc-d89b-fe5e-fd7b-5eb11938774e" -&gt; (known after apply)
      ~ triggers_replace = [
          - "v2b",
          + "v3",
        ]
    }

Plan: 1 to add, 0 to change, 1 to destroy.
…
Changes to Outputs:
  ~ release = "v2b" -&gt; "v3"
…
Apply complete! Resources: 1 added, 0 changed, 1 destroyed.

Outputs:

release = "v3"</div>
<p>Bình chờ, rồi lập plan <strong>sau khi</strong> An ghi xong, nên plan thấy <code>v2b</code>. Sổ không hỏng. Nhưng nhìn kỹ: bản <code>v2b</code> vừa lên đã bị <code>v3</code> của Bình thay mất, và <code>-auto-approve</code> khiến không ai đọc plan.</p>
<div class="callout warn"><p><strong>Khoá chỉ xếp hàng, không phân xử đúng sai.</strong> Code của Bình cũ hơn thì sau khi chờ, Bình vẫn đè lên việc của An. Chống chuyện đó là việc của Git và quy trình: gộp nhánh chính trước, apply từ một chỗ duy nhất, có người đọc plan.</p></div>
<p>cuongthai.com từng gặp đúng loại này, dù không dính Terraform. Ngày 19–20/08/2026, khi phát hành app desktop, nhiều phiên làm việc cùng bấm phát hành; <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn</em> việc trùng. Cách sửa là một script duy nhất kiểm "không có lượt dựng nào đang chạy" và "số phiên bản chưa từng công bố".</p>

<h3>Nếu không có khoá thì sao: một thay đổi biến mất</h3>
<p>Backend <code>http</code> chỉ khoá khi bạn khai <code>lock_address</code>. Bỏ nó đi, ta có một kho không khoá. Tạo <code>main.tf</code> sau, chép vào hai thư mục <code>nl-an</code> và <code>nl-binh</code>:</p>
<pre><code class="language-text">terraform {
  # Không có lock_address: backend này không khoá.
  backend "http" {
    address = "http://127.0.0.1:20320/no-lock"
  }
}

variable "records" {
  type = set(string)
}

variable "seconds" {
  type    = number
  default = 0
}

resource "terraform_data" "record" {
  for_each = var.records
  input    = each.key

  provisioner "local-exec" {
    command = "sleep &#36;{var.seconds}"
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ~/iac-lab/remote/nl-an ~/iac-lab/remote/nl-binh   <span class="tok-comment"># lưu main.tf ở trên vào nl-an</span>
cp ~/iac-lab/remote/nl-an/main.tf ~/iac-lab/remote/nl-binh/
cd ~/iac-lab/remote/nl-an   &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve -var 'records=["www"]'
cd ~/iac-lab/remote/nl-binh &amp;&amp; terraform init

<span class="tok-comment"># cửa sổ An (chạy chậm, thêm bản ghi api)</span>
cd ~/iac-lab/remote/nl-an
terraform apply -auto-approve -var 'records=["www","api"]' -var seconds=8
<span class="tok-comment"># cửa sổ Bình, ngay sau đó (thêm bản ghi docs)</span>
cd ~/iac-lab/remote/nl-binh
terraform apply -auto-approve -var 'records=["www","docs"]'
terraform state list</code></pre>
<p>Bình xong trước, mọi thứ trông ổn:</p>
<div class="out">…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.record["docs"]
terraform_data.record["www"]</div>
<p>Rồi An xong, và cũng báo thành công:</p>
<div class="out">…
terraform_data.record["api"]: Creation complete after 8s [id=560c2ad5-0e07-d1f2-57bb-f785cb101739]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.</div>
<p>Hỏi lại sổ:</p>
<div class="out">$ terraform state list
terraform_data.record["api"]
terraform_data.record["www"]</div>
<p><code>docs</code> đã biến khỏi sổ. Cả hai đều thấy "Apply complete!", không dòng đỏ nào. Với cloud thật, bản ghi <code>docs</code> vẫn tồn tại nhưng không ai quản: một vật mồ côi.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">An đọc sổ {www}</div><div class="lz-nsub">Bắt đầu tạo api, mất 8 giây.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bình cũng đọc sổ {www}</div><div class="lz-nsub">An chưa ghi gì, nên Bình không biết api sắp có.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bình ghi {www, docs}</div><div class="lz-nsub">Xong trước.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">An ghi {www, api}</div><div class="lz-nsub">Đè cả cuốn sổ. docs mất dấu.</div></div></div>
</div>
<p>Đây gọi là <strong>lost update</strong> (mất cập nhật). Ngày 03/07/2026, cuongthai.com gặp bản đời thật của chuyện "hai lượt chạy đua nhau": hai quy trình deploy tự chạy khi push lên <code>main</code>, feed trả lỗi 500 vì schema CSDL đi sau ảnh mới. Ngày 06/07 lại đua, container backend chết <code>Exited (137)</code> và còn container mồ côi. Cách sửa là bỏ deploy-khi-push, chỉ deploy bằng một script chạy tay theo trình tự cố định, tức là tự tạo ra "mỗi lúc một người".</p>

<h3>Khoá kẹt: lượt chạy chết mà biển còn treo</h3>
<p>Laptop sập pin, job CI bị huỷ, tiến trình bị giết: không ai gỡ biển. Máy soạn giả cảnh đó bằng cách cho An chạy <code>release=v4</code> mất 40 giây rồi giết ngang (<code>kill -9</code>) giữa chừng. Dòng cuối An kịp in:</p>
<div class="out">…
terraform_data.backend: Destroying... [id=857d22ca-2584-fb22-928c-0609ebd5b687]
terraform_data.backend: Destruction complete after 0s
terraform_data.backend: Creating...
terraform_data.backend: Provisioning with 'local-exec'...
terraform_data.backend (local-exec): Executing: ["/bin/sh" "-c" "sleep 40"]</div>
<p>Sau đó ai chạy <code>plan</code> cũng bị chặn:</p>
<div class="out">$ terraform plan

Error: Error acquiring the state lock

Error message: HTTP remote state already locked:
ID=c580adb3-69b2-afc9-7221-33e66944e025
…</div>
<p>Gỡ bằng <code>force-unlock</code> với ID của <strong>người đang giữ</strong> (dòng <code>ID=…</code>). Máy soạn thêm <code>-force</code> để bỏ câu hỏi xác nhận; bạn nên để nó hỏi.</p>
<div class="out">$ terraform force-unlock -force c580adb3-69b2-afc9-7221-33e66944e025
Terraform state has been successfully unlocked!
…
$ terraform plan -var release=v4
terraform_data.backend: Refreshing state... [id=857d22ca-2584-fb22-928c-0609ebd5b687]
…
  # terraform_data.backend must be replaced
-/+ resource "terraform_data" "backend" {
      ~ id               = "857d22ca-2584-fb22-928c-0609ebd5b687" -&gt; (known after apply)
      ~ triggers_replace = [
          - "v3",
          + "v4",
        ]
    }

Plan: 1 to add, 0 to change, 1 to destroy.
…</div>
<p>Đọc kỹ plan này. Trước khi bị giết, An <strong>đã xoá</strong> tài nguyên cũ (<code>Destruction complete</code>), nhưng sổ chưa kịp ghi, nên plan vẫn liệt kê ID cũ như thể nó còn sống. <code>terraform_data</code> không có gì ngoài đời để hỏi lại. Với provider thật, bước refresh thường phát hiện vật đã mất, nhưng vật <em>đã tạo mà chưa ghi sổ</em> thì không ai phát hiện hộ. Mở khoá xong phải đối chiếu thực tế, đừng apply ngay.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Ai đang giữ?</span><span class="lz-d">ID, giờ tạo, thao tác, lịch sử CI.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Nó chết thật chưa?</span><span class="lz-d">Hỏi người đó. Xem job còn chạy không. Chưa chắc thì chờ.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Sao lưu sổ</span><span class="lz-d">state pull ra một tệp trước khi đụng vào.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">force-unlock ID</span><span class="lz-d">Chỉ gỡ khoá; lệnh này không sửa hạ tầng.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">plan và đọc từng dòng</span><span class="lz-d">Tìm vật làm dở trước khi apply.</span></div>
</div>
<p><strong>Nếu gõ sai ID thì có bị chặn không?</strong> Đừng trông vào đó. Máy soạn thử: An đang apply thật, Bình gõ một ID bịa:</p>
<pre><code class="language-bash"><span class="tok-comment"># An: terraform apply -auto-approve -var release=v5 -var seconds=8</span>
<span class="tok-comment"># dòng trên chạy ở cửa sổ An, đang dở dang</span>
<span class="tok-comment"># lệnh dưới gõ ở cửa sổ Bình, trong 8 giây đó</span>
terraform force-unlock -force wrong-id</code></pre>
<div class="out">$ terraform force-unlock -force wrong-id
Terraform state has been successfully unlocked!
…</div>
<p>Khoá của An bị gỡ trong lúc An còn đang chạy. Lý do ở đây: với backend <code>http</code> bản 1.5.7, lệnh <code>force-unlock</code> gửi <code>UNLOCK</code> với thân rỗng, nên máy chủ lab không có gì để so ID. Backend khác có thể kiểm chặt hơn; bài chưa chạy thử. Còn lượt apply của An thì sao? Nó <strong>vẫn chạy xong và vẫn ghi sổ</strong> với <code>release=v5</code>, dù đã mất khoá; trong 8 giây đó người khác hoàn toàn có thể chen vào. Kết luận không đổi: <strong>chốt an toàn là bước 2, không phải công cụ.</strong></p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gặp khoá là thêm <code>-lock=false</code> hoặc <code>force-unlock</code> cho nhanh.</strong> Biển "đang sửa" có nghĩa là có thể đang có người sửa. Gỡ khi chưa kiểm tức là quay về đúng cảnh mất cập nhật ở mục trên. <code>-lock=false</code> còn tệ hơn: bạn tự đi qua biển và để nguyên nó đó.</p></div>

<h4>Apply đã đổi hạ tầng nhưng không ghi được sổ: errored.tfstate</h4>
<p>Đây là tình huống riêng của state từ xa. Tài nguyên đã tạo, sửa, xoá xong, đúng lúc ghi sổ thì đứt mạng hoặc token hết hạn. Sổ trên kho vẫn là bản cũ. Để không mất bản mới, Terraform ghi nó thành tệp <code>errored.tfstate</code> ngay trong thư mục đang chạy.</p>
<p>Máy soạn chạy thật cảnh này: An apply 8 giây, giữa chừng kho tí hon bị tắt (bạn làm được bằng Ctrl+C ở cửa sổ máy chủ), sau đó bật lại.</p>
<pre><code class="language-bash">terraform apply -auto-approve -var release=v2 -var seconds=8   <span class="tok-comment"># tắt kho khi lệnh này đang chạy</span>
<span class="tok-comment"># bật lại kho: node kho-state.mjs (ở ~/iac-lab/remote)</span>
ls
terraform plan -var release=v2                  <span class="tok-comment"># bị chặn: khoá cũng chưa được trả, lấy ID= ở đây</span>
terraform force-unlock &lt;ID&gt;
terraform state push errored.tfstate
terraform plan -var release=v2                  <span class="tok-comment"># đối chiếu</span></code></pre>
<p>Phần chính của thông báo lỗi (đã lược):</p>
<div class="out">…
terraform_data.backend: Creation complete after 8s [id=0fac4815-a9b3-f8a8-91e5-718a63ea45e1]

Error: Failed to save state
…
Error: Failed to persist state to backend

The error shown above has prevented Terraform from writing the updated state
to the configured backend. To allow for recovery, the state has been written
to the file "errored.tfstate" in the current working directory.

Running "terraform apply" again at this point will create a forked state,
making it harder to recover.

To retry writing this state, use the following command:
    terraform state push errored.tfstate
…
Error: Error releasing the state lock
…</div>
<p><strong>Đừng xoá <code>errored.tfstate</code> và đừng apply lại.</strong> Lúc này nó là bản ghi duy nhất của những gì vừa làm. Apply lại trên sổ cũ sẽ tạo ra hai nhánh sổ khác nhau, rất khó gỡ. Máy chủ khôi phục xong:</p>
<div class="out">$ ls
backend.tf
errored.tfstate
main.tf
$ terraform plan -var release=v2

Error: Error acquiring the state lock

Error message: HTTP remote state already locked:
ID=588b9bf1-2076-f424-b146-ef93d7f30005
…</div>
<div class="out">$ terraform force-unlock -force 588b9bf1-2076-f424-b146-ef93d7f30005
Terraform state has been successfully unlocked!

The state has been unlocked, and Terraform commands should now be able to
obtain a new lock on the remote state.
$ terraform state push errored.tfstate
$ terraform plan -var release=v2
terraform_data.backend: Refreshing state... [id=0fac4815-a9b3-f8a8-91e5-718a63ea45e1]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Giữ nguyên tệp</span><span class="lz-d">Không xoá, không apply. Chạy trên CI thì lấy tệp ra trước khi máy chạy bị huỷ.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Khôi phục kết nối</span><span class="lz-d">Sửa mạng hoặc cấp token mới.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Gỡ khoá nếu còn kẹt</span><span class="lz-d">Theo runbook ở trên: chắc lượt chạy đã chết rồi mới force-unlock.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">state push</span><span class="lz-d">terraform state push errored.tfstate đưa bản mới lên kho.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">plan để đối chiếu</span><span class="lz-d">Mong đợi "No changes". Khác thì đọc từng dòng trước khi làm gì tiếp.</span></div>
</div>
<p><code>state push</code> từ chối nếu <code>lineage</code> khác hoặc sổ trên kho có <code>serial</code> cao hơn, tức là có người đã ghi sau bạn. Khi đó đừng thêm <code>-force</code>; hãy dừng và so hai bản. Khi đã đối chiếu xong thì xoá <code>errored.tfstate</code>.</p>
<div class="callout danger"><p><code>errored.tfstate</code> là một bản state đầy đủ, <strong>bí mật nằm dạng rõ</strong>. Không commit, không dán vào chat hay ticket. Kiểm <code>.gitignore</code> có <code>*.tfstate</code> (mẫu này bắt được cả nó).</p></div>

<h3>Ba cái bẫy của khối backend: biến, bí mật, đổi chỗ</h3>
<p><strong>Thứ nhất: khối <code>backend</code> không nhận biến.</strong> Viết <code>site-&#36;{var.env}</code> trong địa chỉ:</p>
<div class="out">…
Error: Variables not allowed

  on backend.tf line 8, in terraform:
   8:     address = "http://127.0.0.1:20320/site-&#36;{var.env}"

Variables may not be used here.
…</div>
<p>Backend được đọc ở <code>init</code>, trước khi có biến nào. Cách làm chuẩn là <strong>partial configuration</strong> (cấu hình từng phần): để trống trong code, đưa phần khác nhau giữa các môi trường vào tệp <code>.tfbackend</code>.</p>
<pre><code class="language-text">terraform {
  backend "http" {} # phần còn lại lấy từ -backend-config
}

resource "terraform_data" "site" {
  input = "labflow"
}</code></pre>
<p>Tệp <code>dev.http.tfbackend</code> (bản <code>prod</code> giống hệt, chỉ đổi <code>site-dev</code> thành <code>site-prod</code>):</p>
<pre><code class="language-text">address        = "http://127.0.0.1:20320/site-dev"
lock_address   = "http://127.0.0.1:20320/site-dev"
unlock_address = "http://127.0.0.1:20320/site-dev"</code></pre>
<p><strong>Thứ hai: mật khẩu truyền qua <code>-backend-config</code> bị ghi xuống đĩa.</strong> Thử với mật khẩu giả (kho lab không kiểm nó). Trong một thư mục mới chứa ba tệp trên:</p>
<pre><code class="language-bash">terraform init -backend-config=dev.http.tfbackend -backend-config=password=lab-only-pass-123
jq '.backend.config | {address, password}' .terraform/terraform.tfstate
terraform apply -auto-approve</code></pre>
<div class="out">…
$ jq '.backend.config | {address, password}' .terraform/terraform.tfstate
{
  "address": "http://127.0.0.1:20320/site-dev",
  "password": "lab-only-pass-123"
}
…</div>
<p>Tệp <code>.terraform/terraform.tfstate</code> không phải state hạ tầng; nó ghi nhớ cấu hình backend, và giữ mật khẩu dạng rõ. Tài liệu cảnh báo giá trị đưa bằng <code>-backend-config</code> hoặc viết thẳng trong code còn đi vào cả tệp plan. Vì thế đưa thông tin xác thực bằng <strong>biến môi trường</strong>, và không bao giờ commit thư mục <code>.terraform/</code>.</p>
<p><strong>Thứ ba: đổi chỗ cất sổ.</strong> Trỏ sang <code>prod</code> mà không nói rõ ý định, Terraform dừng lại hỏi:</p>
<pre><code class="language-bash">terraform init -backend-config=prod.http.tfbackend
terraform init -reconfigure -backend-config=prod.http.tfbackend
terraform plan</code></pre>
<div class="out">…
Error: Backend configuration changed

A change in the backend configuration has been detected, which may require
migrating existing state.

If you wish to attempt automatic migration of the state, use "terraform init
-migrate-state".
If you wish to store the current configuration with no changes to the state,
use "terraform init -reconfigure".
…
$ terraform plan

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.site will be created
  + resource "terraform_data" "site" {
      + id     = (known after apply)
      + input  = "labflow"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<table><thead><tr><th>Cờ</th><th>Làm gì</th><th>Dùng khi</th></tr></thead><tbody>
<tr><td><code>-migrate-state</code></td><td>Chép sổ ở chỗ cũ sang chỗ mới</td><td>Dời <em>cùng một hạ tầng</em> sang kho khác</td></tr>
<tr><td><code>-reconfigure</code></td><td>Bỏ qua cấu hình cũ, không chép gì</td><td>Chuyển sang xem sổ <em>khác</em> đã có sẵn</td></tr>
</tbody></table>
<p>Ở trên <code>prod</code> đang trống nên plan đòi tạo mới. Nếu chạy <code>-migrate-state</code> ở đó, bạn đã chép sổ của <code>dev</code> sang chỗ của <code>prod</code>: hai môi trường cùng quản một vật.</p>

<h3>Backend s3 trỏ vào Cloudflare R2</h3>
<p>R2 nói được giao thức S3, nên dùng chính backend <code>s3</code>. Trước hết là chuyện con gà quả trứng: bucket (thùng chứa tệp) giữ state phải có <em>trước</em> khi <code>init</code>. Tạo nó bằng dashboard, hoặc bằng một cấu hình "bootstrap" (mồi đầu) nhỏ riêng, dùng state cục bộ. Dùng <strong>bucket riêng</strong>, không dùng chung bucket ảnh của web:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

variable "account_id" {
  type = string
}

# Bucket sẽ giữ state của các cấu hình KHÁC.
# Riêng cấu hình nhỏ này dùng state cục bộ.
resource "cloudflare_r2_bucket" "tfstate" {
  account_id = var.account_id
  name       = "labflow-tfstate"

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>Provider <code>cloudflare</code> lấy quyền từ biến môi trường <code>CLOUDFLARE_API_TOKEN</code>. Đây phải là một <strong>API token của Cloudflare có quyền sửa R2 Storage</strong> ở cấp tài khoản (nhóm quyền "Workers R2 Storage Write", trên dashboard thường ghi là Edit). Lưu <code>main.tf</code> ở trên vào một thư mục riêng rồi chạy:</p>
<pre><code class="language-bash">cd ~/iac-lab/remote/bootstrap          <span class="tok-comment"># thư mục chỉ chứa main.tf này (mkdir trước)</span>
read -rs CLOUDFLARE_API_TOKEN &amp;&amp; export CLOUDFLARE_API_TOKEN   <span class="tok-comment"># dán token, Enter</span>
terraform init                          <span class="tok-comment"># tải provider, cần mạng</span>
terraform apply -var account_id=YOUR_ACCOUNT_ID
unset CLOUDFLARE_API_TOKEN              <span class="tok-comment"># xong việc thì bỏ token khỏi shell</span></code></pre>
<p>Tài khoản phải đăng ký gói R2 trước (dashboard → R2 → hoàn tất bước checkout): có phần miễn phí mỗi tháng, dùng vượt thì bị tính tiền. <code>YOUR_ACCOUNT_ID</code> là account ID của bạn. Thư mục này sinh ra <code>terraform.tfstate</code> cục bộ: <strong>giữ lại</strong> (mất nó thì Terraform không còn biết mình quản bucket) và <strong>không commit</strong>. Phần này chưa chạy trong bài.</p>
<p>Bucket có rồi mới tạo <strong>token thứ hai</strong>, dành cho backend: một API token cho R2 với quyền <strong>Object Read &amp; Write</strong>, giới hạn đúng vào bucket này. Token này chỉ đọc, ghi đối tượng, không tạo được bucket, nên không dùng cho bước bootstrap ở trên. Dashboard đưa bạn một Access Key ID và một Secret Access Key; backend đọc chúng từ <code>AWS_ACCESS_KEY_ID</code> và <code>AWS_SECRET_ACCESS_KEY</code> (tên có chữ AWS vì đây là backend s3). Cấu hình:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.11.0" # use_lockfile chính thức (GA) từ 1.11

  backend "s3" {
    bucket = "labflow-tfstate"
    key    = "dns/dev/terraform.tfstate"
    region = "auto"

    # Điền account ID Cloudflare của bạn (mã định danh, không phải mật khẩu).
    endpoints = { s3 = "https://ACCOUNT_ID.r2.cloudflarestorage.com" }

    use_lockfile   = true
    use_path_style = true

    # R2 không phải AWS: tắt các bước kiểm chỉ AWS mới có.
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
  }
}</code></pre>
<p>Đọc theo ba nhóm. <code>bucket</code>, <code>key</code> là ngăn tủ và tên cuốn sổ; <code>region = "auto"</code> là giá trị R2 dùng. <code>endpoints</code> và <code>use_path_style</code> bảo Terraform gọi tới R2 thay vì AWS. Các cờ <code>skip_*</code> tắt những bước kiểm mà R2 không có. Ví dụ trên trang Cloudflare viết khoá thẳng vào khối backend; đừng chép chỗ đó, vì lý do ở mục trước.</p>
<p><strong>Phiên bản quan trọng.</strong> Máy soạn 1.5.7 không hiểu <code>use_lockfile</code>:</p>
<div class="out">…
Error: Unsupported argument

  on backend.tf line 6, in terraform:
   6:     use_lockfile = true

An argument named "use_lockfile" is not expected here.
…</div>
<table><thead><tr><th>Bản Terraform</th><th>Có gì (theo CHANGELOG chính thức)</th></tr></thead><tbody>
<tr><td>1.6.0</td><td>Khối <code>endpoints</code> và <code>use_path_style</code> thay cho <code>endpoint</code>, <code>force_path_style</code></td></tr>
<tr><td>1.6.1 / 1.6.3</td><td><code>skip_requesting_account_id</code> (1.6.1 mô tả cho API tương thích) / thêm <code>skip_s3_checksum</code></td></tr>
<tr><td>1.10.0</td><td>S3 tự khoá được, không cần DynamoDB</td></tr>
<tr><td>1.11.0</td><td>Khoá đó chính thức (GA); các tham số DynamoDB bị đánh dấu ngừng dùng</td></tr>
</tbody></table>
<pre><code class="language-bash">read -rs AWS_ACCESS_KEY_ID &amp;&amp; export AWS_ACCESS_KEY_ID           <span class="tok-comment"># dán, Enter</span>
read -rs AWS_SECRET_ACCESS_KEY &amp;&amp; export AWS_SECRET_ACCESS_KEY
terraform version                     <span class="tok-comment"># phải từ 1.11 trở lên</span>
terraform init                        <span class="tok-comment"># đã có state cục bộ thì: terraform init -migrate-state</span>
terraform plan</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản R2, Terraform là 1.5.7; khối backend chỉ qua <code>terraform fmt -check</code>) — trên máy bạn, cần thấy:</strong> <code>init</code> báo cấu hình backend <code>s3</code> thành công; trong bucket xuất hiện đối tượng <code>dns/dev/terraform.tfstate</code> sau lần apply đầu; trong lúc một lượt apply đang chạy có thêm <code>terraform.tfstate.tflock</code>. <strong>Đạt khi:</strong> mở hai cửa sổ apply cùng lúc và cửa sổ thứ hai bị từ chối vì khoá. Chưa thấy bị từ chối thì chưa được tin là có khoá.</p></div>
<p>Khoá kiểu này là một <strong>conditional write</strong> (ghi có điều kiện): "chỉ tạo tệp <code>.tflock</code> nếu chưa có". Tài liệu R2 ghi <code>PutObject</code> hỗ trợ <code>If-None-Match</code>. Đây là cùng ý với cờ <code>wx</code> trong kho tí hon. Một mô phỏng nhỏ cho thấy khác biệt giữa có và không có điều kiện:</p>
<pre><code class="language-javascript">// MÔ PHỎNG lệnh ghi có điều kiện ("chỉ tạo khi chưa có"), ý tưởng đằng sau use_lockfile.
import http from 'node:http';

const objects = new Map();
const server = http.createServer(async (req, res) =&gt; {
  let body = '';
  for await (const chunk of req) body += chunk;
  if (req.method === 'PUT') {
    if (req.headers['if-none-match'] === '*' &amp;&amp; objects.has(req.url)) res.statusCode = 412;
    else objects.set(req.url, body);
  } else if (req.method === 'DELETE') {
    objects.delete(req.url);
    res.statusCode = 204;
  }
  res.end();
});

await new Promise((ok) =&gt; server.listen(20330, '127.0.0.1', ok));
const lock = 'http://127.0.0.1:20330/labflow-tfstate/dns/dev/terraform.tfstate.tflock';
const put = (who, headers) =&gt; fetch(lock, { method: 'PUT', body: who, headers });

try {
  console.log('MÔ PHỎNG (không phải R2/S3 thật) — quy tắc theo developers.cloudflare.com/r2/api/s3/api/');
  for (const headers of [{}, { 'If-None-Match': '*' }]) {
    await fetch(lock, { method: 'DELETE' });
    console.log(headers['If-None-Match'] ? '&#92;nPUT with If-None-Match: *' : 'PUT without a condition');
    const results = await Promise.all(['an', 'binh'].map((who) =&gt; put(who, headers)));
    const codes = results.map((r) =&gt; r.status).sort();
    console.log(&#96;  two writers at once -&gt; HTTP &#36;{codes.join(' and ')}&#96;);
    console.log(&#96;  writers who think they hold the lock: &#36;{codes.filter((c) =&gt; c === 200).length}&#96;);
  }
} finally {
  server.close();
}</code></pre>
<pre><code class="language-bash">node sim-s3-lock.mjs</code></pre>
<div class="out">$ node sim-s3-lock.mjs
MÔ PHỎNG (không phải R2/S3 thật) — quy tắc theo developers.cloudflare.com/r2/api/s3/api/
PUT without a condition
  two writers at once -&gt; HTTP 200 and 200
  writers who think they hold the lock: 2

PUT with If-None-Match: *
  two writers at once -&gt; HTTP 200 and 412
  writers who think they hold the lock: 1</div>
<p>Mô phỏng chỉ giữ đúng một luật: có <code>If-None-Match: *</code> mà khoá đã tồn tại thì trả <code>412</code>. Nó bỏ qua chữ ký request, phân quyền, mạng chập chờn và mọi thứ khác của R2 thật.</p>
<div class="callout danger"><p><strong>R2 thiếu một thứ quan trọng: bucket versioning.</strong> Trang tương thích S3 của R2 liệt kê <code>GetBucketVersioning</code> và <code>PutBucketVersioning</code> là chưa hỗ trợ (đọc ngày 08/12/2026, hãy xem lại). Trong khi đó tài liệu Terraform khuyến cáo mạnh nên bật versioning cho bucket state. Trên R2 bạn phải <strong>tự giữ bản sao</strong> (xem mục "Phiên bản hoá state"). "Bucket locks" của R2 là thứ khác: nó chặn ghi đè và xoá, không giữ bản cũ, nên đặt lên tệp state sẽ làm Terraform không ghi được.</p></div>

<h3>Backend PostgreSQL: dùng thứ bạn đã biết</h3>
<p>Bạn đã chạy PostgreSQL cho đồ án. Backend <code>pg</code> cất state trong một bảng tên <code>states</code>, mỗi workspace (không gian làm việc, mặc định tên <code>default</code>) một dòng. Tài liệu yêu cầu PostgreSQL 10 trở lên.</p>
<pre><code class="language-text">terraform {
  backend "pg" {
    schema_name = "labflow_dev" # chuỗi kết nối lấy từ PG_CONN_STR
  }
}</code></pre>
<pre><code class="language-bash">createdb tfstate_lab                                  <span class="tok-comment"># CSDL phải có sẵn</span>
export PG_CONN_STR='postgres://localhost/tfstate_lab?sslmode=disable'   <span class="tok-comment"># chỉ cho máy tại chỗ</span>
<span class="tok-comment"># trong một thư mục mới chép main.tf của an và lưu backend.tf ở trên:</span>
terraform init
terraform apply -var seconds=30
<span class="tok-comment"># gõ yes; rồi ở cửa sổ khác (cùng thư mục, cùng PG_CONN_STR), trong lúc apply đang chạy:</span>
psql tfstate_lab -c "select locktype, objid, pid, granted from pg_locks where locktype = 'advisory'"
terraform plan
<span class="tok-comment"># sau khi apply xong:</span>
psql tfstate_lab -c "select name, length(data) from labflow_dev.states"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dựng được máy chủ PostgreSQL tạm lúc soạn; khối backend chỉ qua <code>terraform fmt -check</code>) — trên máy bạn, cần thấy:</strong> sau apply có một dòng <code>default</code> trong bảng <code>states</code> của schema <code>labflow_dev</code>; trong lúc apply, <code>pg_locks</code> có khoá loại <code>advisory</code>; cửa sổ thứ hai chạy <code>terraform plan</code> bị từ chối. <strong>Đạt khi:</strong> thấy cả ba. Nếu <code>createdb</code> hay <code>psql</code> hỏi người dùng, thêm tên người dùng vào lệnh và chuỗi kết nối.</p></div>
<p><strong>Advisory lock</strong> (khoá tư vấn) là khoá do ứng dụng tự đặt tên và xin PostgreSQL giữ; nó gắn với kết nối. Theo tài liệu, vì thế backend <code>pg</code> <em>không hỗ trợ</em> <code>force-unlock</code>: kết nối đứt thì khoá tự nhả. Đây là ưu điểm so với tệp khoá nằm lại mãi. Đổi lại:</p>
<p><strong>Khi khoá vẫn còn dù lượt chạy đã hỏng.</strong> Laptop ngủ hoặc mạng đứt kiểu "nửa vời" có thể khiến máy chủ chưa biết kết nối đã chết, nên khoá chưa nhả. Khi đó:</p>
<ol>
<li>Chạy lại truy vấn <code>pg_locks</code> ở trên trong đúng CSDL chứa state, ghi lại <code>pid</code> (số tiến trình phía máy chủ đang giữ kết nối). Ứng dụng khác cũng có thể dùng advisory lock, nên đừng chọn bừa.</li>
<li>Xem kết nối đó là của ai, rồi <strong>xác nhận lượt chạy đã chết thật</strong>: hỏi người chạy, xem job CI.</li>
<li>Đóng kết nối. Khoá nhả theo. Sau đó <code>terraform plan</code> và đọc kỹ.</li>
</ol>
<pre><code class="language-sql">-- thay &lt;pid&gt; bằng số lấy từ pg_locks: kết nối này của ai, mở từ lúc nào?
select pid, usename, client_addr, backend_start, state
from pg_stat_activity
where pid = &lt;pid&gt;;

-- chỉ chạy sau khi chắc lượt đó đã chết; trả về t là đã gửi lệnh ngắt
select pg_terminate_backend(&lt;pid&gt;);</code></pre>
<p>Muốn ngắt được, bạn phải là superuser, là thành viên của role đang giữ kết nối, hoặc có quyền của <code>pg_signal_backend</code>. Đoạn này chưa chạy trong bài.</p>
<ul>
<li>Bảng chỉ giữ <strong>bản hiện tại</strong>, không có lịch sử. Phải tự sao lưu.</li>
<li>Máy ở xa thì đừng dùng <code>sslmode=disable</code>, và đừng mở cổng PostgreSQL ra Internet chỉ để chứa state.</li>
<li>Đừng cất state trong chính CSDL mà cấu hình đó dựng ra. VPS chết là mất cả hạ tầng lẫn cuốn sổ mô tả nó.</li>
</ul>

<h3>HCP Terraform (tên cũ: Terraform Cloud)</h3>
<p>Đây là dịch vụ do HashiCorp vận hành: cất state, khoá, giữ lịch sử, phân quyền, và có thể chạy luôn plan/apply. Bạn không dùng khối <code>backend</code> mà dùng khối <code>cloud</code>; một cấu hình không được có cả hai.</p>
<pre><code class="language-text">terraform {
  cloud {
    organization = "labflow-lab" # organization HCP Terraform của bạn

    workspaces {
      name = "labflow-dev"
    }
  }
}

# Có thứ để ghi sổ, để lần apply đầu tạo ra một phiên bản state.
resource "terraform_data" "hello" {
  input = "labflow"
}</code></pre>
<p><strong>Đọc trước khi gõ lệnh: <code>plan</code> của bạn sẽ chạy ở đâu?</strong> HCP có <strong>execution mode</strong> (chế độ chạy). Workspace mới theo mặc định của project, mà project theo organization; thường đó là <strong>Remote</strong>, trừ khi organization hoặc project đặt khác. Nghĩa là gõ <code>terraform plan</code> trên laptop, nhưng plan và apply chạy trên máy của HashiCorp.</p>
<table><thead><tr><th>Chế độ</th><th>Plan/apply chạy ở đâu</th><th>Token Cloudflare, VPS khai ở đâu</th><th>State</th></tr></thead><tbody>
<tr><td>Remote</td><td>Máy của HashiCorp</td><td>Biến của workspace trên HCP</td><td>Workspace giữ</td></tr>
<tr><td>Local</td><td>Máy của bạn</td><td>Máy của bạn (biến môi trường)</td><td>Workspace giữ</td></tr>
</tbody></table>
<p>Muốn chỉ dùng HCP để giữ state: mở workspace <code>labflow-dev</code> → <strong>Settings</strong> → <strong>General</strong> → <strong>Execution Mode</strong> → chọn <strong>Local</strong> (Custom) → <strong>Save settings</strong>. Làm sau <code>init</code> (lúc workspace đã có) và trước <code>plan</code>.</p>
<pre><code class="language-bash">terraform login      <span class="tok-comment"># mở trình duyệt, tạo token; token được lưu trên máy bạn</span>
terraform init
<span class="tok-comment"># dừng ở đây: kiểm Execution Mode trong Settings của workspace</span>
terraform plan
terraform apply      <span class="tok-comment"># đọc plan rồi gõ yes</span></code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản HCP Terraform) — trên máy bạn, cần thấy:</strong> sau <code>init</code>, workspace <code>labflow-dev</code> xuất hiện trong organization; sau một lượt apply, mục States của workspace có thêm một phiên bản. <strong>Đạt khi:</strong> bạn mở được phiên bản đó trên web. Tên organization là của riêng bạn. Gói miễn phí và giới hạn thay đổi theo thời gian, hãy xem trang giá hiện hành.</p></div>
<p>Ở chế độ Local, biến khai trên workspace không được dùng tới. Theo tài liệu, bạn cũng quay lui được về một phiên bản state cũ trên giao diện; tài liệu cảnh báo việc đó có thể sinh vật mồ côi hoặc trùng.</p>

<h3>Phiên bản hoá state: giữ đường lùi</h3>
<p>Phiên bản hoá (versioning) là giữ mọi lần ghi thay vì đè lên. Kho tí hon làm đúng thế, mỗi <code>POST</code> một tệp mới. Máy soạn chạy cảnh <code>errored.tfstate</code> trên một kho riêng, nên danh sách và số <code>serial</code> bên dưới không tính nó. Nếu bạn làm trên cùng kho, bạn sẽ có thêm phiên bản và số <code>serial</code> lớn hơn: đó không phải là làm sai. Đây là kho sau các thí nghiệm còn lại ở trên:</p>
<pre><code class="language-bash">for f in ../store/labflow-dev/v*.tfstate; do jq -r --arg f "&#36;{f##*/}" '"&#92;($f)  serial=&#92;(.serial)  release=&#92;(.outputs.release.value)"' "$f"; done</code></pre>
<div class="out">$ for f in ../store/labflow-dev/v*.tfstate; do jq -r --arg f "&#36;{f##*/}" '"&#92;($f)  serial=&#92;(.serial)  release=&#92;(.outputs.release.value)"' "$f"; done
v001.tfstate  serial=1  release=v1
v002.tfstate  serial=2  release=v2
v003.tfstate  serial=3  release=v2b
v004.tfstate  serial=4  release=v3
v005.tfstate  serial=5  release=v5</div>
<p>Cột <code>release</code> không có giá trị <code>v4</code>: lượt bị giết chưa từng ghi sổ. Giá trị <code>v5</code> thì có: đó là lượt <code>-var release=v5</code> của An ở mục "Khoá kẹt", lượt bị gỡ khoá bằng ID sai giữa chừng nhưng vẫn chạy xong. Mỗi nơi cất lo chuyện lịch sử một kiểu:</p>
<table><thead><tr><th>Nơi cất</th><th>Khoá</th><th>Lịch sử phiên bản</th><th>Gỡ khoá kẹt</th></tr></thead><tbody>
<tr><td>Cục bộ</td><td>Chỉ trong máy bạn</td><td>Một bản <code>.backup</code></td><td>—</td></tr>
<tr><td>Amazon S3</td><td><code>use_lockfile</code> (1.11+)</td><td>Bucket versioning</td><td><code>force-unlock</code></td></tr>
<tr><td>R2 (backend s3)</td><td><code>use_lockfile</code>, hãy tự thử</td><td><strong>Tự sao lưu</strong></td><td><code>force-unlock</code></td></tr>
<tr><td>PostgreSQL</td><td>Advisory lock</td><td><strong>Tự sao lưu</strong></td><td>Đóng kết nối đang giữ bằng <code>pg_terminate_backend</code> (xem mục PostgreSQL)</td></tr>
<tr><td>HCP Terraform</td><td>Có sẵn</td><td>Có sẵn</td><td>Mở khoá trên giao diện workspace</td></tr>
</tbody></table>
<p>Nơi nào không có lịch sử thì dùng <code>terraform state pull</code> (in sổ hiện tại, bất kể nó nằm đâu). Script <code>backup-state.sh</code> sau đặt tên theo giờ và <code>serial</code>, đã qua <code>shellcheck</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Giữ một bản sao state có ghi giờ. Chạy bên trong thư mục cấu hình.
set -euo pipefail
umask 077 # tệp mới chỉ mình bạn đọc được

dir="&#36;{STATE_BACKUP_DIR:-$HOME/iac-state-backup}"
mkdir -p "$dir"
tmp="$dir/.pulling"
terraform state pull &gt;"$tmp"
serial="$(jq -er '.serial' "$tmp")" # hỏng ngay nếu tệp rỗng hoặc lỗi
out="$dir/$(date -u +%Y%m%dT%H%M%SZ)-serial&#36;{serial}.tfstate"
mv "$tmp" "$out"
echo "saved $out"</code></pre>
<p>Lưu thành <code>~/iac-lab/remote/backup-state.sh</code>, chạy <code>chmod +x</code>, rồi gọi từ thư mục cấu hình (ví dụ <code>binh</code>). Mặc định bản sao vào <code>~/iac-state-backup</code>; máy soạn đặt biến <code>STATE_BACKUP_DIR</code> để nó nằm trong <code>remote/backup</code>:</p>
<pre><code class="language-bash">cd ~/iac-lab/remote/binh
STATE_BACKUP_DIR=../backup ../backup-state.sh
ls -l ../backup | awk 'NR&gt;1 {print $1, $NF}'</code></pre>
<div class="out">$ ../backup-state.sh
saved ~/iac-lab/remote/backup/20261208T131927Z-serial5.tfstate
$ ls -l ../backup | awk 'NR&gt;1 {print $1, $NF}'
-rw-------@ 20261208T131927Z-serial5.tfstate</div>
<p>Quyền <code>-rw-------</code> nhờ <code>umask 077</code>. Nhưng đó vẫn là chữ rõ: cất ngoài repo, mã hoá trước khi đưa đi nơi khác (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>). Bản sao chưa từng khôi phục thử thì chưa chắc dùng được; khôi phục và diễn tập là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</p>

<h3>Góc kẻ xấu: khoá vào kho sổ là chìa vào cả hạ tầng</h3>
<p>Ai lấy được cặp khoá R2 hay chuỗi <code>PG_CONN_STR</code> thì <em>đọc</em> được mọi bí mật trong state, và <em>ghi</em> được sổ giả để lượt apply sau của bạn xoá nhầm. Họ lấy ở đâu? Thư mục <code>.terraform/</code> bị đóng gói nhầm, lịch sử shell, và log CI. Tháng 3/2025, action <code>tj-actions/changed-files</code> (một khối dùng lại phổ biến của GitHub Actions) bị chèn mã làm lộ bí mật trong log CI (CVE-2025-30066).</p>
<p>Cách phòng: token chỉ mở đúng bucket state; dev và prod hai token khác nhau; đọc khoá từ biến môi trường; ghim action theo SHA (mã commit đầy đủ); lộ thì thu hồi token rồi đổi mọi bí mật từng nằm trong state.</p>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com là một VPS chạy Docker Compose, một người vận hành, deploy bằng script; ảnh và video trên R2. Nếu đưa DNS và bucket vào Terraform, lựa chọn nhẹ nhất là thêm <em>một bucket R2 riêng</em> cho state, vì đã quen R2 và không phải nuôi thêm máy chủ. Đừng dùng chung bucket hay chung khoá với dữ liệu web: ngày 10/10/2026, chạy test ở máy cá nhân với khoá R2 thật đã để rác trên bucket production, phải dọn tay 98 tệp.</p>
<p><strong>Khi nào chưa cần:</strong> đang học một mình, tài nguyên giả như bài này, mất cũng không sao. State cục bộ là đủ, miễn không commit. <strong>Cần ngay khi:</strong> có người thứ hai, có CI chạy apply, hoặc dựng lại mất sổ sẽ đau. Đồ án SWP391 mà hai bạn cùng sửa hạ tầng là đã đủ điều kiện.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>State ở backend từ xa, có khoá, mã hoá, có lịch sử, quyền đọc hẹp. Mỗi môi trường và mỗi tầng một sổ riêng (<code>key</code> hoặc workspace khác nhau).</li>
<li>Apply chạy từ CI, mỗi lúc một lượt, có người duyệt (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a>). Laptop chỉ để plan, nhiều nơi còn không cho laptop ghi state prod.</li>
<li>Có <strong>runbook</strong> (sổ tay xử lý) cho khoá kẹt: ai được <code>force-unlock</code>, phải xác nhận gì trước.</li>
<li>Dự án outsourcing: kho state thường do khách quy định (S3, Azure Storage, GitLab, HCP…). Việc của bạn là đọc khối backend, không phải đổi nó.</li>
<li><strong>Tuần đầu intern:</strong> hỏi "state nằm đâu, em có quyền gì, đang chạy bản Terraform nào". Mở <code>backend.tf</code> và tệp <code>.tfbackend</code>, kiểm mình đang trỏ vào môi trường nào <em>trước</em> khi gõ <code>plan</code>. Gặp lỗi khoá thì báo người hướng dẫn, đừng tự gỡ.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) "State lưu ở đâu, vì sao không commit vào Git?"</strong> Trả lời mẫu: ở backend từ xa có khoá và quyền hẹp; Git không khoá được, dễ cũ, và state chứa bí mật dạng rõ. <em>Đào sâu:</em> "Repo private thì commit được chứ?" Không: ai đọc repo là đọc bí mật, lịch sử giữ mãi, và hai nhánh sinh hai sổ. <em>Lỗi hay gặp:</em> chỉ nói "để cả đội dùng chung" mà quên khoá và bí mật.</p>
<p><strong>2. (Intern/fresher) "Hai người apply cùng lúc thì sao?"</strong> Mẫu: backend có khoá thì người sau bị từ chối hoặc chờ theo <code>-lock-timeout</code>; không khoá thì có thể mất cập nhật, vật thành mồ côi. <em>Đào sâu:</em> "Có khoá rồi sao vẫn đè nhau?" Khoá chỉ xếp hàng; code cũ chạy sau vẫn đổi ngược. <em>Lỗi hay gặp:</em> "Terraform tự gộp hai thay đổi".</p>
<p><strong>3. (1–2 năm) "CI báo kẹt khoá từ hôm qua, bạn làm gì?"</strong> Mẫu: xem ai giữ, xác nhận job đã chết, sao lưu state, <code>force-unlock</code> đúng ID, plan và đối chiếu thực tế. <em>Đào sâu:</em> "Vì sao phải plan lại?" Apply dở có thể đã tạo hay xoá mà chưa ghi sổ. <em>Lỗi hay gặp:</em> trả lời ngay "<code>-lock=false</code>".</p>
<p><strong>4. (3+ năm) "Chọn backend cho đội đang dùng Cloudflare thế nào?"</strong> Mẫu: so bốn việc: chung, khoá, lịch sử, quyền. R2 rẻ công vận hành nhưng thiếu bucket versioning nên cần sao lưu riêng; PostgreSQL phải tự nuôi; HCP có sẵn nhiều thứ nhưng thêm một nhà cung cấp giữ bí mật. <em>Đào sâu:</em> "Kiểm khoá trên dịch vụ tương thích S3 ra sao?" Cho hai lượt apply chồng nhau trên bucket thử. <em>Lỗi hay gặp:</em> cho rằng "tương thích S3" nghĩa là giống S3 ở mọi tính năng.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu <code>kho-state.mjs</code> vào <code>~/iac-lab/remote</code> và chạy nó. Muốn làm lại từ đầu thì tắt nó và xoá thư mục <code>store</code>, các thư mục <code>an</code>, <code>binh</code>, rồi <code>mkdir</code> lại hai thư mục đó.</li>
<li>Trong <code>an</code>: tạo <code>main.tf</code>, apply, thêm <code>backend.tf</code>, chạy <code>terraform init -migrate-state</code>. Trong <code>binh</code>: chép hai tệp, <code>init</code>, <code>plan</code>.</li>
<li>Gây va chạm: <code>an</code> chạy <code>terraform apply -auto-approve -var release=v2 -var seconds=20</code>, <code>binh</code> chạy <code>terraform plan</code>. Đọc <code>../store/labflow-dev/lock.json</code> và chỉ ra dòng nào trong thông báo lỗi là người giữ khoá.</li>
<li>Gây khoá kẹt: chạy lại với <code>release=v3 -var seconds=60</code> rồi ở cửa sổ khác <code>kill -9</code> tiến trình terraform đó (<code>pgrep -fl terraform</code> để tìm số tiến trình). Làm theo năm bước runbook để mở khoá.</li>
<li>Chạy <code>backup-state.sh</code> trong <code>binh</code>, rồi mở bản sao bằng <code>jq .serial</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 plan của <code>binh</code> in "No changes"; bước 3 có lỗi "Error acquiring the state lock" và bạn chỉ đúng ID trong <code>lock.json</code>; bước 4 <code>plan</code> chạy lại được sau khi mở khoá; bước 5 <code>serial</code> trong bản sao bằng <code>serial</code> của tệp <code>.tfstate</code> mới nhất trong <code>store/labflow-dev</code>.</p></div>
<p>Phần áp vào dự án của bạn là Mốc 4 ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-5-lab">Lab chương 4</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Backend (nơi cất state)</span><span class="v">Quyết định state nằm đâu và có khoá được không.</span></div>
<div class="kv"><span class="k">State lock (khoá state)</span><span class="v">Biển "đang sửa": mỗi lúc một lượt được ghi.</span></div>
<div class="kv"><span class="k">Lost update (mất cập nhật)</span><span class="v">Người ghi sau đè mất thay đổi của người ghi trước.</span></div>
<div class="kv"><span class="k">Partial configuration (cấu hình từng phần)</span><span class="v">Phần còn thiếu của khối backend được đưa vào lúc init.</span></div>
<div class="kv"><span class="k">Conditional write (ghi có điều kiện)</span><span class="v">Chỉ ghi nếu điều kiện đúng, ví dụ đối tượng chưa tồn tại.</span></div>
<div class="kv"><span class="k">Advisory lock (khoá tư vấn)</span><span class="v">Khoá do ứng dụng xin PostgreSQL giữ, gắn với kết nối.</span></div>
<div class="kv"><span class="k">Versioning (phiên bản hoá)</span><span class="v">Giữ các bản cũ để còn đường lùi.</span></div>
<div class="kv"><span class="k">Bootstrap (mồi đầu)</span><span class="v">Dựng thứ phải có trước, ví dụ bucket chứa state.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chuyển state lên kho chung bằng khối backend và <code>init -migrate-state</code>; xong phải thấy plan "No changes".</li>
<li>Khoá khiến lượt thứ hai dừng hoặc chờ; không khoá thì một thay đổi có thể biến mất mà ai cũng thấy "thành công".</li>
<li><code>force-unlock</code> chỉ sau khi chắc người giữ đã chết; mở xong phải đọc plan.</li>
<li>Không để khoá bí mật trong khối backend hay <code>-backend-config</code>: chúng nằm rõ trong <code>.terraform/</code>.</li>
<li>R2 dùng backend <code>s3</code> với <code>use_lockfile</code> (Terraform 1.11+), nhưng không có bucket versioning nên phải tự sao lưu.</li>
<li><code>pg</code> khoá bằng advisory lock và không giữ lịch sử; HCP Terraform có sẵn cả khoá lẫn lịch sử.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Terraform: cấu hình backend</span><span class="lc-sub">Partial configuration, cảnh báo về thông tin xác thực, vì sao không dùng được biến.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Terraform: backend s3</span><span class="lc-sub">use_lockfile, endpoints, các cờ skip_*, quyền cần cho tệp khoá.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/terraform/advanced-topics/remote-backend/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare: R2 làm remote backend</span><span class="lc-sub">Ví dụ chính thức của Cloudflare; nhớ chuyển khoá ra biến môi trường.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/api/s3/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">R2: bảng tương thích S3 API</span><span class="lc-sub">Thao tác nào có, thao tác nào chưa, gồm versioning và ghi có điều kiện.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/pg" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Terraform: backend pg</span><span class="lc-sub">Tham số, biến môi trường, advisory lock, cấu trúc bảng.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/locking" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Terraform: State locking</span><span class="lc-sub">Khi nào khoá, force-unlock và lời cảnh báo đi kèm.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cloud-docs/workspaces/state" target="_blank" rel="noopener">
  <span class="lc-ico">🕘</span>
  <span class="lc-body"><span class="lc-title">HCP Terraform: state của workspace</span><span class="lc-sub">Lịch sử phiên bản và cách quay lui.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory CVE-2025-30066 (tj-actions/changed-files)</span><span class="lc-sub">Vì sao log CI và action bên thứ ba là đường lộ bí mật.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — Securing state: encryption, access control, and OpenTofu state encryption|||4.3 — Bảo mật state: mã hoá, kiểm soát truy cập, và mã hoá state của OpenTofu",
      slug: "iac-4-3-bao-mat",
      type: "LESSON",
      isFreePreview: true,
      description: "Đếm mọi bản sao của state, giữ bí mật ngoài state bằng tham chiếu, phân quyền đọc, ba lớp mã hoá, mã hoá state của OpenTofu và nhật ký truy cập.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · Securing state</span>
<h2>Whoever can read the register can read every secret in it, so lock the register and every photocopy</h2>
<p class="lead">State (the recorded memory of Terraform) holds secrets in plain text. This lesson answers four questions: who can read it, how to encrypt it, which secrets should never pass through it, and how to know who has read it. You will see each leak with your own hands and close it.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: <code>sensitive</code> only hides values on screen; the state bucket must block public access and be encrypted; newer Terraform has ephemeral values and write-only arguments.</p></div>
<p>In this course, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">lesson 3.1</a> and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">lesson 4.1</a> have you <code>grep</code> a password out of state, plan and backup. We do not prove that again; we move on to the defences.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Node 22 or newer, <code>jq</code>, and backends (where state is stored) plus state locking from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>. The real runs use Terraform <strong>1.5.7</strong> (an old release) on a macOS authoring machine, with no network and no cloud account; your IDs and times will differ. Every password here is fake, for example <code>lab-only-Canary-4821</code>. A <strong>canary</strong> is a bait string: you plant it and then hunt for where it ends up.</p>

<h3>How many photocopies of the register exist?</h3>
<p>Keeping a land title in a safe is pointless if a photocopy lies on the desk. State is the same. Before talking about encryption, count the places where it lives:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The master copy in the backend</div><div class="lz-nsub">R2/S3 bucket, PostgreSQL table, HCP Terraform.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Files on the runner's machine</div><div class="lz-nsub">terraform.tfstate.backup, errored.tfstate, files made with state pull.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Plan files</div><div class="lz-nsub">Hold variable values in clear; CI often saves them as artifacts (files attached to a run).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Your own backups</div><div class="lz-nsub">The folder written by backup-state.sh in lesson 4.2.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Another project's state</div><div class="lz-nsub">Wherever someone reads yours with terraform_remote_state. Few expect this one; we run it below.</div></div></div>
</div>
<p>For each place ask three questions: <strong>who can read it</strong>, <strong>is it encrypted</strong>, <strong>would we know who read it</strong>. The best question comes before all three: <em>does that secret need to be in the register at all?</em> What is not written there cannot leak from there.</p>

<h3>Pass the drawer's name, not what is inside</h3>
<p>You ask a flatmate to fetch something. Option one: write the safe code on the task note. Option two: write "the code is in the envelope in drawer 2". A stranger who finds the second note cannot open the safe. Option two is a <strong>reference</strong>: only <em>where the secret lives</em> goes through Terraform, never the secret.</p>
<p>Create <code>~/iac-lab/bao-mat/truc-tiep/main.tf</code> — option one, the value goes straight through Terraform:</p>
<pre><code class="language-text">variable "db_password" {
  type      = string
  sensitive = true
}

# The password VALUE travels through Terraform.
resource "terraform_data" "backend_env" {
  input = {
    DATABASE_PASSWORD = var.db_password
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ~/iac-lab/bao-mat &amp;&amp; cd ~/iac-lab/bao-mat     <span class="tok-comment"># create the sub-folders named in the lesson</span>
cd truc-tiep &amp;&amp; terraform init
export TF_VAR_db_password=lab-only-Canary-4821       <span class="tok-comment"># FAKE password, lab only</span>
terraform apply -auto-approve
grep -c lab-only-Canary-4821 terraform.tfstate       <span class="tok-comment"># count lines containing the canary</span></code></pre>
<div class="out">…
  # terraform_data.backend_env will be created
  + resource "terraform_data" "backend_env" {
      + id     = (known after apply)
      + input  = {
          + DATABASE_PASSWORD = (sensitive value)
        }
      + output = (known after apply)
…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
$ grep -c lab-only-Canary-4821 terraform.tfstate
2</div>
<p>The screen shows <code>(sensitive value)</code>, yet the state file has the canary on 2 lines. A common "fix" is to keep the password in a file and let Terraform read the file. Create <code>doc-file/main.tf</code>:</p>
<pre><code class="language-text">variable "secret_file" {
  type = string
}

# Looks like a reference, but file() reads the content into Terraform.
resource "terraform_data" "backend_env" {
  input = {
    DATABASE_PASSWORD = sensitive(file(var.secret_file))
  }
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat
echo lab-only-Canary-4821 &gt; db_password               <span class="tok-comment"># FAKE secret file</span>
cd doc-file &amp;&amp; terraform init
TF_VAR_secret_file=../db_password terraform apply -auto-approve
grep -c lab-only-Canary-4821 terraform.tfstate</code></pre>
<div class="out">…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
$ grep -c lab-only-Canary-4821 terraform.tfstate
2</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing "read it from a file or a secret store" keeps the secret out of state.</strong> <code>file()</code> pulls the <em>content</em> into Terraform, the content is assigned to a resource and written to the register; wrapping it in <code>sensitive()</code> only hides the screen. A <code>data source</code> (read-only block) that fetches a value from a secret store also saves the result in state. Avoid it: ask "what is passed on, the <em>value</em> or the <em>name of the place</em>?", then <code>grep</code> for the canary.</p></div>
<p>Option two: Terraform only knows a path. Create <code>tham-chieu/main.tf</code> and a Node "app" that reads the secret itself at run time, <code>tham-chieu/app.mjs</code>:</p>
<pre><code class="language-text">variable "secret_file" {
  type    = string
  default = "/run/secrets/db_password"
}

# Only the NAME of the place travels through Terraform.
resource "terraform_data" "backend_env" {
  input = {
    DATABASE_PASSWORD_FILE = var.secret_file
  }
}</code></pre>
<pre><code class="language-javascript">// The app reads the secret itself, at run time.
import fs from 'node:fs';

const file = process.env.DATABASE_PASSWORD_FILE;
const password = fs.readFileSync(file, 'utf8').trim();
console.log(&#96;app: read a &#36;{password.length}-character password from &#36;{file}&#96;);</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat/tham-chieu &amp;&amp; terraform init
TF_VAR_secret_file=../db_password terraform apply -auto-approve
grep -c lab-only-Canary-4821 terraform.tfstate
DATABASE_PASSWORD_FILE=../db_password node app.mjs</code></pre>
<div class="out">…
      + input  = {
          + DATABASE_PASSWORD_FILE = "../db_password"
        }
      + output = (known after apply)
…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
$ grep -c lab-only-Canary-4821 terraform.tfstate
0
$ DATABASE_PASSWORD_FILE=../db_password node app.mjs
app: read a 20-character password from ../db_password</div>
<p>Zero lines with the password in state, and the app still reads it. Docker Compose has this pattern built in: the <code>secrets</code> block mounts a file into the container at <code>/run/secrets/…</code>, and the official PostgreSQL image accepts <code>POSTGRES_PASSWORD_FILE</code>:</p>
<pre><code class="language-yaml">services:
  db:
    image: postgres:17.6
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password

secrets:
  db_password:
    file: /opt/labflow/secrets/db_password</code></pre>
<p>(Not run in this lesson — it needs Docker; the file was parsed with js-yaml.)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Person or secret store</span><span class="lz-t">Puts the secret in place</span><span class="lz-d">A file on the server, or an entry in a secret manager.</span></div>
<div class="lz-step"><span class="lz-k">2 · Terraform</span><span class="lz-t">Only wires it up</span><span class="lz-d">Passes a name, a path, an ARN (AWS resource address). State holds only those.</span></div>
<div class="lz-step"><span class="lz-k">3 · Application</span><span class="lz-t">Fetches at run time</span><span class="lz-d">Reads the file or calls the store with its own permission.</span></div>
</div>
<p>Switching to a reference does <em>not</em> erase the past. Copy the new <code>main.tf</code> over <code>truc-tiep</code>, apply, and search again:</p>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat/truc-tiep
cp ../tham-chieu/main.tf .
terraform apply -auto-approve
grep -c lab-only-Canary-4821 terraform.tfstate terraform.tfstate.backup</code></pre>
<div class="out">$ cp ../tham-chieu/main.tf .
$ grep -c lab-only-Canary-4821 terraform.tfstate terraform.tfstate.backup
terraform.tfstate:0
terraform.tfstate.backup:2</div>
<p>The new copy is clean, the <code>.backup</code> still has it. On a backend with versioning (old versions are kept), earlier versions hold it too. Note that not every store keeps history for you. S3 has bucket versioning (you must turn it on). <strong>R2 has no bucket versioning</strong>: there the old values sit in the copies you make yourself with <code>backup-state.sh</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>), and those hold the old password too. So after moving to references you must <strong>rotate</strong> (replace with a new value) the old password.</p>

<h3>Newer Terraform and providers: ephemeral and write-only</h3>
<p>Sometimes Terraform really has to <em>send</em> a secret, for example the password of a database it creates. Two features send it without recording it: the <code>ephemeral</code> block (a value that lives only during the run, Terraform 1.10+) and <strong>write-only</strong> arguments (written, never read back, 1.11+). The provider must support them. An example with RDS (the AWS managed database):</p>
<pre><code class="language-text"># Needs Terraform 1.11+ and the AWS provider. Not run in this lesson.
ephemeral "random_password" "db" {
  length  = 24
  special = false
}

resource "aws_db_instance" "labflow" {
  identifier          = "labflow-dev"
  engine              = "postgres"
  instance_class      = "db.t3.micro"
  allocated_storage   = 20
  username            = "labflow"
  password_wo         = ephemeral.random_password.db.result
  password_wo_version = 1 # raise to 2 to send a new password
  skip_final_snapshot = true
}</code></pre>
<p>Terraform does not remember <code>password_wo</code>, so it cannot notice a change. To send a new password, raise <code>password_wo_version</code>; that number is stored in state. How the application obtains the password is still your job (usually by also writing the value to a secret store).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has Terraform 1.5.7 and no AWS account; the file only passed <code>terraform fmt -check</code>) — on your machine you should see:</strong> the plan shows <code>password_wo</code> as a write-only attribute, and state does not keep the value. The password is generated by <code>ephemeral</code>, so you do not know it and cannot <code>grep</code> for it. Instead, ask state for the two attributes:</p>
<pre><code class="language-bash">terraform state pull | jq '.resources[] | select(.type=="aws_db_instance") | .instances[0].attributes.password_wo'
terraform state pull | jq '.resources[] | select(.type=="aws_db_instance") | .instances[0].attributes.password_wo_version'</code></pre>
<p><strong>Done when:</strong> the first command prints <code>null</code> and the second prints <code>1</code>. The second also shows that the filter found the right resource. Applying this file creates a billed resource: use a test account and <code>destroy</code> right after.</p></div>
<p>Old releases do not understand these keywords. The authoring machine ran <code>init</code> on a file with <code>ephemeral = true</code> (plus an OpenTofu <code>encryption</code> block, explained below):</p>
<div class="out">…
Error: Unsupported block type

  on main.tf line 2, in terraform:
   2:   encryption {

Blocks of type "encryption" are not expected here.
…
Error: Unsupported argument

  on main.tf line 11, in variable "api_token":
  11:   ephemeral = true

An argument named "ephemeral" is not expected here.
…</div>

<h3>Who can read the state bucket?</h3>
<p>The honest answer: <strong>every identity allowed to read that object</strong>, not "the project team". Identities include people, CI tokens, servers with attached permissions and account administrators. Write that list down for each environment.</p>
<table><thead><tr><th>Store</th><th>Permission is given with</th><th>Can be narrowed to</th></tr></thead><tbody>
<tr><td>Cloudflare R2</td><td>API token: Admin Read &amp; Write, Admin Read only, Object Read &amp; Write, Object Read only</td><td>The two Object levels can be limited per <em>bucket</em>. So give dev and prod separate buckets.</td></tr>
<tr><td>Amazon S3</td><td>IAM policy (a document listing permissions)</td><td>A single object (a single <code>key</code>)</td></tr>
<tr><td>PostgreSQL (<code>pg</code>)</td><td>Database roles</td><td>Schema and table. State sits in a text column named <code>data</code>.</td></tr>
</tbody></table>
<p>Two S3 policies for the same bucket. Someone who only reads the <em>dev</em> state:</p>
<pre><code class="language-json">{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::labflow-tfstate",
      "Condition": { "StringLike": { "s3:prefix": "dns/dev/*" } }
    },
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::labflow-tfstate/dns/dev/terraform.tfstate"
    }
  ]
}</code></pre>
<p>The role CI uses to apply <em>prod</em>:</p>
<pre><code class="language-json">{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::labflow-tfstate",
      "Condition": { "StringLike": { "s3:prefix": "dns/prod/*" } }
    },
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::labflow-tfstate/dns/prod/terraform.tfstate"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::labflow-tfstate/dns/prod/terraform.tfstate.tflock"
    },
    {
      "Effect": "Allow",
      "Action": ["kms:Encrypt", "kms:Decrypt", "kms:GenerateDataKey"],
      "Resource": "arn:aws:kms:ap-southeast-1:111122223333:key/REPLACE-ME"
    }
  ]
}</code></pre>
<p>Three points. CI does <em>not</em> need <code>s3:DeleteObject</code> on the state file, only on the <code>.tflock</code> lock file. With a KMS key (the key management service) it needs three extra <code>kms:</code> permissions. Workspaces need more, see the <code>s3</code> backend page. The account number <code>111122223333</code> and <code>REPLACE-ME</code> are placeholders.</p>
<div class="out">…
$ jq -r '[.Statement[].Action] | flatten | join(" ")' s3/iam-reader.json s3/iam-ci.json
s3:ListBucket s3:GetObject
s3:ListBucket s3:GetObject s3:PutObject s3:GetObject s3:PutObject s3:DeleteObject kms:Encrypt kms:Decrypt kms:GenerateDataKey
[exit 0]
…</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine uses no AWS account; only checked that the JSON parses) — on your machine you should see:</strong> with the read-only identity, <code>terraform plan -lock=false</code> reads the dev state, while reading the prod state is denied. <strong>Done when:</strong> you tested the <em>denied</em> direction too, not only the working one.</p></div>
<p>Do not forget the simplest rule: a state bucket <strong>never has public access</strong> (R2 can expose a bucket on a domain; leave that off).</p>

<h3>The side door: terraform_remote_state</h3>
<p><code>terraform_remote_state</code> lets one project read the <strong>outputs</strong> (published values) of another. For example the app team needs the server IP created by the infrastructure team. <code>ha-tang/main.tf</code> publishes the IP and, "for convenience", the password too:</p>
<pre><code class="language-text">variable "db_password" {
  type      = string
  sensitive = true
}

output "server_ip" {
  value = "203.0.113.10" # documentation address, not a real server
}

output "db_password" {
  value     = var.db_password
  sensitive = true
}</code></pre>
<p><code>ung-dung/main.tf</code> only takes the IP:</p>
<pre><code class="language-text">data "terraform_remote_state" "infra" {
  backend = "local"
  config = {
    path = "../ha-tang/terraform.tfstate"
  }
}

# We only want the IP address.
resource "terraform_data" "dns_record" {
  input = data.terraform_remote_state.infra.outputs.server_ip
}</code></pre>
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-Canary-4821       <span class="tok-comment"># still a FAKE password</span>
cd ~/iac-lab/bao-mat/ha-tang &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve
cd ../ung-dung &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve
jq '.resources[] | select(.mode == "data") | .instances[0].attributes.outputs.value' terraform.tfstate</code></pre>
<div class="out">…
db_password = &lt;sensitive&gt;
server_ip = "203.0.113.10"
…
$ jq '.resources[] | select(.mode == "data") | .instances[0].attributes.outputs.value' terraform.tfstate
{
  "db_password": "lab-only-Canary-4821",
  "server_ip": "203.0.113.10"
}</div>
<p>On the authoring machine (1.5.7) the password was <strong>copied into the application project's state</strong>, even though the code only uses <code>server_ip</code> and that output is marked <code>sensitive</code>. Also, reading outputs requires access to the whole source state file; the official docs say so and advise against this block when sensitive data is involved. The alternative: the infrastructure team publishes only the shared values elsewhere (DNS records, a parameter store) and the app team reads them there.</p>

<h3>Try it: a state store with two accounts</h3>
<p>Cloud permissions work behind your back, so they are hard to picture. We extend the "tiny store" idea of lesson 4.2 with two accounts and a log. <code>ci</code> may read, lock and write. <code>an</code> (a team member) may only read. Save as <code>~/iac-lab/bao-mat/kho-quyen.mjs</code>:</p>
<pre><code class="language-javascript">// Lab only: a tiny state store with two accounts and an access log. 127.0.0.1, no TLS.
import http from 'node:http';
import fs from 'node:fs';

const PORT = 20340;
const accounts = {
  ci: { password: 'lab-ci-pass', allow: ['GET', 'LOCK', 'POST', 'UNLOCK'] },
  an: { password: 'lab-an-pass', allow: ['GET'] }, // read only
};
let state = null;
let lock = null;

const server = http.createServer(async (req, res) =&gt; {
  const [user, password] = Buffer.from((req.headers.authorization ?? '').slice(6), 'base64')
    .toString()
    .split(':');
  let body = '';
  for await (const chunk of req) body += chunk;

  let status = 200;
  let reply = '';
  const account = accounts[user];
  if (!account || account.password !== password) status = 401; // who are you?
  else if (!account.allow.includes(req.method)) status = 403; // not allowed
  else if (req.method === 'GET') {
    if (state) reply = state;
    else status = 404;
  } else if (req.method === 'LOCK') {
    if (lock) [status, reply] = [423, lock];
    else lock = body;
  } else if (req.method === 'UNLOCK') lock = null;
  else state = body;

  const line = {
    time: new Date().toISOString(),
    user: user || '-',
    method: req.method,
    key: new URL(req.url, 'http://x').pathname.slice(1),
    status,
    ip: req.socket.remoteAddress,
  };
  fs.appendFileSync('access.jsonl', JSON.stringify(line) + '&#92;n');
  res.writeHead(status);
  res.end(reply);
});

server.listen(PORT, '127.0.0.1', () =&gt; console.log(&#96;state store on http://127.0.0.1:&#36;{PORT}&#96;));
setTimeout(() =&gt; process.exit(0), 30 * 60 * 1000).unref();</code></pre>
<p>Remember two answers: <code>401</code> means "who are you?" (bad account), <code>403</code> means "I know you, but you may not". This is lab gear: passwords in the code, no transport encryption. The configuration <code>quyen/main.tf</code> (a fake connection string sits in the resource):</p>
<pre><code class="language-text">terraform {
  backend "http" {
    address        = "http://127.0.0.1:20340/labflow-prod"
    lock_address   = "http://127.0.0.1:20340/labflow-prod"
    unlock_address = "http://127.0.0.1:20340/labflow-prod"
  }
}

variable "release" {
  type    = string
  default = "v1"
}

resource "terraform_data" "backend" {
  triggers_replace = [var.release]
  input            = "postgres://labflow:lab-only-Canary-4821@db:5432/labflow"
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat &amp;&amp; node kho-quyen.mjs      <span class="tok-comment"># window 1, leave it running</span>
<span class="tok-comment"># window 2: play CI</span>
cd ~/iac-lab/bao-mat &amp;&amp; cp -R quyen quyen-an
cd quyen
export TF_HTTP_USERNAME=ci TF_HTTP_PASSWORD=lab-ci-pass
terraform init &amp;&amp; terraform apply -auto-approve
<span class="tok-comment"># then switch to the role of An</span>
cd ../quyen-an
export TF_HTTP_USERNAME=an TF_HTTP_PASSWORD=lab-an-pass
terraform init
terraform plan
terraform plan -lock=false
terraform state pull | grep -o 'postgres://[^"]*'</code></pre>
<div class="out">…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.</div>
<p>Now An, who can only read:</p>
<div class="out">$ terraform plan

Error: Error acquiring the state lock

Error message: HTTP remote state endpoint invalid auth

Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[exit 1]
$ terraform plan -lock=false
terraform_data.backend: Refreshing state... [id=9236bef3-9712-afe1-4f42-626d37af3dec]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ terraform state pull | grep -o 'postgres://[^"]*'
postgres://labflow:lab-only-Canary-4821@db:5432/labflow
postgres://labflow:lab-only-Canary-4821@db:5432/labflow</div>
<p>The <code>invalid auth</code> error here is how Terraform reports the store's <code>403</code>. Two lessons. First: a normal <code>plan</code> also <em>writes</em> (it creates the lock), so a read-only user is refused and must add <code>-lock=false</code>; acceptable here because they write nothing, though the plan may read a register someone else is still writing. Second: <strong>"read-only" on state still means reading every secret</strong>. (The string appears twice because it is stored in both <code>input</code> and <code>output</code>.)</p>
<p>And if An runs <code>apply</code>?</p>
<pre><code class="language-bash">terraform apply -auto-approve -lock=false -var release=v2
ls errored.tfstate
TF_HTTP_PASSWORD=guess-123 terraform state pull</code></pre>
<div class="out">…
Plan: 1 to add, 0 to change, 1 to destroy.
terraform_data.backend: Destroying... [id=9236bef3-9712-afe1-4f42-626d37af3dec]
terraform_data.backend: Destruction complete after 0s
terraform_data.backend: Creating...
terraform_data.backend: Creation complete after 0s [id=ebed2495-8a0e-b0c3-6cbe-8089c206274e]
…
Error: Failed to save state

Error saving state: HTTP error: 403
…
Error: Failed to persist state to backend

The error shown above has prevented Terraform from writing the updated state
to the configured backend. To allow for recovery, the state has been written
to the file "errored.tfstate" in the current working directory.
…
$ ls errored.tfstate
errored.tfstate
$ terraform state pull
Failed to refresh state: HTTP remote state endpoint requires auth
[exit 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "read-only access to state means that person cannot change infrastructure".</strong> Wrong, and the output above proves it: the old resource <em>was destroyed</em>, the new one <em>was created</em>, and only then did the store refuse to record it. State permissions only protect the register. The power to change infrastructure lives in the provider token (Cloudflare, AWS, SSH to the VPS). Avoid it: people who only look get read-only on both; write tokens live only in CI.</p></div>
<table><thead><tr><th>Role</th><th>State permission</th><th>Provider token</th><th>Can do</th></tr></thead><tbody>
<tr><td>CI applying prod</td><td>Read, write, lock</td><td>Write, narrowly scoped</td><td>plan, apply</td></tr>
<tr><td>Viewing member</td><td>Read (knowing it shows secrets)</td><td>Read-only</td><td><code>plan -lock=false</code></td></tr>
<tr><td>New intern</td><td>No prod state; dev state</td><td>Dev only</td><td>Learn on dev</td></tr>
</tbody></table>

<h3>Three layers of encryption stop three different attackers</h3>
<p>"It is encrypted" is not a full sentence. Ask: encrypted where, and who holds the key. Picture sending a land title through a bank: the armoured van (in transit), the bank's vault (at rest), and an envelope you seal yourself (client side).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Client side (the machine running Terraform)</span><span class="lz-v">Encrypt before sending. The store sees only noise. You hold the key.</span></div>
<div class="lz-layer"><span class="lz-k">In transit (TLS / HTTPS)</span><span class="lz-v">Someone in the middle of the network cannot read it.</span></div>
<div class="lz-layer"><span class="lz-k">At rest, server side</span><span class="lz-v">A stolen provider disk is unreadable. Anyone allowed to read the object still receives plain text.</span></div>
</div>
<table><thead><tr><th>Attacker</th><th>TLS</th><th>Server-side encryption</th><th>Client-side encryption</th></tr></thead><tbody>
<tr><td>Sniffs the network</td><td>Stops</td><td>Not relevant</td><td>Stops</td></tr>
<tr><td>Takes a physical disk</td><td>No</td><td>Stops</td><td>Stops</td></tr>
<tr><td>Steals a bucket read token</td><td>No</td><td>No</td><td>Stops, if the key is not also taken</td></tr>
<tr><td>Has token and key (CI machine taken over)</td><td>No</td><td>No</td><td>No</td></tr>
<tr><td>Deletes the state file</td><td>No</td><td>No</td><td>No</td></tr>
</tbody></table>
<p>According to Cloudflare's documentation, R2 <strong>encrypts every object at rest automatically</strong> (AES-256), nothing to enable, and Cloudflare holds the keys. For S3 the backend offers <code>encrypt</code> (server-side encryption) and <code>kms_key_id</code> (your own KMS key, so readers also need permission on the key):</p>
<pre><code class="language-text">terraform {
  backend "s3" {
    bucket       = "labflow-tfstate"
    key          = "dns/prod/terraform.tfstate"
    region       = "ap-southeast-1"
    use_lockfile = true # Terraform 1.11+

    encrypt    = true
    kms_key_id = "arn:aws:kms:ap-southeast-1:111122223333:key/REPLACE-ME"
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has 1.5.7 and uses no AWS account; the file only passed <code>terraform fmt -check</code>) — on your machine you should see:</strong> after apply, the properties of the state object in S3 show encryption with the KMS key you named. <strong>Done when:</strong> an identity that may read the object but may not use the KMS key is denied.</p></div>

<h3>Client-side encryption: build it once to understand it</h3>
<p>Terraform has no configuration block for client-side state encryption. But you can encrypt the backups from lesson 4.2 yourself, and learn what OpenTofu does inside. Two ideas: <strong>AES-256-GCM</strong> is a symmetric cipher (one key locks and unlocks) with a "tamper seal" that detects changes. <strong>PBKDF2</strong> turns a passphrase into a 32-byte key and is deliberately slow so guessing is expensive. The script <code>ma-hoa.mjs</code> uses PBKDF2 with 600000 iterations and SHA-512, matching OpenTofu's defaults:</p>
<pre><code class="language-javascript">// Client-side encryption of a state backup: AES-256-GCM, key derived from a passphrase.
// Usage: STATE_PASSPHRASE=... node ma-hoa.mjs encrypt|decrypt &lt;in&gt; &lt;out&gt;
import crypto from 'node:crypto';
import fs from 'node:fs';

const ITERATIONS = 600_000;
const [mode, from, to] = process.argv.slice(2);
const passphrase = process.env.STATE_PASSPHRASE ?? '';

function fail(message) {
  console.error(&#96;ERROR: &#36;{message}&#96;);
  process.exit(1);
}

if (!['encrypt', 'decrypt'].includes(mode) || !from || !to) fail('usage: ma-hoa.mjs encrypt|decrypt &lt;in&gt; &lt;out&gt;');
if (passphrase.length &lt; 16) fail('STATE_PASSPHRASE needs at least 16 characters');

const keyFrom = (salt) =&gt; crypto.pbkdf2Sync(passphrase, salt, ITERATIONS, 32, 'sha512');

if (mode === 'encrypt') {
  const salt = crypto.randomBytes(32);
  const iv = crypto.randomBytes(12); // never reuse an IV with the same key
  const cipher = crypto.createCipheriv('aes-256-gcm', keyFrom(salt), iv);
  const data = Buffer.concat([cipher.update(fs.readFileSync(from)), cipher.final()]);
  const box = { salt, iv, tag: cipher.getAuthTag(), data };
  const text = Object.fromEntries(Object.entries(box).map(([k, v]) =&gt; [k, v.toString('base64')]));
  fs.writeFileSync(to, JSON.stringify(text), { mode: 0o600 });
} else {
  const box = JSON.parse(fs.readFileSync(from, 'utf8'));
  const [salt, iv, tag, data] = ['salt', 'iv', 'tag', 'data'].map((k) =&gt; Buffer.from(box[k], 'base64'));
  const decipher = crypto.createDecipheriv('aes-256-gcm', keyFrom(salt), iv, { authTagLength: 16 });
  decipher.setAuthTag(tag);
  try {
    const plain = Buffer.concat([decipher.update(data), decipher.final()]);
    fs.writeFileSync(to, plain, { mode: 0o600 });
  } catch {
    fail('wrong passphrase, or the file was changed');
  }
}
console.log(&#96;&#36;{mode}ed &#36;{from} -&gt; &#36;{to}&#96;);</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat
read -rs STATE_PASSPHRASE &amp;&amp; export STATE_PASSPHRASE      <span class="tok-comment"># type 16+ characters, Enter</span>
cp quyen-an/errored.tfstate ban-sao.tfstate               <span class="tok-comment"># a state containing the canary</span>
node ma-hoa.mjs encrypt ban-sao.tfstate ban-sao.tfstate.enc
grep -c lab-only-Canary-4821 ban-sao.tfstate ban-sao.tfstate.enc
node ma-hoa.mjs decrypt ban-sao.tfstate.enc khoi-phuc.tfstate
cmp ban-sao.tfstate khoi-phuc.tfstate &amp;&amp; echo identical
rm ban-sao.tfstate khoi-phuc.tfstate</code></pre>
<div class="out">$ cp quyen-an/errored.tfstate ban-sao.tfstate
$ node ma-hoa.mjs encrypt ban-sao.tfstate ban-sao.tfstate.enc
encrypted ban-sao.tfstate -&gt; ban-sao.tfstate.enc
$ grep -c lab-only-Canary-4821 ban-sao.tfstate ban-sao.tfstate.enc
ban-sao.tfstate:2
ban-sao.tfstate.enc:0
$ node ma-hoa.mjs decrypt ban-sao.tfstate.enc khoi-phuc.tfstate
decrypted ban-sao.tfstate.enc -&gt; khoi-phuc.tfstate
$ cmp ban-sao.tfstate khoi-phuc.tfstate &amp;&amp; echo identical
identical
$ rm ban-sao.tfstate khoi-phuc.tfstate</div>
<p>The encrypted copy no longer contains the canary, and decrypting gives the same bytes. Now play the saboteur. Put <code>thu-tan-cong.mjs</code> next to <code>ma-hoa.mjs</code>:</p>
<pre><code class="language-javascript">// Four things an attacker (or bad luck) can do to an encrypted state file.
// SIMULATION (not OpenTofu): shows properties of AES-GCM with ma-hoa.mjs.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const run = (pass, ...args) =&gt;
  spawnSync(process.execPath, ['ma-hoa.mjs', ...args], { env: { ...process.env, STATE_PASSPHRASE: pass }, encoding: 'utf8' });
const good = 'lab-only passphrase 2026';
const state = (release) =&gt; JSON.stringify({ serial: release, password: 'lab-only-Canary-4821' });
const ok = (r) =&gt; (r.status === 0 ? 'ACCEPTED' : r.stderr.trim());

console.log('MÔ PHỎNG (không phải OpenTofu thật) — quy tắc theo opentofu.org/docs/language/state/encryption/');
fs.writeFileSync('s1.json', state(1));
fs.writeFileSync('s2.json', state(2));
run(good, 'encrypt', 's1.json', 's1.enc');
run(good, 'encrypt', 's2.json', 's2.enc');
console.log('password visible in s2.enc:', fs.readFileSync('s2.enc', 'utf8').includes('Canary'));

console.log('1. wrong passphrase   -&gt;', ok(run('another passphrase 123', 'decrypt', 's2.enc', 'out.json')));

const box = JSON.parse(fs.readFileSync('s2.enc', 'utf8'));
const bytes = Buffer.from(box.data, 'base64');
bytes[0] ^= 1; // flip one bit
fs.writeFileSync('bad.enc', JSON.stringify({ ...box, data: bytes.toString('base64') }));
console.log('2. one bit changed    -&gt;', ok(run(good, 'decrypt', 'bad.enc', 'out.json')));

fs.copyFileSync('s1.enc', 's2.enc'); // put the OLD file back
console.log('3. old file put back  -&gt;', ok(run(good, 'decrypt', 's2.enc', 'out.json')), fs.readFileSync('out.json', 'utf8').slice(0, 12));

fs.rmSync('s2.enc');
console.log('4. file deleted       -&gt; exists:', fs.existsSync('s2.enc'));
for (const f of ['s1.json', 's2.json', 's1.enc', 'bad.enc', 'out.json']) fs.rmSync(f, { force: true });</code></pre>
<pre><code class="language-bash">node thu-tan-cong.mjs</code></pre>
<div class="out">$ node thu-tan-cong.mjs
MÔ PHỎNG (không phải OpenTofu thật) — quy tắc theo opentofu.org/docs/language/state/encryption/
password visible in s2.enc: false
1. wrong passphrase   -&gt; ERROR: wrong passphrase, or the file was changed
2. one bit changed    -&gt; ERROR: wrong passphrase, or the file was changed
3. old file put back  -&gt; ACCEPTED {"serial":1,
4. file deleted       -&gt; exists: false</div>
<p>This is a <strong>simulation</strong> of AES-GCM properties, not OpenTofu (the first output line, "MÔ PHỎNG", is Vietnamese for exactly that). A wrong key and a flipped bit are both detected. But putting an <em>old valid file</em> back is accepted: that is a <strong>replay attack</strong>. And encryption does nothing against deleting the file. So you still need narrow write access, version history and backups.</p>
<p>Where "version history" comes from depends on the store. Say someone deletes the state file by mistake at 14:00 and you need the 13:00 copy:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Amazon S3</span><span class="lz-v">Turn bucket versioning on beforehand. S3 keeps the old copies and you restore the previous version.</span></div>
<div class="lz-layer"><span class="lz-k">Cloudflare R2</span><span class="lz-v">No bucket versioning. A 13:00 copy exists only if you made it yourself with backup-state.sh from lesson 4.2.</span></div>
</div>

<h3>OpenTofu: state encryption built into the tool</h3>
<p>OpenTofu is the open source fork of Terraform created in 2023 (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">lesson 1.3</a>). Release <strong>1.7.0</strong> introduced client-side state encryption; the current documentation also describes plan file encryption. <strong>The files below need OpenTofu 1.8.0 or newer</strong> (1.7.0 has state encryption but does not yet allow variables in this block, and these files take the passphrase from <code>var.state_passphrase</code>). Check with <code>tofu version</code>. Terraform does not understand the block (the output <code>Blocks of type "encryption" are not expected here</code> above). Three pieces:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">key_provider</span><span class="lz-t">Where the key comes from</span><span class="lz-d">pbkdf2 (from a passphrase of at least 16 characters), aws_kms, gcp_kms, openbao…</span></div>
<div class="lz-step"><span class="lz-k">method</span><span class="lz-t">How it locks</span><span class="lz-d">aes_gcm uses that key. unencrypted exists only for migration.</span></div>
<div class="lz-step"><span class="lz-k">state / plan</span><span class="lz-t">Where it applies</span><span class="lz-d">Pick a method for state and for plan files; fallback is the second way to read.</span></div>
</div>
<p>A project that <em>already has</em> plain state cannot simply switch on: OpenTofu refuses to read plain text. Step 1 turns encryption on while still allowing the old copy to be read through <code>fallback</code>. The file <code>encryption.tf</code>:</p>
<pre><code class="language-text"># Step 1: turn encryption on, while still being able to read the old plain state.
# Needs OpenTofu 1.8.0+: 1.7.0 has state encryption but no variables in this block.
variable "state_passphrase" {
  type      = string
  sensitive = true
}

terraform {
  encryption {
    key_provider "pbkdf2" "team" {
      passphrase = var.state_passphrase
    }

    method "aes_gcm" "main" {
      keys = key_provider.pbkdf2.team
    }

    method "unencrypted" "migrate" {}

    state {
      method = method.aes_gcm.main

      fallback {
        method = method.unencrypted.migrate
      }
    }

    plan {
      method = method.aes_gcm.main

      fallback {
        method = method.unencrypted.migrate
      }
    }
  }
}</code></pre>
<p>After one <code>apply</code>, according to the docs, the register is rewritten encrypted. Step 2: remove <code>fallback</code> and set <code>enforced = true</code> so plain text is never written again:</p>
<pre><code class="language-text"># Step 2: the old plain state is gone, so refuse plain text from now on.
# Needs OpenTofu 1.8.0+: 1.7.0 has state encryption but no variables in this block.
variable "state_passphrase" {
  type      = string
  sensitive = true
}

terraform {
  encryption {
    key_provider "pbkdf2" "team" {
      passphrase = var.state_passphrase
    }

    method "aes_gcm" "main" {
      keys = key_provider.pbkdf2.team
    }

    state {
      method   = method.aes_gcm.main
      enforced = true
    }

    plan {
      method   = method.aes_gcm.main
      enforced = true
    }
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ~/iac-lab/bao-mat/tofu &amp;&amp; cd ~/iac-lab/bao-mat/tofu
cp ../ha-tang/main.tf .
export TF_VAR_db_password=lab-only-Canary-4821
tofu init &amp;&amp; tofu apply                      <span class="tok-comment"># not encrypted yet: plain state</span>
grep -c lab-only-Canary-4821 terraform.tfstate
tofu state pull &gt; ../truoc-khi-ma-hoa.tfstate      <span class="tok-comment"># back up first (still plain text)</span>
read -rs TF_VAR_state_passphrase &amp;&amp; export TF_VAR_state_passphrase   <span class="tok-comment"># 16+ characters</span>
<span class="tok-comment"># add the "step 1" encryption.tf, then:</span>
tofu apply
grep -c lab-only-Canary-4821 terraform.tfstate terraform.tfstate.backup
<span class="tok-comment"># replace encryption.tf with the "step 2" version, then:</span>
tofu plan
TF_VAR_state_passphrase='a wrong passphrase 123' tofu plan</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no OpenTofu; the two files only passed <code>terraform fmt -check</code>, which checks layout, not argument names; OpenTofu 1.8.0 or newer is required, because 1.7.0 has state encryption but does not yet allow variables in this block) — on your machine you should see:</strong> before encrypting, <code>grep</code> counts the canary; after step 1, <code>terraform.tfstate</code> counts 0 (look at the number for <code>.backup</code> too, do not assume); <code>plan</code> works with the right passphrase and fails to decrypt with the wrong one. <strong>Done when:</strong> you saw all three. If it still counts more than 0 the register has not been rewritten: do not go to step 2, follow the paragraph just below. Once you saw all three, delete <code>truoc-khi-ma-hoa.tfstate</code>.</p></div>
<p><strong>Getting unstuck when <code>grep</code> still counts more than 0.</strong> The lab <code>main.tf</code> has only outputs, so the step 1 <code>apply</code> has nothing to change and may not rewrite state (not verified here, since OpenTofu was not run). Create a harmless change: temporarily add this output at the end of <code>main.tf</code>:</p>
<pre><code class="language-text">output "encryption_marker" {
  value = "v1"
}</code></pre>
<p>Then apply and count again. Go to step 2 only when it says 0; afterwards you may delete the temporary output and apply once more.</p>
<pre><code class="language-bash">tofu apply
grep -c lab-only-Canary-4821 terraform.tfstate</code></pre>
<p><strong>Changing the key</strong> (rotation) uses the same <code>fallback</code>: the new key comes first for writing, the old key second for reading. Apply, <em>check</em>, and only then remove the old key:</p>
<pre><code class="language-text"># Changing the passphrase: new key first, old key as fallback.
# Needs OpenTofu 1.8.0+: 1.7.0 has state encryption but no variables in this block.
variable "state_passphrase" {
  type      = string
  sensitive = true
}

variable "state_passphrase_2027" {
  type      = string
  sensitive = true
}

terraform {
  encryption {
    key_provider "pbkdf2" "team" {
      passphrase = var.state_passphrase
    }

    method "aes_gcm" "main" {
      keys = key_provider.pbkdf2.team
    }

    key_provider "pbkdf2" "team_2027" {
      passphrase = var.state_passphrase_2027
    }

    method "aes_gcm" "main_2027" {
      keys = key_provider.pbkdf2.team_2027
    }

    state {
      method = method.aes_gcm.main_2027

      fallback {
        method = method.aes_gcm.main
      }
    }

    plan {
      method = method.aes_gcm.main_2027

      fallback {
        method = method.aes_gcm.main
      }
    }
  }
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Add the new key</span><span class="lz-d">Use the file above and also set TF_VAR_state_passphrase_2027.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Force a rewrite</span><span class="lz-d">Add the temporary output (or change its value to "v2"), then tofu apply.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Try without the old key</span><span class="lz-d">Remove the old fallback, key_provider, method and variable, then tofu plan.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Store the old key</span><span class="lz-d">Out of the configuration, but not destroyed.</span></div>
</div>
<p>Here <code>grep</code> for the canary <strong>does not help</strong>: encrypted with the old key or the new one, it counts 0. The test is step 3: if <code>plan</code> reads state while the configuration holds only the new key, the register has been rewritten. If decryption fails, put the <code>fallback</code> and old key back and return to step 2.</p>
<p><strong>Removing the old key from the configuration is not destroying it.</strong> Backups and state versions made <em>before</em> the rotation are still encrypted with the old key. For example, rotate today, need last month's backup next week, and you need the old key. Keep it stored for as long as you keep any copy that uses it; destroy it and you can no longer restore those copies. And if you rotate because <em>the key leaked</em>, a new key is not enough: whoever holds an old copy can still open it, so rotate the secrets inside state as well.</p>
<p>Four things to know by heart before enabling this on a real project:</p>
<ul>
<li><strong>Lose the key, lose the register.</strong> The docs state that state and plan are unrecoverable without it. Store the passphrase in at least two safe places your team has agreed on, away from the state bucket.</li>
<li><strong>Do not rename</strong> a <code>key_provider</code> or <code>method</code> once data is encrypted: the names are recorded in the file's metadata.</li>
<li>It does not protect against deletion or damage, nor replay, and it cannot hide secrets from the person running <code>tofu</code>.</li>
<li>Configuration may come from the <code>TF_ENCRYPTION</code> environment variable instead of a file; then also set <code>enforced = true</code> in code so a forgotten variable cannot cause plain text writes.</li>
</ul>
<p>Cloud teams often choose <code>aws_kms</code>/<code>gcp_kms</code> over a passphrase: nobody holds the key, and the right to use it is granted and revoked per identity. Anyone reading the state through <code>terraform_remote_state</code> also needs decryption configured (the <code>remote_state_data_sources</code> block).</p>

<h3>Access logs: who opened the register?</h3>
<p>However good the lock, you still want a visitors' book. An <strong>access log</strong> records who did what, when, from where, with which result. The lab store already writes each request as one JSON line. Add <code>soi-log.mjs</code> to read it:</p>
<pre><code class="language-javascript">// Reads access.jsonl and points at the lines a human should look at.
import fs from 'node:fs';

const rows = fs.readFileSync(process.argv[2] ?? 'access.jsonl', 'utf8').trim().split('&#92;n').map((l) =&gt; JSON.parse(l));

const count = {};
for (const r of rows) {
  const k = &#96;&#36;{r.user} &#36;{r.method} &#36;{r.status}&#96;;
  count[k] = (count[k] ?? 0) + 1;
}
console.log('user method status : times');
for (const [k, n] of Object.entries(count)) console.log(&#96;  &#36;{k} : &#36;{n}&#96;);

// Rule 1: only CI is expected to read the production state.
const humanReads = rows.filter((r) =&gt; r.method === 'GET' &amp;&amp; r.status === 200 &amp;&amp; r.user !== 'ci');
// Rule 2: every refused request deserves a look.
const refused = rows.filter((r) =&gt; r.status === 401 || r.status === 403);
console.log(&#96;reads of prod state by someone other than ci: &#36;{humanReads.length}&#96;);
console.log(&#96;refused requests (401/403): &#36;{refused.length}&#96;);

// SIMULATION of a log that keeps successful requests only (status below 400).
const kept = rows.filter((r) =&gt; r.status &lt; 400);
console.log('MÔ PHỎNG (không phải R2 thật) — quy tắc theo developers.cloudflare.com/r2/buckets/data-access-logs/');
console.log(&#96;if the log kept only status &lt; 400: &#36;{kept.filter((r) =&gt; r.status &gt;= 401).length} of &#36;{refused.length} refusals visible&#96;);</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat
head -n 3 access.jsonl
node soi-log.mjs access.jsonl</code></pre>
<div class="out">$ head -n 3 access.jsonl
{"time":"2026-12-08T13:40:20.930Z","user":"ci","method":"GET","key":"labflow-prod","status":404,"ip":"127.0.0.1"}
{"time":"2026-12-08T13:40:20.968Z","user":"ci","method":"LOCK","key":"labflow-prod","status":200,"ip":"127.0.0.1"}
{"time":"2026-12-08T13:40:20.969Z","user":"ci","method":"GET","key":"labflow-prod","status":404,"ip":"127.0.0.1"}
$ node soi-log.mjs access.jsonl
user method status : times
  ci GET 404 : 3
  ci LOCK 200 : 1
  ci POST 200 : 1
  ci UNLOCK 200 : 1
  an GET 200 : 4
  an LOCK 403 : 1
  an POST 403 : 1
  an GET 401 : 1
reads of prod state by someone other than ci: 4
refused requests (401/403): 3
MÔ PHỎNG (không phải R2 thật) — quy tắc theo developers.cloudflare.com/r2/buckets/data-access-logs/
if the log kept only status &lt; 400: 0 of 3 refusals visible</div>
<p>Read it like the person on duty (the three <code>ci GET 404</code> lines are just the store having no state yet): 4 reads of prod state not from CI (all by An — is there a reason?), 3 refusals (one lock request, one write, one wrong password). The last line is the key lesson: if a log <em>keeps successful requests only</em>, every blocked attempt is invisible.</p>
<p>That line is not hypothetical. For R2 (documentation read on 8 December 2026):</p>
<table><thead><tr><th>Log type</th><th>Records</th><th>Limits</th></tr></thead><tbody>
<tr><td>Cloudflare Audit Logs</td><td>Configuration operations: create or delete a bucket, change CORS…</td><td>Does <strong>not</strong> record object reads and writes</td></tr>
<tr><td>R2 Data Access Logs</td><td>GetObject, PutObject, DeleteObject, List…, with the actor and access key ID</td><td>Must be enabled per bucket; only requests with status below 400; best-effort delivery, may be late or incomplete; kept 7 days; nothing recorded from before enabling</td></tr>
<tr><td>AWS CloudTrail</td><td>Management events only by default</td><td>S3 object reads/writes (data events) must be enabled and cost extra</td></tr>
</tbody></table>
<p>To enable on R2: in the dashboard (the web console), open the state bucket, find <strong>Data Access Logs</strong>, choose <strong>Enabled</strong>; view them in Workers Observability. According to the page, from 1 December 2026 these logs follow Observability pricing, so check current prices.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Cloudflare account) — on your machine you should see:</strong> after enabling and running one <code>terraform plan</code> against that bucket, a read event for the state object with the access key ID of your token. Logs may arrive late. <strong>Done when:</strong> you can point at your own line.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Enable</span><span class="lz-t">Before you need it</span><span class="lz-d">Logs are not backfilled. Turn them on when you create the bucket.</span></div>
<div class="lz-step"><span class="lz-k">Keep</span><span class="lz-t">Long enough</span><span class="lz-d">Check retention; copy elsewhere if you need longer.</span></div>
<div class="lz-step"><span class="lz-k">Inspect</span><span class="lz-t">With rules</span><span class="lz-d">Unknown access key, prod read outside CI, unknown IP, object deletion.</span></div>
<div class="lz-step"><span class="lz-k">React</span><span class="lz-t">Someone receives it</span><span class="lz-d">An alert nobody reads is no alert.</span></div>
</div>
<p>For logs to mean something, give <strong>each person and each machine its own key</strong>. With one shared team token a log line only says "somebody".</p>

<h3>If the state leaks</h3>
<p>Scenario: you accidentally post a state file in your capstone group chat. Or an attacker gets a bucket read token, usually from somewhere very ordinary: a committed <code>.env</code> file, a CI log, environment variables sent away by a foreign script (the 2021 Codecov case from lesson 3.1). With the token they download the register, read the connection string and walk into the database. Deleting the message takes nothing back.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Close the way in</span><span class="lz-d">Revoke the leaked bucket token, issue a new one.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">List the secrets in the register</span><span class="lz-d">Every password, key and connection string, old versions included.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Rotate each one</span><span class="lz-d">Change it at the issuer, update the app, check the old value is dead.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Read the logs</span><span class="lz-d">Has anyone used those secrets, and from where?</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Fix the cause and report</span><span class="lz-d">Tell the owner at once, do not hide it; repair the hole.</span></div>
</div>

<h3>What about cuongthai.com, and when you do not need this yet</h3>
<p>cuongthai.com keeps its secrets in <code>/opt/…/.env</code> on the VPS, builds images on a home machine and deploys with a script. That is already a rough form of the reference pattern: secrets stay where the program runs and do not travel with the code. If DNS and R2 buckets move into Terraform, keep the same rule: do not copy the contents of <code>.env</code> into Terraform variables.</p>
<p><strong>Enough for one person:</strong> state in a separate, non-public bucket, an Object Read &amp; Write token limited to that bucket, encrypted backups. <strong>Add client-side encryption when</strong> the state must contain real secrets, or many people or machines can read the bucket, or a client requires it. The price is one more key to keep; a solo operator who loses it locks themselves out.</p>

<h3>How companies do it</h3>
<ul>
<li>Remote state, encrypted at rest (often with a dedicated KMS key), public access blocked, versioned, read access only for the CI role and one emergency role. Prod state often sits in a separate account or project.</li>
<li>CI gets short-lived permissions with OIDC (the job's identity exchanged for a temporary token) instead of long-lived keys: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a>.</li>
<li>Secrets live in a secret manager (Vault, AWS Secrets Manager, Azure Key Vault…); Terraform code only keeps names. Pull request review asks: "does this value end up in state?".</li>
<li>Plan files are treated as confidential: not attached to PRs, not left as public artifacts.</li>
<li>Outsourcing projects: the client usually dictates the store and the kind of key. Your job is to follow it, and never download state to a personal machine.</li>
<li><strong>Intern, first week:</strong> you may get read access to dev state. Do not paste the output of <code>state show</code> or <code>state pull</code> into chat, tickets or outside AI tools. Ask: "where do project secrets live, who can read state, whom do I tell if something leaks?".</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1. (Intern) "Does state contain secrets? Is <code>sensitive = true</code> enough?"</strong> Sample: yes, in clear; <code>sensitive</code> only hides CLI output. You need narrow read access, encryption, and keeping secrets out of state where possible. <em>Follow-up:</em> "What if the secret is read with <code>file()</code>?" It still lands in state because the value is assigned to a resource. <em>Common mistake:</em> "sensitive means encrypted".</p>
<p><strong>2. (Fresher) "The bucket is encrypted, why worry?"</strong> Sample: server-side encryption protects against lost disks; a holder of a read token still gets plain text. <em>Follow-up:</em> "What stops a stolen token?" Narrow scope, short-lived tokens, client-side encryption or a KMS key with its own permission, and logs for detection. <em>Common mistake:</em> treating the three layers as one.</p>
<p><strong>3. (1–2 years) "Someone has read-only access to state. What can they do?"</strong> Sample: read every secret; plan needs <code>-lock=false</code>; changing infrastructure depends on the provider token, not on state permission. <em>Follow-up:</em> "How do two teams share outputs?" Avoid <code>terraform_remote_state</code> when the source holds secrets; publish only what is shared. <em>Common mistake:</em> "read-only is harmless".</p>
<p><strong>4. (3+ years) "How do you enable state encryption on a live project with OpenTofu, and what are the risks?"</strong> Sample: back up; add the new method with a <code>fallback</code> to <code>unencrypted</code>; apply; remove the fallback, enable <code>enforced</code>; plan key storage and rotation; check CI and remote state readers. <em>Follow-up:</em> "What does encryption not protect?" Deletion, replay of an old copy, whoever holds the key. <em>Common mistake:</em> never mentioning key loss.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>~/iac-lab/bao-mat</code> with the three folders <code>truc-tiep</code>, <code>doc-file</code>, <code>tham-chieu</code> and the file <code>db_password</code>. Apply all three and count the canary with <code>grep -c</code>.</li>
<li>Create <code>ha-tang</code> and <code>ung-dung</code>. Find the password in the state of <code>ung-dung</code>. Then remove the <code>db_password</code> output in <code>ha-tang</code>, apply both, and search the <code>.tfstate</code> and <code>.backup</code> of <code>ung-dung</code> again.</li>
<li>Run <code>kho-quyen.mjs</code>, apply as <code>ci</code>, then try <code>plan</code>, <code>plan -lock=false</code> and <code>state pull</code> as <code>an</code>.</li>
<li>Run <code>soi-log.mjs</code> and explain which command caused each 401/403 line in <code>access.jsonl</code>.</li>
<li>Encrypt a state file with <code>ma-hoa.mjs</code>, decrypt it, compare with <code>cmp</code>, then delete the plain copies.</li>
</ol><p><strong>Done when:</strong> in step 1 <code>tham-chieu</code> counts 0 and the other two count more than 0; in step 2 the new state of <code>ung-dung</code> has no password (and you can say where it still is); in step 3 <code>plan</code> as <code>an</code> reports a lock error while <code>state pull</code> prints the connection string; in step 4 every refusal is matched to one command; in step 5 <code>cmp</code> reports no difference. Afterwards <code>unset</code> the <code>TF_HTTP_*</code>, <code>TF_VAR_db_password</code> and <code>STATE_PASSPHRASE</code> variables.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Reference</span><span class="v">Passing the name of where a secret lives instead of the secret.</span></div>
<div class="kv"><span class="k">Encryption at rest</span><span class="v">Data on the provider's disks is encrypted with keys they hold or you manage.</span></div>
<div class="kv"><span class="k">Client-side encryption</span><span class="v">Encrypting on the machine running the tool before sending.</span></div>
<div class="kv"><span class="k">Key provider</span><span class="v">The OpenTofu part that fetches or derives the encryption key.</span></div>
<div class="kv"><span class="k">Least privilege</span><span class="v">Granting only the permission the task needs.</span></div>
<div class="kv"><span class="k">Access log</span><span class="v">The visitors' book: who, what, when, result.</span></div>
<div class="kv"><span class="k">Replay attack</span><span class="v">Putting an old valid copy back to fool the system.</span></div>
<div class="kv"><span class="k">Rotate</span><span class="v">Issue a new value and make the old one useless.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>State has many copies; permissions and encryption must cover all of them, including plan files, <code>.backup</code> and the state of projects that read yours.</li>
<li>Best is for secrets not to pass through state: pass references; <code>file()</code> is not a reference; anything already written must be rotated.</li>
<li>Read-only on state still shows every secret, and state permissions do not replace provider permissions.</li>
<li>Server-side encryption does not stop a token holder; client-side encryption does, as long as they lack the key.</li>
<li>OpenTofu encrypts state and plan with the <code>encryption</code> block; migrate through <code>fallback</code>; losing the key loses the register.</li>
<li>Logs must be enabled in advance, and you must know what they do <em>not</em> record: R2 Data Access Logs skip refused requests.</li>
</ul>
<a class="link-card" href="https://opentofu.org/docs/language/state/encryption/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OpenTofu: State and Plan Encryption</span><span class="lc-sub">The encryption block, key providers, migration, key rollover and limits.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/manage-sensitive-data" target="_blank" rel="noopener">
  <span class="lc-ico">🙈</span>
  <span class="lc-body"><span class="lc-title">Terraform: Manage sensitive data</span><span class="lc-sub">sensitive, ephemeral and write-only: which ones are written to state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/remote-state-data" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Terraform: terraform_remote_state</span><span class="lc-sub">The official warning: reading outputs means reading the whole state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Terraform: backend s3</span><span class="lc-sub">encrypt, kms_key_id and the minimum IAM permissions.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/api/tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2: API tokens</span><span class="lc-sub">The four permission levels and bucket scoping.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/buckets/data-access-logs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2: Data Access Logs</span><span class="lc-sub">What is recorded, what is not, and for how long.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/enable-cloudtrail-logging-for-s3.html" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">AWS: CloudTrail for S3</span><span class="lc-sub">Data events are off by default and cost extra.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · Bảo mật state</span>
<h2>Ai đọc được cuốn sổ thì đọc được mọi bí mật ghi trong đó, nên phải khoá cả sổ lẫn bản photo</h2>
<p class="lead">State (trạng thái đã ghi lại) chứa bí mật dạng rõ. Bài này trả lời bốn câu: ai đọc được nó, mã hoá thế nào, bí mật nào không nên để nó đi qua, và làm sao biết ai đã đọc. Học xong bạn tự tay thấy được từng chỗ rò và bịt được nó.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: <code>sensitive</code> chỉ che trên màn hình; bucket state phải chặn công khai và có mã hoá; Terraform mới có giá trị ephemeral và tham số write-only.</p></div>
<p>Trong khoá này, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">bài 3.1</a> và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">bài 4.1</a> cho bạn <code>grep</code> ra mật khẩu trong state, plan và bản backup. Bài này không chứng minh lại, mà đi tiếp sang cách phòng.</p>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Node 22 trở lên, <code>jq</code>, và backend (nơi cất state) cùng khoá state ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>. Các mục chạy thật dùng Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn macOS, không cần mạng hay tài khoản cloud; ID và giờ của bạn sẽ khác. Mọi mật khẩu trong bài là đồ giả, ví dụ <code>lab-only-Canary-4821</code>. <strong>Canary</strong> (chim hoàng yến) là chuỗi mồi: cài vào rồi đi tìm xem nó lọt ra những đâu.</p>

<h3>Cuốn sổ đỏ có bao nhiêu bản photo?</h3>
<p>Cất sổ đỏ trong két mà để bản photo trên bàn thì két vô nghĩa. State cũng vậy. Trước khi bàn mã hoá, hãy đếm xem sổ đang nằm ở bao nhiêu chỗ:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bản chính ở backend</div><div class="lz-nsub">Bucket R2/S3, bảng PostgreSQL, HCP Terraform.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tệp trên máy người chạy</div><div class="lz-nsub">terraform.tfstate.backup, errored.tfstate, tệp tạo bằng state pull.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tệp plan</div><div class="lz-nsub">Chứa giá trị biến dạng rõ; hay bị CI lưu thành artifact (tệp đính kèm lượt chạy).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bản sao lưu của bạn</div><div class="lz-nsub">Thư mục backup-state.sh ghi ra ở bài 4.2.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">State của dự án khác</div><div class="lz-nsub">Nơi đọc ké bằng terraform_remote_state. Chỗ này ít ai ngờ, sẽ chạy thử bên dưới.</div></div></div>
</div>
<p>Với mỗi chỗ, hỏi ba câu: <strong>ai đọc được</strong>, <strong>có mã hoá không</strong>, <strong>có biết ai đã đọc không</strong>. Nhưng câu hỏi tốt nhất đứng trước cả ba: <em>bí mật đó có cần nằm trong sổ không?</em> Thứ không có trong sổ thì không lộ qua sổ được.</p>

<h3>Đưa tên ngăn tủ, đừng đưa đồ trong ngăn</h3>
<p>Nhờ bạn cùng phòng lấy hộ đồ, bạn có hai cách. Một là chép mật khẩu két vào tờ giấy giao việc. Hai là ghi "mật khẩu ở phong bì trong ngăn số 2". Tờ giấy theo cách hai có bị nhặt được cũng không mở được két. Cách hai gọi là <strong>reference</strong> (tham chiếu): đi qua Terraform chỉ là <em>chỗ để bí mật</em>, không phải bí mật.</p>
<p>Tạo <code>~/iac-lab/bao-mat/truc-tiep/main.tf</code> — cách một, giá trị đi thẳng qua Terraform:</p>
<pre><code class="language-text">variable "db_password" {
  type      = string
  sensitive = true
}

# GIÁ TRỊ mật khẩu đi xuyên qua Terraform.
resource "terraform_data" "backend_env" {
  input = {
    DATABASE_PASSWORD = var.db_password
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ~/iac-lab/bao-mat &amp;&amp; cd ~/iac-lab/bao-mat     <span class="tok-comment"># tạo các thư mục con như đường dẫn trong bài</span>
cd truc-tiep &amp;&amp; terraform init
export TF_VAR_db_password=lab-only-Canary-4821       <span class="tok-comment"># mật khẩu GIẢ, chỉ cho lab</span>
terraform apply -auto-approve
grep -c lab-only-Canary-4821 terraform.tfstate       <span class="tok-comment"># đếm số dòng có chuỗi mồi</span></code></pre>
<div class="out">…
  # terraform_data.backend_env will be created
  + resource "terraform_data" "backend_env" {
      + id     = (known after apply)
      + input  = {
          + DATABASE_PASSWORD = (sensitive value)
        }
      + output = (known after apply)
…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
$ grep -c lab-only-Canary-4821 terraform.tfstate
2</div>
<p>Màn hình che <code>(sensitive value)</code>, còn tệp state có chuỗi mồi trên 2 dòng. Nhiều người sửa bằng cách "cất mật khẩu vào tệp rồi cho Terraform đọc tệp". Tạo <code>doc-file/main.tf</code>:</p>
<pre><code class="language-text">variable "secret_file" {
  type = string
}

# Trông như tham chiếu, nhưng file() kéo nội dung vào Terraform.
resource "terraform_data" "backend_env" {
  input = {
    DATABASE_PASSWORD = sensitive(file(var.secret_file))
  }
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat
echo lab-only-Canary-4821 &gt; db_password               <span class="tok-comment"># tệp bí mật GIẢ</span>
cd doc-file &amp;&amp; terraform init
TF_VAR_secret_file=../db_password terraform apply -auto-approve
grep -c lab-only-Canary-4821 terraform.tfstate</code></pre>
<div class="out">…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
$ grep -c lab-only-Canary-4821 terraform.tfstate
2</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "đọc từ tệp / từ kho bí mật" là đã giữ bí mật ngoài state.</strong> <code>file()</code> kéo <em>nội dung</em> vào Terraform, rồi nội dung đó được gán vào tài nguyên và ghi vào sổ; bọc thêm <code>sensitive()</code> chỉ che màn hình. Một <code>data source</code> (khối chỉ đọc) lấy giá trị từ kho bí mật cũng lưu kết quả vào state. Cách tránh: hỏi "cái gì được truyền đi, <em>giá trị</em> hay <em>tên chỗ để</em>?", rồi <code>grep</code> chuỗi mồi để kiểm.</p></div>
<p>Cách hai: Terraform chỉ biết đường dẫn. Tạo <code>tham-chieu/main.tf</code> và một "ứng dụng" Node tự đọc bí mật lúc chạy, <code>tham-chieu/app.mjs</code>:</p>
<pre><code class="language-text">variable "secret_file" {
  type    = string
  default = "/run/secrets/db_password"
}

# Chỉ TÊN chỗ cất đi qua Terraform.
resource "terraform_data" "backend_env" {
  input = {
    DATABASE_PASSWORD_FILE = var.secret_file
  }
}</code></pre>
<pre><code class="language-javascript">// Ứng dụng tự đọc bí mật, lúc chạy.
import fs from 'node:fs';

const file = process.env.DATABASE_PASSWORD_FILE;
const password = fs.readFileSync(file, 'utf8').trim();
console.log(&#96;app: read a &#36;{password.length}-character password from &#36;{file}&#96;);</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat/tham-chieu &amp;&amp; terraform init
TF_VAR_secret_file=../db_password terraform apply -auto-approve
grep -c lab-only-Canary-4821 terraform.tfstate
DATABASE_PASSWORD_FILE=../db_password node app.mjs</code></pre>
<div class="out">…
      + input  = {
          + DATABASE_PASSWORD_FILE = "../db_password"
        }
      + output = (known after apply)
…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
$ grep -c lab-only-Canary-4821 terraform.tfstate
0
$ DATABASE_PASSWORD_FILE=../db_password node app.mjs
app: read a 20-character password from ../db_password</div>
<p>Sổ có 0 dòng chứa mật khẩu, ứng dụng vẫn đọc được nó. Với Docker Compose, mẫu này có sẵn: khối <code>secrets</code> gắn tệp vào container ở <code>/run/secrets/…</code>, và image PostgreSQL chính thức nhận biến <code>POSTGRES_PASSWORD_FILE</code>:</p>
<pre><code class="language-yaml">services:
  db:
    image: postgres:17.6
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password

secrets:
  db_password:
    file: /opt/labflow/secrets/db_password</code></pre>
<p>(Đoạn này không chạy trong bài — cần Docker; tệp đã được đọc lại bằng js-yaml.)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Người/kho bí mật</span><span class="lz-t">Đặt bí mật tại chỗ</span><span class="lz-d">Tệp trên máy chủ, hoặc một mục trong trình quản lý bí mật.</span></div>
<div class="lz-step"><span class="lz-k">2 · Terraform</span><span class="lz-t">Chỉ nối đường</span><span class="lz-d">Truyền tên, đường dẫn, ARN (địa chỉ tài nguyên AWS). State chỉ có những thứ đó.</span></div>
<div class="lz-step"><span class="lz-k">3 · Ứng dụng</span><span class="lz-t">Tự lấy lúc chạy</span><span class="lz-d">Đọc tệp hoặc gọi kho bí mật bằng quyền của chính nó.</span></div>
</div>
<p>Đổi sang tham chiếu <em>không</em> tẩy được quá khứ. Chép <code>main.tf</code> mới đè lên <code>truc-tiep</code>, apply, rồi tìm lại:</p>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat/truc-tiep
cp ../tham-chieu/main.tf .
terraform apply -auto-approve
grep -c lab-only-Canary-4821 terraform.tfstate terraform.tfstate.backup</code></pre>
<div class="out">$ cp ../tham-chieu/main.tf .
$ grep -c lab-only-Canary-4821 terraform.tfstate terraform.tfstate.backup
terraform.tfstate:0
terraform.tfstate.backup:2</div>
<p>Bản mới sạch, bản <code>.backup</code> còn nguyên. Trên backend có versioning (giữ phiên bản cũ), mật khẩu cũng còn trong các phiên bản trước. Chú ý: không phải kho nào cũng có sẵn lịch sử. S3 có bucket versioning (bạn phải bật). <strong>R2 không có bucket versioning</strong>: ở đó bản cũ nằm trong những bản sao bạn tự làm bằng <code>backup-state.sh</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>), và chúng cũng chứa mật khẩu cũ. Vì vậy: chuyển sang tham chiếu xong phải <strong>xoay</strong> (đổi sang giá trị mới) mật khẩu cũ.</p>

<h3>Terraform và provider mới: ephemeral và write-only</h3>
<p>Có lúc Terraform buộc phải <em>gửi</em> một bí mật đi, ví dụ đặt mật khẩu cho CSDL được tạo mới. Hai tính năng giúp gửi mà không ghi sổ: khối <code>ephemeral</code> (giá trị chỉ sống trong lúc chạy, từ Terraform 1.10) và đối số <strong>write-only</strong> (chỉ ghi, không đọc lại, từ 1.11). Provider phải hỗ trợ thì mới dùng được. Ví dụ với RDS (CSDL dạng dịch vụ của AWS):</p>
<pre><code class="language-text"># Cần Terraform 1.11+ và provider AWS. Không chạy trong bài.
ephemeral "random_password" "db" {
  length  = 24
  special = false
}

resource "aws_db_instance" "labflow" {
  identifier          = "labflow-dev"
  engine              = "postgres"
  instance_class      = "db.t3.micro"
  allocated_storage   = 20
  username            = "labflow"
  password_wo         = ephemeral.random_password.db.result
  password_wo_version = 1 # tăng lên 2 để gửi mật khẩu mới
  skip_final_snapshot = true
}</code></pre>
<p>Terraform không nhớ <code>password_wo</code> nên không tự thấy nó đổi. Muốn gửi mật khẩu mới thì tăng <code>password_wo_version</code>; số này có ghi trong state. Ứng dụng lấy mật khẩu bằng cách nào là việc bạn phải lo thêm (thường là cùng ghi giá trị đó vào kho bí mật).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn là Terraform 1.5.7 và không có tài khoản AWS; tệp chỉ qua <code>terraform fmt -check</code>) — trên máy bạn, cần thấy:</strong> plan hiện <code>password_wo</code> dưới dạng thuộc tính write-only, và state không giữ giá trị. Mật khẩu do <code>ephemeral</code> sinh ra nên bạn không biết nó là gì để mà <code>grep</code>. Thay vào đó, hỏi thẳng hai thuộc tính trong state:</p>
<pre><code class="language-bash">terraform state pull | jq '.resources[] | select(.type=="aws_db_instance") | .instances[0].attributes.password_wo'
terraform state pull | jq '.resources[] | select(.type=="aws_db_instance") | .instances[0].attributes.password_wo_version'</code></pre>
<p><strong>Đạt khi:</strong> lệnh đầu in <code>null</code>, lệnh sau in <code>1</code>. Lệnh sau còn chứng tỏ bộ lọc đã tìm đúng tài nguyên. <code>apply</code> tệp này tạo tài nguyên tính tiền, chỉ chạy trên tài khoản thử và <code>destroy</code> ngay sau đó.</p></div>
<p>Bản cũ không hiểu các từ khoá này. Máy soạn chạy <code>init</code> trên một tệp có <code>ephemeral = true</code> (và một khối <code>encryption</code> của OpenTofu, nói ở dưới):</p>
<div class="out">…
Error: Unsupported block type

  on main.tf line 2, in terraform:
   2:   encryption {

Blocks of type "encryption" are not expected here.
…
Error: Unsupported argument

  on main.tf line 11, in variable "api_token":
  11:   ephemeral = true

An argument named "ephemeral" is not expected here.
…</div>

<h3>Ai đọc được bucket state?</h3>
<p>Câu trả lời thật là: <strong>mọi danh tính có quyền đọc đối tượng đó</strong>, không phải "mọi người trong nhóm dự án". Danh tính gồm người, token của CI, máy chủ có gắn quyền, và quản trị viên tài khoản. Hãy viết ra danh sách này cho từng môi trường.</p>
<table><thead><tr><th>Nơi cất</th><th>Cấp quyền bằng</th><th>Thu hẹp được tới</th></tr></thead><tbody>
<tr><td>Cloudflare R2</td><td>API token: Admin Read &amp; Write, Admin Read only, Object Read &amp; Write, Object Read only</td><td>Hai mức Object giới hạn được theo <em>bucket</em>. Vì thế nên tách dev và prod thành hai bucket.</td></tr>
<tr><td>Amazon S3</td><td>IAM policy (tờ giấy ghi quyền)</td><td>Từng đối tượng (từng <code>key</code>)</td></tr>
<tr><td>PostgreSQL (<code>pg</code>)</td><td>Role (vai) của CSDL</td><td>Theo schema và bảng. State nằm ở cột <code>data</code> kiểu text.</td></tr>
</tbody></table>
<p>Hai policy S3 cho cùng một bucket. Người đọc state <em>dev</em> chỉ được xem:</p>
<pre><code class="language-json">{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::labflow-tfstate",
      "Condition": { "StringLike": { "s3:prefix": "dns/dev/*" } }
    },
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::labflow-tfstate/dns/dev/terraform.tfstate"
    }
  ]
}</code></pre>
<p>Role mà CI dùng để apply <em>prod</em>:</p>
<pre><code class="language-json">{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::labflow-tfstate",
      "Condition": { "StringLike": { "s3:prefix": "dns/prod/*" } }
    },
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::labflow-tfstate/dns/prod/terraform.tfstate"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::labflow-tfstate/dns/prod/terraform.tfstate.tflock"
    },
    {
      "Effect": "Allow",
      "Action": ["kms:Encrypt", "kms:Decrypt", "kms:GenerateDataKey"],
      "Resource": "arn:aws:kms:ap-southeast-1:111122223333:key/REPLACE-ME"
    }
  ]
}</code></pre>
<p>Đọc ba điểm. CI <em>không</em> cần <code>s3:DeleteObject</code> trên tệp state, chỉ cần trên tệp khoá <code>.tflock</code>. Dùng khoá KMS (dịch vụ quản lý khoá mã hoá) thì cần thêm ba quyền <code>kms:</code>. Workspace cần thêm quyền, xem trang backend <code>s3</code>. Số tài khoản <code>111122223333</code> và <code>REPLACE-ME</code> là chỗ để bạn thay.</p>
<div class="out">…
$ jq -r '[.Statement[].Action] | flatten | join(" ")' s3/iam-reader.json s3/iam-ci.json
s3:ListBucket s3:GetObject
s3:ListBucket s3:GetObject s3:PutObject s3:GetObject s3:PutObject s3:DeleteObject kms:Encrypt kms:Decrypt kms:GenerateDataKey
[exit 0]
…</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng tài khoản AWS; mới kiểm là JSON đọc được) — trên máy bạn, cần thấy:</strong> dùng danh tính chỉ đọc thì <code>terraform plan -lock=false</code> đọc được state dev, còn đọc state prod bị từ chối. <strong>Đạt khi:</strong> bạn đã thử cả hướng <em>bị từ chối</em>, không chỉ hướng chạy được.</p></div>
<p>Đừng quên điều đơn giản nhất: bucket state <strong>không bao giờ bật truy cập công khai</strong> (R2 có tuỳ chọn mở bucket qua tên miền; để tắt).</p>

<h3>Lối vào phụ: terraform_remote_state</h3>
<p><code>terraform_remote_state</code> là khối cho dự án này đọc <strong>output</strong> (giá trị công bố) của dự án khác. Ví dụ đội ứng dụng cần IP máy chủ do đội hạ tầng tạo. <code>ha-tang/main.tf</code> công bố IP và, vì "tiện", cả mật khẩu:</p>
<pre><code class="language-text">variable "db_password" {
  type      = string
  sensitive = true
}

output "server_ip" {
  value = "203.0.113.10" # địa chỉ dành cho tài liệu, không phải máy thật
}

output "db_password" {
  value     = var.db_password
  sensitive = true
}</code></pre>
<p><code>ung-dung/main.tf</code> chỉ lấy IP:</p>
<pre><code class="language-text">data "terraform_remote_state" "infra" {
  backend = "local"
  config = {
    path = "../ha-tang/terraform.tfstate"
  }
}

# Ta chỉ cần địa chỉ IP.
resource "terraform_data" "dns_record" {
  input = data.terraform_remote_state.infra.outputs.server_ip
}</code></pre>
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-Canary-4821       <span class="tok-comment"># vẫn là mật khẩu GIẢ</span>
cd ~/iac-lab/bao-mat/ha-tang &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve
cd ../ung-dung &amp;&amp; terraform init &amp;&amp; terraform apply -auto-approve
jq '.resources[] | select(.mode == "data") | .instances[0].attributes.outputs.value' terraform.tfstate</code></pre>
<div class="out">…
db_password = &lt;sensitive&gt;
server_ip = "203.0.113.10"
…
$ jq '.resources[] | select(.mode == "data") | .instances[0].attributes.outputs.value' terraform.tfstate
{
  "db_password": "lab-only-Canary-4821",
  "server_ip": "203.0.113.10"
}</div>
<p>Trên máy soạn (1.5.7), mật khẩu đã được <strong>chép sang state của dự án ứng dụng</strong>, dù code chỉ dùng <code>server_ip</code> và output kia đánh dấu <code>sensitive</code>. Thêm nữa, muốn đọc output thì phải đọc được cả tệp state nguồn; tài liệu chính thức nói thẳng điều đó và khuyên không dùng khối này khi cấu hình có dữ liệu nhạy cảm. Cách thay: đội hạ tầng ghi riêng những giá trị cần chia sẻ vào nơi khác (bản ghi DNS, kho tham số) và đội ứng dụng đọc ở đó.</p>

<h3>Chạy thử: một kho state có hai tài khoản</h3>
<p>Đám mây phân quyền sau lưng bạn nên khó hình dung. Ta mở rộng ý "kho tí hon" của bài 4.2: thêm hai tài khoản và một nhật ký. <code>ci</code> được đọc, khoá, ghi. <code>an</code> (một thành viên) chỉ được đọc. Lưu thành <code>~/iac-lab/bao-mat/kho-quyen.mjs</code>:</p>
<pre><code class="language-javascript">// Chỉ cho lab: kho state tí hon, hai tài khoản và một nhật ký. 127.0.0.1, không TLS.
import http from 'node:http';
import fs from 'node:fs';

const PORT = 20340;
const accounts = {
  ci: { password: 'lab-ci-pass', allow: ['GET', 'LOCK', 'POST', 'UNLOCK'] },
  an: { password: 'lab-an-pass', allow: ['GET'] }, // chỉ đọc
};
let state = null;
let lock = null;

const server = http.createServer(async (req, res) =&gt; {
  const [user, password] = Buffer.from((req.headers.authorization ?? '').slice(6), 'base64')
    .toString()
    .split(':');
  let body = '';
  for await (const chunk of req) body += chunk;

  let status = 200;
  let reply = '';
  const account = accounts[user];
  if (!account || account.password !== password) status = 401; // bạn là ai?
  else if (!account.allow.includes(req.method)) status = 403; // không được phép
  else if (req.method === 'GET') {
    if (state) reply = state;
    else status = 404;
  } else if (req.method === 'LOCK') {
    if (lock) [status, reply] = [423, lock];
    else lock = body;
  } else if (req.method === 'UNLOCK') lock = null;
  else state = body;

  const line = {
    time: new Date().toISOString(),
    user: user || '-',
    method: req.method,
    key: new URL(req.url, 'http://x').pathname.slice(1),
    status,
    ip: req.socket.remoteAddress,
  };
  fs.appendFileSync('access.jsonl', JSON.stringify(line) + '&#92;n');
  res.writeHead(status);
  res.end(reply);
});

server.listen(PORT, '127.0.0.1', () =&gt; console.log(&#96;state store on http://127.0.0.1:&#36;{PORT}&#96;));
setTimeout(() =&gt; process.exit(0), 30 * 60 * 1000).unref();</code></pre>
<p>Hai mã trả lời cần nhớ: <code>401</code> là "bạn là ai?" (sai tài khoản), <code>403</code> là "biết bạn rồi, nhưng không được làm". Đây là đồ lab: mật khẩu viết thẳng trong code, không mã hoá đường truyền. Cấu hình <code>quyen/main.tf</code> (chuỗi kết nối giả nằm trong tài nguyên):</p>
<pre><code class="language-text">terraform {
  backend "http" {
    address        = "http://127.0.0.1:20340/labflow-prod"
    lock_address   = "http://127.0.0.1:20340/labflow-prod"
    unlock_address = "http://127.0.0.1:20340/labflow-prod"
  }
}

variable "release" {
  type    = string
  default = "v1"
}

resource "terraform_data" "backend" {
  triggers_replace = [var.release]
  input            = "postgres://labflow:lab-only-Canary-4821@db:5432/labflow"
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat &amp;&amp; node kho-quyen.mjs      <span class="tok-comment"># cửa sổ 1, để chạy</span>
<span class="tok-comment"># cửa sổ 2: đóng vai CI</span>
cd ~/iac-lab/bao-mat &amp;&amp; cp -R quyen quyen-an
cd quyen
export TF_HTTP_USERNAME=ci TF_HTTP_PASSWORD=lab-ci-pass
terraform init &amp;&amp; terraform apply -auto-approve
<span class="tok-comment"># rồi đổi vai sang An</span>
cd ../quyen-an
export TF_HTTP_USERNAME=an TF_HTTP_PASSWORD=lab-an-pass
terraform init
terraform plan
terraform plan -lock=false
terraform state pull | grep -o 'postgres://[^"]*'</code></pre>
<div class="out">…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.</div>
<p>Giờ An, người chỉ đọc:</p>
<div class="out">$ terraform plan

Error: Error acquiring the state lock

Error message: HTTP remote state endpoint invalid auth

Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[exit 1]
$ terraform plan -lock=false
terraform_data.backend: Refreshing state... [id=9236bef3-9712-afe1-4f42-626d37af3dec]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ terraform state pull | grep -o 'postgres://[^"]*'
postgres://labflow:lab-only-Canary-4821@db:5432/labflow
postgres://labflow:lab-only-Canary-4821@db:5432/labflow</div>
<p>Lỗi <code>invalid auth</code> ở đây là cách Terraform báo mã <code>403</code> của kho. Hai bài học. Một: <code>plan</code> thường cũng <em>ghi</em> (tạo khoá), nên người chỉ đọc bị chặn và phải thêm <code>-lock=false</code>; ở đây chấp nhận được vì họ không ghi gì, nhưng plan có thể đọc phải sổ đang được người khác ghi dở. Hai: <strong>"chỉ đọc" state vẫn là đọc được mọi bí mật</strong>. (Chuỗi hiện hai lần vì nó nằm cả ở <code>input</code> lẫn <code>output</code>.)</p>
<p>Còn nếu An bấm <code>apply</code>?</p>
<pre><code class="language-bash">terraform apply -auto-approve -lock=false -var release=v2
ls errored.tfstate
TF_HTTP_PASSWORD=guess-123 terraform state pull</code></pre>
<div class="out">…
Plan: 1 to add, 0 to change, 1 to destroy.
terraform_data.backend: Destroying... [id=9236bef3-9712-afe1-4f42-626d37af3dec]
terraform_data.backend: Destruction complete after 0s
terraform_data.backend: Creating...
terraform_data.backend: Creation complete after 0s [id=ebed2495-8a0e-b0c3-6cbe-8089c206274e]
…
Error: Failed to save state

Error saving state: HTTP error: 403
…
Error: Failed to persist state to backend

The error shown above has prevented Terraform from writing the updated state
to the configured backend. To allow for recovery, the state has been written
to the file "errored.tfstate" in the current working directory.
…
$ ls errored.tfstate
errored.tfstate
$ terraform state pull
Failed to refresh state: HTTP remote state endpoint requires auth
[exit 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "cấp quyền chỉ đọc state là người đó không sửa được hạ tầng".</strong> Sai, và output trên là bằng chứng: tài nguyên cũ <em>đã bị xoá</em>, cái mới <em>đã được tạo</em>, rồi mới tới lúc kho từ chối ghi sổ. Quyền trên state chỉ giữ cuốn sổ. Quyền đổi hạ tầng nằm ở token của nhà cung cấp (Cloudflare, AWS, SSH vào VPS). Cách tránh: người chỉ cần xem thì cấp cả hai loại ở mức chỉ đọc; token ghi chỉ nằm ở CI.</p></div>
<table><thead><tr><th>Vai</th><th>Quyền trên state</th><th>Token nhà cung cấp</th><th>Làm được</th></tr></thead><tbody>
<tr><td>CI apply prod</td><td>Đọc, ghi, khoá</td><td>Ghi, đúng phạm vi</td><td>plan, apply</td></tr>
<tr><td>Thành viên xem</td><td>Đọc (và biết là thấy bí mật)</td><td>Chỉ đọc</td><td><code>plan -lock=false</code></td></tr>
<tr><td>Intern mới</td><td>Không có state prod; có state dev</td><td>Chỉ dev</td><td>Học trên dev</td></tr>
</tbody></table>

<h3>Ba lớp mã hoá chặn ba kẻ khác nhau</h3>
<p>"Đã mã hoá rồi" là câu chưa đủ nghĩa. Hãy hỏi: mã hoá ở đâu, ai giữ chìa. Liên tưởng gửi sổ đỏ qua ngân hàng: xe bọc thép (trên đường), két của ngân hàng (nằm yên), và phong bì niêm phong do chính bạn dán (phía client).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Phía client (máy chạy Terraform)</span><span class="lz-v">Mã hoá trước khi gửi. Kho chỉ thấy chữ vô nghĩa. Chìa do bạn giữ.</span></div>
<div class="lz-layer"><span class="lz-k">Trên đường (TLS / HTTPS)</span><span class="lz-v">Người đứng giữa mạng không đọc được.</span></div>
<div class="lz-layer"><span class="lz-k">Khi lưu, phía máy chủ (at rest)</span><span class="lz-v">Ổ đĩa của nhà cung cấp bị mang đi thì không đọc được. Người có quyền đọc đối tượng vẫn nhận chữ rõ.</span></div>
</div>
<table><thead><tr><th>Kẻ xấu</th><th>TLS</th><th>Mã hoá phía máy chủ</th><th>Mã hoá phía client</th></tr></thead><tbody>
<tr><td>Nghe lén đường truyền</td><td>Chặn</td><td>Không liên quan</td><td>Chặn</td></tr>
<tr><td>Lấy được đĩa vật lý</td><td>Không</td><td>Chặn</td><td>Chặn</td></tr>
<tr><td>Ăn cắp token đọc bucket</td><td>Không</td><td>Không</td><td>Chặn, nếu không lấy được chìa</td></tr>
<tr><td>Có cả token lẫn chìa (máy CI bị chiếm)</td><td>Không</td><td>Không</td><td>Không</td></tr>
<tr><td>Xoá tệp state</td><td>Không</td><td>Không</td><td>Không</td></tr>
</tbody></table>
<p>Theo tài liệu Cloudflare, R2 <strong>tự mã hoá khi lưu</strong> mọi đối tượng (AES-256), không cần bật gì, và Cloudflare giữ khoá. Với S3, backend có <code>encrypt</code> (mã hoá phía máy chủ) và <code>kms_key_id</code> (dùng khoá KMS của bạn, khi đó người đọc cần thêm quyền trên khoá):</p>
<pre><code class="language-text">terraform {
  backend "s3" {
    bucket       = "labflow-tfstate"
    key          = "dns/prod/terraform.tfstate"
    region       = "ap-southeast-1"
    use_lockfile = true # Terraform 1.11+

    encrypt    = true
    kms_key_id = "arn:aws:kms:ap-southeast-1:111122223333:key/REPLACE-ME"
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn là 1.5.7 và không dùng tài khoản AWS; tệp chỉ qua <code>terraform fmt -check</code>) — trên máy bạn, cần thấy:</strong> sau apply, mục thuộc tính của đối tượng state trên S3 ghi kiểu mã hoá dùng khoá KMS bạn chỉ định. <strong>Đạt khi:</strong> một danh tính có quyền đọc đối tượng nhưng không có quyền trên khoá KMS bị từ chối.</p></div>

<h3>Mã hoá phía client: tự làm một lần để hiểu</h3>
<p>Terraform không có khối cấu hình để mã hoá state phía client. Nhưng bản sao lưu bạn tạo ở bài 4.2 thì tự mã hoá được, và nhân tiện hiểu OpenTofu làm gì bên trong. Hai khái niệm: <strong>AES-256-GCM</strong> là thuật toán khoá đối xứng (một chìa vừa khoá vừa mở) có kèm "tem niêm phong" để phát hiện bị sửa. <strong>PBKDF2</strong> biến một câu mật khẩu thành chìa 32 byte, cố ý chậm để kẻ đoán mò tốn công. Script <code>ma-hoa.mjs</code> dùng PBKDF2 với 600000 vòng và SHA-512, trùng mặc định của OpenTofu:</p>
<pre><code class="language-javascript">// Mã hoá phía client cho bản sao state: AES-256-GCM, chìa dẫn từ câu mật khẩu.
// Cách dùng: STATE_PASSPHRASE=... node ma-hoa.mjs encrypt|decrypt &lt;in&gt; &lt;out&gt;
import crypto from 'node:crypto';
import fs from 'node:fs';

const ITERATIONS = 600_000;
const [mode, from, to] = process.argv.slice(2);
const passphrase = process.env.STATE_PASSPHRASE ?? '';

function fail(message) {
  console.error(&#96;ERROR: &#36;{message}&#96;);
  process.exit(1);
}

if (!['encrypt', 'decrypt'].includes(mode) || !from || !to) fail('usage: ma-hoa.mjs encrypt|decrypt &lt;in&gt; &lt;out&gt;');
if (passphrase.length &lt; 16) fail('STATE_PASSPHRASE needs at least 16 characters');

const keyFrom = (salt) =&gt; crypto.pbkdf2Sync(passphrase, salt, ITERATIONS, 32, 'sha512');

if (mode === 'encrypt') {
  const salt = crypto.randomBytes(32);
  const iv = crypto.randomBytes(12); // không bao giờ dùng lại IV với cùng một chìa
  const cipher = crypto.createCipheriv('aes-256-gcm', keyFrom(salt), iv);
  const data = Buffer.concat([cipher.update(fs.readFileSync(from)), cipher.final()]);
  const box = { salt, iv, tag: cipher.getAuthTag(), data };
  const text = Object.fromEntries(Object.entries(box).map(([k, v]) =&gt; [k, v.toString('base64')]));
  fs.writeFileSync(to, JSON.stringify(text), { mode: 0o600 });
} else {
  const box = JSON.parse(fs.readFileSync(from, 'utf8'));
  const [salt, iv, tag, data] = ['salt', 'iv', 'tag', 'data'].map((k) =&gt; Buffer.from(box[k], 'base64'));
  const decipher = crypto.createDecipheriv('aes-256-gcm', keyFrom(salt), iv, { authTagLength: 16 });
  decipher.setAuthTag(tag);
  try {
    const plain = Buffer.concat([decipher.update(data), decipher.final()]);
    fs.writeFileSync(to, plain, { mode: 0o600 });
  } catch {
    fail('wrong passphrase, or the file was changed');
  }
}
console.log(&#96;&#36;{mode}ed &#36;{from} -&gt; &#36;{to}&#96;);</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat
read -rs STATE_PASSPHRASE &amp;&amp; export STATE_PASSPHRASE      <span class="tok-comment"># gõ câu từ 16 ký tự, Enter</span>
cp quyen-an/errored.tfstate ban-sao.tfstate               <span class="tok-comment"># một state có chuỗi mồi</span>
node ma-hoa.mjs encrypt ban-sao.tfstate ban-sao.tfstate.enc
grep -c lab-only-Canary-4821 ban-sao.tfstate ban-sao.tfstate.enc
node ma-hoa.mjs decrypt ban-sao.tfstate.enc khoi-phuc.tfstate
cmp ban-sao.tfstate khoi-phuc.tfstate &amp;&amp; echo identical
rm ban-sao.tfstate khoi-phuc.tfstate</code></pre>
<div class="out">$ cp quyen-an/errored.tfstate ban-sao.tfstate
$ node ma-hoa.mjs encrypt ban-sao.tfstate ban-sao.tfstate.enc
encrypted ban-sao.tfstate -&gt; ban-sao.tfstate.enc
$ grep -c lab-only-Canary-4821 ban-sao.tfstate ban-sao.tfstate.enc
ban-sao.tfstate:2
ban-sao.tfstate.enc:0
$ node ma-hoa.mjs decrypt ban-sao.tfstate.enc khoi-phuc.tfstate
decrypted ban-sao.tfstate.enc -&gt; khoi-phuc.tfstate
$ cmp ban-sao.tfstate khoi-phuc.tfstate &amp;&amp; echo identical
identical
$ rm ban-sao.tfstate khoi-phuc.tfstate</div>
<p>Bản mã không còn chuỗi mồi, và giải ra giống hệt từng byte. Giờ đóng vai kẻ phá. Script <code>thu-tan-cong.mjs</code> đặt cạnh <code>ma-hoa.mjs</code>:</p>
<pre><code class="language-javascript">// Bốn việc kẻ xấu (hoặc xui xẻo) có thể làm với tệp state đã mã hoá.
// MÔ PHỎNG (không phải OpenTofu): cho thấy tính chất của AES-GCM qua ma-hoa.mjs.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const run = (pass, ...args) =&gt;
  spawnSync(process.execPath, ['ma-hoa.mjs', ...args], { env: { ...process.env, STATE_PASSPHRASE: pass }, encoding: 'utf8' });
const good = 'lab-only passphrase 2026';
const state = (release) =&gt; JSON.stringify({ serial: release, password: 'lab-only-Canary-4821' });
const ok = (r) =&gt; (r.status === 0 ? 'ACCEPTED' : r.stderr.trim());

console.log('MÔ PHỎNG (không phải OpenTofu thật) — quy tắc theo opentofu.org/docs/language/state/encryption/');
fs.writeFileSync('s1.json', state(1));
fs.writeFileSync('s2.json', state(2));
run(good, 'encrypt', 's1.json', 's1.enc');
run(good, 'encrypt', 's2.json', 's2.enc');
console.log('password visible in s2.enc:', fs.readFileSync('s2.enc', 'utf8').includes('Canary'));

console.log('1. wrong passphrase   -&gt;', ok(run('another passphrase 123', 'decrypt', 's2.enc', 'out.json')));

const box = JSON.parse(fs.readFileSync('s2.enc', 'utf8'));
const bytes = Buffer.from(box.data, 'base64');
bytes[0] ^= 1; // lật một bit
fs.writeFileSync('bad.enc', JSON.stringify({ ...box, data: bytes.toString('base64') }));
console.log('2. one bit changed    -&gt;', ok(run(good, 'decrypt', 'bad.enc', 'out.json')));

fs.copyFileSync('s1.enc', 's2.enc'); // đặt lại tệp CŨ
console.log('3. old file put back  -&gt;', ok(run(good, 'decrypt', 's2.enc', 'out.json')), fs.readFileSync('out.json', 'utf8').slice(0, 12));

fs.rmSync('s2.enc');
console.log('4. file deleted       -&gt; exists:', fs.existsSync('s2.enc'));
for (const f of ['s1.json', 's2.json', 's1.enc', 'bad.enc', 'out.json']) fs.rmSync(f, { force: true });</code></pre>
<pre><code class="language-bash">node thu-tan-cong.mjs</code></pre>
<div class="out">$ node thu-tan-cong.mjs
MÔ PHỎNG (không phải OpenTofu thật) — quy tắc theo opentofu.org/docs/language/state/encryption/
password visible in s2.enc: false
1. wrong passphrase   -&gt; ERROR: wrong passphrase, or the file was changed
2. one bit changed    -&gt; ERROR: wrong passphrase, or the file was changed
3. old file put back  -&gt; ACCEPTED {"serial":1,
4. file deleted       -&gt; exists: false</div>
<p>Đây là <strong>mô phỏng</strong> tính chất của AES-GCM, không phải OpenTofu. Sai chìa và sửa một bit đều bị phát hiện. Nhưng đặt lại <em>tệp cũ hợp lệ</em> thì được nhận: đó là <strong>replay attack</strong> (tấn công phát lại). Còn xoá tệp thì mã hoá không cản được gì. Vì vậy vẫn cần quyền ghi hẹp, lịch sử phiên bản và sao lưu.</p>
<p>"Lịch sử phiên bản" lấy ở đâu thì tuỳ kho. Ví dụ ai đó xoá nhầm tệp state lúc 14:00, bạn cần bản của 13:00:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Amazon S3</span><span class="lz-v">Bật bucket versioning từ trước. Bản cũ do S3 giữ, bạn khôi phục phiên bản trước đó.</span></div>
<div class="lz-layer"><span class="lz-k">Cloudflare R2</span><span class="lz-v">Không có bucket versioning. Chỉ có bản 13:00 nếu bạn đã tự chép ra bằng backup-state.sh ở bài 4.2.</span></div>
</div>

<h3>OpenTofu: mã hoá state ngay trong công cụ</h3>
<p>OpenTofu là nhánh mã nguồn mở tách từ Terraform năm 2023 (xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">bài 1.3</a>). Bản <strong>1.7.0</strong> đưa vào mã hoá state phía client; tài liệu hiện hành mô tả mã hoá cả tệp plan. <strong>Các tệp dưới cần OpenTofu ≥ 1.8.0</strong> (1.7.0 có mã hoá state nhưng chưa cho dùng biến trong khối này, mà các tệp này lấy câu mật khẩu từ <code>var.state_passphrase</code>). Kiểm bằng <code>tofu version</code>. Terraform không hiểu khối này (output <code>Blocks of type "encryption" are not expected here</code> ở trên). Ba mảnh ghép:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">key_provider</span><span class="lz-t">Chìa từ đâu</span><span class="lz-d">pbkdf2 (từ câu mật khẩu, tối thiểu 16 ký tự), aws_kms, gcp_kms, openbao…</span></div>
<div class="lz-step"><span class="lz-k">method</span><span class="lz-t">Khoá kiểu gì</span><span class="lz-d">aes_gcm dùng chìa đó. unencrypted chỉ dành cho lúc chuyển đổi.</span></div>
<div class="lz-step"><span class="lz-k">state / plan</span><span class="lz-t">Áp vào đâu</span><span class="lz-d">Chọn method cho state và cho tệp plan; fallback là phương án đọc dự phòng.</span></div>
</div>
<p>Dự án <em>đã có</em> state chữ rõ thì không bật thẳng được: OpenTofu từ chối đọc dữ liệu chữ rõ. Bước 1 là bật mã hoá nhưng cho phép đọc bản cũ qua <code>fallback</code>. Tệp <code>encryption.tf</code>:</p>
<pre><code class="language-text"># Bước 1: bật mã hoá, vẫn đọc được state chữ rõ cũ.
# Cần OpenTofu 1.8.0 trở lên: 1.7.0 có mã hoá state nhưng chưa cho dùng biến trong khối này.
variable "state_passphrase" {
  type      = string
  sensitive = true
}

terraform {
  encryption {
    key_provider "pbkdf2" "team" {
      passphrase = var.state_passphrase
    }

    method "aes_gcm" "main" {
      keys = key_provider.pbkdf2.team
    }

    method "unencrypted" "migrate" {}

    state {
      method = method.aes_gcm.main

      fallback {
        method = method.unencrypted.migrate
      }
    }

    plan {
      method = method.aes_gcm.main

      fallback {
        method = method.unencrypted.migrate
      }
    }
  }
}</code></pre>
<p>Sau một lượt <code>apply</code>, theo tài liệu sổ được ghi lại dạng mã. Bước 2: bỏ <code>fallback</code> và đặt <code>enforced = true</code> để không bao giờ ghi chữ rõ nữa:</p>
<pre><code class="language-text"># Bước 2: state chữ rõ đã hết, từ nay từ chối chữ rõ.
# Cần OpenTofu 1.8.0 trở lên: 1.7.0 có mã hoá state nhưng chưa cho dùng biến trong khối này.
variable "state_passphrase" {
  type      = string
  sensitive = true
}

terraform {
  encryption {
    key_provider "pbkdf2" "team" {
      passphrase = var.state_passphrase
    }

    method "aes_gcm" "main" {
      keys = key_provider.pbkdf2.team
    }

    state {
      method   = method.aes_gcm.main
      enforced = true
    }

    plan {
      method   = method.aes_gcm.main
      enforced = true
    }
  }
}</code></pre>
<pre><code class="language-bash">mkdir -p ~/iac-lab/bao-mat/tofu &amp;&amp; cd ~/iac-lab/bao-mat/tofu
cp ../ha-tang/main.tf .
export TF_VAR_db_password=lab-only-Canary-4821
tofu init &amp;&amp; tofu apply                      <span class="tok-comment"># chưa mã hoá: state chữ rõ</span>
grep -c lab-only-Canary-4821 terraform.tfstate
tofu state pull &gt; ../truoc-khi-ma-hoa.tfstate      <span class="tok-comment"># sao lưu trước (vẫn là chữ rõ)</span>
read -rs TF_VAR_state_passphrase &amp;&amp; export TF_VAR_state_passphrase   <span class="tok-comment"># từ 16 ký tự</span>
<span class="tok-comment"># thêm encryption.tf bản "bước 1", rồi:</span>
tofu apply
grep -c lab-only-Canary-4821 terraform.tfstate terraform.tfstate.backup
<span class="tok-comment"># thay encryption.tf bằng bản "bước 2", rồi:</span>
tofu plan
TF_VAR_state_passphrase='a wrong passphrase 123' tofu plan</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có OpenTofu; hai tệp chỉ qua <code>terraform fmt -check</code>, chỉ kiểm định dạng chứ không kiểm tên đối số; cần OpenTofu ≥ 1.8.0, vì 1.7.0 có mã hoá state nhưng chưa cho dùng biến trong khối này) — trên máy bạn, cần thấy:</strong> trước khi mã hoá, <code>grep</code> đếm được chuỗi mồi; sau bước 1, tệp <code>terraform.tfstate</code> đếm ra 0 (xem cả số của <code>.backup</code>, đừng đoán); <code>plan</code> với câu mật khẩu đúng chạy bình thường, với câu sai thì lỗi giải mã. <strong>Đạt khi:</strong> thấy đủ cả ba. Còn đếm ra lớn hơn 0 thì sổ chưa được ghi lại: đừng sang bước 2, làm theo đoạn ngay dưới. Xong cả ba thì xoá <code>truoc-khi-ma-hoa.tfstate</code>.</p></div>
<p><strong>Gỡ kẹt khi <code>grep</code> vẫn lớn hơn 0.</strong> <code>main.tf</code> của lab chỉ có output, nên lượt <code>apply</code> ở bước 1 không có gì thay đổi và có thể không ghi lại state (bài chưa kiểm được vì không chạy OpenTofu). Hãy tạo một thay đổi vô hại: thêm tạm output này vào cuối <code>main.tf</code>:</p>
<pre><code class="language-text">output "encryption_marker" {
  value = "v1"
}</code></pre>
<p>Rồi apply và đếm lại. Chỉ khi ra 0 mới sang bước 2; sau đó có thể xoá output tạm và apply lần nữa.</p>
<pre><code class="language-bash">tofu apply
grep -c lab-only-Canary-4821 terraform.tfstate</code></pre>
<p><strong>Đổi chìa</strong> (xoay) dùng chính <code>fallback</code>: chìa mới đứng trước để ghi, chìa cũ đứng sau để đọc. Apply xong, <em>kiểm rồi</em> mới gỡ chìa cũ:</p>
<pre><code class="language-text"># Đổi câu mật khẩu: chìa mới đứng trước, chìa cũ dự phòng.
# Cần OpenTofu 1.8.0 trở lên: 1.7.0 có mã hoá state nhưng chưa cho dùng biến trong khối này.
variable "state_passphrase" {
  type      = string
  sensitive = true
}

variable "state_passphrase_2027" {
  type      = string
  sensitive = true
}

terraform {
  encryption {
    key_provider "pbkdf2" "team" {
      passphrase = var.state_passphrase
    }

    method "aes_gcm" "main" {
      keys = key_provider.pbkdf2.team
    }

    key_provider "pbkdf2" "team_2027" {
      passphrase = var.state_passphrase_2027
    }

    method "aes_gcm" "main_2027" {
      keys = key_provider.pbkdf2.team_2027
    }

    state {
      method = method.aes_gcm.main_2027

      fallback {
        method = method.aes_gcm.main
      }
    }

    plan {
      method = method.aes_gcm.main_2027

      fallback {
        method = method.aes_gcm.main
      }
    }
  }
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Thêm chìa mới</span><span class="lz-d">Dùng tệp trên, đặt thêm TF_VAR_state_passphrase_2027.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Buộc ghi lại</span><span class="lz-d">Thêm output tạm (hoặc đổi giá trị của nó thành "v2"), rồi tofu apply.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Thử bỏ chìa cũ</span><span class="lz-d">Gỡ fallback, key_provider, method và biến cũ, rồi tofu plan.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Cất chìa cũ</span><span class="lz-d">Ra khỏi cấu hình, nhưng chưa huỷ.</span></div>
</div>
<p>Ở đây <code>grep</code> chuỗi mồi <strong>không giúp được</strong>: mã bằng chìa cũ hay chìa mới đều đếm ra 0. Phép thử là bước 3: <code>plan</code> đọc được state khi cấu hình chỉ còn chìa mới thì sổ đã được ghi lại. Nếu lỗi giải mã, trả <code>fallback</code> và chìa cũ về, quay lại bước 2.</p>
<p><strong>Gỡ chìa cũ khỏi cấu hình không có nghĩa là huỷ nó.</strong> Bản sao lưu và các phiên bản state tạo <em>trước</em> khi xoay vẫn mã bằng chìa cũ. Ví dụ: xoay hôm nay, tuần sau cần khôi phục bản sao của tháng trước thì phải có chìa cũ. Vẫn cất nó chừng nào còn giữ bản sao dùng nó; huỷ nó là mất khả năng khôi phục các bản đó. Còn nếu xoay vì <em>chìa đã lộ</em> thì đổi chìa chưa đủ: ai đã có bản sao cũ vẫn mở được, nên phải xoay cả các bí mật nằm trong state.</p>
<p>Bốn điều phải thuộc trước khi bật trên dự án thật:</p>
<ul>
<li><strong>Mất chìa là mất sổ.</strong> Tài liệu nói rõ state và plan không khôi phục được nếu thiếu khoá. Cất câu mật khẩu ở ít nhất hai nơi an toàn mà đội quy định, tách khỏi bucket state.</li>
<li><strong>Đừng đổi tên</strong> <code>key_provider</code> hay <code>method</code> khi đã có dữ liệu mã hoá: tên được ghi trong phần mô tả của tệp.</li>
<li>Không chống xoá/hỏng tệp, không chống phát lại, và không giấu được bí mật khỏi người đang chạy <code>tofu</code>.</li>
<li>Có thể đưa cấu hình qua biến môi trường <code>TF_ENCRYPTION</code> thay vì tệp; khi đó đặt thêm <code>enforced = true</code> trong code để quên biến cũng không ghi ra chữ rõ.</li>
</ul>
<p>Đội dùng cloud thường chọn <code>aws_kms</code>/<code>gcp_kms</code> thay cho câu mật khẩu: không ai cầm chìa, quyền dùng chìa cấp và thu hồi theo danh tính. Ai đọc state qua <code>terraform_remote_state</code> cũng phải được cấu hình giải mã (khối <code>remote_state_data_sources</code>).</p>

<h3>Nhật ký truy cập: ai đã mở sổ?</h3>
<p>Ổ khoá tốt đến đâu cũng cần sổ ra vào. <strong>Access log</strong> (nhật ký truy cập) ghi ai, làm gì, lúc nào, từ đâu, kết quả ra sao. Kho lab đã ghi mỗi request thành một dòng JSON. Lưu thêm <code>soi-log.mjs</code> để đọc nó:</p>
<pre><code class="language-javascript">// Đọc access.jsonl và chỉ ra những dòng con người nên xem.
import fs from 'node:fs';

const rows = fs.readFileSync(process.argv[2] ?? 'access.jsonl', 'utf8').trim().split('&#92;n').map((l) =&gt; JSON.parse(l));

const count = {};
for (const r of rows) {
  const k = &#96;&#36;{r.user} &#36;{r.method} &#36;{r.status}&#96;;
  count[k] = (count[k] ?? 0) + 1;
}
console.log('user method status : times');
for (const [k, n] of Object.entries(count)) console.log(&#96;  &#36;{k} : &#36;{n}&#96;);

// Quy tắc 1: chỉ CI được cho là sẽ đọc state production.
const humanReads = rows.filter((r) =&gt; r.method === 'GET' &amp;&amp; r.status === 200 &amp;&amp; r.user !== 'ci');
// Quy tắc 2: request nào bị từ chối cũng đáng xem.
const refused = rows.filter((r) =&gt; r.status === 401 || r.status === 403);
console.log(&#96;reads of prod state by someone other than ci: &#36;{humanReads.length}&#96;);
console.log(&#96;refused requests (401/403): &#36;{refused.length}&#96;);

// MÔ PHỎNG một nhật ký chỉ giữ request thành công (mã dưới 400).
const kept = rows.filter((r) =&gt; r.status &lt; 400);
console.log('MÔ PHỎNG (không phải R2 thật) — quy tắc theo developers.cloudflare.com/r2/buckets/data-access-logs/');
console.log(&#96;if the log kept only status &lt; 400: &#36;{kept.filter((r) =&gt; r.status &gt;= 401).length} of &#36;{refused.length} refusals visible&#96;);</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/bao-mat
head -n 3 access.jsonl
node soi-log.mjs access.jsonl</code></pre>
<div class="out">$ head -n 3 access.jsonl
{"time":"2026-12-08T13:40:20.930Z","user":"ci","method":"GET","key":"labflow-prod","status":404,"ip":"127.0.0.1"}
{"time":"2026-12-08T13:40:20.968Z","user":"ci","method":"LOCK","key":"labflow-prod","status":200,"ip":"127.0.0.1"}
{"time":"2026-12-08T13:40:20.969Z","user":"ci","method":"GET","key":"labflow-prod","status":404,"ip":"127.0.0.1"}
$ node soi-log.mjs access.jsonl
user method status : times
  ci GET 404 : 3
  ci LOCK 200 : 1
  ci POST 200 : 1
  ci UNLOCK 200 : 1
  an GET 200 : 4
  an LOCK 403 : 1
  an POST 403 : 1
  an GET 401 : 1
reads of prod state by someone other than ci: 4
refused requests (401/403): 3
MÔ PHỎNG (không phải R2 thật) — quy tắc theo developers.cloudflare.com/r2/buckets/data-access-logs/
if the log kept only status &lt; 400: 0 of 3 refusals visible</div>
<p>Đọc kết quả như người trực (ba dòng <code>ci GET 404</code> chỉ là lúc kho chưa có sổ): 4 lần đọc state prod không phải từ CI (đều là An, có lý do không?), 3 lần bị từ chối (một lần xin khoá, một lần ghi, một lần sai mật khẩu). Dòng cuối là bài học quan trọng: nếu nhật ký <em>chỉ ghi request thành công</em> thì mọi lần thử bị chặn đều vô hình.</p>
<p>Dòng đó không phải chuyện giả định. Với R2 (theo tài liệu đọc ngày 08/12/2026):</p>
<table><thead><tr><th>Loại nhật ký</th><th>Ghi gì</th><th>Giới hạn</th></tr></thead><tbody>
<tr><td>Cloudflare Audit Logs</td><td>Thao tác cấu hình: tạo, xoá bucket, đổi CORS…</td><td><strong>Không</strong> ghi đọc, ghi đối tượng</td></tr>
<tr><td>R2 Data Access Logs</td><td>GetObject, PutObject, DeleteObject, List…, kèm người thực hiện và access key ID</td><td>Phải bật cho từng bucket; chỉ request có mã dưới 400; giao theo kiểu cố gắng hết sức, có thể trễ hoặc thiếu; giữ 7 ngày; không ghi lùi về trước lúc bật</td></tr>
<tr><td>AWS CloudTrail</td><td>Mặc định chỉ sự kiện quản trị</td><td>Đọc/ghi đối tượng S3 (data events) phải tự bật, tính thêm tiền</td></tr>
</tbody></table>
<p>Bật trên R2: trong dashboard (trang quản trị web), mở bucket state, mục <strong>Data Access Logs</strong>, chọn <strong>Enabled</strong>; xem trong Workers Observability. Theo trang tài liệu, từ 01/12/2026 nhật ký này tính theo giá Observability, hãy xem giá hiện hành.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Cloudflare) — trên máy bạn, cần thấy:</strong> sau khi bật rồi chạy một <code>terraform plan</code> vào bucket đó, có sự kiện đọc đối tượng state với access key ID của token bạn dùng. Log có thể tới trễ. <strong>Đạt khi:</strong> bạn chỉ ra được dòng của chính mình.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bật</span><span class="lz-t">Trước khi cần</span><span class="lz-d">Log không ghi lùi. Bật ngay khi tạo bucket.</span></div>
<div class="lz-step"><span class="lz-k">Giữ</span><span class="lz-t">Đủ lâu</span><span class="lz-d">Xem thời hạn lưu; cần lâu hơn thì chép sang nơi khác.</span></div>
<div class="lz-step"><span class="lz-k">Soi</span><span class="lz-t">Theo quy tắc</span><span class="lz-d">Access key lạ, đọc prod ngoài CI, IP lạ, xoá đối tượng.</span></div>
<div class="lz-step"><span class="lz-k">Phản ứng</span><span class="lz-t">Có người nhận</span><span class="lz-d">Cảnh báo không ai đọc thì cũng như không có.</span></div>
</div>
<p>Muốn log có nghĩa thì <strong>mỗi người, mỗi máy một khoá riêng</strong>. Cả đội dùng chung một token thì dòng log chỉ nói "có ai đó".</p>

<h3>Lỡ lộ state thì làm gì</h3>
<p>Tình huống: bạn lỡ gửi tệp state vào nhóm chat đồ án. Hoặc kẻ xấu lấy được token đọc bucket, thường từ nơi rất đời: tệp <code>.env</code> bị commit, log CI, biến môi trường bị một script lạ gửi đi (vụ Codecov 2021 đã kể ở bài 3.1). Có token là họ tải sổ về, đọc chuỗi kết nối và đi thẳng vào CSDL. Xoá tin nhắn không thu hồi được gì.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Thu hồi đường vào</span><span class="lz-d">Huỷ token đọc bucket đã lộ, cấp token mới.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Liệt kê bí mật trong sổ</span><span class="lz-d">Mọi mật khẩu, khoá, chuỗi kết nối, kể cả ở phiên bản cũ.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Xoay từng cái</span><span class="lz-d">Đổi ở nơi cấp, cập nhật ứng dụng, kiểm giá trị cũ đã chết.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đọc nhật ký</span><span class="lz-d">Có ai dùng các bí mật đó chưa, từ đâu.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Vá nguyên nhân và báo</span><span class="lz-d">Báo người phụ trách ngay, đừng tự giấu; sửa chỗ để lọt.</span></div>
</div>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com giữ bí mật trong tệp <code>/opt/…/.env</code> trên VPS, build ảnh ở máy nhà, deploy bằng script. Đó đã là mẫu tham chiếu ở dạng thô: bí mật nằm tại chỗ chạy, không đi theo code. Nếu đưa DNS và bucket R2 vào Terraform, nguyên tắc nên giữ y như vậy: đừng chép nội dung <code>.env</code> thành biến Terraform.</p>
<p><strong>Mức đủ cho một người:</strong> state ở bucket riêng không công khai, token Object Read &amp; Write chỉ mở đúng bucket đó, bản sao đã mã hoá. <strong>Đáng thêm mã hoá phía client khi</strong> state buộc phải chứa bí mật thật, hoặc nhiều người/máy đọc được bucket, hoặc khách hàng yêu cầu. Cái giá là thêm một chìa phải giữ; một người mà để mất chìa thì tự khoá mình ngoài cửa.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>State từ xa, mã hoá khi lưu (thường dùng khoá KMS riêng), chặn công khai, có versioning, quyền đọc chỉ cho vai CI và một vai khẩn cấp. State prod thường ở tài khoản hoặc project tách riêng.</li>
<li>CI nhận quyền ngắn hạn bằng OIDC (đổi danh tính của job lấy token tạm) thay vì khoá sống lâu: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a>.</li>
<li>Bí mật ở trình quản lý bí mật (Vault, AWS Secrets Manager, Azure Key Vault…); code Terraform chỉ giữ tên. Review pull request có câu: "giá trị này có vào state không?".</li>
<li>Tệp plan được coi là dữ liệu mật: không đính vào PR, không để artifact công khai.</li>
<li>Dự án outsourcing: khách thường quy định nơi cất và loại khoá. Việc của bạn là làm đúng, không tải state về máy riêng.</li>
<li><strong>Tuần đầu intern:</strong> bạn có thể được cấp quyền đọc state dev. Đừng dán output của <code>state show</code> hay <code>state pull</code> vào chat, ticket hay công cụ AI bên ngoài. Hỏi: "bí mật của dự án để ở đâu, state ai đọc được, lộ thì báo ai?".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) "State có bí mật không? <code>sensitive = true</code> đủ chưa?"</strong> Mẫu: có, dạng rõ; <code>sensitive</code> chỉ che output trên màn hình. Cần quyền đọc hẹp, mã hoá, và không đưa bí mật qua state nếu tránh được. <em>Đào sâu:</em> "Đọc bí mật bằng <code>file()</code> thì sao?" Vẫn vào state vì giá trị được gán vào tài nguyên. <em>Lỗi hay gặp:</em> "sensitive là mã hoá".</p>
<p><strong>2. (Fresher) "Bucket đã mã hoá rồi, sao còn lo?"</strong> Mẫu: mã hoá phía máy chủ chống mất đĩa; ai có token đọc vẫn nhận chữ rõ. <em>Đào sâu:</em> "Cái gì chặn được token bị trộm?" Quyền hẹp, token ngắn hạn, mã hoá phía client hoặc khoá KMS có quyền riêng, và nhật ký để phát hiện. <em>Lỗi hay gặp:</em> gộp ba lớp mã hoá làm một.</p>
<p><strong>3. (1–2 năm) "Cho một người quyền chỉ đọc state, họ làm được gì?"</strong> Mẫu: đọc mọi bí mật; plan phải dùng <code>-lock=false</code>; việc đổi hạ tầng phụ thuộc token nhà cung cấp chứ không phụ thuộc quyền state. <em>Đào sâu:</em> "Chia sẻ output giữa hai đội thế nào?" Tránh <code>terraform_remote_state</code> khi nguồn có bí mật; công bố riêng giá trị cần chia sẻ. <em>Lỗi hay gặp:</em> "chỉ đọc nên vô hại".</p>
<p><strong>4. (3+ năm) "Bật mã hoá state cho dự án đang chạy bằng OpenTofu thế nào, rủi ro gì?"</strong> Mẫu: sao lưu; thêm method mới kèm <code>fallback</code> sang <code>unencrypted</code>; apply; gỡ fallback, bật <code>enforced</code>; kế hoạch giữ và xoay khoá; kiểm CI và các nơi đọc remote state. <em>Đào sâu:</em> "Mã hoá không bảo vệ gì?" Xoá tệp, phát lại bản cũ, người đang cầm chìa. <em>Lỗi hay gặp:</em> không nhắc tới chuyện mất khoá.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>~/iac-lab/bao-mat</code> với ba thư mục <code>truc-tiep</code>, <code>doc-file</code>, <code>tham-chieu</code> và tệp <code>db_password</code>. Apply cả ba, đếm chuỗi mồi bằng <code>grep -c</code>.</li>
<li>Tạo <code>ha-tang</code> và <code>ung-dung</code>. Tìm mật khẩu trong state của <code>ung-dung</code>. Rồi xoá output <code>db_password</code> ở <code>ha-tang</code>, apply cả hai, tìm lại trong tệp <code>.tfstate</code> và <code>.backup</code> của <code>ung-dung</code>.</li>
<li>Chạy <code>kho-quyen.mjs</code>, apply bằng <code>ci</code>, rồi thử <code>plan</code>, <code>plan -lock=false</code> và <code>state pull</code> bằng <code>an</code>.</li>
<li>Chạy <code>soi-log.mjs</code>, giải thích từng dòng 401/403 trong <code>access.jsonl</code> là do lệnh nào.</li>
<li>Mã hoá một tệp state bằng <code>ma-hoa.mjs</code>, giải mã, so bằng <code>cmp</code>, rồi xoá các bản chữ rõ.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 <code>tham-chieu</code> đếm 0, hai thư mục kia đếm lớn hơn 0; bước 2 state mới của <code>ung-dung</code> không còn mật khẩu (và bạn nói được nó còn ở đâu); bước 3 <code>plan</code> của <code>an</code> báo lỗi khoá còn <code>state pull</code> in ra chuỗi kết nối; bước 4 mỗi lần từ chối được gắn đúng một lệnh; bước 5 <code>cmp</code> không báo khác. Làm xong thì <code>unset</code> các biến <code>TF_HTTP_*</code>, <code>TF_VAR_db_password</code>, <code>STATE_PASSPHRASE</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Reference (tham chiếu)</span><span class="v">Truyền tên chỗ cất bí mật thay vì bản thân bí mật.</span></div>
<div class="kv"><span class="k">Encryption at rest (mã hoá khi lưu)</span><span class="v">Dữ liệu trên đĩa của nhà cung cấp được mã hoá, họ giữ hoặc bạn quản khoá.</span></div>
<div class="kv"><span class="k">Client-side encryption (mã hoá phía client)</span><span class="v">Mã hoá trên máy chạy công cụ trước khi gửi đi.</span></div>
<div class="kv"><span class="k">Key provider (nguồn chìa)</span><span class="v">Phần của OpenTofu lo lấy hoặc dẫn ra khoá mã hoá.</span></div>
<div class="kv"><span class="k">Least privilege (quyền tối thiểu)</span><span class="v">Chỉ cấp đúng quyền cần cho việc phải làm.</span></div>
<div class="kv"><span class="k">Access log (nhật ký truy cập)</span><span class="v">Sổ ra vào: ai, làm gì, lúc nào, kết quả.</span></div>
<div class="kv"><span class="k">Replay attack (tấn công phát lại)</span><span class="v">Đặt lại một bản cũ hợp lệ để lừa hệ thống.</span></div>
<div class="kv"><span class="k">Rotate (xoay bí mật)</span><span class="v">Thay giá trị mới và làm giá trị cũ hết tác dụng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>State có nhiều bản sao; quyền và mã hoá phải tính cho tất cả, gồm tệp plan, <code>.backup</code> và state của dự án đọc ké.</li>
<li>Tốt nhất là bí mật không đi qua state: truyền tham chiếu; <code>file()</code> không phải tham chiếu; đã lỡ ghi thì phải xoay.</li>
<li>Chỉ đọc state vẫn thấy mọi bí mật, và quyền state không thay cho quyền của nhà cung cấp.</li>
<li>Mã hoá phía máy chủ không cản người có token; mã hoá phía client cản, với điều kiện họ không có chìa.</li>
<li>OpenTofu mã hoá state và plan bằng khối <code>encryption</code>; chuyển đổi qua <code>fallback</code>; mất khoá là mất sổ.</li>
<li>Nhật ký phải bật trước, và phải biết nó <em>không</em> ghi gì: R2 Data Access Logs bỏ qua request bị từ chối.</li>
</ul>
<a class="link-card" href="https://opentofu.org/docs/language/state/encryption/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OpenTofu: State and Plan Encryption</span><span class="lc-sub">Cú pháp khối encryption, các key provider, chuyển đổi, xoay khoá và giới hạn.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/manage-sensitive-data" target="_blank" rel="noopener">
  <span class="lc-ico">🙈</span>
  <span class="lc-body"><span class="lc-title">Terraform: Manage sensitive data</span><span class="lc-sub">sensitive, ephemeral, write-only: cái nào ghi vào state, cái nào không.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/remote-state-data" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Terraform: terraform_remote_state</span><span class="lc-sub">Cảnh báo chính thức: người đọc output đọc được cả state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Terraform: backend s3</span><span class="lc-sub">encrypt, kms_key_id và danh sách quyền IAM tối thiểu.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/api/tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2: API tokens</span><span class="lc-sub">Bốn mức quyền và cách giới hạn theo bucket.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/buckets/data-access-logs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2: Data Access Logs</span><span class="lc-sub">Ghi gì, không ghi gì, giữ bao lâu.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/enable-cloudtrail-logging-for-s3.html" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">AWS: CloudTrail cho S3</span><span class="lc-sub">Data events không bật sẵn và tính thêm tiền.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — State surgery: moved, removed, state mv/rm and recovering from mistakes|||4.4 — Phẫu thuật state: moved, removed, state mv/rm và cứu khi lỡ tay",
      slug: "iac-4-4-phau-thuat",
      type: "LESSON",
      isFreePreview: true,
      description: "Đổi địa chỉ, dời vào module và bỏ quản lý mà không xoá vật thật, tách state, rồi khôi phục từ phiên bản state cũ bằng một buổi diễn tập.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · State surgery</span>
<h2>Editing state the right way renames things and hands them over without touching the real objects</h2>
<p class="lead">You want to rename a resource, move it into a module, hand a bucket to another team, or you have just lost a few state entries by mistake. After this lesson you can do all of that without destroying anything by accident, and restore state from an older version.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: renaming a resource without declaring it makes the plan destroy and create; a <code>moved</code> block turns that into an address change in state only. This lesson goes further: moving into modules, chains of renames, <code>removed</code>, <code>state mv</code>/<code>rm</code>, splitting state and recovery.</p></div>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, <code>jq</code>, and state, <code>serial</code> and <code>lineage</code> from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">lesson 4.1</a>. No cloud account. Outputs come from Terraform <strong>1.5.7</strong> (an old release) on the authoring machine, macOS arm64; your IDs, backup file names and timings will differ. Shell commands are for macOS, Linux or WSL2.</p>

<h3>Changing the land register: the house does not move</h3>
<p>Recall: code is the blueprint, state is the land register saying "this address in code is that object in the world". <strong>State surgery</strong> (editing the register on purpose) is like a visit to the notary: rename an entry, split one register into two, strike out a line. Nobody demolishes a house. But write one line wrong and the next <code>plan</code> believes there is an extra house to pull down, or a missing one to build.</p>
<table><thead><tr><th>Tool</th><th>What it does</th><th>Where it lives</th><th>Touches real objects?</th></tr></thead><tbody>
<tr><td><code>moved</code> block</td><td>Changes an address in state</td><td>In code, reviewed</td><td>No</td></tr>
<tr><td><code>removed</code> block (Terraform 1.7+)</td><td>Strikes an entry (or destroys)</td><td>In code, reviewed</td><td>No, if <code>destroy = false</code></td></tr>
<tr><td><code>terraform state mv</code></td><td>Changes an address, or moves it to another state file</td><td>Typed command, changes state at once</td><td>No</td></tr>
<tr><td><code>terraform state rm</code></td><td>Strikes an entry</td><td>Typed command, changes state at once</td><td>No</td></tr>
<tr><td><code>terraform state push</code></td><td>Overwrites the whole state with a file</td><td>Typed command, for rescue</td><td>No</td></tr>
</tbody></table>
<p>A last column full of "No" sounds safe. The danger is the <strong>next apply</strong>: it acts on the register you just edited. So every operation follows one procedure:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Close the operating room</span><span class="lz-d">Tell the team, pause pipelines that apply. Nobody else may write state.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Photograph the register</span><span class="lz-d"><code>terraform state pull</code> into a file, kept outside the repo.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Preview</span><span class="lz-d"><code>plan</code> (for moved/removed) or <code>-dry-run</code> (for state mv/rm).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Operate</span><span class="lz-d">Apply the plan you read, or run the command.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Prove it</span><span class="lz-d">Another <code>plan</code> must say "No changes" (or show exactly the change you intend).</span></div>
</div>
<p>Step 1 is not ceremony. On cuongthai.com, on 06/07/2026, two deploy processes raced while recreating the backend container: it died with <code>Exited (137)</code> and left an orphan container. That was a deploy, not Terraform, but the lesson is identical: two hands changing one thing give a result nobody can predict.</p>

<h3>Preparing the table: two fake "buckets" you can see</h3>
<p>As in lesson 4.1, <code>terraform_data</code> creates a file in <code>cloud/</code> to play the real object (a lab trick; in real life the provider does this). This time a destroy-time command (<code>when = destroy</code>) is added to remove that file.</p>
<div class="callout warn"><p><strong>The limit of this trick:</strong> the destroy-time command runs only if the <strong>resource block is still in the code</strong> at the moment of destruction (for example <code>terraform destroy</code>). If you delete the block, or rename it without declaring <code>moved</code>, the command disappears with the block: Terraform still destroys the resource, but the file in <code>cloud/</code> stays. So "the file is still there" does <em>not</em> prove that nothing was destroyed. Trust the plan's total line and <code>terraform state list</code>. The section "Stop managing without deleting" has a real run that shows this.</p></div>
<p>Create <code>~/iac-lab/phau-thuat/dev/main.tf</code>:</p>
<pre><code class="language-text"># Each file in cloud/ plays the part of a real object on a provider.
resource "terraform_data" "uploads" {
  input = "labflow-uploads"

  provisioner "local-exec" {
    command = "mkdir -p cloud &amp;&amp; touch cloud/&#36;{self.input}.&#36;{self.id}"
  }
  provisioner "local-exec" {
    when    = destroy
    command = "rm -f cloud/&#36;{self.input}.&#36;{self.id}"
  }
}

resource "terraform_data" "backups" {
  input = "labflow-backups"

  provisioner "local-exec" {
    command = "mkdir -p cloud &amp;&amp; touch cloud/&#36;{self.input}.&#36;{self.id}"
  }
  provisioner "local-exec" {
    when    = destroy
    command = "rm -f cloud/&#36;{self.input}.&#36;{self.id}"
  }
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/phau-thuat/dev
terraform init
terraform apply -auto-approve
terraform state list
ls cloud
cp -R . ../prod        <span class="tok-comment"># "prod": keeps the old layout, used later</span></code></pre>
<div class="out">…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.backups
terraform_data.uploads
$ ls cloud
labflow-backups.8284f7bc-5d19-2ed9-cdce-d5a496e6e1b8
labflow-uploads.d0547d6f-f571-9413-2af7-c5aff1e59e19</div>

<h3>Moving into a module without saying so: the plan wants to destroy everything</h3>
<p>The two blocks are alike, so you gather them into a <strong>module</strong> (a reusable group of configuration) called with <code>for_each</code> (one block making several copies by key). Create <code>modules/storage/main.tf</code>:</p>
<pre><code class="language-text">variable "name" {
  type = string
}

resource "terraform_data" "bucket" {
  input = var.name

  provisioner "local-exec" {
    command = "mkdir -p cloud &amp;&amp; touch cloud/&#36;{self.input}.&#36;{self.id}"
  }
  provisioner "local-exec" {
    when    = destroy
    command = "rm -f cloud/&#36;{self.input}.&#36;{self.id}"
  }
}</code></pre>
<p>Then replace the <strong>whole</strong> <code>main.tf</code> with:</p>
<pre><code class="language-text">module "storage" {
  source   = "./modules/storage"
  for_each = toset(["uploads", "backups"])
  name     = "labflow-&#36;{each.key}"
}</code></pre>
<pre><code class="language-bash">terraform init      <span class="tok-comment"># required: a module was just added</span>
terraform plan</code></pre>
<div class="out">…
  # terraform_data.backups will be destroyed
  # (because terraform_data.backups is not in configuration)
…
  # terraform_data.uploads will be destroyed
  # (because terraform_data.uploads is not in configuration)
…
  # module.storage["backups"].terraform_data.bucket will be created
…
Plan: 2 to add, 0 to change, 2 to destroy.</div>
<p>The new code describes exactly the same two buckets, but Terraform compares <strong>addresses</strong>, not contents. An old address that vanished means "destroy", a new one means "create". With a real bucket holding data, that is data loss. <strong>Do not apply.</strong></p>

<h3>One typo in moved: Terraform stays silent</h3>
<p>Add <code>moved.tf</code>, but deliberately drop the <code>s</code> in the first block's <code>from</code> (<code>terraform_data.upload</code>):</p>
<pre><code class="language-text">moved {
  from = terraform_data.upload
  to   = module.storage["uploads"].terraform_data.bucket
}

moved {
  from = terraform_data.backups
  to   = module.storage["backups"].terraform_data.bucket
}</code></pre>
<div class="out">…
  # terraform_data.uploads will be destroyed
  # (because terraform_data.uploads is not in configuration)
…
  # terraform_data.backups has moved to module.storage["backups"].terraform_data.bucket
…
  # module.storage["uploads"].terraform_data.bucket will be created
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — feeling safe because a moved block exists.</strong> If <code>from</code> points at an address that is not in state, the block does nothing and Terraform raises no error: a brand-new state has no old address either. Avoid it: copy addresses from <code>terraform state list</code>, not from memory, and always read the plan's total line. A pure refactor must say <code>0 to add, 0 to change, 0 to destroy</code>.</p></div>

<h3>Correct moved: only the register changes, real objects keep their IDs</h3>
<p>Fix it:</p>
<pre><code class="language-text">moved {
  from = terraform_data.uploads
  to   = module.storage["uploads"].terraform_data.bucket
}

moved {
  from = terraform_data.backups
  to   = module.storage["backups"].terraform_data.bucket
}</code></pre>
<p>This time save the plan to a file, then ask its JSON form what each resource would do, and from where to where.</p>
<pre><code class="language-bash">terraform plan -out=p.tfplan
terraform show -json p.tfplan | jq -r '.resource_changes[] | [(.change.actions | join("+")), .previous_address, .address] | @tsv'</code></pre>
<div class="out">…
  # terraform_data.backups has moved to module.storage["backups"].terraform_data.bucket
    resource "terraform_data" "bucket" {
        id     = "8284f7bc-5d19-2ed9-cdce-d5a496e6e1b8"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.uploads has moved to module.storage["uploads"].terraform_data.bucket
    resource "terraform_data" "bucket" {
        id     = "d0547d6f-f571-9413-2af7-c5aff1e59e19"
        # (2 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.
$ terraform show -json p.tfplan | jq -r '.resource_changes[] | [(.change.actions | join("+")), .previous_address, .address] | @tsv'
no-op	terraform_data.backups	module.storage["backups"].terraform_data.bucket
no-op	terraform_data.uploads	module.storage["uploads"].terraform_data.bucket</div>
<p><code>no-op</code> (do nothing) on both lines is what you want. This <code>jq</code> line can go into a pipeline: block any "refactor only" pull request that contains <code>delete</code>.</p>
<pre><code class="language-bash">terraform apply p.tfplan
terraform state list
ls cloud</code></pre>
<div class="out">$ terraform apply p.tfplan

Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
$ terraform state list
module.storage["backups"].terraform_data.bucket
module.storage["uploads"].terraform_data.bucket
$ ls cloud
labflow-backups.8284f7bc-5d19-2ed9-cdce-d5a496e6e1b8
labflow-uploads.d0547d6f-f571-9413-2af7-c5aff1e59e19</div>
<p>The addresses changed, apply says <code>0 destroyed</code>, and the two files in <code>cloud/</code> keep their IDs, so nothing new was created. The evidence for "not destroyed" is the apply total line, not the two files (see the limit of the lab trick above).</p>

<h3>A second rename: keep the whole moved chain</h3>
<p>A week later the team renames module <code>storage</code> to <code>store</code>. Edit <code>main.tf</code> (<code>module "store"</code>), then <strong>add</strong> a third block without deleting the old two. <code>moved</code> can move a whole module, and everything inside follows:</p>
<pre><code class="language-text">moved {
  from = terraform_data.uploads
  to   = module.storage["uploads"].terraform_data.bucket
}

moved {
  from = terraform_data.backups
  to   = module.storage["backups"].terraform_data.bucket
}

moved {
  from = module.storage
  to   = module.store
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve
terraform state list</code></pre>
<div class="out">…
$ terraform state list
module.store["backups"].terraform_data.bucket
module.store["uploads"].terraform_data.bucket</div>
<p>Now <code>prod</code>. It never received the first move. Suppose someone "cleaned the code", deleted the two old blocks and kept only <code>module.storage → module.store</code>. Copy dev's <code>main.tf</code> and <code>modules/</code> to <code>../prod</code>, create a <code>moved.tf</code> with only the last block, then:</p>
<pre><code class="language-bash">cd ../prod
terraform init
terraform state list
terraform plan</code></pre>
<div class="out">$ terraform state list
terraform_data.backups
terraform_data.uploads
…
Plan: 2 to add, 0 to change, 2 to destroy.</div>
<p>With the full chain, Terraform follows each hop and moves directly:</p>
<div class="out">…
  # terraform_data.backups has moved to module.store["backups"].terraform_data.bucket
…
  # terraform_data.uploads has moved to module.store["uploads"].terraform_data.bucket
    resource "terraform_data" "bucket" {
        id     = "d0547d6f-f571-9413-2af7-c5aff1e59e19"
        # (2 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.uploads</div><div class="lz-nsub">Prod's state is still here.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">module.storage["uploads"].terraform_data.bucket</div><div class="lz-nsub">Middle hop: dev passed through it. Delete this hop's moved block and the chain breaks.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">module.store["uploads"].terraform_data.bucket</div><div class="lz-nsub">The current address in code.</div></div></div>
</div>
<p>The Terraform docs strongly recommend <strong>keeping all historical <code>moved</code> blocks</strong> of a module, because removing one is a breaking change (users of older versions break). In a small repo of your own, remove them only once every state using that code has applied.</p>

<h3>What moved cannot do</h3>
<ul>
<li><strong>It does not move between two state files.</strong> It only changes addresses inside one state. Splitting needs another way (below).</li>
<li><strong>It cannot turn a resource into a data</strong> block (data — a read-only block).</li>
<li><strong>Changing to another resource type</strong> works only if the provider supports it; read the provider docs, do not guess.</li>
<li><strong>It does not hide attribute changes.</strong> Rename and change a replacement-forcing attribute at once and the plan still says <code>-/+</code>. Use two pull requests: one only moves, one only changes.</li>
</ul>

<h3>state mv: the same job, typed by hand</h3>
<p><code>state mv</code> changes the address in state right away, with no apply. Work in a new folder <code>mv</code>. From here on, "a new folder" means: copy the <code>main.tf</code> from "Preparing the table", <code>init</code>, <code>apply</code>. Always dry-run first:</p>
<pre><code class="language-bash">terraform state mv -dry-run terraform_data.uploads terraform_data.user_uploads
terraform state mv terraform_data.uploads terraform_data.user_uploads
ls terraform.tfstate*
terraform plan</code></pre>
<div class="out">$ terraform state mv -dry-run terraform_data.uploads terraform_data.user_uploads
Would move "terraform_data.uploads" to "terraform_data.user_uploads"
$ terraform state mv terraform_data.uploads terraform_data.user_uploads
Move "terraform_data.uploads" to "terraform_data.user_uploads"
Successfully moved 1 object(s).
$ ls terraform.tfstate*
terraform.tfstate
terraform.tfstate.1796738152.backup
…
  # terraform_data.uploads will be created
…
  # terraform_data.user_uploads will be destroyed
  # (because terraform_data.user_uploads is not in configuration)
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>State changed but <strong>code did not</strong>, so the plan wants to destroy the new address and recreate the old one. Note the <code>terraform.tfstate.&lt;number&gt;.backup</code> file: <code>state mv</code> saves the previous state before editing. Now rename the block in <code>main.tf</code> to <code>user_uploads</code> (keep <code>input</code> unchanged):</p>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…</div>
<p>The big difference: <code>moved</code> lives in Git, is reviewed, and every state using that code picks it up. <code>state mv</code> fixes <em>only the one</em> state you point at; a teammate running the old code meanwhile sees a destroy/create plan. Default to <code>moved</code>. Wrap addresses containing <code>["..."]</code> in single quotes.</p>

<h3>Splitting one state into two</h3>
<p>A large state means slow plans and a wide blast radius. The backup bucket might belong in a separate "data" state. Work in a new folder <code>tach</code>. Cut the <code>backups</code> block out of <code>main.tf</code>, paste it into <code>../data/main.tf</code> (create the <code>data</code> folder first), then move the state entry too:</p>
<pre><code class="language-bash">terraform state mv -state-out=../data/terraform.tfstate terraform_data.backups terraform_data.backups
terraform state list
terraform plan
cd ../data &amp;&amp; terraform init &gt; /dev/null &amp;&amp; terraform state list &amp;&amp; terraform plan</code></pre>
<div class="out">$ terraform state mv -state-out=../data/terraform.tfstate terraform_data.backups terraform_data.backups
Move "terraform_data.backups" to "terraform_data.backups"
Successfully moved 1 object(s).
$ terraform state list
terraform_data.uploads
…
No changes. Your infrastructure matches the configuration.
…
$ cd ../data &amp;&amp; terraform init &gt; /dev/null &amp;&amp; terraform state list &amp;&amp; terraform plan
terraform_data.backups
terraform_data.backups: Refreshing state... [id=31d81626-b247-1834-2517-a40ff869c639]
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>"No changes" in both folders is the proof. Note: <code>-state</code> and <code>-state-out</code> are legacy options, <strong>for local state only</strong>. With a remote backend there are two ways:</p>
<ul>
<li><strong>Preferred (Terraform 1.7+):</strong> in the old state declare <code>removed</code> with <code>destroy = false</code>; in the new one declare <code>import</code> (adopt an existing object). Both go through pull requests and show up in plan.</li>
<li><strong>By hand:</strong> <code>state pull</code> both states to files, <code>state mv -state=… -state-out=…</code> between the files, then <code>state push</code> each side. Keep originals of both before you start.</li>
</ul>

<h3>Stop managing without deleting: do not just delete the code block</h3>
<p>Another team takes over the backup bucket. You stop managing it, but it must stay. The first reflex is deleting the block from <code>main.tf</code>. Try it in a new folder <code>bo</code>:</p>
<div class="out">…
  # terraform_data.backups will be destroyed
  # (because terraform_data.backups is not in configuration)
…
Plan: 0 to add, 0 to change, 1 to destroy.</div>
<p>Deleting the block means "I want this not to exist". To see the limit of the lab trick described above, try it in a new, throwaway folder <code>xoa</code>: delete the <code>backups</code> block and really apply.</p>
<div class="out">$ terraform apply -auto-approve
…
  # terraform_data.backups will be destroyed
  # (because terraform_data.backups is not in configuration)
…
Plan: 0 to add, 0 to change, 1 to destroy.
terraform_data.backups: Destroying... [id=9a744288-e1a6-798f-9b1b-192163cb2386]
terraform_data.backups: Destruction complete after 0s

Apply complete! Resources: 0 added, 0 changed, 1 destroyed.
$ terraform state list
terraform_data.uploads
$ ls cloud | sed 's/&#92;..*//'
labflow-backups
labflow-uploads</div>
<p>Terraform reports <code>1 destroyed</code> and state no longer has <code>backups</code>, yet the <code>labflow-backups</code> file is still there, because the command that removes it left together with the code block. A real provider gives you no such luck: it calls the delete API and the bucket is gone.</p>
<p>Go back to the <code>bo</code> folder (there we have only run <code>plan</code>). Put the block back, and strike the state entry with <code>state rm</code>, dry run first:</p>
<pre><code class="language-bash">terraform state rm -dry-run terraform_data.backups
terraform state rm terraform_data.backups
terraform plan</code></pre>
<div class="out">$ terraform state rm -dry-run terraform_data.backups
Would remove terraform_data.backups
$ terraform state rm terraform_data.backups
Removed terraform_data.backups
Successfully removed 1 resource instance(s).
…
  # terraform_data.backups will be created
…
Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>The block is in code but the entry is gone, so Terraform wants to <strong>create another one</strong>. With a real provider the create may fail on a name clash, or worse, make a duplicate. The remaining step: delete the block from code.</p>
<pre><code class="language-bash">terraform plan
ls cloud
ls terraform.tfstate*</code></pre>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…
$ ls cloud
labflow-backups.48307b5c-c48f-9a62-9e89-908dab23be36
labflow-uploads.5467774a-e6bc-3812-292a-d2b7e8cd6b44
$ ls terraform.tfstate*
terraform.tfstate
terraform.tfstate.1796738153.backup</div>
<table><thead><tr><th>Block in code?</th><th>Entry in state?</th><th>plan will say</th></tr></thead><tbody>
<tr><td>Yes</td><td>Yes</td><td>No changes (normal)</td></tr>
<tr><td>No</td><td>Yes</td><td>Destroy the real object</td></tr>
<tr><td>Yes</td><td>No</td><td>Create a new one (duplicate)</td></tr>
<tr><td>No</td><td>No</td><td>No changes; the object remains and nobody manages it</td></tr>
</tbody></table>
<p><code>state rm</code> also accepts a module address and strikes <strong>everything inside</strong>. That is why <code>-dry-run</code> deserves to be a habit. In the <code>dev</code> folder:</p>
<div class="out">$ terraform state rm -dry-run module.store
Would remove module.store["backups"].terraform_data.bucket
Would remove module.store["uploads"].terraform_data.bucket</div>

<h3>removed: dropping management through review (Terraform 1.7+)</h3>
<p><code>state rm</code> is a typed command: nobody reviews it and plan never shows it. Since Terraform 1.7 you <strong>delete the resource block</strong> and put a <code>removed</code> block instead:</p>
<pre><code class="language-text"># Needs Terraform 1.7 or later.
removed {
  from = terraform_data.backups

  lifecycle {
    destroy = false
  }
}</code></pre>
<p><code>lifecycle { destroy = false }</code> means "forget it, do not destroy". According to the docs, the default of <code>removed</code> is to <em>really destroy</em>, so never drop that line. <code>from</code> cannot include keys such as <code>["a"]</code> or <code>[0]</code> for a resource with many instances: it drops them all. OpenTofu has a block with the same syntax (read its docs for behaviour details).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has Terraform 1.5.7; this block needs 1.7 or later) — on your machine you should see:</strong> the plan says the resource will no longer be managed and will not be destroyed. Done when: the plan says exactly that, and after apply <code>terraform state list</code> no longer shows the address. Do not use the file in <code>cloud/</code> as evidence: the resource block is gone from the code, so the destroy-time command does not run and the file stays even if you forgot <code>destroy = false</code>.</p></div>

<h3>Adopting a struck object again: the import block</h3>
<p>You ran <code>state rm</code> on the wrong entry; the real object is still there. An <code>import</code> block (available since 1.5) reconnects it to the address in code. <strong>Go back to the <code>bo</code> folder</strong> (the command just above ran in <code>dev</code>, where addresses look like <code>module.store…</code>). Put the <code>backups</code> block back in <code>main.tf</code>, then add <code>import.tf</code>. The ID comes from <code>bo/cloud/</code>: run <code>ls cloud</code>; in the file name <code>labflow-backups.&lt;ID&gt;</code>, the part after the dot is the ID. Yours differs from the one below.</p>
<pre><code class="language-bash">cat import.tf
terraform plan
terraform apply -auto-approve
rm import.tf
terraform plan</code></pre>
<div class="out">$ cat import.tf
import {
  to = terraform_data.backups
  id = "48307b5c-c48f-9a62-9e89-908dab23be36"
}
…
  # terraform_data.backups will be updated in-place
  # (imported from "48307b5c-c48f-9a62-9e89-908dab23be36")
  ~ resource "terraform_data" "backups" {
        id     = "48307b5c-c48f-9a62-9e89-908dab23be36"
      + input  = "labflow-backups"
      + output = (known after apply)
…
Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.
…
Apply complete! Resources: 1 imported, 0 added, 1 changed, 0 destroyed.
$ rm import.tf
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>The ID is unchanged and there is no <code>+ create</code>. The resource is marked <code>~</code> (update in place) because <code>+ input</code> is recorded after the import: importing a <code>terraform_data</code> brings back only the ID. The <code>+ output</code> line comes with it, and the plan says <code>1 to change</code>. In the lab this change is harmless. <strong>With a real provider, read every change that comes with an import before you apply</strong>: that is where your code differs from the real object, and apply will change the real object to match the code. The import ID format also differs per resource type; that is the subject of <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>.</p>

<h3>After a mistake: stop and pick the right road</h3>
<p>Rule one: <strong>if you have not applied, the real objects are untouched</strong>. Do not rush into more commands.</p>
<table><thead><tr><th>Situation</th><th>Way out</th></tr></thead><tbody>
<tr><td>Plan wants destroy/create after a rename</td><td>Do not apply; add <code>moved</code></td></tr>
<tr><td>Wrong <code>state mv</code></td><td><code>state mv</code> back</td></tr>
<tr><td>Wrong <code>state rm</code> of one or two entries</td><td><code>import</code> block</td></tr>
<tr><td>Many entries lost, or state corrupted</td><td>Restore an older version (next section)</td></tr>
<tr><td>Already applied and the object was destroyed</td><td>State cannot help; restore data from that resource's own backup</td></tr>
<tr><td>Apply finished but state could not be written (there is an <code>errored.tfstate</code> file)</td><td>Do not apply again, do not delete the file; <code>terraform state push errored.tfstate</code>, see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a></td></tr>
<tr><td>Stuck lock</td><td><code>force-unlock</code>, see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>: find out why it stuck before removing it</td></tr>
</tbody></table>

<h3>Restoring from an older state version</h3>
<p>We need a store with history. Reuse <code>kho-state.mjs</code> from lesson 4.2 (every write is a new file), on port 20344. The <code>kho</code> folder holds the original <code>main.tf</code> and <code>backend.tf</code>:</p>
<pre><code class="language-text">terraform {
  backend "http" {
    address        = "http://127.0.0.1:20344/labflow-surgery"
    lock_address   = "http://127.0.0.1:20344/labflow-surgery"
    unlock_address = "http://127.0.0.1:20344/labflow-surgery"
  }
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># window 1, in ~/iac-lab/phau-thuat</span>
PORT=20344 STORE=store node ../remote/kho-state.mjs
<span class="tok-comment"># window 2</span>
cd ~/iac-lab/phau-thuat/kho
terraform init &amp;&amp; terraform apply -auto-approve</code></pre>
<p>Then add <code>logs.tf</code> and apply again, so state has two versions:</p>
<pre><code class="language-text">resource "terraform_data" "logs" {
  input = "labflow-logs"

  provisioner "local-exec" {
    command = "mkdir -p cloud &amp;&amp; touch cloud/&#36;{self.input}.&#36;{self.id}"
  }
}</code></pre>
<p>List the history: version name, <code>serial</code>, and the entries inside.</p>
<pre><code class="language-bash">terraform state list
for f in ../store/labflow-surgery/*.tfstate; do jq -r --arg v "$(basename $f)" '[$v, "serial=&#92;(.serial)", ([.resources[].name] | join(","))] | join("  ")' $f; done</code></pre>
<div class="out">$ terraform state list
terraform_data.backups
terraform_data.logs
terraform_data.uploads
$ for f in ../store/labflow-surgery/*.tfstate; do jq -r --arg v "$(basename $f)" '[$v, "serial=&#92;(.serial)", ([.resources[].name] | join(","))] | join("  ")' $f; done
v001.tfstate  serial=1  backups,uploads
v002.tfstate  serial=2  backups,logs,uploads</div>
<p>Now the "mistake": strike two entries at once.</p>
<pre><code class="language-bash">terraform state rm terraform_data.uploads terraform_data.backups
terraform plan</code></pre>
<div class="out">$ terraform state rm terraform_data.uploads terraform_data.backups
Removed terraform_data.uploads
Removed terraform_data.backups
Successfully removed 2 resource instance(s).
…
Plan: 2 to add, 0 to change, 0 to destroy.</div>
<p>The authoring machine saw no <code>.backup</code> file in this folder after that command (Terraform 1.5.7, http backend). Do not count on one when state is remote; your way back is the store's history. Photograph the broken state and look at the history:</p>
<div class="out">$ terraform state pull &gt; hong.tfstate
$ for f in ../store/labflow-surgery/*.tfstate; do jq -r --arg v "$(basename $f)" '[$v, "serial=&#92;(.serial)", ([.resources[].name] | join(","))] | join("  ")' $f; done
v001.tfstate  serial=1  backups,uploads
v002.tfstate  serial=2  backups,logs,uploads
v003.tfstate  serial=3  logs</div>
<p><code>v002</code> is the last good one. Push it as is:</p>
<div class="out">$ cp ../store/labflow-surgery/v002.tfstate tot.tfstate
$ terraform state push tot.tfstate
Failed to write state: cannot import state with serial 2 over newer state with serial 3
[exit 1]</div>
<p>Refused, and that is good: <code>push</code> will not let a lower <code>serial</code> overwrite a newer one, nor a state with a different <code>lineage</code>. The right way is to copy the good version to a new file, set a <code>serial</code> higher than the current one, and push:</p>
<div class="out">$ jq '.serial' hong.tfstate
3
$ jq '.serial = 4' tot.tfstate &gt; khoi-phuc.tfstate
$ terraform state push khoi-phuc.tfstate
$ terraform state list
terraform_data.backups
terraform_data.logs
terraform_data.uploads
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>Only <code>No changes</code> means the rescue is over. Look at the history again; broken <code>v003</code> is still there as evidence:</p>
<div class="out">…
v001.tfstate  serial=1  backups,uploads
v002.tfstate  serial=2  backups,logs,uploads
v003.tfstate  serial=3  logs
v004.tfstate  serial=5  backups,logs,uploads</div>
<p>The <code>serial</code> in the store is higher than the one we set: Terraform may bump it when writing. Do not rely on an exact number. As for <code>state push -force</code>, it turns off both the <code>serial</code> and <code>lineage</code> checks; the docs say it is not recommended. You would not know what you just overwrote.</p>
<p><strong>With a real backend, where does the old version come from?</strong> S3 with versioning enabled: list the versions of the state object, then download the one you need, outside the repository. <code>BUCKET</code> and <code>KEY</code> are the <code>bucket</code> and <code>key</code> in your backend block. <em>The two <code>aws</code> commands below were not run in this lesson.</em></p>
<pre><code class="language-bash">umask 077 &amp;&amp; mkdir -p ~/state-backup   <span class="tok-comment"># state holds secrets: readable by you only</span>
aws s3api list-object-versions --bucket "$BUCKET" --prefix "$KEY" --query "Versions[?Key=='$KEY'].[VersionId,LastModified,IsLatest]" --output table
aws s3api get-object --bucket "$BUCKET" --key "$KEY" --version-id "$VERSION_ID" ~/state-backup/old.tfstate</code></pre>
<p><code>--prefix</code> matches every object whose name <em>starts with</em> <code>KEY</code>, including the lock file <code>KEY.tflock</code> when <code>use_lockfile</code> is on (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>). The <code>Versions[?Key==…]</code> part of <code>--query</code> keeps only versions whose name is exactly <code>KEY</code>. The outer double quotes let the shell replace <code>$KEY</code> with its real value.</p>
<p>With the file in hand, proceed as above: raise <code>serial</code>, <code>push</code>, <code>plan</code>. R2 is different: it has no bucket versioning (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>), so you <strong>only have the copies you made yourself</strong> before each apply or surgery. If you plan to keep cuongthai.com's state on R2, make this command part of the routine from the start:</p>
<pre><code class="language-bash">(umask 077; mkdir -p ~/state-backup; terraform state pull &gt; ~/state-backup/before-$(date -u +%Y%m%dT%H%M%SZ).tfstate)</code></pre>
<p>The parentheses run the command in a subshell, so you can paste this one line into a new terminal: it creates the directory itself, only you can read the new file, and the <code>umask</code> of your current shell stays as it was.</p>

<h3>Restoring a version that is too old: the register goes back, the house does not</h3>
<p>Suppose you pick <code>v001</code> (before <code>logs</code> existed):</p>
<div class="out">$ jq '.serial = 6' ../store/labflow-surgery/v001.tfstate &gt; qua-cu.tfstate
$ terraform state push qua-cu.tfstate
…
  # terraform_data.logs will be created
…
Plan: 1 to add, 0 to change, 0 to destroy.
$ ls cloud | sed 's/&#92;..*//'
labflow-backups
labflow-logs
labflow-uploads</div>
<p><code>labflow-logs</code> <strong>is still in <code>cloud/</code></strong>, but state no longer knows it, so the plan wants another one. Restoring state is <strong>not a rollback</strong> of infrastructure. It only rewinds Terraform's memory.</p>
<p>Fix it by pushing the right version, here <code>tot.tfstate</code> (copied from <code>v002</code>). Pushing an older file as it is, including <code>khoi-phuc.tfstate</code>, is refused because its <code>serial</code> is now lower than the current state's. So read the current number first, then set a higher one. On the authoring machine it read 7, so 8 was set; use your number plus 1.</p>
<pre><code class="language-bash">terraform state pull | jq .serial                  <span class="tok-comment"># read the current serial</span>
jq '.serial = 8' tot.tfstate &gt; dung-lai.tfstate    <span class="tok-comment"># that number + 1</span>
terraform state push dung-lai.tfstate
terraform plan                                     <span class="tok-comment"># must say "No changes"</span></code></pre>
<div class="out">$ terraform state pull | jq .serial
7
$ jq '.serial = 8' tot.tfstate &gt; dung-lai.tfstate
$ terraform state push dung-lai.tfstate
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>If no version is recent enough, <code>import</code> what is missing.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Code (Git)</span><span class="lz-v">Rewound by revert. Does not change state or real objects by itself.</span></div>
<div class="lz-layer"><span class="lz-k">State (versioned store)</span><span class="lz-v">Rewound by state push. Changes the register only.</span></div>
<div class="lz-layer"><span class="lz-k">Real objects (DNS, bucket, VPS)</span><span class="lz-v">Change only on apply, or when someone edits by hand.</span></div>
<div class="lz-layer"><span class="lz-k">Data inside (files, database rows)</span><span class="lz-v">Only data backups save it. State does not contain your files.</span></div>
</div>

<h3>Drill: turn the rescue into a script</h3>
<p>GitLab.com's postmortem (incident write-up) of 31/01/2017 shows that several backup mechanisms did not work as assumed. That was a database, but the lesson applies to state: <strong>do not trust a recovery path you have never walked</strong>. Save this script as <code>~/iac-lab/phau-thuat/khoi-phuc-state.sh</code> and <code>chmod +x</code> it:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: khoi-phuc-state.sh GOOD_STATE_FILE   (run inside the configuration directory)
set -euo pipefail
umask 077
good=$1
stamp=$(date -u +%Y%m%dT%H%M%SZ)

# 1. Keep the broken state too: it is the evidence, and the way back.
terraform state pull &gt;"hong-$stamp.tfstate"

# 2. Refuse a file from another "book".
if [ "$(jq -r .lineage "$good")" != "$(jq -r .lineage "hong-$stamp.tfstate")" ]; then
  echo "STOP: lineage differs, this is not the same state" &gt;&amp;2
  exit 1
fi

# 3. The copy must be newer than the current serial, or push is refused.
next=$(($(jq .serial "hong-$stamp.tfstate") + 1))
jq --argjson s "$next" '.serial = $s' "$good" &gt;"khoi-phuc-$stamp.tfstate"
terraform state push "khoi-phuc-$stamp.tfstate"

# 4. Proof: exit code 0 = no changes, 2 = the plan still wants to change something.
terraform plan -detailed-exitcode -input=false</code></pre>
<p><code>-detailed-exitcode</code> makes <code>plan</code> return 0 for no changes, 2 for pending changes, 1 for errors, so a machine can grade it. Drill on local state: a new folder <code>dien-tap</code>, strike two entries, then hand the script the <code>.backup</code> file <code>state rm</code> just made (the folder should hold exactly one):</p>
<pre><code class="language-bash">terraform state rm terraform_data.uploads terraform_data.backups
../khoi-phuc-state.sh terraform.tfstate.*.backup
ls cloud | wc -l | tr -d " "</code></pre>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…
$ ls cloud | wc -l | tr -d " "
2
# machine time rm -&gt; clean plan: 0.7 s (one run)</div>
<p>The seconds on the last line are machine time, one run on the authoring machine (macOS arm64). What you should time in a drill is <em>human</em> time: from noticing to a clean plan, including finding the copy and getting access. Now give the script a different state:</p>
<div class="out">$ ../khoi-phuc-state.sh la.tfstate
STOP: lineage differs, this is not the same state
[exit 1]</div>
<p>The script is <code>shellcheck</code> clean. State, its copies and plan files can hold secrets in plain text: <code>umask 077</code> lets only the owner read the new files the script creates, and after the drill delete the copies as your team requires. <code>.gitignore</code> needs all three patterns, as in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>:</p>
<pre><code class="language-text">*.tfstate
*.tfstate.*
*.tfplan</code></pre>
<p><code>*.tfstate</code> alone is not enough: it does not cover <code>terraform.tfstate.&lt;number&gt;.backup</code> (created by <code>state mv</code>/<code>rm</code>), nor <code>p.tfplan</code>. In a real repository, the <code>hong-*</code> and <code>khoi-phuc-*</code> copies the script writes inside the configuration directory must also be moved out of the repository or deleted; do not rely on <code>.gitignore</code> alone.</p>

<h3>The same job on real Cloudflare</h3>
<p>Rename a DNS record and hand the R2 bucket to another team (<code>example.com</code> and <code>203.0.113.10</code> are example values):</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.7"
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

# Was: resource "cloudflare_dns_record" "www"
resource "cloudflare_dns_record" "web" {
  zone_id = var.zone_id
  name    = "www.example.com"
  type    = "A"
  content = "203.0.113.10"
  ttl     = 1
  proxied = true
}

moved {
  from = cloudflare_dns_record.www
  to   = cloudflare_dns_record.web
}

# The bucket now belongs to another team: forget it, do not delete it.
removed {
  from = cloudflare_r2_bucket.uploads

  lifecycle {
    destroy = false
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine downloads no provider and has no Cloudflare account; the file only passed <code>terraform fmt -check</code>) — on your machine you should see:</strong> do this only when the state of a <em>test</em> zone already has <code>cloudflare_dns_record.www</code> and <code>cloudflare_r2_bucket.uploads</code>, with a narrowly scoped token. The plan should report the record "has moved" and the bucket no longer managed. Done when: <code>0 to destroy</code>.</p></div>

<h3>Attacker's view: editing state is a way to hide things</h3>
<p>Whoever can write the state store, or merge code, can: add <code>removed</code> so an object leaves management (plan then stops reporting changes to it); push a fake state so the next apply destroys the wrong thing; or <code>state push -force</code> to wipe history in a store without versions. Defences: state write access only for the pipeline and a few people; a store with versions and access logs (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>); a second reader for any pull request containing <code>removed</code> or <code>destroy</code>.</p>

<h3>What about cuongthai.com, and when you do not need this</h3>
<p>cuongthai.com is today one VPS running Docker Compose, deployed by script; there is no state to operate on. "Renaming" a service means editing the Compose file and handling the rest by hand. Once DNS and the R2 bucket move into Terraform, <code>moved</code> and <code>removed</code> become real work: the image/video bucket must never be destroyed because of a rename.</p>
<p><strong>Not needed when:</strong> throwaway resources, rebuilt in minutes, holding no data. Just destroy and apply. <strong>Needed as soon as:</strong> an object holds data, has an address others point to, or recreating it causes an outage.</p>

<h3>How companies do it</h3>
<ul>
<li>Refactors are their own pull request with a plan showing <code>0 to destroy</code>; the reviewer reads every "has moved" line.</li>
<li><code>moved</code>/<code>removed</code> are preferred over typed commands. <code>state mv</code>/<code>rm</code>/<code>push</code> on prod usually needs a ticket, a second person watching, and a copy first.</li>
<li>There is a <strong>runbook</strong> for "broken state": where copies are, who has access, how to pause pipelines, and "done" means a clean plan. Drilled regularly outside prod.</li>
<li>Apply from CI with approval, not from a laptop (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a>).</li>
<li>Outsourcing projects: you inherit someone else's Terraform with messy names. Do not "tidy up" unasked; a rename changes addresses in every one of the client's environments.</li>
<li><strong>Intern, week one:</strong> you may see "2 to destroy" in your own pull request. Stop, do not apply, ask "did I change an address?". Do not run <code>state</code> commands on shared state yourself.</li>
</ul>

<h3>Interview questions</h3>
<p><strong>1. (Intern/fresher) "How do you rename a resource without recreating it?"</strong> Model: add a <code>moved</code> block with <code>from</code>/<code>to</code>, plan, check there is no destroy. <em>Follow-up:</em> "Why would Terraform delete it when the configuration is identical?" It identifies objects by their address in state. <em>Common mistake:</em> answering "use <code>ignore_changes</code>" — that ignores attribute changes and has nothing to do with addresses.</p>
<p><strong>2. (Fresher → 1 year) "How does state rm differ from destroy?"</strong> Model: <code>state rm</code> only strikes the entry, the object remains; destroy deletes the object. <em>Follow-up:</em> "What does plan show after state rm?" If the block is still in code: create. <em>Common mistake:</em> believing <code>state rm</code> deletes the resource.</p>
<p><strong>3. (1–2 years) "moved or state mv, and why?"</strong> Model: <code>moved</code>, because it is in Git, visible in plan, and applies to every state using the code. <code>state mv</code> for one-off work or between state files. <em>Follow-up:</em> "When do you delete a moved block?" When every state has applied it; shared modules should keep it. <em>Common mistake:</em> deleting it right after applying dev.</p>
<p><strong>4. (3+ years) "Prod state has lost half its entries. What do you do?"</strong> Model: freeze applies; copy the broken state; find the latest good version; compare address lists; restore with <code>state push</code> and a higher <code>serial</code>; plan must be clean; <code>import</code> anything created after that version; write it up. <em>Follow-up:</em> "No versions at all?" Import objects one by one. <em>Common mistake:</em> running apply "so it recreates them".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Redo it in a new folder <code>th</code>: apply the two fake buckets, note the file names in <code>cloud/</code>, <code>cp -R . ../th-prod</code>, move into module <code>storage</code> with two <code>moved</code> blocks, apply; then rename the module to <code>store</code>, add the third block, apply.</li>
<li>Copy <code>main.tf</code>, <code>modules/</code>, <code>moved.tf</code> to <code>th-prod</code>. Temporarily leave only the <code>module.storage → module.store</code> block in <code>moved.tf</code>, <code>init</code>, read the plan, do not apply. Restore all three blocks and plan again.</li>
<li>In a new folder <code>th-cuu</code>: start a timer, <code>state rm</code> both addresses, restore with <code>khoi-phuc-state.sh</code>, note the minutes.</li>
<li>Write your own 5–7 line runbook: where the copy is, which commands, what "done" means.</li>
</ol>
<p><strong>Done when:</strong> after step 1 each apply says <code>0 destroyed</code>, <code>state list</code> shows only <code>module.store…</code> addresses, and <code>ls cloud</code> has no new file; step 2 shows <code>2 to destroy</code> without the two old blocks and <code>0 to destroy</code> with all three; step 3 ends with <code>No changes</code> and <code>state list</code> shows both addresses again.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">State surgery</span><span class="v">Editing state on purpose without touching real objects.</span></div>
<div class="kv"><span class="k">moved block</span><span class="v">Declares in code that the object at an old address now has a new one.</span></div>
<div class="kv"><span class="k">removed block</span><span class="v">Since 1.7: stop managing an object, optionally keeping it.</span></div>
<div class="kv"><span class="k">dry run</span><span class="v">Prints what would happen without doing it.</span></div>
<div class="kv"><span class="k">state push / pull</span><span class="v">Overwrite state with a file / print the current state.</span></div>
<div class="kv"><span class="k">orphan</span><span class="v">A real object that no state records.</span></div>
<div class="kv"><span class="k">runbook</span><span class="v">Written steps to follow during an incident.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Terraform recognises objects by address: change an address without declaring it and you get destroy plus create.</li>
<li><code>moved</code> goes through review; a mistyped <code>from</code> is silent, so always read the plan's total line.</li>
<li>Keep the <code>moved</code> chain until every state has applied it.</li>
<li>To stop managing and keep the object: <code>removed</code> with <code>destroy = false</code> (1.7+), or <code>state rm</code> then delete the block.</li>
<li>Recovery: copy the broken state, choose a good one, raise <code>serial</code>, <code>push</code>, and finish only on a clean plan.</li>
<li>Rewinding state does not rewind infrastructure and does not recover data.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
<span class="lc-ico">📘</span>
<span class="lc-body"><span class="lc-title">Terraform — Refactor modules</span><span class="lc-sub">Every use of moved, modules included, and why to keep old blocks.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/block/removed" target="_blank" rel="noopener">
<span class="lc-ico">📘</span>
<span class="lc-body"><span class="lc-title">Terraform — removed block</span><span class="lc-sub">Syntax, lifecycle destroy and destroy-time provisioners.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/state/recover" target="_blank" rel="noopener">
<span class="lc-ico">🛟</span>
<span class="lc-body"><span class="lc-title">Terraform — Recover state</span><span class="lc-sub">The unlock, read and write workflow.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/state/push" target="_blank" rel="noopener">
<span class="lc-ico">⬆️</span>
<span class="lc-body"><span class="lc-title">Terraform — state push</span><span class="lc-sub">The lineage and serial checks, and what -force means.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
<span class="lc-ico">🔥</span>
<span class="lc-body"><span class="lc-title">GitLab.com — postmortem of 31/01/2017</span><span class="lc-sub">Why an untested backup cannot be trusted.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · Phẫu thuật state</span>
<h2>Sửa sổ state đúng cách thì đổi được tên, đổi được chủ mà không đụng tới vật thật</h2>
<p class="lead">Bạn muốn đổi tên một tài nguyên, gom vào module, giao một bucket cho đội khác, hoặc vừa lỡ tay làm sổ mất vài dòng. Học xong bài này bạn làm được bốn việc đó mà không xoá nhầm gì, và khôi phục được state từ một phiên bản cũ.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: đổi tên resource mà không khai gì thì plan đòi xoá rồi tạo; khối <code>moved</code> biến việc đó thành chỉ đổi địa chỉ trong state. Bài này đi tiếp: dời vào module, chuỗi đổi tên nhiều lần, <code>removed</code>, <code>state mv</code>/<code>rm</code>, tách state và khôi phục.</p></div>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, <code>jq</code>, và hiểu state, <code>serial</code>, <code>lineage</code> từ <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">bài 4.1</a>. Không cần tài khoản cloud. Output chạy bằng Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn macOS arm64; ID, tên tệp sao lưu và giờ của bạn sẽ khác. Lệnh shell dành cho macOS, Linux hoặc WSL2.</p>

<h3>Sang tên sổ đỏ: nhà vẫn đứng yên</h3>
<p>Nhớ lại: code là bản vẽ, state là sổ đỏ ghi "địa chỉ này trong code là vật kia ngoài đời". <strong>Phẫu thuật state</strong> (state surgery — chỉnh sổ có chủ đích) giống ra phòng công chứng: đổi tên trên sổ, tách một sổ thành hai, gạch một dòng. Không ai đập nhà. Nhưng ghi sai một dòng thì lần <code>plan</code> sau, Terraform tưởng có căn nhà thừa phải phá, hoặc căn nhà thiếu phải xây.</p>
<table><thead><tr><th>Công cụ</th><th>Làm gì</th><th>Nằm ở đâu</th><th>Đụng vật thật?</th></tr></thead><tbody>
<tr><td><code>moved</code> (khối "đã dời")</td><td>Đổi địa chỉ trong sổ</td><td>Trong code, qua review</td><td>Không</td></tr>
<tr><td><code>removed</code> (khối "đã bỏ", Terraform 1.7+)</td><td>Gạch khỏi sổ (hoặc huỷ)</td><td>Trong code, qua review</td><td>Không, nếu <code>destroy = false</code></td></tr>
<tr><td><code>terraform state mv</code></td><td>Đổi địa chỉ, hoặc chuyển sang tệp state khác</td><td>Lệnh gõ tay, đổi sổ ngay</td><td>Không</td></tr>
<tr><td><code>terraform state rm</code></td><td>Gạch khỏi sổ</td><td>Lệnh gõ tay, đổi sổ ngay</td><td>Không</td></tr>
<tr><td><code>terraform state push</code></td><td>Ghi đè cả cuốn sổ bằng một tệp</td><td>Lệnh gõ tay, dùng khi cứu hộ</td><td>Không</td></tr>
</tbody></table>
<p>Cột cuối toàn "Không" nghe an toàn. Cái nguy hiểm nằm ở <strong>lượt apply tiếp theo</strong>: nó hành động theo cuốn sổ bạn vừa sửa. Vì vậy mọi ca mổ đều theo một quy trình:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đóng cửa phòng mổ</span><span class="lz-d">Báo cả đội, tạm tắt pipeline có apply. Không ai được ghi sổ cùng lúc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chụp lại sổ</span><span class="lz-d"><code>terraform state pull</code> ra tệp, cất ngoài repo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Xem trước</span><span class="lz-d"><code>plan</code> (với moved/removed) hoặc <code>-dry-run</code> (chạy nháp, với state mv/rm).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Mổ</span><span class="lz-d">Apply bản plan đã đọc, hoặc chạy lệnh.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chứng minh</span><span class="lz-d"><code>plan</code> lại phải ra "No changes" (hoặc đúng thay đổi bạn định làm).</span></div>
</div>
<p>Bước 1 không phải hình thức. Trên cuongthai.com, ngày 06/07/2026, hai quy trình deploy đua nhau khi tạo lại container backend làm container chết <code>Exited (137)</code> và để lại container mồ côi. Đó là deploy chứ không phải Terraform, nhưng bài học giống hệt: hai bàn tay cùng sửa một thứ thì kết quả không ai đoán được.</p>

<h3>Chuẩn bị bàn mổ: hai "bucket" giả mà nhìn thấy được</h3>
<p>Như bài 4.1, ta cho <code>terraform_data</code> tạo một tệp trong <code>cloud/</code> để đóng vai vật thật (mẹo lab, ngoài đời provider làm việc đó). Lần này thêm một lệnh chạy lúc huỷ (<code>when = destroy</code>) để xoá tệp đó.</p>
<div class="callout warn"><p><strong>Giới hạn của mẹo này:</strong> lệnh lúc huỷ chỉ chạy khi <strong>khối resource vẫn còn trong code</strong> vào lúc huỷ (ví dụ <code>terraform destroy</code>). Nếu bạn xoá khối, hoặc đổi tên mà không khai <code>moved</code>, lệnh đó biến mất cùng khối: Terraform vẫn huỷ resource, nhưng tệp trong <code>cloud/</code> ở lại. Vì vậy "tệp còn đó" <em>không</em> chứng minh là không có gì bị huỷ. Hãy tin dòng tổng của plan và <code>terraform state list</code>. Mục "Bỏ quản lý mà không xoá" có bản chạy thật cho thấy điều này.</p></div>
<p>Tạo <code>~/iac-lab/phau-thuat/dev/main.tf</code>:</p>
<pre><code class="language-text"># Mỗi tệp trong cloud/ đóng vai một vật thật bên nhà cung cấp.
resource "terraform_data" "uploads" {
  input = "labflow-uploads"

  provisioner "local-exec" {
    command = "mkdir -p cloud &amp;&amp; touch cloud/&#36;{self.input}.&#36;{self.id}"
  }
  provisioner "local-exec" {
    when    = destroy
    command = "rm -f cloud/&#36;{self.input}.&#36;{self.id}"
  }
}

resource "terraform_data" "backups" {
  input = "labflow-backups"

  provisioner "local-exec" {
    command = "mkdir -p cloud &amp;&amp; touch cloud/&#36;{self.input}.&#36;{self.id}"
  }
  provisioner "local-exec" {
    when    = destroy
    command = "rm -f cloud/&#36;{self.input}.&#36;{self.id}"
  }
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/phau-thuat/dev
terraform init
terraform apply -auto-approve
terraform state list
ls cloud
cp -R . ../prod        <span class="tok-comment"># "prod": giữ cách bố trí cũ, dùng ở mục sau</span></code></pre>
<div class="out">…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.backups
terraform_data.uploads
$ ls cloud
labflow-backups.8284f7bc-5d19-2ed9-cdce-d5a496e6e1b8
labflow-uploads.d0547d6f-f571-9413-2af7-c5aff1e59e19</div>

<h3>Gom vào module mà quên khai: plan đòi phá hết</h3>
<p>Hai khối giống nhau, bạn muốn gom thành một <strong>module</strong> (nhóm cấu hình dùng lại được) rồi gọi bằng <code>for_each</code> (một khối đẻ nhiều bản theo khoá). Tạo <code>modules/storage/main.tf</code>:</p>
<pre><code class="language-text">variable "name" {
  type = string
}

resource "terraform_data" "bucket" {
  input = var.name

  provisioner "local-exec" {
    command = "mkdir -p cloud &amp;&amp; touch cloud/&#36;{self.input}.&#36;{self.id}"
  }
  provisioner "local-exec" {
    when    = destroy
    command = "rm -f cloud/&#36;{self.input}.&#36;{self.id}"
  }
}</code></pre>
<p>Rồi thay <strong>toàn bộ</strong> <code>main.tf</code> bằng:</p>
<pre><code class="language-text">module "storage" {
  source   = "./modules/storage"
  for_each = toset(["uploads", "backups"])
  name     = "labflow-&#36;{each.key}"
}</code></pre>
<pre><code class="language-bash">terraform init      <span class="tok-comment"># bắt buộc: vừa thêm module</span>
terraform plan</code></pre>
<div class="out">…
  # terraform_data.backups will be destroyed
  # (because terraform_data.backups is not in configuration)
…
  # terraform_data.uploads will be destroyed
  # (because terraform_data.uploads is not in configuration)
…
  # module.storage["backups"].terraform_data.bucket will be created
…
Plan: 2 to add, 0 to change, 2 to destroy.</div>
<p>Code mới mô tả đúng hai bucket y như cũ, nhưng Terraform so bằng <strong>địa chỉ</strong>, không so bằng nội dung. Địa chỉ cũ biến mất nghĩa là "huỷ", địa chỉ mới nghĩa là "tạo". Với bucket thật có dữ liệu, đây là mất dữ liệu. <strong>Đừng apply.</strong></p>

<h3>moved gõ sai một chữ: Terraform im lặng</h3>
<p>Thêm tệp <code>moved.tf</code>, nhưng cố tình gõ thiếu chữ <code>s</code> ở <code>from</code> của khối đầu (<code>terraform_data.upload</code>):</p>
<pre><code class="language-text">moved {
  from = terraform_data.upload
  to   = module.storage["uploads"].terraform_data.bucket
}

moved {
  from = terraform_data.backups
  to   = module.storage["backups"].terraform_data.bucket
}</code></pre>
<div class="out">…
  # terraform_data.uploads will be destroyed
  # (because terraform_data.uploads is not in configuration)
…
  # terraform_data.backups has moved to module.storage["backups"].terraform_data.bucket
…
  # module.storage["uploads"].terraform_data.bucket will be created
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy có khối moved là yên tâm.</strong> <code>from</code> trỏ vào địa chỉ không có trong sổ thì khối đó không làm gì, và Terraform không báo lỗi: một sổ mới toanh vốn dĩ cũng không có địa chỉ cũ. Cách tránh: chép địa chỉ từ <code>terraform state list</code>, đừng gõ từ trí nhớ; và luôn đọc dòng tổng của plan. Refactor thuần tuý phải ra <code>0 to add, 0 to change, 0 to destroy</code>.</p></div>

<h3>moved đúng: chỉ sổ đổi, vật thật giữ nguyên ID</h3>
<p>Sửa lại cho đúng:</p>
<pre><code class="language-text">moved {
  from = terraform_data.uploads
  to   = module.storage["uploads"].terraform_data.bucket
}

moved {
  from = terraform_data.backups
  to   = module.storage["backups"].terraform_data.bucket
}</code></pre>
<p>Lần này lưu plan ra tệp, rồi hỏi bản plan dạng JSON: mỗi tài nguyên định làm gì, đi từ đâu tới đâu.</p>
<pre><code class="language-bash">terraform plan -out=p.tfplan
terraform show -json p.tfplan | jq -r '.resource_changes[] | [(.change.actions | join("+")), .previous_address, .address] | @tsv'</code></pre>
<div class="out">…
  # terraform_data.backups has moved to module.storage["backups"].terraform_data.bucket
    resource "terraform_data" "bucket" {
        id     = "8284f7bc-5d19-2ed9-cdce-d5a496e6e1b8"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.uploads has moved to module.storage["uploads"].terraform_data.bucket
    resource "terraform_data" "bucket" {
        id     = "d0547d6f-f571-9413-2af7-c5aff1e59e19"
        # (2 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.
$ terraform show -json p.tfplan | jq -r '.resource_changes[] | [(.change.actions | join("+")), .previous_address, .address] | @tsv'
no-op	terraform_data.backups	module.storage["backups"].terraform_data.bucket
no-op	terraform_data.uploads	module.storage["uploads"].terraform_data.bucket</div>
<p><code>no-op</code> (không làm gì) ở cả hai dòng là thứ bạn muốn thấy. Dòng lệnh <code>jq</code> này dán được vào pipeline: hễ có <code>delete</code> trong một PR "chỉ refactor" thì chặn.</p>
<pre><code class="language-bash">terraform apply p.tfplan
terraform state list
ls cloud</code></pre>
<div class="out">$ terraform apply p.tfplan

Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
$ terraform state list
module.storage["backups"].terraform_data.bucket
module.storage["uploads"].terraform_data.bucket
$ ls cloud
labflow-backups.8284f7bc-5d19-2ed9-cdce-d5a496e6e1b8
labflow-uploads.d0547d6f-f571-9413-2af7-c5aff1e59e19</div>
<p>Địa chỉ đã đổi, apply ghi <code>0 destroyed</code>, và hai tệp trong <code>cloud/</code> giữ nguyên ID nên không có vật nào được tạo thêm. Bằng chứng "không huỷ" là dòng tổng của apply, không phải hai tệp (xem giới hạn của mẹo lab ở trên).</p>

<h3>Đổi tên lần hai: giữ cả chuỗi moved</h3>
<p>Tuần sau đội quyết định đổi tên module <code>storage</code> thành <code>store</code>. Sửa <code>main.tf</code> (<code>module "store"</code>), rồi <strong>thêm</strong> khối thứ ba, không xoá hai khối cũ. <code>moved</code> dời được cả một module, mọi tài nguyên bên trong đi theo:</p>
<pre><code class="language-text">moved {
  from = terraform_data.uploads
  to   = module.storage["uploads"].terraform_data.bucket
}

moved {
  from = terraform_data.backups
  to   = module.storage["backups"].terraform_data.bucket
}

moved {
  from = module.storage
  to   = module.store
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve
terraform state list</code></pre>
<div class="out">…
$ terraform state list
module.store["backups"].terraform_data.bucket
module.store["uploads"].terraform_data.bucket</div>
<p>Giờ tới <code>prod</code>. Nó chưa từng nhận lần đổi thứ nhất. Giả sử ai đó "dọn code", xoá hai khối cũ, chỉ để khối <code>module.storage → module.store</code>. Chép <code>main.tf</code> và <code>modules/</code> của dev sang <code>../prod</code>, tạo <code>moved.tf</code> chỉ có khối cuối, rồi:</p>
<pre><code class="language-bash">cd ../prod
terraform init
terraform state list
terraform plan</code></pre>
<div class="out">$ terraform state list
terraform_data.backups
terraform_data.uploads
…
Plan: 2 to add, 0 to change, 2 to destroy.</div>
<p>Đủ cả chuỗi thì Terraform lần theo từng chặng và dời thẳng:</p>
<div class="out">…
  # terraform_data.backups has moved to module.store["backups"].terraform_data.bucket
…
  # terraform_data.uploads has moved to module.store["uploads"].terraform_data.bucket
    resource "terraform_data" "bucket" {
        id     = "d0547d6f-f571-9413-2af7-c5aff1e59e19"
        # (2 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.uploads</div><div class="lz-nsub">Sổ của prod vẫn đang ở đây.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">module.storage["uploads"].terraform_data.bucket</div><div class="lz-nsub">Chặng trung gian: dev đã đi qua. Xoá khối moved chặng này là gãy chuỗi.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">module.store["uploads"].terraform_data.bucket</div><div class="lz-nsub">Địa chỉ hiện tại trong code.</div></div></div>
</div>
<p>Tài liệu Terraform khuyên mạnh: <strong>giữ lại mọi khối <code>moved</code> cũ</strong> của module, vì xoá nó là một thay đổi phá vỡ (breaking change — người đang dùng bản cũ sẽ hỏng). Với repo nhỏ một mình bạn, chỉ gỡ khi chắc mọi state dùng đoạn code đó đã apply.</p>

<h3>moved không làm được gì</h3>
<ul>
<li><strong>Không dời giữa hai tệp state.</strong> Nó chỉ đổi địa chỉ bên trong một state. Tách state phải dùng cách khác (mục dưới).</li>
<li><strong>Không biến resource thành data</strong> (data — khối chỉ đọc).</li>
<li><strong>Đổi sang loại resource khác</strong> chỉ được khi provider hỗ trợ; đọc tài liệu của provider, đừng đoán.</li>
<li><strong>Không che thay đổi thuộc tính.</strong> Vừa đổi tên vừa đổi một thuộc tính bắt thay mới thì plan vẫn ghi <code>-/+</code>. Tách thành hai PR: một PR chỉ dời, một PR chỉ đổi.</li>
</ul>

<h3>state mv: cùng việc đó, nhưng gõ tay</h3>
<p><code>state mv</code> đổi địa chỉ ngay trong sổ, không đợi apply. Làm trong thư mục mới <code>mv</code>. Từ đây, "thư mục mới" nghĩa là: chép <code>main.tf</code> ở mục "Chuẩn bị bàn mổ", <code>init</code>, <code>apply</code>. Luôn chạy nháp trước:</p>
<pre><code class="language-bash">terraform state mv -dry-run terraform_data.uploads terraform_data.user_uploads
terraform state mv terraform_data.uploads terraform_data.user_uploads
ls terraform.tfstate*
terraform plan</code></pre>
<div class="out">$ terraform state mv -dry-run terraform_data.uploads terraform_data.user_uploads
Would move "terraform_data.uploads" to "terraform_data.user_uploads"
$ terraform state mv terraform_data.uploads terraform_data.user_uploads
Move "terraform_data.uploads" to "terraform_data.user_uploads"
Successfully moved 1 object(s).
$ ls terraform.tfstate*
terraform.tfstate
terraform.tfstate.1796738152.backup
…
  # terraform_data.uploads will be created
…
  # terraform_data.user_uploads will be destroyed
  # (because terraform_data.user_uploads is not in configuration)
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Sổ đã đổi nhưng <strong>code chưa đổi</strong>, nên plan đòi huỷ cái mới và tạo lại cái cũ. Để ý tệp <code>terraform.tfstate.&lt;số&gt;.backup</code>: <code>state mv</code> tự lưu bản trước khi sửa. Giờ đổi tên khối trong <code>main.tf</code> thành <code>user_uploads</code> (giữ nguyên <code>input</code>):</p>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…</div>
<p>Khác biệt lớn: <code>moved</code> nằm trong Git, được review, và state nào dùng code đó cũng tự nhận. <code>state mv</code> chỉ sửa <em>đúng một</em> sổ bạn đang trỏ tới; đồng đội chạy code cũ lúc đó sẽ thấy plan đòi huỷ/tạo. Mặc định chọn <code>moved</code>. Địa chỉ có <code>["..."]</code> thì bọc nháy đơn.</p>

<h3>Tách một state thành hai</h3>
<p>Sổ lớn thì plan chậm và một lỗi lan rộng. Ví dụ bucket sao lưu nên ở sổ riêng của "dữ liệu". Làm trong thư mục <code>tach</code> (apply như trên). Cắt khối <code>backups</code> khỏi <code>main.tf</code>, dán vào <code>../data/main.tf</code> (tạo thư mục <code>data</code> trước), rồi chuyển luôn dòng sổ:</p>
<pre><code class="language-bash">terraform state mv -state-out=../data/terraform.tfstate terraform_data.backups terraform_data.backups
terraform state list
terraform plan
cd ../data &amp;&amp; terraform init &gt; /dev/null &amp;&amp; terraform state list &amp;&amp; terraform plan</code></pre>
<div class="out">$ terraform state mv -state-out=../data/terraform.tfstate terraform_data.backups terraform_data.backups
Move "terraform_data.backups" to "terraform_data.backups"
Successfully moved 1 object(s).
$ terraform state list
terraform_data.uploads
…
No changes. Your infrastructure matches the configuration.
…
$ cd ../data &amp;&amp; terraform init &gt; /dev/null &amp;&amp; terraform state list &amp;&amp; terraform plan
terraform_data.backups
terraform_data.backups: Refreshing state... [id=31d81626-b247-1834-2517-a40ff869c639]
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>Hai "No changes" ở hai thư mục là bằng chứng. Lưu ý: <code>-state</code>, <code>-state-out</code> là tuỳ chọn cũ, <strong>chỉ cho state cục bộ</strong>. Với backend từ xa có hai đường:</p>
<ul>
<li><strong>Nên dùng (Terraform 1.7+):</strong> ở sổ cũ khai <code>removed</code> với <code>destroy = false</code>; ở sổ mới khai <code>import</code> (nhận vật có sẵn). Cả hai qua PR, đều xem được trong plan.</li>
<li><strong>Làm tay:</strong> <code>state pull</code> cả hai sổ ra tệp, <code>state mv -state=… -state-out=…</code> giữa hai tệp, rồi <code>state push</code> từng bên. Giữ bản gốc của cả hai trước khi bắt đầu.</li>
</ul>

<h3>Bỏ quản lý mà không xoá: đừng chỉ xoá khối code</h3>
<p>Đội khác nhận lại bucket sao lưu. Bạn không quản nó nữa nhưng nó phải còn nguyên. Phản xạ đầu tiên là xoá khối khỏi <code>main.tf</code>. Làm trong thư mục <code>bo</code> và xem:</p>
<div class="out">…
  # terraform_data.backups will be destroyed
  # (because terraform_data.backups is not in configuration)
…
Plan: 0 to add, 0 to change, 1 to destroy.</div>
<p>Xoá khối nghĩa là "tôi muốn nó không tồn tại". Muốn thấy giới hạn của mẹo lab đã nói ở trên, làm thử trong một thư mục mới <code>xoa</code> (bỏ đi được): xoá khối <code>backups</code> rồi apply thật.</p>
<div class="out">$ terraform apply -auto-approve
…
  # terraform_data.backups will be destroyed
  # (because terraform_data.backups is not in configuration)
…
Plan: 0 to add, 0 to change, 1 to destroy.
terraform_data.backups: Destroying... [id=9a744288-e1a6-798f-9b1b-192163cb2386]
terraform_data.backups: Destruction complete after 0s

Apply complete! Resources: 0 added, 0 changed, 1 destroyed.
$ terraform state list
terraform_data.uploads
$ ls cloud | sed 's/&#92;..*//'
labflow-backups
labflow-uploads</div>
<p>Terraform báo <code>1 destroyed</code> và sổ không còn <code>backups</code>, vậy mà tệp <code>labflow-backups</code> vẫn nằm đó, vì lệnh xoá tệp đã đi theo khối code. Với provider thật thì không có chuyện may này: provider gọi API xoá và bucket mất.</p>
<p>Quay về thư mục <code>bo</code> (ở đó ta mới chỉ <code>plan</code>). Trả khối lại, và gạch dòng sổ bằng <code>state rm</code>, chạy nháp trước:</p>
<pre><code class="language-bash">terraform state rm -dry-run terraform_data.backups
terraform state rm terraform_data.backups
terraform plan</code></pre>
<div class="out">$ terraform state rm -dry-run terraform_data.backups
Would remove terraform_data.backups
$ terraform state rm terraform_data.backups
Removed terraform_data.backups
Successfully removed 1 resource instance(s).
…
  # terraform_data.backups will be created
…
Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Khối còn trong code mà sổ không còn dòng, nên Terraform muốn <strong>tạo thêm một cái nữa</strong>. Với nhà cung cấp thật, lệnh tạo có thể lỗi vì trùng tên, hoặc tệ hơn là tạo ra bản trùng. Bước còn lại: xoá khối khỏi code.</p>
<pre><code class="language-bash">terraform plan
ls cloud
ls terraform.tfstate*</code></pre>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…
$ ls cloud
labflow-backups.48307b5c-c48f-9a62-9e89-908dab23be36
labflow-uploads.5467774a-e6bc-3812-292a-d2b7e8cd6b44
$ ls terraform.tfstate*
terraform.tfstate
terraform.tfstate.1796738153.backup</div>
<table><thead><tr><th>Code còn khối?</th><th>Sổ còn dòng?</th><th>plan sẽ nói</th></tr></thead><tbody>
<tr><td>Còn</td><td>Còn</td><td>Không đổi gì (bình thường)</td></tr>
<tr><td>Không</td><td>Còn</td><td>Huỷ vật thật</td></tr>
<tr><td>Còn</td><td>Không</td><td>Tạo mới (bản trùng)</td></tr>
<tr><td>Không</td><td>Không</td><td>Không đổi gì; vật thật còn đó, không ai quản</td></tr>
</tbody></table>
<p><code>state rm</code> nhận cả địa chỉ module, và gạch <strong>mọi thứ bên trong</strong>. Đó là lý do <code>-dry-run</code> đáng một thói quen. Trong thư mục <code>dev</code>:</p>
<div class="out">$ terraform state rm -dry-run module.store
Would remove module.store["backups"].terraform_data.bucket
Would remove module.store["uploads"].terraform_data.bucket</div>

<h3>removed: cách bỏ quản lý đi qua review (Terraform 1.7+)</h3>
<p><code>state rm</code> là lệnh gõ tay: không ai review, không thấy trong plan. Từ Terraform 1.7, bạn <strong>xoá khối resource</strong> và thay bằng khối <code>removed</code>:</p>
<pre><code class="language-text"># Cần Terraform 1.7 trở lên.
removed {
  from = terraform_data.backups

  lifecycle {
    destroy = false
  }
}</code></pre>
<p><code>lifecycle { destroy = false }</code> nghĩa là "quên đi, đừng huỷ". Theo tài liệu, mặc định của <code>removed</code> là <em>huỷ thật</em>, nên đừng bỏ dòng này. <code>from</code> không được kèm khoá như <code>["a"]</code> hay <code>[0]</code> với resource có nhiều bản: nó bỏ cả cụm. OpenTofu có khối cùng cú pháp (đọc tài liệu của OpenTofu cho chi tiết hành vi).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn là Terraform 1.5.7, khối này cần 1.7 trở lên) — trên máy bạn, cần thấy:</strong> plan ghi tài nguyên sẽ thôi được quản lý và không bị destroy. Đạt khi: plan đúng như vậy, và apply xong <code>terraform state list</code> không còn địa chỉ đó. Đừng lấy tệp trong <code>cloud/</code> làm bằng chứng: khối resource đã xoá khỏi code nên lệnh lúc huỷ không chạy, tệp vẫn ở lại kể cả khi bạn quên <code>destroy = false</code>.</p></div>

<h3>Nhận lại vật đã gạch: khối import</h3>
<p>Lỡ <code>state rm</code> nhầm một dòng, vật thật còn đó. Khối <code>import</code> (có từ 1.5) nối nó lại với địa chỉ trong code. <strong>Quay lại thư mục <code>bo</code></strong> (lệnh ngay trên chạy ở <code>dev</code>, nơi địa chỉ có dạng <code>module.store…</code>). Trả khối <code>backups</code> vào <code>main.tf</code>, rồi thêm <code>import.tf</code>. ID lấy từ <code>bo/cloud/</code>: chạy <code>ls cloud</code>, tệp tên <code>labflow-backups.&lt;ID&gt;</code>, phần sau dấu chấm là ID. ID của bạn khác ID dưới đây.</p>
<pre><code class="language-bash">cat import.tf
terraform plan
terraform apply -auto-approve
rm import.tf
terraform plan</code></pre>
<div class="out">$ cat import.tf
import {
  to = terraform_data.backups
  id = "48307b5c-c48f-9a62-9e89-908dab23be36"
}
…
  # terraform_data.backups will be updated in-place
  # (imported from "48307b5c-c48f-9a62-9e89-908dab23be36")
  ~ resource "terraform_data" "backups" {
        id     = "48307b5c-c48f-9a62-9e89-908dab23be36"
      + input  = "labflow-backups"
      + output = (known after apply)
…
Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.
…
Apply complete! Resources: 1 imported, 0 added, 1 changed, 0 destroyed.
$ rm import.tf
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>ID giữ nguyên, không có <code>+ create</code>. Resource bị đánh dấu <code>~</code> (sửa tại chỗ) vì có <code>+ input</code> được ghi lại sau import: import của <code>terraform_data</code> chỉ mang về ID. Dòng <code>+ output</code> đi theo, và plan ghi <code>1 to change</code>. Ở lab thay đổi này vô hại. <strong>Với provider thật, đọc kỹ mọi thay đổi đi kèm import trước khi apply</strong>: đó là chỗ code của bạn khác vật thật, và apply sẽ sửa vật thật theo code. Định dạng ID để import cũng khác nhau theo từng loại; đó là chủ đề <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>.</p>

<h3>Lỡ tay rồi: dừng lại và chọn đúng đường</h3>
<p>Quy tắc đầu tiên: <strong>chưa apply thì vật thật chưa hề hấn gì</strong>. Đừng vội gõ thêm lệnh.</p>
<table><thead><tr><th>Tình huống</th><th>Đường cứu</th></tr></thead><tbody>
<tr><td>Plan đòi huỷ/tạo sau khi đổi tên</td><td>Không apply; thêm <code>moved</code></td></tr>
<tr><td><code>state mv</code> nhầm</td><td><code>state mv</code> ngược lại</td></tr>
<tr><td><code>state rm</code> nhầm một, hai dòng</td><td>Khối <code>import</code></td></tr>
<tr><td>Mất nhiều dòng, hoặc sổ hỏng</td><td>Khôi phục từ phiên bản cũ (mục sau)</td></tr>
<tr><td>Đã apply và vật thật bị huỷ</td><td>Sổ không cứu được; phục hồi dữ liệu từ bản sao lưu của chính tài nguyên đó</td></tr>
<tr><td>Apply xong nhưng không ghi được state (có tệp <code>errored.tfstate</code>)</td><td>Đừng apply lại, đừng xoá tệp; <code>terraform state push errored.tfstate</code>, xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a></td></tr>
<tr><td>Khoá kẹt</td><td><code>force-unlock</code>, xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>: tìm hiểu vì sao kẹt trước khi gỡ</td></tr>
</tbody></table>

<h3>Khôi phục từ phiên bản state cũ</h3>
<p>Ta cần một kho có lịch sử. Dùng lại <code>kho-state.mjs</code> của bài 4.2 (mỗi lần ghi là một tệp mới), chạy ở cổng 20344. Thư mục <code>kho</code> gồm <code>main.tf</code> ban đầu và <code>backend.tf</code>:</p>
<pre><code class="language-text">terraform {
  backend "http" {
    address        = "http://127.0.0.1:20344/labflow-surgery"
    lock_address   = "http://127.0.0.1:20344/labflow-surgery"
    unlock_address = "http://127.0.0.1:20344/labflow-surgery"
  }
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># cửa sổ 1, đứng ở ~/iac-lab/phau-thuat</span>
PORT=20344 STORE=store node ../remote/kho-state.mjs
<span class="tok-comment"># cửa sổ 2</span>
cd ~/iac-lab/phau-thuat/kho
terraform init &amp;&amp; terraform apply -auto-approve</code></pre>
<p>Sau đó thêm <code>logs.tf</code> rồi apply lần nữa, để sổ có hai phiên bản:</p>
<pre><code class="language-text">resource "terraform_data" "logs" {
  input = "labflow-logs"

  provisioner "local-exec" {
    command = "mkdir -p cloud &amp;&amp; touch cloud/&#36;{self.input}.&#36;{self.id}"
  }
}</code></pre>
<p>Liệt kê lịch sử: tên phiên bản, <code>serial</code>, và các dòng có trong sổ.</p>
<pre><code class="language-bash">terraform state list
for f in ../store/labflow-surgery/*.tfstate; do jq -r --arg v "$(basename $f)" '[$v, "serial=&#92;(.serial)", ([.resources[].name] | join(","))] | join("  ")' $f; done</code></pre>
<div class="out">$ terraform state list
terraform_data.backups
terraform_data.logs
terraform_data.uploads
$ for f in ../store/labflow-surgery/*.tfstate; do jq -r --arg v "$(basename $f)" '[$v, "serial=&#92;(.serial)", ([.resources[].name] | join(","))] | join("  ")' $f; done
v001.tfstate  serial=1  backups,uploads
v002.tfstate  serial=2  backups,logs,uploads</div>
<p>Giờ "lỡ tay": gạch hai dòng một lúc.</p>
<pre><code class="language-bash">terraform state rm terraform_data.uploads terraform_data.backups
terraform plan</code></pre>
<div class="out">$ terraform state rm terraform_data.uploads terraform_data.backups
Removed terraform_data.uploads
Removed terraform_data.backups
Successfully removed 2 resource instance(s).
…
Plan: 2 to add, 0 to change, 0 to destroy.</div>
<p>Máy soạn không thấy tệp <code>.backup</code> nào trong thư mục này sau lệnh trên (Terraform 1.5.7, backend http). Đừng trông vào nó khi state ở xa; đường lùi là lịch sử của kho. Chụp bản đang hỏng, xem lịch sử:</p>
<div class="out">$ terraform state pull &gt; hong.tfstate
$ for f in ../store/labflow-surgery/*.tfstate; do jq -r --arg v "$(basename $f)" '[$v, "serial=&#92;(.serial)", ([.resources[].name] | join(","))] | join("  ")' $f; done
v001.tfstate  serial=1  backups,uploads
v002.tfstate  serial=2  backups,logs,uploads
v003.tfstate  serial=3  logs</div>
<p><code>v002</code> là bản tốt cuối cùng. Đẩy thẳng nó lên:</p>
<div class="out">$ cp ../store/labflow-surgery/v002.tfstate tot.tfstate
$ terraform state push tot.tfstate
Failed to write state: cannot import state with serial 2 over newer state with serial 3
[exit 1]</div>
<p>Bị từ chối, và đó là điều tốt: <code>push</code> không cho bản có <code>serial</code> nhỏ hơn đè bản mới hơn, cũng không cho sổ khác <code>lineage</code> đè lên. Cách đúng là chép bản tốt ra tệp mới, đặt <code>serial</code> lớn hơn hiện tại, rồi đẩy:</p>
<div class="out">$ jq '.serial' hong.tfstate
3
$ jq '.serial = 4' tot.tfstate &gt; khoi-phuc.tfstate
$ terraform state push khoi-phuc.tfstate
$ terraform state list
terraform_data.backups
terraform_data.logs
terraform_data.uploads
…
No changes. Your infrastructure matches the configuration.
…</div>
<p><code>No changes</code> mới là lúc ca cứu xong. Xem lại lịch sử, bản hỏng <code>v003</code> vẫn còn làm bằng chứng:</p>
<div class="out">…
v001.tfstate  serial=1  backups,uploads
v002.tfstate  serial=2  backups,logs,uploads
v003.tfstate  serial=3  logs
v004.tfstate  serial=5  backups,logs,uploads</div>
<p>Số <code>serial</code> trong kho lớn hơn số ta đặt: Terraform có thể tăng thêm khi ghi. Đừng dựa vào một con số chính xác. Còn <code>state push -force</code> thì tắt cả hai chốt <code>serial</code> và <code>lineage</code>; tài liệu ghi là không khuyến khích. Bạn sẽ không biết mình vừa đè cái gì.</p>
<p><strong>Ở backend thật, bản cũ lấy từ đâu?</strong> S3 đã bật versioning: liệt kê các phiên bản của tệp state rồi tải đúng bản cần về, ngoài repo. <code>BUCKET</code> và <code>KEY</code> là <code>bucket</code>, <code>key</code> trong khối backend của bạn. <em>Hai lệnh <code>aws</code> dưới đây chưa chạy trong bài.</em></p>
<pre><code class="language-bash">umask 077 &amp;&amp; mkdir -p ~/state-backup   <span class="tok-comment"># tệp state chứa bí mật: chỉ mình bạn đọc được</span>
aws s3api list-object-versions --bucket "$BUCKET" --prefix "$KEY" --query "Versions[?Key=='$KEY'].[VersionId,LastModified,IsLatest]" --output table
aws s3api get-object --bucket "$BUCKET" --key "$KEY" --version-id "$VERSION_ID" ~/state-backup/old.tfstate</code></pre>
<p><code>--prefix</code> khớp mọi object có tên <em>bắt đầu bằng</em> <code>KEY</code>, gồm cả tệp khoá <code>KEY.tflock</code> khi bật <code>use_lockfile</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>). Phần <code>Versions[?Key==…]</code> trong <code>--query</code> chỉ giữ phiên bản có tên đúng bằng <code>KEY</code>. Nháy kép bao ngoài để shell thay <code>$KEY</code> bằng giá trị thật.</p>
<p>Có tệp rồi thì làm như trên: tăng <code>serial</code>, <code>push</code>, <code>plan</code>. R2 thì khác: nó không có bucket versioning (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>), nên bạn <strong>chỉ có những bản tự sao</strong> trước mỗi lần apply hoặc mổ. Nếu định để state của cuongthai.com trên R2, đưa lệnh này vào quy trình ngay từ đầu:</p>
<pre><code class="language-bash">(umask 077; mkdir -p ~/state-backup; terraform state pull &gt; ~/state-backup/before-$(date -u +%Y%m%dT%H%M%SZ).tfstate)</code></pre>
<p>Cặp ngoặc đơn chạy lệnh trong một shell con, nên dán riêng dòng này vào một cửa sổ mới cũng được: nó tự tạo thư mục, tệp mới chỉ mình bạn đọc được, còn <code>umask</code> của shell đang dùng không đổi.</p>

<h3>Khôi phục bản quá cũ: sổ quay lại, nhà thì không</h3>
<p>Lỡ chọn <code>v001</code> (lúc chưa có <code>logs</code>):</p>
<div class="out">$ jq '.serial = 6' ../store/labflow-surgery/v001.tfstate &gt; qua-cu.tfstate
$ terraform state push qua-cu.tfstate
…
  # terraform_data.logs will be created
…
Plan: 1 to add, 0 to change, 0 to destroy.
$ ls cloud | sed 's/&#92;..*//'
labflow-backups
labflow-logs
labflow-uploads</div>
<p><code>labflow-logs</code> <strong>vẫn nằm trong <code>cloud/</code></strong>, nhưng sổ không còn biết nó, nên plan muốn tạo cái nữa. Khôi phục state <strong>không phải rollback</strong> (quay lui) hạ tầng. Nó chỉ làm trí nhớ của Terraform lùi lại.</p>
<p>Sửa bằng cách đẩy lại bản đúng, ở đây là <code>tot.tfstate</code> (chép từ <code>v002</code>). Đẩy thẳng tệp cũ, kể cả <code>khoi-phuc.tfstate</code>, sẽ bị từ chối vì <code>serial</code> của nó nay nhỏ hơn sổ hiện tại. Nên đọc số hiện tại trước, rồi đặt số lớn hơn. Trên máy soạn số đọc được là 7 nên đặt 8; hãy thay bằng số của bạn cộng 1.</p>
<pre><code class="language-bash">terraform state pull | jq .serial                  <span class="tok-comment"># đọc serial hiện tại</span>
jq '.serial = 8' tot.tfstate &gt; dung-lai.tfstate    <span class="tok-comment"># số vừa đọc + 1</span>
terraform state push dung-lai.tfstate
terraform plan                                     <span class="tok-comment"># phải ra "No changes"</span></code></pre>
<div class="out">$ terraform state pull | jq .serial
7
$ jq '.serial = 8' tot.tfstate &gt; dung-lai.tfstate
$ terraform state push dung-lai.tfstate
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>Nếu không có bản nào đủ mới, dùng <code>import</code> cho phần thiếu.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Code (Git)</span><span class="lz-v">Quay lui bằng revert. Không tự đổi state, không tự đổi vật thật.</span></div>
<div class="lz-layer"><span class="lz-k">State (kho có phiên bản)</span><span class="lz-v">Quay lui bằng state push. Chỉ đổi sổ.</span></div>
<div class="lz-layer"><span class="lz-k">Vật thật (DNS, bucket, VPS)</span><span class="lz-v">Chỉ đổi khi apply, hoặc ai đó sửa tay.</span></div>
<div class="lz-layer"><span class="lz-k">Dữ liệu bên trong (tệp, hàng trong CSDL)</span><span class="lz-v">Chỉ cứu được bằng sao lưu dữ liệu. State không chứa tệp của bạn.</span></div>
</div>

<h3>Diễn tập: biến ca cứu thành một script</h3>
<p>Postmortem (tường trình sau sự cố) của GitLab.com về vụ 31/01/2017 cho thấy nhiều cơ chế sao lưu không chạy được như tưởng. Chuyện CSDL, nhưng bài học áp thẳng vào state: <strong>đường khôi phục chưa từng đi thử thì đừng tin</strong>. Lưu script sau thành <code>~/iac-lab/phau-thuat/khoi-phuc-state.sh</code> rồi <code>chmod +x</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cách gọi: khoi-phuc-state.sh TỆP_STATE_TỐT   (đứng trong thư mục cấu hình)
set -euo pipefail
umask 077
good=$1
stamp=$(date -u +%Y%m%dT%H%M%SZ)

# 1. Giữ cả bản đang hỏng: đó là bằng chứng, và là đường quay lại.
terraform state pull &gt;"hong-$stamp.tfstate"

# 2. Từ chối tệp của một "cuốn sổ" khác.
if [ "$(jq -r .lineage "$good")" != "$(jq -r .lineage "hong-$stamp.tfstate")" ]; then
  echo "STOP: lineage differs, this is not the same state" &gt;&amp;2
  exit 1
fi

# 3. Bản đẩy lên phải có serial lớn hơn hiện tại, không thì push bị từ chối.
next=$(($(jq .serial "hong-$stamp.tfstate") + 1))
jq --argjson s "$next" '.serial = $s' "$good" &gt;"khoi-phuc-$stamp.tfstate"
terraform state push "khoi-phuc-$stamp.tfstate"

# 4. Bằng chứng: mã thoát 0 = không đổi gì, 2 = plan còn muốn sửa.
terraform plan -detailed-exitcode -input=false</code></pre>
<p><code>-detailed-exitcode</code> làm <code>plan</code> trả mã 0 khi không đổi gì, 2 khi còn thay đổi, 1 khi lỗi, nên máy tự chấm được. Diễn tập trên state cục bộ: thư mục <code>dien-tap</code> (apply như trên), gạch hai dòng, rồi đưa script tệp <code>.backup</code> mà <code>state rm</code> vừa tạo (thư mục chỉ nên có đúng một tệp như vậy):</p>
<pre><code class="language-bash">terraform state rm terraform_data.uploads terraform_data.backups
../khoi-phuc-state.sh terraform.tfstate.*.backup
ls cloud | wc -l | tr -d " "</code></pre>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…
$ ls cloud | wc -l | tr -d " "
2
# machine time rm -&gt; clean plan: 0.7 s (one run)</div>
<p>Số giây ở dòng cuối là thời gian máy chạy, một lần đo trên máy soạn (macOS arm64). Thứ bạn cần đo khi diễn tập là thời gian <em>của người</em>: từ lúc phát hiện tới lúc plan sạch, gồm cả tìm bản sao ở đâu và xin quyền. Thử đưa cho script một sổ khác:</p>
<div class="out">$ ../khoi-phuc-state.sh la.tfstate
STOP: lineage differs, this is not the same state
[exit 1]</div>
<p>Script có <code>shellcheck</code> sạch. State, bản sao và tệp plan có thể chứa bí mật dạng rõ: <code>umask 077</code> chỉ cho chủ máy đọc tệp mới do script tạo, và diễn tập xong thì xoá bản sao theo quy định của đội. <code>.gitignore</code> phải có đủ ba mẫu như ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>:</p>
<pre><code class="language-text">*.tfstate
*.tfstate.*
*.tfplan</code></pre>
<p>Chỉ <code>*.tfstate</code> là chưa đủ: nó không che <code>terraform.tfstate.&lt;số&gt;.backup</code> (do <code>state mv</code>/<code>rm</code> tạo), cũng không che <code>p.tfplan</code>. Trên repo thật, các bản <code>hong-*</code> và <code>khoi-phuc-*</code> mà script ghi ngay trong thư mục cấu hình còn phải được chuyển ra ngoài repo hoặc xoá, đừng chỉ trông vào <code>.gitignore</code>.</p>

<h3>Cùng việc đó với Cloudflare thật</h3>
<p>Đổi tên một bản ghi DNS và giao bucket R2 cho đội khác (tên miền <code>example.com</code> và IP <code>203.0.113.10</code> là giá trị ví dụ):</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.7"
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

# Tên cũ: resource "cloudflare_dns_record" "www"
resource "cloudflare_dns_record" "web" {
  zone_id = var.zone_id
  name    = "www.example.com"
  type    = "A"
  content = "203.0.113.10"
  ttl     = 1
  proxied = true
}

moved {
  from = cloudflare_dns_record.www
  to   = cloudflare_dns_record.web
}

# Bucket nay thuộc đội khác: quên nó đi, đừng xoá.
removed {
  from = cloudflare_r2_bucket.uploads

  lifecycle {
    destroy = false
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider và không có tài khoản Cloudflare; tệp chỉ qua <code>terraform fmt -check</code>) — trên máy bạn, cần thấy:</strong> chỉ làm khi sổ của zone <em>thử</em> đã có <code>cloudflare_dns_record.www</code> và <code>cloudflare_r2_bucket.uploads</code>, dùng token phạm vi hẹp. Plan phải báo bản ghi "has moved", bucket thôi được quản lý. Đạt khi: <code>0 to destroy</code>.</p></div>

<h3>Góc kẻ xấu: sửa sổ là một cách giấu đồ</h3>
<p>Ai ghi được vào kho state, hoặc merge được code, có thể: thêm <code>removed</code> để một vật rời khỏi tầm quản lý (từ đó plan không còn báo khi nó bị sửa); đẩy một sổ giả để lượt apply sau huỷ nhầm; hoặc <code>state push -force</code> đè mất lịch sử ở kho không có phiên bản. Cách phòng: quyền ghi state chỉ cho pipeline và vài người; kho giữ phiên bản và nhật ký truy cập (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>); PR có <code>removed</code> hoặc <code>destroy</code> phải được người thứ hai đọc.</p>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com hiện là một VPS chạy Docker Compose, deploy bằng script; không có state nào để mổ. "Đổi tên" một service nghĩa là sửa tệp Compose và tự lo phần còn lại bằng tay. Khi đưa DNS và bucket R2 vào Terraform, <code>moved</code> và <code>removed</code> mới thành việc thật: bucket ảnh/video là thứ tuyệt đối không được huỷ vì một lần đổi tên.</p>
<p><strong>Khi nào chưa cần:</strong> tài nguyên thử, dựng lại trong vài phút, không có dữ liệu. Cứ destroy rồi apply lại cho nhanh. <strong>Cần ngay khi:</strong> vật có dữ liệu, có địa chỉ người khác đang trỏ vào, hoặc tạo lại gây gián đoạn.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Refactor đi bằng PR riêng, đính kèm plan có <code>0 to destroy</code>; người review đọc từng dòng "has moved".</li>
<li><code>moved</code>/<code>removed</code> được ưu tiên hơn lệnh tay. <code>state mv</code>/<code>rm</code>/<code>push</code> trên prod thường cần phiếu việc, người thứ hai ngồi cạnh, và bản sao trước khi làm.</li>
<li>Có <strong>runbook</strong> (sổ tay xử lý) cho "state hỏng": bản sao ở đâu, ai có quyền, cách tắt pipeline, tiêu chí xong là plan sạch. Diễn tập định kỳ trên môi trường không phải prod.</li>
<li>Apply từ CI có duyệt, không từ laptop (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a>).</li>
<li>Dự án outsourcing: bạn nhận Terraform người khác viết, tên đặt lộn xộn. Đừng "dọn cho đẹp" khi chưa được giao; đổi tên là đổi địa chỉ ở mọi môi trường của khách.</li>
<li><strong>Tuần đầu intern:</strong> bạn có thể gặp một plan ghi "2 to destroy" trong PR của chính mình. Dừng, đừng apply, hỏi "có phải em đổi địa chỉ không?". Đừng tự chạy lệnh <code>state</code> trên sổ chung.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Đổi tên resource mà không muốn tạo lại thì làm sao?"</strong> Mẫu: thêm khối <code>moved</code> với <code>from</code>/<code>to</code>, chạy plan, kiểm không có destroy. <em>Đào sâu:</em> "Vì sao Terraform muốn xoá dù cấu hình y hệt?" Vì nó nhận diện bằng địa chỉ trong state. <em>Lỗi hay gặp:</em> trả lời "dùng <code>ignore_changes</code>" — cái đó bỏ qua thay đổi thuộc tính, không liên quan địa chỉ.</p>
<p><strong>2. (Fresher → 1 năm) "state rm khác destroy thế nào?"</strong> Mẫu: <code>state rm</code> chỉ gạch khỏi sổ, vật thật còn; destroy xoá vật thật. <em>Đào sâu:</em> "Sau state rm mà chạy plan thì thấy gì?" Nếu khối còn trong code: tạo mới. <em>Lỗi hay gặp:</em> tưởng <code>state rm</code> xoá tài nguyên.</p>
<p><strong>3. (1–2 năm) "moved hay state mv, chọn gì và vì sao?"</strong> Mẫu: <code>moved</code>, vì nằm trong Git, xem được trong plan, áp cho mọi state dùng code đó. <code>state mv</code> cho việc một lần, hoặc chuyển giữa tệp state. <em>Đào sâu:</em> "Khi nào xoá khối moved?" Khi chắc mọi state đã nhận; module chia sẻ thì nên giữ. <em>Lỗi hay gặp:</em> xoá ngay sau lần apply dev.</p>
<p><strong>4. (3+ năm) "State prod mất một nửa số dòng. Bạn làm gì?"</strong> Mẫu: đóng băng apply; chụp bản hỏng; tìm phiên bản tốt gần nhất; so danh sách địa chỉ; khôi phục bằng <code>state push</code> với <code>serial</code> lớn hơn; plan phải sạch; vật tạo sau bản đó thì <code>import</code>; viết tường trình. <em>Đào sâu:</em> "Không có phiên bản nào?" Import lại từng vật. <em>Lỗi hay gặp:</em> chạy apply "để nó tự tạo lại".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm lại trong thư mục mới <code>th</code>: apply hai bucket giả, ghi tên tệp trong <code>cloud/</code>, <code>cp -R . ../th-prod</code>, gom vào module <code>storage</code> với hai khối <code>moved</code>, apply; rồi đổi tên module thành <code>store</code>, thêm khối thứ ba, apply.</li>
<li>Chép <code>main.tf</code>, <code>modules/</code>, <code>moved.tf</code> sang <code>th-prod</code>. Tạm để trong <code>moved.tf</code> duy nhất khối <code>module.storage → module.store</code>, <code>init</code>, đọc plan, đừng apply. Trả đủ ba khối rồi plan lại.</li>
<li>Trong một thư mục mới <code>th-cuu</code>: bấm giờ, <code>state rm</code> cả hai địa chỉ, khôi phục bằng <code>khoi-phuc-state.sh</code>, ghi số phút.</li>
<li>Viết runbook 5–7 dòng của riêng bạn: bản sao ở đâu, lệnh nào, thế nào là xong.</li>
</ol>
<p><strong>Đạt khi:</strong> sau bước 1 mỗi lần apply ghi <code>0 destroyed</code>, <code>state list</code> chỉ còn địa chỉ <code>module.store…</code>, và <code>ls cloud</code> không có tệp mới; bước 2 thấy <code>2 to destroy</code> khi thiếu hai khối cũ và <code>0 to destroy</code> khi đủ ba; bước 3 plan cuối ghi <code>No changes</code> và <code>state list</code> có lại đủ hai địa chỉ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">State surgery (phẫu thuật state)</span><span class="v">Chủ động sửa sổ state mà không đụng vật thật.</span></div>
<div class="kv"><span class="k">moved block (khối dời địa chỉ)</span><span class="v">Khai trong code: vật ở địa chỉ cũ nay mang địa chỉ mới.</span></div>
<div class="kv"><span class="k">removed block (khối bỏ quản lý)</span><span class="v">Từ 1.7: thôi quản một vật, có thể giữ nguyên nó.</span></div>
<div class="kv"><span class="k">dry run (chạy nháp)</span><span class="v">In ra sẽ làm gì mà chưa làm.</span></div>
<div class="kv"><span class="k">state push / pull (đẩy / kéo sổ)</span><span class="v">Ghi đè sổ bằng tệp / in sổ hiện tại.</span></div>
<div class="kv"><span class="k">orphan (vật mồ côi)</span><span class="v">Vật thật còn đó mà không sổ nào ghi.</span></div>
<div class="kv"><span class="k">runbook (sổ tay xử lý)</span><span class="v">Các bước viết sẵn để làm theo khi có sự cố.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Terraform nhận ra vật bằng địa chỉ: đổi địa chỉ mà không khai là huỷ và tạo.</li>
<li><code>moved</code> đi qua review; gõ sai <code>from</code> thì im lặng, nên luôn đọc dòng tổng của plan.</li>
<li>Giữ chuỗi <code>moved</code> cho tới khi mọi state đã nhận.</li>
<li>Bỏ quản lý mà giữ vật: <code>removed</code> với <code>destroy = false</code> (1.7+), hoặc <code>state rm</code> rồi xoá khối.</li>
<li>Khôi phục: chụp bản hỏng, chọn bản tốt, tăng <code>serial</code>, <code>push</code>, và chỉ xong khi plan sạch.</li>
<li>Lùi state không lùi hạ tầng và không cứu dữ liệu.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
<span class="lc-ico">📘</span>
<span class="lc-body"><span class="lc-title">Terraform — Refactor modules</span><span class="lc-sub">Mọi kiểu dùng moved, kể cả module, và vì sao nên giữ khối cũ.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/block/removed" target="_blank" rel="noopener">
<span class="lc-ico">📘</span>
<span class="lc-body"><span class="lc-title">Terraform — removed block</span><span class="lc-sub">Cú pháp, lifecycle destroy và provisioner lúc huỷ.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/state/recover" target="_blank" rel="noopener">
<span class="lc-ico">🛟</span>
<span class="lc-body"><span class="lc-title">Terraform — Recover state</span><span class="lc-sub">Quy trình mở khoá, đọc và ghi lại state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/state/push" target="_blank" rel="noopener">
<span class="lc-ico">⬆️</span>
<span class="lc-body"><span class="lc-title">Terraform — state push</span><span class="lc-sub">Hai chốt lineage và serial, và ý nghĩa của -force.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
<span class="lc-ico">🔥</span>
<span class="lc-body"><span class="lc-title">GitLab.com — postmortem 31/01/2017</span><span class="lc-sub">Vì sao sao lưu chưa diễn tập phục hồi thì chưa đáng tin.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — 🧪 Lab 4: move the state off the laptop, operate on it, rescue it + project milestone 4|||4.5 — 🧪 Lab 4: đưa state rời laptop, phẫu thuật và cứu lại + 🛠 Mốc dự án 4",
      slug: "iac-4-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Gộp cả chương 4 vào một cấu hình đã apply: state từ xa có khoá, rút mật khẩu khỏi state, moved và state rm không tạo lại gì, khôi phục đúng phiên bản, rồi diễn tập trên đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · Chapter 4 lab + Project milestone 4</span>
<h2>The record book lives on one laptop: move it to a shared store, take the password out, operate on it and rescue it without recreating anything</h2>
<p class="lead">You inherit a configuration that is already applied: the state (Terraform’s record of what it manages) sits on one person’s machine, a password is written in it in clear text, and the naming is messy. This lab turns all of chapter 4 into four jobs with an automatic grader. When you finish you can prove that the lock stops a second person, the current state holds no password, the structure changed without recreating anything, and you can rescue the state after an accident.</p>

<h3>Context: the person who holds the record changes teams</h3>
<p>This is an invented situation. The team building LabFlow (a system for booking lab rooms and borrowing equipment) has a staging environment (a test copy that looks like the real one). The author of the infrastructure moves to another team next week. The handover message has three lines:</p>
<blockquote><p>“The state is on my laptop, message me when you need an apply. The database password is passed as a variable so don’t worry, it is marked sensitive. The reports bucket belongs to the data team from now on, don’t delete their stuff.”</p></blockquote>
<p>Everyday picture: the house is built, but the title deed is in one person’s bag, the safe code is written on its cover, and one plot is about to be signed over to a neighbour. Your job is to put the deed in a shared cabinet, tear the safe code off it, and transfer the plot properly. Knocking the house down and rebuilding is not allowed.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State: the S3 backend, locking and drift</a>: state links an address in code to a real resource, it belongs in a remote store with locking and versions, and <code>sensitive</code> only hides on screen. This lab does not teach that again; it makes you do those things on a configuration that is <em>already applied</em>, where a mistake loses things.</p></div>
<table><thead><tr><th>Lesson in chapter 4</th><th>Where the lab uses it</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1 — What state is</a></td><td>Record the IDs before editing; read <code>state list</code> and the <code>serial</code> (write counter)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2 — Remote state and locking</a></td><td>PR 1: <code>init -migrate-state</code>, test the lock, a store that keeps versions</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3 — Securing state</a></td><td>PR 2: pass a reference instead of the secret, count the copies, rotate the password</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4 — State surgery</a></td><td>PR 3: <code>moved</code>, <code>state rm</code>; PR 4: restore from an older version</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Start</span><span class="lz-t">Build and photograph</span><span class="lz-d">Apply the handover, record the IDs of six objects.</span></div>
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">State to a shared store</span><span class="lz-d">With a lock, and the plan still says “No changes”.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Take the password out</span><span class="lz-d">Code keeps only where it lives; act out a rotation.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Move house, hand over</span><span class="lz-d">DNS into a module; reports leaves the record without being destroyed.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">Accident and rescue</span><span class="lz-d">Pick the right version to go back to.</span></div>
<div class="lz-step"><span class="lz-k">Milestone 4</span><span class="lz-t">Your topic</span><span class="lz-d">Remote state, lock, runbook, drill.</span></div>
</div>
<p>A <strong>PR</strong> (pull request, a proposal to merge a change so others see it first) in this lab is one commit plus a three-line note: what changed, what the <code>plan</code> (preview of changes) says, and how to go back.</p>

<h3>The task and the requirements</h3>
<ol>
<li>Apply the handover, and run <code>chup.mjs</code> once before you change anything.</li>
<li>PR 1: the state lives in an <code>http</code> backend (the place that stores state) at <code>http://127.0.0.1:20310/labflow</code>, with locking. The <code>plan</code> must say “No changes” and <code>node thu-khoa.mjs</code> must print <code>PASS</code>.</li>
<li>PR 2: no password value is left in the current state. The code receives the path of the secret file through the variable <code>db_password_file</code>. The old password must be replaced by a new one (the lab only acts this out: write the new value into <code>secrets/db_password</code>).</li>
<li>PR 3: the two DNS records live in <code>module "dns"</code> (source <code>./modules/record</code>, inner resource named <code>this</code>, keys <code>web</code> and <code>api</code>). <code>reports</code> is no longer in the state but is not destroyed. Nothing is recreated.</li>
<li>PR 4: run <code>./tai-nan.sh</code>, then bring the state back so that <code>node cham.mjs</code> prints <code>6/6 checks pass</code>.</li>
<li>Read the plan before every apply. No state file, plan file or secret file goes into Git.</li>
</ol>
<p><strong>Limits:</strong> no cloud, no network. <code>terraform_data</code> is a built-in resource that only records values in state; here it plays the database, the buckets (file containers) and the DNS records. So “not destroyed” is checked through the IDs in the state, not by looking at a real bucket. <code>labflow.example</code> and <code>203.0.113.20</code> are a name and address reserved for documentation. The lab passwords are fake strings.</p>

<h3>Setup</h3>
<p>You need the lab from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, plus Node 22 or later and <code>jq</code> (a JSON reader). On Windows, work inside WSL2 (Linux running inside Windows). The outputs below come from macOS arm64 with this Terraform version; your IDs, times and some line order will differ.</p>
<div class="out">$ terraform version
Terraform v1.5.7
on darwin_arm64</div>
<pre><code class="language-bash">mkdir -p iac-lab/lab4/app iac-lab/lab4/secrets &amp;&amp; cd iac-lab/lab4</code></pre>
<p>The folder tree once everything is in place:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">lab4/app/</span><span class="lz-v">The Terraform configuration. This is your “repository”.</span></div>
<div class="lz-layer"><span class="lz-k">lab4/secrets/</span><span class="lz-v">The fake password file. Outside the repository, playing the secret manager.</span></div>
<div class="lz-layer"><span class="lz-k">lab4/store/</span><span class="lz-v">The generated state store: each write adds a file <code>v001</code>, <code>v002</code>… and never overwrites.</span></div>
<div class="lz-layer"><span class="lz-k">lab4/*.mjs, *.sh</span><span class="lz-v">Store server, graders, accident and recovery scripts.</span></div>
</div>
<p>Copy <code>kho-state.mjs</code> (a tiny state store server) from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a> into <code>lab4/</code>, then run it in a separate terminal window on port 20310:</p>
<pre><code class="language-bash">cd iac-lab/lab4 &amp;&amp; PORT=20310 node kho-state.mjs</code></pre>
<p>The store listens on your machine only, has no password, and stops by itself after 30 minutes. If it stops, run the command again; the versions in <code>store/</code> are still there. Create <code>app/.gitignore</code> (the list of files Git ignores):</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan</code></pre>
<p>PR 4 will need a recovery script, so fetch it now. Copy <code>khoi-phuc-state.sh</code> from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a> (there you saved it in <code>~/iac-lab/phau-thuat/</code>) into <code>lab4/</code> and make it executable. If you have not done lesson 4.4, open it, save the script straight into <code>lab4/</code> and run only the <code>chmod</code> command.</p>
<pre><code class="language-bash"># you are in lab4/
cp ~/iac-lab/phau-thuat/khoi-phuc-state.sh .
chmod +x khoi-phuc-state.sh      # skip this and you get "permission denied"</code></pre>

<h3>Starter code: the handover</h3>
<p>Save it as <code>app/main.tf</code> and keep every odd-looking part:</p>
<pre><code class="language-text"># LabFlow staging. Works on one laptop. Do not lose that laptop.
variable "db_password" {
  type      = string
  sensitive = true
}

resource "terraform_data" "db" {
  input = {
    name     = "labflow-db"
    password = var.db_password
  }
}

resource "terraform_data" "media" {
  input = "labflow-media"
}

resource "terraform_data" "reports" {
  input = "labflow-reports"
}

resource "terraform_data" "dns_web" {
  input = { fqdn = "labflow.example", content = "203.0.113.20" }
}

resource "terraform_data" "dns_api" {
  input = { fqdn = "api.labflow.example", content = "203.0.113.20" }
}

resource "terraform_data" "app" {
  input = {
    name   = "labflow-web"
    bucket = terraform_data.media.output
    db_url = "postgres://labflow:&#36;{var.db_password}@db.internal:5432/labflow"
  }
}</code></pre>
<pre><code class="language-bash">export TF_VAR_db_password='lab4-old-Passw0rd-01'   # fake value for the lab
terraform -chdir=app init
terraform -chdir=app apply          # read the plan, type yes</code></pre>
<p><code>-chdir=app</code> means “act as if you were inside the app folder”. The end of the output:</p>
<div class="out">…
Plan: 6 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 6 added, 0 changed, 0 destroyed.</div>

<h3>The graders you are given: photograph, grade, test the lock, list versions</h3>
<p>You do not have to write these files. Put them all in <code>lab4/</code>. <code>chup.mjs</code> records the ID of every object <em>before</em> you change anything. It is your evidence later for whether something was recreated.</p>
<pre><code class="language-javascript">// Remember which real objects exist today. Run once, before changing anything.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const state = JSON.parse(execFileSync('terraform', ['-chdir=app', 'state', 'pull'], { encoding: 'utf8' }));
const ids = {};
for (const r of state.resources) {
  for (const i of r.instances) ids[&#96;&#36;{r.type}.&#36;{r.name}&#96;] = i.attributes.id;
}
fs.writeFileSync('ids-goc.json', &#96;&#36;{JSON.stringify(ids, null, 2)}&#92;n&#96;);
console.log(&#96;saved &#36;{Object.keys(ids).length} ids to ids-goc.json&#96;);</code></pre>
<p><code>cham.mjs</code> grades six checks. It recognises a password by the string <code>Passw0rd</code>, so keep that string in every fake password of this lab.</p>
<pre><code class="language-javascript">// Grader for lab 4. Usage (from the lab4 folder): node cham.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const tf = (...args) =&gt; spawnSync('terraform', ['-chdir=app', ...args, '-no-color'], { encoding: 'utf8' });
const pulled = spawnSync('terraform', ['-chdir=app', 'state', 'pull'], { encoding: 'utf8' }).stdout;
const list = tf('state', 'list').stdout.trim().split('&#92;n').sort();
const state = JSON.parse(pulled);
const now = state.resources.flatMap((r) =&gt; r.instances.map((i) =&gt; i.attributes.id)).sort();
const before = JSON.parse(fs.readFileSync('ids-goc.json', 'utf8'));
const kept = Object.entries(before)
  .filter(([address]) =&gt; address !== 'terraform_data.reports')
  .map(([, id]) =&gt; id)
  .sort();

const meta = 'app/.terraform/terraform.tfstate'; // where init records the backend
const backend = fs.existsSync(meta) ? JSON.parse(fs.readFileSync(meta, 'utf8')).backend : undefined;

const wanted = [
  'module.dns["api"].terraform_data.this',
  'module.dns["web"].terraform_data.this',
  'terraform_data.app',
  'terraform_data.db',
  'terraform_data.media',
];

const checks = [
  ['remote backend with a lock', Boolean(backend?.config?.lock_address)],
  ['no password in the current state', !pulled.includes('Passw0rd')],
  ['exactly the five wanted addresses', JSON.stringify(list) === JSON.stringify(wanted)],
  ['same ids as before: nothing recreated', JSON.stringify(now) === JSON.stringify(kept)],
  ['reports is no longer managed here', !list.includes('terraform_data.reports')],
  ['plan is clean (exit code 0)', tf('plan', '-detailed-exitcode', '-input=false').status === 0],
];
for (const [name, ok] of checks) console.log(&#96;&#36;{ok ? 'ok ' : 'BAD'} &#36;{name}&#96;);
const passed = checks.filter(([, ok]) =&gt; ok).length;
console.log(&#96;&#36;{passed}/&#36;{checks.length} checks pass&#96;);
process.exitCode = passed === checks.length ? 0 : 1;</code></pre>
<p><code>thu-khoa.mjs</code> plays a teammate who holds the lock (the “work in progress, do not enter” sign), then checks that your plan is refused:</p>
<pre><code class="language-javascript">// Pretend a teammate holds the lock, then check that your plan is refused.
import { spawnSync } from 'node:child_process';

const url = 'http://127.0.0.1:20310/labflow';
const info = { ID: 'teammate-0001', Operation: 'OperationTypeApply', Who: 'binh@laptop' };
const got = await fetch(url, { method: 'LOCK', body: JSON.stringify(info) });
if (got.status !== 200) {
  console.log(&#96;someone already holds the lock (HTTP &#36;{got.status}); not testing&#96;);
  process.exit(1);
}
try {
  const r = spawnSync('terraform', ['-chdir=app', 'plan', '-input=false', '-no-color'], { encoding: 'utf8' });
  const refused = r.status !== 0 &amp;&amp; r.stderr.includes('Error acquiring the state lock');
  console.log(refused ? 'PASS: plan was refused while the lock is held' : 'FAIL: plan ran anyway');
  process.exitCode = refused ? 0 : 1;
} finally {
  await fetch(url, { method: 'UNLOCK', body: JSON.stringify(info) });
}</code></pre>
<p><code>ban.mjs</code> prints a table of the versions in the store: how many objects each one has, whether it still holds a password, and whether it still lists <code>reports</code>:</p>
<pre><code class="language-javascript">// List every state version kept by the lab store.
import fs from 'node:fs';

const dir = 'store/labflow';
console.log('file          serial  objects  password  reports');
for (const f of fs.readdirSync(dir).filter((n) =&gt; n.endsWith('.tfstate')).sort()) {
  const text = fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8');
  const s = JSON.parse(text);
  const objects = s.resources.reduce((n, r) =&gt; n + r.instances.length, 0);
  const has = (word) =&gt; (text.includes(word) ? 'YES' : 'no');
  console.log(
    &#96;&#36;{f.padEnd(14)}&#36;{String(s.serial).padEnd(8)}&#36;{String(objects).padEnd(9)}&#36;{has('Passw0rd').padEnd(10)}&#36;{has('labflow-reports')}&#96;,
  );
}</code></pre>
<p><code>tai-nan.sh</code> is used in PR 4. After saving it, run <code>chmod +x tai-nan.sh</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# The "accident" of PR 4: a teammate forgets two objects. Run from lab4.
set -euo pipefail
terraform -chdir=app state rm 'module.dns["api"].terraform_data.this'
terraform -chdir=app state rm terraform_data.db</code></pre>
<p>Now photograph the current situation and grade it:</p>
<pre><code class="language-bash">grep -c Passw0rd app/terraform.tfstate    # count the lines holding a password
node chup.mjs
node cham.mjs</code></pre>
<div class="out">$ grep -c Passw0rd app/terraform.tfstate
4
$ node chup.mjs
saved 6 ids to ids-goc.json
$ node cham.mjs
BAD remote backend with a lock
BAD no password in the current state
BAD exactly the five wanted addresses
BAD same ids as before: nothing recreated
BAD reports is no longer managed here
ok  plan is clean (exit code 0)
1/6 checks pass
[exit 1]</div>
<p>Four lines of the record hold the password although the variable is <code>sensitive</code>. The only <code>ok</code> is “plan is clean”: a configuration can change nothing and still be wrong in many places.</p>
<div class="callout warn"><p>Run <code>chup.mjs</code> <strong>once only</strong>. If you run it again after accidentally recreating an object, the photograph records the new ID and the grader no longer knows what was lost. Commit the starting point: <code>cd app &amp;&amp; git init -b main &amp;&amp; git add -A &amp;&amp; git commit -m starter &amp;&amp; cd ..</code>.</p></div>

<h3>PR 1 — the record leaves the laptop for a store with a lock</h3>
<p>Write <code>app/backend.tf</code>: an <code>http</code> backend with all three addresses (read, take the lock, release the lock). Before running anything, copy the state outside the repository: <code>terraform -chdir=app state pull &gt; truoc-chuyen.tfstate</code>. If you add the backend block and plan straight away, Terraform refuses:</p>
<div class="out">…
Error: Backend initialization required, please run "terraform init"
…</div>
<p>The move has to be deliberate:</p>
<pre><code class="language-bash">terraform -chdir=app init -migrate-state      # read the question before answering yes</code></pre>
<p>The authoring machine added <code>-force-copy</code> to skip typing the answer. After the move, check three things (commands run inside <code>app/</code>):</p>
<div class="out">$ wc -c terraform.tfstate
0 terraform.tfstate
$ grep -c Passw0rd terraform.tfstate.backup
4
$ terraform plan
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>The local state file is now 0 bytes, but <code>terraform.tfstate.backup</code> <strong>still holds the password</strong> on your machine. Write it down as a debt to settle at the end. Then test the lock:</p>
<div class="out">$ node thu-khoa.mjs
PASS: plan was refused while the lock is held</div>
<p>Commit: <code>git -C app add -A &amp;&amp; git -C app commit -m "PR 1: remote state with locking"</code>. Delete <code>truoc-chuyen.tfstate</code> once you are sure the plan is clean.</p>

<h3>PR 2 — the code keeps the location, not the password</h3>
<p>Requirements: remove the variable <code>db_password</code>. Add the variable <code>db_password_file</code> (string, default <code>/run/secrets/db_password</code>, where Docker Compose mounts a secret file inside a container). <code>db</code> keeps <code>name</code> and receives <code>password_file</code>. <code>app</code> gets a <code>db_url</code> without a password plus <code>db_password_file</code>. Remember <code>unset TF_VAR_db_password</code>. Then plan:</p>
<div class="out">…
  # terraform_data.db will be updated in-place
  ~ resource "terraform_data" "db" {
        id     = "7a0d5c76-7ebe-fbfd-83bc-38ca2f7b4946"
      ~ input  = {
            name          = "labflow-db"
          - password      = (sensitive value)
          + password_file = "/run/secrets/db_password"
        }
      ~ output = {
          - name     = "labflow-db"
          - password = "lab4-old-Passw0rd-01"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 2 to change, 0 to destroy.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting “(sensitive value)” and pasting the whole plan into the PR.</strong> Look at the output above: the line <code>password = (sensitive value)</code> is hidden, while a few lines below, inside <code>output</code>, <code>lab4-old-Passw0rd-01</code> is printed verbatim. In this run (Terraform 1.5.7) the <code>output</code> attribute of <code>terraform_data</code> did not carry the sensitive mark of the value that went in. Avoid it: treat a plan as confidential, read all of it before pasting it anywhere, and best of all keep secrets out of Terraform.</p></div>
<p><code>~</code> (update in place) and no destroy line: the IDs stay.</p>
<p>Before you apply, be clear about who reads which file. The lab has two paths that look alike but are <strong>not connected</strong>:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Terraform, state</span><span class="lz-v">Stores only the <em>text</em> <code>/run/secrets/db_password</code>. Terraform does not open or read a file at that path.</span></div>
<div class="lz-layer"><span class="lz-k">lab4/secrets/db_password</span><span class="lz-v">Plays the copy of the password held in a secret manager. Nothing in the lab reads this file.</span></div>
<div class="lz-layer"><span class="lz-k">In real life</span><span class="lz-v">The secret manager or the deploy tool mounts that value into the container at <code>/run/secrets/db_password</code>, and the <em>application</em> reads it while running.</span></div>
</div>
<p>For example, whatever you write into <code>secrets/db_password</code>, <code>plan</code> will not notice. So the <code>apply</code> below <strong>does not take the new password from the file and rotates nothing</strong>; it only removes the password from state. The <code>printf</code> line plays the rotation step (replace the value with a new one and make the old one useless):</p>
<pre><code class="language-bash">printf 'lab4-new-Passw0rd-02&#92;n' &gt; secrets/db_password &amp;&amp; chmod 600 secrets/db_password   # acts out the rotation
terraform -chdir=app apply                              # removes the password from state
terraform -chdir=app state pull | grep -c Passw0rd
node ban.mjs</code></pre>
<p>In real life, rotating means changing the password in the database itself (for example PostgreSQL’s <code>ALTER ROLE … PASSWORD</code>), updating the secret manager and restarting the application. The lab has no database, so it only writes the file.</p>
<div class="out">…
Apply complete! Resources: 0 added, 2 changed, 0 destroyed.
$ terraform -chdir=app state pull | grep -c Passw0rd
0
[exit 1]
$ node ban.mjs
file          serial  objects  password  reports
v001.tfstate  1       6        YES       YES
v002.tfstate  2       6        no        YES</div>
<p>(<code>grep -c</code> prints <code>0</code> and exits with code 1 when it finds nothing, which is the good result.) Read the table: the current version <code>v002</code> is clean, but <code>v001</code> still says <strong>YES</strong>. A store with versions is your way back and also the place where the old password lives on. That is why, on a real system, rotation is mandatory, not cosmetic. Commit PR 2.</p>
<p><code>file()</code> is no substitute for this step: reading a file with <code>file()</code> and assigning it to a resource puts the value back into state, as <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a> showed.</p>

<h3>PR 3 — move DNS into a module, hand over the reports bucket</h3>
<p>Write a module (a reusable group of configuration) <code>modules/record</code> that takes <code>fqdn</code> (full domain name) and <code>content</code>; call it with <code>for_each</code>; delete the three blocks <code>dns_web</code>, <code>dns_api</code> and <code>reports</code>. Run <code>init</code> (there is a new module) and then <code>plan</code>, <strong>do not apply</strong>:</p>
<div class="out">…
Plan: 2 to add, 0 to change, 3 to destroy.</div>
<p>Terraform identifies an object by its address (the object’s full name in the state), so “moving” becomes “destroy the old one, create a new one”. Add <code>moved</code> blocks (a declaration that the object at the old address now has the new address) and plan again:</p>
<div class="out">…
  # terraform_data.reports will be destroyed
  # (because terraform_data.reports is not in configuration)
…
  # terraform_data.dns_api has moved to module.dns["api"].terraform_data.this
…
Plan: 0 to add, 0 to change, 1 to destroy.</div>
<p>Exactly one destroy line is left, and it is the other team’s bucket. Terraform 1.5.7 has no <code>removed</code> block, so use <code>state rm</code> (cross one line out of the record without touching the real object). Always rehearse with <code>-dry-run</code> first:</p>
<div class="out">$ terraform state rm -dry-run terraform_data.reports
Would remove terraform_data.reports
$ terraform state rm terraform_data.reports
Removed terraform_data.reports
Successfully removed 1 resource instance(s).
$ terraform plan
…
Plan: 0 to add, 0 to change, 0 to destroy.</div>
<pre><code class="language-bash">terraform -chdir=app apply        # only writes the new addresses into state
terraform -chdir=app state list
node cham.mjs</code></pre>
<div class="out">Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.app
terraform_data.db
terraform_data.media
module.dns["api"].terraform_data.this
module.dns["web"].terraform_data.this
$ node cham.mjs
ok  remote backend with a lock
ok  no password in the current state
ok  exactly the five wanted addresses
ok  same ids as before: nothing recreated
ok  reports is no longer managed here
ok  plan is clean (exit code 0)
6/6 checks pass</div>
<p>Commit PR 3. Write in the PR description: “ran <code>state rm terraform_data.reports</code>, the data team must import it into their state”. <code>state rm</code> is not recorded in Git, so if you do not write it down nobody knows it happened.</p>

<h3>PR 4 — the accident: two lines crossed out of the record</h3>
<p>A teammate “tidies the state” and removes the wrong things. Mistyping an operations command is not only a beginner’s problem: the Amazon S3 us-east-1 outage of February 2017 started from a command entered with a wrong parameter (see AWS’s own report at the end). The general defences are a rehearsal run, a second person, and a way back that has been tried.</p>
<div class="out">$ ./tai-nan.sh
Removed module.dns["api"].terraform_data.this
Successfully removed 1 resource instance(s).
…
Removed terraform_data.db
…
$ terraform plan
…
Plan: 2 to add, 0 to change, 0 to destroy.</div>
<p>“2 to add” looks gentler than “destroy”, but on a real cloud it means creating an extra empty database next to the one that holds your data. <strong>Do not apply.</strong> See what the store has:</p>
<div class="out">$ node ban.mjs
file          serial  objects  password  reports
v001.tfstate  1       6        YES       YES
v002.tfstate  2       6        no        YES
v003.tfstate  3       5        no        no
v004.tfstate  4       5        no        no
v005.tfstate  5       4        no        no
v006.tfstate  6       3        no        no</div>
<p>Which one? The “fullest” is <code>v001</code> with 6 objects. The authoring machine tried exactly that wrong choice with the recovery script from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>, just so you can see it:</p>
<div class="out">$ ../khoi-phuc-state.sh ../store/labflow/v001.tfstate
…
  # terraform_data.reports will be destroyed
  # (because terraform_data.reports is not in configuration)
…
Plan: 0 to add, 2 to change, 1 to destroy.
…
[exit 2]</div>
<p>The too-old version brings <code>reports</code> <em>back</em> into the state while the code no longer has that block, so the plan wants to <strong>destroy the other team’s bucket</strong>. It also drags the old password into the current version. Luckily this was only a plan, not an apply. Exit code 2 from <code>plan -detailed-exitcode</code> means “there are still changes”, so the recovery is not finished. Your remaining job: pick the right version and get back to <code>6/6</code>. On your machine you do not need to try the wrong one, just choose well.</p>
<p>About the safety gates: <code>state push</code> refuses a file whose <code>serial</code> is lower than the current one. The lesson 4.4 script raises that number for you. It also refuses a different <code>lineage</code> (the identity of the record). Neither gate knows whether the content you chose is right.</p>

<h3>Hints — read one level at a time</h3>
<p>Work on your own for at least 30 minutes. Read level 1 only when stuck, and go further only if still stuck.</p>
<h4>Level 1 — where to think</h4>
<ul>
<li>PR 1: which arguments of the <code>http</code> backend are for read/write, for taking the lock and for releasing it? What if the lock argument is missing?</li>
<li>PR 2: the application needs the password <em>value</em>; what is the only thing Terraform needs to know?</li>
<li>PR 3: which object changes address and which changes owner? Those are two different tools.</li>
<li>PR 4: the right version is the <em>newest</em> one that still matches today’s code, not the one with the most objects.</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li>PR 1: <code>address</code>, <code>lock_address</code> and <code>unlock_address</code> all point to one URL.</li>
<li>PR 3: a <code>moved</code> target looks like <code>module.dns["web"].terraform_data.this</code>.</li>
<li>PR 4: the good version is the one just before the first write of the accident. <code>tai-nan.sh</code> runs two commands, and each writes one version.</li>
</ul>
<h4>Level 3 — almost the answer</h4>
<ul>
<li>PR 4: the table has two versions with 5 objects. Open both with <code>jq -c '.resources[] | [.module, .name]' store/labflow/v003.tfstate</code> (then the other one) and see which has the new addresses.</li>
<li>Run the script from inside <code>app/</code>; the path to a version starts with <code>../store/labflow/</code>.</li>
</ul>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead><tbody>
<tr><td>State in a remote store, the lock blocks</td><td><code>thu-khoa.mjs</code> prints PASS; the PR 1 note shows “No changes”</td><td>2</td></tr>
<tr><td>No password in the current state, and it was rotated</td><td>Line 2 of <code>cham.mjs</code>; <code>secrets/db_password</code> holds the new value</td><td>2</td></tr>
<tr><td>Refactor recreates nothing, reports is not destroyed</td><td>Lines 3–5 of <code>cham.mjs</code></td><td>2</td></tr>
<tr><td>Right version restored, and you can explain why not <code>v001</code> or <code>v003</code></td><td>Final plan clean + spoken answer</td><td>2</td></tr>
<tr><td>You list every place that still holds a password and deal with each</td><td>The list in your notes</td><td>1</td></tr>
<tr><td>A 5–10 line runbook (written incident procedure)</td><td>Someone else can read and follow it</td><td>1</td></tr>
</tbody></table>
<p>8 points or more passes. Committing a state file, a plan file or a real password means redoing that part, whatever the total.</p>

<h3>How companies do it</h3>
<ul>
<li>Moving a backend is a ticketed change: the team stops applying, copies the state, moves it, everyone runs <code>init</code> again, and work reopens only on a clean plan.</li>
<li>Every infrastructure change goes through a PR with the plan attached and a reviewer. A plan can contain secrets, so wherever it is posted must also limit who can read it.</li>
<li><code>state rm</code> and <code>state push</code> on prod (the live environment) usually need two people and a record. <code>moved</code> and <code>removed</code> blocks are preferred because they go through review.</li>
<li>Applies run from CI (an automation machine) with an approver, not from a laptop (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a> will teach this).</li>
<li>Outsourcing projects (work done for a client): you often take over Terraform someone else wrote. Ask first: where is the state, who can read it, does it keep versions, who do I call for a stuck lock.</li>
<li>Your first intern week: most likely you may only read plans and the state of the dev environment. If you see “to add” or “to destroy” and cannot explain it, stop and ask; do not apply.</li>
</ul>
<h3>What about cuongthai.com, and when you do not need this yet</h3>
<p>cuongthai.com is one VPS running Docker Compose behind Cloudflare, deployed with a script, with secrets in a <code>.env</code> file on the VPS. There is no state to store there yet. If DNS and the R2 buckets (Cloudflare’s object storage) moved into Terraform, this lab would be the first-day to-do list: a separate remote store, a narrow token, and never turning the contents of <code>.env</code> into Terraform variables. You do not need it yet when there are a few records that almost never change and one person edits them: the dashboard plus a notes file is enough.</p>
<div class="note-ct"><p>“Record the IDs before you edit” is the same idea as a real lesson cuongthai.com learned on 23/09/2026: the deploy script pushed <code>HEAD</code> <em>as it was at push time</em> instead of the commit that was deployed, and 26 undeployed commits reached GitHub; the fix was to pin the commit ID at the very start. Before doing something dangerous, record where you started.</p></div>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) “The project keeps its state on one person’s machine. How would you move it to a shared store?”</strong><br>Model answer: “Agree with the team to stop applying, back up the state, write the backend block, run <code>init -migrate-state</code>, check the plan says No changes, test the lock, then deal with the <code>.backup</code> file left on the machine.” Follow-up: “Why is ‘to add’ a bad sign?” — Terraform is reading an empty record. Common mistake: running <code>init -reconfigure</code> and applying, which skips copying the old state.</p>
<p><strong>2. (Fresher → 1 year) “You removed the password from the code and the current state is clean. Done?”</strong><br>Model answer: “No. Old state versions, backup files, plan files, Git history and CI logs may still have it. Rotate the password.” Follow-up: “Can we just delete all old versions?” — you lose your way back and cannot be sure you counted every copy; only rotation makes the old value useless. Common mistake: “adding <code>sensitive = true</code> fixes it”.</p>
<p><strong>3. (1–2 years) “The state is broken. There are eight versions. Which do you pick?”</strong><br>Model answer: “Freeze applies, capture the broken one, find the newest version from before the incident, compare its addresses with the code, push it back, and require a clean plan.” Follow-up: “What is the danger of a much older one?” — it brings back objects that were handed over and the plan may want to destroy them; objects created after it become orphans (real but in no record). Common mistake: picking the version with the most resources.</p>
<p><strong>4. (3+ years) “How would you set up a state surgery procedure for a team?”</strong><br>Model answer: “Prefer declarations in code; manual commands need a ticket, two people, a backup first, a dry run, and a clean plan as the definition of done; the store keeps versions and access logs; recovery is rehearsed regularly.” Follow-up: “Does the lock help when two people do two jobs one after the other?” — no, a lock only queues. Common mistake: reaching for <code>-force</code> when refused.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>PR 1, <code>app/backend.tf</code>:</p>
<pre><code class="language-text">terraform {
  backend "http" {
    address        = "http://127.0.0.1:20310/labflow"
    lock_address   = "http://127.0.0.1:20310/labflow"
    unlock_address = "http://127.0.0.1:20310/labflow"
  }
}</code></pre>
<p>PR 2, <code>app/main.tf</code>:</p>
<pre><code class="language-text"># The code carries WHERE the password is, never the password itself.
variable "db_password_file" {
  type    = string
  default = "/run/secrets/db_password"
}

resource "terraform_data" "db" {
  input = {
    name          = "labflow-db"
    password_file = var.db_password_file
  }
}

resource "terraform_data" "media" {
  input = "labflow-media"
}

resource "terraform_data" "reports" {
  input = "labflow-reports"
}

resource "terraform_data" "dns_web" {
  input = { fqdn = "labflow.example", content = "203.0.113.20" }
}

resource "terraform_data" "dns_api" {
  input = { fqdn = "api.labflow.example", content = "203.0.113.20" }
}

resource "terraform_data" "app" {
  input = {
    name             = "labflow-web"
    bucket           = terraform_data.media.output
    db_url           = "postgres://labflow@db.internal:5432/labflow"
    db_password_file = var.db_password_file
  }
}</code></pre>
<p>PR 3: the final <code>app/main.tf</code>, <code>app/modules/record/main.tf</code>, then <code>app/moved.tf</code>:</p>
<pre><code class="language-text"># The code carries WHERE the password is, never the password itself.
variable "db_password_file" {
  type    = string
  default = "/run/secrets/db_password"
}

resource "terraform_data" "db" {
  input = {
    name          = "labflow-db"
    password_file = var.db_password_file
  }
}

resource "terraform_data" "media" {
  input = "labflow-media"
}

module "dns" {
  source   = "./modules/record"
  for_each = { web = "labflow.example", api = "api.labflow.example" }

  fqdn    = each.value
  content = "203.0.113.20"
}

resource "terraform_data" "app" {
  input = {
    name             = "labflow-web"
    bucket           = terraform_data.media.output
    db_url           = "postgres://labflow@db.internal:5432/labflow"
    db_password_file = var.db_password_file
  }
}</code></pre>
<pre><code class="language-text">variable "fqdn" {
  type = string
}

variable "content" {
  type = string
}

resource "terraform_data" "this" {
  input = { fqdn = var.fqdn, content = var.content }
}</code></pre>
<pre><code class="language-text">moved {
  from = terraform_data.dns_web
  to   = module.dns["web"].terraform_data.this
}

moved {
  from = terraform_data.dns_api
  to   = module.dns["api"].terraform_data.this
}</code></pre>
<p>From Terraform 1.7, instead of the <code>state rm</code> command you declare it in code, so that giving up management is reviewed too:</p>
<pre><code class="language-text"># Needs Terraform 1.7 or later.
removed {
  from = terraform_data.reports

  lifecycle {
    destroy = false
  }
}</code></pre>
<p>(This block is not run in the lesson — the authoring machine has 1.5.7; the file only passed <code>terraform fmt -check</code>.)</p>
<p>PR 4: the right version is <code>v004</code>, the newest before the accident (if you ran extra applies your numbers differ, so choose by content). <code>v005</code> and <code>v006</code> are the two removals. <code>v003</code> also has 5 objects but was written while the DNS addresses still had the old names. The whole chain of versions on the authoring machine before the accident:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">v1</span><div class="lz-nbody"><div class="lz-ntitle">Moved to the store</div><div class="lz-nsub">6 objects, password present, reports present.</div></div></div>
<div class="lz-node"><span class="lz-badge">v2</span><div class="lz-nbody"><div class="lz-ntitle">After PR 2</div><div class="lz-nsub">6 objects, no password.</div></div></div>
<div class="lz-node"><span class="lz-badge">v3</span><div class="lz-nbody"><div class="lz-ntitle">After state rm</div><div class="lz-nsub">5 objects, but the DNS addresses are still the old ones.</div></div></div>
<div class="lz-node"><span class="lz-badge">v4</span><div class="lz-nbody"><div class="lz-ntitle">After the PR 3 apply</div><div class="lz-nsub">5 objects, new addresses. The last good version before the accident.</div></div></div>
</div>
<p>Run the script (copied into <code>lab4/</code> during Setup):</p>
<pre><code class="language-bash">cd app
../khoi-phuc-state.sh ../store/labflow/v004.tfstate
cd .. &amp;&amp; node cham.mjs &amp;&amp; node ban.mjs</code></pre>
<p>On the authoring machine this step ran after the wrong attempt with <code>v001</code>, so its table also has <code>v007</code>. Yours will have one row fewer, and the serial on the last row will differ too.</p>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…
$ node cham.mjs
ok  remote backend with a lock
ok  no password in the current state
ok  exactly the five wanted addresses
ok  same ids as before: nothing recreated
ok  reports is no longer managed here
ok  plan is clean (exit code 0)
6/6 checks pass
$ node thu-khoa.mjs
PASS: plan was refused while the lock is held
$ node ban.mjs
file          serial  objects  password  reports
v001.tfstate  1       6        YES       YES
v002.tfstate  2       6        no        YES
v003.tfstate  3       5        no        no
v004.tfstate  4       5        no        no
v005.tfstate  5       4        no        no
v006.tfstate  6       3        no        no
v007.tfstate  8       6        YES       YES
v008.tfstate  10      5        no        no</div>
<p><strong>What if you pick <code>v003</code>?</strong> It is nothing like <code>v001</code>: it asks to destroy nothing. The authoring machine tried it on a copy of the lab, with the final code:</p>
<div class="out">$ ../khoi-phuc-state.sh ../store/labflow/v003.tfstate
…
  # terraform_data.dns_api has moved to module.dns["api"].terraform_data.this
…
  # terraform_data.dns_web has moved to module.dns["web"].terraform_data.this
…
Plan: 0 to add, 0 to change, 0 to destroy.
[exit 2]
$ node cham.mjs
ok  remote backend with a lock
ok  no password in the current state
BAD exactly the five wanted addresses
ok  same ids as before: nothing recreated
ok  reports is no longer managed here
BAD plan is clean (exit code 0)
4/6 checks pass</div>
<p><code>v003</code> loses and destroys nothing, and the <code>moved</code> blocks will move the addresses again at the next apply. But the script exits with code 2, <code>cham.mjs</code> still shows <code>BAD</code> until you apply (after applying, the authoring machine got <code>6/6</code>), and it is not the newest version before the incident.</p>
<p>Finally, settle the debt: where does a password still live?</p>
<div class="out">$ grep -rl Passw0rd app store secrets | sort
app/hong-20261208T140150Z.tfstate
app/khoi-phuc-20261208T140148Z.tfstate
app/terraform.tfstate.backup
secrets/db_password
store/labflow/v001.tfstate
store/labflow/v007.tfstate</div>
<p><code>secrets/db_password</code> is where it is <em>allowed</em> to live (the new value). <code>app/terraform.tfstate.backup</code>: delete it. The <code>hong-*</code> and <code>khoi-phuc-*</code> files in the list are traces of the wrong attempt with <code>v001</code>; if you did not try it, your grep will not show them, but the script still writes state files named that way, so clean them up when done. <code>v001</code> (and <code>v007</code> from the wrong attempt) sit in the store history: keeping or purging them is a team policy, but the old password inside must already be useless. That is why a real system must really rotate; in the lab, writing the file in PR 2 only acts that out.</p>
<p>That list is <strong>incomplete</strong>, because <code>grep</code> only looks at the three folders <code>app</code>, <code>store</code> and <code>secrets</code>. There are four more places:</p>
<table><thead><tr><th>Where a password remains</th><th>Why it is there</th><th>What to do</th></tr></thead><tbody>
<tr><td>Shell history (<code>~/.zsh_history</code>, <code>~/.bash_history</code>)</td><td>The lesson had you type <code>export TF_VAR_db_password='…'</code> (old password) and <code>printf '…'</code> (new password)</td><td>Close the windows you typed in so the history is written to the file, then open the file in an editor and delete those lines</td></tr>
<tr><td><code>lab4/truoc-chuyen.tfstate</code></td><td>The state copy taken before PR 1, with the old password</td><td>If still there, <code>rm truoc-chuyen.tfstate</code></td></tr>
<tr><td>Terminal scrollback</td><td>The PR 2 plan and apply print the old password</td><td>Clear the scrollback or close the window</td></tr>
<tr><td>The PR 2 plan you pasted elsewhere (PR description, chat, ticket)</td><td>The same output</td><td>Delete or edit what you pasted. Edit history and notification emails may keep it, so treat it as leaked and rotate</td></tr>
</tbody></table>
<pre><code class="language-bash"># you are in lab4/; -c prints only the number of matching lines, not the password
grep -c Passw0rd ~/.zsh_history ~/.bash_history truoc-chuyen.tfstate 2&gt;/dev/null</code></pre>
<p>(This command is not run in the lesson; a file that does not exist shows no line.)</p>
<p>The lab types the strings directly because they are fake. <strong>In real life, never type a secret straight into a command line.</strong> Take it from a secret manager, or at least let the shell ask for it without echoing; the history then records the command, not the value:</p>
<pre><code class="language-bash">read -rs TF_VAR_db_password &amp;&amp; export TF_VAR_db_password    # paste the value, then Enter</code></pre>

<h3>🚀 Extra challenges</h3>
<ul>
<li>For the data team: create a <code>du-lieu/</code> folder with its own state and take over <code>reports</code> with an <code>import</code> block (the ID is in <code>ids-goc.json</code>). Read the plan: with <code>terraform_data</code>, lesson 4.4 showed that an in-place change can remain after import.</li>
<li>Extend <code>ban.mjs</code> to print which addresses differ between each version and the one before it.</li>
<li>Write <code>chan-huy.mjs</code>: read <code>terraform show -json</code> of a saved plan and exit with code 1 if any action is <code>delete</code>. Try it on the plan after pushing <code>v001</code> (in a copy of the lab).</li>
<li>If you have OpenTofu, enable state encryption on a copy of the lab as in lesson 4.3, then open a file in <code>store/</code> and see whether you can still read it.</li>
</ul>

<h3>🛠 Project milestone 4: remote state with a lock, and a timed drill</h3>
<p>Take the milestone 3 configuration of the topic you registered (many DNS records from one map). If you have no milestone 3, use this lab’s <code>app</code> renamed for your topic.</p>
<table><thead><tr><th>Topic</th><th>What needs the most care during state surgery</th></tr></thead><tbody>
<tr><td>LabFlow (default)</td><td>Where IoT data is stored; the AI assistant key must not enter state</td></tr>
<tr><td>SWP391 team project website</td><td>Who in the team can read the state store; who may apply</td></tr>
<tr><td>Blog / portfolio</td><td>The image bucket: a rename in code must not become a destroy</td></tr>
<tr><td>Node.js API with dev and prod</td><td>Two environments, two different state <code>key</code> values</td></tr>
<tr><td>Spring Boot service behind nginx</td><td>The database password: pass only the secret file name</td></tr>
<tr><td>Home lab</td><td>Losing the record loses track of the VMs; keep a copy off that machine</td></tr>
<tr><td>Your own</td><td>Whatever holds data that cannot be rebuilt</td></tr>
</tbody></table>
<p>For a real store, the homemade <code>http</code> store <strong>is not usable</strong> (no password, no encryption). One option is Cloudflare R2 through the <code>s3</code> backend, explained in lesson 4.2:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.11.0" # use_lockfile is GA from 1.11

  backend "s3" {
    bucket = "labflow-tfstate"
    key    = "labflow/dev/terraform.tfstate"
    region = "auto"

    # Your Cloudflare account ID goes here (an identifier, not a password).
    endpoints = { s3 = "https://ACCOUNT_ID.r2.cloudflarestorage.com" }

    use_lockfile   = true
    use_path_style = true

    # R2 is not AWS: turn off the AWS-only checks.
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Cloudflare account, and 1.5.7 is older than the file requires; the file only passed <code>terraform fmt -check</code>) — on your machine you should see:</strong> add an R2 subscription in the dashboard (a checkout step; usage above the free monthly allowance is billed), create a bucket just for state, an R2 token that opens only that bucket, and pass the keys through <code>AWS_ACCESS_KEY_ID</code> and <code>AWS_SECRET_ACCESS_KEY</code> (never written into a file). <code>init -migrate-state</code> copies the record up; the plan is clean; then test the lock on a test zone with the three steps below. According to the documentation read for lesson 4.2, R2 does not support bucket versioning, so copy the state yourself. <strong>Done when:</strong> you have seen the second run refused with your own eyes. Until then, do not believe there is a lock.</p></div>
<p><strong>How to test the lock reliably.</strong> Do not fire two applies “at the same time”: with no changes, or with changes that finish quickly, the first run releases the lock at once, the second runs normally, and you may wrongly conclude there is no lock. Hold the lock on purpose:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Window 1</span><span class="lz-t">Edit, apply, wait</span><span class="lz-d">Change a test value, run <code>terraform apply</code> and stop at the <code>yes</code> question. The lock is now held.</span></div>
<div class="lz-step"><span class="lz-k">Window 2</span><span class="lz-t">terraform plan</span><span class="lz-d">Same configuration folder. You must see <code>Error acquiring the state lock</code>.</span></div>
<div class="lz-step"><span class="lz-k">Window 1</span><span class="lz-t">Answer no</span><span class="lz-d">Nothing is applied and the lock is released. Undo your edit.</span></div>
</div>
<p>The authoring machine ran these three steps against the <strong>lab store, not R2</strong>. Window 2 got (first part of the error only):</p>
<div class="out">$ terraform plan
…
Error: Error acquiring the state lock

Error message: HTTP remote state already locked:
…</div>
<p>With R2 the detail below may differ; the line you need to see is <code>Error acquiring the state lock</code>.</p>
<p>Without a cloud account, submit the version running against the lab store and say so. Submit in a <code>moc-4/</code> folder:</p>
<ol>
<li>The backend configuration (without keys) and a <code>.gitignore</code> with the four patterns above.</li>
<li><code>BANG-CHUNG.md</code>: the output of the run refused by the lock; the count of secret strings in <code>state pull</code> (record only the number).</li>
<li>One structural change with <code>moved</code>, with a plan showing <code>0 to destroy</code>.</li>
<li><code>RUNBOOK-STATE.md</code>: where the state is, who has access, how it is backed up, what to do with a stuck lock, recovery step by step, definition of done.</li>
<li><code>DIEN-TAP.md</code>: remove one line from the state <em>of a test environment</em> yourself, recover by following the runbook, and record the minutes from detection to a clean plan and where you got stuck.</li>
</ol>
<div class="callout ok"><p><strong>🎯 Done when:</strong> another person clones the repository, reads the runbook, runs <code>init</code> and <code>plan</code> and gets “No changes”; <code>git log -p</code> shows no secret value; the drill has a measured number of minutes. Then tag <code>moc-4</code>. Milestone 5 splits it into a “site” module and dev/prod environments.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Redo PR 4 with a different accident: <code>terraform -chdir=app state rm terraform_data.media</code>.</li>
<li>Before running <code>plan</code>, write down the summary line you expect. Then plan.</li>
<li>Run <code>ban.mjs</code>, choose a version, and write one sentence on why.</li>
<li>Time the recovery, then run <code>cham.mjs</code>.</li>
</ol><p><strong>Done when:</strong> <code>cham.mjs</code> prints <code>6/6 checks pass</code> and you can say why you did not choose the version written right after the removal.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">State</span><span class="v">The file where Terraform records which address in code is which real object.</span></div>
<div class="kv"><span class="k">Backend</span><span class="v">Where Terraform reads, writes and locks the state.</span></div>
<div class="kv"><span class="k">State lock</span><span class="v">A latch so only one run at a time may write the state.</span></div>
<div class="kv"><span class="k">State migration</span><span class="v">Copying the state to a new backend with <code>init -migrate-state</code>.</span></div>
<div class="kv"><span class="k">Rotate</span><span class="v">Replace a secret with a new value and make the old one useless.</span></div>
<div class="kv"><span class="k">moved block</span><span class="v">A declaration in code that an old object now has a new address.</span></div>
<div class="kv"><span class="k">Runbook</span><span class="v">Steps written in advance to follow during an incident.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Before operating on state: record the IDs and take a copy, so you have something to compare with and return to.</li>
<li>A backend move is done only when the plan is clean, the lock has been tested and the local copy has been dealt with.</li>
<li>A clean current state is not the end of the leak: old versions still hold the password, so rotate.</li>
<li>A change of address needs <code>moved</code>; a change of owner means giving up management, never letting the plan destroy.</li>
<li>Restore the newest version that still matches the code, not the one with the most objects.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">The main page: what state is for and related tasks.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Terraform — s3 backend</span><span class="lc-sub">Arguments, use_lockfile and the versioning advice, for the project milestone.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Terraform — Refactoring (moved)</span><span class="lc-sub">Move resources into modules without recreating them.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">AWS — S3 us-east-1 service disruption (02/2017)</span><span class="lc-sub">An operations command entered with a wrong input, and the guards AWS added afterwards.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · Lab chương 4 + Mốc dự án 4</span>
<h2>Cuốn sổ đang nằm trên một cái laptop: đưa nó lên kho chung, rút mật khẩu ra, mổ nó và cứu lại mà không tạo lại vật nào</h2>
<p class="lead">Bạn nhận bàn giao một cấu hình đã apply: state (sổ trạng thái, nơi Terraform ghi nó đang quản vật nào) nằm trên máy một người, mật khẩu nằm rõ trong sổ, tên đặt lộn xộn. Lab này gộp cả chương 4 thành bốn việc và có máy chấm. Làm xong, bạn chứng minh được: khoá chặn được người thứ hai, sổ hiện tại không còn mật khẩu, đổi cấu trúc mà không tạo lại gì, và cứu được sổ sau một tai nạn.</p>

<h3>Bối cảnh: người giữ sổ chuyển nhóm</h3>
<p>Đây là tình huống dựng ra. Nhóm đồ án làm LabFlow (hệ thống đặt phòng lab, mượn thiết bị) có môi trường staging (bản chạy thử giống thật). Bạn viết hạ tầng chuyển sang nhóm khác tuần sau. Trong tin nhắn bàn giao có ba dòng:</p>
<blockquote><p>"State ở laptop mình, cần apply thì nhắn mình. Mật khẩu CSDL truyền bằng biến nên yên tâm, nó để sensitive rồi. Bucket báo cáo (reports) từ giờ đội dữ liệu quản, đừng xoá của họ."</p></blockquote>
<p>Liên tưởng đời thường: nhà đã xây, nhưng sổ đỏ nằm trong cặp một người, bìa sổ có ghi luôn mã két, và một mảnh đất sắp sang tên cho hàng xóm. Việc của bạn là cất sổ vào tủ chung, xé mã két khỏi sổ, sang tên đúng cách. Không được đập nhà xây lại.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State: backend S3, khoá và lệch cấu hình</a>: state nối địa chỉ trong code với tài nguyên thật, nên để ở kho từ xa có khoá và phiên bản, và <code>sensitive</code> chỉ che trên màn hình. Lab này không giảng lại; nó bắt bạn làm các việc đó trên một cấu hình <em>đã apply</em>, nơi làm sai là mất đồ.</p></div>
<table><thead><tr><th>Bài của chương 4</th><th>Lab dùng ở đâu</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1 — State là gì</a></td><td>Chụp ID trước khi sửa; đọc <code>state list</code>, <code>serial</code> (số thứ tự bản ghi)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2 — State từ xa và khoá</a></td><td>PR 1: <code>init -migrate-state</code>, thử khoá, kho giữ phiên bản</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3 — Bảo mật state</a></td><td>PR 2: truyền tham chiếu thay cho bí mật, đếm bản sao, xoay mật khẩu</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4 — Phẫu thuật state</a></td><td>PR 3: <code>moved</code>, <code>state rm</code>; PR 4: khôi phục từ phiên bản cũ</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bắt đầu</span><span class="lz-t">Dựng và chụp ảnh</span><span class="lz-d">Apply bản bàn giao, ghi lại ID của sáu vật.</span></div>
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">Sổ lên kho chung</span><span class="lz-d">Có khoá, plan vẫn "No changes".</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Rút mật khẩu</span><span class="lz-d">Code chỉ giữ chỗ cất; đóng vai xoay mật khẩu.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Dời nhà, sang tên</span><span class="lz-d">DNS vào module; reports rời sổ mà không bị xoá.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">Tai nạn và cứu</span><span class="lz-d">Chọn đúng phiên bản để quay về.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 4</span><span class="lz-t">Đề tài của bạn</span><span class="lz-d">State từ xa, khoá, runbook, diễn tập.</span></div>
</div>
<p>Một <strong>PR</strong> (pull request — đề nghị gộp thay đổi để người khác xem trước) trong lab là một commit kèm ba dòng ghi chú: đổi gì, <code>plan</code> (bản xem trước thay đổi) nói gì, quay lại bằng cách nào.</p>

<h3>Đề bài và yêu cầu</h3>
<ol>
<li>Apply bản bàn giao, chạy <code>chup.mjs</code> một lần trước khi sửa bất cứ thứ gì.</li>
<li>PR 1: state nằm ở backend (nơi cất state) <code>http</code> tại <code>http://127.0.0.1:20310/labflow</code>, có khoá. <code>plan</code> phải "No changes" và <code>node thu-khoa.mjs</code> in <code>PASS</code>.</li>
<li>PR 2: không giá trị mật khẩu nào còn trong state hiện tại. Code nhận đường dẫn tệp bí mật qua biến <code>db_password_file</code>. Mật khẩu cũ phải được thay bằng mật khẩu mới (trong lab chỉ đóng vai: ghi giá trị mới vào <code>secrets/db_password</code>).</li>
<li>PR 3: hai bản ghi DNS nằm trong <code>module "dns"</code> (nguồn <code>./modules/record</code>, tài nguyên bên trong tên <code>this</code>, khoá <code>web</code> và <code>api</code>). <code>reports</code> không còn trong sổ nhưng không bị huỷ. Không vật nào bị tạo lại.</li>
<li>PR 4: chạy <code>./tai-nan.sh</code>, rồi đưa sổ về đúng, <code>node cham.mjs</code> in <code>6/6 checks pass</code>.</li>
<li>Đọc plan trước mỗi lần apply. Không tệp state, tệp plan hay tệp bí mật nào vào Git.</li>
</ol>
<p><strong>Giới hạn:</strong> không cần cloud, không cần mạng. <code>terraform_data</code> là tài nguyên dựng sẵn chỉ ghi giá trị vào state, ở đây đóng vai CSDL, bucket (ngăn chứa tệp) và bản ghi DNS. Vì thế "vật không bị huỷ" được kiểm bằng ID trong sổ, không phải bằng việc nhìn một bucket thật. <code>labflow.example</code> và <code>203.0.113.20</code> là tên, địa chỉ dành cho tài liệu. Mật khẩu trong lab là chuỗi giả.</p>

<h3>Chuẩn bị</h3>
<p>Cần lab dựng ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, thêm Node 22 trở lên và <code>jq</code> (công cụ đọc JSON). Trên Windows làm trong WSL2 (Linux chạy bên trong Windows). Output dưới đây chạy trên macOS arm64 với bản Terraform này; ID, giờ và vài thứ tự dòng của bạn sẽ khác.</p>
<div class="out">$ terraform version
Terraform v1.5.7
on darwin_arm64</div>
<pre><code class="language-bash">mkdir -p iac-lab/lab4/app iac-lab/lab4/secrets &amp;&amp; cd iac-lab/lab4</code></pre>
<p>Cây thư mục khi đủ đồ:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">lab4/app/</span><span class="lz-v">Cấu hình Terraform. Đây là "repo" của bạn.</span></div>
<div class="lz-layer"><span class="lz-k">lab4/secrets/</span><span class="lz-v">Tệp mật khẩu giả. Nằm ngoài repo, đóng vai trình quản lý bí mật.</span></div>
<div class="lz-layer"><span class="lz-k">lab4/store/</span><span class="lz-v">Kho state tự sinh: mỗi lần ghi thêm một tệp <code>v001</code>, <code>v002</code>… không ghi đè.</span></div>
<div class="lz-layer"><span class="lz-k">lab4/*.mjs, *.sh</span><span class="lz-v">Máy chủ kho, máy chấm, script tai nạn và khôi phục.</span></div>
</div>
<p>Chép <code>kho-state.mjs</code> (máy chủ kho tí hon) từ <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a> vào <code>lab4/</code>, rồi chạy ở một cửa sổ terminal riêng với cổng 20310:</p>
<pre><code class="language-bash">cd iac-lab/lab4 &amp;&amp; PORT=20310 node kho-state.mjs</code></pre>
<p>Kho này chỉ nghe trên máy bạn, không mật khẩu, và tự tắt sau 30 phút. Bị tắt thì chạy lại lệnh trên; các phiên bản trong <code>store/</code> vẫn còn. Tạo <code>app/.gitignore</code> (danh sách tệp Git bỏ qua):</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan</code></pre>
<p>PR 4 sẽ cần script khôi phục, nên lấy sẵn từ bây giờ. Chép <code>khoi-phuc-state.sh</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a> (ở đó bạn lưu tại <code>~/iac-lab/phau-thuat/</code>) vào <code>lab4/</code> rồi cho nó quyền chạy. Chưa làm bài 4.4 thì mở bài đó, lưu script thẳng vào <code>lab4/</code> và chỉ chạy lệnh <code>chmod</code>.</p>
<pre><code class="language-bash"># đang đứng ở lab4/
cp ~/iac-lab/phau-thuat/khoi-phuc-state.sh .
chmod +x khoi-phuc-state.sh      # thiếu bước này: "permission denied"</code></pre>

<h3>Mã khởi đầu: bản bàn giao</h3>
<p>Lưu thành <code>app/main.tf</code> và giữ nguyên mọi chỗ trông kỳ:</p>
<pre><code class="language-text"># LabFlow staging. Chạy được trên một laptop. Đừng làm mất laptop đó.
variable "db_password" {
  type      = string
  sensitive = true
}

resource "terraform_data" "db" {
  input = {
    name     = "labflow-db"
    password = var.db_password
  }
}

resource "terraform_data" "media" {
  input = "labflow-media"
}

resource "terraform_data" "reports" {
  input = "labflow-reports"
}

resource "terraform_data" "dns_web" {
  input = { fqdn = "labflow.example", content = "203.0.113.20" }
}

resource "terraform_data" "dns_api" {
  input = { fqdn = "api.labflow.example", content = "203.0.113.20" }
}

resource "terraform_data" "app" {
  input = {
    name   = "labflow-web"
    bucket = terraform_data.media.output
    db_url = "postgres://labflow:&#36;{var.db_password}@db.internal:5432/labflow"
  }
}</code></pre>
<pre><code class="language-bash">export TF_VAR_db_password='lab4-old-Passw0rd-01'   # giá trị giả cho lab
terraform -chdir=app init
terraform -chdir=app apply          # đọc plan, gõ yes</code></pre>
<p><code>-chdir=app</code> nghĩa là "làm như đang đứng trong thư mục app". Phần cuối output:</p>
<div class="out">…
Plan: 6 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 6 added, 0 changed, 0 destroyed.</div>

<h3>Máy chấm cho sẵn: chụp ảnh, chấm, thử khoá, liệt kê phiên bản</h3>
<p>Bạn không phải viết các tệp này. Đặt cả trong <code>lab4/</code>. <code>chup.mjs</code> ghi lại ID của mọi vật <em>trước khi</em> bạn sửa. Đây là bằng chứng để sau này biết có gì bị tạo lại không.</p>
<pre><code class="language-javascript">// Ghi nhớ hôm nay có những vật nào. Chạy một lần, trước khi sửa bất cứ gì.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const state = JSON.parse(execFileSync('terraform', ['-chdir=app', 'state', 'pull'], { encoding: 'utf8' }));
const ids = {};
for (const r of state.resources) {
  for (const i of r.instances) ids[&#96;&#36;{r.type}.&#36;{r.name}&#96;] = i.attributes.id;
}
fs.writeFileSync('ids-goc.json', &#96;&#36;{JSON.stringify(ids, null, 2)}&#92;n&#96;);
console.log(&#96;saved &#36;{Object.keys(ids).length} ids to ids-goc.json&#96;);</code></pre>
<p><code>cham.mjs</code> chấm sáu tiêu chí. Nó nhận ra mật khẩu bằng chuỗi <code>Passw0rd</code>, nên hãy giữ chuỗi đó trong mọi mật khẩu giả của lab.</p>
<pre><code class="language-javascript">// Máy chấm lab 4. Cách dùng (đứng ở thư mục lab4): node cham.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const tf = (...args) =&gt; spawnSync('terraform', ['-chdir=app', ...args, '-no-color'], { encoding: 'utf8' });
const pulled = spawnSync('terraform', ['-chdir=app', 'state', 'pull'], { encoding: 'utf8' }).stdout;
const list = tf('state', 'list').stdout.trim().split('&#92;n').sort();
const state = JSON.parse(pulled);
const now = state.resources.flatMap((r) =&gt; r.instances.map((i) =&gt; i.attributes.id)).sort();
const before = JSON.parse(fs.readFileSync('ids-goc.json', 'utf8'));
const kept = Object.entries(before)
  .filter(([address]) =&gt; address !== 'terraform_data.reports')
  .map(([, id]) =&gt; id)
  .sort();

const meta = 'app/.terraform/terraform.tfstate'; // nơi init ghi lại backend đang dùng
const backend = fs.existsSync(meta) ? JSON.parse(fs.readFileSync(meta, 'utf8')).backend : undefined;

const wanted = [
  'module.dns["api"].terraform_data.this',
  'module.dns["web"].terraform_data.this',
  'terraform_data.app',
  'terraform_data.db',
  'terraform_data.media',
];

const checks = [
  ['remote backend with a lock', Boolean(backend?.config?.lock_address)],
  ['no password in the current state', !pulled.includes('Passw0rd')],
  ['exactly the five wanted addresses', JSON.stringify(list) === JSON.stringify(wanted)],
  ['same ids as before: nothing recreated', JSON.stringify(now) === JSON.stringify(kept)],
  ['reports is no longer managed here', !list.includes('terraform_data.reports')],
  ['plan is clean (exit code 0)', tf('plan', '-detailed-exitcode', '-input=false').status === 0],
];
for (const [name, ok] of checks) console.log(&#96;&#36;{ok ? 'ok ' : 'BAD'} &#36;{name}&#96;);
const passed = checks.filter(([, ok]) =&gt; ok).length;
console.log(&#96;&#36;{passed}/&#36;{checks.length} checks pass&#96;);
process.exitCode = passed === checks.length ? 0 : 1;</code></pre>
<p><code>thu-khoa.mjs</code> đóng vai đồng đội đang giữ khoá (lock — tấm biển "đang sửa, đừng vào"), rồi xem plan của bạn có bị từ chối không:</p>
<pre><code class="language-javascript">// Đóng vai đồng đội đang giữ khoá, rồi kiểm plan của bạn có bị từ chối không.
import { spawnSync } from 'node:child_process';

const url = 'http://127.0.0.1:20310/labflow';
const info = { ID: 'teammate-0001', Operation: 'OperationTypeApply', Who: 'binh@laptop' };
const got = await fetch(url, { method: 'LOCK', body: JSON.stringify(info) });
if (got.status !== 200) {
  console.log(&#96;someone already holds the lock (HTTP &#36;{got.status}); not testing&#96;);
  process.exit(1);
}
try {
  const r = spawnSync('terraform', ['-chdir=app', 'plan', '-input=false', '-no-color'], { encoding: 'utf8' });
  const refused = r.status !== 0 &amp;&amp; r.stderr.includes('Error acquiring the state lock');
  console.log(refused ? 'PASS: plan was refused while the lock is held' : 'FAIL: plan ran anyway');
  process.exitCode = refused ? 0 : 1;
} finally {
  await fetch(url, { method: 'UNLOCK', body: JSON.stringify(info) });
}</code></pre>
<p><code>ban.mjs</code> in bảng các phiên bản trong kho, mỗi dòng cho biết bản đó có bao nhiêu vật, còn mật khẩu không, còn <code>reports</code> không:</p>
<pre><code class="language-javascript">// Liệt kê mọi phiên bản state mà kho lab đang giữ.
import fs from 'node:fs';

const dir = 'store/labflow';
console.log('file          serial  objects  password  reports');
for (const f of fs.readdirSync(dir).filter((n) =&gt; n.endsWith('.tfstate')).sort()) {
  const text = fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8');
  const s = JSON.parse(text);
  const objects = s.resources.reduce((n, r) =&gt; n + r.instances.length, 0);
  const has = (word) =&gt; (text.includes(word) ? 'YES' : 'no');
  console.log(
    &#96;&#36;{f.padEnd(14)}&#36;{String(s.serial).padEnd(8)}&#36;{String(objects).padEnd(9)}&#36;{has('Passw0rd').padEnd(10)}&#36;{has('labflow-reports')}&#96;,
  );
}</code></pre>
<p><code>tai-nan.sh</code> dùng ở PR 4. Lưu xong chạy <code>chmod +x tai-nan.sh</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# "Tai nạn" của PR 4: đồng đội gạch mất hai vật. Chạy từ lab4.
set -euo pipefail
terraform -chdir=app state rm 'module.dns["api"].terraform_data.this'
terraform -chdir=app state rm terraform_data.db</code></pre>
<p>Giờ chụp ảnh hiện trạng và chấm thử:</p>
<pre><code class="language-bash">grep -c Passw0rd app/terraform.tfstate    # đếm số dòng có mật khẩu
node chup.mjs
node cham.mjs</code></pre>
<div class="out">$ grep -c Passw0rd app/terraform.tfstate
4
$ node chup.mjs
saved 6 ids to ids-goc.json
$ node cham.mjs
BAD remote backend with a lock
BAD no password in the current state
BAD exactly the five wanted addresses
BAD same ids as before: nothing recreated
BAD reports is no longer managed here
ok  plan is clean (exit code 0)
1/6 checks pass
[exit 1]</div>
<p>Bốn dòng trong sổ chứa mật khẩu, dù biến đã là <code>sensitive</code>. Dòng <code>ok</code> duy nhất là "plan sạch": một cấu hình có thể không đổi gì mà vẫn sai nhiều chỗ.</p>
<div class="callout warn"><p>Chỉ chạy <code>chup.mjs</code> <strong>một lần</strong>. Chạy lại sau khi lỡ tạo lại một vật thì ảnh chụp sẽ ghi ID mới, và máy chấm không còn biết gì đã mất. Commit bản khởi đầu: <code>cd app &amp;&amp; git init -b main &amp;&amp; git add -A &amp;&amp; git commit -m starter &amp;&amp; cd ..</code>.</p></div>

<h3>PR 1 — sổ rời laptop, lên kho có khoá</h3>
<p>Viết <code>app/backend.tf</code>: backend <code>http</code> với đủ ba địa chỉ (đọc, xin khoá, trả khoá). Trước khi chạy lệnh nào, sao một bản state ra ngoài repo: <code>terraform -chdir=app state pull &gt; truoc-chuyen.tfstate</code>. Thêm khối backend xong mà plan ngay thì Terraform từ chối:</p>
<div class="out">…
Error: Backend initialization required, please run "terraform init"
…</div>
<p>Phải chuyển có chủ ý:</p>
<pre><code class="language-bash">terraform -chdir=app init -migrate-state      # đọc câu hỏi rồi mới trả lời yes</code></pre>
<p>Máy soạn thêm cờ <code>-force-copy</code> để không phải gõ trả lời. Sau khi chuyển, kiểm ba điều (lệnh chạy trong <code>app/</code>):</p>
<div class="out">$ wc -c terraform.tfstate
0 terraform.tfstate
$ grep -c Passw0rd terraform.tfstate.backup
4
$ terraform plan
…
No changes. Your infrastructure matches the configuration.
…</div>
<p>Tệp state cục bộ còn 0 byte, nhưng <code>terraform.tfstate.backup</code> <strong>vẫn giữ nguyên mật khẩu</strong> trên máy. Ghi nó vào sổ nợ, cuối lab sẽ tính. Rồi thử khoá:</p>
<div class="out">$ node thu-khoa.mjs
PASS: plan was refused while the lock is held</div>
<p>Commit: <code>git -C app add -A &amp;&amp; git -C app commit -m "PR 1: remote state with locking"</code>. Xoá tệp <code>truoc-chuyen.tfstate</code> khi đã chắc plan sạch.</p>

<h3>PR 2 — code giữ chỗ cất, không giữ mật khẩu</h3>
<p>Yêu cầu: bỏ biến <code>db_password</code>. Thêm biến <code>db_password_file</code> (kiểu chuỗi, mặc định <code>/run/secrets/db_password</code>, nơi Docker Compose gắn tệp bí mật vào container). <code>db</code> giữ <code>name</code> và nhận <code>password_file</code>. <code>app</code> nhận <code>db_url</code> không còn mật khẩu và thêm <code>db_password_file</code>. Nhớ <code>unset TF_VAR_db_password</code>. Rồi plan:</p>
<div class="out">…
  # terraform_data.db will be updated in-place
  ~ resource "terraform_data" "db" {
        id     = "7a0d5c76-7ebe-fbfd-83bc-38ca2f7b4946"
      ~ input  = {
            name          = "labflow-db"
          - password      = (sensitive value)
          + password_file = "/run/secrets/db_password"
        }
      ~ output = {
          - name     = "labflow-db"
          - password = "lab4-old-Passw0rd-01"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 2 to change, 0 to destroy.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin chữ "(sensitive value)" rồi dán cả bản plan vào PR.</strong> Nhìn ngay trong output trên: dòng <code>password = (sensitive value)</code> được che, còn vài dòng dưới, trong <code>output</code>, in <code>lab4-old-Passw0rd-01</code> nguyên văn. Thuộc tính <code>output</code> của <code>terraform_data</code> ở lượt chạy này (Terraform 1.5.7) không mang dấu nhạy cảm của giá trị đi vào. Cách tránh: coi bản plan là dữ liệu mật, đọc hết trước khi dán đâu đó, và tốt nhất là đừng để bí mật đi vào Terraform.</p></div>
<p>Dấu <code>~</code> (sửa tại chỗ) và không có dòng huỷ: ID giữ nguyên.</p>
<p>Trước khi apply, hãy rõ ai đọc tệp nào. Trong lab có hai đường dẫn trông giống nhau nhưng <strong>không nối với nhau</strong>:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Terraform, state</span><span class="lz-v">Chỉ lưu <em>chuỗi chữ</em> <code>/run/secrets/db_password</code>. Terraform không mở, không đọc tệp ở đường dẫn đó.</span></div>
<div class="lz-layer"><span class="lz-k">lab4/secrets/db_password</span><span class="lz-v">Đóng vai bản mật khẩu nằm trong trình quản lý bí mật. Không thứ gì trong lab đọc tệp này.</span></div>
<div class="lz-layer"><span class="lz-k">Ngoài đời</span><span class="lz-v">Trình quản lý bí mật hoặc công cụ deploy gắn giá trị đó vào container tại <code>/run/secrets/db_password</code>, và <em>ứng dụng</em> đọc nó khi chạy.</span></div>
</div>
<p>Ví dụ: đổi tệp <code>secrets/db_password</code> thành chuỗi gì thì <code>plan</code> cũng không nhận ra. Vì thế lệnh <code>apply</code> dưới đây <strong>không lấy mật khẩu mới từ tệp và không xoay gì cả</strong>; nó chỉ gỡ mật khẩu khỏi state. Dòng <code>printf</code> đóng vai bước xoay (rotate — đổi giá trị mới, làm giá trị cũ hết tác dụng):</p>
<pre><code class="language-bash">printf 'lab4-new-Passw0rd-02&#92;n' &gt; secrets/db_password &amp;&amp; chmod 600 secrets/db_password   # đóng vai xoay
terraform -chdir=app apply                              # gỡ mật khẩu khỏi state
terraform -chdir=app state pull | grep -c Passw0rd
node ban.mjs</code></pre>
<p>Ngoài đời, xoay thật nghĩa là đổi mật khẩu trong chính CSDL (vd <code>ALTER ROLE … PASSWORD</code> của PostgreSQL), cập nhật trình quản lý bí mật và khởi động lại ứng dụng. Lab không có CSDL nên chỉ ghi tệp.</p>
<div class="out">…
Apply complete! Resources: 0 added, 2 changed, 0 destroyed.
$ terraform -chdir=app state pull | grep -c Passw0rd
0
[exit 1]
$ node ban.mjs
file          serial  objects  password  reports
v001.tfstate  1       6        YES       YES
v002.tfstate  2       6        no        YES</div>
<p>(<code>grep -c</code> in <code>0</code> và trả mã thoát 1 khi không thấy gì, đó là kết quả tốt.) Đọc bảng: bản hiện tại <code>v002</code> sạch, nhưng <code>v001</code> vẫn <strong>YES</strong>. Kho có phiên bản là đường lùi, đồng thời là nơi mật khẩu cũ sống tiếp. Vì vậy ở hệ thống thật, xoay mật khẩu là bắt buộc, không phải làm cho đẹp. Commit PR 2.</p>
<p><code>file()</code> không thay được bước này: đọc tệp bằng <code>file()</code> rồi gán vào tài nguyên thì giá trị lại vào state, như <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a> đã chạy thử.</p>

<h3>PR 3 — dời DNS vào module, sang tên bucket reports</h3>
<p>Viết module (nhóm cấu hình dùng lại được) <code>modules/record</code> nhận <code>fqdn</code> (tên miền đầy đủ) và <code>content</code>; gọi nó bằng <code>for_each</code>; bỏ ba khối <code>dns_web</code>, <code>dns_api</code>, <code>reports</code>. Chạy <code>init</code> (vì có module mới) rồi <code>plan</code>, <strong>đừng apply</strong>:</p>
<div class="out">…
Plan: 2 to add, 0 to change, 3 to destroy.</div>
<p>Terraform nhận vật bằng địa chỉ (address — tên đầy đủ của vật trong sổ), nên "đổi chỗ" thành "huỷ cái cũ, tạo cái mới". Thêm các khối <code>moved</code> (khai rằng vật ở địa chỉ cũ nay mang địa chỉ mới) rồi plan lại:</p>
<div class="out">…
  # terraform_data.reports will be destroyed
  # (because terraform_data.reports is not in configuration)
…
  # terraform_data.dns_api has moved to module.dns["api"].terraform_data.this
…
Plan: 0 to add, 0 to change, 1 to destroy.</div>
<p>Còn đúng một dòng huỷ, và nó là bucket của đội khác. Terraform 1.5.7 chưa có khối <code>removed</code>, nên dùng <code>state rm</code> (gạch một dòng khỏi sổ, không đụng vật thật). Luôn chạy nháp bằng <code>-dry-run</code> trước:</p>
<div class="out">$ terraform state rm -dry-run terraform_data.reports
Would remove terraform_data.reports
$ terraform state rm terraform_data.reports
Removed terraform_data.reports
Successfully removed 1 resource instance(s).
$ terraform plan
…
Plan: 0 to add, 0 to change, 0 to destroy.</div>
<pre><code class="language-bash">terraform -chdir=app apply        # chỉ ghi địa chỉ mới vào sổ
terraform -chdir=app state list
node cham.mjs</code></pre>
<div class="out">Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.app
terraform_data.db
terraform_data.media
module.dns["api"].terraform_data.this
module.dns["web"].terraform_data.this
$ node cham.mjs
ok  remote backend with a lock
ok  no password in the current state
ok  exactly the five wanted addresses
ok  same ids as before: nothing recreated
ok  reports is no longer managed here
ok  plan is clean (exit code 0)
6/6 checks pass</div>
<p>Commit PR 3. Ghi vào mô tả PR: "đã <code>state rm terraform_data.reports</code>, đội dữ liệu cần import vào sổ của họ". <code>state rm</code> không nằm trong Git, nếu không ghi thì không ai biết đã làm.</p>

<h3>PR 4 — tai nạn: hai dòng bị gạch khỏi sổ</h3>
<p>Một đồng đội "dọn sổ" và gạch nhầm. Chuyện gõ sai một lệnh vận hành không phải chuyện riêng của người mới: sự cố Amazon S3 vùng us-east-1 tháng 2/2017 bắt đầu từ một lệnh gõ sai tham số (xem bản tường trình của AWS ở cuối bài). Cách phòng chung là chạy nháp, có người thứ hai, và có đường lùi đã thử.</p>
<div class="out">$ ./tai-nan.sh
Removed module.dns["api"].terraform_data.this
Successfully removed 1 resource instance(s).
…
Removed terraform_data.db
…
$ terraform plan
…
Plan: 2 to add, 0 to change, 0 to destroy.</div>
<p>"2 to add" trông vô hại hơn "destroy", nhưng với cloud thật nó nghĩa là tạo thêm một CSDL rỗng bên cạnh CSDL đang có dữ liệu. <strong>Dừng apply.</strong> Xem kho có gì:</p>
<div class="out">$ node ban.mjs
file          serial  objects  password  reports
v001.tfstate  1       6        YES       YES
v002.tfstate  2       6        no        YES
v003.tfstate  3       5        no        no
v004.tfstate  4       5        no        no
v005.tfstate  5       4        no        no
v006.tfstate  6       3        no        no</div>
<p>Chọn bản nào? Script <code>khoi-phuc-state.sh</code> đã nằm trong <code>lab4/</code> từ mục Chuẩn bị. Bản "đầy nhất" là <code>v001</code> với 6 vật. Máy soạn đã thử đúng cái chọn sai đó bằng script khôi phục của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>, chỉ để bạn thấy:</p>
<div class="out">$ ../khoi-phuc-state.sh ../store/labflow/v001.tfstate
…
  # terraform_data.reports will be destroyed
  # (because terraform_data.reports is not in configuration)
…
Plan: 0 to add, 2 to change, 1 to destroy.
…
[exit 2]</div>
<p>Bản quá cũ mang <code>reports</code> <em>trở lại</em> sổ, trong khi code không còn khối đó, nên plan đòi <strong>huỷ bucket của đội khác</strong>. Nó cũng kéo mật khẩu cũ vào bản hiện tại. May là mới plan, chưa apply. Mã thoát 2 của <code>plan -detailed-exitcode</code> nghĩa là "vẫn còn thay đổi", tức khôi phục chưa xong. Việc còn lại của bạn: chọn đúng bản và đưa về <code>6/6</code>. Ở máy bạn bạn không cần thử bản sai, cứ chọn bản đúng.</p>
<p>Lưu ý cổng chặn: <code>state push</code> từ chối bản có <code>serial</code> thấp hơn bản hiện tại. Script bài 4.4 tự nâng số này. Nó cũng từ chối bản khác <code>lineage</code> (mã cuốn sổ). Hai chốt đó <em>không</em> biết bản bạn chọn đúng hay sai về nội dung.</p>

<h3>Gợi ý — đọc từng bậc một</h3>
<p>Tự làm ít nhất 30 phút. Kẹt mới đọc bậc 1, vẫn kẹt mới đọc tiếp.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>PR 1: backend <code>http</code> có những đối số nào cho đọc/ghi, xin khoá, trả khoá? Thiếu đối số khoá thì sao?</li>
<li>PR 2: ứng dụng cần <em>giá trị</em> mật khẩu, còn Terraform chỉ cần biết gì?</li>
<li>PR 3: vật nào đổi địa chỉ, vật nào đổi chủ? Hai việc đó dùng hai công cụ khác nhau.</li>
<li>PR 4: bản đúng là bản <em>mới nhất</em> còn khớp với code hiện tại, không phải bản nhiều vật nhất.</li>
</ul>
<h4>Bậc 2 — công cụ</h4>
<ul>
<li>PR 1: <code>address</code>, <code>lock_address</code>, <code>unlock_address</code> cùng trỏ một URL.</li>
<li>PR 3: đích của <code>moved</code> có dạng <code>module.dns["web"].terraform_data.this</code>.</li>
<li>PR 4: bản tốt đứng ngay trước lần ghi đầu tiên của tai nạn. <code>tai-nan.sh</code> chạy hai lệnh, mỗi lệnh ghi một phiên bản.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>PR 4: trong bảng có hai bản cùng 5 vật. Mở cả hai bằng <code>jq -c '.resources[] | [.module, .name]' store/labflow/v003.tfstate</code> (rồi đổi sang bản kia) và xem bản nào mang địa chỉ mới.</li>
<li>Chạy script từ trong <code>app/</code>, đường dẫn tới phiên bản bắt đầu bằng <code>../store/labflow/</code>.</li>
</ul>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody>
<tr><td>State ở kho từ xa, khoá chặn được</td><td><code>thu-khoa.mjs</code> in PASS; ghi chú PR 1 có dòng "No changes"</td><td>2</td></tr>
<tr><td>State hiện tại không còn mật khẩu, đã xoay</td><td><code>cham.mjs</code> dòng 2; <code>secrets/db_password</code> là giá trị mới</td><td>2</td></tr>
<tr><td>Refactor (sắp xếp lại code) không tạo lại, reports không bị huỷ</td><td><code>cham.mjs</code> dòng 3–5</td><td>2</td></tr>
<tr><td>Khôi phục đúng bản, giải thích được vì sao không chọn <code>v001</code> và <code>v003</code></td><td>Plan cuối sạch + hỏi miệng</td><td>2</td></tr>
<tr><td>Liệt kê được mọi nơi còn mật khẩu và xử lý từng nơi</td><td>Danh sách trong ghi chú</td><td>1</td></tr>
<tr><td>Viết runbook (sổ tay xử lý sự cố) 5–10 dòng</td><td>Người khác đọc và làm theo được</td><td>1</td></tr>
</tbody></table>
<p>Từ 8 điểm là đạt. Commit tệp state, tệp plan hoặc mật khẩu thật thì làm lại phần đó, bất kể tổng điểm.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Chuyển backend là một thay đổi có phiếu việc: báo cả đội ngừng apply, sao state, chuyển, mọi người <code>init</code> lại, plan sạch mới mở cửa.</li>
<li>Mọi thay đổi hạ tầng đi qua PR có bản plan đính kèm và người review. Bản plan có thể chứa bí mật nên nơi đăng cũng phải giới hạn người xem.</li>
<li><code>state rm</code>, <code>state push</code> trên prod (môi trường thật) thường cần hai người và được ghi lại. Ưu tiên khối <code>moved</code>, <code>removed</code> vì chúng đi qua review.</li>
<li>Apply từ CI (máy chạy tự động) có người duyệt, không từ laptop (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a> sẽ dạy).</li>
<li>Dự án outsourcing (làm thuê cho khách): bạn thường nhận lại Terraform người khác viết. Hỏi trước: state ở đâu, ai đọc được, có phiên bản không, khoá kẹt thì gọi ai.</li>
<li>Tuần đầu intern: nhiều khả năng bạn chỉ được đọc plan và state của môi trường dev. Thấy "to add" hay "to destroy" mà không giải thích được thì dừng và hỏi, đừng apply.</li>
</ul>
<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com là một VPS chạy Docker Compose sau Cloudflare, deploy bằng script, bí mật nằm trong tệp <code>.env</code> trên VPS. Ở đó chưa có state nào để cất. Nếu đưa DNS và bucket R2 (kho tệp của Cloudflare) vào Terraform thì lab này là danh sách việc phải làm ngay ngày đầu: kho từ xa riêng, token hẹp, không đưa nội dung <code>.env</code> thành biến Terraform. Chưa cần khi chỉ có vài bản ghi hầu như không đổi và một người sửa: trang quản trị cộng một tệp ghi chú vẫn đủ.</p>
<div class="note-ct"><p>Việc "chụp ID trước khi sửa" cùng một ý với bài học thật ngày 23/09/2026 của cuongthai.com: script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt mã commit ngay lúc bắt đầu. Làm việc nguy hiểm thì ghi lại điểm xuất phát trước.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Dự án đang để state trên máy một người. Em chuyển lên kho chung thế nào?"</strong><br>Trả lời mẫu: "Hẹn cả đội ngừng apply, sao một bản state, viết khối backend, chạy <code>init -migrate-state</code>, kiểm plan ra No changes, thử khoá, rồi xử lý bản <code>.backup</code> còn trên máy." Đào sâu: "Vì sao plan ra 'to add' là dấu hiệu xấu?" — Terraform đang đọc một sổ trống. Lỗi hay gặp: chạy <code>init -reconfigure</code> rồi apply, tức bỏ qua việc chép sổ cũ.</p>
<p><strong>2. (Fresher → 1 năm) "Em đã bỏ mật khẩu khỏi code và state hiện tại sạch. Xong chưa?"</strong><br>Trả lời mẫu: "Chưa. Bản cũ của state, tệp backup, tệp plan, lịch sử Git và log CI có thể còn. Phải xoay mật khẩu." Đào sâu: "Xoá hết bản cũ cho sạch được không?" — mất đường lùi, và không chắc đã đếm đủ bản sao; xoay mới làm giá trị cũ vô dụng. Lỗi hay gặp: "thêm <code>sensitive = true</code> là được".</p>
<p><strong>3. (1–2 năm) "Sổ hỏng. Có tám phiên bản. Em chọn bản nào?"</strong><br>Trả lời mẫu: "Đóng băng apply, chụp bản hỏng, tìm bản mới nhất trước sự cố, so danh sách địa chỉ với code, đẩy về, plan phải sạch." Đào sâu: "Bản cũ hơn nhiều thì nguy gì?" — mang lại vật đã sang tên, plan có thể đòi huỷ chúng; vật tạo sau bản đó thì thành mồ côi (còn thật mà không sổ nào ghi). Lỗi hay gặp: chọn bản nhiều tài nguyên nhất.</p>
<p><strong>4. (3 năm trở lên) "Em đặt quy trình phẫu thuật state cho đội thế nào?"</strong><br>Trả lời mẫu: "Ưu tiên khai báo trong code; lệnh tay thì có phiếu, hai người, sao lưu trước, dry-run (chạy nháp), tiêu chí xong là plan sạch; kho bật phiên bản và nhật ký; diễn tập khôi phục định kỳ." Đào sâu: "Khoá có cứu được khi hai người làm hai việc nối tiếp nhau không?" — không, khoá chỉ xếp hàng. Lỗi hay gặp: dựa vào <code>-force</code> khi bị từ chối.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>PR 1, <code>app/backend.tf</code>:</p>
<pre><code class="language-text">terraform {
  backend "http" {
    address        = "http://127.0.0.1:20310/labflow"
    lock_address   = "http://127.0.0.1:20310/labflow"
    unlock_address = "http://127.0.0.1:20310/labflow"
  }
}</code></pre>
<p>PR 2, <code>app/main.tf</code>:</p>
<pre><code class="language-text"># Code chỉ mang CHỖ CẤT mật khẩu, không bao giờ mang mật khẩu.
variable "db_password_file" {
  type    = string
  default = "/run/secrets/db_password"
}

resource "terraform_data" "db" {
  input = {
    name          = "labflow-db"
    password_file = var.db_password_file
  }
}

resource "terraform_data" "media" {
  input = "labflow-media"
}

resource "terraform_data" "reports" {
  input = "labflow-reports"
}

resource "terraform_data" "dns_web" {
  input = { fqdn = "labflow.example", content = "203.0.113.20" }
}

resource "terraform_data" "dns_api" {
  input = { fqdn = "api.labflow.example", content = "203.0.113.20" }
}

resource "terraform_data" "app" {
  input = {
    name             = "labflow-web"
    bucket           = terraform_data.media.output
    db_url           = "postgres://labflow@db.internal:5432/labflow"
    db_password_file = var.db_password_file
  }
}</code></pre>
<p>PR 3: <code>app/main.tf</code> bản cuối, <code>app/modules/record/main.tf</code>, rồi <code>app/moved.tf</code>:</p>
<pre><code class="language-text"># Code chỉ mang CHỖ CẤT mật khẩu, không bao giờ mang mật khẩu.
variable "db_password_file" {
  type    = string
  default = "/run/secrets/db_password"
}

resource "terraform_data" "db" {
  input = {
    name          = "labflow-db"
    password_file = var.db_password_file
  }
}

resource "terraform_data" "media" {
  input = "labflow-media"
}

module "dns" {
  source   = "./modules/record"
  for_each = { web = "labflow.example", api = "api.labflow.example" }

  fqdn    = each.value
  content = "203.0.113.20"
}

resource "terraform_data" "app" {
  input = {
    name             = "labflow-web"
    bucket           = terraform_data.media.output
    db_url           = "postgres://labflow@db.internal:5432/labflow"
    db_password_file = var.db_password_file
  }
}</code></pre>
<pre><code class="language-text">variable "fqdn" {
  type = string
}

variable "content" {
  type = string
}

resource "terraform_data" "this" {
  input = { fqdn = var.fqdn, content = var.content }
}</code></pre>
<pre><code class="language-text">moved {
  from = terraform_data.dns_web
  to   = module.dns["web"].terraform_data.this
}

moved {
  from = terraform_data.dns_api
  to   = module.dns["api"].terraform_data.this
}</code></pre>
<p>Với Terraform từ 1.7, thay cho lệnh <code>state rm</code> bạn khai trong code, để việc bỏ quản lý cũng đi qua review:</p>
<pre><code class="language-text"># Cần Terraform 1.7 trở lên.
removed {
  from = terraform_data.reports

  lifecycle {
    destroy = false
  }
}</code></pre>
<p>(Đoạn này không chạy trong bài — máy soạn là 1.5.7; tệp chỉ qua <code>terraform fmt -check</code>.)</p>
<p>PR 4: bản đúng là <code>v004</code> — mới nhất trước tai nạn (nếu bạn đã apply thêm lần nào thì số của bạn khác, hãy chọn theo nội dung). <code>v005</code> và <code>v006</code> là hai lần gạch. <code>v003</code> cũng 5 vật nhưng ghi lúc địa chỉ DNS còn tên cũ. Cả chuỗi phiên bản của máy soạn trước tai nạn:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">v1</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển lên kho</div><div class="lz-nsub">6 vật, còn mật khẩu, còn reports.</div></div></div>
<div class="lz-node"><span class="lz-badge">v2</span><div class="lz-nbody"><div class="lz-ntitle">Sau PR 2</div><div class="lz-nsub">6 vật, sạch mật khẩu.</div></div></div>
<div class="lz-node"><span class="lz-badge">v3</span><div class="lz-nbody"><div class="lz-ntitle">Sau state rm</div><div class="lz-nsub">5 vật, nhưng địa chỉ DNS còn là tên cũ.</div></div></div>
<div class="lz-node"><span class="lz-badge">v4</span><div class="lz-nbody"><div class="lz-ntitle">Sau apply PR 3</div><div class="lz-nsub">5 vật, địa chỉ mới. Đây là bản tốt gần nhất trước tai nạn.</div></div></div>
</div>
<p>Chạy script (đã chép vào <code>lab4/</code> ở mục Chuẩn bị):</p>
<pre><code class="language-bash">cd app
../khoi-phuc-state.sh ../store/labflow/v004.tfstate
cd .. &amp;&amp; node cham.mjs &amp;&amp; node ban.mjs</code></pre>
<p>Ở máy soạn bước này chạy sau lần thử sai với <code>v001</code>, nên bảng có thêm <code>v007</code>. Bảng của bạn sẽ ít hơn một dòng, và serial ở dòng cuối cũng khác.</p>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…
$ node cham.mjs
ok  remote backend with a lock
ok  no password in the current state
ok  exactly the five wanted addresses
ok  same ids as before: nothing recreated
ok  reports is no longer managed here
ok  plan is clean (exit code 0)
6/6 checks pass
$ node thu-khoa.mjs
PASS: plan was refused while the lock is held
$ node ban.mjs
file          serial  objects  password  reports
v001.tfstate  1       6        YES       YES
v002.tfstate  2       6        no        YES
v003.tfstate  3       5        no        no
v004.tfstate  4       5        no        no
v005.tfstate  5       4        no        no
v006.tfstate  6       3        no        no
v007.tfstate  8       6        YES       YES
v008.tfstate  10      5        no        no</div>
<p><strong>Nếu chọn <code>v003</code> thì sao?</strong> Khác hẳn <code>v001</code>: nó không đòi huỷ gì. Máy soạn thử trên một bản sao của lab, với code cuối:</p>
<div class="out">$ ../khoi-phuc-state.sh ../store/labflow/v003.tfstate
…
  # terraform_data.dns_api has moved to module.dns["api"].terraform_data.this
…
  # terraform_data.dns_web has moved to module.dns["web"].terraform_data.this
…
Plan: 0 to add, 0 to change, 0 to destroy.
[exit 2]
$ node cham.mjs
ok  remote backend with a lock
ok  no password in the current state
BAD exactly the five wanted addresses
ok  same ids as before: nothing recreated
ok  reports is no longer managed here
BAD plan is clean (exit code 0)
4/6 checks pass</div>
<p><code>v003</code> không làm mất hay huỷ gì, khối <code>moved</code> sẽ dời lại địa chỉ ở lần apply kế. Nhưng script trả mã 2, <code>cham.mjs</code> còn <code>BAD</code> cho tới khi apply (máy soạn apply xong thì được <code>6/6</code>), và nó không phải bản mới nhất trước sự cố.</p>
<p>Cuối cùng, tính sổ nợ: mật khẩu còn nằm ở đâu?</p>
<div class="out">$ grep -rl Passw0rd app store secrets | sort
app/hong-20261208T140150Z.tfstate
app/khoi-phuc-20261208T140148Z.tfstate
app/terraform.tfstate.backup
secrets/db_password
store/labflow/v001.tfstate
store/labflow/v007.tfstate</div>
<p><code>secrets/db_password</code> là nơi <em>được phép</em> giữ (bản mới). <code>app/terraform.tfstate.backup</code>: xoá. Hai tệp <code>hong-*</code> và <code>khoi-phuc-*</code> trong danh sách là dấu vết của lần thử sai với <code>v001</code>; nếu bạn không thử sai, grep của bạn không thấy chúng, nhưng script vẫn ghi ra các tệp state cùng tên kiểu đó, xong việc thì dọn. <code>v001</code> (và <code>v007</code> của lần thử sai) nằm trong lịch sử kho: giữ hay xoá là quy định của đội, nhưng mật khẩu cũ trong đó phải đã hết tác dụng. Đó là lý do ngoài đời phải xoay thật; trong lab, bước ghi tệp ở PR 2 chỉ đóng vai việc đó.</p>
<p>Danh sách trên <strong>chưa đủ</strong>, vì <code>grep</code> chỉ nhìn ba thư mục <code>app</code>, <code>store</code>, <code>secrets</code>. Còn bốn chỗ nữa:</p>
<table><thead><tr><th>Nơi còn mật khẩu</th><th>Vì sao có</th><th>Xử lý</th></tr></thead><tbody>
<tr><td>Lịch sử shell (<code>~/.zsh_history</code>, <code>~/.bash_history</code>)</td><td>Bài bảo bạn gõ <code>export TF_VAR_db_password='…'</code> (mật khẩu cũ) và <code>printf '…'</code> (mật khẩu mới)</td><td>Đóng các cửa sổ đã gõ để lịch sử được ghi xuống tệp, rồi mở tệp bằng trình soạn thảo và xoá các dòng đó</td></tr>
<tr><td><code>lab4/truoc-chuyen.tfstate</code></td><td>Bản sao state lấy trước PR 1, còn mật khẩu cũ</td><td>Nếu chưa xoá thì <code>rm truoc-chuyen.tfstate</code></td></tr>
<tr><td>Phần cuộn của terminal</td><td>Plan và apply của PR 2 in mật khẩu cũ</td><td>Xoá bộ đệm cuộn hoặc đóng cửa sổ</td></tr>
<tr><td>Bản plan PR 2 đã dán đi (mô tả PR, chat, phiếu việc)</td><td>Cùng output đó</td><td>Xoá hoặc sửa chỗ đã dán. Lịch sử chỉnh sửa và email thông báo có thể vẫn giữ, nên coi là đã lộ và xoay</td></tr>
</tbody></table>
<pre><code class="language-bash"># đang đứng ở lab4/; -c chỉ in số dòng khớp, không in mật khẩu ra màn hình
grep -c Passw0rd ~/.zsh_history ~/.bash_history truoc-chuyen.tfstate 2&gt;/dev/null</code></pre>
<p>(Lệnh này không chạy trong bài; tệp nào không có thì không hiện dòng.)</p>
<p>Lab gõ thẳng chuỗi vì đó là chuỗi giả. <strong>Ngoài đời không gõ bí mật thẳng vào dòng lệnh.</strong> Lấy nó từ trình quản lý bí mật, hoặc ít nhất để shell hỏi mà không hiện chữ; lịch sử khi đó chỉ ghi câu lệnh, không ghi giá trị:</p>
<pre><code class="language-bash">read -rs TF_VAR_db_password &amp;&amp; export TF_VAR_db_password    # dán giá trị rồi Enter</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Cho đội dữ liệu: tạo thư mục <code>du-lieu/</code> với một state riêng và nhận <code>reports</code> bằng khối <code>import</code> (ID lấy trong <code>ids-goc.json</code>). Đọc plan: với <code>terraform_data</code>, bài 4.4 cho thấy sau import vẫn có thể còn dòng sửa tại chỗ.</li>
<li>Sửa <code>ban.mjs</code> để in thêm danh sách địa chỉ khác nhau giữa mỗi bản và bản trước.</li>
<li>Viết <code>chan-huy.mjs</code>: đọc <code>terraform show -json</code> của một plan đã lưu, thoát mã 1 nếu có hành động <code>delete</code>. Thử nó trên plan sau khi đẩy <code>v001</code> (trong một bản sao của lab).</li>
<li>Có OpenTofu thì bật mã hoá state cho một bản sao của lab theo bài 4.3, rồi mở tệp trong <code>store/</code> xem còn đọc được không.</li>
</ul>

<h3>🛠 Mốc dự án 4: state từ xa có khoá và một buổi diễn tập có bấm giờ</h3>
<p>Lấy cấu hình mốc 3 của đề tài bạn đã đăng ký (nhiều bản ghi DNS từ một map). Chưa có mốc 3 thì dùng bản <code>app</code> của lab này đổi tên theo đề tài.</p>
<table><thead><tr><th>Đề tài</th><th>Vật phải cẩn thận nhất khi mổ sổ</th></tr></thead><tbody>
<tr><td>LabFlow (mặc định)</td><td>Nơi cất dữ liệu IoT; khoá gọi trợ lý AI không được vào state</td></tr>
<tr><td>Web đồ án nhóm SWP391</td><td>Ai trong nhóm đọc được kho state; ai được apply</td></tr>
<tr><td>Blog / portfolio</td><td>Bucket ảnh: đổi tên trong code không được thành huỷ</td></tr>
<tr><td>API Node.js có dev và prod</td><td>Hai môi trường, hai khoá <code>key</code> state khác nhau</td></tr>
<tr><td>Dịch vụ Spring Boot sau nginx</td><td>Mật khẩu CSDL: chỉ truyền tên tệp bí mật</td></tr>
<tr><td>Phòng lab tại nhà</td><td>Sổ mất là mất dấu máy ảo; bản sao nằm ngoài máy đó</td></tr>
<tr><td>Tự chọn</td><td>Vật có dữ liệu, mất là không dựng lại được</td></tr>
</tbody></table>
<p>Với kho thật, kho <code>http</code> tự viết <strong>không dùng được</strong> (không mật khẩu, không mã hoá). Một lựa chọn là Cloudflare R2 qua backend <code>s3</code>, đã giải thích ở bài 4.2:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.11.0" # use_lockfile chính thức từ 1.11

  backend "s3" {
    bucket = "labflow-tfstate"
    key    = "labflow/dev/terraform.tfstate"
    region = "auto"

    # Điền Cloudflare account ID của bạn (mã định danh, không phải mật khẩu).
    endpoints = { s3 = "https://ACCOUNT_ID.r2.cloudflarestorage.com" }

    use_lockfile   = true
    use_path_style = true

    # R2 không phải AWS: tắt các phép kiểm chỉ AWS mới có.
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Cloudflare, và 1.5.7 cũ hơn yêu cầu của tệp; tệp chỉ qua <code>terraform fmt -check</code>) — trên máy bạn, cần thấy:</strong> thêm gói đăng ký R2 trong dashboard (có bước thanh toán; vượt phần miễn phí hằng tháng thì bị tính tiền), tạo bucket riêng cho state, token R2 chỉ mở đúng bucket đó, đưa khoá qua <code>AWS_ACCESS_KEY_ID</code> và <code>AWS_SECRET_ACCESS_KEY</code> (không viết vào tệp). <code>init -migrate-state</code> chép sổ lên; plan sạch; rồi thử khoá ở zone thử theo ba bước dưới đây. R2 theo tài liệu đọc ở bài 4.2 chưa hỗ trợ bucket versioning, nên phải tự sao state. <strong>Đạt khi:</strong> bạn đã thấy tận mắt lượt thứ hai bị từ chối. Chưa thấy thì chưa tin là có khoá.</p></div>
<p><strong>Cách thử khoá cho chắc.</strong> Đừng bấm hai <code>apply</code> "cùng lúc": nếu không có thay đổi, hoặc thay đổi chạy rất nhanh, lượt đầu nhả khoá ngay, lượt hai chạy bình thường và bạn dễ kết luận sai là không có khoá. Hãy giữ khoá có chủ ý:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cửa sổ 1</span><span class="lz-t">Sửa rồi apply, dừng lại</span><span class="lz-d">Sửa một giá trị thử, chạy <code>terraform apply</code>, dừng ở câu hỏi <code>yes</code>. Khoá đang được giữ.</span></div>
<div class="lz-step"><span class="lz-k">Cửa sổ 2</span><span class="lz-t">terraform plan</span><span class="lz-d">Cùng thư mục cấu hình. Phải thấy <code>Error acquiring the state lock</code>.</span></div>
<div class="lz-step"><span class="lz-k">Cửa sổ 1</span><span class="lz-t">Trả lời no</span><span class="lz-d">Không có gì được apply, khoá được trả. Hoàn lại giá trị đã sửa.</span></div>
</div>
<p>Máy soạn thử ba bước này với <strong>kho lab, không phải R2</strong>. Cửa sổ 2 nhận được (trích phần đầu của lỗi):</p>
<div class="out">$ terraform plan
…
Error: Error acquiring the state lock

Error message: HTTP remote state already locked:
…</div>
<p>Với R2, dòng mô tả bên dưới có thể khác; dòng cần thấy là <code>Error acquiring the state lock</code>.</p>
<p>Không có tài khoản cloud thì nộp bản chạy với kho lab, ghi rõ như vậy. Nộp trong thư mục <code>moc-4/</code>:</p>
<ol>
<li>Cấu hình backend (không chứa khoá) và <code>.gitignore</code> đủ bốn mẫu ở trên.</li>
<li><code>BANG-CHUNG.md</code>: output lượt bị khoá từ chối; kết quả đếm chuỗi bí mật trong <code>state pull</code> (chỉ ghi con số).</li>
<li>Một lần đổi cấu trúc bằng <code>moved</code>, kèm plan có <code>0 to destroy</code>.</li>
<li><code>RUNBOOK-STATE.md</code>: state ở đâu, ai có quyền, sao lưu thế nào, khoá kẹt làm gì, khôi phục từng bước, tiêu chí xong.</li>
<li><code>DIEN-TAP.md</code>: tự gạch một dòng khỏi sổ <em>của môi trường thử</em>, khôi phục theo runbook, ghi số phút từ lúc phát hiện tới lúc plan sạch và chỗ nào bị kẹt.</li>
</ol>
<div class="callout ok"><p><strong>🎯 Đạt khi:</strong> người khác clone repo, đọc runbook, <code>init</code> và <code>plan</code> ra "No changes"; <code>git log -p</code> không chứa giá trị bí mật nào; buổi diễn tập có con số phút đo thật. Xong thì gắn tag <code>moc-4</code>. Mốc 5 sẽ tách thành module "site" và hai môi trường dev/prod.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm lại PR 4 với một tai nạn khác: <code>terraform -chdir=app state rm terraform_data.media</code>.</li>
<li>Trước khi chạy <code>plan</code>, viết ra giấy dòng tổng bạn đoán. Rồi plan.</li>
<li>Chạy <code>ban.mjs</code>, chọn phiên bản, viết một câu vì sao chọn nó.</li>
<li>Bấm giờ khôi phục, rồi chạy <code>cham.mjs</code>.</li>
</ol><p><strong>Đạt khi:</strong> <code>cham.mjs</code> in <code>6/6 checks pass</code> và bạn nói được vì sao không chọn bản ngay sau lúc gạch.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">State (sổ trạng thái)</span><span class="v">Tệp Terraform ghi địa chỉ nào trong code ứng với vật thật nào.</span></div>
<div class="kv"><span class="k">Backend (nơi cất state)</span><span class="v">Chỗ Terraform đọc, ghi và khoá sổ.</span></div>
<div class="kv"><span class="k">State lock (khoá state)</span><span class="v">Chốt để mỗi lúc chỉ một lượt chạy được ghi sổ.</span></div>
<div class="kv"><span class="k">Migration of state (chuyển sổ)</span><span class="v">Chép sổ sang backend mới bằng <code>init -migrate-state</code>.</span></div>
<div class="kv"><span class="k">Rotate (xoay bí mật)</span><span class="v">Thay giá trị mới và làm giá trị cũ hết tác dụng.</span></div>
<div class="kv"><span class="k">moved block (khối dời địa chỉ)</span><span class="v">Khai trong code rằng vật cũ nay mang địa chỉ mới.</span></div>
<div class="kv"><span class="k">Runbook (sổ tay xử lý)</span><span class="v">Các bước viết sẵn để làm theo khi có sự cố.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Trước khi mổ sổ: ghi lại ID và sao một bản, để có thứ mà so và mà quay về.</li>
<li>Chuyển backend chỉ xong khi plan sạch, khoá đã thử và bản cục bộ đã được xử lý.</li>
<li>State hiện tại sạch chưa phải là hết lộ: bản cũ còn mật khẩu, nên phải xoay.</li>
<li>Đổi địa chỉ dùng <code>moved</code>; đổi chủ thì bỏ quản lý, không để plan huỷ.</li>
<li>Khôi phục chọn bản mới nhất còn khớp code, không chọn bản nhiều vật nhất.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">Trang gốc: state dùng làm gì và các việc liên quan.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Terraform — backend s3</span><span class="lc-sub">Đối số, use_lockfile và khuyến cáo về phiên bản, dùng cho mốc dự án.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Terraform — Refactoring (moved)</span><span class="lc-sub">Dời tài nguyên vào module mà không tạo lại.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">AWS — tường trình sự cố S3 us-east-1 (02/2017)</span><span class="lc-sub">Một lệnh vận hành nhập sai đầu vào, và AWS đã thêm chốt gì sau đó.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — Chapter 4 quiz|||4.6 — Kiểm tra chương 4 (8 câu)",
      slug: "iac-4-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống của chương 4: sổ trống và sổ hỏng, khoá state và errored.tfstate, bí mật và quyền chỉ đọc, chuỗi moved và khôi phục từ phiên bản cũ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Quiz</span>
<h2>When state is in trouble, the fastest command is often the one that makes it worse</h2>
<p class="lead">Eight situations from Chapter 4, in lesson order. You have 12 minutes. For each one, ask three things: what is written in state (the notebook that records which real objects Terraform manages), who may be writing it right now, and what has already happened to the real objects. The behaviour behind these questions was run with Terraform 1.5.7 (an old version), using terraform_data (a built-in resource that only records values) and a small state server on the local machine; real S3, R2 or HCP Terraform may word their messages differently.</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: questions 1–2 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1 What state is</a>, questions 3–4 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2 Remote state and locking</a>, questions 5–6 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3 Securing state</a>, questions 7–8 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4 State surgery</a>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-5-lab">Lab 4</a> puts all four together; redo it if two or more answers were wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why an empty state makes plan want to create objects that already exist.</li>
<li>I can read a state error to the last line before touching a lock or the file.</li>
<li>I can say what a lock prevents and what it does not, and what to do with a stuck lock or errored.tfstate.</li>
<li>I can say whether a secret value, or only a reference to it, ends up in state, and what read-only access to state still allows.</li>
<li>I can predict a plan after a rename, with a complete and with a broken chain of moved blocks.</li>
<li>I can pick the right old version of state, push it, and say how I know the recovery is finished.</li>
</ul>
<h3>The thread of Chapter 4</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">4.1</span><span class="lz-t">What the notebook is</span><span class="lz-d">It maps each address in code to one real object. Lose it and Terraform forgets; secrets sit in it in clear text.</span></div>
<div class="lz-step"><span class="lz-k">4.2</span><span class="lz-t">Where it lives</span><span class="lz-d">A shared backend (where state is stored) with a lock, so one run writes at a time. Keep old versions.</span></div>
<div class="lz-step"><span class="lz-k">4.3</span><span class="lz-t">Who may read it</span><span class="lz-d">Narrow access, encryption, access logs, and keep secret values from passing through it.</span></div>
<div class="lz-step"><span class="lz-k">4.4</span><span class="lz-t">How to change it</span><span class="lz-d">moved (1.1+) and removed (1.7+) through review; state commands with a backup and a dry run.</span></div>
<div class="lz-step"><span class="lz-k">4.5</span><span class="lz-t">Prove it</span><span class="lz-d">Move state to a locked store, take the password out, refactor and recover without recreating anything.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — reaching for the override flag.</strong> force-unlock, -lock=false, -force and "just apply again" all make the message go away. None of them tells you who else was writing or what was already changed. Stop, copy the current state, find the cause, and only then choose a command. You are done when plan shows what you expect, usually No changes.</p></div>
<div class="callout warn"><p><strong>In a real project.</strong> In your first intern week, ask where state lives, what you may read, and who handles a stuck lock; do not run state commands on shared state by yourself. A common interview question is "what happens if two people apply at the same time": answer with the lock, then add what the lock does not check. For cuongthai.com (one VPS, Docker Compose, a deploy script), there is no Terraform state to protect yet; remote locked state becomes worth it with a second person, an apply from CI, or objects that would hurt to recreate.</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/locking" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — state locking</span><span class="lc-sub">What locking covers, force-unlock and why the lock ID is required.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/state/recover" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — recovering state</span><span class="lc-sub">force-unlock, state push and the checks that stop an unsafe overwrite.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra</span>
<h2>Khi cuốn sổ gặp chuyện, lệnh nhanh nhất thường là lệnh làm nó tệ hơn</h2>
<p class="lead">Tám tình huống của Chương 4, xếp theo thứ tự bài. Bạn có 12 phút. Với mỗi câu, hỏi ba điều: trong state (sổ trạng thái, ghi Terraform đang quản vật thật nào) đang có gì, ai có thể đang ghi nó, và vật thật đã bị làm gì rồi. Hành vi làm nên các câu hỏi đã được chạy bằng Terraform 1.5.7 (bản cũ), dùng terraform_data (tài nguyên dựng sẵn, chỉ ghi giá trị) và một kho state tí hon ngay trên máy; S3, R2 hay HCP Terraform thật có thể viết thông báo khác.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1–2 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-1-state-la-gi">4.1 State là gì</a>, câu 3–4 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2 State từ xa và khoá</a>, câu 5–6 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3 Bảo mật state</a>, câu 7–8 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">4.4 Phẫu thuật state</a>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-5-lab">Lab 4</a> gộp cả bốn bài; sai từ hai câu trở lên thì làm lại lab.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao sổ trống khiến plan (bản dự kiến thay đổi) đòi tạo những vật đã có sẵn.</li>
<li>Tôi đọc thông báo lỗi state tới dòng cuối rồi mới đụng vào khoá hay tệp.</li>
<li>Tôi nói được khoá chặn gì, không chặn gì, và làm gì khi khoá kẹt hoặc thấy errored.tfstate.</li>
<li>Tôi nói được trong state sẽ có giá trị bí mật hay chỉ có tham chiếu (tên chỗ cất), và quyền chỉ đọc state vẫn cho phép điều gì.</li>
<li>Tôi đoán được plan sau khi đổi tên, khi chuỗi khối moved (khai đã dời địa chỉ) còn đủ và khi bị đứt.</li>
<li>Tôi chọn được đúng phiên bản state cũ, đẩy nó lên, và nói được dấu hiệu nào cho thấy đã cứu xong.</li>
</ul>
<h3>Mạch của Chương 4</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">4.1</span><span class="lz-t">Cuốn sổ là gì</span><span class="lz-d">Nối mỗi địa chỉ trong code với một vật thật. Mất sổ thì Terraform quên; bí mật nằm rõ trong đó.</span></div>
<div class="lz-step"><span class="lz-k">4.2</span><span class="lz-t">Cất sổ ở đâu</span><span class="lz-d">Backend (nơi cất state) dùng chung, có khoá để mỗi lúc một lượt ghi. Giữ các bản cũ.</span></div>
<div class="lz-step"><span class="lz-k">4.3</span><span class="lz-t">Ai được đọc</span><span class="lz-d">Quyền hẹp, mã hoá, nhật ký truy cập, và đừng để giá trị bí mật đi qua sổ.</span></div>
<div class="lz-step"><span class="lz-k">4.4</span><span class="lz-t">Sửa sổ thế nào</span><span class="lz-d">moved (1.1+) và removed (bỏ quản lý, 1.7+) đi qua review; lệnh state thì sao lưu và chạy nháp trước.</span></div>
<div class="lz-step"><span class="lz-k">4.5</span><span class="lz-t">Chứng minh</span><span class="lz-d">Đưa sổ lên kho có khoá, rút mật khẩu, dời cấu trúc và cứu sổ mà không tạo lại vật nào.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — vớ ngay lấy cờ bỏ qua.</strong> force-unlock (gỡ khoá), -lock=false, -force và "apply lại phát nữa" đều làm thông báo biến mất. Không cái nào cho bạn biết ai khác đang ghi, hay cái gì đã bị đổi rồi. Dừng lại, chép bản state hiện tại, tìm nguyên nhân, rồi mới chọn lệnh. Xong việc là khi plan ra đúng điều bạn chờ đợi, thường là No changes.</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Tuần đầu thực tập, hãy hỏi state nằm đâu, mình được đọc gì, khoá kẹt thì ai xử lý; đừng tự chạy lệnh state trên sổ chung. Câu phỏng vấn hay gặp là "hai người apply cùng lúc thì sao": trả lời về khoá, rồi nói thêm điều khoá không kiểm. Với cuongthai.com (một VPS, Docker Compose, script deploy), hiện chưa có state Terraform nào phải giữ; state từ xa có khoá đáng công khi có người thứ hai, có CI (máy chạy tự động) chạy apply, hoặc có thứ mà tạo lại sẽ đau.</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state/locking" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — khoá state</span><span class="lc-sub">Khoá che những gì, force-unlock và vì sao phải đưa đúng ID của khoá.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/state/recover" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — khôi phục state</span><span class="lc-sub">force-unlock, state push và các chốt chặn việc ghi đè không an toàn.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A teammate clones the repository on a new laptop. State is local and listed in .gitignore. The two servers it describes are already running. After \"terraform init\", plan prints:\n\n  # terraform_data.server[\"api\"] will be created\n  # terraform_data.server[\"web\"] will be created\nPlan: 2 to add, 0 to change, 0 to destroy.\n\nWhat should the teammate do?|||Một đồng đội clone (tải bản sao) repo về laptop mới. State (sổ trạng thái) là tệp cục bộ và nằm trong .gitignore. Hai máy chủ mà code mô tả đang chạy sẵn. Sau \"terraform init\", plan (bản dự kiến thay đổi) in:\n\n  # terraform_data.server[\"api\"] will be created\n  # terraform_data.server[\"web\"] will be created\nPlan: 2 to add, 0 to change, 0 to destroy.\n\nĐồng đội nên làm gì?",
            "options": [
              "Apply: Terraform will find the running servers by name and adopt them|||Apply: Terraform sẽ tìm máy đang chạy theo tên rồi tự nhận về quản",
              "Apply: nothing is marked destroy, so the running servers cannot be affected|||Apply: không có dòng nào bị huỷ nên máy đang chạy không thể bị ảnh hưởng",
              "Do not apply: get access to the real state, because this machine sees an empty one|||Đừng apply: phải tới được cuốn sổ thật, vì máy này đang thấy sổ trống",
              "Do not apply yet: run \"terraform plan\" again so that refresh can discover them|||Khoan apply: chạy \"terraform plan\" lần nữa để bước refresh dò ra chúng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Terraform only knows objects recorded in state. With an empty state, the same code looks like a first build, so apply would make duplicates (or be refused where names must be unique). Refresh does not scan the account: it asks only about IDs already in state. \"Nothing to destroy\" is the tempting trap, since creating a second database or server is also damage. Restore or share the original state; if it is truly gone, import the objects.|||Terraform chỉ biết những vật có ghi trong state. Sổ trống thì cùng một code trông như lần dựng đầu tiên, nên apply sẽ tạo bản trùng (hoặc bị từ chối nếu tên bắt buộc duy nhất). Refresh (đọc lại) không quét cả tài khoản: nó chỉ hỏi về những ID đã có trong sổ. \"Không huỷ gì\" là cái bẫy hấp dẫn nhất, vì dựng thêm một máy chủ hay CSDL thứ hai cũng là thiệt hại. Hãy lấy lại hoặc dùng chung cuốn sổ gốc; mất hẳn thì import (nhận vật có sẵn vào sổ)."
          },
          {
            "question": "Someone edited terraform.tfstate by hand. Now plan fails:\n\nError: Error acquiring the state lock\n\nError message: 2 problems:\n\n- Unsupported state file format: The state file could not be parsed as JSON:\nsyntax error at byte offset 20.\n- Unsupported state file format: The state file does not have a \"version\"\nattribute, which is required to identify the format version.\n\nWhat is the right next step?|||Có người vừa sửa tay tệp terraform.tfstate. Giờ plan báo lỗi:\n\nError: Error acquiring the state lock\n\nError message: 2 problems:\n\n- Unsupported state file format: The state file could not be parsed as JSON:\nsyntax error at byte offset 20.\n- Unsupported state file format: The state file does not have a \"version\"\nattribute, which is required to identify the format version.\n\nBước đúng tiếp theo là gì?",
            "options": [
              "Keep a copy of the broken file, then restore the last good version of state|||Giữ một bản của tệp hỏng, rồi khôi phục phiên bản state tốt gần nhất",
              "Run \"terraform force-unlock\" to clear the lock named in the first line|||Chạy \"terraform force-unlock\" để gỡ cái khoá nêu ở dòng đầu tiên",
              "Run the plan again with -lock=false so that the lock step is skipped|||Chạy lại plan kèm -lock=false để bỏ qua hẳn bước lấy khoá",
              "Delete terraform.tfstate so that Terraform writes a clean new one|||Xoá terraform.tfstate để Terraform tự ghi ra một cuốn sổ mới sạch sẽ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Read the whole message: the file cannot be parsed as JSON. The headline mentions the lock only because that is the step during which Terraform failed to read the file. force-unlock and -lock=false are tempting because of that first line, but neither repairs a broken file. Deleting it loses the record of every object, and the next apply builds duplicates. Where to find the good version: with local state, look at terraform.tfstate.backup (the previous version, which may be older than reality or may not exist yet) or at your own backup; with a remote backend, take it from the version history (if versioning is on). Copy the broken file aside first, and after restoring run a plan to check.|||Đọc hết thông báo: tệp không đọc được như JSON. Dòng tiêu đề nhắc tới khoá chỉ vì Terraform hỏng đúng ở bước đó. force-unlock và -lock=false hấp dẫn vì dòng đầu, nhưng không cái nào sửa được tệp hỏng. Xoá tệp là mất ghi chép về mọi vật, và lần apply sau sẽ dựng bản trùng. Tìm bản tốt ở đâu: state cục bộ thì xem terraform.tfstate.backup (bản trước đó, có thể cũ hơn thực tế hoặc chưa có) hoặc bản sao lưu của bạn; backend (nơi cất state) từ xa thì lấy từ lịch sử phiên bản (nếu đã bật giữ phiên bản). Chép ra giữ tệp hỏng trước, khôi phục xong thì chạy plan để kiểm."
          },
          {
            "question": "A and B share a remote backend with locking. A has pulled a commit that changes the release from v1 to v2 and is applying it. B has NOT pulled it (the code still says v1) and runs:\n\n  terraform apply -lock-timeout=5m\n\nWhat happens to B?|||An và Bình dùng chung backend (nơi cất state) từ xa có khoá. An đã kéo commit đổi release từ v1 sang v2 và đang apply. Bình CHƯA kéo commit đó (code vẫn ghi v1) và chạy:\n\n  terraform apply -lock-timeout=5m\n\nChuyện gì xảy ra với Bình?",
            "options": [
              "B is refused as soon as the lock is seen, and has to start the command again|||Bình bị từ chối ngay khi gặp khoá và phải tự gõ lại lệnh từ đầu",
              "B waits, then Terraform stops because the code is older than the state|||Bình chờ, rồi Terraform dừng vì thấy code cũ hơn cuốn sổ hiện tại",
              "B waits, then Terraform merges both changes and keeps the newer v2|||Bình chờ, rồi Terraform gộp hai thay đổi và giữ giá trị mới hơn là v2",
              "B waits, then gets a plan that would replace v2 with v1 again|||Bình chờ, rồi nhận một plan sẽ thay v2 trở lại thành v1"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The lock only makes runs queue. After A releases it, B reads the new state and compares it with the code on B's machine, which still says v1, so the plan replaces v2 with v1. Terraform does not know which code is newer and does not merge. \"Refused at once\" is the default without -lock-timeout. The protection against old code is Git and process: update the branch, read the plan, apply from one place.|||Khoá chỉ bắt các lượt chạy xếp hàng. An trả khoá xong, Bình đọc sổ mới rồi so với code trên máy mình, vẫn ghi v1, nên plan thay v2 về v1. Terraform không biết code nào mới hơn và không gộp gì cả. \"Bị từ chối ngay\" là hành vi mặc định khi KHÔNG có -lock-timeout. Thứ chặn code cũ là Git và quy trình: cập nhật nhánh, đọc plan, apply từ một chỗ duy nhất."
          },
          {
            "question": "An apply against a remote backend ends like this (shortened):\n\nterraform_data.record: Creation complete after 0s\n\nError: Failed to persist state to backend\n... the state has been written\nto the file \"errored.tfstate\" in the current working directory.\n\nThe network is back. What now?|||Một lượt apply với backend từ xa kết thúc như sau (đã rút gọn):\n\nterraform_data.record: Creation complete after 0s\n\nError: Failed to persist state to backend\n... the state has been written\nto the file \"errored.tfstate\" in the current working directory.\n\nMạng đã có lại. Làm gì bây giờ?",
            "options": [
              "Run \"terraform apply\" again, since the backend never recorded the change|||Chạy lại \"terraform apply\", vì kho chưa hề ghi nhận thay đổi vừa rồi",
              "Run \"terraform state push errored.tfstate\", then check with a plan|||Chạy \"terraform state push errored.tfstate\", rồi kiểm lại bằng plan",
              "Delete errored.tfstate, since the state in the backend is still intact|||Xoá errored.tfstate, vì cuốn sổ nằm trong kho vẫn còn nguyên vẹn",
              "Commit errored.tfstate to Git so that the team cannot lose the record|||Commit errored.tfstate vào Git để cả đội không thể làm mất bản ghi này"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The object was created, but the backend still holds the old state; errored.tfstate is the only record of what just happened. Push it, then a plan should show no changes. Applying again is tempting, but Terraform itself warns that it creates a forked state, and it may build the object twice. The file also holds secrets in clear text, so it never goes into Git. If a lock is still stuck, confirm the run is dead before force-unlock.|||Vật đã được tạo nhưng kho vẫn giữ sổ cũ; errored.tfstate là bản ghi duy nhất của việc vừa làm. Đẩy nó lên, rồi plan phải không còn thay đổi. \"Apply lại\" dễ chọn, nhưng chính Terraform cảnh báo việc đó tạo ra sổ rẽ nhánh, và vật có thể bị tạo hai lần. Tệp này còn chứa bí mật dạng rõ nên không bao giờ đưa vào Git. Nếu khoá còn kẹt, xác nhận lượt chạy đã chết rồi mới force-unlock."
          },
          {
            "question": "The application needs a database password. Which of these resource definitions keeps the password VALUE out of the state file?|||Ứng dụng cần mật khẩu CSDL. Cách khai báo nào sau đây giữ được GIÁ TRỊ mật khẩu nằm ngoài tệp state?",
            "options": [
              "input = var.db_password, where the variable has sensitive = true|||input = var.db_password, với biến được khai sensitive = true",
              "input = sensitive(file(var.secret_file)), reading it from a protected file|||input = sensitive(file(var.secret_file)), đọc từ một tệp được bảo vệ",
              "input = var.db_password, plus an output of it marked sensitive = true|||input = var.db_password, thêm output của nó được đánh sensitive = true",
              "input = var.secret_file, a path that the application opens at run time|||input = var.secret_file, một đường dẫn mà ứng dụng tự mở lúc chạy"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Only the path travels through Terraform, so only the path is stored. Run with a fake password on 1.5.7, the three other versions left it in state (2, 2 and 3 matching lines) and the path version left 0. file() is the tempting answer: it pulls the content into Terraform, and sensitive() only hides it on screen. A password that was already written stays in older copies, so rotate it.|||Chỉ đường dẫn đi qua Terraform nên sổ chỉ ghi đường dẫn. Chạy thử với mật khẩu giả trên 1.5.7, ba cách kia đều để nó lại trong state (2, 2 và 3 dòng khớp), cách truyền đường dẫn để lại 0. file() là phương án dễ bị lừa nhất: nó kéo nội dung vào Terraform, còn sensitive() chỉ che trên màn hình. Mật khẩu đã lỡ ghi vẫn nằm trong các bản cũ, nên phải xoay (đổi mới)."
          },
          {
            "question": "An intern gets READ-ONLY access to the production state store, \"so nothing can be changed\". The cloud token on the same laptop can still modify resources. The code differs from production and the intern runs:\n\n  terraform apply -auto-approve -lock=false\n\nWhat is the result?|||Một intern được cấp quyền CHỈ ĐỌC trên kho state production, \"cho khỏi sửa được gì\". Token cloud trên cùng laptop thì vẫn sửa được tài nguyên. Code đang khác production và intern chạy:\n\n  terraform apply -auto-approve -lock=false\n\nKết quả là gì?",
            "options": [
              "Resources are changed for real, then saving the new state fails|||Tài nguyên bị đổi thật, sau đó bước ghi sổ mới thất bại",
              "Nothing changes: Terraform checks write access to state before it starts|||Không gì đổi: Terraform kiểm quyền ghi sổ trước khi bắt đầu làm",
              "Only the plan is shown, because -lock=false turns the run into read-only|||Chỉ hiện plan, vì -lock=false biến cả lượt chạy thành chỉ đọc",
              "Resources are changed and the state store records them despite the role|||Tài nguyên bị đổi và kho vẫn ghi lại được dù vai chỉ có quyền đọc"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Permission on state guards the notebook, not the infrastructure. In the run on a local state server that refused writes, the old resource was destroyed and a new one created, then the save failed with HTTP 403 and errored.tfstate appeared. Without -lock=false, on a backend where taking the lock needs write permission, the run stops right at the lock step with nothing changed (the same server, run without the flag, did exactly that); this flag is what skips that checkpoint. Do not treat the checkpoint as a permission layer: anyone who can type the flag can get past it. The tempting belief is that read-only state means harmless. Give viewers a read-only provider token too, keep write tokens in CI, and remember that reading state already exposes its secrets.|||Quyền trên state giữ cuốn sổ, không giữ hạ tầng. Chạy thử với một kho cục bộ từ chối ghi: tài nguyên cũ đã bị xoá, cái mới đã được tạo, rồi bước lưu mới lỗi HTTP 403 và sinh errored.tfstate. Không có -lock=false, trên backend mà việc lấy khoá cần quyền ghi, lượt chạy sẽ dừng ngay ở bước lấy khoá, chưa đổi gì (chạy cùng kho đó mà bỏ cờ thì đúng như vậy); chính cờ này bỏ qua chốt đó. Đừng coi đó là lớp phân quyền: ai gõ được cờ là vượt được. Niềm tin dễ mắc là \"chỉ đọc state thì vô hại\". Người chỉ xem phải nhận cả token nhà cung cấp loại chỉ đọc, token ghi để ở CI (máy chạy tự động), và nhớ rằng đọc được state là đã thấy bí mật."
          },
          {
            "question": "A resource was refactored twice: terraform_data.uploads, then module.storage, then module.store. Dev applied each step. Prod has never applied either, so its state still says terraform_data.uploads. A \"cleanup\" PR keeps only:\n\n  moved {\n    from = module.storage\n    to   = module.store\n  }\n\nWhat will the prod plan show?|||Một tài nguyên được sắp xếp lại hai lần: terraform_data.uploads, rồi module.storage, rồi module.store. Dev đã apply từng bước. Prod chưa apply bước nào nên sổ vẫn ghi terraform_data.uploads. Một PR (đề nghị gộp mã) \"dọn dẹp\" chỉ giữ lại:\n\n  moved {\n    from = module.storage\n    to   = module.store\n  }\n\nPlan của prod sẽ ra gì?",
            "options": [
              "0 to add, 0 to destroy: Terraform matches the object by its input value|||0 to add, 0 to destroy: Terraform ghép đúng vật nhờ giá trị input giống nhau",
              "1 to add, 1 to destroy: nothing links the old prod address to the new one|||1 to add, 1 to destroy: không còn gì nối địa chỉ cũ của prod với địa chỉ mới",
              "An error, because module.storage does not exist in the prod state|||Báo lỗi, vì module.storage không hề tồn tại trong state của prod",
              "1 to add, 0 to destroy: the old object is simply left unmanaged|||1 to add, 0 to destroy: vật cũ chỉ đơn giản là bị bỏ lại, không ai quản"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Terraform identifies objects by address. The remaining block starts at an address prod never had, so it silently does nothing: the old address is no longer in the code (destroy) and the new one is not in state (create). Expecting an error is tempting, but a from that matches nothing is not an error. With both moved blocks, the same state planned 0 to add, 0 to change, 0 to destroy. Keep the chain until every state has applied it.|||Terraform nhận ra vật bằng địa chỉ. Khối còn lại xuất phát từ một địa chỉ prod chưa từng có, nên nó im lặng không làm gì: địa chỉ cũ không còn trong code (huỷ), địa chỉ mới chưa có trong sổ (tạo). \"Sẽ báo lỗi\" nghe hợp lý, nhưng from không khớp gì thì không phải là lỗi. Để đủ hai khối moved (khai đã dời địa chỉ), cùng cuốn sổ đó cho 0 to add, 0 to change, 0 to destroy. Giữ cả chuỗi cho tới khi mọi state đã apply."
          },
          {
            "question": "The state backend keeps versions:\n\n  v1  serial=1  db, reports, web\n  v2  serial=2  db, web\n  v3  serial=3  db, logs, web\n  v4  serial=4  logs\n\nAt v2, reports was handed to another team (its block was removed from code). v4 is an accident: two entries were removed by mistake. The code declares db, web and logs. How do you recover?|||Kho state giữ các phiên bản:\n\n  v1  serial=1  db, reports, web\n  v2  serial=2  db, web\n  v3  serial=3  db, logs, web\n  v4  serial=4  logs\n\nỞ v2, reports đã được giao cho đội khác (khối của nó bị gỡ khỏi code). v4 là tai nạn: gạch nhầm hai dòng. Code hiện khai db, web và logs. Khôi phục thế nào?",
            "options": [
              "Push v1 with a higher serial, because it holds the most entries of all|||Đẩy v1 kèm serial cao hơn, vì đó là bản có nhiều dòng nhất trong lịch sử",
              "Push the v3 file unchanged, because it was the last good version|||Đẩy nguyên tệp v3 không sửa gì, vì đó là bản tốt cuối cùng trước tai nạn",
              "Push a copy of v3 with serial set above 4, then expect a clean plan|||Đẩy một bản chép của v3 đặt serial lớn hơn 4, rồi plan phải sạch",
              "Run apply, so that db and web are written back into the current state|||Chạy apply để db và web được ghi trở lại vào cuốn sổ hiện tại"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "v3 matches the code. Pushed unchanged it is refused (\"cannot import state with serial 3 over newer state with serial 4\"), so raise the serial in a copy; the plan then shows No changes. v1 looks most complete and is the trap: it brings reports back, and the plan wants to destroy the other team's object and create logs again. Apply would create second copies of db and web. Save the broken version first and do not use -force.|||v3 khớp với code. Đẩy nguyên thì bị từ chối (\"cannot import state with serial 3 over newer state with serial 4\"), nên chép ra rồi tăng serial (số thứ tự bản ghi); sau đó plan báo No changes. v1 trông đầy đủ nhất và chính là cái bẫy: nó mang reports về sổ, và plan đòi huỷ vật của đội khác, đồng thời tạo lại logs. Còn apply sẽ tạo bản thứ hai của db và web. Nhớ giữ lại bản đang hỏng trước, và đừng dùng -force."
          }
        ]
      },
    },
  ],
};
