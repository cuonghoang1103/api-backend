/**
 * infrastructure-as-code — Section 0 — Why infrastructure should be code / Mục 0 — Vì sao hạ tầng nên là code
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T08:55. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — Why infrastructure should be code|||Mục 0 — Vì sao hạ tầng nên là code",
  description: "Từ server \"bông tuyết\" gõ tay tới hạ tầng dựng lại được.",
  lessons: [
    {
      title: "Start here (1/2) — What Infrastructure as Code is, its history, and the outages caused by hand-built servers|||Bắt đầu tại đây (1/2) — Infrastructure as Code là gì, lịch sử, và những sự cố do server dựng tay",
      slug: "iac-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Infrastructure as Code là gì, ra đời thế nào, những sự cố do thao tác tay, công thức Terraform đầu tiên chạy thật và dự án xuyên suốt khoá.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (1/2) — What IaC is, its history, and outages from hand-built servers|||Bắt đầu tại đây (1/2) — IaC là gì, lịch sử, và sự cố do server dựng tay
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2)</span>
<h2>Infrastructure as Code turns your memory of a server into text that anyone can read, review and run again</h2>
<p class="lead">You may have built a VPS yourself: installed Docker, edited nginx, typed a string of commands over SSH. If that machine disappeared tomorrow, could you rebuild it exactly? This lesson answers what Infrastructure as Code is, where it came from, which outages show why it matters, and what you will be able to do after this course.</p>
<p>The first word to understand is <strong>infrastructure</strong>: everything under your application code that lets it run. Examples: servers, DNS records (the phone book that turns a domain name into an IP address), firewalls, image storage, databases, installed packages. For cuongthai.com that means Cloudflare, one VPS (a rented virtual server), nginx, Docker Compose, PostgreSQL, Redis and Cloudflare R2 (Cloudflare's file storage).</p>

<h3>A written recipe instead of the chef's memory</h3>
<p>Picture a noodle shop that wants a second branch. The head chef keeps everything in their head. On the chef's day off, someone else cooks "the way they remember it", and the broth tastes different. A shop that wants a chain has to <em>write the recipe down</em>: which ingredients, how much, in which order. The paper can be copied, reviewed and corrected, and you can see who changed it.</p>
<p><strong>Infrastructure as Code</strong> (IaC) is that recipe for servers and services. You describe infrastructure in text files, keep them in Git, and let a tool read the files and create or change the infrastructure to match. Three phrases to remember: <em>written down</em>, <em>versioned</em>, <em>done by a machine</em>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-1-vi-sao">Cloud AWS 11.1 — Why clicking does not scale</a>: two environments built by hand drift apart, while two built from the same Terraform file are identical. We do not measure that again. This lesson stands one level higher: history, outages, the tool map and the path through the whole course.</p></div>
<div class="kv-grid">
<div class="kv"><span class="k">Declarative</span><span class="v">You describe the result you want ("3 machines, 1 DNS record") and the tool works out the steps. Like handing a cook a photo of the finished dish.</span></div>
<div class="kv"><span class="k">Imperative</span><span class="v">You list each step ("install package A, then edit file B"). A bash deploy script works this way.</span></div>
<div class="kv"><span class="k">Idempotent</span><span class="v">Running it once or ten times gives the same result. Like a housekeeper who skips chores already done.</span></div>
<div class="kv"><span class="k">State</span><span class="v">Terraform's ledger of "which resources I manage". Like a land title that records which plot is yours.</span></div>
<div class="kv"><span class="k">Drift</span><span class="v">Real infrastructure differs from the code, usually because someone edited by hand. Like a wall repainted without telling anyone.</span></div>
</div>
<p>The Terraform loop, the main tool in the first half of the course, has four steps. A <strong>plan</strong> is the quotation before renovating a house. An <strong>apply</strong> is the moment the builders start breaking walls.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write</span><span class="lz-d">Describe the wanted infrastructure in <code>.tf</code> files and commit them to Git.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Plan</span><span class="lz-d">The tool compares code with state and reality, then prints what it would create, change or destroy. Nothing is touched yet.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Apply</span><span class="lz-d">After a person has read the plan and agreed, the tool carries out the changes.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Record state</span><span class="lz-d">The result is written to state, so the next plan knows what already exists.</span></div>
</div>
<div class="callout warn"><p><strong>The plan you read is not automatically the plan that runs.</strong> <code>terraform apply</code> without a plan file makes a <em>new</em> plan. If code, state or real infrastructure changed in between, it can differ from the one reviewed on the pull request. So CI saves the plan with <code>terraform plan -out=tfplan</code> and, after approval, runs <code>terraform apply tfplan</code> (see "How it is done at a company"). On your own computer, read the plan that <code>apply</code> prints, and only then type yes.</p></div>

<h3>Pets or cattle — and the "snowflake" server</h3>
<p>The trade has a well-known picture: <strong>pets vs cattle</strong>. A pet has a name and you nurse it back to health at any cost. Cattle are numbered, and a sick one is replaced. A "pet" server is tended by hand for years and nobody dares switch it off. A "cattle" server is built from code; when it breaks you delete it and build another. Randy Bias writes (post of 29 September 2016) that he took the analogy from a Bill Baker presentation about scaling SQL Server and then put it in the context of cloud.</p>
<p>Its close relative is the <strong>snowflake server</strong>: no two snowflakes are alike. Martin Fowler used the name in a note dated 10 July 2012 for a server adjusted by hand until nobody can reproduce it.</p>
<table>
<thead><tr><th></th><th>Pet server</th><th>Cattle server</th></tr></thead>
<tbody>
<tr><td>How it is built</td><td>Typed by hand over SSH, from memory and scattered notes</td><td>By running committed code</td></tr>
<tr><td>When it breaks</td><td>Repaired in place, often at midnight</td><td>Replaced, then data is loaded back</td></tr>
<tr><td>Who understands its setup</td><td>The person who built it</td><td>Anyone who can read the repository</td></tr>
<tr><td>A second environment</td><td>Built again from scratch, easy to drift</td><td>Same code, different variables</td></tr>
</tbody>
</table>
<p>Honestly, the VPS running cuongthai.com is a "pet". Docker images are built on a home machine, the VPS only pulls and swaps them, GitHub Actions does not build or deploy (it runs lint, typecheck and a scheduled disk clean-up job), deployment is the <code>deploy-nha.sh</code> script, and secrets live in a <code>.env</code> file under <code>/opt</code>. The application side is fairly automated. <em>The machine and the things around it</em> still live partly in the operator's head. A machine holding a database cannot be thrown away like cattle: the data must be backed up and restorable first.</p>

<h3>History: thirty years from scripts to declared infrastructure</h3>
<p>Administrators used to log in to each machine and type commands, or write private scripts. The more machines, the more they differed. The tools below appeared one after another to fix that.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1993</span><div class="lz-nbody"><div class="lz-ntitle">CFEngine</div><div class="lz-nsub">Mark Burgess, then at Oslo University, wrote it to automate a small group of workstations. Core idea: describe the state a machine should have and let the tool bring it there.</div></div></div>
<div class="lz-node"><span class="lz-badge">2005</span><div class="lz-nbody"><div class="lz-ntitle">Puppet</div><div class="lz-nsub">The Puppet company was founded by Luke Kanies. An agent (a program living on each machine) regularly pulls configuration and corrects the machine.</div></div></div>
<div class="lz-node"><span class="lz-badge">2009</span><div class="lz-nbody"><div class="lz-ntitle">Chef</div><div class="lz-nsub">Released in January 2009. Configuration is written as "recipes" grouped into "cookbooks".</div></div></div>
<div class="lz-node"><span class="lz-badge">2012</span><div class="lz-nbody"><div class="lz-ntitle">Ansible</div><div class="lz-nsub">Written by Michael DeHaan. No agent needed: it connects over SSH and follows a task list written in YAML. Red Hat acquired it in 2015.</div></div></div>
<div class="lz-node"><span class="lz-badge">2014</span><div class="lz-nbody"><div class="lz-ntitle">Terraform</div><div class="lz-nsub">HashiCorp released the first version on 28 July 2014. Its focus is <em>creating</em> resources (machines, networks, DNS) across many providers, in a declarative language called HCL.</div></div></div>
<div class="lz-node"><span class="lz-badge">8/2023</span><div class="lz-nbody"><div class="lz-ntitle">Licence change</div><div class="lz-nsub">HashiCorp moved Terraform from MPL 2.0 (open source) to the Business Source License 1.1.</div></div></div>
<div class="lz-node"><span class="lz-badge">9/2023</span><div class="lz-nbody"><div class="lz-ntitle">OpenTofu</div><div class="lz-nsub">Announced by the Linux Foundation on 20 September 2023 (formerly OpenTF), an open-source fork responding to the licence change.</div></div></div>
</div>
<p>Sources for the dates: OpenTofu and the licence change follow the Linux Foundation announcement (card at the end). The 1993–2014 dates were checked against the English Wikipedia article of each tool (a secondary source, read on 8 December 2026).</p>
<p>Why should a licence matter to you? At work you may meet both the <code>terraform</code> and the <code>tofu</code> command. The syntax and thinking are very close, but the two projects evolve separately, so do not assume every feature matches. Before using one in a product, read the licence of the exact version in use.</p>

<h3>Outage 1 — Knight Capital 2012: one server unlike the others</h3>
<p>In 2012 the US trading firm Knight Capital installed new trading code on a group of servers. One server was not updated like the rest. Old code still on that machine became active again and the company suffered very large losses in a short time. Cloud AWS 11.1 already tells this story, so we keep only the lesson: <strong>"seven machines right, one machine wrong" is how hand work fails</strong>.</p>
<ul>
<li><strong>IaC helps:</strong> the machine list lives in a file, the tool acts on <em>every</em> machine in it, and the next run reports which one differs.</li>
<li><strong>IaC does not help:</strong> a machine missing from the list does not exist for the tool. A bug in the new code gets installed faithfully on every machine.</li>
</ul>

<h3>Outage 2 — Amazon S3 us-east-1, 28 February 2017: one mistyped input</h3>
<p>S3 is the AWS file storage service; us-east-1 is one of its regions. According to the official AWS summary: at 9:37AM PST an authorised team member, following an established playbook (a written procedure), ran a command meant to remove <em>a small number</em> of servers from a subsystem used for billing. One input was entered incorrectly, so more servers were removed than intended. Two other important subsystems (index and placement) lost too much capacity and needed a full restart. Meanwhile S3 in that region could not serve requests. AWS records that S3 was operating normally again at 1:54PM PST.</p>
<p>Afterwards AWS said it had changed the tool to remove capacity <em>more slowly</em> and added a <em>safeguard</em>: no removal that would take a subsystem below its minimum required capacity.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Intent</span><span class="lz-t">Remove a few servers</span><span class="lz-d">Ordinary maintenance, a written procedure, an authorised person.</span></div>
<div class="lz-step"><span class="lz-k">Action</span><span class="lz-t">One wrong input</span><span class="lz-d">The command was still valid, so it ran.</span></div>
<div class="lz-step"><span class="lz-k">Spread</span><span class="lz-t">Other subsystems lose servers</span><span class="lz-d">Full restart required.</span></div>
<div class="lz-step"><span class="lz-k">Root fix</span><span class="lz-t">The tool refuses</span><span class="lz-d">Slower removal and a floor it will not cross.</span></div>
</div>
<p><strong>What if it were your Terraform?</strong> You would have two layers that typing by hand lacks: a plan that prints how many resources are about to be destroyed, and <code>validation</code> rules that can reject nonsense values. Both only work if someone reads the plan and someone wrote the rule. You will see exactly this in the hands-on part.</p>

<h3>Three real stories from cuongthai.com itself</h3>
<table>
<thead><tr><th>What happened</th><th>Why</th><th>What IaC helps</th><th>What IaC does NOT help</th></tr></thead>
<tbody>
<tr><td><code>deploy-nha.sh</code> never deployed nginx changes</td><td>The config file was bind-mounted (attached from the host disk into the container), so it sat outside the Docker image</td><td>Every config file has to be declared; a missing one shows up in review</td><td>A file nobody declared is still invisible to the tool</td></tr>
<tr><td>An SSH setting was written but had no effect: the drop-in file <code>70-…</code> lost to <code>50-cloud-init</code></td><td><code>sshd</code> keeps the <em>first</em> value it reads, and <code>50-</code> is read before <code>70-</code></td><td>A playbook uses the right file name and re-checks after writing</td><td>"File written" does not mean "in effect"; verify with <code>sshd -T</code></td></tr>
<tr><td>The VPS disk filled up with build cache</td><td>Builds leave data that piles up</td><td>The clean-up schedule is declared, so a rebuilt machine does not forget it</td><td>IaC does not watch disk usage; that is monitoring</td></tr>
</tbody>
</table>
<p>One more story is worth remembering. On 3 July 2026, two deploy processes both started on a push to <code>main</code> and raced each other, and the feed returned error 500 because the database schema lagged behind the new image. The fix was a single deploy path with a fixed order. Terraform faces the same danger when two people apply at once, and handles it with <strong>state locking</strong> — the "work in progress, do not enter" sign taught in Chapter 4.</p>
<p>The story of bind mounts and inodes (an inode is a file's ID number inside the file system) is covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1 — Compose on a VPS</a>. This course handles it with Ansible in lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-4-compose">8.4</a>.</p>
<div class="callout danger"><p><strong>The attacker's view:</strong> an IaC repository is a map of your whole house. Whoever reads it knows which machines you have and which ports are open. Whoever reads the state file may see secrets too, because Terraform stores sensitive values in plain text in state, even when marked <code>sensitive</code>. Whoever can <em>change</em> the repository, with an automatic apply path, can change your infrastructure. Defence: private repository, every change through a reviewed pull request, narrowly scoped tokens, state kept where few can read it, never commit <code>terraform.tfstate</code>.</p></div>
<p>IaC also does not replace backups. In the GitLab.com incident of 31 January 2017, data on the primary database server was removed by mistake, several backup mechanisms did not work as expected, and some changes were lost for good. Code can rebuild <em>the machine</em>, not <em>the data</em>. A backup is trustworthy only once you have rehearsed the restore.</p>

<h3>Step by step: your first recipe</h3>
<p>This part really runs on your computer, with no cloud account. We use <code>terraform_data</code>: a resource built into Terraform that only records values in state and creates nothing in the real world. Treat it as a "paper server" for learning to read plans.</p>
<p>Install Terraform from the official page (card at the end). On macOS the page gives Homebrew instructions; Windows and Linux have their own packages. The course builds the full lab in lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1</a>.</p>
<pre><code class="language-bash"># macOS (Homebrew)
brew tap hashicorp/tap
brew install hashicorp/tap/terraform
terraform version
mkdir iac-bai-0 &amp;&amp; cd iac-bai-0</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine already had Terraform and did not reinstall it) — on your machine you should see:</strong> <code>terraform version</code> prints a version number. Done when the command does not say "command not found". Output here was captured with Terraform 1.5.7 (macOS arm64), an old release; the current release when writing (8 December 2026) was 1.17.3, so wording on your machine may differ a little (the <code>terraform graph</code> output differs a lot, as explained there).</p></div>
<p>Create <code>main.tf</code> in that folder. Read it like a recipe: three "servers", one "DNS record" pointing at <code>web-1</code>, and a rule that forbids going below two servers.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "servers" {
  type = map(string)
  default = {
    "web-1" = "web"
    "web-2" = "web"
    "db-1"  = "database"
  }

  validation {
    condition     = length(var.servers) &gt;= 2
    error_message = "Refusing to go below 2 servers."
  }
}

variable "app_version" {
  type    = string
  default = "1.0.0"
}

resource "terraform_data" "server" {
  for_each         = var.servers
  triggers_replace = each.value
  input = {
    name        = each.key
    role        = each.value
    app_version = var.app_version
  }
}

resource "terraform_data" "dns_record" {
  input = {
    name   = "labflow.example.com"
    target = terraform_data.server["web-1"].input.name
  }
}

output "summary" {
  value = [for k, s in terraform_data.server : "&#36;{k}: &#36;{s.input.role} v&#36;{s.input.app_version}"]
}</code></pre>
<p>A <code>variable</code> is a blank in the recipe. <code>for_each</code> means "make one copy for each line in the list". An <code>output</code> is what gets printed at the end. You do not need to remember the syntax yet; Chapters 2 and 3 teach it properly.</p>
<pre><code class="language-bash">terraform init
terraform validate
terraform plan</code></pre>
<p><code>init</code> prepares the working directory, <code>validate</code> checks syntax, <code>plan</code> prints the quotation. Real output (trimmed):</p>
<div class="out">$ terraform init -no-color
…
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
…
$ terraform validate -no-color
Success! The configuration is valid.</div>
<div class="out">$ terraform plan -no-color
…
  + create
…
  # terraform_data.server["db-1"] will be created
  + resource "terraform_data" "server" {
      + id               = (known after apply)
      + input            = {
          + app_version = "1.0.0"
          + name        = "db-1"
          + role        = "database"
        }
      + output           = (known after apply)
      + triggers_replace = "database"
…
Plan: 4 to add, 0 to change, 0 to destroy.</div>
<p><code>+</code> means "will be created". The line <code>Plan: 4 to add, 0 to change, 0 to destroy</code> is the first one to read, every time. <code>(known after apply)</code> means the value is only known once the work is done.</p>
<pre><code class="language-bash">terraform apply      <span class="tok-comment"># read the plan it prints, then type yes</span>
terraform plan
terraform state list</code></pre>
<div class="out">terraform_data.server["web-1"]: Creating...
terraform_data.server["db-1"]: Creating...
terraform_data.server["web-2"]: Creating...
terraform_data.server["web-1"]: Creation complete after 0s [id=8938f75b-9a61-e9a9-508a-d15aab077a50]
terraform_data.server["web-2"]: Creation complete after 0s [id=3b11b2d1-b6ea-3c28-a58f-85a8ab37684d]
terraform_data.server["db-1"]: Creation complete after 0s [id=36a77514-9385-6032-97d2-951856a7a20e]
terraform_data.dns_record: Creating...
terraform_data.dns_record: Creation complete after 0s [id=2f31f275-31c7-608c-e1c6-26bca8fa9644]
…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

summary = [
  "db-1: database v1.0.0",
  "web-1: web v1.0.0",
  "web-2: web v1.0.0",
]</div>
<div class="out">$ terraform plan -no-color
…
No changes. Your infrastructure matches the configuration.
…
$ terraform state list
terraform_data.dns_record
terraform_data.server["db-1"]
terraform_data.server["web-1"]
terraform_data.server["web-2"]</div>
<p>Two important things. First, running <code>plan</code> again finds <em>nothing to do</em> — that is idempotency. Second, <code>state list</code> shows the ledger holding four resources. The ledger is the file <code>terraform.tfstate</code> next to <code>main.tf</code>. Lose it and Terraform believes the house was never built and plans to build a new one.</p>

<h3>Change one line, read three kinds of marks</h3>
<p>You can edit a <code>default</code> value in the file and run <code>plan</code> again, or pass a new value with <code>-var</code> as below. These are plans only, with no apply, so nothing changes. The commands are written for bash/zsh; Windows PowerShell quotes differently, so editing <code>default</code> in the file is easiest there.</p>
<pre><code class="language-bash">terraform plan -var app_version=1.1.0</code></pre>
<div class="out">  ~ update in-place
…
  # terraform_data.server["db-1"] will be updated in-place
  ~ resource "terraform_data" "server" {
        id               = "36a77514-9385-6032-97d2-951856a7a20e"
      ~ input            = {
          ~ app_version = "1.0.0" -&gt; "1.1.0"
            name        = "db-1"
            # (1 unchanged attribute hidden)
…
Plan: 0 to add, 3 to change, 0 to destroy.</div>
<p><code>~</code> means <strong>update in place</strong>: the resource keeps its <code>id</code> and only attributes change. Now change the role of <code>web-2</code>:</p>
<pre><code class="language-bash">terraform plan -var 'servers={"web-1"="web","web-2"="worker","db-1"="database"}'</code></pre>
<div class="out">  # terraform_data.server["web-2"] must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "3b11b2d1-b6ea-3c28-a58f-85a8ab37684d" -&gt; (known after apply)
      ~ input            = {
            name        = "web-2"
          ~ role        = "web" -&gt; "worker"
            # (1 unchanged attribute hidden)
        }
      ~ output           = {
          - app_version = "1.0.0"
          - name        = "web-2"
          - role        = "web"
        } -&gt; (known after apply)
      ~ triggers_replace = "web" -&gt; "worker"
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p><code>-/+</code> means <strong>replace</strong>: destroy the old one, create a new one, and the <code>id</code> changes. Here that is because we declared <code>triggers_replace = each.value</code>. On a real machine, a <code>-/+</code> on a database server can mean lost data.</p>
<p>Now suppose someone deletes the <code>db-1</code> line from the list by mistake:</p>
<pre><code class="language-bash">terraform plan -var 'servers={"web-1"="web","web-2"="web"}'</code></pre>
<div class="out">  # terraform_data.server["db-1"] will be destroyed
  # (because key ["db-1"] is not in for_each map)
  - resource "terraform_data" "server" {
…
Plan: 0 to add, 0 to change, 1 to destroy.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "we have a validation rule, so deleting by mistake cannot happen".</strong> Our rule only requires at least 2 servers. Removing <code>db-1</code> leaves exactly 2, so the rule lets it pass and the plan intends to <em>destroy the database</em>. A tool blocks only what you wrote. Avoid it: always read the <code>Plan:</code> line and every <code>will be destroyed</code> line; further down we try <code>prevent_destroy</code> (Chapter 3 covers it), Chapter 10 teaches machine checks on plans.</p></div>
<p>The <code>validation</code> rule only speaks up when a single server is left — a tiny version of the "minimum floor" AWS added after 2017:</p>
<pre><code class="language-bash">terraform plan -var 'servers={"web-1"="web"}'</code></pre>
<div class="out">Error: Invalid value for variable

  on main.tf line 5:
   5: variable "servers" {
    ├────────────────
    │ var.servers is map of string with 1 element

Refusing to go below 2 servers.

This was checked by the validation rule at main.tf:13,3-13.
[exit 1]</div>
<p>A different safeguard, <code>prevent_destroy</code>, does stop the <code>db-1</code> case. Add a <code>lifecycle</code> block to <code>main.tf</code> in <code>iac-bai-0</code>, then run the plan that removes <code>db-1</code> again (no apply needed first, because the three machines are already in state). The <code>server</code> resource becomes:</p>
<pre><code class="language-text">resource "terraform_data" "server" {
  for_each         = var.servers
  triggers_replace = each.value
  lifecycle {
    prevent_destroy = true
  }
  input = {
    name        = each.key
    role        = each.value
    app_version = var.app_version
  }
}</code></pre>
<pre><code class="language-bash">terraform plan -var 'servers={"web-1"="web","web-2"="web"}'</code></pre>
<div class="out">Error: Instance cannot be destroyed

  on main.tf line 24:
  24: resource "terraform_data" "server" {

Resource terraform_data.server["db-1"] has lifecycle.prevent_destroy set, but
the plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
[exit 1]</div>
<p>Terraform refuses to build the plan. Know its limit: if someone deletes the <em>whole</em> <code>resource</code> block from the code, the <code>prevent_destroy</code> line disappears with it and so does the protection.</p>
<div class="callout warn"><p><strong>Delete the <code>lifecycle</code> block NOW, before going on</strong> (otherwise the <code>terraform destroy</code> below will be refused with <code>Instance cannot be destroyed</code>).</p></div>
<p>Finally, ask Terraform what depends on what:</p>
<pre><code class="language-bash">terraform graph
terraform destroy    <span class="tok-comment"># clean up the exercise, type yes</span></code></pre>
<div class="out">$ terraform graph
digraph {
…
		"[root] terraform_data.dns_record (expand)" -&gt; "[root] terraform_data.server (expand)"
…
		"[root] terraform_data.server (expand)" -&gt; "[root] var.app_version"
		"[root] terraform_data.server (expand)" -&gt; "[root] var.servers"</div>
<div class="callout warn"><p><strong>On a newer Terraform this looks very different.</strong> The output above is the 1.5.7 form. Since Terraform 1.7, <code>terraform graph</code> by default draws only a simplified graph between resources: no <code>var.*</code> nodes and no <code>[root] … (expand)</code>. Whichever version you have, look for one thing: the edge from <code>terraform_data.dns_record</code> to <code>terraform_data.server</code> (<code>dns_record</code> on the left of <code>-&gt;</code>, <code>server</code> on the right).</p></div>
<p>Read an arrow as "left needs right". <code>dns_record</code> needs <code>server</code> because it refers to <code>terraform_data.server["web-1"]</code>. You do not declare the order; Terraform infers it from references.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">dns_record</span><span class="lz-v">Created last, because it must know which server to point to</span></div>
<div class="lz-layer"><span class="lz-k">server (3 copies)</span><span class="lz-v">Independent of each other, so they can be created in parallel</span></div>
<div class="lz-layer"><span class="lz-k">var.servers, var.app_version</span><span class="lz-v">Inputs: available before everything else</span></div>
</div>

<h3>Simulation: one recipe pulls hand-built servers into line</h3>
<p><code>terraform_data</code> cannot look at real machines, so to see <em>drift</em> we use a small Node simulation. Three "servers" are three JSON files built "from memory", each wrong in its own way. The recipe is this YAML file:</p>
<pre><code class="language-yaml">packages:
  nginx: installed
  docker: installed
settings:
  ssh_password_login: "no"
  log_max_size: 10m</code></pre>
<pre><code class="language-javascript">function apply(title) {
  console.log(&#96;--- &#36;{title}&#96;);
  for (const n of Object.keys(byHand)) {
    const now = read(n);
    const diff = Object.keys(desired).filter((k) => now[k] !== desired[k]);
    for (const k of diff) console.log(&#96;  &#36;{n}: &#36;{k}: &#36;{now[k] ?? '(missing)'} -> &#36;{desired[k]}&#96;);
    if (diff.length) write(n, { ...now, ...desired });
    console.log(&#96;  &#36;{n}: &#36;{diff.length ? 'changed=' + diff.length : 'ok'}&#96;);
  }
}</code></pre>
<p>(This is the core of the simulation run on the authoring machine; the part that creates the three fake files is omitted.) The first output line is printed in Vietnamese: it says "SIMULATION, not real Ansible/Terraform".</p>
<div class="out">MÔ PHỎNG (không phải Ansible/Terraform thật) — ý tưởng "idempotent" theo docs.ansible.com (Glossary)
--- run 1: apply the recipe to hand-built servers
  web-1: ok
  web-2: ssh_password_login: yes -&gt; no
  web-2: changed=1
  web-3: log_max_size: (missing) -&gt; 10m
  web-3: changed=1
--- run 2: same recipe, nothing touched
  web-1: ok
  web-2: ok
  web-3: ok
(someone logs in to web-3 and edits it by hand)
--- run 3: same recipe again
  web-1: ok
  web-2: ok
  web-3: ssh_password_login: yes -&gt; no
  web-3: changed=1</div>
<p>Run 1 fixes the two wrong machines. Run 2 changes nothing. After someone logs in and edits <code>web-3</code> by hand (turning SSH password login back on), run 3 detects it and pulls it back. The simulation keeps one rule: compare current state with desired state and change only the differences. It ignores SSH, permissions, failures halfway, and how real Ansible or Terraform do this.</p>

<h3>A first look at a real resource: a Cloudflare DNS record</h3>
<p>From Chapter 2, paper servers give way to real things. A <strong>provider</strong> is a "specialist contractor for one vendor": a Cloudflare one, an AWS one. Here is the recipe for one DNS record using Cloudflare provider 5.30.0.</p>
<p><strong>Try this after the Practice at the end of the lesson,</strong> in a folder of its own. Do not put it in <code>iac-bai-0</code>: you could overwrite the exercise <code>main.tf</code> while state still holds resources, and a second <code>.tf</code> file there is read together with the first, so blocks or variables can clash. From inside <code>iac-bai-0</code>, run:</p>
<pre><code class="language-bash">mkdir ../iac-cf &amp;&amp; cd ../iac-cf</code></pre>
<p>Then create <code>main.tf</code> in <code>iac-cf</code> with this content:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

# The provider reads the CLOUDFLARE_API_TOKEN environment variable.
provider "cloudflare" {}

variable "zone_id" {
  type = string
}

variable "vps_ip" {
  type = string
}

resource "cloudflare_dns_record" "labflow" {
  zone_id = var.zone_id
  name    = "labflow.example.com" # use your own test zone
  type    = "A"
  content = var.vps_ip
  ttl     = 1
  proxied = true
}</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN=...   <span class="tok-comment"># a token that can only edit DNS of one test zone</span>
terraform init
terraform plan -var zone_id=YOUR_ZONE_ID -var vps_ip=203.0.113.10</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no downloaded provider and no Cloudflare account for lessons) — on your machine you should see:</strong> <code>init</code> downloads the provider and writes <code>.terraform.lock.hcl</code>; <code>plan</code> intends to create one <code>cloudflare_dns_record</code>. Done when the plan reports exactly one resource to add. Use a test zone, change <code>labflow.example.com</code> to a name inside it, and do not apply until you are sure. In this lesson the file was only checked with <code>terraform fmt -check</code> (formatting).</p></div>

<h3>Terraform, Ansible, Packer and the neighbouring courses</h3>
<table>
<thead><tr><th>Tool</th><th>Main job</th><th>Picture</th><th>Chapters</th></tr></thead>
<tbody>
<tr><td><strong>Terraform / OpenTofu</strong></td><td>Provision: create machines, DNS, buckets (a bucket is a container for files in the cloud)</td><td>A builder raising a house from drawings</td><td>2–6</td></tr>
<tr><td><strong>Ansible</strong></td><td>Configure: install packages, edit files, start services on existing machines</td><td>A housekeeper visiting each house with a chore list</td><td>7–8</td></tr>
<tr><td><strong>Packer, cloud-init</strong></td><td>Bake machine images; set a machine up on first boot</td><td>A prefabricated house made in a factory</td><td>9</td></tr>
<tr><td><strong>Argo CD, Flux (GitOps)</strong></td><td>GitOps: the system pulls configuration from Git and applies it by itself (here, a Kubernetes cluster)</td><td>A guard on patrol who restores anything that differs from the plan</td><td>11</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Course on this site</th><th>Relationship to this course</th></tr></thead>
<tbody>
<tr><td><a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 (Terraform basics)</a></td><td>Groundwork for init/plan/apply on AWS; this course goes deeper and does not depend on AWS</td></tr>
<tr><td><a href="/courses/deploy-vps">Deploy to a VPS</a></td><td>Deploying by hand and by script — what IaC gradually replaces</td></tr>
<tr><td><a href="/courses/docker">Docker</a></td><td>Compose describes containers; IaC handles the machine and services around them</td></tr>
<tr><td><a href="/courses/linux-bash">Linux &amp; Bash</a></td><td>SSH and systemd — the very chores Ansible performs</td></tr>
<tr><td><a href="/courses/github-actions">GitHub Actions</a></td><td>CI runs plan/apply; with OIDC, CI asks for a short-lived token instead of keeping a fixed key</td></tr>
<tr><td><a href="/courses/devsecops">DevSecOps</a></td><td>Scanners in the pipeline (being written); here we only scan IaC</td></tr>
<tr><td><a href="/courses/kubernetes">Kubernetes</a></td><td>Teaches clusters (being written); here GitOps is conceptual only</td></tr>
<tr><td><a href="/courses/azure-devops">Azure DevOps</a></td><td>Bicep and the azurerm provider (to be studied there)</td></tr>
<tr><td><a href="/courses/cloud-architecture">Cloud Architecture</a></td><td>Designing many environments and accounts (being written)</td></tr>
<tr><td><a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a></td><td>Running IaC in Jenkins/GitLab (being written)</td></tr>
</tbody>
</table>

<h3>What you should know first</h3>
<ul>
<li><strong>Required:</strong> the Linux command line and SSH (<a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3</a>), Git and pull requests (<a href="/courses/git">Git course</a>).</li>
<li><strong>Helpful:</strong> Docker Compose (<a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a>), systemd services (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1</a>), one manual deployment (<a href="/courses/deploy-vps">Deploy to a VPS</a>).</li>
<li><strong>A bonus:</strong> the Terraform chapter of <a href="/courses/cloud-aws">Cloud AWS</a>, <a href="/courses/networking-for-developers">networking for developers</a> (DNS, ports, IP).</li>
</ul>
<p>You do not need to be a strong programmer. HCL and YAML are description languages, easier to read than TypeScript. The hard part is understanding what you are describing. Some lessons need a Cloudflare account; a VPS is optional because a local virtual machine can stand in.</p>

<h3>What you can do afterwards, what interviews ask, where it is used</h3>
<ul>
<li><strong>You can:</strong> write Terraform for DNS, WAF (a firewall that filters web requests), R2 and a VPS; keep locked remote state; separate dev and prod; import running resources into code without breaking them; detect drift; write Ansible playbooks that install Docker, harden SSH and deploy Compose; run plan/apply in CI with approval; rebuild infrastructure from nothing and time it.</li>
<li><strong>Interviews often check:</strong> where state lives and why; what happens when two people apply at once; how Terraform differs from Ansible; how to import existing resources; what drift is.</li>
<li><strong>Roles:</strong> Intern/Junior DevOps, Platform Engineer, SRE, Cloud Engineer, both at outsourcing firms (such as FPT Software) and product companies. The exact tools depend on the project and client.</li>
<li><strong>Certifications:</strong> HashiCorp Certified: Terraform Associate (on 8 December 2026 the HashiCorp page describes an hour-long multiple-choice exam covering Terraform 1.12); Red Hat EX294, a hands-on Ansible exam (the Red Hat page calls it "Certified Advanced System Administrator in Ansible", counting towards Red Hat Certified Engineer). Names and exam versions change, so check the official page before booking.</li>
</ul>

<h3>Real organisations using it (as they state themselves)</h3>
<ul>
<li><strong>Cloudflare</strong> — a blog post of 9 December 2025: all internal production accounts moved to IaC management, using Terraform with Atlantis and policies written for Open Policy Agent. It mentions hundreds of accounts and around 30 merge requests per day.</li>
<li><strong>Slack</strong> — an engineering post of 25 October 2022: Terraform manages infrastructure on AWS, DigitalOcean, NS1 and GCP, with close to 1,400 state files owned by different teams.</li>
<li><strong>Wikimedia</strong> (the organisation behind Wikipedia) — a public operations page says Puppet is the main configuration management tool on their clusters; the agent runs every 30 minutes.</li>
<li><strong>Meta (Facebook)</strong> — publishes on GitHub the source of Chef cookbooks it maintains.</li>
</ul>
<p>Worth noticing: close to 1,400 state files shows that a company does not squeeze everything into one state. Chapter 5 explains why.</p>

<h3>Which courses to take before, alongside and after</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Before: Linux, Git, Docker</div><div class="lz-nsub">Understand what you are about to automate.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Before or alongside: Deploy VPS, GitHub Actions</div><div class="lz-nsub">Having worked by hand and written a pipeline shows you what IaC fixes.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">This course: Terraform and Ansible</div><div class="lz-nsub">Infrastructure you can rebuild from code.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">After: Kubernetes, DevSecOps, Cloud Architecture</div><div class="lz-nsub">Clusters, pipeline security, large designs.</div></div></div>
</div>
<p>To see the whole career path: the <a href="/roadmap/devops">DevOps roadmap</a>. The next lesson, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-9-bat-dau-hoc-xong">Start here (2/2)</a>, covers roles and the study schedule in detail.</p>

<h3>How it is done at a company</h3>
<p>In a project that takes IaC seriously, nobody clicks in the console (the web admin page) to change production. Every change follows this path:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Pull request</span><span class="lz-d">Change code on a separate branch.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">CI checks and plans</span><span class="lz-d">fmt, validate, scanning; <code>plan -out=tfplan</code>, and the plan text is attached to the PR.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Human review</span><span class="lz-d">Read both the code diff and the plan, especially destroy lines.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Approve, then apply from CI</span><span class="lz-d">CI runs <code>apply tfplan</code>. No applying from laptops; state is remote, locked, encrypted, readable by few.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Regular drift checks</span><span class="lz-d">A scheduled plan; any difference raises an alert.</span></div>
</div>
<p>Steps 2 and 4 are tied together by the <strong>plan file</strong>. Without it, the <code>apply</code> in step 4 plans again and may do something nobody reviewed.</p>
<pre><code class="language-bash"><span class="tok-comment"># pull request job: save the plan to a file</span>
terraform plan -out=tfplan
<span class="tok-comment"># after approval: carry out exactly that file (no yes prompt)</span>
terraform apply tfplan</code></pre>
<p>If state changed after the plan was made (someone else applied first), Terraform refuses the old file, and you plan and review again. Tried on the authoring machine: save a plan, apply another change, then apply the saved file:</p>
<div class="out">$ terraform apply -no-color tfplan

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
[exit 1]</div>
<div class="callout danger"><p><strong>A plan file can contain secrets</strong> in readable form, including values marked <code>sensitive</code>. Never commit it, restrict who can download it from CI, and delete it after a short time. The check above only catches a changed <em>state</em>; it does not notice a manual edit on the real system that state has not recorded.</p></div>
<p>Around that path: dev, staging and prod keep separate state; modules (reusable templates) carry version numbers; a runbook (handling guide) covers corrupted state or a stuck lock.</p>
<p><strong>An intern's first week</strong> on an outsourcing project is usually not writing from scratch. You inherit Terraform or Ansible written by others. First: read the README, find which folder maps to which environment, ask where state lives, request <em>read-only</em> access, run a plan in dev and read it. A good question for your mentor: "Which commands may I run, and in which environment?" Do not apply anything without permission.</p>

<h3>When one VPS plus a script is enough</h3>
<p>For cuongthai.com (one VPS, Compose, a script), application deployment is already handled by <code>deploy-nha.sh</code>, a smoke test blocks 404 routes, and a scheduled job cleans the disk. Adding Terraform and Ansible is worth it only when they answer a question the script cannot.</p>
<table>
<thead><tr><th>Situation</th><th>Is a script enough?</th></tr></thead>
<tbody>
<tr><td>One person, one machine, a study project, losing it is harmless</td><td>Yes. A README with the steps is already good.</td></tr>
<tr><td>The machine holds real data and must be rebuilt fast</td><td>Write IaC for the machine, and rehearse the data restore.</td></tr>
<tr><td>dev/staging/prod must match</td><td>IaC clearly pays off.</td></tr>
<tr><td>Two or more people change infrastructure</td><td>You need PR review and shared, locked state.</td></tr>
</tbody>
</table>
<p>Starting small is fine: put DNS records into Terraform first, since their plans are easy to read. Every tool has a price: state to keep, providers to upgrade, a team to train.</p>

<h3>The course-long project: LabFlow infrastructure as code</h3>
<p>LabFlow is the sample system for booking lab rooms, borrowing equipment, collecting IoT data and offering an AI assistant. Each chapter you hand in a <strong>milestone</strong>, and together they form a repository that builds the infrastructure from nothing.</p>
<table>
<thead><tr><th>Milestone</th><th>You produce</th></tr></thead>
<tbody>
<tr><td>0</td><td>An inventory of the existing hand-built infrastructure</td></tr>
<tr><td>1</td><td>A map of which jobs are provisioning and which are configuration</td></tr>
<tr><td>2</td><td>A first Terraform setup (runnable terraform_data plus a Cloudflare DNS/R2 version)</td></tr>
<tr><td>3</td><td>Variables and for_each for many DNS records</td></tr>
<tr><td>4</td><td>Locked remote state and a state "surgery" drill</td></tr>
<tr><td>5</td><td>A "site" module and two environments, dev and prod</td></tr>
<tr><td>6</td><td>Importing existing resources and detecting drift</td></tr>
<tr><td>7–8</td><td>Ansible playbooks and roles: harden SSH, install Docker, deploy the LabFlow Compose stack</td></tr>
<tr><td>9</td><td>cloud-init or Packer</td></tr>
<tr><td>10</td><td>Tests and policies</td></tr>
<tr><td>11</td><td>plan/apply in GitHub Actions with OIDC and manual approval</td></tr>
<tr><td>12</td><td>A full rebuild from zero, timed</td></tr>
</tbody>
</table>
<p>If LabFlow is not for you, pick another topic:</p>
<ul>
<li>Infrastructure for your SWP391 team web app: DNS, one machine, Compose, backups.</li>
<li>A personal blog or portfolio: DNS, an image bucket, an nginx machine.</li>
<li>A Node.js API (Express + PostgreSQL + Redis) with dev and prod environments.</li>
<li>A Spring Boot service behind nginx, with a firewall and automatic security updates.</li>
<li>A home lab: two virtual machines built entirely with Ansible.</li>
<li><strong>Your own:</strong> any topic with at least one machine, one name (DNS or hosts), one data store and one backup method.</li>
</ul>
<div class="callout ok"><p><strong>Register your final project topic now:</strong> choose one above, write 3–5 lines describing the system and the infrastructure it needs, and save it as <code>DE-TAI.md</code> in a new Git repository. Milestone 0 in lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-2-lab">0.2</a> starts from that file.</p></div>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "What is Infrastructure as Code and why use it?"</strong><br>
Sample answer: "Describing infrastructure in versioned files that a tool uses to create and change it. We get repeatable builds, review, history and a preview of changes."<br>
Follow-up: "A bash script is code too, so what differs?" — An imperative script follows steps and must check for itself what was done; a declarative tool compares desired with current state.<br>
Common mistake: saying "IaC is Terraform" — Terraform is just one tool.</p>
<p><strong>2. (Intern → 1 year) "How does Terraform differ from Ansible?"</strong><br>
Sample answer: "Terraform is strong at creating resources and remembering them in state. Ansible is strong at configuring inside machines over SSH without an agent. Teams often use both."<br>
Follow-up: "Why does Ansible not need state like Terraform?" — each run asks the machine how it is now; it does not know what you removed from a playbook in order to undo it.<br>
Common mistake: claiming the two fully replace each other.</p>
<p><strong>3. (1–2 years) "Where do you keep state and why? What if two people apply at once?"</strong><br>
Sample answer: "Not on a laptop and not in Git. In a remote backend with locking, encryption and versioning. With a lock, the second person is refused until the first finishes."<br>
Follow-up: "How does the S3 backend lock?" — current documentation offers <code>use_lockfile</code>; DynamoDB-based locking is marked deprecated.<br>
Common mistake: thinking <code>sensitive = true</code> encrypts the secret inside state.</p>
<p><strong>4. (3+ years) "Someone edited the console by hand during an incident. What do you do afterwards?"</strong><br>
Sample answer: "That is drift. Run a plan to see it, decide whether to keep the change (add it to code through a PR) or revert it (apply), record it in the incident report, and add scheduled drift checks."<br>
Follow-up: "Why not apply immediately to match the code?" — you might remove the very emergency fix that keeps the system alive.<br>
Common mistake: "forbid all manual changes" with no emergency procedure.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Type <code>main.tf</code> yourself, run <code>init</code>, <code>plan</code>, <code>apply</code>, then <code>plan</code> a second time.</li>
<li>Predict first, then check: if you add <code>"web-3" = "web"</code> to <code>servers</code>, what does the <code>Plan:</code> line say?</li>
<li>Remove the <code>web-3</code> line, rename the key <code>"web-2"</code> to <code>"web-02"</code> and run <code>plan</code>. Why does a rename become destroy plus create? (Chapter 4 teaches <code>moved</code> to avoid it.)</li>
<li>Run <code>terraform destroy</code>.</li>
<li>On paper, take an inventory of a system you once built by hand (team project, VPS or laptop): machines, domains, open ports, installed packages, edited config files, where secrets are kept (write only the <em>location</em>, never the value).</li>
</ol>
<p><strong>Done when:</strong> the second plan prints <code>No changes.</code>; step 2 gives <code>Plan: 1 to add, 0 to change, 0 to destroy.</code>; step 3 gives <code>Plan: 1 to add, 0 to change, 1 to destroy.</code>; the inventory has at least 8 rows and marks those you are <em>not</em> sure you could rebuild.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Infrastructure as Code</span><span class="v">Describing infrastructure in versioned files that a tool carries out.</span></div>
<div class="kv"><span class="k">Provision</span><span class="v">Create resources: machines, networks, DNS, buckets.</span></div>
<div class="kv"><span class="k">Configure</span><span class="v">Install and adjust what is inside an existing resource.</span></div>
<div class="kv"><span class="k">Plan / Apply</span><span class="v">Print the intended changes / carry them out.</span></div>
<div class="kv"><span class="k">State</span><span class="v">The mapping between code and the resources Terraform manages.</span></div>
<div class="kv"><span class="k">Drift</span><span class="v">Reality differs from the code, usually due to manual edits.</span></div>
<div class="kv"><span class="k">Snowflake server</span><span class="v">A machine hand-tuned until it cannot be reproduced.</span></div>
<div class="kv"><span class="k">Provider</span><span class="v">A plugin that lets Terraform talk to one service.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>IaC replaces memory with a written recipe: describe it in files, keep it in Git, let a machine do it.</li>
<li>From CFEngine (1993) through Puppet, Chef and Ansible to Terraform (2014); in 2023 Terraform changed licence and OpenTofu appeared.</li>
<li>Knight Capital and S3 2017 show that one odd server or one wrong input is enough; safeguards belong inside the tool.</li>
<li>Read the <code>Plan:</code> line before typing yes; <code>~</code> updates, <code>-/+</code> replaces, <code>-</code> destroys.</li>
<li>IaC does not replace backups and cannot block what you never declared or never wrote a rule for.</li>
<li>One VPS plus a script is still enough when only one person works on it and losing it would not hurt.</li>
</ul>

<h3>📚 Full reference material</h3>
<p>Books worth reading (title and author only): "Terraform: Up &amp; Running" — Yevgeniy Brikman; "Infrastructure as Code" — Kief Morris.</p>
<a class="link-card" href="https://developer.hashicorp.com/terraform/install" target="_blank" rel="noopener">
  <span class="lc-ico">⬇️</span>
  <span class="lc-body"><span class="lc-title">Install Terraform</span><span class="lc-sub">Official install instructions for macOS, Windows and Linux.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform Language</span><span class="lc-sub">Look up HCL syntax: resources, variables, outputs, modules.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">Every option of the plan command.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">The built-in resource used for practice here.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Terraform State</span><span class="lc-sub">Why Terraform needs a state ledger.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">S3 backend</span><span class="lc-sub">Remote state and locking options.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">Import</span><span class="lc-sub">Bring existing resources under Terraform.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Checks</span><span class="lc-sub">check blocks that verify infrastructure conditions.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">OpenTofu docs</span><span class="lc-sub">Documentation of the open-source fork.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/language/state/encryption/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OpenTofu state encryption</span><span class="lc-sub">Client-side state encryption.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider</span><span class="lc-sub">Cloudflare resources you can manage.</span></span>
</a>
<a class="link-card" href="https://github.com/ansible/ansible-documentation" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Ansible documentation (source)</span><span class="lc-sub">Official documentation source. Read online at docs.ansible.com.</span></span>
</a>
<a class="link-card" href="https://github.com/ansible/ansible-documentation/tree/devel/docs/docsite/rst/vault_guide" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Ansible Vault guide</span><span class="lc-sub">Encrypting secrets in a repository (the vault_guide section of docs.ansible.com).</span></span>
</a>
<a class="link-card" href="https://github.com/ansible/molecule" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Molecule</span><span class="lc-sub">Testing Ansible roles. Docs at ansible.readthedocs.io.</span></span>
</a>
<a class="link-card" href="https://github.com/ansible/ansible-lint" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">ansible-lint</span><span class="lc-sub">Catches common playbook mistakes. Docs at ansible.readthedocs.io.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/docs" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Packer</span><span class="lc-sub">Building machine images.</span></span>
</a>
<a class="link-card" href="https://github.com/canonical/cloud-init" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">cloud-init</span><span class="lc-sub">First-boot machine setup. Docs at cloudinit.readthedocs.io.</span></span>
</a>
<a class="link-card" href="https://www.checkov.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Checkov</span><span class="lc-sub">Scans IaC for misconfigurations.</span></span>
</a>
<a class="link-card" href="https://github.com/terraform-linters/tflint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">tflint</span><span class="lc-sub">A Terraform linter.</span></span>
</a>
<a class="link-card" href="https://github.com/argoproj/argo-cd" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Argo CD</span><span class="lc-sub">GitOps for Kubernetes. Docs at argo-cd.readthedocs.io.</span></span>
</a>
<a class="link-card" href="https://fluxcd.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Flux</span><span class="lc-sub">The other common GitOps tool.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/certifications/infrastructure-automation" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">HashiCorp certifications</span><span class="lc-sub">Terraform Associate scope and tested version.</span></span>
</a>
<a class="link-card" href="https://www.redhat.com/en/services/certification/rhce" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Red Hat Certified Engineer</span><span class="lc-sub">The certification linked to exam EX294.</span></span>
</a>
<a class="link-card" href="https://www.linuxfoundation.org/press/announcing-opentofu" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation: OpenTofu</span><span class="lc-sub">Source for 20 September 2023 and the licence change.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS: S3 service disruption (2017)</span><span class="lc-sub">The official summary, short and worth reading.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem (31/01/2017)</span><span class="lc-sub">Why backups must be rehearsed.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/bliki/SnowflakeServer.html" target="_blank" rel="noopener">
  <span class="lc-ico">❄️</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler: SnowflakeServer</span><span class="lc-sub">The snowflake server idea.</span></span>
</a>
<a class="link-card" href="https://cloudscaling.com/blog/cloud-computing/the-history-of-pets-vs-cattle/" target="_blank" rel="noopener">
  <span class="lc-ico">🐄</span>
  <span class="lc-body"><span class="lc-title">Randy Bias: pets vs cattle</span><span class="lc-sub">Where the analogy came from.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/shift-left-enterprise-scale/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Cloudflare: IaC at enterprise scale</span><span class="lc-sub">How Cloudflare manages its own accounts with Terraform.</span></span>
</a>
<a class="link-card" href="https://slack.engineering/how-we-use-terraform-at-slack/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Slack: how we use Terraform</span><span class="lc-sub">Terraform across many teams.</span></span>
</a>
<a class="link-card" href="https://wikitech.wikimedia.org/wiki/Puppet" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Wikitech: Puppet</span><span class="lc-sub">Wikimedia uses Puppet on its clusters.</span></span>
</a>
<a class="link-card" href="https://github.com/facebook/chef-cookbooks" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Facebook chef-cookbooks</span><span class="lc-sub">Facebook’s public Chef cookbooks.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2)</span>
<h2>Infrastructure as Code biến trí nhớ về server thành tệp chữ mà ai cũng đọc, soát và chạy lại được</h2>
<p class="lead">Bạn đã từng tự dựng một VPS: cài Docker, sửa nginx, gõ một loạt lệnh qua SSH. Nếu ngày mai máy đó mất, bạn có dựng lại đúng y như cũ không? Bài này trả lời: Infrastructure as Code là gì, từ đâu ra, những sự cố nào cho thấy vì sao cần nó, và bạn sẽ làm được gì sau khoá này.</p>
<p>Từ đầu tiên cần hiểu là <strong>hạ tầng</strong> (infrastructure): mọi thứ nằm dưới mã ứng dụng để nó chạy được. Ví dụ: máy chủ, bản ghi DNS (sổ danh bạ đổi tên miền thành địa chỉ IP), tường lửa, nơi lưu ảnh, cơ sở dữ liệu, các gói đã cài trên máy. Với cuongthai.com, đó là Cloudflare, một VPS (máy chủ ảo thuê riêng), nginx, Docker Compose, PostgreSQL, Redis và Cloudflare R2 (kho tệp của Cloudflare).</p>

<h3>Công thức nấu ăn thay cho trí nhớ của đầu bếp</h3>
<p>Hình dung một quán phở muốn mở chi nhánh thứ hai. Bếp trưởng thuộc lòng mọi thứ trong đầu. Hôm bếp trưởng nghỉ, người khác nấu "theo như từng thấy", và nồi nước dùng ra một vị khác. Quán nào muốn mở chuỗi thì phải <em>viết công thức ra giấy</em>: nguyên liệu gì, bao nhiêu, theo thứ tự nào. Tờ giấy đó chép được, soát được, sửa được, và biết ai sửa.</p>
<p><strong>Infrastructure as Code</strong> (viết tắt IaC, nghĩa là "hạ tầng dưới dạng mã") đúng là tờ công thức đó cho máy chủ và dịch vụ. Bạn mô tả hạ tầng trong các tệp chữ, cất chúng trong Git, và để một công cụ đọc tệp rồi dựng hoặc sửa hạ tầng cho khớp. Ba chữ cần nhớ: <em>viết ra</em>, <em>có phiên bản</em>, <em>máy làm</em>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-1-vi-sao">Cloud AWS 11.1 — Vì sao bấm tay không mở rộng được</a>: dựng tay hai môi trường thì chúng lệch nhau, còn dựng từ cùng một tệp Terraform thì giống hệt. Ở đây không đo lại chuyện đó. Bài này đứng cao hơn một bậc: lịch sử, các sự cố, bản đồ công cụ và đường học của cả khoá.</p></div>
<div class="kv-grid">
<div class="kv"><span class="k">Khai báo (declarative)</span><span class="v">Bạn tả kết quả muốn có ("3 máy, 1 bản ghi DNS"), công cụ tự tìm các bước. Giống đưa đầu bếp tấm ảnh món ăn mẫu chứ không đọc từng thao tác.</span></div>
<div class="kv"><span class="k">Mệnh lệnh (imperative)</span><span class="v">Bạn liệt kê từng bước ("cài gói A, rồi sửa tệp B"). Một script bash deploy là kiểu này.</span></div>
<div class="kv"><span class="k">Idempotent (chạy lại không đổi gì thêm)</span><span class="v">Chạy một lần hay mười lần cho cùng kết quả. Giống người quản gia thấy việc đã xong thì bỏ qua.</span></div>
<div class="kv"><span class="k">State (sổ ghi trạng thái)</span><span class="v">Sổ của Terraform ghi "những tài nguyên nào là do tôi quản". Giống sổ đỏ ghi mảnh đất nào là của mình.</span></div>
<div class="kv"><span class="k">Drift (trôi lệch)</span><span class="v">Hạ tầng thật khác với tệp mã, thường do ai đó sửa tay. Giống có người lén sơn lại tường mà không báo.</span></div>
</div>
<p>Vòng làm việc của Terraform, công cụ chính nửa đầu khoá, gồm bốn bước. <strong>Plan</strong> là bảng dự toán trước khi sửa nhà. <strong>Apply</strong> là lúc thợ bắt đầu đục tường.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Viết (write)</span><span class="lz-d">Tả hạ tầng muốn có trong tệp <code>.tf</code>, commit vào Git.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xem trước (plan)</span><span class="lz-d">Công cụ so mã với state và với thực tế, in ra sẽ tạo, sửa, xoá gì. Chưa đụng vào gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Áp dụng (apply)</span><span class="lz-d">Sau khi người ta đọc plan và đồng ý, công cụ thực hiện các thay đổi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi sổ (state)</span><span class="lz-d">Kết quả được ghi vào state để lần plan sau biết cái gì đã tồn tại.</span></div>
</div>
<div class="callout warn"><p><strong>Bản plan bạn đã đọc không tự động là bản sẽ chạy.</strong> <code>terraform apply</code> không kèm tệp plan sẽ lập một plan <em>mới</em>. Nếu trong lúc đó mã, state hay hạ tầng thật đã đổi, plan mới có thể khác bản đã review trên pull request. Vì vậy CI lưu plan bằng <code>terraform plan -out=tfplan</code>, duyệt xong mới chạy <code>terraform apply tfplan</code> (xem mục "Ở công ty làm thế nào"). Ở máy cá nhân, hãy đọc plan mà <code>apply</code> in ra rồi mới gõ yes.</p></div>

<h3>Thú cưng hay đàn bò — và server "bông tuyết"</h3>
<p>Có một liên tưởng rất hay được dùng trong nghề: <strong>pets vs cattle</strong> (thú cưng và đàn bò). Thú cưng có tên riêng, ốm thì bạn chạy chữa bằng được. Đàn bò được đánh số, con nào hỏng thì thay con khác. Server "thú cưng" được chăm tay nhiều năm và không ai dám tắt. Server "bò" được dựng từ mã, hỏng thì xoá và dựng cái mới. Randy Bias kể lại (bài đăng 29/09/2016) rằng ông tiếp thu phép so sánh này từ một bài trình bày của Bill Baker về mở rộng SQL Server, rồi đặt nó vào bối cảnh cloud.</p>
<p>Anh em ruột của nó là <strong>snowflake server</strong> (server bông tuyết): không có hai bông tuyết giống nhau. Martin Fowler dùng tên này trong bài viết ngày 10/07/2012 để chỉ máy chủ bị chỉnh tay dần dần tới mức không ai tái tạo nổi.</p>
<table>
<thead><tr><th></th><th>Server thú cưng</th><th>Server trong đàn</th></tr></thead>
<tbody>
<tr><td>Cách dựng</td><td>Gõ tay qua SSH, theo trí nhớ và ghi chú rời</td><td>Chạy mã đã commit</td></tr>
<tr><td>Khi hỏng</td><td>Chữa tại chỗ, thường lúc nửa đêm</td><td>Thay máy mới rồi nạp lại dữ liệu</td></tr>
<tr><td>Ai hiểu cấu hình</td><td>Người đã dựng nó</td><td>Bất kỳ ai đọc được repo</td></tr>
<tr><td>Môi trường thứ hai</td><td>Dựng lại từ đầu, dễ lệch</td><td>Cùng mã, khác biến</td></tr>
</tbody>
</table>
<p>Nói thật về cuongthai.com: VPS đang chạy web là một con "thú cưng". Ảnh Docker được build ở máy nhà, VPS chỉ kéo về và tráo, GitHub Actions không build hay deploy (nó chạy lint, typecheck và job dọn đĩa theo lịch), deploy bằng script <code>deploy-nha.sh</code>, bí mật nằm trong tệp <code>.env</code> dưới <code>/opt</code>. Phần ứng dụng đã khá tự động. Phần <em>cái máy và các thứ quanh nó</em> thì vẫn nằm một phần trong đầu người vận hành. Máy có cơ sở dữ liệu không thể vứt đi như bò: dữ liệu phải sao lưu và phục hồi được trước đã.</p>

<h3>Lịch sử: ba mươi năm đi từ script tới "hạ tầng khai báo"</h3>
<p>Trước đây quản trị viên đăng nhập từng máy và gõ lệnh, hoặc viết script riêng. Máy càng nhiều thì càng lệch. Các công cụ dưới đây ra đời lần lượt để chữa chuyện đó.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1993</span><div class="lz-nbody"><div class="lz-ntitle">CFEngine</div><div class="lz-nsub">Mark Burgess, khi đó ở Đại học Oslo, viết nó để tự động quản một nhóm máy trạm. Ý chính: tả trạng thái máy cần có rồi để công cụ đưa máy về đó.</div></div></div>
<div class="lz-node"><span class="lz-badge">2005</span><div class="lz-nbody"><div class="lz-ntitle">Puppet</div><div class="lz-nsub">Công ty Puppet do Luke Kanies lập. Một agent (chương trình thường trú trên từng máy) định kỳ kéo cấu hình về và sửa máy cho khớp.</div></div></div>
<div class="lz-node"><span class="lz-badge">2009</span><div class="lz-nbody"><div class="lz-ntitle">Chef</div><div class="lz-nsub">Phát hành tháng 1/2009. Cấu hình viết thành "công thức" (recipe) và "sách công thức" (cookbook).</div></div></div>
<div class="lz-node"><span class="lz-badge">2012</span><div class="lz-nbody"><div class="lz-ntitle">Ansible</div><div class="lz-nsub">Michael DeHaan viết. Không cần cài agent: đi vào máy qua SSH và làm theo danh sách việc viết bằng YAML. Red Hat mua lại năm 2015.</div></div></div>
<div class="lz-node"><span class="lz-badge">2014</span><div class="lz-nbody"><div class="lz-ntitle">Terraform</div><div class="lz-nsub">HashiCorp phát hành bản đầu ngày 28/07/2014. Trọng tâm là <em>tạo ra</em> tài nguyên (máy, mạng, DNS) ở nhiều nhà cung cấp, bằng một ngôn ngữ khai báo tên HCL.</div></div></div>
<div class="lz-node"><span class="lz-badge">8/2023</span><div class="lz-nbody"><div class="lz-ntitle">Đổi giấy phép</div><div class="lz-nsub">HashiCorp đổi giấy phép Terraform từ MPL 2.0 (mã nguồn mở) sang Business Source License 1.1.</div></div></div>
<div class="lz-node"><span class="lz-badge">9/2023</span><div class="lz-nbody"><div class="lz-ntitle">OpenTofu</div><div class="lz-nsub">Linux Foundation công bố ngày 20/09/2023 (tên cũ OpenTF), một nhánh mã nguồn mở phản ứng lại việc đổi giấy phép.</div></div></div>
</div>
<p>Nguồn mốc: OpenTofu và việc đổi giấy phép theo thông cáo của Linux Foundation (thẻ cuối bài). Các mốc 1993–2014 đối chiếu với bài Wikipedia tiếng Anh của từng công cụ (nguồn thứ cấp, đọc ngày 08/12/2026).</p>
<p>Chuyện giấy phép liên quan gì tới bạn? Ở công ty bạn có thể gặp cả lệnh <code>terraform</code> lẫn <code>tofu</code>. Cú pháp và cách nghĩ rất gần nhau, nhưng hai dự án phát triển riêng nên không được giả định tính năng nào cũng giống. Trước khi dùng trong sản phẩm, đọc giấy phép của đúng phiên bản đang dùng.</p>

<h3>Sự cố 1 — Knight Capital 2012: một máy chủ khác các máy còn lại</h3>
<p>Năm 2012, công ty chứng khoán Knight Capital (Mỹ) cài mã giao dịch mới lên một nhóm máy chủ. Một máy không được cập nhật giống các máy kia. Mã cũ còn trên máy đó hoạt động lại và công ty thua lỗ rất lớn chỉ trong thời gian ngắn. Cloud AWS 11.1 đã kể vụ này, nên ở đây chỉ giữ bài học: <strong>"bảy máy đúng, một máy sai" là kiểu hỏng của việc làm tay</strong>.</p>
<ul>
<li><strong>IaC giúp được:</strong> danh sách máy nằm trong một tệp, công cụ làm cho <em>mọi</em> máy trong danh sách, và lần chạy sau báo máy nào lệch.</li>
<li><strong>IaC không giúp được:</strong> máy không có tên trong danh sách thì công cụ không biết nó tồn tại. Mã mới có lỗi thì nó được cài đúng lỗi đó lên tất cả các máy.</li>
</ul>

<h3>Sự cố 2 — Amazon S3 us-east-1, 28/02/2017: một tham số gõ sai</h3>
<p>S3 là dịch vụ lưu tệp của AWS; us-east-1 là một vùng (region) của họ. Theo bản tổng kết chính thức của AWS: lúc 9:37 sáng giờ PST, một nhân viên được cấp quyền, đang làm theo một playbook (quy trình viết sẵn), chạy một lệnh nhằm gỡ <em>một số ít</em> máy của một hệ phụ phục vụ việc tính cước. Một tham số của lệnh bị nhập sai, nên số máy bị gỡ nhiều hơn dự định. Hai hệ phụ quan trọng khác (index — chỉ mục, và placement — xếp chỗ lưu) mất quá nhiều máy và phải khởi động lại toàn bộ. Trong lúc đó S3 vùng này không phục vụ được. AWS ghi S3 hoạt động bình thường trở lại lúc 1:54 chiều PST.</p>
<p>Sau sự cố, AWS cho biết đã sửa công cụ để gỡ máy <em>chậm hơn</em>, và thêm <em>rào chặn</em>: không cho gỡ nếu việc đó kéo một hệ phụ xuống dưới mức tối thiểu cần có.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ý định</span><span class="lz-t">Gỡ vài máy</span><span class="lz-d">Việc bảo trì bình thường, có quy trình, người có quyền.</span></div>
<div class="lz-step"><span class="lz-k">Thao tác</span><span class="lz-t">Nhập sai một tham số</span><span class="lz-d">Lệnh vẫn hợp lệ nên vẫn chạy.</span></div>
<div class="lz-step"><span class="lz-k">Lan ra</span><span class="lz-t">Hệ phụ khác mất máy</span><span class="lz-d">Phải khởi động lại toàn bộ.</span></div>
<div class="lz-step"><span class="lz-k">Sửa gốc</span><span class="lz-t">Công cụ tự từ chối</span><span class="lz-d">Gỡ chậm hơn, có mức sàn không được vượt qua.</span></div>
</div>
<p><strong>Nếu đó là Terraform của bạn thì sao?</strong> Bạn có hai lớp đỡ mà gõ tay không có: bản plan in ra số tài nguyên sắp bị xoá trước khi làm, và quy tắc <code>validation</code> có thể từ chối giá trị vô lý. Nhưng cả hai chỉ có tác dụng khi người ta đọc plan và đã viết quy tắc. Bạn sẽ thấy đúng điều này ở phần chạy thật.</p>

<h3>Ba chuyện thật của chính cuongthai.com</h3>
<table>
<thead><tr><th>Chuyện đã gặp</th><th>Vì sao</th><th>IaC giúp gì</th><th>IaC KHÔNG giúp gì</th></tr></thead>
<tbody>
<tr><td><code>deploy-nha.sh</code> chưa bao giờ deploy thay đổi nginx</td><td>Tệp cấu hình được bind-mount (gắn thẳng từ đĩa máy vào container) nên nằm ngoài ảnh Docker</td><td>Mọi tệp cấu hình đều phải được khai báo; sót là thấy khi review</td><td>Tệp không ai khai báo thì công cụ vẫn không biết</td></tr>
<tr><td>Cấu hình SSH đã ghi mà không có hiệu lực: tệp phụ tên <code>70-…</code> thua tệp <code>50-cloud-init</code></td><td><code>sshd</code> lấy giá trị đọc được <em>đầu tiên</em>, mà tệp <code>50-</code> được đọc trước <code>70-</code></td><td>Playbook đặt đúng tên tệp và kiểm lại kết quả sau khi ghi</td><td>"Đã ghi tệp" không đồng nghĩa "đã có hiệu lực"; phải kiểm bằng <code>sshd -T</code></td></tr>
<tr><td>Đĩa VPS đầy vì cache build</td><td>Việc build để lại dữ liệu tích dần</td><td>Lịch dọn đĩa được khai báo, dựng lại máy không quên nó</td><td>IaC không tự theo dõi dung lượng; đó là việc giám sát</td></tr>
</tbody>
</table>
<p>Còn một chuyện nữa đáng nhớ. Ngày 03/07/2026, hai quy trình deploy cùng tự chạy khi push lên <code>main</code> và đua nhau, feed trả lỗi 500 vì cấu trúc cơ sở dữ liệu đi sau ảnh mới. Cách sửa là chỉ còn một đường deploy với trình tự cố định. Terraform gặp đúng nguy cơ này khi hai người apply cùng lúc, và chữa bằng <strong>khoá state</strong> (state lock) — tấm biển "đang sửa, đừng vào" mà Chương 4 sẽ dạy.</p>
<p>Chuyện tệp bind-mount và inode (số hiệu của tệp trong hệ tệp) đã có ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1 — Compose trên VPS</a>. Khoá này xử lý nó bằng Ansible ở bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-4-compose">8.4</a>.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu:</strong> repo IaC là bản đồ toàn bộ nhà bạn. Ai đọc được nó biết bạn có máy nào, cổng nào mở. Ai đọc được tệp state có thể thấy cả bí mật, vì Terraform lưu giá trị nhạy cảm dạng rõ trong state, kể cả khi đã đánh dấu <code>sensitive</code>. Ai <em>sửa</em> được repo và có đường apply tự động thì sửa được hạ tầng. Cách phòng: repo riêng tư, mọi thay đổi qua pull request có người duyệt, token phạm vi hẹp, state để nơi ít người đọc được, không bao giờ commit <code>terraform.tfstate</code>.</p></div>
<p>Ngoài ra, IaC không thay cho sao lưu. Trong sự cố 31/01/2017 của GitLab.com, dữ liệu trên máy cơ sở dữ liệu chính bị xoá nhầm, và nhiều cơ chế sao lưu không chạy được như tưởng; một phần thay đổi mất vĩnh viễn. Mã dựng lại được <em>cái máy</em>, không dựng lại được <em>dữ liệu</em>. Bản sao lưu chỉ đáng tin khi đã diễn tập phục hồi.</p>

<h3>Chạy thử từng bước: công thức đầu tiên của bạn</h3>
<p>Phần này chạy thật được trên máy bạn, không cần tài khoản cloud nào. Ta dùng <code>terraform_data</code>: một tài nguyên có sẵn trong Terraform, chỉ ghi giá trị vào state chứ không tạo gì ngoài đời. Hãy coi nó là "máy chủ bằng giấy" để tập đọc plan.</p>
<p>Cài Terraform theo trang chính thức (thẻ cuối bài). Trên macOS, trang đó hướng dẫn dùng Homebrew; Windows và Linux có gói tương ứng. Khoá sẽ dựng lab đầy đủ ở bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1</a>.</p>
<pre><code class="language-bash"># macOS (Homebrew)
brew tap hashicorp/tap
brew install hashicorp/tap/terraform
terraform version
mkdir iac-bai-0 &amp;&amp; cd iac-bai-0</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn đã có sẵn Terraform, không cài lại) — trên máy bạn, cần thấy:</strong> <code>terraform version</code> in số phiên bản. Đạt khi lệnh chạy không báo "command not found". Output trong bài đo bằng Terraform 1.5.7 (macOS arm64), một bản cũ; bản hiện hành lúc soạn (08/12/2026) là 1.17.3, nên chữ trên máy bạn có thể khác đôi chút (riêng output của <code>terraform graph</code> khác hẳn, có giải thích ngay tại đó).</p></div>
<p>Tạo tệp <code>main.tf</code> trong thư mục đó. Đọc nó như một tờ công thức: ba "máy chủ", một "bản ghi DNS" trỏ vào <code>web-1</code>, và một quy tắc không cho xuống dưới hai máy.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "servers" {
  type = map(string)
  default = {
    "web-1" = "web"
    "web-2" = "web"
    "db-1"  = "database"
  }

  validation {
    condition     = length(var.servers) &gt;= 2
    error_message = "Refusing to go below 2 servers."
  }
}

variable "app_version" {
  type    = string
  default = "1.0.0"
}

resource "terraform_data" "server" {
  for_each         = var.servers
  triggers_replace = each.value
  input = {
    name        = each.key
    role        = each.value
    app_version = var.app_version
  }
}

resource "terraform_data" "dns_record" {
  input = {
    name   = "labflow.example.com"
    target = terraform_data.server["web-1"].input.name
  }
}

output "summary" {
  value = [for k, s in terraform_data.server : "&#36;{k}: &#36;{s.input.role} v&#36;{s.input.app_version}"]
}</code></pre>
<p><code>variable</code> là ô điền của công thức. <code>for_each</code> nghĩa là "làm một bản cho mỗi dòng trong danh sách". <code>output</code> là thứ in ra sau khi làm xong. Bạn chưa cần nhớ cú pháp; Chương 2 và 3 dạy kỹ.</p>
<pre><code class="language-bash">terraform init
terraform validate
terraform plan</code></pre>
<p><code>init</code> chuẩn bị thư mục làm việc, <code>validate</code> kiểm cú pháp, <code>plan</code> in bản dự toán. Output thật (cắt bớt):</p>
<div class="out">$ terraform init -no-color
…
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
…
$ terraform validate -no-color
Success! The configuration is valid.</div>
<div class="out">$ terraform plan -no-color
…
  + create
…
  # terraform_data.server["db-1"] will be created
  + resource "terraform_data" "server" {
      + id               = (known after apply)
      + input            = {
          + app_version = "1.0.0"
          + name        = "db-1"
          + role        = "database"
        }
      + output           = (known after apply)
      + triggers_replace = "database"
…
Plan: 4 to add, 0 to change, 0 to destroy.</div>
<p>Dấu <code>+</code> là "sẽ tạo". Dòng cuối <code>Plan: 4 to add, 0 to change, 0 to destroy</code> là dòng đầu tiên bạn phải đọc, mọi lần. <code>(known after apply)</code> nghĩa là giá trị chỉ biết sau khi làm xong.</p>
<pre><code class="language-bash">terraform apply      <span class="tok-comment"># đọc plan nó in ra, rồi mới gõ yes</span>
terraform plan
terraform state list</code></pre>
<div class="out">terraform_data.server["web-1"]: Creating...
terraform_data.server["db-1"]: Creating...
terraform_data.server["web-2"]: Creating...
terraform_data.server["web-1"]: Creation complete after 0s [id=8938f75b-9a61-e9a9-508a-d15aab077a50]
terraform_data.server["web-2"]: Creation complete after 0s [id=3b11b2d1-b6ea-3c28-a58f-85a8ab37684d]
terraform_data.server["db-1"]: Creation complete after 0s [id=36a77514-9385-6032-97d2-951856a7a20e]
terraform_data.dns_record: Creating...
terraform_data.dns_record: Creation complete after 0s [id=2f31f275-31c7-608c-e1c6-26bca8fa9644]
…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

summary = [
  "db-1: database v1.0.0",
  "web-1: web v1.0.0",
  "web-2: web v1.0.0",
]</div>
<div class="out">$ terraform plan -no-color
…
No changes. Your infrastructure matches the configuration.
…
$ terraform state list
terraform_data.dns_record
terraform_data.server["db-1"]
terraform_data.server["web-1"]
terraform_data.server["web-2"]</div>
<p>Hai điều quan trọng. Một: chạy <code>plan</code> lần nữa thì <em>không có gì để làm</em> — đó là tính idempotent. Hai: <code>state list</code> cho thấy sổ đang ghi bốn tài nguyên. Sổ này nằm trong tệp <code>terraform.tfstate</code> cạnh <code>main.tf</code>. Mất sổ thì Terraform tưởng nhà chưa xây và định xây cái mới.</p>

<h3>Đổi một dòng, đọc ba loại dấu</h3>
<p>Có thể sửa giá trị <code>default</code> trong tệp rồi <code>plan</code> lại, hoặc truyền giá trị mới bằng <code>-var</code> như dưới đây. Chỉ <code>plan</code>, chưa apply, nên không có gì bị đổi. Các lệnh dưới viết cho bash/zsh; trên Windows PowerShell cách đặt dấu nháy khác, dễ nhất là sửa <code>default</code> trong tệp.</p>
<pre><code class="language-bash">terraform plan -var app_version=1.1.0</code></pre>
<div class="out">  ~ update in-place
…
  # terraform_data.server["db-1"] will be updated in-place
  ~ resource "terraform_data" "server" {
        id               = "36a77514-9385-6032-97d2-951856a7a20e"
      ~ input            = {
          ~ app_version = "1.0.0" -&gt; "1.1.0"
            name        = "db-1"
            # (1 unchanged attribute hidden)
…
Plan: 0 to add, 3 to change, 0 to destroy.</div>
<p><code>~</code> là <strong>sửa tại chỗ</strong>: tài nguyên giữ nguyên <code>id</code>, chỉ đổi thuộc tính. Giờ đổi vai trò của <code>web-2</code>:</p>
<pre><code class="language-bash">terraform plan -var 'servers={"web-1"="web","web-2"="worker","db-1"="database"}'</code></pre>
<div class="out">  # terraform_data.server["web-2"] must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "3b11b2d1-b6ea-3c28-a58f-85a8ab37684d" -&gt; (known after apply)
      ~ input            = {
            name        = "web-2"
          ~ role        = "web" -&gt; "worker"
            # (1 unchanged attribute hidden)
        }
      ~ output           = {
          - app_version = "1.0.0"
          - name        = "web-2"
          - role        = "web"
        } -&gt; (known after apply)
      ~ triggers_replace = "web" -&gt; "worker"
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p><code>-/+</code> là <strong>thay thế</strong>: xoá cái cũ rồi tạo cái mới, <code>id</code> đổi. Ở đây vì ta khai <code>triggers_replace = each.value</code>. Với máy thật, một dấu <code>-/+</code> trên máy cơ sở dữ liệu có thể là mất dữ liệu.</p>
<p>Bây giờ giả sử có người xoá nhầm dòng <code>db-1</code> khỏi danh sách:</p>
<pre><code class="language-bash">terraform plan -var 'servers={"web-1"="web","web-2"="web"}'</code></pre>
<div class="out">  # terraform_data.server["db-1"] will be destroyed
  # (because key ["db-1"] is not in for_each map)
  - resource "terraform_data" "server" {
…
Plan: 0 to add, 0 to change, 1 to destroy.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đã có rào validation nên xoá nhầm không xảy ra được".</strong> Quy tắc của ta chỉ đòi còn ít nhất 2 máy. Bỏ <code>db-1</code> thì còn đúng 2, nên rào cho qua và plan định <em>xoá cơ sở dữ liệu</em>. Công cụ chỉ chặn đúng điều bạn đã viết. Cách tránh: luôn đọc dòng <code>Plan:</code> và mọi dòng <code>will be destroyed</code>; phía dưới ta thử <code>prevent_destroy</code> (Chương 3 dạy kỹ), Chương 10 dạy kiểm plan bằng máy.</p></div>
<p>Quy tắc <code>validation</code> chỉ lên tiếng khi danh sách còn đúng một máy — một phiên bản tí hon của ý "mức sàn tối thiểu" mà AWS đã thêm sau 2017:</p>
<pre><code class="language-bash">terraform plan -var 'servers={"web-1"="web"}'</code></pre>
<div class="out">Error: Invalid value for variable

  on main.tf line 5:
   5: variable "servers" {
    ├────────────────
    │ var.servers is map of string with 1 element

Refusing to go below 2 servers.

This was checked by the validation rule at main.tf:13,3-13.
[exit 1]</div>
<p>Một rào khác, <code>prevent_destroy</code>, thì chặn được ca bỏ <code>db-1</code>. Hãy thêm khối <code>lifecycle</code> vào <code>main.tf</code> trong <code>iac-bai-0</code> rồi chạy lại lệnh plan bỏ <code>db-1</code> (không cần apply trước, vì ba máy đã có trong state). Tài nguyên <code>server</code> thành ra thế này:</p>
<pre><code class="language-text">resource "terraform_data" "server" {
  for_each         = var.servers
  triggers_replace = each.value
  lifecycle {
    prevent_destroy = true
  }
  input = {
    name        = each.key
    role        = each.value
    app_version = var.app_version
  }
}</code></pre>
<pre><code class="language-bash">terraform plan -var 'servers={"web-1"="web","web-2"="web"}'</code></pre>
<div class="out">Error: Instance cannot be destroyed

  on main.tf line 24:
  24: resource "terraform_data" "server" {

Resource terraform_data.server["db-1"] has lifecycle.prevent_destroy set, but
the plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
[exit 1]</div>
<p>Terraform từ chối lập plan. Giới hạn cần nhớ: nếu ai đó xoá <em>cả khối</em> <code>resource</code> khỏi mã thì dòng <code>prevent_destroy</code> cũng biến mất theo, và rào không còn.</p>
<div class="callout warn"><p><strong>Xoá khối <code>lifecycle</code> NGAY BÂY GIỜ, trước khi làm tiếp</strong> (nếu không, <code>terraform destroy</code> bên dưới sẽ bị từ chối với lỗi <code>Instance cannot be destroyed</code>).</p></div>
<p>Cuối cùng, hỏi Terraform xem cái gì phụ thuộc cái gì:</p>
<pre><code class="language-bash">terraform graph
terraform destroy    <span class="tok-comment"># dọn bài tập, gõ yes</span></code></pre>
<div class="out">$ terraform graph
digraph {
…
		"[root] terraform_data.dns_record (expand)" -&gt; "[root] terraform_data.server (expand)"
…
		"[root] terraform_data.server (expand)" -&gt; "[root] var.app_version"
		"[root] terraform_data.server (expand)" -&gt; "[root] var.servers"</div>
<div class="callout warn"><p><strong>Bản Terraform mới in ra khác hẳn.</strong> Output ở trên là dạng của 1.5.7. Từ Terraform 1.7, <code>terraform graph</code> mặc định chỉ vẽ đồ thị rút gọn giữa các resource: không có nút <code>var.*</code>, cũng không có <code>[root] … (expand)</code>. Dù dùng bản nào, hãy tìm một thứ: cạnh <code>terraform_data.dns_record</code> → <code>terraform_data.server</code> (<code>dns_record</code> đứng bên trái dấu <code>-&gt;</code>, <code>server</code> đứng bên phải).</p></div>
<p>Dòng mũi tên đọc là "bên trái cần bên phải". <code>dns_record</code> cần <code>server</code> vì nó tham chiếu <code>terraform_data.server["web-1"]</code>. Bạn không phải khai thứ tự; Terraform suy ra từ tham chiếu.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">dns_record</span><span class="lz-v">Tạo sau cùng, vì cần biết trỏ vào máy nào</span></div>
<div class="lz-layer"><span class="lz-k">server (3 bản)</span><span class="lz-v">Không phụ thuộc nhau nên tạo song song được</span></div>
<div class="lz-layer"><span class="lz-k">var.servers, var.app_version</span><span class="lz-v">Đầu vào: có trước tất cả</span></div>
</div>

<h3>Mô phỏng: công thức kéo những server làm tay về một mối</h3>
<p><code>terraform_data</code> không nhìn được máy thật, nên để thấy <em>drift</em> ta dùng một mô phỏng nhỏ bằng Node. Ba "server" là ba tệp JSON được dựng "theo trí nhớ", mỗi cái lệch một kiểu. Công thức là tệp YAML sau:</p>
<pre><code class="language-yaml">packages:
  nginx: installed
  docker: installed
settings:
  ssh_password_login: "no"
  log_max_size: 10m</code></pre>
<pre><code class="language-javascript">function apply(title) {
  console.log(&#96;--- &#36;{title}&#96;);
  for (const n of Object.keys(byHand)) {
    const now = read(n);
    const diff = Object.keys(desired).filter((k) => now[k] !== desired[k]);
    for (const k of diff) console.log(&#96;  &#36;{n}: &#36;{k}: &#36;{now[k] ?? '(missing)'} -> &#36;{desired[k]}&#96;);
    if (diff.length) write(n, { ...now, ...desired });
    console.log(&#96;  &#36;{n}: &#36;{diff.length ? 'changed=' + diff.length : 'ok'}&#96;);
  }
}</code></pre>
<p>(Đây là đoạn lõi của chương trình mô phỏng chạy ở máy soạn; phần tạo ba tệp giả được lược bỏ.)</p>
<div class="out">MÔ PHỎNG (không phải Ansible/Terraform thật) — ý tưởng "idempotent" theo docs.ansible.com (Glossary)
--- run 1: apply the recipe to hand-built servers
  web-1: ok
  web-2: ssh_password_login: yes -&gt; no
  web-2: changed=1
  web-3: log_max_size: (missing) -&gt; 10m
  web-3: changed=1
--- run 2: same recipe, nothing touched
  web-1: ok
  web-2: ok
  web-3: ok
(someone logs in to web-3 and edits it by hand)
--- run 3: same recipe again
  web-1: ok
  web-2: ok
  web-3: ssh_password_login: yes -&gt; no
  web-3: changed=1</div>
<p>Lần 1 sửa hai máy lệch. Lần 2 không đổi gì. Sau khi có người đăng nhập sửa tay <code>web-3</code> (bật lại đăng nhập SSH bằng mật khẩu), lần 3 phát hiện và kéo về. Mô phỏng giữ đúng một quy tắc: so trạng thái hiện có với trạng thái mong muốn rồi chỉ sửa chỗ khác. Nó bỏ qua SSH, quyền, lỗi giữa chừng và cách Ansible hay Terraform thật làm việc đó.</p>

<h3>Nhìn trước một tài nguyên thật: bản ghi DNS Cloudflare</h3>
<p>Từ Chương 2, "máy bằng giấy" được thay bằng thứ thật. <strong>Provider</strong> là "thợ chuyên từng hãng": thợ Cloudflare, thợ AWS. Đây là công thức cho một bản ghi DNS, dùng provider Cloudflare 5.30.0.</p>
<p><strong>Làm phần này sau khi xong mục Thực hành cuối bài,</strong> trong một thư mục riêng. Đừng đặt vào <code>iac-bai-0</code>: bạn có thể ghi đè <code>main.tf</code> bài tập khi state còn tài nguyên, còn nếu thêm một tệp <code>.tf</code> thứ hai thì Terraform đọc gộp cả hai, dễ trùng khối và trùng biến. Đang đứng trong <code>iac-bai-0</code>, chạy:</p>
<pre><code class="language-bash">mkdir ../iac-cf &amp;&amp; cd ../iac-cf</code></pre>
<p>Rồi mới tạo <code>main.tf</code> trong <code>iac-cf</code> với nội dung sau:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

# Provider đọc token từ biến môi trường CLOUDFLARE_API_TOKEN.
provider "cloudflare" {}

variable "zone_id" {
  type = string
}

variable "vps_ip" {
  type = string
}

resource "cloudflare_dns_record" "labflow" {
  zone_id = var.zone_id
  name    = "labflow.example.com" # đổi thành tên trong zone thử của bạn
  type    = "A"
  content = var.vps_ip
  ttl     = 1
  proxied = true
}</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN=...   <span class="tok-comment"># token chỉ có quyền sửa DNS của một zone thử</span>
terraform init
terraform plan -var zone_id=YOUR_ZONE_ID -var vps_ip=203.0.113.10</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider và không có tài khoản Cloudflare cho bài học) — trên máy bạn, cần thấy:</strong> <code>init</code> tải provider và tạo tệp <code>.terraform.lock.hcl</code>; <code>plan</code> dự định tạo một <code>cloudflare_dns_record</code>. Đạt khi plan báo đúng một tài nguyên sẽ thêm. Dùng zone để thử, đổi <code>labflow.example.com</code> thành tên trong zone đó, và chưa apply nếu chưa chắc. Trong bài, tệp này mới qua <code>terraform fmt -check</code> (kiểm định dạng).</p></div>

<h3>Terraform, Ansible, Packer và các khoá hàng xóm</h3>
<table>
<thead><tr><th>Công cụ</th><th>Việc chính</th><th>Liên tưởng</th><th>Học ở chương</th></tr></thead>
<tbody>
<tr><td><strong>Terraform / OpenTofu</strong></td><td>Cấp phát (provision): tạo máy, DNS, bucket (ngăn chứa tệp trên cloud)</td><td>Chủ thầu dựng nhà theo bản vẽ</td><td>2–6</td></tr>
<tr><td><strong>Ansible</strong></td><td>Cấu hình (configure): cài gói, sửa tệp, khởi động dịch vụ trên máy đã có</td><td>Quản gia đi từng nhà làm theo danh sách việc</td><td>7–8</td></tr>
<tr><td><strong>Packer, cloud-init</strong></td><td>Đóng sẵn ảnh máy; khởi tạo máy ở lần bật đầu</td><td>Đúc nhà lắp ghép trong xưởng</td><td>9</td></tr>
<tr><td><strong>Argo CD, Flux (GitOps)</strong></td><td>GitOps: hệ thống tự kéo và áp cấu hình từ Git (ở đây là cụm Kubernetes)</td><td>Bảo vệ đi tuần, thấy lệch bản vẽ thì sửa lại</td><td>11</td></tr>
</tbody>
</table>
<table>
<thead><tr><th>Khoá trên web</th><th>Quan hệ với khoá này</th></tr></thead>
<tbody>
<tr><td><a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 (Terraform cơ bản)</a></td><td>Nền về init/plan/apply trên AWS; khoá này đi sâu và không phụ thuộc AWS</td></tr>
<tr><td><a href="/courses/deploy-vps">Deploy lên VPS</a></td><td>Cách deploy bằng tay và script — đúng thứ IaC thay dần</td></tr>
<tr><td><a href="/courses/docker">Docker</a></td><td>Compose mô tả các container; IaC lo cái máy và dịch vụ bao quanh</td></tr>
<tr><td><a href="/courses/linux-bash">Linux &amp; Bash</a></td><td>SSH, systemd — Ansible làm chính những việc này</td></tr>
<tr><td><a href="/courses/github-actions">GitHub Actions</a></td><td>CI chạy plan/apply; với OIDC, CI xin token ngắn hạn thay cho khoá cố định</td></tr>
<tr><td><a href="/courses/devsecops">DevSecOps</a></td><td>Máy quét trong pipeline (đang soạn); khoá này chỉ quét phần IaC</td></tr>
<tr><td><a href="/courses/kubernetes">Kubernetes</a></td><td>Dạy cụm (đang soạn); khoá này chỉ dạy GitOps ở mức khái niệm</td></tr>
<tr><td><a href="/courses/azure-devops">Azure DevOps</a></td><td>Bicep và provider azurerm (sẽ học kỹ ở đó)</td></tr>
<tr><td><a href="/courses/cloud-architecture">Cloud Architecture</a></td><td>Thiết kế nhiều môi trường, nhiều tài khoản (đang soạn)</td></tr>
<tr><td><a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a></td><td>Chạy IaC trong Jenkins/GitLab (đang soạn)</td></tr>
</tbody>
</table>

<h3>Cần biết gì trước khi học</h3>
<ul>
<li><strong>Bắt buộc:</strong> dòng lệnh Linux và SSH (<a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">khoá Linux 9.3</a>), Git và pull request (<a href="/courses/git">khoá Git</a>).</li>
<li><strong>Nên có:</strong> Docker Compose (<a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a>), dịch vụ systemd (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1</a>), đã deploy tay một lần (<a href="/courses/deploy-vps">Deploy lên VPS</a>).</li>
<li><strong>Điểm cộng:</strong> chương Terraform của <a href="/courses/cloud-aws">Cloud AWS</a>, <a href="/courses/networking-for-developers">mạng cho lập trình viên</a> (DNS, cổng, IP).</li>
</ul>
<p>Không cần giỏi lập trình mới học được. HCL và YAML là ngôn ngữ mô tả, dễ đọc hơn TypeScript. Cái khó nằm ở chỗ hiểu thứ mình đang mô tả. Cần một tài khoản Cloudflare cho một số bài; VPS là tuỳ chọn, vì máy ảo tại nhà thay được.</p>

<h3>Học xong làm được gì, phỏng vấn hỏi gì, làm ở đâu</h3>
<ul>
<li><strong>Làm được:</strong> viết Terraform quản DNS, WAF (tường lửa lọc request web), R2 và một VPS; lưu state từ xa có khoá; tách dev và prod; đưa tài nguyên đang chạy vào mã (import) mà không phá; phát hiện drift; viết playbook Ansible cài Docker, siết SSH, triển khai Compose; chạy plan/apply trong CI có người duyệt; dựng lại hạ tầng từ số 0 và bấm giờ.</li>
<li><strong>Phỏng vấn hay kiểm:</strong> state lưu ở đâu và vì sao; hai người apply cùng lúc thì sao; Terraform khác Ansible thế nào; import tài nguyên có sẵn ra sao; drift là gì.</li>
<li><strong>Vị trí:</strong> Intern/Junior DevOps, Platform Engineer, SRE, Cloud Engineer, ở công ty outsourcing (như FPT Software) lẫn công ty sản phẩm. Công cụ cụ thể tuỳ dự án và khách hàng.</li>
<li><strong>Chứng chỉ:</strong> HashiCorp Certified: Terraform Associate (trang HashiCorp ngày 08/12/2026 ghi thi trắc nghiệm một giờ, theo Terraform 1.12); Red Hat EX294, thi thực hành Ansible (trang Red Hat gọi là kỳ thi "Certified Advanced System Administrator in Ansible", tính vào chứng chỉ Red Hat Certified Engineer). Tên và phiên bản đề đổi theo thời gian, hãy kiểm trang chính thức trước khi đăng ký.</li>
</ul>

<h3>Những tổ chức thật đang dùng (theo chính họ công bố)</h3>
<ul>
<li><strong>Cloudflare</strong> — bài blog ngày 09/12/2025: đã chuyển mọi tài khoản production nội bộ sang quản bằng IaC, dùng Terraform cùng Atlantis và chính sách viết bằng Open Policy Agent. Bài nêu hàng trăm tài khoản và khoảng 30 merge request mỗi ngày.</li>
<li><strong>Slack</strong> — bài kỹ thuật ngày 25/10/2022: dùng Terraform quản hạ tầng trên AWS, DigitalOcean, NS1 và GCP, với gần 1.400 tệp state do nhiều đội sở hữu.</li>
<li><strong>Wikimedia</strong> (tổ chức đứng sau Wikipedia) — trang vận hành công khai ghi Puppet là công cụ quản cấu hình chính cho các cụm máy; agent chạy mỗi 30 phút.</li>
<li><strong>Meta (Facebook)</strong> — công bố mã nguồn các cookbook Chef do họ duy trì trên GitHub.</li>
</ul>
<p>Điều đáng để ý: con số gần 1.400 tệp state cho thấy người ta không dồn cả công ty vào một state. Chương 5 giải thích vì sao.</p>

<h3>Học kèm, học trước, học sau khoá nào</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trước: Linux, Git, Docker</div><div class="lz-nsub">Hiểu thứ mình sắp tự động hoá.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trước hoặc kèm: Deploy VPS, GitHub Actions</div><div class="lz-nsub">Từng làm tay và từng viết pipeline thì thấy IaC chữa chỗ nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Khoá này: Terraform và Ansible</div><div class="lz-nsub">Hạ tầng dựng lại được từ mã.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sau: Kubernetes, DevSecOps, Cloud Architecture</div><div class="lz-nsub">Cụm máy, bảo mật pipeline, thiết kế lớn.</div></div></div>
</div>
<p>Muốn thấy cả con đường nghề: <a href="/roadmap/devops">lộ trình DevOps</a>. Bài kế tiếp <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-9-bat-dau-hoc-xong">Bắt đầu tại đây (2/2)</a> nói kỹ về vị trí công việc và lịch học.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở một dự án đã dùng IaC nghiêm túc, không ai bấm tay trên console (trang quản trị web) để đổi prod. Mỗi thay đổi đi theo đường này:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Pull request</span><span class="lz-d">Sửa mã trên nhánh riêng.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">CI chạy kiểm và plan</span><span class="lz-d">fmt, validate, quét; <code>plan -out=tfplan</code>, nội dung plan đính vào PR.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Người review</span><span class="lz-d">Đọc cả diff mã lẫn plan, nhất là dòng xoá.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Duyệt rồi apply từ CI</span><span class="lz-d">CI chạy <code>apply tfplan</code>. Không apply từ laptop; state ở xa, có khoá, mã hoá, ít người đọc.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Kiểm drift định kỳ</span><span class="lz-d">Chạy plan theo lịch; có lệch thì báo.</span></div>
</div>
<p>Bước 2 và bước 4 nối với nhau bằng <strong>tệp plan</strong>. Không có nó, lệnh <code>apply</code> ở bước 4 lập plan lại và có thể làm điều chưa ai review.</p>
<pre><code class="language-bash"><span class="tok-comment"># job của pull request: lưu plan ra tệp</span>
terraform plan -out=tfplan
<span class="tok-comment"># sau khi duyệt: làm đúng theo tệp đó (không hỏi yes)</span>
terraform apply tfplan</code></pre>
<p>Nếu state đã đổi sau lúc lập plan (có người apply trước), Terraform từ chối tệp cũ, và bạn phải plan rồi review lại. Đã thử trên máy soạn: lưu một plan, apply một thay đổi khác, rồi apply tệp đã lưu:</p>
<div class="out">$ terraform apply -no-color tfplan

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
[exit 1]</div>
<div class="callout danger"><p><strong>Tệp plan có thể chứa bí mật</strong> ở dạng đọc được, kể cả giá trị đã đánh dấu <code>sensitive</code>. Không commit nó, giới hạn người tải được nó từ CI, và xoá sau thời gian ngắn. Chốt ở trên chỉ bắt được <em>state</em> đã đổi; nó không biết một lần sửa tay trên hệ thật mà state chưa ghi nhận.</p></div>
<p>Quanh đường đó còn có: dev, staging và prod tách state; module (bản thiết kế mẫu dùng lại) có số phiên bản; runbook (sổ tay xử lý) cho lúc state hỏng hoặc khoá kẹt.</p>
<p><strong>Tuần đầu của một intern DevOps</strong> ở dự án outsourcing thường không phải viết mới. Bạn nhận lại Terraform hoặc Ansible người khác viết. Việc đầu tiên: đọc README, tìm môi trường nào ứng với thư mục nào, hỏi state ở đâu, xin quyền <em>chỉ đọc</em>, chạy plan ở dev và đọc nó. Câu nên hỏi người hướng dẫn: "Em được chạy lệnh nào, ở môi trường nào?" Đừng tự apply khi chưa được phép.</p>

<h3>Khi nào một VPS cộng script là đủ</h3>
<p>Với cuongthai.com (một VPS, Compose, script), deploy ứng dụng đã được <code>deploy-nha.sh</code> lo, có smoke-test chặn route 404, và có job dọn đĩa theo lịch. Đưa thêm Terraform và Ansible vào chỉ đáng khi chúng trả lời được một câu hỏi script không trả lời được.</p>
<table>
<thead><tr><th>Tình huống</th><th>Script đủ chưa?</th></tr></thead>
<tbody>
<tr><td>Một người, một máy, dự án học, mất máy cũng không sao</td><td>Đủ. Ghi một README các bước là tốt rồi.</td></tr>
<tr><td>Máy có dữ liệu thật, mất máy phải dựng lại nhanh</td><td>Nên viết IaC cho phần máy, và diễn tập phục hồi dữ liệu.</td></tr>
<tr><td>Có dev/staging/prod cần giống nhau</td><td>IaC đáng công rõ rệt.</td></tr>
<tr><td>Từ hai người cùng sửa hạ tầng</td><td>Cần review qua PR, state chung có khoá.</td></tr>
</tbody>
</table>
<p>Bắt đầu nhỏ cũng được: đưa các bản ghi DNS vào Terraform trước, vì dễ đọc plan. Công cụ nào cũng có cái giá: phải giữ state, phải cập nhật provider, cả đội phải học.</p>

<h3>Dự án xuyên suốt khoá: Hạ tầng LabFlow bằng code</h3>
<p>LabFlow là hệ thống mẫu đặt phòng lab, mượn thiết bị, thu dữ liệu IoT và có trợ lý AI. Mỗi chương bạn nộp một <strong>mốc</strong>, ráp lại thành một repo dựng được hạ tầng từ số 0.</p>
<table>
<thead><tr><th>Mốc</th><th>Bạn làm ra</th></tr></thead>
<tbody>
<tr><td>0</td><td>Bảng kiểm kê hạ tầng dựng tay hiện có</td></tr>
<tr><td>1</td><td>Bản đồ việc nào là cấp phát, việc nào là cấu hình</td></tr>
<tr><td>2</td><td>Cấu hình Terraform đầu tiên (terraform_data chạy được + bản Cloudflare DNS/R2)</td></tr>
<tr><td>3</td><td>Biến và for_each cho nhiều bản ghi DNS</td></tr>
<tr><td>4</td><td>State từ xa có khoá, diễn tập "phẫu thuật" state</td></tr>
<tr><td>5</td><td>Module "site" và hai môi trường dev/prod</td></tr>
<tr><td>6</td><td>Import tài nguyên có sẵn và phát hiện drift</td></tr>
<tr><td>7–8</td><td>Playbook và role Ansible: siết SSH, cài Docker, triển khai Compose LabFlow</td></tr>
<tr><td>9</td><td>cloud-init hoặc Packer</td></tr>
<tr><td>10</td><td>Kiểm thử và chính sách (policy)</td></tr>
<tr><td>11</td><td>plan/apply trong GitHub Actions có OIDC và duyệt tay</td></tr>
<tr><td>12</td><td>Dựng lại toàn bộ từ số 0, có bấm giờ</td></tr>
</tbody>
</table>
<p>Không thích LabFlow thì chọn đề khác:</p>
<ul>
<li>Hạ tầng cho web đồ án nhóm SWP391: DNS, một máy, Compose, sao lưu.</li>
<li>Blog hoặc portfolio cá nhân: DNS, bucket ảnh, máy chạy nginx.</li>
<li>API Node.js (Express + PostgreSQL + Redis) có môi trường dev và prod.</li>
<li>Dịch vụ Spring Boot học thêm, chạy sau nginx, có tường lửa và tự cập nhật bảo mật.</li>
<li>Phòng lab tại nhà: hai máy ảo dựng hoàn toàn bằng Ansible.</li>
<li><strong>Tự chọn:</strong> đề của bạn, miễn có ít nhất một máy, một tên (DNS hoặc hosts), một chỗ lưu dữ liệu và một cách sao lưu.</li>
</ul>
<div class="callout ok"><p><strong>Hãy đăng ký đề tài dự án cuối khoá của bạn:</strong> chọn một đề ở trên, viết 3–5 dòng tả hệ thống và những thứ hạ tầng nó cần, lưu thành <code>DE-TAI.md</code> trong một repo Git mới. Mốc 0 ở bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-2-lab">0.2</a> bắt đầu từ tệp đó.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Infrastructure as Code là gì, vì sao dùng?"</strong><br>
Trả lời mẫu: "Là mô tả hạ tầng trong tệp có phiên bản để công cụ dựng và sửa. Được: dựng lại giống nhau, có người review, có lịch sử, thấy trước thay đổi."<br>
Đào sâu: "Script bash cũng là mã, khác gì?" — Script mệnh lệnh làm theo bước và phải tự kiểm đã làm chưa; công cụ khai báo so trạng thái mong muốn với hiện có.<br>
Lỗi hay gặp: nói "IaC là Terraform" — Terraform chỉ là một công cụ.</p>
<p><strong>2. (Intern → 1 năm) "Terraform khác Ansible thế nào?"</strong><br>
Trả lời mẫu: "Terraform mạnh ở tạo tài nguyên và nhớ chúng trong state. Ansible mạnh ở cấu hình bên trong máy qua SSH, không cần agent. Thường dùng cả hai."<br>
Đào sâu: "Vì sao Ansible không cần state như Terraform?" — mỗi lần chạy nó hỏi thẳng máy đang ra sao; nó không tự biết thứ bạn đã xoá khỏi playbook để gỡ đi.<br>
Lỗi hay gặp: nói hai công cụ thay thế nhau hoàn toàn.</p>
<p><strong>3. (1–2 năm) "State lưu ở đâu, vì sao? Hai người apply cùng lúc thì sao?"</strong><br>
Trả lời mẫu: "Không để trên laptop, không commit vào Git. Để ở backend từ xa có khoá, mã hoá, bật phiên bản. Khi có khoá, người thứ hai bị từ chối cho tới khi người đầu xong."<br>
Đào sâu: "Backend S3 khoá bằng gì?" — tài liệu hiện hành có <code>use_lockfile</code>; cách khoá qua DynamoDB đã bị đánh dấu sẽ bỏ.<br>
Lỗi hay gặp: nghĩ <code>sensitive = true</code> làm bí mật được mã hoá trong state.</p>
<p><strong>4. (3 năm trở lên) "Có người sửa tay trên console lúc sự cố. Bạn làm gì sau đó?"</strong><br>
Trả lời mẫu: "Đó là drift. Chạy plan để thấy lệch, quyết định giữ thay đổi (đưa vào mã qua PR) hay hoàn lại (apply), ghi lại trong báo cáo sự cố, thêm kiểm drift định kỳ."<br>
Đào sâu: "Vì sao không apply ngay cho khớp mã?" — vì có thể gỡ mất chính bản vá khẩn đang giữ hệ thống sống.<br>
Lỗi hay gặp: "cấm tuyệt đối sửa tay" mà không có đường xử lý khẩn.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Gõ lại <code>main.tf</code>, chạy <code>init</code>, <code>plan</code>, <code>apply</code>, rồi <code>plan</code> lần hai.</li>
<li>Đoán trước, rồi kiểm: thêm dòng <code>"web-3" = "web"</code> vào <code>servers</code> thì dòng <code>Plan:</code> ghi gì?</li>
<li>Bỏ dòng <code>web-3</code> đi, đổi khoá <code>"web-2"</code> thành <code>"web-02"</code> rồi <code>plan</code>. Vì sao đổi tên lại thành xoá và tạo? (Chương 4 dạy <code>moved</code> để tránh.)</li>
<li>Chạy <code>terraform destroy</code>.</li>
<li>Mở một tờ giấy, kiểm kê một hệ thống bạn từng dựng tay (đồ án, VPS, hay laptop): máy, tên miền, cổng mở, gói đã cài, tệp cấu hình đã sửa, nơi giữ bí mật (chỉ ghi <em>vị trí</em>, không ghi giá trị).</li>
</ol>
<p><strong>Đạt khi:</strong> plan lần hai in <code>No changes.</code>; bước 2 ra <code>Plan: 1 to add, 0 to change, 0 to destroy.</code>; bước 3 ra <code>Plan: 1 to add, 0 to change, 1 to destroy.</code>; bảng kiểm kê có ít nhất 8 dòng và đánh dấu dòng nào bạn <em>không</em> chắc dựng lại được.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Infrastructure as Code (hạ tầng dưới dạng mã)</span><span class="v">Mô tả hạ tầng trong tệp có phiên bản để công cụ thực hiện.</span></div>
<div class="kv"><span class="k">Provision (cấp phát)</span><span class="v">Tạo ra tài nguyên: máy, mạng, DNS, bucket.</span></div>
<div class="kv"><span class="k">Configure (cấu hình)</span><span class="v">Cài và chỉnh phần bên trong tài nguyên đã có.</span></div>
<div class="kv"><span class="k">Plan / Apply (xem trước / áp dụng)</span><span class="v">In ra thay đổi dự định / thực hiện chúng.</span></div>
<div class="kv"><span class="k">State (sổ trạng thái)</span><span class="v">Ánh xạ giữa mã và tài nguyên Terraform đang quản.</span></div>
<div class="kv"><span class="k">Drift (trôi lệch)</span><span class="v">Thực tế khác với mã, thường do sửa tay.</span></div>
<div class="kv"><span class="k">Snowflake server (server bông tuyết)</span><span class="v">Máy được chỉnh tay tới mức không tái tạo được.</span></div>
<div class="kv"><span class="k">Provider (bộ nối nhà cung cấp)</span><span class="v">Plugin giúp Terraform nói chuyện với một dịch vụ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>IaC là công thức viết ra thay cho trí nhớ: mô tả trong tệp, cất trong Git, để máy thực hiện.</li>
<li>CFEngine (1993) tới Puppet, Chef, Ansible, Terraform (2014); năm 2023 Terraform đổi giấy phép và OpenTofu ra đời.</li>
<li>Knight Capital và S3 2017 cho thấy một máy lệch hay một tham số sai là đủ; rào chặn phải nằm trong công cụ.</li>
<li>Đọc dòng <code>Plan:</code> trước khi gõ yes; dấu <code>~</code> sửa, <code>-/+</code> thay, <code>-</code> xoá.</li>
<li>IaC không thay sao lưu, không chặn được điều bạn chưa khai báo hay chưa viết quy tắc.</li>
<li>Một VPS cộng script vẫn đủ khi chỉ một người và mất máy không đau.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Sách đáng đọc (chỉ ghi tên và tác giả): "Terraform: Up &amp; Running" — Yevgeniy Brikman; "Infrastructure as Code" — Kief Morris.</p>
<a class="link-card" href="https://developer.hashicorp.com/terraform/install" target="_blank" rel="noopener">
  <span class="lc-ico">⬇️</span>
  <span class="lc-body"><span class="lc-title">Install Terraform</span><span class="lc-sub">Cài Terraform cho macOS, Windows, Linux theo trang chính thức.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform Language</span><span class="lc-sub">Tra cú pháp HCL: resource, variable, output, module.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">Mọi tuỳ chọn của lệnh plan.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">Tài nguyên dựng sẵn dùng để tập trong bài này.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Terraform State</span><span class="lc-sub">Vì sao Terraform cần sổ trạng thái.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">S3 backend</span><span class="lc-sub">State từ xa và các cách khoá.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">Import</span><span class="lc-sub">Đưa tài nguyên có sẵn vào Terraform.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Checks</span><span class="lc-sub">Khối check để kiểm điều kiện của hạ tầng.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">OpenTofu docs</span><span class="lc-sub">Tài liệu nhánh mã nguồn mở.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/language/state/encryption/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OpenTofu state encryption</span><span class="lc-sub">Mã hoá state phía máy khách.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider</span><span class="lc-sub">Danh sách tài nguyên Cloudflare quản được.</span></span>
</a>
<a class="link-card" href="https://github.com/ansible/ansible-documentation" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Ansible documentation (source)</span><span class="lc-sub">Kho nguồn tài liệu chính thức. Bản đọc trên web: docs.ansible.com.</span></span>
</a>
<a class="link-card" href="https://github.com/ansible/ansible-documentation/tree/devel/docs/docsite/rst/vault_guide" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Ansible Vault guide</span><span class="lc-sub">Hướng dẫn mã hoá bí mật trong repo (mục vault_guide của docs.ansible.com).</span></span>
</a>
<a class="link-card" href="https://github.com/ansible/molecule" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Molecule</span><span class="lc-sub">Kiểm thử role Ansible. Tài liệu: ansible.readthedocs.io.</span></span>
</a>
<a class="link-card" href="https://github.com/ansible/ansible-lint" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">ansible-lint</span><span class="lc-sub">Bắt lỗi hay gặp trong playbook. Tài liệu: ansible.readthedocs.io.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/docs" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Packer</span><span class="lc-sub">Dựng ảnh máy.</span></span>
</a>
<a class="link-card" href="https://github.com/canonical/cloud-init" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">cloud-init</span><span class="lc-sub">Cấu hình máy ở lần khởi động đầu. Tài liệu: cloudinit.readthedocs.io.</span></span>
</a>
<a class="link-card" href="https://www.checkov.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Checkov</span><span class="lc-sub">Quét cấu hình IaC sai.</span></span>
</a>
<a class="link-card" href="https://github.com/terraform-linters/tflint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">tflint</span><span class="lc-sub">Linter cho Terraform.</span></span>
</a>
<a class="link-card" href="https://github.com/argoproj/argo-cd" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Argo CD</span><span class="lc-sub">GitOps cho Kubernetes. Tài liệu: argo-cd.readthedocs.io.</span></span>
</a>
<a class="link-card" href="https://fluxcd.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Flux</span><span class="lc-sub">Công cụ GitOps còn lại hay gặp.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/certifications/infrastructure-automation" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">HashiCorp certifications</span><span class="lc-sub">Phạm vi và phiên bản đề Terraform Associate.</span></span>
</a>
<a class="link-card" href="https://www.redhat.com/en/services/certification/rhce" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Red Hat Certified Engineer</span><span class="lc-sub">Chứng chỉ gắn với kỳ thi EX294.</span></span>
</a>
<a class="link-card" href="https://www.linuxfoundation.org/press/announcing-opentofu" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation: OpenTofu</span><span class="lc-sub">Nguồn mốc 20/09/2023 và việc đổi giấy phép.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS: S3 service disruption (2017)</span><span class="lc-sub">Bản tổng kết chính thức, ngắn và đáng đọc.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem (31/01/2017)</span><span class="lc-sub">Vì sao sao lưu phải được diễn tập.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/bliki/SnowflakeServer.html" target="_blank" rel="noopener">
  <span class="lc-ico">❄️</span>
  <span class="lc-body"><span class="lc-title">Martin Fowler: SnowflakeServer</span><span class="lc-sub">Khái niệm server bông tuyết.</span></span>
</a>
<a class="link-card" href="https://cloudscaling.com/blog/cloud-computing/the-history-of-pets-vs-cattle/" target="_blank" rel="noopener">
  <span class="lc-ico">🐄</span>
  <span class="lc-body"><span class="lc-title">Randy Bias: pets vs cattle</span><span class="lc-sub">Gốc gác của phép so sánh.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/shift-left-enterprise-scale/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Cloudflare: IaC at enterprise scale</span><span class="lc-sub">Cloudflare tự quản tài khoản của họ bằng Terraform.</span></span>
</a>
<a class="link-card" href="https://slack.engineering/how-we-use-terraform-at-slack/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Slack: how we use Terraform</span><span class="lc-sub">Terraform ở quy mô nhiều đội.</span></span>
</a>
<a class="link-card" href="https://wikitech.wikimedia.org/wiki/Puppet" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Wikitech: Puppet</span><span class="lc-sub">Wikimedia dùng Puppet cho các cụm máy.</span></span>
</a>
<a class="link-card" href="https://github.com/facebook/chef-cookbooks" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Facebook chef-cookbooks</span><span class="lc-sub">Cookbook Chef công khai của Facebook.</span></span>
</a>
</div>
`,
    },
    {
      title: "Start here (2/2) — What you can do after this course, roles, and the learning path|||Bắt đầu tại đây (2/2) — Học xong làm được gì, vị trí công việc, và lộ trình",
      slug: "iac-0-9-bat-dau-hoc-xong",
      type: "LESSON",
      isFreePreview: true,
      description: "Đích đến của khoá (một lệnh dựng lại hạ tầng và tự kiểm), bốn vị trí việc làm, chứng chỉ, lộ trình, nhịp học và cách tìm chỗ hổng kiến thức nền.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2)</span>
<h2>The goal of this course is one command that rebuilds your infrastructure, plus a way to prove it rebuilt correctly</h2>
<p class="lead">The previous lesson answered "what is IaC". This one answers three other questions: what you will be able to <em>do</em> afterwards and what evidence you can hand over; how the DevOps, Platform Engineer, SRE and Cloud Engineer roles differ; and which path and weekly rhythm to follow, starting from which gap.</p>

<h3>One evening without this skill</h3>
<p>This is a hypothetical situation, not something that happened. Your SWP391 team has deployed LabFlow to a VPS (a rented virtual server). The defence is tomorrow morning. Tonight you can no longer log in. You rent a new machine and start remembering: which packages, which open ports, what the nginx file looked like, which environment variables, where the DNS record pointed. The teammate who built the old machine is not answering.</p>
<p>What you lack is not "more commands". You lack three concrete things: a <strong>recipe</strong> (code that rebuilds the machine), a <strong>copy of the data</strong> (backup), and a <strong>check</strong> that the new machine matches the old one. The whole course is built around these three.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Build</span><span class="lz-t">Infrastructure from code</span><span class="lz-d">Terraform creates machines, DNS, buckets. Like rebuilding a house from its drawings.</span></div>
<div class="lz-step"><span class="lz-k">2. Configure</span><span class="lz-t">Inside the machine</span><span class="lz-d">Ansible installs packages, copies files, starts services. Like a housekeeper working from a list.</span></div>
<div class="lz-step"><span class="lz-k">3. Load data</span><span class="lz-t">Restore from backup</span><span class="lz-d">Drawings do not contain the furniture. Data has to come from a backup.</span></div>
<div class="lz-step"><span class="lz-k">4. Prove</span><span class="lz-t">Check by machine</span><span class="lz-d">Call the site, count the records. Not checked means not finished.</span></div>
</div>

<h3>What you can do afterwards — and what evidence you hand over</h3>
<p>"I know Terraform" is a sentence nobody can verify. Turn it into things you can do, each with evidence someone can open. That is also what goes on your CV.</p>
<table>
<thead><tr><th>You can</th><th>Evidence to hand over</th><th>Chapters</th></tr></thead>
<tbody>
<tr><td>Write Terraform configuration and read a plan</td><td>A repository with a plan and an explanation of each changed line</td><td>2–3</td></tr>
<tr><td>Keep state (the ledger of what Terraform manages) remote and locked</td><td>Backend configuration and a report of a state rescue drill</td><td>4</td></tr>
<tr><td>Separate dev and prod with modules</td><td>Two environment folders sharing one module</td><td>5</td></tr>
<tr><td>Import existing resources and detect drift</td><td>An empty plan after import; a report of one drift found</td><td>6</td></tr>
<tr><td>Configure machines with Ansible</td><td>A playbook whose second run reports <code>changed=0</code></td><td>7–8</td></tr>
<tr><td>Make a machine correct from first boot</td><td>A cloud-init file or Packer template</td><td>9</td></tr>
<tr><td>Check and block dangerous changes</td><td>A pull request rejected by the pipeline, with the reason</td><td>10–11</td></tr>
<tr><td>Rebuild everything from nothing</td><td>A timed drill log</td><td>12</td></tr>
</tbody>
</table>
<p>A <em>playbook</em> is the file listing the work Ansible must do. <em>cloud-init</em> configures a machine on its first boot; <em>Packer</em> bakes machine images. A <em>pipeline</em> is a chain of steps that runs automatically when code changes.</p>

<h3>What "one command" looks like at the finish line</h3>
<p>This is the skeleton of the real rebuild command you complete in Chapter 12. <code>restore.sh</code> (restores data) and <code>smoke-test.sh</code> (calls a few pages to see whether they are alive) are files you will write yourself. Copying only the two files below is not enough; all of this has to exist first:</p>
<ul>
<li>The <code>infra/</code> folder with your Terraform code, including <code>output "server_ip"</code> whose <code>value</code> is the server's IP address. Without it, <code>terraform output -raw server_ip</code> fails.</li>
<li><code>compose.yaml</code> next to <code>site.yml</code>, because the copy task looks for it there.</li>
<li>On the server, a user <code>deploy</code> that already accepts your SSH key and has passwordless <code>sudo</code>. If its <code>sudo</code> asks for a password, add <code>-K</code> to <code>ansible-playbook</code> so it prompts you. Something must create this user when the machine is created (for example cloud-init, Chapter 9).</li>
<li>The <code>community.docker</code> collection on your computer: <code>ansible-galaxy collection install community.docker</code>. The <code>ansible-core</code> package does not ship it.</li>
<li><code>restore.sh</code> and <code>smoke-test.sh</code>, both executable.</li>
</ul>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
# --new-machine: ONLY for a server just created, with an empty database.
new_machine=no
if [ "&#36;{1:-}" = "--new-machine" ]; then new_machine=yes; fi
terraform -chdir=infra init -input=false
terraform -chdir=infra apply # reads the plan, asks "yes"
ip=$(terraform -chdir=infra output -raw server_ip)
ansible-playbook -i "&#36;{ip}," -u deploy site.yml
# restore.sh must ALSO refuse if the database already has data.
if [ "$new_machine" = yes ]; then ./restore.sh "$ip"; fi
./smoke-test.sh "https://labflow.example.com"</code></pre>
<p>The <code>ansible-playbook</code> step reads a file like this one. <code>-i "&#36;{ip},"</code> (with the comma) means "the machine list is exactly this one address".</p>
<pre><code class="language-yaml">- name: Prepare the LabFlow server
  hosts: all
  become: true
  tasks:
    - name: Install Docker and Compose from Ubuntu
      ansible.builtin.apt:
        name: [docker.io, docker-compose-v2]
        update_cache: true
    - name: Create the application directory
      ansible.builtin.file:
        path: /opt/labflow
        state: directory
        mode: "0750"
    - name: Copy the Compose file
      ansible.builtin.copy:
        src: compose.yaml
        dest: /opt/labflow/compose.yaml
        mode: "0640"
    - name: Start the stack
      community.docker.docker_compose_v2:
        project_src: /opt/labflow
        state: present</code></pre>
<p>Restoring writes straight into the database, so it can <em>destroy</em> data: on a live server, loading last night's backup can overwrite today's bookings. So there are two guards. The script calls <code>restore.sh</code> only when you pass <code>--new-machine</code>, and <code>restore.sh</code> itself must refuse (exit non-zero without writing) when the database tables already contain rows, in case someone passes the flag by mistake. These guards cover the restore only: a plan that destroys or replaces the server can lose data too, so read it before typing <code>yes</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Everyday run</span><span class="lz-t">No flag</span><span class="lz-d">Infrastructure and configuration are reconciled. <code>restore.sh</code> is not called.</span></div>
<div class="lz-step"><span class="lz-k">Just created a server</span><span class="lz-t"><code>--new-machine</code></span><span class="lz-d">The script calls <code>restore.sh</code>, which checks that the database is empty before loading.</span></div>
<div class="lz-step"><span class="lz-k">Flag passed by mistake</span><span class="lz-t">Database has data</span><span class="lz-d"><code>restore.sh</code> refuses; <code>set -e</code> stops the whole script.</span></div>
</div>
<p>Unlike the model further down, the flag here <em>does not replace</em> any resource; it only permits the restore. If you forget it on a new server the database stays empty, so <code>smoke-test.sh</code> should check for data too. The flag logic was tried with <em>stub</em> commands standing in for Terraform, Ansible and the two scripts (this shows only when restore is called, not that a restore works):</p>
<div class="out">$ ./rebuild-real.sh
stub smoke-test.sh called
[exit 0]
$ ./rebuild-real.sh --new-machine
stub restore.sh called
stub smoke-test.sh called
[exit 0]</div>
<div class="callout warn"><p><strong>Not run for real in this lesson (the authoring machine has no Ansible, VPS or cloud account) — on your machine you should see:</strong> once everything in the list exists, Terraform prints a plan and asks for <code>yes</code>; Ansible prints a result for every task; the smoke test exits with code 0. A freshly created machine may not accept SSH immediately and has an unknown host key you must verify. <strong>Done when</strong> a second run, <em>without</em> <code>--new-machine</code>, changes nothing, data included: Terraform reports <code>No changes</code>, Ansible reports <code>changed=0</code>, <code>restore.sh</code> is not called, and the script writes nothing to the database (with no users in between, row counts stay the same). The two files were also syntax-checked:</p></div>
<div class="out">site.yml keys: name, hosts, become, tasks | tasks: 4
shellcheck ./real/rebuild-real.sh -&gt; exit 0</div>
<p>Notice that the command <em>still asks</em> for <code>yes</code>. "One command" means you do not have to remember the steps, not that nobody reads the plan.</p>

<h3>Step by step: a small model on your own machine</h3>
<p>You do not need a VPS to understand the idea. The model below uses <code>terraform_data</code> (a built-in resource that creates nothing in any cloud) to play "the machine", and a <code>server/</code> folder to play its disk. The <code>provisioner "local-exec"</code> block runs a shell command on your computer to write files. The Terraform documentation advises using provisioners only when there is no other way; here it lets you <em>see</em> real files.</p>
<p>Create a folder <code>iac-bai-09</code> (macOS, Linux, or WSL on Windows), then create <code>main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

locals {
  files = {
    "nginx.conf"   = "server { listen 80; location / { proxy_pass http://app:3000; } }&#92;n"
    "compose.yaml" = "services:&#92;n  app:&#92;n    image: example/labflow:1.0.0&#92;n"
  }
}

# Stands in for "the VPS". Replacing it means: we got a brand new machine.
resource "terraform_data" "machine" {
  input = "labflow-vps"
}

resource "terraform_data" "config" {
  for_each         = local.files
  triggers_replace = [terraform_data.machine.id, each.value]

  provisioner "local-exec" {
    command = "mkdir -p server &amp;&amp; printf '%s' &#92;"$CONTENT&#92;" &gt; &#92;"server/$NAME&#92;""
    environment = {
      NAME    = each.key
      CONTENT = each.value
    }
  }
}</code></pre>
<p>Block by block: <code>locals</code> is a table of "file name → content". <code>for_each</code> makes one resource per file. <code>triggers_replace</code> means "if any of these values changes, do it again from scratch": a new machine, or new file content.</p>
<p>Remember this rule: by default a <strong>provisioner runs only when its resource is created</strong> (including re-created). It does not run on an <code>apply</code> that creates nothing, and it does not watch whether the file it wrote still exists.</p>
<p>Next, <code>verify.sh</code>, the "prove it" part:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
fail=0
for f in server/nginx.conf server/compose.yaml server/data/bookings.csv; do
  if [ -s "$f" ]; then echo "OK      $f"; else echo "MISSING $f"; fail=1; fi
done
if [ -s server/data/bookings.csv ]; then
  echo "bookings: $(($(wc -l &lt;server/data/bookings.csv) - 1))"
fi
exit "$fail"</code></pre>
<p>And <code>rebuild.sh</code>, one command for three jobs. <code>set -euo pipefail</code> means stop at the first error. <code>plan -out=tfplan</code> saves the plan, and <code>apply tfplan</code> carries out exactly that, <em>without asking</em> — acceptable because this is a paper machine.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# One command: infrastructure, then data, then proof.
set -euo pipefail
cd "$(dirname "$0")"
args=()
if [ "&#36;{1:-}" = "--new-machine" ]; then args+=(-replace=terraform_data.machine); fi
start=$(date +%s)

echo "== 1. infrastructure"
terraform init -input=false -no-color &gt;/dev/null
terraform plan -input=false -no-color -out=tfplan &#36;{args[@]+"&#36;{args[@]}"} &gt;plan.log
grep -E '^(Plan:|No changes)' plan.log
terraform apply -input=false -no-color tfplan &gt;apply.log
grep -E '^Apply complete' apply.log

echo "== 2. data"
if [ -f server/data/bookings.csv ]; then
  echo "data present, not touching it"
else
  mkdir -p server/data
  cp backup/bookings.csv server/data/bookings.csv
  echo "restored from backup/bookings.csv"
fi

echo "== 3. verify"
./verify.sh
echo "elapsed: $(($(date +%s) - start))s"</code></pre>
<p>Create a fake backup holding three room bookings, make the scripts executable, and run twice:</p>
<pre><code class="language-bash">mkdir backup
printf 'id,room,day&#92;n1,lab-a,mon&#92;n2,lab-b,tue&#92;n3,lab-a,wed&#92;n' &gt; backup/bookings.csv
chmod +x rebuild.sh verify.sh
./rebuild.sh
./rebuild.sh</code></pre>
<p>First run (real output, Terraform 1.5.7 on the authoring machine):</p>
<div class="out">$ ./rebuild.sh
== 1. infrastructure
Plan: 3 to add, 0 to change, 0 to destroy.
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
== 2. data
restored from backup/bookings.csv
== 3. verify
OK      server/nginx.conf
OK      server/compose.yaml
OK      server/data/bookings.csv
bookings: 3
elapsed: 0s
[exit 0]</div>
<p>Second run:</p>
<div class="out">$ ./rebuild.sh
== 1. infrastructure
No changes. Your infrastructure matches the configuration.
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
== 2. data
data present, not touching it
== 3. verify
…
bookings: 3
elapsed: 0s
[exit 0]</div>
<p>The second run creates nothing and does not overwrite data. That is being <strong>idempotent</strong>. <code>elapsed</code> is close to 0 because there is no real machine; measured once on the authoring machine (macOS arm64), so do not use it to estimate how long building a VPS takes.</p>

<h3>What if the machine dies: where the model teaches you the most</h3>
<p>Now a user makes a fourth booking, and then the "machine" is wiped. <code>rm -rf server</code> only removes the practice folder inside <code>iac-bai-09</code>; check where you are (<code>pwd</code>) before typing it.</p>
<pre><code class="language-bash">echo '4,lab-c,thu' &gt;&gt; server/data/bookings.csv
rm -rf server
terraform plan</code></pre>
<div class="out">$ terraform plan
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<p>Terraform says <em>nothing changed</em> while the disk is empty. The reason: <code>terraform_data</code> has no "reality" to read back, so Terraform only compares code with state. A real provider (the plugin that talks to one vendor) asks the service again and notices a missing resource, but it also sees only <em>what it manages</em>. A file you copied by hand onto a VPS disk is not looked at by any DNS or virtual machine provider.</p>
<p>Run <code>./rebuild.sh</code> again and see whether the check catches it:</p>
<div class="out">$ ./rebuild.sh
== 1. infrastructure
No changes. Your infrastructure matches the configuration.
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
== 2. data
restored from backup/bookings.csv
== 3. verify
MISSING server/nginx.conf
MISSING server/compose.yaml
OK      server/data/bookings.csv
bookings: 3
[exit 1]</div>
<p><code>[exit 1]</code> is the most important line in this lesson. Terraform reports <code>Apply complete!</code> and the system is still broken: no resource was created, so no provisioner ran and the lost files were not written again. We must tell it this is a new machine. The <code>-replace</code> flag forces Terraform to replace a resource even though the code did not change; the script wires it to the <code>--new-machine</code> argument:</p>
<pre><code class="language-bash">./rebuild.sh --new-machine</code></pre>
<div class="out">$ ./rebuild.sh --new-machine
== 1. infrastructure
Plan: 3 to add, 0 to change, 3 to destroy.
Apply complete! Resources: 3 added, 0 changed, 3 destroyed.
== 2. data
data present, not touching it
== 3. verify
OK      server/nginx.conf
OK      server/compose.yaml
OK      server/data/bookings.csv
bookings: 3
elapsed: 0s
[exit 0]</div>
<p>Three resources were replaced. Follow the chain:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Replace <code>machine</code></span><span class="lz-d">You ask for it with <code>-replace</code>. The new resource gets a new <code>id</code>.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t"><code>triggers_replace</code> differs</span><span class="lz-d">Both <code>config</code> resources hold that <code>id</code> in the list, so both must be replaced.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Provisioners run again</span><span class="lz-d">The two <code>config</code> resources are created anew, so the two files are written again.</span></div>
</div>
<p>Configuration is back. The data says <code>bookings: 3</code>. <strong>The fourth booking is gone for good</strong>, because it was created after the last backup. No IaC tool can bring it back. (The line "data present" appears because the failed run before this one had already restored the data file.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a green apply means the system works".</strong> Apply only says that the operations it knows about finished. On 18 August 2026 cuongthai.com once built with the wrong Dockerfile: build, push and swap were all green, then the backend restarted over and over and the API returned 502 for about seven minutes. That was not a Terraform story, but the lesson is the same: every build step needs a following step that <em>checks the real result</em> and exits non-zero when it is wrong.</p></div>
<p>People in the trade use two numbers for this situation: <strong>RTO</strong> (the longest acceptable time to be running again) and <strong>RPO</strong> (the largest acceptable window of lost data, measured in time). Infrastructure code helps shorten RTO. RPO is decided by your backup schedule.</p>

<h3>Change one line, and look at the dependency graph</h3>
<p>Change <code>labflow:1.0.0</code> to <code>labflow:1.1.0</code> in <code>main.tf</code>, then run <code>terraform plan</code>:</p>
<div class="out">  # terraform_data.config["compose.yaml"] must be replaced
-/+ resource "terraform_data" "config" {
      ~ id               = "e8d8eb79-069c-7526-e6d5-260c014a4bc7" -&gt; (known after apply)
      ~ triggers_replace = [
            "f80c0a08-f7c2-38f8-e7fa-3a2d6fb3c111",
          - &lt;&lt;-EOT
…
                    image: example/labflow:1.0.0
            EOT,
          + &lt;&lt;-EOT
…
                    image: example/labflow:1.1.0
            EOT,
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p><code>-/+</code> means destroy and create again. Only <code>compose.yaml</code> is touched; <code>nginx.conf</code> stays. A plan is a quotation: you know in advance which wall the builders will break.</p>
<p>Two separate questions are easy to mix up. <em>Who needs whom?</em> Ask the dependency graph with <code>terraform graph</code>. In it, <code>A -&gt; B</code> means <strong>A depends on B</strong>, so B is created first (trimmed, the 1.5.7 form; newer versions print a simpler one):</p>
<div class="out">$ terraform graph
digraph {
…
		"[root] terraform_data.config (expand)" -&gt; "[root] local.files (expand)"
		"[root] terraform_data.config (expand)" -&gt; "[root] terraform_data.machine (expand)"
…</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">config["nginx.conf"], config["compose.yaml"]</span><span class="lz-v">Need the machine and the file table. They are redone on a new machine because their <code>triggers_replace</code> holds <code>machine.id</code>.</span></div>
<div class="lz-layer"><span class="lz-k">machine</span><span class="lz-v">Must exist first. When it and its dependents are all replaced, the dependents are destroyed before it.</span></div>
<div class="lz-layer"><span class="lz-k">local.files</span><span class="lz-v">An input, not a real resource.</span></div>
</div>

<p><em>When is something redone?</em> The graph does not answer that: an edge only fixes the <strong>order</strong> and never replaces the dependent resource by itself. Here <code>triggers_replace</code> decides. To check, we changed the two lines in a temporary copy so that <code>config</code> still depends on the machine but no longer holds its <code>id</code>:</p>
<pre><code class="language-text">  triggers_replace = [each.value]
  depends_on       = [terraform_data.machine]</code></pre>
<p>Apply once, then ask to replace the machine:</p>
<div class="out">$ terraform plan -replace=terraform_data.machine
…
  # terraform_data.machine will be replaced, as requested
-/+ resource "terraform_data" "machine" {
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Only the machine is replaced. Both <code>config</code> resources stay, so their provisioners do not run and the "new machine" would get no files.</p>

<h3>Four roles: DevOps, Platform Engineer, SRE, Cloud Engineer</h3>
<p>Job titles have no shared standard. Two companies may use one title for two different jobs, so always read the <em>job description</em>. The table is a common way of splitting them, not a strict definition.</p>
<table>
<thead><tr><th>Role</th><th>The question they answer every day</th><th>Uses IaC to</th><th>Worth showing in an interview</th></tr></thead>
<tbody>
<tr><td><strong>DevOps Engineer</strong></td><td>How do we ship code quickly and safely?</td><td>Build environments and wire them into pipelines</td><td>A pipeline with a plan on each pull request</td></tr>
<tr><td><strong>Platform Engineer</strong></td><td>How can developers get what they need on their own?</td><td>Write modules shared by many teams</td><td>A module with a README, clear variables and versions</td></tr>
<tr><td><strong>SRE</strong> (Site Reliability Engineer)</td><td>Is the system reliable enough, and how does it recover?</td><td>Cut manual work, rebuild, detect drift</td><td>A recovery drill report</td></tr>
<tr><td><strong>Cloud Engineer</strong></td><td>How should cloud networks, permissions and cost be set up?</td><td>Manage networks, permissions, cloud resources</td><td>Network code and least-privilege permissions</td></tr>
</tbody>
</table>
<p>Two sources are worth reading in the original. Google's SRE book says: "SRE is what happens when you ask a software engineer to design an operations team", and Google caps manual operations work for SREs at 50%. The platforms white paper from CNCF (the foundation hosting cloud native projects) describes a <em>platform</em> as a collection of capabilities defined and presented according to the needs of its users.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Entry: Intern / Junior DevOps</div><div class="lz-nsub">Read existing code, make small edits, run plans in dev, write documentation, shadow on-call.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Solid base</div><div class="lz-nsub">Take a change from pull request to prod alone, and know how to revert it.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Pick a direction</div><div class="lz-nsub">Platform (tools for other teams), SRE (reliability), Cloud (networks and permissions).</div></div></div>
</div>
<p>You are studying Node.js and Spring Boot. That is an advantage: someone who knows how an application starts, which environment variables it reads and how it connects to its database debugs deployments better than someone who only knows infrastructure tools.</p>

<h3>How it is done at a company: your first week with someone else's repository</h3>
<p>At an outsourcing company such as FPT Software, the tools are usually decided by the project and client: it may be Terraform or Bicep, Jenkins, GitLab or Azure DevOps. Interns usually inherit existing code. The previous lesson drew the path of a change (pull request → plan → approval → apply). Here is <em>your</em> work in week one:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Day 1</span><span class="lz-t">Ask about access and limits</span><span class="lz-d">Which commands, in which environment, with which account?</span></div>
<div class="lz-step"><span class="lz-k">Day 2</span><span class="lz-t">Map the repository</span><span class="lz-d">Which folder is which environment, where is state, who approves.</span></div>
<div class="lz-step"><span class="lz-k">Day 3</span><span class="lz-t">Read in dev</span><span class="lz-d">Run read-only commands and note what you do not understand.</span></div>
<div class="lz-step"><span class="lz-k">Days 4–5</span><span class="lz-t">One small change</span><span class="lz-d">Edit a description or a tag through a pull request, attach the plan, wait for approval.</span></div>
</div>
<pre><code class="language-bash">terraform version        <span class="tok-comment"># compare with required_version in the code</span>
terraform init -input=false -lockfile=readonly   <span class="tok-comment"># in the environment's folder</span>
terraform providers      <span class="tok-comment"># which providers the code uses</span>
terraform state list     <span class="tok-comment"># what is managed (needs read access to state)</span>
ansible-inventory -i inventory.yml --graph          <span class="tok-comment"># machine groups</span>
ansible-playbook -i inventory.yml site.yml --check --diff   <span class="tok-comment"># preview</span></code></pre>
<p>A freshly cloned repository must be initialised before <code>terraform state list</code> can work with a remote backend. <code>init</code> downloads the providers and modules into <code>.terraform/</code> and connects to the backend, so you need network access and permission on that backend. <code>-input=false</code> makes it fail instead of prompting; <code>-lockfile=readonly</code> stops it from rewriting <code>.terraform.lock.hcl</code>. <strong>If it asks you to migrate state</strong>, or its error suggests <code>-migrate-state</code> or <code>-reconfigure</code>, stop and ask your mentor. Do not add a flag just to get past it.</p>
<p>Before the last command, look for tasks that opt out of check mode:</p>
<pre><code class="language-bash">grep -rn 'check_mode:' .   <span class="tok-comment"># read every hit before using --check</span></code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible and no company project) — on your machine you should see:</strong> <code>init</code> ends with a success message; the three other Terraform commands only print information; <code>--graph</code> prints a tree of groups and hosts; <code>--check --diff</code> prints what <em>would</em> change. <strong>Done when</strong> you can draw the repository map without having changed any infrastructure.</p></div>
<div class="callout danger"><p><strong><code>--check</code> is not a safety lock.</strong> A task with <code>check_mode: false</code> still runs for real and can change the machine even though you passed <code>--check</code>; find those lines and ask about them first (also look in roles and collections installed outside the repository). Modules that do not support check mode do nothing and report nothing, so the preview can be incomplete. <code>--diff</code> can print secrets, such as a password inside a templated file, to your screen and into CI logs; <code>diff: false</code> on a task turns it off there, or drop <code>--diff</code>. Likewise <code>terraform plan</code> needs credentials and reads state (which may hold secrets). Run these only when you are allowed to.</p></div>

<h3>A five-stage path and a weekly rhythm</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 0–1: ideas and lab</div><div class="lz-nsub">Milestones 0–1: infrastructure inventory, provision-versus-configure map.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 2–6: Terraform</div><div class="lz-nsub">HCL, variables, state, modules, import, drift.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 7–9: Ansible and images</div><div class="lz-nsub">Playbooks, roles (reusable bundles of tasks), secrets, cloud-init, Packer.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 10–12: quality, CI, capstone</div><div class="lz-nsub">Tests, scanning, approved apply, rebuild drill.</div></div></div>
<div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">Chapter 13: interviews and certifications</div><div class="lz-nsub">Revision and exam mapping.</div></div></div>
</div>
<p>How long does it take? Nobody knows your speed in advance, so this is an estimate with <strong>stated assumptions</strong>: a lesson takes 60 minutes, a lab 150, a quiz 20. Lesson counts follow the course outline on 8 December 2026. Save it as <code>lich.mjs</code> and change the numbers to match you:</p>
<pre><code class="language-javascript">// Back-of-the-envelope plan. The minutes are ASSUMPTIONS: change them to yours.
const MIN = { lesson: 60, lab: 150, quiz: 20 };
const hoursPerWeek = Number(process.argv[2] ?? 6);
const phases = [
  // name, lessons, labs, quizzes (counted from the course outline on 2026-12-08)
  ['A  ch 0-1   ideas, lab', 8, 2, 2],
  ['B  ch 2-6   Terraform', 20, 5, 5],
  ['C  ch 7-9   Ansible, images', 15, 3, 3],
  ['D  ch 10-12 tests, CI, capstone', 14, 3, 3],
  ['E  ch 13    interviews, certs', 4, 1, 1],
];
let total = 0;
for (const [name, l, b, q] of phases) {
  const hours = (l * MIN.lesson + b * MIN.lab + q * MIN.quiz) / 60;
  total += hours;
  console.log(&#96;&#36;{name.padEnd(33)} &#36;{hours.toFixed(1).padStart(5)} h&#96;);
}
console.log(&#96;total &#36;{total.toFixed(1)} h at &#36;{hoursPerWeek} h/week = &#36;{Math.ceil(total / hoursPerWeek)} weeks&#96;);</code></pre>
<pre><code class="language-bash">node lich.mjs      <span class="tok-comment"># 6 hours a week</span>
node lich.mjs 10   <span class="tok-comment"># 10 hours a week</span></code></pre>
<div class="out">A  ch 0-1   ideas, lab             13.7 h
B  ch 2-6   Terraform              34.2 h
C  ch 7-9   Ansible, images        23.5 h
D  ch 10-12 tests, CI, capstone    22.5 h
E  ch 13    interviews, certs       6.8 h
total 100.7 h at 6 h/week = 17 weeks</div>
<div class="out">total 100.7 h at 10 h/week = 11 weeks</div>
<p>A suggested week of three sessions:</p>
<ul>
<li><strong>Session 1 — read and retype:</strong> no copy-paste. Before each <code>plan</code>, write down what you expect it to print.</li>
<li><strong>Session 2 — break things:</strong> delete a file, rename something, edit by hand, then see whether the tool notices (as you just did).</li>
<li><strong>Session 3 — lab and error log:</strong> do the lab, and record each error in three lines: symptom, cause, fix. That log becomes your interview stories.</li>
</ul>
<div class="callout danger"><p><strong>Keep learning completely apart from prod.</strong> On 10 October 2026 at cuongthai.com, running tests and development on a personal machine with real R2 keys left test junk in the production bucket, and 98 files had to be cleaned by hand. In this course the same mistake is worse, because a <code>destroy</code> really can delete. Use a test zone, narrow tokens and local virtual machines. Lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1</a> builds the lab on that principle.</p></div>

<h3>Groundwork: find your gaps before you start</h3>
<p>You do not need to finish every other course first. Score yourself: 0 means never done it, 1 means you can with a guide, 2 means you can alone. The <code>need</code> column is the level worth having before Chapters 2 and 7 (the course's suggestion). Save two files, <code>skills.yaml</code>:</p>
<pre><code class="language-yaml"># 0 = never done it, 1 = done it with a guide, 2 = can do it alone
ssh:     { level: 1, need: 2, course: linux-bash }
systemd: { level: 0, need: 1, course: linux-bash }
git-pr:  { level: 2, need: 2, course: git }
compose: { level: 2, need: 1, course: docker }
dns:     { level: 1, need: 1, course: networking-for-developers }
yaml-ci: { level: 1, need: 1, course: github-actions }</code></pre>
<p>and <code>tu-danh-gia.mjs</code> (needs the <code>js-yaml</code> package: <code>npm install js-yaml@4</code>):</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const skills = yaml.load(fs.readFileSync(new URL('./skills.yaml', import.meta.url), 'utf8'));
const gaps = Object.entries(skills).filter(([, s]) =&gt; s.level &lt; s.need);
for (const [name, s] of Object.entries(skills)) {
  console.log(&#96;&#36;{name.padEnd(8)} &#36;{s.level}/&#36;{s.need} &#36;{s.level &gt;= s.need ? 'ready' : 'GAP -&gt; ' + s.course}&#96;);
}
console.log(gaps.length ? &#96;study first: &#36;{[...new Set(gaps.map(([, s]) =&gt; s.course))].join(', ')}&#96; : 'start chapter 1');</code></pre>
<div class="out">ssh      1/2 GAP -&gt; linux-bash
systemd  0/1 GAP -&gt; linux-bash
git-pr   2/2 ready
compose  2/1 ready
dns      1/1 ready
yaml-ci  1/1 ready
study first: linux-bash</div>
<table>
<thead><tr><th>Gap</th><th>Study at</th><th>Why this course needs it</th></tr></thead>
<tbody>
<tr><td>SSH</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3 — SSH</a></td><td>Ansible reaches machines over SSH</td></tr>
<tr><td>systemd (the Linux service manager)</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1</a></td><td>Starting and restarting services</td></tr>
<tr><td>Pull requests</td><td><a href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr">Git 6.1</a></td><td>Every infrastructure change goes through one</td></tr>
<tr><td>Docker Compose</td><td><a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a></td><td>What gets deployed in Chapters 8 and 12</td></tr>
<tr><td>DNS</td><td><a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-1-ten-mien-dns">Deploy VPS 12.1</a>, <a href="/courses/networking-for-developers">Networking for developers</a></td><td>The first real resource is a DNS record</td></tr>
<tr><td>YAML and CI</td><td><a href="/courses/github-actions/learn?lessonSlug=ga-1-1-la-yaml">GitHub Actions 1.1</a></td><td>Playbooks and workflows are both YAML</td></tr>
</tbody>
</table>

<h3>Certifications: Terraform Associate and Red Hat EX294</h3>
<p>Read from the official pages on 8 December 2026. Prices and exam versions change, so check again before booking.</p>
<table>
<thead><tr><th></th><th>HashiCorp Terraform Associate (004)</th><th>Red Hat EX294</th></tr></thead>
<tbody>
<tr><td>Format</td><td>Multiple choice, online proctored, 1 hour, English</td><td>Hands-on: write and run playbooks, no Internet access</td></tr>
<tr><td>Version</td><td>Terraform 1.12</td><td>Based on the most recent Red Hat product version</td></tr>
<tr><td>Price</td><td>70.50 USD plus taxes and fees; no free retake</td><td>See the registration page</td></tr>
<tr><td>Validity / path</td><td>Expires after 2 years</td><td>Counts towards Red Hat Certified Engineer in Ansible, which requires both EX200 (RHCSA) and EX294</td></tr>
</tbody>
</table>
<p>The Terraform Associate (004) exam has eight objective groups. A rough mapping to this course (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-doi-chieu-associate">13.4</a> does it properly):</p>
<table>
<thead><tr><th>Objective group (verbatim)</th><th>Course chapters</th></tr></thead>
<tbody>
<tr><td>Infrastructure as Code (IaC) with Terraform</td><td>0–1</td></tr>
<tr><td>Terraform fundamentals</td><td>2</td></tr>
<tr><td>Core Terraform workflow</td><td>2</td></tr>
<tr><td>Terraform configuration</td><td>2–3</td></tr>
<tr><td>Terraform modules</td><td>5</td></tr>
<tr><td>Terraform state management</td><td>4</td></tr>
<tr><td>Maintain infrastructure with Terraform</td><td>6</td></tr>
<tr><td>HCP Terraform</td><td>11 (only a glance — read more yourself)</td></tr>
</tbody>
</table>
<p>For a student about to start an internship, this course's opinion is: build a working repository first, sit a certification later. A certificate shows you know the concepts; a repository and a drill log show you have done the work. EX294 assumes Red Hat administration skills, so leave it until your Linux is solid.</p>

<h3>The repository is your CV — and a place secrets leak</h3>
<p>You will want to publish the repository for employers. Attackers read it too: they scan public repositories for tokens, and a committed state file or <code>.tfvars</code> file (variable values) is a gift. Create <code>.gitignore</code> <em>before</em> the first commit:</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan
tfplan
*.tfvars
!example.tfvars</code></pre>
<p>A trial on a temporary git repository: <code>ci.env</code> holds a fake token in GitHub's format (generated randomly at run time), and <code>terraform.tfstate</code> holds a weak fake password. Scan with gitleaks 8.30.1 (a secret finder), then add <code>.gitignore</code>:</p>
<div class="out">$ gitleaks dir . --redact --no-banner --no-color -v
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.634184
File:        ci.env
Line:        1
Fingerprint: ci.env:github-pat:1
…
2:55PM WRN leaks found: 1
[exit 1]
$ git status --porcelain
?? .gitignore
?? ci.env
[exit 0]
$ git check-ignore -v terraform.tfstate
.gitignore:2:*.tfstate	terraform.tfstate
[exit 0]</div>
<p>Read closely, because both layers have holes. Gitleaks caught the token but <em>did not report</em> the password in state. <code>.gitignore</code> blocked the state file but <code>ci.env</code> is still listed as about to be added. Defence: use both, add <code>*.env</code> to <code>.gitignore</code>, and read <code>git status</code> before committing. A secret that has already been pushed must be <em>revoked and reissued</em>; deleting the commit is not enough. How to present a repository in an application: <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">Interview Prep 1.3 — GitHub and portfolio</a>.</p>

<h3>What about cuongthai.com, and when you do not need this yet</h3>
<p>cuongthai.com has <code>deploy-nha.sh</code> to ship the <em>application</em>: build on the home machine, the VPS pulls the image and swaps it, then a smoke test. That is "one command to deploy", not yet "one command to rebuild the machine": installing Docker, configuring nginx and SSH, creating the <code>.env</code> file and restoring PostgreSQL are not part of the application deployment that script handles. IaC fills that gap.</p>
<p>It is not worth it yet for a one-week exercise you will throw away, with no data to keep and nobody hurt by rebuilding by hand. It is worth it when losing the machine means losing users, when there are two or more environments, or when a second person must be able to build it without asking you. Learning for a job is different: on a client project you will meet IaC even if your own site does not need it.</p>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "The server is completely dead. How do you get running again?"</strong><br>
Sample answer: "Build the infrastructure from code, configure the machine with a playbook, restore data from backup, then run checks before sending users to it."<br>
Follow-up: "Why is running apply not enough?" — apply brings no data and only handles what it manages.<br>
Common mistake: forgetting data and verification entirely.</p>
<p><strong>2. (Intern → 1 year) "How do DevOps, SRE and Platform Engineer differ?"</strong><br>
Sample answer: "They overlap a lot. DevOps leans towards the path that ships code, SRE towards reliability, Platform towards self-service tools for other teams. Companies name them differently, so I read the job description."<br>
Follow-up: "Why DevOps for you?" — tell one real thing you automated.<br>
Common mistake: reciting definitions with nothing you actually did.</p>
<p><strong>3. (1–2 years) "The plan reports no changes but the service is broken. Why?"</strong><br>
Sample answer: "The fault is in something Terraform does not manage or cannot read back: files on the machine, data, processes. I check the service directly, then consider bringing that part under management or adding a check."<br>
Follow-up: "How do you rebuild a resource when the code did not change?" — <code>terraform plan -replace=ADDRESS</code>, reading the plan first.<br>
Common mistake: deleting the state file to "start clean" — Terraform then forgets everything it manages.</p>
<p><strong>4. (3+ years) "How do you know the infrastructure can be rebuilt within the promised time?"</strong><br>
Sample answer: "Set RTO and RPO, drill regularly in a separate environment, time each step, and remove manual steps one by one."<br>
Follow-up: "Which steps get forgotten?" — data restore, secrets, DNS, TLS certificates.<br>
Common mistake: treating "we have backups" as enough when nobody has ever restored one.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>iac-bai-09</code> as in the lesson and run <code>./rebuild.sh</code> twice.</li>
<li>Add the fourth booking, delete <code>server/</code>, run <code>terraform plan</code>, <code>./rebuild.sh</code>, then <code>./rebuild.sh --new-machine</code>. Write one sentence: what was lost, and why.</li>
<li>Add a third file <code>"app.conf"</code> to <code>local.files</code> and add <code>server/app.conf</code> to the loop in <code>verify.sh</code>. Predict the <code>Plan:</code> line before running.</li>
<li>Run <code>tu-danh-gia.mjs</code> with your real scores, and write this week's study plan into <code>DE-TAI.md</code> (the topic file from the previous lesson).</li>
<li>Clean up: <code>terraform destroy</code>, then delete the practice folder.</li>
</ol>
<p><strong>Done when:</strong> the second run in step 1 prints <code>No changes.</code>; after step 2 <code>verify.sh</code> is all <code>OK</code> with <code>bookings: 3</code>; step 3 prints <code>Plan: 1 to add, 0 to change, 0 to destroy.</code>; <code>DE-TAI.md</code> states hours per week and which groundwork to catch up.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Rebuild</span><span class="v">Recreating a system from code and backups without relying on the old machine.</span></div>
<div class="kv"><span class="k">Smoke test</span><span class="v">A few quick checks that the most important things are alive.</span></div>
<div class="kv"><span class="k">Backup / Restore</span><span class="v">Storing a copy of data / bringing it back.</span></div>
<div class="kv"><span class="k">RTO (recovery time objective)</span><span class="v">The longest outage allowed.</span></div>
<div class="kv"><span class="k">RPO (recovery point objective)</span><span class="v">How large a window of data you may lose.</span></div>
<div class="kv"><span class="k">-replace</span><span class="v">A flag that forces Terraform to recreate a resource.</span></div>
<div class="kv"><span class="k">SRE</span><span class="v">Applying software engineering to operations work.</span></div>
<div class="kv"><span class="k">Platform Engineer</span><span class="v">Builds tools that let other teams serve themselves.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The goal: one command that rebuilds infrastructure, restores data and checks its own result.</li>
<li><code>Apply complete!</code> does not prove the system works; the verification step does.</li>
<li>Code rebuilds configuration, backups rebuild data; whatever came after the last backup is lost.</li>
<li>Job titles overlap; read the job description and show evidence of what you can do.</li>
<li>Build the repository first and certify later; check the official page before paying.</li>
<li>Learn in a lab fully separated from prod, and block secrets before the first commit.</li>
</ul>
<h3>📚 Full reference material</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">The built-in resource of the model, including triggers_replace.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">All plan options, including -replace and -out.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/provisioners" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Terraform provisioners</span><span class="lc-sub">When provisioners run, and why to try other ways first.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Ansible check mode and diff mode</span><span class="lc-sub">What --check and --diff do, including check_mode: false and diff: false.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/certifications/terraform-associate" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Terraform Associate (004)</span><span class="lc-sub">Exam details and the eight objective groups.</span></span>
</a>
<a class="link-card" href="https://www.redhat.com/en/services/training/ex294-red-hat-certified-engineer-rhce-exam-red-hat-enterprise-linux" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Red Hat EX294</span><span class="lc-sub">Study points of the hands-on Ansible exam.</span></span>
</a>
<a class="link-card" href="https://www.redhat.com/en/services/certification/rhce" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Red Hat certification levels</span><span class="lc-sub">Which exams each Red Hat title requires.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/introduction/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Introduction</span><span class="lc-sub">Where the SRE idea and the 50% cap are explained.</span></span>
</a>
<a class="link-card" href="https://tag-app-delivery.cncf.io/whitepapers/platforms/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">CNCF Platforms White Paper</span><span class="lc-sub">What a platform and a platform team are.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">The secret scanner used above.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2)</span>
<h2>Đích của khoá là một lệnh dựng lại hạ tầng, và một cách chứng minh rằng nó đã dựng đúng</h2>
<p class="lead">Bài trước trả lời "IaC là gì". Bài này trả lời ba câu khác: học xong bạn <em>làm được</em> việc gì và nộp được bằng chứng nào; vị trí DevOps, Platform Engineer, SRE, Cloud Engineer khác nhau ra sao; và bạn nên học theo đường nào, nhịp nào, bắt đầu từ chỗ hổng nào.</p>

<h3>Một buổi tối không có kỹ năng này</h3>
<p>Đây là tình huống giả định, không phải chuyện đã xảy ra. Nhóm đồ án SWP391 của bạn deploy LabFlow lên một VPS (máy chủ ảo thuê riêng). Sáng mai bảo vệ. Tối nay máy không đăng nhập được nữa. Bạn thuê máy mới và bắt đầu nhớ lại: cài gói gì, mở cổng nào, tệp nginx viết ra sao, biến môi trường nào, bản ghi DNS trỏ đi đâu. Người dựng máy cũ là một bạn khác, đang không nghe máy.</p>
<p>Thứ bạn thiếu không phải là "biết thêm lệnh". Bạn thiếu ba thứ cụ thể: <strong>công thức</strong> (mã dựng lại máy), <strong>bản sao dữ liệu</strong> (backup), và <strong>cách kiểm</strong> xem máy mới đã giống máy cũ chưa. Cả khoá xoay quanh ba thứ này.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Dựng</span><span class="lz-t">Hạ tầng từ mã</span><span class="lz-d">Terraform tạo máy, DNS (sổ danh bạ tên miền), bucket (ngăn chứa tệp trên cloud). Giống xây lại nhà theo bản vẽ.</span></div>
<div class="lz-step"><span class="lz-k">2. Cấu hình</span><span class="lz-t">Bên trong máy</span><span class="lz-d">Ansible cài gói, chép tệp, bật dịch vụ. Giống quản gia sắp đồ theo danh sách.</span></div>
<div class="lz-step"><span class="lz-k">3. Nạp dữ liệu</span><span class="lz-t">Phục hồi từ backup</span><span class="lz-d">Bản vẽ không chứa đồ đạc trong nhà. Dữ liệu phải lấy từ bản sao lưu.</span></div>
<div class="lz-step"><span class="lz-k">4. Chứng minh</span><span class="lz-t">Kiểm bằng máy</span><span class="lz-d">Gọi thử trang, đếm dữ liệu. Chưa kiểm thì chưa xong.</span></div>
</div>

<h3>Học xong làm được gì — và nộp bằng chứng gì</h3>
<p>"Biết Terraform" là một câu không ai kiểm được. Hãy đổi thành việc làm được, mỗi việc kèm một bằng chứng mở ra xem được. Đó cũng là thứ bạn đưa vào CV.</p>
<table>
<thead><tr><th>Bạn làm được</th><th>Bằng chứng nộp được</th><th>Chương</th></tr></thead>
<tbody>
<tr><td>Viết cấu hình Terraform và đọc plan</td><td>Một repo (kho mã Git), kèm bản plan và lời giải thích từng dòng đổi</td><td>2–3</td></tr>
<tr><td>Giữ state (sổ ghi tài nguyên Terraform đang quản) ở xa, có khoá</td><td>Cấu hình backend (nơi lưu state) và biên bản diễn tập cứu state</td><td>4</td></tr>
<tr><td>Tách môi trường dev (để thử) và prod (chạy thật) bằng module (gói cấu hình dùng lại)</td><td>Hai thư mục môi trường dùng chung một module</td><td>5</td></tr>
<tr><td>Import (nhận quản tài nguyên đã có) và phát hiện drift (trôi lệch)</td><td>Plan rỗng sau khi import; báo cáo một lần phát hiện lệch</td><td>6</td></tr>
<tr><td>Cấu hình máy bằng Ansible</td><td>Playbook chạy lần hai báo <code>changed=0</code></td><td>7–8</td></tr>
<tr><td>Dựng máy đúng từ lần bật đầu</td><td>Tệp cloud-init hoặc template Packer</td><td>9</td></tr>
<tr><td>Kiểm và chặn thay đổi nguy hiểm</td><td>Một pull request bị pipeline từ chối, kèm lý do</td><td>10–11</td></tr>
<tr><td>Dựng lại toàn bộ từ số 0</td><td>Nhật ký diễn tập có bấm giờ</td><td>12</td></tr>
</tbody>
</table>
<p><em>Playbook</em> là tệp liệt kê việc cho Ansible làm. <em>cloud-init</em> là công cụ cấu hình máy ở lần khởi động đầu; <em>Packer</em> đóng sẵn ảnh máy. <em>Pipeline</em> là chuỗi bước tự chạy mỗi khi mã thay đổi.</p>

<h3>"Một lệnh" trông ra sao ở đích đến</h3>
<p>Đây là khung của lệnh dựng lại thật mà bạn hoàn thiện ở Chương 12. <code>restore.sh</code> (phục hồi dữ liệu) và <code>smoke-test.sh</code> (gọi thử vài trang xem còn sống không) là hai tệp bạn sẽ tự viết. Chỉ chép hai tệp bên dưới là chưa đủ; tất cả những thứ sau phải có trước:</p>
<ul>
<li>Thư mục <code>infra/</code> chứa mã Terraform, trong đó có <code>output "server_ip"</code> với <code>value</code> là địa chỉ IP của máy chủ. Thiếu nó, <code>terraform output -raw server_ip</code> báo lỗi.</li>
<li>Tệp <code>compose.yaml</code> nằm cạnh <code>site.yml</code>, vì task chép tệp tìm nó ở đó.</li>
<li>Trên máy chủ có user <code>deploy</code> đã nhận khoá SSH của bạn và được <code>sudo</code> không cần mật khẩu. Nếu <code>sudo</code> đòi mật khẩu thì thêm <code>-K</code> vào <code>ansible-playbook</code> để nó hỏi bạn. Phải có thứ gì đó tạo user này lúc tạo máy (ví dụ cloud-init, Chương 9).</li>
<li>Collection (bộ module cài thêm) <code>community.docker</code> trên máy bạn: <code>ansible-galaxy collection install community.docker</code>. Gói <code>ansible-core</code> không kèm sẵn nó.</li>
<li>Hai tệp <code>restore.sh</code> và <code>smoke-test.sh</code>, đã cấp quyền chạy.</li>
</ul>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
# --new-machine: CHỈ dùng cho máy vừa tạo, cơ sở dữ liệu còn trống.
new_machine=no
if [ "&#36;{1:-}" = "--new-machine" ]; then new_machine=yes; fi
terraform -chdir=infra init -input=false
terraform -chdir=infra apply # đọc plan rồi mới gõ "yes"
ip=$(terraform -chdir=infra output -raw server_ip)
ansible-playbook -i "&#36;{ip}," -u deploy site.yml
# restore.sh CŨNG phải tự từ chối nếu cơ sở dữ liệu đã có dữ liệu.
if [ "$new_machine" = yes ]; then ./restore.sh "$ip"; fi
./smoke-test.sh "https://labflow.example.com"</code></pre>
<p>Bước <code>ansible-playbook</code> đọc một tệp như sau. Dòng <code>-i "&#36;{ip},"</code> (có dấu phẩy) nghĩa là "danh sách máy chỉ gồm đúng địa chỉ này".</p>
<pre><code class="language-yaml">- name: Prepare the LabFlow server
  hosts: all
  become: true
  tasks:
    - name: Install Docker and Compose from Ubuntu
      ansible.builtin.apt:
        name: [docker.io, docker-compose-v2]
        update_cache: true
    - name: Create the application directory
      ansible.builtin.file:
        path: /opt/labflow
        state: directory
        mode: "0750"
    - name: Copy the Compose file
      ansible.builtin.copy:
        src: compose.yaml
        dest: /opt/labflow/compose.yaml
        mode: "0640"
    - name: Start the stack
      community.docker.docker_compose_v2:
        project_src: /opt/labflow
        state: present</code></pre>
<p>Phục hồi ghi thẳng vào cơ sở dữ liệu, nên nó có thể <em>phá</em> dữ liệu: trên máy đang sống, nạp bản sao lưu đêm qua có thể ghi đè các lượt đặt phòng của hôm nay. Vì vậy có hai chốt. Script chỉ gọi <code>restore.sh</code> khi bạn truyền <code>--new-machine</code>, và bản thân <code>restore.sh</code> bắt buộc phải tự từ chối (thoát mã khác 0, không ghi gì) khi các bảng trong cơ sở dữ liệu (CSDL) đã có dòng, phòng khi có người truyền nhầm cờ. Hai chốt này chỉ che bước phục hồi: một plan xoá hoặc thay máy chủ cũng làm mất dữ liệu được, nên đọc kỹ trước khi gõ <code>yes</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chạy hằng ngày</span><span class="lz-t">Không có cờ</span><span class="lz-d">Hạ tầng và cấu hình được đưa về đúng mã. <code>restore.sh</code> không được gọi.</span></div>
<div class="lz-step"><span class="lz-k">Vừa tạo máy mới</span><span class="lz-t"><code>--new-machine</code></span><span class="lz-d">Script gọi <code>restore.sh</code>; nó kiểm CSDL còn trống rồi mới nạp.</span></div>
<div class="lz-step"><span class="lz-k">Truyền nhầm cờ</span><span class="lz-t">CSDL đã có dữ liệu</span><span class="lz-d"><code>restore.sh</code> từ chối; <code>set -e</code> làm cả script dừng.</span></div>
</div>
<p>Khác với mô hình ở phần dưới, cờ ở đây <em>không thay</em> tài nguyên nào; nó chỉ cho phép phục hồi. Nếu quên cờ khi máy mới, CSDL sẽ trống, nên <code>smoke-test.sh</code> cần kiểm cả dữ liệu. Phần rẽ nhánh theo cờ đã được chạy thử với các lệnh <em>giả</em> đóng vai Terraform, Ansible và hai script (chỉ cho thấy khi nào restore được gọi, không chứng minh việc phục hồi chạy được):</p>
<div class="out">$ ./rebuild-real.sh
stub smoke-test.sh called
[exit 0]
$ ./rebuild-real.sh --new-machine
stub restore.sh called
stub smoke-test.sh called
[exit 0]</div>
<div class="callout warn"><p><strong>Chưa chạy thật trong bài (máy soạn không có Ansible, VPS và tài khoản cloud) — trên máy bạn, cần thấy:</strong> khi đã có đủ mọi thứ trong danh sách, Terraform in plan rồi hỏi <code>yes</code>; Ansible in kết quả từng task; smoke test thoát mã 0. Máy mới tạo có thể chưa nhận SSH ngay và có khoá máy chủ (host key) lạ mà bạn phải xác minh. <strong>Đạt khi</strong> chạy lần hai, <em>không</em> kèm <code>--new-machine</code>, không đổi gì thêm, kể cả dữ liệu: Terraform báo <code>No changes</code>, Ansible báo <code>changed=0</code>, <code>restore.sh</code> không được gọi, và script không ghi gì vào CSDL (không có người dùng thao tác xen giữa thì số dòng giữ nguyên). Hai tệp cũng đã được kiểm cú pháp:</p></div>
<div class="out">site.yml keys: name, hosts, become, tasks | tasks: 4
shellcheck ./real/rebuild-real.sh -&gt; exit 0</div>
<p>Chú ý: lệnh này <em>vẫn hỏi</em> <code>yes</code>. "Một lệnh" nghĩa là không phải nhớ các bước, không có nghĩa là bỏ qua người đọc plan.</p>

<h3>Chạy thử từng bước: mô hình thu nhỏ trên máy bạn</h3>
<p>Bạn chưa cần VPS để hiểu ý tưởng. Mô hình dưới dùng <code>terraform_data</code> (tài nguyên có sẵn, không tạo gì trên cloud) đóng vai "cái máy", và một thư mục <code>server/</code> đóng vai đĩa của máy. Khối <code>provisioner "local-exec"</code> chạy một lệnh shell trên máy bạn để ghi tệp. Tài liệu Terraform khuyên chỉ dùng provisioner khi không còn cách khác; ở đây dùng để <em>thấy được</em> tệp thật.</p>
<p>Tạo thư mục <code>iac-bai-09</code> (macOS, Linux, hoặc WSL trên Windows), rồi tạo <code>main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

locals {
  files = {
    "nginx.conf"   = "server { listen 80; location / { proxy_pass http://app:3000; } }&#92;n"
    "compose.yaml" = "services:&#92;n  app:&#92;n    image: example/labflow:1.0.0&#92;n"
  }
}

# Đóng vai "cái VPS". Thay nó nghĩa là: ta có một máy mới tinh.
resource "terraform_data" "machine" {
  input = "labflow-vps"
}

resource "terraform_data" "config" {
  for_each         = local.files
  triggers_replace = [terraform_data.machine.id, each.value]

  provisioner "local-exec" {
    command = "mkdir -p server &amp;&amp; printf '%s' &#92;"$CONTENT&#92;" &gt; &#92;"server/$NAME&#92;""
    environment = {
      NAME    = each.key
      CONTENT = each.value
    }
  }
}</code></pre>
<p>Đọc từng khối: <code>locals</code> là bảng "tên tệp → nội dung". <code>for_each</code> tạo một tài nguyên cho mỗi tệp. <code>triggers_replace</code> nghĩa là "khi một trong các giá trị này đổi thì làm lại từ đầu": máy đổi, hoặc nội dung tệp đổi.</p>
<p>Nhớ quy tắc này: mặc định <strong>provisioner chỉ chạy khi tài nguyên của nó được tạo</strong> (kể cả tạo lại). Nó không chạy ở lần <code>apply</code> không tạo gì, và không theo dõi xem tệp nó đã ghi còn hay mất.</p>
<p>Tiếp theo là <code>verify.sh</code>, phần "chứng minh":</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
fail=0
for f in server/nginx.conf server/compose.yaml server/data/bookings.csv; do
  if [ -s "$f" ]; then echo "OK      $f"; else echo "MISSING $f"; fail=1; fi
done
if [ -s server/data/bookings.csv ]; then
  echo "bookings: $(($(wc -l &lt;server/data/bookings.csv) - 1))"
fi
exit "$fail"</code></pre>
<p>Và <code>rebuild.sh</code>, một lệnh gộp ba việc. <code>set -euo pipefail</code> nghĩa là gặp lỗi thì dừng ngay. <code>plan -out=tfplan</code> lưu bản kế hoạch, <code>apply tfplan</code> làm đúng bản đó <em>không hỏi lại</em> — chấp nhận được vì đây là máy giấy.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Một lệnh: hạ tầng, rồi dữ liệu, rồi chứng minh.
set -euo pipefail
cd "$(dirname "$0")"
args=()
if [ "&#36;{1:-}" = "--new-machine" ]; then args+=(-replace=terraform_data.machine); fi
start=$(date +%s)

echo "== 1. infrastructure"
terraform init -input=false -no-color &gt;/dev/null
terraform plan -input=false -no-color -out=tfplan &#36;{args[@]+"&#36;{args[@]}"} &gt;plan.log
grep -E '^(Plan:|No changes)' plan.log
terraform apply -input=false -no-color tfplan &gt;apply.log
grep -E '^Apply complete' apply.log

echo "== 2. data"
if [ -f server/data/bookings.csv ]; then
  echo "data present, not touching it"
else
  mkdir -p server/data
  cp backup/bookings.csv server/data/bookings.csv
  echo "restored from backup/bookings.csv"
fi

echo "== 3. verify"
./verify.sh
echo "elapsed: $(($(date +%s) - start))s"</code></pre>
<p>Tạo bản sao lưu giả gồm ba lượt đặt phòng, cấp quyền chạy, rồi chạy hai lần:</p>
<pre><code class="language-bash">mkdir backup
printf 'id,room,day&#92;n1,lab-a,mon&#92;n2,lab-b,tue&#92;n3,lab-a,wed&#92;n' &gt; backup/bookings.csv
chmod +x rebuild.sh verify.sh
./rebuild.sh
./rebuild.sh</code></pre>
<p>Lần một (output thật, Terraform 1.5.7 trên máy soạn):</p>
<div class="out">$ ./rebuild.sh
== 1. infrastructure
Plan: 3 to add, 0 to change, 0 to destroy.
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
== 2. data
restored from backup/bookings.csv
== 3. verify
OK      server/nginx.conf
OK      server/compose.yaml
OK      server/data/bookings.csv
bookings: 3
elapsed: 0s
[exit 0]</div>
<p>Lần hai:</p>
<div class="out">$ ./rebuild.sh
== 1. infrastructure
No changes. Your infrastructure matches the configuration.
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
== 2. data
data present, not touching it
== 3. verify
…
bookings: 3
elapsed: 0s
[exit 0]</div>
<p>Lần hai không tạo gì và không đè dữ liệu. Đó là tính <strong>idempotent</strong> (chạy lại không đổi gì thêm). Con số <code>elapsed</code> ở đây gần như bằng 0 vì không có máy thật; đo trên máy soạn (macOS arm64), một lần chạy, đừng dùng nó để ước lượng thời gian dựng VPS.</p>

<h3>Nếu máy chết thì sao: chỗ mô hình dạy bạn nhiều nhất</h3>
<p>Giờ có khách đặt thêm lượt thứ tư, rồi "máy" hỏng sạch. Lệnh <code>rm -rf server</code> chỉ xoá thư mục tập trong <code>iac-bai-09</code>; hãy chắc bạn đang đứng đúng chỗ (<code>pwd</code>) trước khi gõ.</p>
<pre><code class="language-bash">echo '4,lab-c,thu' &gt;&gt; server/data/bookings.csv
rm -rf server
terraform plan</code></pre>
<div class="out">$ terraform plan
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<p>Terraform nói <em>không có gì thay đổi</em>, trong khi đĩa trống trơn. Lý do: <code>terraform_data</code> không có "thực tế" nào để đọc lại, Terraform chỉ so mã với sổ state. Provider thật (bộ nối tới một nhà cung cấp) thì hỏi lại dịch vụ và thấy tài nguyên đã mất, nhưng nó cũng chỉ thấy <em>những thứ nó quản</em>. Tệp trong đĩa VPS do bạn chép tay thì không provider DNS hay máy ảo nào nhìn tới.</p>
<p>Chạy lại <code>./rebuild.sh</code> xem phần kiểm có bắt được không:</p>
<div class="out">$ ./rebuild.sh
== 1. infrastructure
No changes. Your infrastructure matches the configuration.
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
== 2. data
restored from backup/bookings.csv
== 3. verify
MISSING server/nginx.conf
MISSING server/compose.yaml
OK      server/data/bookings.csv
bookings: 3
[exit 1]</div>
<p><code>[exit 1]</code> là dòng quan trọng nhất bài này. Terraform báo <code>Apply complete!</code> mà hệ vẫn hỏng: không tài nguyên nào được tạo, nên không provisioner nào chạy và các tệp đã mất không được ghi lại. Ta cần nói cho nó biết đây là máy mới. Cờ <code>-replace</code> bắt Terraform thay một tài nguyên dù mã không đổi; script đã gắn nó vào tham số <code>--new-machine</code>:</p>
<pre><code class="language-bash">./rebuild.sh --new-machine</code></pre>
<div class="out">$ ./rebuild.sh --new-machine
== 1. infrastructure
Plan: 3 to add, 0 to change, 3 to destroy.
Apply complete! Resources: 3 added, 0 changed, 3 destroyed.
== 2. data
data present, not touching it
== 3. verify
OK      server/nginx.conf
OK      server/compose.yaml
OK      server/data/bookings.csv
bookings: 3
elapsed: 0s
[exit 0]</div>
<p>Ba tài nguyên bị thay. Đi theo chuỗi sau:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Thay <code>machine</code></span><span class="lz-d">Bạn yêu cầu bằng <code>-replace</code>. Tài nguyên mới mang <code>id</code> mới.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t"><code>triggers_replace</code> khác đi</span><span class="lz-d">Cả hai <code>config</code> giữ <code>id</code> đó trong danh sách, nên cả hai phải bị thay.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Provisioner chạy lại</span><span class="lz-d">Hai <code>config</code> được tạo mới, nên hai tệp được ghi lại.</span></div>
</div>
<p>Cấu hình đã về. Còn dữ liệu: <code>bookings: 3</code>. <strong>Lượt đặt thứ tư mất hẳn</strong>, vì nó sinh ra sau bản sao lưu cuối. Không công cụ IaC nào lấy lại được nó. (Dòng "data present" xuất hiện vì lần chạy hỏng trước đó đã phục hồi tệp dữ liệu.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "apply xanh nghĩa là hệ đã chạy".</strong> Apply chỉ nói các thao tác nó biết đã xong. Ngày 18/08/2026, cuongthai.com từng dựng nhầm Dockerfile: build, đẩy, tráo đều xanh, rồi backend khởi động lại liên tục và API trả 502 khoảng bảy phút. Đó không phải chuyện Terraform, nhưng cùng một bài học: sau mọi bước dựng phải có một bước <em>kiểm kết quả thật</em> và thoát mã khác 0 khi sai.</p></div>
<p>Hai con số người trong nghề hay dùng cho tình huống này: <strong>RTO</strong> (thời gian tối đa chấp nhận được để chạy lại) và <strong>RPO</strong> (khoảng dữ liệu tối đa chấp nhận mất, tính theo thời gian). Mã hạ tầng giúp rút RTO. RPO do lịch sao lưu quyết định.</p>

<h3>Đổi một dòng, và nhìn đồ thị phụ thuộc</h3>
<p>Sửa <code>labflow:1.0.0</code> thành <code>labflow:1.1.0</code> trong <code>main.tf</code>, rồi <code>terraform plan</code>:</p>
<div class="out">  # terraform_data.config["compose.yaml"] must be replaced
-/+ resource "terraform_data" "config" {
      ~ id               = "e8d8eb79-069c-7526-e6d5-260c014a4bc7" -&gt; (known after apply)
      ~ triggers_replace = [
            "f80c0a08-f7c2-38f8-e7fa-3a2d6fb3c111",
          - &lt;&lt;-EOT
…
                    image: example/labflow:1.0.0
            EOT,
          + &lt;&lt;-EOT
…
                    image: example/labflow:1.1.0
            EOT,
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p><code>-/+</code> là xoá rồi tạo lại. Chỉ <code>compose.yaml</code> bị đụng tới, <code>nginx.conf</code> đứng yên. Plan là bảng dự toán: bạn biết trước thợ sẽ đục đúng bức tường nào.</p>
<p>Có hai câu hỏi khác nhau mà người mới hay gộp làm một. <em>Ai cần ai?</em> Hỏi đồ thị phụ thuộc bằng <code>terraform graph</code>. Trong đó <code>A -&gt; B</code> nghĩa là <strong>A phụ thuộc B</strong>, nên B được tạo trước (cắt bớt, dạng của bản 1.5.7; bản mới in gọn hơn):</p>
<div class="out">$ terraform graph
digraph {
…
		"[root] terraform_data.config (expand)" -&gt; "[root] local.files (expand)"
		"[root] terraform_data.config (expand)" -&gt; "[root] terraform_data.machine (expand)"
…</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">config["nginx.conf"], config["compose.yaml"]</span><span class="lz-v">Cần máy và cần bảng tệp. Máy đổi thì cả hai làm lại vì <code>triggers_replace</code> của chúng chứa <code>machine.id</code>.</span></div>
<div class="lz-layer"><span class="lz-k">machine</span><span class="lz-v">Phải có trước. Khi nó và phần phụ thuộc cùng bị thay, phần phụ thuộc được gỡ trước nó.</span></div>
<div class="lz-layer"><span class="lz-k">local.files</span><span class="lz-v">Đầu vào, không phải tài nguyên thật.</span></div>
</div>

<p><em>Khi nào làm lại?</em> Đồ thị không trả lời câu này: một cạnh phụ thuộc chỉ quyết định <strong>thứ tự</strong>, không tự làm tài nguyên phụ thuộc bị thay. Ở đây <code>triggers_replace</code> mới quyết định. Để kiểm, ta sửa hai dòng trên một bản chép tạm, sao cho <code>config</code> vẫn phụ thuộc máy nhưng không còn giữ <code>id</code> của máy:</p>
<pre><code class="language-text">  triggers_replace = [each.value]
  depends_on       = [terraform_data.machine]</code></pre>
<p>Apply một lần, rồi yêu cầu thay máy:</p>
<div class="out">$ terraform plan -replace=terraform_data.machine
…
  # terraform_data.machine will be replaced, as requested
-/+ resource "terraform_data" "machine" {
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Chỉ máy bị thay. Hai <code>config</code> đứng yên, nên provisioner của chúng không chạy và "máy mới" sẽ không có tệp nào.</p>

<h3>Bốn vị trí: DevOps, Platform Engineer, SRE, Cloud Engineer</h3>
<p>Tên chức danh không có chuẩn chung. Hai công ty có thể dùng cùng một tên cho hai việc khác nhau, nên luôn đọc <em>mô tả công việc</em>. Bảng dưới là cách chia thường gặp, không phải định nghĩa cứng.</p>
<table>
<thead><tr><th>Vị trí</th><th>Câu hỏi họ trả lời mỗi ngày</th><th>Dùng IaC để</th><th>Nên cho xem khi phỏng vấn</th></tr></thead>
<tbody>
<tr><td><strong>DevOps Engineer</strong></td><td>Làm sao đưa mã lên chạy nhanh và an toàn?</td><td>Dựng môi trường, nối vào pipeline</td><td>Pipeline có plan trên pull request</td></tr>
<tr><td><strong>Platform Engineer</strong></td><td>Làm sao để đội phát triển tự xin được thứ họ cần?</td><td>Viết module dùng chung cho nhiều đội</td><td>Một module có README, biến rõ, phiên bản</td></tr>
<tr><td><strong>SRE</strong> (kỹ sư độ tin cậy)</td><td>Hệ thống có đủ tin cậy không, sự cố thì phục hồi ra sao?</td><td>Giảm thao tác tay, dựng lại được, phát hiện drift</td><td>Biên bản diễn tập phục hồi</td></tr>
<tr><td><strong>Cloud Engineer</strong></td><td>Mạng, quyền, chi phí trên cloud đặt thế nào cho đúng?</td><td>Quản mạng, quyền, tài nguyên cloud</td><td>Mã mạng và quyền tối thiểu</td></tr>
</tbody>
</table>
<p>Hai nguồn đáng đọc nguyên văn. Sách SRE của Google viết: "SRE is what happens when you ask a software engineer to design an operations team" (SRE là kết quả khi bạn nhờ một kỹ sư phần mềm thiết kế đội vận hành), và Google đặt trần 50% cho phần việc vận hành thủ công của SRE. Tài liệu về nền tảng của CNCF (tổ chức quỹ cho các dự án cloud native) mô tả <em>platform</em> là tập năng lực được gói và trình bày theo nhu cầu người dùng nó.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cửa vào: Intern / Junior DevOps</div><div class="lz-nsub">Đọc mã có sẵn, sửa nhỏ, chạy plan ở dev, viết tài liệu, trực cùng người khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vững nền</div><div class="lz-nsub">Tự làm được một thay đổi từ pull request tới prod, biết hoàn lại khi sai.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chọn hướng</div><div class="lz-nsub">Platform (làm công cụ cho đội khác), SRE (độ tin cậy), Cloud (mạng và quyền).</div></div></div>
</div>
<p>Bạn đang học Node.js và Spring Boot. Đó là lợi thế: người hiểu ứng dụng khởi động ra sao, đọc biến môi trường nào, kết nối cơ sở dữ liệu thế nào sẽ gỡ lỗi triển khai tốt hơn người chỉ biết công cụ hạ tầng.</p>

<h3>Ở công ty làm thế nào: tuần đầu với repo người khác viết</h3>
<p>Ở công ty outsourcing như FPT Software, công cụ thường do dự án và khách hàng quyết định: có thể là Terraform hay Bicep, Jenkins, GitLab hay Azure DevOps. Intern thường nhận lại mã đã có. Bài trước đã vẽ đường đi của một thay đổi (pull request → plan → duyệt → apply). Ở đây là việc <em>của bạn</em> trong tuần đầu:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ngày 1</span><span class="lz-t">Hỏi quyền và giới hạn</span><span class="lz-d">Được chạy lệnh nào, ở môi trường nào, với tài khoản nào?</span></div>
<div class="lz-step"><span class="lz-k">Ngày 2</span><span class="lz-t">Vẽ bản đồ repo</span><span class="lz-d">Thư mục nào ứng với môi trường nào, state ở đâu, ai duyệt.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 3</span><span class="lz-t">Đọc ở dev</span><span class="lz-d">Chạy các lệnh chỉ đọc, ghi lại chỗ không hiểu.</span></div>
<div class="lz-step"><span class="lz-k">Ngày 4–5</span><span class="lz-t">Một thay đổi nhỏ</span><span class="lz-d">Sửa mô tả hay một nhãn qua pull request, đính plan, chờ duyệt.</span></div>
</div>
<pre><code class="language-bash">terraform version        <span class="tok-comment"># so với required_version trong mã</span>
terraform init -input=false -lockfile=readonly   <span class="tok-comment"># trong thư mục của môi trường</span>
terraform providers      <span class="tok-comment"># mã dùng provider nào</span>
terraform state list     <span class="tok-comment"># đang quản những gì (cần quyền đọc state)</span>
ansible-inventory -i inventory.yml --graph          <span class="tok-comment"># nhóm máy</span>
ansible-playbook -i inventory.yml site.yml --check --diff   <span class="tok-comment"># xem trước</span></code></pre>
<p>Repo vừa clone phải được khởi tạo thì <code>terraform state list</code> mới chạy được với backend ở xa. <code>init</code> tải provider và module về <code>.terraform/</code> rồi nối tới backend, nên bạn cần mạng và quyền vào backend đó. <code>-input=false</code> làm nó báo lỗi thay vì hỏi; <code>-lockfile=readonly</code> không cho nó ghi lại <code>.terraform.lock.hcl</code>. <strong>Nếu nó đòi migrate (chuyển) state</strong>, hoặc thông báo lỗi gợi ý <code>-migrate-state</code> hay <code>-reconfigure</code>, hãy dừng lại và hỏi người hướng dẫn. Đừng thêm cờ chỉ để đi tiếp.</p>
<p>Trước lệnh cuối, tìm những task tự thoát khỏi check mode (chế độ chạy thử):</p>
<pre><code class="language-bash">grep -rn 'check_mode:' .   <span class="tok-comment"># đọc mọi chỗ tìm thấy rồi mới dùng --check</span></code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible và không có dự án công ty) — trên máy bạn, cần thấy:</strong> <code>init</code> kết thúc bằng thông báo thành công; ba lệnh Terraform còn lại chỉ in thông tin; <code>--graph</code> in cây nhóm và máy; <code>--check --diff</code> in những gì <em>sẽ</em> đổi. <strong>Đạt khi</strong> bạn vẽ được bản đồ repo mà chưa đổi gì trên hạ tầng.</p></div>
<div class="callout danger"><p><strong><code>--check</code> không phải khoá an toàn.</strong> Task đặt <code>check_mode: false</code> vẫn chạy thật và có thể đổi máy dù bạn đã truyền <code>--check</code>; tìm các dòng đó và hỏi trước (xem cả role và collection cài ngoài repo). Module không hỗ trợ check mode thì không làm gì và không báo gì, nên bản xem trước có thể thiếu. <code>--diff</code> có thể in bí mật, ví dụ mật khẩu nằm trong tệp sinh từ template, ra màn hình và vào log CI; đặt <code>diff: false</code> ở task đó để tắt, hoặc bỏ <code>--diff</code>. Tương tự, <code>terraform plan</code> cần thông tin đăng nhập và đọc state (có thể chứa bí mật). Chỉ chạy khi được cho phép.</p></div>

<h3>Lộ trình năm chặng và nhịp tuần</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Chương 0–1: ý tưởng và lab</div><div class="lz-nsub">Mốc 0–1: kiểm kê hạ tầng, bản đồ cấp phát và cấu hình.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Chương 2–6: Terraform</div><div class="lz-nsub">HCL, biến, state, module, import, drift.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Chương 7–9: Ansible và ảnh máy</div><div class="lz-nsub">Playbook, role (gói việc dùng lại), bí mật, cloud-init, Packer.</div></div></div>
<div class="lz-node"><span class="lz-badge">D</span><div class="lz-nbody"><div class="lz-ntitle">Chương 10–12: chất lượng, CI, dự án cuối</div><div class="lz-nsub">Kiểm thử, quét, apply có duyệt, diễn tập dựng lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">E</span><div class="lz-nbody"><div class="lz-ntitle">Chương 13: phỏng vấn và chứng chỉ</div><div class="lz-nsub">Ôn và đối chiếu đề thi.</div></div></div>
</div>
<p>Học mất bao lâu? Không ai biết trước tốc độ của bạn, nên đây là phép ước lượng với <strong>giả định ghi rõ</strong>: một bài 60 phút, một lab 150 phút, một quiz 20 phút. Số bài đếm theo mục lục khoá ngày 08/12/2026. Lưu thành <code>lich.mjs</code>, đổi số cho đúng với bạn:</p>
<pre><code class="language-javascript">// Ước lượng nhanh. Số phút là GIẢ ĐỊNH: đổi cho đúng với bạn.
const MIN = { lesson: 60, lab: 150, quiz: 20 };
const hoursPerWeek = Number(process.argv[2] ?? 6);
const phases = [
  // tên, số bài, số lab, số quiz (đếm theo mục lục khoá ngày 08/12/2026)
  ['A  ch 0-1   ideas, lab', 8, 2, 2],
  ['B  ch 2-6   Terraform', 20, 5, 5],
  ['C  ch 7-9   Ansible, images', 15, 3, 3],
  ['D  ch 10-12 tests, CI, capstone', 14, 3, 3],
  ['E  ch 13    interviews, certs', 4, 1, 1],
];
let total = 0;
for (const [name, l, b, q] of phases) {
  const hours = (l * MIN.lesson + b * MIN.lab + q * MIN.quiz) / 60;
  total += hours;
  console.log(&#96;&#36;{name.padEnd(33)} &#36;{hours.toFixed(1).padStart(5)} h&#96;);
}
console.log(&#96;total &#36;{total.toFixed(1)} h at &#36;{hoursPerWeek} h/week = &#36;{Math.ceil(total / hoursPerWeek)} weeks&#96;);</code></pre>
<pre><code class="language-bash">node lich.mjs      <span class="tok-comment"># 6 giờ mỗi tuần</span>
node lich.mjs 10   <span class="tok-comment"># 10 giờ mỗi tuần</span></code></pre>
<div class="out">A  ch 0-1   ideas, lab             13.7 h
B  ch 2-6   Terraform              34.2 h
C  ch 7-9   Ansible, images        23.5 h
D  ch 10-12 tests, CI, capstone    22.5 h
E  ch 13    interviews, certs       6.8 h
total 100.7 h at 6 h/week = 17 weeks</div>
<div class="out">total 100.7 h at 10 h/week = 11 weeks</div>
<p>Nhịp gợi ý cho một tuần, ba buổi:</p>
<ul>
<li><strong>Buổi 1 — đọc và gõ lại:</strong> không chép dán. Trước mỗi lệnh <code>plan</code>, viết ra giấy bạn đoán nó in gì.</li>
<li><strong>Buổi 2 — phá:</strong> xoá một tệp, đổi một tên, sửa tay, rồi xem công cụ có nhận ra không (như bạn vừa làm).</li>
<li><strong>Buổi 3 — lab và sổ lỗi:</strong> làm lab, ghi mỗi lỗi gặp thành ba dòng: triệu chứng, nguyên nhân, cách sửa. Sổ này là câu chuyện để kể khi phỏng vấn.</li>
</ul>
<div class="callout danger"><p><strong>Học thì tách hẳn khỏi prod.</strong> Ngày 10/10/2026, ở cuongthai.com, chạy test và dev trên máy cá nhân bằng khoá R2 thật làm rác test nằm trên bucket production và phải dọn tay 98 tệp. Với khoá này sai lầm tương tự nặng hơn, vì một lệnh <code>destroy</code> xoá được thật. Dùng zone thử (vùng DNS của một tên miền để tập), token (chuỗi cấp quyền) phạm vi hẹp, máy ảo tại nhà. Bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1</a> dựng lab theo đúng nguyên tắc này.</p></div>

<h3>Khoá nền: tìm chỗ hổng trước khi học</h3>
<p>Không cần học xong mọi khoá rồi mới bắt đầu. Hãy tự chấm: 0 là chưa làm bao giờ, 1 là làm được khi có hướng dẫn, 2 là tự làm. Cột <code>need</code> là mức nên có trước Chương 2 và 7 (đề xuất của khoá). Lưu hai tệp, <code>skills.yaml</code>:</p>
<pre><code class="language-yaml"># 0 = chưa làm bao giờ, 1 = làm được khi có hướng dẫn, 2 = tự làm được
ssh:     { level: 1, need: 2, course: linux-bash }
systemd: { level: 0, need: 1, course: linux-bash }
git-pr:  { level: 2, need: 2, course: git }
compose: { level: 2, need: 1, course: docker }
dns:     { level: 1, need: 1, course: networking-for-developers }
yaml-ci: { level: 1, need: 1, course: github-actions }</code></pre>
<p>và <code>tu-danh-gia.mjs</code> (cần gói <code>js-yaml</code>: <code>npm install js-yaml@4</code>):</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const skills = yaml.load(fs.readFileSync(new URL('./skills.yaml', import.meta.url), 'utf8'));
const gaps = Object.entries(skills).filter(([, s]) =&gt; s.level &lt; s.need);
for (const [name, s] of Object.entries(skills)) {
  console.log(&#96;&#36;{name.padEnd(8)} &#36;{s.level}/&#36;{s.need} &#36;{s.level &gt;= s.need ? 'ready' : 'GAP -&gt; ' + s.course}&#96;);
}
console.log(gaps.length ? &#96;study first: &#36;{[...new Set(gaps.map(([, s]) =&gt; s.course))].join(', ')}&#96; : 'start chapter 1');</code></pre>
<div class="out">ssh      1/2 GAP -&gt; linux-bash
systemd  0/1 GAP -&gt; linux-bash
git-pr   2/2 ready
compose  2/1 ready
dns      1/1 ready
yaml-ci  1/1 ready
study first: linux-bash</div>
<table>
<thead><tr><th>Chỗ hổng</th><th>Học ở</th><th>Vì sao khoá này cần</th></tr></thead>
<tbody>
<tr><td>SSH</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3 — SSH</a></td><td>Ansible đi vào máy bằng SSH</td></tr>
<tr><td>systemd (trình quản dịch vụ của Linux)</td><td><a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1</a></td><td>Bật, khởi động lại dịch vụ</td></tr>
<tr><td>Pull request</td><td><a href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr">Git 6.1</a></td><td>Mọi thay đổi hạ tầng đi qua nó</td></tr>
<tr><td>Docker Compose</td><td><a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a></td><td>Thứ được triển khai ở Chương 8 và 12</td></tr>
<tr><td>DNS</td><td><a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-1-ten-mien-dns">Deploy VPS 12.1</a>, <a href="/courses/networking-for-developers">Mạng cho lập trình viên</a></td><td>Tài nguyên thật đầu tiên là bản ghi DNS</td></tr>
<tr><td>YAML và CI</td><td><a href="/courses/github-actions/learn?lessonSlug=ga-1-1-la-yaml">GitHub Actions 1.1</a></td><td>Playbook và workflow đều là YAML</td></tr>
</tbody>
</table>

<h3>Chứng chỉ: Terraform Associate và Red Hat EX294</h3>
<p>Thông tin đọc trên trang chính thức ngày 08/12/2026. Giá và phiên bản đề thay đổi, hãy kiểm lại trước khi đăng ký.</p>
<table>
<thead><tr><th></th><th>HashiCorp Terraform Associate (004)</th><th>Red Hat EX294</th></tr></thead>
<tbody>
<tr><td>Hình thức</td><td>Trắc nghiệm, thi trực tuyến có giám thị, 1 giờ, tiếng Anh</td><td>Thi thực hành: viết và chạy playbook, không có Internet</td></tr>
<tr><td>Phiên bản</td><td>Terraform 1.12</td><td>Theo bản sản phẩm Red Hat mới nhất</td></tr>
<tr><td>Giá</td><td>70,50 USD chưa gồm thuế, phí; không kèm thi lại</td><td>Xem trang đăng ký</td></tr>
<tr><td>Hiệu lực / đường đi</td><td>Hết hạn sau 2 năm</td><td>Tính vào Red Hat Certified Engineer in Ansible; danh hiệu đó đòi cả EX200 (RHCSA) và EX294</td></tr>
</tbody>
</table>
<p>Đề Terraform Associate (004) chia tám nhóm mục tiêu. Đối chiếu sơ bộ với khoá (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-13-4-doi-chieu-associate">13.4</a> làm kỹ):</p>
<table>
<thead><tr><th>Nhóm mục tiêu (nguyên văn)</th><th>Chương của khoá</th></tr></thead>
<tbody>
<tr><td>Infrastructure as Code (IaC) with Terraform</td><td>0–1</td></tr>
<tr><td>Terraform fundamentals</td><td>2</td></tr>
<tr><td>Core Terraform workflow</td><td>2</td></tr>
<tr><td>Terraform configuration</td><td>2–3</td></tr>
<tr><td>Terraform modules</td><td>5</td></tr>
<tr><td>Terraform state management</td><td>4</td></tr>
<tr><td>Maintain infrastructure with Terraform</td><td>6</td></tr>
<tr><td>HCP Terraform</td><td>11 (mới lướt qua — cần tự đọc thêm)</td></tr>
</tbody>
</table>
<p>Với một sinh viên sắp OJT, ý kiến của khoá là: làm repo chạy được trước, thi chứng chỉ sau. Chứng chỉ cho thấy bạn nắm khái niệm; repo và nhật ký diễn tập cho thấy bạn đã làm. EX294 đòi nền quản trị Red Hat, nên để sau khi đã vững Linux.</p>

<h3>Repo là CV — và là chỗ rò bí mật</h3>
<p>Bạn sẽ muốn công khai repo để nhà tuyển dụng xem. Người xấu cũng xem: họ quét repo công khai tìm token, và tệp state hay <code>.tfvars</code> (tệp chứa giá trị biến) lỡ commit là món quà. Tạo <code>.gitignore</code> <em>trước</em> commit đầu tiên:</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan
tfplan
*.tfvars
!example.tfvars</code></pre>
<p>Thử trên một kho git tạm: tệp <code>ci.env</code> chứa một token giả đúng khuôn GitHub (sinh ngẫu nhiên lúc chạy), tệp <code>terraform.tfstate</code> chứa một mật khẩu yếu giả. Quét bằng gitleaks 8.30.1 (công cụ tìm bí mật), rồi thêm <code>.gitignore</code>:</p>
<div class="out">$ gitleaks dir . --redact --no-banner --no-color -v
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.634184
File:        ci.env
Line:        1
Fingerprint: ci.env:github-pat:1
…
2:55PM WRN leaks found: 1
[exit 1]
$ git status --porcelain
?? .gitignore
?? ci.env
[exit 0]
$ git check-ignore -v terraform.tfstate
.gitignore:2:*.tfstate	terraform.tfstate
[exit 0]</div>
<p>Đọc kỹ vì cả hai lớp đều có lỗ. Gitleaks bắt được token nhưng <em>không báo</em> mật khẩu trong state. <code>.gitignore</code> chặn được state nhưng <code>ci.env</code> vẫn nằm trong danh sách sắp được thêm. Cách phòng: dùng cả hai, thêm <code>*.env</code> vào <code>.gitignore</code>, xem <code>git status</code> trước khi commit. Bí mật đã lỡ đẩy lên thì phải <em>thu hồi và cấp mới</em>; xoá commit là chưa đủ. Cách trình bày repo trong hồ sơ: <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">Interview Prep 1.3 — GitHub và portfolio</a>.</p>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com có <code>deploy-nha.sh</code> để đưa <em>ứng dụng</em> lên: build ở máy nhà, VPS kéo ảnh về và tráo, rồi smoke test. Đó là "một lệnh triển khai", chưa phải "một lệnh dựng lại máy": cài Docker, cấu hình nginx và SSH, tạo tệp <code>.env</code>, phục hồi PostgreSQL không thuộc việc triển khai ứng dụng mà script đó lo. IaC lấp khoảng này.</p>
<p>Chưa đáng làm khi đó là bài tập một tuần rồi bỏ, không có dữ liệu cần giữ, dựng lại bằng tay không làm ai khổ. Đáng làm khi mất máy là mất người dùng, khi có từ hai môi trường, hoặc khi người thứ hai cần dựng được mà không hỏi bạn. Học để đi làm thì khác: ở dự án của khách hàng, bạn gặp IaC dù web của riêng bạn chưa cần.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Máy chủ chết hẳn. Bạn làm gì để chạy lại?"</strong><br>
Trả lời mẫu: "Dựng hạ tầng từ mã, cấu hình máy bằng playbook, phục hồi dữ liệu từ bản sao lưu, rồi chạy kiểm tra trước khi trỏ người dùng vào."<br>
Đào sâu: "Vì sao không chỉ cần chạy apply?" — apply không mang theo dữ liệu, và chỉ lo thứ nó quản.<br>
Lỗi hay gặp: quên hẳn dữ liệu và bước kiểm.</p>
<p><strong>2. (Intern → 1 năm) "DevOps, SRE, Platform Engineer khác nhau thế nào?"</strong><br>
Trả lời mẫu: "Chồng lấn nhiều. DevOps nghiêng về đường đưa mã lên, SRE về độ tin cậy, Platform về công cụ tự phục vụ cho đội khác. Công ty đặt tên khác nhau nên em xem mô tả việc."<br>
Đào sâu: "Vì sao bạn chọn DevOps?" — kể một việc thật bạn đã tự động hoá.<br>
Lỗi hay gặp: đọc định nghĩa thuộc lòng, không gắn việc nào đã làm.</p>
<p><strong>3. (1–2 năm) "Plan báo không đổi gì nhưng dịch vụ hỏng. Vì sao?"</strong><br>
Trả lời mẫu: "Lỗi nằm ở thứ Terraform không quản hoặc không đọc lại được: tệp trong máy, dữ liệu, tiến trình. Em kiểm trực tiếp dịch vụ, rồi cân nhắc đưa phần đó vào quản lý hay thêm kiểm tra."<br>
Đào sâu: "Muốn dựng lại một tài nguyên dù mã không đổi?" — <code>terraform plan -replace=địa_chỉ</code>, đọc plan trước.<br>
Lỗi hay gặp: xoá tệp state cho "sạch" — khi đó Terraform quên mọi thứ nó đang quản.</p>
<p><strong>4. (3 năm trở lên) "Làm sao biết hạ tầng dựng lại được trong thời gian cam kết?"</strong><br>
Trả lời mẫu: "Đặt RTO và RPO, diễn tập định kỳ trên môi trường tách riêng, bấm giờ từng bước, loại dần bước làm tay."<br>
Đào sâu: "Bước nào hay bị quên?" — phục hồi dữ liệu, bí mật, DNS, chứng chỉ TLS.<br>
Lỗi hay gặp: coi "có backup" là xong trong khi chưa từng phục hồi thử.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng <code>iac-bai-09</code> theo bài, chạy <code>./rebuild.sh</code> hai lần.</li>
<li>Thêm lượt đặt thứ tư, xoá <code>server/</code>, chạy <code>terraform plan</code>, <code>./rebuild.sh</code>, rồi <code>./rebuild.sh --new-machine</code>. Viết một câu: cái gì mất, vì sao.</li>
<li>Thêm tệp thứ ba <code>"app.conf"</code> vào <code>local.files</code> và thêm <code>server/app.conf</code> vào vòng lặp của <code>verify.sh</code>. Đoán dòng <code>Plan:</code> trước khi chạy.</li>
<li>Chạy <code>tu-danh-gia.mjs</code> với điểm thật của bạn, ghi lịch học tuần này vào <code>DE-TAI.md</code> (tệp đề tài tạo ở bài trước).</li>
<li>Dọn: <code>terraform destroy</code>, rồi xoá thư mục tập.</li>
</ol>
<p><strong>Đạt khi:</strong> lần chạy thứ hai ở bước 1 in <code>No changes.</code>; sau bước 2, <code>verify.sh</code> toàn <code>OK</code> và <code>bookings: 3</code>; bước 3 in <code>Plan: 1 to add, 0 to change, 0 to destroy.</code>; <code>DE-TAI.md</code> có số giờ mỗi tuần và khoá nền cần bù.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Rebuild (dựng lại)</span><span class="v">Tạo lại hệ thống từ mã và bản sao lưu, không dựa vào máy cũ.</span></div>
<div class="kv"><span class="k">Smoke test (kiểm khói)</span><span class="v">Vài phép kiểm nhanh xem thứ quan trọng nhất còn sống không.</span></div>
<div class="kv"><span class="k">Backup / Restore (sao lưu / phục hồi)</span><span class="v">Cất bản sao dữ liệu / đưa nó trở lại.</span></div>
<div class="kv"><span class="k">RTO (thời gian phục hồi mục tiêu)</span><span class="v">Được phép ngừng tối đa bao lâu.</span></div>
<div class="kv"><span class="k">RPO (điểm phục hồi mục tiêu)</span><span class="v">Được phép mất dữ liệu của khoảng thời gian dài tới đâu.</span></div>
<div class="kv"><span class="k">-replace (buộc thay)</span><span class="v">Cờ bắt Terraform tạo lại một tài nguyên.</span></div>
<div class="kv"><span class="k">SRE (kỹ sư độ tin cậy)</span><span class="v">Dùng cách làm của kỹ sư phần mềm cho việc vận hành.</span></div>
<div class="kv"><span class="k">Platform Engineer (kỹ sư nền tảng)</span><span class="v">Làm công cụ để đội khác tự phục vụ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đích của khoá: một lệnh dựng lại hạ tầng, phục hồi dữ liệu và tự kiểm kết quả.</li>
<li><code>Apply complete!</code> không chứng minh hệ đang chạy; bước kiểm mới chứng minh.</li>
<li>Mã dựng lại cấu hình, bản sao lưu dựng lại dữ liệu; phần sinh sau bản sao lưu cuối thì mất.</li>
<li>Chức danh chồng lấn nhau; đọc mô tả việc và nộp bằng chứng làm được.</li>
<li>Làm repo trước, thi chứng chỉ sau; kiểm trang chính thức trước khi trả tiền.</li>
<li>Học trên lab tách hẳn khỏi prod, và chặn bí mật trước commit đầu tiên.</li>
</ul>
<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">Tài nguyên dựng sẵn của mô hình, gồm cả triggers_replace.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">Mọi tuỳ chọn của plan, gồm -replace và -out.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/provisioners" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Terraform provisioners</span><span class="lc-sub">Provisioner chạy khi nào, và vì sao nên thử cách khác trước.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Ansible check mode and diff mode</span><span class="lc-sub">--check và --diff làm gì, gồm check_mode: false và diff: false.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/certifications/terraform-associate" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Terraform Associate (004)</span><span class="lc-sub">Thông tin kỳ thi và tám nhóm mục tiêu.</span></span>
</a>
<a class="link-card" href="https://www.redhat.com/en/services/training/ex294-red-hat-certified-engineer-rhce-exam-red-hat-enterprise-linux" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Red Hat EX294</span><span class="lc-sub">Các nội dung của kỳ thi thực hành Ansible.</span></span>
</a>
<a class="link-card" href="https://www.redhat.com/en/services/certification/rhce" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Red Hat certification levels</span><span class="lc-sub">Mỗi danh hiệu Red Hat đòi những kỳ thi nào.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/introduction/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Introduction</span><span class="lc-sub">Giải thích ý tưởng SRE và trần 50%.</span></span>
</a>
<a class="link-card" href="https://tag-app-delivery.cncf.io/whitepapers/platforms/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">CNCF Platforms White Paper</span><span class="lc-sub">Platform và đội platform là gì.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Công cụ quét bí mật đã dùng ở trên.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.1 — Lab setup: Terraform/OpenTofu, Ansible, a Cloudflare test zone, local VMs with Multipass or Vagrant|||0.1 — Dựng lab: Terraform/OpenTofu, Ansible, một zone Cloudflare để thử, VM tại máy bằng Multipass hoặc Vagrant",
      slug: "iac-0-1-lab",
      type: "LESSON",
      isFreePreview: true,
      description: "Cài Terraform/OpenTofu và Ansible, dựng máy ảo Ubuntu tại nhà, tạo token Cloudflare phạm vi hẹp cho zone thử và dựng hàng rào tách hẳn khỏi production.",
      // tiêu đề Gemini đề xuất (chưa dùng): 0.1 — Lab setup: Terraform/OpenTofu, Ansible, a Cloudflare test zone, local VMs|||0.1 — Dựng lab: Terraform/OpenTofu, Ansible, zone Cloudflare thử, VM Multipass/Vagrant
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Lab setup</span>
<h2>A lab walled off from production gives you the right to break things at nobody’s expense</h2>
<p class="lead">This lesson answers: what to install for the course, how to install it on macOS, Windows and Linux, and how to be sure that a practice command never touches a real system. By the end you have Terraform (or OpenTofu), Ansible, an Ubuntu virtual machine inside your laptop, and a Cloudflare token that can only edit DNS in a test zone.</p>

<h3>A lab is the test kitchen, not the restaurant kitchen</h3>
<p>A <strong>lab</strong> is a set of machines and accounts used only for practice. Picture a restaurant trying a new recipe. Nobody tries it in the pot that is serving customers. They cook in a test kitchen: if it burns, throw it away and start again. <strong>Production</strong> (prod for short, the real system serving users) is the pot serving customers.</p>
<p>For the learner of this course the real system is concrete: cuongthai.com runs on one VPS (a rented virtual private server) with Cloudflare in front. This course teaches commands that create, change and <em>delete</em> infrastructure. You need a place where deleting the wrong thing is harmless.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Your laptop: the control machine</div><div class="lz-nsub">Terraform/OpenTofu and Ansible live here. Every command is typed here.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">An Ubuntu VM in the laptop: the pretend VPS</div><div class="lz-nsub">Ansible gets in over SSH. If it breaks, delete it and create another.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">A Cloudflare zone used only for testing</div><div class="lz-nsub">Terraform calls the Cloudflare API with a token limited to DNS on this one zone.</div></div></div>
<div class="lz-node"><span class="lz-badge">✕</span><div class="lz-nbody"><div class="lz-ntitle">Production: no wire leads there</div><div class="lz-nsub">No prod token, SSH key or state file inside the lab.</div></div></div>
</div>
<div class="kv-grid">
<div class="kv"><span class="k">Control node</span><span class="v">The machine you run Ansible from. Only this one needs Ansible installed.</span></div>
<div class="kv"><span class="k">Managed node</span><span class="v">The machine being configured. It needs SSH and Python, and no agent (background program).</span></div>
<div class="kv"><span class="k">VM (virtual machine)</span><span class="v">A computer inside a computer, with its own operating system.</span></div>
<div class="kv"><span class="k">Zone (DNS zone)</span><span class="v">All DNS records of one domain, held by Cloudflare.</span></div>
<div class="kv"><span class="k">API token</span><span class="v">A secret string that lets a program call a service for you, with limited rights.</span></div>
</div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2</a>: Terraform moves through init (prepare) → plan (preview) → apply (do it) → destroy (tear down). SSH and SSH keys are in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3</a>. This lesson does not teach them again; it builds the place where you practise them. You can follow along without having taken either, since every command is explained.</p></div>

<h3>Pick your path by operating system</h3>
<p>Ansible does not run natively on Windows as a control node. The Ansible documentation says Windows works only through <strong>WSL</strong> (Windows Subsystem for Linux, Linux running inside Windows). Installing WSL is covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Linux &amp; Bash 15.3</a>.</p>
<table><thead><tr><th>Your machine</th><th>Terraform / OpenTofu</th><th>Ansible</th><th>Virtual machine</th></tr></thead><tbody>
<tr><td>macOS</td><td>tfenv or Homebrew</td><td>pipx</td><td>Multipass (or Vagrant + VirtualBox)</td></tr>
<tr><td>Ubuntu/Linux</td><td>apt repository or tfenv</td><td>pipx</td><td>Multipass (installed with snap)</td></tr>
<tr><td>Windows</td><td>inside WSL Ubuntu, same as Linux</td><td>inside WSL Ubuntu</td><td>Multipass or Vagrant installed on Windows</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Steps 1–3</span><span class="lz-t">Install and check tools</span><span class="lz-d">Terraform/OpenTofu, Ansible, then a script that counts what is missing.</span></div>
<div class="lz-step"><span class="lz-k">Steps 4–5</span><span class="lz-t">Lab folder, run Terraform</span><span class="lz-d">No cloud network needed, no cost.</span></div>
<div class="lz-step"><span class="lz-k">Steps 6–7</span><span class="lz-t">VM and Ansible ping</span><span class="lz-d">A “VPS” for Ansible to walk into.</span></div>
<div class="lz-step"><span class="lz-k">Steps 8–9</span><span class="lz-t">Test zone, narrow token, fences</span><span class="lz-d">Connect to a real cloud, but only to a harmless corner.</span></div>
</div>

<h3>Step 1 — Terraform with tfenv, or OpenTofu</h3>
<p><strong>tfenv</strong> is a version manager for Terraform, like nvm for Node. Each project writes the version it needs into <code>.terraform-version</code>; tfenv reads the file and uses that version. Why it matters: at work, project A may still use an old release while project B uses a new one.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — installing tfenv while Homebrew’s Terraform is still there.</strong> <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-8-bat-dau-tai-day">Lesson 0.8</a> told you to install <code>hashicorp/tap/terraform</code>. That package and tfenv both want to place a command named <code>terraform</code> in Homebrew’s <code>bin</code> folder. So <code>brew install tfenv</code> usually reports a conflict or fails at the link step (creating the shortcut in <code>bin</code>), and the <code>terraform</code> you type is still the old one. Remove the other one <em>before</em> installing tfenv. If you once ran <code>brew install terraform</code>, remove it with <code>brew uninstall terraform</code>. Afterwards, <code>which -a terraform</code> lists every <code>terraform</code> file on PATH; the first one is what runs.</p></div>
<p><strong>macOS:</strong></p>
<pre><code class="language-bash"># macOS (Homebrew)
brew uninstall hashicorp/tap/terraform   # only if installed; otherwise skip this line
brew install tfenv
mkdir -p iac-lab &amp;&amp; cd iac-lab        # the lab folder, reused in step 4
echo "1.17.3" &gt; .terraform-version
tfenv install                        # installs the version in the file
tfenv use 1.17.3
terraform version</code></pre>
<p><strong>Linux or WSL</strong> (no Homebrew). <code>tfenv install</code> downloads a zip archive, so it needs <code>unzip</code>; a minimal Ubuntu or a fresh WSL may not have it. The first block installs tfenv:</p>
<pre><code class="language-bash">sudo apt update &amp;&amp; sudo apt install git unzip
git clone --depth=1 https://github.com/tfutils/tfenv.git ~/.tfenv
echo 'export PATH="$HOME/.tfenv/bin:$PATH"' &gt;&gt; ~/.bashrc</code></pre>
<p><strong>Open a new terminal</strong> so the PATH line takes effect (with zsh, put that line in <code>~/.zprofile</code> instead of <code>~/.bashrc</code>). Then run:</p>
<pre><code class="language-bash">mkdir -p iac-lab &amp;&amp; cd iac-lab        # the lab folder, reused in step 4
echo "1.17.3" &gt; .terraform-version
tfenv install                        # installs the version in the file
tfenv use 1.17.3
terraform version</code></pre>
<p>If you do not need several versions, installing straight from the official page is fine too:</p>
<pre><code class="language-bash"># macOS
brew tap hashicorp/tap
brew install hashicorp/tap/terraform

# Ubuntu/Debian/WSL (HashiCorp apt repository)
wget -O - https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(grep -oP '(?&lt;=UBUNTU_CODENAME=).*' /etc/os-release || lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list
sudo apt update &amp;&amp; sudo apt install terraform</code></pre>
<p><strong>OpenTofu</strong> (command <code>tofu</code>) is the open-source fork that split from Terraform in 2023. Most commands in this course work with <code>tofu</code> in place of <code>terraform</code>, but the two increasingly have their own features, so choose <em>one</em> per project.</p>
<pre><code class="language-bash"># macOS
brew install opentofu
# Windows: ONLY if you run tofu outside WSL (PowerShell)
winget install --exact --id=OpenTofu.Tofu
# Check
tofu -version</code></pre>
<p>On this lesson’s path, Windows users run all the tools inside WSL: install tofu there the Ubuntu way. A <code>winget</code> install lives on the Windows side and does not give WSL a <code>tofu</code> command.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine installs no extra software and has neither tfenv nor tofu) — on your machine you should see:</strong> <code>terraform version</code> (or <code>tofu -version</code>) printing the version you chose. Done when there is no more “command not found”. The apt method for OpenTofu on Ubuntu is on the OpenTofu documentation page (card at the end).</p></div>
<p>At the time of writing (8 December 2026) the current Terraform release is 1.17.3. The output in this lesson comes from <strong>1.5.7</strong>, an old release, on the authoring machine (macOS arm64). With a newer version a few lines may read differently.</p>

<h3>Step 2 — Ansible with pipx</h3>
<p><strong>Ansible</strong> is a program written in Python. <strong>pipx</strong> installs each Python tool into its own compartment (a virtual environment) and puts the command on PATH. Think of one toolbox per tool set: upgrading one box never mixes screws with another, and never touches the operating system’s Python.</p>
<pre><code class="language-bash"># macOS
brew install pipx
# Ubuntu 23.04 or later, including inside WSL
sudo apt update &amp;&amp; sudo apt install pipx

# Same on both from here
pipx ensurepath                       # adds the command folder to PATH, then open a new terminal
pipx install --include-deps ansible
ansible --version
# Later, to upgrade
pipx upgrade --include-injected ansible</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no pipx and no Ansible) — on your machine you should see:</strong> <code>ansible --version</code> printing an <code>ansible [core …]</code> line, plus the Python it uses. Done when the command works in a freshly opened terminal.</p></div>
<p><code>--include-deps</code> is required because the <code>ansible</code> package pulls in <code>ansible-core</code>, and <code>ansible-core</code> is what holds the commands. Each <code>ansible-core</code> release asks for a range of Python versions. For example, per the official support matrix, 2.22 needs Python 3.13–3.15 on the control node. With an older Python, pip picks an older Ansible that still fits. So two machines typing the same command can end up with different versions: write the version in the lab README.</p>

<h3>Step 3 — Check what is still missing</h3>
<p>Save the code below as <code>kiem-cong-cu.mjs</code> and run <code>node kiem-cong-cu.mjs</code>. It only asks each tool for its version and changes nothing.</p>
<pre><code class="language-javascript">// Lab tool check: which tools are on PATH, and which version.
import { execFileSync } from 'node:child_process';

const tools = [
  ['terraform', ['version'], true],
  ['tofu', ['version'], false],
  ['ansible', ['--version'], true],
  ['multipass', ['version'], false],
  ['vagrant', ['--version'], false],
  ['git', ['--version'], true],
  ['ssh', ['-V'], true],
  ['node', ['--version'], true],
];

let missing = 0;
for (const [name, args, required] of tools) {
  let line;
  try {
    const env = { ...process.env, CHECKPOINT_DISABLE: '1' };
    if (name === 'ssh') {
      execFileSync('ssh', args, { stdio: 'ignore' });
      line = 'found';
    } else {
      line = execFileSync(name, args, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('&#92;n')[0];
    }
  } catch {
    line = required ? 'MISSING (required)' : 'missing (optional)';
    if (required) missing++;
  }
  console.log(&#96;&#36;{name.padEnd(10)} &#36;{line}&#96;);
}
console.log(&#96;required tools missing: &#36;{missing}&#96;);</code></pre>
<p>This is the real result on the authoring machine. Nothing extra was installed there on purpose, so you also see what a “missing” line looks like:</p>
<div class="out">terraform  Terraform v1.5.7
tofu       missing (optional)
ansible    MISSING (required)
multipass  missing (optional)
vagrant    missing (optional)
git        git version 2.51.1
ssh        found
node       v26.8.1
required tools missing: 1</div>
<p>On your machine the target is <code>required tools missing: 0</code>. You only need one of <code>multipass</code> and <code>vagrant</code>. If you chose OpenTofu the script reports <code>terraform</code> as missing: swap <code>true</code>/<code>false</code> on the first two lines of the list.</p>

<h3>Step 4 — The lab folder and what must never be committed</h3>
<p>Create a new folder, separate from every repository that runs something real:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">iac-lab/</span><span class="lz-v">The lab’s own Git repository: <code>.gitignore</code>, <code>.terraform-version</code>, <code>preflight.sh</code> (step 9).</span></div>
<div class="lz-layer"><span class="lz-k">iac-lab/local/</span><span class="lz-v"><code>main.tf</code> for Terraform practice, no cloud involved.</span></div>
<div class="lz-layer"><span class="lz-k">iac-lab/vm/</span><span class="lz-v"><code>cloud-init.yaml</code>, <code>inventory.yml</code>, <code>Vagrantfile</code>.</span></div>
<div class="lz-layer"><span class="lz-k">iac-lab/cloudflare-lab/</span><span class="lz-v"><code>main.tf</code> for the test zone, with its own state.</span></div>
</div>
<pre><code class="language-bash"># run from the folder that CONTAINS iac-lab
# (if you are still inside iac-lab after step 1, type: cd ..)
mkdir -p iac-lab/local iac-lab/vm iac-lab/cloudflare-lab
cd iac-lab
git init</code></pre>
<p>Write <code>.gitignore</code> <em>before</em> the first commit. <strong>State</strong> (the ledger of which resources Terraform manages) and <code>.tfvars</code> files (variable values) often contain secrets in plain text. How <code>.gitignore</code> works is covered in <a href="/courses/git/learn?lessonSlug=git-1-5-gitignore">Git 1.5</a>.</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan
tfplan
*.tfvars
!example.tfvars
.env
.vagrant/</code></pre>
<p>Do not trust your eyes, ask Git. The authoring script built a temporary repository with empty files of the same names:</p>
<div class="out">$ git status --porcelain --untracked-files=all
?? .gitignore
?? .terraform-version
?? .terraform.lock.hcl
?? local/example.tfvars
?? local/main.tf
$ git check-ignore -v local/terraform.tfstate local/lab.tfvars .env vm/.vagrant/private_key
.gitignore:2:*.tfstate	local/terraform.tfstate
.gitignore:6:*.tfvars	local/lab.tfvars
.gitignore:8:.env	.env
.gitignore:9:.vagrant/	vm/.vagrant/private_key</div>
<p>The top part lists files Git <em>would</em> commit. The bottom part says which <code>.gitignore</code> line blocked which file. Note that <code>.terraform.lock.hcl</code> (the provider version lock file) <em>should</em> be committed, like <code>package-lock.json</code>.</p>

<h3>Step 5 — Try Terraform on “paper virtual machines”</h3>
<p>Before touching real machines, practise with <code>terraform_data</code>: a resource built into Terraform that only records values in state and creates nothing outside. Save this as <code>iac-lab/local/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "environment" {
  type    = string
  default = "lab"

  validation {
    condition     = var.environment == "lab"
    error_message = "This folder is the lab only. Production lives in another folder with another state."
  }
}

variable "vms" {
  type = map(object({
    cpus      = number
    memory_gb = number
  }))
  default = {
    "iac-web" = { cpus = 2, memory_gb = 2 }
    "iac-db"  = { cpus = 1, memory_gb = 2 }
  }
}

resource "terraform_data" "vm" {
  for_each = var.vms

  input = {
    name        = each.key
    environment = var.environment
    cpus        = each.value.cpus
    memory_gb   = each.value.memory_gb
  }
}

check "fits_on_laptop" {
  assert {
    condition     = sum([for v in var.vms : v.memory_gb]) &lt;= 8
    error_message = "The lab asks for more than 8 GB of RAM. Check your laptop first."
  }
}

output "launch_commands" {
  value = [
    for name, v in var.vms :
    "multipass launch noble --name &#36;{name} --cpus &#36;{v.cpus} --memory &#36;{v.memory_gb}G"
  ]
}</code></pre>
<p>Read top to bottom. <code>variable "environment"</code> has a <code>validation</code> rule: it accepts only <code>lab</code>. <code>variable "vms"</code> is a table of two machines. <code>for_each</code> creates one resource per machine. <code>check</code> is a reminder when total RAM exceeds 8 GB (that number is this lesson’s assumption, adjust it to your laptop). <code>output</code> prints the commands that would create the VMs.</p>
<pre><code class="language-bash">cd local               # you are in iac-lab/ after step 4
terraform init
terraform validate
terraform apply        # read the plan, type yes</code></pre>
<div class="out">$ terraform init
…
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
$ terraform validate
Success! The configuration is valid.</div>
<p>Output of the apply (the authoring script used <code>-auto-approve</code> to skip typing yes; do not make that a habit):</p>
<div class="out">Plan: 2 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
  + launch_commands = [
      + "multipass launch noble --name iac-db --cpus 1 --memory 2G",
      + "multipass launch noble --name iac-web --cpus 2 --memory 2G",
    ]
…</div>
<p>Run <code>terraform plan</code> and <code>terraform state list</code> right after:</p>
<div class="out">No changes. Your infrastructure matches the configuration.
…
$ terraform state list
terraform_data.vm["iac-db"]
terraform_data.vm["iac-web"]</div>
<p>Now raise the RAM of <code>iac-web</code> from 2 to 4: edit the number in the file and run <code>terraform plan</code>. The authoring script passed the new value with <code>-var</code>, same idea:</p>
<div class="out">  # terraform_data.vm["iac-web"] will be updated in-place
  ~ resource "terraform_data" "vm" {
        id     = "d1c617d1-644c-90d9-ba56-afb01328dcaa"
      ~ input  = {
          ~ memory_gb   = 2 -&gt; 4
            name        = "iac-web"
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>The <code>~</code> mark means update in place. Raise it to 8 GB and the total becomes 10 GB, so <code>check</code> speaks up:</p>
<div class="out">Warning: Check block assertion failed
…
The lab asks for more than 8 GB of RAM. Check your laptop first.</div>
<p>That is only a <em>warning</em>: the plan still runs and apply is still possible. To <em>block</em>, use <code>validation</code>. Pretend this is prod with <code>terraform plan -var environment=prod</code>:</p>
<div class="out">Error: Invalid value for variable

  on main.tf line 5:
   5: variable "environment" {
    ├────────────────
    │ var.environment is "prod"

This folder is the lab only. Production lives in another folder with another
state.

This was checked by the validation rule at main.tf:9,3-13.
[exit 1]</div>
<p>Finally, if a machine is “broken”, you ask for it to be replaced. Type <code>terraform plan -replace='terraform_data.vm["iac-db"]'</code>:</p>
<div class="out">  # terraform_data.vm["iac-db"] will be replaced, as requested
-/+ resource "terraform_data" "vm" {
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p><code>-/+</code> means destroy then create. For a real VM or a database, that mark means the data on it is gone. Note: <code>terraform_data</code> creates <em>no</em> virtual machine here. It only shows you how plan, apply and state behave.</p>

<h3>Step 6 — A local Ubuntu VM instead of a VPS (Multipass)</h3>
<p><strong>Multipass</strong> is a tool from Canonical (the company behind Ubuntu) that creates Ubuntu VMs with one command. On Linux install it with <code>snap install multipass</code>. For macOS and Windows download the installer from the Multipass pages (card at the end).</p>
<p>First create an <strong>SSH key used only by the lab</strong>. A key is two files: the private key stays secret, the public key (<code>.pub</code>) is handed to the machine you want to enter.</p>
<pre><code class="language-bash">ssh-keygen -t ed25519 -f ~/.ssh/iac_lab -C "iac-lab"
cat ~/.ssh/iac_lab.pub     # copy exactly this line (the PUBLIC key)</code></pre>
<p><strong>cloud-init</strong> is a program that runs on a machine’s first boot: it reads a note of instructions and follows it. Save the note as <code>iac-lab/vm/cloud-init.yaml</code> and replace <code>REPLACE_WITH_YOUR_PUBLIC_KEY</code> with the line you copied:</p>
<pre><code class="language-yaml">#cloud-config
users:
  - default
  - name: deploy
    groups: sudo
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - "REPLACE_WITH_YOUR_PUBLIC_KEY"
package_update: true
packages:
  - python3</code></pre>
<p>The first line <code>#cloud-config</code> is mandatory. The note keeps the default user (<code>default</code>) and adds a <code>deploy</code> user who may <code>sudo</code> without a password. Such wide rights are acceptable <em>in a lab</em>; on a real machine think twice. One wrong space breaks YAML, so the lesson reads the YAML files (including the Vagrant inventory further down) back with the js-yaml library:</p>
<div class="out">cloud-init.yaml keys: users, package_update, packages
users: default, deploy
inventory groups: lab
hosts in lab: iac-web
vagrant inventory: 192.168.56.10 as vagrant</div>
<h4>On Windows: which command goes where</h4>
<p>On Windows you have two “worlds” with two file systems: <strong>PowerShell</strong> (the Windows side, where Multipass runs) and <strong>WSL</strong> (the Linux side, which holds the SSH key, the lab files and Ansible). This lesson assumes <code>iac-lab</code> is at <code>~/iac-lab</code> inside WSL. From WSL the Windows C drive appears under <code>/mnt/c/</code>, so copy files through it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · WSL</span><span class="lz-t">Create the key, edit files</span><span class="lz-d"><code>ssh-keygen</code>, paste the public key into <code>cloud-init.yaml</code>.</span></div>
<div class="lz-step"><span class="lz-k">2 · WSL → Windows</span><span class="lz-t">Copy cloud-init.yaml</span><span class="lz-d">Only this file crosses over; the private key stays in WSL.</span></div>
<div class="lz-step"><span class="lz-k">3 · PowerShell</span><span class="lz-t">Every multipass command</span><span class="lz-d">launch, info, exec, snapshot.</span></div>
<div class="lz-step"><span class="lz-k">4 · WSL</span><span class="lz-t">SSH and Ansible</span><span class="lz-d">Put the IP into <code>inventory.yml</code>, then do step 7.</span></div>
</div>
<pre><code class="language-bash"># In WSL (replace WINDOWS_USER with your Windows user folder name)
cp ~/iac-lab/vm/cloud-init.yaml /mnt/c/Users/WINDOWS_USER/iac-cloud-init.yaml

# In PowerShell
multipass launch noble --name iac-web --cpus 2 --memory 2G --disk 10G --cloud-init "$HOME/iac-cloud-init.yaml"
multipass exec iac-web -- cloud-init status --wait
multipass info iac-web</code></pre>
<p><strong>macOS and Linux:</strong> nothing to copy, run:</p>
<pre><code class="language-bash">cd ../vm               # from local/ after step 5
multipass launch noble --name iac-web --cpus 2 --memory 2G --disk 10G --cloud-init cloud-init.yaml
multipass exec iac-web -- cloud-init status --wait   # wait for cloud-init to finish
multipass info iac-web                               # shows the IPv4 address
multipass exec iac-web -- uname -m                   # CPU architecture</code></pre>
<p>Take a save point (snapshot) while the machine is clean. It must be stopped for that:</p>
<pre><code class="language-bash">multipass stop iac-web
multipass snapshot iac-web --name clean
multipass start iac-web

# After breaking things, go back (loses every change since the snapshot)
multipass stop iac-web
multipass restore --destructive iac-web.clean
multipass start iac-web

# Delete only after the whole lesson (cannot be recovered): remove the # to run
# multipass delete iac-web</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Multipass) — on your machine you should see:</strong> <code>cloud-init status --wait</code> ending with status done; <code>multipass info</code> giving a private IPv4 address; <code>uname -m</code> printing <code>aarch64</code> on an Apple-chip Mac and <code>x86_64</code> on Intel/AMD. Done when <code>ssh -i ~/.ssh/iac_lab deploy@VM_IP</code> logs in without a password (the first time SSH asks you to confirm the host fingerprint). The Multipass documentation says snapshots are not supported with the Apple Virtualization driver (the macOS default is QEMU). Older Multipass releases may also need <code>multipass purge</code> after <code>delete</code>: see <code>multipass help delete</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — “it works on my VM, so it works on the VPS”.</strong> An Apple-chip Mac creates arm64 VMs, while a VPS is usually amd64 (x86_64). Most apt packages exist for both, but a Docker image or a hand-downloaded binary may not. Write the <code>uname -m</code> result of the VM and of the VPS in your README, and do not treat the VM as an exact copy of the VPS.</p></div>

<h3>No Multipass? Vagrant + VirtualBox</h3>
<p><strong>Vagrant</strong> describes a VM in a <code>Vagrantfile</code> and asks a hypervisor (here VirtualBox) to create it. It fits when a team already has a Vagrantfile. Save as <code>iac-lab/vm/Vagrantfile</code>:</p>
<pre><code class="language-text">Vagrant.configure("2") do |config|
  config.vm.box         = "bento/ubuntu-24.04"
  config.vm.box_version = "202510.26.0"
  config.vm.hostname    = "iac-web"
  config.vm.network "private_network", ip: "192.168.56.10"

  config.vm.provider "virtualbox" do |vb|
    vb.cpus   = 2
    vb.memory = 2048
  end
end</code></pre>
<p>A <strong>box</strong> is a prebuilt machine image. The file pins both the box name and the box version so that today and next month give the same machine. On Apple-chip Macs, the Bento project (which builds this box) requires VirtualBox 7.1.6 or later and Vagrant 2.4.0 or later.</p>
<pre><code class="language-bash"># inside iac-lab/vm (from iac-lab/local type: cd ../vm)
vagrant up
vagrant ssh                 # log in as user "vagrant"; type exit to leave
vagrant snapshot save clean
vagrant snapshot restore clean
# Destroy only after the whole lesson: remove the # to run
# vagrant destroy -f</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Vagrant and no VirtualBox; the file only passed a Ruby syntax check) — on your machine you should see:</strong> the first <code>vagrant up</code> downloading the box, then <code>vagrant ssh</code> giving a prompt inside Ubuntu. Done when <code>ping 192.168.56.10</code> from your machine gets replies. If VirtualBox rejects the private network address, read the error and switch to a range it allows.</p></div>
<p>This Vagrantfile does not read <code>cloud-init.yaml</code>, so the machine has no <code>deploy</code> user. The inventory must differ. While the machine is running, ask Vagrant where the key is:</p>
<pre><code class="language-bash">vagrant ssh-config          # copy the path on the IdentityFile line</code></pre>
<p>The result usually shows <code>HostName 127.0.0.1</code> and a <code>Port</code> other than 22: that is port forwarding through your own machine. <strong>Do not copy those two lines</strong>: <code>preflight.sh</code> in step 9 says STOP to <code>127.0.0.1</code>. Use the private network address written in the Vagrantfile, with the default port 22. Take only <code>IdentityFile</code> from that result. Save this as <code>iac-lab/vm/inventory.yml</code> and replace <code>REPLACE_WITH_IDENTITYFILE_PATH</code>:</p>
<pre><code class="language-yaml">lab:
  hosts:
    iac-web:
      ansible_host: 192.168.56.10
  vars:
    ansible_user: vagrant
    ansible_ssh_private_key_file: "REPLACE_WITH_IDENTITYFILE_PATH"</code></pre>
<pre><code class="language-bash">ssh -i "IDENTITYFILE_PATH" vagrant@192.168.56.10 exit   # accept the host fingerprint once</code></pre>
<p>Vagrant on Windows with Ansible in WSL: <code>IdentityFile</code> is a Windows path (<code>C:/Users/…</code>), seen from WSL as <code>/mnt/c/Users/…</code>. SSH refuses a key that everyone can read, and files under <code>/mnt/c</code> are usually treated that way. Copy it into WSL with <code>cp "/mnt/c/Users/…/private_key" ~/.ssh/iac_vagrant</code>, then <code>chmod 600 ~/.ssh/iac_vagrant</code>, and write <code>~/.ssh/iac_vagrant</code> in the inventory. WSL may also fail to reach <code>192.168.56.10</code>; in that case take the Multipass path.</p>
<p>Vagrant keeps the machine’s private key in the <code>.vagrant/</code> folder next to the Vagrantfile, which is why the step 4 <code>.gitignore</code> has a <code>.vagrant/</code> line.</p>

<h3>Step 7 — Let Ansible knock on the VM’s door</h3>
<p>The <strong>inventory</strong> is the address book of machines Ansible manages. Save as <code>iac-lab/vm/inventory.yml</code> and replace <code>REPLACE_WITH_VM_IP</code> with the address from <code>multipass info</code> (with Vagrant, keep the inventory from the section above and run only the <code>ansible</code> command):</p>
<pre><code class="language-yaml">lab:
  hosts:
    iac-web:
      ansible_host: REPLACE_WITH_VM_IP
  vars:
    ansible_user: deploy
    ansible_ssh_private_key_file: ~/.ssh/iac_lab</code></pre>
<pre><code class="language-bash"># still inside iac-lab/vm
ssh -i ~/.ssh/iac_lab deploy@VM_IP exit     # accept the host fingerprint once
ansible lab -i inventory.yml -m ansible.builtin.ping</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible and created no VM) — on your machine you should see:</strong> host <code>iac-web</code> answering <code>SUCCESS</code> with <code>"ping": "pong"</code>. Done when you get <code>pong</code>. This is not a network ping: it logs in over SSH and runs a bit of Python, so <code>pong</code> proves both the SSH path and Python.</p></div>
<h4>Windows: when WSL cannot reach the VM</h4>
<p>Ansible sits in WSL while the VM is created by Windows, and the two may not reach each other. If SSH from WSL hangs, create a second Multipass VM named <code>iac-ctl</code> as the control node. Order matters: the lab key must be created <em>inside</em> <code>iac-ctl</code> <em>before</em> you launch <code>iac-web</code>, because cloud-init only takes the public key on first boot. That way the private key never has to be copied anywhere.</p>
<pre><code class="language-bash"># 1. PowerShell: create the control VM and enter it
multipass launch noble --name iac-ctl --memory 1G --disk 10G
multipass shell iac-ctl

# 2. Inside iac-ctl: create the lab key, install pipx
ssh-keygen -t ed25519 -f ~/.ssh/iac_lab -C "iac-lab"
cat ~/.ssh/iac_lab.pub          # copy this line
sudo apt update &amp;&amp; sudo apt install pipx
pipx ensurepath
exit

# 3. WSL: paste that key into ~/iac-lab/vm/cloud-init.yaml (replacing any old one), then
cp ~/iac-lab/vm/cloud-init.yaml /mnt/c/Users/WINDOWS_USER/iac-cloud-init.yaml

# 4. PowerShell: if iac-web already exists, delete it first (that VM is lost)
multipass delete iac-web
multipass purge                 # permanently removes EVERY deleted instance
multipass launch noble --name iac-web --cpus 2 --memory 2G --disk 10G --cloud-init "$HOME/iac-cloud-init.yaml"
multipass exec iac-web -- cloud-init status --wait
multipass info iac-web          # note the IPv4

# 5. WSL: put the IP into inventory.yml, then copy it to the Windows side
cp ~/iac-lab/vm/inventory.yml /mnt/c/Users/WINDOWS_USER/iac-inventory.yml

# 6. PowerShell: send the inventory into iac-ctl and go back in
multipass transfer "$HOME/iac-inventory.yml" iac-ctl:inventory.yml
multipass shell iac-ctl

# 7. Inside iac-ctl
pipx install --include-deps ansible
ssh -i ~/.ssh/iac_lab deploy@VM_IP exit
ansible lab -i inventory.yml -m ansible.builtin.ping</code></pre>
<p>This Windows block and the one in step 6 were <strong>not run in this lesson</strong> (the authoring machine is macOS). Done when the last command returns <code>pong</code>. Inventory is taught in depth in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">lesson 7.1</a>, cloud-init in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">lesson 9.1</a>.</p>

<h3>Step 8 — A Cloudflare test zone and a narrow token</h3>
<p>You need <strong>a domain used only for testing</strong> (a cheap one, used for nothing else), added to Cloudflare on the Free plan. Why not <code>lab.your-real-domain.com</code>? On the Free plan that is just a record <em>inside the real zone</em>. Splitting a subdomain into its own zone (subdomain setup) is an Enterprise feature. A token that can edit DNS of the real zone can edit every record in it.</p>
<p>No spare domain yet? Skip this step; every other step still works.</p>
<p>Create the token in the dashboard: <em>My Profile → API Tokens → Create token</em>, pick the <strong>Edit zone DNS</strong> template (it grants one permission: DNS write). Then tighten it:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Permission</span><span class="lz-t">DNS edit only</span><span class="lz-d">Add nothing “for convenience”.</span></div>
<div class="lz-step"><span class="lz-k">Scope</span><span class="lz-t">Exactly one zone: the test zone</span><span class="lz-d">Do not choose “All zones”.</span></div>
<div class="lz-step"><span class="lz-k">Lifetime</span><span class="lz-t">Set an expiry</span><span class="lz-d">For example 90 days. Client IP filtering is an extra option.</span></div>
<div class="lz-step"><span class="lz-k">Storage</span><span class="lz-t">Shown only once</span><span class="lz-d">Keep it in a password manager, not in a repository file.</span></div>
</div>
<p>Put the token into an environment variable without leaving it in your shell history:</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN      # paste the token, press Enter; nothing is shown
export CLOUDFLARE_API_TOKEN
curl "https://api.cloudflare.com/client/v4/user/tokens/verify" --header "Authorization: Bearer $CLOUDFLARE_API_TOKEN"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the lesson uses no Cloudflare account) — on your machine you should see:</strong> returned JSON containing <code>"status": "active"</code>. Done when you see that status. The command only checks that the token is alive, it does <em>not</em> tell you whether it is wide or narrow: reopen the token page and read the permissions.</p></div>
<p>What is a narrow scope worth? The small simulation below compares a <strong>Global API Key</strong> (the master key of the whole account) with the lab token. The rule is short: allowed when the <em>permission</em> matches and the <em>zone</em> matches. The simulation ignores expiry, IP filtering and account-level permissions.</p>
<pre><code class="language-javascript">// Token scope simulation: allowed only with the right PERMISSION and the right ZONE.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const policies = JSON.parse(fs.readFileSync(path.join(here, 'token-policies.json'), 'utf8'));
const allowed = (p, need, zone) =&gt;
  (p.permissions.includes('everything') || p.permissions.includes(need)) &amp;&amp;
  (p.zones.includes('*') || p.zones.includes(zone));

const requests = [
  ['add a record in the test zone', 'DNS Write', 'iac-lab.example'],
  ['delete a record in production', 'DNS Write', 'cuongthai.com'],
  ['turn off the WAF of production', 'Zone WAF Write', 'cuongthai.com'],
  ['change settings of the test zone', 'Zone Settings Write', 'iac-lab.example'],
];

console.log('MÔ PHỎNG (không phải Cloudflare thật) — quy tắc theo trang Create API token: quyền + phạm vi zone');
for (const [name, policy] of Object.entries(policies)) {
  console.log(&#96;-- &#36;{name}&#96;);
  for (const [what, need, zone] of requests) {
    console.log(&#96;&#36;{allowed(policy, need, zone) ? 'ALLOW' : 'DENY '}  &#36;{what}&#96;);
  }
}</code></pre>
<pre><code class="language-json">{
  "global-api-key": { "permissions": ["everything"], "zones": ["*"] },
  "lab-dns-token": { "permissions": ["DNS Write"], "zones": ["iac-lab.example"] }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Cloudflare thật) — quy tắc theo trang Create API token: quyền + phạm vi zone
-- global-api-key
ALLOW  add a record in the test zone
ALLOW  delete a record in production
ALLOW  turn off the WAF of production
ALLOW  change settings of the test zone
-- lab-dns-token
ALLOW  add a record in the test zone
DENY   delete a record in production
DENY   turn off the WAF of production
DENY   change settings of the test zone</div>
<p>The same accident, a leaked key: the first block loses all of production, the second only loses records of the test zone. Now the first real configuration, saved as <code>iac-lab/cloudflare-lab/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

# The provider reads the CLOUDFLARE_API_TOKEN environment variable.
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

resource "cloudflare_dns_record" "lab_check" {
  zone_id = var.zone_id
  name    = "iac-check.&#36;{var.zone_name}"
  type    = "A"
  content = "192.0.2.10"
  ttl     = 1
  proxied = false
}</code></pre>
<p><code>192.0.2.10</code> belongs to a range reserved for documentation (RFC 5737) and points at no real machine. Change <code>cuongthai.com</code> in <code>validation</code> to <em>your</em> real domain. The file passed <code>terraform fmt -check</code>:</p>
<div class="out">$ terraform fmt -check -recursive lab
[exit 0]</div>
<pre><code class="language-bash">cd ../cloudflare-lab   # from vm/ or local/
terraform init
terraform plan -var zone_id=TEST_ZONE_ID -var zone_name=your-test-domain
terraform apply -var zone_id=TEST_ZONE_ID -var zone_name=your-test-domain
terraform destroy -var zone_id=TEST_ZONE_ID -var zone_name=your-test-domain</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine downloads no Cloudflare provider; the file was only format-checked) — on your machine you should see:</strong> <code>init</code> downloading provider 5.30.0 and creating <code>.terraform.lock.hcl</code>; <code>plan</code> proposing exactly one <code>cloudflare_dns_record</code>; after <code>apply</code>, an <code>iac-check</code> record in the test zone’s dashboard. Done when the record disappears after <code>destroy</code>. <code>TEST_ZONE_ID</code> is on the zone’s overview page. Providers are taught in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">lesson 2.3</a>, DNS records and R2 in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">lesson 2.5</a> (R2 needs other permissions, do not widen this token).</p></div>

<h3>Step 9 — Wall the lab off from production</h3>
<p>On 10 October 2026 cuongthai.com hit exactly this: tests were run on a personal machine with the <em>real</em> R2 keys, test junk landed in the production bucket and 98 files had to be cleaned up by hand. The code was not wrong. The mistake was a practice environment holding the keys of the real one. The fix then was a sandbox that is mandatory outside production.</p>
<p>The lab needs four walls:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Wall 1: addresses</span><span class="lz-v">Test zone and VM, not the real domain and the real VPS.</span></div>
<div class="lz-layer"><span class="lz-k">Wall 2: keys</span><span class="lz-v">A separate token and a separate <code>iac_lab</code> key. The VM holds no key into the VPS.</span></div>
<div class="lz-layer"><span class="lz-k">Wall 3: ledgers</span><span class="lz-v">One state per lab folder. Never copy prod state down to “try something”.</span></div>
<div class="lz-layer"><span class="lz-k">Wall 4: machine checks</span><span class="lz-v"><code>validation</code> in Terraform and a preflight script that checks the values you declare before every run.</span></div>
</div>
<p>A <strong>preflight</strong> is the checklist a pilot reads before every flight. Save as <code>iac-lab/preflight.sh</code>, then <code>chmod +x preflight.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run before every apply or playbook: check the values you declare.
set -euo pipefail

zone="&#36;{LAB_ZONE:?set LAB_ZONE to your test domain}"
host="&#36;{LAB_HOST:?set LAB_HOST to the VM address}"
prod_zone="cuongthai.com"
fail=0

if [[ "$zone" == "$prod_zone" || "$zone" == *".$prod_zone" ]]; then
  echo "STOP: LAB_ZONE=$zone belongs to production"
  fail=1
else
  echo "ok: zone $zone"
fi

if [[ "$host" =~ ^(10&#92;.|192&#92;.168&#92;.|172&#92;.(1[6-9]|2[0-9]|3[01])&#92;.) ]]; then
  echo "ok: host $host is a private address"
else
  echo "STOP: host $host is not a private address"
  fail=1
fi

if [[ -n "&#36;{CLOUDFLARE_API_KEY:-}" ]]; then
  echo "STOP: CLOUDFLARE_API_KEY (the Global API Key) is set"
  fail=1
else
  echo "ok: no Global API Key in this shell"
fi

exit "$fail"</code></pre>
<p>Run it twice, once correctly and once deliberately aimed at prod (<code>203.0.113.10</code> is an example address playing the VPS public IP):</p>
<div class="out">$ LAB_ZONE=iac-lab.example LAB_HOST=192.168.64.5 ./preflight.sh
ok: zone iac-lab.example
ok: host 192.168.64.5 is a private address
ok: no Global API Key in this shell
[exit 0]
$ LAB_ZONE=cuongthai.com LAB_HOST=203.0.113.10 ./preflight.sh
STOP: LAB_ZONE=cuongthai.com belongs to production
STOP: host 203.0.113.10 is not a private address
ok: no Global API Key in this shell
[exit 1]</div>
<p>The script also passed shellcheck (a script linter):</p>
<div class="out">$ shellcheck preflight.sh
[exit 0]</div>
<p>Exit code <code>1</code> lets you chain with <code>&amp;&amp;</code>: the next command runs only when the script did not say STOP. Mind where you stand: the script is in <code>iac-lab/</code> while Terraform runs in <code>iac-lab/cloudflare-lab/</code>, so call it as <code>../preflight.sh</code>. Export the two variables first, and the step 8 token must still be in the same terminal:</p>
<pre><code class="language-bash"># inside iac-lab/cloudflare-lab (after step 8)
chmod +x ../preflight.sh
export LAB_ZONE=your-test-domain LAB_HOST=VM_IP
grep ansible_host ../vm/inventory.yml     # compare with LAB_HOST yourself: the script does not read this file
../preflight.sh &amp;&amp; terraform apply -var zone_id=TEST_ZONE_ID -var zone_name="$LAB_ZONE"
# when done: terraform destroy with the same two -var values</code></pre>
<p>The script asks for <code>LAB_HOST</code> even if you have no VM; without a test zone, do not run this apply. Writing <code>-var zone_name="$LAB_ZONE"</code> makes the domain that was checked and the domain that is used the same one.</p>
<div class="callout danger"><p><strong>Limit: preflight only checks the values you declare.</strong> It reads the three environment variables <code>LAB_ZONE</code>, <code>LAB_HOST</code> and <code>CLOUDFLARE_API_KEY</code>, and nothing else. It does not know which <code>-var zone_id</code> or <code>-var zone_name</code> you pass, nor which machine the inventory points at. Declare the test zone in <code>LAB_ZONE</code>, apply with production values, and the script still lets it through. Passing preflight does <em>not</em> mean the next command is harmless.</p></div>
<table><thead><tr><th>What the command really uses</th><th>Checked by preflight?</th><th>What else can stop it</th></tr></thead><tbody>
<tr><td><code>zone_name</code></td><td>Only if you pass <code>"$LAB_ZONE"</code></td><td><code>validation</code> in <code>main.tf</code></td></tr>
<tr><td><code>zone_id</code></td><td>No</td><td>A token limited to the test zone</td></tr>
<tr><td><code>ansible_host</code> in the inventory</td><td>No</td><td>The <code>iac_lab</code> key does not open the VPS; you compare the IP</td></tr>
</tbody></table>
<p>Two real runs from a subfolder: first with nothing declared, then with good values and an <code>echo</code> standing in for the apply:</p>
<div class="out">$ cd cloudflare-lab
$ ../preflight.sh
../preflight.sh: line 5: LAB_ZONE: set LAB_ZONE to your test domain
[exit 1]
$ LAB_ZONE=iac-lab.example LAB_HOST=192.168.64.5 ../preflight.sh &amp;&amp; echo 'next command runs, whatever zone_id it carries'
ok: zone iac-lab.example
ok: host 192.168.64.5 is a private address
ok: no Global API Key in this shell
next command runs, whatever zone_id it carries
[exit 0]</div>
<p>There is one more hole: a company VPN also uses private addresses, so declaring the internal IP of a production machine passes too. The real fence is wall 2: the lab has no key into prod.</p>
<p>“I thought I was on this machine, it was the other one” has a big precedent: on 31 January 2017 GitLab.com accidentally deleted data on its primary database server while handling a replication problem, and several backup mechanisms did not work as assumed (postmortem in the cards).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “this is only temporary for the lab”, then borrowing the token that runs production.</strong> Temporary things get forgotten: the token stays in the terminal’s environment, in command history, in a <code>.env</code> file copied around. A new token takes a few minutes. If you already reused one and suspect a leak, revoke and reissue it; see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy to a VPS 4.5</a>.</p></div>

<h3>The attacker’s angle: installers are a door too</h3>
<p>Setting up a lab is when you run the most install commands, often copied from somewhere. In 2021 Codecov’s Bash Uploader script was modified to send CI environment variables (including secrets) elsewhere, and customers had to rotate all their CI secrets. Lessons for the lab:</p>
<ul>
<li>Take install commands only from the tool’s official page, and check the domain.</li>
<li>For “download a script and run it”: download, <em>read</em>, then run. The OpenTofu install page also advises inspecting the script first.</li>
<li>A stranger’s Vagrant box or machine image is an operating system somebody else built. Choose a clear source and pin the version.</li>
<li>Do not <code>export</code> a token in the terminal where you are about to run an unknown script: that script can read environment variables.</li>
</ul>

<h3>What if…</h3>
<table><thead><tr><th>Symptom</th><th>Usual cause</th><th>What to do</th></tr></thead><tbody>
<tr><td><code>command not found: ansible</code></td><td>PATH not updated</td><td><code>pipx ensurepath</code>, open a new terminal</td></tr>
<tr><td>Ansible says <code>UNREACHABLE</code></td><td>Wrong IP, user or key</td><td>Try <code>ssh -i ~/.ssh/iac_lab deploy@IP</code> first</td></tr>
<tr><td><code>Permission denied (publickey)</code></td><td>Public key not replaced in cloud-init</td><td>Delete the VM, fix the file, create it again</td></tr>
<tr><td>Cloudflare permission error on apply</td><td>Token does not cover that zone, or wrong <code>zone_id</code></td><td>Reread the token scope; do not widen it to “All zones”</td></tr>
<tr><td>Laptop crawls</td><td>VMs eating RAM</td><td><code>multipass stop iac-web</code> when resting</td></tr>
</tbody></table>
<p>One cloud-init detail: it does most of its work on the <em>first</em> boot. Editing <code>cloud-init.yaml</code> and rebooting the old machine will not apply it. Delete and create a new one.</p>

<h3>How it is done at work</h3>
<p>In your first internship week on an outsourcing project (building software for a client), the job is usually to <em>get the environment running</em> from the README, on Terraform/Ansible repositories someone else wrote. Look for these right away:</p>
<ul>
<li>Where tool versions are recorded: <code>.terraform-version</code>, <code>required_version</code>, <code>.terraform.lock.hcl</code>, <code>requirements.yml</code>. Use those versions, do not upgrade on your own.</li>
<li>Where you may practise: a sandbox account, a dev project, or a VM. If there is none, ask before running anything.</li>
<li>Your permissions: often only <code>plan</code>; <code>apply</code> runs from CI (the automation server) after someone else approves.</li>
<li>Every infrastructure change goes through a PR (pull request) with the plan attached; no hand edits in the console.</li>
<li>State lives in a remote store with locking, encryption and few readers (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>). Local state like today’s only suits a lab.</li>
<li>The client may require AWS, Azure, GitLab or Jenkins. Lab setup stays the same: pinned versions, separate accounts, narrow rights.</li>
</ul>

<h3>What about cuongthai.com, and when you do not need the full kit</h3>
<p>Today cuongthai.com is operated with Docker Compose on one VPS, images built on a home machine, deployment by a manually run script, and secrets in a <code>.env</code> file on the VPS. That is still enough for <em>shipping new code</em>. What this lab adds is a practice ground for what the script does not do: building a machine from scratch and changing DNS with a preview. You can try an nginx or SSH change on the VM first instead of directly on the VPS.</p>
<p>You do not need everything today. Chapters 2–6 mostly need Terraform. The VM and Ansible are needed from Chapter 7. The test zone is needed when you want to run the real Cloudflare parts. With little RAM, run one VM only, or skip it until Chapter 7.</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern) Why pin Terraform and provider versions?</strong><br>Sample: so that everyone and CI run the same version and get the same plan; <code>required_version</code>, <code>.terraform-version</code> and the lock file do that. <em>Follow-up:</em> should the lock file be committed, and why? Yes, so the next init selects the provider version already used. <em>Common mistake:</em> “use latest to stay current”.</p>
<p><strong>2. (Intern) Why install Ansible with pipx rather than <code>sudo pip install</code>?</strong><br>Sample: pipx isolates Ansible’s libraries in their own environment and does not overwrite the system Python. <em>Follow-up:</em> does the managed node need Ansible? No, it needs SSH and Python. <em>Common mistake:</em> saying an Ansible agent must be installed on servers.</p>
<p><strong>3. (1–2 years) How do you give Terraform the right to manage DNS?</strong><br>Sample: one token per environment, DNS permission only, that zone only, with an expiry, stored in CI’s secret store. <em>Follow-up:</em> what if the token leaks? Revoke, reissue, read the audit logs for what it touched, compare DNS with the code. <em>Common mistake:</em> using the Global API Key because “it just works”.</p>
<p><strong>4. (3+ years) How do you make sure a test environment cannot break production?</strong><br>Sample: separate account/zone, separate keys, separate state; prod apply only from CI with approval; plus automated checks. <em>Follow-up:</em> is an <code>environment</code> variable enough separation? No: with the same key, one wrong value still reaches prod. <em>Common mistake:</em> treating “remember to be careful” as a control.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Install Terraform (or OpenTofu) and Ansible for your operating system, run <code>kiem-cong-cu.mjs</code>.</li>
<li>Create <code>iac-lab/</code> with <code>.gitignore</code> and <code>local/main.tf</code>; <code>init</code> then <code>apply</code>.</li>
<li>Run <code>terraform plan -var environment=prod</code> and read the error. Change the RAM of <code>iac-web</code> and find the <code>~</code>.</li>
<li>Run <code>preflight.sh</code> once correctly and once with your real domain in <code>LAB_ZONE</code> (edit the <code>prod_zone</code> variable first).</li>
<li>If your laptop can take it: create <code>iac-web</code> with Multipass, run the Ansible ping, take a snapshot named <code>clean</code>.</li>
</ol><p><strong>Done when:</strong> the second plan says <code>No changes.</code>; <code>-var environment=prod</code> is rejected; <code>preflight.sh</code> exits 1 when <code>LAB_ZONE</code> is your real domain; <code>git status</code> does not list <code>terraform.tfstate</code>. If you did step 5: Ansible answers <code>pong</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Production</span><span class="v">Where real users are; the lab must not touch it.</span></div>
<div class="kv"><span class="k">Version manager</span><span class="v">A tool like tfenv that switches versions per project.</span></div>
<div class="kv"><span class="k">Virtual environment (Python)</span><span class="v">A private library compartment; pipx creates one per tool.</span></div>
<div class="kv"><span class="k">cloud-init</span><span class="v">Reads a note on first boot to create users, keys and packages.</span></div>
<div class="kv"><span class="k">Snapshot</span><span class="v">A save point of a VM that you can return to.</span></div>
<div class="kv"><span class="k">Least privilege</span><span class="v">Grant only the rights the current job needs.</span></div>
<div class="kv"><span class="k">Preflight</span><span class="v">A script that checks the values you declare and fails if one looks like production.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The lab is a control machine, an Ubuntu VM and a test zone, with no wire to production.</li>
<li>Pin versions with <code>.terraform-version</code>; install Ansible with pipx; on Windows use WSL.</li>
<li><code>terraform_data</code> lets you practise plan, apply, <code>~</code> and <code>-/+</code> without creating anything real.</li>
<li>The VM is your practice VPS: restore a snapshot or rebuild it, but it is not identical to the VPS.</li>
<li>Cloudflare token: one permission, one zone, an expiry, never in the repository.</li>
<li><code>check</code> only warns and <code>validation</code> blocks; the strongest fence is keeping prod keys out of the lab.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/install" target="_blank" rel="noopener">
  <span class="lc-ico">⬇️</span>
  <span class="lc-body"><span class="lc-title">Install Terraform</span><span class="lc-sub">Official install commands for macOS, Windows and Linux, with the current version.</span></span>
</a>
<a class="link-card" href="https://github.com/tfutils/tfenv" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">tfenv</span><span class="lc-sub">How to install it, and the install, use and list commands.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/intro/install/" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Installing OpenTofu</span><span class="lc-sub">Installing tofu per operating system, including the apt repository.</span></span>
</a>
<a class="link-card" href="https://github.com/pypa/pipx" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">pipx</span><span class="lc-sub">Install pipx, then use it for isolated Python tools.</span></span>
</a>
<a class="link-card" href="https://github.com/ansible/ansible-documentation" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Ansible documentation (source)</span><span class="lc-sub">Official documentation source; read online at docs.ansible.com, Installation Guide.</span></span>
</a>
<a class="link-card" href="https://github.com/canonical/multipass" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Multipass</span><span class="lc-sub">Official repository, with links to install pages and the command reference.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/vagrant/install" target="_blank" rel="noopener">
  <span class="lc-ico">📮</span>
  <span class="lc-body"><span class="lc-title">Install Vagrant</span><span class="lc-sub">Official Vagrant installers.</span></span>
</a>
<a class="link-card" href="https://github.com/canonical/cloud-init" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">cloud-init</span><span class="lc-sub">Source and documentation of the first-boot tool.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/fundamentals/api/get-started/create-token/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Cloudflare: create an API token</span><span class="lc-sub">Steps to create a token, restrict zones, set expiry and verify it.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">The built-in resource used in step 5.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc5737" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">RFC 5737</span><span class="lc-sub">IPv4 blocks reserved for documentation.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">The official notice about the modified script.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem (31/01/2017)</span><span class="lc-sub">Deleting on the primary, and why restores must be rehearsed.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Dựng lab</span>
<h2>Một phòng lab tách hẳn khỏi production cho bạn quyền làm hỏng mà không ai phải trả giá</h2>
<p class="lead">Bài này trả lời: cần cài gì để học khoá, cài thế nào trên macOS, Windows, Linux, và làm sao chắc rằng lệnh bạn gõ để tập không bao giờ chạm vào hệ thống thật. Xong bài, bạn có Terraform (hoặc OpenTofu), Ansible, một máy ảo Ubuntu trong laptop và một token Cloudflare chỉ sửa được DNS của zone thử.</p>

<h3>Lab là cái bếp thử, không phải bếp của quán</h3>
<p><strong>Lab</strong> (phòng thí nghiệm) là một bộ máy móc và tài khoản chỉ dùng để tập. Hãy hình dung một quán ăn muốn thử công thức mới. Không ai thử ngay trên nồi đang phục vụ khách. Họ nấu ở bếp thử: cháy thì đổ đi, làm lại. <strong>Production</strong> (viết tắt prod, hệ thống thật đang phục vụ người dùng) là cái nồi đang phục vụ khách.</p>
<p>Với người học khoá này, "hệ thống thật" rất cụ thể: cuongthai.com chạy trên một VPS (máy chủ ảo thuê riêng), có Cloudflare đứng trước. Khoá này sẽ dạy những lệnh tạo, sửa và <em>xoá</em> hạ tầng. Bạn cần một chỗ mà xoá nhầm không sao.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Laptop của bạn: máy điều khiển</div><div class="lz-nsub">Nơi cài Terraform/OpenTofu và Ansible. Mọi lệnh gõ từ đây.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Máy ảo Ubuntu trong laptop: VPS giả</div><div class="lz-nsub">Ansible đi vào bằng SSH. Hỏng thì xoá, tạo lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Một zone Cloudflare chỉ để thử</div><div class="lz-nsub">Terraform gọi API Cloudflare bằng token chỉ có quyền DNS trên đúng zone này.</div></div></div>
<div class="lz-node"><span class="lz-badge">✕</span><div class="lz-nbody"><div class="lz-ntitle">Production: không nối dây nào tới</div><div class="lz-nsub">Không token, không khoá SSH, không tệp state của prod trong lab.</div></div></div>
</div>
<div class="kv-grid">
<div class="kv"><span class="k">Control node (máy điều khiển)</span><span class="v">Máy bạn ngồi gõ lệnh Ansible. Chỉ máy này cần cài Ansible.</span></div>
<div class="kv"><span class="k">Managed node (máy bị quản lý)</span><span class="v">Máy được cấu hình. Cần SSH và Python, không cần cài agent (phần mềm chạy nền) nào.</span></div>
<div class="kv"><span class="k">VM (virtual machine — máy ảo)</span><span class="v">Một "máy tính trong máy tính", có hệ điều hành riêng.</span></div>
<div class="kv"><span class="k">Zone (vùng DNS)</span><span class="v">Toàn bộ bản ghi DNS của một tên miền do Cloudflare giữ.</span></div>
<div class="kv"><span class="k">API token (thẻ truy cập API)</span><span class="v">Chuỗi bí mật cho chương trình thay bạn gọi dịch vụ, kèm quyền giới hạn.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2</a>: Terraform đi theo vòng init (chuẩn bị) → plan (xem trước) → apply (làm thật) → destroy (dỡ). SSH và khoá SSH có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3</a>. Bài này không giảng lại hai phần đó; nó dựng chỗ để bạn tập chúng. Chưa học cũng làm theo được, vì mỗi lệnh đều có giải thích.</p></div>

<h3>Chọn đường đi theo máy của bạn</h3>
<p>Ansible không chạy trực tiếp trên Windows làm máy điều khiển. Tài liệu Ansible nói Windows chỉ dùng được qua <strong>WSL</strong> (Windows Subsystem for Linux — Linux chạy bên trong Windows). Cách cài WSL có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Linux &amp; Bash 15.3</a>.</p>
<table><thead><tr><th>Máy của bạn</th><th>Terraform / OpenTofu</th><th>Ansible</th><th>Máy ảo</th></tr></thead><tbody>
<tr><td>macOS</td><td>tfenv hoặc Homebrew</td><td>pipx</td><td>Multipass (hoặc Vagrant + VirtualBox)</td></tr>
<tr><td>Ubuntu/Linux</td><td>kho apt hoặc tfenv</td><td>pipx</td><td>Multipass (cài bằng snap)</td></tr>
<tr><td>Windows</td><td>trong WSL Ubuntu, làm như Linux</td><td>trong WSL Ubuntu</td><td>Multipass hoặc Vagrant cài trên Windows</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1–3</span><span class="lz-t">Cài và kiểm công cụ</span><span class="lz-d">Terraform/OpenTofu, Ansible, rồi một script đếm xem còn thiếu gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4–5</span><span class="lz-t">Thư mục lab, chạy Terraform</span><span class="lz-d">Không cần mạng cloud, không tốn tiền.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6–7</span><span class="lz-t">Máy ảo và Ansible ping</span><span class="lz-d">Có một "VPS" để Ansible đi vào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 8–9</span><span class="lz-t">Zone thử, token hẹp, hàng rào</span><span class="lz-d">Nối ra cloud thật nhưng chỉ vào chỗ vô hại.</span></div>
</div>

<h3>Bước 1 — Terraform bằng tfenv, hoặc OpenTofu</h3>
<p><strong>tfenv</strong> là trình quản lý phiên bản (version manager) cho Terraform, giống nvm cho Node. Mỗi dự án ghi số bản mình cần vào tệp <code>.terraform-version</code>; tfenv đọc tệp đó và dùng đúng bản. Vì sao cần: ở công ty, dự án A có thể còn dùng bản cũ trong khi dự án B dùng bản mới.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cài tfenv khi Terraform của Homebrew còn trên máy.</strong> <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-8-bat-dau-tai-day">Bài 0.8</a> đã bảo cài <code>hashicorp/tap/terraform</code>. Bản đó và tfenv cùng muốn đặt một lệnh tên <code>terraform</code> vào thư mục <code>bin</code> của Homebrew. Vì vậy <code>brew install tfenv</code> thường báo xung đột hoặc lỗi ở bước link (tạo lối tắt vào <code>bin</code>), và lệnh <code>terraform</code> bạn gõ vẫn là bản cũ. Gỡ bản kia <em>trước</em> khi cài tfenv. Nếu bạn từng cài bằng <code>brew install terraform</code> thì gỡ bằng <code>brew uninstall terraform</code>. Cài xong, <code>which -a terraform</code> liệt kê mọi tệp <code>terraform</code> trong PATH; tệp đứng đầu là tệp được chạy.</p></div>
<p><strong>macOS:</strong></p>
<pre><code class="language-bash"># macOS (Homebrew)
brew uninstall hashicorp/tap/terraform   # chỉ khi đã cài; chưa cài thì bỏ dòng này
brew install tfenv
mkdir -p iac-lab &amp;&amp; cd iac-lab        # thư mục lab, dùng tiếp ở bước 4
echo "1.17.3" &gt; .terraform-version
tfenv install                        # cài đúng bản ghi trong tệp
tfenv use 1.17.3
terraform version</code></pre>
<p><strong>Linux hoặc WSL</strong> (không dùng Homebrew). <code>tfenv install</code> tải một tệp nén nên cần <code>unzip</code>; Ubuntu tối giản và WSL mới cài có thể chưa có. Khối đầu cài tfenv:</p>
<pre><code class="language-bash">sudo apt update &amp;&amp; sudo apt install git unzip
git clone --depth=1 https://github.com/tfutils/tfenv.git ~/.tfenv
echo 'export PATH="$HOME/.tfenv/bin:$PATH"' &gt;&gt; ~/.bashrc</code></pre>
<p><strong>Mở terminal mới</strong> để dòng PATH có hiệu lực (dùng zsh thì ghi dòng đó vào <code>~/.zprofile</code> thay cho <code>~/.bashrc</code>). Rồi chạy:</p>
<pre><code class="language-bash">mkdir -p iac-lab &amp;&amp; cd iac-lab        # thư mục lab, dùng tiếp ở bước 4
echo "1.17.3" &gt; .terraform-version
tfenv install                        # cài đúng bản ghi trong tệp
tfenv use 1.17.3
terraform version</code></pre>
<p>Nếu không cần nhiều phiên bản, cài thẳng theo trang chính thức cũng được:</p>
<pre><code class="language-bash"># macOS
brew tap hashicorp/tap
brew install hashicorp/tap/terraform

# Ubuntu/Debian/WSL (kho apt của HashiCorp)
wget -O - https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(grep -oP '(?&lt;=UBUNTU_CODENAME=).*' /etc/os-release || lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list
sudo apt update &amp;&amp; sudo apt install terraform</code></pre>
<p><strong>OpenTofu</strong> (lệnh <code>tofu</code>) là nhánh mã nguồn mở tách ra từ Terraform năm 2023. Phần lớn lệnh trong khoá gõ được bằng <code>tofu</code> thay cho <code>terraform</code>, nhưng hai công cụ ngày càng có tính năng riêng, nên chọn <em>một</em> cho một dự án.</p>
<pre><code class="language-bash"># macOS
brew install opentofu
# Windows: CHỈ khi chạy tofu ngoài WSL (PowerShell)
winget install --exact --id=OpenTofu.Tofu
# Kiểm
tofu -version</code></pre>
<p>Theo đường đi của bài, người dùng Windows chạy mọi công cụ trong WSL: cài tofu ở đó theo cách của Ubuntu. Bản cài bằng <code>winget</code> nằm ở phía Windows, WSL không có lệnh <code>tofu</code> từ nó.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không cài thêm phần mềm, và không có tfenv lẫn tofu) — trên máy bạn, cần thấy:</strong> <code>terraform version</code> (hoặc <code>tofu -version</code>) in đúng số bản bạn chọn. Đạt khi không còn "command not found". Cách cài OpenTofu trên Ubuntu bằng kho apt nằm ở trang tài liệu OpenTofu (thẻ cuối bài).</p></div>
<p>Lúc soạn (08/12/2026), bản Terraform hiện hành là 1.17.3. Output trong bài chạy bằng <strong>1.5.7</strong>, một bản cũ, trên máy soạn (macOS arm64). Máy bạn dùng bản mới thì vài dòng chữ có thể khác.</p>

<h3>Bước 2 — Ansible bằng pipx</h3>
<p><strong>Ansible</strong> là chương trình viết bằng Python. <strong>pipx</strong> cài mỗi công cụ Python vào một "ngăn" riêng (môi trường ảo — virtual environment) rồi đưa lệnh ra PATH. Liên tưởng: mỗi bộ đồ nghề một hộp riêng, nâng cấp hộp này không làm lẫn ốc vít hộp kia, cũng không đụng Python của hệ điều hành.</p>
<pre><code class="language-bash"># macOS
brew install pipx
# Ubuntu 23.04 trở lên, kể cả trong WSL
sudo apt update &amp;&amp; sudo apt install pipx

# Hai hệ như nhau từ đây
pipx ensurepath                       # thêm thư mục lệnh vào PATH, rồi mở terminal mới
pipx install --include-deps ansible
ansible --version
# Sau này muốn nâng cấp
pipx upgrade --include-injected ansible</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có pipx và Ansible) — trên máy bạn, cần thấy:</strong> <code>ansible --version</code> in dòng phiên bản <code>ansible [core …]</code>, kèm đường dẫn Python nó dùng. Đạt khi lệnh chạy được trong terminal mới mở.</p></div>
<p><code>--include-deps</code> cần thiết vì gói <code>ansible</code> kéo theo <code>ansible-core</code>, và chính <code>ansible-core</code> mới chứa các lệnh. Mỗi bản <code>ansible-core</code> đòi một dải phiên bản Python. Ví dụ theo bảng hỗ trợ chính thức, 2.22 cần Python 3.13–3.15 trên máy điều khiển. Python của bạn cũ hơn thì pip sẽ chọn bản Ansible cũ hơn còn hợp. Vì vậy hai máy cùng gõ một lệnh vẫn có thể ra hai bản khác nhau: hãy ghi số bản vào README của lab.</p>

<h3>Bước 3 — Kiểm xem còn thiếu gì</h3>
<p>Lưu đoạn dưới thành <code>kiem-cong-cu.mjs</code> rồi chạy <code>node kiem-cong-cu.mjs</code>. Nó chỉ hỏi phiên bản từng công cụ, không sửa gì.</p>
<pre><code class="language-javascript">// Kiểm công cụ lab: công cụ nào đã có trên PATH, bản bao nhiêu.
import { execFileSync } from 'node:child_process';

const tools = [
  ['terraform', ['version'], true],
  ['tofu', ['version'], false],
  ['ansible', ['--version'], true],
  ['multipass', ['version'], false],
  ['vagrant', ['--version'], false],
  ['git', ['--version'], true],
  ['ssh', ['-V'], true],
  ['node', ['--version'], true],
];

let missing = 0;
for (const [name, args, required] of tools) {
  let line;
  try {
    const env = { ...process.env, CHECKPOINT_DISABLE: '1' };
    if (name === 'ssh') {
      execFileSync('ssh', args, { stdio: 'ignore' });
      line = 'found';
    } else {
      line = execFileSync(name, args, { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('&#92;n')[0];
    }
  } catch {
    line = required ? 'MISSING (required)' : 'missing (optional)';
    if (required) missing++;
  }
  console.log(&#96;&#36;{name.padEnd(10)} &#36;{line}&#96;);
}
console.log(&#96;required tools missing: &#36;{missing}&#96;);</code></pre>
<p>Đây là kết quả thật trên máy soạn. Máy này cố ý không cài thêm gì, nên bạn thấy luôn dòng "thiếu" trông ra sao:</p>
<div class="out">terraform  Terraform v1.5.7
tofu       missing (optional)
ansible    MISSING (required)
multipass  missing (optional)
vagrant    missing (optional)
git        git version 2.51.1
ssh        found
node       v26.8.1
required tools missing: 1</div>
<p>Trên máy bạn, đích là <code>required tools missing: 0</code>. <code>multipass</code> và <code>vagrant</code> chỉ cần một trong hai. Nếu bạn chọn OpenTofu, script sẽ báo thiếu <code>terraform</code>: đổi <code>true</code>/<code>false</code> ở hai dòng đầu danh sách.</p>

<h3>Bước 4 — Thư mục lab và thứ không được commit</h3>
<p>Tạo một thư mục mới, tách khỏi mọi repo đang chạy thật:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">iac-lab/</span><span class="lz-v">Kho Git riêng của lab: <code>.gitignore</code>, <code>.terraform-version</code>, <code>preflight.sh</code> (bước 9).</span></div>
<div class="lz-layer"><span class="lz-k">iac-lab/local/</span><span class="lz-v"><code>main.tf</code> tập Terraform, không đụng cloud.</span></div>
<div class="lz-layer"><span class="lz-k">iac-lab/vm/</span><span class="lz-v"><code>cloud-init.yaml</code>, <code>inventory.yml</code>, <code>Vagrantfile</code>.</span></div>
<div class="lz-layer"><span class="lz-k">iac-lab/cloudflare-lab/</span><span class="lz-v"><code>main.tf</code> cho zone thử, có state riêng.</span></div>
</div>
<pre><code class="language-bash"># gõ khi đang ở thư mục CHỨA iac-lab
# (nếu sau bước 1 bạn còn đứng trong iac-lab thì gõ: cd ..)
mkdir -p iac-lab/local iac-lab/vm iac-lab/cloudflare-lab
cd iac-lab
git init</code></pre>
<p>Tệp <code>.gitignore</code> viết <em>trước</em> lần commit đầu. <strong>State</strong> (sổ ghi Terraform đang quản tài nguyên nào) và tệp <code>.tfvars</code> (giá trị của biến) hay chứa bí mật dạng chữ rõ. Cách <code>.gitignore</code> hoạt động có ở <a href="/courses/git/learn?lessonSlug=git-1-5-gitignore">Git 1.5</a>.</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan
tfplan
*.tfvars
!example.tfvars
.env
.vagrant/</code></pre>
<p>Đừng tin bằng mắt, hãy hỏi Git. Script soạn bài dựng một kho tạm với các tệp rỗng cùng tên:</p>
<div class="out">$ git status --porcelain --untracked-files=all
?? .gitignore
?? .terraform-version
?? .terraform.lock.hcl
?? local/example.tfvars
?? local/main.tf
$ git check-ignore -v local/terraform.tfstate local/lab.tfvars .env vm/.vagrant/private_key
.gitignore:2:*.tfstate	local/terraform.tfstate
.gitignore:6:*.tfvars	local/lab.tfvars
.gitignore:8:.env	.env
.gitignore:9:.vagrant/	vm/.vagrant/private_key</div>
<p>Phần trên là những tệp Git <em>sẽ</em> commit. Phần dưới cho biết dòng nào trong <code>.gitignore</code> đã chặn tệp nào. Chú ý <code>.terraform.lock.hcl</code> (tệp khoá phiên bản provider) <em>nên</em> được commit, giống <code>package-lock.json</code>.</p>

<h3>Bước 5 — Chạy thử Terraform với "máy ảo trên giấy"</h3>
<p>Trước khi đụng máy thật, tập với <code>terraform_data</code>: một tài nguyên dựng sẵn trong Terraform, chỉ ghi giá trị vào state, không tạo gì bên ngoài. Lưu tệp sau thành <code>iac-lab/local/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "environment" {
  type    = string
  default = "lab"

  validation {
    condition     = var.environment == "lab"
    error_message = "This folder is the lab only. Production lives in another folder with another state."
  }
}

variable "vms" {
  type = map(object({
    cpus      = number
    memory_gb = number
  }))
  default = {
    "iac-web" = { cpus = 2, memory_gb = 2 }
    "iac-db"  = { cpus = 1, memory_gb = 2 }
  }
}

resource "terraform_data" "vm" {
  for_each = var.vms

  input = {
    name        = each.key
    environment = var.environment
    cpus        = each.value.cpus
    memory_gb   = each.value.memory_gb
  }
}

check "fits_on_laptop" {
  assert {
    condition     = sum([for v in var.vms : v.memory_gb]) &lt;= 8
    error_message = "The lab asks for more than 8 GB of RAM. Check your laptop first."
  }
}

output "launch_commands" {
  value = [
    for name, v in var.vms :
    "multipass launch noble --name &#36;{name} --cpus &#36;{v.cpus} --memory &#36;{v.memory_gb}G"
  ]
}</code></pre>
<p>Đọc từ trên xuống. <code>variable "environment"</code> có <code>validation</code> (kiểm tra hợp lệ): chỉ nhận chữ <code>lab</code>. <code>variable "vms"</code> là bảng hai máy. <code>for_each</code> tạo một tài nguyên cho mỗi máy. <code>check</code> là lời nhắc khi tổng RAM quá 8 GB (con số này là giả định của bài, đổi theo laptop của bạn). <code>output</code> in sẵn lệnh tạo máy ảo.</p>
<pre><code class="language-bash">cd local               # đang ở iac-lab/ sau bước 4
terraform init
terraform validate
terraform apply        # đọc plan, gõ yes</code></pre>
<div class="out">$ terraform init
…
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
$ terraform validate
Success! The configuration is valid.</div>
<p>Output của lần apply (script soạn bài dùng <code>-auto-approve</code> để khỏi gõ yes; bạn đừng tập thói quen đó):</p>
<div class="out">Plan: 2 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
  + launch_commands = [
      + "multipass launch noble --name iac-db --cpus 1 --memory 2G",
      + "multipass launch noble --name iac-web --cpus 2 --memory 2G",
    ]
…</div>
<p>Chạy <code>terraform plan</code> và <code>terraform state list</code> ngay sau đó:</p>
<div class="out">No changes. Your infrastructure matches the configuration.
…
$ terraform state list
terraform_data.vm["iac-db"]
terraform_data.vm["iac-web"]</div>
<p>Giờ tăng RAM của <code>iac-web</code> từ 2 lên 4: sửa số trong tệp rồi <code>terraform plan</code>. Script soạn bài truyền giá trị mới bằng <code>-var</code>, kết quả cùng ý:</p>
<div class="out">  # terraform_data.vm["iac-web"] will be updated in-place
  ~ resource "terraform_data" "vm" {
        id     = "d1c617d1-644c-90d9-ba56-afb01328dcaa"
      ~ input  = {
          ~ memory_gb   = 2 -&gt; 4
            name        = "iac-web"
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Dấu <code>~</code> nghĩa là sửa tại chỗ. Tăng tiếp lên 8 GB thì tổng thành 10 GB, và <code>check</code> lên tiếng:</p>
<div class="out">Warning: Check block assertion failed
…
The lab asks for more than 8 GB of RAM. Check your laptop first.</div>
<p>Đó chỉ là <em>cảnh báo</em>: plan vẫn chạy, apply vẫn được. Muốn <em>chặn</em> thì dùng <code>validation</code>. Thử giả vờ đây là prod bằng <code>terraform plan -var environment=prod</code>:</p>
<div class="out">Error: Invalid value for variable

  on main.tf line 5:
   5: variable "environment" {
    ├────────────────
    │ var.environment is "prod"

This folder is the lab only. Production lives in another folder with another
state.

This was checked by the validation rule at main.tf:9,3-13.
[exit 1]</div>
<p>Cuối cùng, nếu một máy "hỏng", bạn yêu cầu thay nó. Gõ <code>terraform plan -replace='terraform_data.vm["iac-db"]'</code>:</p>
<div class="out">  # terraform_data.vm["iac-db"] will be replaced, as requested
-/+ resource "terraform_data" "vm" {
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p><code>-/+</code> là xoá rồi tạo mới. Với máy ảo thật hay cơ sở dữ liệu, dấu này nghĩa là dữ liệu trên đó mất. Lưu ý: <code>terraform_data</code> ở đây <em>không</em> tạo máy ảo nào. Nó chỉ cho bạn thấy plan, apply và state hoạt động.</p>

<h3>Bước 6 — Máy ảo Ubuntu tại nhà thay cho VPS (Multipass)</h3>
<p><strong>Multipass</strong> là công cụ của Canonical (công ty làm Ubuntu) để tạo máy ảo Ubuntu bằng một lệnh. Linux cài bằng <code>snap install multipass</code>. macOS và Windows tải bộ cài từ trang Multipass (thẻ cuối bài).</p>
<p>Trước hết tạo một <strong>khoá SSH riêng cho lab</strong>. Khoá gồm hai tệp: khoá riêng giữ kín, khoá công khai (<code>.pub</code>) đưa cho máy cần vào.</p>
<pre><code class="language-bash">ssh-keygen -t ed25519 -f ~/.ssh/iac_lab -C "iac-lab"
cat ~/.ssh/iac_lab.pub     # chép đúng dòng này (khoá CÔNG KHAI)</code></pre>
<p><strong>cloud-init</strong> là chương trình chạy lúc máy khởi động lần đầu: nó đọc tờ dặn dò và làm theo. Lưu tờ dặn dò thành <code>iac-lab/vm/cloud-init.yaml</code>, thay <code>REPLACE_WITH_YOUR_PUBLIC_KEY</code> bằng dòng vừa chép:</p>
<pre><code class="language-yaml">#cloud-config
users:
  - default
  - name: deploy
    groups: sudo
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - "REPLACE_WITH_YOUR_PUBLIC_KEY"
package_update: true
packages:
  - python3</code></pre>
<p>Dòng đầu <code>#cloud-config</code> là bắt buộc. Tờ này giữ user mặc định (<code>default</code>) và thêm user <code>deploy</code> được <code>sudo</code> không hỏi mật khẩu. Quyền rộng như vậy chấp nhận được <em>trong lab</em>; trên máy thật phải cân nhắc. YAML sai một dấu cách là hỏng, nên bài đọc lại các tệp YAML (gồm cả inventory cho Vagrant ở dưới) bằng thư viện js-yaml:</p>
<div class="out">cloud-init.yaml keys: users, package_update, packages
users: default, deploy
inventory groups: lab
hosts in lab: iac-web
vagrant inventory: 192.168.56.10 as vagrant</div>
<h4>Dùng Windows: lệnh nào gõ ở đâu</h4>
<p>Trên Windows bạn có hai "thế giới" với hai hệ thư mục: <strong>PowerShell</strong> (phía Windows, nơi Multipass chạy) và <strong>WSL</strong> (phía Linux, nơi có khoá SSH, các tệp lab và Ansible). Bài giả định <code>iac-lab</code> nằm ở <code>~/iac-lab</code> trong WSL. Từ WSL, ổ C của Windows hiện ra tại <code>/mnt/c/</code>, nên chép tệp qua đó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · WSL</span><span class="lz-t">Tạo khoá, sửa tệp</span><span class="lz-d"><code>ssh-keygen</code>, dán khoá công khai vào <code>cloud-init.yaml</code>.</span></div>
<div class="lz-step"><span class="lz-k">2 · WSL → Windows</span><span class="lz-t">Chép cloud-init.yaml</span><span class="lz-d">Chỉ tệp này đi sang; khoá riêng ở lại WSL.</span></div>
<div class="lz-step"><span class="lz-k">3 · PowerShell</span><span class="lz-t">Mọi lệnh multipass</span><span class="lz-d">launch, info, exec, snapshot.</span></div>
<div class="lz-step"><span class="lz-k">4 · WSL</span><span class="lz-t">SSH và Ansible</span><span class="lz-d">Điền IP vào <code>inventory.yml</code> rồi làm bước 7.</span></div>
</div>
<pre><code class="language-bash"># Trong WSL (thay WINDOWS_USER bằng tên thư mục người dùng Windows)
cp ~/iac-lab/vm/cloud-init.yaml /mnt/c/Users/WINDOWS_USER/iac-cloud-init.yaml

# Trong PowerShell
multipass launch noble --name iac-web --cpus 2 --memory 2G --disk 10G --cloud-init "$HOME/iac-cloud-init.yaml"
multipass exec iac-web -- cloud-init status --wait
multipass info iac-web</code></pre>
<p><strong>macOS và Linux:</strong> không cần chép gì, chạy:</p>
<pre><code class="language-bash">cd ../vm               # từ local/ sau bước 5
multipass launch noble --name iac-web --cpus 2 --memory 2G --disk 10G --cloud-init cloud-init.yaml
multipass exec iac-web -- cloud-init status --wait   # chờ cloud-init làm xong
multipass info iac-web                               # xem địa chỉ IPv4
multipass exec iac-web -- uname -m                   # kiến trúc CPU</code></pre>
<p>Lưu một "điểm chơi lại" (snapshot) khi máy còn sạch. Máy phải dừng khi chụp:</p>
<pre><code class="language-bash">multipass stop iac-web
multipass snapshot iac-web --name clean
multipass start iac-web

# Làm hỏng xong, quay về điểm sạch (mất mọi thay đổi sau snapshot)
multipass stop iac-web
multipass restore --destructive iac-web.clean
multipass start iac-web

# Học xong cả bài mới xoá (không khôi phục được): bỏ dấu # rồi chạy
# multipass delete iac-web</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Multipass) — trên máy bạn, cần thấy:</strong> <code>cloud-init status --wait</code> kết thúc với trạng thái done; <code>multipass info</code> cho một địa chỉ IPv4 nội bộ; <code>uname -m</code> in <code>aarch64</code> trên Mac chip Apple, <code>x86_64</code> trên máy Intel/AMD. Đạt khi <code>ssh -i ~/.ssh/iac_lab deploy@IP_CỦA_VM</code> vào được mà không hỏi mật khẩu (lần đầu SSH hỏi xác nhận vân tay máy). Tài liệu Multipass nói snapshot không hỗ trợ với trình ảo hoá Apple Virtualization (trên macOS mặc định là QEMU). Bản Multipass cũ có thể cần thêm <code>multipass purge</code> sau <code>delete</code>: xem <code>multipass help delete</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy được trên VM của mình thì chạy được trên VPS".</strong> Mac chip Apple tạo máy ảo arm64, trong khi VPS thường là amd64 (x86_64). Gói apt phần lớn có cả hai, nhưng ảnh Docker hay tệp nhị phân tải tay thì có thể không. Ghi kết quả <code>uname -m</code> của VM và VPS vào README, và đừng coi VM là bản sao y hệt VPS.</p></div>

<h3>Không dùng Multipass? Vagrant + VirtualBox</h3>
<p><strong>Vagrant</strong> mô tả máy ảo bằng một tệp <code>Vagrantfile</code> rồi nhờ trình ảo hoá (ở đây là VirtualBox) tạo máy. Nó hợp khi đội đã có sẵn Vagrantfile. Lưu thành <code>iac-lab/vm/Vagrantfile</code>:</p>
<pre><code class="language-text">Vagrant.configure("2") do |config|
  config.vm.box         = "bento/ubuntu-24.04"
  config.vm.box_version = "202510.26.0"
  config.vm.hostname    = "iac-web"
  config.vm.network "private_network", ip: "192.168.56.10"

  config.vm.provider "virtualbox" do |vb|
    vb.cpus   = 2
    vb.memory = 2048
  end
end</code></pre>
<p><strong>Box</strong> là ảnh máy đóng sẵn. Tệp ghim cả tên box lẫn phiên bản box để hôm nay và tháng sau ra cùng một máy. Trên Mac chip Apple, dự án Bento (nơi làm box này) yêu cầu VirtualBox 7.1.6 trở lên và Vagrant 2.4.0 trở lên.</p>
<pre><code class="language-bash"># trong iac-lab/vm (đang ở iac-lab/local thì gõ: cd ../vm)
vagrant up
vagrant ssh                 # vào máy bằng user "vagrant"; gõ exit để ra
vagrant snapshot save clean
vagrant snapshot restore clean
# Học xong cả bài mới xoá: bỏ dấu # rồi chạy
# vagrant destroy -f</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Vagrant và VirtualBox; tệp chỉ được kiểm cú pháp Ruby) — trên máy bạn, cần thấy:</strong> lần đầu <code>vagrant up</code> tải box về, sau đó <code>vagrant ssh</code> cho dấu nhắc trong Ubuntu. Đạt khi <code>ping 192.168.56.10</code> từ máy bạn có trả lời. Nếu VirtualBox từ chối địa chỉ mạng riêng, đọc thông báo lỗi và đổi sang dải mà nó cho phép.</p></div>
<p>Vagrantfile này không đọc <code>cloud-init.yaml</code>, nên máy không có user <code>deploy</code>. Inventory phải khác. Khi máy đang chạy, hỏi Vagrant khoá nằm đâu:</p>
<pre><code class="language-bash">vagrant ssh-config          # chép đường dẫn ở dòng IdentityFile</code></pre>
<p>Kết quả thường có <code>HostName 127.0.0.1</code> và một <code>Port</code> khác 22: đó là cổng chuyển tiếp (port forwarding) qua chính máy bạn. <strong>Đừng chép hai dòng đó</strong>: <code>preflight.sh</code> ở bước 9 sẽ báo STOP với <code>127.0.0.1</code>. Dùng địa chỉ mạng riêng đã ghi trong Vagrantfile, cổng 22 mặc định. Từ kết quả trên chỉ lấy <code>IdentityFile</code>. Lưu nội dung sau vào <code>iac-lab/vm/inventory.yml</code> và thay <code>REPLACE_WITH_IDENTITYFILE_PATH</code>:</p>
<pre><code class="language-yaml">lab:
  hosts:
    iac-web:
      ansible_host: 192.168.56.10
  vars:
    ansible_user: vagrant
    ansible_ssh_private_key_file: "REPLACE_WITH_IDENTITYFILE_PATH"</code></pre>
<pre><code class="language-bash">ssh -i "IDENTITYFILE_PATH" vagrant@192.168.56.10 exit   # nhận vân tay máy một lần</code></pre>
<p>Vagrant cài trên Windows còn Ansible ở WSL: <code>IdentityFile</code> là đường dẫn Windows (<code>C:/Users/…</code>), trong WSL nó là <code>/mnt/c/Users/…</code>. SSH từ chối khoá mà ai cũng đọc được, và tệp trên <code>/mnt/c</code> thường bị coi như vậy. Hãy chép vào WSL bằng <code>cp "/mnt/c/Users/…/private_key" ~/.ssh/iac_vagrant</code>, rồi <code>chmod 600 ~/.ssh/iac_vagrant</code>, và ghi <code>~/.ssh/iac_vagrant</code> vào inventory. WSL cũng có thể không tới được <code>192.168.56.10</code>; khi đó dùng đường Multipass.</p>
<p>Vagrant giữ khoá riêng của máy trong thư mục <code>.vagrant/</code> cạnh Vagrantfile, vì thế <code>.gitignore</code> ở bước 4 có dòng <code>.vagrant/</code>.</p>

<h3>Bước 7 — Cho Ansible gõ cửa máy ảo</h3>
<p><strong>Inventory</strong> là danh bạ các máy Ansible quản. Lưu thành <code>iac-lab/vm/inventory.yml</code> và thay <code>REPLACE_WITH_VM_IP</code> bằng địa chỉ từ <code>multipass info</code> (dùng Vagrant thì giữ inventory ở mục trên và chỉ chạy lệnh <code>ansible</code>):</p>
<pre><code class="language-yaml">lab:
  hosts:
    iac-web:
      ansible_host: REPLACE_WITH_VM_IP
  vars:
    ansible_user: deploy
    ansible_ssh_private_key_file: ~/.ssh/iac_lab</code></pre>
<pre><code class="language-bash"># vẫn ở trong iac-lab/vm
ssh -i ~/.ssh/iac_lab deploy@IP_CỦA_VM exit     # nhận vân tay máy một lần
ansible lab -i inventory.yml -m ansible.builtin.ping</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible và không tạo VM) — trên máy bạn, cần thấy:</strong> máy <code>iac-web</code> trả <code>SUCCESS</code> với <code>"ping": "pong"</code>. Đạt khi có <code>pong</code>. Đây không phải lệnh ping mạng: nó vào máy bằng SSH và chạy thử Python, nên <code>pong</code> chứng minh cả đường SSH lẫn Python.</p></div>
<h4>Windows: khi WSL không tới được máy ảo</h4>
<p>Ansible nằm trong WSL còn máy ảo do Windows tạo, hai bên có thể không thông mạng. Nếu SSH từ WSL bị treo, hãy tạo thêm một máy ảo Multipass tên <code>iac-ctl</code> làm máy điều khiển. Thứ tự quan trọng: khoá lab phải được tạo <em>trong</em> <code>iac-ctl</code> <em>trước</em> khi launch <code>iac-web</code>, vì cloud-init chỉ nhận khoá công khai ở lần khởi động đầu. Làm vậy thì khoá riêng không phải chép đi đâu.</p>
<pre><code class="language-bash"># 1. PowerShell: tạo máy điều khiển rồi vào trong
multipass launch noble --name iac-ctl --memory 1G --disk 10G
multipass shell iac-ctl

# 2. Trong iac-ctl: tạo khoá lab, cài pipx
ssh-keygen -t ed25519 -f ~/.ssh/iac_lab -C "iac-lab"
cat ~/.ssh/iac_lab.pub          # chép dòng này
sudo apt update &amp;&amp; sudo apt install pipx
pipx ensurepath
exit

# 3. WSL: dán khoá vừa chép vào ~/iac-lab/vm/cloud-init.yaml (thay khoá cũ nếu có), rồi
cp ~/iac-lab/vm/cloud-init.yaml /mnt/c/Users/WINDOWS_USER/iac-cloud-init.yaml

# 4. PowerShell: nếu đã lỡ tạo iac-web thì xoá trước (mất máy đó)
multipass delete iac-web
multipass purge                 # xoá hẳn MỌI máy đang ở trạng thái đã delete
multipass launch noble --name iac-web --cpus 2 --memory 2G --disk 10G --cloud-init "$HOME/iac-cloud-init.yaml"
multipass exec iac-web -- cloud-init status --wait
multipass info iac-web          # ghi lại IPv4

# 5. WSL: điền IP vào inventory.yml, rồi chép ra phía Windows
cp ~/iac-lab/vm/inventory.yml /mnt/c/Users/WINDOWS_USER/iac-inventory.yml

# 6. PowerShell: đưa inventory vào iac-ctl rồi vào lại
multipass transfer "$HOME/iac-inventory.yml" iac-ctl:inventory.yml
multipass shell iac-ctl

# 7. Trong iac-ctl
pipx install --include-deps ansible
ssh -i ~/.ssh/iac_lab deploy@IP_CỦA_VM exit
ansible lab -i inventory.yml -m ansible.builtin.ping</code></pre>
<p>Khối Windows này và khối ở bước 6 <strong>chưa chạy trong bài</strong> (máy soạn là macOS). Đạt khi lệnh cuối trả <code>pong</code>. Inventory sẽ được dạy kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">bài 7.1</a>, cloud-init ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">bài 9.1</a>.</p>

<h3>Bước 8 — Zone thử trên Cloudflare và token phạm vi hẹp</h3>
<p>Bạn cần <strong>một tên miền riêng chỉ để thử</strong> (một tên miền rẻ, không dùng cho gì khác), thêm vào Cloudflare với gói Free. Vì sao không dùng <code>lab.tenmien-that.com</code>? Trên gói Free, đó chỉ là một bản ghi <em>trong zone thật</em>. Tách một tên miền con thành zone riêng (subdomain setup) là tính năng của gói Enterprise. Token sửa được DNS của zone thật thì sửa được mọi bản ghi trong đó.</p>
<p>Chưa có tên miền thử thì bỏ qua bước này; mọi bước khác vẫn học được.</p>
<p>Tạo token trong dashboard: <em>My Profile → API Tokens → Create token</em>, chọn mẫu <strong>Edit zone DNS</strong> (mẫu này cấp một quyền: sửa DNS). Rồi siết lại:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Quyền</span><span class="lz-t">Chỉ DNS: sửa</span><span class="lz-d">Không thêm quyền "cho tiện".</span></div>
<div class="lz-step"><span class="lz-k">Phạm vi</span><span class="lz-t">Đúng một zone: zone thử</span><span class="lz-d">Không chọn "All zones".</span></div>
<div class="lz-step"><span class="lz-k">Hạn dùng</span><span class="lz-t">Đặt ngày hết hạn</span><span class="lz-d">Ví dụ 90 ngày. Lọc theo địa chỉ IP là tuỳ chọn thêm.</span></div>
<div class="lz-step"><span class="lz-k">Cất giữ</span><span class="lz-t">Chỉ hiện một lần</span><span class="lz-d">Cất vào trình quản lý mật khẩu, không vào tệp trong repo.</span></div>
</div>
<p>Đưa token vào biến môi trường mà không để nó nằm lại trong lịch sử shell:</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN      # dán token rồi Enter, màn hình không hiện gì
export CLOUDFLARE_API_TOKEN
curl "https://api.cloudflare.com/client/v4/user/tokens/verify" --header "Authorization: Bearer $CLOUDFLARE_API_TOKEN"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (bài không dùng tài khoản Cloudflare nào) — trên máy bạn, cần thấy:</strong> JSON trả về có <code>"status": "active"</code>. Đạt khi thấy đúng trạng thái đó. Lệnh này chỉ kiểm token còn sống, <em>không</em> cho biết token rộng hay hẹp: hãy mở lại trang token và đọc phần quyền.</p></div>
<p>Phạm vi hẹp đáng giá ở đâu? Mô phỏng nhỏ dưới đây so một <strong>Global API Key</strong> (chìa khoá vạn năng của cả tài khoản) với token lab. Quy tắc rất gọn: được phép khi <em>đúng quyền</em> và <em>đúng zone</em>. Mô phỏng bỏ qua hạn dùng, lọc IP và các quyền cấp tài khoản.</p>
<pre><code class="language-javascript">// MÔ PHỎNG phạm vi token: một yêu cầu được phép khi đúng QUYỀN và đúng ZONE.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const policies = JSON.parse(fs.readFileSync(path.join(here, 'token-policies.json'), 'utf8'));
const allowed = (p, need, zone) =&gt;
  (p.permissions.includes('everything') || p.permissions.includes(need)) &amp;&amp;
  (p.zones.includes('*') || p.zones.includes(zone));

const requests = [
  ['add a record in the test zone', 'DNS Write', 'iac-lab.example'],
  ['delete a record in production', 'DNS Write', 'cuongthai.com'],
  ['turn off the WAF of production', 'Zone WAF Write', 'cuongthai.com'],
  ['change settings of the test zone', 'Zone Settings Write', 'iac-lab.example'],
];

console.log('MÔ PHỎNG (không phải Cloudflare thật) — quy tắc theo trang Create API token: quyền + phạm vi zone');
for (const [name, policy] of Object.entries(policies)) {
  console.log(&#96;-- &#36;{name}&#96;);
  for (const [what, need, zone] of requests) {
    console.log(&#96;&#36;{allowed(policy, need, zone) ? 'ALLOW' : 'DENY '}  &#36;{what}&#96;);
  }
}</code></pre>
<pre><code class="language-json">{
  "global-api-key": { "permissions": ["everything"], "zones": ["*"] },
  "lab-dns-token": { "permissions": ["DNS Write"], "zones": ["iac-lab.example"] }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Cloudflare thật) — quy tắc theo trang Create API token: quyền + phạm vi zone
-- global-api-key
ALLOW  add a record in the test zone
ALLOW  delete a record in production
ALLOW  turn off the WAF of production
ALLOW  change settings of the test zone
-- lab-dns-token
ALLOW  add a record in the test zone
DENY   delete a record in production
DENY   turn off the WAF of production
DENY   change settings of the test zone</div>
<p>Cùng một sự cố "lộ chìa khoá": dòng trên mất cả production, dòng dưới chỉ mất bản ghi của zone thử. Giờ là cấu hình thật đầu tiên, lưu thành <code>iac-lab/cloudflare-lab/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

# Provider đọc token từ biến môi trường CLOUDFLARE_API_TOKEN.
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

resource "cloudflare_dns_record" "lab_check" {
  zone_id = var.zone_id
  name    = "iac-check.&#36;{var.zone_name}"
  type    = "A"
  content = "192.0.2.10"
  ttl     = 1
  proxied = false
}</code></pre>
<p><code>192.0.2.10</code> thuộc dải địa chỉ dành riêng cho tài liệu (RFC 5737), không trỏ tới máy nào thật. Đổi <code>cuongthai.com</code> trong <code>validation</code> thành tên miền thật <em>của bạn</em>. Tệp này đã qua <code>terraform fmt -check</code>:</p>
<div class="out">$ terraform fmt -check -recursive lab
[exit 0]</div>
<pre><code class="language-bash">cd ../cloudflare-lab   # từ vm/ hoặc local/
terraform init
terraform plan -var zone_id=ZONE_ID_CỦA_ZONE_THỬ -var zone_name=ten-mien-thu-cua-ban
terraform apply -var zone_id=ZONE_ID_CỦA_ZONE_THỬ -var zone_name=ten-mien-thu-cua-ban
terraform destroy -var zone_id=ZONE_ID_CỦA_ZONE_THỬ -var zone_name=ten-mien-thu-cua-ban</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider Cloudflare; tệp mới chỉ kiểm định dạng) — trên máy bạn, cần thấy:</strong> <code>init</code> tải provider 5.30.0 và tạo <code>.terraform.lock.hcl</code>; <code>plan</code> định thêm đúng một <code>cloudflare_dns_record</code>; sau <code>apply</code>, dashboard của zone thử có bản ghi <code>iac-check</code>. Đạt khi <code>destroy</code> xong thì bản ghi biến mất. <code>ZONE_ID</code> xem ở trang tổng quan của zone. Provider được dạy ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">bài 2.3</a>, bản ghi DNS và R2 ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">bài 2.5</a> (R2 cần quyền khác, đừng nới token này).</p></div>

<h3>Bước 9 — Tách hẳn khỏi production</h3>
<p>Ngày 10/10/2026, cuongthai.com gặp đúng chuyện này: chạy test ở máy cá nhân với khoá R2 <em>thật</em>, rác test nằm trên bucket production và phải dọn tay 98 tệp. Mã không sai. Chỗ sai là môi trường tập cầm chìa khoá của môi trường thật. Cách sửa khi đó là một "hộp cát" (sandbox) bắt buộc khi không phải production.</p>
<p>Lab cần bốn bức tường:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tường 1: địa chỉ</span><span class="lz-v">Zone thử và máy ảo, không phải tên miền thật và VPS thật.</span></div>
<div class="lz-layer"><span class="lz-k">Tường 2: chìa khoá</span><span class="lz-v">Token riêng và khoá <code>iac_lab</code> riêng. Máy ảo không có khoá vào VPS.</span></div>
<div class="lz-layer"><span class="lz-k">Tường 3: sổ ghi</span><span class="lz-v">Mỗi thư mục lab một state riêng. Không chép state của prod về để "thử".</span></div>
<div class="lz-layer"><span class="lz-k">Tường 4: máy kiểm</span><span class="lz-v"><code>validation</code> trong Terraform và script preflight kiểm các giá trị bạn khai trước mỗi lần chạy.</span></div>
</div>
<p><strong>Preflight</strong> (kiểm trước khi cất cánh) là danh sách phi công đọc trước mỗi chuyến. Lưu thành <code>iac-lab/preflight.sh</code>, rồi <code>chmod +x preflight.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trước mỗi lần apply hay playbook: kiểm các giá trị bạn khai.
set -euo pipefail

zone="&#36;{LAB_ZONE:?set LAB_ZONE to your test domain}"
host="&#36;{LAB_HOST:?set LAB_HOST to the VM address}"
prod_zone="cuongthai.com"
fail=0

if [[ "$zone" == "$prod_zone" || "$zone" == *".$prod_zone" ]]; then
  echo "STOP: LAB_ZONE=$zone belongs to production"
  fail=1
else
  echo "ok: zone $zone"
fi

if [[ "$host" =~ ^(10&#92;.|192&#92;.168&#92;.|172&#92;.(1[6-9]|2[0-9]|3[01])&#92;.) ]]; then
  echo "ok: host $host is a private address"
else
  echo "STOP: host $host is not a private address"
  fail=1
fi

if [[ -n "&#36;{CLOUDFLARE_API_KEY:-}" ]]; then
  echo "STOP: CLOUDFLARE_API_KEY (the Global API Key) is set"
  fail=1
else
  echo "ok: no Global API Key in this shell"
fi

exit "$fail"</code></pre>
<p>Chạy hai lần, một lần đúng và một lần cố ý trỏ vào prod (<code>203.0.113.10</code> là địa chỉ ví dụ đóng vai IP công khai của VPS):</p>
<div class="out">$ LAB_ZONE=iac-lab.example LAB_HOST=192.168.64.5 ./preflight.sh
ok: zone iac-lab.example
ok: host 192.168.64.5 is a private address
ok: no Global API Key in this shell
[exit 0]
$ LAB_ZONE=cuongthai.com LAB_HOST=203.0.113.10 ./preflight.sh
STOP: LAB_ZONE=cuongthai.com belongs to production
STOP: host 203.0.113.10 is not a private address
ok: no Global API Key in this shell
[exit 1]</div>
<p>Script cũng đã qua shellcheck (trình soát lỗi script):</p>
<div class="out">$ shellcheck preflight.sh
[exit 0]</div>
<p>Mã thoát <code>1</code> cho phép nối lệnh bằng <code>&amp;&amp;</code>: lệnh sau chỉ chạy khi script không báo STOP. Chú ý chỗ đứng: script nằm ở <code>iac-lab/</code>, còn Terraform chạy trong <code>iac-lab/cloudflare-lab/</code>, nên gọi nó bằng <code>../preflight.sh</code>. Phải <code>export</code> hai biến trước, và token ở bước 8 phải còn trong cùng terminal:</p>
<pre><code class="language-bash"># đang ở iac-lab/cloudflare-lab (sau bước 8)
chmod +x ../preflight.sh
export LAB_ZONE=ten-mien-thu-cua-ban LAB_HOST=IP_CỦA_VM
grep ansible_host ../vm/inventory.yml     # tự so với LAB_HOST: script không đọc tệp này
../preflight.sh &amp;&amp; terraform apply -var zone_id=ZONE_ID_CỦA_ZONE_THỬ -var zone_name="$LAB_ZONE"
# tập xong: terraform destroy với đúng hai -var đó</code></pre>
<p>Chưa có máy ảo thì script vẫn đòi <code>LAB_HOST</code>; chưa có zone thử thì chưa chạy lệnh apply này. Viết <code>-var zone_name="$LAB_ZONE"</code> để tên miền được kiểm và tên miền đem dùng là một.</p>
<div class="callout danger"><p><strong>Giới hạn: preflight chỉ kiểm các giá trị bạn khai.</strong> Nó đọc ba biến môi trường <code>LAB_ZONE</code>, <code>LAB_HOST</code>, <code>CLOUDFLARE_API_KEY</code> và không đọc gì khác. Nó không biết bạn truyền <code>-var zone_id</code>, <code>-var zone_name</code> nào, cũng không biết inventory trỏ máy nào. Khai <code>LAB_ZONE</code> là zone thử rồi apply với giá trị của prod thì script vẫn cho qua. Qua được preflight <em>không</em> có nghĩa là lệnh sau vô hại.</p></div>
<table><thead><tr><th>Thứ lệnh thật sự dùng</th><th>Preflight có kiểm?</th><th>Cái gì còn chặn được</th></tr></thead><tbody>
<tr><td><code>zone_name</code></td><td>Chỉ khi bạn truyền <code>"$LAB_ZONE"</code></td><td><code>validation</code> trong <code>main.tf</code></td></tr>
<tr><td><code>zone_id</code></td><td>Không</td><td>Token chỉ có quyền trên zone thử</td></tr>
<tr><td><code>ansible_host</code> trong inventory</td><td>Không</td><td>Khoá <code>iac_lab</code> không vào được VPS; bạn tự so IP</td></tr>
</tbody></table>
<p>Hai lần chạy thật từ thư mục con: lần đầu chưa khai biến, lần sau khai đúng rồi nối một lệnh <code>echo</code> đóng vai lệnh apply:</p>
<div class="out">$ cd cloudflare-lab
$ ../preflight.sh
../preflight.sh: line 5: LAB_ZONE: set LAB_ZONE to your test domain
[exit 1]
$ LAB_ZONE=iac-lab.example LAB_HOST=192.168.64.5 ../preflight.sh &amp;&amp; echo 'next command runs, whatever zone_id it carries'
ok: zone iac-lab.example
ok: host 192.168.64.5 is a private address
ok: no Global API Key in this shell
next command runs, whatever zone_id it carries
[exit 0]</div>
<p>Nó còn một lỗ nữa: VPN công ty cũng dùng địa chỉ riêng, nên khai IP nội bộ của một máy production vẫn lọt. Hàng rào thật sự là tường 2: lab không có chìa khoá vào prod.</p>
<p>Chuyện "tưởng đang ở máy này, hoá ra máy kia" có tiền lệ lớn: ngày 31/01/2017, GitLab.com xoá nhầm dữ liệu trên máy cơ sở dữ liệu chính khi đang xử lý sự cố nhân bản, và nhiều cơ chế sao lưu không chạy như tưởng (postmortem ở thẻ cuối bài).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "token này chỉ dùng tạm cho lab" rồi lấy luôn token đang chạy production.</strong> Tạm thời thì hay bị quên: token nằm trong biến môi trường của terminal, trong lịch sử lệnh, trong tệp <code>.env</code> chép qua lại. Tạo token mới mất vài phút. Nếu đã lỡ dùng và nghi lộ, thu hồi và cấp lại, xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5</a>.</p></div>

<h3>Góc kẻ xấu: đồ cài cũng là cửa vào</h3>
<p>Dựng lab là lúc bạn chạy nhiều lệnh cài nhất, thường là chép từ đâu đó. Năm 2021, script Bash Uploader của Codecov bị sửa để gửi biến môi trường trong CI (có bí mật) ra ngoài, và khách hàng phải xoay toàn bộ bí mật CI. Bài học cho lab:</p>
<ul>
<li>Chỉ lấy lệnh cài từ trang chính thức của công cụ, kiểm đúng tên miền.</li>
<li>Gặp kiểu "tải script rồi chạy": tải về, <em>đọc</em>, rồi mới chạy. Trang cài OpenTofu cũng khuyên xem script trước.</li>
<li>Box Vagrant và ảnh máy của người lạ là hệ điều hành người khác dựng. Chọn nguồn rõ ràng và ghim phiên bản.</li>
<li>Đừng <code>export</code> token trong terminal mà bạn sắp dùng để chạy script lạ: script đó đọc được biến môi trường.</li>
</ul>

<h3>Nếu… thì sao</h3>
<table><thead><tr><th>Triệu chứng</th><th>Hay do</th><th>Làm gì</th></tr></thead><tbody>
<tr><td><code>command not found: ansible</code></td><td>PATH chưa cập nhật</td><td><code>pipx ensurepath</code>, mở terminal mới</td></tr>
<tr><td>Ansible báo <code>UNREACHABLE</code></td><td>Sai IP, sai user, sai khoá</td><td>Thử <code>ssh -i ~/.ssh/iac_lab deploy@IP</code> trước</td></tr>
<tr><td><code>Permission denied (publickey)</code></td><td>Chưa thay khoá công khai trong cloud-init</td><td>Xoá VM, sửa tệp, tạo lại</td></tr>
<tr><td>Cloudflare trả lỗi quyền khi apply</td><td>Token không bao zone đó, hoặc sai <code>zone_id</code></td><td>Đọc lại phạm vi token, đừng nới thành "All zones"</td></tr>
<tr><td>Laptop ì ạch</td><td>Máy ảo ăn RAM</td><td><code>multipass stop iac-web</code> khi nghỉ</td></tr>
</tbody></table>
<p>Một chi tiết của cloud-init: nó làm phần lớn việc ở lần khởi động <em>đầu tiên</em>. Sửa <code>cloud-init.yaml</code> rồi khởi động lại máy cũ sẽ không áp dụng. Xoá và tạo máy mới mới đúng.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu thực tập ở một dự án outsourcing (làm thuê phần mềm cho khách), việc của bạn thường là <em>dựng được môi trường</em> theo README, trên repo Terraform/Ansible người khác viết. Những thứ bạn nên tìm ngay:</p>
<ul>
<li>Số bản công cụ ở đâu: <code>.terraform-version</code>, <code>required_version</code>, <code>.terraform.lock.hcl</code>, <code>requirements.yml</code>. Dùng đúng bản đó, đừng tự nâng.</li>
<li>Môi trường để tập: tài khoản sandbox, project dev, hay máy ảo. Nếu không có, hỏi trước khi chạy bất cứ gì.</li>
<li>Quyền của bạn: thường chỉ được <code>plan</code>; <code>apply</code> chạy từ CI (hệ thống chạy tự động) sau khi người khác duyệt.</li>
<li>Mọi thay đổi hạ tầng đi qua PR (pull request — đề nghị gộp mã) có đính kèm bản plan; không sửa tay trên console.</li>
<li>State để ở kho từ xa có khoá, mã hoá và ít người đọc được (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>). State cục bộ như hôm nay chỉ hợp với lab.</li>
<li>Khách có thể bắt dùng AWS, Azure, GitLab hay Jenkins. Cách dựng lab vẫn thế: ghim bản, tài khoản riêng, quyền hẹp.</li>
</ul>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần đủ bộ</h3>
<p>Hiện cuongthai.com được vận hành bằng Docker Compose trên một VPS, ảnh build ở máy nhà, deploy bằng một script chạy tay, bí mật trong tệp <code>.env</code> trên VPS. Cách đó vẫn đủ cho việc <em>đưa mã mới lên</em>. Phần lab này thêm vào là chỗ tập cho việc script không làm: dựng máy từ đầu và đổi DNS có xem trước. Bạn có thể thử một thay đổi nginx hay SSH trên VM trước, thay vì thử thẳng trên VPS.</p>
<p>Không cần cài đủ ngay hôm nay. Chương 2–6 chủ yếu cần Terraform. Máy ảo và Ansible cần từ Chương 7. Zone thử cần khi bạn muốn chạy phần Cloudflare thật. Laptop ít RAM thì chỉ chạy một máy ảo, hoặc bỏ qua cho tới Chương 7.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) Vì sao phải ghim phiên bản Terraform và provider?</strong><br>Mẫu: để mọi người và CI chạy cùng một bản, plan ra giống nhau; <code>required_version</code>, <code>.terraform-version</code> và tệp lock làm việc đó. <em>Đào sâu:</em> tệp lock có nên commit không, vì sao? Có, để lần init sau chọn đúng bản provider đã dùng. <em>Lỗi hay gặp:</em> nói "dùng latest cho mới".</p>
<p><strong>2. (Intern) Vì sao cài Ansible bằng pipx thay vì <code>sudo pip install</code>?</strong><br>Mẫu: pipx tách thư viện của Ansible vào môi trường riêng, không đè Python của hệ điều hành. <em>Đào sâu:</em> máy bị quản lý có cần Ansible không? Không, cần SSH và Python. <em>Lỗi hay gặp:</em> nói phải cài agent Ansible lên server.</p>
<p><strong>3. (1–2 năm) Bạn cấp quyền cho Terraform quản DNS thế nào?</strong><br>Mẫu: token riêng cho từng môi trường, chỉ quyền DNS, chỉ đúng zone, có hạn, cất trong kho bí mật của CI. <em>Đào sâu:</em> token lộ thì làm gì? Thu hồi, cấp mới, đọc nhật ký xem đã bị dùng vào đâu, so DNS với code. <em>Lỗi hay gặp:</em> dùng Global API Key vì "chạy cho nhanh".</p>
<p><strong>4. (3+ năm) Làm sao chắc môi trường thử không phá được production?</strong><br>Mẫu: tách tài khoản/zone, tách chìa khoá, tách state; apply prod chỉ từ CI có duyệt; thêm kiểm tự động. <em>Đào sâu:</em> chỉ tách bằng biến <code>environment</code> có đủ không? Không: cùng một chìa khoá thì một giá trị sai vẫn chạm được prod. <em>Lỗi hay gặp:</em> coi lời dặn "nhớ cẩn thận" là biện pháp.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Cài Terraform (hoặc OpenTofu) và Ansible theo hệ điều hành của bạn, chạy <code>kiem-cong-cu.mjs</code>.</li>
<li>Tạo <code>iac-lab/</code> với <code>.gitignore</code> và <code>local/main.tf</code>; <code>init</code> rồi <code>apply</code>.</li>
<li>Chạy <code>terraform plan -var environment=prod</code> và đọc lỗi. Đổi RAM của <code>iac-web</code>, tìm dấu <code>~</code>.</li>
<li>Chạy <code>preflight.sh</code> một lần đúng, một lần với tên miền thật của bạn đặt vào <code>LAB_ZONE</code> (sửa biến <code>prod_zone</code> trước).</li>
<li>Nếu laptop đủ sức: tạo <code>iac-web</code> bằng Multipass, chạy lệnh ping của Ansible, chụp snapshot <code>clean</code>.</li>
</ol><p><strong>Đạt khi:</strong> plan lần hai báo <code>No changes.</code>; <code>-var environment=prod</code> bị từ chối; <code>preflight.sh</code> thoát 1 khi <code>LAB_ZONE</code> là tên miền thật; <code>git status</code> không liệt kê tệp <code>terraform.tfstate</code>. Nếu làm bước 5: Ansible trả <code>pong</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Production (hệ thống thật)</span><span class="v">Nơi người dùng thật đang dùng; lab không được chạm vào.</span></div>
<div class="kv"><span class="k">Version manager (trình quản lý phiên bản)</span><span class="v">Công cụ như tfenv, chuyển giữa nhiều bản theo từng dự án.</span></div>
<div class="kv"><span class="k">Virtual environment (môi trường ảo Python)</span><span class="v">Ngăn thư viện riêng; pipx tạo cho mỗi công cụ.</span></div>
<div class="kv"><span class="k">cloud-init (khởi tạo lần đầu)</span><span class="v">Đọc tệp dặn dò để tạo user, khoá, gói khi máy khởi động lần đầu.</span></div>
<div class="kv"><span class="k">Snapshot (ảnh chụp trạng thái)</span><span class="v">Điểm lưu của máy ảo để quay lại.</span></div>
<div class="kv"><span class="k">Least privilege (đặc quyền tối thiểu)</span><span class="v">Chỉ cấp đúng quyền cần cho việc đang làm.</span></div>
<div class="kv"><span class="k">Preflight (kiểm trước khi chạy)</span><span class="v">Script kiểm các giá trị bạn khai và thoát lỗi nếu một giá trị trông như prod.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Lab gồm máy điều khiển, máy ảo Ubuntu và zone thử, không có dây nối tới production.</li>
<li>Ghim phiên bản bằng <code>.terraform-version</code>; cài Ansible bằng pipx; Windows dùng WSL.</li>
<li><code>terraform_data</code> cho bạn tập plan, apply, <code>~</code> và <code>-/+</code> mà không tạo gì thật.</li>
<li>Máy ảo là VPS tập: làm hỏng thì quay về snapshot hoặc tạo lại, nhưng nó không giống hệt VPS.</li>
<li>Token Cloudflare: một quyền, một zone, có hạn, không nằm trong repo.</li>
<li><code>check</code> chỉ cảnh báo, <code>validation</code> mới chặn; còn hàng rào mạnh nhất là không đưa chìa khoá prod vào lab.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/install" target="_blank" rel="noopener">
  <span class="lc-ico">⬇️</span>
  <span class="lc-body"><span class="lc-title">Install Terraform</span><span class="lc-sub">Lệnh cài chính thức cho macOS, Windows, Linux và số bản hiện hành.</span></span>
</a>
<a class="link-card" href="https://github.com/tfutils/tfenv" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">tfenv</span><span class="lc-sub">Cách cài và các lệnh install, use, list.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/intro/install/" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Installing OpenTofu</span><span class="lc-sub">Cài tofu trên từng hệ điều hành, gồm kho apt.</span></span>
</a>
<a class="link-card" href="https://github.com/pypa/pipx" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">pipx</span><span class="lc-sub">Cài pipx rồi dùng nó cài công cụ Python tách riêng.</span></span>
</a>
<a class="link-card" href="https://github.com/ansible/ansible-documentation" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Ansible documentation (source)</span><span class="lc-sub">Nguồn tài liệu chính thức; bản web ở docs.ansible.com, mục Installation Guide.</span></span>
</a>
<a class="link-card" href="https://github.com/canonical/multipass" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Multipass</span><span class="lc-sub">Kho chính thức, dẫn tới trang cài và tham khảo lệnh.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/vagrant/install" target="_blank" rel="noopener">
  <span class="lc-ico">📮</span>
  <span class="lc-body"><span class="lc-title">Install Vagrant</span><span class="lc-sub">Bộ cài Vagrant chính thức.</span></span>
</a>
<a class="link-card" href="https://github.com/canonical/cloud-init" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">cloud-init</span><span class="lc-sub">Nguồn và tài liệu của chương trình khởi tạo lần đầu.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/fundamentals/api/get-started/create-token/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Cloudflare: create an API token</span><span class="lc-sub">Các bước tạo token, giới hạn zone, hạn dùng và lệnh kiểm.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">Tài nguyên dựng sẵn dùng trong bước 5.</span></span>
</a>
<a class="link-card" href="https://www.rfc-editor.org/rfc/rfc5737" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">RFC 5737</span><span class="lc-sub">Các dải địa chỉ IPv4 dành riêng cho tài liệu.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">Thông báo chính thức về script bị sửa đổi.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem (31/01/2017)</span><span class="lc-sub">Xoá nhầm trên máy chính và bài học diễn tập phục hồi.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — 🧪 Lab 0: inventory a hand-built server + project milestone 0|||0.2 — 🧪 Lab 0: kiểm kê server dựng tay + 🛠 Mốc dự án 0",
      slug: "iac-0-2-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Viết bảng kiểm kê hạ tầng dựng tay, cho máy soát và đối chiếu với server, đọc plan Terraform thật, rồi làm Mốc 0 cho đề tài dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Chapter 0 lab + Project milestone 0</span>
<h2>Before infrastructure can become code, you must know what you actually have</h2>
<p class="lead">This lab hands you a hand-built server and one question: what is on it, what can be rebuilt, and what lives only in someone's head? You write an inventory sheet (a list of everything that exists), let a program check it, compare it with the machine, then read real Terraform plans. Then you do the same for your own topic: that is Project milestone 0.</p>

<h3>Context: taking over a server with no paperwork</h3>
<p>This scenario is invented. In your first week as an intern you receive the server of a badminton court booking system. The person who built it has moved to another project. Your mentor says: "Next month we move to a new machine. Please list what is on the old one."</p>
<p>Everyday analogy: moving out of a rented room. You walk through it and write each item down: what can be bought again, what exists only once (a photo album), which key opens which door. You do not write "the safe code is 1234" on that paper. The paper only says <em>where the safe is and who holds the key</em>.</p>
<p>The lab combines the three lessons of Section 0:</p>
<table><thead><tr><th>Learned in</th><th>Used in this lab</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-8-bat-dau-tai-day">Start here (1/2)</a></td><td>Snowflake servers, reading <code>+</code>, <code>~</code>, <code>-/+</code> in a plan, drift (reality differs from the description)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-9-bat-dau-hoc-xong">Start here (2/2)</a></td><td>A rebuild needs three things: a recipe, a backup, a way to verify. "No changes" does not mean the system is alive</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1 — Lab setup</a></td><td>The <code>iac-lab/</code> folder, Terraform, the VM, and the walls between you and production (the live system)</td></tr>
</tbody></table>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy to a VPS 10.4 — the only proof is a restore</a>: having a backup file is not the same as being able to restore. This lab does not teach restoring again. It only makes you <em>write down</em> which data has had a trial restore and which has not.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write from memory</span><span class="lz-d">The first draft. It will certainly have gaps.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Let a program check the sheet</span><span class="lz-d">Missing fields, typos, leaked secrets, dependencies pointing at nothing.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compare with the machine</span><span class="lz-d">Run read-only commands and find what the machine has and the sheet does not.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Feed the sheet to Terraform</span><span class="lz-d">Adding, removing or renaming an item, or changing its description, shows up in a plan.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Rank the risks</span><span class="lz-d">Pick the three most dangerous things to fix first.</span></div>
</div>

<h3>The task and its requirements</h3>
<p>Work in <code>iac-lab/moc-0/</code>. The server in this task is <strong>invented</strong> (the domain <code>sancau.example</code> does not exist). You do not need any VPS.</p>
<ol>
<li>Starting from the draft <code>kiem-ke-nhap.yml</code>, write <code>kiem-ke.yml</code> with at least 12 items covering seven groups: <code>dns</code>, <code>machine</code>, <code>package</code>, <code>config</code>, <code>data</code>, <code>secret</code>, <code>schedule</code>.</li>
<li>Every item has <code>id</code> (a unique name), <code>group</code>, <code>what</code>, <code>source</code> and <code>check</code> (a <em>read-only</em> command that shows the item). A <code>group: data</code> item also needs three fields:
<ul>
<li><code>restore_tested</code>: the date of the latest trial restore, as <code>YYYY-MM-DD</code>, or the word <code>never</code>.</li>
<li><code>backup_at</code>: where the backup copy is kept. Write <code>off-server: …</code> (somewhere else), <code>same-server: …</code> (on that same machine) or <code>none</code>.</li>
<li><code>backup_fetch</code>: how you get that copy back (write <code>none</code> if there is no copy).</li>
</ul>
The requirement is that the backup lives <strong>off the machine</strong>. If the machine does not do that yet, write the truth and the checker prints it as a risk.</li>
<li>No item contains the value of a secret (password, key, token).</li>
<li>Write <code>soat.mjs</code> (the checker): exit code 1 when the sheet is wrong, 0 when it is right, with risks printed separately. It must catch at least these errors (ERROR):
<ul>
<li>One of the five common fields is missing, or an <code>id</code> is duplicated.</li>
<li>An unknown <code>group</code> or <code>source</code> (<code>source</code> accepts only <code>repo</code>, <code>server</code>, <code>head</code>; see the diagram below).</li>
<li>A <code>check</code> that is not a read-only command.</li>
<li>A data item missing <code>restore_tested</code>, <code>backup_at</code> or <code>backup_fetch</code>, or writing one in the wrong form.</li>
<li>A <code>value</code> field.</li>
<li>A <code>depends_on</code> pointing at an <code>id</code> that is not in the sheet.</li>
</ul>
Risks (RISK, they do not fail the run): <code>source: head</code>, <code>restore_tested: never</code>, a <code>backup_at</code> of <code>same-server</code> or <code>none</code>.</li>
<li>Write <code>so-sanh.mjs</code> (the comparison): compare the sheet with <code>quan-sat.yml</code> (the survey) in <strong>both directions</strong>.</li>
<li>Load the sheet into Terraform with <code>terraform_data</code>. A second plan must show no changes. Be able to explain when you get <code>~</code> and when you get destroy plus create.</li>
<li>Write <code>KIEM-KE.md</code> (inventory notes): the three biggest risks, why, and what to do first.</li>
</ol>
<p><code>source</code> answers the most important question: "if the machine disappears, where do I get this item back from?"</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">repo</span><span class="lz-v">The description is in a file committed to Git. Anyone who clones it can read it.</span></div>
<div class="lz-layer"><span class="lz-k">server</span><span class="lz-v">It exists only on a machine or a dashboard. Lose that and you lose the description.</span></div>
<div class="lz-layer"><span class="lz-k">head</span><span class="lz-v">Only a person remembers it. When they leave, it is gone.</span></div>
</div>

<h3>Preparation</h3>
<p>You need the lab from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a> (Terraform) and Node 22 or newer. On Windows, work inside WSL. js-yaml is a library that reads YAML (an indentation-based configuration format) in Node.</p>
<pre><code class="language-bash">cd iac-lab
mkdir moc-0 &amp;&amp; cd moc-0
npm init -y
npm install js-yaml@4.2.0
echo "node_modules/" &gt;&gt; ../.gitignore
echo "khao-sat-*.txt" &gt;&gt; ../.gitignore</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine installs no new packages) — on your machine you should see:</strong> npm creates <code>package.json</code> and <code>node_modules/</code>. Done when <code>git status</code> does not list <code>node_modules/</code>.</p></div>
<p>The output in this lesson comes from Node 26.8.1 and Terraform 1.5.7 (an old release) on the authoring machine, macOS arm64. Newer versions may print some lines differently.</p>

<h3>Starter code: a draft and a checker that is far too kind</h3>
<p>Save this as <code>kiem-ke-nhap.yml</code>. It was written "from memory" and has several deliberate mistakes. Read it and count them yourself before looking at the solution.</p>
<pre><code class="language-yaml"># First draft, written from memory. Fictional badminton-court booking server.
items:
  - id: dns-api
    group: dns
    what: A record api -&gt; server
    source: server
    check: "dig +short api.sancau.example"
  - id: vm
    group: machine
    what: Ubuntu server, 2 vCPU
    source: head
  - id: pkg-nginx
    group: package
    what: nginx from apt
    source: server
    check: "apt-mark showmanual"
    covers: ["port:80", "port:443", "pkg:nginx"]
  - id: nginx-site
    group: config
    what: reverse proxy file for the API
    source: sever
    check: "sudo nginx -T"
    depends_on: [pkg-nginx, tls-cert]
  - id: compose
    group: config
    what: compose.yaml (api + postgres)
    source: repo
    check: "docker compose down &amp;&amp; docker compose up -d"
    covers: ["pkg:docker.io", "port:3000"]
  - id: pg-data
    group: data
    what: PostgreSQL volume with bookings
    source: server
    check: "docker volume ls"
    covers: ["volume:sancau_pgdata", "port:5432"]
  - id: db-password
    group: secret
    what: database password in .env
    source: server
    value: "mat-khau-gia-123"
    check: "stat /opt/sancau/.env"
  - id: ssh-login
    group: config
    what: key-only SSH login
    source: head
    check: "sudo sshd -T"
    covers: ["port:22"]</code></pre>
<p>Besides the fields in requirement 2, the sheet has two optional ones: <code>covers</code> says which things seen on the machine (ports, packages, files) this item accounts for. <code>depends_on</code> says which items must exist first.</p>
<p>Save the starter checker as <code>soat-khoi-dau.mjs</code>:</p>
<pre><code class="language-javascript">// Starter checker. It only looks at two fields: far too weak.
import fs from 'node:fs';
import yaml from 'js-yaml';

const file = process.argv[2] ?? 'kiem-ke-nhap.yml';
const { items } = yaml.load(fs.readFileSync(file, 'utf8'));
const errors = [];

for (const item of items) {
  if (!item.id) errors.push('an item has no id');
  if (!item.what) errors.push(&#96;&#36;{item.id}: missing "what"&#96;);
}

for (const line of errors) console.log(&#96;ERROR &#36;{line}&#96;);
console.log(&#96;&#36;{file}: &#36;{items.length} items, &#36;{errors.length} errors&#96;);
process.exitCode = errors.length ? 1 : 0;</code></pre>
<pre><code class="language-bash">node soat-khoi-dau.mjs kiem-ke-nhap.yml</code></pre>
<div class="out">$ node soat-khoi-dau.mjs kiem-ke-nhap.yml
kiem-ke-nhap.yml: 8 items, 0 errors</div>
<p><code>0 errors</code>, although the sheet is full of mistakes. A checker only finds what it was told to look for. Your first job is to copy it to <code>soat.mjs</code> and add rules.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the checker says 0 errors, so the sheet is right".</strong> It only means no rule that <em>has been written</em> was broken. How to avoid it: for every new rule, break one line on purpose and see the checker complain. A rule you have never seen fail may not work at all.</p></div>
<p>The second piece of starting data is the result of "surveying the machine". It is practice data, invented for this task. Save it as <code>quan-sat.yml</code>:</p>
<pre><code class="language-yaml"># Practice data (invented): what a read-only survey of the server "showed".
observed:
  - "port:22"
  - "port:80"
  - "port:443"
  - "port:3000"
  - "port:5432"
  - "port:6379"
  - "pkg:nginx"
  - "pkg:docker.io"
  - "pkg:docker-compose-v2"
  - "volume:sancau_pgdata"
  - "file:/etc/nginx/sites-enabled/sancau"
  - "file:/etc/ssh/sshd_config.d/50-cloud-init.conf"
  - "file:/etc/ssh/sshd_config.d/70-sancau.conf"
  - "cron:pg-backup"
  - "cron:disk-cleanup"</code></pre>

<h3>Surveying a real machine with read-only commands</h3>
<p>On the lab VM (or a machine of your own), this script collects information without changing anything. A listening port is "a door left open, waiting for visitors". A crontab is a table of scheduled jobs, and <em>each user has a separate one</em>. A drop-in is an extra configuration file in a folder, read along with the main file. Save it as <code>thu-thap.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Read-only survey of a Linux server: it lists things, it changes nothing.
set -uo pipefail

section() { printf '&#92;n== %s ==&#92;n' "$1"; }
run() {
  if command -v "$1" &gt;/dev/null 2&gt;&amp;1; then
    "$@" 2&gt;&amp;1 || echo "(failed or empty: $*)"
  else
    echo "(not installed: $1)"
  fi
}

section "system"
run uname -srm
section "listening TCP ports"
run ss -tln
section "packages marked as manually installed"
run apt-mark showmanual
section "enabled services"
run systemctl list-unit-files --type=service --state=enabled --no-pager
section "timers"
run systemctl list-timers --all --no-pager
section "cron files"
run ls -l /etc/cron.d
section "my crontab: number of active lines only"
crontab -l 2&gt;/dev/null | grep -cvE '^[[:space:]]*(#|$)'
section "root crontab: number of active lines only"
if root_cron=$(sudo -n crontab -l 2&gt;/dev/null); then
  printf '%s&#92;n' "$root_cron" | grep -cvE '^[[:space:]]*(#|$)'
else
  echo "(not read: no passwordless sudo, or root has no crontab; check: sudo crontab -l)"
fi
section "nginx enabled sites"
run ls -l /etc/nginx/sites-enabled
section "ssh drop-in files"
run ls -l /etc/ssh/sshd_config.d
section "effective ssh settings"
sudo -n sshd -T 2&gt;/dev/null | grep -E '^(port|permitrootlogin|passwordauthentication) '
section "containers"
run docker ps --format '{{.Names}} {{.Image}} {{.Ports}}'
section "volumes"
run docker volume ls</code></pre>
<p>The script passes shellcheck (a shell script linter) with no warnings:</p>
<div class="out">$ shellcheck thu-thap.sh ten-bien.sh
shellcheck: done</div>
<p>Run it over SSH, without copying the file to the machine. Replace <code>IP_CUA_VM</code> with your VM's address:</p>
<pre><code class="language-bash">ssh -i ~/.ssh/iac_lab deploy@IP_CUA_VM 'bash -s' &lt; thu-thap.sh &gt; khao-sat-vm.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Linux VM) — on your machine you should see:</strong> the file <code>khao-sat-vm.txt</code> split into <code>== … ==</code> sections. A fresh VM without Docker shows <code>(not installed: docker)</code> under containers. A user not allowed to call Docker gets <code>(failed or empty: …)</code>. If sudo asks for a password, "effective ssh settings" stays empty and the root crontab section says <code>(not read: …)</code>; run <code>sudo crontab -l</code> by hand on the machine. Without nginx, the nginx section says <code>(failed or empty: …)</code>. Done when you can point at one open port and name the service using it.</p></div>
<p>How to read the confusing parts:</p>
<ul>
<li>In <code>ss -tln</code>, the address <code>127.0.0.1:5432</code> accepts connections only from that same machine. <code>0.0.0.0:5432</code> or <code>*:5432</code> accepts them on every address of the machine.</li>
<li><code>apt-mark showmanual</code> lists packages marked as "manually installed". That includes ones the OS image marked in advance, not only those you typed.</li>
<li><code>crontab -l</code> prints only the table of the <em>user you are logged in as</em>. A nightly <code>pg_dump</code> often sits in root's table or another user's, so look separately with <code>sudo crontab -l</code>, and <code>sudo crontab -l -u USER_NAME</code> for each user that runs a service. The script only counts root's lines (through <code>sudo -n</code>, which never asks for a password) because cron lines can contain passwords. It does not read other users' tables, <code>/etc/crontab</code> or <code>/etc/cron.daily</code>: check those yourself.</li>
<li><code>/etc/nginx/sites-enabled</code> is where Ubuntu's nginx package keeps the enabled sites. An nginx installed another way may not have this folder; then read <code>sudo nginx -T</code>.</li>
<li><code>sshd -T</code> prints the SSH configuration <em>as computed from the files as they are now</em> (the running sshd process picks up changes only after a reload). For each keyword, except where the manual says otherwise, sshd uses the first value it reads. That is why cuongthai.com once had a <code>70-…</code> file lose to <code>50-cloud-init</code>: written, but not in effect.</li>
<li><code>ufw status</code> alone does not prove a port is blocked: the Docker documentation says ports a container publishes bypass ufw rules. You have to try connecting from another machine.</li>
</ul>
<div class="callout danger"><p><strong>Only survey your own machines, or ones clearly assigned to you.</strong> A survey result is a map for an attacker: open ports, software, containers. Do not commit it to a public repository or paste it into a group chat. Do not add commands that print values either: <code>docker compose config</code> prints the configuration with variables substituted, and <code>docker inspect</code> prints a container's environment variables.</p></div>

<h3>Record variable NAMES, never values — and where it leaks</h3>
<p>The sheet needs to know which variables the <code>.env</code> file has. The usual reflex is to cut everything before the <code>=</code> sign. Try it on a fake file with one value spanning several lines (keys and certificates in <code>.env</code> often look like that):</p>
<div class="out">$ cat fake.env
APP_PORT=3000
DB_PASSWORD=mat-khau-gia-123
PRIVATE_NOTE="dong-mot-gia
dongHaiBiMatGia
dongBaBiMatGia=="</div>
<p>Save this as <code>ten-bien.sh</code>, then <code>chmod +x ten-bien.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Print variable NAMES of an env file, three ways. Only the third is acceptable.
set -euo pipefail
file="&#36;{1:?usage: ten-bien.sh &lt;env-file&gt;}"

echo "--- cut -d= -f1"
cut -d= -f1 "$file"
echo "--- cut -s -d= -f1"
cut -s -d= -f1 "$file"
echo "--- grep for UPPER_CASE= only"
grep -oE '^[A-Z][A-Z0-9_]*=' "$file" | tr -d '='</code></pre>
<div class="out">$ ./ten-bien.sh fake.env
--- cut -d= -f1
APP_PORT
DB_PASSWORD
PRIVATE_NOTE
dongHaiBiMatGia
dongBaBiMatGia
--- cut -s -d= -f1
APP_PORT
DB_PASSWORD
PRIVATE_NOTE
dongBaBiMatGia
--- grep for UPPER_CASE= only
APP_PORT
DB_PASSWORD
PRIVATE_NOTE</div>
<p>The first way prints two secret lines, because <code>cut</code> prints the <em>whole line</em> when it has no delimiter. The second adds <code>-s</code> (skip lines without a delimiter) and still leaks the line ending in <code>==</code>. The third keeps only an upper-case name at the start of a line.</p>
<p>The third way has limits too: a secret line made only of capitals, digits and underscores followed by <code>=</code> still gets through, and lower-case variables are missed. The safest option is to keep a <code>.env.example</code> file in the repository with names only, and record that file name in the sheet.</p>

<h3>Hints — one level at a time</h3>
<p>Work on your own for at least 30 minutes. Read level 1 only when stuck, and continue only if still stuck.</p>
<h4>Level 1 — how to think</h4>
<div class="callout ok"><ul>
<li>Separate two kinds of finding. <strong>ERROR</strong>: the paper is wrong (missing field, typo). <strong>RISK</strong>: the paper is right but the system is weak (never restored). Risks must not fail the checker, or people will lie to get a green result.</li>
<li>Comparing in two directions is two "set subtractions".</li>
<li>Think about what you need after losing the machine that <code>quan-sat.yml</code> cannot see: the provider, DNS records, firewall rules.</li>
</ul></div>
<h4>Level 2 — tools</h4>
<div class="callout ok"><ul>
<li>Declare two arrays of valid values for <code>group</code> and <code>source</code> and test with <code>includes</code>.</li>
<li>Collect every <code>id</code> into a <code>Set</code> in the first loop; check <code>depends_on</code> only in a second loop.</li>
<li>For <code>check</code>: use an <em>allow list</em> (accept only listed commands), not a deny list. You cannot list every dangerous command.</li>
<li>In Terraform: <code>yamldecode(file(…))</code> reads YAML, a <code>for</code> expression turns the list into a map keyed by <code>id</code>, <code>for_each</code> creates one resource per entry.</li>
</ul></div>
<h4>Level 3 — close to the answer</h4>
<div class="callout ok"><ul>
<li><code>covered = new Set(items.flatMap((i) =&gt; i.covers ?? []))</code>. Direction one: filter <code>observed</code> for things not in <code>covered</code>. Direction two: the reverse.</li>
<li>Dates in YAML: unquoted, js-yaml returns a <code>Date</code> object; quoted, it returns a string. The checker must accept both.</li>
<li>Blocking a <code>value</code> field: <code>'value' in item</code> in JavaScript, <code>precondition</code> (a condition that must hold before the resource can be planned) in Terraform.</li>
<li>A <code>check</code> block only warns, which suits RISK. A <code>precondition</code> stops the plan, which suits ERROR.</li>
</ul></div>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How to verify</th><th>Points</th></tr></thead><tbody>
<tr><td>Complete sheet: ≥ 12 items, all seven groups; data items record where the backup is and how to fetch it</td><td>Count and read <code>kiem-ke.yml</code></td><td>2</td></tr>
<tr><td>Honest <code>source</code>, every item has a read-only <code>check</code></td><td>The grader picks 3 items and asks "where do you see it?"</td><td>2</td></tr>
<tr><td>No secret value anywhere</td><td>Read the file and the Git history</td><td>1</td></tr>
<tr><td><code>soat.mjs</code> catches all six kinds of error in the draft (listed in requirement 4)</td><td>Run it on <code>kiem-ke-nhap.yml</code>, exit code 1</td><td>2</td></tr>
<tr><td>Two-way comparison, every difference recorded or explained</td><td>Run <code>so-sanh.mjs</code></td><td>1</td></tr>
<tr><td>Second plan shows no changes; can explain <code>~</code> and destroy + create</td><td>Read the output, ask aloud</td><td>1</td></tr>
<tr><td>Three biggest risks with reasons</td><td>Read <code>KIEM-KE.md</code></td><td>1</td></tr>
</tbody></table>
<p>8 points or more passes. A real secret value in the repository means redoing the lab, whatever the total.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li><strong>Rebuild order.</strong> From <code>depends_on</code>, print the order things must be built in: items that need nothing come first. If two items need each other, report a dependency cycle.</li>
<li><strong>Stale restore test.</strong> If <code>restore_tested</code> is older than 90 days (a number you choose), print a RISK. Pass "today" as an argument so reruns give the same result.</li>
<li><strong>Rename without destroying.</strong> Make renaming an <code>id</code> stop showing "destroy and create". The answer is at the end of the solution.</li>
</ul>

<h3>🛠 Project milestone 0: the inventory of your own topic</h3>
<p>Open the repository that holds <code>DE-TAI.md</code> (your topic file) from the first lesson. No inventing this time: list what you <em>really</em> have. With no server yet, list the lab VM and the environment that runs the project on your laptop. Do not put things that do not exist yet in the sheet; write them under "planned" in <code>KIEM-KE.md</code>.</p>
<table><thead><tr><th>Topic</th><th>Easily forgotten items</th></tr></thead><tbody>
<tr><td>LabFlow (default topic)</td><td>Where IoT data is stored, the AI assistant's key (location only), scheduled jobs</td></tr>
<tr><td>SWP391 team web project</td><td>Whose name the domain is under, who in the team holds the server account</td></tr>
<tr><td>Blog / portfolio</td><td>The image bucket (a cloud file container), DNS records, the TLS certificate (for HTTPS)</td></tr>
<tr><td>Node.js API with dev and prod</td><td>Environment variables that differ between the two, migrations (database schema changes)</td></tr>
<tr><td>Spring Boot service behind nginx</td><td>The JDK version, the systemd unit file, firewall rules</td></tr>
<tr><td>Home lab</td><td>IP addresses assigned by hand on the router, which SSH key opens which machine</td></tr>
<tr><td>Your own</td><td>At least one machine, one name, one place that stores data, one way to back it up</td></tr>
</tbody></table>
<p>Your machine may need a check command that is not in the solution's <code>READ_ONLY</code> list. Add it, but only after reading its documentation and being sure it changes nothing.</p>
<p><strong>Submit</strong> in the <code>moc-0/</code> folder of your project repository:</p>
<ol>
<li><code>kiem-ke.yml</code> and <code>soat.mjs</code> (with <code>package.json</code>).</li>
<li>For <em>every</em> data item: <code>backup_at</code> and <code>backup_fetch</code> in the sheet. The goal is a copy off the machine (another machine, cloud file storage, an external drive). Record the location, not the access key. A dump holds user data, so limit who can read the place that stores it.</li>
<li><code>KIEM-KE.md</code>: the three biggest risks; what you are not sure about; what you <em>deliberately</em> leave out of code, and why.</li>
<li>The result of one item whose <code>check</code> command you really ran (mask addresses and host names before pasting).</li>
</ol>
<div class="callout ok"><p><strong>🎯 Done when:</strong> <code>node soat.mjs kiem-ke.yml</code> exits 0; the sheet has at least 12 items; every <code>source: head</code> item has a line in <code>KIEM-KE.md</code> saying how you will write it down; <code>git log -p</code> contains no secret value; every data item has <code>backup_at: "off-server: …"</code> and you have fetched one copy by following <code>backup_fetch</code>, or <code>KIEM-KE.md</code> says why there is none yet and when there will be. Then tag it <code>moc-0</code>.</p></div>
<p>Milestone 1 reuses this exact sheet to separate provisioning (creating resources) from configuration (adjusting what is inside them). You do not need to separate them today.</p>

<h3>How it is done at a company</h3>
<p>Before bringing a hand-built system into code, teams usually do exactly this, under names like "current state assessment" or "handover document". Large organisations may keep the asset list in a CMDB (configuration management database). On an outsourcing project (building software for a client), a DevOps intern may be given part of it in the first week:</p>
<ul>
<li>Ask for <strong>read-only</strong> access and confirm which commands you may run, on which machines. Surveying a client's machine without permission is a violation, even with read-only commands.</li>
<li>The sheet lives in Git and changes through pull requests, so people who know the system review it.</li>
<li>For secrets, record the location and the owner, not the value.</li>
<li>No "quick fixes" while surveying. Write the problem down and report it.</li>
<li>Only then comes import (taking existing resources under management) in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>, with state (the record of what Terraform manages) stored remotely with locking.</li>
</ul>

<h3>What about cuongthai.com, and when you do not need this</h3>
<p>cuongthai.com already has some things written as code: a deploy script, a check after deploying, a scheduled disk cleanup job. But secrets sit in <code>.env</code> on the VPS, and the deploy script once never shipped nginx changes, because that configuration file lives outside the Docker image. An inventory sheet with a column "by what route does a change to this reach the machine?" is a cheap way to expose that kind of gap, before Terraform is even installed.</p>
<p>For a one-week exercise with no data to keep, a few README lines are enough; do not write a checker for it. A YAML sheet with an automatic check is worth it when losing the machine means losing users, or when a second person must be able to rebuild without asking you. Once infrastructure is in code, the code replaces most of the sheet; do not keep two sources of truth forever.</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "You are given a hand-built server. Where do you start?"</strong><br>Model answer: "I confirm the scope and get read-only access, then take inventory: machine, domains, ports, packages, config files, data, secrets, scheduled jobs. I change nothing yet."<br>Follow-up: "Why not write Terraform right away?" — without knowing what exists the code will have gaps, and creating new things over running ones is risky.<br>Common mistake: answering "I run terraform apply".</p>
<p><strong>2. (Intern → 1 year) "How do you know your inventory is complete?"</strong><br>Model answer: "I cannot prove it. I compare both ways with a survey, ask people who operated it, and the final test is rebuilding on a new machine."<br>Follow-up: "What does a survey on the machine miss?" — things outside it: DNS, the provider's firewall rules, service accounts, domain expiry.<br>Common mistake: "one command shows everything".</p>
<p><strong>3. (1–2 years) "Terraform plan says No changes. Is the infrastructure correct?"</strong><br>Model answer: "Only for resources Terraform manages and can read back through a provider (the connector to a service). It does not look at anything outside state."<br>Follow-up: "So how do you check?" — test the service directly, run a smoke test (a few quick checks), compare against the asset list.<br>Common mistake: believing "matches the configuration" means the whole machine was inspected.</p>
<p><strong>4. (3 years and more) "What do you bring into code first?"</strong><br>Model answer: "I rank by damage if lost and how often it changes. Data that was never restore-tested comes first, even if it is not Terraform's job."<br>Follow-up: "Why not do everything at once?" — every adoption is a chance to break something running; small steps keep plans readable.<br>Common mistake: choosing what is easiest to write instead of what hurts most to lose.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<h4>The checker</h4>
<pre><code class="language-javascript">// Reference checker. ERROR = the sheet is wrong. RISK = the sheet is honest, the server is weak.
import fs from 'node:fs';
import yaml from 'js-yaml';

const GROUPS = ['dns', 'machine', 'package', 'config', 'data', 'secret', 'schedule'];
const SOURCES = ['repo', 'server', 'head'];
// Allow list of commands that only read. "dashboard: ..." means: look at a web page.
const READ_ONLY = [
  'dig ', 'apt-mark showmanual', 'sudo nginx -T', 'sudo sshd -T', 'sudo ufw status',
  'docker --version', 'docker ps', 'docker volume ls', 'crontab -l', 'sudo crontab -l', 'stat ', 'ls ', 'dashboard: ',
];

const file = process.argv[2] ?? 'kiem-ke.yml';
const { items } = yaml.load(fs.readFileSync(file, 'utf8'));
const errors = [];
const risks = [];
const ids = new Set();

for (const item of items) {
  const name = item.id ?? '(no id)';
  for (const field of ['id', 'group', 'what', 'source', 'check']) {
    if (!item[field]) errors.push(&#96;&#36;{name}: missing "&#36;{field}"&#96;);
  }
  if (ids.has(item.id)) errors.push(&#96;&#36;{name}: duplicate id&#96;);
  ids.add(item.id);
  if (item.group &amp;&amp; !GROUPS.includes(item.group)) errors.push(&#96;&#36;{name}: unknown group "&#36;{item.group}"&#96;);
  if (item.source &amp;&amp; !SOURCES.includes(item.source)) errors.push(&#96;&#36;{name}: unknown source "&#36;{item.source}"&#96;);
  if ('value' in item) errors.push(&#96;&#36;{name}: has a "value" field (never store a secret here)&#96;);
  const check = item.check ?? '';
  const readOnly = READ_ONLY.some((start) =&gt; check.startsWith(start)) &amp;&amp; !/[;&amp;|&lt;&gt;&#96;$]/.test(check);
  if (check &amp;&amp; !readOnly) errors.push(&#96;&#36;{name}: check is not on the read-only list&#96;);
  if (item.group === 'data') {
    const absent = ['restore_tested', 'backup_at', 'backup_fetch'].filter((f) =&gt; !item[f]);
    if (absent.length) errors.push(&#96;&#36;{name}: data needs "&#36;{absent.join('", "')}"&#96;);
    // An unquoted date arrives as a Date object, a quoted one as a string.
    const raw = item.restore_tested;
    const tested = raw instanceof Date ? raw.toISOString().slice(0, 10) : raw;
    if (tested === 'never') risks.push(&#96;&#36;{name}: backup never restored&#96;);
    else if (tested &amp;&amp; !/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(tested)) errors.push(&#96;&#36;{name}: "restore_tested" must be YYYY-MM-DD or never&#96;);
    const where = String(item.backup_at ?? '');
    if (where === 'none') risks.push(&#96;&#36;{name}: there is no backup&#96;);
    else if (where.startsWith('same-server: ')) risks.push(&#96;&#36;{name}: backup copy is on the same server&#96;);
    else if (where &amp;&amp; !where.startsWith('off-server: ')) errors.push(&#96;&#36;{name}: "backup_at" must be none, "same-server: ..." or "off-server: ..."&#96;);
  }
  if (item.source === 'head') risks.push(&#96;&#36;{name}: exists only in someone's memory&#96;);
}

for (const item of items) {
  for (const dep of item.depends_on ?? []) {
    if (!ids.has(dep)) errors.push(&#96;&#36;{item.id}: depends_on "&#36;{dep}" which is not in the sheet&#96;);
  }
}

for (const line of errors) console.log(&#96;ERROR &#36;{line}&#96;);
for (const line of risks) console.log(&#96;RISK  &#36;{line}&#96;);
const inRepo = items.filter((i) =&gt; i.source === 'repo').length;
console.log(&#96;&#36;{file}: &#36;{items.length} items, &#36;{errors.length} errors, &#36;{risks.length} risks, &#36;{inRepo} in repo&#96;);
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>On the draft it finds six errors and two risks:</p>
<div class="out">$ node soat.mjs kiem-ke-nhap.yml
ERROR vm: missing "check"
ERROR nginx-site: unknown source "sever"
ERROR compose: check is not on the read-only list
ERROR pg-data: data needs "restore_tested", "backup_at", "backup_fetch"
ERROR db-password: has a "value" field (never store a secret here)
ERROR nginx-site: depends_on "tls-cert" which is not in the sheet
RISK  vm: exists only in someone's memory
RISK  ssh-login: exists only in someone's memory
kiem-ke-nhap.yml: 8 items, 6 errors, 2 risks, 1 in repo
[exit 1]</div>
<table><thead><tr><th>Printed line</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>missing "check"</code></td><td>No command to look at the item</td></tr>
<tr><td><code>unknown source "sever"</code></td><td>A typo for <code>server</code></td></tr>
<tr><td><code>not on the read-only list</code></td><td>The "check command" actually stops and restarts the services</td></tr>
<tr><td><code>data needs "restore_tested", …</code></td><td>Data with no word on whether a restore was tried, where the backup is, or how to get it back</td></tr>
<tr><td><code>has a "value" field</code></td><td>A secret value is in the sheet</td></tr>
<tr><td><code>depends_on "tls-cert" …</code></td><td>It needs something nobody wrote down: the TLS certificate</td></tr>
<tr><td><code>exists only in someone's memory</code></td><td>Risk: only in a person's head</td></tr>
</tbody></table>
<p>The <code>compose</code> error is the scariest: someone running every <code>check</code> command to "survey" would stop the whole stack, database included, and start it again: users get cut off just because someone "had a look". The checker's limit: the allow list only compares the start of the string and blocks a few shell characters; it does not understand commands. A person still has to read.</p>

<h4>The corrected sheet</h4>
<pre><code class="language-yaml"># Inventory of the same server after surveying it. Record WHERE secrets live, never values.
items:
  - id: dns-api
    group: dns
    what: A record api -&gt; server
    source: server
    check: "dig +short api.sancau.example"
    depends_on: [vm]
  - id: vm
    group: machine
    what: Ubuntu server, 2 vCPU
    source: head
    check: "dashboard: provider server page"
  - id: pkg-nginx
    group: package
    what: nginx from apt
    source: server
    check: "apt-mark showmanual"
    covers: ["port:80", "port:443", "pkg:nginx"]
    depends_on: [vm]
  - id: pkg-docker
    group: package
    what: docker and compose plugin from apt
    source: server
    check: "docker --version"
    covers: ["pkg:docker.io", "pkg:docker-compose-v2"]
    depends_on: [vm]
  - id: tls-cert
    group: secret
    what: TLS certificate and key under /etc/ssl/sancau
    source: server
    check: "ls -l /etc/ssl/sancau"
    depends_on: [vm]
  - id: nginx-site
    group: config
    what: reverse proxy file for the API
    source: server
    check: "sudo nginx -T"
    covers: ["file:/etc/nginx/sites-enabled/sancau"]
    depends_on: [pkg-nginx, tls-cert]
  - id: compose
    group: config
    what: compose.yaml (api + postgres + redis)
    source: repo
    check: "docker ps"
    covers: ["port:3000", "port:6379"]
    depends_on: [pkg-docker, db-password]
  - id: pg-data
    group: data
    what: PostgreSQL volume with bookings
    source: server
    check: "docker volume ls"
    covers: ["volume:sancau_pgdata", "port:5432"]
    restore_tested: never
    backup_at: "same-server: /var/backups/sancau"
    backup_fetch: "scp the newest dump from the server; impossible once the server is lost"
    depends_on: [compose]
  - id: db-password
    group: secret
    what: database password, in /opt/sancau/.env
    source: server
    check: "stat /opt/sancau/.env"
    depends_on: [vm]
  - id: ssh-login
    group: config
    what: key-only SSH login
    source: head
    check: "sudo sshd -T"
    covers: ["port:22", "file:/etc/ssh/sshd_config.d/70-sancau.conf"]
    depends_on: [vm]
  - id: firewall
    group: config
    what: ufw rules
    source: head
    check: "sudo ufw status"
    depends_on: [vm]
  - id: backup-cron
    group: schedule
    what: nightly pg_dump from cron
    source: server
    check: "crontab -l"
    covers: ["cron:pg-backup"]
    depends_on: [pg-data]</code></pre>
<div class="out">$ node soat.mjs kiem-ke.yml
RISK  vm: exists only in someone's memory
RISK  pg-data: backup never restored
RISK  pg-data: backup copy is on the same server
RISK  ssh-login: exists only in someone's memory
RISK  firewall: exists only in someone's memory
kiem-ke.yml: 12 items, 0 errors, 5 risks, 1 in repo</div>
<p><code>0 errors, 5 risks</code> is a good result: the sheet is well formed and honestly lists five weaknesses. The worst one: the sample server keeps its <code>pg_dump</code> files on itself, so losing the machine loses both the data and the backup. Only 1 of 12 items has <code>source: repo</code>. The dependencies read as a rebuild chain:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">vm</div><div class="lz-nsub">Needs nothing. Currently only in someone's head.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ssh-login, firewall, dns-api, pkg-nginx, pkg-docker, tls-cert, db-password</div><div class="lz-nsub">All seven need only vm. Do ssh-login and firewall first so the machine is not exposed while you install; point dns-api at the new machine last, after testing. (depends_on does not record these two pieces of advice.)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">nginx-site, compose</div><div class="lz-nsub">nginx-site needs the nginx package and the certificate; compose needs Docker and the database password.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">pg-data</div><div class="lz-nsub">Compose must be running; then fetch the backup from its off-machine location and load it. With no off-machine copy, the chain breaks here.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">backup-cron</div><div class="lz-nsub">Turn backups on once there is data, and copy the dumps off the machine. Forget this and next time there is nothing to restore.</div></div></div>
</div>
<p>A note on <code>dns-api</code>: if the record is proxied by Cloudflare, <code>dig</code> returns Cloudflare's addresses, not the server's. Then you have to read the record value on the dashboard.</p>

<h4>Comparing both ways</h4>
<pre><code class="language-javascript">// Compare the sheet with the survey, in both directions.
import fs from 'node:fs';
import yaml from 'js-yaml';

const [sheet = 'kiem-ke.yml', survey = 'quan-sat.yml'] = process.argv.slice(2);
const { items } = yaml.load(fs.readFileSync(sheet, 'utf8'));
const { observed } = yaml.load(fs.readFileSync(survey, 'utf8'));

const covered = new Set(items.flatMap((item) =&gt; item.covers ?? []));
const seen = new Set(observed);
const unknown = observed.filter((thing) =&gt; !covered.has(thing));
const missing = [...covered].filter((thing) =&gt; !seen.has(thing));

console.log('PRACTICE DATA (invented survey, no real server was contacted)');
for (const thing of unknown) console.log(&#96;ON SERVER, NOT IN SHEET  &#36;{thing}&#96;);
for (const thing of missing) console.log(&#96;IN SHEET, NOT ON SERVER  &#36;{thing}&#96;);
console.log(&#96;&#36;{sheet}: &#36;{unknown.length} unrecorded, &#36;{missing.length} not found&#96;);
process.exitCode = unknown.length || missing.length ? 1 : 0;</code></pre>
<p>The draft misses seven things that are on the machine:</p>
<div class="out">$ node so-sanh.mjs kiem-ke-nhap.yml
PRACTICE DATA (invented survey, no real server was contacted)
ON SERVER, NOT IN SHEET  port:6379
ON SERVER, NOT IN SHEET  pkg:docker-compose-v2
ON SERVER, NOT IN SHEET  file:/etc/nginx/sites-enabled/sancau
ON SERVER, NOT IN SHEET  file:/etc/ssh/sshd_config.d/50-cloud-init.conf
ON SERVER, NOT IN SHEET  file:/etc/ssh/sshd_config.d/70-sancau.conf
ON SERVER, NOT IN SHEET  cron:pg-backup
ON SERVER, NOT IN SHEET  cron:disk-cleanup
kiem-ke-nhap.yml: 7 unrecorded, 0 not found
[exit 1]</div>
<p>The 12-item sheet is better, but two remain:</p>
<div class="out">$ node so-sanh.mjs kiem-ke.yml
PRACTICE DATA (invented survey, no real server was contacted)
ON SERVER, NOT IN SHEET  file:/etc/ssh/sshd_config.d/50-cloud-init.conf
ON SERVER, NOT IN SHEET  cron:disk-cleanup
kiem-ke.yml: 2 unrecorded, 0 not found
[exit 1]</div>
<p>These two are the classic "nobody remembers" items: an SSH file written by cloud-init (the program that sets up a machine on first boot), and the disk cleanup schedule. <code>50-…</code> is read before <code>70-…</code>; if it enables password login, the <code>ssh-login</code> item is telling something false. Copy <code>kiem-ke.yml</code> to <code>kiem-ke-cuoi.yml</code> (<code>cp kiem-ke.yml kiem-ke-cuoi.yml</code>), then append this to the end of <em>the copy</em>, keeping the indentation:</p>
<pre><code class="language-yaml">  - id: ssh-cloud-init
    group: config
    what: SSH drop-in written by cloud-init
    source: server
    check: "ls -l /etc/ssh/sshd_config.d"
    covers: ["file:/etc/ssh/sshd_config.d/50-cloud-init.conf"]
    depends_on: [vm]
  - id: disk-cleanup
    group: schedule
    what: weekly image cleanup in cron
    source: server
    check: "ls -l /etc/cron.d"
    covers: ["cron:disk-cleanup"]
    depends_on: [pkg-docker]</code></pre>
<p>Run the checker and the comparison on the 14-item version:</p>
<div class="out">$ node soat.mjs kiem-ke-cuoi.yml
RISK  vm: exists only in someone's memory
RISK  pg-data: backup never restored
RISK  pg-data: backup copy is on the same server
RISK  ssh-login: exists only in someone's memory
RISK  firewall: exists only in someone's memory
kiem-ke-cuoi.yml: 14 items, 0 errors, 5 risks, 1 in repo
$ node so-sanh.mjs kiem-ke-cuoi.yml
PRACTICE DATA (invented survey, no real server was contacted)
kiem-ke-cuoi.yml: 0 unrecorded, 0 not found</div>
<p><code>0 unrecorded</code> only says the sheet agrees with <em>the survey</em>. DNS, the provider account and outside firewalls are not in the survey, so no comparison here looks at them.</p>

<h4>Loading the sheet into Terraform</h4>
<p>Reminder: <code>terraform_data</code> is a built-in resource that only records values in state and creates nothing outside. Here each item becomes one line in that record. Save as <code>main.tf</code> next to <code>kiem-ke.yml</code>:</p>
<pre><code class="language-text"># Practice only: terraform_data records the sheet in state. It never looks at a server.
terraform {
  required_version = "&gt;= 1.5.0"
}

variable "sheet" {
  type    = string
  default = "kiem-ke.yml"
}

locals {
  rows  = yamldecode(file("&#36;{path.module}/&#36;{var.sheet}")).items
  items = { for row in local.rows : row.id =&gt; row }
}

resource "terraform_data" "item" {
  for_each = local.items

  input = {
    group  = each.value.group
    source = each.value.source
    what   = each.value.what
  }

  lifecycle {
    precondition {
      condition     = !contains(keys(each.value), "value")
      error_message = "Item &#36;{each.key} has a &#92;"value&#92;" field. Record where a secret lives, never its value."
    }
  }
}

check "data_restore_tested" {
  # yamldecode turns an unquoted date into "YYYY-MM-DDT00:00:00Z": accept both forms.
  assert {
    condition = alltrue([
      for row in local.rows : can(regex("^[0-9]{4}-[0-9]{2}-[0-9]{2}(T00:00:00Z)?$", row.restore_tested))
      if row.group == "data"
    ])
    error_message = "Some data item has no dated restore test."
  }
}

output "not_in_repo" {
  value = sort([for id, row in local.items : id if row.source != "repo"])
}</code></pre>
<div class="out">$ terraform fmt -check -diff main.tf
fmt: done</div>
<pre><code class="language-bash">terraform init
terraform validate
terraform apply     # read the plan, then type yes
terraform plan
terraform state list</code></pre>
<p>The authoring script uses <code>-auto-approve</code> to avoid typing yes. Excerpt of the apply (12 items, one kept here):</p>
<div class="out">  # terraform_data.item["backup-cron"] will be created
  + resource "terraform_data" "item" {
      + id     = (known after apply)
      + input  = {
          + group  = "schedule"
          + source = "server"
          + what   = "nightly pg_dump from cron"
        }
      + output = (known after apply)
…
Plan: 12 to add, 0 to change, 0 to destroy.
…
Warning: Check block assertion failed
…
Some data item has no dated restore test.

Apply complete! Resources: 12 added, 0 changed, 0 destroyed.</div>
<p>The warning is intended: <code>pg-data</code> says <code>never</code>. Apply still finishes, because <code>check</code> only reminds. The second plan:</p>
<div class="out">No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<div class="out">$ terraform state list
terraform_data.item["backup-cron"]
terraform_data.item["compose"]
terraform_data.item["db-password"]
terraform_data.item["dns-api"]
terraform_data.item["firewall"]
terraform_data.item["nginx-site"]
terraform_data.item["pg-data"]
terraform_data.item["pkg-docker"]
terraform_data.item["pkg-nginx"]
terraform_data.item["ssh-login"]
terraform_data.item["tls-cert"]
terraform_data.item["vm"]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading "your real infrastructure … no differences" as "the server was checked".</strong> That is Terraform's standard sentence. There is no real infrastructure here: it only compared the YAML file with the state record. Switch the server off and the sentence stays the same. To know how the server is, survey the server.</p></div>

<h4>Five experiments, one change each</h4>
<p>Each experiment starts again from the original <code>kiem-ke.yml</code>. Run only <code>plan</code>, do not apply, then undo the edit.</p>
<p><strong>(1)</strong> Change the <code>source</code> of <code>firewall</code> from <code>head</code> to <code>repo</code>:</p>
<div class="out">  # terraform_data.item["firewall"] will be updated in-place
  ~ resource "terraform_data" "item" {
        id     = "932e7943-63cd-9156-c466-2183f23efccf"
      ~ input  = {
          ~ source = "head" -&gt; "repo"
            # (2 unchanged attributes hidden)
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p><code>~</code> is an in-place update: the <code>id</code> stays.</p>
<p><strong>(2)</strong> Rename the <code>id</code> from <code>firewall</code> to <code>ufw</code>, content unchanged:</p>
<div class="out">  # terraform_data.item["firewall"] will be destroyed
  # (because key ["firewall"] is not in for_each map)
…
  # terraform_data.item["ufw"] will be created
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>With <code>for_each</code>, the key (<code>id</code>) is the identity. Change the key and Terraform sees "one thing disappeared, a new one appeared". With real resources that can mean deleting a bucket and creating an empty one.</p>
<p><strong>(3)</strong> Add the line <code>value: "mat-khau-gia-123"</code> (a fake password) to <code>db-password</code>:</p>
<div class="out">Error: Resource precondition failed

  on main.tf line 27, in resource "terraform_data" "item":
  27:       condition     = !contains(keys(each.value), "value")
    ├────────────────
    │ each.value is object with 7 attributes

Item db-password has a "value" field. Record where a secret lives, never its
value.
[exit 1]</div>
<p><strong>(4)</strong> Rename the <code>id</code> of <code>firewall</code> to <code>vm</code>, which another item already uses:</p>
<div class="out">Error: Duplicate object key

  on main.tf line 13, in locals:
  13:   items = { for row in local.rows : row.id =&gt; row }
    ├────────────────
    │ row.id is "vm"

Two different items produced the key "vm" in this 'for' expression. If
duplicates are expected, use the ellipsis (...) after the value expression to
enable grouping by key.
[exit 1]</div>
<p><strong>(5)</strong> Change <code>restore_tested: never</code> to <code>restore_tested: "2026-12-08"</code>:</p>
<div class="out">No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<p>The warning is gone. What if you forget the quotes and write <code>restore_tested: 2026-12-08</code>? YAML treats that as a <em>date</em> type, not a string, and <code>yamldecode</code> turns it into a longer string:</p>
<div class="out">$ echo 'yamldecode("restore_tested: 2026-12-08")' | terraform console
{
  "restore_tested" = "2026-12-08T00:00:00Z"
}</div>
<p>A regex that ends right after the date (<code>…[0-9]{2}&#36;</code>) would not match, so the warning would stay although <code>soat.mjs</code> had accepted the sheet. That is why the regex in <code>main.tf</code> also accepts the <code>T00:00:00Z</code> tail. The plan with an unquoted date shows no warning either, including below this excerpt:</p>
<div class="out">No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<p>And if you mistype <code>never</code> as <code>nevr</code>, the checker reports an error:</p>
<div class="out">ERROR pg-data: "restore_tested" must be YYYY-MM-DD or never</div>
<p>No tool knows whether you really restored: typing a made-up date is enough to silence it. So that date should come with a drill record other people can read.</p>
<p>Finally, load the 14-item version through the <code>sheet</code> variable (<code>terraform plan -var sheet=kiem-ke-cuoi.yml</code>):</p>
<div class="out">Plan: 2 to add, 0 to change, 0 to destroy.</div>

<h4>The "rename without destroying" challenge</h4>
<p>A <code>moved</code> block tells Terraform that the old address and the new one are the same thing. Rename the <code>id</code> in the YAML to <code>ufw</code>, then add the file <code>moved.tf</code>:</p>
<pre><code class="language-text">moved {
  from = terraform_data.item["firewall"]
  to   = terraform_data.item["ufw"]
}</code></pre>
<div class="out">  # terraform_data.item["firewall"] has moved to terraform_data.item["ufw"]
…
Plan: 0 to add, 0 to change, 0 to destroy.</div>
<p>No more destroy or create.</p>
<div class="callout warn"><p><strong>Plan only, do not apply; then delete <code>moved.tf</code> and change the <code>id</code> back to <code>firewall</code>.</strong> If <code>moved.tf</code> stays while the YAML says <code>firewall</code> again, every later plan stops, including the ones in Practice:</p></div>
<div class="out">Error: Moved object still exists

  on moved.tf line 1:
   1: moved {

This statement declares a move from terraform_data.item["firewall"], but that
resource instance is still declared at main.tf:17,14.

Change your configuration so that this instance will be declared as
terraform_data.item["ufw"] instead.
[exit 1]</div>
<p>The reason: <code>moved</code> says "the address <code>firewall</code> has gone elsewhere", while the sheet still declares <code>firewall</code>. <code>moved</code> and editing state are taught properly in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</p>

<h4>The three biggest risks of the sample server</h4>
<ol>
<li><strong><code>pg-data</code>: the backup is on the same server, and it has never been restore-tested.</strong> Losing the machine loses the bookings and the backup together; code cannot rebuild data. Do first: copy the dumps off the machine (and schedule that), then fetch that off-machine copy, restore it into a VM and count the rows. Only then update <code>backup_at</code>, <code>backup_fetch</code> and <code>restore_tested</code>.</li>
<li><strong><code>ssh-login</code> is only in someone's head, and there is a <code>50-cloud-init</code> file nobody looked at.</strong> Do first: run <code>sudo sshd -T</code> and record the values in effect.</li>
<li><strong><code>firewall</code> is only in someone's head while the survey shows ports 5432 and 6379.</strong> Do first: check which address those ports listen on and try connecting from outside. If the Internet can reach them, this is urgent.</li>
</ol>
<p>This ranking is one line of reasoning, not the only answer. A different order with good reasons still earns the point.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run your <code>soat.mjs</code> on the draft. Pick any rule, fix the matching line and watch that message disappear.</li>
<li>Add a 13th item to <code>kiem-ke.yml</code> (12 items): the domain's expiry date. Choose <code>group</code>, <code>source</code>, <code>check</code>, then run the checker.</li>
<li>Apply the sheet, delete the item you just added, and guess the <code>Plan:</code> line before running <code>plan</code>.</li>
<li>Clean up: <code>terraform destroy</code>, read the list of deletions before typing yes.</li>
</ol><p><strong>Done when:</strong> the checker exits 0 with the new item; after applying 13 items a second plan prints <code>No changes.</code>; deleting the new item makes the plan print <code>Plan: 0 to add, 0 to change, 1 to destroy.</code></p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Inventory sheet</span><span class="v">A list of everything a system has. Different from Ansible's "inventory", which is a list of machines.</span></div>
<div class="kv"><span class="k">Survey</span><span class="v">Using read-only commands to see what a real machine has.</span></div>
<div class="kv"><span class="k">Allow list</span><span class="v">Accept only what is listed; reject everything else.</span></div>
<div class="kv"><span class="k">Precondition</span><span class="v">Something that must be true, otherwise Terraform stops with an error.</span></div>
<div class="kv"><span class="k">check block</span><span class="v">An assertion that only warns and does not block plan or apply.</span></div>
<div class="kv"><span class="k">moved block</span><span class="v">Says a resource was renamed in code, so do not destroy and create it.</span></div>
<div class="kv"><span class="k">CMDB (configuration management database)</span><span class="v">A store of assets and their relationships in large organisations.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Take inventory first, write code second: what nobody wrote down, no tool will rebuild.</li>
<li>Every item must say where to get it back from (repo, server, memory); data needs a backup off the machine and a way to fetch it.</li>
<li>Record where secrets are, not their values; even a "names only" command needs testing first.</li>
<li>Comparing both ways finds forgotten things, but only within what the survey can see.</li>
<li>With <code>for_each</code>, changing a key means destroy and create; changing an attribute here is <code>~</code>.</li>
<li>A green checker and a quiet plan only prove what they were written to check.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">The built-in resource used to load the sheet into state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/functions/yamldecode" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">yamldecode</span><span class="lc-sub">The function that turns YAML into Terraform values, with the type mapping.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Checks</span><span class="lc-sub">The check block and why it only warns.</span></span>
</a>
<a class="link-card" href="https://man.openbsd.org/sshd_config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">sshd_config(5)</span><span class="lc-sub">The "first obtained value" rule and Include.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/network/packet-filtering-firewalls/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Docker and firewalls</span><span class="lc-sub">Why published container ports do not follow ufw rules.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem (31/01/2017)</span><span class="lc-sub">Several backup mechanisms did not work as assumed: why restore_tested exists.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Lab chương 0 + Mốc dự án 0</span>
<h2>Muốn viết hạ tầng thành code, trước hết phải biết mình đang có những gì</h2>
<p class="lead">Lab này giao cho bạn một server đã dựng tay và một câu hỏi: trên đó có gì, thứ nào dựng lại được, thứ nào chỉ nằm trong đầu ai đó? Bạn sẽ viết bảng kiểm kê (inventory sheet — danh sách mọi thứ đang có), cho máy soát nó, đối chiếu với máy, rồi đọc plan thật của Terraform. Sau đó làm lại cho đề tài của chính bạn: đó là Mốc dự án 0.</p>

<h3>Bối cảnh: nhận bàn giao một server không có giấy tờ</h3>
<p>Đây là tình huống giả định. Tuần đầu thực tập, bạn được giao một server của hệ thống đặt sân cầu lông. Người dựng nó đã chuyển sang dự án khác. Người hướng dẫn nói: "Tháng sau mình chuyển sang máy mới. Em liệt kê giúp trên máy cũ có những gì."</p>
<p>Liên tưởng đời thường: chuyển nhà trọ. Bạn đi từng phòng, ghi từng món vào giấy: món nào mua lại được, món nào chỉ có một (album ảnh), chìa khoá nào mở cửa nào. Không ghi "mật khẩu két là 1234" lên tờ giấy đó. Tờ giấy chỉ ghi <em>két nằm ở đâu và ai giữ chìa</em>.</p>
<p>Lab gom ba bài của chương 0:</p>
<table><thead><tr><th>Đã học</th><th>Dùng lại trong lab</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a></td><td>Server "bông tuyết", đọc dấu <code>+</code>, <code>~</code>, <code>-/+</code> trong plan, drift (trôi lệch: thực tế khác mô tả)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-9-bat-dau-hoc-xong">Bắt đầu tại đây (2/2)</a></td><td>Dựng lại cần ba thứ: công thức, bản sao lưu, cách kiểm. "Không đổi gì" chưa có nghĩa là hệ còn sống</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1 — Dựng lab</a></td><td>Thư mục <code>iac-lab/</code>, Terraform, máy ảo, và tường ngăn với production (hệ thống thật)</td></tr>
</tbody></table>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4 — Bằng chứng duy nhất là một cú phục hồi</a>: có tệp sao lưu chưa phải là phục hồi được. Lab này không dạy lại cách phục hồi. Nó chỉ bắt bạn <em>ghi ra</em> dữ liệu nào đã phục hồi thử và dữ liệu nào chưa.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ghi theo trí nhớ</span><span class="lz-d">Bản nháp đầu tiên. Chắc chắn thiếu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Máy soát bản ghi</span><span class="lz-d">Thiếu ô, sai chữ, lộ bí mật, phụ thuộc trỏ vào chỗ trống.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đối chiếu với máy</span><span class="lz-d">Chạy lệnh chỉ đọc, tìm thứ có trên máy mà bảng không có.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đưa bảng vào Terraform</span><span class="lz-d">Thêm, xoá, đổi tên một mục hay đổi mô tả của nó đều hiện ra trong plan.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Xếp rủi ro</span><span class="lz-d">Chọn ba việc nguy hiểm nhất để làm trước.</span></div>
</div>

<h3>Đề bài và yêu cầu</h3>
<p>Làm trong thư mục <code>iac-lab/moc-0/</code>. Máy chủ trong đề là <strong>bịa</strong> (tên miền <code>sancau.example</code> không tồn tại). Bạn không cần VPS nào.</p>
<ol>
<li>Từ bản nháp <code>kiem-ke-nhap.yml</code>, viết <code>kiem-ke.yml</code> có ít nhất 12 mục, đủ bảy nhóm: <code>dns</code>, <code>machine</code>, <code>package</code>, <code>config</code>, <code>data</code>, <code>secret</code>, <code>schedule</code>.</li>
<li>Mỗi mục có <code>id</code> (tên riêng, không trùng), <code>group</code>, <code>what</code>, <code>source</code> và <code>check</code> (lệnh <em>chỉ đọc</em> để xem mục đó). Riêng mục <code>group: data</code> phải có thêm ba trường:
<ul>
<li><code>restore_tested</code>: ngày phục hồi thử gần nhất, dạng <code>YYYY-MM-DD</code>, hoặc chữ <code>never</code> (chưa bao giờ).</li>
<li><code>backup_at</code>: bản sao lưu cất ở đâu. Viết <code>off-server: …</code> (ngoài máy), <code>same-server: …</code> (trên chính máy đó) hoặc <code>none</code> (không có).</li>
<li><code>backup_fetch</code>: lấy bản sao lưu đó về bằng cách nào (không có bản nào thì ghi <code>none</code>).</li>
</ul>
Yêu cầu đặt ra là bản sao lưu phải nằm <strong>ngoài máy</strong>. Máy chưa làm được thì ghi đúng sự thật, bộ soát sẽ in thành rủi ro.</li>
<li>Không mục nào chứa giá trị của bí mật (secret: mật khẩu, khoá, token).</li>
<li>Viết <code>soat.mjs</code>: thoát mã 1 khi bảng sai, thoát 0 khi bảng đúng, và in riêng các rủi ro. Nó phải bắt ít nhất các lỗi sau (ERROR):
<ul>
<li>Thiếu một trong năm trường chung, hoặc trùng <code>id</code>.</li>
<li><code>group</code> hoặc <code>source</code> lạ (<code>source</code> chỉ nhận <code>repo</code>, <code>server</code>, <code>head</code>; nghĩa ở sơ đồ dưới).</li>
<li><code>check</code> không phải lệnh chỉ đọc.</li>
<li>Mục data thiếu <code>restore_tested</code>, <code>backup_at</code> hoặc <code>backup_fetch</code>, hay viết sai dạng.</li>
<li>Có trường <code>value</code>.</li>
<li><code>depends_on</code> trỏ vào <code>id</code> không có trong bảng.</li>
</ul>
Rủi ro (RISK, không làm fail): <code>source: head</code>, <code>restore_tested: never</code>, <code>backup_at</code> là <code>same-server</code> hoặc <code>none</code>.</li>
<li>Viết <code>so-sanh.mjs</code>: đối chiếu bảng với <code>quan-sat.yml</code> theo <strong>cả hai chiều</strong>.</li>
<li>Nạp bảng vào Terraform bằng <code>terraform_data</code>. Plan lần hai phải không đổi gì. Giải thích được khi nào ra <code>~</code>, khi nào ra xoá và tạo.</li>
<li>Viết <code>KIEM-KE.md</code>: ba rủi ro lớn nhất, lý do, và việc làm trước.</li>
</ol>
<p><code>source</code> trả lời câu quan trọng nhất: "nếu máy biến mất, tôi lấy lại mục này từ đâu?"</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">repo</span><span class="lz-v">Mô tả nằm trong tệp đã commit vào Git. Ai clone cũng đọc được.</span></div>
<div class="lz-layer"><span class="lz-k">server</span><span class="lz-v">Chỉ tồn tại trên một máy hoặc một trang quản trị. Máy mất là mất mô tả.</span></div>
<div class="lz-layer"><span class="lz-k">head</span><span class="lz-v">Chỉ có người nhớ. Người nghỉ là mất.</span></div>
</div>

<h3>Chuẩn bị</h3>
<p>Cần lab ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a> (Terraform) và Node 22 trở lên. Windows thì làm trong WSL. js-yaml là thư viện đọc YAML (định dạng cấu hình dựa vào thụt lề) cho Node.</p>
<pre><code class="language-bash">cd iac-lab
mkdir moc-0 &amp;&amp; cd moc-0
npm init -y
npm install js-yaml@4.2.0
echo "node_modules/" &gt;&gt; ../.gitignore
echo "khao-sat-*.txt" &gt;&gt; ../.gitignore</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không cài gói mới) — trên máy bạn, cần thấy:</strong> npm tạo <code>package.json</code> và thư mục <code>node_modules/</code>. Đạt khi <code>git status</code> không liệt kê <code>node_modules/</code>.</p></div>
<p>Output trong bài chạy bằng Node 26.8.1 và Terraform 1.5.7 (một bản cũ) trên máy soạn macOS arm64. Bản mới hơn có thể in khác vài dòng.</p>

<h3>Mã khởi đầu: bản nháp và bộ soát quá hiền</h3>
<p>Lưu thành <code>kiem-ke-nhap.yml</code>. Nó được viết "theo trí nhớ" và có nhiều lỗi cố ý. Đừng vội xem đáp án, hãy tự đọc và đếm lỗi trước.</p>
<pre><code class="language-yaml"># Bản nháp đầu, viết theo trí nhớ. Server đặt sân cầu lông (bịa).
items:
  - id: dns-api
    group: dns
    what: A record api -&gt; server
    source: server
    check: "dig +short api.sancau.example"
  - id: vm
    group: machine
    what: Ubuntu server, 2 vCPU
    source: head
  - id: pkg-nginx
    group: package
    what: nginx from apt
    source: server
    check: "apt-mark showmanual"
    covers: ["port:80", "port:443", "pkg:nginx"]
  - id: nginx-site
    group: config
    what: reverse proxy file for the API
    source: sever
    check: "sudo nginx -T"
    depends_on: [pkg-nginx, tls-cert]
  - id: compose
    group: config
    what: compose.yaml (api + postgres)
    source: repo
    check: "docker compose down &amp;&amp; docker compose up -d"
    covers: ["pkg:docker.io", "port:3000"]
  - id: pg-data
    group: data
    what: PostgreSQL volume with bookings
    source: server
    check: "docker volume ls"
    covers: ["volume:sancau_pgdata", "port:5432"]
  - id: db-password
    group: secret
    what: database password in .env
    source: server
    value: "mat-khau-gia-123"
    check: "stat /opt/sancau/.env"
  - id: ssh-login
    group: config
    what: key-only SSH login
    source: head
    check: "sudo sshd -T"
    covers: ["port:22"]</code></pre>
<p>Ngoài các trường ở yêu cầu 2, bảng có hai trường tuỳ chọn: <code>covers</code> ghi mục này "bao" những thứ nào quan sát được trên máy (cổng, gói, tệp). <code>depends_on</code> ghi mục này cần mục nào có trước.</p>
<p>Lưu bộ soát khởi đầu thành <code>soat-khoi-dau.mjs</code>:</p>
<pre><code class="language-javascript">// Bộ soát khởi đầu. Chỉ nhìn hai trường: quá yếu.
import fs from 'node:fs';
import yaml from 'js-yaml';

const file = process.argv[2] ?? 'kiem-ke-nhap.yml';
const { items } = yaml.load(fs.readFileSync(file, 'utf8'));
const errors = [];

for (const item of items) {
  if (!item.id) errors.push('an item has no id');
  if (!item.what) errors.push(&#96;&#36;{item.id}: missing "what"&#96;);
}

for (const line of errors) console.log(&#96;ERROR &#36;{line}&#96;);
console.log(&#96;&#36;{file}: &#36;{items.length} items, &#36;{errors.length} errors&#96;);
process.exitCode = errors.length ? 1 : 0;</code></pre>
<pre><code class="language-bash">node soat-khoi-dau.mjs kiem-ke-nhap.yml</code></pre>
<div class="out">$ node soat-khoi-dau.mjs kiem-ke-nhap.yml
kiem-ke-nhap.yml: 8 items, 0 errors</div>
<p><code>0 errors</code> trong khi bảng đầy lỗi. Bộ soát chỉ tìm đúng thứ được dạy để tìm. Việc đầu tiên của bạn là chép nó thành <code>soat.mjs</code> rồi thêm luật.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "máy soát báo 0 lỗi nghĩa là bảng đúng".</strong> Nó chỉ nghĩa là không vi phạm luật nào <em>đã viết</em>. Cách tránh: với mỗi luật mới, cố ý làm sai một dòng và xem bộ soát có kêu không. Luật chưa từng thấy kêu thì chưa biết nó có chạy.</p></div>
<p>Dữ liệu khởi đầu thứ hai là kết quả "đi khảo sát máy". Đây là dữ liệu tập, bịa cho đề bài. Lưu thành <code>quan-sat.yml</code>:</p>
<pre><code class="language-yaml"># Dữ liệu tập (bịa): những gì khảo sát chỉ đọc "thấy" trên server.
observed:
  - "port:22"
  - "port:80"
  - "port:443"
  - "port:3000"
  - "port:5432"
  - "port:6379"
  - "pkg:nginx"
  - "pkg:docker.io"
  - "pkg:docker-compose-v2"
  - "volume:sancau_pgdata"
  - "file:/etc/nginx/sites-enabled/sancau"
  - "file:/etc/ssh/sshd_config.d/50-cloud-init.conf"
  - "file:/etc/ssh/sshd_config.d/70-sancau.conf"
  - "cron:pg-backup"
  - "cron:disk-cleanup"</code></pre>

<h3>Khảo sát máy thật bằng lệnh chỉ đọc</h3>
<p>Với máy ảo lab (hoặc máy của chính bạn), script sau gom thông tin mà không sửa gì. Cổng đang lắng nghe (listening port) là "cửa đang mở chờ khách". Crontab là bảng việc chạy theo lịch, <em>mỗi user một bảng riêng</em>. Drop-in là tệp cấu hình phụ đặt trong một thư mục, được đọc kèm tệp chính. Lưu thành <code>thu-thap.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Khảo sát chỉ đọc một server Linux: chỉ liệt kê, không sửa gì.
set -uo pipefail

section() { printf '&#92;n== %s ==&#92;n' "$1"; }
run() {
  if command -v "$1" &gt;/dev/null 2&gt;&amp;1; then
    "$@" 2&gt;&amp;1 || echo "(failed or empty: $*)"
  else
    echo "(not installed: $1)"
  fi
}

section "system"
run uname -srm
section "listening TCP ports"
run ss -tln
section "packages marked as manually installed"
run apt-mark showmanual
section "enabled services"
run systemctl list-unit-files --type=service --state=enabled --no-pager
section "timers"
run systemctl list-timers --all --no-pager
section "cron files"
run ls -l /etc/cron.d
section "my crontab: number of active lines only"
crontab -l 2&gt;/dev/null | grep -cvE '^[[:space:]]*(#|$)'
section "root crontab: number of active lines only"
if root_cron=$(sudo -n crontab -l 2&gt;/dev/null); then
  printf '%s&#92;n' "$root_cron" | grep -cvE '^[[:space:]]*(#|$)'
else
  echo "(not read: no passwordless sudo, or root has no crontab; check: sudo crontab -l)"
fi
section "nginx enabled sites"
run ls -l /etc/nginx/sites-enabled
section "ssh drop-in files"
run ls -l /etc/ssh/sshd_config.d
section "effective ssh settings"
sudo -n sshd -T 2&gt;/dev/null | grep -E '^(port|permitrootlogin|passwordauthentication) '
section "containers"
run docker ps --format '{{.Names}} {{.Image}} {{.Ports}}'
section "volumes"
run docker volume ls</code></pre>
<p>Script qua shellcheck (trình soát lỗi script) mà không có cảnh báo nào:</p>
<div class="out">$ shellcheck thu-thap.sh ten-bien.sh
shellcheck: done</div>
<p>Chạy nó qua SSH, không cần chép tệp lên máy. Đổi <code>IP_CUA_VM</code> thành địa chỉ máy ảo:</p>
<pre><code class="language-bash">ssh -i ~/.ssh/iac_lab deploy@IP_CUA_VM 'bash -s' &lt; thu-thap.sh &gt; khao-sat-vm.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có máy ảo Linux) — trên máy bạn, cần thấy:</strong> tệp <code>khao-sat-vm.txt</code> chia thành các mục <code>== … ==</code>. Máy ảo mới chưa cài Docker thì mục containers ghi <code>(not installed: docker)</code>. User không có quyền gọi Docker thì ghi <code>(failed or empty: …)</code>. Máy đòi mật khẩu sudo thì mục "effective ssh settings" để trống và mục root crontab ghi <code>(not read: …)</code>; hãy chạy tay <code>sudo crontab -l</code> trên máy. Máy chưa cài nginx thì mục nginx ghi <code>(failed or empty: …)</code>. Đạt khi bạn chỉ ra được ít nhất một cổng đang mở và nói được dịch vụ nào dùng nó.</p></div>
<p>Cách đọc vài chỗ dễ nhầm:</p>
<ul>
<li>Trong <code>ss -tln</code>, địa chỉ <code>127.0.0.1:5432</code> chỉ nhận kết nối từ chính máy đó. <code>0.0.0.0:5432</code> hoặc <code>*:5432</code> nhận trên mọi địa chỉ của máy.</li>
<li><code>apt-mark showmanual</code> liệt kê gói được đánh dấu "cài thủ công". Trong đó có cả gói ảnh hệ điều hành đánh dấu sẵn, không chỉ gói bạn gõ.</li>
<li><code>crontab -l</code> chỉ in bảng của <em>user đang đăng nhập</em>. Lệnh <code>pg_dump</code> hằng đêm hay nằm trong bảng của root hoặc user khác, nên phải xem riêng <code>sudo crontab -l</code>, và <code>sudo crontab -l -u TÊN_USER</code> cho từng user chạy dịch vụ. Script chỉ đếm dòng của root (qua <code>sudo -n</code>, không hỏi mật khẩu) vì dòng cron có thể chứa mật khẩu. Nó không đọc bảng của user khác, cũng không đọc <code>/etc/crontab</code> hay <code>/etc/cron.daily</code>: tự xem thêm.</li>
<li><code>/etc/nginx/sites-enabled</code> là nơi bản nginx của Ubuntu để các site đang bật. Nginx cài theo kiểu khác có thể không có thư mục này; khi đó đọc <code>sudo nginx -T</code>.</li>
<li><code>sshd -T</code> in cấu hình SSH <em>tính ra từ các tệp hiện tại</em> (tiến trình sshd đang chạy chỉ nhận thay đổi sau khi được nạp lại). Với mỗi từ khoá, trừ vài trường hợp tài liệu ghi riêng, sshd lấy giá trị đọc được đầu tiên. Vì vậy cuongthai.com từng có tệp tên <code>70-…</code> thua tệp <code>50-cloud-init</code>: đã ghi mà không có hiệu lực.</li>
<li><code>ufw status</code> chưa đủ để kết luận một cổng bị chặn: tài liệu Docker nói cổng mà container công bố (publish) đi vòng qua luật của ufw. Phải thử kết nối từ máy khác.</li>
</ul>
<div class="callout danger"><p><strong>Chỉ khảo sát máy của bạn, hoặc máy được giao rõ ràng.</strong> Kết quả khảo sát là bản đồ cho kẻ tấn công: cổng nào mở, phần mềm gì, container nào. Đừng commit vào repo công khai, đừng dán vào nhóm chat. Cũng đừng thêm vào script các lệnh in giá trị: <code>docker compose config</code> in cấu hình đã thế biến, <code>docker inspect</code> in cả biến môi trường của container.</p></div>

<h3>Ghi TÊN biến, không ghi giá trị — và chỗ dễ lộ</h3>
<p>Bảng kiểm kê cần biết tệp <code>.env</code> có những biến nào. Phản xạ thường gặp là cắt lấy phần trước dấu <code>=</code>. Thử trên một tệp giả, có một giá trị kéo dài nhiều dòng (khoá hay chứng chỉ trong <code>.env</code> thường như vậy):</p>
<div class="out">$ cat fake.env
APP_PORT=3000
DB_PASSWORD=mat-khau-gia-123
PRIVATE_NOTE="dong-mot-gia
dongHaiBiMatGia
dongBaBiMatGia=="</div>
<p>Lưu thành <code>ten-bien.sh</code> rồi <code>chmod +x ten-bien.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# In TÊN biến của tệp env theo ba cách. Chỉ cách thứ ba chấp nhận được.
set -euo pipefail
file="&#36;{1:?usage: ten-bien.sh &lt;env-file&gt;}"

echo "--- cut -d= -f1"
cut -d= -f1 "$file"
echo "--- cut -s -d= -f1"
cut -s -d= -f1 "$file"
echo "--- grep for UPPER_CASE= only"
grep -oE '^[A-Z][A-Z0-9_]*=' "$file" | tr -d '='</code></pre>
<div class="out">$ ./ten-bien.sh fake.env
--- cut -d= -f1
APP_PORT
DB_PASSWORD
PRIVATE_NOTE
dongHaiBiMatGia
dongBaBiMatGia
--- cut -s -d= -f1
APP_PORT
DB_PASSWORD
PRIVATE_NOTE
dongBaBiMatGia
--- grep for UPPER_CASE= only
APP_PORT
DB_PASSWORD
PRIVATE_NOTE</div>
<p>Cách thứ nhất in luôn hai dòng bí mật, vì <code>cut</code> in <em>nguyên dòng</em> khi dòng đó không có dấu phân cách. Cách thứ hai thêm <code>-s</code> (bỏ dòng không có dấu phân cách) vẫn lộ dòng kết thúc bằng <code>==</code>. Cách thứ ba chỉ giữ chuỗi viết hoa đứng đầu dòng.</p>
<p>Cách thứ ba cũng có giới hạn: một dòng bí mật chỉ gồm chữ hoa, số và gạch dưới rồi tới dấu <code>=</code> vẫn lọt, còn biến viết chữ thường thì bị bỏ sót. Chắc nhất là giữ một tệp <code>.env.example</code> trong repo, chỉ có tên biến, và ghi vào bảng kiểm kê tên tệp đó.</p>

<h3>Gợi ý — đọc từng bậc một</h3>
<p>Tự làm ít nhất 30 phút. Kẹt mới đọc bậc 1, vẫn kẹt mới đọc tiếp.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<div class="callout ok"><ul>
<li>Tách hai loại phát hiện. <strong>ERROR</strong>: tờ giấy viết sai (thiếu ô, sai chữ). <strong>RISK</strong>: tờ giấy viết đúng nhưng hệ thống yếu (chưa phục hồi thử). Rủi ro không làm bộ soát fail, nếu không người ta sẽ nói dối để được xanh.</li>
<li>Đối chiếu hai chiều là hai phép "trừ tập hợp".</li>
<li>Nghĩ xem mất máy thì cần những gì mà <code>quan-sat.yml</code> không thấy được: nhà cung cấp máy, bản ghi DNS, luật tường lửa.</li>
</ul></div>
<h4>Bậc 2 — công cụ</h4>
<div class="callout ok"><ul>
<li>Khai hai mảng giá trị hợp lệ cho <code>group</code> và <code>source</code>, kiểm bằng <code>includes</code>.</li>
<li>Gom mọi <code>id</code> vào một <code>Set</code> ở vòng lặp đầu, rồi vòng lặp thứ hai mới kiểm <code>depends_on</code>.</li>
<li>Với <code>check</code>: dùng <em>danh sách cho phép</em> (allow list — chỉ nhận lệnh đã liệt kê), đừng dùng danh sách cấm. Bạn không liệt kê hết được lệnh nguy hiểm.</li>
<li>Trong Terraform: <code>yamldecode(file(…))</code> đọc YAML, biểu thức <code>for</code> đổi danh sách thành bảng theo <code>id</code>, <code>for_each</code> tạo một tài nguyên cho mỗi dòng.</li>
</ul></div>
<h4>Bậc 3 — gần lời giải</h4>
<div class="callout ok"><ul>
<li><code>covered = new Set(items.flatMap((i) =&gt; i.covers ?? []))</code>. Chiều một: lọc <code>observed</code> lấy thứ không có trong <code>covered</code>. Chiều hai: ngược lại.</li>
<li>Ngày trong YAML: viết không ngoặc kép thì js-yaml trả về đối tượng <code>Date</code>, có ngoặc kép thì trả về chuỗi. Bộ soát phải nhận được cả hai.</li>
<li>Chặn trường <code>value</code>: <code>'value' in item</code> trong JavaScript, <code>precondition</code> (điều kiện phải đúng trước khi lập kế hoạch cho tài nguyên) trong Terraform.</li>
<li>Khối <code>check</code> chỉ cảnh báo, hợp với RISK. <code>precondition</code> chặn plan, hợp với ERROR.</li>
</ul></div>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Bảng đủ: ≥ 12 mục, đủ bảy nhóm; mục data ghi nơi cất bản sao lưu và cách lấy lại</td><td>Đếm và đọc trong <code>kiem-ke.yml</code></td><td>2</td></tr>
<tr><td><code>source</code> trung thực, mỗi mục có <code>check</code> chỉ đọc</td><td>Người chấm chọn 3 mục, hỏi "xem ở đâu?"</td><td>2</td></tr>
<tr><td>Không có giá trị bí mật nào</td><td>Đọc cả tệp và lịch sử Git</td><td>1</td></tr>
<tr><td><code>soat.mjs</code> bắt được đủ sáu loại lỗi của bản nháp (danh sách ở yêu cầu 4)</td><td>Chạy trên <code>kiem-ke-nhap.yml</code>, thoát mã 1</td><td>2</td></tr>
<tr><td>So hai chiều, mọi chênh lệch được ghi vào bảng hoặc giải thích</td><td>Chạy <code>so-sanh.mjs</code></td><td>1</td></tr>
<tr><td>Plan lần hai không đổi; giải thích được <code>~</code> và xoá + tạo</td><td>Xem output, hỏi miệng</td><td>1</td></tr>
<tr><td>Ba rủi ro lớn nhất có lý do</td><td>Đọc <code>KIEM-KE.md</code></td><td>1</td></tr>
</tbody></table>
<p>Từ 8 điểm trở lên là đạt. Lộ một giá trị bí mật thật trong repo thì làm lại, bất kể tổng điểm.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Thứ tự dựng lại.</strong> Từ <code>depends_on</code>, in ra thứ tự phải dựng: mục không cần ai đứng đầu. Nếu hai mục cần lẫn nhau thì báo lỗi vòng phụ thuộc.</li>
<li><strong>Phục hồi thử bị cũ.</strong> <code>restore_tested</code> cũ hơn 90 ngày (con số bạn tự chọn) thì in RISK. Truyền "ngày hôm nay" vào bằng tham số để chạy lại vẫn ra cùng kết quả.</li>
<li><strong>Đổi tên mà không xoá.</strong> Làm cho việc đổi <code>id</code> không còn ra "xoá và tạo". Đáp án ở cuối phần lời giải.</li>
</ul>

<h3>🛠 Mốc dự án 0: bảng kiểm kê hạ tầng của đề tài bạn</h3>
<p>Mở repo đã có tệp <code>DE-TAI.md</code> từ bài mở đầu. Lần này không bịa nữa: kiểm kê thứ bạn <em>thật sự</em> đang có. Chưa có server thì kiểm kê máy ảo lab và môi trường chạy dự án trên laptop. Thứ chưa tồn tại thì không ghi vào bảng; ghi vào mục "dự định" trong <code>KIEM-KE.md</code>.</p>
<table><thead><tr><th>Đề tài</th><th>Mục dễ bị quên</th></tr></thead><tbody>
<tr><td>LabFlow (đề mặc định)</td><td>Nơi lưu dữ liệu IoT, khoá gọi trợ lý AI (chỉ ghi vị trí), việc chạy theo lịch</td></tr>
<tr><td>Web đồ án nhóm SWP391</td><td>Tên miền đứng tên ai, ai trong nhóm giữ tài khoản máy</td></tr>
<tr><td>Blog / portfolio</td><td>Bucket (ngăn chứa tệp) ảnh, bản ghi DNS, chứng chỉ TLS (chứng thư cho HTTPS)</td></tr>
<tr><td>API Node.js có dev và prod</td><td>Biến môi trường khác nhau giữa hai nơi, migration (thay đổi cấu trúc CSDL)</td></tr>
<tr><td>Dịch vụ Spring Boot sau nginx</td><td>Bản JDK, tệp unit của systemd, luật tường lửa</td></tr>
<tr><td>Phòng lab tại nhà</td><td>Địa chỉ IP gán tay trên router, khoá SSH nào vào máy nào</td></tr>
<tr><td>Tự chọn</td><td>Ít nhất một máy, một tên, một chỗ lưu dữ liệu, một cách sao lưu</td></tr>
</tbody></table>
<p>Máy của bạn có thể cần lệnh kiểm chưa nằm trong <code>READ_ONLY</code> của lời giải. Thêm nó vào danh sách, nhưng chỉ sau khi đọc tài liệu và chắc lệnh đó không sửa gì.</p>
<p><strong>Nộp</strong> trong thư mục <code>moc-0/</code> của repo dự án:</p>
<ol>
<li><code>kiem-ke.yml</code> và <code>soat.mjs</code> (kèm <code>package.json</code>).</li>
<li>Với <em>mỗi</em> mục data: <code>backup_at</code> và <code>backup_fetch</code> trong bảng. Đích đến là một bản sao nằm ngoài máy (máy khác, kho lưu tệp trên cloud, ổ cứng rời). Ghi vị trí, không ghi khoá truy cập. Bản dump chứa dữ liệu người dùng, nên nơi cất cũng phải giới hạn người đọc.</li>
<li><code>KIEM-KE.md</code>: ba rủi ro lớn nhất; thứ chưa chắc; thứ <em>cố ý không</em> đưa vào code và vì sao.</li>
<li>Kết quả của một mục bạn đã thật sự chạy lệnh <code>check</code> (che địa chỉ, tên máy trước khi dán).</li>
</ol>
<div class="callout ok"><p><strong>🎯 Đạt khi:</strong> <code>node soat.mjs kiem-ke.yml</code> thoát mã 0; bảng có ít nhất 12 mục; mỗi mục <code>source: head</code> có một dòng trong <code>KIEM-KE.md</code> nói sẽ ghi nó xuống thế nào; <code>git log -p</code> không chứa giá trị bí mật nào; mỗi mục data có <code>backup_at: "off-server: …"</code> và bạn đã lấy được một bản về theo đúng <code>backup_fetch</code>, hoặc <code>KIEM-KE.md</code> ghi rõ vì sao chưa có và khi nào sẽ làm. Xong thì gắn tag <code>moc-0</code>.</p></div>
<p>Mốc 1 sẽ dùng lại đúng bảng này để chia việc nào là cấp phát (tạo ra tài nguyên), việc nào là cấu hình (chỉnh bên trong tài nguyên). Hôm nay chưa cần chia.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Trước khi đưa một hệ thống dựng tay vào code, đội thường làm đúng việc này, dưới tên "khảo sát hiện trạng" hay "tài liệu bàn giao". Nơi lớn có thể giữ danh sách tài sản trong một CMDB (cơ sở dữ liệu quản lý cấu hình). Ở dự án outsourcing (làm phần mềm cho khách), intern DevOps tuần đầu có thể được giao một phần của nó:</p>
<ul>
<li>Xin quyền <strong>chỉ đọc</strong> và hỏi rõ được chạy lệnh nào, trên máy nào. Khảo sát máy khách hàng khi chưa được phép là vi phạm, dù lệnh chỉ đọc.</li>
<li>Bảng nằm trong Git, sửa qua pull request (đề nghị gộp mã) để người biết hệ thống soát.</li>
<li>Bí mật ghi vị trí và người chịu trách nhiệm, không ghi giá trị.</li>
<li>Không "tiện tay sửa" trong lúc khảo sát. Thấy chỗ sai thì ghi lại và báo.</li>
<li>Sau đó mới tới import (nhận quản tài nguyên đã có) ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>, với state (sổ ghi Terraform đang quản gì) để ở xa, có khoá.</li>
</ul>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com đã có vài thứ được viết thành code: script deploy, kiểm tra sau deploy, job dọn đĩa theo lịch. Nhưng bí mật nằm trong <code>.env</code> trên VPS, và script deploy từng không bao giờ đưa thay đổi nginx lên, vì tệp cấu hình nằm ngoài ảnh Docker. Một bảng kiểm kê có cột "thay đổi này lên máy bằng đường nào?" là cách rẻ để lộ ra loại lỗ hổng đó, trước cả khi cài Terraform.</p>
<p>Một bài tập chạy một tuần, không dữ liệu cần giữ, thì vài dòng README là đủ; đừng viết bộ soát cho nó. Bảng YAML có máy soát đáng công khi mất máy là mất người dùng, hoặc khi người thứ hai phải dựng được mà không hỏi bạn. Khi hạ tầng đã nằm trong code, phần lớn mục của bảng được chính code thay thế; đừng giữ hai nguồn sự thật mãi.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Nhận một server dựng tay, em bắt đầu từ đâu?"</strong><br>Trả lời mẫu: "Xin phạm vi và quyền chỉ đọc, kiểm kê: máy, tên miền, cổng, gói, tệp cấu hình, dữ liệu, bí mật, việc theo lịch. Chưa sửa gì."<br>Đào sâu: "Vì sao chưa viết Terraform ngay?" — chưa biết có gì thì code sẽ thiếu, và tạo mới đè lên thứ đang chạy là rủi ro.<br>Lỗi hay gặp: trả lời ngay "em chạy terraform apply".</p>
<p><strong>2. (Intern → 1 năm) "Làm sao biết bảng kiểm kê đã đủ?"</strong><br>Trả lời mẫu: "Không chứng minh được là đủ. Em đối chiếu hai chiều với kết quả khảo sát, hỏi người từng vận hành, và phép thử cuối là dựng lại trên máy mới."<br>Đào sâu: "Khảo sát trên máy bỏ sót gì?" — thứ nằm ngoài máy: DNS, luật tường lửa của nhà cung cấp, tài khoản dịch vụ, ngày hết hạn tên miền.<br>Lỗi hay gặp: nói "em chạy một lệnh là ra hết".</p>
<p><strong>3. (1–2 năm) "Plan của Terraform báo No changes. Hạ tầng có đúng không?"</strong><br>Trả lời mẫu: "Chỉ đúng với những tài nguyên Terraform quản và đọc lại được qua provider (bộ nối tới dịch vụ). Thứ ngoài state thì nó không nhìn."<br>Đào sâu: "Vậy kiểm bằng gì?" — kiểm trực tiếp dịch vụ, smoke test (vài phép thử nhanh), đối chiếu danh sách tài sản.<br>Lỗi hay gặp: tin câu "matches the configuration" là đã soát cả máy.</p>
<p><strong>4. (3 năm trở lên) "Đưa phần nào vào code trước?"</strong><br>Trả lời mẫu: "Xếp theo thiệt hại khi mất và tần suất thay đổi. Dữ liệu chưa phục hồi thử thì xử lý trước, kể cả khi chưa phải việc của Terraform."<br>Đào sâu: "Vì sao không làm một lần cho hết?" — mỗi lần đưa vào quản lý là một lần có thể phá thứ đang chạy; làm từng phần nhỏ, plan dễ đọc.<br>Lỗi hay gặp: chọn thứ dễ viết nhất thay vì thứ đau nhất khi mất.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>Bộ soát</h4>
<pre><code class="language-javascript">// Bộ soát tham khảo. ERROR = bảng viết sai. RISK = bảng nói thật, server còn yếu.
import fs from 'node:fs';
import yaml from 'js-yaml';

const GROUPS = ['dns', 'machine', 'package', 'config', 'data', 'secret', 'schedule'];
const SOURCES = ['repo', 'server', 'head'];
// Danh sách cho phép: lệnh chỉ đọc. "dashboard: ..." nghĩa là: xem trên trang web.
const READ_ONLY = [
  'dig ', 'apt-mark showmanual', 'sudo nginx -T', 'sudo sshd -T', 'sudo ufw status',
  'docker --version', 'docker ps', 'docker volume ls', 'crontab -l', 'sudo crontab -l', 'stat ', 'ls ', 'dashboard: ',
];

const file = process.argv[2] ?? 'kiem-ke.yml';
const { items } = yaml.load(fs.readFileSync(file, 'utf8'));
const errors = [];
const risks = [];
const ids = new Set();

for (const item of items) {
  const name = item.id ?? '(no id)';
  for (const field of ['id', 'group', 'what', 'source', 'check']) {
    if (!item[field]) errors.push(&#96;&#36;{name}: missing "&#36;{field}"&#96;);
  }
  if (ids.has(item.id)) errors.push(&#96;&#36;{name}: duplicate id&#96;);
  ids.add(item.id);
  if (item.group &amp;&amp; !GROUPS.includes(item.group)) errors.push(&#96;&#36;{name}: unknown group "&#36;{item.group}"&#96;);
  if (item.source &amp;&amp; !SOURCES.includes(item.source)) errors.push(&#96;&#36;{name}: unknown source "&#36;{item.source}"&#96;);
  if ('value' in item) errors.push(&#96;&#36;{name}: has a "value" field (never store a secret here)&#96;);
  const check = item.check ?? '';
  const readOnly = READ_ONLY.some((start) =&gt; check.startsWith(start)) &amp;&amp; !/[;&amp;|&lt;&gt;&#96;$]/.test(check);
  if (check &amp;&amp; !readOnly) errors.push(&#96;&#36;{name}: check is not on the read-only list&#96;);
  if (item.group === 'data') {
    const absent = ['restore_tested', 'backup_at', 'backup_fetch'].filter((f) =&gt; !item[f]);
    if (absent.length) errors.push(&#96;&#36;{name}: data needs "&#36;{absent.join('", "')}"&#96;);
    // Ngày không ngoặc kép đọc ra là đối tượng Date, có ngoặc kép là chuỗi.
    const raw = item.restore_tested;
    const tested = raw instanceof Date ? raw.toISOString().slice(0, 10) : raw;
    if (tested === 'never') risks.push(&#96;&#36;{name}: backup never restored&#96;);
    else if (tested &amp;&amp; !/^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(tested)) errors.push(&#96;&#36;{name}: "restore_tested" must be YYYY-MM-DD or never&#96;);
    const where = String(item.backup_at ?? '');
    if (where === 'none') risks.push(&#96;&#36;{name}: there is no backup&#96;);
    else if (where.startsWith('same-server: ')) risks.push(&#96;&#36;{name}: backup copy is on the same server&#96;);
    else if (where &amp;&amp; !where.startsWith('off-server: ')) errors.push(&#96;&#36;{name}: "backup_at" must be none, "same-server: ..." or "off-server: ..."&#96;);
  }
  if (item.source === 'head') risks.push(&#96;&#36;{name}: exists only in someone's memory&#96;);
}

for (const item of items) {
  for (const dep of item.depends_on ?? []) {
    if (!ids.has(dep)) errors.push(&#96;&#36;{item.id}: depends_on "&#36;{dep}" which is not in the sheet&#96;);
  }
}

for (const line of errors) console.log(&#96;ERROR &#36;{line}&#96;);
for (const line of risks) console.log(&#96;RISK  &#36;{line}&#96;);
const inRepo = items.filter((i) =&gt; i.source === 'repo').length;
console.log(&#96;&#36;{file}: &#36;{items.length} items, &#36;{errors.length} errors, &#36;{risks.length} risks, &#36;{inRepo} in repo&#96;);
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>Chạy trên bản nháp, nó bắt sáu lỗi và hai rủi ro:</p>
<div class="out">$ node soat.mjs kiem-ke-nhap.yml
ERROR vm: missing "check"
ERROR nginx-site: unknown source "sever"
ERROR compose: check is not on the read-only list
ERROR pg-data: data needs "restore_tested", "backup_at", "backup_fetch"
ERROR db-password: has a "value" field (never store a secret here)
ERROR nginx-site: depends_on "tls-cert" which is not in the sheet
RISK  vm: exists only in someone's memory
RISK  ssh-login: exists only in someone's memory
kiem-ke-nhap.yml: 8 items, 6 errors, 2 risks, 1 in repo
[exit 1]</div>
<table><thead><tr><th>Dòng in ra</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>missing "check"</code></td><td>Thiếu lệnh để xem mục đó</td></tr>
<tr><td><code>unknown source "sever"</code></td><td>Gõ sai chữ <code>server</code></td></tr>
<tr><td><code>not on the read-only list</code></td><td>"Lệnh kiểm" thật ra tắt rồi bật lại dịch vụ</td></tr>
<tr><td><code>data needs "restore_tested", …</code></td><td>Dữ liệu mà không nói đã phục hồi thử chưa, bản sao lưu ở đâu, lấy lại thế nào</td></tr>
<tr><td><code>has a "value" field</code></td><td>Giá trị bí mật nằm trong bảng</td></tr>
<tr><td><code>depends_on "tls-cert" …</code></td><td>Cần một thứ chưa ai ghi: chứng chỉ TLS</td></tr>
<tr><td><code>exists only in someone's memory</code></td><td>Rủi ro: chỉ nằm trong đầu</td></tr>
</tbody></table>
<p>Lỗi <code>compose</code> đáng sợ nhất: ai đó chạy mọi lệnh trong cột <code>check</code> để "khảo sát" sẽ tắt cả cụm, gồm cơ sở dữ liệu, rồi bật lại: người dùng bị gián đoạn chỉ vì một lần "xem thử". Giới hạn của bộ soát: danh sách cho phép chỉ so phần đầu chuỗi và chặn vài ký tự shell, nó không hiểu lệnh. Vẫn phải có người đọc.</p>

<h4>Bảng đã sửa</h4>
<pre><code class="language-yaml"># Kiểm kê cùng server sau khi khảo sát. Ghi bí mật NẰM Ở ĐÂU, không ghi giá trị.
items:
  - id: dns-api
    group: dns
    what: A record api -&gt; server
    source: server
    check: "dig +short api.sancau.example"
    depends_on: [vm]
  - id: vm
    group: machine
    what: Ubuntu server, 2 vCPU
    source: head
    check: "dashboard: provider server page"
  - id: pkg-nginx
    group: package
    what: nginx from apt
    source: server
    check: "apt-mark showmanual"
    covers: ["port:80", "port:443", "pkg:nginx"]
    depends_on: [vm]
  - id: pkg-docker
    group: package
    what: docker and compose plugin from apt
    source: server
    check: "docker --version"
    covers: ["pkg:docker.io", "pkg:docker-compose-v2"]
    depends_on: [vm]
  - id: tls-cert
    group: secret
    what: TLS certificate and key under /etc/ssl/sancau
    source: server
    check: "ls -l /etc/ssl/sancau"
    depends_on: [vm]
  - id: nginx-site
    group: config
    what: reverse proxy file for the API
    source: server
    check: "sudo nginx -T"
    covers: ["file:/etc/nginx/sites-enabled/sancau"]
    depends_on: [pkg-nginx, tls-cert]
  - id: compose
    group: config
    what: compose.yaml (api + postgres + redis)
    source: repo
    check: "docker ps"
    covers: ["port:3000", "port:6379"]
    depends_on: [pkg-docker, db-password]
  - id: pg-data
    group: data
    what: PostgreSQL volume with bookings
    source: server
    check: "docker volume ls"
    covers: ["volume:sancau_pgdata", "port:5432"]
    restore_tested: never
    backup_at: "same-server: /var/backups/sancau"
    backup_fetch: "scp the newest dump from the server; impossible once the server is lost"
    depends_on: [compose]
  - id: db-password
    group: secret
    what: database password, in /opt/sancau/.env
    source: server
    check: "stat /opt/sancau/.env"
    depends_on: [vm]
  - id: ssh-login
    group: config
    what: key-only SSH login
    source: head
    check: "sudo sshd -T"
    covers: ["port:22", "file:/etc/ssh/sshd_config.d/70-sancau.conf"]
    depends_on: [vm]
  - id: firewall
    group: config
    what: ufw rules
    source: head
    check: "sudo ufw status"
    depends_on: [vm]
  - id: backup-cron
    group: schedule
    what: nightly pg_dump from cron
    source: server
    check: "crontab -l"
    covers: ["cron:pg-backup"]
    depends_on: [pg-data]</code></pre>
<div class="out">$ node soat.mjs kiem-ke.yml
RISK  vm: exists only in someone's memory
RISK  pg-data: backup never restored
RISK  pg-data: backup copy is on the same server
RISK  ssh-login: exists only in someone's memory
RISK  firewall: exists only in someone's memory
kiem-ke.yml: 12 items, 0 errors, 5 risks, 1 in repo</div>
<p><code>0 errors, 5 risks</code> là kết quả tốt: bảng viết đúng và nói thật là hệ thống còn năm điểm yếu. Nặng nhất: bản <code>pg_dump</code> của server mẫu nằm ngay trên server đó, nên mất máy là mất cả dữ liệu lẫn bản sao lưu. Chỉ 1 trên 12 mục có <code>source: repo</code>. Phụ thuộc đọc thành chuỗi dựng lại:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">vm</div><div class="lz-nsub">Không cần mục nào. Đang chỉ nằm trong đầu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ssh-login, firewall, dns-api, pkg-nginx, pkg-docker, tls-cert, db-password</div><div class="lz-nsub">Cả bảy chỉ cần vm. Nên làm ssh-login và firewall trước để máy không hở trong lúc cài; trỏ dns-api sang máy mới sau cùng, khi đã thử xong. (depends_on không ghi hai lời khuyên này.)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">nginx-site, compose</div><div class="lz-nsub">nginx-site cần gói nginx và chứng chỉ; compose cần Docker và mật khẩu CSDL.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">pg-data</div><div class="lz-nsub">Cần compose chạy, rồi lấy bản sao lưu từ nơi cất ngoài máy về và nạp vào. Không có bản ngoài máy thì chuỗi đứt ở đây.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">backup-cron</div><div class="lz-nsub">Bật sao lưu khi đã có dữ liệu, và chép bản dump ra ngoài máy. Quên bước này thì lần sau không còn gì để phục hồi.</div></div></div>
</div>
<p>Ghi chú cho mục <code>dns-api</code>: nếu bản ghi đang bật proxy của Cloudflare, <code>dig</code> trả địa chỉ của Cloudflare chứ không phải địa chỉ máy. Khi đó phải xem giá trị bản ghi trên dashboard.</p>

<h4>So sánh hai chiều</h4>
<pre><code class="language-javascript">// So bảng kiểm kê với khảo sát, theo cả hai chiều.
import fs from 'node:fs';
import yaml from 'js-yaml';

const [sheet = 'kiem-ke.yml', survey = 'quan-sat.yml'] = process.argv.slice(2);
const { items } = yaml.load(fs.readFileSync(sheet, 'utf8'));
const { observed } = yaml.load(fs.readFileSync(survey, 'utf8'));

const covered = new Set(items.flatMap((item) =&gt; item.covers ?? []));
const seen = new Set(observed);
const unknown = observed.filter((thing) =&gt; !covered.has(thing));
const missing = [...covered].filter((thing) =&gt; !seen.has(thing));

console.log('PRACTICE DATA (invented survey, no real server was contacted)');
for (const thing of unknown) console.log(&#96;ON SERVER, NOT IN SHEET  &#36;{thing}&#96;);
for (const thing of missing) console.log(&#96;IN SHEET, NOT ON SERVER  &#36;{thing}&#96;);
console.log(&#96;&#36;{sheet}: &#36;{unknown.length} unrecorded, &#36;{missing.length} not found&#96;);
process.exitCode = unknown.length || missing.length ? 1 : 0;</code></pre>
<p>Bản nháp bỏ sót bảy thứ đang có trên máy:</p>
<div class="out">$ node so-sanh.mjs kiem-ke-nhap.yml
PRACTICE DATA (invented survey, no real server was contacted)
ON SERVER, NOT IN SHEET  port:6379
ON SERVER, NOT IN SHEET  pkg:docker-compose-v2
ON SERVER, NOT IN SHEET  file:/etc/nginx/sites-enabled/sancau
ON SERVER, NOT IN SHEET  file:/etc/ssh/sshd_config.d/50-cloud-init.conf
ON SERVER, NOT IN SHEET  file:/etc/ssh/sshd_config.d/70-sancau.conf
ON SERVER, NOT IN SHEET  cron:pg-backup
ON SERVER, NOT IN SHEET  cron:disk-cleanup
kiem-ke-nhap.yml: 7 unrecorded, 0 not found
[exit 1]</div>
<p>Bảng 12 mục đã khá hơn, nhưng vẫn còn hai:</p>
<div class="out">$ node so-sanh.mjs kiem-ke.yml
PRACTICE DATA (invented survey, no real server was contacted)
ON SERVER, NOT IN SHEET  file:/etc/ssh/sshd_config.d/50-cloud-init.conf
ON SERVER, NOT IN SHEET  cron:disk-cleanup
kiem-ke.yml: 2 unrecorded, 0 not found
[exit 1]</div>
<p>Hai thứ này đúng kiểu "không ai nhớ": tệp SSH do cloud-init (chương trình khởi tạo máy lần đầu) viết ra, và lịch dọn đĩa. Tệp <code>50-…</code> được đọc trước <code>70-…</code>; nếu nó bật đăng nhập bằng mật khẩu thì mục <code>ssh-login</code> trong bảng đang nói sai. Chép <code>kiem-ke.yml</code> thành <code>kiem-ke-cuoi.yml</code> (<code>cp kiem-ke.yml kiem-ke-cuoi.yml</code>), rồi thêm đoạn sau vào cuối <em>bản chép</em>, giữ nguyên thụt lề:</p>
<pre><code class="language-yaml">  - id: ssh-cloud-init
    group: config
    what: SSH drop-in written by cloud-init
    source: server
    check: "ls -l /etc/ssh/sshd_config.d"
    covers: ["file:/etc/ssh/sshd_config.d/50-cloud-init.conf"]
    depends_on: [vm]
  - id: disk-cleanup
    group: schedule
    what: weekly image cleanup in cron
    source: server
    check: "ls -l /etc/cron.d"
    covers: ["cron:disk-cleanup"]
    depends_on: [pkg-docker]</code></pre>
<p>Chạy bộ soát và phép so sánh trên bản 14 mục:</p>
<div class="out">$ node soat.mjs kiem-ke-cuoi.yml
RISK  vm: exists only in someone's memory
RISK  pg-data: backup never restored
RISK  pg-data: backup copy is on the same server
RISK  ssh-login: exists only in someone's memory
RISK  firewall: exists only in someone's memory
kiem-ke-cuoi.yml: 14 items, 0 errors, 5 risks, 1 in repo
$ node so-sanh.mjs kiem-ke-cuoi.yml
PRACTICE DATA (invented survey, no real server was contacted)
kiem-ke-cuoi.yml: 0 unrecorded, 0 not found</div>
<p><code>0 unrecorded</code> chỉ nói bảng khớp với <em>bản khảo sát</em>. DNS, tài khoản nhà cung cấp, tường lửa phía ngoài không nằm trong khảo sát, nên không phép so nào ở đây nhìn tới chúng.</p>

<h4>Nạp bảng vào Terraform</h4>
<p>Nhắc lại: <code>terraform_data</code> là tài nguyên dựng sẵn, chỉ ghi giá trị vào state, không tạo gì bên ngoài. Ở đây mỗi mục của bảng thành một dòng trong sổ. Lưu thành <code>main.tf</code> cạnh <code>kiem-ke.yml</code>:</p>
<pre><code class="language-text"># Chỉ để tập: terraform_data ghi bảng vào state. Nó không hề nhìn server nào.
terraform {
  required_version = "&gt;= 1.5.0"
}

variable "sheet" {
  type    = string
  default = "kiem-ke.yml"
}

locals {
  rows  = yamldecode(file("&#36;{path.module}/&#36;{var.sheet}")).items
  items = { for row in local.rows : row.id =&gt; row }
}

resource "terraform_data" "item" {
  for_each = local.items

  input = {
    group  = each.value.group
    source = each.value.source
    what   = each.value.what
  }

  lifecycle {
    precondition {
      condition     = !contains(keys(each.value), "value")
      error_message = "Item &#36;{each.key} has a &#92;"value&#92;" field. Record where a secret lives, never its value."
    }
  }
}

check "data_restore_tested" {
  # yamldecode đổi ngày không ngoặc kép thành "YYYY-MM-DDT00:00:00Z": nhận cả hai dạng.
  assert {
    condition = alltrue([
      for row in local.rows : can(regex("^[0-9]{4}-[0-9]{2}-[0-9]{2}(T00:00:00Z)?$", row.restore_tested))
      if row.group == "data"
    ])
    error_message = "Some data item has no dated restore test."
  }
}

output "not_in_repo" {
  value = sort([for id, row in local.items : id if row.source != "repo"])
}</code></pre>
<div class="out">$ terraform fmt -check -diff main.tf
fmt: done</div>
<pre><code class="language-bash">terraform init
terraform validate
terraform apply     # đọc plan, rồi mới gõ yes
terraform plan
terraform state list</code></pre>
<p>Script soạn bài dùng <code>-auto-approve</code> để khỏi gõ yes. Trích output lần apply (12 mục, ở đây giữ một mục):</p>
<div class="out">  # terraform_data.item["backup-cron"] will be created
  + resource "terraform_data" "item" {
      + id     = (known after apply)
      + input  = {
          + group  = "schedule"
          + source = "server"
          + what   = "nightly pg_dump from cron"
        }
      + output = (known after apply)
…
Plan: 12 to add, 0 to change, 0 to destroy.
…
Warning: Check block assertion failed
…
Some data item has no dated restore test.

Apply complete! Resources: 12 added, 0 changed, 0 destroyed.</div>
<p>Cảnh báo là đúng ý: <code>pg-data</code> đang ghi <code>never</code>. Apply vẫn xong, vì <code>check</code> chỉ nhắc. Plan lần hai:</p>
<div class="out">No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<div class="out">$ terraform state list
terraform_data.item["backup-cron"]
terraform_data.item["compose"]
terraform_data.item["db-password"]
terraform_data.item["dns-api"]
terraform_data.item["firewall"]
terraform_data.item["nginx-site"]
terraform_data.item["pg-data"]
terraform_data.item["pkg-docker"]
terraform_data.item["pkg-nginx"]
terraform_data.item["ssh-login"]
terraform_data.item["tls-cert"]
terraform_data.item["vm"]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc "your real infrastructure … no differences" thành "server đã được kiểm".</strong> Đó là câu in sẵn của Terraform. Ở đây không có hạ tầng thật nào: nó chỉ so tệp YAML với sổ state. Bạn tắt hẳn server, câu đó vẫn y nguyên. Muốn biết server ra sao thì phải khảo sát server.</p></div>

<h4>Năm thí nghiệm, mỗi lần đổi một chỗ</h4>
<p>Mỗi thí nghiệm bắt đầu lại từ <code>kiem-ke.yml</code> gốc. Chỉ chạy <code>plan</code>, không apply, rồi hoàn tác chỗ sửa.</p>
<p><strong>(1)</strong> Đổi <code>source</code> của <code>firewall</code> từ <code>head</code> thành <code>repo</code>:</p>
<div class="out">  # terraform_data.item["firewall"] will be updated in-place
  ~ resource "terraform_data" "item" {
        id     = "932e7943-63cd-9156-c466-2183f23efccf"
      ~ input  = {
          ~ source = "head" -&gt; "repo"
            # (2 unchanged attributes hidden)
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p><code>~</code> là sửa tại chỗ: <code>id</code> giữ nguyên.</p>
<p><strong>(2)</strong> Đổi <code>id</code> từ <code>firewall</code> thành <code>ufw</code>, nội dung y nguyên:</p>
<div class="out">  # terraform_data.item["firewall"] will be destroyed
  # (because key ["firewall"] is not in for_each map)
…
  # terraform_data.item["ufw"] will be created
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Với <code>for_each</code>, khoá (<code>id</code>) là danh tính. Đổi khoá thì Terraform thấy "một thứ biến mất, một thứ mới". Với tài nguyên thật, đó có thể là xoá một bucket rồi tạo bucket rỗng.</p>
<p><strong>(3)</strong> Thêm dòng <code>value: "mat-khau-gia-123"</code> vào mục <code>db-password</code>:</p>
<div class="out">Error: Resource precondition failed

  on main.tf line 27, in resource "terraform_data" "item":
  27:       condition     = !contains(keys(each.value), "value")
    ├────────────────
    │ each.value is object with 7 attributes

Item db-password has a "value" field. Record where a secret lives, never its
value.
[exit 1]</div>
<p><strong>(4)</strong> Đổi <code>id</code> của <code>firewall</code> thành <code>vm</code>, trùng một mục khác:</p>
<div class="out">Error: Duplicate object key

  on main.tf line 13, in locals:
  13:   items = { for row in local.rows : row.id =&gt; row }
    ├────────────────
    │ row.id is "vm"

Two different items produced the key "vm" in this 'for' expression. If
duplicates are expected, use the ellipsis (...) after the value expression to
enable grouping by key.
[exit 1]</div>
<p><strong>(5)</strong> Sửa <code>restore_tested: never</code> thành <code>restore_tested: "2026-12-08"</code>:</p>
<div class="out">No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<p>Cảnh báo biến mất. Còn nếu quên ngoặc kép, viết <code>restore_tested: 2026-12-08</code>? YAML coi đó là kiểu <em>ngày</em> chứ không phải chuỗi, và <code>yamldecode</code> đổi nó thành chuỗi dài hơn:</p>
<div class="out">$ echo 'yamldecode("restore_tested: 2026-12-08")' | terraform console
{
  "restore_tested" = "2026-12-08T00:00:00Z"
}</div>
<p>Một regex kết thúc ngay sau phần ngày (<code>…[0-9]{2}&#36;</code>) sẽ không khớp, nên cảnh báo vẫn còn dù <code>soat.mjs</code> đã cho qua. Vì vậy regex trong <code>main.tf</code> nhận thêm đuôi <code>T00:00:00Z</code>. Plan với ngày không ngoặc kép cũng không còn cảnh báo nào, kể cả ở phía dưới đoạn trích:</p>
<div class="out">No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<p>Còn gõ nhầm <code>never</code> thành <code>nevr</code> thì bộ soát báo lỗi:</p>
<div class="out">ERROR pg-data: "restore_tested" must be YYYY-MM-DD or never</div>
<p>Không công cụ nào biết bạn có phục hồi thật hay không: gõ một ngày bịa là đủ tắt nó. Vì vậy ngày đó nên đi kèm biên bản diễn tập mà người khác đọc được.</p>
<p>Cuối cùng, nạp bản 14 mục bằng biến <code>sheet</code> (<code>terraform plan -var sheet=kiem-ke-cuoi.yml</code>):</p>
<div class="out">Plan: 2 to add, 0 to change, 0 to destroy.</div>

<h4>Thử thách "đổi tên mà không xoá"</h4>
<p>Khối <code>moved</code> báo cho Terraform rằng địa chỉ cũ và địa chỉ mới là cùng một thứ. Đổi <code>id</code> trong YAML thành <code>ufw</code>, rồi thêm tệp <code>moved.tf</code>:</p>
<pre><code class="language-text">moved {
  from = terraform_data.item["firewall"]
  to   = terraform_data.item["ufw"]
}</code></pre>
<div class="out">  # terraform_data.item["firewall"] has moved to terraform_data.item["ufw"]
…
Plan: 0 to add, 0 to change, 0 to destroy.</div>
<p>Không còn xoá hay tạo.</p>
<div class="callout warn"><p><strong>Chỉ plan, không apply; xong xoá <code>moved.tf</code> và đổi <code>id</code> về <code>firewall</code>.</strong> Nếu để sót <code>moved.tf</code> khi YAML đã về <code>firewall</code>, mọi lần plan sau đều dừng, kể cả ở phần Thực hành:</p></div>
<div class="out">Error: Moved object still exists

  on moved.tf line 1:
   1: moved {

This statement declares a move from terraform_data.item["firewall"], but that
resource instance is still declared at main.tf:17,14.

Change your configuration so that this instance will be declared as
terraform_data.item["ufw"] instead.
[exit 1]</div>
<p>Lý do: <code>moved</code> nói "địa chỉ <code>firewall</code> đã chuyển đi", trong khi bảng vẫn khai <code>firewall</code>. <code>moved</code> và việc sửa state được dạy kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</p>

<h4>Ba rủi ro lớn nhất của server mẫu</h4>
<ol>
<li><strong><code>pg-data</code>: bản sao lưu nằm trên chính server, và chưa phục hồi thử.</strong> Mất máy là mất lượt đặt sân cùng bản sao lưu; code không dựng lại được dữ liệu. Việc làm trước: chép bản dump ra ngoài máy (và cho việc đó chạy theo lịch), rồi lấy chính bản ngoài máy về, phục hồi vào máy ảo và đếm số dòng. Xong mới sửa <code>backup_at</code>, <code>backup_fetch</code>, <code>restore_tested</code>.</li>
<li><strong><code>ssh-login</code> chỉ nằm trong đầu, lại có tệp <code>50-cloud-init</code> chưa ai xem.</strong> Việc làm trước: chạy <code>sudo sshd -T</code>, ghi lại giá trị đang có hiệu lực.</li>
<li><strong><code>firewall</code> chỉ nằm trong đầu, trong khi khảo sát thấy cổng 5432 và 6379.</strong> Việc làm trước: kiểm hai cổng đó nghe trên địa chỉ nào và thử kết nối từ ngoài. Nếu vào được từ Internet thì đây là việc khẩn.</li>
</ol>
<p>Xếp hạng này là một cách lập luận, không phải đáp án duy nhất. Bạn xếp khác mà có lý do vẫn được điểm.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>soat.mjs</code> của bạn trên bản nháp. Với một luật bất kỳ, sửa dòng lỗi tương ứng và xem thông báo đó biến mất.</li>
<li>Thêm vào <code>kiem-ke.yml</code> (12 mục) mục thứ 13: ngày hết hạn tên miền. Tự chọn <code>group</code>, <code>source</code>, <code>check</code>, rồi chạy bộ soát.</li>
<li>Apply bảng, xoá mục vừa thêm, đoán dòng <code>Plan:</code> trước khi chạy <code>plan</code>.</li>
<li>Dọn: <code>terraform destroy</code>, đọc danh sách sắp xoá rồi mới gõ yes.</li>
</ol><p><strong>Đạt khi:</strong> bộ soát thoát 0 với mục mới; sau khi apply 13 mục, plan lần hai in <code>No changes.</code>; xoá mục vừa thêm thì plan in <code>Plan: 0 to add, 0 to change, 1 to destroy.</code></p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Inventory sheet (bảng kiểm kê)</span><span class="v">Danh sách mọi thứ hệ thống đang có. Khác với "inventory" của Ansible, là danh sách máy.</span></div>
<div class="kv"><span class="k">Survey (khảo sát)</span><span class="v">Dùng lệnh chỉ đọc để xem máy thật đang có gì.</span></div>
<div class="kv"><span class="k">Allow list (danh sách cho phép)</span><span class="v">Chỉ nhận thứ đã liệt kê, mọi thứ khác bị từ chối.</span></div>
<div class="kv"><span class="k">Precondition (điều kiện tiên quyết)</span><span class="v">Điều phải đúng, nếu sai thì Terraform dừng với lỗi.</span></div>
<div class="kv"><span class="k">check block (khối kiểm)</span><span class="v">Khẳng định chỉ sinh cảnh báo, không chặn plan hay apply.</span></div>
<div class="kv"><span class="k">moved block (khối đổi địa chỉ)</span><span class="v">Nói rằng tài nguyên được đổi tên trong code, đừng xoá và tạo.</span></div>
<div class="kv"><span class="k">CMDB (cơ sở dữ liệu quản lý cấu hình)</span><span class="v">Kho ghi tài sản và quan hệ giữa chúng ở tổ chức lớn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kiểm kê trước, viết code sau: thứ không ai ghi ra thì không công cụ nào dựng lại.</li>
<li>Mỗi mục cần nói lấy lại từ đâu (repo, server, trí nhớ); dữ liệu phải có bản sao lưu nằm ngoài máy và cách lấy về.</li>
<li>Ghi vị trí của bí mật, không ghi giá trị; kể cả lệnh "chỉ lấy tên biến" cũng phải thử trước.</li>
<li>Đối chiếu hai chiều tìm ra thứ bị quên, nhưng chỉ trong phạm vi bản khảo sát nhìn tới.</li>
<li>Với <code>for_each</code>, đổi khoá là xoá và tạo; đổi thuộc tính ở đây là <code>~</code>.</li>
<li>Bộ soát và plan xanh chỉ chứng minh điều chúng được viết để kiểm.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">Tài nguyên dựng sẵn dùng để nạp bảng kiểm kê vào state.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/functions/yamldecode" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">yamldecode</span><span class="lc-sub">Hàm đọc YAML thành giá trị Terraform, kèm bảng đổi kiểu.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Checks</span><span class="lc-sub">Khối check và vì sao nó chỉ cảnh báo.</span></span>
</a>
<a class="link-card" href="https://man.openbsd.org/sshd_config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">sshd_config(5)</span><span class="lc-sub">Quy tắc "giá trị đọc được đầu tiên" và Include.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/network/packet-filtering-firewalls/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Docker and firewalls</span><span class="lc-sub">Vì sao cổng container công bố không đi theo luật ufw.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem (31/01/2017)</span><span class="lc-sub">Nhiều cơ chế sao lưu không chạy như tưởng: lý do cần cột restore_tested.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — Chapter 0 quiz|||0.3 — Kiểm tra chương 0 (8 câu)",
      slug: "iac-0-3-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống của chương 0: đọc plan, tệp plan cũ, \"No changes\" mà tệp đã mất, chế độ chạy thử, check và validation, token hẹp, moved và rủi ro sao lưu.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Quiz</span>
<h2>Check that you can read what the tool says, and what it does not say</h2>
<p class="lead">Eight situations from the four lessons of Section 0, in lesson order. You have 12 minutes. Answer from memory first, then read every explanation, including the ones for questions you got right.</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen the matching lesson: questions 1–2 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-8-bat-dau-tai-day">Start here (1/2)</a>, questions 3–4 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-9-bat-dau-hoc-xong">Start here (2/2)</a>, questions 5–6 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1 Lab setup</a>, questions 7–8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-2-lab">0.2 Lab 0</a>. Then rerun the example in a practice folder, never on a real system.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can tell <code>~</code>, <code>-/+</code>, <code>-</code> and the final <code>Plan:</code> line apart, and say which ones can destroy data.</li>
<li>I can explain why a saved plan file exists, and what happens when the state changes after it was made.</li>
<li>I can explain why "No changes" does not prove that the system works.</li>
<li>I know what to look for and what to ask before running a preview command in a company repository.</li>
<li>I can say what <code>check</code>, <code>validation</code>, a narrow token and a preflight script each stop, and what they let through.</li>
<li>I can inventory a server, and say where each item would come from if the machine disappeared.</li>
</ul>
<h3>The thread of Section 0</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Know what you have</span><span class="lz-d">Inventory the hand-built system: machine, names, packages, config, data, secrets, schedules.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Practise away from production</span><span class="lz-d">A separate lab: its own VM, test zone, token, key and state.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Write it, then read the plan</span><span class="lz-d">The plan is the estimate before the builders start. Read it before saying yes.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Apply, then prove it</span><span class="lz-d">A green apply only covers what the tool did. Check the real service and the data.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the tool is green, so the system is fine".</strong> A green result only proves what the tool was told to check. For each result, ask two things: what did this command actually look at, and what is outside its view?</p></div>
<div class="callout warn"><p><strong>In a real project.</strong> As an intern you will often read someone else's code and plans before writing your own, so these questions are about reading and about knowing when to stop and ask. For cuongthai.com (one VPS, Compose, a deploy script) the same habit applies to the script: what does it not deploy, what is not backed up off the machine, which key can reach production?</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — plan</span><span class="lc-sub">Plan options, including saving a plan to a file and -replace.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Checks</span><span class="lc-sub">How a check block differs from conditions that stop a run.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Kiểm tra</span>
<h2>Xem bạn có đọc được điều công cụ nói, và cả điều nó không nói</h2>
<p class="lead">Tám tình huống lấy từ bốn bài của Mục 0, xếp theo thứ tự bài. Bạn có 12 phút. Hãy trả lời bằng trí nhớ trước, rồi đọc hết phần giải thích, kể cả câu đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài tương ứng: câu 1–2 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, câu 3–4 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-9-bat-dau-hoc-xong">Bắt đầu tại đây (2/2)</a>, câu 5–6 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">0.1 Dựng lab</a>, câu 7–8 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-2-lab">0.2 Lab 0</a>. Sau đó chạy lại ví dụ trong một thư mục tập, đừng bao giờ trên hệ thống thật.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi phân biệt được <code>~</code> (sửa tại chỗ), <code>-/+</code> (xoá rồi tạo lại), <code>-</code> (xoá) và dòng tổng <code>Plan:</code>, và nói được dấu nào có thể làm mất dữ liệu.</li>
<li>Tôi giải thích được vì sao cần tệp plan đã lưu (saved plan), và chuyện gì xảy ra khi state (sổ ghi Terraform đang quản gì) đổi sau lúc lập plan.</li>
<li>Tôi giải thích được vì sao câu "No changes" (không có gì thay đổi) chưa chứng minh hệ thống chạy tốt.</li>
<li>Tôi biết phải tìm gì và hỏi gì trước khi chạy một lệnh xem trước trong repo (kho mã) của công ty.</li>
<li>Tôi nói được <code>check</code> (khối kiểm), <code>validation</code> (kiểm tra hợp lệ), token (chuỗi cấp quyền) phạm vi hẹp và script preflight (kiểm trước khi chạy) mỗi thứ chặn gì, và cho lọt gì.</li>
<li>Tôi kiểm kê được một server, và nói được nếu máy biến mất thì lấy lại từng mục từ đâu.</li>
</ul>
<h3>Mạch của Mục 0</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Biết mình đang có gì</span><span class="lz-d">Kiểm kê hệ thống dựng tay: máy, tên miền, gói, cấu hình, dữ liệu, bí mật, việc chạy theo lịch.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tập ở chỗ tách khỏi production</span><span class="lz-d">Production là hệ thống thật. Lab có máy ảo, zone thử, token, khoá và state riêng.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Viết mã rồi đọc plan</span><span class="lz-d">Plan là bảng dự toán trước khi thợ làm. Đọc xong mới gõ yes.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Apply rồi chứng minh</span><span class="lz-d">Apply xanh chỉ nói về việc công cụ đã làm. Phải kiểm dịch vụ thật và dữ liệu.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "công cụ báo xanh nghĩa là hệ thống ổn".</strong> Kết quả xanh chỉ chứng minh đúng điều công cụ được dặn đi kiểm. Với mỗi kết quả, hãy tự hỏi hai điều: lệnh này thật sự đã nhìn vào đâu, và cái gì nằm ngoài tầm nhìn của nó?</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Intern thường phải đọc mã và plan của người khác trước khi tự viết, nên các câu này hỏi về cách đọc và về lúc phải dừng lại hỏi. Với cuongthai.com (một VPS, Docker Compose, một script deploy), thói quen đó áp cho chính script: nó không deploy thứ gì, dữ liệu nào chưa có bản sao ngoài máy, chìa khoá nào chạm được hệ thống thật?</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — plan</span><span class="lc-sub">Các tuỳ chọn của plan, gồm lưu plan ra tệp và -replace.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Checks</span><span class="lc-sub">Khối check khác gì các điều kiện làm dừng lần chạy.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A pull request carries this plan: \"terraform_data.web will be updated in-place\" (~), \"terraform_data.db must be replaced\" (-/+), and \"Plan: 1 to add, 1 to change, 1 to destroy.\" Suppose db stands for your database machine. What should the reviewer do?|||Một pull request (đề nghị gộp mã) đính kèm plan: \"terraform_data.web will be updated in-place\" (~), \"terraform_data.db must be replaced\" (-/+), và \"Plan: 1 to add, 1 to change, 1 to destroy.\" Giả sử db đóng vai máy cơ sở dữ liệu của bạn. Người review nên làm gì?",
            "options": [
              "Approve it: one added and one destroyed cancel out, so the database stays as it was|||Duyệt: thêm một và xoá một bù nhau, nên cơ sở dữ liệu vẫn y như cũ",
              "Approve it: -/+ is only a larger in-place update, so the id and the disk are both kept|||Duyệt: -/+ chỉ là một lần sửa tại chỗ lớn hơn, nên cả id lẫn đĩa được giữ",
              "Hold it: db will be destroyed and recreated; find what forces that and check the data|||Giữ lại: db sẽ bị xoá rồi tạo mới; tìm nguyên nhân và kiểm chuyện dữ liệu",
              "Hold it: web is the real risk, because ~ deletes a resource before changing its value|||Giữ lại: rủi ro thật nằm ở web, vì ~ xoá tài nguyên trước rồi mới đổi giá trị"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "-/+ means the object is destroyed and a replacement is created: the id changes. On a real database machine the data on it can be lost, so find the line that forces the replacement before approving. The tempting error is reading \"1 to add, 1 to destroy\" as no net change: the new object is a different one. ~ keeps the same object.|||-/+ nghĩa là đối tượng bị xoá và một cái thay thế được tạo: id đổi. Với máy cơ sở dữ liệu thật, dữ liệu trên đó có thể mất, nên phải tìm dòng gây thay thế rồi mới tính chuyện duyệt. Cái bẫy hấp dẫn là đọc \"1 to add, 1 to destroy\" thành \"không đổi gì\": thứ mới là một đối tượng khác. Còn ~ thì giữ nguyên đối tượng."
          },
          {
            "question": "CI saved the plan under review with \"terraform plan -out=tfplan\". Before approval, a colleague applied another change to the same state. CI now runs \"terraform apply tfplan\". What happens?|||CI (hệ thống chạy tự động) đã lưu bản plan đang review bằng \"terraform plan -out=tfplan\". Trước khi được duyệt, một đồng nghiệp apply một thay đổi khác vào cùng state. Giờ CI chạy \"terraform apply tfplan\". Chuyện gì xảy ra?",
            "options": [
              "It fails with \"Saved plan is stale\"; make a new plan and have that one reviewed|||Nó báo lỗi \"Saved plan is stale\"; phải lập plan mới và cho review lại bản đó",
              "It silently builds a fresh plan from the current code and applies the fresh one|||Nó âm thầm lập một plan mới từ mã hiện tại rồi áp dụng luôn bản mới đó",
              "It applies the old file anyway and overwrites the change made by the colleague|||Nó cứ áp dụng tệp cũ và ghi đè lên thay đổi mà đồng nghiệp vừa làm",
              "It merges the two sets of changes, then asks someone to type yes to confirm|||Nó tự trộn hai nhóm thay đổi, rồi hỏi một người gõ yes để xác nhận"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A saved plan is tied to the state it was made from, so a changed state makes it stale and apply stops. Building a fresh plan is what plain \"terraform apply\" (no file) does, which is why CI passes the file. Limit: this catches a changed state, not a manual edit on the real system that the state never recorded.|||Tệp plan gắn với state lúc nó được lập, nên state đã đổi thì tệp thành cũ và apply dừng. \"Lập plan mới\" là việc của lệnh \"terraform apply\" không kèm tệp, vì vậy CI mới truyền tệp. Giới hạn: chốt này bắt được state đã đổi, không bắt được một lần sửa tay trên hệ thật mà state chưa ghi nhận."
          },
          {
            "question": "A terraform_data resource writes app.conf with a local-exec provisioner. Someone deletes app.conf. \"terraform plan\" prints \"No changes\", and apply reports 0 added. Which action writes the file again?|||Một tài nguyên terraform_data ghi tệp app.conf bằng provisioner local-exec (lệnh chạy trên máy bạn khi tạo tài nguyên). Có người xoá app.conf. \"terraform plan\" in \"No changes\", apply báo 0 added. Làm gì thì tệp được ghi lại?",
            "options": [
              "Run \"terraform apply\" once more so the provisioner notices the missing file|||Chạy \"terraform apply\" thêm lần nữa để provisioner nhận ra tệp đã mất",
              "Run \"terraform refresh\" so that the state reads app.conf back from the disk|||Chạy \"terraform refresh\" để state đọc lại tệp app.conf từ trên đĩa",
              "Delete terraform.tfstate so that Terraform forgets everything and starts clean|||Xoá terraform.tfstate để Terraform quên hết mọi thứ và làm lại cho sạch",
              "Apply with -replace=ADDRESS of that resource, after reading what the plan says|||Apply kèm -replace=ĐỊA_CHỈ của tài nguyên đó, sau khi đọc kỹ plan"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "By default a provisioner runs only when its resource is created, and terraform_data reads nothing back from the disk, so Terraform cannot see that the file is gone. -replace forces a new instance, so the provisioner runs again. Deleting the state is the dangerous shortcut: Terraform forgets everything it manages, not just this file.|||Mặc định provisioner chỉ chạy khi tài nguyên của nó được tạo, và terraform_data không đọc lại gì từ đĩa, nên Terraform không thấy tệp đã mất. -replace buộc tạo bản mới, nên provisioner chạy lại. Xoá state là đường tắt nguy hiểm: Terraform quên mọi thứ nó đang quản, không chỉ tệp này."
          },
          {
            "question": "First week on a client project; you may preview only. The playbook has a task \"Restart nginx\" that sets \"check_mode: false\". What is right before running \"ansible-playbook --check --diff\"?|||Tuần đầu ở dự án của khách; bạn chỉ được xem trước. Playbook (tệp liệt kê việc cho Ansible) có task \"Restart nginx\" đặt \"check_mode: false\". Làm gì là đúng trước khi chạy \"ansible-playbook --check --diff\"?",
            "options": [
              "Run it: --check guarantees that no task changes a server, whatever the task sets|||Cứ chạy: --check bảo đảm không task nào đổi máy, dù task đặt gì đi nữa",
              "Hold off: that task runs for real even under --check, so ask your mentor first|||Khoan chạy: task đó vẫn chạy thật dù có --check, nên hỏi người hướng dẫn trước",
              "Drop --diff only: without it, tasks that set check_mode: false are skipped|||Chỉ cần bỏ --diff: không có nó thì task đặt check_mode: false bị bỏ qua",
              "Delete that line on your laptop and run on production, as your edit is uncommitted|||Xoá dòng đó ở máy mình rồi chạy lên production, vì sửa đổi chưa commit"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "check_mode: false forces a task to run normally and make changes even with --check, so it can really restart the service. Search for check_mode (also in roles and collections outside the repo) and ask. --diff controls what is reported, and may print secrets; it does not switch such tasks off. An uncommitted edit still acts on whatever server you point it at.|||check_mode: false buộc task chạy bình thường và thay đổi máy dù có --check, nên dịch vụ có thể bị khởi động lại thật. Hãy tìm mọi dòng check_mode (cả trong role và collection ngoài repo) rồi hỏi. --diff quyết định báo cáo gì, và có thể in cả bí mật; nó không tắt được task kiểu này. Còn sửa chưa commit vẫn tác động thật lên máy bạn trỏ vào."
          },
          {
            "question": "main.tf has a check block asserting var.disk_gb <= 40, and no validation rule or precondition (a condition inside the resource's lifecycle block that stops the run when false). You run apply with -var disk_gb=200 and type yes. What is the result?|||main.tf có khối check khẳng định var.disk_gb <= 40, không có quy tắc validation hay precondition (điều kiện đặt trong khối lifecycle của tài nguyên, sai thì dừng lần chạy) nào. Bạn chạy apply với -var disk_gb=200 và gõ yes. Kết quả là gì?",
            "options": [
              "A \"Check block assertion failed\" warning appears, and the apply still sets 200|||Hiện cảnh báo \"Check block assertion failed\", và apply vẫn đặt giá trị 200",
              "An error stops the run during planning, so the resource keeps its old value|||Một lỗi chặn lần chạy ngay khi lập plan, nên tài nguyên giữ giá trị cũ",
              "Terraform lowers the value to 40, since that is the limit written in the check|||Terraform tự hạ giá trị xuống 40, vì đó là giới hạn được ghi trong khối check",
              "Nothing is printed, because check blocks only run under the terraform test command|||Không in gì cả, vì khối check chỉ chạy khi dùng lệnh terraform test"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A failed check only warns; the apply goes through. To block a bad input, use a validation rule on the variable (or a precondition on the resource). The tempting answer, an error during planning, is how validation behaves, not check. Terraform does not rewrite your value.|||check trượt chỉ cảnh báo; apply vẫn đi tiếp. Muốn chặn giá trị xấu thì dùng validation trên biến (hoặc precondition trên tài nguyên). Phương án dễ chọn, \"lỗi chặn khi lập plan\", là cách validation hành xử, không phải check. Terraform không tự sửa giá trị của bạn."
          },
          {
            "question": "Your preflight script reads only LAB_ZONE, LAB_HOST and CLOUDFLARE_API_KEY (the Global API Key, which the script only requires to be unset). LAB_ZONE is the test domain and the script passes, but you paste the production zone_id into -var. Which of these can still stop the DNS write there?|||Script preflight của bạn chỉ đọc LAB_ZONE, LAB_HOST và CLOUDFLARE_API_KEY (Global API Key, script chỉ đòi biến này không được đặt). LAB_ZONE là tên miền thử và script cho qua, nhưng bạn dán nhầm zone_id của production vào -var. Thứ nào dưới đây còn chặn được việc ghi DNS vào đó?",
            "options": [
              "The preflight script, because exit code 0 means the next command is safe|||Script preflight, vì mã thoát 0 nghĩa là lệnh chạy kế tiếp an toàn",
              "The .gitignore file, because it keeps production values out of the apply|||Tệp .gitignore, vì nó giữ giá trị của production không lọt vào apply",
              "An API token that may edit DNS in the test zone and in no other zone|||Token API chỉ được sửa DNS của zone thử, không được đụng zone nào khác",
              "The .terraform.lock.hcl file, because it pins which zone may be changed|||Tệp .terraform.lock.hcl, vì nó ghim zone nào được phép thay đổi"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "A token scoped to one zone has no permission on the production zone, so the API refuses the write. Preflight never read zone_id, so passing it says nothing about that value. .gitignore only affects what Git tracks; the lock file records provider versions. The strongest barrier is not holding any production key in the lab.|||Token giới hạn một zone thì không có quyền trên zone production, nên API từ chối ghi. Preflight không hề đọc zone_id, nên qua được nó chẳng nói gì về giá trị đó. .gitignore chỉ ảnh hưởng thứ Git theo dõi; tệp lock ghi phiên bản provider. Hàng rào mạnh nhất vẫn là không để chìa khoá production nào trong lab."
          },
          {
            "question": "A resource uses for_each over a map with keys \"api\" and \"www\". You rename the key \"api\" to \"api-v1\" and keep its value. What do you add so the plan neither destroys nor creates anything?|||Một tài nguyên dùng for_each trên một map (bảng khoá–giá trị) có khoá \"api\" và \"www\". Bạn đổi khoá \"api\" thành \"api-v1\", giữ nguyên giá trị. Thêm gì để plan không xoá cũng không tạo gì?",
            "options": [
              "Nothing: the value is identical, so Terraform treats it as the same object|||Không cần gì: giá trị y hệt nên Terraform coi đó là cùng một đối tượng",
              "A moved block from the [\"api\"] address to the [\"api-v1\"] address|||Một khối moved từ địa chỉ [\"api\"] sang địa chỉ [\"api-v1\"]",
              "A lifecycle block that sets prevent_destroy = true on that resource|||Một khối lifecycle đặt prevent_destroy = true cho tài nguyên đó",
              "A check block asserting that both keys point at the same IP address|||Một khối check khẳng định hai khoá cùng trỏ vào một địa chỉ IP"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "With for_each the key is the identity: renaming it alone plans \"1 to add, 1 to destroy\". A moved block says the old and new addresses are the same object, giving 0 to add, 0 to change, 0 to destroy. prevent_destroy is the tempting one, but here it only makes the plan fail with an error; it renames nothing. An identical value does not link the two keys.|||Với for_each, khoá chính là danh tính: chỉ đổi khoá thì plan ra \"1 to add, 1 to destroy\". Khối moved nói địa chỉ cũ và mới là cùng một đối tượng, nên ra 0 thêm, 0 sửa, 0 xoá. prevent_destroy là phương án hấp dẫn, nhưng ở đây nó chỉ làm plan dừng với lỗi chứ không đổi tên giúp. Giá trị giống nhau cũng không nối hai khoá lại."
          },
          {
            "question": "Your inventory checker prints 0 errors and two risks: \"pg-data: backup never restored\" and \"pg-data: backup copy is on the same server\". The team moves to a new machine next month. What comes first?|||Bộ soát bảng kiểm kê in 0 lỗi và hai rủi ro: \"pg-data: backup never restored\" (chưa phục hồi thử) và \"pg-data: backup copy is on the same server\" (bản sao lưu nằm cùng máy). Tháng sau đội chuyển máy. Việc nào làm trước?",
            "options": [
              "Plan the move: 0 errors means the data is safe and nothing else is urgent|||Lên lịch chuyển: 0 lỗi nghĩa là dữ liệu an toàn, không còn gì gấp",
              "Write Terraform for the new machine, since code will rebuild the database rows|||Viết Terraform cho máy mới, vì mã sẽ dựng lại được các dòng dữ liệu",
              "Set restore_tested to today so the risk list is shorter before the review|||Sửa restore_tested thành hôm nay để danh sách rủi ro ngắn lại trước khi duyệt",
              "Copy a dump off the server, restore that copy on a test VM and count rows|||Chép bản dump ra ngoài máy, phục hồi bản đó trên máy ảo thử và đếm số dòng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "\"0 errors\" only says the sheet is well formed; the risks say the system is weak. Losing the server now would lose data and backup together, and an untried backup is unproven. Terraform can recreate a machine, not the rows in it. Typing a date without a drill only silences the checker. GitLab.com’s database incident of 2017 showed that backups may not work the way people assume.|||\"0 lỗi\" chỉ nói bảng viết đúng dạng; phần rủi ro mới nói hệ thống đang yếu. Mất máy lúc này là mất cả dữ liệu lẫn bản sao lưu, và bản sao lưu chưa thử thì chưa chứng minh được gì. Terraform dựng lại được cái máy, không dựng lại được các dòng dữ liệu trong đó. Gõ một ngày mà không diễn tập chỉ làm bộ soát im. Sự cố cơ sở dữ liệu năm 2017 của GitLab.com cho thấy sao lưu có thể không chạy như người ta tưởng."
          }
        ]
      },
    },
  ],
};
