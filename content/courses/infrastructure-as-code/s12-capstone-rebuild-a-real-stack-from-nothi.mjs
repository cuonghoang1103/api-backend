/**
 * infrastructure-as-code — Chapter 12 — Capstone: rebuild a real stack from nothing / Chương 12 — Dự án cuối khoá: dựng lại một hệ thống thật từ con số 0
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T11:19. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 12 — Capstone: rebuild a real stack from nothing|||Chương 12 — Dự án cuối khoá: dựng lại một hệ thống thật từ con số 0",
  description: "Hạ tầng kiểu cuongthai.com và LabFlow, chỉ bằng code.",
  lessons: [
    {
      title: "12.1 — Terraform: VPS, firewall, Cloudflare DNS, WAF rules, R2 buckets, remote state on R2|||12.1 — Terraform: VPS, tường lửa, DNS Cloudflare, quy tắc WAF, bucket R2, state từ xa trên R2",
      slug: "iac-12-1-terraform",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng hạ tầng LabFlow từ số 0 bằng Terraform: ba tầng có sổ riêng (state R2, dữ liệu, mạng), đọc plan khi thay cả máy, chốt prevent_destroy chặn được và không chặn được gì, import zone thử và cầu nối output sang Ansible.",
      // tiêu đề Gemini đề xuất (chưa dùng): 12.1 — Terraform: VPS, firewall, Cloudflare DNS, WAF rules, R2 buckets, state on R2|||12.1 — Terraform: VPS, tường lửa, DNS Cloudflare, quy tắc WAF, bucket R2, state trên R2
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.1 · Terraform for a whole system</span>
<h2>Building the LabFlow infrastructure from zero with Terraform: three layers, three state books, and the guards that keep data from being deleted by mistake</h2>
<p class="lead">Chapters 2–6 taught the pieces one by one: DNS records, buckets, state, modules, import, drift. This lesson joins them into one machine: a VPS with a firewall, Cloudflare DNS, WAF rules, two R2 buckets and remote state on R2, split into layers that each have their own state. By the end you can build that skeleton, read the plan when a whole server is replaced, and tell which guard stops an accidental delete and which one does not.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Node 22+, bash/zsh (Windows: WSL), and Terraform. <strong>Two version levels:</strong> the step-by-step run (stand-ins built on <code>terraform_data</code>) works on Terraform <strong>1.5</strong> or later; the <code>real/</code> folder and the R2 backend set <code>required_version = "&gt;= 1.11.0"</code> because <code>use_lockfile</code> needs 1.10 or later (official from 1.11) and <code>endpoints = { s3 = … }</code> needs 1.6 or later, so they need Terraform <strong>≥ 1.11</strong> (the current release at the time of writing is 1.17.3). Check with <code>terraform version</code> first; running <code>terraform init</code> on <code>real/</code> with 1.5 fails with <code>Unsupported Terraform Core version</code>. The step-by-step run <strong>needs no network and no account</strong>: the server, the DNS records and the buckets are stood in for by <code>terraform_data</code> (a resource built into Terraform that calls nothing outside). The real Hetzner + Cloudflare part is only printed; you run it on your own test account. Output in this lesson comes from Terraform <strong>1.5.7</strong> on macOS arm64 (one run; IDs, IP addresses and the order of parallel lines will differ on your machine).</p>

<h3>The last chapter: from cooking single dishes to cooking a whole banquet</h3>
<p>The earlier chapters were like learning single dishes: boil the greens, braise the fish, make the soup. Chapter 12 cooks a whole banquet from one recipe sheet, then <strong>tears the kitchen down and rebuilds it</strong> to see whether the sheet was complete. The four lessons of the chapter split the work like this:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">12.1 — this lesson</span><span class="lz-t">Terraform</span><span class="lz-d">Provisioning: server, firewall, DNS, WAF, buckets, the state books.</span></div>
<div class="lz-step"><span class="lz-k">12.2</span><span class="lz-t">Ansible</span><span class="lz-d">Configuration inside the machine: SSH hardening, Docker, nginx, Compose, backups.</span></div>
<div class="lz-step"><span class="lz-k">12.3</span><span class="lz-t">Pipeline</span><span class="lz-d">GitHub Actions runs plan/apply with a human approval.</span></div>
<div class="lz-step"><span class="lz-k">12.4</span><span class="lz-t">Drill</span><span class="lz-d">Delete the server, rebuild it, time it, restore the data.</span></div>
</div>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State: S3 backend, locking and drift</a>: state is the book Terraform trusts, it lives in a shared store with a lock so two people cannot apply at once, and a change made by hand outside Terraform makes the book disagree with real life. This lesson does not teach that again. It uses those ideas to decide <em>where to cut the books</em> and <em>where to put the guards</em> for a real system.</p></div>
<p>These lessons already taught the pieces; this one only names and uses them: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">2.5</a> (DNS records and R2 buckets), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4</a> (<code>prevent_destroy</code>), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a> (the s3 backend pointed at R2), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1</a> (the "site" module), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">5.4</a> (cutting layers, limiting blast radius), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a> (import). What is new here: <strong>joining them, and watching them affect each other</strong>: change the operating-system image and the IP address changes, so DNS must change with it; and where the <code>prevent_destroy</code> guard stands and where it falls.</p>

<h3>Step 0: inventory — what is built by hand, and which layer it belongs to</h3>
<p>To put infrastructure into code you list it first (course milestone 0). The table below is the LabFlow inventory, modelled on the cuongthai.com architecture: Cloudflare in front, one VPS running Docker Compose, images and videos on R2. The last column is the most important question for every resource: <em>what happens if we lose it?</em></p>
<table><thead><tr><th>Built by hand today</th><th>Terraform resource (provider)</th><th>Layer</th><th>If lost</th></tr></thead><tbody>
<tr><td>The virtual machine (VPS)</td><td><code>hcloud_server</code> (Hetzner)</td><td>10-network</td><td>Web is down; rebuildable, but data on its disk is not</td></tr>
<tr><td>The machine's firewall</td><td><code>hcloud_firewall</code></td><td>10-network</td><td>Wide open or shut tight; fixable</td></tr>
<tr><td>DNS records</td><td><code>cloudflare_dns_record</code></td><td>10-network</td><td>Domain unreachable; fixable</td></tr>
<tr><td>WAF rules (web application firewall)</td><td><code>cloudflare_ruleset</code></td><td>10-network</td><td>Filtering layer gone; rebuilt from code</td></tr>
<tr><td>Bucket for user-uploaded images/videos</td><td><code>cloudflare_r2_bucket</code></td><td>20-data</td><td><strong>Users' files gone. Cannot be rebuilt from code.</strong></td></tr>
<tr><td>Bucket holding database backups</td><td><code>cloudflare_r2_bucket</code></td><td>20-data</td><td><strong>The last way back is gone.</strong></td></tr>
<tr><td>Bucket holding the state books</td><td><code>cloudflare_r2_bucket</code></td><td>00-bootstrap</td><td>Books gone: Terraform thinks the house was never built</td></tr>
</tbody></table>
<p>What is <strong>not</strong> in the table: the nginx config file, the Compose file, the <code>.env</code> file, PostgreSQL data. They live <em>inside</em> the machine. Terraform only hands you an empty machine with an address; putting nginx, Docker and data into it is the job of Ansible (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2</a>) and of restoring backups (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">12.4</a>). The two meet at exactly one place: Terraform's <em>outputs</em> (section "From output to Ansible" below).</p>

<h3>Three layers and a cradle</h3>
<p>A layer is a group of resources with its own folder and its own state book (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">5.4</a>). Analogy: a house has one deed for the land, one for the structure, one for the furniture. Changing the furniture never touches the land deed. For this project:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">00-bootstrap — the cradle</div><div class="lz-nsub">One R2 bucket that holds the books of every other layer. Built once with local state, because it must exist <em>before</em> there is a place to keep books (the chicken-and-egg of lesson 4.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">20-data — the most precious things</div><div class="lz-nsub">Two R2 buckets: user files and backups. Changes are rare, loss is real. Every resource has <code>prevent_destroy</code>. Built first so the backup target already exists.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">10-network — the things you can rebuild</div><div class="lz-nsub">VPS, firewall, DNS records, WAF rules. Changes more often; if broken the web is down but fixable from code.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Inside the machine — not Terraform</div><div class="lz-nsub">nginx, Docker, Compose, PostgreSQL: Ansible (12.2). It reads the outputs of the two layers above through an inventory file.</div></div></div>
</div>
<p><strong>The chicken and the egg: where does the cradle keep its own book?</strong> Every other layer keeps its book in the bucket <code>labflow-tfstate</code>, but somebody has to create that bucket, and Terraform itself needs a place for its book before it can create anything. The way out: layer 00 runs <em>once</em> with local state (no <code>backend</code> block), using a powerful token. The whole <code>real/00-bootstrap/main.tf</code> holds a single resource:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.11.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN: R2 edit, used once

variable "account_id" {
  type = string
}

# Holds the state of every other layer. This config keeps a LOCAL state.
resource "cloudflare_r2_bucket" "tfstate" {
  account_id = var.account_id
  name       = "labflow-tfstate"

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<pre><code class="language-bash">cd real/00-bootstrap
export CLOUDFLARE_API_TOKEN=...      # the "cradle" token: edit R2 at account level
terraform init
terraform apply -var account_id=&lt;account_id&gt;
unset CLOUDFLARE_API_TOKEN           # done: drop the powerful token from the shell</code></pre>
<p>And the <strong>book of layer 00 itself</strong>? After the apply it is a <code>terraform.tfstate</code> file next to <code>main.tf</code>. There are two ways, each with a price:</p>
<table><thead><tr><th>Way</th><th>What you do</th><th>The price</th></tr></thead><tbody>
<tr><td><strong>A. Leave the book on the machine</strong> (recommended for the lab)</td><td>Keep the local <code>terraform.tfstate</code>; <code>.gitignore</code> already excludes <code>*.tfstate</code>. Back it up <strong>outside the repo</strong> (another disk, a password vault), because state can hold sensitive data and must not be committed.</td><td>The book lives on one machine; lose the machine and you lose the book. But this layer has only <em>one</em> resource: rebuilding the book with one <code>import</code> block is cheap. And whoever applies layer 00 must be holding that book.</td></tr>
<tr><td><strong>B. Move the book into the same bucket</strong></td><td>Add a <code>backend "s3"</code> block (like layer 10, with <code>key = "bootstrap/00.tfstate"</code>) and run <code>terraform init -migrate-state -backend-config=…</code>.</td><td>The book describing the bucket lives <em>inside</em> that bucket: if the bucket breaks you cannot read the book to repair it. Every touch of layer 00 needs the R2 key pair, and layer 00's book must be backed up like the other books.</td></tr>
</tbody></table>
<p>Way A is simple and enough for a single bucket; way B is tidier if several people operate layer 00. Either way you must be able to answer the classic interview question "who keeps the book of the book-keeper?". Whichever you pick, the <code>prevent_destroy</code> in the block above is the last guard against <code>terraform destroy</code> in this layer.</p>
<p><strong>Why are the VPS and DNS in the same layer?</strong> The table in 5.4 puts "the machine running the app" in its own layer, because a company has many machines and many teams. Here there is one machine, and a DNS record holds <em>that machine's IP address</em>. Replace the machine and the IP changes, so DNS must change in the same run. Split them into two layers and you get two applies with a gap in between: the new machine is up while DNS still points at the dead old one. A layer boundary is a design decision about <em>what must change together</em>, not a law.</p>
<p>Each layer should also have its <strong>own key</strong>, so a leaked key loses only one layer:</p>
<table><thead><tr><th>Key</th><th>Used where</th><th>Permission needed</th><th>Why separate</th></tr></thead><tbody>
<tr><td>Cloudflare "cradle" token</td><td>00-bootstrap, once</td><td>Edit R2 at account level</td><td>Powerful, so use once and drop it from the shell</td></tr>
<tr><td>The backend's R2 key pair</td><td>Every layer, at init/plan/apply</td><td>Read/write <em>objects</em> in the state bucket only</td><td>Cannot create or delete buckets</td></tr>
<tr><td>Cloudflare token for 10-network</td><td>Layer 10</td><td>Edit DNS and WAF rules of <em>one</em> zone</td><td>Cannot touch R2</td></tr>
<tr><td>Cloudflare token for 20-data</td><td>Layer 20</td><td>Edit R2</td><td>Cannot touch DNS</td></tr>
<tr><td>Hetzner <code>HCLOUD_TOKEN</code></td><td>Layer 10</td><td>Read and write, inside <em>one</em> project</td><td>A Hetzner token belongs to one project; use a separate project for the lab</td></tr>
</tbody></table>
<p>Permission-group names on Cloudflare's token page change over time; check them against that page when you create the token, and choose <strong>exactly the test zone</strong>, never "all zones".</p>

<h3>The repo tree</h3>
<p>The sample repo below is what you are about to build. This is the real output of <code>find</code> on the run folder (the stand-in version, without layer 00 and without the real provider files):</p>
<div class="out"><div class="out">./.gitignore
./backend/data.hcl
./backend/network.hcl
./live/prod/10-network/main.tf
./live/prod/20-data/main.tf
./modules/dns/main.tf
./modules/server/main.tf</div></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">live/prod/&lt;layer&gt;/</span><span class="lz-v">One folder per root module (where you type commands) and one state book. The path tells you what you are touching.</span></div>
<div class="lz-layer"><span class="lz-k">modules/</span><span class="lz-v">Shared blueprints: <code>server</code> (machine + firewall), <code>dns</code> (records). No backend, never applied directly.</span></div>
<div class="lz-layer"><span class="lz-k">backend/</span><span class="lz-v">The address of each layer's book. Kept out of the code so one <code>backend</code> block serves every layer.</span></div>
<div class="lz-layer"><span class="lz-k">.gitignore</span><span class="lz-v">Never commit <code>.terraform/</code>, <code>*.tfstate</code>, <code>*.tfplan</code>. State holds secrets in clear text.</span></div>
</div>

<h3>Run 1: build layer 10-network (no account needed)</h3>
<p>Create <code>~/iac-lab/capstone</code> and copy exactly the four files below. Inside them <code>terraform_data</code> plays the real resource; next to each one a comment says what it stands in for. The <code>server</code> module (file <code>modules/server/main.tf</code>): the machine, the firewall, and one resource that ties them together, like the real <code>hcloud_firewall_attachment</code>:</p>
<pre><code class="language-text">variable "name" {
  type = string
}

variable "image" {
  type = string
}

variable "open_ports" {
  type = list(number)
}

variable "admin_cidr" {
  type = string
}

# Stand-in for hcloud_server. A new image means a new machine.
resource "terraform_data" "server" {
  triggers_replace = var.image

  input = {
    name  = var.name
    image = var.image
  }
}

# Stand-in for hcloud_firewall.
resource "terraform_data" "firewall" {
  input = {
    name       = "&#36;{var.name}-fw"
    web_ports  = var.open_ports
    ssh_source = var.admin_cidr
  }
}

# Stand-in for hcloud_firewall_attachment: ties the two together.
resource "terraform_data" "attachment" {
  input = {
    server   = terraform_data.server.id
    firewall = terraform_data.firewall.id
  }
}

output "ipv4" {
  description = "Stand-in address in 203.0.113.0/24 (documentation range). A new server gets a new one."
  value       = cidrhost("203.0.113.0/24", parseint(substr(md5(terraform_data.server.id), 0, 2), 16) % 250 + 1)
}</code></pre>
<p>Two things to notice. <code>triggers_replace = var.image</code>: changing the OS image means <strong>replacing the whole machine</strong> (true of a real server: the image is chosen only at creation). And the output <code>ipv4</code> picks an address inside <code>203.0.113.0/24</code> (a range reserved for documentation, not a real machine) computed from the machine's ID: a new machine gets a new address, like a real VPS getting a new IP. In the real version that line is <code>hcloud_server.web.ipv4_address</code>.</p>
<p>The expression <code>cidrhost("203.0.113.0/24", parseint(substr(md5(terraform_data.server.id), 0, 2), 16) % 250 + 1)</code> looks dense, but read from the inside out it is four steps: <code>md5(…)</code> hashes the machine ID into a 32-character hex string; <code>substr(…, 0, 2)</code> takes the first two characters (for example <code>a3</code>); <code>parseint(…, 16)</code> reads them as a hexadecimal number (<code>a3</code> becomes 163); <code>% 250 + 1</code> squeezes it into 1–250 (163 becomes 164); finally <code>cidrhost("203.0.113.0/24", 164)</code> picks the 164th address in the range, that is <code>203.0.113.164</code>. In short: <strong>hash the ID into a number from 1 to 250, then pick the Nth address in the range</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">md5 + substr</span><span class="lz-d">The machine ID becomes two hex characters, for example <code>a3</code>.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">parseint(…, 16)</span><span class="lz-d">Hex to a number: <code>a3</code> is 163.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">% 250 + 1</span><span class="lz-d">Squeeze into 1–250 so it never lands on the network or broadcast address: 164.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">cidrhost</span><span class="lz-d">The 164th address of the range: <code>203.0.113.164</code>.</span></div>
</div>
<p>This is <strong>only a toy</strong> so the IP changes with the machine ID, letting you see "new machine, new IP" without a provider. In the real version you never compute an IP: the provider assigns the address and you read its <code>ipv4_address</code>.</p>
<p>The <code>dns</code> module (<code>modules/dns/main.tf</code>): takes a map of records and an IP address, one resource per record (the <code>for_each</code> loop of lesson 3.2). A-type records point at the IP; the CNAME record points at the name <code>web</code>:</p>
<pre><code class="language-text">variable "zone" {
  type = string
}

variable "ip" {
  type = string
}

variable "records" {
  type = map(object({
    name    = string
    type    = string
    proxied = bool
  }))
}

locals {
  hostnames = {
    for k, r in var.records : k =&gt; r.name == "@" ? var.zone : "&#36;{r.name}.&#36;{var.zone}"
  }
}

# Stand-in for cloudflare_dns_record.
resource "terraform_data" "record" {
  for_each         = var.records
  triggers_replace = each.value.type

  input = {
    name    = local.hostnames[each.key]
    type    = each.value.type
    content = each.value.type == "A" ? var.ip : "web.&#36;{var.zone}"
    proxied = each.value.proxied
  }
}

output "hostnames" {
  value = local.hostnames
}</code></pre>
<p>Layer 10 (<code>live/prod/10-network/main.tf</code>) calls both modules, adds the WAF rules and a <code>check</code> guard used later. The <code>backend "local" {}</code> block is deliberately empty:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  # Empty on purpose: the address of the state book is given at init time.
  backend "local" {}
}

variable "zone" {
  type    = string
  default = "lab.example"
}

variable "image" {
  type    = string
  default = "ubuntu-24.04"
}

variable "open_ports" {
  type    = list(number)
  default = [80, 443]
}

variable "admin_cidr" {
  type    = string
  default = "198.51.100.7/32" # documentation range: replace with your own address
}

variable "blocked_paths" {
  type    = list(string)
  default = ["/.env", "/wp-login.php"]
}

variable "extra_records" {
  type = map(object({
    name    = string
    type    = string
    proxied = bool
  }))
  default = {}
}

variable "dns_only_allowed" {
  type    = list(string)
  default = ["ssh"]
}

locals {
  records = merge({
    web = { name = "web", type = "A", proxied = true }
    www = { name = "www", type = "CNAME", proxied = true }
    ssh = { name = "ssh", type = "A", proxied = false }
  }, var.extra_records)
}

module "server" {
  source = "../../../modules/server"

  name       = "labflow-web"
  image      = var.image
  open_ports = var.open_ports
  admin_cidr = var.admin_cidr
}

module "dns" {
  source = "../../../modules/dns"

  zone    = var.zone
  ip      = module.server.ipv4
  records = local.records
}

# Stand-in for cloudflare_ruleset (phase http_request_firewall_custom).
# One ruleset owns every custom rule of the zone.
resource "terraform_data" "waf" {
  input = [
    for i, p in var.blocked_paths : {
      ref        = "blocked-path-&#36;{i + 1}"
      action     = "block"
      expression = "(http.request.uri.path eq &#92;"&#36;{p}&#92;")"
    }
  ]
}

# A DNS-only record shows the real server address to everyone.
check "origin_address_hidden" {
  assert {
    condition     = alltrue([for k, r in local.records : r.proxied || contains(var.dns_only_allowed, k)])
    error_message = "A DNS-only record exposes the real server address. Allowed DNS-only keys: &#36;{join(", ", var.dns_only_allowed)}."
  }
}

output "server_ipv4" {
  value = module.server.ipv4
}

output "hostnames" {
  value = module.dns.hostnames
}</code></pre>
<p>Last, the book-address file <code>backend/network.hcl</code>. One line:</p>
<pre><code class="language-text">path = "../../../state/10-network.tfstate"</code></pre>
<p>Run init, then plan (saved to a file), then apply that exact file. A saved plan guarantees that what you read is what gets applied (lesson 2.4):</p>
<pre><code class="language-bash">cd ~/iac-lab/capstone/live/prod/10-network
terraform init -backend-config=../../../backend/network.hcl
terraform plan -out=first.tfplan
terraform apply first.tfplan
terraform output
terraform state list</code></pre>
<p>The authoring machine ran with a separate <code>TF_DATA_DIR</code> environment variable per layer so the runs would not overwrite each other; you do not need to set it. In the output blocks, lines starting with <code>$</code> and the <code>(exit N)</code> lines were added by the authoring machine's script to record the command and the exit code; Terraform does not print them. This is the init; the first lines show the book being configured from the <code>.hcl</code> file:</p>
<div class="out"><div class="out">$ terraform init -backend-config=../../../backend/network.hcl

Initializing the backend...

Successfully configured the backend "local"! Terraform will automatically
use this backend unless the backend configuration changes.
Initializing modules...
- dns in ../../../modules/dns
- server in ../../../modules/server

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
(exit 0)</div></div>
<p>The first plan: seven new resources, nothing changed or deleted. Here are the start and the end (middle cut):</p>
<div class="out"><div class="out">$ terraform plan

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.waf will be created
  + resource "terraform_data" "waf" {
      + id     = (known after apply)
      + input  = [
…
  # module.server.terraform_data.server will be created
  + resource "terraform_data" "server" {
      + id               = (known after apply)
      + input            = {
          + image = "ubuntu-24.04"
          + name  = "labflow-web"
        }
      + output           = (known after apply)
      + triggers_replace = "ubuntu-24.04"
    }

Plan: 7 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + hostnames   = {
      + ssh = "ssh.lab.example"
      + web = "web.lab.example"
      + www = "www.lab.example"
    }
  + server_ipv4 = (known after apply)
(exit 0)</div></div>
<p>Two things worth reading. <code>server_ipv4</code> is <code>(known after apply)</code>: Terraform does not know the address until the machine exists. It also does not yet know the content of the A records, so those records carry <code>content = (known after apply)</code>. That is dependency made visible. Apply:</p>
<div class="out"><div class="out">$ terraform apply first.tfplan
module.server.terraform_data.server: Creating...
terraform_data.waf: Creating...
module.server.terraform_data.firewall: Creating...
module.server.terraform_data.server: Creation complete after 0s [id=a30333bf-9b25-220b-3cdd-9e222cb83110]
terraform_data.waf: Creation complete after 0s [id=aae938e6-5186-4498-bf03-442e995c05fc]
module.server.terraform_data.firewall: Creation complete after 0s [id=6c6536bf-dd32-c51f-52e8-49ae77d34657]
module.server.terraform_data.attachment: Creating...
module.dns.terraform_data.record["web"]: Creating...
module.dns.terraform_data.record["ssh"]: Creating...
module.dns.terraform_data.record["www"]: Creating...
module.dns.terraform_data.record["ssh"]: Creation complete after 0s [id=9018e5e1-fc3b-fee6-e49e-d4ac94cd9041]
module.dns.terraform_data.record["web"]: Creation complete after 0s [id=51ed7273-cb04-c87a-5ae4-f3da2e72dc93]
module.server.terraform_data.attachment: Creation complete after 0s [id=f9fdee53-f8df-cbb3-9502-57168c210eaf]
module.dns.terraform_data.record["www"]: Creation complete after 0s [id=71538148-22ee-d3c8-69a9-9d929e1c1c09]

Apply complete! Resources: 7 added, 0 changed, 0 destroyed.

Outputs:

hostnames = {
  "ssh" = "ssh.lab.example"
  "web" = "web.lab.example"
  "www" = "www.lab.example"
}
server_ipv4 = "203.0.113.51"
(exit 0)</div></div>
<p>Notice the order: <code>server</code>, <code>firewall</code> and <code>waf</code> are created first and in parallel; <code>attachment</code> and the DNS records wait for the machine. The resources in the book:</p>
<div class="out"><div class="out">$ terraform state list
terraform_data.waf
module.dns.terraform_data.record["ssh"]
module.dns.terraform_data.record["web"]
module.dns.terraform_data.record["www"]
module.server.terraform_data.attachment
module.server.terraform_data.firewall
module.server.terraform_data.server
(exit 0)</div></div>

<h3>The dependency graph: why DNS must wait for the machine</h3>
<p><code>terraform graph</code> prints the dependency graph (lesson 3.3). The raw version has many variable and provider nodes; below are the edges that matter for resources, filtered with <code>grep</code> (read each line as "A needs B"):</p>
<div class="out"><div class="out">$ terraform graph | grep -- "-&gt;"  (đã bỏ các cạnh provider và nút gốc)
…
"module.dns.terraform_data.record" -&gt; "module.dns.local.hostnames"
"module.dns.terraform_data.record" -&gt; "module.dns.var.ip"
…
"module.dns.var.ip" -&gt; "module.server.output.ipv4"
…
"module.server.output.ipv4" -&gt; "module.server.terraform_data.server"
"module.server.terraform_data.attachment" -&gt; "module.server.terraform_data.firewall"
"module.server.terraform_data.attachment" -&gt; "module.server.terraform_data.server"
…
"terraform_data.waf" -&gt; "var.blocked_paths"</div></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">server</span><span class="lz-d">The machine (stand-in for <code>hcloud_server</code>). Produces the IP address.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">output ipv4</span><span class="lz-d">The machine's IP flows into the dns module through the variable <code>ip</code>.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">record × 3</span><span class="lz-d">A records need the IP; the CNAME record comes along in the same run.</span></div>
<div class="lz-step"><span class="lz-k">in parallel</span><span class="lz-t">firewall, waf</span><span class="lz-d"><code>firewall</code> does not need the IP; <code>waf</code> needs nothing at all, so it runs from the start.</span></div>
</div>
<p>Terraform infers this order from <code>module.dns</code> using <code>module.server.ipv4</code>. You wrote no <code>depends_on</code>. When you read someone else's repo, the graph is the fastest way to learn "if I change this, what moves with it".</p>

<h3>Run 2: change one line, read the symbols</h3>
<p>Experiment one: open port 8080 on the firewall. A small change that does not touch the machine:</p>
<pre><code class="language-bash">terraform plan -var 'open_ports=[80,443,8080]'</code></pre>
<div class="out"><div class="out">$ terraform plan -var 'open_ports=[80,443,8080]'
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # module.server.terraform_data.firewall will be updated in-place
  ~ resource "terraform_data" "firewall" {
        id     = "6c6536bf-dd32-c51f-52e8-49ae77d34657"
      ~ input  = {
            name       = "labflow-web-fw"
          ~ web_ports  = [
                # (1 unchanged element hidden)
                443,
              + 8080,
            ]
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - name       = "labflow-web-fw"
          - ssh_source = "198.51.100.7/32"
          - web_ports  = [
              - 80,
              - 443,
            ]
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
(exit 0)</div></div>
<p>A single <code>~</code>, on <code>firewall</code>, and <code>Plan: 0 to add, 1 to change, 0 to destroy</code>. The machine, DNS and WAF are untouched. That is what we want when a PR changes one line.</p>
<p>Experiment two is more serious: change the operating-system image from <code>ubuntu-24.04</code> to <code>debian-12</code>:</p>
<pre><code class="language-bash">terraform plan -var image=debian-12</code></pre>
<div class="out"><div class="out">$ terraform plan -var image=debian-12
…
  # module.dns.terraform_data.record["ssh"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id               = "9018e5e1-fc3b-fee6-e49e-d4ac94cd9041"
      ~ input            = {
          ~ content = "203.0.113.51" -&gt; (known after apply)
            name    = "ssh.lab.example"
            # (2 unchanged attributes hidden)
        }
      ~ output           = {
          - content = "203.0.113.51"
          - name    = "ssh.lab.example"
          - proxied = false
          - type    = "A"
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

…
  # module.server.terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "a30333bf-9b25-220b-3cdd-9e222cb83110" -&gt; (known after apply)
      ~ input            = {
          ~ image = "ubuntu-24.04" -&gt; "debian-12"
            name  = "labflow-web"
        }
      ~ output           = {
          - image = "ubuntu-24.04"
          - name  = "labflow-web"
        } -&gt; (known after apply)
      ~ triggers_replace = "ubuntu-24.04" -&gt; "debian-12"
    }

Plan: 1 to add, 3 to change, 1 to destroy.

Changes to Outputs:
  ~ server_ipv4 = "203.0.113.51" -&gt; (known after apply)
(exit 0)</div></div>
<p>Read it slowly. <code>-/+ must be replaced</code> on <code>server</code>: the machine is <strong>destroyed then created again</strong>; there is no "reinstall the OS in place". The IP address is new, so <code>server_ipv4</code> changes. Dragged along, the <strong>A-type DNS records</strong> and the <code>attachment</code> switch to <code>~</code> with the value <code>(known after apply)</code>. One edited line in code, three other resources pulled along. What to take from it:</p>
<ul>
<li><strong>Replacing a machine is normal</strong> in IaC (lesson 0.8: "pets" and "cattle"; a machine is cattle, replaceable). What must never be replaced silently is <em>the data on the machine's disk</em>. In the real version, when the machine is replaced, the data on its disk goes with it. Lesson 12.4 is where recovery is proved; until then, do not replace a machine that holds real data without a backup you have tested.</li>
<li><strong>A new IP drags DNS with it, and DNS has caches.</strong> A record without the proxy (like <code>ssh</code>) may be remembered with the old address by users and resolvers for a while (<a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">networking-for-developers 3.3 — TTL, cache and why DNS changes feel slow</a>). For records that pass through Cloudflare's proxy, users only ever see Cloudflare's address, so the change is quicker.</li>
<li><strong>The last line of a plan is the estimate.</strong> If you only read "1 to add, 3 to change, 1 to destroy" without reading on, you do not know that the thing destroyed is the machine. Reviewing a plan means searching for <code>replaced</code> and <code>destroy</code> first.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "only the OS image changes, no data is touched".</strong> On a machine resource, changing certain attributes chosen at creation (image, in some providers the machine type or location) means moving to a different machine. The code diff is one line; the plan has <code>-/+</code>. How to avoid it: before typing apply, search the plan for every <code>must be replaced</code> or <code>destroy</code> and ask "was what lives on that disk backed up?". Put that question in the PR review checklist.</p></div>

<h3>Run 3: the data layer and the prevent_destroy guard</h3>
<p>Layer 20-data is small: two stand-in buckets, each with <code>lifecycle { prevent_destroy = true }</code> (lesson 3.4). The bucket name is built from the variable <code>env</code> so that later <code>labflow-dev-uploads</code> can sit next to <code>labflow-prod-uploads</code>. File <code>live/prod/20-data/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {}
}

variable "env" {
  type    = string
  default = "prod"
}

# Stand-in for cloudflare_r2_bucket: user uploads.
resource "terraform_data" "uploads" {
  triggers_replace = "labflow-&#36;{var.env}-uploads"
  input            = "labflow-&#36;{var.env}-uploads"

  lifecycle {
    prevent_destroy = true
  }
}

# Stand-in for cloudflare_r2_bucket: database backups.
resource "terraform_data" "backups" {
  triggers_replace = "labflow-&#36;{var.env}-backups"
  input            = "labflow-&#36;{var.env}-backups"

  lifecycle {
    prevent_destroy = true
  }
}

output "buckets" {
  value = {
    uploads = terraform_data.uploads.output
    backups = terraform_data.backups.output
  }
}</code></pre>
<p>Add <code>backend/data.hcl</code> with one line, <code>path = "../../../state/20-data.tfstate"</code>, then init and apply as before. After running both layers, the <code>state/</code> folder holds <strong>two separate books</strong>, one per layer:</p>
<pre><code class="language-bash">cd ~/iac-lab/capstone/live/prod/20-data
terraform init -backend-config=../../../backend/data.hcl
terraform apply
ls ../../../state</code></pre>
<div class="out"><div class="out">$ ls state
10-network.tfstate
20-data.tfstate</div></div>
<p>Now try to break it. Attempt one: <code>terraform destroy</code> on the data layer:</p>
<div class="out"><div class="out">$ terraform destroy
…
Changes to Outputs:
  - buckets = {
      - backups = "labflow-prod-backups"
      - uploads = "labflow-prod-uploads"
    } -&gt; null

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.

Error: Instance cannot be destroyed

  on main.tf line 13:
  13: resource "terraform_data" "uploads" {

Resource terraform_data.uploads has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
…</div></div>
<p>Blocked at plan time, before anything is touched. Attempt two, subtler: change the variable <code>env</code> from <code>prod</code> to <code>dev</code>. Nobody types "destroy", but the bucket name changes, and a bucket name cannot be edited in place, so Terraform plans to replace the old bucket with a new one:</p>
<div class="out"><div class="out">$ terraform plan -var env=dev
…
Planning failed. Terraform encountered an error while generating this plan.


Error: Instance cannot be destroyed

  on main.tf line 13:
  13: resource "terraform_data" "uploads" {

Resource terraform_data.uploads has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
…</div></div>
<p>Blocked too. At this point the guard looks perfect. It is <strong>not perfect</strong>. The three ways below still delete or abandon your data, and all three were run for real on the authoring machine.</p>
<p><strong>Way one: delete the whole resource block from the code.</strong> The guard lives <em>inside</em> the resource block. Delete the block and you delete the guard, and Terraform sees a resource "no longer in the configuration":</p>
<div class="out"><div class="out">$ (đã xoá khối resource "uploads" khỏi main.tf)
$ terraform plan
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  - destroy

Terraform will perform the following actions:

  # terraform_data.uploads will be destroyed
  # (because terraform_data.uploads is not in configuration)
  - resource "terraform_data" "uploads" {
      - id               = "c0971ffe-f055-e1cd-188d-c9c36529e117" -&gt; null
      - input            = "labflow-prod-uploads" -&gt; null
      - output           = "labflow-prod-uploads" -&gt; null
      - triggers_replace = "labflow-prod-uploads" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.

Changes to Outputs:
  ~ buckets = {
      - uploads = "labflow-prod-uploads"
        # (1 unchanged attribute hidden)
    }
(exit 0)</div></div>
<p>No error at all. This very plan goes through if the reviewer reads only the code diff (a deleted block looks like "tidying up") and not the plan. How to stop it: a PR that removes a <code>prevent_destroy</code> block needs its own reviewer for the data layer (permission by layer, lesson 5.4), and a policy tool (chapter 10) can reject any plan containing <code>destroy</code> in layer 20.</p>
<p><strong>Way two: lose the state book.</strong> The guard only works while Terraform <em>knows</em> the bucket is its own. We move the state file away and plan again:</p>
<div class="out"><div class="out">$ (đã dời sổ 20-data.tfstate đi chỗ khác)
$ terraform plan
…
  # terraform_data.backups will be created
  + resource "terraform_data" "backups" {
      + id               = (known after apply)
      + input            = "labflow-prod-backups"
      + output           = (known after apply)
      + triggers_replace = "labflow-prod-backups"
    }

  # terraform_data.uploads will be created
  + resource "terraform_data" "uploads" {
      + id               = (known after apply)
      + input            = "labflow-prod-uploads"
      + output           = (known after apply)
      + triggers_replace = "labflow-prod-uploads"
    }

Plan: 2 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + buckets = {
      + backups = (known after apply)
      + uploads = (known after apply)
    }
(exit 0)</div></div>
<p>Terraform reports no error. It sees an empty folder and proposes to <strong>create</strong> two buckets (with a real bucket, creating a duplicate name in the same account is usually rejected by the API and the apply fails; with a resource type that allows duplicate names you get a parallel copy). Nothing is being deleted, so the guard has no work to do. When we put the book back:</p>
<div class="out"><div class="out">$ (đã trả sổ về)
$ terraform plan
terraform_data.backups: Refreshing state... [id=e09a743a-56c2-021a-0f84-de5f9fa1a8a2]
terraform_data.uploads: Refreshing state... [id=c0971ffe-f055-e1cd-188d-c9c36529e117]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
(exit 0)</div></div>
<p>This is exactly the story "lose the deed and Terraform thinks the house was never built". Lesson: the book needs a backup (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a> has the <code>backup-state.sh</code> script) and narrow write access.</p>
<p><strong>Way three: not going through Terraform at all.</strong> Someone clicks "Delete bucket" in the dashboard, or a script calls the delete API. <code>prevent_destroy</code> is Terraform's business; the provider's API does not know it exists. What saves you is protection on the provider side (for example Hetzner's <code>delete_protection</code> from lesson 3.4), least-privilege tokens, and <strong>a backup kept somewhere else</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating <code>prevent_destroy</code> as a backup.</strong> It is a lock on the door, not a second safe. It blocks one road only (a plan that contains destroy) and vanishes with the code block that holds it. Precious data needs three layers: a guard in code, protection on the provider side, and a backup whose restore has been rehearsed. GitLab.com learned the third layer at a high price on 31 January 2017: a delete of data on the primary database server by mistake, with changes to data between about 17:20 and 00:00 UTC lost for good, and several backup mechanisms turning out not to work the way everyone assumed. Their lesson: a backup only counts once you have restored from it (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">official postmortem</a>).</p></div>

<h3>One backend configuration, many state books</h3>
<p>Above, the <code>backend "local" {}</code> block is empty and the book's address comes from <code>-backend-config</code>. This is called <em>partial configuration</em>: the shared part lives in code, the part specific to each layer (<code>key</code>) lives in a small file per layer. With real R2 the shape is identical, only <code>local</code> becomes <code>s3</code>. The <code>backend.tf</code> block shared by both layers:</p>
<pre><code class="language-text">terraform {
  # The rest (bucket, key) comes from: terraform init -backend-config=...
  backend "s3" {
    region = "auto"

    # Your Cloudflare account ID (an identifier, not a secret).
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
<p>Do not copy this block as a charm. The <code>s3</code> backend is written for AWS, so by default it calls IAM, STS and the EC2 instance metadata API before it touches the bucket. <strong>R2 is not AWS</strong>: no IAM, no metadata API, no STS. So the <code>skip_*</code> flags switch off each AWS check: <code>skip_credentials_validation</code> (do not ask STS whether the key is valid), <code>skip_metadata_api_check</code> (do not probe EC2 metadata), <code>skip_region_validation</code> (<code>auto</code> is not in AWS's region list), <code>skip_requesting_account_id</code> (do not ask STS "which account am I"), <code>skip_s3_checksum</code> (R2 does not accept some checksum headers that newer SDKs send).</p>
<p><code>use_path_style = true</code> is <strong>required</strong> because R2 uses path-style URLs: <code>https://&lt;account&gt;.r2.cloudflarestorage.com/&lt;bucket&gt;/&lt;key&gt;</code>, not <code>&lt;bucket&gt;.s3.amazonaws.com</code>. On versions: <code>endpoints = {…}</code> needs Terraform 1.6+, <code>use_lockfile</code> needs 1.10+. For the rest (locking, encryption, backups) see lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>.</p>
<p>And each layer gets one very short file, for example <code>backend/network.r2.hcl</code>:</p>
<pre><code class="language-text">bucket = "labflow-tfstate"
key    = "prod/10-network.tfstate"</code></pre>
<p>The init command for the network layer, with the R2 key read from environment variables (lesson 4.2: <code>AWS_ACCESS_KEY_ID</code> and <code>AWS_SECRET_ACCESS_KEY</code> are only the names the s3 backend reads; the values are your R2 key pair):</p>
<pre><code class="language-bash">cd ~/iac-lab/capstone/live/prod/10-network
read -rs AWS_ACCESS_KEY_ID && export AWS_ACCESS_KEY_ID           # paste, Enter
read -rs AWS_SECRET_ACCESS_KEY && export AWS_SECRET_ACCESS_KEY
terraform init -backend-config=../../../backend/network.r2.hcl
terraform plan</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no R2 account, and Terraform here is 1.5.7 while <code>use_lockfile</code> needs 1.10 or later, official from 1.11) — on your machine you should see:</strong> init reports the <code>s3</code> backend configured successfully; after the first apply the bucket <code>labflow-tfstate</code> holds an object <code>prod/10-network.tfstate</code>; while an apply is running a <code>.tflock</code> file sits next to it. <strong>Done when:</strong> you run layer 20 with the <code>data.r2.hcl</code> file and then see <em>two</em> state objects with different names in the bucket.</p></div>
<p>The biggest trap of this style is <strong>forgetting the flag</strong>. Below is real output when you clone the repo to a new place and type <code>terraform init</code> without <code>-backend-config</code>:</p>
<div class="out"><div class="out">$ terraform init   (quên cờ -backend-config)
Initializing the backend...
Successfully configured the backend "local"! Terraform will automatically
use this backend unless the backend configuration changes.
Terraform has been successfully initialized!
$ terraform plan
Plan: 7 to add, 0 to change, 0 to destroy.</div></div>
<p>Terraform happily creates an <em>empty local book</em> and tells you it will create seven resources: things that already exist and are running. If you apply, that is where the fight with "name already exists" begins (or worse, a parallel copy). With an s3 backend the required <code>bucket</code> and <code>key</code> missing makes init stop or ask, so it is easier to notice; with <code>local</code> it is silent. How to stop it: a wrapper script (<code>make init-network</code>, or the pipeline of lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3</a>) always calls init with the right file; and always run <code>terraform plan</code> before trusting that "the plan is clean".</p>

<h3>A check guard: do not let a DNS-only line expose the origin server</h3>
<p>Cloudflare stands in front of your machine: outsiders talk to Cloudflare, and only Cloudflare talks to the machine. That is only true if <strong>the machine's real address is not exposed</strong>. A DNS record without the proxy (called <em>DNS-only</em>, the grey cloud of lesson 2.5) returns the real address directly. Anyone who knows it can call the machine directly and walk around the WAF. Our <code>ssh</code> record is deliberately not proxied (SSH does not pass through an HTTP proxy), so we need a deliberate list of exceptions. The <code>check</code> block in <code>main.tf</code> does exactly that. Suppose someone adds a non-proxied <code>admin</code> record through a file <code>oops.tfvars</code>:</p>
<pre><code class="language-text">extra_records = {
  admin = { name = "admin", type = "A", proxied = false }
}</code></pre>
<pre><code class="language-bash">terraform plan -var-file=oops.tfvars</code></pre>
<div class="out"><div class="out">$ terraform plan -var-file=oops.tfvars
…
Terraform will perform the following actions:

  # module.dns.terraform_data.record["admin"] will be created
  + resource "terraform_data" "record" {
      + id               = (known after apply)
      + input            = {
          + content = "203.0.113.51"
          + name    = "admin.lab.example"
          + proxied = false
          + type    = "A"
        }
      + output           = (known after apply)
      + triggers_replace = "A"
    }

Plan: 1 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  ~ hostnames   = {
      + admin = "admin.lab.example"
        # (3 unchanged attributes hidden)
    }

Warning: Check block assertion failed

  on main.tf line 87, in check "origin_address_hidden":
  87:     condition     = alltrue([for k, r in local.records : r.proxied || contains(var.dns_only_allowed, k)])
    ├────────────────
    │ local.records is object with 4 attributes
    │ var.dns_only_allowed is list of string with 1 element

A DNS-only record exposes the real server address. Allowed DNS-only keys:
ssh.
(exit 0)</div></div>
<p>A <code>Warning: Check block assertion failed</code>: the plan still runs (a <code>check</code> warns, it does not block, lesson 6.2), but you see the sentence "<em>A DNS-only record exposes the real server address</em>" right inside the estimate, and CI can turn it into an error (chapter 10). The second guard is the firewall: in the real version the machine opens ports 80 and 443 only to Cloudflare's address ranges (the list is published on Cloudflare's IP page), so even if the IP leaks, calling the machine directly is stopped by the firewall. Port 22 is open to <em>your own address</em>, never <code>0.0.0.0/0</code>.</p>

<h3>The real version: Hetzner and Cloudflare</h3>
<p>Everything above ran on stand-ins so you could see the plan, the graph, the state. The real version has the <strong>same shape</strong>: a <code>server</code> module, a <code>dns</code> module, layer 10 calling both, layer 20 holding buckets. Only the bodies of the resources change. The lesson's <code>real/</code> folder has all of it; the most important part is the <code>server</code> module (the firewall accepts ports 80 and 443 only from Cloudflare):</p>
<pre><code class="language-text">variable "name" {
  type = string
}

variable "image" {
  type = string
}

variable "server_type" {
  type = string
}

variable "location" {
  type = string
}

variable "ssh_public_key" {
  type = string
}

variable "admin_cidr" {
  type        = string
  description = "Your own address, for SSH. Never 0.0.0.0/0."
}

variable "cloudflare_cidrs" {
  type        = list(string)
  description = "Cloudflare's published address ranges: the only senders allowed on 80 and 443."
}

variable "protect_server" {
  type        = bool
  default     = true
  description = "Hetzner-side delete and rebuild protection. Set false (and apply alone) before replacing or deleting the server."
}

resource "hcloud_ssh_key" "admin" {
  name       = "&#36;{var.name}-admin"
  public_key = var.ssh_public_key
}

resource "hcloud_firewall" "web" {
  name = "&#36;{var.name}-fw"

  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "22"
    source_ips = [var.admin_cidr]
  }

  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "80"
    source_ips = var.cloudflare_cidrs
  }

  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "443"
    source_ips = var.cloudflare_cidrs
  }
}

resource "hcloud_server" "web" {
  name         = var.name
  image        = var.image
  server_type  = var.server_type
  location     = var.location
  ssh_keys     = [hcloud_ssh_key.admin.id]
  firewall_ids = [hcloud_firewall.web.id]

  # The database lives on this disk until the backup drill of lesson 12.4 is done.
  # The provider does NOT lift these locks for you: to replace or delete the server,
  # set protect_server = false and apply that change on its own first.
  delete_protection  = var.protect_server
  rebuild_protection = var.protect_server
}

output "ipv4" {
  value = hcloud_server.web.ipv4_address
}</code></pre>
<p>The two lines <code>delete_protection</code> and <code>rebuild_protection</code> are Hetzner-side locks: they stop a person or script from deleting or rebuilding the machine through the dashboard/API (a mis-click). Both take the same variable <code>protect_server</code> (default <code>true</code>). This lock <strong>blocks Terraform too</strong>: the source of the <code>hcloud</code> provider 1.71.0 (<code>internal/server/resource.go</code>, function <code>resourceServerDelete</code>) simply calls <code>Server.DeleteWithResult</code> and never calls <code>ChangeProtection</code> to switch the lock off first. (The provider documentation has a sentence saying the opposite; the code does not do that, and lesson 3.4 followed the documentation.) The consequence: the plan still shows <code>-/+</code> on the machine, but <strong>the apply is rejected by Hetzner's API because the machine is locked</strong>, exactly as a protection lock should behave. To replace or delete the machine you must set <code>protect_server = false</code> (that is, <code>delete_protection</code> and <code>rebuild_protection</code> both <code>false</code>), apply <em>that change alone</em>, and only then replace the machine. The machine also has <strong>no</strong> <code>prevent_destroy</code> here, because lesson 12.4 will delete it on purpose for the drill; the manual guard in its place is the <code>protect_server</code> variable.</p>
<p><strong>Before the 12.4 drill:</strong> set <code>protect_server = false</code> and apply it as a separate run (the plan must show only <code>1 to change</code> on <code>hcloud_server.web</code>), and only then delete or replace the machine; afterwards set it back to <code>true</code> and apply again. Write exactly these steps into <code>RUNBOOK.md</code> (section "The order to build from zero, and the order to tear down").</p>
<pre><code class="language-bash">terraform apply -var protect_server=false                          # run 1: only unlock
terraform apply -var protect_server=false -replace=module.server.hcloud_server.web   # run 2: replace (or destroy) the machine
terraform apply                                                    # run 3: lock again</code></pre>
<div class="callout warn"><p>The behaviour above was read from the provider 1.71.0 source and has <strong>not been run</strong> on a real Hetzner account (the authoring machine uses no cloud account). On your machine, with the machine locked, the replace <code>apply</code> must fail at the API; after the unlock run it goes through.</p></div>
<p>Layer 10 (<code>live/prod/10-network/main.tf</code>) looks the existing zone up with a data source (lesson 2.5), calls the two modules, and <strong>one</strong> <code>cloudflare_ruleset</code> owns all the zone's custom rules (lesson 5.1):</p>
<pre><code class="language-text">variable "zone_name" {
  type = string
}

variable "admin_cidr" {
  type = string
}

variable "cloudflare_cidrs" {
  type = list(string)
}

variable "ssh_public_key" {
  type = string
}

variable "protect_server" {
  type        = bool
  default     = true
  description = "Set false, and apply that alone, before replacing or deleting the server (lesson 12.4 drill)."
}

variable "blocked_paths" {
  type    = list(string)
  default = ["/.env", "/wp-login.php"]
}

# The zone already exists: look it up, do not manage it.
data "cloudflare_zone" "this" {
  filter = {
    name = var.zone_name
  }
}

locals {
  records = {
    web = { name = "web", type = "A", proxied = true }
    www = { name = "www", type = "CNAME", proxied = true }
    ssh = { name = "ssh", type = "A", proxied = false }
  }
}

module "server" {
  source = "../../../modules/server"

  name             = "labflow-web"
  image            = "ubuntu-24.04"
  server_type      = "cx23"
  location         = "fsn1"
  ssh_public_key   = var.ssh_public_key
  admin_cidr       = var.admin_cidr
  cloudflare_cidrs = var.cloudflare_cidrs
  protect_server   = var.protect_server
}

module "dns" {
  source = "../../../modules/dns"

  zone_id = data.cloudflare_zone.this.id
  zone    = var.zone_name
  ip      = module.server.ipv4
  records = local.records
}

# The only custom-rules ruleset of this zone. It owns EVERY rule of this phase.
resource "cloudflare_ruleset" "waf" {
  zone_id = data.cloudflare_zone.this.id
  name    = "custom rules managed by terraform"
  kind    = "zone"
  phase   = "http_request_firewall_custom"

  rules = [
    for i, p in var.blocked_paths : {
      ref         = "blocked-path-&#36;{i + 1}"
      description = "block &#36;{p}"
      action      = "block"
      expression  = "(http.request.uri.path eq &#92;"&#36;{p}&#92;")"
      enabled     = true
    }
  ]
}

output "server_ipv4" {
  value = module.server.ipv4
}

output "hostnames" {
  value = module.dns.hostnames
}</code></pre>
<p>Layer 20 (<code>live/prod/20-data/main.tf</code>), two buckets with the guard:</p>
<pre><code class="language-text">variable "account_id" {
  type = string
}

variable "env" {
  type    = string
  default = "prod"
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "labflow-&#36;{var.env}-uploads"
  location   = "apac" # a hint, honoured only when the bucket is first created

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_r2_bucket" "backups" {
  account_id = var.account_id
  name       = "labflow-&#36;{var.env}-backups"
  location   = "apac"

  lifecycle {
    prevent_destroy = true
  }
}

output "buckets" {
  value = {
    uploads = cloudflare_r2_bucket.uploads.name
    backups = cloudflare_r2_bucket.backups.name
  }
}</code></pre>
<p>The syntax of the whole <code>real/</code> tree (two providers: Cloudflare and Hetzner) is checked with <code>terraform fmt</code>, which runs without init or any account. The two stand-in layers also pass <code>validate</code>, because they use only built-in providers:</p>
<div class="out"><div class="out">$ terraform fmt -check -recursive      (repo mẫu)
(exit 0)
$ terraform validate   (tầng 10-network)
Success! The configuration is valid.

$ terraform validate   (tầng 20-data)
Success! The configuration is valid.

$ terraform fmt -check -recursive -diff   (thư mục real/ — cấu hình Cloudflare + Hetzner thật)
(exit 0)</div></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine makes no network calls and has no Cloudflare or Hetzner account; <code>fmt</code> proves syntax only, not that attribute names match the provider version) — on your machine you should see:</strong> <strong>Cost warning:</strong> <code>plan</code> is free, but applying layer 10 creates a Hetzner server billed by the hour even while powered off, until you <em>delete</em> it; R2 requires a subscription (with a checkout step) even though it has a free allowance. When you finish, unlock <code>protect_server</code>, run <code>terraform destroy</code> in layer 10, and check the console for leftover servers or IP addresses. in your <code>real/live/prod/10-network</code> folder, <code>terraform init</code> downloads two providers (<code>cloudflare</code> 5.30.0 and <code>hcloud</code> 1.71.0, pinned in <code>versions.tf</code>); <code>terraform validate</code> reports <code>Success!</code>; <code>terraform plan</code> with a narrow-scope token and your <strong>test zone</strong> lists the resources it will create without a permission error. If <code>validate</code> complains about an attribute name, open the provider page on the registry for exactly that version and fix it accordingly. <strong>Done when:</strong> the first plan's <em>to add</em> count equals the number you counted in the code, and no line says <code>destroy</code>.</p></div>

<h3>Import the real zone (a test zone) before the first apply</h3>
<p>If your test zone already holds records and hand-made rules (exactly the "taking over someone else's infrastructure" situation, milestone 6), applying straight away is the fastest way to cause trouble. The procedure from lesson 6.1, applied to this project:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Inventory</span><span class="lz-d">List the records, WAF rules and buckets that exist in the test zone (read-only token).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Import blocks</span><span class="lz-d">One <code>import</code> block per object with its real ID, in a separate file <code>imports.tf</code>.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Plan must be explainable</span><span class="lz-d">No unintended <code>add</code> or <code>destroy</code>. Every <code>~</code> line must be explainable.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Only then add</span><span class="lz-d">Delete <code>imports.tf</code>; new code arrives in a later PR.</span></div>
</div>
<p>This project has two special points. <strong>One: the WAF rules.</strong> A <code>cloudflare_ruleset</code> in the phase <code>http_request_firewall_custom</code> owns <em>every</em> custom rule of the zone. If the zone already has hand-made rules and you let Terraform "create" a new ruleset, the result is an error or an overwrite of the old rules (depending on the provider version); neither is what you want. Import first, then read the plan closely to see which rules the code will write over. File <code>real/live/prod/10-network/imports.tf</code>:</p>
<pre><code class="language-text"># Used ONCE, on the first plan against a zone that already has a hand-made ruleset.
# Replace the angle-bracket parts with the real IDs of your TEST zone, then delete this file.
import {
  to = cloudflare_ruleset.waf
  id = "zones/&lt;zone_id&gt;/&lt;ruleset_id&gt;"
}</code></pre>
<p><strong>Two: the buckets.</strong> An existing R2 bucket is imported with the ID <code>&lt;account_id&gt;/&lt;bucket name&gt;/default</code>, then you compare every attribute. The ID of each resource type is in the <em>Import</em> section at the bottom of the provider's documentation page (the full table is in lesson 6.1; trust the documentation page of the exact version over this text). <strong>Do not use the <code>prevent_destroy</code> guard as an excuse to skip the comparison</strong>: a bucket imported with wrong attributes will make the plan ask for an in-place change, and changing a real bucket's attributes is a real operation.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Cloudflare zone) — on your machine you should see:</strong> after replacing <code>&lt;zone_id&gt;</code> and <code>&lt;ruleset_id&gt;</code> with the real IDs of your test zone, <code>terraform plan</code> says <code>1 to import</code>. For a <code>cloudflare_ruleset</code> whose rules you wrote by hand in code, the plan after import usually also shows an <code>update in-place</code>: the rules appear in a <code>~ rules</code> block if your code differs from reality. <strong>Done when:</strong> there is no unintended <code>add</code> or <code>destroy</code>, you can explain every <code>~</code> line (keep the hand-made rule, or let the code overwrite it), and you apply only once the code matches reality or you deliberately let the code overwrite it. Your real production zone: do not do this step there until you have done it cleanly on the test zone.</p></div>

<h3>From output to Ansible: the bridge between provisioning and configuration</h3>
<p>Terraform is done when it hands you a machine with an address and buckets with names. Ansible's job in 12.2 is to go into that machine. The "contract" between the two is the <strong>outputs</strong> of the two layers: the machine's address, the bucket names. Do not copy the address into the inventory file by hand (lesson 7.1): generate it from the outputs, so a new machine (new address, run 2) flows into the inventory by itself. The script <code>02-inventory.mjs</code> reads <code>terraform output -json</code> from both layers and writes the YAML inventory file:</p>
<pre><code class="language-javascript">// Từ output của hai tầng sang tệp inventory cho Ansible (bài 12.2).
// Chạy SAU 01-chay.mjs (dùng thư mục work/ và state của nó). terraform output là chạy thật;
// Ansible không có trên máy soạn nên inventory chỉ được đọc lại bằng js-yaml, không chạy playbook.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = path.dirname(new URL(import.meta.url).pathname);
const work = path.join(here, 'work');
const out = (layer) =&gt; {
  const dir = path.join(work, 'live/prod', layer);
  const r = spawnSync('terraform', ['output', '-json'], {
    cwd: dir, encoding: 'utf8',
    env: { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: path.join(work, '.tfdata', layer) },
  });
  if (r.status !== 0) throw new Error(r.stderr);
  const j = JSON.parse(r.stdout);
  return Object.fromEntries(Object.entries(j).map(([k, v]) =&gt; [k, v.value]));
};
const net = out('10-network');
const data = out('20-data');

const inventory = {
  all: {
    children: {
      labflow_web: { hosts: { 'labflow-web': { ansible_host: net.server_ipv4, ansible_user: 'deploy' } } },
    },
    vars: { uploads_bucket: data.buckets.uploads, backups_bucket: data.buckets.backups },
  },
};
const text = yaml.dump(inventory, { lineWidth: 100 });
fs.writeFileSync(path.join(here, 'inventory.yml'), text);

const back = yaml.load(fs.readFileSync(path.join(here, 'inventory.yml'), 'utf8'));
console.log('$ node 02-inventory.mjs   (đọc terraform output -json của hai tầng)');
console.log('--- inventory.yml ---');
console.log(text.trimEnd());
console.log('--- đọc lại bằng js-yaml ---');
console.log('khoá cấp cao:', Object.keys(back).join(', '));
console.log('nhóm:', Object.keys(back.all.children).join(', '));
console.log('máy:', Object.keys(back.all.children.labflow_web.hosts).join(', '));
console.log('biến chung:', Object.keys(back.all.vars).join(', '));</code></pre>
<p>The result (the Terraform output is real; Ansible is not on the authoring machine, so the file is only read back with <code>js-yaml</code> to be sure the indentation is valid, and no playbook has been run):</p>
<div class="out"><div class="out">$ node 02-inventory.mjs   (đọc terraform output -json của hai tầng)
--- inventory.yml ---
all:
  children:
    labflow_web:
      hosts:
        labflow-web:
          ansible_host: 203.0.113.51
          ansible_user: deploy
  vars:
    uploads_bucket: labflow-prod-uploads
    backups_bucket: labflow-prod-backups
--- đọc lại bằng js-yaml ---
khoá cấp cao: all
nhóm: labflow_web
máy: labflow-web
biến chung: uploads_bucket, backups_bucket</div></div>
<p>Remember that <code>deploy</code> in <code>ansible_user</code> is the lab's assumed user name: a freshly created machine does not have it at first, and how to create it (cloud-init in chapter 9, or Ansible logging in as <code>root</code> the first time) is the job of 12.2. This bridge is also the easiest place for things to drift apart: rename an output and the inventory breaks. Keep output names as stable as an API.</p>

<h3>The order to build from zero, and the order to tear down</h3>
<p>When lesson 12.4 says "delete the machine and rebuild it, timed", the order below is the script. Write it as a <code>RUNBOOK.md</code> in the repo right now:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Once only</span><span class="lz-t">00-bootstrap</span><span class="lz-d">The state bucket, with a powerful token, then drop the token.</span></div>
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">20-data</span><span class="lz-d">The file bucket and the backup bucket. Built first so the backup target exists.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">10-network</span><span class="lz-d">Machine, firewall, DNS, WAF. Produces the machine's address as an output.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Inventory</span><span class="lz-d">Generated from the outputs of both layers.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Ansible + restore</span><span class="lz-d">12.2 and 12.4: install everything, pull the data back from the backup bucket.</span></div>
</div>
<p><strong>The tear-down order is the reverse, and only half of it</strong>: in a disaster drill you delete the <em>machine</em> (and maybe DNS) in layer 10 and <strong>never</strong> touch layer 20. If the drill needs a <code>destroy</code> in layer 20, the script is wrong, because the backup bucket is what you need to rebuild. The <code>prevent_destroy</code> guard in layer 20 does its job here: it refuses even when you type in the wrong folder. In layer 10 the guard is the Hetzner lock: <strong>before deleting the machine</strong>, set <code>protect_server = false</code> and apply it as a separate run (see the "real version" section), then delete; <code>RUNBOOK.md</code> must contain this step, or lesson 12.4 will stop at a Hetzner API error. Layer 00 deserves one line in the runbook too: where its book lives and how it is backed up (section "Three layers and a cradle").</p>

<h3>The attacker's corner: a leaked origin, leaked keys, and one command that reached too far</h3>
<ul>
<li><strong>Going around the WAF through the origin address.</strong> A WAF only filters what passes through Cloudflare. Someone who finds the origin IP (from a DNS-only record, from a <code>.tfstate</code> or tfvars file pushed to a public repo by mistake, from old DNS history) calls the machine directly and skips every rule you wrote. Defence: a firewall accepting 80/443 only from Cloudflare's ranges (the real version above), the <code>check</code> guard above, a private infrastructure repo, and changing the machine's address if you suspect it leaked (one machine replacement, run 2).</li>
<li><strong>A token as big as the whole account.</strong> A Cloudflare token that can edit everything, sitting in the CI environment variables, is a master key. In 2025, <code>tj-actions/changed-files</code> was modified to leak secrets in CI logs (<a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">GHSA-mrrh-fwg8-r2c3</a>). Defence: one narrow-scope token per layer (table above), and tokens that expire and open only behind the approval gate (lesson 11.2; OIDC replaces long-lived keys on AWS/GCP/Azure, but not Cloudflare tokens yet).</li>
<li><strong>A command with a longer reach than you think.</strong> In February 2017 the AWS S3 us-east-1 outage began with an operational command in which one parameter was typed wrongly, and the command removed more servers than intended (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">AWS's write-up</a>). One book for all infrastructure means one <code>destroy</code> command with a reach of "everything". Split into layers, give each layer its own token and its own reviewer to limit that reach (lesson 5.4).</li>
<li><strong>Test data landing in the real bucket.</strong> On 10 October 2026, running tests on a personal machine with a real R2 key left junk in the production bucket, and 98 files had to be cleaned by hand (cuongthai.com's own operations log). In this repo: the variable <code>env</code> goes into the <em>bucket name</em>, dev uses a different token from prod, and the dev token has no rights on the prod bucket. A mistake is refused at the permission layer, not discovered at clean-up time.</li>
</ul>

<h3>What Terraform stops, and what it does NOT stop</h3>
<p>The goal of IaC is not "never have an incident" but "incidents you can read and rebuild from". The table puts cuongthai.com's real incidents and some common mistakes in the right place:</p>
<table><thead><tr><th>What happened</th><th>Does Terraform in this lesson stop it?</th><th>What else is needed</th></tr></thead><tbody>
<tr><td>A DNS record edited by hand in the dashboard</td><td>Detects it (the next plan shows <code>~</code>), does not prevent it</td><td>Scheduled plans (6.2, 12.3); read-only dashboard access</td></tr>
<tr><td>A bucket deleted by mistake through Terraform</td><td>Yes, if the guard is still in the code</td><td>A separate reviewer for the data layer</td></tr>
<tr><td>A bucket deleted through the dashboard or API</td><td>No</td><td>Provider-side lock, least-privilege tokens, a backup elsewhere</td></tr>
<tr><td><code>deploy-nha.sh</code> never deployed nginx changes (the file was bind-mounted, outside the Docker image)</td><td>No: it lives <em>inside</em> the machine</td><td>Ansible manages that file and reloads nginx (12.2)</td></tr>
<tr><td>An sshd drop-in named <code>70-…</code> losing to <code>50-cloud-init</code>: "written" but not in effect</td><td>No</td><td>Check the effective value with <code>sshd -T</code> (lesson 7.5)</td></tr>
<tr><td>VPS disk full because of build cache</td><td>No (Terraform does not look at the disk)</td><td>Disk monitoring, scheduled clean-up</td></tr>
<tr><td>Image built from the wrong Dockerfile, build green but API dead with 502</td><td>No</td><td>A check before pushing, a smoke test after deploy</td></tr>
<tr><td>Plan says "No changes" but the web is down</td><td>No: a plan only compares configuration with the book, it does not measure health</td><td>Monitoring and smoke tests outside Terraform</td></tr>
</tbody></table>
<p>The last row is the easiest to forget: <code>No changes</code> means <em>the resources Terraform manages match the code</em>, not <em>the system is healthy</em>.</p>

<h3>What about cuongthai.com, and when you do not need this yet</h3>
<p>cuongthai.com today is one VPS running Docker Compose, one operator, deploys by a hand-run script, images and videos on R2. What it has is <em>not wrong</em>: one person, one machine and few DNS records are well served by discipline and a script. Building the three layers of this lesson for cuongthai.com itself would be overkill if the goal is only "the web runs fine".</p>
<p>When Terraform becomes worth it, from cheapest to most expensive: (1) <strong>the R2 buckets and the DNS records</strong> first (imported, milestone 6): they rarely change, losing them hurts, and they do not yet ask you to replace a machine; (2) when a <strong>second person</strong> edits the infrastructure, or a second environment (dev/prod) appears; (3) when you want to <strong>prove it can be rebuilt</strong> (lesson 12.4) instead of just believing it. The machine should be the <em>last</em> thing to go into Terraform, because it is the one with data on its disk and the one that hurts most when changed wrongly. For a SWP391 team project where two of you edit DNS and buckets, condition (2) is already met.</p>

<h3>What if…</h3>
<ul>
<li><strong>What if an apply dies halfway</strong> (machine quota exhausted, network lost)? The machine may exist while DNS has not changed. The book records exactly what finished. Run <code>terraform plan</code> again: it proposes only what is missing. That is why declarative beats a script: a script re-run from the top may create duplicates.</li>
<li><strong>What if the layer-10 Cloudflare token leaks?</strong> Whoever holds it can edit the DNS and WAF of one test zone; it cannot touch R2 or read the state book. Revoke it, create a new token, run a plan to see whether anyone changed anything (a foreign record will show up in the scheduled plan).</li>
<li><strong>What if the state bucket is deleted?</strong> Every layer loses its book at once ("Way two" above, multiplied by the number of layers). R2 keeps no version history of the state (lesson 4.2: R2 has no bucket versioning yet), so deleting or overwriting the state object loses it. You must back it up yourself: run <code>backup-state.sh</code> on a schedule and keep the copy elsewhere. Rebuilding the book with <code>terraform import</code> is the last resort.</li>
<li><strong>What if a teammate applies layer 10 while you are applying?</strong> The backend lock (<code>use_lockfile</code>, lesson 4.2) rejects the second run. That is why it must be on from day one.</li>
</ul>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Every infrastructure change goes through a pull request with the plan attached</strong>, and the reviewer reads the plan, not only the diff. Apply runs from CI after approval, not from a laptop (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3</a>, chapter 11).</li>
<li><strong>No hand edits in the console.</strong> A hand edit is drift. Write access to dashboards is usually given to a few people; everyone else is read-only.</li>
<li><strong>One state, one narrow token and one review group per layer</strong> (<code>CODEOWNERS</code> by folder, lesson 5.4). The data layer has its own reviewer.</li>
<li><strong>Remote state with a lock, encryption and narrow read access</strong>, plus a backup and runbooks for "state broken" and "lock stuck" (lessons 4.2–4.4).</li>
<li><strong>Scan the configuration in the pipeline</strong> (firewall open to <code>0.0.0.0/0</code>, public buckets) and <strong>check drift on a schedule</strong> (chapter 10, lesson 6.2).</li>
<li><strong>On an outsourcing project</strong> (like FPT Software), a DevOps intern's first week is often <em>taking over</em> Terraform someone else wrote, sometimes with the client's own conventions. The first job is not to apply: <code>terraform init</code> with read access, <code>terraform state list</code> to see what the book holds, <code>terraform plan</code> to see whether code and reality disagree, then read the folder tree to learn the layer boundaries. A clean plan in week one is evidence you understand the repo; a plan with a <code>destroy</code> nobody can explain is a sign to stop and ask.</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "You have a VPS, a Cloudflare domain and a few buckets. If you manage them with Terraform, how do you split the configuration?"</strong></p>
<p>Model answer: "I split by how often things change and how much damage a mistake does. One layer for data (buckets), with <code>prevent_destroy</code> and few people allowed to apply. One layer for network (machine, firewall, DNS, WAF), because DNS depends on the machine's IP and must change in the same run. One state per layer, so a wrong command touches one layer." Follow-up: <em>"Why are DNS and the machine in the same layer?"</em> Because split apart, replacing the machine needs two applies and leaves a gap where DNS points at the old machine. Common mistake: one long <code>main.tf</code> for everything; or one state per resource.</p>
<p><strong>2. (Fresher → 1 year) "A resource already exists on Cloudflare. How do you bring it into Terraform without breaking it?"</strong></p>
<p>Model answer: "I use an <code>import</code> block with the real ID, in a separate file; the plan must show no unintended add or destroy. If the plan has <code>~</code> lines (a hand-written ruleset usually does), I compare each difference and decide whether to fix the code or let the code overwrite. Only after that do I add new code. For a WAF ruleset I also remember it owns the whole phase." Follow-up: <em>"Once the plan is clean, what risk remains?"</em> Provider attributes that cannot be read, or resource types that do not support import (lesson 6.1). Common mistake: writing the code from memory and then applying.</p>
<p><strong>3. (1–2 years) "Two engineers apply at the same time: what happens? And is <code>prevent_destroy</code> enough to protect a data bucket?"</strong></p>
<p>Model answer: "A remote backend with a lock: the second run is refused until the first finishes. <code>prevent_destroy</code> is not enough: it only blocks a plan that contains destroy and disappears with the code block; it does not block a delete through the dashboard/API and does not replace backups. I add a provider-side lock, least-privilege tokens, a separate reviewer for the data layer, and a backup whose restore has been rehearsed." Follow-up: <em>"How do you prove the backup is usable?"</em> A timed restore drill (lesson 12.4). Common mistake: answering "with <code>prevent_destroy</code> it is safe".</p>
<p><strong>4. (3+ years) "Design permissions and blast radius for three environments, dev, staging and prod, on one Cloudflare account and one VPS provider."</strong></p>
<p>Model answer: "One state with its own lock per environment and per layer; Cloudflare tokens scoped by zone and permission group, never account-wide tokens; apply from CI with an approval-gated environment for prod that holds the narrow, expiring tokens (Cloudflare cannot exchange OIDC for a token yet; use OIDC where the cloud supports it); internal modules with versions, and prod pins the version that passed staging. The prod data layer has its own reviewer and provider-side protection. Scheduled drift checks; runbooks for broken state and stuck locks." Follow-up: <em>"Is a single shared account acceptable?"</em> Yes if tokens are scoped and buckets are separated by name; for stronger isolation (compliance, billing) use separate accounts. Common mistake: using workspaces for prod/dev on one bucket and one token (lesson 5.3).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build the folder <code>~/iac-lab/capstone</code> with exactly the files from "Run 1" and "Run 3" (<code>modules/server/main.tf</code>, <code>modules/dns/main.tf</code>, <code>live/prod/10-network/main.tf</code>, <code>live/prod/20-data/main.tf</code>, <code>backend/network.hcl</code>, <code>backend/data.hcl</code>). Run init, plan and apply for both layers.</li>
<li>Run <code>terraform plan -var image=debian-12</code> in layer 10. Find in the plan: which line says <code>must be replaced</code>, and which other resources switch to <code>~</code> as a result. Write one sentence explaining why.</li>
<li>In layer 20, run <code>terraform destroy</code>, then delete the <code>uploads</code> block from <code>main.tf</code> and run <code>terraform plan</code>. Compare the two results and write down why one is blocked and the other is not. Put the block back.</li>
<li>Add the non-proxied <code>admin</code> record through <code>oops.tfvars</code> and run a plan; find the line <code>Warning: Check block assertion failed</code>.</li>
<li>Write a short <code>RUNBOOK.md</code>: the build-from-zero order (the five steps above), which line must <em>never</em> run <code>destroy</code>, and the step <em>before the 12.4 drill</em>: set <code>protect_server = false</code>, apply it as a separate run, and only then delete the machine.</li>
</ol><p><strong>Done when:</strong> step 2 gives <code>Plan: 1 to add, 3 to change, 1 to destroy</code> (with exactly the three DNS records of this lesson; adding an A record raises the "to change" count), step 3 gives one <code>Instance cannot be destroyed</code> error and one plan with <code>1 to destroy</code> and no error, step 4 gives a warning (not an error), and <code>RUNBOOK.md</code> has all five steps plus the <code>protect_server</code> unlock step. Do this on a real zone or real machine only after the "Not run in this lesson" notes, with a narrow token and a test zone.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Layer</span><span class="v">A group of resources with its own folder and state book, split by how often they change and how much damage a mistake does.</span></div>
<div class="kv"><span class="k">Bootstrap</span><span class="v">The configuration that builds the bucket holding the state; run once with local state because it must exist before every layer.</span></div>
<div class="kv"><span class="k">Partial backend configuration</span><span class="v">A <code>backend</code> block that leaves the per-layer part empty, filled in at init time with <code>-backend-config</code>.</span></div>
<div class="kv"><span class="k">Stand-in</span><span class="v">The built-in <code>terraform_data</code> resource used in place of a real resource so you can practise without an account.</span></div>
<div class="kv"><span class="k">Known after apply</span><span class="v">A value Terraform cannot compute at plan time, such as the IP of a machine about to be created; resources using it are dragged along.</span></div>
<div class="kv"><span class="k">prevent_destroy</span><span class="v">A guard inside a resource block that makes a plan fail if it would delete that resource; it disappears with the block.</span></div>
<div class="kv"><span class="k">DNS-only</span><span class="v">A Cloudflare record that returns the machine's real address, not passing through the WAF; use it deliberately, like <code>ssh</code>.</span></div>
<div class="kv"><span class="k">Blast radius</span><span class="v">The part of the system that breaks if one command goes wrong; split layers and narrow tokens to shrink it.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Real infrastructure is split into layers by <em>how often it changes and how much a mistake costs</em>: the cradle (state), data, network; each layer has its own book, its own token and its own review group.</li>
<li>What must change together lives in the same layer: DNS holds the machine's IP address so it goes with the machine; replace the machine and the IP and DNS change in one plan.</li>
<li>Reading a plan means searching for <code>must be replaced</code> and <code>destroy</code> first; one line of code can drag several resources along.</li>
<li><code>prevent_destroy</code> blocks one road and disappears with its code block; deleting through the dashboard, losing the book, or deleting the block all get past it. You also need a provider-side lock and a backup that has been rehearsed.</li>
<li>One backend block serves every layer through partial configuration; forgetting the flag silently creates an empty book, so always read the plan before trusting it.</li>
<li>Terraform delivers an empty machine and an address; its outputs are the contract with Ansible (12.2). A clean plan does not mean the web is healthy.</li>
</ul>

<h3>📚 Further reading</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">The official page on state: why it exists, what it holds, and the clear-text secrets inside.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Terraform — s3 backend</span><span class="lc-sub">The backend arguments used for R2 (endpoints, use_path_style, use_lockfile), version by version.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider on the registry</span><span class="lc-sub">Attribute names, examples and the Import section of each resource type: DNS record, ruleset, R2 bucket.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">Terraform — Import</span><span class="lc-sub">The <code>import</code> block and how to bring existing resources into code.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">AWS — summary of the S3 us-east-1 event, 02/2017</span><span class="lc-sub">An operational command with a wrong parameter, and the lesson about how far one command reaches.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.1 · Terraform cho cả một hệ thống</span>
<h2>Dựng hạ tầng LabFlow từ số 0 bằng Terraform: ba tầng, ba cuốn sổ, và những chốt giữ cho dữ liệu khỏi bị xoá nhầm</h2>
<p class="lead">Chương 2–6 dạy từng mảnh: bản ghi DNS, bucket, state, module, import, drift. Bài này ghép chúng thành một cái máy: một VPS có tường lửa, DNS Cloudflare, luật WAF, hai bucket R2 và state từ xa trên R2, chia thành các tầng có sổ riêng. Học xong bạn dựng được bộ khung đó, đọc được plan khi thay cả máy chủ, và biết chốt nào chặn được xoá nhầm, chốt nào không.</p>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Node 22+, bash/zsh (Windows dùng WSL), và Terraform. <strong>Hai mức phiên bản:</strong> phần chạy thử (đóng thế bằng <code>terraform_data</code>) chạy được từ Terraform <strong>1.5</strong> trở lên; còn thư mục <code>real/</code> và backend R2 đặt <code>required_version = "&gt;= 1.11.0"</code> vì <code>use_lockfile</code> cần 1.10 trở lên (chính thức từ 1.11) và <code>endpoints = { s3 = … }</code> cần 1.6 trở lên, nên cần Terraform <strong>≥ 1.11</strong> (bản hiện hành lúc viết là 1.17.3). Hãy gõ <code>terraform version</code> để kiểm trước; chạy <code>terraform init</code> trên <code>real/</code> bằng 1.5 sẽ báo <code>Unsupported Terraform Core version</code>. Phần chạy thử <strong>không cần mạng hay tài khoản</strong>: máy chủ, bản ghi DNS và bucket được đóng thế bằng <code>terraform_data</code> (tài nguyên dựng sẵn của Terraform, không gọi ra ngoài). Phần Hetzner + Cloudflare thật chỉ in ra, bạn chạy trên tài khoản thử của mình. Output trong bài là của Terraform <strong>1.5.7</strong> trên macOS arm64 (một lần chạy; ID, địa chỉ IP và thứ tự các dòng chạy song song sẽ khác ở máy bạn).</p>

<h3>Chương cuối: từ nấu từng món sang nấu cả bữa tiệc</h3>
<p>Mấy chương trước giống học nấu từng món: luộc rau, kho cá, nấu canh. Chương 12 là nấu cả bữa tiệc theo một tờ công thức, rồi <strong>đập bếp đi dựng lại</strong> xem tờ công thức có đủ không. Bốn bài của chương chia việc như sau:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">12.1 — bài này</span><span class="lz-t">Terraform</span><span class="lz-d">Cấp phát: máy, tường lửa, DNS, WAF, bucket, sổ state.</span></div>
<div class="lz-step"><span class="lz-k">12.2</span><span class="lz-t">Ansible</span><span class="lz-d">Cấu hình bên trong máy: siết SSH, Docker, nginx, Compose, sao lưu.</span></div>
<div class="lz-step"><span class="lz-k">12.3</span><span class="lz-t">Pipeline</span><span class="lz-d">GitHub Actions chạy plan/apply có người duyệt.</span></div>
<div class="lz-step"><span class="lz-k">12.4</span><span class="lz-t">Diễn tập</span><span class="lz-d">Xoá máy, dựng lại, bấm giờ, phục hồi dữ liệu.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State: backend S3, khoá và lệch cấu hình</a>: state là cuốn sổ Terraform tin, nó nằm ở một kho chung có khoá để hai người không apply cùng lúc, và cấu hình sửa tay ngoài Terraform sẽ làm sổ lệch khỏi đời thực. Bài này không giảng lại. Nó dùng các ý đó để quyết định <em>cắt sổ ở đâu</em> và <em>đặt chốt ở đâu</em> cho một hệ thống thật.</p></div>
<p>Các bài dưới đây đã dạy từng mảnh, bài này chỉ nhắc tên và dùng: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">2.5</a> (bản ghi DNS và bucket R2), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4</a> (<code>prevent_destroy</code>), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a> (backend s3 trỏ vào R2), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-1-module">5.1</a> (module "site"), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">5.4</a> (cắt tầng, giới hạn phạm vi ảnh hưởng), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1</a> (import). Phần mới của bài: <strong>ghép chúng lại, và thấy chúng tác động lẫn nhau</strong>: đổi ảnh hệ điều hành thì địa chỉ IP đổi, DNS phải đổi theo; chốt <code>prevent_destroy</code> đứng ở đâu và đổ ở đâu.</p>

<h3>Bước 0: kiểm kê, cái gì đang dựng tay và nó thuộc tầng nào</h3>
<p>Muốn đưa hạ tầng vào code thì phải liệt kê nó trước (mốc dự án 0 của khoá). Bảng dưới là bản kiểm kê của LabFlow, theo kiến trúc giống cuongthai.com: Cloudflare đứng trước, một VPS chạy Docker Compose, ảnh và video trên R2. Cột cuối là câu hỏi quan trọng nhất của mọi tài nguyên: <em>mất nó thì sao?</em></p>
<table><thead><tr><th>Thứ đang dựng tay</th><th>Tài nguyên Terraform (provider)</th><th>Tầng</th><th>Mất nó thì</th></tr></thead><tbody>
<tr><td>Cái máy ảo (VPS)</td><td><code>hcloud_server</code> (Hetzner)</td><td>10-network</td><td>Web sập; dựng lại được, nhưng dữ liệu nằm trên đĩa của nó thì không</td></tr>
<tr><td>Tường lửa của máy</td><td><code>hcloud_firewall</code></td><td>10-network</td><td>Mở toang hoặc đóng chặt; sửa lại được</td></tr>
<tr><td>Bản ghi DNS</td><td><code>cloudflare_dns_record</code></td><td>10-network</td><td>Tên miền không vào được; sửa lại được</td></tr>
<tr><td>Luật WAF (tường lửa ứng dụng web)</td><td><code>cloudflare_ruleset</code></td><td>10-network</td><td>Mất lớp chặn; dựng lại từ code</td></tr>
<tr><td>Bucket ảnh/video người dùng tải lên</td><td><code>cloudflare_r2_bucket</code></td><td>20-data</td><td><strong>Mất tệp của người dùng. Không dựng lại từ code được.</strong></td></tr>
<tr><td>Bucket giữ bản sao lưu CSDL</td><td><code>cloudflare_r2_bucket</code></td><td>20-data</td><td><strong>Mất đường lùi cuối cùng.</strong></td></tr>
<tr><td>Bucket giữ các cuốn sổ state</td><td><code>cloudflare_r2_bucket</code></td><td>00-bootstrap</td><td>Mất sổ: Terraform tưởng nhà chưa xây</td></tr>
</tbody></table>
<p>Còn những thứ <strong>không</strong> nằm trong bảng: tệp cấu hình nginx, tệp Compose, tệp <code>.env</code>, dữ liệu PostgreSQL. Chúng nằm <em>bên trong</em> máy. Terraform chỉ giao cho bạn một cái máy trống có địa chỉ; việc đưa nginx, Docker và dữ liệu vào là của Ansible (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2</a>) và của phục hồi sao lưu (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">12.4</a>). Hai mảng này gặp nhau ở một chỗ duy nhất: các <em>output</em> của Terraform (mục "Từ output sang Ansible" ở dưới).</p>

<h3>Ba tầng và một cái nôi</h3>
<p>Tầng (layer) là một nhóm tài nguyên có thư mục và cuốn sổ state riêng (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">5.4</a>). Liên tưởng: một căn nhà có sổ đỏ riêng cho đất, sổ riêng cho phần xây, sổ riêng cho nội thất. Sửa nội thất không đụng tới sổ đất. Cho dự án này:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">00-bootstrap — cái nôi</div><div class="lz-nsub">Một bucket R2 giữ sổ của mọi tầng khác. Dựng một lần bằng state cục bộ, vì nó phải có <em>trước</em> khi có chỗ để cất sổ (con gà và quả trứng của bài 4.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">20-data — thứ quý nhất</div><div class="lz-nsub">Hai bucket R2: tệp người dùng và sao lưu. Đổi rất hiếm, mất là mất thật. Mọi tài nguyên có <code>prevent_destroy</code>. Dựng trước để chỗ nhận sao lưu có sẵn.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">10-network — thứ dựng lại được</div><div class="lz-nsub">VPS, tường lửa, bản ghi DNS, luật WAF. Đổi thường hơn; hỏng thì web sập nhưng sửa lại từ code.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bên trong máy — không phải Terraform</div><div class="lz-nsub">nginx, Docker, Compose, PostgreSQL: Ansible (12.2). Đọc output của hai tầng trên qua một tệp inventory.</div></div></div>
</div>
<p><strong>Con gà và quả trứng: cái nôi cất sổ ở đâu?</strong> Mọi tầng khác cất sổ trong bucket <code>labflow-tfstate</code>, nhưng bucket đó phải do ai đó tạo ra, mà chính Terraform là thứ cần một chỗ cất sổ trước khi tạo. Lối thoát: tầng 00 chạy <em>một lần</em> với state cục bộ (không khai báo <code>backend</code>), bằng token mạnh. Toàn bộ <code>real/00-bootstrap/main.tf</code> chỉ có một tài nguyên:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.11.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN: R2 edit, used once

variable "account_id" {
  type = string
}

# Giữ state của mọi tầng khác. Cấu hình này dùng state CỤC BỘ.
resource "cloudflare_r2_bucket" "tfstate" {
  account_id = var.account_id
  name       = "labflow-tfstate"

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<pre><code class="language-bash">cd real/00-bootstrap
export CLOUDFLARE_API_TOKEN=...      # token "dựng nôi": sửa R2 cấp tài khoản
terraform init
terraform apply -var account_id=&lt;account_id&gt;
unset CLOUDFLARE_API_TOKEN           # xong là bỏ token mạnh khỏi shell</code></pre>
<p>Còn <strong>sổ của chính tầng 00</strong> thì sao? Sau lượt apply, nó là một tệp <code>terraform.tfstate</code> nằm cạnh <code>main.tf</code>. Có hai cách, mỗi cách có giá:</p>
<table><thead><tr><th>Cách</th><th>Làm gì</th><th>Giá phải trả</th></tr></thead><tbody>
<tr><td><strong>A. Để sổ ở lại máy</strong> (khuyên dùng cho lab)</td><td>Giữ tệp <code>terraform.tfstate</code> cục bộ; <code>.gitignore</code> đã loại <code>*.tfstate</code>. Sao lưu <strong>ngoài repo</strong> (ổ khác, kho mật khẩu), vì state có thể chứa dữ liệu nhạy cảm nên không commit.</td><td>Sổ chỉ nằm trên một máy; mất máy là mất sổ. Nhưng tầng này chỉ có <em>một</em> tài nguyên: dựng lại sổ bằng một khối <code>import</code> là xong, rẻ. Và người apply tầng 00 phải đang cầm sổ đó.</td></tr>
<tr><td><strong>B. Dời sổ lên chính bucket đó</strong></td><td>Thêm khối <code>backend "s3"</code> (như tầng 10, với <code>key = "bootstrap/00.tfstate"</code>) rồi chạy <code>terraform init -migrate-state -backend-config=…</code>.</td><td>Cuốn sổ mô tả cái bucket nằm <em>trong</em> bucket đó: bucket hỏng thì không đọc được sổ để sửa nó. Mỗi lần đụng tầng 00 lại cần cặp khoá R2, và sổ của tầng 00 cũng phải được sao lưu như các sổ khác.</td></tr>
</tbody></table>
<p>Cách A đơn giản và đủ cho một bucket duy nhất; cách B gọn hơn nếu nhiều người cùng vận hành tầng 00. Cả hai đều phải trả lời được câu phỏng vấn kinh điển "ai giữ sổ của người giữ sổ?". Dù chọn cách nào, <code>prevent_destroy</code> trong khối trên là chốt cuối chặn <code>terraform destroy</code> ở tầng này.</p>
<p><strong>Vì sao VPS và DNS cùng một tầng?</strong> Bảng 5.4 xếp "máy chạy ứng dụng" vào tầng riêng, vì ở công ty có nhiều máy và nhiều đội. Ở đây chỉ có một máy, và bản ghi DNS chứa <em>địa chỉ IP của máy đó</em>. Thay máy thì IP đổi, DNS phải đổi cùng lượt. Nếu tách hai tầng, bạn có hai lần apply với một khoảng hở: máy mới đã lên, DNS còn trỏ vào máy cũ đã chết. Ranh giới tầng là quyết định thiết kế theo <em>cái gì phải đổi cùng nhau</em>, không phải luật.</p>
<p>Mỗi tầng cũng nên có <strong>chìa khoá riêng</strong>, để lộ một chìa thì chỉ mất một tầng:</p>
<table><thead><tr><th>Chìa</th><th>Dùng ở đâu</th><th>Quyền cần</th><th>Vì sao tách</th></tr></thead><tbody>
<tr><td>Token Cloudflare "dựng nôi"</td><td>00-bootstrap, một lần</td><td>Sửa R2 ở cấp tài khoản</td><td>Mạnh, nên chỉ dùng một lần rồi bỏ khỏi shell</td></tr>
<tr><td>Cặp khoá R2 của backend</td><td>Mọi tầng, lúc init/plan/apply</td><td>Đọc/ghi <em>đối tượng</em> trong đúng bucket state</td><td>Không tạo/xoá được bucket</td></tr>
<tr><td>Token Cloudflare cho 10-network</td><td>Tầng 10</td><td>Sửa DNS và luật WAF của <em>một</em> zone</td><td>Không chạm được R2</td></tr>
<tr><td>Token Cloudflare cho 20-data</td><td>Tầng 20</td><td>Sửa R2</td><td>Không chạm được DNS</td></tr>
<tr><td><code>HCLOUD_TOKEN</code> của Hetzner</td><td>Tầng 10</td><td>Đọc và ghi, trong <em>một</em> project</td><td>Token Hetzner gắn với một project; dùng project riêng cho lab</td></tr>
</tbody></table>
<p>Tên nhóm quyền trên trang tạo token Cloudflare đổi theo thời gian; hãy đối chiếu với trang đó khi tạo, và chọn <strong>đúng zone thử</strong>, không chọn "tất cả zone".</p>

<h3>Cây repo</h3>
<p>Repo mẫu dưới đây là thứ bạn sắp dựng. Đây là output thật của <code>find</code> trên thư mục chạy thử (bản đóng thế, chưa có tầng 00 và các tệp provider thật):</p>
<div class="out"><div class="out">./.gitignore
./backend/data.hcl
./backend/network.hcl
./live/prod/10-network/main.tf
./live/prod/20-data/main.tf
./modules/dns/main.tf
./modules/server/main.tf</div></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">live/prod/&lt;tầng&gt;/</span><span class="lz-v">Mỗi thư mục một root module (nơi bạn gõ lệnh) và một cuốn sổ. Đường dẫn tự nói bạn đang đụng gì.</span></div>
<div class="lz-layer"><span class="lz-k">modules/</span><span class="lz-v">Bản thiết kế dùng chung: <code>server</code> (máy + tường lửa), <code>dns</code> (bản ghi). Không có backend, không apply trực tiếp.</span></div>
<div class="lz-layer"><span class="lz-k">backend/</span><span class="lz-v">Địa chỉ cuốn sổ của từng tầng. Tách khỏi mã để cùng một khối <code>backend</code> dùng cho mọi tầng.</span></div>
<div class="lz-layer"><span class="lz-k">.gitignore</span><span class="lz-v">Không commit <code>.terraform/</code>, <code>*.tfstate</code>, <code>*.tfplan</code>. State chứa bí mật dạng rõ.</span></div>
</div>

<h3>Chạy thử 1: dựng tầng 10-network (không cần tài khoản nào)</h3>
<p>Tạo <code>~/iac-lab/capstone</code> và chép đúng bốn tệp dưới đây. Trong chúng, <code>terraform_data</code> đóng vai tài nguyên thật; bên cạnh mỗi cái có ghi nó đóng thế cho gì. Module <code>server</code> (tệp <code>modules/server/main.tf</code>): máy, tường lửa, và một tài nguyên nối hai thứ đó lại, như <code>hcloud_firewall_attachment</code> thật:</p>
<pre><code class="language-text">variable "name" {
  type = string
}

variable "image" {
  type = string
}

variable "open_ports" {
  type = list(number)
}

variable "admin_cidr" {
  type = string
}

# Đóng thế hcloud_server. Ảnh mới nghĩa là máy mới.
resource "terraform_data" "server" {
  triggers_replace = var.image

  input = {
    name  = var.name
    image = var.image
  }
}

# Đóng thế hcloud_firewall.
resource "terraform_data" "firewall" {
  input = {
    name       = "&#36;{var.name}-fw"
    web_ports  = var.open_ports
    ssh_source = var.admin_cidr
  }
}

# Đóng thế hcloud_firewall_attachment: nối hai thứ lại.
resource "terraform_data" "attachment" {
  input = {
    server   = terraform_data.server.id
    firewall = terraform_data.firewall.id
  }
}

output "ipv4" {
  description = "Stand-in address in 203.0.113.0/24 (documentation range). A new server gets a new one."
  value       = cidrhost("203.0.113.0/24", parseint(substr(md5(terraform_data.server.id), 0, 2), 16) % 250 + 1)
}</code></pre>
<p>Có hai chỗ cần để ý. <code>triggers_replace = var.image</code>: đổi ảnh hệ điều hành nghĩa là <strong>thay cả máy</strong> (đúng với máy thật: ảnh chỉ chọn lúc tạo). Và output <code>ipv4</code> lấy một địa chỉ trong dải <code>203.0.113.0/24</code> (dải dành cho tài liệu, không phải máy thật) tính từ ID của máy: máy mới thì địa chỉ mới, giống VPS thật cấp IP mới. Ở bản thật, dòng đó là <code>hcloud_server.web.ipv4_address</code>.</p>
<p>Biểu thức <code>cidrhost("203.0.113.0/24", parseint(substr(md5(terraform_data.server.id), 0, 2), 16) % 250 + 1)</code> trông dày, nhưng đọc từ trong ra ngoài chỉ là bốn bước: <code>md5(…)</code> băm ID máy thành chuỗi 32 ký tự hex; <code>substr(…, 0, 2)</code> lấy hai ký tự đầu (ví dụ <code>a3</code>); <code>parseint(…, 16)</code> đọc nó như số thập lục phân (<code>a3</code> thành 163); <code>% 250 + 1</code> ép vào khoảng 1–250 (163 thành 164); cuối cùng <code>cidrhost("203.0.113.0/24", 164)</code> chọn địa chỉ thứ 164 trong dải, tức <code>203.0.113.164</code>. Nói gọn: <strong>băm ID thành số 1–250, rồi chọn địa chỉ thứ N trong dải</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">md5 + substr</span><span class="lz-d">ID máy thành hai ký tự hex, ví dụ <code>a3</code>.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">parseint(…, 16)</span><span class="lz-d">Hex thành số: <code>a3</code> là 163.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">% 250 + 1</span><span class="lz-d">Ép vào 1–250 để khỏi trúng địa chỉ mạng và quảng bá: 164.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">cidrhost</span><span class="lz-d">Địa chỉ thứ 164 của dải: <code>203.0.113.164</code>.</span></div>
</div>
<p>Đây <strong>chỉ là đồ chơi</strong> để IP đổi theo ID máy, giúp bạn thấy "máy mới thì IP mới" mà không cần nhà cung cấp. Ở bản thật bạn không tự tính IP: nhà cung cấp cấp địa chỉ, và bạn đọc <code>ipv4_address</code> của nó.</p>
<p>Module <code>dns</code> (<code>modules/dns/main.tf</code>): nhận một map các bản ghi và địa chỉ IP, mỗi bản ghi một tài nguyên (vòng <code>for_each</code> của bài 3.2). Bản ghi loại A trỏ vào IP; bản ghi CNAME trỏ vào tên <code>web</code>:</p>
<pre><code class="language-text">variable "zone" {
  type = string
}

variable "ip" {
  type = string
}

variable "records" {
  type = map(object({
    name    = string
    type    = string
    proxied = bool
  }))
}

locals {
  hostnames = {
    for k, r in var.records : k =&gt; r.name == "@" ? var.zone : "&#36;{r.name}.&#36;{var.zone}"
  }
}

# Đóng thế cloudflare_dns_record.
resource "terraform_data" "record" {
  for_each         = var.records
  triggers_replace = each.value.type

  input = {
    name    = local.hostnames[each.key]
    type    = each.value.type
    content = each.value.type == "A" ? var.ip : "web.&#36;{var.zone}"
    proxied = each.value.proxied
  }
}

output "hostnames" {
  value = local.hostnames
}</code></pre>
<p>Tầng 10 (<code>live/prod/10-network/main.tf</code>) gọi cả hai module, thêm luật WAF và một chốt <code>check</code> sẽ dùng ở phần sau. Khối <code>backend "local" {}</code> cố ý để trống:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  # Cố ý để trống: địa chỉ cuốn sổ state được đưa vào lúc init.
  backend "local" {}
}

variable "zone" {
  type    = string
  default = "lab.example"
}

variable "image" {
  type    = string
  default = "ubuntu-24.04"
}

variable "open_ports" {
  type    = list(number)
  default = [80, 443]
}

variable "admin_cidr" {
  type    = string
  default = "198.51.100.7/32" # dải dành cho tài liệu: thay bằng địa chỉ của bạn
}

variable "blocked_paths" {
  type    = list(string)
  default = ["/.env", "/wp-login.php"]
}

variable "extra_records" {
  type = map(object({
    name    = string
    type    = string
    proxied = bool
  }))
  default = {}
}

variable "dns_only_allowed" {
  type    = list(string)
  default = ["ssh"]
}

locals {
  records = merge({
    web = { name = "web", type = "A", proxied = true }
    www = { name = "www", type = "CNAME", proxied = true }
    ssh = { name = "ssh", type = "A", proxied = false }
  }, var.extra_records)
}

module "server" {
  source = "../../../modules/server"

  name       = "labflow-web"
  image      = var.image
  open_ports = var.open_ports
  admin_cidr = var.admin_cidr
}

module "dns" {
  source = "../../../modules/dns"

  zone    = var.zone
  ip      = module.server.ipv4
  records = local.records
}

# Đóng thế cloudflare_ruleset (phase http_request_firewall_custom).
# Một ruleset sở hữu mọi luật tuỳ chỉnh của zone.
resource "terraform_data" "waf" {
  input = [
    for i, p in var.blocked_paths : {
      ref        = "blocked-path-&#36;{i + 1}"
      action     = "block"
      expression = "(http.request.uri.path eq &#92;"&#36;{p}&#92;")"
    }
  ]
}

# Bản ghi chỉ-DNS cho mọi người thấy địa chỉ thật của máy.
check "origin_address_hidden" {
  assert {
    condition     = alltrue([for k, r in local.records : r.proxied || contains(var.dns_only_allowed, k)])
    error_message = "A DNS-only record exposes the real server address. Allowed DNS-only keys: &#36;{join(", ", var.dns_only_allowed)}."
  }
}

output "server_ipv4" {
  value = module.server.ipv4
}

output "hostnames" {
  value = module.dns.hostnames
}</code></pre>
<p>Cuối cùng là tệp địa chỉ sổ <code>backend/network.hcl</code>. Chỉ một dòng:</p>
<pre><code class="language-text">path = "../../../state/10-network.tfstate"</code></pre>
<p>Chạy theo thứ tự init, plan (lưu ra tệp), apply đúng tệp đó. Tệp plan lưu sẵn đảm bảo thứ bạn đã đọc là thứ được áp (bài 2.4):</p>
<pre><code class="language-bash">cd ~/iac-lab/capstone/live/prod/10-network
terraform init -backend-config=../../../backend/network.hcl
terraform plan -out=first.tfplan
terraform apply first.tfplan
terraform output
terraform state list</code></pre>
<p>Máy soạn chạy với biến môi trường <code>TF_DATA_DIR</code> riêng cho từng tầng để các lần chạy không đè nhau; bạn không cần đặt nó. Trong các khối output, dòng bắt đầu bằng <code>$</code> và dòng <code>(exit N)</code> là do script của máy soạn thêm để ghi lệnh và mã thoát; Terraform không in chúng. Đây là lần init, hai dòng đầu cho thấy cuốn sổ được cấu hình từ tệp <code>.hcl</code>:</p>
<div class="out"><div class="out">$ terraform init -backend-config=../../../backend/network.hcl

Initializing the backend...

Successfully configured the backend "local"! Terraform will automatically
use this backend unless the backend configuration changes.
Initializing modules...
- dns in ../../../modules/dns
- server in ../../../modules/server

Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform

Terraform has been successfully initialized!
(exit 0)</div></div>
<p>Plan đầu tiên: bảy tài nguyên mới, không gì bị sửa hay xoá. Đây là đầu và cuối (cắt phần giữa):</p>
<div class="out"><div class="out">$ terraform plan

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create

Terraform will perform the following actions:

  # terraform_data.waf will be created
  + resource "terraform_data" "waf" {
      + id     = (known after apply)
      + input  = [
…
  # module.server.terraform_data.server will be created
  + resource "terraform_data" "server" {
      + id               = (known after apply)
      + input            = {
          + image = "ubuntu-24.04"
          + name  = "labflow-web"
        }
      + output           = (known after apply)
      + triggers_replace = "ubuntu-24.04"
    }

Plan: 7 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + hostnames   = {
      + ssh = "ssh.lab.example"
      + web = "web.lab.example"
      + www = "www.lab.example"
    }
  + server_ipv4 = (known after apply)
(exit 0)</div></div>
<p>Hai chỗ đáng đọc. Giá trị <code>server_ipv4</code> là <code>(known after apply)</code>: Terraform chưa biết địa chỉ cho tới khi máy được tạo. Và nó cũng chưa biết nội dung bản ghi A, nên các bản ghi đó mang <code>content = (known after apply)</code>. Đó là dấu hiệu phụ thuộc ở dạng nhìn thấy được. Apply:</p>
<div class="out"><div class="out">$ terraform apply first.tfplan
module.server.terraform_data.server: Creating...
terraform_data.waf: Creating...
module.server.terraform_data.firewall: Creating...
module.server.terraform_data.server: Creation complete after 0s [id=a30333bf-9b25-220b-3cdd-9e222cb83110]
terraform_data.waf: Creation complete after 0s [id=aae938e6-5186-4498-bf03-442e995c05fc]
module.server.terraform_data.firewall: Creation complete after 0s [id=6c6536bf-dd32-c51f-52e8-49ae77d34657]
module.server.terraform_data.attachment: Creating...
module.dns.terraform_data.record["web"]: Creating...
module.dns.terraform_data.record["ssh"]: Creating...
module.dns.terraform_data.record["www"]: Creating...
module.dns.terraform_data.record["ssh"]: Creation complete after 0s [id=9018e5e1-fc3b-fee6-e49e-d4ac94cd9041]
module.dns.terraform_data.record["web"]: Creation complete after 0s [id=51ed7273-cb04-c87a-5ae4-f3da2e72dc93]
module.server.terraform_data.attachment: Creation complete after 0s [id=f9fdee53-f8df-cbb3-9502-57168c210eaf]
module.dns.terraform_data.record["www"]: Creation complete after 0s [id=71538148-22ee-d3c8-69a9-9d929e1c1c09]

Apply complete! Resources: 7 added, 0 changed, 0 destroyed.

Outputs:

hostnames = {
  "ssh" = "ssh.lab.example"
  "web" = "web.lab.example"
  "www" = "www.lab.example"
}
server_ipv4 = "203.0.113.51"
(exit 0)</div></div>
<p>Để ý thứ tự: <code>server</code>, <code>firewall</code> và <code>waf</code> được tạo trước và song song; <code>attachment</code> và các bản ghi DNS đợi máy xong. Danh sách tài nguyên trong sổ:</p>
<div class="out"><div class="out">$ terraform state list
terraform_data.waf
module.dns.terraform_data.record["ssh"]
module.dns.terraform_data.record["web"]
module.dns.terraform_data.record["www"]
module.server.terraform_data.attachment
module.server.terraform_data.firewall
module.server.terraform_data.server
(exit 0)</div></div>

<h3>Đồ thị phụ thuộc: vì sao DNS phải đợi máy</h3>
<p><code>terraform graph</code> in đồ thị phụ thuộc (bài 3.3). Bản gốc nhiều nút biến và provider; dưới đây là các cạnh liên quan tới tài nguyên, đã lọc bằng <code>grep</code> (mỗi dòng đọc là "A cần B"):</p>
<div class="out"><div class="out">$ terraform graph | grep -- "-&gt;"  (đã bỏ các cạnh provider và nút gốc)
…
"module.dns.terraform_data.record" -&gt; "module.dns.local.hostnames"
"module.dns.terraform_data.record" -&gt; "module.dns.var.ip"
…
"module.dns.var.ip" -&gt; "module.server.output.ipv4"
…
"module.server.output.ipv4" -&gt; "module.server.terraform_data.server"
"module.server.terraform_data.attachment" -&gt; "module.server.terraform_data.firewall"
"module.server.terraform_data.attachment" -&gt; "module.server.terraform_data.server"
…
"terraform_data.waf" -&gt; "var.blocked_paths"</div></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">server</span><span class="lz-d">Máy (đóng thế <code>hcloud_server</code>). Sinh ra địa chỉ IP.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">output ipv4</span><span class="lz-d">IP của máy chảy sang module dns qua biến <code>ip</code>.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">record × 3</span><span class="lz-d">Bản ghi A cần IP; bản ghi CNAME đi cùng lượt.</span></div>
<div class="lz-step"><span class="lz-k">song song</span><span class="lz-t">firewall, waf</span><span class="lz-d"><code>firewall</code> không cần IP; <code>waf</code> không cần gì cả, nên chạy ngay từ đầu.</span></div>
</div>
<p>Terraform tự suy ra thứ tự này từ việc <code>module.dns</code> dùng <code>module.server.ipv4</code>. Bạn không viết <code>depends_on</code> nào. Khi đọc một repo của người khác, đồ thị là cách nhanh nhất để biết "nếu đổi cái này thì cái gì chạy theo".</p>

<h3>Chạy thử 2: đổi một dòng, đọc dấu</h3>
<p>Thí nghiệm thứ nhất: mở thêm cổng 8080 trên tường lửa. Đây là đổi nhỏ, không đụng tới máy:</p>
<pre><code class="language-bash">terraform plan -var 'open_ports=[80,443,8080]'</code></pre>
<div class="out"><div class="out">$ terraform plan -var 'open_ports=[80,443,8080]'
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place

Terraform will perform the following actions:

  # module.server.terraform_data.firewall will be updated in-place
  ~ resource "terraform_data" "firewall" {
        id     = "6c6536bf-dd32-c51f-52e8-49ae77d34657"
      ~ input  = {
            name       = "labflow-web-fw"
          ~ web_ports  = [
                # (1 unchanged element hidden)
                443,
              + 8080,
            ]
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - name       = "labflow-web-fw"
          - ssh_source = "198.51.100.7/32"
          - web_ports  = [
              - 80,
              - 443,
            ]
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
(exit 0)</div></div>
<p>Một dấu <code>~</code> duy nhất, trên <code>firewall</code>, và <code>Plan: 0 to add, 1 to change, 0 to destroy</code>. Máy, DNS và WAF không bị đụng. Đó là điều ta mong khi một PR chỉ sửa một dòng.</p>
<p>Thí nghiệm thứ hai nghiêm trọng hơn: đổi ảnh hệ điều hành từ <code>ubuntu-24.04</code> sang <code>debian-12</code>:</p>
<pre><code class="language-bash">terraform plan -var image=debian-12</code></pre>
<div class="out"><div class="out">$ terraform plan -var image=debian-12
…
  # module.dns.terraform_data.record["ssh"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id               = "9018e5e1-fc3b-fee6-e49e-d4ac94cd9041"
      ~ input            = {
          ~ content = "203.0.113.51" -&gt; (known after apply)
            name    = "ssh.lab.example"
            # (2 unchanged attributes hidden)
        }
      ~ output           = {
          - content = "203.0.113.51"
          - name    = "ssh.lab.example"
          - proxied = false
          - type    = "A"
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

…
  # module.server.terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "a30333bf-9b25-220b-3cdd-9e222cb83110" -&gt; (known after apply)
      ~ input            = {
          ~ image = "ubuntu-24.04" -&gt; "debian-12"
            name  = "labflow-web"
        }
      ~ output           = {
          - image = "ubuntu-24.04"
          - name  = "labflow-web"
        } -&gt; (known after apply)
      ~ triggers_replace = "ubuntu-24.04" -&gt; "debian-12"
    }

Plan: 1 to add, 3 to change, 1 to destroy.

Changes to Outputs:
  ~ server_ipv4 = "203.0.113.51" -&gt; (known after apply)
(exit 0)</div></div>
<p>Đọc chậm từng phần. <code>-/+ must be replaced</code> trên <code>server</code>: máy bị <strong>xoá rồi tạo lại</strong>, không có chuyện "cài lại hệ điều hành tại chỗ". Địa chỉ IP mới nên <code>server_ipv4</code> đổi. Kéo theo đó, <strong>bản ghi DNS</strong> loại A và <code>attachment</code> chuyển sang <code>~</code> với giá trị <code>(known after apply)</code>. Một dòng sửa trong code, ba tài nguyên khác bị lôi theo. Mấy điều rút ra:</p>
<ul>
<li><strong>Thay máy là chuyện thường</strong> trong IaC (bài 0.8: "thú cưng" và "đàn bò"; máy là bò, thay được). Điều không được thay lặng lẽ là <em>dữ liệu nằm trên đĩa của máy</em>. Ở bản thật, khi máy bị thay, dữ liệu trên đĩa của nó đi theo. Bài 12.4 là bài chứng minh phục hồi được; trước đó, đừng thay máy chứa dữ liệu thật mà chưa có bản sao lưu đã thử.</li>
<li><strong>Đổi IP kéo theo DNS đổi, và DNS có bộ nhớ đệm.</strong> Bản ghi không bật proxy (như <code>ssh</code>) có thể bị người dùng và máy chủ DNS nhớ địa chỉ cũ một lúc (<a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">networking-for-developers 3.3 — TTL, cache và vì sao đổi DNS lại chậm</a>). Với bản ghi đi qua proxy của Cloudflare, người dùng chỉ thấy địa chỉ của Cloudflare nên đổi nhanh hơn.</li>
<li><strong>Dòng cuối của plan là bản dự toán.</strong> Chỉ ghi "1 to add, 3 to change, 1 to destroy" mà không đọc thì bạn không biết thứ bị xoá là máy. Review plan nghĩa là tìm chữ <code>replaced</code> và <code>destroy</code> trước.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chỉ đổi ảnh hệ điều hành, không đụng tới dữ liệu".</strong> Với tài nguyên máy, đổi một số thuộc tính chọn lúc tạo (ảnh, loại máy ở một số provider, vị trí) là đổi sang máy khác. Code diff chỉ một dòng, plan thì có <code>-/+</code>. Cách tránh: trước khi gõ apply, tìm trong plan mọi dòng có <code>must be replaced</code> hoặc <code>destroy</code> và hỏi "thứ nằm trên đĩa đó đã có bản sao lưu chưa?". Đặt tên cho câu hỏi này vào checklist review PR.</p></div>

<h3>Chạy thử 3: tầng dữ liệu và chốt prevent_destroy</h3>
<p>Tầng 20-data nhỏ: hai bucket đóng thế, mỗi cái có <code>lifecycle { prevent_destroy = true }</code> (bài 3.4). Tên bucket lấy từ biến <code>env</code> để sau này có <code>labflow-dev-uploads</code> bên cạnh <code>labflow-prod-uploads</code>. Tệp <code>live/prod/20-data/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  backend "local" {}
}

variable "env" {
  type    = string
  default = "prod"
}

# Đóng thế cloudflare_r2_bucket: tệp người dùng tải lên.
resource "terraform_data" "uploads" {
  triggers_replace = "labflow-&#36;{var.env}-uploads"
  input            = "labflow-&#36;{var.env}-uploads"

  lifecycle {
    prevent_destroy = true
  }
}

# Đóng thế cloudflare_r2_bucket: bản sao lưu CSDL.
resource "terraform_data" "backups" {
  triggers_replace = "labflow-&#36;{var.env}-backups"
  input            = "labflow-&#36;{var.env}-backups"

  lifecycle {
    prevent_destroy = true
  }
}

output "buckets" {
  value = {
    uploads = terraform_data.uploads.output
    backups = terraform_data.backups.output
  }
}</code></pre>
<p>Thêm <code>backend/data.hcl</code> với một dòng <code>path = "../../../state/20-data.tfstate"</code>, rồi init và apply như trên. Sau khi chạy cả hai tầng, thư mục <code>state/</code> có <strong>hai cuốn sổ riêng</strong>, mỗi tầng một cuốn:</p>
<pre><code class="language-bash">cd ~/iac-lab/capstone/live/prod/20-data
terraform init -backend-config=../../../backend/data.hcl
terraform apply
ls ../../../state</code></pre>
<div class="out"><div class="out">$ ls state
10-network.tfstate
20-data.tfstate</div></div>
<p>Giờ thử phá. Thử một: <code>terraform destroy</code> trên tầng dữ liệu:</p>
<div class="out"><div class="out">$ terraform destroy
…
Changes to Outputs:
  - buckets = {
      - backups = "labflow-prod-backups"
      - uploads = "labflow-prod-uploads"
    } -&gt; null

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.

Error: Instance cannot be destroyed

  on main.tf line 13:
  13: resource "terraform_data" "uploads" {

Resource terraform_data.uploads has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
…</div></div>
<p>Bị chặn ngay lúc plan, trước khi chạm vào gì. Thử hai, tinh vi hơn: đổi biến <code>env</code> từ <code>prod</code> thành <code>dev</code>. Không ai gõ "destroy", nhưng tên bucket đổi, mà tên bucket là thứ không sửa tại chỗ được, nên Terraform định thay bucket cũ bằng bucket mới:</p>
<div class="out"><div class="out">$ terraform plan -var env=dev
…
Planning failed. Terraform encountered an error while generating this plan.


Error: Instance cannot be destroyed

  on main.tf line 13:
  13: resource "terraform_data" "uploads" {

Resource terraform_data.uploads has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
…</div></div>
<p>Cũng bị chặn. Đến đây chốt có vẻ hoàn hảo. Nó <strong>không hoàn hảo</strong>. Ba cách dưới đây vẫn xoá hoặc bỏ rơi dữ liệu của bạn, và cả ba đều đã chạy thật trên máy soạn.</p>
<p><strong>Cách một: xoá cả khối resource khỏi code.</strong> Chốt nằm <em>trong</em> khối resource. Xoá khối là xoá luôn chốt, và Terraform thấy một tài nguyên "không còn trong cấu hình":</p>
<div class="out"><div class="out">$ (đã xoá khối resource "uploads" khỏi main.tf)
$ terraform plan
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  - destroy

Terraform will perform the following actions:

  # terraform_data.uploads will be destroyed
  # (because terraform_data.uploads is not in configuration)
  - resource "terraform_data" "uploads" {
      - id               = "c0971ffe-f055-e1cd-188d-c9c36529e117" -&gt; null
      - input            = "labflow-prod-uploads" -&gt; null
      - output           = "labflow-prod-uploads" -&gt; null
      - triggers_replace = "labflow-prod-uploads" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.

Changes to Outputs:
  ~ buckets = {
      - uploads = "labflow-prod-uploads"
        # (1 unchanged attribute hidden)
    }
(exit 0)</div></div>
<p>Không có lỗi nào. Chính plan này sẽ chạy trót lọt nếu người duyệt chỉ nhìn code diff (một khối bị xoá trông như "dọn dẹp") mà không nhìn plan. Cách chặn: PR xoá khối <code>prevent_destroy</code> phải có người duyệt riêng cho tầng dữ liệu (quyền theo tầng, bài 5.4), và công cụ policy (chương 10) có thể từ chối mọi plan có <code>destroy</code> ở tầng 20.</p>
<p><strong>Cách hai: mất cuốn sổ.</strong> Chốt chỉ hoạt động khi Terraform <em>biết</em> bucket đó là của mình. Ta dời tệp sổ đi chỗ khác rồi plan lại:</p>
<div class="out"><div class="out">$ (đã dời sổ 20-data.tfstate đi chỗ khác)
$ terraform plan
…
  # terraform_data.backups will be created
  + resource "terraform_data" "backups" {
      + id               = (known after apply)
      + input            = "labflow-prod-backups"
      + output           = (known after apply)
      + triggers_replace = "labflow-prod-backups"
    }

  # terraform_data.uploads will be created
  + resource "terraform_data" "uploads" {
      + id               = (known after apply)
      + input            = "labflow-prod-uploads"
      + output           = (known after apply)
      + triggers_replace = "labflow-prod-uploads"
    }

Plan: 2 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + buckets = {
      + backups = (known after apply)
      + uploads = (known after apply)
    }
(exit 0)</div></div>
<p>Terraform không báo lỗi. Nó thấy một thư mục trống và đề nghị <strong>tạo mới</strong> hai bucket (với bucket thật, tạo trùng tên trong cùng tài khoản thường bị API từ chối và lượt apply hỏng; với loại tài nguyên cho phép trùng tên thì bạn có một bản sao song song). Không có chuyện xoá, nên chốt không có việc để làm. Khi trả sổ về chỗ cũ:</p>
<div class="out"><div class="out">$ (đã trả sổ về)
$ terraform plan
terraform_data.backups: Refreshing state... [id=e09a743a-56c2-021a-0f84-de5f9fa1a8a2]
terraform_data.uploads: Refreshing state... [id=c0971ffe-f055-e1cd-188d-c9c36529e117]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
(exit 0)</div></div>
<p>Đây chính là câu chuyện "mất sổ đỏ thì Terraform tưởng nhà chưa xây". Bài học: cuốn sổ cần bản sao lưu (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a> có script <code>backup-state.sh</code>) và quyền ghi hẹp.</p>
<p><strong>Cách ba: không đi qua Terraform.</strong> Ai đó bấm "Delete bucket" trên dashboard, hoặc một script gọi API xoá. <code>prevent_destroy</code> là chuyện của Terraform, API của nhà cung cấp không biết nó tồn tại. Lớp bảo vệ ở phía nhà cung cấp (ví dụ <code>delete_protection</code> của Hetzner ở bài 3.4), token tối thiểu quyền, và <strong>bản sao lưu nằm ở nơi khác</strong> mới là thứ cứu bạn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi <code>prevent_destroy</code> là bản sao lưu.</strong> Nó là ổ khoá trên cửa, không phải két sắt thứ hai. Nó chỉ chặn một con đường (plan có destroy) và biến mất theo khối code chứa nó. Dữ liệu quý cần ba lớp: chốt trong code, bảo vệ phía nhà cung cấp, và bản sao lưu đã được diễn tập phục hồi. Lớp thứ ba là thứ GitLab.com đã học bằng giá đắt ngày 31/01/2017: một lượt xoá nhầm dữ liệu trên máy chủ cơ sở dữ liệu chính, mất vĩnh viễn thay đổi dữ liệu trong khoảng 17:20 đến 00:00 UTC, và nhiều cơ chế sao lưu hoá ra không chạy như mọi người tưởng. Bài học của họ: sao lưu chỉ có giá trị khi đã phục hồi thử một lần (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem chính thức</a>).</p></div>

<h3>Một cấu hình backend, nhiều cuốn sổ</h3>
<p>Ở trên, khối <code>backend "local" {}</code> để trống và địa chỉ sổ đến từ <code>-backend-config</code>. Đây gọi là <em>cấu hình từng phần</em> (partial configuration): phần chung nằm trong mã, phần riêng của mỗi tầng (<code>key</code>) nằm trong tệp cho từng tầng. Với R2 thật, hình dáng y hệt, chỉ <code>local</code> thành <code>s3</code>. Khối <code>backend.tf</code> chung cho cả hai tầng:</p>
<pre><code class="language-text">terraform {
  # Phần còn lại (bucket, key) đến từ: terraform init -backend-config=...
  backend "s3" {
    region = "auto"

    # Account ID Cloudflare của bạn (mã định danh, không phải bí mật).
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
<p>Đừng chép khối này như bùa. Backend <code>s3</code> viết cho AWS, nên mặc định nó gọi IAM, STS và API metadata của máy EC2 trước khi chạm vào bucket. <strong>R2 không phải AWS</strong>: không có IAM, không có metadata API, không có STS. Vì vậy các cờ <code>skip_*</code> tắt từng bước kiểm của AWS: <code>skip_credentials_validation</code> (đừng hỏi STS xem khoá có hợp lệ), <code>skip_metadata_api_check</code> (đừng dò metadata EC2), <code>skip_region_validation</code> (<code>auto</code> không có trong danh sách region của AWS), <code>skip_requesting_account_id</code> (đừng hỏi STS "tôi là tài khoản nào"), <code>skip_s3_checksum</code> (R2 không nhận một số tiêu đề checksum mà SDK mới gửi).</p>
<p><code>use_path_style = true</code> là <strong>bắt buộc</strong> vì R2 dùng URL dạng path: <code>https://&lt;account&gt;.r2.cloudflarestorage.com/&lt;bucket&gt;/&lt;key&gt;</code>, không phải <code>&lt;bucket&gt;.s3.amazonaws.com</code>. Về phiên bản: <code>endpoints = {…}</code> cần Terraform 1.6+, <code>use_lockfile</code> cần 1.10+. Phần còn lại (khoá, mã hoá, sao lưu) xem bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">4.2</a>.</p>
<p>Còn mỗi tầng một tệp rất ngắn, ví dụ <code>backend/network.r2.hcl</code>:</p>
<pre><code class="language-text">bucket = "labflow-tfstate"
key    = "prod/10-network.tfstate"</code></pre>
<p>Lệnh init cho tầng mạng, với khoá R2 lấy từ biến môi trường (bài 4.2: <code>AWS_ACCESS_KEY_ID</code> và <code>AWS_SECRET_ACCESS_KEY</code> chỉ là tên biến mà backend s3 đọc, giá trị là cặp khoá R2 của bạn):</p>
<pre><code class="language-bash">cd ~/iac-lab/capstone/live/prod/10-network
read -rs AWS_ACCESS_KEY_ID && export AWS_ACCESS_KEY_ID           # dán, Enter
read -rs AWS_SECRET_ACCESS_KEY && export AWS_SECRET_ACCESS_KEY
terraform init -backend-config=../../../backend/network.r2.hcl
terraform plan</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản R2, và Terraform ở đây là 1.5.7 trong khi <code>use_lockfile</code> cần bản 1.10 trở lên, chính thức từ 1.11) — trên máy bạn, cần thấy:</strong> init báo cấu hình backend <code>s3</code> thành công; trong bucket <code>labflow-tfstate</code> sau lượt apply đầu có đối tượng <code>prod/10-network.tfstate</code>; khi một lượt apply đang chạy có thêm tệp <code>.tflock</code> cạnh nó. <strong>Đạt khi:</strong> chạy tầng 20 với tệp <code>data.r2.hcl</code> rồi mở bucket thấy <em>hai</em> đối tượng sổ khác tên.</p></div>
<p>Bẫy lớn nhất của kiểu cấu hình này nằm ở chỗ <strong>quên cờ</strong>. Dưới đây là output thật khi bạn clone repo sang chỗ mới và gõ <code>terraform init</code> mà quên <code>-backend-config</code>:</p>
<div class="out"><div class="out">$ terraform init   (quên cờ -backend-config)
Initializing the backend...
Successfully configured the backend "local"! Terraform will automatically
use this backend unless the backend configuration changes.
Terraform has been successfully initialized!
$ terraform plan
Plan: 7 to add, 0 to change, 0 to destroy.</div></div>
<p>Terraform vui vẻ tạo một cuốn sổ <em>cục bộ trống</em> và bảo bạn sẽ tạo bảy tài nguyên: những thứ đã có thật, đang chạy. Nếu bạn apply, đó là lúc cuộc chiến với "tên đã tồn tại" bắt đầu (hoặc tệ hơn, bản sao song song). Với backend s3 thì tham số bắt buộc <code>bucket</code> và <code>key</code> thiếu khiến init dừng hoặc hỏi lại, nên dễ nhận ra hơn; với <code>local</code> thì im lặng. Cách chặn: script bọc (<code>make init-network</code>, hoặc pipeline ở bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3</a>) luôn gọi init kèm tệp đúng; và luôn chạy <code>terraform plan</code> trước khi tin rằng "plan sạch".</p>

<h3>Chốt kiểm bằng check: đừng để một dòng DNS-only làm lộ máy gốc</h3>
<p>Cloudflare đứng trước máy bạn: người ngoài nói chuyện với Cloudflare, Cloudflare mới nói chuyện với máy. Điều đó chỉ đúng nếu <strong>địa chỉ thật của máy không bị lộ</strong>. Một bản ghi DNS không bật proxy (gọi là <em>DNS-only</em>, đám mây xám ở bài 2.5) trả thẳng địa chỉ thật. Ai biết địa chỉ đó có thể gọi thẳng vào máy và đi vòng qua WAF. Bản ghi <code>ssh</code> của ta cố ý không bật proxy (SSH không đi qua proxy HTTP), nên cần một danh sách ngoại lệ có chủ đích. Khối <code>check</code> trong <code>main.tf</code> làm đúng việc đó. Giả sử ai đó thêm bản ghi <code>admin</code> không proxy qua tệp <code>oops.tfvars</code>:</p>
<pre><code class="language-text">extra_records = {
  admin = { name = "admin", type = "A", proxied = false }
}</code></pre>
<pre><code class="language-bash">terraform plan -var-file=oops.tfvars</code></pre>
<div class="out"><div class="out">$ terraform plan -var-file=oops.tfvars
…
Terraform will perform the following actions:

  # module.dns.terraform_data.record["admin"] will be created
  + resource "terraform_data" "record" {
      + id               = (known after apply)
      + input            = {
          + content = "203.0.113.51"
          + name    = "admin.lab.example"
          + proxied = false
          + type    = "A"
        }
      + output           = (known after apply)
      + triggers_replace = "A"
    }

Plan: 1 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  ~ hostnames   = {
      + admin = "admin.lab.example"
        # (3 unchanged attributes hidden)
    }

Warning: Check block assertion failed

  on main.tf line 87, in check "origin_address_hidden":
  87:     condition     = alltrue([for k, r in local.records : r.proxied || contains(var.dns_only_allowed, k)])
    ├────────────────
    │ local.records is object with 4 attributes
    │ var.dns_only_allowed is list of string with 1 element

A DNS-only record exposes the real server address. Allowed DNS-only keys:
ssh.
(exit 0)</div></div>
<p>Một <code>Warning: Check block assertion failed</code>: plan vẫn chạy (<code>check</code> là cảnh báo, không chặn, bài 6.2), nhưng bạn thấy rõ câu "<em>A DNS-only record exposes the real server address</em>" ngay trong bản dự toán và CI có thể biến nó thành lỗi (chương 10). Chốt thứ hai nằm ở tường lửa: ở bản thật, máy chỉ mở cổng 80 và 443 cho dải địa chỉ của Cloudflare (danh sách công bố trên trang IP của Cloudflare), nên kể cả khi IP lộ, gọi thẳng vào máy cũng bị tường lửa chặn. Cổng 22 mở cho <em>địa chỉ của riêng bạn</em>, không bao giờ <code>0.0.0.0/0</code>.</p>

<h3>Bản thật: Hetzner và Cloudflare</h3>
<p>Mọi thứ trên chạy bằng đóng thế để bạn thấy plan, đồ thị, state. Bản thật có <strong>cùng hình dáng</strong>: module <code>server</code>, module <code>dns</code>, tầng 10 gọi cả hai, tầng 20 là bucket. Chỉ thân tài nguyên đổi. Thư mục <code>real/</code> của bài chứa toàn bộ; phần quan trọng nhất là module <code>server</code> (tường lửa chỉ nhận cổng 80 và 443 từ Cloudflare):</p>
<pre><code class="language-text">variable "name" {
  type = string
}

variable "image" {
  type = string
}

variable "server_type" {
  type = string
}

variable "location" {
  type = string
}

variable "ssh_public_key" {
  type = string
}

variable "admin_cidr" {
  type        = string
  description = "Your own address, for SSH. Never 0.0.0.0/0."
}

variable "cloudflare_cidrs" {
  type        = list(string)
  description = "Cloudflare's published address ranges: the only senders allowed on 80 and 443."
}

variable "protect_server" {
  type        = bool
  default     = true
  description = "Hetzner-side delete and rebuild protection. Set false (and apply alone) before replacing or deleting the server."
}

resource "hcloud_ssh_key" "admin" {
  name       = "&#36;{var.name}-admin"
  public_key = var.ssh_public_key
}

resource "hcloud_firewall" "web" {
  name = "&#36;{var.name}-fw"

  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "22"
    source_ips = [var.admin_cidr]
  }

  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "80"
    source_ips = var.cloudflare_cidrs
  }

  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "443"
    source_ips = var.cloudflare_cidrs
  }
}

resource "hcloud_server" "web" {
  name         = var.name
  image        = var.image
  server_type  = var.server_type
  location     = var.location
  ssh_keys     = [hcloud_ssh_key.admin.id]
  firewall_ids = [hcloud_firewall.web.id]

  # CSDL nằm trên đĩa này cho tới khi diễn tập sao lưu ở bài 12.4 xong.
  # Provider KHÔNG tự mở các khoá này: muốn thay hoặc xoá máy,
  # hãy đặt protect_server = false và apply riêng thay đổi đó trước.
  delete_protection  = var.protect_server
  rebuild_protection = var.protect_server
}

output "ipv4" {
  value = hcloud_server.web.ipv4_address
}</code></pre>
<p>Hai dòng <code>delete_protection</code> và <code>rebuild_protection</code> là khoá phía Hetzner: chúng chặn người hoặc script xoá và dựng lại máy qua dashboard/API (bấm nhầm). Cả hai nhận cùng một biến <code>protect_server</code> (mặc định <code>true</code>). Khoá này <strong>chặn cả Terraform</strong>: mã nguồn provider <code>hcloud</code> 1.71.0 (<code>internal/server/resource.go</code>, hàm <code>resourceServerDelete</code>) chỉ gọi thẳng <code>Server.DeleteWithResult</code>, không gọi <code>ChangeProtection</code> để tắt khoá trước. (Tài liệu provider có câu nói ngược lại; mã thì không làm vậy, và bài 3.4 dẫn theo tài liệu.) Hệ quả: plan vẫn hiện <code>-/+</code> trên máy, nhưng <strong>apply bị API của Hetzner từ chối vì máy đang khoá</strong>, đúng như khoá bảo vệ nên làm. Muốn thay hoặc xoá máy, bạn phải đặt <code>protect_server = false</code> (tức <code>delete_protection</code> và <code>rebuild_protection</code> cùng <code>false</code>), apply <em>riêng</em> lượt đó, rồi mới thay máy. Máy cũng <strong>không</strong> có <code>prevent_destroy</code> ở đây, vì bài 12.4 sẽ cố ý xoá nó để diễn tập; lớp chặn tay thay cho nó chính là biến <code>protect_server</code>.</p>
<p><strong>Trước diễn tập 12.4:</strong> đặt <code>protect_server = false</code> và apply một lượt riêng (plan chỉ được có <code>1 to change</code> trên <code>hcloud_server.web</code>), rồi mới xoá hoặc thay máy; xong thì đặt lại <code>true</code> và apply lần nữa. Ghi đúng các bước đó vào <code>RUNBOOK.md</code> (mục "Thứ tự dựng từ số 0, và thứ tự phá").</p>
<pre><code class="language-bash">terraform apply -var protect_server=false                          # lượt 1: chỉ mở khoá
terraform apply -var protect_server=false -replace=module.server.hcloud_server.web   # lượt 2: thay (hoặc destroy) máy
terraform apply                                                    # lượt 3: khoá lại</code></pre>
<div class="callout warn"><p>Hành vi trên đọc từ mã nguồn provider 1.71.0, <strong>chưa chạy</strong> trên tài khoản Hetzner thật (máy soạn không dùng tài khoản cloud). Trên máy bạn, với máy đang khoá, <code>apply</code> lượt thay máy phải lỗi ở API; sau lượt mở khoá thì chạy được.</p></div>
<p>Tầng 10 (<code>live/prod/10-network/main.tf</code>) tra zone có sẵn bằng data source (bài 2.5), gọi hai module, và <strong>một</strong> <code>cloudflare_ruleset</code> sở hữu toàn bộ luật tuỳ chỉnh của zone (bài 5.1):</p>
<pre><code class="language-text">variable "zone_name" {
  type = string
}

variable "admin_cidr" {
  type = string
}

variable "cloudflare_cidrs" {
  type = list(string)
}

variable "ssh_public_key" {
  type = string
}

variable "protect_server" {
  type        = bool
  default     = true
  description = "Set false, and apply that alone, before replacing or deleting the server (lesson 12.4 drill)."
}

variable "blocked_paths" {
  type    = list(string)
  default = ["/.env", "/wp-login.php"]
}

# Zone đã có sẵn: tra cứu nó, đừng quản nó.
data "cloudflare_zone" "this" {
  filter = {
    name = var.zone_name
  }
}

locals {
  records = {
    web = { name = "web", type = "A", proxied = true }
    www = { name = "www", type = "CNAME", proxied = true }
    ssh = { name = "ssh", type = "A", proxied = false }
  }
}

module "server" {
  source = "../../../modules/server"

  name             = "labflow-web"
  image            = "ubuntu-24.04"
  server_type      = "cx23"
  location         = "fsn1"
  ssh_public_key   = var.ssh_public_key
  admin_cidr       = var.admin_cidr
  cloudflare_cidrs = var.cloudflare_cidrs
  protect_server   = var.protect_server
}

module "dns" {
  source = "../../../modules/dns"

  zone_id = data.cloudflare_zone.this.id
  zone    = var.zone_name
  ip      = module.server.ipv4
  records = local.records
}

# Ruleset luật tuỳ chỉnh duy nhất của zone. Nó sở hữu MỌI luật của phase này.
resource "cloudflare_ruleset" "waf" {
  zone_id = data.cloudflare_zone.this.id
  name    = "custom rules managed by terraform"
  kind    = "zone"
  phase   = "http_request_firewall_custom"

  rules = [
    for i, p in var.blocked_paths : {
      ref         = "blocked-path-&#36;{i + 1}"
      description = "block &#36;{p}"
      action      = "block"
      expression  = "(http.request.uri.path eq &#92;"&#36;{p}&#92;")"
      enabled     = true
    }
  ]
}

output "server_ipv4" {
  value = module.server.ipv4
}

output "hostnames" {
  value = module.dns.hostnames
}</code></pre>
<p>Tầng 20 (<code>live/prod/20-data/main.tf</code>) hai bucket với chốt:</p>
<pre><code class="language-text">variable "account_id" {
  type = string
}

variable "env" {
  type    = string
  default = "prod"
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = "labflow-&#36;{var.env}-uploads"
  location   = "apac" # chỉ là gợi ý, có tác dụng khi tạo bucket lần đầu

  lifecycle {
    prevent_destroy = true
  }
}

resource "cloudflare_r2_bucket" "backups" {
  account_id = var.account_id
  name       = "labflow-&#36;{var.env}-backups"
  location   = "apac"

  lifecycle {
    prevent_destroy = true
  }
}

output "buckets" {
  value = {
    uploads = cloudflare_r2_bucket.uploads.name
    backups = cloudflare_r2_bucket.backups.name
  }
}</code></pre>
<p>Cú pháp của cả cây <code>real/</code> (hai provider: Cloudflare và Hetzner) được kiểm bằng <code>terraform fmt</code>, chạy được mà không cần init hay tài khoản. Hai tầng đóng thế còn qua cả <code>validate</code> vì chúng chỉ dùng provider dựng sẵn:</p>
<div class="out"><div class="out">$ terraform fmt -check -recursive      (repo mẫu)
(exit 0)
$ terraform validate   (tầng 10-network)
Success! The configuration is valid.

$ terraform validate   (tầng 20-data)
Success! The configuration is valid.

$ terraform fmt -check -recursive -diff   (thư mục real/ — cấu hình Cloudflare + Hetzner thật)
(exit 0)</div></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi mạng, không có tài khoản Cloudflare hay Hetzner; <code>fmt</code> chỉ chứng minh cú pháp, không chứng minh tên thuộc tính khớp phiên bản provider) — trên máy bạn, cần thấy:</strong> <strong>Cảnh báo tiền:</strong> <code>plan</code> miễn phí, nhưng <code>apply</code> tầng 10 tạo một máy Hetzner tính tiền theo giờ kể cả khi tắt máy, cho tới khi bạn <em>xoá</em> nó; R2 đòi đăng ký gói (có bước thanh toán) dù có mức dùng miễn phí. Thử xong thì mở khoá <code>protect_server</code> rồi <code>terraform destroy</code> tầng 10, và nhìn bảng điều khiển xem không còn máy hay địa chỉ IP nào. trong thư mục <code>real/live/prod/10-network</code> của bạn, <code>terraform init</code> tải hai provider (<code>cloudflare</code> 5.30.0 và <code>hcloud</code> 1.71.0, ghim trong <code>versions.tf</code>); <code>terraform validate</code> báo <code>Success!</code>; <code>terraform plan</code> với token phạm vi hẹp và <strong>zone thử</strong> của bạn liệt kê tài nguyên sẽ tạo mà không báo lỗi quyền. Nếu <code>validate</code> than về một tên thuộc tính, mở trang provider trên registry đúng phiên bản và sửa theo đó. <strong>Đạt khi:</strong> plan đầu tiên ghi số tài nguyên <em>to add</em> đúng bằng số bạn đếm được trong code, và không có dòng nào nói <code>destroy</code>.</p></div>

<h3>Import zone thật (ở zone thử) trước khi apply lần đầu</h3>
<p>Nếu zone thử của bạn đã có bản ghi và luật tay (đúng tình huống "nhận lại hạ tầng của người khác", mốc 6), apply thẳng là cách nhanh nhất để gây chuyện. Quy trình của bài 6.1, áp vào dự án này:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Kiểm kê</span><span class="lz-d">Liệt kê bản ghi, luật WAF, bucket đang có ở zone thử (token chỉ đọc).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Khối import</span><span class="lz-d">Mỗi vật một khối <code>import</code> với ID thật, trong tệp riêng <code>imports.tf</code>.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Plan phải giải thích được</span><span class="lz-d">Không có <code>add</code> và <code>destroy</code> ngoài ý muốn. Mọi dòng <code>~</code> phải giải thích được.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Rồi mới thêm</span><span class="lz-d">Xoá <code>imports.tf</code>, rồi PR sau mới thêm code mới.</span></div>
</div>
<p>Với dự án này có hai điểm riêng. <strong>Một: luật WAF.</strong> <code>cloudflare_ruleset</code> ở phase <code>http_request_firewall_custom</code> sở hữu <em>mọi</em> luật tuỳ chỉnh của zone. Zone đã có luật tay mà bạn lại để Terraform "tạo" ruleset mới thì kết quả là lỗi hoặc ghi đè luật cũ (tuỳ phiên bản provider); cả hai đều không phải điều bạn muốn. Import trước, rồi đọc kỹ plan để thấy luật nào sẽ bị code ghi lên. Tệp <code>real/live/prod/10-network/imports.tf</code>:</p>
<pre><code class="language-text"># Dùng MỘT LẦN, ở plan đầu tiên trên zone đã có ruleset làm tay.
# Thay phần trong ngoặc nhọn bằng ID thật của zone THỬ, rồi xoá tệp này.
import {
  to = cloudflare_ruleset.waf
  id = "zones/&lt;zone_id&gt;/&lt;ruleset_id&gt;"
}</code></pre>
<p><strong>Hai: bucket.</strong> Bucket R2 đã có thì nhập bằng ID <code>&lt;account_id&gt;/&lt;tên bucket&gt;/default</code>, rồi so từng thuộc tính. ID của từng loại tài nguyên ghi ở mục <em>Import</em> cuối trang tài liệu provider (bảng đầy đủ ở bài 6.1; hãy tin trang tài liệu đúng phiên bản hơn bài viết). <strong>Đừng dùng chốt <code>prevent_destroy</code> như cái cớ để bỏ qua bước so sánh</strong>: bucket nhập sai thuộc tính sẽ bị plan đòi sửa tại chỗ, và sửa thuộc tính bucket thật là thao tác thật.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có zone Cloudflare nào) — trên máy bạn, cần thấy:</strong> sau khi thay <code>&lt;zone_id&gt;</code> và <code>&lt;ruleset_id&gt;</code> bằng ID thật của zone thử, <code>terraform plan</code> ghi <code>1 to import</code>. Với <code>cloudflare_ruleset</code> do code viết tay, plan sau import thường kèm <code>update in-place</code>: các luật hiện trong khối <code>~ rules</code> nếu code của bạn khác thực tế. <strong>Đạt khi:</strong> không có <code>add</code> hay <code>destroy</code> ngoài ý muốn, bạn giải thích được từng dòng <code>~</code> (giữ luật tay, hay để code ghi đè), và chỉ apply khi code đã khớp thực tế hoặc bạn chủ ý để code ghi đè. Zone đang chạy thật của bạn: đừng làm bước này ở đó cho tới khi đã làm sạch sẽ ở zone thử.</p></div>

<h3>Từ output sang Ansible: cái cầu giữa cấp phát và cấu hình</h3>
<p>Terraform xong việc khi trao cho bạn một cái máy có địa chỉ và các bucket có tên. Việc của Ansible ở 12.2 là đi vào máy đó. "Hợp đồng" giữa hai bên chính là các <strong>output</strong> của hai tầng: địa chỉ máy, tên bucket. Đừng chép tay địa chỉ vào tệp inventory (bài 7.1): sinh nó từ output, để máy mới (địa chỉ mới, mục chạy thử 2) tự đi vào inventory. Script <code>02-inventory.mjs</code> đọc <code>terraform output -json</code> của cả hai tầng và ghi tệp inventory YAML:</p>
<pre><code class="language-javascript">// Từ output của hai tầng sang tệp inventory cho Ansible (bài 12.2).
// Chạy SAU 01-chay.mjs (dùng thư mục work/ và state của nó). terraform output là chạy thật;
// Ansible không có trên máy soạn nên inventory chỉ được đọc lại bằng js-yaml, không chạy playbook.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = path.dirname(new URL(import.meta.url).pathname);
const work = path.join(here, 'work');
const out = (layer) =&gt; {
  const dir = path.join(work, 'live/prod', layer);
  const r = spawnSync('terraform', ['output', '-json'], {
    cwd: dir, encoding: 'utf8',
    env: { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: path.join(work, '.tfdata', layer) },
  });
  if (r.status !== 0) throw new Error(r.stderr);
  const j = JSON.parse(r.stdout);
  return Object.fromEntries(Object.entries(j).map(([k, v]) =&gt; [k, v.value]));
};
const net = out('10-network');
const data = out('20-data');

const inventory = {
  all: {
    children: {
      labflow_web: { hosts: { 'labflow-web': { ansible_host: net.server_ipv4, ansible_user: 'deploy' } } },
    },
    vars: { uploads_bucket: data.buckets.uploads, backups_bucket: data.buckets.backups },
  },
};
const text = yaml.dump(inventory, { lineWidth: 100 });
fs.writeFileSync(path.join(here, 'inventory.yml'), text);

const back = yaml.load(fs.readFileSync(path.join(here, 'inventory.yml'), 'utf8'));
console.log('$ node 02-inventory.mjs   (đọc terraform output -json của hai tầng)');
console.log('--- inventory.yml ---');
console.log(text.trimEnd());
console.log('--- đọc lại bằng js-yaml ---');
console.log('khoá cấp cao:', Object.keys(back).join(', '));
console.log('nhóm:', Object.keys(back.all.children).join(', '));
console.log('máy:', Object.keys(back.all.children.labflow_web.hosts).join(', '));
console.log('biến chung:', Object.keys(back.all.vars).join(', '));</code></pre>
<p>Kết quả (output của Terraform là thật; Ansible không có trên máy soạn nên tệp chỉ được đọc lại bằng <code>js-yaml</code> để chắc không lỗi thụt lề, chưa chạy playbook nào):</p>
<div class="out"><div class="out">$ node 02-inventory.mjs   (đọc terraform output -json của hai tầng)
--- inventory.yml ---
all:
  children:
    labflow_web:
      hosts:
        labflow-web:
          ansible_host: 203.0.113.51
          ansible_user: deploy
  vars:
    uploads_bucket: labflow-prod-uploads
    backups_bucket: labflow-prod-backups
--- đọc lại bằng js-yaml ---
khoá cấp cao: all
nhóm: labflow_web
máy: labflow-web
biến chung: uploads_bucket, backups_bucket</div></div>
<p>Nhớ rằng <code>deploy</code> trong <code>ansible_user</code> là tên người dùng giả định của lab: máy mới tạo ban đầu chưa có nó, và cách tạo (cloud-init ở chương 9, hoặc Ansible đăng nhập bằng <code>root</code> lần đầu) là việc của 12.2. Cầu nối này cũng là nơi dễ lệch nhất: output đổi tên là inventory hỏng. Giữ tên output ổn định như giữ một API.</p>

<h3>Thứ tự dựng từ số 0, và thứ tự phá</h3>
<p>Khi bài 12.4 bảo "xoá máy rồi dựng lại có bấm giờ", thứ tự dưới đây là kịch bản. Bạn nên viết nó thành tệp <code>RUNBOOK.md</code> trong repo ngay bây giờ:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lần đầu duy nhất</span><span class="lz-t">00-bootstrap</span><span class="lz-d">Bucket state, bằng token mạnh, rồi bỏ token.</span></div>
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">20-data</span><span class="lz-d">Bucket tệp và bucket sao lưu. Dựng trước để nơi nhận sao lưu có sẵn.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">10-network</span><span class="lz-d">Máy, tường lửa, DNS, WAF. Có output địa chỉ máy.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Inventory</span><span class="lz-d">Sinh từ output của hai tầng.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Ansible + phục hồi</span><span class="lz-d">12.2 và 12.4: cài đặt, kéo dữ liệu từ bucket sao lưu về.</span></div>
</div>
<p><strong>Thứ tự phá ngược lại, và chỉ có một nửa</strong>: khi diễn tập thảm hoạ, bạn xoá <em>máy</em> (và có thể cả DNS) ở tầng 10, <strong>không bao giờ</strong> đụng tầng 20. Nếu toàn bộ bài diễn tập cần <code>destroy</code> ở tầng 20 thì kịch bản đã sai, vì bucket sao lưu là thứ bạn cần để dựng lại. Chốt <code>prevent_destroy</code> ở tầng 20 làm đúng việc: nó từ chối cả khi bạn lỡ gõ nhầm thư mục. Ở tầng 10 thì chốt là khoá Hetzner: <strong>trước khi xoá máy</strong>, đặt <code>protect_server = false</code> và apply một lượt riêng (xem mục "Bản thật"), rồi mới xoá; <code>RUNBOOK.md</code> phải có bước này, nếu không bài 12.4 sẽ dừng ở lỗi của API Hetzner. Tầng 00 cũng nên có một dòng trong runbook: sổ của nó nằm ở đâu và sao lưu thế nào (mục "Ba tầng và một cái nôi").</p>

<h3>Góc kẻ xấu: máy gốc lộ, chìa khoá lộ, và một lệnh quá tầm</h3>
<ul>
<li><strong>Vòng qua WAF bằng địa chỉ gốc.</strong> WAF chỉ lọc những gì đi qua Cloudflare. Kẻ tìm được IP gốc (từ một bản ghi DNS-only, từ tệp <code>.tfstate</code> hay tệp tfvars đẩy nhầm lên repo công khai, từ lịch sử DNS cũ) gọi thẳng vào máy và bỏ qua mọi luật bạn viết. Phòng: tường lửa chỉ nhận 80/443 từ dải Cloudflare (bản thật ở trên), chốt <code>check</code> ở trên, repo hạ tầng riêng tư, và đổi địa chỉ máy nếu nghi đã lộ (một lượt thay máy, mục chạy thử 2).</li>
<li><strong>Token to bằng cả tài khoản.</strong> Một token Cloudflare sửa được mọi thứ nằm trong biến môi trường của CI là chìa vạn năng. Năm 2025, <code>tj-actions/changed-files</code> bị chèn mã làm lộ bí mật trong log CI (<a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">GHSA-mrrh-fwg8-r2c3</a>). Phòng: mỗi tầng một token với phạm vi hẹp (bảng ở trên), token có hạn dùng và chỉ mở sau cổng duyệt (bài 11.2; OIDC thay được khoá sống lâu ở AWS/GCP/Azure, còn token Cloudflare thì chưa).</li>
<li><strong>Một lệnh có tầm với lớn hơn bạn nghĩ.</strong> Ngày 02/2017, sự cố S3 us-east-1 của AWS bắt đầu từ một lệnh vận hành có một tham số gõ sai, và lệnh đó gỡ nhiều máy hơn dự định (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">giải trình của AWS</a>). Một cuốn sổ cho toàn bộ hạ tầng là một lệnh <code>destroy</code> với tầm với "tất cả". Chia tầng, mỗi tầng một token và một người duyệt giới hạn tầm với đó (bài 5.4).</li>
<li><strong>Dữ liệu thử rơi vào bucket thật.</strong> Ngày 10/10/2026, chạy test ở máy cá nhân với khoá R2 thật đã để rác trên bucket production, phải dọn tay 98 tệp (nhật ký vận hành của cuongthai.com). Trong repo này: biến <code>env</code> đưa vào <em>tên bucket</em>, dev dùng token khác prod, và token dev không có quyền trên bucket prod. Sai chỗ sẽ bị từ chối ở tầng quyền chứ không chờ tới lúc dọn.</li>
</ul>

<h3>Terraform chặn được gì, và KHÔNG chặn được gì</h3>
<p>Mục tiêu của IaC không phải "không bao giờ có sự cố" mà là "sự cố có thể đọc được, dựng lại được". Bảng dưới đặt các sự cố thật của cuongthai.com và một số lỗi hay gặp vào đúng chỗ:</p>
<table><thead><tr><th>Chuyện</th><th>Terraform ở bài này chặn được?</th><th>Việc cần có thêm</th></tr></thead><tbody>
<tr><td>Bản ghi DNS bị bấm sửa tay trên dashboard</td><td>Phát hiện (plan sau thấy <code>~</code>), không ngăn được</td><td>Plan định kỳ (6.2, 12.3); quyền dashboard chỉ đọc</td></tr>
<tr><td>Xoá nhầm bucket qua Terraform</td><td>Có, nếu chốt còn trong code</td><td>Duyệt riêng tầng dữ liệu</td></tr>
<tr><td>Xoá bucket qua dashboard hay API</td><td>Không</td><td>Khoá phía nhà cung cấp, token tối thiểu, bản sao lưu ở nơi khác</td></tr>
<tr><td><code>deploy-nha.sh</code> chưa bao giờ deploy thay đổi nginx (tệp bind-mount nằm ngoài ảnh Docker)</td><td>Không: nó nằm <em>bên trong</em> máy</td><td>Ansible quản tệp đó và nạp lại nginx (12.2)</td></tr>
<tr><td>Drop-in sshd tên <code>70-…</code> thua <code>50-cloud-init</code>: "đã ghi" nhưng không có hiệu lực</td><td>Không</td><td>Kiểm giá trị hiệu lực bằng <code>sshd -T</code> (bài 7.5)</td></tr>
<tr><td>Đĩa VPS đầy vì cache build</td><td>Không (Terraform không nhìn vào đĩa)</td><td>Giám sát đĩa, dọn theo lịch</td></tr>
<tr><td>Dựng ảnh nhầm Dockerfile, build xanh nhưng API chết 502</td><td>Không</td><td>Chốt kiểm trước khi đẩy, smoke-test sau deploy</td></tr>
<tr><td>Plan "No changes" nhưng web chết</td><td>Không: plan chỉ so cấu hình với sổ, không đo sức khoẻ</td><td>Giám sát và smoke-test ngoài Terraform</td></tr>
</tbody></table>
<p>Dòng cuối là dòng dễ quên nhất: <code>No changes</code> nghĩa là <em>tài nguyên Terraform quản khớp với code</em>, không phải <em>hệ thống đang khoẻ</em>.</p>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com hôm nay là một VPS chạy Docker Compose, một người vận hành, deploy bằng script chạy tay, ảnh và video trên R2. Thứ nó đang có <em>không phải là sai</em>: một người, một máy, ít bản ghi DNS thì kỷ luật và script đủ. Dựng bộ ba tầng trong bài này cho đúng cuongthai.com là quá tay nếu mục tiêu chỉ là "web chạy ổn".</p>
<p>Khi nào đáng đưa vào Terraform, theo thứ tự từ ít tốn nhất: (1) <strong>bucket R2 và bản ghi DNS</strong> trước (nhập bằng import, mốc 6): chúng ít đổi, mất là đau, và chưa đòi bạn thay máy; (2) khi có <strong>người thứ hai</strong> sửa hạ tầng, hoặc có môi trường thứ hai (dev/prod); (3) khi bạn muốn <strong>chứng minh dựng lại được</strong> (bài 12.4) chứ không chỉ tin là được. Cái máy nên là thứ vào Terraform <em>cuối cùng</em>, vì nó là thứ có dữ liệu nằm trên đĩa và đổi sai đau nhất. Với đồ án nhóm SWP391 mà hai bạn cùng sửa DNS và bucket, điều kiện (2) đã đủ.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu apply chết giữa chừng</strong> (hết quota máy, mất mạng) <strong>thì sao?</strong> Máy có thể đã tạo mà DNS chưa đổi. Sổ ghi đúng những gì đã làm xong. Chạy <code>terraform plan</code> lại: nó chỉ đề nghị phần còn thiếu. Đây là lý do khai báo ổn hơn script: script chạy lại từ đầu có thể tạo trùng.</li>
<li><strong>Nếu token Cloudflare của tầng 10 bị lộ thì sao?</strong> Kẻ có nó sửa được DNS và WAF của một zone thử, không chạm được R2, không đọc được sổ state. Thu hồi, tạo token mới, chạy plan để xem có ai sửa gì không (bản ghi lạ sẽ hiện ở bước plan định kỳ).</li>
<li><strong>Nếu bucket state bị xoá thì sao?</strong> Mọi tầng mất sổ cùng lúc (mục "Cách hai" ở trên, nhân với số tầng). R2 không giữ lịch sử phiên bản của state (bài 4.2: R2 chưa có bucket versioning), nên xoá hay ghi đè đối tượng state là mất. Vì vậy phải tự sao lưu: chạy <code>backup-state.sh</code> theo lịch và cất bản sao ở nơi khác. Dùng <code>terraform import</code> để dựng lại sổ chỉ là phương án cuối.</li>
<li><strong>Nếu đồng đội apply tầng 10 lúc bạn đang apply thì sao?</strong> Khoá của backend (<code>use_lockfile</code>, bài 4.2) từ chối lượt thứ hai. Đó là lý do nó phải bật từ ngày đầu.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mọi thay đổi hạ tầng qua pull request có bản plan đính kèm</strong> và người review đọc plan chứ không chỉ đọc diff. Apply chạy từ CI sau khi duyệt, không từ laptop (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3</a>, chương 11).</li>
<li><strong>Không sửa tay trên console.</strong> Sửa tay là drift. Quyền ghi trên dashboard thường chỉ giao cho vài người, còn lại chỉ đọc.</li>
<li><strong>Mỗi tầng một state, một token hẹp, một nhóm duyệt</strong> (<code>CODEOWNERS</code> theo thư mục, bài 5.4). Tầng dữ liệu có người duyệt riêng.</li>
<li><strong>State từ xa có khoá, mã hoá, quyền đọc hẹp</strong>, có sao lưu và runbook cho "state hỏng" và "khoá kẹt" (bài 4.2–4.4).</li>
<li><strong>Quét cấu hình trong pipeline</strong> (tường lửa mở <code>0.0.0.0/0</code>, bucket công khai) và <strong>kiểm drift theo lịch</strong> (chương 10, bài 6.2).</li>
<li><strong>Ở dự án outsourcing</strong> (như FPT Software), tuần đầu của intern DevOps thường là <em>nhận lại</em> Terraform người khác viết, đôi khi qua khách hàng có quy ước riêng. Việc đầu tiên không phải apply: <code>terraform init</code> với quyền đọc, <code>terraform state list</code> xem sổ có gì, <code>terraform plan</code> xem code và thực tế có lệch không, rồi đọc cây thư mục để biết ranh giới tầng. Một plan sạch ở tuần đầu là bằng chứng bạn hiểu repo; một plan có <code>destroy</code> không ai giải thích được là dấu hiệu dừng lại và hỏi.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Bạn có một VPS, tên miền Cloudflare và vài bucket. Nếu quản bằng Terraform, bạn chia cấu hình thế nào?"</strong></p>
<p>Mẫu: "Em chia theo nhịp đổi và mức thiệt hại. Một tầng cho dữ liệu (bucket), có <code>prevent_destroy</code>, ít người được apply. Một tầng cho mạng (máy, tường lửa, DNS, WAF) vì DNS phụ thuộc IP của máy nên cần đổi cùng lượt. Mỗi tầng một state, nên một lệnh sai chỉ đụng một tầng." Đào sâu: <em>"Vì sao DNS và máy cùng tầng?"</em> Vì tách ra thì thay máy cần hai lượt apply và có khoảng hở DNS trỏ vào máy cũ. Lỗi hay gặp: một tệp <code>main.tf</code> dài cho tất cả; hoặc chia mỗi tài nguyên một state.</p>
<p><strong>2. (Fresher → 1 năm) "Tài nguyên đã có sẵn trên Cloudflare, làm sao đưa vào Terraform mà không phá nó?"</strong></p>
<p>Mẫu: "Em dùng khối <code>import</code> với ID thật, đặt trong tệp riêng; plan không được có add hay destroy ngoài ý muốn. Nếu plan có dòng <code>~</code> (với ruleset viết tay thường có) thì em so từng khác biệt và quyết định sửa code hay để code ghi đè. Chỉ sau đó mới thêm code mới. Với ruleset WAF còn phải để ý nó sở hữu toàn phase." Đào sâu: <em>"Plan sạch rồi, vẫn còn rủi ro gì?"</em> Thuộc tính provider không đọc được hoặc loại tài nguyên không hỗ trợ import (bài 6.1). Lỗi hay gặp: viết code từ trí nhớ rồi apply.</p>
<p><strong>3. (1–2 năm) "Hai kỹ sư apply cùng lúc thì sao, và <code>prevent_destroy</code> có đủ để bảo vệ bucket dữ liệu không?"</strong></p>
<p>Mẫu: "Backend từ xa có khoá: lượt thứ hai bị từ chối đến khi lượt đầu xong. <code>prevent_destroy</code> thì không đủ: nó chỉ chặn plan có destroy và mất theo khối code; không chặn xoá qua dashboard/API và không thay được sao lưu. Em thêm khoá phía nhà cung cấp, token tối thiểu, duyệt riêng tầng dữ liệu, và bản sao lưu đã diễn tập phục hồi." Đào sâu: <em>"Làm sao chứng minh sao lưu dùng được?"</em> Diễn tập phục hồi có bấm giờ (bài 12.4). Lỗi hay gặp: trả lời "có <code>prevent_destroy</code> là an toàn".</p>
<p><strong>4. (3+ năm) "Thiết kế phân quyền và phạm vi ảnh hưởng cho ba môi trường dev, staging, prod trên một tài khoản Cloudflare và một nhà cung cấp VPS."</strong></p>
<p>Mẫu: "Mỗi môi trường và mỗi tầng một state với khoá riêng; token Cloudflare theo zone và theo nhóm quyền, không dùng token tài khoản; apply từ CI với environment cần duyệt cho prod, token hẹp có hạn nằm trong environment đó (Cloudflare chưa đổi được OIDC lấy token; cloud nào có OIDC thì dùng); module nội bộ có phiên bản, prod ghim phiên bản đã qua staging. Tầng dữ liệu của prod có người duyệt riêng và bảo vệ phía nhà cung cấp. Kiểm drift theo lịch; runbook cho state hỏng và khoá kẹt." Đào sâu: <em>"Một tài khoản chung có chấp nhận được không?"</em> Được nếu token theo phạm vi và bucket tách theo tên; nếu cần cách ly mạnh hơn (tuân thủ, chi phí) thì tài khoản riêng. Lỗi hay gặp: dùng workspace cho prod/dev trên cùng một bucket và một token (bài 5.3).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục <code>~/iac-lab/capstone</code> với đúng các tệp trong mục "Chạy thử 1" và "Chạy thử 3" (<code>modules/server/main.tf</code>, <code>modules/dns/main.tf</code>, <code>live/prod/10-network/main.tf</code>, <code>live/prod/20-data/main.tf</code>, <code>backend/network.hcl</code>, <code>backend/data.hcl</code>). Chạy init, plan, apply cho cả hai tầng.</li>
<li>Chạy <code>terraform plan -var image=debian-12</code> ở tầng 10. Tìm trong plan: dòng nào có <code>must be replaced</code>, và tài nguyên nào khác chuyển sang <code>~</code> theo. Viết một câu giải thích vì sao.</li>
<li>Ở tầng 20, chạy <code>terraform destroy</code> rồi xoá khối <code>uploads</code> khỏi <code>main.tf</code> và chạy <code>terraform plan</code>. So hai kết quả, ghi lại vì sao một cái bị chặn và cái kia thì không. Trả khối về chỗ cũ.</li>
<li>Thêm bản ghi <code>admin</code> không proxy qua <code>oops.tfvars</code> và chạy plan; tìm dòng <code>Warning: Check block assertion failed</code>.</li>
<li>Viết <code>RUNBOOK.md</code> ngắn: thứ tự dựng từ số 0 (năm bước ở mục trên), dòng nào <em>không bao giờ</em> chạy <code>destroy</code>, và bước <em>trước diễn tập 12.4</em>: đặt <code>protect_server = false</code>, apply một lượt riêng, rồi mới xoá máy.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 cho ra <code>Plan: 1 to add, 3 to change, 1 to destroy</code> (với đúng ba bản ghi DNS của bài; thêm bản ghi A thì số "to change" tăng theo), bước 3 cho ra một lỗi <code>Instance cannot be destroyed</code> và một plan <code>1 to destroy</code> không lỗi, bước 4 cho ra một cảnh báo (không phải lỗi), và <code>RUNBOOK.md</code> có đủ năm bước cộng bước mở khoá <code>protect_server</code>. Làm trên zone thật hay máy thật của bạn chỉ khi đã qua bước ghi chú "Chưa chạy trong bài", với token hẹp và zone thử.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Layer (tầng)</span><span class="v">Nhóm tài nguyên có thư mục và cuốn sổ state riêng, chia theo nhịp đổi và mức thiệt hại.</span></div>
<div class="kv"><span class="k">Bootstrap (dựng nôi)</span><span class="v">Cấu hình dựng bucket giữ state, chạy một lần bằng state cục bộ vì nó phải có trước mọi tầng.</span></div>
<div class="kv"><span class="k">Partial backend configuration (cấu hình backend từng phần)</span><span class="v">Khối <code>backend</code> để trống phần riêng của từng tầng, điền khi init bằng <code>-backend-config</code>.</span></div>
<div class="kv"><span class="k">Stand-in (đóng thế)</span><span class="v">Tài nguyên dựng sẵn <code>terraform_data</code> thay cho tài nguyên thật để chạy thử không cần tài khoản.</span></div>
<div class="kv"><span class="k">Known after apply (biết sau khi apply)</span><span class="v">Giá trị Terraform chưa tính được lúc plan, ví dụ IP của máy sắp tạo; tài nguyên dùng nó bị kéo theo.</span></div>
<div class="kv"><span class="k">prevent_destroy (chặn xoá)</span><span class="v">Chốt trong khối resource làm plan thất bại nếu nó định xoá tài nguyên đó; biến mất cùng khối.</span></div>
<div class="kv"><span class="k">DNS-only (chỉ DNS, không proxy)</span><span class="v">Bản ghi Cloudflare trả thẳng địa chỉ thật của máy, không qua WAF; dùng có chủ đích như <code>ssh</code>.</span></div>
<div class="kv"><span class="k">Blast radius (tầm ảnh hưởng)</span><span class="v">Phần hệ thống hỏng nếu một lệnh sai; chia tầng và token hẹp để thu nhỏ nó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hạ tầng thật chia thành tầng theo <em>nhịp đổi và mức thiệt hại</em>: nôi (state), dữ liệu, mạng; mỗi tầng một sổ, một token, một nhóm duyệt.</li>
<li>Thứ phải đổi cùng nhau thì cùng tầng: DNS giữ địa chỉ IP của máy nên đi cùng máy; thay máy thì IP và DNS đổi theo trong cùng một plan.</li>
<li>Đọc plan là tìm <code>must be replaced</code> và <code>destroy</code> trước; một dòng code có thể kéo theo nhiều tài nguyên.</li>
<li><code>prevent_destroy</code> chặn một con đường và biến mất theo khối code; xoá qua dashboard, mất sổ, hay xoá khối đều vượt được. Cần thêm khoá phía nhà cung cấp và bản sao lưu đã diễn tập.</li>
<li>Một khối backend cho mọi tầng nhờ cấu hình từng phần; quên cờ thì sinh sổ trống lặng lẽ, nên luôn đọc plan trước khi tin.</li>
<li>Terraform giao máy trống và địa chỉ; output của nó là hợp đồng với Ansible (12.2). Plan sạch không có nghĩa là web khoẻ.</li>
</ul>

<h3>📚 Đọc thêm</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">Trang chính thức về state: vì sao nó tồn tại, nó chứa gì, và bí mật dạng rõ trong đó.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/backend/s3" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Terraform — Backend s3</span><span class="lc-sub">Các tham số backend dùng cho R2 (endpoints, use_path_style, use_lockfile) theo từng phiên bản.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Provider Cloudflare trên registry</span><span class="lc-sub">Tên thuộc tính, ví dụ và mục Import của từng loại tài nguyên: bản ghi DNS, ruleset, bucket R2.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">Terraform — Import</span><span class="lc-sub">Khối <code>import</code> và cách đưa tài nguyên có sẵn vào code.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">AWS — giải trình sự cố S3 us-east-1, 02/2017</span><span class="lc-sub">Một lệnh vận hành có tham số sai và bài học về tầm với của một lệnh.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.2 — Ansible: base hardening, Docker, nginx, Compose stack with PostgreSQL and backups|||12.2 — Ansible: siết cơ bản, Docker, nginx, cụm Compose có PostgreSQL và sao lưu",
      slug: "iac-12-2-ansible",
      type: "LESSON",
      isFreePreview: true,
      description: "Ghép năm role Ansible (siết cơ bản, Docker, nginx, LabFlow Spring Boot trong Compose, sao lưu pg_dump lên R2 bằng cron) thành một playbook chạy lại được, có Vault, smoke-test và bốn mức bằng chứng cho sao lưu.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2 · Ansible for a whole system</span>
<h2>Ansible builds what is inside the machine: base hardening, Docker, nginx, LabFlow Spring Boot in Compose and backups to R2, joined into one playbook you can run again</h2>
<p class="lead">Lesson 12.1 handed you an empty machine with an IP address, a firewall, DNS and two R2 buckets. This lesson goes inside that machine and turns it into a working web: harden SSH, install Docker, set up nginx, run LabFlow (Spring Boot + PostgreSQL) with Compose, then back up the database to R2 on a schedule. When you finish you can join five roles into one <code>site.yml</code>, feed secrets in with Vault, and tell a real backup from a cron line.</p>
<p><strong>You need:</strong> lesson 12.1 (the machine and the <code>inventory.yml</code> file Terraform produced) and the four Ansible lessons that taught the pieces one by one: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5</a> (SSH hardening), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1</a> (roles), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">8.2</a> (Vault), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-4-compose">8.4</a> (Compose with Ansible). This lesson does not re-teach those pieces; it <em>joins</em> them, so skim them first if you have not read them. You also need Node 22+ for the practice runs and an Ubuntu virtual machine (built as in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>) for the real Ansible part. <strong>Three kinds of content appear, marked at each spot:</strong> (1) run for real on the authoring machine: bash, rclone 1.76.0, shellcheck 0.11.0, gitleaks 8.30.1 and js-yaml; (2) commands for you to type on the virtual machine (Ansible, Docker, a Cloudflare account): printed only, followed by a "Not run in this lesson" box; (3) <strong>simulations</strong> in Node, whose output always opens with a first line (in Vietnamese) saying it is a simulation and not the real tool. The authoring machine has no Ansible, so no line of <code>ansible-playbook</code> output appears in this lesson. Numbers come from macOS arm64, Node 26.8.1, one run each; your machine will differ.</p>

<h3>From an empty machine to a running web: what this lesson joins</h3>
<p>Picture buying a newly built house. The builder (Terraform, lesson 12.1) hands over a house with an address, power, water and a gate, but the inside is bare. The house manager (Ansible) walks in and follows a to-do list: lock the side door, fit the kitchen, open the gas, place the safe. Any job already done is skipped. This lesson is that to-do list for LabFlow, written as five roles and one playbook.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · base</span><span class="lz-t">Basic hardening</span><span class="lz-d">Firewall, key-only SSH, automatic security updates.</span></div>
<div class="lz-step"><span class="lz-k">2 · docker</span><span class="lz-t">Docker Engine</span><span class="lz-d">Installed from the official repository, log size capped.</span></div>
<div class="lz-step"><span class="lz-k">3 · nginx</span><span class="lz-t">Front door</span><span class="lz-d">nginx on the host forwards requests to the API's port.</span></div>
<div class="lz-step"><span class="lz-k">4 · labflow</span><span class="lz-t">Compose</span><span class="lz-d">Spring Boot API + PostgreSQL, secrets from Vault.</span></div>
<div class="lz-step"><span class="lz-k">5 · pg_backup</span><span class="lz-t">Backups</span><span class="lz-d">Nightly pg_dump, checked, copied to R2, old copies pruned.</span></div>
</div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1 — Compose on a VPS: one file that describes the whole machine</a>: one <code>compose.yaml</code> describes the whole set of services on a VPS, images are pinned to a commit, secrets stay outside the image, and bind-mounted config files live <em>outside</em> the image so changing the image does not change them. This lesson does not teach Compose again. It asks the next question: who guarantees that this file, the secrets folder and the nginx on the host are <em>always as the repo says</em>, even when the machine is rebuilt from zero?</p></div>
<p>One boundary matters: Terraform owns <em>the box</em> (machine, DNS, buckets) and Ansible owns <em>what is in the box</em> (packages, files, services). The two meet in exactly one place: Terraform's outputs become Ansible's inventory. The "Repo tree" section below draws that bridge.</p>

<h3>Step 0: inventory — what is done by hand at cuongthai.com</h3>
<p>Before writing a role, ask who does this job today and where it has already broken. The table uses only what cuongthai.com's operations log has recorded.</p>
<table><thead><tr><th>Job inside the machine</th><th>Today at cuongthai.com</th><th>How it has broken</th><th>Role in this lesson</th></tr></thead><tbody>
<tr><td>nginx config</td><td>A bind-mounted file outside the Docker image; <code>deploy-nha.sh</code> only swaps images</td><td>The script "never deployed an nginx change"; <code>nginx.conf</code> was written with <code>mv</code>, which changes the inode, so the container kept the old file</td><td><code>nginx</code> (with a syntax check and reload)</td></tr>
<tr><td>SSH hardening</td><td>A hand-written sshd drop-in</td><td>A drop-in named <code>70-…</code> lost to <code>50-cloud-init</code>: "written" but not in force</td><td><code>base</code> (reads the effective values back with <code>sshd -T</code>)</td></tr>
<tr><td>Secrets</td><td>A <code>.env</code> file in the project folder on the VPS, made by hand</td><td>Not in the repo: lose the machine and you lose the way to rebuild</td><td><code>labflow</code> + Vault</td></tr>
<tr><td>Deploying the stack</td><td>A hand-run script: the VPS pulls the image from GHCR and swaps the container</td><td>Two deploys raced each other (03/07 and 06/07/2026); a green build whose backend then died with 502 (18/08/2026)</td><td><code>labflow</code> (it is done only when <em>healthy</em>)</td></tr>
<tr><td>Database backup</td><td>The operations notes do not record a database backup schedule; check the VPS yourself</td><td>No incident is recorded here (which does not prove the backups are good)</td><td><code>pg_backup</code></td></tr>
</tbody></table>
<p>The last row deserves a pause: something that has never broken is not necessarily good; it may never have been tested. The backup part of this lesson is written to <em>be tested</em>.</p>

<h3>The repo tree and the bridge from lesson 12.1</h3>
<p>Every file in the lesson lives in one small repo. You rebuild each file yourself in the practice parts; on the authoring machine this repo sits in <code>chay/iac-12-2-ansible/repo/</code>.</p>
<pre><code class="language-text">repo/
  ansible.cfg            requirements.yml       site.yml
  vault.yml.example      playbooks/verify.yml
  inventory/
    inventory.yml                       (generated from Terraform output, lesson 12.1)
    group_vars/labflow_web/vars.yml     (shared variables + POINTERS to secrets)
    group_vars/labflow_web/vault.yml    (encrypted, NOT shown in the lesson; you create it)
  roles/
    base/  docker/  nginx/              (from lessons 7.5 and 8.1, reused)
    labflow/      tasks, defaults, meta/argument_specs, files/compose.yml, templates/*.env.j2
    pg_backup/    tasks, defaults, meta/argument_specs, files/*.sh, templates/backup.env.j2</code></pre>
<p>The bridge between the two lessons is the <code>inventory.yml</code> file that lesson 12.1 generated from <code>terraform output -json</code>. It carries exactly three things Ansible needs: the machine's address, the uploads bucket name and the backups bucket name.</p>
<pre><code class="language-yaml">all:
  children:
    labflow_web:
      hosts:
        labflow-web:
          ansible_host: 203.0.113.51
          ansible_user: deploy
  vars:
    uploads_bucket: labflow-prod-uploads
    backups_bucket: labflow-prod-backups</code></pre>
<p>The address <code>203.0.113.51</code> is in the range reserved for documentation (not a real machine). Replace it with your machine's address, or better, regenerate the file from Terraform output as lesson 12.1 does. The key point is that <em>the backup bucket name travels one path only</em>:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Terraform layer 20-data</div><div class="lz-nsub">creates the bucket, output <code>buckets.backups</code></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">inventory.yml</div><div class="lz-nsub">shared variable <code>backups_bucket</code></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">group_vars/labflow_web/vars.yml</div><div class="lz-nsub"><code>backup_r2_bucket: "{{ backups_bucket }}"</code></div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">role pg_backup</div><div class="lz-nsub">writes <code>backup_r2_bucket</code> into <code>/etc/labflow/backup.env</code></div></div></div>
</div>
<p>Rename the bucket in Terraform and step 2 follows when you regenerate the inventory, and Ansible follows. Nobody types the bucket name in two places. This is the kind of "contract" that "Run 2" below checks automatically.</p>
<p>The shared variables file, with exactly one place to fill in (<code>cloudflare_account_id</code>) and the pointers to secrets:</p>
<pre><code class="language-yaml"># --- from lesson 12.1: the inventory already carries uploads_bucket and backups_bucket ---
labflow_app_dir: /opt/labflow
backup_app_dir: "{{ labflow_app_dir }}"
backup_r2_bucket: "{{ backups_bucket }}"

# --- who may log in, who may call Docker ---
ssh_allow_users:
  - deploy
docker_users:
  - deploy

# --- nginx on the host, in front of the API ---
nginx_server_name: lab.example.com
nginx_upstream_port: 8080
smoke_path: /api/health

# --- Cloudflare account ID (an identifier, not a secret). Replace before the first run ---
cloudflare_account_id: REPLACE_WITH_ACCOUNT_ID

# --- secrets: only pointers. The values live in vault.yml (lesson 8.2) ---
postgres_password: "{{ vault_postgres_password }}"
jwt_secret: "{{ vault_jwt_secret }}"
r2_access_key_id: "{{ vault_r2_access_key_id }}"
r2_secret_access_key: "{{ vault_r2_secret_access_key }}"
registry_pull_token: "{{ vault_registry_pull_token }}"</code></pre>

<h3>site.yml: the order is a design decision</h3>
<pre><code class="language-yaml">- name: Build the LabFlow server from a bare Ubuntu machine
  hosts: labflow_web
  become: true

  pre_tasks:
    - name: Stop early if a secret is still the placeholder
      ansible.builtin.assert:
        that:
          - postgres_password is match('^[A-Za-z0-9_-]{16,}$')
          - not postgres_password.startswith('CHANGE_ME')
        quiet: true
      no_log: true
      tags: [always]

  roles:
    - role: base
      tags: [base]
    - role: docker
      tags: [docker]
    - role: nginx
      tags: [nginx]
    - role: labflow
      tags: [labflow]
    - role: pg_backup
      tags: [backup]

  post_tasks:
    - name: Check through the front door of nginx
      ansible.builtin.uri:
        url: "http://127.0.0.1{{ smoke_path }}"
        headers:
          Host: "{{ nginx_server_name }}"
      register: front
      until: front.status == 200
      retries: 12
      delay: 5
      changed_when: false
      tags: [verify]</code></pre>
<p>Three things to read closely.</p>
<ul>
<li><strong>Role order is dependency order.</strong> <code>base</code> comes first because it turns on the firewall and reads the SSH settings back (lesson 7.5 taught why you leave the SSH door open before you lock the house). <code>docker</code> precedes <code>labflow</code> because Compose needs Docker. <code>nginx</code> before <code>labflow</code> is not technically required, but placed this way the front door is ready the moment the API comes up. <code>pg_backup</code> follows <code>labflow</code> because it calls <code>docker compose exec</code> into the database container.</li>
<li><strong>The secret check sits in <code>pre_tasks</code>, before anything touches the machine.</strong> Why both lines in <code>that</code>? The string <code>CHANGE_ME_at_least_16_chars</code> in the example file has only letters, digits and underscores and is at least 16 characters, so it <em>passes</em> the regular expression. Someone who forgets to replace the example would build a database with the password "CHANGE_ME…". The second line catches exactly that. The <code>always</code> tag makes this check run even when you only run <code>--tags backup</code>. <strong>Why does the expression accept only letters, digits, <code>_</code> and <code>-</code>?</strong> The password is written into an <code>env_file</code> (wrapped in single quotes) and may end up in a URL-style connection string. Characters such as <code>'</code>, <code>$</code>, <code>#</code>, <code>@</code>, <code>+</code>, <code>/</code>, <code>=</code> would have to be escaped at every place of use, and forgetting one place gives an error that is hard to guess. Limit the character set and no escaping is needed. Consequence: generate passwords with <code>openssl rand -hex 24</code> (48 hexadecimal characters, which pass the expression); do not use <code>openssl rand -base64</code>, whose output usually contains <code>+</code>, <code>/</code>, <code>=</code> and is stopped at this check.</li>
<li><strong><code>post_tasks</code> is a smoke test through the front door.</strong> It calls <code>/api/health</code> <em>through nginx</em> (with the right <code>Host</code>) and retries up to 12 times, 5 seconds apart. cuongthai.com has the same idea as a script: the post-deploy gate calls the core GET routes, and a route that returns 404 counts as a failed deploy (the 02/07/2026 incident). The difference: here it is part of the playbook itself, so "finished" means "the web answers".</li>
</ul>
<p>The lesson assumes LabFlow has a route <code>GET /api/health</code> that returns 200 when the API is alive and can reach the database. If your repo does not have one yet, add a small controller that runs <code>select 1</code>. This route differs from the Actuator endpoint in a later section: it is the <em>public door</em> for the smoke test, while Actuator stays closed.</p>

<h3>Reusable roles: the same five roles, a different machine</h3>
<p>The reason to write roles instead of one long playbook is to <em>reuse</em> them. A team project's test machine (staging) and the real machine use the same <code>site.yml</code> and the same five roles; only the data differs, and it lives in each environment's inventory and <code>group_vars</code>. Picture the model bathroom blueprint (lesson 8.1): one drawing, and each apartment picks its own tile colour.</p>
<table><thead><tr><th>Thing</th><th>Same in every environment</th><th>Different per environment</th></tr></thead><tbody>
<tr><td>Code (roles, templates, scripts, <code>compose.yml</code>)</td><td>Yes: one copy in the repo</td><td>No</td></tr>
<tr><td>Machine address, bucket names</td><td>No</td><td>Yes: taken from the Terraform output of that very environment (lesson 12.1, bucket names carry <code>env</code>)</td></tr>
<tr><td>Domain (<code>nginx_server_name</code>), <code>backup_keep_days</code></td><td>No</td><td>Yes: the environment's <code>group_vars</code></td></tr>
<tr><td>Secret values</td><td>No</td><td>Yes: <em>one vault file and one vault password per environment</em>, so leaking staging does not leak prod</td></tr>
<tr><td>Image version (<code>labflow_image_tag</code>)</td><td>No</td><td>Yes: staging runs the new SHA first, prod gets the same SHA after it passes checks</td></tr>
</tbody></table>
<p>Two things make this reuse safe. One: each role declares <code>argument_specs</code>, so a new environment that forgets a required variable stops at the role's door instead of running halfway. Two: the "contract" check from "Run 2" applies to each environment, because it only reads the repo. At a company, shared roles are often split into their own versioned repo (lesson 8.1 covers pinning in <code>requirements.yml</code>), so editing one role does not silently change every environment at once.</p>

<h3>Run 1: read the repo before touching a machine</h3>
<p>The cheapest thing, to do first: re-read every YAML file to be sure there is no indentation error, then list the task order. The script <code>01-yaml-va-lietke.mjs</code> does this. Part 1 uses the real <code>js-yaml</code>. Part 2 is a <strong>simulation</strong>: it reads <code>site.yml</code> and each role's <code>tasks/main.yml</code> and prints a list in the style of <code>ansible-playbook --list-tasks</code>, but it is not that command and runs nothing.</p>
<pre><code class="language-bash">cd chay/iac-12-2-ansible
node 01-yaml-va-lietke.mjs</code></pre>
<div class="out">== 1. Đọc lại YAML bằng js-yaml (thật) ==
inventory/group_vars/labflow_web/vars.yml                  khoá: labflow_app_dir, backup_app_dir, backup_r2_bucket, ssh_allow_users, …
inventory/inventory.yml                                    khoá: all
playbooks/verify.yml                                       danh sách 1 mục
…
tổng: 30 tệp, không lỗi thụt lề

== 2. MÔ PHỎNG (không phải ansible-playbook thật) — thứ tự như &#96;--list-tasks&#96; ==
play: Build the LabFlow server from a bare Ubuntu machine   (hosts: labflow_web)
  pre_tasks   Stop early if a secret is still the placeholder   [always]
  role base   (tag: base, 11 task)
…</div>
<div class="out">…
  role labflow   (tag: labflow, 8 task)
      - Stop early if the image tag or a secret is wrong   [assert]
      - Log in to the registry with a read-only token   [community.docker.docker_login]
      - Make the project folders   [file]
      - Copy the compose file   [copy]
      - Write the secret env files   [template]
      - Write the interpolation file   [template]
      - Bring the stack up and wait until every service is healthy   [community.docker.docker_compose_v2]
      - Check the API directly on its local port   [uri]
  role pg_backup   (tag: backup, 9 task)
      - Stop early if the account ID or a key is wrong   [assert]
      - Install rclone and curl   [apt]
      - Make the private config folder   [file]
      - Write the backup settings and the R2 keys   [template]
      - Install the backup and restore-check scripts   [copy]
      - Rotate the backup log   [copy]
      - Schedule the nightly backup   [cron]
      - Schedule the weekly restore check   [cron]
      - Take one backup right now   [command]   tags: never,backup-now
  post_tasks  Check through the front door of nginx   [verify]
tổng task trong role: 40</div>
<p>Two numbers to note: <strong>all 30 YAML files parse</strong>, and <strong>40 tasks</strong> sit inside the five roles. The last task of <code>pg_backup</code> carries the <code>never</code> tag: it does not run in a normal run, only when you ask for one of its tags. Careful: it also inherits the role's <code>backup</code> tag, so <code>--tags backup</code> runs it too; to install the schedule without taking a backup, add <code>--skip-tags backup-now</code>. The simulation skips a lot that real Ansible does (evaluating variables, <code>when</code> conditions, handlers, <code>meta</code>); it only shows you the <em>order</em>. The real command on the virtual machine is in "Run it on your virtual machine".</p>

<h3>Secrets: names live in the repo, values live in an encrypted file</h3>
<p>The convention from lesson 8.2: every secret value sits in <code>vault.yml</code> under a name that starts with <code>vault_</code>, while <code>vars.yml</code> holds only pointers such as <code>postgres_password: "{{ vault_postgres_password }}"</code>. The benefit: reading <code>vars.yml</code> shows which variables are secret without unlocking anything. The example file shipped with the repo lists the <em>key names</em>, with no real values:</p>
<pre><code class="language-yaml"># Copy to vault.yml, fill in real values, then: ansible-vault encrypt vault.yml
# Only the encrypted vault.yml is committed. This example lists the key names.
vault_postgres_password: CHANGE_ME_at_least_16_chars
vault_jwt_secret: CHANGE_ME_at_least_16_chars
vault_r2_access_key_id: CHANGE_ME
vault_r2_secret_access_key: CHANGE_ME
vault_registry_pull_token: CHANGE_ME</code></pre>
<p>There are five secrets, and each one flows a different way:</p>
<table><thead><tr><th>Secret</th><th>Used for</th><th>File on the server</th><th>Who can read it</th></tr></thead><tbody>
<tr><td><code>vault_postgres_password</code></td><td>Database password (containers <code>db</code> and <code>api</code>)</td><td><code>secrets/db.env</code>, <code>secrets/api.env</code> (0600)</td><td>root; Docker loads it into the container</td></tr>
<tr><td><code>vault_jwt_secret</code></td><td>The API's token-signing key</td><td><code>secrets/api.env</code> (0600)</td><td>root; container <code>api</code></td></tr>
<tr><td><code>vault_r2_access_key_id</code> + <code>…secret_access_key</code></td><td>Writing backups to R2</td><td><code>/etc/labflow/backup.env</code> (0600)</td><td>root (cron runs as root)</td></tr>
<tr><td><code>vault_registry_pull_token</code></td><td>Pulling images from GHCR</td><td>root's <code>~/.docker/config.json</code> (written by <code>docker_login</code>)</td><td>root</td></tr>
</tbody></table>
<p>Two rules for the R2 part, both about scope rather than encryption. <strong>One:</strong> create the R2 token for <em>the backup bucket only</em>, with object read-write permission, not account administration (the names of permission groups on Cloudflare's token page change over time, so check that page when you create it). The users' uploads bucket must not be in this token's scope, and the token from lesson 12.1 (which creates buckets) should not be reused here either. <strong>Two:</strong> the image-pull token needs <em>read</em> access to packages only. Reason: the VPS only pulls images and never pushes (cuongthai.com builds at home). A write-capable package token on the VPS turns the VPS into a place from which the supply chain could be poisoned.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">In the repo</span><span class="lz-t">vault.yml (encrypted)</span><span class="lz-d">Only someone with the vault password can open it; safe to commit.</span></div>
<div class="lz-step"><span class="lz-k">At run time</span><span class="lz-t">Ansible decrypts in RAM</span><span class="lz-d">Loads <code>vault_*</code> variables, then <code>postgres_password</code>… through the pointers.</span></div>
<div class="lz-step"><span class="lz-k">On the server</span><span class="lz-t">A root-owned 0600 file</span><span class="lz-d">The template writes it with <code>no_log</code> and <code>diff: false</code>, nothing printed to the screen.</span></div>
<div class="lz-step"><span class="lz-k">When used</span><span class="lz-t">Container / rclone</span><span class="lz-d">Environment variables; not in the image, not in the log.</span></div>
</div>
<p>To create the real file and run, use the commands below (not run in this lesson; see "Run it on your virtual machine"):</p>
<pre><code class="language-bash">cp vault.yml.example inventory/group_vars/labflow_web/vault.yml
# generate random values of letters and digits only (they fit the expression in site.yml); run it twice,
# one for vault_postgres_password, one for vault_jwt_secret:
openssl rand -hex 24
# edit each CHANGE_ME into a real value, then encrypt:
ansible-vault encrypt inventory/group_vars/labflow_web/vault.yml
# ansible.cfg already has: vault_password_file = ~/.labflow-vault-pass</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible) — on your machine you should see:</strong> after <code>ansible-vault encrypt</code>, the first line of the file is <code>$ANSIBLE_VAULT;1.1;AES256</code> and the rest is hex text; <code>ansible-vault view</code> (with the password) prints the <code>vault_*</code> keys again. <strong>Done when:</strong> <code>git diff</code> of the encrypted file shows no readable value, and the file <code>~/.labflow-vault-pass</code> is <em>not</em> inside the repo folder. How to keep the vault password in CI and the alternatives (SOPS with age) are in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-5-sops-age">lesson 8.5</a>.</p></div>

<h3>Run 2: catch mistakes before running, with a "contract"</h3>
<p>Every role reads variables it does not define itself. A misspelt variable, a deleted vault key, an image pinned to <code>:latest</code>, a port open to every address: these mistakes show up earliest when you <em>read the repo</em>, not ten minutes into a run on the machine. The script <code>02-hopdong.mjs</code> is a <strong>simulated</strong> checker the lesson wrote itself (it is not <code>ansible-lint</code> and not <code>ansible-playbook --syntax-check</code>). It follows the idea of a few <code>ansible-lint</code> rules (<code>name[missing]</code>, <code>fqcn</code>, <code>no-changed-when</code>, <code>yaml[octal-values]</code>, <code>no-log-password</code>) and adds a few rules specific to this repo. It skips most of what the real linter does (it does not understand every Jinja filter and does not know which module takes which argument).</p>
<pre><code class="language-bash">node 02-hopdong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-lint thật) — luật tự viết, cùng ý với name[missing], fqcn, no-changed-when, yaml[octal-values], no-log-password

== A. Điền gì trước lần chạy đầu (tìm chỗ giữ) ==
  inventory/group_vars/labflow_web/vars.yml:18  cloudflare_account_id: REPLACE_WITH_ACCOUNT_ID
  inventory/inventory.yml:6  ansible_host: 203.0.113.51
  vault.yml.example:3  vault_postgres_password: CHANGE_ME_at_least_16_chars
  vault.yml.example:4  vault_jwt_secret: CHANGE_ME_at_least_16_chars
  vault.yml.example:5  vault_r2_access_key_id: CHANGE_ME
  vault.yml.example:6  vault_r2_secret_access_key: CHANGE_ME
  vault.yml.example:7  vault_registry_pull_token: CHANGE_ME

== B. Kho nguyên bản ==
kho bài 12.2: 0 phát hiện
…</div>
<p>Part A is the list of <em>placeholders you must still fill in</em> before the first run: one account ID, one test IP address, five vault values. Part B: the original repo has no violation under these rules. Part C then breaks six things on purpose, on a copy in <code>tmp/</code>, and asks whether a rule catches each:</p>
<div class="out">…
== C. Phá từng chỗ trên bản sao trong tmp/ — luật có bắt không? ==
  c1 (xoá khoá vault_r2_secret_access_key khỏi tệp mẫu): 1 phát hiện
  [biến-chưa-định-nghĩa] group_vars/vars.yml — {{ vault_r2_secret_access_key }} không có trong inventory, group_vars, vault, defaults, vars
  c2 (ảnh api đổi sang :latest): 1 phát hiện
  [image-tag] compose: api — ảnh "ghcr.io/labflow-team/labflow-api:latest" không ghim tag
  c3 (bỏ changed_when của task backup-now): 1 phát hiện
  [no-changed-when] pg_backup: Take one backup right now — ansible.builtin.command chạy mà không có changed_when/creates/removes
  c4 (cron_file có dấu chấm): 1 phát hiện
  [cron-file-name] pg_backup: Schedule the nightly backup — cron_file "labflow.pg.backup" có ký tự mà cron bỏ qua (dấu chấm…)
  c5 (mode 0600 viết không nháy): 2 phát hiện
  [octal-values] pg_backup: Write the backup settings and the R2 keys — mode 600 (số) — phải viết "0644" có nháy
  [secret-mode] pg_backup: Write the backup settings and the R2 keys — /etc/labflow/backup.env phải mode "0600"
  c6 (cổng api mở ra mọi địa chỉ): 1 phát hiện
  [port-public] compose: api — cổng "8080:8080" mở ra mọi địa chỉ</div>
<p>Six breaks, six catches, each by exactly one rule (only the permission mode missing its quotes is caught by two). Notice two examples that show "written" differs from "in force" once more:</p>
<ul>
<li><strong>A file mode without quotes.</strong> Ansible reads YAML under version 1.1 rules, so an unquoted <code>0600</code> is understood as octal. But js-yaml follows version 1.2 and reads the number <em>600</em> (the "mode 600" line above, marked as a number). One file, two readers, two meanings. The Ansible <code>file</code> module documentation advises writing a leading zero or quoting the value; this lesson's convention is to always quote, <code>"0600"</code>, so neither people nor tools have to guess (<code>ansible-lint</code> has a rule <code>yaml[octal-values]</code> with the same intent).</li>
<li><strong>A cron file name with a dot.</strong> A <code>cron</code> task with <code>cron_file: labflow.pg.backup</code> writes a file into <code>/etc/cron.d/</code> successfully, Ansible reports <code>changed</code>, but according to Debian/Ubuntu's <code>man 8 cron</code> cron accepts only names made of letters, digits, underscores and hyphens. Read that page on your machine to be sure. The consequence: the backup schedule <em>exists in the repo, exists on disk, and never runs</em>, silently.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — a green Ansible run means "written", not "will run".</strong> A cron line, an sshd drop-in, an nginx file: all of them can be written in the right place and still not take effect. Lesson 7.5 caught this for sshd by reading the effective value back (<code>sshd -T</code>). For cron the equivalent is to <em>run the script once on purpose</em> and check the copy sits in R2 (section "Run it on your virtual machine"), then wait one night to see a second copy appear by itself. A playbook can only prove what it measured.</p></div>

<h3>The labflow role: Spring Boot and PostgreSQL in one Compose file</h3>
<p>You are used to running Express and Prisma in Compose (as cuongthai.com does). Spring Boot runs in the same frame, but four things differ and the playbook must know them. The role's <code>compose.yml</code>:</p>
<pre><code class="language-yaml">name: labflow

services:
  db:
    image: &#36;{LABFLOW_DB_IMAGE:?}
    restart: unless-stopped
    env_file: [./secrets/db.env]
    environment:
      POSTGRES_DB: labflow
      POSTGRES_USER: labflow
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck:
      # -h 127.0.0.1: only the final server listens on TCP, not the temporary init server
      test: ["CMD-SHELL", "pg_isready -h 127.0.0.1 -U labflow -d labflow"]
      interval: 5s
      timeout: 3s
      retries: 10

  api:
    image: &#36;{LABFLOW_IMAGE:?}:&#36;{LABFLOW_IMAGE_TAG:?}
    restart: unless-stopped
    # Only nginx on the host may reach it
    ports: ["127.0.0.1:8080:8080"]
    env_file: [./secrets/api.env]
    environment:
      SPRING_PROFILES_ACTIVE: prod
      # The JVM sizes its heap from the container limit below
      JAVA_TOOL_OPTIONS: "-XX:MaxRAMPercentage=60.0"
      # Actuator on its own port, which is NOT published
      MANAGEMENT_SERVER_PORT: "8081"
      MANAGEMENT_ENDPOINT_HEALTH_PROBES_ENABLED: "true"
    mem_limit: 1g
    healthcheck:
      test: ["CMD-SHELL", "wget -qO- http://127.0.0.1:8081/actuator/health/readiness | grep -q UP"]
      interval: 10s
      timeout: 5s
      retries: 6
      start_period: 90s
    depends_on:
      db:
        condition: service_healthy
    logging:
      driver: json-file
      options:
        max-size: 10m
        max-file: "3"

volumes:
  pgdata:</code></pre>
<p>Going through what differs from Node:</p>
<ol>
<li><strong>The JVM starts much slower than Node.</strong> It loads classes, builds the Spring context, connects to the database, and if you use Flyway or Liquibase it also runs migrations at startup. Hence <code>start_period: 90s</code> for the API: during the first 90 seconds a failing healthcheck is not counted as a failure. This number is <em>the lesson's</em>, not a law; measure LabFlow's real start time and adjust. The role also gives <code>wait_timeout</code> 240 seconds so the "wait until healthy" step is wide enough for a first start that pulls the image and runs migrations.</li>
<li><strong>The JVM heap is not the whole process memory.</strong> <code>mem_limit: 1g</code> caps the container; <code>-XX:MaxRAMPercentage=60.0</code> tells the JVM to take at most 60% of that cap as heap. The rest is for metaspace, thread stacks, direct buffers and compiled code. Setting the heap to 100% of the cap is the shortest road to the Linux kernel killing the container (<code>Exited (137)</code>, the very code you saw at cuongthai.com when a build ran out of RAM). 60% is a starting choice, not a truth; measure and adjust. The <code>JAVA_TOOL_OPTIONS</code> variable is how the JVM reads flags from the environment by itself, so you do not edit the start command inside the image.</li>
<li><strong>Actuator on its own port, not published.</strong> <code>MANAGEMENT_SERVER_PORT: "8081"</code> moves Actuator to port 8081 and <code>ports</code> publishes only 8080. The healthcheck runs <em>inside</em> the container so it still reaches 8081; nginx and the Internet do not. <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1 — Actuator, safely</a> explains why exposing Actuator is a real vulnerability.</li>
<li><strong>The "readiness" healthcheck answers "has it finished starting", not "is the database reachable".</strong> <code>MANAGEMENT_ENDPOINT_HEALTH_PROBES_ENABLED</code> turns on two groups, <code>/actuator/health/liveness</code> and <code>/actuator/health/readiness</code>. According to the Spring Boot documentation, the readiness group by default reflects only whether the application is ready to accept requests. Whether the database is reachable is the job of the <code>/api/health</code> route in the smoke test. Two different checks for two different questions.</li>
</ol>
<p>Two small details that can ruin an afternoon if you do not know them. One: the API's <code>healthcheck</code> uses <code>wget</code> and <code>grep</code>: your image must <em>have</em> both commands, and many minimal JRE images do not. Check with <code>docker run --rm --entrypoint sh &lt;image&gt; -c 'command -v wget grep'</code>; if they are missing, change the healthcheck command or add them to the image. Two: the <code>db</code> healthcheck uses <code>-h 127.0.0.1</code> on purpose: the official PostgreSQL image initialises the database with a temporary server that listens on the socket only, then restarts into the real server. A socket check can report "ready" too early, the API connects to <code>db:5432</code> over TCP and dies, and Docker restarts it. A TCP check passes only once the real server is listening.</p>
<p>Spring reads configuration from environment variables by a renaming rule: <code>SPRING_DATASOURCE_URL</code> maps to <code>spring.datasource.url</code>, and <code>LABFLOW_JWT_SECRET</code> maps to the property <code>labflow.jwt.secret</code> that LabFlow itself defines. The <code>api.env.j2</code> template only needs to write those names. For more on both the image and the configuration: <a href="/courses/spring-boot/learn?lessonSlug=sb-17-1-dockerfile-spring">Spring Boot 17.1 — a Dockerfile for a Spring Boot application</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-17-2-application-properties-docker">17.2 — configuration for a container environment</a>.</p>
<p>The role's tasks. Two parts are worth reading: the input check and the step that brings the stack up.</p>
<pre><code class="language-yaml">- name: Stop early if the image tag or a secret is wrong
  ansible.builtin.assert:
    that:
      - labflow_image_tag is match('^[0-9a-f]{7,40}$')
      - postgres_password is match('^[A-Za-z0-9_-]{16,}$')
      - jwt_secret is match('^[A-Za-z0-9_-]{16,}$')
    quiet: true
  no_log: true

- name: Log in to the registry with a read-only token
  community.docker.docker_login:
    registry_url: "{{ labflow_registry }}"
    username: "{{ labflow_registry_user }}"
    password: "{{ registry_pull_token }}"
  no_log: true
…</code></pre>
<pre><code class="language-yaml">…
- name: Bring the stack up and wait until every service is healthy
  community.docker.docker_compose_v2:
    project_src: "{{ labflow_app_dir }}"
    pull: missing
    remove_orphans: true
    wait: true
    wait_timeout: "{{ labflow_wait_timeout }}"

- name: Check the API directly on its local port
  ansible.builtin.uri:
    url: "http://127.0.0.1:8080{{ smoke_path }}"
  register: api_local
  until: api_local.status == 200
  retries: 12
  delay: 5
  changed_when: false</code></pre>
<ul>
<li><strong><code>labflow_image_tag</code> has no default value, and must be a commit hash.</strong> The role declares it <code>required</code> in <code>argument_specs</code>, so forgetting to pass <code>-e labflow_image_tag=…</code> stops at the door, not after half the writes are done. The expression <code>^[0-9a-f]{7,40}$</code> also rejects the word <code>latest</code>. This is the same "pin the tag to a commit" lesson as lesson 13.1 in the deploy course, turned into a rule.</li>
<li><strong><code>wait: true</code> is where "ran" becomes "healthy".</strong> The task finishes only when every service that has a healthcheck turns healthy, or it <em>fails</em> when <code>wait_timeout</code> runs out. In cuongthai.com's 18/08/2026 incident (the wrong Dockerfile, the backend restarting forever, 502 for about seven minutes) the healthcheck would never have passed. With <code>wait: true</code> the playbook stops at this step and goes red, instead of going green and letting users find out. This holds only when the healthcheck is real: a service with no <code>healthcheck</code> only waits for the container to be <em>running</em>.</li>
<li><strong><code>pull: missing</code> is safe because the tag is a SHA.</strong> The tag changes each deploy, so "pull only if absent" is right. With a tag that can be overwritten (like <code>latest</code>), <code>missing</code> would keep the old image. One more reason to forbid drifting tags.</li>
</ul>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible and does not use Docker) — on your machine you should see:</strong> after the first run, <code>docker compose --project-directory /opt/labflow ps</code> lists the two services <code>db</code> and <code>api</code> as <code>healthy</code>; <code>curl -s http://127.0.0.1:8080/api/health</code> on the server returns 200; <code>ss -ltn | grep 8080</code> on the server shows only <code>127.0.0.1:8080</code> (not <code>0.0.0.0:8080</code>) and <code>ss -ltn | grep 8081</code> prints nothing (Actuator is not published on any server port); and from <em>your own machine</em> (outside the server), both <code>curl -m 5 http://&lt;server IP&gt;:8081/actuator/health</code> and <code>curl -m 5 http://&lt;server IP&gt;:8080/api/health</code> must be refused or time out, and must never return HTTP 200. (Do not type <code>127.0.0.1</code> for this test: on your machine that is your own machine, so the command always fails and proves nothing about the server.) On the second, identical run nothing changes (no task shows <code>changed</code> unless you changed the tag). <strong>Done when:</strong> everything above holds (containers <code>healthy</code>, port bound only to <code>127.0.0.1</code>, both outside <code>curl</code> calls blocked), and passing <code>-e labflow_image_tag=</code> with a different SHA recreates only the <code>api</code> container, while <code>db</code> and the <code>pgdata</code> volume stay as they were.</p></div>

<h3>The pg_backup role: a backup has four levels of proof</h3>
<p>On 31/01/2017, GitLab.com lost data after an engineer deleted data on the primary database machine while handling a replication incident. According to GitLab's official postmortem, the site was down for hours and data changes between about 17:20 and 00:00 UTC (projects, comments, accounts, issues, snippets) were permanently lost. The usable snapshot was one an engineer had taken by hand about six hours earlier, because <em>several other backup mechanisms did not work as everyone assumed</em>. The lesson usually drawn: a backup is worth something only once you have rehearsed the restore.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4 — The ONLY proof is a restore</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">10.2 — RESTORING is the number that matters</a>: the number to care about is the time and completeness of the <em>restore</em>, not the size of the backup file, and only one real restore counts as proof. This lesson does the mechanical part: write the cron, the script and the check as code so every new machine is born with them.</p></div>
<p>The timed rehearsal, where you destroy the machine and restore from these very backups, is taught in depth in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">lesson 12.4</a>.</p>
<p>Look at four levels of proof, weakest to strongest. Most people stop at level 1 or 2 and call it "we have backups".</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level 4: restorable</span><span class="lz-v">The newest copy is loaded into a throwaway PostgreSQL and its tables are counted. This is real proof (the <code>labflow-restore-check</code> script, which the role schedules weekly).</span></div>
<div class="lz-layer"><span class="lz-k">Level 3: stored elsewhere, right size</span><span class="lz-v">The file is in R2 and its size in R2 equals the size on the machine. If the machine burns, the file survives.</span></div>
<div class="lz-layer"><span class="lz-k">Level 2: script finished, dump valid</span><span class="lz-v">Exit code 0, file large enough, <code>pg_restore --list</code> can read it.</span></div>
<div class="lz-layer"><span class="lz-k">Level 1: a cron line exists</span><span class="lz-v">A file in <code>/etc/cron.d</code>. Says nothing about whether it runs or what it produces.</span></div>
</div>
<p>The script sits at <code>/usr/local/sbin/labflow-pg-backup</code> on the server. Each block in it stops one specific kind of failure; read it closely, then look at the tests in the next section.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Managed by Ansible - do not edit by hand.
# Dump the LabFlow database, check the dump, copy it to R2, then prune old copies.
set -Eeuo pipefail
umask 077
export PATH="&#36;{PATH}:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

log() { printf '%s %s&#92;n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }
on_err() {
  local rc=$?
  log "FAIL at line $1 (exit &#36;{rc})"
}
trap 'on_err "$LINENO"' ERR

# set -a: every variable in the file is exported, so rclone sees the RCLONE_CONFIG_R2_* ones
set -a
# shellcheck source=/dev/null
. "&#36;{BACKUP_ENV_FILE:-/etc/labflow/backup.env}"
set +a
: "&#36;{APP_DIR:?}" "&#36;{R2_BUCKET:?}" "&#36;{BACKUP_PREFIX:?}" "&#36;{KEEP_DAYS:?}" "&#36;{MIN_BYTES:?}"

remote="R2:&#36;{R2_BUCKET}/&#36;{BACKUP_PREFIX}"

if [ "&#36;{1:-run}" = "list" ]; then
  rclone lsf --files-only --include 'labflow-*.dump' --format sp "$remote" | sort -t';' -k2 | tail -n 3
  exit 0
fi

work="$(mktemp -d "&#36;{TMPDIR:-/var/tmp}/labflow-backup.XXXXXX")"
trap 'rm -rf "$work"' EXIT
name="labflow-$(date -u +%Y%m%dT%H%M%SZ).dump"
file="&#36;{work}/&#36;{name}"

log "dump start"
# -T: cron has no terminal. The redirect is on the host, so a failure stops the script here.
docker compose --project-directory "$APP_DIR" exec -T db &#92;
  pg_dump --username labflow --format=custom --no-owner --no-acl labflow &gt; "$file"

size="$(wc -c &lt; "$file" | tr -d ' ')"
if [ "$size" -lt "$MIN_BYTES" ]; then
  log "dump is only &#36;{size} bytes, floor is &#36;{MIN_BYTES}"
  exit 1
fi
# A dump that pg_restore cannot even list is not a backup
docker compose --project-directory "$APP_DIR" exec -T db pg_restore --list &lt; "$file" &gt; /dev/null
log "dump ok: &#36;{size} bytes"

rclone copyto "$file" "&#36;{remote}/&#36;{name}"
remote_size="$(rclone lsf --format s "&#36;{remote}/&#36;{name}")"
if [ "$remote_size" != "$size" ]; then
  log "remote size &#36;{remote_size} is not &#36;{size}"
  exit 1
fi
log "uploaded &#36;{name}"

# Prune only after a NEW copy is safe, and only our own file names
rclone delete "$remote" --include 'labflow-*.dump' --min-age "&#36;{KEEP_DAYS}d"
log "pruned copies older than &#36;{KEEP_DAYS} days"

if [ -n "&#36;{HEARTBEAT_URL:-}" ]; then
  curl -fsS --max-time 10 -o /dev/null "$HEARTBEAT_URL"
fi
log "done"</code></pre>
<p>Each decision and why:</p>
<ul>
<li><strong><code>set -Eeuo pipefail</code> and <em>no</em> pipe at the dump step.</strong> The classic <code>pg_dump … | gzip &gt; file.gz</code> has a trap: the exit code of the whole line is that of the <em>last</em> command (<code>gzip</code>), so a failing <code>pg_dump</code> still leaves <code>gzip</code> "successful" and it writes a compressed file of empty data. The run in the next section shows a 20-byte file. The script uses the <code>custom</code> format (already compressed) and redirects straight into a file, so a failure stops the script immediately; <code>pipefail</code> is the second guard for places that do use pipes.</li>
<li><strong><code>exec -T</code>.</strong> Cron has no terminal. <code>docker compose exec</code> asks for a TTY by default, and without one the command errors out. The <code>-T</code> flag stops it asking. The <code>&gt;</code> redirect is on the <em>host</em> (not inside the container), so the dump is written to the host's disk.</li>
<li><strong>The <code>MIN_BYTES</code> threshold.</strong> A real database is never smaller than a few KB. A 5-byte file is the sign of a dump that broke without an error. The value 1024 is the lesson's; measure your real LabFlow dump and set the floor sensibly below it.</li>
<li><strong><code>pg_restore --list</code>.</strong> This command reads the table of contents of the dump file and prints it. If the file is not a valid dump the command fails. It is cheap and catches truncated or wrong-format files. It does <em>not</em> prove the data restores correctly; that is level 4's job.</li>
<li><strong><code>--no-owner --no-acl</code>, on both <code>pg_dump</code> and <code>pg_restore</code>.</strong> The two flags drop "who owns it" and "who was granted what" from the dump. If the real schema has <code>GRANT … TO labflow</code> or default privileges and <code>--no-acl</code> is missing, the dump contains grant statements for the role <code>labflow</code>; the test container has only the role <code>postgres</code>, so <code>pg_restore --exit-on-error</code> stops with <code>role "labflow" does not exist</code> and <code>labflow-restore-check</code> goes red falsely although the backup is fine. When you meet exactly that error, first check that both flags are present at both ends before concluding the dump is bad. The price: privileges are no longer in the dump, so if the schema has its own <code>GRANT</code>s, put them in a migration or a grant task.</li>
<li><strong>Comparing size after the copy.</strong> <code>rclone copyto</code> verifies while transferring, but the script also asks R2 "how many bytes is this file" and compares with the file on the machine. Cheap, and it almost never differs, until the day it does.</li>
<li><strong>Prune old copies <em>after</em> the new one is safe, and touch only your own file names.</strong> If you prune first, a night with a broken backup still deletes the old copy and you can drop to zero copies without noticing. Pruning last means: when cron stops, pruning stops too. The <code>--include 'labflow-*.dump'</code> filter keeps a hand-made note in the bucket from being swept away.</li>
<li><strong><code>set -a</code> when loading the config file.</strong> The <code>backup.env</code> file only assigns variables; without <code>export</code>, <code>rclone</code> (a child process) cannot see the <code>RCLONE_CONFIG_R2_*</code> variables. <code>set -a</code> exports every variable assigned in that span. This lets you declare the <code>R2</code> remote through environment variables, with <strong>no <code>rclone.conf</code> file</strong> on disk.</li>
<li><strong><code>export PATH=…</code> at the top.</strong> Cron runs with a minimal <code>PATH</code>. The script appends system directories to the <em>end</em> of the existing PATH, so commands are found whether it is called from cron or from your hand.</li>
<li><strong>The heartbeat is the only thing that says "tonight cron did <em>not run</em>".</strong> Every other alerting mechanism needs the script to run in order to report. A URL called after each success (a "dead-man's switch" monitoring service, or your own endpoint) raises the alarm on the <em>absence</em> of a signal. The variable is optional and empty by default.</li>
</ul>
<p>The Ansible part of the role: install <code>rclone</code> and <code>curl</code>, write the config file with mode 0600, copy the scripts with mode 0750, and set the schedule. Three tasks worth reading (two cron tasks and the <code>backup-now</code> task):</p>
<pre><code class="language-yaml">…
# The file name has no dot: cron ignores /etc/cron.d files whose names contain one
- name: Schedule the nightly backup
  ansible.builtin.cron:
    name: labflow nightly pg_dump to R2
    cron_file: labflow-pg-backup
    user: root
    minute: "{{ backup_minute }}"
    hour: "{{ backup_hour }}"
    job: /usr/local/sbin/labflow-pg-backup &gt;&gt; /var/log/labflow-pg-backup.log 2&gt;&amp;1

# Same rule: no dot in the file name. Weekly, because a restore drill costs a PostgreSQL start
- name: Schedule the weekly restore check
  ansible.builtin.cron:
    name: labflow weekly restore check from R2
    cron_file: labflow-restore-check
    user: root
    weekday: "{{ restore_check_weekday }}"
    hour: "{{ restore_check_hour }}"
    minute: "{{ restore_check_minute }}"
    job: /usr/local/sbin/labflow-restore-check &gt;&gt; /var/log/labflow-restore-check.log 2&gt;&amp;1
…</code></pre>
<p>The <code>cron</code> task uses <code>name</code> as its key: re-run the playbook and it <em>edits that same line</em> instead of adding a new one, which is its idempotent part. <code>tags: [never, backup-now]</code> makes the last task invisible in a normal run, because it creates a real backup each time and is therefore <em>not</em> idempotent in the sense "running again changes nothing". Anything with a side effect goes behind a deliberate tag.</p>
<p>The configuration file the role writes, so you can see what declares the <code>R2</code> remote:</p>
<pre><code class="language-bash"># Managed by Ansible. Shell syntax: read by the backup scripts with "set -a; . file".
APP_DIR={{ backup_app_dir }}
R2_BUCKET={{ backup_r2_bucket }}
BACKUP_PREFIX={{ backup_prefix }}
KEEP_DAYS={{ backup_keep_days }}
MIN_BYTES={{ backup_min_bytes }}
HEARTBEAT_URL='{{ backup_heartbeat_url }}'
RESTORE_HEARTBEAT_URL='{{ restore_check_heartbeat_url }}'
RCLONE_CONFIG_R2_TYPE=s3
RCLONE_CONFIG_R2_PROVIDER=Cloudflare
RCLONE_CONFIG_R2_ACCESS_KEY_ID='{{ r2_access_key_id }}'
RCLONE_CONFIG_R2_SECRET_ACCESS_KEY='{{ r2_secret_access_key }}'
RCLONE_CONFIG_R2_ENDPOINT=https://{{ cloudflare_account_id }}.r2.cloudflarestorage.com
RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true</code></pre>
<p><code>RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true</code> tells rclone not to try to check or create the bucket. According to rclone's documentation for Cloudflare R2, a token with object permissions only (no permission to create buckets) is refused at the check step without this flag; check the R2 section of the rclone documentation when you set it up. The <code>endpoint</code> has the form <code>https://&lt;account-id&gt;.r2.cloudflarestorage.com</code>, which is why the role insists that <code>cloudflare_account_id</code> be 32 hex characters.</p>
<p><strong>Check the rclone version before trusting it.</strong> The role installs <code>rclone</code> from Ubuntu's <code>apt</code> repository, and the packaged version may be older than the first one that has the <code>Cloudflare</code> provider; the version number on your machine is something to measure, not to guess (this lesson does not claim any number). The two measuring commands are in step 4b of "Run it on your virtual machine": <code>rclone version | head -n 1</code> and <code>rclone help backend s3 | grep -c 'Cloudflare R2'</code>; 1 or more passes, <code>0</code> means too old. If it is too old, do what the Codecov paragraph in "The attacker's corner" says: download a <em>pinned release</em> with a <code>checksum</code> instead of <code>curl | bash</code>:</p>
<pre><code class="language-yaml"># Use only when the apt version is too old. NOT part of the lesson's repo and not run.
- name: Download a pinned rclone release
  ansible.builtin.get_url:
    url: "&lt;URL of the pinned linux-amd64 release, copied from the rclone download page&gt;"
    dest: /tmp/rclone.zip
    mode: "0600"
    checksum: "sha256:&lt;copy it from the SHA256SUMS file of that exact release&gt;"
# then ansible.builtin.unarchive and copy the rclone file to /usr/local/bin</code></pre>
<p>Proof that rclone reads the <code>R2</code> remote from environment variables without a config file (run for real, with an empty rclone config file the script creates in <code>tmp/</code>; rclone lists remote names in lowercase):</p>
<div class="out">…
== 3. rclone đọc remote "R2" từ biến môi trường, không cần tệp cấu hình ==
$ rclone version | head -n 1
rclone v1.76.0
$ rclone help backend s3 | grep -c 'Cloudflare R2'   (số dòng nhắc provider R2; 0 = bản rclone quá cũ)
1
$ RCLONE_CONFIG_R2_TYPE=s3 RCLONE_CONFIG_R2_PROVIDER=Cloudflare rclone listremotes   (tệp cấu hình rỗng)
r2:
…</div>

<h3>Run 3: one good backup, four ways to break it, and a separate test of pruning</h3>
<p>This part runs the <strong>real</strong> script <code>labflow-pg-backup.sh</code> shown above, with real bash and real rclone. Two things are stood in for, and you need to know exactly which: (1) <code>docker</code> is a bash <em>shim</em> (a fake program named <code>docker</code> placed first in PATH) that imitates exactly two commands, <code>docker compose exec -T db pg_dump</code> and <code>pg_restore</code>, because the authoring machine has no PostgreSQL server and the lesson does not use Docker; (2) the "R2 bucket" is a local folder that rclone reads through the <code>local</code> remote type. So these tests prove the <em>script's logic</em> (stop on error, do not push garbage, prune the right things), not that real pg_dump or R2 work. The heartbeat is a real <code>node:http</code> server listening on <code>127.0.0.1:20300</code> that counts how often it is called.</p>
<p>First, the pipe trap, run in real bash:</p>
<pre><code class="language-bash">node 04-ong-dan-va-cong-cu.mjs</code></pre>
<div class="out">== 1. Bẫy đường ống: lệnh đầu hỏng, nhưng gzip vẫn "thành công" ==
$ bash -c '(echo "pg_dump: lỗi" &gt;&amp;2; exit 1) | gzip &gt; out.gz; echo "mã thoát của cả dòng: $?"; wc -c &lt; out.gz'
mã thoát của cả dòng: 0
      20
pg_dump: lỗi

$ bash -c 'set -o pipefail; (echo "pg_dump: lỗi" &gt;&amp;2; exit 1) | gzip &gt; out.gz; echo "mã thoát của cả dòng: $?"'
mã thoát của cả dòng: 1
pg_dump: lỗi
…</div>
<p>The first command fails (prints an error message to stderr and exits 1), yet the whole line exits <strong>0</strong> and leaves a 20-byte <code>out.gz</code>, enough for a sloppy script to report "backup succeeded". With <code>pipefail</code> on, the exit code is 1. In real data that 20-byte file is exactly the "backup" you open on the day you need it.</p>
<p>Next, the script itself, in seven runs: one good, four failing, one with pruning, and one in <code>list</code> mode:</p>
<pre><code class="language-bash">node 03-sao-luu.mjs</code></pre>
<div class="out">Đóng thế: docker = shim bash; bucket = thư mục cục bộ qua rclone (type=local); heartbeat = server node:http 127.0.0.1:20300

$ pg_dump chạy tốt
2026-12-09T09:56:38Z dump start
2026-12-09T09:56:38Z dump ok: 3005 bytes
2026-12-09T09:56:38Z uploaded labflow-20261209T095638Z.dump
2026-12-09T09:56:38Z pruned copies older than 14 days
2026-12-09T09:56:38Z done
(exit 0)   file trong bucket: 1   lần gọi heartbeat thêm: 1
…</div>
<p>The good case: five log lines, exit code 0, one file in the bucket, the heartbeat called once. Now four ways to fail (three guards catch them; explained right below the output):</p>
<div class="out">…
$ pg_dump báo lỗi (không nối được CSDL)
2026-12-09T09:56:38Z dump start
shim: pg_dump: error: connection to server failed
2026-12-09T09:56:38Z FAIL at line 37 (exit 1)
(exit 1)   file trong bucket: 1   lần gọi heartbeat thêm: 0

$ pg_dump "thành công" nhưng chỉ ra 5 byte
2026-12-09T09:56:38Z dump start
2026-12-09T09:56:38Z dump is only 5 bytes, floor is 1024
(exit 1)   file trong bucket: 1   lần gọi heartbeat thêm: 0

$ pg_dump ra 3000 byte nhưng không phải bản lưu của pg_restore
2026-12-09T09:56:38Z dump start
shim: pg_restore: not an archive
2026-12-09T09:56:38Z FAIL at line 45 (exit 1)
(exit 1)   file trong bucket: 1   lần gọi heartbeat thêm: 0

$ pg_dump đứt giữa chừng sau khi đã ghi 3005 byte
2026-12-09T09:56:38Z dump start
shim: connection lost midway
2026-12-09T09:56:38Z FAIL at line 37 (exit 1)
(exit 1)   file trong bucket: 1   lần gọi heartbeat thêm: 0

…</div>
<p>Read the last column of each block: <strong>the number of files in the bucket stays at 1 and the extra heartbeat calls stay at 0</strong> after all four failures. That is what we want: a failure <em>pushes no garbage and sends no "I am healthy" signal</em>. <strong>Three guards catch four kinds of failure.</strong> Guard 1, <code>pg_dump</code>'s exit code (line 37 of the script), catches <em>two</em> kinds: "cannot reach the database" and "broke midway". The output shows it: both cases print <code>FAIL at line 37</code>, because to the script they look the same: the <code>pg_dump</code> command exited non-zero. Guard 2, the size threshold, catches the 5-byte case. Guard 3, <code>pg_restore --list</code> (line 45), catches the file that is big enough but is not an archive. The mid-way case is the one most often missed: the file <em>does</em> start with 3005 valid bytes, so it passes the threshold, and in this test it passes guard 3 as well (<code>pg_restore --list</code> reads only the table of contents); only the <code>pg_dump</code> exit code says it is truncated. That is why guard 1 must never be dropped.</p>
<p>Now the pruning of old copies, which is a separate test, <em>not</em> a fifth way to fail: it runs one <em>good</em> backup and checks that the script deletes the right files. The script places three files in the bucket first: a 20-day-old dump, a 5-day-old dump and a 20-day-old <code>readme.txt</code> that is not a dump (its name sorts <em>after</em> <code>labflow-</code> on purpose). Then it runs a backup with <code>KEEP_DAYS=14</code>:</p>
<div class="out">…
--- đặt sẵn 3 file: một bản dump 20 ngày tuổi, một bản dump 5 ngày tuổi, một readme.txt 20 ngày tuổi (tên xếp SAU labflow-) ---
trước:
  2000;labflow-20251120T031700Z.dump
  2000;labflow-20251204T031700Z.dump
  3005;labflow-20261209T095638Z.dump
  2000;readme.txt
$ chạy sao lưu bình thường (KEEP_DAYS=14)
2026-12-09T09:56:38Z dump start
2026-12-09T09:56:38Z dump ok: 3005 bytes
2026-12-09T09:56:38Z uploaded labflow-20261209T095638Z.dump
2026-12-09T09:56:38Z pruned copies older than 14 days
2026-12-09T09:56:38Z done
(exit 0)   file trong bucket: 3   lần gọi heartbeat thêm: 1

sau:
  2000;labflow-20251204T031700Z.dump
  3005;labflow-&lt;hôm nay&gt;.dump
  2000;readme.txt

$ chế độ list (3 bản mới nhất)
2000;labflow-20251204T031700Z.dump
3005;labflow-20261209T095638Z.dump
(exit 0)   file trong bucket: 3   lần gọi heartbeat thêm: 0</div>
<p>The 20-day-old copy is deleted. The 5-day-old copy stays. The 20-day-old <code>readme.txt</code> stays too, thanks to the <code>--include</code> filter of the pruning step. The <code>list</code> mode at the end is what <code>verify.yml</code> uses to ask "what is in the bucket"; it lists only the dumps and does <em>not</em> mention <code>readme.txt</code>, because its <code>rclone lsf</code> command carries <code>--include 'labflow-*.dump'</code> as well. <code>labflow-restore-check</code> picks the "newest" copy with <code>lsf … | sort | tail -n 1</code> under the same filter. Without the filter, <code>readme.txt</code> (which sorts after <code>labflow-…</code>) would be taken as the "newest backup", <code>pg_restore</code> would fail, and you would think the backup is broken when the file selection is what is broken.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — pruning old copies <em>before</em> the new one is safe.</strong> Putting <code>rclone delete --min-age</code> at the top of the script is the most common mistake of "keep 14 days": if pg_dump has been broken for two weeks, the pruning still runs and deletes the last good copy. The correct order is: dump, check, copy up, compare, <em>only then</em> prune, and prune only your own file names.</p></div>

<h3>Restore check: the fourth level of proof</h3>
<p>Levels 1 to 3 only prove that <em>a file exists</em>. The second script in the role proves that file can <em>come back to life</em>: it fetches the newest copy from R2, starts a throwaway PostgreSQL container, loads the dump into it, and counts the tables.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Managed by Ansible - do not edit by hand.
# Restore the NEWEST backup into a throwaway PostgreSQL and count what came back.
set -Eeuo pipefail
umask 077
export PATH="&#36;{PATH}:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

log() { printf '%s %s&#92;n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }
trap 'log "FAIL at line $LINENO (exit $?)"' ERR

set -a
# shellcheck source=/dev/null
. "&#36;{BACKUP_ENV_FILE:-/etc/labflow/backup.env}"
set +a
: "&#36;{R2_BUCKET:?}" "&#36;{BACKUP_PREFIX:?}"

remote="R2:&#36;{R2_BUCKET}/&#36;{BACKUP_PREFIX}"
box="labflow-restore-check-$$"
work="$(mktemp -d "&#36;{TMPDIR:-/var/tmp}/labflow-restore.XXXXXX")"
cleanup() {
  docker rm -f "$box" &gt; /dev/null 2&gt;&amp;1 || true
  rm -rf "$work"
}
trap cleanup EXIT

newest="$(rclone lsf --files-only --include 'labflow-*.dump' "$remote" | sort | tail -n 1)"
if [ -z "$newest" ]; then
  log "no backup found in &#36;{remote}" &gt;&amp;2
  exit 1
fi
log "restoring &#36;{newest}"
rclone copyto "&#36;{remote}/&#36;{newest}" "&#36;{work}/&#36;{newest}"

docker run -d --name "$box" -e POSTGRES_PASSWORD=restore-check -e POSTGRES_DB=restorecheck postgres:17.12 &gt; /dev/null
# TCP, not the socket: the temporary init server answers on the socket only
for _ in $(seq 1 30); do
  if docker exec "$box" pg_isready -h 127.0.0.1 -U postgres -d restorecheck &gt; /dev/null 2&gt;&amp;1; then break; fi
  sleep 2
done
docker exec "$box" pg_isready -h 127.0.0.1 -U postgres -d restorecheck &gt; /dev/null

docker exec -i "$box" pg_restore --username postgres --dbname restorecheck --no-owner --no-acl --exit-on-error &lt; "&#36;{work}/&#36;{newest}"
tables="$(docker exec "$box" psql -U postgres -d restorecheck -tAc "select count(*) from information_schema.tables where table_schema = 'public'")"
log "public tables after restore: &#36;{tables}"
if [ "$tables" -lt 1 ]; then
  log "restore produced an empty database" &gt;&amp;2
  exit 1
fi
if [ -n "&#36;{RESTORE_HEARTBEAT_URL:-}" ]; then
  curl -fsS --max-time 10 -o /dev/null "$RESTORE_HEARTBEAT_URL"
fi
log "restore check done"</code></pre>
<p>Points to notice: the test container runs PostgreSQL 17.12, the <em>same major version</em> as the real database in Compose; restoring a dump into an older version does not always work. It checks over TCP (<code>-h 127.0.0.1</code>) for the reason explained in the Compose section, and uses <code>trap cleanup EXIT</code> so the test container is removed whether the script succeeds or fails. The count "tables in the public schema greater than 0" is the <em>minimum</em> check: it catches "the restore produced an empty database" but not "one table's data is missing". For the real LabFlow, replace it with a meaningful query: count the bookings and compare with the live database's number.</p>
<p>About the two flags <code>--no-owner --no-acl</code> on the <code>pg_restore</code> command: they match the flags used at dump time (see the first point after <code>pg_restore --list</code> in the section above). The test container has no <code>labflow</code> role; if <code>pg_restore</code> prints <code>role "labflow" does not exist</code>, a grant or ownership statement is left in the dump; it is not corrupted data.</p>
<p><strong>The schedule.</strong> A script is worth something only if somebody runs it. The role installs a second cron line (the task <code>Schedule the weekly restore check</code> in the code of the section above): Sunday 04:47, file <code>/etc/cron.d/labflow-restore-check</code> (no dot in the name, the same rule as for the backup), log written to <code>/var/log/labflow-restore-check.log</code>, which logrotate handles together with the backup log. Weekly rather than nightly because each run downloads a dump and starts a database server; with a large database, recompute the frequency from the restore time you measure. The script has its <em>own</em> heartbeat (<code>RESTORE_HEARTBEAT_URL</code>, loaded from the variable <code>restore_check_heartbeat_url</code>) and calls it only <em>after</em> the table count passes. If it shared the URL of the nightly backup, the nightly signal "I am healthy" would still arrive and a restore check that silently stopped running would go unnoticed. In the monitoring service, set this heartbeat's grace period to about 8 days (one week plus a margin).</p>
<p>Both scripts pass <code>shellcheck</code> cleanly (real output, from the same run as the pipe trap above):</p>
<div class="out">…
== 2. shellcheck 0.11 trên hai script của role ==
$ shellcheck labflow-pg-backup.sh
(không cảnh báo nào)
(exit 0)
$ shellcheck labflow-restore-check.sh
(không cảnh báo nào)
(exit 0)
…</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no PostgreSQL server, does not use Docker, and has no R2 account) — on your machine you should see:</strong> run <code>sudo /usr/local/sbin/labflow-restore-check</code> on the virtual machine, after at least one backup is in the test bucket. The script prints <code>restoring labflow-….dump</code>, then a line <code>public tables after restore: N</code> with N greater than 0, and exits with code 0. The container <code>labflow-restore-check-…</code> is no longer in <code>docker ps -a</code>. The file <code>/etc/cron.d/labflow-restore-check</code> exists with a schedule line starting with <code>47 4 * * 0 root</code>, and after the manual run the last line of <code>/var/log/labflow-restore-check.log</code> is <code>restore check done</code>. <strong>Done when:</strong> when you <em>deliberately</em> damage the dump (for example cut a few KB off the end with <code>truncate</code> on a temporary copy), the script exits with a non-zero code. A check you have never seen go red is not yet trustworthy.</p></div>

<h3>Run it on your virtual machine, step by step</h3>
<p>Below is the chain of commands that builds the whole system on a fresh Ubuntu virtual machine (lesson 0.1 shows how to create one with Multipass or Vagrant). If you do not yet have a LabFlow Spring Boot image pushed to GHCR, go as far as step 4 (<code>--tags base,docker,nginx</code>) and come back once you have an image. You need ansible-core installed from the official page. Do not run this against cuongthai.com's real VPS before trying it on the virtual machine.</p>
<pre><code class="language-bash"># 1. install the collections at the versions pinned in requirements.yml
ansible-galaxy collection install -r requirements.yml

# 2. create the secrets file (see the Vault section) and fill in the Account ID in vars.yml
ansible-vault encrypt inventory/group_vars/labflow_web/vault.yml

# 3. read the repo before touching the machine
ansible-playbook site.yml --syntax-check
ansible-playbook site.yml --list-tasks -e labflow_image_tag=0123abc

# 4. run layer by layer, check each layer
#    Every command needs labflow_image_tag: the role's argument_specs check is tagged always,
#    so it runs with any --tags (no image yet? use 0123abc for now)
ansible-playbook site.yml --tags base,docker,nginx -e labflow_image_tag=0123abc
ansible-playbook site.yml --tags labflow -e labflow_image_tag=&lt;git-sha-of-the-image&gt;
ansible-playbook site.yml --tags backup --skip-tags backup-now -e labflow_image_tag=&lt;git-sha-of-the-image&gt;

# 4b. SSH into the VM and check rclone (the apt version may be too old to know the Cloudflare provider)
rclone version | head -n 1
rclone help backend s3 | grep -c 'Cloudflare R2'   # must print 1 or more

# 5. force one real backup and check the chain
ansible-playbook site.yml --tags backup-now -e labflow_image_tag=&lt;git-sha-of-the-image&gt;
ansible-playbook playbooks/verify.yml

# 6. run EVERYTHING a second time: it must change nothing
ansible-playbook site.yml -e labflow_image_tag=&lt;git-sha-of-the-image&gt;</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible, no virtual machine, no R2) — on your machine you should see:</strong> step 3 <code>--syntax-check</code> prints <code>playbook: site.yml</code> with no error, and <code>--list-tasks</code> lists an order close to the simulation above (real Ansible also shows the expansion of dependent roles and tags). Step 4 reports <code>failed=0</code> on the summary line. Step 4b: the first line prints an rclone version number and the <code>grep -c</code> command prints 1 or more; <code>0</code> means the apt rclone is too old, in which case do not run <code>--tags backup-now</code> and switch to the pinned release described in the rclone section above. Step 5 prints a series of the script's log lines (<code>dump ok</code>, <code>uploaded</code>, <code>done</code>) and <code>verify.yml</code> does not fail; <code>/usr/local/sbin/labflow-pg-backup list</code> lists at least one file. On step 6, the second run, the summary line must show <code>changed=0</code>; if any <code>changed</code> remains, find that task, because it rewrites the same thing every run. Be careful with <code>--check</code> (dry-run mode) on the first run: many tasks depend on the result of an earlier task (Docker must be installed before the Compose module can run), so this mode can raise false errors on an empty machine. <strong>Done when:</strong> step 4b prints 1 or more, step 6 has <code>changed=0</code> and <code>curl -fsS http://127.0.0.1/api/health -H 'Host: lab.example.com'</code> run on the server returns 200. Time steps 1 to 6 and write the number down: it is what you will compare against in lesson 12.4.</p></div>
<p>One last test, and the most worthwhile: <em>wait past the cron time</em> (or change <code>backup_hour</code> and <code>backup_minute</code> to a few minutes ahead and run <code>--tags backup --skip-tags backup-now</code> with <code>-e labflow_image_tag=…</code>) and run <code>verify.yml</code> again. A new file must be in the bucket that <em>you did not create by hand</em>. That is level 3 proof for cron.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — running all of <code>site.yml</code> for a small change.</strong> Editing one nginx line and re-running all five roles invites trouble: <code>labflow</code> demands <code>labflow_image_tag</code>, and if you pass an old tag it may recreate containers it did not need to. Use <code>--tags nginx</code> for an nginx change (still with <code>-e labflow_image_tag=&lt;the running tag&gt;</code>, because every role's <code>argument_specs</code> check always runs; no container is touched), and <code>--limit</code> once you have several machines. The <code>always</code> tag on the secret check keeps the safety net running.</p></div>

<h3>The attacker's corner: the repo, the VPS and a downloaded script</h3>
<ul>
<li><strong>Someone who gets the repo.</strong> They see the names of every secret, the bucket names, the SSH user and the machine address, but no secret values if <code>vault.yml</code> is encrypted and the vault password lives outside the repo. Defence: run <code>gitleaks</code> before every commit. This is the real output of scanning this lesson's own repo: <em>no leaks found</em>.
<div class="out">…
== 4. gitleaks 8.30 quét kho Ansible của bài ==
$ gitleaks detect --no-git --source repo --no-banner --no-color --redact
4:57PM INF scanned ~22936 bytes (22.94 KB) in 33.2ms
4:57PM INF no leaks found
(exit 0)</div>
A clean scan does not mean the vault file is safe: it only means no secret-looking string sits in plain text in a text file. Lessons 8.2 and 8.5 discuss where to keep the vault password.</li>
<li><strong>Someone who takes over the VPS.</strong> The server holds the R2 key to <em>write</em> backups. An attacker with root there has the key too, and if the token allows deleting objects it can delete the backups. So "backups pushed from the VPS to R2" is not enough against someone who takes over the VPS. Mitigation: a token scoped to the backup bucket only, a second copy <em>pulled</em> from elsewhere (the title of <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">Deploy VPS 10.7</a> is "Out of the machine: 3-2-1, pull don't push, age, and rotation"), and, if the provider has lifecycle rules or object lock, hand the pruning to the bucket. <strong>Do not rush to a write-only token:</strong> the current script needs to <em>list</em> (<code>rclone lsf</code>, to compare sizes and for the <code>list</code> mode), to <em>delete</em> (<code>rclone delete</code> in the pruning step), and <code>labflow-restore-check</code> needs to <em>read</em>; a write-only token would make the script exit with code 1 every night at the size comparison. There are two consistent paths. (a) Keep a read-write token scoped to that one bucket (accepting that someone with root can delete; compensate with a second copy pulled from elsewhere) and let the bucket's lifecycle rule do the pruning, in which case remove the <code>rclone delete</code> step from the script. (b) A write-only token, in which case you must remove the size comparison, the pruning step and the <code>list</code> mode from the script, and run the checks and the test restore on another machine that holds a read token. Which features R2 has at the time you read this, check on Cloudflare's documentation instead of trusting this lesson's memory.</li>
<li><strong>A downloaded script run as root.</strong> The most common way to install rclone on the web is <code>curl … | sudo bash</code>. In April 2021 Codecov announced that its Bash Uploader script had been modified to send CI environment variables (containing secrets) out, and customers had to rotate all secrets (<a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov's notice</a>). The role uses Ubuntu's <code>apt</code> package (the repository is signed) instead of downloading a script. If you need a newer version than the repository has, download a <em>fixed release</em> with <code>get_url</code> and its <code>checksum</code> argument, not a script.</li>
<li><strong>Someone knocking on the SSH door.</strong> Lesson 7.5 has this part; the <code>base</code> role only reuses the same configuration (public key, no password, no root, <code>AllowUsers</code>).</li>
</ul>

<h3>What Ansible stops, and what it does NOT stop</h3>
<table><thead><tr><th>Event</th><th>Stopped by this lesson?</th><th>What else is needed</th></tr></thead><tbody>
<tr><td>nginx config on the server drifts from the repo (like <code>deploy-nha.sh</code> never changing nginx)</td><td>Yes: the role writes the file, checks <code>nginx -t</code>, reloads</td><td>Scheduled drift checks: run <code>--check --diff</code> periodically (lessons 6.2, 12.3)</td></tr>
<tr><td>An sshd drop-in "written" but not in force</td><td>Yes: <code>sshd -T</code> reads the effective value back</td><td>—</td></tr>
<tr><td>A cron line exists but never runs</td><td>No: Ansible reports green once the file is written</td><td>Heartbeat + <code>verify.yml</code> + a second backup appearing by itself</td></tr>
<tr><td>A broken, empty or truncated dump</td><td>Yes, in the script: threshold, <code>pg_restore --list</code>, exit code</td><td>Periodic restore test, not just a file check</td></tr>
<tr><td>Wrong image, container restarting forever (18/08/2026)</td><td>Yes, if a real healthcheck exists: <code>wait: true</code> fails at the wait-for-healthy step</td><td>Smoke test through the front door (already in <code>post_tasks</code>)</td></tr>
<tr><td>A database dump does not contain everything (files uploaded to R2, config outside the database, secrets)</td><td>No</td><td><a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-5-thieu-gi">Deploy VPS 10.5 — What a database dump does NOT contain</a>; a separate copy for the uploads bucket</td></tr>
<tr><td>VPS disk full from build cache</td><td>No: Ansible does not look at the disk on an ordinary day</td><td>Disk monitoring; cuongthai.com already has a scheduled disk-cleaning job</td></tr>
<tr><td>Playbook green but the web is slow or wrong</td><td>No: the smoke test only says "answers 200"</td><td>Monitoring and logs (the observability-monitoring course)</td></tr>
</tbody></table>
<p>The cron row is the one to engrave: <strong>a configuration tool measures what it wrote, not what that <em>triggers</em> later</strong>. The rest of the table follows from the same principle.</p>

<h3>What about cuongthai.com, and when you do not need this yet</h3>
<p>cuongthai.com today is one VPS, one operator, deployed with <code>deploy-nha.sh</code>, secrets in <code>/opt/…/.env</code> on the VPS. At that size a hand-run script plus discipline is still enough to run the web. Do not write five roles just because this lesson has five roles.</p>
<p>So when is it worth it? Cheapest first: (1) <strong>backups first</strong>: the <code>pg_backup</code> role and <code>labflow-restore-check</code> pay off even if you touch nothing else, because the cost of one big data loss exceeds all the other roles combined; (2) <strong>nginx and SSH hardening</strong>, since both have already been "written but not in force" at cuongthai.com itself; (3) <strong>the whole Compose stack</strong> when a second person needs to build a machine like yours, or when you want to time a rebuild from zero (lesson 12.4). For the SWP391 team project where four members need identical test machines, condition (3) is already met. Why not use Ansible for the <em>daily deploy of a new image</em> from day one? Because cuongthai.com swaps images with a script that already works, and changing a working process without a reason is a way to create a new incident (the two deploys that raced each other in July 2026 are the lesson there). Move gradually: Ansible builds and holds the machine's <em>foundation</em>, the script keeps the image swap, until you trust the Ansible side.</p>

<h3>What if…</h3>
<ul>
<li><strong>What if the vault password leaks?</strong> Treat every value in <code>vault.yml</code> as leaked. Changing the vault password (<code>ansible-vault rekey</code>) is <em>not</em> enough because git history still holds the old encrypted version that the attacker could already decrypt. You must rotate the secrets themselves: database password, signing key, R2 key, GHCR token.</li>
<li><strong>What if the playbook dies midway through the <code>labflow</code> role?</strong> The machine is half-built but described declaratively: run the same command again, tasks that are already correct are skipped, and the missing part is done. This is why every task must be idempotent, and why the <code>backup-now</code> task is separated by a tag.</li>
<li><strong>What if one of many machines does not get the right configuration?</strong> With one machine it is not scary yet. With many, one drifting machine is a real kind of incident: according to public accounts of Knight Capital in 2012, one server did not get the same deployment as the others, and this lesson keeps only that qualitative idea, with no figures. Running the same playbook on every machine and checking drift on a schedule is how to shrink that possibility.</li>
<li><strong>What if LabFlow uses Flyway and two API replicas start at the same time?</strong> This lesson runs one <code>api</code> instance. If you later run two (as lesson 8.4 did with two Node instances), read the Flyway/Liquibase documentation on how they lock migrations and try it on the virtual machine first. This is where Prisma (<code>migrate deploy</code> runs as its own step) and Spring (migrations run at startup) differ in how they think about the order between a new image and the schema, exactly the kind of mismatch that caused the 500 errors on 03/07/2026 at cuongthai.com.</li>
</ul>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Playbooks and roles live in a repo and change through pull requests</strong>, with <code>ansible-lint</code> and <code>--syntax-check</code> running automatically, and usually Molecule to test roles in containers (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">8.3</a>). The reviewer reads <code>--check --diff</code>, not only the code.</li>
<li><strong>Runs come from CI or from AWX/Ansible Automation Platform</strong>, with approval for production, not from a laptop (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3</a>). The vault password travels as a CI secret or through a secret manager.</li>
<li><strong>Secrets are not in the repo in plain form.</strong> Vault, SOPS or a cloud secret manager, depending on the customer. Keys have narrow scope and are rotated regularly.</li>
<li><strong>Backups have an owner and a restore-test schedule.</strong> A backup that has never been restored often does not count as "having" one.</li>
<li><strong>On an outsourcing project (like FPT Software)</strong> an intern DevOps' first week is often about <em>taking over</em> a playbook someone else wrote. Do not run it right away. First: <code>ansible-inventory --graph</code> to see which machines are in which group, <code>--list-tasks</code> and <code>--list-tags</code> to learn what it does, <code>--check --diff</code> with the right access to see how far the real machines have drifted, then find where secrets live and who holds the password. Ask first: "if I run this on production, what changes?"</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "What does idempotent mean in Ansible? Give an example from building a web server."</strong></p>
<p>Model answer: "Running the playbook many times gives the same end result, and a later run changes nothing if the machine is already right. For example the <code>apt</code> module with <code>state: present</code> installs only when the package is missing; the <code>template</code> module writes and reports <code>changed</code> only when the content differs. The second run of the whole playbook should show <code>changed=0</code>." Follow-up: <em>"Which tasks are not idempotent and what do you do?"</em> <code>command</code>/<code>shell</code> tasks run every time; I add <code>creates</code> or <code>changed_when</code>, or if there is a real side effect (like making a backup) I put it behind a deliberate tag. Common mistake: saying "running again does not error" (that is something else).</p>
<p><strong>2. (Fresher → 1 year) "Where do you keep the database password for a playbook? Is it fine to put it in the repo?"</strong></p>
<p>Model answer: "It can go in the repo if encrypted with Ansible Vault; the shared variables file keeps only a pointer such as <code>postgres_password: &quot;{{ vault_postgres_password }}&quot;</code>. The vault password is kept outside the repo. The template writes the secret to a 0600 file with <code>no_log</code> and <code>diff: false</code> so it does not show on screen." Follow-up: <em>"What if the vault password leaks?"</em> The secrets themselves must be rotated, because git history has the old encrypted copy. Common mistake: thinking <code>rekey</code> is enough, or forgetting <code>no_log</code> so the secret ends up in CI logs.</p>
<p><strong>3. (1–2 years) "How do you know a database backup is really usable?"</strong></p>
<p>Model answer: "I split the proof into four levels: a schedule exists, the script finished and the dump is valid, a copy sits elsewhere at the right size, and it restores. Level four restores the newest copy into a throwaway database and counts data, run periodically. The script must fail loudly: <code>pipefail</code>, no pipe that swallows errors, a size threshold, and a heartbeat to learn when cron did not run." Follow-up: <em>"Why must pruning happen after copying the new one?"</em> So a run of broken nights does not delete the last good copy. Common mistake: stopping at "there is a backup file on S3". GitLab on 31/01/2017 is the classic example.</p>
<p><strong>4. (3+ years) "Design how to run a playbook for 30 machines across three environments, with different secrets, and roll back when a run breaks something."</strong></p>
<p>Model answer: "The inventory is split by environment, each with its own <code>group_vars</code> and vault, with different vault passwords. Run through CI or AWX with approval for production, using <code>serial</code> and <code>max_fail_percentage</code> to roll in batches and stop when a batch fails. Roles are versioned and tested with Molecule; images and packages are pinned. An Ansible rollback is not an 'undo' but running the previous version of the same repo, so I keep changes small, try them in staging, and keep irreversible things (migrations, data deletion) out of the shared playbook." Follow-up: <em>"What about machines that were configured by hand before?"</em> Run <code>--check --diff</code> first to see the drift, then bring them into roles gradually. Common mistake: treating a playbook as a script and asking for 'undo'.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build a folder <code>~/iac-lab/ansible122</code> with exactly the tree in "The repo tree", copying the code files from the lesson. Set <code>nginx_server_name</code> to a name of yours. No virtual machine needed yet.</li>
<li>Copy the two scripts <code>01-yaml-va-lietke.mjs</code> and <code>02-hopdong.mjs</code> plus <code>lib.mjs</code> (find them in the lesson's <code>chay/iac-12-2-ansible/</code>, or rewrite them from the description) and run both. Record: the number of YAML files, the number of tasks, and the list of placeholders to fill in.</li>
<li>Break three things yourself on a <em>copy</em> of the repo: delete one key in <code>vault.yml.example</code>, change <code>cron_file</code> to a name with a dot, change <code>"127.0.0.1:8080:8080"</code> to <code>"8080:8080"</code>. Run <code>02-hopdong.mjs</code> and note which rule catches each mistake.</li>
<li>Run <code>node 03-sao-luu.mjs</code> (needs Node 22+, bash, rclone, port 20300 free). Change <code>MIN_BYTES</code> in the step that writes <code>backup.env</code> to 4000 and run again: which situation flips from "good" to "failing", and why?</li>
<li>If you have a virtual machine: run the command chain in "Run it on your virtual machine" up to step 6 and time steps 1 through the end.</li>
</ol><p><strong>Done when:</strong> step 2's output reports 30 YAML files and 40 tasks in total; step 3 yields three different rules catching (an undefined-variable rule, a cron file name rule, a public port rule); step 4 shows the 3005-byte dump rejected right at the threshold with no new file in the bucket; and if you did step 5, the second run has <code>changed=0</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Role</span><span class="v">A folder grouping tasks, variables, templates and files for one job (install Docker, set up nginx) so many playbooks can reuse it.</span></div>
<div class="kv"><span class="k">Ansible Vault</span><span class="v">A way to encrypt variable files with a password so secrets can sit in the repo in an unreadable form.</span></div>
<div class="kv"><span class="k">Idempotent</span><span class="v">Running a task many times gives the same end result; a later run reports <code>ok</code> instead of <code>changed</code>.</span></div>
<div class="kv"><span class="k">Healthcheck</span><span class="v">A command Docker runs periodically inside a container to mark it <code>healthy</code> or not; <code>wait: true</code> waits on it.</span></div>
<div class="kv"><span class="k">Actuator</span><span class="v">Spring Boot's set of operations endpoints such as <code>/actuator/health</code>; keep it on its own port and do not publish it.</span></div>
<div class="kv"><span class="k">pg_dump / pg_restore</span><span class="v">PostgreSQL tools that export and re-load a database; the <code>custom</code> format is compressed and <code>pg_restore --list</code> can read its table of contents.</span></div>
<div class="kv"><span class="k">pipefail</span><span class="v">A bash option making the exit code of <code>a | b</code> an error if any command in it fails, not only the last one.</span></div>
<div class="kv"><span class="k">Heartbeat / dead-man's switch</span><span class="v">A URL called after each success; a missing signal raises the alarm, catching even the case where cron did not run.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Terraform hands over the box, Ansible furnishes it; the two meet at outputs becoming the inventory, and the bucket name travels one path only.</li>
<li>Role order is dependency order, and <code>pre_tasks</code> checks secrets before touching the machine; <code>post_tasks</code> calls a route through the front door so "done" means "the web answers".</li>
<li>Secrets: names in the repo, values in an encrypted Vault file, written to 0600 files with <code>no_log</code>; the R2 and GHCR tokens have the narrowest scope possible.</li>
<li>Spring Boot in Compose needs extras: a long <code>start_period</code>, a memory cap that matches <code>MaxRAMPercentage</code>, Actuator on its own unpublished port, and a TCP healthcheck for the database as well.</li>
<li>A backup has four levels of proof; the script must fail loudly (no error-swallowing pipe, a size threshold, <code>pg_restore --list</code>, a size comparison), prune old copies <em>after</em> the new one is safe, and only a test restore is the final proof (the role schedules it weekly, with its own heartbeat).</li>
<li>A green Ansible run means "written", not "will run": a cron file with a dot in its name is silently ignored, so each layer needs a matching measurement.</li>
</ul>

<h3>📚 Further reading</h3>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Ansible documentation</span><span class="lc-sub">The module index (cron, template, community.docker) and the guides on playbooks, roles and the <code>never</code> tag.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/vault_guide/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Ansible Vault guide</span><span class="lc-sub">Encrypting files and values, several vault passwords, and using them in automation.</span></span>
</a>
<a class="link-card" href="https://ansible.readthedocs.io/projects/lint/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">ansible-lint</span><span class="lc-sub">The real rule list (no-changed-when, fqcn, yaml[octal-values], no-log-password) that the simulation in this lesson only imitates in spirit.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem of the 31/01/2017 database outage</span><span class="lc-sub">The "backups did not work as assumed" lesson from the people involved.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/app-pgdump.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL: pg_dump</span><span class="lc-sub">The dump formats (plain, custom, directory), the <code>--no-owner</code> flag, and how pg_restore reads them back.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov: 2021 security update</span><span class="lc-sub">Why downloading a script and running it with high privileges is a supply-chain risk.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2 · Ansible cho cả một hệ thống</span>
<h2>Ansible dựng phần bên trong máy: siết cơ bản, Docker, nginx, LabFlow Spring Boot trong Compose và sao lưu lên R2, ghép thành một playbook chạy lại được</h2>
<p class="lead">Bài 12.1 giao cho bạn một cái máy trống có địa chỉ IP, tường lửa, DNS và hai bucket R2. Bài này đi vào trong cái máy đó và biến nó thành web chạy: siết SSH, cài Docker, đặt nginx, chạy LabFlow (Spring Boot + PostgreSQL) bằng Compose, rồi sao lưu CSDL lên R2 theo lịch. Học xong bạn ghép được năm role thành một <code>site.yml</code>, đưa bí mật vào bằng Vault, và biết một bản sao lưu "có thật" khác một dòng cron ở chỗ nào.</p>
<p><strong>Cần có:</strong> bài 12.1 (cái máy và tệp <code>inventory.yml</code> do Terraform sinh ra), và bốn bài Ansible đã dạy từng mảnh: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5</a> (siết SSH), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1</a> (role), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">8.2</a> (Vault), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-4-compose">8.4</a> (Compose bằng Ansible). Bài này không dạy lại từng mảnh đó mà <em>ghép</em> chúng, nên nếu chưa đọc thì đọc lướt trước. Node 22+ cho các phần chạy thử, và một máy ảo Ubuntu (dựng theo <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>) cho phần chạy Ansible thật. <strong>Ba loại nội dung trong bài, ghi rõ từng chỗ:</strong> (1) chạy thật ở máy soạn: bash, rclone 1.76.0, shellcheck 0.11.0, gitleaks 8.30.1 và js-yaml; (2) lệnh cho bạn gõ trên máy ảo (Ansible, Docker, tài khoản Cloudflare): chỉ in, kèm khung "Chưa chạy trong bài"; (3) <strong>mô phỏng</strong> bằng Node, đầu ra luôn mở đầu bằng dòng <code>MÔ PHỎNG (không phải … thật)</code>. Máy soạn không có Ansible, nên bài không có dòng output nào của <code>ansible-playbook</code>. Số đo trong bài lấy trên macOS arm64, Node 26.8.1, một lần chạy; máy bạn sẽ khác.</p>

<h3>Từ cái máy trống đến web chạy: bài này ghép gì với gì</h3>
<p>Hình dung bạn mua một căn nhà mới xây. Thợ xây (Terraform, bài 12.1) giao nhà có địa chỉ, điện nước, cổng rào, nhưng bên trong trống trơn. Người quản gia (Ansible) đi vào, làm theo một danh sách việc: khoá cửa phụ, kê bếp, mở gas, đặt két. Việc nào đã xong thì bỏ qua. Bài này là danh sách việc đó cho LabFlow, viết thành năm role và một playbook.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · base</span><span class="lz-t">Siết cơ bản</span><span class="lz-d">Tường lửa, SSH chỉ khoá, tự cập nhật bản vá bảo mật.</span></div>
<div class="lz-step"><span class="lz-k">2 · docker</span><span class="lz-t">Docker Engine</span><span class="lz-d">Cài từ kho chính thức, giới hạn cỡ log.</span></div>
<div class="lz-step"><span class="lz-k">3 · nginx</span><span class="lz-t">Cửa trước</span><span class="lz-d">nginx trên máy chủ chuyển request vào cổng của API.</span></div>
<div class="lz-step"><span class="lz-k">4 · labflow</span><span class="lz-t">Compose</span><span class="lz-d">API Spring Boot + PostgreSQL, bí mật từ Vault.</span></div>
<div class="lz-step"><span class="lz-k">5 · pg_backup</span><span class="lz-t">Sao lưu</span><span class="lz-d">pg_dump hằng đêm, kiểm, chép lên R2, dọn bản cũ.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1 — Compose trên VPS: một tệp mô tả cả cái máy</a>: một tệp <code>compose.yaml</code> mô tả cả cụm dịch vụ trên VPS, ảnh ghim theo commit, bí mật nằm ngoài ảnh, và tệp cấu hình bind-mount nằm <em>ngoài</em> ảnh nên đổi ảnh không đổi được nó. Bài này không giảng lại Compose. Nó hỏi câu tiếp theo: ai đảm bảo tệp đó, thư mục bí mật và nginx trên máy chủ <em>luôn đúng như repo nói</em>, kể cả khi máy được dựng lại từ số 0?</p></div>
<p>Một điều quan trọng về ranh giới: Terraform lo <em>cái hộp</em> (máy, DNS, bucket), Ansible lo <em>đồ trong hộp</em> (gói, tệp, dịch vụ). Hai bên gặp nhau ở đúng một chỗ: đầu ra (output) của Terraform thành inventory của Ansible. Mục "Cây repo" bên dưới vẽ cái cầu đó.</p>

<h3>Bước 0: kiểm kê, việc nào ở cuongthai.com đang làm tay</h3>
<p>Trước khi viết role, hỏi: hôm nay việc này ai làm, và nó hỏng ở đâu rồi? Bảng dưới dùng đúng những gì nhật ký vận hành của cuongthai.com đã ghi.</p>
<table><thead><tr><th>Việc bên trong máy</th><th>Hôm nay ở cuongthai.com</th><th>Nó từng hỏng thế nào</th><th>Role trong bài</th></tr></thead><tbody>
<tr><td>Cấu hình nginx</td><td>Tệp bind-mount nằm ngoài ảnh Docker; <code>deploy-nha.sh</code> chỉ tráo ảnh</td><td>Script "chưa bao giờ deploy thay đổi nginx"; <code>nginx.conf</code> ghi bằng <code>mv</code> đổi inode nên container giữ tệp cũ</td><td><code>nginx</code> (kèm kiểm cú pháp và nạp lại)</td></tr>
<tr><td>Siết SSH</td><td>Drop-in sshd viết tay</td><td>Drop-in tên <code>70-…</code> thua <code>50-cloud-init</code>: "đã ghi" nhưng không có hiệu lực</td><td><code>base</code> (đọc lại giá trị hiệu lực bằng <code>sshd -T</code>)</td></tr>
<tr><td>Bí mật</td><td>Tệp <code>.env</code> trong thư mục dự án trên VPS, tạo tay</td><td>Không nằm trong repo: máy mất là mất cả cách dựng lại</td><td><code>labflow</code> + Vault</td></tr>
<tr><td>Triển khai cụm</td><td>Script chạy tay: VPS kéo ảnh từ GHCR rồi tráo container</td><td>Hai lần deploy tự chạy đua nhau (03/07 và 06/07/2026); build xanh nhưng backend chết 502 (18/08/2026)</td><td><code>labflow</code> (chờ <em>khoẻ</em> mới coi là xong)</td></tr>
<tr><td>Sao lưu CSDL</td><td>Tài liệu vận hành chưa ghi một lịch sao lưu CSDL; bạn tự kiểm VPS xem có không</td><td>Chưa có sự cố nào ghi lại ở mục này (điều đó không chứng minh sao lưu tốt)</td><td><code>pg_backup</code></td></tr>
</tbody></table>
<p>Dòng cuối đáng dừng lại một chút: thứ chưa bao giờ hỏng chưa chắc đã tốt, có thể nó chưa bao giờ bị thử. Phần sao lưu của bài được viết để <em>bị thử</em>.</p>

<h3>Cây repo và cái cầu từ bài 12.1</h3>
<p>Mọi tệp trong bài nằm trong một kho nhỏ. Bạn tự dựng lại từng tệp theo phần "Chạy thử"; ở máy soạn, kho này nằm ở <code>chay/iac-12-2-ansible/repo/</code>.</p>
<pre><code class="language-text">repo/
  ansible.cfg            requirements.yml       site.yml
  vault.yml.example      playbooks/verify.yml
  inventory/
    inventory.yml                       (sinh từ output Terraform, bài 12.1)
    group_vars/labflow_web/vars.yml     (biến chung + CON TRỎ tới bí mật)
    group_vars/labflow_web/vault.yml    (đã mã hoá, KHÔNG có trong bài; bạn tự tạo)
  roles/
    base/  docker/  nginx/              (từ bài 7.5 và 8.1, gọi lại)
    labflow/      tasks, defaults, meta/argument_specs, files/compose.yml, templates/*.env.j2
    pg_backup/    tasks, defaults, meta/argument_specs, files/*.sh, templates/backup.env.j2</code></pre>
<p>Cái cầu giữa hai bài là tệp <code>inventory.yml</code> mà bài 12.1 sinh ra từ <code>terraform output -json</code>. Nó mang đúng ba thứ Ansible cần biết: địa chỉ máy, tên bucket tải lên, tên bucket sao lưu.</p>
<pre><code class="language-yaml">all:
  children:
    labflow_web:
      hosts:
        labflow-web:
          ansible_host: 203.0.113.51
          ansible_user: deploy
  vars:
    uploads_bucket: labflow-prod-uploads
    backups_bucket: labflow-prod-backups</code></pre>
<p>Địa chỉ <code>203.0.113.51</code> nằm trong dải dành riêng cho tài liệu (không phải máy thật). Bạn thay bằng địa chỉ máy của bạn, hoặc tốt hơn, sinh lại tệp từ output Terraform như bài 12.1 làm. Điểm mấu chốt là <em>tên bucket sao lưu đi một đường duy nhất</em>:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Terraform tầng 20-data</div><div class="lz-nsub">tạo bucket, output <code>buckets.backups</code></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">inventory.yml</div><div class="lz-nsub">biến chung <code>backups_bucket</code></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">group_vars/labflow_web/vars.yml</div><div class="lz-nsub"><code>backup_r2_bucket: "{{ backups_bucket }}"</code></div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">role pg_backup</div><div class="lz-nsub">đọc <code>backup_r2_bucket</code> vào <code>/etc/labflow/backup.env</code></div></div></div>
</div>
<p>Đổi tên bucket ở Terraform thì bước 2 đổi theo khi sinh lại inventory, và Ansible đi theo. Không ai gõ tên bucket vào hai nơi. Đây là loại "hợp đồng" mà mục "Chạy thử 2" sẽ kiểm tự động.</p>
<p>Tệp biến chung, với đúng một chỗ phải điền (<code>cloudflare_account_id</code>) và các con trỏ tới bí mật:</p>
<pre><code class="language-yaml"># --- từ bài 12.1: inventory đã mang sẵn uploads_bucket và backups_bucket ---
labflow_app_dir: /opt/labflow
backup_app_dir: "{{ labflow_app_dir }}"
backup_r2_bucket: "{{ backups_bucket }}"

# --- ai được đăng nhập, ai được gọi Docker ---
ssh_allow_users:
  - deploy
docker_users:
  - deploy

# --- nginx trên máy chủ, đứng trước API ---
nginx_server_name: lab.example.com
nginx_upstream_port: 8080
smoke_path: /api/health

# --- Account ID Cloudflare (mã định danh, không phải bí mật). Thay trước lần chạy đầu ---
cloudflare_account_id: REPLACE_WITH_ACCOUNT_ID

# --- bí mật: chỉ là con trỏ. Giá trị nằm trong vault.yml (bài 8.2) ---
postgres_password: "{{ vault_postgres_password }}"
jwt_secret: "{{ vault_jwt_secret }}"
r2_access_key_id: "{{ vault_r2_access_key_id }}"
r2_secret_access_key: "{{ vault_r2_secret_access_key }}"
registry_pull_token: "{{ vault_registry_pull_token }}"</code></pre>

<h3>site.yml: thứ tự là một quyết định thiết kế</h3>
<pre><code class="language-yaml">- name: Build the LabFlow server from a bare Ubuntu machine
  hosts: labflow_web
  become: true

  pre_tasks:
    - name: Stop early if a secret is still the placeholder
      ansible.builtin.assert:
        that:
          - postgres_password is match('^[A-Za-z0-9_-]{16,}$')
          - not postgres_password.startswith('CHANGE_ME')
        quiet: true
      no_log: true
      tags: [always]

  roles:
    - role: base
      tags: [base]
    - role: docker
      tags: [docker]
    - role: nginx
      tags: [nginx]
    - role: labflow
      tags: [labflow]
    - role: pg_backup
      tags: [backup]

  post_tasks:
    - name: Check through the front door of nginx
      ansible.builtin.uri:
        url: "http://127.0.0.1{{ smoke_path }}"
        headers:
          Host: "{{ nginx_server_name }}"
      register: front
      until: front.status == 200
      retries: 12
      delay: 5
      changed_when: false
      tags: [verify]</code></pre>
<p>Ba điều cần đọc kỹ.</p>
<ul>
<li><strong>Thứ tự role là thứ tự phụ thuộc.</strong> <code>base</code> trước vì nó bật tường lửa và đọc lại cấu hình SSH (bài 7.5 dạy vì sao phải chừa cửa SSH rồi mới khoá nhà). <code>docker</code> trước <code>labflow</code> vì Compose cần Docker. <code>nginx</code> trước <code>labflow</code> không bắt buộc về kỹ thuật, nhưng đặt vậy thì lúc API lên là cửa trước đã sẵn. <code>pg_backup</code> sau <code>labflow</code> vì nó gọi <code>docker compose exec</code> vào container CSDL.</li>
<li><strong>Kiểm bí mật ở <code>pre_tasks</code>, trước khi đụng máy.</strong> Vì sao cần cả hai dòng trong <code>that</code>? Chuỗi <code>CHANGE_ME_at_least_16_chars</code> trong tệp mẫu chỉ có chữ, số và gạch dưới, đủ 16 ký tự, nên <em>qua được</em> biểu thức chính quy. Một người quên thay tệp mẫu sẽ dựng ra CSDL mang mật khẩu "CHANGE_ME…". Dòng thứ hai chặn đúng trường hợp đó. Thẻ <code>always</code> bảo đảm kiểm này chạy cả khi bạn chỉ chạy <code>--tags backup</code>. <strong>Vì sao biểu thức chỉ nhận chữ, số, <code>_</code> và <code>-</code>?</strong> Mật khẩu được ghi vào tệp <code>env_file</code> (bọc trong nháy đơn) và có thể nằm trong chuỗi kết nối kiểu URL. Các ký tự như <code>'</code>, <code>$</code>, <code>#</code>, <code>@</code>, <code>+</code>, <code>/</code>, <code>=</code> phải được thoát ở từng chỗ dùng, và quên một chỗ là ra lỗi khó đoán. Giới hạn bộ ký tự thì khỏi phải thoát. Hệ quả: sinh mật khẩu bằng <code>openssl rand -hex 24</code> (48 ký tự thập lục phân, qua được biểu thức); đừng dùng <code>openssl rand -base64</code>, vì đầu ra thường có <code>+</code>, <code>/</code>, <code>=</code> và sẽ bị chặn ở bước kiểm này.</li>
<li><strong><code>post_tasks</code> là smoke-test qua cửa trước.</strong> Nó gọi <code>/api/health</code> <em>qua nginx</em> (có <code>Host</code> đúng) và thử lại tối đa 12 lần, mỗi lần cách 5 giây. cuongthai.com có cùng ý ở dạng script: cửa kiểm sau deploy gọi các route GET cốt lõi, route nào 404 thì coi deploy hỏng (sự cố 02/07/2026). Khác biệt: ở đây nó là một phần của chính playbook, nên "chạy xong" nghĩa là "web trả lời được".</li>
</ul>
<p>Giả định của bài: LabFlow có route <code>GET /api/health</code> trả 200 khi API sống và nối được CSDL. Nếu repo của bạn chưa có, thêm một controller nhỏ chạy <code>select 1</code>. Route này khác endpoint Actuator ở mục sau: nó là <em>cửa công khai</em> cho smoke-test, còn Actuator đóng kín.</p>

<h3>Role dùng lại: cùng năm role, máy khác</h3>
<p>Lý do viết role thay vì một playbook dài là để <em>dùng lại</em>. Máy thử (staging) của đồ án nhóm và máy thật dùng cùng <code>site.yml</code> và cùng năm role; cái khác nhau chỉ là dữ liệu, nằm trong inventory và <code>group_vars</code> của từng môi trường. Hình dung bản thiết kế phòng tắm mẫu (bài 8.1): cùng một bản vẽ, mỗi căn hộ chọn màu gạch riêng.</p>
<table><thead><tr><th>Thứ</th><th>Giống nhau ở mọi môi trường</th><th>Khác theo môi trường</th></tr></thead><tbody>
<tr><td>Mã (role, template, script, <code>compose.yml</code>)</td><td>Có: một bản duy nhất trong repo</td><td>Không</td></tr>
<tr><td>Địa chỉ máy, tên bucket</td><td>Không</td><td>Có: lấy từ output Terraform của đúng môi trường (bài 12.1, tên bucket có <code>env</code>)</td></tr>
<tr><td>Tên miền (<code>nginx_server_name</code>), <code>backup_keep_days</code></td><td>Không</td><td>Có: <code>group_vars</code> của môi trường</td></tr>
<tr><td>Giá trị bí mật</td><td>Không</td><td>Có: <em>mỗi môi trường một tệp vault và một mật khẩu vault</em>, để lộ staging không kéo theo lộ prod</td></tr>
<tr><td>Phiên bản ảnh (<code>labflow_image_tag</code>)</td><td>Không</td><td>Có: staging chạy SHA mới trước, prod nhận cùng SHA sau khi qua kiểm</td></tr>
</tbody></table>
<p>Hai chỗ khiến việc dùng lại này an toàn. Một: mỗi role khai <code>argument_specs</code>, nên môi trường mới quên một biến bắt buộc sẽ dừng ngay ở cửa role, không phải chạy nửa chừng. Hai: chính phép kiểm "hợp đồng" ở mục "Chạy thử 2" áp dụng được cho từng môi trường, vì nó chỉ đọc kho. Ở công ty, các role dùng chung thường được tách thành kho riêng có phiên bản (bài 8.1 nói cách ghim trong <code>requirements.yml</code>), để sửa một role không âm thầm đổi mọi môi trường cùng lúc.</p>

<h3>Chạy thử 1: đọc kho trước khi chạm vào máy</h3>
<p>Việc rẻ nhất và nên làm trước nhất: đọc lại mọi tệp YAML để chắc không có lỗi thụt lề, rồi liệt kê thứ tự task. Script <code>01-yaml-va-lietke.mjs</code> làm việc này. Phần 1 dùng <code>js-yaml</code> thật. Phần 2 là <strong>mô phỏng</strong>: nó đọc <code>site.yml</code> và <code>tasks/main.yml</code> của từng role rồi in ra một danh sách giống kiểu <code>ansible-playbook --list-tasks</code>, nhưng không phải lệnh đó và không chạy gì cả.</p>
<pre><code class="language-bash">cd chay/iac-12-2-ansible
node 01-yaml-va-lietke.mjs</code></pre>
<div class="out">== 1. Đọc lại YAML bằng js-yaml (thật) ==
inventory/group_vars/labflow_web/vars.yml                  khoá: labflow_app_dir, backup_app_dir, backup_r2_bucket, ssh_allow_users, …
inventory/inventory.yml                                    khoá: all
playbooks/verify.yml                                       danh sách 1 mục
…
tổng: 30 tệp, không lỗi thụt lề

== 2. MÔ PHỎNG (không phải ansible-playbook thật) — thứ tự như &#96;--list-tasks&#96; ==
play: Build the LabFlow server from a bare Ubuntu machine   (hosts: labflow_web)
  pre_tasks   Stop early if a secret is still the placeholder   [always]
  role base   (tag: base, 11 task)
…</div>
<div class="out">…
  role labflow   (tag: labflow, 8 task)
      - Stop early if the image tag or a secret is wrong   [assert]
      - Log in to the registry with a read-only token   [community.docker.docker_login]
      - Make the project folders   [file]
      - Copy the compose file   [copy]
      - Write the secret env files   [template]
      - Write the interpolation file   [template]
      - Bring the stack up and wait until every service is healthy   [community.docker.docker_compose_v2]
      - Check the API directly on its local port   [uri]
  role pg_backup   (tag: backup, 9 task)
      - Stop early if the account ID or a key is wrong   [assert]
      - Install rclone and curl   [apt]
      - Make the private config folder   [file]
      - Write the backup settings and the R2 keys   [template]
      - Install the backup and restore-check scripts   [copy]
      - Rotate the backup log   [copy]
      - Schedule the nightly backup   [cron]
      - Schedule the weekly restore check   [cron]
      - Take one backup right now   [command]   tags: never,backup-now
  post_tasks  Check through the front door of nginx   [verify]
tổng task trong role: 40</div>
<p>Hai con số đáng chú ý: <strong>30 tệp YAML đều đọc được</strong>, và <strong>40 task</strong> nằm trong năm role. Task cuối của <code>pg_backup</code> mang thẻ <code>never</code>: nó không chạy trong một lượt thường, chỉ chạy khi bạn gọi đúng một thẻ của nó. Cẩn thận: nó thừa kế cả thẻ <code>backup</code> của role, nên <code>--tags backup</code> cũng làm nó chạy; muốn cài lịch mà chưa sao lưu thì thêm <code>--skip-tags backup-now</code>. Bản mô phỏng bỏ qua nhiều thứ Ansible thật làm (đánh giá biến, điều kiện <code>when</code>, handler, <code>meta</code>); nó chỉ cho bạn thấy <em>thứ tự</em>. Lệnh thật trên máy ảo ở mục "Chạy trên máy ảo của bạn".</p>

<h3>Bí mật: tên nằm trong repo, giá trị nằm trong tệp mã hoá</h3>
<p>Quy ước từ bài 8.2: mọi giá trị bí mật nằm trong <code>vault.yml</code> với tên bắt đầu bằng <code>vault_</code>, còn <code>vars.yml</code> chỉ chứa con trỏ như <code>postgres_password: "{{ vault_postgres_password }}"</code>. Lợi ích: đọc <code>vars.yml</code> thấy ngay biến nào là bí mật mà không cần mở khoá. Tệp mẫu đi kèm repo liệt kê <em>tên khoá</em>, không có giá trị thật:</p>
<pre><code class="language-yaml"># Chép thành vault.yml, điền giá trị thật, rồi: ansible-vault encrypt vault.yml
# Chỉ vault.yml đã mã hoá mới được commit. Tệp mẫu này chỉ liệt kê tên khoá.
vault_postgres_password: CHANGE_ME_at_least_16_chars
vault_jwt_secret: CHANGE_ME_at_least_16_chars
vault_r2_access_key_id: CHANGE_ME
vault_r2_secret_access_key: CHANGE_ME
vault_registry_pull_token: CHANGE_ME</code></pre>
<p>Có năm bí mật, và mỗi cái chảy một đường khác nhau:</p>
<table><thead><tr><th>Bí mật</th><th>Dùng ở đâu</th><th>Tệp trên máy chủ</th><th>Ai đọc được</th></tr></thead><tbody>
<tr><td><code>vault_postgres_password</code></td><td>Mật khẩu CSDL (container <code>db</code> và <code>api</code>)</td><td><code>secrets/db.env</code>, <code>secrets/api.env</code> (0600)</td><td>root; Docker nạp vào container</td></tr>
<tr><td><code>vault_jwt_secret</code></td><td>Khoá ký token của API</td><td><code>secrets/api.env</code> (0600)</td><td>root; container <code>api</code></td></tr>
<tr><td><code>vault_r2_access_key_id</code> + <code>…secret_access_key</code></td><td>Ghi bản sao lưu lên R2</td><td><code>/etc/labflow/backup.env</code> (0600)</td><td>root (cron chạy bằng root)</td></tr>
<tr><td><code>vault_registry_pull_token</code></td><td>Kéo ảnh từ GHCR</td><td><code>~/.docker/config.json</code> của root (do <code>docker_login</code> ghi)</td><td>root</td></tr>
</tbody></table>
<p>Hai nguyên tắc cho phần R2, và cả hai đều là chuyện phạm vi chứ không phải chuyện mã hoá. <strong>Một:</strong> tạo token R2 chỉ cho <em>đúng bucket sao lưu</em>, với quyền đọc-ghi đối tượng, không phải quyền quản trị tài khoản (tên các nhóm quyền trên trang tạo token của Cloudflare đổi theo thời gian, nên bạn đối chiếu trang đó khi tạo). Bucket tải lên của người dùng không được nằm trong phạm vi token này, và token của bài 12.1 (dựng bucket) cũng không nên dùng lại ở đây. <strong>Hai:</strong> token kéo ảnh chỉ cần quyền <em>đọc</em> gói. Lý do: VPS chỉ kéo ảnh về chứ không đẩy (cuongthai.com build ở máy nhà). Một token ghi được gói đặt trên VPS biến VPS thành chỗ có thể đầu độc chuỗi cung ứng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trong repo</span><span class="lz-t">vault.yml (mã hoá)</span><span class="lz-d">Chỉ người có mật khẩu vault mở được; commit được.</span></div>
<div class="lz-step"><span class="lz-k">Lúc chạy</span><span class="lz-t">Ansible giải mã trong RAM</span><span class="lz-d">Nạp vào biến <code>vault_*</code>, rồi vào <code>postgres_password</code>… qua con trỏ.</span></div>
<div class="lz-step"><span class="lz-k">Trên máy chủ</span><span class="lz-t">Tệp 0600 của root</span><span class="lz-d">Template ghi ra với <code>no_log</code> và <code>diff: false</code>, không in lên màn hình.</span></div>
<div class="lz-step"><span class="lz-k">Lúc dùng</span><span class="lz-t">Container / rclone</span><span class="lz-d">Biến môi trường; không nằm trong ảnh, không nằm trong log.</span></div>
</div>
<p>Tạo tệp thật và chạy thì dùng các lệnh sau (không chạy trong bài, xem mục "Chạy trên máy ảo của bạn"):</p>
<pre><code class="language-bash">cp vault.yml.example inventory/group_vars/labflow_web/vault.yml
# sinh giá trị ngẫu nhiên chỉ gồm chữ-số (hợp với biểu thức ở site.yml); chạy hai lần,
# một cho vault_postgres_password, một cho vault_jwt_secret:
openssl rand -hex 24
# sửa từng CHANGE_ME thành giá trị thật, rồi mã hoá:
ansible-vault encrypt inventory/group_vars/labflow_web/vault.yml
# ansible.cfg đã có: vault_password_file = ~/.labflow-vault-pass</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible) — trên máy bạn, cần thấy:</strong> sau <code>ansible-vault encrypt</code>, dòng đầu của tệp là <code>$ANSIBLE_VAULT;1.1;AES256</code> và phần còn lại là chuỗi hex; <code>ansible-vault view</code> (kèm mật khẩu) in lại các khoá <code>vault_*</code>. <strong>Đạt khi:</strong> <code>git diff</code> của tệp đã mã hoá không hiện bất kỳ giá trị đọc được nào, và tệp <code>~/.labflow-vault-pass</code> <em>không</em> nằm trong thư mục repo. Cách giữ mật khẩu vault trong CI và các lựa chọn khác (SOPS với age) xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-5-sops-age">bài 8.5</a>.</p></div>

<h3>Chạy thử 2: bắt lỗi trước khi chạy, bằng một "hợp đồng"</h3>
<p>Mỗi role đọc những biến nó không tự định nghĩa. Biến sai tên, một khoá vault bị xoá, ảnh ghim <code>:latest</code>, cổng mở ra mọi địa chỉ: các lỗi này lộ ra sớm nhất khi <em>đọc kho</em>, không phải sau mười phút chạy trên máy. Script <code>02-hopdong.mjs</code> là một bộ kiểm <strong>mô phỏng</strong>, do bài tự viết (không phải <code>ansible-lint</code>, không phải <code>ansible-playbook --syntax-check</code>). Nó theo ý của vài luật <code>ansible-lint</code> (<code>name[missing]</code>, <code>fqcn</code>, <code>no-changed-when</code>, <code>yaml[octal-values]</code>, <code>no-log-password</code>) và thêm vài luật riêng của kho này. Nó bỏ qua phần lớn thứ lint thật làm (nó không hiểu mọi bộ lọc Jinja, không biết module nào đúng tham số).</p>
<pre><code class="language-bash">node 02-hopdong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-lint thật) — luật tự viết, cùng ý với name[missing], fqcn, no-changed-when, yaml[octal-values], no-log-password

== A. Điền gì trước lần chạy đầu (tìm chỗ giữ) ==
  inventory/group_vars/labflow_web/vars.yml:18  cloudflare_account_id: REPLACE_WITH_ACCOUNT_ID
  inventory/inventory.yml:6  ansible_host: 203.0.113.51
  vault.yml.example:3  vault_postgres_password: CHANGE_ME_at_least_16_chars
  vault.yml.example:4  vault_jwt_secret: CHANGE_ME_at_least_16_chars
  vault.yml.example:5  vault_r2_access_key_id: CHANGE_ME
  vault.yml.example:6  vault_r2_secret_access_key: CHANGE_ME
  vault.yml.example:7  vault_registry_pull_token: CHANGE_ME

== B. Kho nguyên bản ==
kho bài 12.2: 0 phát hiện
…</div>
<p>Phần A là danh sách <em>chỗ giữ chỗ còn phải điền</em> trước lần chạy đầu: một Account ID, một địa chỉ IP thử, năm giá trị vault. Phần B: kho nguyên bản không có vi phạm nào theo các luật này. Phần C rồi phá có chủ đích sáu chỗ trên bản sao trong <code>tmp/</code> và hỏi luật có bắt không:</p>
<div class="out">…
== C. Phá từng chỗ trên bản sao trong tmp/ — luật có bắt không? ==
  c1 (xoá khoá vault_r2_secret_access_key khỏi tệp mẫu): 1 phát hiện
  [biến-chưa-định-nghĩa] group_vars/vars.yml — {{ vault_r2_secret_access_key }} không có trong inventory, group_vars, vault, defaults, vars
  c2 (ảnh api đổi sang :latest): 1 phát hiện
  [image-tag] compose: api — ảnh "ghcr.io/labflow-team/labflow-api:latest" không ghim tag
  c3 (bỏ changed_when của task backup-now): 1 phát hiện
  [no-changed-when] pg_backup: Take one backup right now — ansible.builtin.command chạy mà không có changed_when/creates/removes
  c4 (cron_file có dấu chấm): 1 phát hiện
  [cron-file-name] pg_backup: Schedule the nightly backup — cron_file "labflow.pg.backup" có ký tự mà cron bỏ qua (dấu chấm…)
  c5 (mode 0600 viết không nháy): 2 phát hiện
  [octal-values] pg_backup: Write the backup settings and the R2 keys — mode 600 (số) — phải viết "0644" có nháy
  [secret-mode] pg_backup: Write the backup settings and the R2 keys — /etc/labflow/backup.env phải mode "0600"
  c6 (cổng api mở ra mọi địa chỉ): 1 phát hiện
  [port-public] compose: api — cổng "8080:8080" mở ra mọi địa chỉ</div>
<p>Sáu lần phá, sáu lần bị bắt, mỗi lần đúng một luật (riêng lần mã quyền viết thiếu nháy bị hai luật bắt). Hãy chú ý hai ví dụ cho thấy "đã ghi" khác "có hiệu lực" lần nữa:</p>
<ul>
<li><strong>Mã quyền không nháy.</strong> Ansible đọc YAML theo quy tắc 1.1, nên <code>0600</code> không nháy được hiểu là hệ bát phân. Nhưng js-yaml dùng quy tắc 1.2 và đọc ra số <em>600</em> (dòng "mode 600 (số)" ở trên). Cùng một tệp, hai bộ đọc, hai nghĩa. Tài liệu module <code>file</code> của Ansible khuyên viết số có chữ 0 đầu hoặc đặt trong nháy; quy ước của bài là luôn đặt trong nháy, <code>"0600"</code>, để người đọc và mọi công cụ đều không phải đoán (<code>ansible-lint</code> có luật <code>yaml[octal-values]</code> cùng ý).</li>
<li><strong>Tên tệp cron có dấu chấm.</strong> Task <code>cron</code> với <code>cron_file: labflow.pg.backup</code> sẽ ghi một tệp vào <code>/etc/cron.d/</code> thành công, Ansible báo <code>changed</code>, nhưng theo <code>man 8 cron</code> của Debian/Ubuntu thì cron chỉ nhận tên gồm chữ, số, gạch dưới và gạch nối. Bạn đọc trang đó trên máy bạn để chắc. Hệ quả: lịch sao lưu <em>tồn tại trong repo, tồn tại trên đĩa, và không bao giờ chạy</em>, im lặng.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ansible báo xanh nghĩa là "đã ghi", không phải "sẽ chạy".</strong> Dòng cron, drop-in sshd, tệp nginx: tất cả đều có thể ghi đúng chỗ mà không có hiệu lực. Bài 7.5 đã bắt lỗi này với sshd bằng cách đọc lại giá trị hiệu lực (<code>sshd -T</code>). Với cron, cách tương đương là <em>chạy script một lần có chủ ý</em> và kiểm bản sao nằm ở R2 (mục "Chạy trên máy ảo"), rồi chờ một đêm để thấy bản thứ hai tự xuất hiện. Một playbook chỉ chứng minh được cái nó đã đo.</p></div>

<h3>Role labflow: Spring Boot và PostgreSQL trong một tệp Compose</h3>
<p>Bạn đã quen chạy Express và Prisma trong Compose (như cuongthai.com). Spring Boot chạy được trong cùng khung, nhưng có bốn chỗ khác mà playbook phải biết. Tệp <code>compose.yml</code> của role:</p>
<pre><code class="language-yaml">name: labflow

services:
  db:
    image: &#36;{LABFLOW_DB_IMAGE:?}
    restart: unless-stopped
    env_file: [./secrets/db.env]
    environment:
      POSTGRES_DB: labflow
      POSTGRES_USER: labflow
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck:
      # -h 127.0.0.1: chỉ máy chủ chính thức mới nghe TCP, máy chủ tạm lúc khởi tạo thì không
      test: ["CMD-SHELL", "pg_isready -h 127.0.0.1 -U labflow -d labflow"]
      interval: 5s
      timeout: 3s
      retries: 10

  api:
    image: &#36;{LABFLOW_IMAGE:?}:&#36;{LABFLOW_IMAGE_TAG:?}
    restart: unless-stopped
    # Chỉ nginx trên máy chủ mới với tới được
    ports: ["127.0.0.1:8080:8080"]
    env_file: [./secrets/api.env]
    environment:
      SPRING_PROFILES_ACTIVE: prod
      # JVM tính cỡ heap theo trần bộ nhớ của container ở dưới
      JAVA_TOOL_OPTIONS: "-XX:MaxRAMPercentage=60.0"
      # Actuator nằm ở một cổng riêng, cổng này KHÔNG được mở ra ngoài
      MANAGEMENT_SERVER_PORT: "8081"
      MANAGEMENT_ENDPOINT_HEALTH_PROBES_ENABLED: "true"
    mem_limit: 1g
    healthcheck:
      test: ["CMD-SHELL", "wget -qO- http://127.0.0.1:8081/actuator/health/readiness | grep -q UP"]
      interval: 10s
      timeout: 5s
      retries: 6
      start_period: 90s
    depends_on:
      db:
        condition: service_healthy
    logging:
      driver: json-file
      options:
        max-size: 10m
        max-file: "3"

volumes:
  pgdata:</code></pre>
<p>Đi từng chỗ khác với Node:</p>
<ol>
<li><strong>JVM khởi động chậm hơn nhiều so với Node.</strong> Nó nạp lớp, dựng ngữ cảnh Spring, nối CSDL, và nếu bạn dùng Flyway hay Liquibase thì còn chạy migration lúc khởi động. Vì vậy <code>start_period: 90s</code> cho API: trong 90 giây đầu, healthcheck hỏng chưa bị tính là lỗi. Đây là con số <em>của bài</em>, không phải luật; bạn đo thời gian khởi động thật của LabFlow rồi chỉnh. Role cũng cho <code>wait_timeout</code> 240 giây, để bước "chờ khoẻ" đủ rộng cho lần khởi động đầu kéo ảnh và chạy migration.</li>
<li><strong>Heap của JVM không phải toàn bộ bộ nhớ của tiến trình.</strong> <code>mem_limit: 1g</code> đặt trần cho container; <code>-XX:MaxRAMPercentage=60.0</code> bảo JVM lấy tối đa 60% của trần đó làm heap. Phần còn lại dành cho metaspace, stack của luồng, bộ đệm trực tiếp, mã đã biên dịch. Đặt heap bằng 100% trần là con đường ngắn nhất tới việc nhân Linux giết container (<code>Exited (137)</code>, đúng mã bạn đã thấy ở cuongthai.com khi build hết RAM). Con số 60% là lựa chọn khởi điểm, không phải chân lý; đo và chỉnh. Biến <code>JAVA_TOOL_OPTIONS</code> là cách JVM tự đọc cờ từ môi trường, nên bạn không cần sửa lệnh khởi động trong ảnh.</li>
<li><strong>Actuator ở cổng riêng, không mở ra ngoài.</strong> <code>MANAGEMENT_SERVER_PORT: "8081"</code> đưa Actuator sang cổng 8081 và <code>ports</code> chỉ công bố 8080. Healthcheck chạy <em>bên trong</em> container nên vẫn với tới 8081; nginx và Internet thì không. Bài <a href="/courses/spring-boot/learn?lessonSlug=sb-15-1-actuator">Spring Boot 15.1 — Actuator, an toàn</a> nói kỹ vì sao mở Actuator ra ngoài là một lỗ hổng thật.</li>
<li><strong>Healthcheck "readiness" trả lời "đã khởi động xong chưa", không trả lời "CSDL có thông không".</strong> <code>MANAGEMENT_ENDPOINT_HEALTH_PROBES_ENABLED</code> bật hai nhóm <code>/actuator/health/liveness</code> và <code>/actuator/health/readiness</code>. Theo tài liệu Spring Boot, mặc định nhóm readiness chỉ phản ánh trạng thái ứng dụng đã sẵn sàng nhận request. Nối được CSDL hay không là việc của route <code>/api/health</code> ở smoke-test. Hai lớp kiểm khác nhau cho hai câu hỏi khác nhau.</li>
</ol>
<p>Hai chi tiết nhỏ nhưng làm lệch cả buổi chiều nếu bạn không biết. Một, <code>healthcheck</code> của API dùng <code>wget</code> và <code>grep</code>: ảnh của bạn phải <em>có</em> hai lệnh đó, mà nhiều ảnh JRE tối giản không có. Kiểm bằng <code>docker run --rm --entrypoint sh &lt;ảnh&gt; -c 'command -v wget grep'</code>; nếu thiếu thì đổi lệnh trong healthcheck hoặc thêm vào ảnh. Hai, healthcheck của <code>db</code> dùng <code>-h 127.0.0.1</code> có chủ đích: ảnh PostgreSQL chính thức khởi tạo CSDL bằng một máy chủ tạm chỉ nghe socket, rồi khởi động lại thành máy chủ thật. Kiểm bằng socket có thể báo "sẵn sàng" quá sớm, API nối vào <code>db:5432</code> bằng TCP và chết, Docker khởi động lại nó. Kiểm bằng TCP chỉ qua khi máy chủ thật đã nghe.</p>
<p>Spring đọc cấu hình từ biến môi trường theo quy tắc đổi tên: <code>SPRING_DATASOURCE_URL</code> ứng với <code>spring.datasource.url</code>, và <code>LABFLOW_JWT_SECRET</code> ứng với thuộc tính <code>labflow.jwt.secret</code> do chính LabFlow đặt. Template <code>api.env.j2</code> chỉ cần ghi đúng các tên đó. Để tham khảo thêm cho cả ảnh lẫn cấu hình: <a href="/courses/spring-boot/learn?lessonSlug=sb-17-1-dockerfile-spring">Spring Boot 17.1 — Dockerfile cho ứng dụng Spring Boot</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-17-2-application-properties-docker">17.2 — Cấu hình cho môi trường container</a>.</p>
<p>Phần task của role. Hai đoạn đáng đọc: bước kiểm đầu vào và bước dựng cụm.</p>
<pre><code class="language-yaml">- name: Stop early if the image tag or a secret is wrong
  ansible.builtin.assert:
    that:
      - labflow_image_tag is match('^[0-9a-f]{7,40}$')
      - postgres_password is match('^[A-Za-z0-9_-]{16,}$')
      - jwt_secret is match('^[A-Za-z0-9_-]{16,}$')
    quiet: true
  no_log: true

- name: Log in to the registry with a read-only token
  community.docker.docker_login:
    registry_url: "{{ labflow_registry }}"
    username: "{{ labflow_registry_user }}"
    password: "{{ registry_pull_token }}"
  no_log: true
…</code></pre>
<pre><code class="language-yaml">…
- name: Bring the stack up and wait until every service is healthy
  community.docker.docker_compose_v2:
    project_src: "{{ labflow_app_dir }}"
    pull: missing
    remove_orphans: true
    wait: true
    wait_timeout: "{{ labflow_wait_timeout }}"

- name: Check the API directly on its local port
  ansible.builtin.uri:
    url: "http://127.0.0.1:8080{{ smoke_path }}"
  register: api_local
  until: api_local.status == 200
  retries: 12
  delay: 5
  changed_when: false</code></pre>
<ul>
<li><strong><code>labflow_image_tag</code> không có giá trị mặc định, và phải là mã commit.</strong> Role khai nó <code>required</code> trong <code>argument_specs</code>, nên quên truyền <code>-e labflow_image_tag=…</code> là dừng ngay ở cửa, không phải sau khi đã ghi nửa chừng. Biểu thức <code>^[0-9a-f]{7,40}$</code> chặn luôn chữ <code>latest</code>. Đây là cùng bài học "ghim tag theo commit" của bài 13.1 bên khoá deploy, đưa vào thành luật.</li>
<li><strong><code>wait: true</code> là chỗ biến "đã chạy" thành "đã khoẻ".</strong> Task chỉ xong khi mọi dịch vụ có healthcheck chuyển sang healthy, hoặc hết <code>wait_timeout</code> thì <em>fail</em>. Trong sự cố 18/08/2026 của cuongthai.com (dựng nhầm Dockerfile, backend khởi động lại vô tận, 502 khoảng bảy phút), healthcheck không bao giờ qua. Với <code>wait: true</code> playbook sẽ dừng ở bước này và báo đỏ, thay vì báo xanh rồi để người dùng phát hiện. Điều này chỉ đúng khi healthcheck có thật: dịch vụ không khai <code>healthcheck</code> thì "chờ" chỉ chờ container <em>chạy</em>.</li>
<li><strong><code>pull: missing</code> an toàn vì tag là SHA.</strong> Tag đổi mỗi lần deploy, nên "chỉ kéo khi chưa có" đúng. Với tag có thể bị ghi đè (như <code>latest</code>), <code>missing</code> sẽ giữ ảnh cũ. Một lý do nữa để cấm tag trôi.</li>
</ul>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible và không dùng Docker) — trên máy bạn, cần thấy:</strong> sau lần chạy đầu, <code>docker compose --project-directory /opt/labflow ps</code> liệt kê hai dịch vụ <code>db</code> và <code>api</code> ở trạng thái <code>healthy</code>; <code>curl -s http://127.0.0.1:8080/api/health</code> trên máy chủ trả 200; trên máy chủ, <code>ss -ltn | grep 8080</code> chỉ thấy <code>127.0.0.1:8080</code> (không phải <code>0.0.0.0:8080</code>) và <code>ss -ltn | grep 8081</code> không in gì (Actuator không mở ra cổng nào của máy chủ); còn từ <em>máy của bạn</em> (ngoài máy chủ), cả <code>curl -m 5 http://&lt;IP máy chủ&gt;:8081/actuator/health</code> lẫn <code>curl -m 5 http://&lt;IP máy chủ&gt;:8080/api/health</code> phải bị từ chối hoặc hết thời gian chờ, không bao giờ được trả HTTP 200. (Đừng gõ <code>127.0.0.1</code> cho phép thử này: trên máy bạn đó là chính máy bạn, nên lệnh luôn lỗi và không chứng minh gì về máy chủ.) Lần chạy thứ hai, y hệt, không đổi gì (không task nào ở trạng thái <code>changed</code> trừ khi bạn đổi tag). <strong>Đạt khi:</strong> mọi điều trên đúng (container <code>healthy</code>, cổng chỉ nghe ở <code>127.0.0.1</code>, hai lệnh <code>curl</code> từ ngoài bị chặn), và đổi <code>-e labflow_image_tag=</code> sang SHA khác thì chỉ container <code>api</code> bị tạo lại, <code>db</code> và volume <code>pgdata</code> giữ nguyên.</p></div>

<h3>Role pg_backup: sao lưu có bốn mức bằng chứng</h3>
<p>Ngày 31/01/2017, GitLab.com mất dữ liệu sau khi một kỹ sư xoá nhầm dữ liệu trên máy CSDL chính khi xử lý sự cố nhân bản. Theo postmortem chính thức của GitLab, trang ngừng nhiều giờ và thay đổi dữ liệu trong khoảng 17:20 đến 00:00 UTC (dự án, bình luận, tài khoản, issue, snippet) mất vĩnh viễn. Bản snapshot dùng được là bản một kỹ sư tạo tay khoảng sáu giờ trước đó, vì <em>nhiều cơ chế sao lưu khác không chạy được như mọi người tưởng</em>. Bài học thường được rút ra: sao lưu chỉ có giá trị khi đã diễn tập phục hồi.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4 — Bằng chứng DUY NHẤT là một cú phục hồi</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">10.2 — PHỤC HỒI mới là con số quan trọng</a>: con số cần quan tâm là thời gian và độ trọn vẹn của <em>khôi phục</em>, không phải kích thước tệp sao lưu, và chỉ một lần khôi phục thật mới là bằng chứng. Bài này làm phần cơ khí hoá: viết cái cron, cái script và cái kiểm tra thành code để mỗi máy mới sinh ra đã có chúng.</p></div>
<p>Phần diễn tập có bấm giờ, nơi bạn xoá máy và khôi phục từ chính các bản sao lưu này, sẽ học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">bài 12.4</a>.</p>
<p>Hãy xem bốn mức bằng chứng, từ yếu tới mạnh. Hầu hết mọi người dừng ở mức 1 hoặc 2 và gọi đó là "đã có sao lưu".</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mức 4: khôi phục được</span><span class="lz-v">Bản mới nhất được nạp vào một PostgreSQL dùng một lần và đếm được bảng. Đây là bằng chứng thật (script <code>labflow-restore-check</code>, role đặt cron chạy nó hằng tuần).</span></div>
<div class="lz-layer"><span class="lz-k">Mức 3: nằm ở nơi khác, đủ kích cỡ</span><span class="lz-v">Tệp có trên R2, kích thước trên R2 bằng kích thước ở máy. Máy cháy thì tệp còn.</span></div>
<div class="lz-layer"><span class="lz-k">Mức 2: script chạy xong, bản dump hợp lệ</span><span class="lz-v">Mã thoát 0, tệp đủ lớn, <code>pg_restore --list</code> đọc được.</span></div>
<div class="lz-layer"><span class="lz-k">Mức 1: có dòng cron</span><span class="lz-v">Tệp trong <code>/etc/cron.d</code>. Chưa nói gì về việc nó chạy hay cho ra cái gì.</span></div>
</div>
<p>Script nằm ở <code>/usr/local/sbin/labflow-pg-backup</code> trên máy chủ. Mỗi khối trong nó chặn một kiểu hỏng cụ thể; đọc kỹ rồi xem các phép thử ở mục sau.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Do Ansible quản - đừng sửa tay.
# Dump CSDL LabFlow, kiểm bản dump, chép lên R2, rồi dọn các bản cũ.
set -Eeuo pipefail
umask 077
export PATH="&#36;{PATH}:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

log() { printf '%s %s&#92;n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }
on_err() {
  local rc=$?
  log "FAIL at line $1 (exit &#36;{rc})"
}
trap 'on_err "$LINENO"' ERR

# set -a: mọi biến trong tệp đều được export, nên rclone thấy các biến RCLONE_CONFIG_R2_*
set -a
# shellcheck source=/dev/null
. "&#36;{BACKUP_ENV_FILE:-/etc/labflow/backup.env}"
set +a
: "&#36;{APP_DIR:?}" "&#36;{R2_BUCKET:?}" "&#36;{BACKUP_PREFIX:?}" "&#36;{KEEP_DAYS:?}" "&#36;{MIN_BYTES:?}"

remote="R2:&#36;{R2_BUCKET}/&#36;{BACKUP_PREFIX}"

if [ "&#36;{1:-run}" = "list" ]; then
  rclone lsf --files-only --include 'labflow-*.dump' --format sp "$remote" | sort -t';' -k2 | tail -n 3
  exit 0
fi

work="$(mktemp -d "&#36;{TMPDIR:-/var/tmp}/labflow-backup.XXXXXX")"
trap 'rm -rf "$work"' EXIT
name="labflow-$(date -u +%Y%m%dT%H%M%SZ).dump"
file="&#36;{work}/&#36;{name}"

log "dump start"
# -T: cron không có terminal. Dấu chuyển hướng nằm ở máy chủ, nên lỗi sẽ dừng script ngay tại đây.
docker compose --project-directory "$APP_DIR" exec -T db &#92;
  pg_dump --username labflow --format=custom --no-owner --no-acl labflow &gt; "$file"

size="$(wc -c &lt; "$file" | tr -d ' ')"
if [ "$size" -lt "$MIN_BYTES" ]; then
  log "dump is only &#36;{size} bytes, floor is &#36;{MIN_BYTES}"
  exit 1
fi
# Bản dump mà pg_restore còn không liệt kê được thì không phải bản sao lưu
docker compose --project-directory "$APP_DIR" exec -T db pg_restore --list &lt; "$file" &gt; /dev/null
log "dump ok: &#36;{size} bytes"

rclone copyto "$file" "&#36;{remote}/&#36;{name}"
remote_size="$(rclone lsf --format s "&#36;{remote}/&#36;{name}")"
if [ "$remote_size" != "$size" ]; then
  log "remote size &#36;{remote_size} is not &#36;{size}"
  exit 1
fi
log "uploaded &#36;{name}"

# Chỉ dọn sau khi bản MỚI đã an toàn, và chỉ đụng tên tệp của mình
rclone delete "$remote" --include 'labflow-*.dump' --min-age "&#36;{KEEP_DAYS}d"
log "pruned copies older than &#36;{KEEP_DAYS} days"

if [ -n "&#36;{HEARTBEAT_URL:-}" ]; then
  curl -fsS --max-time 10 -o /dev/null "$HEARTBEAT_URL"
fi
log "done"</code></pre>
<p>Từng quyết định, và vì sao:</p>
<ul>
<li><strong><code>set -Eeuo pipefail</code> và <em>không</em> có đường ống ở bước dump.</strong> Cách "kinh điển" <code>pg_dump … | gzip &gt; file.gz</code> có một cái bẫy: mã thoát của cả dòng là của lệnh <em>cuối</em> (<code>gzip</code>), nên <code>pg_dump</code> hỏng mà <code>gzip</code> vẫn "thành công" và tạo một tệp nén của dữ liệu rỗng. Chạy thử ở mục dưới cho thấy tệp 20 byte. Script dùng định dạng <code>custom</code> (đã nén sẵn) và chuyển hướng thẳng vào tệp, nên lỗi dừng script ngay; <code>pipefail</code> là chốt thứ hai cho những chỗ có ống.</li>
<li><strong><code>exec -T</code>.</strong> Cron không có terminal. <code>docker compose exec</code> mặc định xin một TTY, và không có TTY thì lệnh báo lỗi. Cờ <code>-T</code> tắt việc xin. Dấu <code>&gt;</code> chuyển hướng nằm ở <em>máy chủ</em> (không phải trong container), nên bản dump ghi vào đĩa máy chủ.</li>
<li><strong>Ngưỡng <code>MIN_BYTES</code>.</strong> Một CSDL thật không bao giờ nhỏ hơn vài KB. Tệp 5 byte là dấu hiệu dump hỏng mà không báo lỗi. Con số 1024 là ngưỡng của bài; bạn đo bản dump thật của LabFlow rồi đặt ngưỡng dưới mức đó một cách hợp lý.</li>
<li><strong><code>pg_restore --list</code>.</strong> Lệnh này đọc phần mục lục của tệp dump và in ra. Tệp không phải dump hợp lệ thì lệnh lỗi. Nó rẻ và bắt được tệp cắt cụt hoặc sai định dạng. Nó <em>không</em> chứng minh dữ liệu khôi phục đúng; đó là việc của mức 4.</li>
<li><strong><code>--no-owner --no-acl</code>, ở cả <code>pg_dump</code> lẫn <code>pg_restore</code>.</strong> Hai cờ bỏ thông tin "ai sở hữu" và "ai được cấp quyền gì" khỏi bản dump. Nếu schema thật có <code>GRANT … TO labflow</code> hay default privileges mà thiếu <code>--no-acl</code>, bản dump chứa lệnh cấp quyền cho role <code>labflow</code>; container thử chỉ có role <code>postgres</code>, nên <code>pg_restore --exit-on-error</code> dừng với <code>role "labflow" does not exist</code> và <code>labflow-restore-check</code> đỏ giả dù bản sao lưu tốt. Gặp đúng dòng lỗi đó thì việc đầu tiên là xem hai cờ còn đủ ở cả hai đầu không, chứ chưa vội kết luận bản dump hỏng. Cái giá: quyền không còn nằm trong bản dump, nên nếu schema có <code>GRANT</code> riêng thì ghi chúng ở migration hoặc một task cấp quyền.</li>
<li><strong>So kích thước sau khi chép lên.</strong> <code>rclone copyto</code> tự kiểm khi chuyển, nhưng script còn tự hỏi lại R2 "tệp này bao nhiêu byte" và so với tệp ở máy. Rẻ, và gần như không bao giờ lệch, cho đến ngày nó lệch.</li>
<li><strong>Dọn bản cũ <em>sau</em> khi bản mới đã an toàn, và chỉ đụng tên tệp của mình.</strong> Nếu dọn trước, một đêm sao lưu hỏng sẽ vẫn xoá bản cũ và bạn có thể về 0 bản mà không hay. Đặt dọn sau cùng nghĩa là: cron ngừng chạy thì cũng ngừng xoá. Bộ lọc <code>--include 'labflow-*.dump'</code> bảo đảm một tệp ghi chú tay trong bucket không bị lôi đi.</li>
<li><strong><code>set -a</code> khi nạp tệp cấu hình.</strong> Tệp <code>backup.env</code> chỉ gán biến; không có <code>export</code> thì <code>rclone</code> (một tiến trình con) không thấy các biến <code>RCLONE_CONFIG_R2_*</code>. <code>set -a</code> tự export mọi biến gán trong khoảng đó. Cách này cho phép khai báo remote <code>R2</code> bằng biến môi trường, <strong>không cần tệp <code>rclone.conf</code></strong> trên đĩa.</li>
<li><strong><code>export PATH=…</code> ở đầu.</strong> Cron chạy với <code>PATH</code> tối thiểu. Script nối thêm các thư mục hệ thống vào <em>cuối</em> PATH sẵn có, để lệnh tìm thấy dù được gọi từ cron hay từ tay bạn.</li>
<li><strong>Heartbeat là thứ duy nhất báo "đêm nay cron <em>không chạy</em>".</strong> Mọi cơ chế thông báo lỗi khác đều cần script chạy mới báo được. Một URL được gọi sau mỗi lần thành công (một dịch vụ giám sát kiểu "dead-man's switch", hoặc endpoint của chính bạn) sẽ báo động khi <em>vắng</em> tín hiệu. Biến này tuỳ chọn, mặc định rỗng.</li>
</ul>
<p>Phần Ansible cho role: cài <code>rclone</code> và <code>curl</code>, ghi tệp cấu hình quyền 0600, chép script quyền 0750, và đặt lịch. Ba task đáng đọc (hai cron và task <code>backup-now</code>):</p>
<pre><code class="language-yaml">…
# Tên tệp không có dấu chấm: cron bỏ qua tệp trong /etc/cron.d có tên chứa dấu chấm
- name: Schedule the nightly backup
  ansible.builtin.cron:
    name: labflow nightly pg_dump to R2
    cron_file: labflow-pg-backup
    user: root
    minute: "{{ backup_minute }}"
    hour: "{{ backup_hour }}"
    job: /usr/local/sbin/labflow-pg-backup &gt;&gt; /var/log/labflow-pg-backup.log 2&gt;&amp;1

# Cùng luật: tên tệp không có dấu chấm. Hằng tuần, vì mỗi lần diễn tập khôi phục tốn một lần khởi động PostgreSQL
- name: Schedule the weekly restore check
  ansible.builtin.cron:
    name: labflow weekly restore check from R2
    cron_file: labflow-restore-check
    user: root
    weekday: "{{ restore_check_weekday }}"
    hour: "{{ restore_check_hour }}"
    minute: "{{ restore_check_minute }}"
    job: /usr/local/sbin/labflow-restore-check &gt;&gt; /var/log/labflow-restore-check.log 2&gt;&amp;1
…</code></pre>
<p>Task <code>cron</code> đặt <code>name</code> làm khoá: chạy lại playbook thì nó <em>sửa đúng dòng đó</em> chứ không thêm dòng mới, đó là phần idempotent của nó. <code>tags: [never, backup-now]</code> làm task cuối vô hình trong lượt chạy thường, vì nó tạo một bản sao lưu thật mỗi lần chạy và vì vậy <em>không</em> idempotent theo nghĩa "chạy lại không đổi gì". Chỗ nào có hiệu ứng phụ thì đặt sau một thẻ chủ động.</p>
<p>Tệp cấu hình mà role ghi ra, để bạn thấy remote <code>R2</code> được khai bằng gì:</p>
<pre><code class="language-bash"># Do Ansible quản. Cú pháp shell: script sao lưu đọc bằng "set -a; . tệp".
APP_DIR={{ backup_app_dir }}
R2_BUCKET={{ backup_r2_bucket }}
BACKUP_PREFIX={{ backup_prefix }}
KEEP_DAYS={{ backup_keep_days }}
MIN_BYTES={{ backup_min_bytes }}
HEARTBEAT_URL='{{ backup_heartbeat_url }}'
RESTORE_HEARTBEAT_URL='{{ restore_check_heartbeat_url }}'
RCLONE_CONFIG_R2_TYPE=s3
RCLONE_CONFIG_R2_PROVIDER=Cloudflare
RCLONE_CONFIG_R2_ACCESS_KEY_ID='{{ r2_access_key_id }}'
RCLONE_CONFIG_R2_SECRET_ACCESS_KEY='{{ r2_secret_access_key }}'
RCLONE_CONFIG_R2_ENDPOINT=https://{{ cloudflare_account_id }}.r2.cloudflarestorage.com
RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true</code></pre>
<p><code>RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true</code> bảo rclone đừng thử kiểm hay tạo bucket. Theo tài liệu rclone cho Cloudflare R2, token chỉ có quyền đối tượng (không có quyền tạo bucket) sẽ bị từ chối ở bước kiểm nếu thiếu cờ này; bạn đối chiếu mục R2 trong tài liệu rclone khi thiết lập. Địa chỉ <code>endpoint</code> có dạng <code>https://&lt;account-id&gt;.r2.cloudflarestorage.com</code>, và đó là lý do role đòi <code>cloudflare_account_id</code> khớp 32 ký tự hex.</p>
<p><strong>Kiểm bản rclone trước khi tin nó.</strong> Role cài <code>rclone</code> từ kho <code>apt</code> của Ubuntu, và bản trong kho có thể cũ hơn bản đã có provider <code>Cloudflare</code>; số phiên bản trên máy bạn là thứ phải đo chứ đừng đoán (bài này không khẳng định một con số nào). Hai lệnh đo nằm ở bước 4b của mục "Chạy trên máy ảo": <code>rclone version | head -n 1</code> và <code>rclone help backend s3 | grep -c 'Cloudflare R2'</code>; số từ 1 trở lên là đạt, <code>0</code> là bản quá cũ. Nếu quá cũ thì làm đúng như đoạn Codecov ở mục "Góc kẻ xấu" dặn, tải <em>bản phát hành cố định</em> với <code>checksum</code> thay vì <code>curl | bash</code>:</p>
<pre><code class="language-yaml"># Chỉ dùng khi bản apt quá cũ. KHÔNG nằm trong repo của bài và chưa chạy thử.
- name: Download a pinned rclone release
  ansible.builtin.get_url:
    url: "&lt;URL bản linux-amd64 đã ghim, chép từ trang tải của rclone&gt;"
    dest: /tmp/rclone.zip
    mode: "0600"
    checksum: "sha256:&lt;chép từ tệp SHA256SUMS của đúng bản phát hành&gt;"
# rồi ansible.builtin.unarchive và chép tệp rclone vào /usr/local/bin</code></pre>
<p>Chứng minh rclone đọc remote <code>R2</code> từ biến môi trường mà không cần tệp cấu hình (chạy thật, với tệp cấu hình rclone rỗng do script tạo trong <code>tmp/</code>; rclone liệt kê tên remote bằng chữ thường):</p>
<div class="out">…
== 3. rclone đọc remote "R2" từ biến môi trường, không cần tệp cấu hình ==
$ rclone version | head -n 1
rclone v1.76.0
$ rclone help backend s3 | grep -c 'Cloudflare R2'   (số dòng nhắc provider R2; 0 = bản rclone quá cũ)
1
$ RCLONE_CONFIG_R2_TYPE=s3 RCLONE_CONFIG_R2_PROVIDER=Cloudflare rclone listremotes   (tệp cấu hình rỗng)
r2:
…</div>

<h3>Chạy thử 3: một bản sao lưu tốt, bốn cách để nó hỏng, và một phép thử dọn bản cũ</h3>
<p>Phần này chạy <strong>thật</strong> script <code>labflow-pg-backup.sh</code> ở trên, bằng bash thật và rclone thật. Hai thứ được đóng thế, và bạn cần biết rõ: (1) <code>docker</code> là một <em>shim</em> bash (một chương trình giả tên <code>docker</code> đặt trước trong PATH) giả lập đúng hai lệnh <code>docker compose exec -T db pg_dump</code> và <code>pg_restore</code>, vì máy soạn không có PostgreSQL server và bài không dùng Docker; (2) "bucket R2" là một thư mục cục bộ do rclone đọc qua kiểu remote <code>local</code>. Vì vậy các phép thử này chứng minh <em>logic của script</em> (dừng khi lỗi, không đẩy rác, dọn đúng chỗ), không chứng minh pg_dump hay R2 thật hoạt động. Heartbeat là một server <code>node:http</code> thật nghe ở <code>127.0.0.1:20300</code> và đếm số lần bị gọi.</p>
<p>Trước hết là cái bẫy đường ống, chạy bằng bash thật:</p>
<pre><code class="language-bash">node 04-ong-dan-va-cong-cu.mjs</code></pre>
<div class="out">== 1. Bẫy đường ống: lệnh đầu hỏng, nhưng gzip vẫn "thành công" ==
$ bash -c '(echo "pg_dump: lỗi" &gt;&amp;2; exit 1) | gzip &gt; out.gz; echo "mã thoát của cả dòng: $?"; wc -c &lt; out.gz'
mã thoát của cả dòng: 0
      20
pg_dump: lỗi

$ bash -c 'set -o pipefail; (echo "pg_dump: lỗi" &gt;&amp;2; exit 1) | gzip &gt; out.gz; echo "mã thoát của cả dòng: $?"'
mã thoát của cả dòng: 1
pg_dump: lỗi
…</div>
<p>Lệnh đầu hỏng (in "lỗi" ra stderr, thoát 1), nhưng cả dòng vẫn thoát <strong>0</strong> và để lại một tệp <code>out.gz</code> dài 20 byte, đủ để một script cẩu thả báo "sao lưu thành công". Bật <code>pipefail</code> thì mã thoát là 1. Trong dữ liệu thật, tệp 20 byte đó chính là "bản sao lưu" bạn mở ra ngày cần nó.</p>
<p>Tiếp theo là chính script, ở bảy lần chạy: một lần tốt, bốn lần hỏng, một lần có dọn bản cũ và một lần ở chế độ <code>list</code>:</p>
<pre><code class="language-bash">node 03-sao-luu.mjs</code></pre>
<div class="out">Đóng thế: docker = shim bash; bucket = thư mục cục bộ qua rclone (type=local); heartbeat = server node:http 127.0.0.1:20300

$ pg_dump chạy tốt
2026-12-09T09:56:38Z dump start
2026-12-09T09:56:38Z dump ok: 3005 bytes
2026-12-09T09:56:38Z uploaded labflow-20261209T095638Z.dump
2026-12-09T09:56:38Z pruned copies older than 14 days
2026-12-09T09:56:38Z done
(exit 0)   file trong bucket: 1   lần gọi heartbeat thêm: 1
…</div>
<p>Trường hợp tốt: năm dòng log, mã thoát 0, một tệp trong bucket, heartbeat được gọi một lần. Bây giờ là bốn cách hỏng (ba chốt bắt chúng, giải thích ngay dưới khối output):</p>
<div class="out">…
$ pg_dump báo lỗi (không nối được CSDL)
2026-12-09T09:56:38Z dump start
shim: pg_dump: error: connection to server failed
2026-12-09T09:56:38Z FAIL at line 37 (exit 1)
(exit 1)   file trong bucket: 1   lần gọi heartbeat thêm: 0

$ pg_dump "thành công" nhưng chỉ ra 5 byte
2026-12-09T09:56:38Z dump start
2026-12-09T09:56:38Z dump is only 5 bytes, floor is 1024
(exit 1)   file trong bucket: 1   lần gọi heartbeat thêm: 0

$ pg_dump ra 3000 byte nhưng không phải bản lưu của pg_restore
2026-12-09T09:56:38Z dump start
shim: pg_restore: not an archive
2026-12-09T09:56:38Z FAIL at line 45 (exit 1)
(exit 1)   file trong bucket: 1   lần gọi heartbeat thêm: 0

$ pg_dump đứt giữa chừng sau khi đã ghi 3005 byte
2026-12-09T09:56:38Z dump start
shim: connection lost midway
2026-12-09T09:56:38Z FAIL at line 37 (exit 1)
(exit 1)   file trong bucket: 1   lần gọi heartbeat thêm: 0

…</div>
<p>Đọc cột cuối của mỗi khối: <strong>số tệp trong bucket đứng yên ở 1 và số lần gọi heartbeat thêm là 0</strong> sau cả bốn lần hỏng. Đó là điều ta muốn: hỏng thì <em>không đẩy rác lên và không gửi tín hiệu "khoẻ"</em>. <strong>Ba chốt bắt bốn kiểu hỏng.</strong> Chốt 1, mã thoát của <code>pg_dump</code> (dòng 37 của script), bắt <em>hai</em> kiểu: "không nối được CSDL" và "đứt giữa chừng". Output cho thấy điều đó: cả hai ca đều in <code>FAIL at line 37</code>, vì với script thì chúng giống nhau ở chỗ lệnh <code>pg_dump</code> thoát khác 0. Chốt 2, ngưỡng kích thước, bắt ca 5 byte. Chốt 3, <code>pg_restore --list</code> (dòng 45), bắt ca tệp đủ lớn nhưng không phải bản lưu. Ca đứt giữa chừng là ca hay bị bỏ sót: tệp <em>có</em> 3005 byte hợp lệ ở đầu nên qua được ngưỡng, và trong phép thử này nó qua cả chốt 3 (<code>pg_restore --list</code> chỉ đọc mục lục); chỉ mã thoát của <code>pg_dump</code> mới nói là nó cụt. Vì thế chốt 1 là chốt không được bỏ.</p>
<p>Còn phần dọn bản cũ là một phép thử riêng, <em>không phải</em> cách hỏng thứ năm: nó chạy một lần sao lưu <em>tốt</em> và xem script có xoá đúng tệp không. Script đặt sẵn ba tệp trong bucket: một bản dump 20 ngày tuổi, một bản dump 5 ngày tuổi, một tệp <code>readme.txt</code> 20 ngày tuổi không phải dump (tên cố ý xếp <em>sau</em> <code>labflow-</code> theo thứ tự chữ cái). Sau đó chạy sao lưu với <code>KEEP_DAYS=14</code>:</p>
<div class="out">…
--- đặt sẵn 3 file: một bản dump 20 ngày tuổi, một bản dump 5 ngày tuổi, một readme.txt 20 ngày tuổi (tên xếp SAU labflow-) ---
trước:
  2000;labflow-20251120T031700Z.dump
  2000;labflow-20251204T031700Z.dump
  3005;labflow-20261209T095638Z.dump
  2000;readme.txt
$ chạy sao lưu bình thường (KEEP_DAYS=14)
2026-12-09T09:56:38Z dump start
2026-12-09T09:56:38Z dump ok: 3005 bytes
2026-12-09T09:56:38Z uploaded labflow-20261209T095638Z.dump
2026-12-09T09:56:38Z pruned copies older than 14 days
2026-12-09T09:56:38Z done
(exit 0)   file trong bucket: 3   lần gọi heartbeat thêm: 1

sau:
  2000;labflow-20251204T031700Z.dump
  3005;labflow-&lt;hôm nay&gt;.dump
  2000;readme.txt

$ chế độ list (3 bản mới nhất)
2000;labflow-20251204T031700Z.dump
3005;labflow-20261209T095638Z.dump
(exit 0)   file trong bucket: 3   lần gọi heartbeat thêm: 0</div>
<p>Bản 20 ngày bị xoá. Bản 5 ngày ở lại. Tệp <code>readme.txt</code> 20 ngày tuổi cũng ở lại, nhờ bộ lọc <code>--include</code> của bước dọn. Chế độ <code>list</code> ở cuối là thứ <code>verify.yml</code> dùng để hỏi "bucket đang có gì"; nó chỉ liệt kê các bản dump và <em>không</em> nhắc tới <code>readme.txt</code>, vì lệnh <code>rclone lsf</code> của nó cũng mang <code>--include 'labflow-*.dump'</code>. <code>labflow-restore-check</code> chọn "bản mới nhất" bằng <code>lsf … | sort | tail -n 1</code> với cùng bộ lọc. Thiếu bộ lọc, <code>readme.txt</code> (xếp sau <code>labflow-…</code>) sẽ bị coi là "bản mới nhất", <code>pg_restore</code> báo lỗi, và bạn tưởng sao lưu hỏng trong khi cái hỏng là cách chọn tệp.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dọn bản cũ <em>trước</em> khi bản mới an toàn.</strong> Đặt <code>rclone delete --min-age</code> ở đầu script là lỗi hay gặp nhất của cơ chế "giữ 14 ngày": nếu pg_dump hỏng suốt hai tuần, lịch dọn vẫn chạy và xoá nốt bản cuối cùng. Thứ tự đúng là: dump, kiểm, chép lên, đối chiếu, <em>rồi mới</em> dọn, và chỉ dọn tên tệp của chính mình.</p></div>

<h3>Khôi phục thử: mức bằng chứng thứ tư</h3>
<p>Mức 1 tới 3 chỉ chứng minh <em>một tệp tồn tại</em>. Script thứ hai trong role chứng minh tệp đó <em>sống lại được</em>: lấy bản mới nhất từ R2, dựng một container PostgreSQL dùng một lần, nạp bản dump vào, đếm số bảng.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Do Ansible quản - đừng sửa tay.
# Khôi phục bản sao lưu MỚI NHẤT vào một PostgreSQL dùng một lần và đếm xem lấy lại được gì.
set -Eeuo pipefail
umask 077
export PATH="&#36;{PATH}:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

log() { printf '%s %s&#92;n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }
trap 'log "FAIL at line $LINENO (exit $?)"' ERR

set -a
# shellcheck source=/dev/null
. "&#36;{BACKUP_ENV_FILE:-/etc/labflow/backup.env}"
set +a
: "&#36;{R2_BUCKET:?}" "&#36;{BACKUP_PREFIX:?}"

remote="R2:&#36;{R2_BUCKET}/&#36;{BACKUP_PREFIX}"
box="labflow-restore-check-$$"
work="$(mktemp -d "&#36;{TMPDIR:-/var/tmp}/labflow-restore.XXXXXX")"
cleanup() {
  docker rm -f "$box" &gt; /dev/null 2&gt;&amp;1 || true
  rm -rf "$work"
}
trap cleanup EXIT

newest="$(rclone lsf --files-only --include 'labflow-*.dump' "$remote" | sort | tail -n 1)"
if [ -z "$newest" ]; then
  log "no backup found in &#36;{remote}" &gt;&amp;2
  exit 1
fi
log "restoring &#36;{newest}"
rclone copyto "&#36;{remote}/&#36;{newest}" "&#36;{work}/&#36;{newest}"

docker run -d --name "$box" -e POSTGRES_PASSWORD=restore-check -e POSTGRES_DB=restorecheck postgres:17.12 &gt; /dev/null
# Kiểm bằng TCP, không bằng socket: máy chủ tạm lúc khởi tạo chỉ trả lời trên socket
for _ in $(seq 1 30); do
  if docker exec "$box" pg_isready -h 127.0.0.1 -U postgres -d restorecheck &gt; /dev/null 2&gt;&amp;1; then break; fi
  sleep 2
done
docker exec "$box" pg_isready -h 127.0.0.1 -U postgres -d restorecheck &gt; /dev/null

docker exec -i "$box" pg_restore --username postgres --dbname restorecheck --no-owner --no-acl --exit-on-error &lt; "&#36;{work}/&#36;{newest}"
tables="$(docker exec "$box" psql -U postgres -d restorecheck -tAc "select count(*) from information_schema.tables where table_schema = 'public'")"
log "public tables after restore: &#36;{tables}"
if [ "$tables" -lt 1 ]; then
  log "restore produced an empty database" &gt;&amp;2
  exit 1
fi
if [ -n "&#36;{RESTORE_HEARTBEAT_URL:-}" ]; then
  curl -fsS --max-time 10 -o /dev/null "$RESTORE_HEARTBEAT_URL"
fi
log "restore check done"</code></pre>
<p>Điểm cần để ý: container thử nằm trong PostgreSQL 17.12, <em>cùng phiên bản chính</em> với CSDL thật trong Compose; khôi phục bản dump vào phiên bản cũ hơn không phải lúc nào cũng được. Nó kiểm bằng TCP (<code>-h 127.0.0.1</code>) vì lý do đã giải thích ở mục Compose, và dùng <code>trap cleanup EXIT</code> để container thử bị xoá dù script thành công hay hỏng. Phép đếm "số bảng trong schema public lớn hơn 0" là phép kiểm <em>tối thiểu</em>, bắt được "khôi phục ra CSDL rỗng" nhưng không bắt được "thiếu mất dữ liệu của một bảng". Với LabFlow thật, bạn thay bằng một truy vấn có nghĩa: đếm bản ghi đặt phòng, so với con số của CSDL thật.</p>
<p>Về hai cờ <code>--no-owner --no-acl</code> ở lệnh <code>pg_restore</code>: chúng khớp với cờ ở lúc dump (xem điểm đầu tiên sau <code>pg_restore --list</code> ở mục trên). Container thử không có role <code>labflow</code>; nếu <code>pg_restore</code> in <code>role "labflow" does not exist</code> thì đó là lệnh cấp quyền hoặc đổi chủ sở hữu còn sót trong bản dump, không phải dữ liệu hỏng.</p>
<p><strong>Lịch chạy.</strong> Script chỉ có giá trị nếu có ai chạy nó. Role cài một dòng cron thứ hai (task <code>Schedule the weekly restore check</code> trong đoạn mã ở mục trên): Chủ nhật 04:47, tệp <code>/etc/cron.d/labflow-restore-check</code> (tên không có dấu chấm, cùng luật như bản sao lưu), log ghi vào <code>/var/log/labflow-restore-check.log</code> và logrotate dọn cùng tệp log sao lưu. Hằng tuần chứ không hằng đêm vì mỗi lần là một lần tải bản dump và khởi động một máy chủ CSDL; với CSDL lớn, bạn tính lại tần suất theo thời gian khôi phục đo được. Script có heartbeat <em>riêng</em> (<code>RESTORE_HEARTBEAT_URL</code>, nạp từ biến <code>restore_check_heartbeat_url</code>) và chỉ gọi nó <em>sau</em> khi phép đếm bảng đạt. Dùng chung URL với bản sao lưu đêm thì mỗi đêm vẫn có tín hiệu "khoẻ", và việc khôi phục thử ngừng chạy lặng lẽ sẽ không ai biết. Ở dịch vụ giám sát, đặt thời gian chờ của heartbeat này khoảng 8 ngày (một tuần cộng dự phòng).</p>
<p>Hai script <code>shellcheck</code> đều sạch (đây là output thật, cùng lần chạy với bẫy đường ống ở trên):</p>
<div class="out">…
== 2. shellcheck 0.11 trên hai script của role ==
$ shellcheck labflow-pg-backup.sh
(không cảnh báo nào)
(exit 0)
$ shellcheck labflow-restore-check.sh
(không cảnh báo nào)
(exit 0)
…</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có PostgreSQL server, không dùng Docker, không có tài khoản R2) — trên máy bạn, cần thấy:</strong> chạy <code>sudo /usr/local/sbin/labflow-restore-check</code> trên máy ảo, sau khi đã có ít nhất một bản sao lưu ở bucket thử. Script in <code>restoring labflow-….dump</code>, rồi một dòng <code>public tables after restore: N</code> với N lớn hơn 0, và thoát với mã 0. Container <code>labflow-restore-check-…</code> không còn trong <code>docker ps -a</code>. Tệp <code>/etc/cron.d/labflow-restore-check</code> tồn tại với dòng lịch bắt đầu bằng <code>47 4 * * 0 root</code>, và sau lần chạy tay thì dòng cuối của <code>/var/log/labflow-restore-check.log</code> là <code>restore check done</code>. <strong>Đạt khi:</strong> khi bạn <em>cố ý</em> làm hỏng bản dump (ví dụ cắt bớt vài KB cuối bằng <code>truncate</code> trên một bản sao tạm) thì script thoát với mã khác 0. Một phép kiểm chưa từng thấy nó đỏ thì chưa được tin.</p></div>

<h3>Chạy trên máy ảo của bạn, từng bước</h3>
<p>Dưới đây là chuỗi lệnh dựng cả hệ thống trên một máy ảo Ubuntu mới (bài 0.1 hướng dẫn dựng bằng Multipass hoặc Vagrant). Nếu chưa có ảnh LabFlow Spring Boot đã đẩy lên GHCR, làm tới bước 4 (<code>--tags base,docker,nginx</code>) rồi quay lại khi có ảnh. Cần ansible-core cài theo trang chính thức. Đừng chạy lên VPS thật của cuongthai.com khi chưa thử trên máy ảo.</p>
<pre><code class="language-bash"># 1. cài collection theo phiên bản đã ghim trong requirements.yml
ansible-galaxy collection install -r requirements.yml

# 2. tạo tệp bí mật (xem mục Vault) và điền Account ID trong vars.yml
ansible-vault encrypt inventory/group_vars/labflow_web/vault.yml

# 3. đọc kho trước khi chạm máy
ansible-playbook site.yml --syntax-check
ansible-playbook site.yml --list-tasks -e labflow_image_tag=0123abc

# 4. chạy từng lớp, kiểm từng lớp. Lệnh nào cũng cần labflow_image_tag: bước kiểm argument_specs
#    của role mang thẻ always nên chạy với mọi --tags (chưa có ảnh thì tạm điền 0123abc)
ansible-playbook site.yml --tags base,docker,nginx -e labflow_image_tag=0123abc
ansible-playbook site.yml --tags labflow -e labflow_image_tag=&lt;git-sha-cua-anh&gt;
ansible-playbook site.yml --tags backup --skip-tags backup-now -e labflow_image_tag=&lt;git-sha-cua-anh&gt;

# 4b. SSH vào máy ảo, kiểm rclone (bản trong apt có thể quá cũ để biết provider Cloudflare)
rclone version | head -n 1
rclone help backend s3 | grep -c 'Cloudflare R2'   # phải in số từ 1 trở lên

# 5. ép một bản sao lưu thật và kiểm chuỗi
ansible-playbook site.yml --tags backup-now -e labflow_image_tag=&lt;git-sha-cua-anh&gt;
ansible-playbook playbooks/verify.yml

# 6. chạy lại TOÀN BỘ lần thứ hai: phải không đổi gì
ansible-playbook site.yml -e labflow_image_tag=&lt;git-sha-cua-anh&gt;</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible, không có máy ảo, không có R2) — trên máy bạn, cần thấy:</strong> bước 3 <code>--syntax-check</code> in <code>playbook: site.yml</code> không lỗi, và <code>--list-tasks</code> liệt kê thứ tự gần giống bản mô phỏng ở trên (Ansible thật sẽ hiện thêm phần mở rộng của role phụ thuộc và thẻ). Bước 4 báo <code>failed=0</code> ở dòng tổng kết. Bước 4b: dòng đầu in một số phiên bản rclone và lệnh <code>grep -c</code> in số từ 1 trở lên; in <code>0</code> nghĩa là bản rclone trong apt quá cũ, khi đó đừng chạy <code>--tags backup-now</code> mà chuyển sang bản ghim ở mục rclone phía trên. Bước 5 in một chuỗi các dòng log của script (<code>dump ok</code>, <code>uploaded</code>, <code>done</code>) và <code>verify.yml</code> không fail; <code>/usr/local/sbin/labflow-pg-backup list</code> liệt kê ít nhất một tệp. Bước 6, lần chạy thứ hai, dòng tổng kết phải có <code>changed=0</code>; nếu còn <code>changed</code> nào thì tìm task đó, vì nó đang ghi lại cùng một thứ mỗi lần. Hãy cẩn thận với <code>--check</code> (chế độ chạy thử) ở lần chạy đầu: nhiều task phụ thuộc kết quả của task trước (Docker phải được cài thì module Compose mới chạy được), nên chế độ này có thể báo lỗi giả trên máy trống. <strong>Đạt khi:</strong> bước 4b in số từ 1 trở lên, bước 6 có <code>changed=0</code> và <code>curl -fsS http://127.0.0.1/api/health -H 'Host: lab.example.com'</code> chạy trên máy chủ trả 200. Đo thời gian từ bước 1 tới bước 6 và ghi lại: đó là số bạn sẽ so với bài 12.4.</p></div>
<p>Thử một lần cuối, và đây là phép thử đáng làm nhất: <em>đợi qua giờ cron</em> (hoặc đổi <code>backup_hour</code>, <code>backup_minute</code> sang vài phút sau rồi chạy <code>--tags backup --skip-tags backup-now</code>, kèm <code>-e labflow_image_tag=…</code>) và chạy <code>verify.yml</code> lại. Phải có một tệp mới trong bucket mà <em>bạn không tạo bằng tay</em>. Đó mới là bằng chứng mức 3 của cron.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy cả <code>site.yml</code> cho một thay đổi nhỏ.</strong> Sửa một dòng nginx mà chạy lại toàn bộ năm role là mời lỗi: <code>labflow</code> sẽ đòi <code>labflow_image_tag</code>, và nếu bạn truyền tag cũ nó có thể tạo lại container không cần. Dùng <code>--tags nginx</code> cho thay đổi nginx (vẫn phải kèm <code>-e labflow_image_tag=&lt;tag đang chạy&gt;</code>, vì bước kiểm <code>argument_specs</code> của mọi role luôn chạy; container không bị đụng tới), và <code>--limit</code> khi sau này có nhiều máy. Thẻ <code>always</code> trên bước kiểm bí mật bảo đảm lưới an toàn vẫn chạy.</p></div>

<h3>Góc kẻ xấu: repo, VPS và một đoạn script tải về</h3>
<ul>
<li><strong>Kẻ lấy được repo.</strong> Nó thấy tên mọi bí mật, tên bucket, tên người dùng SSH, và địa chỉ máy, nhưng không có giá trị bí mật nếu <code>vault.yml</code> được mã hoá và mật khẩu vault nằm ngoài repo. Phòng: chạy <code>gitleaks</code> trước mỗi commit. Đây là output thật khi quét chính kho của bài: <em>no leaks found</em>.
<div class="out">…
== 4. gitleaks 8.30 quét kho Ansible của bài ==
$ gitleaks detect --no-git --source repo --no-banner --no-color --redact
4:57PM INF scanned ~22936 bytes (22.94 KB) in 33.2ms
4:57PM INF no leaks found
(exit 0)</div>
Quét sạch không có nghĩa tệp vault an toàn: nó chỉ có nghĩa là không có chuỗi giống bí mật đang nằm rõ trong tệp văn bản. Các bài 8.2 và 8.5 nói chuyện chọn nơi giữ mật khẩu vault.</li>
<li><strong>Kẻ chiếm được VPS.</strong> Máy chủ giữ khoá R2 để <em>ghi</em> sao lưu. Kẻ có quyền root ở đó có luôn khoá, và nếu token cho phép xoá đối tượng thì nó xoá được cả bản sao lưu. Nghĩa là "sao lưu đẩy từ VPS lên R2" không đủ để chống kẻ chiếm VPS. Giảm nhẹ: token chỉ trong phạm vi bucket sao lưu, một bản thứ hai được <em>kéo</em> từ nơi khác (tên bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">Deploy VPS 10.7</a> là "kéo chứ đừng đẩy"), và nếu nhà cung cấp có luật vòng đời hay khoá đối tượng thì giao việc dọn cho bucket. <strong>Đừng vội chuyển sang token chỉ ghi:</strong> script hiện tại cần <em>liệt kê</em> (<code>rclone lsf</code> để so kích thước và cho chế độ <code>list</code>), <em>xoá</em> (<code>rclone delete</code> ở bước dọn), và <code>labflow-restore-check</code> cần <em>đọc</em>; token chỉ ghi sẽ làm script thoát mã 1 mỗi đêm ngay ở bước so kích thước. Có hai đường nhất quán. (a) Giữ token đọc-ghi trong phạm vi đúng bucket (chấp nhận rằng kẻ có root xoá được; bù bằng bản thứ hai kéo từ nơi khác) và để luật vòng đời của bucket lo việc dọn, khi đó bỏ bước <code>rclone delete</code> khỏi script. (b) Token chỉ ghi, khi đó phải bỏ khỏi script bước so kích thước, bước dọn và chế độ <code>list</code>, và việc kiểm tra cùng khôi phục thử chạy ở một máy khác giữ token đọc. Tính năng nào R2 có lúc bạn đọc, bạn kiểm trang tài liệu của Cloudflare chứ đừng tin trí nhớ của bài này.</li>
<li><strong>Script tải về chạy với quyền root.</strong> Cách cài rclone phổ biến nhất trên mạng là <code>curl … | sudo bash</code>. Tháng 4/2021, Codecov công bố script Bash Uploader của họ bị sửa đổi để gửi biến môi trường của CI (chứa bí mật) ra ngoài, và khách hàng phải xoay toàn bộ bí mật (<a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">trang thông báo của Codecov</a>). Role dùng gói <code>apt</code> của Ubuntu (có chữ ký của kho) thay vì tải script. Nếu bạn cần bản mới hơn kho có, tải <em>bản phát hành cố định</em> bằng <code>get_url</code> với tham số <code>checksum</code>, không phải script.</li>
<li><strong>Kẻ gõ cửa SSH.</strong> Bài 7.5 đã có phần này; role <code>base</code> chỉ gọi lại cùng cấu hình (khoá công khai, không mật khẩu, không root, <code>AllowUsers</code>).</li>
</ul>

<h3>Ansible chặn được gì, và KHÔNG chặn được gì</h3>
<table><thead><tr><th>Chuyện</th><th>Bài này chặn được?</th><th>Việc cần có thêm</th></tr></thead><tbody>
<tr><td>Cấu hình nginx trên máy chủ lệch với repo (như vụ <code>deploy-nha.sh</code> không bao giờ đổi nginx)</td><td>Có: role ghi tệp, kiểm <code>nginx -t</code>, nạp lại</td><td>Kiểm drift theo lịch: chạy <code>--check --diff</code> định kỳ (bài 6.2, 12.3)</td></tr>
<tr><td>Drop-in sshd "đã ghi" mà không có hiệu lực</td><td>Có: <code>sshd -T</code> đọc lại giá trị hiệu lực</td><td>—</td></tr>
<tr><td>Cron có dòng nhưng không bao giờ chạy</td><td>Không: Ansible báo xanh khi tệp đã ghi</td><td>Heartbeat + <code>verify.yml</code> + bản sao lưu thứ hai tự xuất hiện</td></tr>
<tr><td>Bản dump hỏng, rỗng hoặc cụt</td><td>Có, ở script: ngưỡng, <code>pg_restore --list</code>, mã thoát</td><td>Khôi phục thử định kỳ, không chỉ kiểm tệp</td></tr>
<tr><td>Dựng nhầm ảnh, container khởi động lại vô tận (18/08/2026)</td><td>Có, nếu có healthcheck thật: <code>wait: true</code> thất bại ở bước chờ khoẻ</td><td>Smoke-test qua cửa trước (đã có ở <code>post_tasks</code>)</td></tr>
<tr><td>Dump CSDL không chứa mọi thứ (tệp đã tải lên R2, cấu hình ngoài CSDL, bí mật)</td><td>Không</td><td>Bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-5-thieu-gi">Deploy VPS 10.5 — Thứ một bản dump CSDL KHÔNG chứa</a>; bản sao riêng cho bucket tải lên</td></tr>
<tr><td>Đĩa VPS đầy vì cache build</td><td>Không: Ansible không nhìn vào đĩa lúc chạy hằng ngày</td><td>Giám sát đĩa; cuongthai.com đã có job dọn đĩa theo lịch</td></tr>
<tr><td>Playbook xanh nhưng web chậm hay sai</td><td>Không: smoke-test chỉ nói "trả lời 200"</td><td>Giám sát và log (khoá observability-monitoring)</td></tr>
</tbody></table>
<p>Dòng cron là dòng đáng khắc: <strong>công cụ cấu hình đo được cái nó viết, không đo được cái nó <em>kích hoạt</em> sau đó</strong>. Phần còn lại của bảng là hệ quả của cùng một nguyên tắc.</p>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com hôm nay là một VPS, một người vận hành, deploy bằng <code>deploy-nha.sh</code>, bí mật ở <code>/opt/…/.env</code> trên VPS. Với quy mô đó, một script chạy tay kèm kỷ luật vẫn đủ để chạy web. Đừng viết năm role chỉ vì bài này có năm role.</p>
<p>Vậy khi nào đáng? Theo thứ tự từ rẻ tới đắt: (1) <strong>sao lưu trước</strong>: role <code>pg_backup</code> và <code>labflow-restore-check</code> có lợi ngay cả khi bạn không đụng thứ gì khác, vì cái giá của một lần mất dữ liệu lớn hơn mọi role còn lại cộng lại; (2) <strong>nginx và siết SSH</strong>, vì cả hai từng "đã ghi mà không có hiệu lực" ở chính cuongthai.com; (3) <strong>cả cụm Compose</strong> khi có người thứ hai cần dựng máy giống bạn, hoặc khi bạn muốn bấm giờ dựng lại từ số 0 (bài 12.4). Với đồ án nhóm SWP391 mà bốn bạn cùng cần một máy thử giống nhau, điều kiện (3) đã đủ. Vì sao không dùng Ansible cho việc <em>deploy ảnh mới hằng ngày</em> ngay từ đầu? Vì cuongthai.com tráo ảnh bằng script đã chạy ổn, và đổi quy trình đang chạy ổn mà không có lý do là một cách tạo sự cố mới (hai lần deploy chạy đua nhau tháng 7/2026 là bài học về chuyện đó). Chuyển dần: Ansible dựng và giữ <em>nền</em> của máy, script giữ việc tráo ảnh, cho tới khi bạn tin vào phía Ansible.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu mật khẩu vault bị lộ thì sao?</strong> Mọi giá trị trong <code>vault.yml</code> coi như lộ. Đổi mật khẩu vault (<code>ansible-vault rekey</code>) <em>không</em> đủ vì lịch sử git vẫn có bản mã hoá cũ mà kẻ có mật khẩu cũ giải mã được. Phải xoay chính các bí mật bên trong: mật khẩu CSDL, khoá ký, khoá R2, token GHCR.</li>
<li><strong>Nếu playbook chết giữa chừng ở role <code>labflow</code> thì sao?</strong> Máy ở trạng thái nửa vời nhưng mô tả bằng khai báo: chạy lại cùng lệnh, các task đã đúng được bỏ qua, phần còn thiếu được làm. Đây là lý do mỗi task phải idempotent, và vì sao task <code>backup-now</code> bị tách bằng thẻ.</li>
<li><strong>Nếu một trong nhiều máy không nhận đúng cấu hình thì sao?</strong> Với một máy thì chưa đáng sợ. Với nhiều máy, một máy lệch cấu hình là loại sự cố có thật: theo các bản tường thuật công khai về Knight Capital năm 2012, một máy chủ không nhận cùng bản triển khai với các máy còn lại, và bài chỉ giữ ý định tính đó, không số liệu. Chạy cùng một playbook cho mọi máy và kiểm drift định kỳ là cách thu hẹp khả năng ấy.</li>
<li><strong>Nếu LabFlow dùng Flyway và hai bản API khởi động cùng lúc thì sao?</strong> Bài này chạy một bản <code>api</code>. Nếu sau này bạn chạy hai bản (như bài 8.4 làm với hai bản Node), hãy đọc tài liệu Flyway/Liquibase về cách chúng khoá migration và thử trên máy ảo trước. Đây là chỗ mà Prisma (<code>migrate deploy</code> chạy như một bước riêng) và Spring (migration chạy khi khởi động) khác nhau trong cách nghĩ về thứ tự giữa ảnh mới và schema, đúng loại lệch pha đã gây lỗi 500 ngày 03/07/2026 ở cuongthai.com.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Playbook và role nằm trong repo, thay đổi qua pull request</strong>, có <code>ansible-lint</code> và <code>--syntax-check</code> chạy tự động, và thường có Molecule để thử role trên container (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">8.3</a>). Người review đọc <code>--check --diff</code> chứ không chỉ đọc mã.</li>
<li><strong>Chạy từ CI hoặc từ AWX/Ansible Automation Platform</strong>, có duyệt cho môi trường production, không từ laptop (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3</a>). Mật khẩu vault đi theo một bí mật CI hoặc một trình quản lý bí mật.</li>
<li><strong>Bí mật không nằm trong repo dưới dạng rõ.</strong> Vault, SOPS hoặc một secret manager của cloud, tuỳ khách hàng. Khoá có phạm vi hẹp, xoay định kỳ.</li>
<li><strong>Sao lưu có người sở hữu và có lịch khôi phục thử.</strong> Một bản sao lưu chưa từng khôi phục thường chưa được tính là "có".</li>
<li><strong>Ở dự án outsourcing (như FPT Software)</strong> tuần đầu của intern DevOps thường là <em>nhận lại</em> playbook người khác viết. Đừng chạy ngay. Việc đầu tiên: <code>ansible-inventory --graph</code> để xem máy nào thuộc nhóm nào, <code>--list-tasks</code> và <code>--list-tags</code> để biết nó làm gì, <code>--check --diff</code> với quyền thích hợp để xem máy thật lệch bao nhiêu, rồi tìm xem bí mật nằm ở đâu và ai giữ mật khẩu. Hỏi trước câu "chạy cái này lên production thì cái gì đổi?".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Idempotent trong Ansible nghĩa là gì? Cho một ví dụ trong việc dựng một máy chủ web."</strong></p>
<p>Mẫu: "Chạy playbook nhiều lần cho cùng một kết quả cuối, và lần sau không đổi gì nếu máy đã đúng. Ví dụ module <code>apt</code> với <code>state: present</code> chỉ cài khi chưa có; module <code>template</code> chỉ ghi và báo <code>changed</code> khi nội dung khác. Lần chạy thứ hai của cả playbook nên có <code>changed=0</code>." Đào sâu: <em>"Task nào không idempotent và em làm gì?"</em> Task <code>command</code>/<code>shell</code> chạy lại mỗi lần; em thêm <code>creates</code> hoặc <code>changed_when</code>, hoặc nếu có hiệu ứng phụ thật (như tạo bản sao lưu) thì đặt sau một thẻ chủ động. Lỗi hay gặp: nói "chạy lại không lỗi" (đó là chuyện khác).</p>
<p><strong>2. (Fresher → 1 năm) "Em lưu mật khẩu CSDL cho playbook ở đâu? Đưa vào repo có sao không?"</strong></p>
<p>Mẫu: "Đưa vào repo được nếu mã hoá bằng Ansible Vault; tệp biến chung chỉ giữ con trỏ như <code>postgres_password: &quot;{{ vault_postgres_password }}&quot;</code>. Mật khẩu vault giữ ngoài repo. Template ghi bí mật ra tệp quyền 0600 với <code>no_log</code> và <code>diff: false</code> để không lộ ra màn hình." Đào sâu: <em>"Mật khẩu vault bị lộ thì sao?"</em> Phải xoay chính các bí mật, vì lịch sử git có bản mã hoá cũ. Lỗi hay gặp: nghĩ rằng <code>rekey</code> là đủ, hoặc quên <code>no_log</code> rồi bí mật nằm trong log CI.</p>
<p><strong>3. (1–2 năm) "Làm sao em biết sao lưu CSDL thực sự dùng được?"</strong></p>
<p>Mẫu: "Em tách bằng chứng thành bốn mức: có lịch, script chạy xong và dump hợp lệ, bản sao nằm ở nơi khác đủ kích cỡ, và khôi phục được. Mức bốn là khôi phục bản mới nhất vào một CSDL dùng một lần và đếm dữ liệu, chạy định kỳ. Script phải thất bại to khi lỗi: <code>pipefail</code>, không có ống nuốt lỗi, ngưỡng kích thước, và có heartbeat để biết khi cron không chạy." Đào sâu: <em>"Vì sao dọn bản cũ phải sau khi chép bản mới?"</em> Để một chuỗi đêm hỏng không xoá nốt bản cuối cùng. Lỗi hay gặp: dừng ở "có file backup trên S3". GitLab 31/01/2017 là ví dụ kinh điển.</p>
<p><strong>4. (3+ năm) "Thiết kế cách chạy playbook cho 30 máy ở ba môi trường, có bí mật khác nhau, và rollback khi một lần chạy làm hỏng."</strong></p>
<p>Mẫu: "Inventory tách theo môi trường, mỗi môi trường có <code>group_vars</code> và vault riêng, mật khẩu vault khác nhau. Chạy qua CI hoặc AWX có duyệt cho production, dùng <code>serial</code> và <code>max_fail_percentage</code> để chạy cuốn chiếu và dừng khi một đợt hỏng. Role có phiên bản và có Molecule; ảnh và gói ghim phiên bản. Rollback của Ansible không phải 'hoàn tác' mà là chạy lại bản trước đó của chính repo, nên em giữ thay đổi nhỏ, thử ở staging, và những thứ không đảo ngược được (migration, xoá dữ liệu) ra khỏi playbook chung." Đào sâu: <em>"Máy chủ cấu hình bằng tay trước đây thì sao?"</em> Chạy <code>--check --diff</code> để xem drift trước, đưa dần vào role. Lỗi hay gặp: coi playbook là script và đòi 'undo'.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục <code>~/iac-lab/ansible122</code> với đúng cây ở mục "Cây repo", chép các tệp mã trong bài. Đặt <code>nginx_server_name</code> là một tên của bạn. Chưa cần máy ảo.</li>
<li>Chép hai script <code>01-yaml-va-lietke.mjs</code> và <code>02-hopdong.mjs</code> cùng <code>lib.mjs</code> (tìm trong <code>chay/iac-12-2-ansible/</code> của bài, hoặc viết lại theo mô tả), chạy cả hai. Ghi lại: số tệp YAML, số task, và danh sách chỗ phải điền.</li>
<li>Tự phá ba chỗ trên một <em>bản sao</em> của kho: xoá một khoá trong <code>vault.yml.example</code>, đổi <code>cron_file</code> thành tên có dấu chấm, đổi <code>"127.0.0.1:8080:8080"</code> thành <code>"8080:8080"</code>. Chạy <code>02-hopdong.mjs</code> và ghi luật nào bắt từng lỗi.</li>
<li>Chạy <code>node 03-sao-luu.mjs</code> (cần Node 22+, bash, rclone, port 20300 rảnh). Đổi <code>MIN_BYTES</code> trong bước tạo <code>backup.env</code> thành 4000 và chạy lại: tình huống nào từ "tốt" chuyển sang "hỏng", và vì sao?</li>
<li>Nếu có máy ảo: chạy chuỗi lệnh ở mục "Chạy trên máy ảo của bạn" tới bước 6 và đo thời gian từ bước 1 tới hết.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in <code>30 tệp</code> và <code>40</code> task; bước 3 cho ra ba luật bắt khác nhau (một luật biến chưa định nghĩa, một luật tên tệp cron, một luật cổng công khai); bước 4 cho thấy bản dump 3005 byte bị từ chối ngay ở ngưỡng và không có tệp mới trong bucket; và nếu làm bước 5, lần chạy thứ hai có <code>changed=0</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Role (vai/bộ việc dùng lại)</span><span class="v">Một thư mục gom tasks, biến, template, tệp cho một việc (cài Docker, đặt nginx) để nhiều playbook gọi lại.</span></div>
<div class="kv"><span class="k">Ansible Vault (két mã hoá của Ansible)</span><span class="v">Cách mã hoá tệp biến bằng một mật khẩu, để bí mật có thể nằm trong repo dưới dạng không đọc được.</span></div>
<div class="kv"><span class="k">Idempotent (chạy lại không đổi thêm)</span><span class="v">Chạy một task nhiều lần cho cùng kết quả cuối; lần sau báo <code>ok</code> thay vì <code>changed</code>.</span></div>
<div class="kv"><span class="k">Healthcheck (kiểm sức khoẻ)</span><span class="v">Lệnh Docker chạy định kỳ trong container để đánh dấu nó <code>healthy</code> hay không; <code>wait: true</code> đợi theo nó.</span></div>
<div class="kv"><span class="k">Actuator (bộ điểm cuối vận hành của Spring Boot)</span><span class="v">Các endpoint như <code>/actuator/health</code>; nên đặt ở cổng riêng và không công bố ra ngoài.</span></div>
<div class="kv"><span class="k">pg_dump / pg_restore</span><span class="v">Công cụ PostgreSQL xuất và nạp lại CSDL; định dạng <code>custom</code> đã nén và <code>pg_restore --list</code> đọc được mục lục.</span></div>
<div class="kv"><span class="k">pipefail (lỗi lan qua đường ống)</span><span class="v">Cờ bash để mã thoát của cả dòng <code>a | b</code> là lỗi nếu bất kỳ lệnh nào trong đó lỗi, không chỉ lệnh cuối.</span></div>
<div class="kv"><span class="k">Heartbeat / dead-man's switch (tín hiệu sống / công tắc người chết)</span><span class="v">Một URL được gọi sau mỗi lần thành công; vắng tín hiệu thì báo động, bắt được cả trường hợp cron không chạy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Terraform giao cái hộp, Ansible dọn đồ trong hộp; hai bên gặp nhau ở output thành inventory, và tên bucket đi một đường duy nhất.</li>
<li>Thứ tự role là thứ tự phụ thuộc, và <code>pre_tasks</code> kiểm bí mật trước khi chạm máy; <code>post_tasks</code> gọi một route qua cửa trước để "xong" nghĩa là "web trả lời".</li>
<li>Bí mật: tên trong repo, giá trị trong tệp Vault mã hoá, ghi ra tệp 0600 với <code>no_log</code>; token R2 và GHCR có phạm vi hẹp nhất có thể.</li>
<li>Spring Boot trong Compose cần thêm: <code>start_period</code> dài, trần bộ nhớ khớp với <code>MaxRAMPercentage</code>, Actuator ở cổng riêng không công bố, và healthcheck dùng TCP cho cả CSDL.</li>
<li>Sao lưu có bốn mức bằng chứng; script phải thất bại to (không ống nuốt lỗi, ngưỡng kích thước, <code>pg_restore --list</code>, so kích thước), dọn bản cũ <em>sau</em> khi bản mới an toàn, và chỉ khôi phục thử mới là bằng chứng cuối (role đặt lịch nó hằng tuần, với heartbeat riêng).</li>
<li>Ansible báo xanh nghĩa là "đã ghi", không phải "sẽ chạy": cron có dấu chấm trong tên bị bỏ qua lặng lẽ, nên mỗi lớp phải có một phép đo tương ứng.</li>
</ul>

<h3>📚 Đọc thêm</h3>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Ansible</span><span class="lc-sub">Mục module (cron, template, community.docker) và hướng dẫn playbook, role, thẻ <code>never</code>.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/vault_guide/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn Ansible Vault</span><span class="lc-sub">Mã hoá tệp và giá trị, nhiều mật khẩu vault, và cách dùng trong tự động hoá.</span></span>
</a>
<a class="link-card" href="https://ansible.readthedocs.io/projects/lint/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">ansible-lint</span><span class="lc-sub">Danh sách luật thật (no-changed-when, fqcn, yaml[octal-values], no-log-password) mà bản mô phỏng trong bài chỉ làm theo ý.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem sự cố CSDL 31/01/2017</span><span class="lc-sub">Bài học "sao lưu không chạy như tưởng" từ chính người trong cuộc.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/app-pgdump.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL: pg_dump</span><span class="lc-sub">Các định dạng dump (plain, custom, directory), cờ <code>--no-owner</code> và cách pg_restore đọc lại.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov: thông báo bảo mật 2021</span><span class="lc-sub">Vì sao tải một script rồi chạy bằng quyền cao là rủi ro chuỗi cung ứng.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.3 — Pipeline: plan/apply and playbook runs from GitHub Actions with approvals|||12.3 — Pipeline: plan/apply và chạy playbook từ GitHub Actions có duyệt",
      slug: "iac-12-3-ci",
      type: "LESSON",
      isFreePreview: true,
      description: "Ghép Terraform và Ansible vào một pipeline GitHub Actions: quét Checkov làm cổng, plan lại sau merge, hai cổng người duyệt, kiểm drift hằng đêm và nhật ký nối bằng mã băm cho mọi lần apply.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.3 · One pipeline for the whole system</span>
<h2>One pipeline takes Terraform and Ansible to production: scanned before merge, approved before it touches a real machine, checked for drift every night, and logged for every apply</h2>
<p class="lead">Lesson 12.1 built the box (server, DNS, buckets) and lesson 12.2 built what goes inside it (SSH hardening, Docker, nginx, LabFlow, backups). Both still run from your laptop. This lesson puts both into ONE GitHub Actions pipeline: a pull request is scanned and gets a plan, a merge triggers a fresh plan, two human approval gates stand in front of Terraform and Ansible, a drift check runs every night, and every apply leaves a log entry that cannot be quietly edited. When you finish, you can read, change and <em>defend</em> an IaC pipeline, the kind an intern DevOps meets in the first week.</p>
<p><strong>You need:</strong> the repo from lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-1-terraform">12.1</a> (two Terraform layers) and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2</a> (the Ansible repo); the individual pieces are in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1</a> (plan on PR, apply after merge), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a> (credentials in CI), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3</a> (Checkov) and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a> (drift). This lesson does not reteach each piece; it <em>assembles</em> them for a system with two tools. Node 22+ and git for the hands-on parts. <strong>Three kinds of content, marked at each spot:</strong> (1) really run on the authoring machine: Terraform 1.5.7 (with <code>terraform_data</code> and local modules), git, bash, jq, actionlint 1.7.12, shellcheck 0.11.0, js-yaml, and this lesson's Node scripts; (2) commands for you to type on GitHub and on your own VM (a real workflow run, Checkov, Ansible, Cloudflare): printed only, followed by a "Not run in this lesson" box; (3) <strong>simulations</strong> in Node whose output opens with a line <code>MÔ PHỎNG (không phải … thật)</code> ("SIMULATION, not the real tool"). The authoring machine has no Checkov and no Ansible, so there is no output line from either. Measurements come from macOS arm64, Node 26.8.1, a single run; yours will differ.</p>

<h3>From three handles to one pipeline</h3>
<p>Picture an airport. A passenger (your change) goes through <em>baggage screening</em> (static scanning), a <em>ticket check</em> (the plan: where you intend to go), and only then reaches the <em>boarding gate</em> where a staff member stands (the approver). After boarding, every flight goes into the airline's logbook. And every night someone walks past the parked planes to see whether anybody quietly changed something inside (the drift check). Today cuongthai.com has no airport: you carry your own suitcase and fly yourself.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Pull request</span><span class="lz-t">Scan + plan</span><span class="lz-d">fmt, validate, Checkov; plan only for the layers touched. Read-only token.</span></div>
<div class="lz-step"><span class="lz-k">2 · Merge</span><span class="lz-t">Plan again on main</span><span class="lz-d">One plan file per layer, with a hash. The PR's plan may be stale.</span></div>
<div class="lz-step"><span class="lz-k">3 · prod-infra gate</span><span class="lz-t">Human approver</span><span class="lz-d">Only after this do the Cloudflare WRITE token and the state write key open.</span></div>
<div class="lz-step"><span class="lz-k">4 · Apply</span><span class="lz-t">Exactly the approved file</span><span class="lz-d">Check the hash, then <code>terraform apply</code> the plan file, layer by layer.</span></div>
<div class="lz-step"><span class="lz-k">5 · prod-config gate</span><span class="lz-t">Ansible</span><span class="lz-d">Dry run, then the real run; the SSH key exists only inside this job.</span></div>
<div class="lz-step"><span class="lz-k">6 · Log</span><span class="lz-t">One entry per apply</span><span class="lz-d">A separate job with separate credentials, chained by hashes.</span></div>
</div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environment, and the HUMAN as a control</a>: an <code>environment</code> attaches reviewers to a job and holds that environment's secrets back until someone approves. In the same course, <a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">1.3 — schedule, and how late it REALLY runs</a> explains why a scheduled run can start off time. This lesson uses both as its base and does not reteach them. It asks the harder question: when the infrastructure has <em>two</em> tools, <em>two</em> kinds of secret and <em>several</em> layers, how do you arrange the pipeline so that nobody (including you when tired) can walk around it?</p></div>
<p>The table shows what is new here compared with lessons you have already read.</p>
<table><thead><tr><th>Topic</th><th>Taught in</th><th>What this lesson adds</th></tr></thead><tbody>
<tr><td>Plan on PR, apply after merge, concurrency lock</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1</a> (one Terraform folder)</td><td>Several ordered layers, plan only what was touched, and a second gate for Ansible</td></tr>
<tr><td>CI secrets, narrow tokens</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a></td><td>Four groups of secrets split by environment: plan, apply, machine configuration, audit</td></tr>
<tr><td>Checkov scanning</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3</a> (what a scanner is, how to read results)</td><td>Turning it into a <em>gate</em>: who can switch it off, and how to notice when someone does</td></tr>
<tr><td>Drift, periodic checks</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a> (one DNS folder)</td><td>Three exit codes, one issue per layer, and Ansible drift (the exit code of <code>--check</code> is not enough)</td></tr>
<tr><td>Apply log</td><td>no lesson yet</td><td>A hash-chained log entry, then deliberately breaking it to see what it catches and what it does <em>not</em></td></tr>
</tbody></table>

<h3>Step 0: inventory, how does cuongthai.com "deploy" today</h3>
<p>Before building a pipeline, ask: who does this job, and where has it already broken? The table uses only what the cuongthai.com operations log records.</p>
<table><thead><tr><th>Today</th><th>What happened</th><th>The pipeline element that answers it</th></tr></thead><tbody>
<tr><td>Deploy by a hand-run script from the home machine; GitHub Actions only runs lint and typecheck</td><td>03/07/2026: two deploy flows that started on push raced, the feed returned 500. 06/07/2026: another race while recreating the backend container</td><td><code>concurrency</code> with <code>cancel-in-progress: false</code> (never cancel the running one; but there is only one waiting slot, and an older waiting run is replaced by a newer one)</td></tr>
<tr><td>Secrets live in <code>/opt/…/.env</code> on the VPS</td><td>10/10/2026: a personal machine ran tests with the real R2 key, test junk landed in the production bucket</td><td>WRITE secrets exist only in an environment with approvers; PRs get a read-only token</td></tr>
<tr><td>The script pushed <code>HEAD</code> at push time</td><td>23/09/2026: 26 undeployed commits slipped onto GitHub</td><td>Each job works on exactly one commit (<code>GITHUB_SHA</code>) and exactly one plan file with a hash</td></tr>
<tr><td>Several sessions clicked "release" for the desktop app</td><td>19–20/08/2026: 11 version bumps in 4.5 hours, one version never published</td><td>A log: who, when, which commit, what result, so nobody has to guess who clicked</td></tr>
<tr><td>Hand edits on the server (nginx, sshd drop-in)</td><td>A file written with <code>mv</code> changed its inode so the container kept the old one; the <code>70-…</code> drop-in lost to <code>50-cloud-init</code>: "written" did not mean "in effect"</td><td>The nightly <em>Ansible</em> check (<code>--check</code>, which catches only part of it) and tasks that verify the <em>effective value</em> in the role (<code>sshd -T</code>, lesson 12.2). Terraform's plan cannot see these files</td></tr>
</tbody></table>

<h3>The repo tree and the three workflows</h3>
<p>This lesson adds three things to the repo of 12.1 and 12.2: three workflow files, a <code>ci/</code> folder of small scripts (each does exactly one job and runs on a laptop the same as on a runner), and a <code>CODEOWNERS</code> file. One small but important rule: backend files must be named <em>like the layer</em> (<code>backend/10-network.hcl</code>), because the scripts build the path from the layer name. While writing this lesson I named the file <code>network.hcl</code> as in 12.1 and the layer-selection script silently returned an empty list; only running it showed that. You will see the spot again in the next section.</p>
<pre><code class="language-text">.github/
  CODEOWNERS               who must review changes to the pipeline
  workflows/
    pr.yml                 pull request: scan + plan
    apply.yml              after merge: plan, approve, apply, Ansible, log
    drift.yml              every night: Terraform and Ansible
backend/
  10-network.hcl           file name = layer name
  20-data.hcl
ci/
  tang-bi-anh-huong.sh     which layers does this change touch?
  drift-tang.sh            check one layer, exit 0/2/1
  nhat-ky.mjs              write one log entry
  nhat-ky-kiem.mjs         verify the whole log chain
  kiem-pipeline.mjs        who guards the guard? (checks the workflows themselves)
  requirements-ci.txt      ansible-core and checkov, version-pinned
live/prod/10-network, 20-data   (from lesson 12.1)
modules/server, dns             (from lesson 12.1)
ansible/                        (from lesson 12.2)</code></pre>

<h3>Choosing the work: plan only the layers that were touched</h3>
<p>The repo has two Terraform layers and one Ansible tree. Changing one line of the data bucket and planning the whole DNS layer is slow, noisy and needs extra tokens. Changing the <code>dns</code> module and planning only the data layer <em>misses</em> the change. The script below asks git which files changed and answers three questions: which Terraform layers are touched (including indirectly through a shared module), is Ansible touched, is the pipeline itself touched. Layers print in name order, so <code>10-network</code> always comes before <code>20-data</code>, which is the apply order.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Print which parts of the repo a change touches, as one line of JSON.
# Usage: ci/tang-bi-anh-huong.sh &lt;base-ref|all&gt; &lt;head-ref&gt;
set -euo pipefail

base="&#36;{1:?base ref}"
head="&#36;{2:?head ref}"
if [ "$base" = "all" ]; then
  changed="$(git ls-tree -r --name-only "$head")"
else
  changed="$(git diff --name-only "$base...$head")"
fi

layers=()
# Directories sort in apply order: 10-network before 20-data
while IFS= read -r layer; do
  name="$(basename "$layer")"
  hit=0
  while IFS= read -r path; do
    [ -z "$path" ] &amp;&amp; continue
    case "$path" in
      "$layer"/*) hit=1 ;;
      "backend/$name.hcl") hit=1 ;;
      modules/*)
        mod="$(echo "$path" | cut -d/ -f2)"
        if grep -qs "modules/$mod&#92;"" "$layer"/*.tf; then hit=1; fi
        ;;
    esac
  done &lt;&lt;&lt; "$changed"
  if [ "$hit" -eq 1 ]; then layers+=("$layer"); fi
done &lt; &lt;(find live -mindepth 2 -maxdepth 2 -type d | sort)

ansible=false
pipeline=false
if grep -q '^ansible/' &lt;&lt;&lt; "$changed"; then ansible=true; fi
if grep -qE '^(&#92;.github|ci)/' &lt;&lt;&lt; "$changed"; then pipeline=true; fi

printf '%s&#92;n' "&#36;{layers[@]+"&#36;{layers[@]}"}" | jq -R -s -c &#92;
  --argjson ansible "$ansible" --argjson pipeline "$pipeline" &#92;
  '{terraform: (split("&#92;n") | map(select(length &gt; 0))), ansible: $ansible, pipeline: $pipeline}'</code></pre>
<p>Run for real on a temporary git repo (a copy of the repo), one different change each time:</p>
<div class="out"># sửa tầng dữ liệu
$ ci/tang-bi-anh-huong.sh main thu-1
{"terraform":["live/prod/20-data"],"ansible":false,"pipeline":false}
…
# sửa module dns (chỉ tầng 10 dùng)
$ ci/tang-bi-anh-huong.sh main thu-2
{"terraform":["live/prod/10-network"],"ansible":false,"pipeline":false}
…
# sửa module server
$ ci/tang-bi-anh-huong.sh main thu-3
{"terraform":["live/prod/10-network"],"ansible":false,"pipeline":false}
…
# sửa tệp backend của tầng 20
$ ci/tang-bi-anh-huong.sh main thu-4
{"terraform":["live/prod/20-data"],"ansible":false,"pipeline":false}
…
# sửa role nginx của Ansible
$ ci/tang-bi-anh-huong.sh main thu-5
{"terraform":[],"ansible":true,"pipeline":false}
…
# sửa workflow
$ ci/tang-bi-anh-huong.sh main thu-6
{"terraform":[],"ansible":false,"pipeline":true}
…
# sửa cả hai tầng Terraform
$ ci/tang-bi-anh-huong.sh main thu-7
{"terraform":["live/prod/10-network","live/prod/20-data"],"ansible":false,"pipeline":false}
…
# chỉ thêm một tệp ghi chú
$ ci/tang-bi-anh-huong.sh main thu-8
{"terraform":[],"ansible":false,"pipeline":false}</div>
<p>Reading the result: changing <code>modules/dns</code> pulls in only layer 10, because only that layer calls the module. Changing a workflow touches no infrastructure but raises the <code>pipeline</code> flag. A notes file touches nothing. On my own first run, the "change the backend file of layer 20" case returned <code>[]</code>, because the file was still called <code>data.hcl</code> rather than <code>20-data.hcl</code>. A gate that silently skips is the most dangerous kind of pipeline bug, so always try the cases that "should have been caught".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using the trigger's <code>paths:</code> filter instead of a <code>scope</code> job.</strong> When a workflow is skipped by a path filter, the branch's required checks may never report and the PR hangs at "pending" (GitHub's troubleshooting page for required status checks describes this behavior; read that page again). This lesson's way: the workflow <em>always runs</em>, the <code>scope</code> job decides which jobs do work, and a skipped job counts as passed. The price: you must test the layer-selection script yourself, as in the table above.</p></div>

<h3>Pull request: three guards in parallel</h3>
<p>The <code>pr.yml</code> workflow has five jobs. <code>scope</code> is above. <code>checkov</code> always runs, independent of <code>scope</code>, because a misconfiguration in another layer is still a misconfiguration. <code>plan</code> runs as a matrix (one run per touched layer) and holds only a read-only token. <code>ansible-static</code> only checks syntax and touches no machine. <code>gate</code> (check name <code>pr-gate</code>) waits for the other four and is the only one branch protection needs to require; the reason is in the "merge gate" part just below.</p>
<pre><code class="language-yaml">…
  plan:
    needs: scope
    if: needs.scope.outputs.layers != '[]'
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    strategy:
      fail-fast: false
      matrix:
        include: &#36;{{ fromJSON(needs.scope.outputs.layers) }}
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_READ_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_READ_SECRET }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - run: terraform -chdir="&#36;{{ matrix.layer }}" init -input=false -backend-config="&#36;{{ github.workspace }}/backend/&#36;{{ matrix.name }}.hcl"
      - run: terraform -chdir="&#36;{{ matrix.layer }}" validate
      - name: Plan, read-only - no lock, nothing is written
        run: |
          {
            echo "### Plan for &#36;{{ matrix.layer }}"
            echo '&#96;&#96;&#96;'
            terraform -chdir="&#36;{{ matrix.layer }}" plan -input=false -no-color -lock=false
            echo '&#96;&#96;&#96;'
          } &gt;&gt; "$GITHUB_STEP_SUMMARY"
…
  # The one check to require in branch protection. A job skipped on purpose counts
  # as passed; a failed or cancelled one does not.
  gate:
    name: pr-gate
    needs: [scope, checkov, plan, ansible-static]
    if: always()
    runs-on: ubuntu-24.04
    timeout-minutes: 2
    steps:
      - name: Fail if any needed job failed or was cancelled
        env:
          RESULTS: &#36;{{ toJSON(needs.*.result) }}
        run: |
          echo "$RESULTS"
          jq -e 'all(. != "failure" and . != "cancelled")' &lt;&lt;&lt; "$RESULTS"</code></pre>
<p>Two details deserve attention. First, <code>plan</code> uses <code>-lock=false</code>: the Terraform documentation says this flag is "dangerous if others might concurrently run commands against the same workspace", but a PR plan only <em>reads</em> state so it does not need the lock, and there are two reasons not to let it take one. One: the lock is held only while the plan command runs, not for as long as the PR stays open; but when several PRs get pushes, several plans run in parallel, fight over the lock with each other and with the real apply, and slow or block each other (lesson 11.1 explains this in depth). Two: an S3/R2 backend locks by <em>writing a lock object</em> (<code>use_lockfile</code>), and the PR token is read-only so it cannot write that object; asking for the lock turns the plan red with a permission error. The price of <code>-lock=false</code>: if an apply is halfway through, the plan may read a half-finished state, so a PR plan is for information only; what gets applied is the plan file made again after the merge. Second, the plan goes into the <em>run summary</em> (<code>GITHUB_STEP_SUMMARY</code>) instead of a PR comment; the "sticky comment" technique is already in 11.1.</p>
<h4>The merge gate: <code>required status checks</code> and branch protection</h4>
<p>A red job stops nobody unless the <code>main</code> branch requires it. The real gate lives in the <em>repository settings</em>, not in the workflow file: Settings → Branches (or Rulesets) → the rule for <code>main</code>. Do it in this order:</p>
<ol>
<li>Turn on "Require a pull request before merging", "Require review from Code Owners" and "Require status checks to pass before merging"; also turn on "Do not allow bypassing the above settings" (otherwise administrators can walk around it by default).</li>
<li>Pick checks by <em>job name</em>. The search box only suggests checks that have already run in the repo; GitHub's documentation says a required check must have "completed successfully in the chosen repository during the past seven days". So open a trial PR to let the workflow run at least once <em>before</em> you set the rule, or the check will not show in the list.</li>
<li>Require only <code>checkov</code> and <code>pr-gate</code>. The <code>pr-gate</code> job (at the end of <code>pr.yml</code>) <em>waits</em> for <code>scope</code>, <code>checkov</code>, <code>plan</code> and <code>ansible-static</code> and goes red if any of them is red or cancelled, so the other four checks are covered by one gate.</li>
<li>Do not require <code>plan</code> by name. A matrix job produces <em>one check per layer</em>, with the matrix values in the name (GitHub's documentation does not give the naming syntax, so the lesson does not copy one: open the Checks tab of a real PR and read it). Which layers are touched changes from PR to PR, so there is no fixed name to require; and when no layer is touched, <code>plan</code> is skipped and there is no check to wait for.</li>
<li>Remember the easy-to-forget fact: <strong>a job skipped by an <code>if</code> condition reports "Success" and counts as passed</strong> (GitHub's documentation: "A job that is skipped will report its status as Success. It will not prevent a pull request from merging, even if it is a required check"). If <code>scope</code> dies, <code>plan</code> is skipped and looks "green"; <code>pr-gate</code> has <code>if: always()</code> so it still runs, sees <code>scope</code> red, and goes red too. That is exactly why a final guard job is needed.</li>
<li>Job names must be <em>unique across workflows</em> (GitHub's documentation: the same name in several workflows can make check results ambiguous and block PRs). Both <code>pr.yml</code> and <code>apply.yml</code> have jobs called <code>scope</code> and <code>plan</code>; one more reason to require only <code>checkov</code> and <code>pr-gate</code>, names that exist only in <code>pr.yml</code>.</li>
</ol>
<table><thead><tr><th>Check</th><th>Required?</th><th>Why</th></tr></thead><tbody>
<tr><td><code>pr-gate</code></td><td>Yes</td><td>Rolls up four jobs; always runs (<code>always()</code>) so it never "disappears"</td></tr>
<tr><td><code>checkov</code></td><td>Yes</td><td>Fixed name, exists only in <code>pr.yml</code>; does not depend on <code>scope</code></td></tr>
<tr><td><code>scope</code></td><td>No (via <code>pr-gate</code>)</td><td>Same name as a job in <code>apply.yml</code></td></tr>
<tr><td><code>plan</code> (matrix)</td><td>No (via <code>pr-gate</code>)</td><td>The name changes per layer; skipped counts as passed</td></tr>
<tr><td><code>ansible-static</code></td><td>No (via <code>pr-gate</code>)</td><td>May be skipped when the PR does not touch <code>ansible/</code></td></tr>
</tbody></table>
<p>The code block above shows the <code>plan</code> job and the <code>pr-gate</code> job of <code>pr.yml</code> (full text in the section "Full code to copy"). Do not replace <code>pr-gate</code> with a <code>paths:</code> filter on the trigger: GitHub's documentation says that when a workflow is skipped by a filter its checks stay "Pending" and block merging, and advises against requiring workflows that can be skipped.</p>

<h3>Checkov blocks bad configuration: turning a scanner into a gate</h3>
<p>In lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3</a> Checkov is the inspector reading blueprints. Here it is a <em>gate</em>: when a check fails, the command exits non-zero, the job turns red, and the protected branch refuses the merge. The Checkov CLI documentation says <code>--soft-fail</code> makes the command "always return a 0 exit code", so the command line in <code>pr.yml</code> deliberately omits it, and the job has no <code>continue-on-error</code>. <code>-d</code> picks the directory, <code>--framework terraform</code> picks the file type, <code>--compact</code> and <code>--quiet</code> shorten the output (all in the documentation).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Checkov) — on your machine you should see:</strong> <code>pip install checkov==3.4.14</code> then <code>checkov -d . --framework terraform --compact --quiet</code> in the repo; the result is a list of failed checks (if any) and a non-zero exit code when something failed. Done when: <code>echo $?</code> prints a non-zero number after you deliberately open a port to the whole world in a trial <code>.tf</code> file, and prints 0 after you fix it. This lesson does not claim which Cloudflare resources Checkov has rules for: read the policy index on the official site. To scan a plan instead of code, the Checkov documentation describes <code>terraform show -json</code> followed by <code>checkov -f tfplan.json</code>, with a warning to do it in a secure pipeline because a plan can contain secrets.</p></div>
<p>A gate is only worth something if nobody can switch it off. And anyone can, in a very natural way: <strong>edit the workflow file itself inside the PR</strong>. For the <code>pull_request</code> event, GitHub's documentation says the run is on the PR's <em>merge commit</em> into the target branch, which contains the PR's changes. Add one line <code>continue-on-error: true</code> or <code>--soft-fail</code> and the gate becomes decoration, and if the reviewer only looks at the <code>.tf</code> files nobody sees it.</p>
<p>Three layers of defense, together:</p>
<ul>
<li><strong>People</strong>: a <code>CODEOWNERS</code> file forces someone from the infrastructure group to review changes to <code>.github/</code>, <code>ci/</code>, <code>live/</code>. GitHub's documentation: turn on "Require review from Code Owners" in branch protection and any PR touching owned code needs that owner's approval. Note that by default repository admins are <em>not</em> bound by branch protection rules unless you enable "Do not allow bypassing the above settings".</li>
<li><strong>Machine</strong>: a script reads the workflows themselves and checks the rules reviewers forget. This lesson ships <code>ci/kiem-pipeline.mjs</code> (a simulation with hand-written rules, not a named tool). It can run inside <code>pr.yml</code> or as a pre-commit hook.</li>
<li><strong>Structure</strong>: separate <em>the right to run</em> from <em>the right to change the rules of running</em>, for example with workflows required at organization level; that feature depends on plan and configuration, so check GitHub's rulesets page rather than trusting my memory.</li>
</ul>
<p>Run the check script for real on the repo's three workflows, then <em>break</em> one thing at a time on copies to see whether a rule catches it:</p>
<div class="out">MÔ PHỎNG (không phải actionlint hay Checkov thật) — luật tự viết theo tài liệu GitHub Actions: environment, permissions, concurrency, secure use

== A. ba workflow thật của kho: 0 FAIL, 9 cảnh báo ==

== B. phá từng chỗ trên bản sao: luật có bắt không? ==
m1 (thêm continue-on-error: true vào job checkov): BẮT ĐƯỢC
    no-bypass: job has continue-on-error: a red job no longer stops anything
m2 (thêm --soft-fail vào lệnh checkov): BẮT ĐƯỢC
    no-bypass: --soft-fail makes the scanner always exit 0
m3 (xoá hẳn bước checkov): BẮT ĐƯỢC
    checkov: pr.yml no longer runs checkov
m4 (bỏ environment khỏi job apply-infra): BẮT ĐƯỢC
    gate: a real apply/playbook run with no environment: nobody has to approve it
m5 (apply không qua tệp plan): BẮT ĐƯỢC
    plan-file: terraform apply without a saved plan file: it plans again and applies what it finds
m6 (đổi cancel-in-progress sang true): BẮT ĐƯỢC
    concurrency: cancel-in-progress is not false: a new push can kill an apply halfway
m7 (đổi pull_request thành pull_request_target): BẮT ĐƯỢC
    trigger: pull_request_target runs with secrets on code from the PR
m8 (job plan trên PR đọc token GHI của Cloudflare): BẮT ĐƯỢC
    pr-secrets: a pull_request job reads secrets.CLOUDFLARE_APPLY_TOKEN, which is not read-only
m9 (ghim action vào nhánh main): BẮT ĐƯỢC
    pin: actions/checkout@main follows a moving branch
m10 (xoá khối permissions): BẮT ĐƯỢC
    permissions: no top-level permissions: the token gets the default scope</div>
<p>Two things to take away. First, all ten breakages are caught, but the first draft of the <code>plan-file</code> rule let case m5 through (<code>apply</code> without a plan file) because it looked for the word <code>tfplan</code> in the <em>whole step</em> instead of on the <em>apply line itself</em>. I changed the rule to check line by line before copying the output above. A checker that has never been tested with a deliberate breakage is not yet trustworthy. Second, the pinning warnings: actions pinned by major tag (<code>@v4</code>, <code>@v5</code>) are still there. A serious setup pins by full commit SHA; that is the lesson of the tj-actions incident in the attacker section below.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading "Checkov is green" as "it is safe".</strong> Checkov reads <em>code</em>, not the running machine. It does not know who just opened a port by hand (that is the drift check's job), whether the sshd file is really in effect (that is the verification tasks in Ansible), and a rule silenced with <code>skip</code> is still a silenced rule. Every exception needs a written reason (lesson 10.3) and a reviewer, exactly like the <code>CODEOWNERS</code> above.</p></div>

<h3>After merge: plan again, one file per layer, two gates</h3>
<p>Why plan again after merge when the PR already has a plan? Because between opening the PR and merging it, two other PRs may have merged and applied. The PR's plan may be <em>stale</em>. On <code>main</code>, <code>apply.yml</code> runs a <code>plan</code> job with a read-only token and <code>-lock=false</code> (same reason as the PR plan: a read-only token cannot write the backend's lock object, so asking for the lock turns the plan red; ordering is the job of <code>concurrency</code> and the lock at the apply step, and Terraform refuses to apply a plan file if the state changed after the plan), saves each layer as a <code>.tfplan</code> file, computes a SHA-256 hash of each, packs the hashes into one output (<code>manifest</code>) and writes the readable plan into the run summary. The approver reads <em>exactly that</em> before clicking.</p>
<pre><code class="language-yaml">…
      - id: plan
        run: |
          mkdir plans
          manifest='{}'
          has_changes=false
          for layer in $(jq -r '.[]' &lt;&lt;&lt; "$LAYERS"); do
            name="$(basename "$layer")"
            terraform -chdir="$layer" init -input=false -backend-config="$GITHUB_WORKSPACE/backend/$name.hcl"
            set +e
            terraform -chdir="$layer" plan -input=false -no-color -lock=false -detailed-exitcode -out="$GITHUB_WORKSPACE/plans/$name.tfplan"
            code=$?
            set -e
            if [ "$code" -eq 1 ]; then exit 1; fi
            if [ "$code" -eq 2 ]; then has_changes=true; fi
            terraform -chdir="$layer" show -json "$GITHUB_WORKSPACE/plans/$name.tfplan" &gt; "plans/$name.json"
            sum="$(sha256sum "plans/$name.tfplan" | cut -d' ' -f1)"
            manifest="$(jq -c --arg k "$layer" --arg v "$sum" '. + {($k): $v}' &lt;&lt;&lt; "$manifest")"
            {
              echo "### $layer (exit $code)"
              echo '&#96;&#96;&#96;'
              terraform -chdir="$layer" show -no-color "$GITHUB_WORKSPACE/plans/$name.tfplan"
              echo '&#96;&#96;&#96;'
            } &gt;&gt; "$GITHUB_STEP_SUMMARY"
          done
          echo "manifest=$manifest" &gt;&gt; "$GITHUB_OUTPUT"
          echo "has_changes=$has_changes" &gt;&gt; "$GITHUB_OUTPUT"
…</code></pre>
<p>The <code>apply-infra</code> job carries <code>environment: prod-infra</code>: GitHub holds the job until a reviewer clicks, and only then hands over the environment's secrets (the Cloudflare write token, the state write key). GitHub's documentation: up to 6 people or teams can be reviewers, only <em>one</em> of them has to approve; the "Prevent self-review" option stops the person who triggered the run from approving it; administrators can bypass the gate by default unless you turn off "Allow administrators to bypass configured protection rules". Mind the plan: on Free, Pro and Team, the documentation says required reviewers are available only for <em>public</em> repositories; private ones need Enterprise. On a private repository with the other plans the job does not stop for anyone, so check your plan before relying on this gate.</p>
<pre><code class="language-yaml">…
      - uses: actions/download-artifact@v4
        with:
          name: plans
          path: plans
      - name: Apply the layers in order, each exactly as planned
        run: |
          mkdir results
          # Layers come sorted: 10-network before 20-data
          for layer in $(jq -r '.[]' &lt;&lt;&lt; "$LAYERS"); do
            name="$(basename "$layer")"
            echo "failure" &gt; "results/$name"
            expected="$(jq -r --arg k "$layer" '.[$k]' &lt;&lt;&lt; "$MANIFEST")"
            echo "$expected  plans/$name.tfplan" | sha256sum --check
            terraform -chdir="$layer" init -input=false -backend-config="$GITHUB_WORKSPACE/backend/$name.hcl"
            terraform -chdir="$layer" apply -input=false -lock-timeout=5m "$GITHUB_WORKSPACE/plans/$name.tfplan"
            echo "success" &gt; "results/$name"
          done
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: apply-results
          path: results/
          retention-days: 1
…</code></pre>
<p>The loop does three things for each layer, in order: check the hash (if the plan file was changed or damaged, stop), <code>init</code>, then <code>apply</code> the <em>plan file</em>, not a bare <code>apply</code>. The file <code>results/&lt;layer&gt;</code> is written "failure" <em>before</em> the apply and changed to "success" <em>after</em>: if layer 20 dies halfway, layer 10 is still recorded as done and layer 20 stays at "failure". Here are the plan and apply steps run for real on a copy of the repo (the authoring machine is Terraform 1.5.7 with <code>terraform_data</code>; the workflow pins 1.17.3, the current version per checkpoint-api.hashicorp.com on 08/12/2026):</p>
<div class="out"># 1. job plan: mỗi tầng một tệp plan, một mã băm
live/prod/10-network: plan exit 2 (2 = có thay đổi), sha256 c137e26b4d822956…
live/prod/20-data: plan exit 2 (2 = có thay đổi), sha256 3ec3e1325d060f44…

# 2. job apply-infra: kiểm băm, rồi apply ĐÚNG tệp plan
live/prod/10-network: băm khớp
Apply complete! Resources: 7 added, 0 changed, 0 destroyed.
live/prod/20-data: băm khớp
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
…</div>
<h4>The <code>concurrency</code> queue: one running, one waiting, and an older waiting run is replaced</h4>
<p>The two lines <code>group: iac-prod</code> and <code>cancel-in-progress: false</code> are often read as "queue as many runs as you like". They are not. Per GitHub's documentation: a group has at most <em>one</em> running run and (by default) at most <em>one</em> <code>pending</code> run; when a new run arrives, the older pending run is cancelled and the new one takes its place. <code>cancel-in-progress: false</code> only means the run that is <em>already running</em> is not cancelled; it does not keep the waiting ones.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Run 1</span><span class="lz-t">Running</span><span class="lz-d">Applied green up to commit A. The next run must wait for it.</span></div>
<div class="lz-step"><span class="lz-k">Run 2</span><span class="lz-t">Takes the waiting slot</span><span class="lz-d">Merge of commit B, touches <code>10-network</code>. Status: pending.</span></div>
<div class="lz-step"><span class="lz-k">Run 3</span><span class="lz-t">Takes its place</span><span class="lz-d">Merge of commit C, touches only <code>20-data</code>. Run 2 is cancelled without having run for a minute.</span></div>
<div class="lz-step"><span class="lz-k">Run 3</span><span class="lz-t">Runs</span><span class="lz-d">If <code>scope</code> compares with <code>github.event.before</code> (that is B), it sees only <code>20-data</code>. Nobody ever planned B's change.</span></div>
</div>
<p>Rebuilt with real git: three commits, then ask the script to choose layers with two different comparison bases:</p>
<div class="out"># commit: run 1 xanh, run 2 bị huỷ khi đang chờ, run 3 chạy
  run1=7c35de4 run2=2e20da2 run3=e478657

# CÁCH CŨ: so với github.event.before của run 3 (chính là run 2)
$ ci/tang-bi-anh-huong.sh 2e20da2 e478657
{"terraform":["live/prod/20-data"],"ansible":false,"pipeline":false}

# CÁCH ĐÚNG: so với commit của lượt xanh gần nhất (run 1)
$ ci/tang-bi-anh-huong.sh 7c35de4 e478657
{"terraform":["live/prod/10-network","live/prod/20-data"],"ansible":false,"pipeline":false}

# KHÔNG tìm được lượt xanh nào: coi mọi tầng là bị đụng
$ ci/tang-bi-anh-huong.sh all e478657
{"terraform":["live/prod/10-network","live/prod/20-data"],"ansible":true,"pipeline":true}
…</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — comparing with <code>github.event.before</code> when there is only one waiting slot.</strong> Run 3's push event records <code>before</code> as commit B, as if B had been handled. But run 2 was replaced before it ran, so the layer-10 change is never planned, let alone applied; the pipeline stays green and nobody notices. The cure: <code>scope</code> compares with <em>the commit of the last green run of this same workflow</em>, taken from GitHub's API (block below); if none can be found, every layer counts as touched. A cancelled, rejected or red run is not "green", so its work is automatically carried by the next run. A simpler option is to plan <em>every</em> layer after each merge (a few extra minutes; a read-only plan costs nothing else). And the nightly check is the last net: the nightly plan sees code that the real world lacks, Ansible's <code>--check</code> sees a non-zero <code>changed</code>, but that is detection up to a day late, not prevention.</p></div>
<pre><code class="language-yaml">…
      - id: scope
        env:
          GH_TOKEN: &#36;{{ github.token }}
        run: |
          # Base = head commit of the last run of this workflow that finished green.
          last="$(gh api "repos/$GITHUB_REPOSITORY/actions/workflows/apply.yml/runs?branch=main&amp;status=success&amp;per_page=1" --jq '.workflow_runs[0].head_sha // empty')"
          if [ -z "$last" ] || ! git cat-file -e "$last^{commit}" 2&gt;/dev/null; then
            echo "No usable green run found: every layer counts as touched"
            last=all
          fi
          result="$(ci/tang-bi-anh-huong.sh "$last" "$GITHUB_SHA")"
          echo "$result"
          echo "layers=$(jq -c '.terraform' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"
          echo "ansible=$(jq -r '.ansible' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"
…</code></pre>
<p>Why two environments (<code>prod-infra</code> and <code>prod-config</code>) instead of one? Because they hold <em>different secrets</em>. The Terraform job needs the Cloudflare write token and the state write key; it does not need the SSH key to the machine. The Ansible job needs the SSH key and the Vault password; it does not need to write DNS. If one job held everything, a malicious line in any step could reach everything. The price is two clicks: acceptable for small infrastructure, and the reason many teams merge them when they trust each other. The pipeline's secret table:</p>
<table><thead><tr><th>Environment</th><th>Who approves</th><th>Secrets it opens</th><th>What it can do</th></tr></thead><tbody>
<tr><td>(none, runs on PRs and in the plan job)</td><td>nobody</td><td>Read-only Cloudflare token, state read key</td><td>plan with <code>-lock=false</code>: takes no lock, writes nothing</td></tr>
<tr><td><code>prod-infra</code></td><td>Terraform approvers</td><td>Cloudflare write token, state write key</td><td>apply a plan file (takes the state lock by writing the lock object)</td></tr>
<tr><td><code>prod-config</code></td><td>server approvers</td><td>Deploy SSH key, Vault password</td><td>run the playbook</td></tr>
<tr><td><code>prod-audit</code></td><td>not needed (main branch only)</td><td>Write key for the log bucket</td><td>add a log entry</td></tr>
<tr><td><code>prod-drift</code></td><td>nobody (scheduled)</td><td>A <em>separate</em> SSH key for the nightly check</td><td>Ansible dry run</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — the hash sits in the same safe as the file it hashes.</strong> If the hash is stored in the same artifact as the plan file, whoever can edit the artifact edits both. So the hash travels through a <em>job output</em> (<code>needs.plan.outputs.manifest</code>), a different channel from the artifact. It stops mistakes and simple forgery; it does not stop someone with enough rights to edit the workflow itself, which is why the "who guards the guard" section above exists. Lesson 11.1 explains why "apply exactly the approved plan" needs three facts you can see with your own eyes.</p></div>

<h3>Ansible in the pipeline: there is no plan file</h3>
<p>This is the biggest difference between the two tools once they enter CI. Terraform gives you a <em>contract</em>: the plan file says what will happen and apply does exactly that. Ansible has no such file. The closest thing is check mode (<code>--check</code>) with <code>--diff</code>, and the Ansible documentation itself says "Check mode is just a simulation". Modules that do not support check mode "report nothing and do nothing", and tasks with conditionals based on earlier results (<code>register</code> variables) produce no output. So an Ansible dry run is an <em>estimate</em>, not a contract.</p>
<table><thead><tr><th></th><th>Terraform</th><th>Ansible</th></tr></thead><tbody>
<tr><td>What the approver reads</td><td>The plan file: exactly what will be done</td><td>The code diff + <code>--check --diff</code> output, best effort</td></tr>
<tr><td>What gets locked</td><td>A plan file with a hash, apply exactly that file</td><td>Only the commit; at run time it re-reads the machine's state</td></tr>
<tr><td>Typical failure</td><td>A stale plan (handled by planning again after merge)</td><td>Tasks that depend on earlier results do not appear in the dry run</td></tr>
<tr><td>So the approver should</td><td>Read every <code>+ ~ -</code> line and count</td><td>Read the code diff, treat the dry run as a smoke test, and let the final verification tasks of the playbook (lesson 12.2) be the evidence</td></tr>
</tbody></table>
<p>The <code>apply-config</code> job does four things in order: install (pin <code>ansible-core==2.22.1</code> in <code>ci/requirements-ci.txt</code>, as in the earlier Ansible lessons), place the SSH key, the known_hosts file and the Vault password with <code>umask 077</code>, run the dry run into the summary, then run for real. The last step always deletes the key (<code>if: always()</code>), even when the job fails.</p>
<pre><code class="language-yaml">…
      - name: Put the key, the pinned host key and the Vault password in place
        env:
          SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: &#36;{{ vars.SERVER_KNOWN_HOSTS }}
          VAULT_PASS: &#36;{{ secrets.ANSIBLE_VAULT_PASSWORD }}
        run: |
          umask 077
          mkdir -p ~/.ssh
          printf '%s&#92;n' "$SSH_KEY" &gt; ~/.ssh/id_deploy
          printf '%s&#92;n' "$KNOWN_HOSTS" &gt; ~/.ssh/known_hosts
          printf '%s&#92;n' "$VAULT_PASS" &gt; ~/.labflow-vault-pass
      - name: Dry run first, shown in the run summary
        working-directory: ansible
        env:
          ANSIBLE_HOST_KEY_CHECKING: "true"
        run: |
          export ANSIBLE_PRIVATE_KEY_FILE="$HOME/.ssh/id_deploy"
          {
            echo '### ansible-playbook --check --diff'
            echo '&#96;&#96;&#96;'
            ansible-playbook site.yml --check --diff -e "labflow_image_tag=$LABFLOW_IMAGE_TAG"
            echo '&#96;&#96;&#96;'
          } &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - name: The real run
        working-directory: ansible
        env:
          ANSIBLE_HOST_KEY_CHECKING: "true"
        run: |
          export ANSIBLE_PRIVATE_KEY_FILE="$HOME/.ssh/id_deploy"
          ansible-playbook site.yml --diff -e "labflow_image_tag=$LABFLOW_IMAGE_TAG"
      - name: Remove the key and the password
        if: always()
        run: rm -f ~/.ssh/id_deploy ~/.labflow-vault-pass
…</code></pre>
<p><code>LABFLOW_IMAGE_TAG</code> is a repository <em>variable</em> (Settings → Variables) holding the commit hash of the running image; the <code>labflow</code> role of lesson 12.2 requires it, and without it the playbook stops at once. One more limit: on a <em>blank</em> server, <code>--check</code> reports false errors (lesson 12.2) and blocks the real run too, so for the first build (or after replacing the server) run the playbook by hand as in lesson 12.2 and update <code>SERVER_KNOWN_HOSTS</code>, then hand over to the pipeline.</p>
<p>Two security details. One: <code>known_hosts</code> comes from a repository <em>variable</em> (the server host-key fingerprint you pinned beforehand), not from <code>ssh-keyscan</code> at run time, because scanning at run time trusts whatever answers first, exactly where a man in the middle wants to sit. Two: <code>--diff</code> prints changed file contents into the run log, and the Ansible documentation says it can be switched off per task with <code>diff: false</code> because diffs can expose sensitive information; a task that sets a password needs <code>no_log: true</code> too (already in the role of lesson 12.2).</p>
<p>One more question that GitHub's documentation answers quite bluntly: by what route does a GitHub runner reach your VPS? The list of GitHub Actions IP addresses comes from the <code>/meta</code> API, "is updated once a week", is shared, and the documentation recommends <em>not</em> putting these ranges into an allowlist. This lesson does not choose for you; it lists the routes and what each costs:</p>
<table><thead><tr><th>Route</th><th>Gain</th><th>Cost</th></tr></thead><tbody>
<tr><td>Open SSH to everywhere, keys only, no passwords</td><td>Simplest</td><td>The port sits in front of every scanner; you rely on keys and patches alone</td></tr>
<tr><td>Self-hosted runner next to the VPS or inside a private network</td><td>Fixed address, SSH need not face the internet</td><td>You must patch and secure the runner yourself</td></tr>
<tr><td>A "larger" runner with a static IP (mentioned in GitHub's documentation)</td><td>Allow exactly one address</td><td>Check your plan and the price list before choosing</td></tr>
<tr><td>A tunnel or private network (VPN, tunnel)</td><td>The SSH port is not public</td><td>One more component to build and keep; read the documentation of the tool you pick</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible and no real VPS) — on your machine you should see:</strong> in a <em>public</em> throwaway GitHub repo (private repos on Free/Pro/Team have no required reviewers; keep real IPs and secrets out of it), create the environment <code>prod-config</code> with one reviewer (yourself is fine), add the secrets <code>DEPLOY_SSH_KEY</code> and <code>ANSIBLE_VAULT_PASSWORD</code>, the variable <code>SERVER_KNOWN_HOSTS</code>, point the inventory at the VM from lesson 0.1, then merge a change under <code>ansible/</code>. Done when: the job stops at "Waiting", after approval the summary has an <code>ansible-playbook --check --diff</code> section, the real step finishes, and the SSH key is no longer on the runner (the delete step runs even when the job is red).</p></div>

<h3>Nightly drift check: Terraform and Ansible</h3>
<p>"What drift is, and how <code>-refresh-only</code> differs from a normal plan" is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>, and the fact that a scheduled run can start late is in GitHub Actions 1.3 (mentioned at the top). Here is the assembly for the whole system: one check per layer with <em>three</em> outcomes, not two. The script that checks one layer:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Nightly check of one layer: does the code on main still match what exists?
# Exit codes: 0 = no difference, 2 = difference (drift), 1 = the check itself failed.
set -uo pipefail

layer="&#36;{1:?layer directory}"
cd "$layer" || exit 1

terraform init -input=false -no-color &gt; /dev/null 2&gt;&amp;1 || {
  echo "CHECK-FAILED: terraform init failed in $layer"
  exit 1
}

terraform plan -input=false -no-color -lock=false -detailed-exitcode -out=drift.tfplan &gt; /dev/null 2&gt;&amp;1
code=$?

case "$code" in
  0)
    echo "OK: $layer matches the code"
    exit 0
    ;;
  2)
    echo "DRIFT: $layer differs from the code on main"
    terraform show -json drift.tfplan | jq -r '
      .resource_changes[] | select(.change.actions != ["no-op"])
      | "  " + (.change.actions | join(",")) + "  " + .address'
    exit 2
    ;;
  *)
    echo "CHECK-FAILED: terraform plan exited with $code in $layer"
    exit 1
    ;;
esac</code></pre>
<p>The Terraform documentation says <code>-detailed-exitcode</code> returns 0 for no changes, 1 for an error, 2 for changes present. The script keeps that meaning so the workflow can tell <em>drift</em> (2: open an issue) from <em>a broken check</em> (1: expired token, backend unreachable). The second matters just as much: a night when the check could not run and everyone assumes "no drift" is the worst situation. Run for real on a copy of the repo, three situations:</p>
<div class="out">…
# 4. kiểm đêm (ci/drift-tang.sh) khi code và state khớp nhau
$ ci/drift-tang.sh live/prod/10-network
OK: live/prod/10-network matches the code
(exit 0)
$ ci/drift-tang.sh live/prod/20-data
OK: live/prod/20-data matches the code
(exit 0)

# 5. có người apply từ laptop, mở thêm cổng 8080, không qua pipeline
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.
$ ci/drift-tang.sh live/prod/10-network
DRIFT: live/prod/10-network differs from the code on main
  update  module.server.terraform_data.firewall
(exit 2)
$ ci/drift-tang.sh live/prod/20-data
OK: live/prod/20-data matches the code
(exit 0)

# 6. kiểm đêm khi chính cấu hình hỏng: mã 1, không phải 2
$ ci/drift-tang.sh live/prod/20-data
CHECK-FAILED: terraform plan exited with 1 in live/prod/20-data
(exit 1)</div>
<p>Situation 5 is what you want the machine to catch: someone applied from a laptop with a different variable (opened extra port 8080), bypassing the pipeline. Note this is a <em>staged reproduction</em> on the authoring machine, not drift on a real service (<code>terraform_data</code> has no outside world to change behind your back); it is faithful in one respect: state was changed outside the pipeline, and the nightly check names the right layer and the right resource. The matching workflow part:</p>
<pre><code class="language-yaml">…
      - name: Check this layer
        id: drift
        env:
          LAYER: &#36;{{ matrix.layer }}
        run: |
          set +e
          name="$(basename "$LAYER")"
          export TF_CLI_ARGS_init="-backend-config=$GITHUB_WORKSPACE/backend/$name.hcl"
          ci/drift-tang.sh "$LAYER" | tee summary.txt
          echo "code=&#36;{PIPESTATUS[0]}" &gt;&gt; "$GITHUB_OUTPUT"
      - name: Open or update one issue per layer
        if: steps.drift.outputs.code == '2'
        env:
          LAYER: &#36;{{ matrix.layer }}
        run: |
          title="Drift in $LAYER"
          number="$(gh issue list --state open --search "$title in:title" --json number --jq '.[0].number // empty')"
          if [ -n "$number" ]; then
            gh issue comment "$number" --body-file summary.txt
          else
            gh issue create --title "$title" --body-file summary.txt
          fi
      - name: Red run for drift and for a broken check alike
        if: steps.drift.outputs.code != '0'
        run: exit 1
…</code></pre>
<p>With Ansible, drift is one step harder. <code>ansible-playbook --check</code> exits 0 even when it <em>would</em> change something, so the workflow reads the closing recap line (<code>ok=… changed=…</code>) and treats a non-zero <code>changed</code> as drift. Two notes. One, since the Ansible documentation says a dry run is only a simulation, a "clean" dry run does not prove the machine matches the code; its value is <em>catching what it can</em>, and a task that checks the effective value (like <code>sshd -T</code> in lesson 12.2) is the real evidence. Two, a scheduled run cannot wait for a human, so it uses the environment <code>prod-drift</code> <em>without</em> reviewers and with its own SSH key; you restrict that environment to the <code>main</code> branch in the repo settings and treat that key as sensitive, because every workflow on <code>main</code> can use it.</p>
<p>The two nightly checks look at two different worlds, so the table below says which one catches which kind of drift (this is the easiest place to get confused when explaining it to someone else):</p>
<table><thead><tr><th>Kind of drift</th><th>Nightly Terraform plan</th><th>Nightly Ansible <code>--check</code></th><th>Effective-value task (<code>sshd -T</code>)</th></tr></thead><tbody>
<tr><td>DNS record, firewall rule or bucket setting edited by hand</td><td>Catches it</td><td>Cannot see it</td><td>Cannot see it</td></tr>
<tr><td>nginx file content edited by hand</td><td>Cannot see it (Ansible manages it)</td><td>Catches it, with a diff (partly: it is only a simulation)</td><td>Not relevant</td></tr>
<tr><td>sshd drop-in <code>70-…</code> loses to <code>50-cloud-init</code> (right file, not in effect)</td><td>Cannot see it</td><td>Does not catch it: the file content still matches</td><td>Catches it: the effective value differs from the wanted one</td></tr>
<tr><td>File written with <code>mv</code> changes inode, container keeps the old file</td><td>Cannot see it</td><td>Does not catch it: the file on disk is right</td><td>Only if a task reads the configuration the container actually uses</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — the nightly check "fixes" drift itself.</strong> The temptation is to let the night job run <code>apply</code> so everything always matches the code. Don't: if the drift is a person firefighting by hand at 2 a.m., your automatic apply will <em>erase their fix</em> and cause a second incident. The nightly check only <em>reports</em>; a human chooses to change the code to match reality or force reality back to the code (lesson 6.2).</p></div>

<h3>Logging every apply</h3>
<p>GitHub's run history already gives you a lot, but it is scattered, kept for the repo's retention period, and not something you hand to an auditor or use to answer "who did what at 02:10 the day before yesterday". A good apply log answers: <strong>who</strong> triggered, <strong>who approved</strong>, <strong>when</strong>, <strong>which commit</strong>, <strong>which layer</strong>, <strong>what result</strong>, <strong>what evidence</strong> (hash of the plan file or the git tree of <code>ansible/</code>), <strong>how much changed</strong> (create, update, delete, replace). The lesson's design:</p>
<ul>
<li>A separate job, <code>audit</code>, <em>waits</em> for the apply jobs and runs even when they fail (<code>if: always()</code>). It records the status <em>GitHub</em> reports (<code>needs.&lt;job&gt;.result</code>), not what the apply job claims about itself.</li>
<li>It has its own credentials (environment <code>prod-audit</code>), so the apply jobs (where code and scripts others added run) hold no key that can edit the log.</li>
<li>Each apply is <em>one file</em> (<code>000002-1001-20-data.json</code>): sequence number, run ID, layer name. No file is overwritten; an R2 bucket has a bucket lock feature, and Cloudflare's documentation says it "prevents the deletion and overwriting of objects" for a given period or indefinitely but does <em>not</em> prevent creating new objects, which matches the "append only" need exactly.</li>
<li>Each entry carries the hash of the previous entry (<code>prev</code>) and the hash of itself (<code>hash</code>).</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Entry 1 · <code>prev</code> = 000…0</div><div class="lz-nsub">hash₁ = SHA-256 of the whole content of entry 1</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Entry 2 · <code>prev</code> = hash₁</div><div class="lz-nsub">edit entry 1 and hash₁ changes, so entry 2's <code>prev</code> no longer matches</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Entry 3 · <code>prev</code> = hash₂</div><div class="lz-nsub">…and so on to the last entry</div></div></div>
<div class="lz-node"><span class="lz-badge">★</span><div class="lz-nbody"><div class="lz-ntitle">The last hash, written ELSEWHERE as well</div><div class="lz-nsub">run summary, issue, chat channel: someone who rewrites the whole chain still cannot match it</div></div></div>
</div>
<p>The script that writes one entry (it reads the change counts straight from the <code>terraform show -json</code> of the plan file):</p>
<pre><code class="language-javascript">// Write one audit entry as its own file. Every entry carries the hash of the one before it.
// Usage: node ci/nhat-ky.mjs &lt;dir&gt; --layer L --status S --evidence H [--plan-json F] [--approvers a,b]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [dir, ...rest] = process.argv.slice(2);
const opt = {};
for (let i = 0; i &lt; rest.length; i += 2) opt[rest[i].replace(/^--/, '')] = rest[i + 1];

const sha = (s) =&gt; crypto.createHash('sha256').update(s).digest('hex');

let changes = null;
if (opt['plan-json']) {
  const plan = JSON.parse(fs.readFileSync(opt['plan-json'], 'utf8'));
  changes = { create: 0, update: 0, delete: 0, replace: 0 };
  for (const rc of plan.resource_changes ?? []) {
    const a = rc.change.actions;
    if (a.length === 1 &amp;&amp; a[0] === 'no-op') continue;
    if (a.length === 2) changes.replace++;
    else if (a[0] in changes) changes[a[0]]++;
  }
}

fs.mkdirSync(dir, { recursive: true });
const files = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.json')).sort();
const prev = files.length ? JSON.parse(fs.readFileSync(path.join(dir, files.at(-1)), 'utf8')).hash : '0'.repeat(64);

const entry = {
  seq: files.length + 1,
  time: new Date().toISOString(),
  actor: process.env.GITHUB_ACTOR ?? 'local',
  approvers: (opt.approvers ?? '').split(',').filter(Boolean),
  run_id: process.env.GITHUB_RUN_ID ?? 'local',
  commit: process.env.GITHUB_SHA ?? 'local',
  layer: opt.layer,
  status: opt.status,
  evidence: opt.evidence,
  changes,
  prev,
};
entry.hash = sha(JSON.stringify(entry));
const name = &#96;&#36;{String(entry.seq).padStart(6, '0')}-&#36;{entry.run_id}-&#36;{path.basename(entry.layer)}.json&#96;;
fs.writeFileSync(path.join(dir, name), JSON.stringify(entry) + '&#92;n', { flag: 'wx' });
console.log(&#96;&#36;{name}  &#36;{entry.status}  &#36;{JSON.stringify(changes)}  hash=&#36;{entry.hash.slice(0, 12)}&#96;);</code></pre>
<p>Run for real: plan, apply and logging on a copy of the repo, then print one entry:</p>
<div class="out">…
# 3. job audit: mỗi lần apply thành MỘT tệp, nối nhau bằng mã băm
000001-1001-10-network.json  success  {"create":7,"update":0,"delete":0,"replace":0}  hash=867cc6d598e1
000002-1001-20-data.json  success  {"create":2,"update":0,"delete":0,"replace":0}  hash=2682920a4683

$ ls audit
000001-1001-10-network.json
000002-1001-20-data.json

$ cat audit/000002-*.json | jq .
{
  "seq": 2,
  "time": "2026-12-09T10:10:42.896Z",
  "actor": "cuong",
  "approvers": [
    "giang-vien-huong-dan"
  ],
  "run_id": "1001",
  "commit": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "layer": "live/prod/20-data",
  "status": "success",
  "evidence": "3ec3e1325d060f446bd1c6437bbe51e418d1baba85708eb4825453eae7031cbf",
  "changes": {
    "create": 2,
    "update": 0,
    "delete": 0,
    "replace": 0
  },
  "prev": "867cc6d598e15792a45798b72e62ae92f14f0377060986d8ad67fa6ab62d9a45",
  "hash": "2682920a468335499d9e22566e70cc3a39b485dc96a16f59417eb991d3b3f24e"
}

$ node ci/nhat-ky-kiem.mjs audit
RESULT: chain intact, 2 entries

…</div>
<p>A log is only worth something if you know <em>what it catches</em>. I played the log tamperer, five ways, and ran <code>ci/nhat-ky-kiem.mjs</code> after each:</p>
<div class="out"># A. nhật ký nguyên vẹn, 4 mục
$ ls audit
000001-1001-10-network.json
000002-1001-20-data.json
000003-1002-10-network.json
000004-1002-20-data.json

$ node ci/nhat-ky-kiem.mjs audit &lt;mã băm đã ghi ở chỗ khác&gt;
RESULT: chain intact, 4 entries

# B. kẻ xấu sửa một dòng cũ: đổi "failure" thành "success" ở mục 4
$ node ci/nhat-ky-kiem.mjs audit &lt;mã băm đã ghi ở chỗ khác&gt;
000004-1002-20-data.json: BROKEN — content does not match its hash
RESULT: 1 problem(s) in 4 entries

# C. kẻ xấu sửa mục 2 (xoá bớt số "create") và tính lại băm của riêng mục đó
$ node ci/nhat-ky-kiem.mjs audit &lt;mã băm đã ghi ở chỗ khác&gt;
000003-1002-10-network.json: BROKEN — prev does not match the entry before
RESULT: 1 problem(s) in 4 entries

# D. kẻ xấu sửa mục 2 rồi tính lại băm của TẤT CẢ mục sau nó
(không có mã băm ghi ở chỗ khác)
$ node ci/nhat-ky-kiem.mjs audit
RESULT: chain intact, 4 entries

(có mã băm cuối đã ghi ở chỗ khác)
$ node ci/nhat-ky-kiem.mjs audit &lt;mã băm đã ghi ở chỗ khác&gt;
last hash d02c9001f4ec is not the 5d9107d7310e recorded elsewhere: the log was rewritten or cut short
RESULT: 1 problem(s) in 4 entries

# E. kẻ xấu xoá mục cuối (mục ghi lần apply hỏng)
(không có mã băm ghi ở chỗ khác)
$ node ci/nhat-ky-kiem.mjs audit
RESULT: chain intact, 3 entries

(có mã băm cuối đã ghi ở chỗ khác)
$ node ci/nhat-ky-kiem.mjs audit &lt;mã băm đã ghi ở chỗ khác&gt;
last hash 033be7152b4b is not the 5d9107d7310e recorded elsewhere: the log was rewritten or cut short
RESULT: 1 problem(s) in 3 entries</div>
<p>Read the result carefully, because there are two things it does <em>not</em> catch when standing alone. Cases B and C (editing one entry) are caught at once. Case D (edit, then recompute the whole chain after it) reports "intact" when no hash is recorded elsewhere; it only shows up when the last hash recorded somewhere the attacker cannot reach is compared. Case E (delete the last entry, the one recording the failed apply) is also "intact" without a pre-recorded last hash. Conclusion: a hash chain only <em>exposes</em> tampering; to <em>prevent</em> it you need storage the attacker cannot overwrite (a bucket lock) and the last hash in a second place.</p>
<h4>Why <code>seq</code> comes from the file count, and who guarantees the order</h4>
<p>No database hands out sequence numbers. The script reads the folder (the <code>audit</code> job has just downloaded it from the bucket), counts the files, takes <code>prev</code> from the last one and writes a new file with <code>seq = file count + 1</code>. That is correct <em>only if one writer at a time</em> exists, and that order comes from the workflow configuration, not from the script:</p>
<ul>
<li><code>concurrency: group: iac-prod</code> at the top of <code>apply.yml</code>: only one run of the workflow goes at a time, so no two <code>audit</code> jobs overlap (remove this block and the order is gone, which is why <code>kiem-pipeline.mjs</code> insists on it).</li>
<li><code>needs: [scope, plan, apply-infra, apply-config]</code> with <code>if: always()</code>: <code>audit</code> starts only after every apply job of <em>that same run</em> has finished, green or red.</li>
<li>Inside one run, the loop writes the layers one after another and re-reads the folder each time, so <code>seq</code> keeps rising.</li>
</ul>
<p>The <code>wx</code> flag (create a new file, fail if it exists) does <em>not</em> replace this ordering: the file name contains the run ID (<code>000002-1002-20-data.json</code>), so two overlapping runs produce two different names and both succeed. Try it for real: two runs read the folder while it holds one entry, each writes entry number 2, then the folders are merged:</p>
<div class="out">…
# HAI LƯỢT GHI CÙNG LÚC: cả hai cùng đọc thư mục khi nó có 1 mục, rồi mỗi bên ghi mục số 2
$ lượt 1002 ghi vào bản đọc của nó:   000002-1002-20-data.json  success  null  hash=f8e5d48358ff
$ lượt 1003 ghi vào bản đọc của nó:   000002-1003-20-data.json  success  null  hash=ad873cdd20e6
$ gộp hai bên rồi: ls
000001-1001-20-data.json
000002-1002-20-data.json
000002-1003-20-data.json
$ node ci/nhat-ky-kiem.mjs nk-A
000002-1003-20-data.json: BROKEN — seq is 2, expected 3 (a file is missing or added); prev does not match the entry before
RESULT: 1 problem(s) in 3 entries</div>
<p>The result is two entries with the same <code>seq</code> 2 and the same <code>prev</code>: the chain forks. The chain checker does not let it through; it reports <code>BROKEN</code>. So if someone drops <code>concurrency</code> by accident, the log is not silently wrong but goes red at the next check; rebuilding the order, however, is up to a person. Keep <code>concurrency</code> and <code>needs</code> as the two guarantees of write order.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no R2 account and makes no outside network calls) — on your machine you should see:</strong> create a dedicated log bucket, add a bucket lock rule (configured in Cloudflare's bucket lock section; the documentation has <code>wrangler</code> commands and an API), then try overwriting a log file with <code>aws s3 cp</code> and R2's <code>--endpoint-url</code>. Done when: overwriting and deleting are refused (the documentation names HTTP 409, <code>ObjectLockedByBucketPolicy</code>), while writing a <em>new</em> file succeeds. The R2 token documentation has no "write but not delete" permission; so blocking deletes is the job of the bucket lock, not of the token's rights.</p></div>

<h3>Full code to copy</h3>
<p>The code blocks above quote only the part under discussion. To rebuild the lesson on your machine, the files below are the <em>complete, unabridged</em> versions; copy each to the path in the first column. They match the two <em>stand-in</em> layers of 12.1. On real GitHub you also need: (1) a remote backend (R2) for every layer, because a runner is a temporary machine: <code>local</code> state is lost after each job and every plan asks to create everything again; (2) if you use the <code>real/</code> tree, add <code>HCLOUD_TOKEN</code> to the env of the plan, apply-infra and drift jobs (a read-only token for plan and drift, the write token in <code>prod-infra</code>), and pass the variables that have no default (<code>zone_name</code>, <code>admin_cidr</code>, <code>account_id</code>…) through <code>TF_VAR_…</code> or a <code>*.auto.tfvars</code> file; otherwise plan with <code>-input=false</code> fails on missing variables.</p>
<table><thead><tr><th>Copy to</th><th>Block in this section</th><th>Note</th></tr></thead><tbody>
<tr><td><code>.github/workflows/pr.yml</code></td><td>"pr.yml, in full"</td><td>Has the <code>gate</code> job (check name <code>pr-gate</code>)</td></tr>
<tr><td><code>.github/workflows/apply.yml</code></td><td>"apply.yml, in full"</td><td>Needs the environments <code>prod-infra</code>, <code>prod-config</code>, <code>prod-audit</code>, the secrets named in the secret table, and the repository variable <code>LABFLOW_IMAGE_TAG</code></td></tr>
<tr><td><code>.github/workflows/drift.yml</code></td><td>"drift.yml, in full"</td><td>Needs the environment <code>prod-drift</code> (no reviewers)</td></tr>
<tr><td><code>.github/CODEOWNERS</code></td><td>"CODEOWNERS"</td><td>Replace the team <code>@labflow-team/infra-owners</code> with your own</td></tr>
<tr><td><code>ci/requirements-ci.txt</code></td><td>"requirements-ci.txt"</td><td>Two lines, pinned versions</td></tr>
<tr><td><code>ci/tang-bi-anh-huong.sh</code>, <code>ci/drift-tang.sh</code>, <code>ci/nhat-ky.mjs</code></td><td>Already printed in full in the sections above</td><td><code>chmod +x</code> the two <code>.sh</code> scripts</td></tr>
<tr><td><code>ci/nhat-ky-kiem.mjs</code></td><td>"nhat-ky-kiem.mjs"</td><td>The hash-chain checker</td></tr>
<tr><td><code>ci/kiem-pipeline.mjs</code></td><td>"kiem-pipeline.mjs"</td><td>Needs <code>npm install js-yaml@4</code></td></tr>
<tr><td><code>backend/10-network.hcl</code>, <code>backend/20-data.hcl</code></td><td>(rename the 12.1 backend files)</td><td>The file name must equal the layer name</td></tr>
</tbody></table>
<h4>pr.yml, in full</h4>
<pre><code class="language-yaml">name: iac-pr
on:
  pull_request:
    branches:
      - main

permissions:
  contents: read

concurrency:
  group: iac-pr-&#36;{{ github.event.pull_request.number }}
  cancel-in-progress: true

jobs:
  scope:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    outputs:
      layers: &#36;{{ steps.scope.outputs.layers }}
      ansible: &#36;{{ steps.scope.outputs.ansible }}
    steps:
      - uses: actions/checkout@v7.0.1
        with:
          fetch-depth: 0
      - id: scope
        env:
          BASE: &#36;{{ github.event.pull_request.base.sha }}
          HEAD: &#36;{{ github.event.pull_request.head.sha }}
        run: |
          result="$(ci/tang-bi-anh-huong.sh "$BASE" "$HEAD")"
          echo "$result"
          echo "layers=$(jq -c '.terraform | map({layer: ., name: (split("/") | last)})' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"
          echo "ansible=$(jq -r '.ansible' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"

  checkov:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install checkov==3.4.14
      # No --soft-fail and no continue-on-error: a failed check turns this job red.
      - run: checkov -d . --framework terraform --compact --quiet

  plan:
    needs: scope
    if: needs.scope.outputs.layers != '[]'
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    strategy:
      fail-fast: false
      matrix:
        include: &#36;{{ fromJSON(needs.scope.outputs.layers) }}
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_READ_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_READ_SECRET }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - run: terraform -chdir="&#36;{{ matrix.layer }}" init -input=false -backend-config="&#36;{{ github.workspace }}/backend/&#36;{{ matrix.name }}.hcl"
      - run: terraform -chdir="&#36;{{ matrix.layer }}" validate
      - name: Plan, read-only - no lock, nothing is written
        run: |
          {
            echo "### Plan for &#36;{{ matrix.layer }}"
            echo '&#96;&#96;&#96;'
            terraform -chdir="&#36;{{ matrix.layer }}" plan -input=false -no-color -lock=false
            echo '&#96;&#96;&#96;'
          } &gt;&gt; "$GITHUB_STEP_SUMMARY"

  ansible-static:
    needs: scope
    if: needs.scope.outputs.ansible == 'true'
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install ansible-core==2.22.1
      - run: ansible-galaxy collection install -r requirements.yml
        working-directory: ansible
      - name: Syntax check (no host is contacted)
        working-directory: ansible
        run: |
          # ansible.cfg wants a Vault password file; --syntax-check decrypts nothing, so a dummy is enough
          echo dummy &gt; ~/.labflow-vault-pass
          ansible-playbook site.yml --syntax-check

  # The one check to require in branch protection. A job skipped on purpose counts
  # as passed; a failed or cancelled one does not.
  gate:
    name: pr-gate
    needs: [scope, checkov, plan, ansible-static]
    if: always()
    runs-on: ubuntu-24.04
    timeout-minutes: 2
    steps:
      - name: Fail if any needed job failed or was cancelled
        env:
          RESULTS: &#36;{{ toJSON(needs.*.result) }}
        run: |
          echo "$RESULTS"
          jq -e 'all(. != "failure" and . != "cancelled")' &lt;&lt;&lt; "$RESULTS"</code></pre>
<h4>apply.yml, in full</h4>
<pre><code class="language-yaml">name: iac-apply
on:
  push:
    branches:
      - main

permissions:
  contents: read

# One run going, one run waiting. A newer waiting run REPLACES an older waiting one,
# so never trust github.event.before: the scope job diffs from the last green run.
concurrency:
  group: iac-prod
  cancel-in-progress: false

jobs:
  scope:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    permissions:
      contents: read
      actions: read
    outputs:
      layers: &#36;{{ steps.scope.outputs.layers }}
      ansible: &#36;{{ steps.scope.outputs.ansible }}
    steps:
      - uses: actions/checkout@v7.0.1
        with:
          fetch-depth: 0
      - id: scope
        env:
          GH_TOKEN: &#36;{{ github.token }}
        run: |
          # Base = head commit of the last run of this workflow that finished green.
          last="$(gh api "repos/$GITHUB_REPOSITORY/actions/workflows/apply.yml/runs?branch=main&amp;status=success&amp;per_page=1" --jq '.workflow_runs[0].head_sha // empty')"
          if [ -z "$last" ] || ! git cat-file -e "$last^{commit}" 2&gt;/dev/null; then
            echo "No usable green run found: every layer counts as touched"
            last=all
          fi
          result="$(ci/tang-bi-anh-huong.sh "$last" "$GITHUB_SHA")"
          echo "$result"
          echo "layers=$(jq -c '.terraform' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"
          echo "ansible=$(jq -r '.ansible' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"

  plan:
    needs: scope
    if: needs.scope.outputs.layers != '[]'
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    outputs:
      manifest: &#36;{{ steps.plan.outputs.manifest }}
      has_changes: &#36;{{ steps.plan.outputs.has_changes }}
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_READ_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_READ_SECRET }}
      LAYERS: &#36;{{ needs.scope.outputs.layers }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - id: plan
        run: |
          mkdir plans
          manifest='{}'
          has_changes=false
          for layer in $(jq -r '.[]' &lt;&lt;&lt; "$LAYERS"); do
            name="$(basename "$layer")"
            terraform -chdir="$layer" init -input=false -backend-config="$GITHUB_WORKSPACE/backend/$name.hcl"
            set +e
            terraform -chdir="$layer" plan -input=false -no-color -lock=false -detailed-exitcode -out="$GITHUB_WORKSPACE/plans/$name.tfplan"
            code=$?
            set -e
            if [ "$code" -eq 1 ]; then exit 1; fi
            if [ "$code" -eq 2 ]; then has_changes=true; fi
            terraform -chdir="$layer" show -json "$GITHUB_WORKSPACE/plans/$name.tfplan" &gt; "plans/$name.json"
            sum="$(sha256sum "plans/$name.tfplan" | cut -d' ' -f1)"
            manifest="$(jq -c --arg k "$layer" --arg v "$sum" '. + {($k): $v}' &lt;&lt;&lt; "$manifest")"
            {
              echo "### $layer (exit $code)"
              echo '&#96;&#96;&#96;'
              terraform -chdir="$layer" show -no-color "$GITHUB_WORKSPACE/plans/$name.tfplan"
              echo '&#96;&#96;&#96;'
            } &gt;&gt; "$GITHUB_STEP_SUMMARY"
          done
          echo "manifest=$manifest" &gt;&gt; "$GITHUB_OUTPUT"
          echo "has_changes=$has_changes" &gt;&gt; "$GITHUB_OUTPUT"
      - uses: actions/upload-artifact@v4
        with:
          name: plans
          path: plans/
          retention-days: 1

  apply-infra:
    needs: [scope, plan]
    if: needs.plan.outputs.has_changes == 'true'
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    environment: prod-infra
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_APPLY_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_WRITE_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_WRITE_SECRET }}
      LAYERS: &#36;{{ needs.scope.outputs.layers }}
      MANIFEST: &#36;{{ needs.plan.outputs.manifest }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - uses: actions/download-artifact@v4
        with:
          name: plans
          path: plans
      - name: Apply the layers in order, each exactly as planned
        run: |
          mkdir results
          # Layers come sorted: 10-network before 20-data
          for layer in $(jq -r '.[]' &lt;&lt;&lt; "$LAYERS"); do
            name="$(basename "$layer")"
            echo "failure" &gt; "results/$name"
            expected="$(jq -r --arg k "$layer" '.[$k]' &lt;&lt;&lt; "$MANIFEST")"
            echo "$expected  plans/$name.tfplan" | sha256sum --check
            terraform -chdir="$layer" init -input=false -backend-config="$GITHUB_WORKSPACE/backend/$name.hcl"
            terraform -chdir="$layer" apply -input=false -lock-timeout=5m "$GITHUB_WORKSPACE/plans/$name.tfplan"
            echo "success" &gt; "results/$name"
          done
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: apply-results
          path: results/
          retention-days: 1

  apply-config:
    needs: [scope, plan, apply-infra]
    if: &gt;-
      always() &amp;&amp;
      !contains(fromJSON('["failure","cancelled"]'), needs.apply-infra.result) &amp;&amp;
      (needs.scope.outputs.ansible == 'true' || needs.plan.outputs.has_changes == 'true')
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    environment: prod-config
    env:
      LABFLOW_IMAGE_TAG: &#36;{{ vars.LABFLOW_IMAGE_TAG }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install -r ci/requirements-ci.txt
      - run: ansible-galaxy collection install -r requirements.yml
        working-directory: ansible
      - name: Put the key, the pinned host key and the Vault password in place
        env:
          SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: &#36;{{ vars.SERVER_KNOWN_HOSTS }}
          VAULT_PASS: &#36;{{ secrets.ANSIBLE_VAULT_PASSWORD }}
        run: |
          umask 077
          mkdir -p ~/.ssh
          printf '%s&#92;n' "$SSH_KEY" &gt; ~/.ssh/id_deploy
          printf '%s&#92;n' "$KNOWN_HOSTS" &gt; ~/.ssh/known_hosts
          printf '%s&#92;n' "$VAULT_PASS" &gt; ~/.labflow-vault-pass
      - name: Dry run first, shown in the run summary
        working-directory: ansible
        env:
          ANSIBLE_HOST_KEY_CHECKING: "true"
        run: |
          export ANSIBLE_PRIVATE_KEY_FILE="$HOME/.ssh/id_deploy"
          {
            echo '### ansible-playbook --check --diff'
            echo '&#96;&#96;&#96;'
            ansible-playbook site.yml --check --diff -e "labflow_image_tag=$LABFLOW_IMAGE_TAG"
            echo '&#96;&#96;&#96;'
          } &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - name: The real run
        working-directory: ansible
        env:
          ANSIBLE_HOST_KEY_CHECKING: "true"
        run: |
          export ANSIBLE_PRIVATE_KEY_FILE="$HOME/.ssh/id_deploy"
          ansible-playbook site.yml --diff -e "labflow_image_tag=$LABFLOW_IMAGE_TAG"
      - name: Remove the key and the password
        if: always()
        run: rm -f ~/.ssh/id_deploy ~/.labflow-vault-pass

  audit:
    needs: [scope, plan, apply-infra, apply-config]
    if: always() &amp;&amp; (needs.plan.result != 'skipped' || needs.apply-config.result != 'skipped')
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    environment: prod-audit
    permissions:
      contents: read
      actions: read
    env:
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.AUDIT_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.AUDIT_SECRET }}
      AWS_DEFAULT_REGION: auto
      ENDPOINT: &#36;{{ vars.AUDIT_ENDPOINT }}
      BUCKET: &#36;{{ vars.AUDIT_BUCKET }}
      LAYERS: &#36;{{ needs.scope.outputs.layers }}
      MANIFEST: &#36;{{ needs.plan.outputs.manifest }}
      INFRA_RESULT: &#36;{{ needs.apply-infra.result }}
      CONFIG_RESULT: &#36;{{ needs.apply-config.result }}
      GH_TOKEN: &#36;{{ github.token }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/download-artifact@v4
        continue-on-error: true
        with:
          name: plans
          path: plans
      - uses: actions/download-artifact@v4
        continue-on-error: true
        with:
          name: apply-results
          path: results
      - name: Write one entry per layer and one for the playbook
        run: |
          aws s3 sync "s3://$BUCKET/audit/" audit/ --endpoint-url "$ENDPOINT"
          approvers="$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID/approvals" --jq '[.[].user.login] | join(",")' || echo unknown)"
          for layer in $(jq -r '.[]' &lt;&lt;&lt; "&#36;{LAYERS:-[]}"); do
            name="$(basename "$layer")"
            [ -f "plans/$name.json" ] || continue
            status="$INFRA_RESULT"
            if [ -f "results/$name" ]; then status="$(cat "results/$name")"; fi
            node ci/nhat-ky.mjs audit --layer "$layer" --status "$status" &#92;
              --evidence "$(jq -r --arg k "$layer" '.[$k]' &lt;&lt;&lt; "$MANIFEST")" &#92;
              --plan-json "plans/$name.json" --approvers "$approvers"
          done
          if [ "$CONFIG_RESULT" != "skipped" ]; then
            node ci/nhat-ky.mjs audit --layer ansible/site.yml --status "$CONFIG_RESULT" &#92;
              --evidence "$(git rev-parse HEAD:ansible)" --approvers "$approvers"
          fi
          node ci/nhat-ky-kiem.mjs audit
          aws s3 sync audit/ "s3://$BUCKET/audit/" --endpoint-url "$ENDPOINT"
          last="$(find audit -name '*.json' | sort | tail -1)"
          echo "Last audit hash: $(jq -r .hash "$last")" &gt;&gt; "$GITHUB_STEP_SUMMARY"</code></pre>
<h4>drift.yml, in full</h4>
<pre><code class="language-yaml">name: iac-drift
on:
  schedule:
    # UTC: 05:17 the next morning in Vietnam
    - cron: "17 22 * * *"
  workflow_dispatch:

permissions:
  contents: read
  issues: write

jobs:
  terraform:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    strategy:
      fail-fast: false
      matrix:
        layer:
          - live/prod/10-network
          - live/prod/20-data
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_READ_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_READ_SECRET }}
      GH_TOKEN: &#36;{{ github.token }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - name: Check this layer
        id: drift
        env:
          LAYER: &#36;{{ matrix.layer }}
        run: |
          set +e
          name="$(basename "$LAYER")"
          export TF_CLI_ARGS_init="-backend-config=$GITHUB_WORKSPACE/backend/$name.hcl"
          ci/drift-tang.sh "$LAYER" | tee summary.txt
          echo "code=&#36;{PIPESTATUS[0]}" &gt;&gt; "$GITHUB_OUTPUT"
      - name: Open or update one issue per layer
        if: steps.drift.outputs.code == '2'
        env:
          LAYER: &#36;{{ matrix.layer }}
        run: |
          title="Drift in $LAYER"
          number="$(gh issue list --state open --search "$title in:title" --json number --jq '.[0].number // empty')"
          if [ -n "$number" ]; then
            gh issue comment "$number" --body-file summary.txt
          else
            gh issue create --title "$title" --body-file summary.txt
          fi
      - name: Red run for drift and for a broken check alike
        if: steps.drift.outputs.code != '0'
        run: exit 1

  ansible:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    # A separate environment WITHOUT reviewers (a nightly run cannot wait for a human)
    # and with its own key; limit it to the main branch in the repository settings.
    environment: prod-drift
    env:
      LABFLOW_IMAGE_TAG: &#36;{{ vars.LABFLOW_IMAGE_TAG }}
      GH_TOKEN: &#36;{{ github.token }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install -r ci/requirements-ci.txt
      - run: ansible-galaxy collection install -r requirements.yml
        working-directory: ansible
      - name: Key, pinned host key, Vault password
        env:
          SSH_KEY: &#36;{{ secrets.DRIFT_SSH_KEY }}
          KNOWN_HOSTS: &#36;{{ vars.SERVER_KNOWN_HOSTS }}
          VAULT_PASS: &#36;{{ secrets.ANSIBLE_VAULT_PASSWORD }}
        run: |
          umask 077
          mkdir -p ~/.ssh
          printf '%s&#92;n' "$SSH_KEY" &gt; ~/.ssh/id_drift
          printf '%s&#92;n' "$KNOWN_HOSTS" &gt; ~/.ssh/known_hosts
          printf '%s&#92;n' "$VAULT_PASS" &gt; ~/.labflow-vault-pass
      - name: Dry run and count what WOULD change
        id: check
        working-directory: ansible
        env:
          ANSIBLE_HOST_KEY_CHECKING: "true"
        run: |
          export ANSIBLE_PRIVATE_KEY_FILE="$HOME/.ssh/id_drift"
          set +e
          ansible-playbook site.yml --check --diff -e "labflow_image_tag=$LABFLOW_IMAGE_TAG" | tee ../ansible-check.txt
          code=&#36;{PIPESTATUS[0]}
          set -e
          # --check exits 0 even when it would change things: read the recap line
          if [ "$code" -ne 0 ]; then echo "result=failed" &gt;&gt; "$GITHUB_OUTPUT"
          elif grep -Eq 'changed=[1-9]' ../ansible-check.txt; then echo "result=drift" &gt;&gt; "$GITHUB_OUTPUT"
          else echo "result=clean" &gt;&gt; "$GITHUB_OUTPUT"; fi
      - name: Open or update the issue
        if: steps.check.outputs.result == 'drift'
        run: |
          title="Drift in ansible/site.yml"
          number="$(gh issue list --state open --search "$title in:title" --json number --jq '.[0].number // empty')"
          if [ -n "$number" ]; then
            gh issue comment "$number" --body-file ansible-check.txt
          else
            gh issue create --title "$title" --body-file ansible-check.txt
          fi
      - name: Remove the key and the password
        if: always()
        run: rm -f ~/.ssh/id_drift ~/.labflow-vault-pass
      - name: Red run for drift and for a failed check alike
        if: steps.check.outputs.result != 'clean'
        run: exit 1</code></pre>
<h4>CODEOWNERS</h4>
<pre><code class="language-text"># Whoever changes the pipeline itself needs a second pair of eyes.
/.github/   @labflow-team/infra-owners
/ci/        @labflow-team/infra-owners
/live/      @labflow-team/infra-owners
/ansible/   @labflow-team/infra-owners</code></pre>
<h4>requirements-ci.txt</h4>
<pre><code class="language-text">ansible-core==2.22.1
checkov==3.4.14</code></pre>
<h4>nhat-ky-kiem.mjs</h4>
<pre><code class="language-javascript">// Check the whole chain in a folder. Usage: node ci/nhat-ky-kiem.mjs &lt;dir&gt; [expected-last-hash]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [dir, expectedHead] = process.argv.slice(2);
const sha = (s) =&gt; crypto.createHash('sha256').update(s).digest('hex');
const files = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.json')).sort();

let prev = '0'.repeat(64);
let bad = 0;
files.forEach((f, i) =&gt; {
  const e = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const { hash, ...body } = e;
  const problems = [];
  if (e.seq !== i + 1) problems.push(&#96;seq is &#36;{e.seq}, expected &#36;{i + 1} (a file is missing or added)&#96;);
  if (e.prev !== prev) problems.push('prev does not match the entry before');
  if (sha(JSON.stringify(body)) !== hash) problems.push('content does not match its hash');
  if (problems.length) { bad++; console.log(&#96;&#36;{f}: BROKEN — &#36;{problems.join('; ')}&#96;); }
  prev = hash;
});
if (expectedHead &amp;&amp; prev !== expectedHead) {
  bad++;
  console.log(&#96;last hash &#36;{prev.slice(0, 12)} is not the &#36;{expectedHead.slice(0, 12)} recorded elsewhere: the log was rewritten or cut short&#96;);
}
console.log(bad ? &#96;RESULT: &#36;{bad} problem(s) in &#36;{files.length} entries&#96; : &#96;RESULT: chain intact, &#36;{files.length} entries&#96;);
process.exit(bad ? 1 : 0);</code></pre>
<h4>kiem-pipeline.mjs</h4>
<pre><code class="language-javascript">// Who guards the guard? Read the workflow files and check the rules a reviewer would check.
// Usage: node ci/kiem-pipeline.mjs [workflow-dir]   (needs js-yaml: npm install js-yaml@4)
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const READ_ONLY_SECRETS = /^(CLOUDFLARE_PLAN_TOKEN|STATE_READ_KEY_ID|STATE_READ_SECRET)$/;

const steps = (job) =&gt; job.steps ?? [];
const text = (s) =&gt; &#96;&#36;{s.run ?? ''} &#36;{s.uses ?? ''} &#36;{s.name ?? ''}&#96;;
const isRealApply = (s) =&gt;
  /terraform[^&#92;n]*&#92;bapply&#92;b/.test(s.run ?? '') ||
  (/ansible-playbook/.test(s.run ?? '') &amp;&amp; !/--check|--syntax-check/.test(s.run ?? ''));

export function checkWorkflow(file, doc) {
  const out = [];
  const add = (level, rule, where, msg) =&gt; out.push({ level, rule, where: &#96;&#36;{file}&#36;{where ? ' › ' + where : ''}&#96;, msg });
  const on = doc.on ?? doc[true] ?? {};
  const triggers = typeof on === 'string' ? [on] : Array.isArray(on) ? on : Object.keys(on);
  const jobs = doc.jobs ?? {};
  let hasApply = false;

  if (triggers.includes('pull_request_target'))
    add('FAIL', 'trigger', '', 'pull_request_target runs with secrets on code from the PR');
  if (!doc.permissions) add('FAIL', 'permissions', '', 'no top-level permissions: the token gets the default scope');
  else if (doc.permissions === 'write-all') add('FAIL', 'permissions', '', 'permissions: write-all');

  for (const [jobName, job] of Object.entries(jobs)) {
    if (job['continue-on-error'] === true || job['continue-on-error'] === 'true')
      add('FAIL', 'no-bypass', jobName, 'job has continue-on-error: a red job no longer stops anything');
    for (const s of steps(job)) {
      const t = text(s);
      if (/checkov|terraform[^&#92;n]*&#92;bapply&#92;b|ansible-playbook/.test(t) &amp;&amp; (s['continue-on-error'] === true))
        add('FAIL', 'no-bypass', &#96;&#36;{jobName} › &#36;{s.name ?? s.run?.slice(0, 30)}&#96;, 'a gate step has continue-on-error: true');
      if (/--soft-fail/.test(s.run ?? ''))
        add('FAIL', 'no-bypass', jobName, '--soft-fail makes the scanner always exit 0');
      if (s.uses) {
        const ref = s.uses.split('@')[1];
        if (!ref || /^(main|master|latest)$/.test(ref)) add('FAIL', 'pin', jobName, &#96;&#36;{s.uses} follows a moving branch&#96;);
        else if (/^v&#92;d+$/.test(ref)) add('WARN', 'pin', jobName, &#96;&#36;{s.uses} is a major tag: pin an exact version or a commit SHA&#96;);
      }
      if (isRealApply(s)) {
        hasApply = true;
        if (!job.environment) add('FAIL', 'gate', jobName, 'a real apply/playbook run with no environment: nobody has to approve it');
        if (triggers.includes('pull_request')) add('FAIL', 'gate', jobName, 'apply on a pull_request trigger');
        // line by line: the plan file must be on the SAME line as apply, not anywhere in the step
        if ((s.run ?? '').split('&#92;n').some((l) =&gt; /terraform[^&#92;n]*&#92;bapply&#92;b/.test(l) &amp;&amp; !/tfplan/.test(l)))
          add('FAIL', 'plan-file', jobName, 'terraform apply without a saved plan file: it plans again and applies what it finds');
      }
    }
    if (triggers.includes('pull_request')) {
      const raw = JSON.stringify(job) + JSON.stringify(doc.env ?? {});
      for (const m of raw.matchAll(/secrets&#92;.([A-Z0-9_]+)/g))
        if (!READ_ONLY_SECRETS.test(m[1])) add('FAIL', 'pr-secrets', jobName, &#96;a pull_request job reads secrets.&#36;{m[1]}, which is not read-only&#96;);
    }
  }
  if (hasApply) {
    if (!doc.concurrency) add('FAIL', 'concurrency', '', 'a workflow that applies has no concurrency group');
    else if (doc.concurrency['cancel-in-progress'] !== false)
      add('FAIL', 'concurrency', '', 'cancel-in-progress is not false: a new push can kill an apply halfway');
  }
  if (file === 'pr.yml') {
    const hasCheckov = Object.values(jobs).some((j) =&gt; steps(j).some((s) =&gt; /&#92;bcheckov&#92;b/.test(s.run ?? '') &amp;&amp; /checkov&#92;s+-/.test(s.run ?? '')));
    if (!hasCheckov) add('FAIL', 'checkov', '', 'pr.yml no longer runs checkov');
  }
  return out;
}

export function checkDir(dir) {
  return fs.readdirSync(dir).filter((f) =&gt; /&#92;.ya?ml$/.test(f)).sort()
    .flatMap((f) =&gt; checkWorkflow(f, yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'))));
}

if (process.argv[1] &amp;&amp; import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const dir = process.argv[2] ?? '.github/workflows';
  const found = checkDir(dir);
  for (const r of found) console.log(&#96;&#36;{r.level.padEnd(4)}  &#36;{r.rule.padEnd(11)} &#36;{r.where} — &#36;{r.msg}&#96;);
  const fails = found.filter((r) =&gt; r.level === 'FAIL').length;
  console.log(fails ? &#96;RESULT: &#36;{fails} FAIL&#96; : &#96;RESULT: no FAIL (&#36;{found.length} warning(s))&#96;);
  process.exit(fails ? 1 : 0);
}</code></pre>

<h3>Hands-on, step by step (repeatable on your machine)</h3>
<p>You do not have my <code>chay/</code> folder, so the steps below rebuild everything from the code blocks in this lesson. You only need the repo from 12.1 as a base (rename the two backend files to match the layer names) and Node 22+. Every file you need to copy is in the section "Full code to copy" just above, <em>complete</em> (with a table saying which file goes where); the abridged blocks in the earlier sections are for reading only.</p>
<ol>
<li>Create <code>ci/tang-bi-anh-huong.sh</code> from the code block above, <code>chmod +x</code>, then <code>git checkout -b thu</code>, change one line in <code>modules/dns/main.tf</code>, commit, and run <code>ci/tang-bi-anh-huong.sh main thu</code>. You see <code>live/prod/10-network</code> and not <code>20-data</code>.</li>
<li>Create <code>ci/nhat-ky.mjs</code> and <code>ci/nhat-ky-kiem.mjs</code> (full code in the section "Full code to copy"). In layer 10: <code>terraform plan -out=x.tfplan</code>, <code>terraform show -json x.tfplan &gt; x.json</code>, then <code>node ci/nhat-ky.mjs audit --layer live/prod/10-network --status success --evidence thu --plan-json live/prod/10-network/x.json</code>.</li>
<li>Run <code>node ci/nhat-ky-kiem.mjs audit</code> (you see "chain intact"), then open a file in <code>audit/</code>, change <code>"success"</code> to <code>"failure"</code>, run again and see <code>BROKEN</code>.</li>
<li>Copy the three workflows (full versions in the section "Full code to copy") into <code>.github/workflows/</code>, plus <code>ci/kiem-pipeline.mjs</code> and <code>ci/requirements-ci.txt</code>; run <code>actionlint</code> (no output means pass), then break one thing (add <code>continue-on-error: true</code> to the Checkov job) and run <code>node ci/kiem-pipeline.mjs .github/workflows</code> (needs <code>npm install js-yaml@4</code>).</li>
<li>Rebuild the queue trap: three consecutive commits on <code>main</code> (run 1 is the base, run 2 changes <code>live/prod/10-network/main.tf</code>, run 3 changes only <code>live/prod/20-data/main.tf</code>); run <code>ci/tang-bi-anh-huong.sh &lt;run 2 commit&gt; &lt;run 3 commit&gt;</code>, then <code>ci/tang-bi-anh-huong.sh &lt;run 1 commit&gt; &lt;run 3 commit&gt;</code>, and compare the two answers.</li>
</ol>
<pre><code class="language-bash"># From the repo root (needs Node 22+, git, jq, actionlint, terraform)
git checkout -b thu
echo '# trial' &gt;&gt; modules/dns/main.tf
git commit -am 'trial' -q
ci/tang-bi-anh-huong.sh main thu
actionlint .github/workflows/*.yml
npm install js-yaml@4
node ci/kiem-pipeline.mjs .github/workflows
echo $?</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine cannot run GitHub Actions) — on your machine you should see:</strong> after pushing the repo to GitHub, open a trial PR touching <code>modules/dns</code>: the <code>scope</code> job prints JSON containing <code>live/prod/10-network</code>, the <code>plan</code> job runs one matrix leg, and the summary holds the plan. Done when: a PR that changes only a notes file makes the <code>plan</code> job skip (not red), and a PR with <code>continue-on-error: true</code> inserted into the Checkov job makes the check script report <code>FAIL</code>.</p></div>
<div class="callout ok"><p><strong>Syntax checks really run on the authoring machine</strong> on this lesson's own files: <code>terraform fmt</code>, <code>actionlint</code> for all three workflows, <code>shellcheck</code> for the two bash scripts, and js-yaml reading each workflow:</p></div>
<div class="out">$ terraform fmt -check -recursive
(exit 0; không in tên tệp nào nghĩa là mọi tệp .tf đã đúng định dạng)

$ actionlint .github/workflows/pr.yml .github/workflows/apply.yml .github/workflows/drift.yml
(exit 0)

$ shellcheck ci/*.sh
(exit 0)

js-yaml đọc từng workflow, in các khoá cấp job:
  pr.yml: scope, checkov, plan, ansible-static, gate
  apply.yml: scope, plan, apply-infra[environment=prod-infra], apply-config[environment=prod-config], audit[environment=prod-audit]
  drift.yml: terraform, ansible[environment=prod-drift]</div>

<h3>The attacker's corner: a pipeline that holds the keys is the target</h3>
<p>When all of production passes through one path, whoever takes that path takes everything. Three kinds of attack have happened in the real world, with the matching defense from this lesson.</p>
<ul>
<li><strong>A third-party action with injected code (tj-actions/changed-files, CVE-2025-30066, 03/2025).</strong> According to advisory GHSA-mrrh-fwg8-r2c3, a very popular action was modified to leak secrets in CI logs. Defense: pin actions by full commit SHA, not by tag; <code>kiem-pipeline.mjs</code> already warns about major tags (<code>@v4</code>) and rejects branch names (<code>@main</code>).</li>
<li><strong>A script downloaded from the internet and run in CI (Codecov, update of 15/04/2021).</strong> According to the official security-update page, the Bash Uploader script was modified to send the CI's environment variables (which contain secrets) elsewhere, and customers had to rotate every CI secret. Defense: no <code>curl | bash</code> in a job that holds secrets; install tools with pinned versions (<code>pip install checkov==3.4.14</code>); WRITE secrets exist only in the job behind the gate.</li>
<li><strong>Taking over a workflow and then a token (Ultralytics on PyPI, 12/2024).</strong> According to the PyPI blog, the attacker abused a GitHub Actions workflow to obtain a publishing token, and versions 8.3.41, 8.3.42, 8.3.45 and 8.3.46 were affected and removed; it was not a flaw in PyPI. Defense: exactly the approver gate and the <code>CODEOWNERS</code> on the workflow folder above, plus narrow, short-lived tokens.</li>
</ul>
<p>And one incident that is not a pipeline compromise but teaches the same lesson: S3 us-east-1, 02/2017. According to AWS's official description of the event, a command with a mistyped input removed more servers than intended. Defense at this lesson's layer: the plan counts what will be deleted <em>before</em> the click, and the log entry records the delete count <em>after</em> it. A reviewer should get used to one question: "how many things does this plan delete, and did I expect that number?"</p>

<h3>What the pipeline blocks, and what it does NOT block</h3>
<table><thead><tr><th>Event</th><th>Blocked?</th><th>Why / by what</th></tr></thead><tbody>
<tr><td>Two applies at once</td><td>Yes</td><td><code>concurrency</code> (one running, one waiting) + the backend's state lock at the apply step</td></tr>
<tr><td>Bad configuration reaching <code>main</code> (world-open port, public bucket)</td><td>Partly</td><td>Checkov blocks the rules it has; it does not read your intent</td></tr>
<tr><td>Someone applies from a laptop</td><td>Not blocked, but detected</td><td>The nightly check reports; the real block is to remove people's write access and leave it to CI</td></tr>
<tr><td>An approver clicks without looking</td><td>No</td><td>A gate only gives a person the <em>chance</em> to look; it does not make them look</td></tr>
<tr><td>Hand edits on the server</td><td>Not blocked, the checkable part is detected</td><td>The Ansible dry run has limits (documentation: only a simulation)</td></tr>
<tr><td>A repo admin bypasses the gate</td><td>No (by default)</td><td>You must turn the bypass off in settings and accept the cost in an emergency</td></tr>
<tr><td>Someone edits the log</td><td>Exposed if the last hash is stored elsewhere</td><td>Hash chain + bucket lock + a separately recorded last hash</td></tr>
</tbody></table>

<h3>What about cuongthai.com, and when is this not needed yet</h3>
<p>Honestly: today cuongthai.com is one VPS, one person, and a <code>deploy-nha.sh</code> script run by hand from the home machine, which already fixed the races (03/07, 06/07, 23/09) by dropping deploy-on-push and fixing the commit from the start. When one person clicks, the "approver" is you; a <code>prod-infra</code> gate is then worth only <em>making you stop for 30 seconds</em>. That is not nothing, but it is not a reason to set up five environments. The order worth doing, from cheap and valuable to costly:</p>
<ol>
<li><strong>Nightly drift check, read-only plan only</strong> (the Terraform part of <code>drift.yml</code>): a read-only token, no gate needed. It catches drift in what <em>Terraform manages</em>: DNS records, the firewall, buckets (someone edited by hand in a dashboard). It does <em>not</em> see the nginx files or the sshd drop-in, because Ansible manages those. The "written but not in effect" kind of incident seen with nginx and sshd is caught only by Ansible <code>--check</code> (partly, since it is only a simulation) and by tasks that verify the effective value such as <code>sshd -T</code> (lesson 12.2).</li>
<li><strong>Plan on PR and <code>fmt/validate</code></strong>: cheap, and you get a plan before merging.</li>
<li><strong>Apply from CI with a gate</strong> when a second person appears, or when you do not want the Cloudflare write key sitting on a laptop.</li>
<li><strong>An immutable log</strong> when outsiders (a customer, an auditor) need to see it; for a personal project, git history and run history are enough.</li>
<li><strong>Ansible from CI</strong> only once you have solved "by what route does the runner reach the machine" with a route you can accept.</li>
</ol>

<h3>If… then what</h3>
<table><thead><tr><th>If…</th><th>Then…</th></tr></thead><tbody>
<tr><td>The approver is away all day</td><td>The job sits at "Waiting". The next run in the same <code>concurrency</code> group takes the waiting slot, but the group has only <em>one</em> waiting slot: if one more run arrives, the older waiting run is cancelled and never runs (which is why the <code>scope</code> job diffs from the last green run, see the queue section above); name a backup approver, do not remove the gate. The artifact with the plan files is kept for only 1 day (<code>retention-days: 1</code>): approve later than that and the download step fails, so the whole run must be repeated. The maximum time a run may wait for approval: read GitHub's documentation, this lesson does not copy a number from memory.</td></tr>
<tr><td>Two PRs merge close together</td><td>The second run takes the waiting slot; if a third arrives, the second is replaced without ever running. Because <code>scope</code> diffs from the last green run, the replaced run's changes are still planned in the next run. Each run plans again on <code>main</code>, so the later plan reflects state after the earlier run. That is why the plan sits after the merge, not only on the PR.</td></tr>
<tr><td>Layer 20 dies midway, layer 10 already applied</td><td>The <code>results/</code> files say 10 "success", 20 "failure"; the log has two matching entries. Fix the cause and rerun: the new plan shows only what is left.</td></tr>
<tr><td>The read-only Cloudflare token expires</td><td>The nightly check exits 1 ("CHECK-FAILED") and the run goes red. Not silent, because the script separates exit 1 from exit 2.</td></tr>
<tr><td>Someone deletes the <code>prod-infra</code> environment</td><td>Nothing holds the apply job back any more. That is a repository setting change, not a code change: limit repo admin rights and look at GitHub's audit log (check the documentation for your plan).</td></tr>
</tbody></table>

<h3>How companies do it</h3>
<p>In an outsourcing company like FPT Software you often <em>inherit</em> a pipeline someone else wrote, and it is not necessarily GitHub Actions. The concepts travel with you; the names change with the customer's tool. The table is a map for quick reading; check each tool's documentation for exact names and configuration (the <a href="/courses/jenkins-gitlab-ci">Jenkins and GitLab CI</a> and <a href="/courses/azure-devops">Azure DevOps</a> courses will teach them in depth).</p>
<table><thead><tr><th>Concept in this lesson</th><th>GitHub Actions</th><th>GitLab CI</th><th>Jenkins</th><th>Azure DevOps</th></tr></thead><tbody>
<tr><td>Approval gate</td><td><code>environment</code> + required reviewers</td><td>protected environments, <code>when: manual</code> jobs</td><td>the <code>input</code> step</td><td>Environments with approvals and checks</td></tr>
<tr><td>Plan first, apply that same file later</td><td>artifact + hash</td><td>artifacts</td><td>stash/archiveArtifacts</td><td>pipeline artifacts</td></tr>
<tr><td>Scheduled run</td><td><code>schedule</code></td><td>pipeline schedules</td><td>cron trigger</td><td>scheduled triggers</td></tr>
</tbody></table>
<p>An intern DevOps in week one is usually <em>not</em> yet allowed to approve or apply. What you can do that has value: read the pipeline's run history, read a plan until you can say "what does it delete, what does it replace", know why a job is "Waiting", find out who the approvers are, and report any <code>continue-on-error</code> step or an action pinned to <code>@main</code>. The company may use another tool (Atlantis, HCP Terraform; see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">lesson 11.3</a>) to do the same job; the core idea does not change: <em>no applying from laptops, every change has a plan attached and an approver, every apply leaves a trace</em>.</p>

<h3>Interviewers will ask</h3>
<h4>1. (Intern/fresher) Why apply from CI instead of from a laptop?</h4>
<p><strong>Model answer:</strong> A laptop holds the write key, so losing the laptop means losing production; applying from a personal machine uses whatever code is on it, which may not be pulled, and nobody sees it. CI applies merged code, through an approver, holds the write key only when needed, and leaves history. <strong>Follow-up:</strong> "What if CI is compromised?" — the write key sits in an environment with approvers, branches are restricted, and tokens are narrow. <strong>Common mistake:</strong> answering "because it is convenient" or "because it is professional"; talk about keys, code, approvers and traces.</p>
<h4>2. (Intern/fresher) Why apply the plan file instead of running a bare <code>terraform apply</code>?</h4>
<p><strong>Model answer:</strong> A bare apply plans again and immediately does what it sees, which may differ from what the approver read (someone changed the infrastructure or state while waiting). Applying the plan file does exactly what was approved, or refuses if state has changed. <strong>Follow-up:</strong> "What is the hash for?" — to know the applied file is the approved file, not changed or damaged. <strong>Common mistake:</strong> thinking the plan file is secure; the Terraform documentation treats it as something that may contain sensitive data.</p>
<h4>3. (1–2 years) Nightly drift check: how do you handle the exit codes?</h4>
<p><strong>Model answer:</strong> <code>plan -detailed-exitcode</code>: 0 means match, 2 means a difference, 1 means error. Exit 2 opens (or updates) an issue for that layer; exit 1 turns the run red and reports "the check is broken", because a night we could not check is worse than a night with drift. I do not auto-apply; a human decides whether to change the code or force reality back. <strong>Follow-up:</strong> "And Ansible?" — <code>--check</code> exits 0 even if it would change things, so read the <code>changed</code> count in the recap, and remember a dry run is only a simulation. <strong>Common mistake:</strong> treating every non-zero code as "drift", or letting the night job apply.</p>
<h4>4. (3+ years) Design a pipeline for many layers and environments. Who guards the guard?</h4>
<p><strong>Model answer:</strong> Select touched layers from the diff (including through shared modules), plan again after merge, split environments by secret (read-only plan, write apply, machine configuration, audit), concurrency that never cancels the running run (but has only one waiting slot, so diff from the last green run). For the guarding: <code>CODEOWNERS</code> on workflows, required checks, no admin bypass, actions pinned by SHA, a script that checks the workflows themselves, and a log written by a job with its own credentials, stored where it cannot be overwritten. <strong>Follow-up:</strong> "Can a PR change the workflow?" — with <code>pull_request</code> the run is on the merge commit, so yes; hence code owners and automated checks. <strong>Common mistake:</strong> putting all secrets in one job, or believing "there is an approval" is enough.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>ci/tang-bi-anh-huong.sh</code> on your own repo from 12.1 (rename the two backend files to match layer names). Try four cases: change one layer, change a shared module, change a backend file, change an unrelated file. Write down which case the script answers <code>[]</code> that it should have caught.</li>
<li>Create two log entries with <code>ci/nhat-ky.mjs</code> from a real plan file of yours, then do cases C and D of the log section by hand (edit one entry and recompute only its hash; then recompute the whole chain). Note which one is exposed when there is no last hash recorded elsewhere.</li>
<li>Add one rule to <code>ci/kiem-pipeline.mjs</code> (for example: a job with <code>id-token: write</code> and no <code>environment</code>) and one breakage that proves the rule catches it.</li>
<li>(On your GitHub) Give a trial repo an environment with a reviewer and watch the job stop at "Waiting".</li>
<li>Build the three commits of the queue trap (run 1 base, run 2 touches layer 10, run 3 touches only layer 20) and run the layer-selection script with two different comparison bases.</li>
</ol><p><strong>Done when:</strong> you have (a) a four-case table with the script's answers, (b) two runs of <code>nhat-ky-kiem.mjs</code>: one "chain intact", one <code>BROKEN</code> after a hand edit, (c) your new rule prints <code>FAIL</code> on the broken copy and no <code>FAIL</code> on the original, (d) the two answers of step 5: against the run 2 commit only <code>20-data</code> shows up, against the run 1 commit <code>10-network</code> shows up too.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">pipeline</span><span class="v">The automatic chain of steps from a code change to the result on a real machine.</span></div>
<div class="kv"><span class="k">gate</span><span class="v">A point where the pipeline must stop, because a check is red or a human must approve.</span></div>
<div class="kv"><span class="k">environment (GitHub)</span><span class="v">A group of rules and secrets attached to a job: approvers, allowed branches.</span></div>
<div class="kv"><span class="k">plan file</span><span class="v">A saved plan; applying it does exactly what was approved.</span></div>
<div class="kv"><span class="k">drift</span><span class="v">The real world differs from the code and the state.</span></div>
<div class="kv"><span class="k">check mode (Ansible)</span><span class="v">A trial run that changes nothing; a simulation, not a contract.</span></div>
<div class="kv"><span class="k">CODEOWNERS</span><span class="v">A file listing who must review changes to which folder.</span></div>
<div class="kv"><span class="k">hash chain</span><span class="v">Each entry carries the hash of the one before, so editing one entry breaks the ones after it.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An IaC pipeline is a chain: scan and plan on the PR, plan again after merge (read-only, <code>-lock=false</code>), an approval gate, apply exactly the approved file, then a log.</li>
<li>Choose work from the diff (including through shared modules) and <em>test the cases that should have been caught</em>: a gate that silently skips is the most dangerous bug. Because <code>concurrency</code> has only one waiting slot, diff from the last green run, not from <code>github.event.before</code>.</li>
<li>Terraform has a plan file as its contract; Ansible has none, so the dry run is a smoke test and the verification tasks at the end of the playbook are the evidence.</li>
<li>Checkov is a gate only when nobody can switch it off: <code>CODEOWNERS</code>, <code>required status checks</code> (require <code>pr-gate</code>, because a skipped job counts as passed), and a script that checks the workflows themselves.</li>
<li>The nightly check has three outcomes (match, drift, check broken) and only reports, it never fixes.</li>
<li>A hash-chained log only <em>exposes</em> tampering; to <em>prevent</em> it you need storage that cannot be overwritten and the last hash kept elsewhere.</li>
</ul>

<h3>📚 Further reading</h3>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — secure use reference</span><span class="lc-sub">How to pin actions, limit token permissions, and the ways workflows get abused; read it before letting a workflow hold write secrets.</span></span>
</a>
<a class="link-card" href="https://www.checkov.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Checkov</span><span class="lc-sub">Official documentation: command-line options, the policy index, skipping a rule with a reason, scanning plans.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Ansible — validating tasks: check mode and diff mode</span><span class="lc-sub">What check mode does and does not do, <code>check_mode:</code>, <code>ansible_check_mode</code>, <code>diff: false</code>.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/buckets/bucket-locks/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 — bucket locks</span><span class="lc-sub">Lock a bucket so nobody can delete or overwrite objects for a period: the base of an append-only log.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform — the plan command</span><span class="lc-sub"><code>-out</code>, <code>-detailed-exitcode</code>, <code>-lock</code> and the warnings about plan files.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory GHSA-mrrh-fwg8-r2c3 (tj-actions/changed-files)</span><span class="lc-sub">A popular action modified with injected code, and the lesson of pinning actions by commit.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS — description of the S3 event in us-east-1 (02/2017)</span><span class="lc-sub">A command with a mistyped input, and why a plan that counts what will be deleted is a good habit.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">A script downloaded in CI was modified to take secrets: why never <code>curl | bash</code> in a job that holds keys.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.3 · Một đường ống cho cả hệ thống</span>
<h2>Một đường ống duy nhất đưa Terraform và Ansible lên production: quét trước khi merge, người duyệt trước khi chạm máy thật, kiểm drift mỗi đêm, và nhật ký cho mọi lần apply</h2>
<p class="lead">Bài 12.1 dựng cái hộp (máy, DNS, bucket), bài 12.2 dựng đồ trong hộp (siết SSH, Docker, nginx, LabFlow, sao lưu). Cả hai đang chạy từ laptop của bạn. Bài này đưa cả hai vào MỘT đường ống GitHub Actions: pull request bị quét và có bản plan, merge xong thì plan lại, hai cổng người duyệt đứng trước Terraform và Ansible, mỗi đêm một lượt kiểm drift, và mỗi lần apply để lại một dòng nhật ký không sửa lặng lẽ được. Học xong bạn đọc được, sửa được và <em>bảo vệ được</em> một pipeline IaC như intern DevOps sẽ gặp ở tuần đầu.</p>
<p><strong>Cần có:</strong> repo của bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-1-terraform">12.1</a> (hai tầng Terraform) và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2</a> (kho Ansible); phần ghép từng mảnh nằm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1</a> (plan trên PR, apply sau merge), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a> (thông tin xác thực trong CI), <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3</a> (Checkov) và <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a> (drift). Bài này không dạy lại từng mảnh mà <em>ghép</em> chúng cho một hệ thống có hai công cụ. Node 22+ và git cho phần chạy thử. <strong>Ba loại nội dung, ghi rõ từng chỗ:</strong> (1) chạy thật ở máy soạn: Terraform 1.5.7 (với <code>terraform_data</code> và module cục bộ), git, bash, jq, actionlint 1.7.12, shellcheck 0.11.0, js-yaml, và các script Node của bài; (2) lệnh cho bạn gõ trên GitHub và máy ảo của bạn (workflow chạy thật, Checkov, Ansible, Cloudflare): chỉ in, kèm khung "Chưa chạy trong bài"; (3) <strong>mô phỏng</strong> bằng Node, đầu ra mở bằng dòng <code>MÔ PHỎNG (không phải … thật)</code>. Máy soạn không có Checkov và Ansible nên bài không có dòng output nào của chúng. Số đo lấy trên macOS arm64, Node 26.8.1, một lần chạy; máy bạn sẽ khác.</p>

<h3>Từ ba tay cầm đến một đường ống</h3>
<p>Hình dung một sân bay. Hành khách (thay đổi của bạn) phải qua <em>soi hành lý</em> (quét tĩnh), <em>kiểm vé</em> (plan: bạn định đi đâu), rồi mới tới <em>cổng lên máy bay</em> nơi có nhân viên đứng (người duyệt). Lên máy bay xong, mọi chuyến đều được ghi vào sổ của hãng. Ngoài ra, mỗi đêm có người đi kiểm các máy bay đang đỗ xem có ai lén thay đồ bên trong không (kiểm drift). Hôm nay ở cuongthai.com chẳng có sân bay nào: bạn tự cầm vali, tự bay.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Pull request</span><span class="lz-t">Quét + plan</span><span class="lz-d">fmt, validate, Checkov; plan chỉ cho tầng bị đụng. Token chỉ-đọc.</span></div>
<div class="lz-step"><span class="lz-k">2 · Merge</span><span class="lz-t">Plan lại trên main</span><span class="lz-d">Một tệp plan mỗi tầng, kèm mã băm. Plan của PR có thể đã cũ.</span></div>
<div class="lz-step"><span class="lz-k">3 · Cổng prod-infra</span><span class="lz-t">Người duyệt</span><span class="lz-d">Chỉ sau đây token GHI Cloudflare và khoá ghi state mới mở.</span></div>
<div class="lz-step"><span class="lz-k">4 · Apply</span><span class="lz-t">Đúng tệp đã duyệt</span><span class="lz-d">Kiểm băm, rồi <code>terraform apply</code> tệp plan, theo thứ tự tầng.</span></div>
<div class="lz-step"><span class="lz-k">5 · Cổng prod-config</span><span class="lz-t">Ansible</span><span class="lz-d">Dry run, rồi chạy thật; khoá SSH chỉ tồn tại trong job này.</span></div>
<div class="lz-step"><span class="lz-k">6 · Nhật ký</span><span class="lz-t">Một mục mỗi lần</span><span class="lz-d">Job riêng, thông tin xác thực riêng, nối nhau bằng mã băm.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environment, và CON NGƯỜI như một biện pháp kiểm soát</a>: <code>environment</code> gắn người duyệt vào một job và giữ bí mật của môi trường đó cho tới khi có người bấm duyệt. Cũng ở khoá đó, <a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">1.3 — schedule, và nó THẬT SỰ trễ tới đâu</a> nói vì sao một lượt chạy theo lịch có thể lệch giờ. Bài này dùng cả hai làm nền và không giảng lại; nó hỏi câu khó hơn: khi hạ tầng có <em>hai</em> công cụ, <em>hai</em> loại bí mật và <em>nhiều</em> tầng, đường ống phải xếp thế nào để không ai (kể cả chính bạn lúc mệt) đi vòng qua được?</p></div>
<p>Bảng dưới cho thấy bài này mới ở đâu so với các bài bạn đã đọc.</p>
<table><thead><tr><th>Việc</th><th>Đã dạy ở</th><th>Bài này thêm gì</th></tr></thead><tbody>
<tr><td>Plan trên PR, apply sau merge, khoá concurrency</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1</a> (một thư mục Terraform)</td><td>Nhiều tầng có thứ tự, chỉ plan tầng bị đụng, kèm một cổng thứ hai cho Ansible</td></tr>
<tr><td>Bí mật CI, token hẹp</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a></td><td>Bốn nhóm bí mật tách theo environment: plan, apply, cấu hình máy, nhật ký</td></tr>
<tr><td>Quét Checkov</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3</a> (máy quét là gì, cách đọc kết quả)</td><td>Biến nó thành <em>cổng</em>: ai tắt được, và cách phát hiện khi có người tắt</td></tr>
<tr><td>Drift, kiểm định kỳ</td><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a> (một thư mục DNS)</td><td>Ba mã thoát, mỗi tầng một issue, và drift của Ansible (mã thoát của <code>--check</code> không đủ)</td></tr>
<tr><td>Nhật ký apply</td><td>chưa bài nào</td><td>Mục nhật ký nối bằng mã băm, tự tay phá thử để thấy nó bắt được gì và <em>không</em> bắt được gì</td></tr>
</tbody></table>

<h3>Bước 0: kiểm kê, hôm nay cuongthai.com "deploy" bằng gì</h3>
<p>Trước khi dựng đường ống, hỏi: việc này ai làm, và nó đã hỏng ở đâu? Bảng dưới dùng đúng những gì nhật ký vận hành của cuongthai.com đã ghi.</p>
<table><thead><tr><th>Hôm nay</th><th>Đã xảy ra</th><th>Phần tử của đường ống trả lời nó</th></tr></thead><tbody>
<tr><td>Deploy bằng script chạy tay từ máy nhà; GitHub Actions chỉ chạy lint và typecheck</td><td>03/07/2026: hai quy trình deploy tự chạy khi push đua nhau, feed trả lỗi 500. 06/07/2026: lại đua khi tạo lại container backend</td><td><code>concurrency</code> với <code>cancel-in-progress: false</code> (không huỷ lượt đang chạy; nhưng chỉ có một chỗ chờ, lượt chờ cũ bị thay bởi lượt mới hơn)</td></tr>
<tr><td>Bí mật nằm ở <code>/opt/…/.env</code> trên VPS</td><td>10/10/2026: máy cá nhân chạy test với khoá R2 thật, rác nằm trên bucket production</td><td>Bí mật <em>ghi</em> chỉ nằm trong environment có người duyệt; PR chỉ cầm token chỉ-đọc</td></tr>
<tr><td>Script đẩy <code>HEAD</code> lúc đẩy</td><td>23/09/2026: 26 commit chưa deploy lọt lên GitHub</td><td>Mỗi job làm việc trên đúng một mã commit (<code>GITHUB_SHA</code>) và đúng một tệp plan có mã băm</td></tr>
<tr><td>Nhiều phiên cùng bấm phát hành app desktop</td><td>19–20/08/2026: 11 lần tăng số phiên bản trong 4,5 giờ, có bản chưa bao giờ được phát hành</td><td>Nhật ký: ai, lúc nào, commit nào, kết quả gì, để không phải đoán "ai đã bấm"</td></tr>
<tr><td>Sửa tay trên máy chủ (nginx, drop-in sshd)</td><td>Tệp ghi bằng <code>mv</code> đổi inode nên container giữ tệp cũ; drop-in <code>70-…</code> thua <code>50-cloud-init</code>: "đã ghi" không có nghĩa "có hiệu lực"</td><td>Kiểm đêm của <em>Ansible</em> (<code>--check</code>, chỉ bắt được một phần) và task kiểm <em>giá trị hiệu lực</em> trong role (<code>sshd -T</code>, bài 12.2). Plan của Terraform không nhìn thấy các tệp này</td></tr>
</tbody></table>

<h3>Cây repo và ba workflow</h3>
<p>Bài này thêm ba thứ vào repo của 12.1 và 12.2: ba tệp workflow, một thư mục <code>ci/</code> chứa các script nhỏ (mỗi script làm đúng một việc, chạy được trên laptop y như trên runner), và một tệp <code>CODEOWNERS</code>. Một điều nhỏ nhưng quan trọng: tệp backend phải đặt tên <em>giống tên tầng</em> (<code>backend/10-network.hcl</code>), vì script sinh đường dẫn từ tên tầng. Lúc soạn bài, chính tôi đặt <code>network.hcl</code> theo bài 12.1 và script chọn tầng im lặng trả về rỗng; chạy thử mới thấy. Bạn sẽ thấy lại chỗ đó ở mục sau.</p>
<pre><code class="language-text">.github/
  CODEOWNERS               ai phải duyệt khi sửa pipeline
  workflows/
    pr.yml                 pull request: quét + plan
    apply.yml              sau merge: plan, duyệt, apply, Ansible, nhật ký
    drift.yml              mỗi đêm: Terraform và Ansible
backend/
  10-network.hcl           tên tệp = tên tầng
  20-data.hcl
ci/
  tang-bi-anh-huong.sh     thay đổi này đụng tầng nào?
  drift-tang.sh            kiểm một tầng, trả mã 0/2/1
  nhat-ky.mjs              ghi một mục nhật ký
  nhat-ky-kiem.mjs         kiểm cả chuỗi nhật ký
  kiem-pipeline.mjs        ai canh người canh? (kiểm chính các workflow)
  requirements-ci.txt      ansible-core và checkov, ghim phiên bản
live/prod/10-network, 20-data   (từ bài 12.1)
modules/server, dns             (từ bài 12.1)
ansible/                        (từ bài 12.2)</code></pre>

<h3>Chọn đúng việc: chỉ plan tầng bị đụng</h3>
<p>Repo có hai tầng Terraform và một kho Ansible. Sửa một dòng ở bucket dữ liệu mà plan cả DNS thì chậm, ồn, và cần thêm token. Sửa module <code>dns</code> mà chỉ plan tầng dữ liệu thì <em>bỏ sót</em>. Script dưới đây hỏi git "tệp nào đổi", rồi trả lời ba câu: tầng Terraform nào bị đụng (kể cả gián tiếp qua module dùng chung), có đụng Ansible không, có đụng chính pipeline không. Tầng được in theo thứ tự tên, nên <code>10-network</code> luôn đứng trước <code>20-data</code>, đúng thứ tự apply.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# In ra những phần nào của repo bị một thay đổi đụng tới, thành một dòng JSON.
# Cách dùng: ci/tang-bi-anh-huong.sh &lt;nhánh-gốc|all&gt; &lt;nhánh-đầu&gt;
set -euo pipefail

base="&#36;{1:?base ref}"
head="&#36;{2:?head ref}"
if [ "$base" = "all" ]; then
  changed="$(git ls-tree -r --name-only "$head")"
else
  changed="$(git diff --name-only "$base...$head")"
fi

layers=()
# Thư mục xếp theo thứ tự apply: 10-network trước 20-data
while IFS= read -r layer; do
  name="$(basename "$layer")"
  hit=0
  while IFS= read -r path; do
    [ -z "$path" ] &amp;&amp; continue
    case "$path" in
      "$layer"/*) hit=1 ;;
      "backend/$name.hcl") hit=1 ;;
      modules/*)
        mod="$(echo "$path" | cut -d/ -f2)"
        if grep -qs "modules/$mod&#92;"" "$layer"/*.tf; then hit=1; fi
        ;;
    esac
  done &lt;&lt;&lt; "$changed"
  if [ "$hit" -eq 1 ]; then layers+=("$layer"); fi
done &lt; &lt;(find live -mindepth 2 -maxdepth 2 -type d | sort)

ansible=false
pipeline=false
if grep -q '^ansible/' &lt;&lt;&lt; "$changed"; then ansible=true; fi
if grep -qE '^(&#92;.github|ci)/' &lt;&lt;&lt; "$changed"; then pipeline=true; fi

printf '%s&#92;n' "&#36;{layers[@]+"&#36;{layers[@]}"}" | jq -R -s -c &#92;
  --argjson ansible "$ansible" --argjson pipeline "$pipeline" &#92;
  '{terraform: (split("&#92;n") | map(select(length &gt; 0))), ansible: $ansible, pipeline: $pipeline}'</code></pre>
<p>Chạy thật trên một kho git tạm (bản sao của repo), mỗi lần một thay đổi khác:</p>
<div class="out"># sửa tầng dữ liệu
$ ci/tang-bi-anh-huong.sh main thu-1
{"terraform":["live/prod/20-data"],"ansible":false,"pipeline":false}
…
# sửa module dns (chỉ tầng 10 dùng)
$ ci/tang-bi-anh-huong.sh main thu-2
{"terraform":["live/prod/10-network"],"ansible":false,"pipeline":false}
…
# sửa module server
$ ci/tang-bi-anh-huong.sh main thu-3
{"terraform":["live/prod/10-network"],"ansible":false,"pipeline":false}
…
# sửa tệp backend của tầng 20
$ ci/tang-bi-anh-huong.sh main thu-4
{"terraform":["live/prod/20-data"],"ansible":false,"pipeline":false}
…
# sửa role nginx của Ansible
$ ci/tang-bi-anh-huong.sh main thu-5
{"terraform":[],"ansible":true,"pipeline":false}
…
# sửa workflow
$ ci/tang-bi-anh-huong.sh main thu-6
{"terraform":[],"ansible":false,"pipeline":true}
…
# sửa cả hai tầng Terraform
$ ci/tang-bi-anh-huong.sh main thu-7
{"terraform":["live/prod/10-network","live/prod/20-data"],"ansible":false,"pipeline":false}
…
# chỉ thêm một tệp ghi chú
$ ci/tang-bi-anh-huong.sh main thu-8
{"terraform":[],"ansible":false,"pipeline":false}</div>
<p>Đọc kết quả: sửa <code>modules/dns</code> chỉ kéo tầng 10 vào, vì chỉ tầng đó gọi module này. Sửa workflow không chạm hạ tầng nhưng bật cờ <code>pipeline</code>. Một tệp ghi chú không đụng gì. Ở lần chạy đầu của chính tôi, dòng "sửa tệp backend của tầng 20" trả về <code>[]</code>, vì tệp lúc đó tên <code>data.hcl</code> chứ chưa phải <code>20-data.hcl</code>. Một cổng im lặng bỏ sót là loại lỗi nguy hiểm nhất của pipeline, nên hãy luôn thử các ca "đáng lẽ phải bắt".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng bộ lọc <code>paths:</code> của trigger thay cho một job <code>scope</code>.</strong> Khi workflow bị bỏ qua vì bộ lọc đường dẫn, các kiểm tra bắt buộc của nhánh có thể không bao giờ báo kết quả và PR kẹt ở "đang chờ" (trang tài liệu GitHub về xử lý sự cố required status checks mô tả hành vi này; hãy đọc lại trang đó). Cách của bài: workflow <em>luôn chạy</em>, job <code>scope</code> quyết định job nào làm việc, job bị bỏ qua được tính là đã qua. Cái giá: bạn phải tự kiểm script chọn tầng, như bảng trên.</p></div>

<h3>Pull request: ba chốt chạy song song</h3>
<p>Workflow <code>pr.yml</code> có năm job. <code>scope</code> ở trên. <code>checkov</code> chạy luôn, không phụ thuộc <code>scope</code>, vì một cấu hình sai ở tầng khác vẫn là cấu hình sai. <code>plan</code> chạy theo ma trận (mỗi tầng bị đụng một lượt) và chỉ cầm token chỉ-đọc. <code>ansible-static</code> chỉ kiểm cú pháp, không chạm máy nào. <code>gate</code> (tên check <code>pr-gate</code>) chờ cả bốn job kia và là cái duy nhất bảo vệ nhánh cần bắt buộc; lý do ở mục "Cổng merge" ngay dưới.</p>
<pre><code class="language-yaml">…
  plan:
    needs: scope
    if: needs.scope.outputs.layers != '[]'
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    strategy:
      fail-fast: false
      matrix:
        include: &#36;{{ fromJSON(needs.scope.outputs.layers) }}
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_READ_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_READ_SECRET }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - run: terraform -chdir="&#36;{{ matrix.layer }}" init -input=false -backend-config="&#36;{{ github.workspace }}/backend/&#36;{{ matrix.name }}.hcl"
      - run: terraform -chdir="&#36;{{ matrix.layer }}" validate
      - name: Plan, read-only - no lock, nothing is written
        run: |
          {
            echo "### Plan for &#36;{{ matrix.layer }}"
            echo '&#96;&#96;&#96;'
            terraform -chdir="&#36;{{ matrix.layer }}" plan -input=false -no-color -lock=false
            echo '&#96;&#96;&#96;'
          } &gt;&gt; "$GITHUB_STEP_SUMMARY"
…
  # Check duy nhất cần bắt buộc trong bảo vệ nhánh. Một job bị bỏ qua có chủ ý được tính
  # là đạt; job đỏ hoặc bị huỷ thì không.
  gate:
    name: pr-gate
    needs: [scope, checkov, plan, ansible-static]
    if: always()
    runs-on: ubuntu-24.04
    timeout-minutes: 2
    steps:
      - name: Fail if any needed job failed or was cancelled
        env:
          RESULTS: &#36;{{ toJSON(needs.*.result) }}
        run: |
          echo "$RESULTS"
          jq -e 'all(. != "failure" and . != "cancelled")' &lt;&lt;&lt; "$RESULTS"</code></pre>
<p>Hai chi tiết đáng chú ý. Một, <code>plan</code> dùng <code>-lock=false</code>: tài liệu Terraform ghi cờ này "nguy hiểm nếu người khác chạy lệnh đồng thời trên cùng workspace", nhưng plan của PR chỉ <em>đọc</em> state nên không cần khoá, và có hai lý do để không để nó lấy khoá. Một: khoá chỉ được giữ trong lúc lệnh plan chạy, không phải suốt thời gian PR mở; nhưng nhiều PR cùng đẩy commit thì nhiều lượt plan chạy song song, tranh khoá với nhau và với lần apply thật, làm chúng chậm hoặc chặn nhau (bài 11.1 đã giải thích kỹ). Hai: backend S3/R2 khoá bằng cách <em>ghi một object khoá</em> (<code>use_lockfile</code>), mà token của PR chỉ-đọc, không ghi được object đó; đòi khoá thì plan đỏ vì lỗi quyền. Cái giá của <code>-lock=false</code>: nếu có apply đang chạy dở, plan có thể đọc một state nửa vời, nên bản plan của PR chỉ để tham khảo; cái được apply là tệp plan lập lại sau merge. Hai, kết quả plan được ghi vào <em>tóm tắt của lượt chạy</em> (<code>GITHUB_STEP_SUMMARY</code>) chứ không bình luận vào PR; cách bình luận "dính một chỗ" đã nằm ở 11.1.</p>
<h4>Cổng merge: <code>required status checks</code> và bảo vệ nhánh</h4>
<p>Job đỏ chưa chặn được ai nếu nhánh <code>main</code> không bắt buộc nó. Cái cổng thật sự nằm ở <em>cài đặt kho</em>, không nằm trong tệp workflow: Settings → Branches (hoặc Rulesets) → quy tắc cho <code>main</code>. Làm theo thứ tự:</p>
<ol>
<li>Bật "Require a pull request before merging", "Require review from Code Owners" và "Require status checks to pass before merging"; bật luôn "Do not allow bypassing the above settings" (nếu không, quản trị viên mặc định đi vòng được).</li>
<li>Chọn check theo <em>tên job</em>. Ô tìm kiếm chỉ gợi ý check đã chạy xong trong kho; tài liệu GitHub ghi một required check phải "completed successfully in the chosen repository during the past seven days". Vậy hãy mở một PR thử cho workflow chạy ít nhất một lần <em>trước</em> khi cài quy tắc, nếu không check không hiện trong danh sách.</li>
<li>Chỉ chọn <code>checkov</code> và <code>pr-gate</code>. Job <code>pr-gate</code> (cuối <code>pr.yml</code>) <em>chờ</em> <code>scope</code>, <code>checkov</code>, <code>plan</code>, <code>ansible-static</code> và đỏ nếu bất kỳ job nào đỏ hoặc bị huỷ, nên bốn check kia đã được bao trong một cổng.</li>
<li>Đừng chọn <code>plan</code> theo tên. Job ma trận sinh <em>một check mỗi tầng</em>, tên kèm giá trị ma trận (tài liệu GitHub không nêu cách đặt tên nên bài không chép cú pháp: mở tab Checks của một PR thật mà đọc). Tầng nào bị đụng thì đổi theo PR, nên không có tên cố định để bắt buộc; và khi không tầng nào bị đụng thì <code>plan</code> bị bỏ qua, không có check nào để chờ.</li>
<li>Nhớ một điều dễ quên: <strong>job bị bỏ qua vì điều kiện <code>if</code> báo "Success" và được tính là đạt</strong> (tài liệu GitHub: "A job that is skipped will report its status as Success. It will not prevent a pull request from merging, even if it is a required check"). Nếu <code>scope</code> chết thì <code>plan</code> bị bỏ qua và trông như "xanh"; <code>pr-gate</code> có <code>if: always()</code> nên vẫn chạy, nhìn thấy <code>scope</code> đỏ và đỏ theo. Chính vì vậy mới cần một job gác cuối.</li>
<li>Tên job phải <em>khác nhau giữa các workflow</em> (tài liệu GitHub: trùng tên có thể làm kết quả check mơ hồ và chặn PR). <code>pr.yml</code> và <code>apply.yml</code> đều có job <code>scope</code> và <code>plan</code>; đó là thêm một lý do để chỉ bắt buộc <code>checkov</code> và <code>pr-gate</code>, những tên chỉ có ở <code>pr.yml</code>.</li>
</ol>
<table><thead><tr><th>Check</th><th>Bắt buộc?</th><th>Vì sao</th></tr></thead><tbody>
<tr><td><code>pr-gate</code></td><td>Có</td><td>Gộp bốn job; luôn chạy (<code>always()</code>) nên không bao giờ "biến mất"</td></tr>
<tr><td><code>checkov</code></td><td>Có</td><td>Tên cố định, chỉ có ở <code>pr.yml</code>; không phụ thuộc <code>scope</code></td></tr>
<tr><td><code>scope</code></td><td>Không (qua <code>pr-gate</code>)</td><td>Trùng tên với job của <code>apply.yml</code></td></tr>
<tr><td><code>plan</code> (ma trận)</td><td>Không (qua <code>pr-gate</code>)</td><td>Tên đổi theo tầng; bị bỏ qua thì tính là đạt</td></tr>
<tr><td><code>ansible-static</code></td><td>Không (qua <code>pr-gate</code>)</td><td>Có thể bị bỏ qua khi PR không đụng <code>ansible/</code></td></tr>
</tbody></table>
<p>Khối mã phía trên đã gồm job <code>plan</code> và job <code>pr-gate</code> của <code>pr.yml</code> (toàn văn ở mục "Mã đầy đủ để chép"). Đừng thay <code>pr-gate</code> bằng bộ lọc <code>paths:</code> trên trigger: tài liệu GitHub ghi workflow bị bỏ qua vì bộ lọc thì check của nó kẹt ở "Pending" và chặn merge, và khuyên tránh bắt buộc workflow có thể bị bỏ qua.</p>

<h3>Checkov chặn cấu hình sai: biến máy quét thành một cái cổng</h3>
<p>Ở bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3</a> Checkov là người thanh tra đọc bản vẽ. Ở đây nó là <em>cổng</em>: hễ có kiểm tra thất bại thì lệnh thoát với mã khác 0, job đỏ, và nhánh bảo vệ không cho merge. Tài liệu CLI của Checkov ghi <code>--soft-fail</code> làm lệnh "luôn trả mã 0", nên dòng lệnh trong <code>pr.yml</code> cố ý không có nó, và job cũng không có <code>continue-on-error</code>. Cờ <code>-d</code> chọn thư mục, <code>--framework terraform</code> chọn loại tệp, <code>--compact</code> và <code>--quiet</code> rút gọn đầu ra (đều có trong tài liệu).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Checkov) — trên máy bạn, cần thấy:</strong> <code>pip install checkov==3.4.14</code> rồi <code>checkov -d . --framework terraform --compact --quiet</code> trong repo; kết quả là danh sách kiểm tra thất bại (nếu có) và mã thoát khác 0 khi có thất bại. Đạt khi: <code>echo $?</code> in ra số khác 0 sau khi bạn cố ý đặt một cổng mở cho cả thế giới trong tệp <code>.tf</code> thử, và in 0 sau khi sửa. Bài này không khẳng định Checkov có quy tắc nào cho từng tài nguyên Cloudflare: hãy đọc danh mục chính sách trên trang chính thức. Muốn quét bản plan thay vì mã, tài liệu Checkov có quy trình <code>terraform show -json</code> rồi <code>checkov -f tfplan.json</code>, kèm lời cảnh báo nên làm trong pipeline an toàn vì plan có thể chứa bí mật.</p></div>
<p>Cái cổng chỉ có giá trị khi không ai tắt được nó. Và ai cũng tắt được nó theo một cách rất tự nhiên: <strong>sửa chính tệp workflow trong PR</strong>. Với sự kiện <code>pull_request</code>, tài liệu GitHub ghi workflow chạy trên <em>commit merge</em> của PR vào nhánh đích, tức là chứa luôn thay đổi của PR. Một dòng <code>continue-on-error: true</code> hoặc <code>--soft-fail</code> được thêm vào là cổng thành đồ trang trí, và nếu người duyệt chỉ nhìn các tệp <code>.tf</code> thì không ai thấy.</p>
<p>Ba lớp phòng, cùng nhau:</p>
<ul>
<li><strong>Người</strong>: tệp <code>CODEOWNERS</code> bắt buộc người trong nhóm hạ tầng duyệt khi đụng <code>.github/</code>, <code>ci/</code>, <code>live/</code>. Tài liệu GitHub: bật "Require review from Code Owners" trong bảo vệ nhánh thì PR đụng mã có chủ phải được chủ đó duyệt. Chú ý: mặc định, quản trị viên kho <em>không bị</em> các quy tắc bảo vệ nhánh ràng buộc, trừ khi bạn bật "Do not allow bypassing the above settings".</li>
<li><strong>Máy</strong>: một script đọc chính các workflow và kiểm các quy tắc mà người duyệt hay quên. Bài này viết sẵn <code>ci/kiem-pipeline.mjs</code> (mô phỏng, luật tự viết, không phải công cụ có tên). Nó chạy ngay trong <code>pr.yml</code> hoặc như một hook trước khi commit.</li>
<li><strong>Cấu trúc</strong>: tách <em>quyền chạy</em> khỏi <em>quyền sửa luật chạy</em>, ví dụ bằng workflow bắt buộc ở cấp tổ chức; tính năng này phụ thuộc gói và cấu hình, hãy kiểm trang rulesets của GitHub thay vì tin vào trí nhớ của tôi.</li>
</ul>
<p>Chạy thật script kiểm trên ba workflow của kho, rồi <em>phá</em> từng chỗ trên bản sao để xem luật có bắt không:</p>
<div class="out">MÔ PHỎNG (không phải actionlint hay Checkov thật) — luật tự viết theo tài liệu GitHub Actions: environment, permissions, concurrency, secure use

== A. ba workflow thật của kho: 0 FAIL, 9 cảnh báo ==

== B. phá từng chỗ trên bản sao: luật có bắt không? ==
m1 (thêm continue-on-error: true vào job checkov): BẮT ĐƯỢC
    no-bypass: job has continue-on-error: a red job no longer stops anything
m2 (thêm --soft-fail vào lệnh checkov): BẮT ĐƯỢC
    no-bypass: --soft-fail makes the scanner always exit 0
m3 (xoá hẳn bước checkov): BẮT ĐƯỢC
    checkov: pr.yml no longer runs checkov
m4 (bỏ environment khỏi job apply-infra): BẮT ĐƯỢC
    gate: a real apply/playbook run with no environment: nobody has to approve it
m5 (apply không qua tệp plan): BẮT ĐƯỢC
    plan-file: terraform apply without a saved plan file: it plans again and applies what it finds
m6 (đổi cancel-in-progress sang true): BẮT ĐƯỢC
    concurrency: cancel-in-progress is not false: a new push can kill an apply halfway
m7 (đổi pull_request thành pull_request_target): BẮT ĐƯỢC
    trigger: pull_request_target runs with secrets on code from the PR
m8 (job plan trên PR đọc token GHI của Cloudflare): BẮT ĐƯỢC
    pr-secrets: a pull_request job reads secrets.CLOUDFLARE_APPLY_TOKEN, which is not read-only
m9 (ghim action vào nhánh main): BẮT ĐƯỢC
    pin: actions/checkout@main follows a moving branch
m10 (xoá khối permissions): BẮT ĐƯỢC
    permissions: no top-level permissions: the token gets the default scope</div>
<p>Hai điều nên rút ra. Một, mười phép phá đều bị bắt, nhưng bản nháp đầu của luật <code>plan-file</code> đã để lọt phép m5 (<code>apply</code> không qua tệp plan), vì nó tìm chữ <code>tfplan</code> trong <em>cả bước</em> chứ không trong <em>đúng dòng lệnh apply</em>. Tôi sửa luật thành kiểm từng dòng rồi mới chép kết quả trên. Một bộ kiểm chưa từng bị thử bằng một phép phá cố ý thì chưa đáng tin. Hai, cảnh báo ghim phiên bản: các action ghim theo thẻ chính (<code>@v4</code>, <code>@v5</code>) vẫn còn đó. Môi trường nghiêm túc ghim theo mã commit đầy đủ; đó là bài học của vụ tj-actions ở mục kẻ xấu bên dưới.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Checkov xanh" bị đọc thành "an toàn".</strong> Checkov đọc <em>mã</em>, không đọc máy đang chạy. Nó không biết ai vừa mở cổng bằng tay (đó là việc của kiểm drift), không biết file sshd có thật sự hiệu lực (đó là việc của task kiểm trong Ansible), và một quy tắc bị bỏ qua bằng <code>skip</code> vẫn là quy tắc bị bỏ qua. Mỗi ngoại lệ cần một lý do viết ra (bài 10.3) và một người duyệt, đúng như <code>CODEOWNERS</code> ở trên.</p></div>

<h3>Sau merge: plan lại, một tệp mỗi tầng, hai cổng</h3>
<p>Vì sao plan lại sau merge khi PR đã có plan? Vì giữa lúc PR mở và lúc nó merge, hai PR khác có thể đã merge và đã apply. Plan của PR có thể <em>cũ</em>. Trên <code>main</code>, workflow <code>apply.yml</code> chạy job <code>plan</code> với token chỉ-đọc và <code>-lock=false</code> (cùng lý do như plan ở PR: token chỉ-đọc không ghi được object khoá của backend, nên đòi khoá là plan đỏ; chuyện tuần tự do <code>concurrency</code> và khoá ở bước apply lo, và Terraform từ chối apply một tệp plan nếu state đã đổi sau lúc plan), lưu mỗi tầng thành một tệp <code>.tfplan</code>, tính mã băm SHA-256 của từng tệp, gói các mã băm vào một đầu ra (<code>manifest</code>) và ghi bản plan dễ đọc vào tóm tắt của lượt chạy. Người duyệt đọc <em>đúng thứ đó</em> trước khi bấm.</p>
<pre><code class="language-yaml">…
      - id: plan
        run: |
          mkdir plans
          manifest='{}'
          has_changes=false
          for layer in $(jq -r '.[]' &lt;&lt;&lt; "$LAYERS"); do
            name="$(basename "$layer")"
            terraform -chdir="$layer" init -input=false -backend-config="$GITHUB_WORKSPACE/backend/$name.hcl"
            set +e
            terraform -chdir="$layer" plan -input=false -no-color -lock=false -detailed-exitcode -out="$GITHUB_WORKSPACE/plans/$name.tfplan"
            code=$?
            set -e
            if [ "$code" -eq 1 ]; then exit 1; fi
            if [ "$code" -eq 2 ]; then has_changes=true; fi
            terraform -chdir="$layer" show -json "$GITHUB_WORKSPACE/plans/$name.tfplan" &gt; "plans/$name.json"
            sum="$(sha256sum "plans/$name.tfplan" | cut -d' ' -f1)"
            manifest="$(jq -c --arg k "$layer" --arg v "$sum" '. + {($k): $v}' &lt;&lt;&lt; "$manifest")"
            {
              echo "### $layer (exit $code)"
              echo '&#96;&#96;&#96;'
              terraform -chdir="$layer" show -no-color "$GITHUB_WORKSPACE/plans/$name.tfplan"
              echo '&#96;&#96;&#96;'
            } &gt;&gt; "$GITHUB_STEP_SUMMARY"
          done
          echo "manifest=$manifest" &gt;&gt; "$GITHUB_OUTPUT"
          echo "has_changes=$has_changes" &gt;&gt; "$GITHUB_OUTPUT"
…</code></pre>
<p>Job <code>apply-infra</code> là phần có <code>environment: prod-infra</code>: GitHub giữ job lại cho tới khi người duyệt bấm, và chỉ khi đó mới đưa bí mật của môi trường (token ghi Cloudflare, khoá ghi state) cho job. Tài liệu GitHub ghi: có thể đặt tối đa 6 người hoặc nhóm duyệt, chỉ cần <em>một</em> người duyệt là job đi tiếp; tuỳ chọn "Prevent self-review" cấm người kích hoạt tự duyệt lượt của mình; quản trị viên mặc định có thể bỏ qua cổng, trừ khi tắt "Allow administrators to bypass configured protection rules". Chú ý gói: với Free, Pro và Team, tài liệu ghi người duyệt bắt buộc chỉ có ở kho <em>công khai</em>; kho riêng tư cần gói Enterprise. Trên kho riêng tư ở các gói kia, job không dừng lại chờ ai cả, nên hãy kiểm gói của bạn trước khi dựa vào cổng này.</p>
<pre><code class="language-yaml">…
      - uses: actions/download-artifact@v4
        with:
          name: plans
          path: plans
      - name: Apply the layers in order, each exactly as planned
        run: |
          mkdir results
          # Các tầng đã xếp sẵn: 10-network trước 20-data
          for layer in $(jq -r '.[]' &lt;&lt;&lt; "$LAYERS"); do
            name="$(basename "$layer")"
            echo "failure" &gt; "results/$name"
            expected="$(jq -r --arg k "$layer" '.[$k]' &lt;&lt;&lt; "$MANIFEST")"
            echo "$expected  plans/$name.tfplan" | sha256sum --check
            terraform -chdir="$layer" init -input=false -backend-config="$GITHUB_WORKSPACE/backend/$name.hcl"
            terraform -chdir="$layer" apply -input=false -lock-timeout=5m "$GITHUB_WORKSPACE/plans/$name.tfplan"
            echo "success" &gt; "results/$name"
          done
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: apply-results
          path: results/
          retention-days: 1
…</code></pre>
<p>Vòng lặp làm đúng ba việc cho mỗi tầng, theo thứ tự: kiểm mã băm (nếu tệp plan bị đổi hay hỏng thì dừng), <code>init</code>, rồi <code>apply</code> <em>tệp plan</em>, không phải <code>apply</code> trần. Tệp <code>results/&lt;tầng&gt;</code> được ghi "failure" <em>trước</em> khi apply và đổi thành "success" <em>sau</em>: nếu tầng 20 chết giữa chừng, tầng 10 vẫn ghi nhận đã xong, còn tầng 20 nằm ở "failure". Chạy thật hai bước plan và apply này trên bản sao của repo (máy soạn là Terraform 1.5.7 với <code>terraform_data</code>; workflow ghim 1.17.3, bản hiện hành theo checkpoint-api.hashicorp.com ngày 08/12/2026):</p>
<div class="out"># 1. job plan: mỗi tầng một tệp plan, một mã băm
live/prod/10-network: plan exit 2 (2 = có thay đổi), sha256 c137e26b4d822956…
live/prod/20-data: plan exit 2 (2 = có thay đổi), sha256 3ec3e1325d060f44…

# 2. job apply-infra: kiểm băm, rồi apply ĐÚNG tệp plan
live/prod/10-network: băm khớp
Apply complete! Resources: 7 added, 0 changed, 0 destroyed.
live/prod/20-data: băm khớp
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
…</div>
<h4>Hàng chờ của <code>concurrency</code>: một chạy, một chờ, và lượt chờ cũ bị thay</h4>
<p>Hai dòng <code>group: iac-prod</code> và <code>cancel-in-progress: false</code> hay bị đọc thành "xếp hàng bao nhiêu lượt cũng được". Không phải. Theo tài liệu GitHub: một nhóm có tối đa <em>một</em> lượt đang chạy và (mặc định) tối đa <em>một</em> lượt <code>pending</code>; khi có lượt mới vào hàng, lượt pending cũ bị huỷ và lượt mới thế chỗ. <code>cancel-in-progress: false</code> chỉ có nghĩa là lượt <em>đang chạy</em> không bị huỷ; nó không giữ lại các lượt chờ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lượt 1</span><span class="lz-t">Đang chạy</span><span class="lz-d">Đã apply xanh tới commit A. Lượt kế tiếp phải chờ nó xong.</span></div>
<div class="lz-step"><span class="lz-k">Lượt 2</span><span class="lz-t">Vào chỗ chờ</span><span class="lz-d">Merge commit B, đụng <code>10-network</code>. Trạng thái pending.</span></div>
<div class="lz-step"><span class="lz-k">Lượt 3</span><span class="lz-t">Thế chỗ</span><span class="lz-d">Merge commit C, chỉ đụng <code>20-data</code>. Lượt 2 bị huỷ, chưa chạy phút nào.</span></div>
<div class="lz-step"><span class="lz-k">Lượt 3</span><span class="lz-t">Chạy</span><span class="lz-d">Nếu <code>scope</code> so với <code>github.event.before</code> (tức B), nó chỉ thấy <code>20-data</code>. Thay đổi của B chưa ai plan.</span></div>
</div>
<p>Dựng lại bằng git thật: ba commit, rồi hỏi script chọn tầng với hai cách chọn mốc so sánh:</p>
<div class="out"># commit: run 1 xanh, run 2 bị huỷ khi đang chờ, run 3 chạy
  run1=7c35de4 run2=2e20da2 run3=e478657

# CÁCH CŨ: so với github.event.before của run 3 (chính là run 2)
$ ci/tang-bi-anh-huong.sh 2e20da2 e478657
{"terraform":["live/prod/20-data"],"ansible":false,"pipeline":false}

# CÁCH ĐÚNG: so với commit của lượt xanh gần nhất (run 1)
$ ci/tang-bi-anh-huong.sh 7c35de4 e478657
{"terraform":["live/prod/10-network","live/prod/20-data"],"ansible":false,"pipeline":false}

# KHÔNG tìm được lượt xanh nào: coi mọi tầng là bị đụng
$ ci/tang-bi-anh-huong.sh all e478657
{"terraform":["live/prod/10-network","live/prod/20-data"],"ansible":true,"pipeline":true}
…</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — so với <code>github.event.before</code> trong khi chỉ có một chỗ chờ.</strong> Sự kiện push của lượt 3 ghi <code>before</code> là commit B, như thể B đã được xử lý. Nhưng lượt 2 bị thay trước khi chạy, nên thay đổi ở tầng 10 không bao giờ được plan, càng không được apply; pipeline vẫn xanh và không ai hay biết. Cách chữa: <code>scope</code> so với <em>commit của lượt xanh gần nhất của chính workflow này</em>, lấy từ API của GitHub (khối dưới); hễ không tìm được thì coi mọi tầng là bị đụng. Lượt bị huỷ, bị từ chối hay đỏ không phải "xanh", nên phần việc của chúng tự động được lượt sau gánh. Cách đơn giản hơn là plan <em>mọi</em> tầng sau mỗi merge (tốn thêm vài phút, plan chỉ-đọc nên không tốn gì khác). Và kiểm đêm là lưới cuối: plan đêm thấy mã có mà thế giới chưa có, <code>--check</code> của Ansible thấy <code>changed</code> khác 0, nhưng đó là phát hiện muộn tới một ngày, không phải phòng ngừa.</p></div>
<pre><code class="language-yaml">…
      - id: scope
        env:
          GH_TOKEN: &#36;{{ github.token }}
        run: |
          # Mốc so sánh = commit đầu của lượt chạy gần nhất của workflow này đã kết thúc xanh.
          last="$(gh api "repos/$GITHUB_REPOSITORY/actions/workflows/apply.yml/runs?branch=main&amp;status=success&amp;per_page=1" --jq '.workflow_runs[0].head_sha // empty')"
          if [ -z "$last" ] || ! git cat-file -e "$last^{commit}" 2&gt;/dev/null; then
            echo "No usable green run found: every layer counts as touched"
            last=all
          fi
          result="$(ci/tang-bi-anh-huong.sh "$last" "$GITHUB_SHA")"
          echo "$result"
          echo "layers=$(jq -c '.terraform' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"
          echo "ansible=$(jq -r '.ansible' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"
…</code></pre>
<p>Vì sao hai environment (<code>prod-infra</code> và <code>prod-config</code>) mà không phải một? Vì chúng cầm <em>bí mật khác nhau</em>. Job Terraform cần token ghi Cloudflare và khoá ghi state; nó không cần khoá SSH vào máy. Job Ansible cần khoá SSH và mật khẩu Vault; nó không cần ghi DNS. Nếu một job cầm tất cả, một dòng độc hại trong bước nào cũng chạm được mọi thứ. Cái giá là bạn bấm duyệt hai lần: chấp nhận được với hạ tầng nhỏ, và là lý do nhiều nhóm gộp lại khi tin tưởng nhau. Bảng bí mật của đường ống:</p>
<table><thead><tr><th>Môi trường</th><th>Ai duyệt</th><th>Bí mật mở ra</th><th>Việc làm được</th></tr></thead><tbody>
<tr><td>(không có, chạy trên PR và ở job plan)</td><td>không ai</td><td>Token chỉ-đọc Cloudflare, khoá đọc state</td><td>plan với <code>-lock=false</code>: không lấy khoá, không ghi gì</td></tr>
<tr><td><code>prod-infra</code></td><td>người duyệt Terraform</td><td>Token ghi Cloudflare, khoá ghi state</td><td>apply tệp plan (lấy khoá state bằng cách ghi object khoá)</td></tr>
<tr><td><code>prod-config</code></td><td>người duyệt máy chủ</td><td>Khoá SSH deploy, mật khẩu Vault</td><td>chạy playbook</td></tr>
<tr><td><code>prod-audit</code></td><td>không cần (chỉ nhánh main)</td><td>Khoá ghi vào bucket nhật ký</td><td>thêm mục nhật ký</td></tr>
<tr><td><code>prod-drift</code></td><td>không ai (chạy theo lịch)</td><td>Khoá SSH <em>riêng</em> cho kiểm đêm</td><td>dry run Ansible</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mã băm trong cùng một "két" với tệp được băm.</strong> Nếu mã băm nằm trong chính artifact cùng tệp plan, kẻ sửa được artifact sửa luôn cả hai. Nên mã băm đi qua <em>đầu ra của job</em> (<code>needs.plan.outputs.manifest</code>), một kênh khác với artifact. Nó chặn lỗi và giả mạo đơn giản; nó không chặn người đủ quyền sửa chính workflow, vì vậy mới cần mục "ai canh người canh" ở trên. Bài 11.1 giải thích thêm vì sao "apply đúng plan đã duyệt" cần ba sự thật được thấy tận mắt.</p></div>

<h3>Ansible trong pipeline: không có tệp plan</h3>
<p>Đây là chỗ khác nhau lớn nhất giữa hai công cụ khi vào CI. Terraform cho bạn một <em>hợp đồng</em>: tệp plan nói rõ sẽ làm gì, và apply làm đúng thế. Ansible không có tệp như vậy. Thứ gần nhất là chế độ kiểm (<code>--check</code>) cùng <code>--diff</code>, và tài liệu Ansible tự nói: "Check mode is just a simulation" (chỉ là mô phỏng). Module không hỗ trợ check mode "report nothing and do nothing" (không báo gì, không làm gì), và task có điều kiện dựa trên kết quả task trước (biến <code>register</code>) sẽ không cho đầu ra. Vì thế dry run của Ansible là <em>bản ước lượng</em>, không phải hợp đồng.</p>
<table><thead><tr><th></th><th>Terraform</th><th>Ansible</th></tr></thead><tbody>
<tr><td>Thứ người duyệt đọc</td><td>Tệp plan: đúng những gì sẽ làm</td><td>Diff của mã + kết quả <code>--check --diff</code>, tốt nhất có thể</td></tr>
<tr><td>Thứ bị khoá lại</td><td>Tệp plan có mã băm, apply đúng tệp đó</td><td>Chỉ có commit; lúc chạy nó đọc lại trạng thái máy</td></tr>
<tr><td>Lỗi hay gặp</td><td>Plan cũ (đã xử lý bằng plan lại sau merge)</td><td>Task phụ thuộc kết quả task trước không hiện trong dry run</td></tr>
<tr><td>Vì thế người duyệt nên</td><td>Đọc từng dòng <code>+ ~ -</code> và đếm</td><td>Đọc diff mã, xem dry run như thử khói, và để task kiểm cuối playbook (bài 12.2) làm bằng chứng</td></tr>
</tbody></table>
<p>Job <code>apply-config</code> làm bốn việc theo thứ tự: cài đặt (ghim <code>ansible-core==2.22.1</code> trong <code>ci/requirements-ci.txt</code>, giống các bài Ansible trước), đặt khoá SSH, tệp known_hosts và mật khẩu Vault vào đúng chỗ với <code>umask 077</code>, chạy dry run vào tóm tắt, rồi chạy thật. Bước cuối luôn xoá khoá (<code>if: always()</code>) kể cả khi job hỏng.</p>
<pre><code class="language-yaml">…
      - name: Put the key, the pinned host key and the Vault password in place
        env:
          SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: &#36;{{ vars.SERVER_KNOWN_HOSTS }}
          VAULT_PASS: &#36;{{ secrets.ANSIBLE_VAULT_PASSWORD }}
        run: |
          umask 077
          mkdir -p ~/.ssh
          printf '%s&#92;n' "$SSH_KEY" &gt; ~/.ssh/id_deploy
          printf '%s&#92;n' "$KNOWN_HOSTS" &gt; ~/.ssh/known_hosts
          printf '%s&#92;n' "$VAULT_PASS" &gt; ~/.labflow-vault-pass
      - name: Dry run first, shown in the run summary
        working-directory: ansible
        env:
          ANSIBLE_HOST_KEY_CHECKING: "true"
        run: |
          export ANSIBLE_PRIVATE_KEY_FILE="$HOME/.ssh/id_deploy"
          {
            echo '### ansible-playbook --check --diff'
            echo '&#96;&#96;&#96;'
            ansible-playbook site.yml --check --diff -e "labflow_image_tag=$LABFLOW_IMAGE_TAG"
            echo '&#96;&#96;&#96;'
          } &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - name: The real run
        working-directory: ansible
        env:
          ANSIBLE_HOST_KEY_CHECKING: "true"
        run: |
          export ANSIBLE_PRIVATE_KEY_FILE="$HOME/.ssh/id_deploy"
          ansible-playbook site.yml --diff -e "labflow_image_tag=$LABFLOW_IMAGE_TAG"
      - name: Remove the key and the password
        if: always()
        run: rm -f ~/.ssh/id_deploy ~/.labflow-vault-pass
…</code></pre>
<p><code>LABFLOW_IMAGE_TAG</code> là một <em>biến</em> cấp kho (Settings → Variables) giữ mã commit của ảnh đang chạy; role <code>labflow</code> của bài 12.2 bắt buộc có nó, thiếu là playbook dừng ngay. Một giới hạn nữa: trên máy <em>trống</em>, <code>--check</code> báo lỗi giả (bài 12.2) và chặn luôn bước chạy thật, nên lần dựng đầu (hoặc sau khi thay máy) hãy chạy playbook bằng tay theo bài 12.2 và cập nhật <code>SERVER_KNOWN_HOSTS</code>, rồi mới giao cho đường ống.</p>
<p>Hai chi tiết an ninh. Một: <code>known_hosts</code> đến từ một <em>biến</em> của kho (vân tay khoá máy chủ bạn ghim sẵn), không phải từ <code>ssh-keyscan</code> lúc chạy, vì quét lúc chạy là tin vào lần gặp đầu tiên, đúng chỗ kẻ ở giữa muốn chen vào. Hai: <code>--diff</code> in nội dung thay đổi của tệp ra nhật ký chạy, và tài liệu Ansible nói có thể tắt cho từng task bằng <code>diff: false</code> vì diff có thể lộ thông tin nhạy cảm; task đặt mật khẩu cần cả <code>no_log: true</code> (đã có ở role bài 12.2).</p>
<p>Còn một câu hỏi mà tài liệu GitHub trả lời khá thẳng: runner của GitHub vào VPS bằng đường nào? Danh sách địa chỉ IP của GitHub Actions lấy từ API <code>/meta</code>, "được cập nhật mỗi tuần", dùng chung và tài liệu khuyên <em>không</em> đưa chúng vào danh sách cho phép. Bài không chọn thay bạn, chỉ nêu các lối và cái giá:</p>
<table><thead><tr><th>Lối</th><th>Được</th><th>Mất</th></tr></thead><tbody>
<tr><td>Mở cổng SSH cho mọi nơi, chỉ nhận khoá, không mật khẩu</td><td>Đơn giản nhất</td><td>Cổng nằm trước mọi máy quét; chỉ còn dựa vào khoá và bản vá</td></tr>
<tr><td>Runner tự dựng (self-hosted) đặt cạnh VPS hoặc trong mạng riêng</td><td>Địa chỉ cố định, cổng SSH không phải mở ra internet</td><td>Bạn phải tự vá và giữ an toàn cho chính runner</td></tr>
<tr><td>Runner "larger" có IP tĩnh (tài liệu GitHub có nêu)</td><td>Cho phép đúng địa chỉ</td><td>Kiểm gói và bảng giá của bạn trước khi chọn</td></tr>
<tr><td>Đường hầm hoặc mạng riêng (VPN, tunnel)</td><td>Cổng SSH không công khai</td><td>Thêm một thành phần phải dựng và duy trì; đọc tài liệu của công cụ bạn chọn</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible, không có VPS thật) — trên máy bạn, cần thấy:</strong> trong một repo <em>công khai</em> dùng để thử trên GitHub (kho riêng tư ở gói Free/Pro/Team không có người duyệt bắt buộc; đừng đưa IP hay bí mật thật vào), tạo environment <code>prod-config</code> với một người duyệt (có thể là chính bạn), thêm secret <code>DEPLOY_SSH_KEY</code> và <code>ANSIBLE_VAULT_PASSWORD</code>, biến <code>SERVER_KNOWN_HOSTS</code>, trỏ inventory vào máy ảo bài 0.1, rồi merge một thay đổi vào <code>ansible/</code>. Đạt khi: job dừng ở "Waiting", sau khi duyệt tóm tắt có đoạn <code>ansible-playbook --check --diff</code>, bước thật chạy xong, và khoá SSH không còn trên runner (bước xoá chạy cả khi job đỏ).</p></div>

<h3>Kiểm drift hằng đêm: cả Terraform lẫn Ansible</h3>
<p>Phần "drift là gì, <code>-refresh-only</code> khác plan thường thế nào" nằm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>, và chuyện lượt chạy theo lịch có thể trễ nằm ở GitHub Actions 1.3 (đã nhắc ở đầu bài). Ở đây là phần ghép cho cả hệ thống: mỗi tầng một lượt kiểm với <em>ba</em> kết cục, không phải hai. Script kiểm một tầng:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Kiểm đêm một tầng: mã trên main còn khớp với thứ đang tồn tại không?
# Mã thoát: 0 = không khác, 2 = có khác (drift), 1 = chính lượt kiểm bị hỏng.
set -uo pipefail

layer="&#36;{1:?layer directory}"
cd "$layer" || exit 1

terraform init -input=false -no-color &gt; /dev/null 2&gt;&amp;1 || {
  echo "CHECK-FAILED: terraform init failed in $layer"
  exit 1
}

terraform plan -input=false -no-color -lock=false -detailed-exitcode -out=drift.tfplan &gt; /dev/null 2&gt;&amp;1
code=$?

case "$code" in
  0)
    echo "OK: $layer matches the code"
    exit 0
    ;;
  2)
    echo "DRIFT: $layer differs from the code on main"
    terraform show -json drift.tfplan | jq -r '
      .resource_changes[] | select(.change.actions != ["no-op"])
      | "  " + (.change.actions | join(",")) + "  " + .address'
    exit 2
    ;;
  *)
    echo "CHECK-FAILED: terraform plan exited with $code in $layer"
    exit 1
    ;;
esac</code></pre>
<p>Tài liệu Terraform ghi <code>-detailed-exitcode</code> trả 0 khi không có thay đổi, 1 khi lỗi, 2 khi có thay đổi. Script giữ nguyên ý nghĩa đó để workflow phân biệt <em>drift</em> (2: mở issue) với <em>cái kiểm hỏng</em> (1: token hết hạn, backend không vào được). Cái thứ hai quan trọng không kém: một đêm kiểm không chạy được mà ai cũng tưởng "không có drift" là tình huống tệ nhất. Chạy thật trên bản sao repo, ba tình huống:</p>
<div class="out">…
# 4. kiểm đêm (ci/drift-tang.sh) khi code và state khớp nhau
$ ci/drift-tang.sh live/prod/10-network
OK: live/prod/10-network matches the code
(exit 0)
$ ci/drift-tang.sh live/prod/20-data
OK: live/prod/20-data matches the code
(exit 0)

# 5. có người apply từ laptop, mở thêm cổng 8080, không qua pipeline
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.
$ ci/drift-tang.sh live/prod/10-network
DRIFT: live/prod/10-network differs from the code on main
  update  module.server.terraform_data.firewall
(exit 2)
$ ci/drift-tang.sh live/prod/20-data
OK: live/prod/20-data matches the code
(exit 0)

# 6. kiểm đêm khi chính cấu hình hỏng: mã 1, không phải 2
$ ci/drift-tang.sh live/prod/20-data
CHECK-FAILED: terraform plan exited with 1 in live/prod/20-data
(exit 1)</div>
<p>Tình huống 5 là điều bạn muốn máy bắt: có người apply từ laptop với biến khác (mở thêm cổng 8080), không qua pipeline. Lưu ý đây là <em>dựng lại bằng tay</em> ở máy soạn, không phải drift trên dịch vụ thật (<code>terraform_data</code> không có thế giới bên ngoài để đổi lén); nó đúng ở chỗ: state bị đổi ngoài đường ống, và kiểm đêm báo đúng tầng, đúng tài nguyên. Đoạn workflow tương ứng:</p>
<pre><code class="language-yaml">…
      - name: Check this layer
        id: drift
        env:
          LAYER: &#36;{{ matrix.layer }}
        run: |
          set +e
          name="$(basename "$LAYER")"
          export TF_CLI_ARGS_init="-backend-config=$GITHUB_WORKSPACE/backend/$name.hcl"
          ci/drift-tang.sh "$LAYER" | tee summary.txt
          echo "code=&#36;{PIPESTATUS[0]}" &gt;&gt; "$GITHUB_OUTPUT"
      - name: Open or update one issue per layer
        if: steps.drift.outputs.code == '2'
        env:
          LAYER: &#36;{{ matrix.layer }}
        run: |
          title="Drift in $LAYER"
          number="$(gh issue list --state open --search "$title in:title" --json number --jq '.[0].number // empty')"
          if [ -n "$number" ]; then
            gh issue comment "$number" --body-file summary.txt
          else
            gh issue create --title "$title" --body-file summary.txt
          fi
      - name: Red run for drift and for a broken check alike
        if: steps.drift.outputs.code != '0'
        run: exit 1
…</code></pre>
<p>Với Ansible, drift khó hơn một bậc. <code>ansible-playbook --check</code> thoát mã 0 ngay cả khi nó <em>sẽ</em> đổi thứ gì đó, nên workflow đọc dòng tổng kết cuối lượt chạy (<code>ok=… changed=…</code>) và coi <code>changed</code> khác 0 là drift. Hai lưu ý. Một, vì tài liệu Ansible nói dry run chỉ là mô phỏng, một dry run "sạch" chưa chứng minh máy khớp mã, nên giá trị của nó là <em>bắt được những gì bắt được</em>, và task kiểm giá trị hiệu lực (như <code>sshd -T</code> ở bài 12.2) mới là bằng chứng. Hai, lượt chạy theo lịch không thể chờ người duyệt, nên nó dùng environment <code>prod-drift</code> <em>không có</em> người duyệt và khoá SSH riêng; bạn giới hạn environment đó cho nhánh <code>main</code> trong cài đặt kho, và coi khoá đó như khoá nhạy cảm vì mọi workflow trên <code>main</code> đều dùng được nó.</p>
<p>Hai kiểm đêm này nhìn hai thế giới khác nhau, nên bảng dưới ghi rõ cái nào bắt được loại lệch nào (đây là chỗ dễ nhầm nhất khi giải thích với người khác):</p>
<table><thead><tr><th>Loại lệch</th><th>Plan Terraform đêm</th><th>Ansible <code>--check</code> đêm</th><th>Task kiểm giá trị hiệu lực (<code>sshd -T</code>)</th></tr></thead><tbody>
<tr><td>Bản ghi DNS, quy tắc firewall, cài đặt bucket bị sửa tay</td><td>Bắt</td><td>Không thấy</td><td>Không thấy</td></tr>
<tr><td>Nội dung tệp nginx bị sửa tay</td><td>Không thấy (do Ansible quản lý)</td><td>Bắt, kèm diff (một phần: chỉ là mô phỏng)</td><td>Không liên quan</td></tr>
<tr><td>Drop-in sshd <code>70-…</code> thua <code>50-cloud-init</code> (tệp đúng nhưng không hiệu lực)</td><td>Không thấy</td><td>Không bắt: nội dung tệp vẫn khớp</td><td>Bắt: giá trị hiệu lực khác giá trị mong muốn</td></tr>
<tr><td>Tệp ghi bằng <code>mv</code> đổi inode, container vẫn giữ tệp cũ</td><td>Không thấy</td><td>Không bắt: tệp trên đĩa đúng</td><td>Chỉ bắt nếu có task đọc cấu hình mà container đang dùng</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kiểm đêm tự "sửa" drift.</strong> Cám dỗ là cho job đêm chạy <code>apply</code> luôn để mọi thứ luôn khớp mã. Đừng: nếu drift là một người đang chữa cháy lúc 2 giờ sáng bằng tay, apply tự động của bạn sẽ <em>xoá bản vá của họ</em> và gây sự cố thứ hai. Kiểm đêm chỉ <em>báo</em>; con người chọn sửa mã theo thực tế hay ép thực tế theo mã (bài 6.2).</p></div>

<h3>Ghi nhật ký mọi lần apply</h3>
<p>Lịch sử lượt chạy của GitHub đã cho bạn nhiều thứ, nhưng nó nằm rải rác, theo thời hạn lưu của kho, và không phải thứ bạn đưa cho người kiểm toán hay dùng để trả lời "ai đã làm gì lúc 02:10 hôm kia". Một nhật ký apply tốt trả lời được: <strong>ai</strong> kích hoạt, <strong>ai duyệt</strong>, <strong>khi nào</strong>, <strong>commit nào</strong>, <strong>tầng nào</strong>, <strong>kết quả gì</strong>, <strong>bằng chứng gì</strong> (mã băm tệp plan hoặc cây git của <code>ansible/</code>), <strong>đổi bao nhiêu</strong> (thêm, sửa, xoá, thay thế). Thiết kế của bài:</p>
<ul>
<li>Một job riêng, <code>audit</code>, <em>chờ</em> các job apply và chạy cả khi chúng hỏng (<code>if: always()</code>). Nó ghi trạng thái do <em>GitHub</em> báo (<code>needs.&lt;job&gt;.result</code>), không phải do chính job apply tự khai.</li>
<li>Nó có thông tin xác thực riêng (environment <code>prod-audit</code>), nên job apply (nơi chạy mã và script người khác thêm vào) không có khoá để sửa nhật ký.</li>
<li>Mỗi lần apply là <em>một tệp</em> (<code>000002-1001-20-data.json</code>): số thứ tự, mã chạy, tên tầng. Không ghi đè tệp nào; bucket R2 có tính năng khoá bucket (bucket lock), tài liệu Cloudflare: "chặn xoá và ghi đè object trong một khoảng thời gian chỉ định hoặc vô thời hạn" nhưng <em>không</em> chặn tạo object mới, khớp đúng nhu cầu "chỉ được thêm".</li>
<li>Mỗi mục mang mã băm của mục trước (<code>prev</code>) và mã băm của chính nó (<code>hash</code>).</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mục 1 · <code>prev</code> = 000…0</div><div class="lz-nsub">hash₁ = SHA-256 của toàn bộ nội dung mục 1</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mục 2 · <code>prev</code> = hash₁</div><div class="lz-nsub">sửa mục 1 thì hash₁ đổi, <code>prev</code> của mục 2 lệch</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mục 3 · <code>prev</code> = hash₂</div><div class="lz-nsub">…và cứ thế tới mục cuối</div></div></div>
<div class="lz-node"><span class="lz-badge">★</span><div class="lz-nbody"><div class="lz-ntitle">Mã băm cuối, ghi thêm ở CHỖ KHÁC</div><div class="lz-nsub">tóm tắt lượt chạy, issue, kênh nhắn: kẻ viết lại cả chuỗi vẫn không khớp được nó</div></div></div>
</div>
<p>Script ghi một mục (đọc số đếm thay đổi thẳng từ <code>terraform show -json</code> của tệp plan):</p>
<pre><code class="language-javascript">// Ghi một mục nhật ký thành một tệp riêng. Mỗi mục mang mã băm của mục đứng trước nó.
// Cách dùng: node ci/nhat-ky.mjs &lt;thư-mục&gt; --layer L --status S --evidence H [--plan-json F] [--approvers a,b]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [dir, ...rest] = process.argv.slice(2);
const opt = {};
for (let i = 0; i &lt; rest.length; i += 2) opt[rest[i].replace(/^--/, '')] = rest[i + 1];

const sha = (s) =&gt; crypto.createHash('sha256').update(s).digest('hex');

let changes = null;
if (opt['plan-json']) {
  const plan = JSON.parse(fs.readFileSync(opt['plan-json'], 'utf8'));
  changes = { create: 0, update: 0, delete: 0, replace: 0 };
  for (const rc of plan.resource_changes ?? []) {
    const a = rc.change.actions;
    if (a.length === 1 &amp;&amp; a[0] === 'no-op') continue;
    if (a.length === 2) changes.replace++;
    else if (a[0] in changes) changes[a[0]]++;
  }
}

fs.mkdirSync(dir, { recursive: true });
const files = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.json')).sort();
const prev = files.length ? JSON.parse(fs.readFileSync(path.join(dir, files.at(-1)), 'utf8')).hash : '0'.repeat(64);

const entry = {
  seq: files.length + 1,
  time: new Date().toISOString(),
  actor: process.env.GITHUB_ACTOR ?? 'local',
  approvers: (opt.approvers ?? '').split(',').filter(Boolean),
  run_id: process.env.GITHUB_RUN_ID ?? 'local',
  commit: process.env.GITHUB_SHA ?? 'local',
  layer: opt.layer,
  status: opt.status,
  evidence: opt.evidence,
  changes,
  prev,
};
entry.hash = sha(JSON.stringify(entry));
const name = &#96;&#36;{String(entry.seq).padStart(6, '0')}-&#36;{entry.run_id}-&#36;{path.basename(entry.layer)}.json&#96;;
fs.writeFileSync(path.join(dir, name), JSON.stringify(entry) + '&#92;n', { flag: 'wx' });
console.log(&#96;&#36;{name}  &#36;{entry.status}  &#36;{JSON.stringify(changes)}  hash=&#36;{entry.hash.slice(0, 12)}&#96;);</code></pre>
<p>Chạy thật: ba bước plan, apply, ghi nhật ký trên bản sao repo, rồi in một mục:</p>
<div class="out">…
# 3. job audit: mỗi lần apply thành MỘT tệp, nối nhau bằng mã băm
000001-1001-10-network.json  success  {"create":7,"update":0,"delete":0,"replace":0}  hash=867cc6d598e1
000002-1001-20-data.json  success  {"create":2,"update":0,"delete":0,"replace":0}  hash=2682920a4683

$ ls audit
000001-1001-10-network.json
000002-1001-20-data.json

$ cat audit/000002-*.json | jq .
{
  "seq": 2,
  "time": "2026-12-09T10:10:42.896Z",
  "actor": "cuong",
  "approvers": [
    "giang-vien-huong-dan"
  ],
  "run_id": "1001",
  "commit": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "layer": "live/prod/20-data",
  "status": "success",
  "evidence": "3ec3e1325d060f446bd1c6437bbe51e418d1baba85708eb4825453eae7031cbf",
  "changes": {
    "create": 2,
    "update": 0,
    "delete": 0,
    "replace": 0
  },
  "prev": "867cc6d598e15792a45798b72e62ae92f14f0377060986d8ad67fa6ab62d9a45",
  "hash": "2682920a468335499d9e22566e70cc3a39b485dc96a16f59417eb991d3b3f24e"
}

$ node ci/nhat-ky-kiem.mjs audit
RESULT: chain intact, 2 entries

…</div>
<p>Một nhật ký chỉ có giá trị nếu bạn biết nó <em>bắt được gì</em>. Tôi đóng vai kẻ sửa nhật ký, năm cách, và chạy <code>ci/nhat-ky-kiem.mjs</code> sau mỗi cách:</p>
<div class="out"># A. nhật ký nguyên vẹn, 4 mục
$ ls audit
000001-1001-10-network.json
000002-1001-20-data.json
000003-1002-10-network.json
000004-1002-20-data.json

$ node ci/nhat-ky-kiem.mjs audit &lt;mã băm đã ghi ở chỗ khác&gt;
RESULT: chain intact, 4 entries

# B. kẻ xấu sửa một dòng cũ: đổi "failure" thành "success" ở mục 4
$ node ci/nhat-ky-kiem.mjs audit &lt;mã băm đã ghi ở chỗ khác&gt;
000004-1002-20-data.json: BROKEN — content does not match its hash
RESULT: 1 problem(s) in 4 entries

# C. kẻ xấu sửa mục 2 (xoá bớt số "create") và tính lại băm của riêng mục đó
$ node ci/nhat-ky-kiem.mjs audit &lt;mã băm đã ghi ở chỗ khác&gt;
000003-1002-10-network.json: BROKEN — prev does not match the entry before
RESULT: 1 problem(s) in 4 entries

# D. kẻ xấu sửa mục 2 rồi tính lại băm của TẤT CẢ mục sau nó
(không có mã băm ghi ở chỗ khác)
$ node ci/nhat-ky-kiem.mjs audit
RESULT: chain intact, 4 entries

(có mã băm cuối đã ghi ở chỗ khác)
$ node ci/nhat-ky-kiem.mjs audit &lt;mã băm đã ghi ở chỗ khác&gt;
last hash d02c9001f4ec is not the 5d9107d7310e recorded elsewhere: the log was rewritten or cut short
RESULT: 1 problem(s) in 4 entries

# E. kẻ xấu xoá mục cuối (mục ghi lần apply hỏng)
(không có mã băm ghi ở chỗ khác)
$ node ci/nhat-ky-kiem.mjs audit
RESULT: chain intact, 3 entries

(có mã băm cuối đã ghi ở chỗ khác)
$ node ci/nhat-ky-kiem.mjs audit &lt;mã băm đã ghi ở chỗ khác&gt;
last hash 033be7152b4b is not the 5d9107d7310e recorded elsewhere: the log was rewritten or cut short
RESULT: 1 problem(s) in 3 entries</div>
<p>Đọc kết quả thật kỹ, vì có hai chỗ nó <em>không</em> bắt được nếu đứng một mình. Cách B và C (sửa một mục) bị bắt ngay. Cách D (sửa rồi tính lại cả chuỗi phía sau) cho kết quả "nguyên vẹn" khi không có mã băm ghi ở chỗ khác; chỉ khi đối chiếu mã băm cuối đã ghi ở một nơi kẻ xấu không với tới thì mới lộ. Cách E (xoá mục cuối, tức mục ghi lần apply hỏng) cũng "nguyên vẹn" nếu không có mã băm cuối đã ghi sẵn. Kết luận: chuỗi băm chỉ <em>làm lộ</em> sửa đổi; để <em>ngăn</em> nó, bạn cần lưu ở nơi kẻ xấu không ghi đè được (khoá bucket) và mã băm cuối ở nơi thứ hai.</p>
<h4>Vì sao <code>seq</code> lấy từ số tệp, và ai bảo đảm tuần tự</h4>
<p>Không có cơ sở dữ liệu nào cấp số thứ tự. Script đọc thư mục (job <code>audit</code> vừa tải từ bucket về), đếm số tệp, lấy <code>prev</code> từ tệp cuối rồi ghi một tệp mới với <code>seq = số tệp + 1</code>. Cách này đúng <em>chỉ khi mỗi thời điểm chỉ có một bên ghi</em>, và sự tuần tự đó không do script mà do cấu hình workflow bảo đảm:</p>
<ul>
<li><code>concurrency: group: iac-prod</code> ở đầu <code>apply.yml</code>: tại một thời điểm chỉ một lượt của workflow chạy, nên không có hai job <code>audit</code> chồng nhau (mất khối này thì mất sự tuần tự, đó là lý do <code>kiem-pipeline.mjs</code> bắt buộc có nó).</li>
<li><code>needs: [scope, plan, apply-infra, apply-config]</code> cùng <code>if: always()</code>: <code>audit</code> chỉ bắt đầu sau khi mọi job apply của <em>chính lượt đó</em> đã xong, dù xanh hay đỏ.</li>
<li>Trong một lượt, vòng lặp ghi từng tầng nối đuôi nhau và mỗi lần ghi đọc lại thư mục, nên <code>seq</code> tăng dần.</li>
</ul>
<p>Cờ <code>wx</code> (chỉ tạo tệp mới, lỗi nếu tệp đã có) <em>không</em> thay được sự tuần tự này: tên tệp chứa mã lượt chạy (<code>000002-1002-20-data.json</code>), nên hai lượt ghi chồng nhau tạo hai tên khác nhau và cả hai thành công. Thử thật: hai lượt cùng đọc thư mục khi nó có một mục, mỗi bên ghi mục số 2, rồi gộp lại:</p>
<div class="out">…
# HAI LƯỢT GHI CÙNG LÚC: cả hai cùng đọc thư mục khi nó có 1 mục, rồi mỗi bên ghi mục số 2
$ lượt 1002 ghi vào bản đọc của nó:   000002-1002-20-data.json  success  null  hash=f8e5d48358ff
$ lượt 1003 ghi vào bản đọc của nó:   000002-1003-20-data.json  success  null  hash=ad873cdd20e6
$ gộp hai bên rồi: ls
000001-1001-20-data.json
000002-1002-20-data.json
000002-1003-20-data.json
$ node ci/nhat-ky-kiem.mjs nk-A
000002-1003-20-data.json: BROKEN — seq is 2, expected 3 (a file is missing or added); prev does not match the entry before
RESULT: 1 problem(s) in 3 entries</div>
<p>Kết quả là hai mục cùng <code>seq</code> 2 và cùng <code>prev</code>: chuỗi rẽ nhánh. Bộ kiểm chuỗi không để lọt, nó báo <code>BROKEN</code>. Tức là nếu ai đó lỡ tay bỏ <code>concurrency</code>, nhật ký không sai lặng lẽ mà đỏ ở lần kiểm sau; nhưng việc dựng lại thứ tự thì phải do người làm. Vì vậy hãy giữ <code>concurrency</code> và <code>needs</code> như hai chỗ bảo đảm thứ tự ghi.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản R2 và không gọi mạng ngoài) — trên máy bạn, cần thấy:</strong> tạo một bucket nhật ký riêng, thêm một quy tắc khoá bucket (cấu hình ở mục bucket lock của Cloudflare, tài liệu có lệnh <code>wrangler</code> và API), rồi thử ghi đè một tệp nhật ký bằng <code>aws s3 cp</code> với <code>--endpoint-url</code> của R2. Đạt khi: ghi đè và xoá bị từ chối (tài liệu nói lỗi HTTP 409, <code>ObjectLockedByBucketPolicy</code>), còn ghi một tệp <em>mới</em> thì thành công. Tài liệu token R2 không có quyền "chỉ ghi, không xoá"; vì vậy việc chặn xoá nằm ở khoá bucket, không dựa vào quyền của token.</p></div>

<h3>Mã đầy đủ để chép</h3>
<p>Các khối mã ở trên chỉ trích đoạn cần bàn. Để dựng lại bài trên máy bạn, các tệp dưới đây là bản <em>đầy đủ, không rút gọn</em>; chép đúng đường dẫn ở cột đầu. Chúng khớp với hai tầng <em>đóng thế</em> của 12.1. Trên GitHub thật cần thêm: (1) backend từ xa (R2) cho mỗi tầng, vì runner là máy tạm nên state <code>local</code> mất sau mỗi job và plan nào cũng đòi tạo lại từ đầu; (2) nếu dùng cây <code>real/</code>, thêm <code>HCLOUD_TOKEN</code> vào env của các job plan, apply-infra và drift (token chỉ-đọc cho plan và drift, token ghi trong <code>prod-infra</code>), và truyền các biến không có mặc định (<code>zone_name</code>, <code>admin_cidr</code>, <code>account_id</code>…) bằng <code>TF_VAR_…</code> hoặc tệp <code>*.auto.tfvars</code>, nếu không plan với <code>-input=false</code> báo lỗi thiếu biến.</p>
<table><thead><tr><th>Chép vào</th><th>Khối ở mục này</th><th>Ghi chú</th></tr></thead><tbody>
<tr><td><code>.github/workflows/pr.yml</code></td><td>"pr.yml, đầy đủ"</td><td>Có job <code>gate</code> (tên check <code>pr-gate</code>)</td></tr>
<tr><td><code>.github/workflows/apply.yml</code></td><td>"apply.yml, đầy đủ"</td><td>Cần environment <code>prod-infra</code>, <code>prod-config</code>, <code>prod-audit</code>, các secret ghi trong bảng bí mật, và biến kho <code>LABFLOW_IMAGE_TAG</code></td></tr>
<tr><td><code>.github/workflows/drift.yml</code></td><td>"drift.yml, đầy đủ"</td><td>Cần environment <code>prod-drift</code> (không người duyệt)</td></tr>
<tr><td><code>.github/CODEOWNERS</code></td><td>"CODEOWNERS"</td><td>Đổi tên nhóm <code>@labflow-team/infra-owners</code> thành nhóm của bạn</td></tr>
<tr><td><code>ci/requirements-ci.txt</code></td><td>"requirements-ci.txt"</td><td>Hai dòng, ghim phiên bản</td></tr>
<tr><td><code>ci/tang-bi-anh-huong.sh</code>, <code>ci/drift-tang.sh</code>, <code>ci/nhat-ky.mjs</code></td><td>Đã in đủ ở các mục trên</td><td><code>chmod +x</code> cho hai script <code>.sh</code></td></tr>
<tr><td><code>ci/nhat-ky-kiem.mjs</code></td><td>"nhat-ky-kiem.mjs"</td><td>Bộ kiểm chuỗi băm</td></tr>
<tr><td><code>ci/kiem-pipeline.mjs</code></td><td>"kiem-pipeline.mjs"</td><td>Cần <code>npm install js-yaml@4</code></td></tr>
<tr><td><code>backend/10-network.hcl</code>, <code>backend/20-data.hcl</code></td><td>(đổi tên tệp backend của 12.1)</td><td>Tên tệp phải trùng tên tầng</td></tr>
</tbody></table>
<h4>pr.yml, đầy đủ</h4>
<pre><code class="language-yaml">name: iac-pr
on:
  pull_request:
    branches:
      - main

permissions:
  contents: read

concurrency:
  group: iac-pr-&#36;{{ github.event.pull_request.number }}
  cancel-in-progress: true

jobs:
  scope:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    outputs:
      layers: &#36;{{ steps.scope.outputs.layers }}
      ansible: &#36;{{ steps.scope.outputs.ansible }}
    steps:
      - uses: actions/checkout@v7.0.1
        with:
          fetch-depth: 0
      - id: scope
        env:
          BASE: &#36;{{ github.event.pull_request.base.sha }}
          HEAD: &#36;{{ github.event.pull_request.head.sha }}
        run: |
          result="$(ci/tang-bi-anh-huong.sh "$BASE" "$HEAD")"
          echo "$result"
          echo "layers=$(jq -c '.terraform | map({layer: ., name: (split("/") | last)})' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"
          echo "ansible=$(jq -r '.ansible' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"

  checkov:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install checkov==3.4.14
      # Không có --soft-fail, không có continue-on-error: một kiểm tra thất bại thì job đỏ.
      - run: checkov -d . --framework terraform --compact --quiet

  plan:
    needs: scope
    if: needs.scope.outputs.layers != '[]'
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    strategy:
      fail-fast: false
      matrix:
        include: &#36;{{ fromJSON(needs.scope.outputs.layers) }}
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_READ_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_READ_SECRET }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - run: terraform -chdir="&#36;{{ matrix.layer }}" init -input=false -backend-config="&#36;{{ github.workspace }}/backend/&#36;{{ matrix.name }}.hcl"
      - run: terraform -chdir="&#36;{{ matrix.layer }}" validate
      - name: Plan, read-only - no lock, nothing is written
        run: |
          {
            echo "### Plan for &#36;{{ matrix.layer }}"
            echo '&#96;&#96;&#96;'
            terraform -chdir="&#36;{{ matrix.layer }}" plan -input=false -no-color -lock=false
            echo '&#96;&#96;&#96;'
          } &gt;&gt; "$GITHUB_STEP_SUMMARY"

  ansible-static:
    needs: scope
    if: needs.scope.outputs.ansible == 'true'
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install ansible-core==2.22.1
      - run: ansible-galaxy collection install -r requirements.yml
        working-directory: ansible
      - name: Syntax check (no host is contacted)
        working-directory: ansible
        run: |
          # ansible.cfg đòi có tệp mật khẩu Vault; --syntax-check không giải mã gì nên tệp giả là đủ
          echo dummy &gt; ~/.labflow-vault-pass
          ansible-playbook site.yml --syntax-check

  # Check duy nhất cần bắt buộc trong bảo vệ nhánh. Một job bị bỏ qua có chủ ý được tính
  # là đạt; job đỏ hoặc bị huỷ thì không.
  gate:
    name: pr-gate
    needs: [scope, checkov, plan, ansible-static]
    if: always()
    runs-on: ubuntu-24.04
    timeout-minutes: 2
    steps:
      - name: Fail if any needed job failed or was cancelled
        env:
          RESULTS: &#36;{{ toJSON(needs.*.result) }}
        run: |
          echo "$RESULTS"
          jq -e 'all(. != "failure" and . != "cancelled")' &lt;&lt;&lt; "$RESULTS"</code></pre>
<h4>apply.yml, đầy đủ</h4>
<pre><code class="language-yaml">name: iac-apply
on:
  push:
    branches:
      - main

permissions:
  contents: read

# Một lượt chạy, một lượt chờ. Lượt chờ mới hơn THAY lượt chờ cũ hơn,
# nên đừng tin github.event.before: job scope diff từ lượt xanh gần nhất.
concurrency:
  group: iac-prod
  cancel-in-progress: false

jobs:
  scope:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    permissions:
      contents: read
      actions: read
    outputs:
      layers: &#36;{{ steps.scope.outputs.layers }}
      ansible: &#36;{{ steps.scope.outputs.ansible }}
    steps:
      - uses: actions/checkout@v7.0.1
        with:
          fetch-depth: 0
      - id: scope
        env:
          GH_TOKEN: &#36;{{ github.token }}
        run: |
          # Mốc so sánh = commit đầu của lượt chạy gần nhất của workflow này đã kết thúc xanh.
          last="$(gh api "repos/$GITHUB_REPOSITORY/actions/workflows/apply.yml/runs?branch=main&amp;status=success&amp;per_page=1" --jq '.workflow_runs[0].head_sha // empty')"
          if [ -z "$last" ] || ! git cat-file -e "$last^{commit}" 2&gt;/dev/null; then
            echo "No usable green run found: every layer counts as touched"
            last=all
          fi
          result="$(ci/tang-bi-anh-huong.sh "$last" "$GITHUB_SHA")"
          echo "$result"
          echo "layers=$(jq -c '.terraform' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"
          echo "ansible=$(jq -r '.ansible' &lt;&lt;&lt; "$result")" &gt;&gt; "$GITHUB_OUTPUT"

  plan:
    needs: scope
    if: needs.scope.outputs.layers != '[]'
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    outputs:
      manifest: &#36;{{ steps.plan.outputs.manifest }}
      has_changes: &#36;{{ steps.plan.outputs.has_changes }}
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_READ_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_READ_SECRET }}
      LAYERS: &#36;{{ needs.scope.outputs.layers }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - id: plan
        run: |
          mkdir plans
          manifest='{}'
          has_changes=false
          for layer in $(jq -r '.[]' &lt;&lt;&lt; "$LAYERS"); do
            name="$(basename "$layer")"
            terraform -chdir="$layer" init -input=false -backend-config="$GITHUB_WORKSPACE/backend/$name.hcl"
            set +e
            terraform -chdir="$layer" plan -input=false -no-color -lock=false -detailed-exitcode -out="$GITHUB_WORKSPACE/plans/$name.tfplan"
            code=$?
            set -e
            if [ "$code" -eq 1 ]; then exit 1; fi
            if [ "$code" -eq 2 ]; then has_changes=true; fi
            terraform -chdir="$layer" show -json "$GITHUB_WORKSPACE/plans/$name.tfplan" &gt; "plans/$name.json"
            sum="$(sha256sum "plans/$name.tfplan" | cut -d' ' -f1)"
            manifest="$(jq -c --arg k "$layer" --arg v "$sum" '. + {($k): $v}' &lt;&lt;&lt; "$manifest")"
            {
              echo "### $layer (exit $code)"
              echo '&#96;&#96;&#96;'
              terraform -chdir="$layer" show -no-color "$GITHUB_WORKSPACE/plans/$name.tfplan"
              echo '&#96;&#96;&#96;'
            } &gt;&gt; "$GITHUB_STEP_SUMMARY"
          done
          echo "manifest=$manifest" &gt;&gt; "$GITHUB_OUTPUT"
          echo "has_changes=$has_changes" &gt;&gt; "$GITHUB_OUTPUT"
      - uses: actions/upload-artifact@v4
        with:
          name: plans
          path: plans/
          retention-days: 1

  apply-infra:
    needs: [scope, plan]
    if: needs.plan.outputs.has_changes == 'true'
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    environment: prod-infra
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_APPLY_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_WRITE_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_WRITE_SECRET }}
      LAYERS: &#36;{{ needs.scope.outputs.layers }}
      MANIFEST: &#36;{{ needs.plan.outputs.manifest }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - uses: actions/download-artifact@v4
        with:
          name: plans
          path: plans
      - name: Apply the layers in order, each exactly as planned
        run: |
          mkdir results
          # Các tầng đã xếp sẵn: 10-network trước 20-data
          for layer in $(jq -r '.[]' &lt;&lt;&lt; "$LAYERS"); do
            name="$(basename "$layer")"
            echo "failure" &gt; "results/$name"
            expected="$(jq -r --arg k "$layer" '.[$k]' &lt;&lt;&lt; "$MANIFEST")"
            echo "$expected  plans/$name.tfplan" | sha256sum --check
            terraform -chdir="$layer" init -input=false -backend-config="$GITHUB_WORKSPACE/backend/$name.hcl"
            terraform -chdir="$layer" apply -input=false -lock-timeout=5m "$GITHUB_WORKSPACE/plans/$name.tfplan"
            echo "success" &gt; "results/$name"
          done
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: apply-results
          path: results/
          retention-days: 1

  apply-config:
    needs: [scope, plan, apply-infra]
    if: &gt;-
      always() &amp;&amp;
      !contains(fromJSON('["failure","cancelled"]'), needs.apply-infra.result) &amp;&amp;
      (needs.scope.outputs.ansible == 'true' || needs.plan.outputs.has_changes == 'true')
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    environment: prod-config
    env:
      LABFLOW_IMAGE_TAG: &#36;{{ vars.LABFLOW_IMAGE_TAG }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install -r ci/requirements-ci.txt
      - run: ansible-galaxy collection install -r requirements.yml
        working-directory: ansible
      - name: Put the key, the pinned host key and the Vault password in place
        env:
          SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: &#36;{{ vars.SERVER_KNOWN_HOSTS }}
          VAULT_PASS: &#36;{{ secrets.ANSIBLE_VAULT_PASSWORD }}
        run: |
          umask 077
          mkdir -p ~/.ssh
          printf '%s&#92;n' "$SSH_KEY" &gt; ~/.ssh/id_deploy
          printf '%s&#92;n' "$KNOWN_HOSTS" &gt; ~/.ssh/known_hosts
          printf '%s&#92;n' "$VAULT_PASS" &gt; ~/.labflow-vault-pass
      - name: Dry run first, shown in the run summary
        working-directory: ansible
        env:
          ANSIBLE_HOST_KEY_CHECKING: "true"
        run: |
          export ANSIBLE_PRIVATE_KEY_FILE="$HOME/.ssh/id_deploy"
          {
            echo '### ansible-playbook --check --diff'
            echo '&#96;&#96;&#96;'
            ansible-playbook site.yml --check --diff -e "labflow_image_tag=$LABFLOW_IMAGE_TAG"
            echo '&#96;&#96;&#96;'
          } &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - name: The real run
        working-directory: ansible
        env:
          ANSIBLE_HOST_KEY_CHECKING: "true"
        run: |
          export ANSIBLE_PRIVATE_KEY_FILE="$HOME/.ssh/id_deploy"
          ansible-playbook site.yml --diff -e "labflow_image_tag=$LABFLOW_IMAGE_TAG"
      - name: Remove the key and the password
        if: always()
        run: rm -f ~/.ssh/id_deploy ~/.labflow-vault-pass

  audit:
    needs: [scope, plan, apply-infra, apply-config]
    if: always() &amp;&amp; (needs.plan.result != 'skipped' || needs.apply-config.result != 'skipped')
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    environment: prod-audit
    permissions:
      contents: read
      actions: read
    env:
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.AUDIT_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.AUDIT_SECRET }}
      AWS_DEFAULT_REGION: auto
      ENDPOINT: &#36;{{ vars.AUDIT_ENDPOINT }}
      BUCKET: &#36;{{ vars.AUDIT_BUCKET }}
      LAYERS: &#36;{{ needs.scope.outputs.layers }}
      MANIFEST: &#36;{{ needs.plan.outputs.manifest }}
      INFRA_RESULT: &#36;{{ needs.apply-infra.result }}
      CONFIG_RESULT: &#36;{{ needs.apply-config.result }}
      GH_TOKEN: &#36;{{ github.token }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/download-artifact@v4
        continue-on-error: true
        with:
          name: plans
          path: plans
      - uses: actions/download-artifact@v4
        continue-on-error: true
        with:
          name: apply-results
          path: results
      - name: Write one entry per layer and one for the playbook
        run: |
          aws s3 sync "s3://$BUCKET/audit/" audit/ --endpoint-url "$ENDPOINT"
          approvers="$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID/approvals" --jq '[.[].user.login] | join(",")' || echo unknown)"
          for layer in $(jq -r '.[]' &lt;&lt;&lt; "&#36;{LAYERS:-[]}"); do
            name="$(basename "$layer")"
            [ -f "plans/$name.json" ] || continue
            status="$INFRA_RESULT"
            if [ -f "results/$name" ]; then status="$(cat "results/$name")"; fi
            node ci/nhat-ky.mjs audit --layer "$layer" --status "$status" &#92;
              --evidence "$(jq -r --arg k "$layer" '.[$k]' &lt;&lt;&lt; "$MANIFEST")" &#92;
              --plan-json "plans/$name.json" --approvers "$approvers"
          done
          if [ "$CONFIG_RESULT" != "skipped" ]; then
            node ci/nhat-ky.mjs audit --layer ansible/site.yml --status "$CONFIG_RESULT" &#92;
              --evidence "$(git rev-parse HEAD:ansible)" --approvers "$approvers"
          fi
          node ci/nhat-ky-kiem.mjs audit
          aws s3 sync audit/ "s3://$BUCKET/audit/" --endpoint-url "$ENDPOINT"
          last="$(find audit -name '*.json' | sort | tail -1)"
          echo "Last audit hash: $(jq -r .hash "$last")" &gt;&gt; "$GITHUB_STEP_SUMMARY"</code></pre>
<h4>drift.yml, đầy đủ</h4>
<pre><code class="language-yaml">name: iac-drift
on:
  schedule:
    # UTC: 05:17 sáng hôm sau ở Việt Nam
    - cron: "17 22 * * *"
  workflow_dispatch:

permissions:
  contents: read
  issues: write

jobs:
  terraform:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    strategy:
      fail-fast: false
      matrix:
        layer:
          - live/prod/10-network
          - live/prod/20-data
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_READ_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_READ_SECRET }}
      GH_TOKEN: &#36;{{ github.token }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - name: Check this layer
        id: drift
        env:
          LAYER: &#36;{{ matrix.layer }}
        run: |
          set +e
          name="$(basename "$LAYER")"
          export TF_CLI_ARGS_init="-backend-config=$GITHUB_WORKSPACE/backend/$name.hcl"
          ci/drift-tang.sh "$LAYER" | tee summary.txt
          echo "code=&#36;{PIPESTATUS[0]}" &gt;&gt; "$GITHUB_OUTPUT"
      - name: Open or update one issue per layer
        if: steps.drift.outputs.code == '2'
        env:
          LAYER: &#36;{{ matrix.layer }}
        run: |
          title="Drift in $LAYER"
          number="$(gh issue list --state open --search "$title in:title" --json number --jq '.[0].number // empty')"
          if [ -n "$number" ]; then
            gh issue comment "$number" --body-file summary.txt
          else
            gh issue create --title "$title" --body-file summary.txt
          fi
      - name: Red run for drift and for a broken check alike
        if: steps.drift.outputs.code != '0'
        run: exit 1

  ansible:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    # Một environment riêng KHÔNG có người duyệt (lượt chạy đêm không thể chờ người)
    # và có khoá riêng; giới hạn nó cho nhánh main trong cài đặt kho.
    environment: prod-drift
    env:
      LABFLOW_IMAGE_TAG: &#36;{{ vars.LABFLOW_IMAGE_TAG }}
      GH_TOKEN: &#36;{{ github.token }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install -r ci/requirements-ci.txt
      - run: ansible-galaxy collection install -r requirements.yml
        working-directory: ansible
      - name: Key, pinned host key, Vault password
        env:
          SSH_KEY: &#36;{{ secrets.DRIFT_SSH_KEY }}
          KNOWN_HOSTS: &#36;{{ vars.SERVER_KNOWN_HOSTS }}
          VAULT_PASS: &#36;{{ secrets.ANSIBLE_VAULT_PASSWORD }}
        run: |
          umask 077
          mkdir -p ~/.ssh
          printf '%s&#92;n' "$SSH_KEY" &gt; ~/.ssh/id_drift
          printf '%s&#92;n' "$KNOWN_HOSTS" &gt; ~/.ssh/known_hosts
          printf '%s&#92;n' "$VAULT_PASS" &gt; ~/.labflow-vault-pass
      - name: Dry run and count what WOULD change
        id: check
        working-directory: ansible
        env:
          ANSIBLE_HOST_KEY_CHECKING: "true"
        run: |
          export ANSIBLE_PRIVATE_KEY_FILE="$HOME/.ssh/id_drift"
          set +e
          ansible-playbook site.yml --check --diff -e "labflow_image_tag=$LABFLOW_IMAGE_TAG" | tee ../ansible-check.txt
          code=&#36;{PIPESTATUS[0]}
          set -e
          # --check thoát 0 ngay cả khi nó sẽ đổi thứ gì đó: hãy đọc dòng tổng kết
          if [ "$code" -ne 0 ]; then echo "result=failed" &gt;&gt; "$GITHUB_OUTPUT"
          elif grep -Eq 'changed=[1-9]' ../ansible-check.txt; then echo "result=drift" &gt;&gt; "$GITHUB_OUTPUT"
          else echo "result=clean" &gt;&gt; "$GITHUB_OUTPUT"; fi
      - name: Open or update the issue
        if: steps.check.outputs.result == 'drift'
        run: |
          title="Drift in ansible/site.yml"
          number="$(gh issue list --state open --search "$title in:title" --json number --jq '.[0].number // empty')"
          if [ -n "$number" ]; then
            gh issue comment "$number" --body-file ansible-check.txt
          else
            gh issue create --title "$title" --body-file ansible-check.txt
          fi
      - name: Remove the key and the password
        if: always()
        run: rm -f ~/.ssh/id_drift ~/.labflow-vault-pass
      - name: Red run for drift and for a failed check alike
        if: steps.check.outputs.result != 'clean'
        run: exit 1</code></pre>
<h4>CODEOWNERS</h4>
<pre><code class="language-text"># Ai sửa chính pipeline đều cần một cặp mắt thứ hai.
/.github/   @labflow-team/infra-owners
/ci/        @labflow-team/infra-owners
/live/      @labflow-team/infra-owners
/ansible/   @labflow-team/infra-owners</code></pre>
<h4>requirements-ci.txt</h4>
<pre><code class="language-text">ansible-core==2.22.1
checkov==3.4.14</code></pre>
<h4>nhat-ky-kiem.mjs</h4>
<pre><code class="language-javascript">// Kiểm cả chuỗi trong một thư mục. Cách dùng: node ci/nhat-ky-kiem.mjs &lt;thư-mục&gt; [mã-băm-cuối-mong-đợi]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [dir, expectedHead] = process.argv.slice(2);
const sha = (s) =&gt; crypto.createHash('sha256').update(s).digest('hex');
const files = fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.json')).sort();

let prev = '0'.repeat(64);
let bad = 0;
files.forEach((f, i) =&gt; {
  const e = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const { hash, ...body } = e;
  const problems = [];
  if (e.seq !== i + 1) problems.push(&#96;seq is &#36;{e.seq}, expected &#36;{i + 1} (a file is missing or added)&#96;);
  if (e.prev !== prev) problems.push('prev does not match the entry before');
  if (sha(JSON.stringify(body)) !== hash) problems.push('content does not match its hash');
  if (problems.length) { bad++; console.log(&#96;&#36;{f}: BROKEN — &#36;{problems.join('; ')}&#96;); }
  prev = hash;
});
if (expectedHead &amp;&amp; prev !== expectedHead) {
  bad++;
  console.log(&#96;last hash &#36;{prev.slice(0, 12)} is not the &#36;{expectedHead.slice(0, 12)} recorded elsewhere: the log was rewritten or cut short&#96;);
}
console.log(bad ? &#96;RESULT: &#36;{bad} problem(s) in &#36;{files.length} entries&#96; : &#96;RESULT: chain intact, &#36;{files.length} entries&#96;);
process.exit(bad ? 1 : 0);</code></pre>
<h4>kiem-pipeline.mjs</h4>
<pre><code class="language-javascript">// Ai canh người canh? Đọc các tệp workflow và kiểm những quy tắc người duyệt sẽ kiểm.
// Cách dùng: node ci/kiem-pipeline.mjs [thư-mục-workflow]   (cần js-yaml: npm install js-yaml@4)
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const READ_ONLY_SECRETS = /^(CLOUDFLARE_PLAN_TOKEN|STATE_READ_KEY_ID|STATE_READ_SECRET)$/;

const steps = (job) =&gt; job.steps ?? [];
const text = (s) =&gt; &#96;&#36;{s.run ?? ''} &#36;{s.uses ?? ''} &#36;{s.name ?? ''}&#96;;
const isRealApply = (s) =&gt;
  /terraform[^&#92;n]*&#92;bapply&#92;b/.test(s.run ?? '') ||
  (/ansible-playbook/.test(s.run ?? '') &amp;&amp; !/--check|--syntax-check/.test(s.run ?? ''));

export function checkWorkflow(file, doc) {
  const out = [];
  const add = (level, rule, where, msg) =&gt; out.push({ level, rule, where: &#96;&#36;{file}&#36;{where ? ' › ' + where : ''}&#96;, msg });
  const on = doc.on ?? doc[true] ?? {};
  const triggers = typeof on === 'string' ? [on] : Array.isArray(on) ? on : Object.keys(on);
  const jobs = doc.jobs ?? {};
  let hasApply = false;

  if (triggers.includes('pull_request_target'))
    add('FAIL', 'trigger', '', 'pull_request_target runs with secrets on code from the PR');
  if (!doc.permissions) add('FAIL', 'permissions', '', 'no top-level permissions: the token gets the default scope');
  else if (doc.permissions === 'write-all') add('FAIL', 'permissions', '', 'permissions: write-all');

  for (const [jobName, job] of Object.entries(jobs)) {
    if (job['continue-on-error'] === true || job['continue-on-error'] === 'true')
      add('FAIL', 'no-bypass', jobName, 'job has continue-on-error: a red job no longer stops anything');
    for (const s of steps(job)) {
      const t = text(s);
      if (/checkov|terraform[^&#92;n]*&#92;bapply&#92;b|ansible-playbook/.test(t) &amp;&amp; (s['continue-on-error'] === true))
        add('FAIL', 'no-bypass', &#96;&#36;{jobName} › &#36;{s.name ?? s.run?.slice(0, 30)}&#96;, 'a gate step has continue-on-error: true');
      if (/--soft-fail/.test(s.run ?? ''))
        add('FAIL', 'no-bypass', jobName, '--soft-fail makes the scanner always exit 0');
      if (s.uses) {
        const ref = s.uses.split('@')[1];
        if (!ref || /^(main|master|latest)$/.test(ref)) add('FAIL', 'pin', jobName, &#96;&#36;{s.uses} follows a moving branch&#96;);
        else if (/^v&#92;d+$/.test(ref)) add('WARN', 'pin', jobName, &#96;&#36;{s.uses} is a major tag: pin an exact version or a commit SHA&#96;);
      }
      if (isRealApply(s)) {
        hasApply = true;
        if (!job.environment) add('FAIL', 'gate', jobName, 'a real apply/playbook run with no environment: nobody has to approve it');
        if (triggers.includes('pull_request')) add('FAIL', 'gate', jobName, 'apply on a pull_request trigger');
        // từng dòng một: tệp plan phải nằm trên CHÍNH dòng apply, không phải ở đâu đó trong bước
        if ((s.run ?? '').split('&#92;n').some((l) =&gt; /terraform[^&#92;n]*&#92;bapply&#92;b/.test(l) &amp;&amp; !/tfplan/.test(l)))
          add('FAIL', 'plan-file', jobName, 'terraform apply without a saved plan file: it plans again and applies what it finds');
      }
    }
    if (triggers.includes('pull_request')) {
      const raw = JSON.stringify(job) + JSON.stringify(doc.env ?? {});
      for (const m of raw.matchAll(/secrets&#92;.([A-Z0-9_]+)/g))
        if (!READ_ONLY_SECRETS.test(m[1])) add('FAIL', 'pr-secrets', jobName, &#96;a pull_request job reads secrets.&#36;{m[1]}, which is not read-only&#96;);
    }
  }
  if (hasApply) {
    if (!doc.concurrency) add('FAIL', 'concurrency', '', 'a workflow that applies has no concurrency group');
    else if (doc.concurrency['cancel-in-progress'] !== false)
      add('FAIL', 'concurrency', '', 'cancel-in-progress is not false: a new push can kill an apply halfway');
  }
  if (file === 'pr.yml') {
    const hasCheckov = Object.values(jobs).some((j) =&gt; steps(j).some((s) =&gt; /&#92;bcheckov&#92;b/.test(s.run ?? '') &amp;&amp; /checkov&#92;s+-/.test(s.run ?? '')));
    if (!hasCheckov) add('FAIL', 'checkov', '', 'pr.yml no longer runs checkov');
  }
  return out;
}

export function checkDir(dir) {
  return fs.readdirSync(dir).filter((f) =&gt; /&#92;.ya?ml$/.test(f)).sort()
    .flatMap((f) =&gt; checkWorkflow(f, yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'))));
}

if (process.argv[1] &amp;&amp; import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const dir = process.argv[2] ?? '.github/workflows';
  const found = checkDir(dir);
  for (const r of found) console.log(&#96;&#36;{r.level.padEnd(4)}  &#36;{r.rule.padEnd(11)} &#36;{r.where} — &#36;{r.msg}&#96;);
  const fails = found.filter((r) =&gt; r.level === 'FAIL').length;
  console.log(fails ? &#96;RESULT: &#36;{fails} FAIL&#96; : &#96;RESULT: no FAIL (&#36;{found.length} warning(s))&#96;);
  process.exit(fails ? 1 : 0);
}</code></pre>

<h3>Chạy thử từng bước (làm lại được trên máy bạn)</h3>
<p>Bạn không có thư mục <code>chay/</code> của tôi, nên các bước dưới tự dựng lại từ các khối mã trong bài. Chỉ cần repo của 12.1 làm nền (đổi tên hai tệp backend cho khớp tên tầng) và Node 22+. Mọi tệp cần chép nằm <em>trọn vẹn</em> ở mục "Mã đầy đủ để chép" ngay trên đây (có bảng ghi chép tệp nào vào đâu); các khối rút gọn ở những mục trước chỉ để đọc.</p>
<ol>
<li>Tạo <code>ci/tang-bi-anh-huong.sh</code> từ khối mã ở trên, <code>chmod +x</code>, rồi <code>git checkout -b thu</code>, sửa một dòng trong <code>modules/dns/main.tf</code>, commit, và chạy <code>ci/tang-bi-anh-huong.sh main thu</code>. Thấy <code>live/prod/10-network</code> và không thấy <code>20-data</code>.</li>
<li>Tạo <code>ci/nhat-ky.mjs</code> và <code>ci/nhat-ky-kiem.mjs</code> (mã đủ ở mục "Mã đầy đủ để chép"). Trong tầng 10: <code>terraform plan -out=x.tfplan</code>, <code>terraform show -json x.tfplan &gt; x.json</code>, rồi <code>node ci/nhat-ky.mjs audit --layer live/prod/10-network --status success --evidence thu --plan-json live/prod/10-network/x.json</code>.</li>
<li>Chạy <code>node ci/nhat-ky-kiem.mjs audit</code> (thấy "chain intact"), rồi mở một tệp trong <code>audit/</code>, đổi <code>"success"</code> thành <code>"failure"</code>, chạy lại và thấy <code>BROKEN</code>.</li>
<li>Chép ba workflow (bản đầy đủ ở mục "Mã đầy đủ để chép") vào <code>.github/workflows/</code>, cùng <code>ci/kiem-pipeline.mjs</code> và <code>ci/requirements-ci.txt</code>; chạy <code>actionlint</code> (không in gì là đạt), rồi phá một chỗ (thêm <code>continue-on-error: true</code> vào job Checkov) và chạy <code>node ci/kiem-pipeline.mjs .github/workflows</code> (cần <code>npm install js-yaml@4</code>).</li>
<li>Dựng lại bẫy hàng chờ: ba commit liên tiếp trên <code>main</code> (lượt 1 làm gốc, lượt 2 sửa <code>live/prod/10-network/main.tf</code>, lượt 3 chỉ sửa <code>live/prod/20-data/main.tf</code>); chạy <code>ci/tang-bi-anh-huong.sh &lt;commit lượt 2&gt; &lt;commit lượt 3&gt;</code>, rồi <code>ci/tang-bi-anh-huong.sh &lt;commit lượt 1&gt; &lt;commit lượt 3&gt;</code>, và so hai kết quả.</li>
</ol>
<pre><code class="language-bash"># Từ thư mục gốc của repo (cần Node 22+, git, jq, actionlint, terraform)
git checkout -b thu
echo '# thử' &gt;&gt; modules/dns/main.tf
git commit -am 'thử' -q
ci/tang-bi-anh-huong.sh main thu
actionlint .github/workflows/*.yml
npm install js-yaml@4
node ci/kiem-pipeline.mjs .github/workflows
echo $?</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không chạy được GitHub Actions) — trên máy bạn, cần thấy:</strong> sau khi đẩy repo lên GitHub, mở một PR thử đụng <code>modules/dns</code>: job <code>scope</code> in JSON có <code>live/prod/10-network</code>, job <code>plan</code> chạy một lượt ma trận, tóm tắt chứa bản plan. Đạt khi: PR đổi một tệp ghi chú thì job <code>plan</code> bị bỏ qua (không đỏ), và PR có <code>continue-on-error: true</code> chèn vào job Checkov bị script kiểm báo <code>FAIL</code>.</p></div>
<div class="callout ok"><p><strong>Kiểm cú pháp đã chạy thật ở máy soạn</strong> trên chính các tệp của bài: <code>terraform fmt</code>, <code>actionlint</code> cho cả ba workflow, <code>shellcheck</code> cho hai script bash, và js-yaml đọc từng workflow:</p></div>
<div class="out">$ terraform fmt -check -recursive
(exit 0; không in tên tệp nào nghĩa là mọi tệp .tf đã đúng định dạng)

$ actionlint .github/workflows/pr.yml .github/workflows/apply.yml .github/workflows/drift.yml
(exit 0)

$ shellcheck ci/*.sh
(exit 0)

js-yaml đọc từng workflow, in các khoá cấp job:
  pr.yml: scope, checkov, plan, ansible-static, gate
  apply.yml: scope, plan, apply-infra[environment=prod-infra], apply-config[environment=prod-config], audit[environment=prod-audit]
  drift.yml: terraform, ansible[environment=prod-drift]</div>

<h3>Góc kẻ xấu: đường ống cầm chìa khoá thì đường ống là mục tiêu</h3>
<p>Khi cả production chỉ đi qua một đường, ai chiếm được đường ấy chiếm được tất cả. Ba kiểu tấn công đã xảy ra ngoài đời, cùng cách phòng tương ứng với bài này.</p>
<ul>
<li><strong>Action bên thứ ba bị chèn mã (tj-actions/changed-files, CVE-2025-30066, 03/2025).</strong> Theo advisory GHSA-mrrh-fwg8-r2c3, một action rất phổ biến bị chèn mã làm lộ bí mật trong log CI. Phòng: ghim action theo mã commit đầy đủ, không theo thẻ; script <code>kiem-pipeline.mjs</code> đã cảnh báo thẻ chính (<code>@v4</code>) và chặn tên nhánh (<code>@main</code>).</li>
<li><strong>Script tải từ internet chạy trong CI (Codecov, cập nhật 15/04/2021).</strong> Theo trang security-update chính thức, script Bash Uploader bị sửa để gửi biến môi trường của CI (chứa bí mật) ra ngoài, khách hàng phải xoay toàn bộ bí mật. Phòng: không <code>curl | bash</code> trong job cầm bí mật; cài công cụ bằng phiên bản ghim (<code>pip install checkov==3.4.14</code>); bí mật <em>ghi</em> chỉ có ở job sau cổng.</li>
<li><strong>Chiếm workflow rồi lấy token (Ultralytics trên PyPI, 12/2024).</strong> Theo blog PyPI, kẻ tấn công lợi dụng workflow GitHub Actions để lấy token phát hành, và các bản 8.3.41, 8.3.42, 8.3.45, 8.3.46 bị ảnh hưởng và đã bị gỡ; đây không phải lỗ hổng của PyPI. Phòng: chính là cái cổng người duyệt và <code>CODEOWNERS</code> cho thư mục workflow ở trên, cộng token hẹp, sống ngắn.</li>
</ul>
<p>Và một sự cố không phải của pipeline nhưng dạy cùng một bài: vụ S3 us-east-1 02/2017, theo bản mô tả sự cố chính thức của AWS, một lệnh với tham số nhập sai đã gỡ nhiều máy hơn dự định. Phòng ở tầng của bài này: bản plan đếm số tài nguyên xoá <em>trước</em> khi bấm, và mục nhật ký ghi số xoá <em>sau</em> khi bấm. Người duyệt nên quen mắt với một câu hỏi: "bản plan này xoá bao nhiêu thứ, và tôi có mong đợi con số đó không?"</p>

<h3>Pipeline chặn được gì, và KHÔNG chặn được gì</h3>
<table><thead><tr><th>Việc</th><th>Chặn được?</th><th>Vì sao / bằng gì</th></tr></thead><tbody>
<tr><td>Hai lần apply cùng lúc</td><td>Có</td><td><code>concurrency</code> (một chạy, một chờ) + khoá state của backend ở bước apply</td></tr>
<tr><td>Cấu hình sai vào <code>main</code> (cổng mở toàn cầu, bucket công khai)</td><td>Một phần</td><td>Checkov chặn những quy tắc nó có; nó không đọc ý định của bạn</td></tr>
<tr><td>Ai đó apply từ laptop</td><td>Không chặn, nhưng phát hiện</td><td>Kiểm đêm báo; cách chặn thật là thu quyền ghi của người, chỉ để CI giữ</td></tr>
<tr><td>Người duyệt bấm bừa</td><td>Không</td><td>Cổng chỉ làm người có <em>cơ hội</em> nhìn; nó không bắt họ nhìn</td></tr>
<tr><td>Sửa tay trên máy chủ</td><td>Không chặn, phát hiện phần kiểm được</td><td>Dry run Ansible có giới hạn (tài liệu: chỉ là mô phỏng)</td></tr>
<tr><td>Quản trị viên kho bỏ qua cổng</td><td>Không (mặc định)</td><td>Phải tắt quyền bỏ qua trong cài đặt, và chấp nhận cái giá lúc khẩn cấp</td></tr>
<tr><td>Ai đó sửa nhật ký</td><td>Làm lộ nếu có mã băm cuối ở nơi khác</td><td>Chuỗi băm + khoá bucket + mã băm cuối ghi riêng</td></tr>
</tbody></table>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>Thành thật: hôm nay cuongthai.com là một VPS, một người, và một script <code>deploy-nha.sh</code> chạy tay từ máy nhà đã vá được các vụ đua (03/07, 06/07, 23/09) bằng cách bỏ deploy-khi-push và chốt mã commit từ đầu. Một người tự bấm thì "người duyệt" chính là bạn; cổng <code>prod-infra</code> khi đó chỉ còn giá trị là <em>bắt bạn dừng lại 30 giây</em>. Đó không phải vô nghĩa, nhưng chưa phải lý do để dựng cả năm environment. Thứ tự đáng làm, từ rẻ và giá trị cao tới đắt:</p>
<ol>
<li><strong>Kiểm drift hằng đêm, chỉ chạy plan chỉ-đọc</strong> (<code>drift.yml</code> phần Terraform): token chỉ-đọc, không cần cổng. Nó bắt drift ở những thứ <em>Terraform quản lý</em>: bản ghi DNS, firewall, bucket (ai đó sửa tay trên bảng điều khiển). Nó <em>không</em> nhìn thấy tệp nginx hay drop-in sshd, vì chúng do Ansible quản lý. Loại sự cố "tệp đã ghi nhưng không có hiệu lực" của nginx và sshd chỉ bị bắt bởi Ansible <code>--check</code> (một phần, vì chỉ là mô phỏng) và task kiểm giá trị hiệu lực như <code>sshd -T</code> (bài 12.2).</li>
<li><strong>Plan trên PR và <code>fmt/validate</code></strong>: rẻ, và có bản plan trước khi merge.</li>
<li><strong>Apply từ CI có cổng</strong> khi có người thứ hai, hoặc khi bạn không muốn khoá ghi Cloudflare nằm trên laptop.</li>
<li><strong>Nhật ký bất biến</strong> khi có người ngoài (khách hàng, kiểm toán) cần xem; với dự án cá nhân, lịch sử git và lịch sử lượt chạy đã đủ.</li>
<li><strong>Ansible từ CI</strong> chỉ khi bạn giải xong bài "runner vào máy bằng đường nào" bằng một lối chấp nhận được.</li>
</ol>

<h3>Nếu… thì sao</h3>
<table><thead><tr><th>Nếu…</th><th>Thì…</th></tr></thead><tbody>
<tr><td>Người duyệt đi vắng cả ngày</td><td>Job nằm ở "Waiting". Lượt chạy sau cùng nhóm <code>concurrency</code> vào chỗ chờ, nhưng nhóm chỉ có <em>một</em> chỗ chờ: nếu thêm một lượt nữa vào thì lượt chờ cũ bị huỷ và không bao giờ chạy (đó là lý do job <code>scope</code> diff từ lượt xanh gần nhất, xem mục hàng chờ ở trên); hãy đặt người duyệt dự phòng, đừng tắt cổng. Artifact chứa tệp plan chỉ giữ 1 ngày (<code>retention-days: 1</code>): duyệt muộn hơn thì bước tải plan lỗi và phải chạy lại cả lượt. Thời hạn tối đa của một lượt chờ duyệt: đọc tài liệu GitHub, bài này không chép số từ trí nhớ.</td></tr>
<tr><td>Hai PR merge sát nhau</td><td>Lượt thứ hai vào chỗ chờ; nếu có lượt thứ ba thì lượt thứ hai bị thay mà chưa chạy lần nào. Vì <code>scope</code> diff từ lượt xanh gần nhất nên thay đổi của lượt bị thay vẫn được plan trong lượt sau. Mỗi lượt plan lại trên <code>main</code>, nên plan của lượt sau phản ánh state sau lượt trước. Đó là lý do plan nằm sau merge, không chỉ trên PR.</td></tr>
<tr><td>Tầng 20 chết giữa chừng, tầng 10 đã apply</td><td>Tệp <code>results/</code> ghi 10 "success", 20 "failure"; nhật ký có hai mục tương ứng. Sửa nguyên nhân rồi chạy lại: plan lại cho thấy chỉ còn phần chưa làm.</td></tr>
<tr><td>Token Cloudflare chỉ-đọc hết hạn</td><td>Kiểm đêm trả mã 1 ("CHECK-FAILED") và lượt chạy đỏ. Không im lặng, vì script phân biệt mã 1 với mã 2.</td></tr>
<tr><td>Ai đó xoá environment <code>prod-infra</code></td><td>Job apply không còn gì giữ lại. Đó là một thay đổi cài đặt kho, không phải thay đổi mã: hãy hạn chế quyền quản trị kho và xem nhật ký kiểm toán của GitHub (kiểm tài liệu gói bạn dùng).</td></tr>
</tbody></table>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty outsourcing như FPT Software, bạn thường <em>nhận lại</em> pipeline người khác viết, và nó không nhất thiết là GitHub Actions. Khái niệm đi cùng bạn, tên gọi thì đổi theo công cụ của khách. Bảng dưới là bản đồ để đọc nhanh; tên chính xác và cách cấu hình từng công cụ hãy kiểm trong tài liệu của nó (khoá <a href="/courses/jenkins-gitlab-ci">Jenkins và GitLab CI</a> và <a href="/courses/azure-devops">Azure DevOps</a> sẽ học kỹ ở các khoá đó).</p>
<table><thead><tr><th>Khái niệm của bài</th><th>GitHub Actions</th><th>GitLab CI</th><th>Jenkins</th><th>Azure DevOps</th></tr></thead><tbody>
<tr><td>Cổng người duyệt</td><td><code>environment</code> + required reviewers</td><td>environment được bảo vệ, job <code>when: manual</code></td><td>bước <code>input</code></td><td>Environment kèm approvals and checks</td></tr>
<tr><td>Plan trước, apply sau trên đúng tệp đó</td><td>artifact + mã băm</td><td>artifacts</td><td>stash/archiveArtifacts</td><td>pipeline artifacts</td></tr>
<tr><td>Chạy theo lịch</td><td><code>schedule</code></td><td>pipeline schedules</td><td>trigger cron</td><td>scheduled triggers</td></tr>
</tbody></table>
<p>Intern DevOps tuần đầu thường <em>chưa</em> được quyền duyệt hay apply. Việc bạn làm được và có giá trị: đọc lịch sử chạy của pipeline, đọc một bản plan cho tới khi nói được "nó xoá gì, thay gì", biết vì sao job đang "Waiting", tìm hiểu ai là người duyệt, và báo khi thấy một bước <code>continue-on-error</code> hoặc một action ghim <code>@main</code>. Công ty có thể dùng công cụ khác (Atlantis, HCP Terraform; xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">bài 11.3</a>) để làm cùng việc; ý tưởng gốc không đổi: <em>không apply từ laptop, mọi thay đổi có plan đính kèm và người duyệt, mọi lần apply có dấu vết</em>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<h4>1. (Intern/fresher) Vì sao nên apply từ CI thay vì từ laptop?</h4>
<p><strong>Trả lời mẫu:</strong> Laptop cầm khoá ghi nên mất laptop là mất production; apply từ máy cá nhân dùng bản mã trên máy đó, có thể chưa pull, và không ai thấy. CI apply bản mã đã merge, qua người duyệt, cầm khoá ghi chỉ lúc cần, và để lại lịch sử. <strong>Đào sâu:</strong> "Vậy CI bị lộ thì sao?" — nên khoá ghi nằm ở environment có người duyệt, hạn chế nhánh, và dùng token hẹp. <strong>Lỗi hay gặp:</strong> trả lời "vì tiện" hoặc "vì chuyên nghiệp"; cần nói về khoá, bản mã, người duyệt, dấu vết.</p>
<h4>2. (Intern/fresher) Vì sao apply tệp plan, không chạy <code>terraform apply</code> trần?</h4>
<p><strong>Trả lời mẫu:</strong> Apply trần plan lại rồi làm ngay những gì nó thấy, có thể khác với thứ người duyệt đã đọc (ai đó đã thay đổi hạ tầng hoặc state trong lúc chờ). Apply tệp plan làm đúng cái đã duyệt, hoặc từ chối nếu state đã đổi. <strong>Đào sâu:</strong> "Mã băm để làm gì?" — để biết tệp apply chính là tệp duyệt, không bị đổi hay hỏng. <strong>Lỗi hay gặp:</strong> nghĩ tệp plan là bảo mật; tài liệu Terraform coi nó là thứ có thể chứa dữ liệu nhạy cảm.</p>
<h4>3. (1–2 năm) Kiểm drift hằng đêm: bạn xử lý các mã thoát thế nào?</h4>
<p><strong>Trả lời mẫu:</strong> <code>plan -detailed-exitcode</code>: 0 là khớp, 2 là có khác biệt, 1 là lỗi. Mã 2 mở (hoặc cập nhật) một issue cho tầng đó, mã 1 làm lượt chạy đỏ và báo "cái kiểm hỏng", vì một đêm không kiểm được còn tệ hơn một đêm có drift. Tôi không tự apply; người quyết định sửa mã hay ép thực tế. <strong>Đào sâu:</strong> "Ansible thì sao?" — <code>--check</code> thoát 0 dù sẽ đổi, nên đọc dòng tổng kết <code>changed</code>, và nhớ dry run chỉ là mô phỏng. <strong>Lỗi hay gặp:</strong> coi mọi mã khác 0 là "drift", hoặc để job đêm apply.</p>
<h4>4. (3+ năm) Thiết kế pipeline cho nhiều tầng và môi trường. Ai canh người canh?</h4>
<p><strong>Trả lời mẫu:</strong> Chọn tầng bị đụng theo diff (kể cả qua module dùng chung), plan lại sau merge, tách environment theo bí mật (plan chỉ-đọc, apply ghi, cấu hình máy, nhật ký), concurrency không huỷ lượt đang chạy (nhưng chỉ có một chỗ chờ, nên diff từ lượt xanh gần nhất). Phần canh: <code>CODEOWNERS</code> cho workflow, bắt buộc check, tắt khả năng bỏ qua của quản trị viên, ghim action theo SHA, một script kiểm chính workflow, và nhật ký ghi bởi job có thông tin xác thực riêng, lưu ở nơi không ghi đè được. <strong>Đào sâu:</strong> "PR có thể sửa workflow không?" — với <code>pull_request</code>, workflow chạy trên commit merge nên có; vì thế cần chủ mã và kiểm tự động. <strong>Lỗi hay gặp:</strong> dồn mọi bí mật vào một job, hoặc tin rằng "có approve" là đủ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng <code>ci/tang-bi-anh-huong.sh</code> trên repo 12.1 của bạn (đổi tên hai tệp backend cho khớp tên tầng). Thử đủ bốn ca: sửa một tầng, sửa module dùng chung, sửa tệp backend, sửa một tệp không liên quan. Ghi lại ca nào script trả <code>[]</code> mà đáng lẽ phải bắt.</li>
<li>Tạo hai mục nhật ký bằng <code>ci/nhat-ky.mjs</code> từ một tệp plan thật của bạn, rồi tự tay làm cách C và cách D của mục nhật ký (sửa một mục, tính lại băm riêng mục đó; rồi tính lại cả chuỗi). Ghi lại cái nào lộ nếu không có mã băm cuối.</li>
<li>Viết thêm một luật cho <code>ci/kiem-pipeline.mjs</code> (ví dụ: job có <code>id-token: write</code> mà không có <code>environment</code>) và một phép phá để chứng minh luật bắt được.</li>
<li>(Trên GitHub của bạn) Đặt một environment có người duyệt cho repo thử và quan sát job dừng ở "Waiting".</li>
<li>Dựng ba commit của bẫy hàng chờ (lượt 1 gốc, lượt 2 đụng tầng 10, lượt 3 chỉ đụng tầng 20) và chạy script chọn tầng với hai mốc so sánh khác nhau.</li>
</ol><p><strong>Đạt khi:</strong> bạn có (a) bảng bốn ca với kết quả script, (b) hai lần chạy <code>nhat-ky-kiem.mjs</code>: một "chain intact", một <code>BROKEN</code> sau khi sửa tay, (c) luật mới của bạn in <code>FAIL</code> trên bản phá và không in <code>FAIL</code> trên bản gốc, (d) hai kết quả của bước 5: so với commit lượt 2 chỉ có <code>20-data</code>, so với commit lượt 1 có cả <code>10-network</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">pipeline (đường ống CI/CD)</span><span class="v">Chuỗi bước tự động từ thay đổi mã tới kết quả trên máy thật.</span></div>
<div class="kv"><span class="k">gate (cổng)</span><span class="v">Điểm mà đường ống phải dừng, vì kiểm tra đỏ hoặc chờ người duyệt.</span></div>
<div class="kv"><span class="k">environment (môi trường GitHub)</span><span class="v">Nhóm quy tắc và bí mật gắn với một job: người duyệt, nhánh được phép.</span></div>
<div class="kv"><span class="k">plan file (tệp plan)</span><span class="v">Bản plan đã lưu; apply tệp này làm đúng cái đã duyệt.</span></div>
<div class="kv"><span class="k">drift (lệch cấu hình)</span><span class="v">Thế giới thật khác với mã và state.</span></div>
<div class="kv"><span class="k">check mode (chế độ kiểm của Ansible)</span><span class="v">Chạy thử không đổi gì; chỉ là mô phỏng, không phải hợp đồng.</span></div>
<div class="kv"><span class="k">CODEOWNERS (chủ mã)</span><span class="v">Tệp ghi ai phải duyệt khi đụng thư mục nào.</span></div>
<div class="kv"><span class="k">hash chain (chuỗi băm)</span><span class="v">Mỗi mục mang mã băm của mục trước, nên sửa một mục làm lệch các mục sau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một pipeline IaC là chuỗi: quét và plan trên PR, plan lại sau merge (chỉ-đọc, <code>-lock=false</code>), cổng người duyệt, apply đúng tệp đã duyệt, rồi nhật ký.</li>
<li>Chọn việc theo diff (kể cả qua module dùng chung) và <em>thử các ca đáng lẽ phải bắt</em>: một cổng im lặng bỏ sót là lỗi nguy hiểm nhất. Vì <code>concurrency</code> chỉ có một chỗ chờ, hãy diff từ lượt xanh gần nhất, không từ <code>github.event.before</code>.</li>
<li>Terraform có tệp plan làm hợp đồng; Ansible không có, nên dry run chỉ là thử khói và task kiểm cuối playbook mới là bằng chứng.</li>
<li>Checkov chỉ là cổng khi không ai tắt được nó: <code>CODEOWNERS</code>, <code>required status checks</code> (chọn <code>pr-gate</code>, vì job bị bỏ qua tính là đạt), và một script kiểm chính các workflow.</li>
<li>Kiểm đêm có ba kết cục (khớp, drift, kiểm hỏng) và chỉ báo, không tự sửa.</li>
<li>Nhật ký nối bằng mã băm chỉ <em>làm lộ</em> sửa đổi; muốn <em>chặn</em> cần nơi lưu không ghi đè được và mã băm cuối ở chỗ khác.</li>
</ul>

<h3>📚 Đọc thêm</h3>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — secure use reference</span><span class="lc-sub">Cách ghim action, giới hạn quyền token, và những cách workflow bị lợi dụng; đọc trước khi cho workflow cầm bí mật ghi.</span></span>
</a>
<a class="link-card" href="https://www.checkov.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Checkov</span><span class="lc-sub">Tài liệu chính thức: tham số dòng lệnh, danh mục chính sách, cách bỏ qua một quy tắc có lý do, quét plan.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Ansible — validating tasks: check mode and diff mode</span><span class="lc-sub">Chế độ kiểm làm gì và không làm gì, <code>check_mode:</code>, <code>ansible_check_mode</code>, <code>diff: false</code>.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/buckets/bucket-locks/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 — bucket locks</span><span class="lc-sub">Khoá bucket để không ai xoá hay ghi đè object trong một thời hạn: nền cho nhật ký chỉ-thêm.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform — lệnh plan</span><span class="lc-sub"><code>-out</code>, <code>-detailed-exitcode</code>, <code>-lock</code> và những lời cảnh báo về tệp plan.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory GHSA-mrrh-fwg8-r2c3 (tj-actions/changed-files)</span><span class="lc-sub">Vụ action phổ biến bị chèn mã, bài học ghim action theo mã commit.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS — mô tả sự cố S3 tại us-east-1 (02/2017)</span><span class="lc-sub">Một lệnh với tham số nhập sai, và vì sao bản plan đếm số thứ sẽ bị xoá là một thói quen tốt.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">Script tải về trong CI bị sửa để lấy bí mật: vì sao không <code>curl | bash</code> trong job cầm khoá.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.4 — Disaster drill: destroy the server and rebuild it, timed, including data restore|||12.4 — Diễn tập thảm hoạ: xoá máy và dựng lại, có bấm giờ, gồm cả phục hồi dữ liệu",
      slug: "iac-12-4-dien-tap",
      type: "LESSON",
      isFreePreview: true,
      description: "Bấm giờ một buổi xoá máy rồi dựng lại từ số 0 bằng Terraform + Ansible, khôi phục PostgreSQL từ bản sao lưu có kiểm chứng, đo RTO/RPO và biến mọi bước còn làm tay thành sổ việc có chủ và hạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.4 · Disaster drill</span>
<h2>Delete the machine and rebuild it against a stopwatch: measure from zero to a live site, restore the data from a backup, and hunt down every step still done by hand</h2>
<p class="lead">Lessons 12.1 to 12.3 built the infrastructure as code and put it in a pipeline with a human approver. But one question no line of code answers by itself: <em>if the machine vanished right now, how long until the site is back, and how much data is gone?</em> This lesson turns that question into a <strong>disaster drill</strong>: start a stopwatch, destroy the machine, rebuild it, restore PostgreSQL, then write down <em>every</em> step you still typed by hand and remove each one with code. When you finish you have a stopwatch you wrote yourself, a restore script with proof steps, a ledger of "manual steps" with deadlines, and a number-backed answer to the interview question "can your infrastructure really be rebuilt?".</p>
<p><strong>You need:</strong> the three-layer repo of <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-1-terraform">12.1</a> (Terraform), the Ansible repo and backup role of <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2</a>, the pipeline of <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3</a>; Node 22+ for the stopwatch. The lesson does not re-teach each piece: it <em>measures whether the whole set runs from zero</em>. <strong>Three kinds of content, labelled at every spot:</strong> (1) <strong>run for real</strong> on the authoring machine: Terraform 1.5.7 (<code>terraform_data</code> only, no network), shellcheck 0.11.0, js-yaml, <code>pg_restore --help</code> from the PostgreSQL 14.19 client, a real HTTP server on 127.0.0.1, and this lesson's own stopwatch; (2) <strong>commands for you to type</strong> on your VPS/VM (Docker, real PostgreSQL, rclone, Cloudflare): printed only, followed by a "Not run in this lesson" box — the authoring machine cannot start a PostgreSQL server (it ran out of shared-memory segments), does not use Docker, and has no Ansible; (3) <strong>stand-ins and simulations</strong>: the "cloud provider" is a folder, Ansible is a stand-in script, PostgreSQL is <code>node:sqlite</code> — each spot says which rules it keeps and what it drops. The measurements come from the authoring machine (macOS arm64, Node 26.8.1), one run; yours will differ, and <strong>the timings of the toy world are not the time to build a real VPS</strong>.</p>

<h3>Why drill: a backup that has never been restored is only hope</h3>
<p>Picture a building with a fire extinguisher on the wall. Everyone trusts it works. Yet people hold a <em>fire drill</em> every year, because only the drill reveals the hose is flat, the exit is locked, and nobody remembers the security desk's number. Infrastructure is the same: "we have Terraform" and "we have nightly backups" are extinguishers on the wall. The drill is when you pull the hose.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">Deploy VPS 10.2 — RESTORING is the number that matters</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">10.4 — The ONLY proof is one restore</a>: a backup that was never restored proves nothing, and the time to <em>restore</em> is the deciding number. This lesson takes that one step further: not just restoring a dump, but rebuilding the <em>whole machine</em> from zero with code, then restoring, and measuring the entire chain.</p></div>
<p>The most famous case: <strong>GitLab.com on 31 January 2017</strong>. According to GitLab's official postmortem, an engineer deleted data on the primary database machine while handling a replication incident; GitLab.com was down for hours and <em>permanently lost</em> data changes (projects, comments, accounts, issues, snippets) from roughly 17:20 to 00:00 UTC. The usable snapshot was one an engineer had taken by hand about 6 hours earlier, because several other backup mechanisms <em>did not work the way everyone assumed</em>. The lesson is not "never mistype a command" (everyone mistypes) but: <strong>what you have never restored, you do not have</strong>. Source: <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab's postmortem</a>.</p>

<h3>The two numbers of a drill: RTO and RPO</h3>
<p>These two abbreviations appear in every infrastructure interview, and they are often mixed up:</p>
<div class="kv-grid">
<div class="kv"><span class="k">RTO — Recovery Time Objective</span><span class="v">From the moment of disaster to the moment the service runs again: the longest the business can tolerate. This is the thing you <em>measure</em> with a clock.</span></div>
<div class="kv"><span class="k">RPO — Recovery Point Objective</span><span class="v">The most <em>data</em> you may lose, expressed as time: the disaster time minus the time of the last usable backup. With nightly backups the real RPO reaches nearly a day.</span></div>
<div class="kv"><span class="k">Objective vs measured</span><span class="v">An "objective" RTO/RPO is a promise. A drill produces a <em>measured</em> number. When the two differ, that is the most valuable finding of the whole exercise.</span></div>
</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The last usable backup</div><div class="lz-nsub">Every row written AFTER this point lives only on the machine that is about to die.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The disaster</div><div class="lz-nsub">The gap from 1 to 2 is the RPO: data lost for good unless something else saved it (for example continuous transaction-log archiving, see PostgreSQL 15.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Someone notices and starts the clock</div><div class="lz-nsub">Detection time also counts toward the real RTO; a drill measures from the moment you press start, so you add this part through monitoring (the <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Build the box, build what is inside, restore the data</div><div class="lz-nsub">The three phases of this lesson: Terraform, Ansible, restore.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">The site is REALLY alive</div><div class="lz-nsub">The gap from 3 (or 2) to 5 is the RTO. "Really alive" means it answers with the right data, not merely that a process has started.</div></div></div>
</div>

<p>RTO and RPO are not free: making them small means paying for things that run ahead of time. Interviews often ask for the four <strong>disaster recovery (DR) strategy levels</strong>, from cheap to expensive. The numbers in the table are <em>typical orders of magnitude</em> for comparison, not a promise from any product; your numbers are the ones you measure.</p>
<table>
<thead><tr><th>Level</th><th>What runs on a normal day</th><th>After the disaster</th><th>Typical RTO / RPO</th><th>Cost</th></tr></thead>
<tbody>
<tr><td><strong>Backup &amp; restore</strong></td><td>Only a backup stored off the machine</td><td>Rebuild the box, what is inside the box, then restore the data (exactly what this lesson drills)</td><td>RTO: hours or more. RPO: up to the gap between two backups (hours to a day)</td><td>Lowest</td></tr>
<tr><td><strong>Pilot light</strong></td><td>Only the data is continuously replicated elsewhere; application machines are off or not built</td><td>Build or start the rest around a database that is already there</td><td>RTO: tens of minutes to a few hours. RPO: seconds to minutes</td><td>Low to medium</td></tr>
<tr><td><strong>Warm standby</strong></td><td>A scaled-down copy of the whole system runs all the time, taking little or no traffic</td><td>Scale the standby up, switch DNS or the load balancer</td><td>RTO: minutes. RPO: seconds to minutes</td><td>Medium to high</td></tr>
<tr><td><strong>Active-active</strong> (multi-site)</td><td>Two or more sites all serve real traffic</td><td>One site is lost, the others carry on</td><td>RTO: near zero to seconds. RPO: near zero (but you must handle conflicting writes between sites)</td><td>Highest, most complex</td></tr>
</tbody>
</table>
<p><strong>cuongthai.com sits at the lowest level</strong> (one VPS, rebuilt from code and a backup), and for a personal site that is a reasonable choice: every level up adds a machine running 24/7, a replication path that must be monitored, and one more thing to rehearse, while the price of an evening of downtime is mere inconvenience. Move up when the drill's <em>measured</em> numbers exceed what the business can bear, and take the cheap steps first: more frequent backups, or archiving the transaction log continuously (15.2) to lower RPO, before thinking about two sites. Even the lowest level is only true if the backup <em>really restores</em>; that is why every level starts with the restore you are about to do.</p>

<h3>Step 0: if the cuongthai.com VPS vanished right now</h3>
<p>Before measuring, take inventory: what <em>survives</em> outside the machine and what <em>dies with it</em>. The table below uses only what the cuongthai.com operations notes record; where the notes are silent it says exactly "check this yourself".</p>
<table>
<thead><tr><th>Thing</th><th>Where</th><th>If the machine vanishes</th></tr></thead>
<tbody>
<tr><td>Source code, built Docker images</td><td>Git; images are built on the home machine and pushed to a registry (GHCR)</td><td>Survives. The VPS only pulls images, so the new machine does not need to build anything.</td></tr>
<tr><td>User images/videos</td><td>Cloudflare R2</td><td>Survives (it lives outside the VPS).</td></tr>
<tr><td>DNS + proxy</td><td>Cloudflare</td><td>Survives, but the record still points at the dead machine's IP until you change it.</td></tr>
<tr><td>Secrets (<code>.env</code>)</td><td>The file <code>/opt/…/.env</code> on the VPS</td><td><strong>Dies with the machine</strong> unless another copy exists elsewhere. This is the first thing a drill will make you answer.</td></tr>
<tr><td>nginx config, sshd drop-in</td><td>On the VPS</td><td>Dies with the machine. According to the operations notes, <code>deploy-nha.sh</code> has never deployed an nginx change (the bind-mounted config lives outside the image), and the sshd drop-in <code>70-</code> once lost to <code>50-cloud-init</code>: "things that exist only on the machine" like these are prime bait for a drill.</td></tr>
<tr><td>PostgreSQL data</td><td>On the VPS disk</td><td>Dies with the machine. How much comes back depends on the backup.</td></tr>
<tr><td>Database backup: does it exist, where, when was it last restored</td><td>The operations notes do not record this here</td><td><strong>Check it yourself.</strong> If the answer is "not sure", that is exactly why the first drill exists.</td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lives outside the machine</span><span class="lz-v">Git (Terraform/Ansible code), state on R2 (12.1), backups on R2 (12.2), the image registry, Cloudflare</span></div>
<div class="lz-layer"><span class="lz-k">Must exist BEFORE you destroy</span><span class="lz-v">"Bootstrap secrets": the token to run Terraform, the Vault password, the key to read R2, the admin SSH key, the right to pull images. Missing one stops the script at step 1.</span></div>
<div class="lz-layer"><span class="lz-k">Dies with the machine</span><span class="lz-v">The machine's disk (PostgreSQL data included), any <code>.env</code> that lives only there, every manual edit not yet in code</span></div>
</div>
<p>The middle row is the <em>chicken and egg</em>: Terraform needs a token to create the machine, but where does the token live? If the answer is "in a note on your laptop", the drill only works while your laptop is alive. The most honest test is to drill from a <em>fresh clone</em> of the repo on a machine that has never touched the project, or to ask a teammate to run it.</p>

<h3>The script: seven steps, each with a clock</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0 · Fix</span><span class="lz-t">Start the clock</span><span class="lz-d">Record the start time, who runs it, the code version (commit), and the backup you will use.</span></div>
<div class="lz-step"><span class="lz-k">1 · Break</span><span class="lz-t">Delete the machine</span><span class="lz-d">Delete exactly one machine, by exact name. The data volume of the drill copy must not get caught in the blast.</span></div>
<div class="lz-step"><span class="lz-k">2 · Box</span><span class="lz-t">Terraform</span><span class="lz-d">New machine, firewall, a DNS record pointing at the new IP.</span></div>
<div class="lz-step"><span class="lz-k">3 · Inside the box</span><span class="lz-t">Ansible</span><span class="lz-d">Harden SSH, Docker, nginx, Compose. Result: an EMPTY application.</span></div>
<div class="lz-step"><span class="lz-k">4 · Data</span><span class="lz-t">Restore</span><span class="lz-d">Pull the dump from R2, restore, prove it with a row count and a canary row.</span></div>
<div class="lz-step"><span class="lz-k">5 · Alive</span><span class="lz-t">Check a real route</span><span class="lz-d">A route that reads data returns 200. Stop the clock.</span></div>
<div class="lz-step"><span class="lz-k">6 · Ledger</span><span class="lz-t">Manual steps</span><span class="lz-d">Each manual step becomes an item to remove, with an owner and a deadline.</span></div>
</div>

<h3>The stopwatch: one Node file, nothing to install</h3>
<p>A hand-held phone timer misses the most valuable thing: the <em>gaps</em> between steps, where you sit reading the screen, hunting for a password, asking someone. The tool below writes one JSON line each time a step starts or ends, then computes a report. Machine steps are wrapped with <code>chay</code> ("run"); steps you type yourself are logged with <code>tay</code> ("by hand") then <code>xong</code> ("done"); <code>song</code> ("alive") polls a URL until it returns 200. Copy the file; it runs on Node 22+.</p>
<pre><code class="language-javascript">// bam-gio.mjs - a stopwatch for a disaster drill. Node 22+, no packages.
//   node bam-gio.mjs bat-dau                    start the clock (truncates the log)
//   node bam-gio.mjs chay "name" -- cmd args    run a command as a timed stage
//   node bam-gio.mjs tay "name" ["how to kill it"]   begin a MANUAL stage (you are typing)
//   node bam-gio.mjs xong                       end the manual stage
//   node bam-gio.mjs song URL [seconds]         poll URL until 200: the site is alive
//   node bam-gio.mjs bao-cao [log]              print the report
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const LOG = process.env.DRILL_LOG ?? 'nhat-ky-dien-tap.jsonl';
const [cmd, ...rest] = process.argv.slice(2);
const now = () =&gt; new Date().toISOString();
const write = (ev) =&gt; fs.appendFileSync(LOG, JSON.stringify({ ts: now(), ...ev }) + '&#92;n');
const read = (file = LOG) =&gt;
  fs.readFileSync(file, 'utf8').split('&#92;n').filter(Boolean).map((l) =&gt; JSON.parse(l));

function fmt(ms) {
  if (ms &lt; 1000) return &#96;&#36;{Math.round(ms)} ms&#96;;
  if (ms &lt; 120000) return &#96;&#36;{(ms / 1000).toFixed(1)} s&#96;;
  const s = Math.round(ms / 1000);
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return h ? &#96;&#36;{h}:&#36;{mm}:&#36;{ss}&#96; : &#96;&#36;{mm}:&#36;{ss}&#96;;
}

function report(file) {
  const ev = read(file);
  const start = ev.find((e) =&gt; e.ev === 'start');
  const live = ev.find((e) =&gt; e.ev === 'live');
  if (!start || !live) throw new Error('log needs a start and a live event');
  const t0 = Date.parse(start.ts);
  const rows = [];
  let cursor = t0;
  for (const b of ev.filter((e) =&gt; e.ev === 'begin')) {
    const e = ev.find((x) =&gt; x.ev === 'end' &amp;&amp; x.stage === b.stage &amp;&amp; x.ts &gt;= b.ts);
    const from = Date.parse(b.ts);
    const to = Date.parse(e.ts);
    if (from &gt; cursor) rows.push({ name: '(waiting - nothing is running)', kind: 'wait', ms: from - cursor });
    rows.push({ name: b.stage, kind: b.kind, ms: to - from, note: b.note, ok: e.ok });
    cursor = to;
  }
  const total = Date.parse(live.ts) - t0;
  if (Date.parse(live.ts) &gt; cursor) rows.push({ name: '(waiting - nothing is running)', kind: 'wait', ms: Date.parse(live.ts) - cursor });
  if (start.note) console.log(start.note);
  console.log(&#96;time from zero to a live site (RTO measured): &#36;{fmt(total)}&#96;);
  console.log('');
  const label = { auto: 'machine', tay: 'HAND', wait: 'wait' };
  for (const r of rows) {
    const pct = ((r.ms / total) * 100).toFixed(0).padStart(3);
    console.log(&#96;&#36;{label[r.kind].padEnd(7)} &#36;{fmt(r.ms).padStart(8)} &#36;{pct}%  &#36;{r.name}&#96;);
  }
  const sum = (k) =&gt; rows.filter((r) =&gt; r.kind === k).reduce((a, r) =&gt; a + r.ms, 0);
  const hand = rows.filter((r) =&gt; r.kind === 'tay');
  console.log('');
  console.log(&#96;hand steps: &#36;{hand.length}, hand time: &#36;{fmt(sum('tay'))}, waiting: &#36;{fmt(sum('wait'))}, machine: &#36;{fmt(sum('auto'))}&#96;);
  const failed = rows.filter((r) =&gt; r.ok === false);
  if (failed.length) console.log(&#96;failed stages: &#36;{failed.map((r) =&gt; r.name).join('; ')}&#96;);
  if (hand.length) {
    console.log('to remove, longest first:');
    for (const r of [...hand].sort((a, b) =&gt; b.ms - a.ms)) {
      console.log(&#96;  &#36;{fmt(r.ms).padStart(6)}  &#36;{r.name}&#36;{r.note ? &#96;  -&gt; &#36;{r.note}&#96; : ''}&#96;);
    }
  }
}

if (cmd === 'bat-dau') {
  fs.writeFileSync(LOG, '');
  write({ ev: 'start' });
} else if (cmd === 'chay') {
  const sep = rest.indexOf('--');
  const name = rest[0];
  const [bin, ...args] = rest.slice(sep + 1);
  write({ ev: 'begin', stage: name, kind: 'auto' });
  const r = spawnSync(bin, args, { stdio: 'inherit' });
  write({ ev: 'end', stage: name, ok: r.status === 0, code: r.status });
  process.exit(r.status ?? 1);
} else if (cmd === 'tay') {
  write({ ev: 'begin', stage: rest[0], kind: 'tay', note: rest[1] });
} else if (cmd === 'xong') {
  const open = read().filter((e) =&gt; e.ev === 'begin').at(-1);
  write({ ev: 'end', stage: open.stage, ok: true });
} else if (cmd === 'song') {
  const url = rest[0];
  const deadline = Date.now() + Number(rest[1] ?? 120) * 1000;
  let status = 0;
  while (Date.now() &lt; deadline) {
    status = await fetch(url).then((r) =&gt; r.status, () =&gt; 0);
    if (status === 200) break;
    await new Promise((ok) =&gt; setTimeout(ok, 200));
  }
  if (status !== 200) {
    console.error(&#96;still not alive: last status &#36;{status}&#96;);
    process.exit(1);
  }
  write({ ev: 'live', url, status });
} else if (cmd === 'bao-cao') {
  report(rest[0] ?? LOG);
} else {
  console.error('usage: bat-dau | chay | tay | xong | song | bao-cao');
  process.exit(2);
}</code></pre>
<p>Two things in the code deserve attention. One: <code>song</code> accepts only status 200, not "connected" — because an empty application opens its port long before the data arrives. Two: the report inserts <code>wait</code> rows for every interval in which no step was running. In a real drill these rows are often the <em>largest</em> part, and the one you did not expect.</p>

<h3>Run 1: rebuild in a "toy world" with a real clock</h3>
<p>The authoring machine has no VPS to delete, so the lesson builds a toy world to let you <em>see the shape</em> of a drill. Here is exactly which parts are real and which are stand-ins:</p>
<table>
<thead><tr><th>Part</th><th>In this lesson</th><th>On your real infrastructure</th></tr></thead>
<tbody>
<tr><td>Terraform</td><td><strong>Real</strong>: 1.5.7, <code>terraform_data</code> + <code>local-exec</code>, plan/apply/<code>-replace</code> exactly as the real thing</td><td><code>hcloud_server</code>, the Cloudflare provider (12.1)</td></tr>
<tr><td>Cloud provider</td><td><strong>Stand-in</strong>: a folder; creating a machine creates a folder, deleting it removes the "disk" inside too</td><td>The provider's API</td></tr>
<tr><td>Ansible</td><td><strong>Stand-in</strong>: <code>gia-ansible.mjs</code> creates an empty database and starts a tiny web app (the authoring machine has no Ansible)</td><td><code>ansible-playbook site.yml</code> (12.2)</td></tr>
<tr><td>PostgreSQL + pg_restore</td><td><strong>Simulated</strong> with <code>node:sqlite</code>: it keeps the rules (one transaction, checksum, canary) and drops everything else</td><td>PostgreSQL in Compose</td></tr>
<tr><td>Web + stopwatch + HTTP</td><td><strong>Real</strong>: a <code>node:http</code> server on 127.0.0.1:20300 that closes itself; the stopwatch above</td><td>The same stopwatch, your real URL</td></tr>
</tbody>
</table>
<p>The toy "machine" is declared in Terraform as a miniature <code>hcloud_server</code>. Read it, because this shape repeats with real resources: the machine is one resource, the DNS record takes the machine's IP, the firewall stands apart and does not depend on the machine.</p>
<pre><code class="language-hcl">…
# Stand-in for hcloud_server. Creating it makes a folder, deleting it removes the folder AND its disk.
resource "terraform_data" "server" {
  input = {
    name  = "labflow-web"
    image = var.image
    world = var.world
  }

  provisioner "local-exec" {
    command = "sh &#36;{path.module}/gia-nha-cung-cap.sh create &#36;{self.input.world} &#36;{self.id}"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "sh &#36;{path.module}/gia-nha-cung-cap.sh delete &#36;{self.input.world} &#36;{self.id}"
  }
}

# Stand-in for hcloud_firewall: it does NOT depend on the server, so a replaced server leaves it alone.
resource "terraform_data" "firewall" {
  input = {
    name      = "labflow-web-fw"
    web_ports = [80, 443]
  }
}

locals {
  # A new server gets a new address from the documentation range 203.0.113.0/24.
  ip = cidrhost("203.0.113.0/24", parseint(substr(md5(terraform_data.server.id), 0, 2), 16) % 250 + 1)
}

# Stand-in for cloudflare_dns_record: points the name at the server address.
resource "terraform_data" "dns_web" {
  input = {
    name    = "web.lab.example"
    type    = "A"
    content = local.ip
    proxied = true
  }
}
…</code></pre>
<p><strong>Ordinary days:</strong> build "machine A", write data, take two backups (at 02:00 on two consecutive days), then write a batch of rows <em>after</em> the newest backup. The clock here is the scenario's <em>logical</em> clock (the 02:00 and 14:20 marks are set by the lesson), not the machine's clock.</p>
<div class="out">$ terraform apply -var world=world
Changes to Outputs:
  + ipv4 = (known after apply)
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
Outputs:
ipv4 = "203.0.113.4"
server A is up; bookings on its disk: 237
backup labflow-2026-12-07.dump.jsonl: 150 bookings
backup labflow-2026-12-08.dump.jsonl: 200 bookings
written after the newest backup, only on server A's disk: 37 bookings</div>
<p>The 37 on the last line is data that exists only on machine A. Remember it: in a moment it becomes the RPO in rows. Now, <em>before</em> destroying, ask Terraform what it intends to do when you demand that only the machine be replaced with the <code>-replace</code> flag (the <code>-replace</code> flag exists in the 1.5.7 on the authoring machine; on real infrastructure the alternative is to delete the machine in the console and run <code>terraform apply</code> — the next refresh sees the machine is gone and plans to create it again):</p>
<div class="out">$ terraform plan -replace=terraform_data.server -var world=world
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.dns_web will be updated in-place
…
    }

  # terraform_data.server will be replaced, as requested
-/+ resource "terraform_data" "server" {
…

Plan: 1 to add, 1 to change, 1 to destroy.

Changes to Outputs:
  ~ ipv4 = "203.0.113.4" -&gt; (known after apply)</div>
<p>Two things to read carefully in this plan. One: the machine is <code>-/+</code> (destroy then create, "replaced, as requested"). Two: the DNS record is <code>~</code> (update in place) with <code>content … -&gt; (known after apply)</code>: the new IP is not known yet, so Terraform knows it must fix the DNS <em>after</em> the machine exists. That is the dependency graph working for you; the firewall is absent from the plan because it does not depend on the machine. For a record that goes through Cloudflare's proxy, changing the origin IP usually does not wait on viewers' DNS caches; for a <em>non-proxied</em> record (like the <code>ssh</code> record in 12.1) the TTL is the longest other machines may remember the old IP. How fast that propagates is something you <em>measure</em>, not guess.</p>
<p>Now run the timed drill: destroy and rebuild the machine with Terraform, "run the playbook", restore the database, wait until <code>/healthz</code> returns 200. The <code>$ …</code> lines are written by the script so you can tell which command is running.</p>
<div class="out">$ node bam-gio.mjs bat-dau
$ node bam-gio.mjs chay "terraform: destroy the old machine, create a new one" -- terraform apply -replace=terraform_data.server ...
  # terraform_data.server will be replaced, as requested
terraform_data.server: Destroying... [id=36c56270-dc4e-6dfd-cd1b-fc43a0e35070]
terraform_data.server (local-exec): Executing: ["/bin/sh" "-c" "sh ./gia-nha-cung-cap.sh delete world 36c56270-dc4e-6dfd-cd1b-fc43a0e35070"]
terraform_data.server: Destruction complete after 0s
terraform_data.server: Creating...
terraform_data.server (local-exec): Executing: ["/bin/sh" "-c" "sh ./gia-nha-cung-cap.sh create world 7d9ac061-8268-917f-f2ff-28de5174f865"]
terraform_data.server: Creation complete after 0s [id=7d9ac061-8268-917f-f2ff-28de5174f865]
Apply complete! Resources: 1 added, 1 changed, 1 destroyed.
old machine still exists: false; old disk still has a database file: false
$ node bam-gio.mjs chay "ansible: configure the machine, start the site" -- node gia-ansible.mjs &lt;disk&gt; 20300
[stand-in for ansible] roles applied: base docker nginx labflow; site started on 127.0.0.1:20300
probe right after the site started (not a stage): GET /healthz -&gt; 503 unhealthy: database is empty
$ node bam-gio.mjs chay "restore the database from the backup" -- node khoi-phuc.mjs &lt;disk&gt; &lt;backups&gt;
restored labflow-2026-12-08.dump.jsonl: 200 bookings, canary 2026-12-08T02:00:00.000Z, proof passed
$ node bam-gio.mjs song http://127.0.0.1:20300/healthz
(alive)
GET /api/bookings/count -&gt; {"bookings":200}</div>
<p>Three things in that output deserve a pause. <strong>One</strong>: the old machine's disk disappeared with the machine (the line "old disk still has a database file: false"). That is exactly what happens to data on a VPS disk. <strong>Two</strong>: right after "Ansible" finished starting the site, <code>/healthz</code> returned <strong>503</strong>, "unhealthy: database is empty". The application was running, the port was open, but the site was <em>not alive</em>. If you stopped the clock here you would be measuring wrong. <strong>Three</strong>: only after the restore step did it return 200 and <code>{"bookings":200}</code> — remember 200, not 237. The report:</p>
<div class="out">$ node bam-gio.mjs bao-cao
time from zero to a live site (RTO measured): 936 ms

wait       47 ms   5%  (waiting - nothing is running)
machine    92 ms  10%  terraform: destroy the old machine, create a new one
wait       45 ms   5%  (waiting - nothing is running)
machine    51 ms   5%  ansible: configure the machine, start the site
wait      575 ms  61%  (waiting - nothing is running)
machine    53 ms   6%  restore the database from the backup
wait       73 ms   8%  (waiting - nothing is running)

hand steps: 0, hand time: 0 ms, waiting: 740 ms, machine: 196 ms</div>
<p>Read the first column: <code>machine</code> is a step run by a machine, <code>wait</code> is an interval where no step ran, <code>HAND</code> is a manual step (none this time — a toy world needs nobody to type). The <code>wait</code> rows here consist of the start-up time of the <code>node</code> process for each stopwatch call and one probe the script slipped in between; in a real drill, <em>that is you reading the screen</em>. The total "from zero to a live site", in milliseconds, is the toy world's number: <strong>it teaches the shape of the measurement, not the time of a VPS</strong>. Measure on your own infrastructure to get a real RTO.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — stopping the clock when the process is up, not when the data is back.</strong> An empty application returns 200 for a static home page, or a container shows "Up", while every page that reads data fails. cuongthai.com has had a smaller version of exactly this: the 18/08/2026 build was green at every step while the API stayed dead with 502 for about seven minutes, because "a green build does not mean the image runs". The finish line of a drill must be a route that <em>reads real data</em> (as the post-deploy smoke test calls the core GET routes and treats a 404 as broken), plus a count: does the number of restored rows match the backup?</p></div>

<h3>Restoring PostgreSQL: the right order, the right flags, the right proof</h3>
<p>This part you type on your own machine (Docker + real PostgreSQL), so the lesson prints the commands and tells you what to check. Background: <code>pg_dump</code> in custom format produces a file that <code>pg_restore</code> can read (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1</a>). Four rules that the first drill usually trips on:</p>
<ol>
<li><strong>Start only <code>db</code> first.</strong> If the application starts first and creates its tables itself (migrations at startup), <code>pg_restore</code> collides with the tables already there. Start the database alone, wait for <code>pg_isready</code>, restore, prove it, <em>then</em> start the application. The playbook of lesson 12.2 starts <code>api</code> as well, so if you have just run it, stop the application before calling the script below: <code>docker compose --project-directory /opt/labflow stop api</code>.</li>
<li><strong>Restore into a clean database, inside one transaction.</strong> Use <code>--clean --if-exists</code> so any leftovers are dropped first. <code>pg_restore</code> does not stop on errors by itself; according to its own <code>--help</code> (the output below) the default is to <em>continue</em>. So add <code>--single-transaction</code>: the whole restore is one transaction, an error rolls everything back, and you never end up with a half-new, half-old database (this flag already implies stop-on-error, but keep <code>--exit-on-error</code> for clarity). <strong>The price:</strong> <code>--single-transaction</code> conflicts with <code>--jobs</code> (output below), so you lose parallel restore. For a small or medium database like this lesson's that is worth it; for a database of hundreds of GB, weigh it against the measured RTO.</li>
<li><strong>Run <code>ANALYZE</code> after restoring.</strong> With PG ≤17 a dump carries no statistics, so a freshly restored database has nothing for the planner to choose good plans with; the first queries can be mysteriously slow (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-3-thong-ke-uoc-luong">PostgreSQL 10.3</a>). From PG 18 a dump can carry statistics along; running <code>ANALYZE</code> is still harmless, so keep it.</li>
<li><strong>Pin the PostgreSQL major version to match production.</strong> In Compose write <code>postgres:&lt;major&gt;</code> (your real major, for example <code>postgres:16</code>), not <code>postgres:latest</code>. A <code>latest</code> image that has jumped to a new major cannot read the data directory of the old major, and a rebuilt machine may run a newer version than production without anyone noticing. The same goes for the dump: restoring into a server <em>older</em> than the one that made the dump can fail on syntax or features it lacks, and a missing extension (such as <code>pgcrypto</code>) makes the create-extension command fail. All of these show up exactly when the building is on fire. The practice: <strong>write the server version (<code>SHOW server_version</code>) into the backup manifest</strong> next to the row count and the canary, and let the drill compare it with the version of the new server (the script below prints a <code>server_version=…</code> line for this).</li>
</ol>
<p>The script below wraps all four, plus a proof step at the end (the row count and the canary row must match what the backup promised) and starts the application only if the proof passes. It assumes a Compose service named <code>db</code>, a table <code>bookings</code> and a table <code>backup_canary</code> that your backup job writes every night; <strong>adjust to your own Compose file</strong>. The comment lines right above the script explain the spots that raise questions: <code>-T</code>, why <code>&lt; "$dump"</code> can feed a file to <code>pg_restore</code>, <code>pg_isready</code> and <code>ANALYZE</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Restore a backup into a FRESH Compose database, then prove it. Assumes a Compose service named "db".
# usage: dien-tap-khoi-phuc.sh /path/to/labflow.dump EXPECTED_ROWS EXPECTED_CANARY
set -Eeuo pipefail

dump="&#36;{1:?path to the .dump file}"
expected_rows="&#36;{2:?rows the manifest promises}"
expected_canary="&#36;{3:?canary stamp the manifest promises}"
cd "&#36;{COMPOSE_DIR:-/opt/labflow}"

# -T = no pseudo-terminal. Without it "docker compose exec" tries to allocate a TTY and fails or garbles output
# when stdin is a file or a pipe (cron, CI, "&lt; file"). With -T, stdin is passed straight into the container.
psql_db() {
  docker compose exec -T db psql --username labflow --dbname labflow --tuples-only --no-align --command "$1"
}

docker compose up -d db
# pg_isready only asks "is the server accepting connections?" (exit 0 = yes). It does not log in or run SQL.
for _ in $(seq 1 30); do
  if docker compose exec -T db pg_isready --username labflow --dbname labflow &gt; /dev/null 2&gt;&amp;1; then break; fi
  sleep 2
done
docker compose exec -T db pg_isready --username labflow --dbname labflow
# Write the server version in the drill log: the dump must be restored by the SAME major as production (pinned in Compose).
echo "server_version=$(psql_db 'SHOW server_version')"

# "&lt; $dump" is a shell redirect on YOUR machine: it feeds the file into the container's stdin, and pg_restore
# reads its input from stdin when it is given no file name. So the dump never has to be copied into the container.
# --single-transaction: all or nothing, so an error can never leave a half-new, half-old database
# (it cannot be combined with --jobs; you give up parallel restore). --exit-on-error is kept for clarity.
docker compose exec -T db pg_restore --username labflow --dbname labflow &#92;
  --clean --if-exists --no-owner --no-privileges --single-transaction --exit-on-error &lt; "$dump"
# ANALYZE rebuilds the planner statistics. With PG 17 and older a dump carries NO statistics, so without this
# the first queries use bad plans. (From PG 18 a dump may carry statistics along; running ANALYZE is still harmless.)
psql_db 'ANALYZE'

rows="$(psql_db 'SELECT count(*) FROM bookings')"
canary="$(psql_db 'SELECT stamp FROM backup_canary WHERE id = 1')"
echo "rows=&#36;{rows} canary=&#36;{canary}"
if [ "$rows" -lt "$expected_rows" ] || [ "$canary" != "$expected_canary" ]; then
  echo "PROOF FAILED: do not start the app" &gt;&amp;2
  exit 1
fi

docker compose up -d</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine cannot start a PostgreSQL server and does not use Docker) — on your machine you should see:</strong> <code>pg_isready</code> reports "accepting connections"; <code>pg_restore</code> finishes without printing errors; the line <code>rows=… canary=…</code> matches the row count and canary stamp in the backup's manifest; only then does the <code>docker compose up -d</code> step run. First feed the script a truncated dump (use <code>head -c</code> to cut a file in half) to watch it stop. <strong>Done when:</strong> the damaged dump makes the script exit non-zero and the application is NOT started.</p></div>
<p>The <code>pg_restore</code> on the authoring machine (client 14.19) lets the lesson prove two things with real output. The flags exist, and two of them cannot be combined:</p>
<div class="out">…
$ pg_restore --help | grep -E "clean|if-exists|exit-on-error|no-owner|no-privileges|single-transaction|jobs"   (client 14.19 on the lab machine)
  -c, --clean                  clean (drop) database objects before recreating
  -e, --exit-on-error          exit on error, default is to continue
  -j, --jobs=NUM               use this many parallel jobs to restore
  -O, --no-owner               skip restoration of object ownership
  -x, --no-privileges          skip restoration of access privileges (grant/revoke)
  -1, --single-transaction     restore as a single transaction
  --if-exists                  use IF EXISTS when dropping objects
$ pg_restore --jobs 4 --single-transaction --dbname x nofile.dump
pg_restore: error: cannot specify both --single-transaction and multiple jobs
(exit 1)</div>
<p>After restoring, if your application uses Prisma, the migration history table (<code>_prisma_migrations</code>) lives inside the database itself and was restored with it; run <code>prisma migrate status</code> to confirm no migration is waiting. An error cuongthai.com hit on 03/07/2026 (the database schema lagged behind the new image so the feed returned 500) points to one more rule: <strong>the application image version must match the schema version inside the backup</strong>. The restore script must pin both (a specific image tag, not <code>latest</code>) and record both in the drill log.</p>

<h3>Run 2: four ways a "successful" restore lies</h3>
<p>This part is a <strong>simulation</strong>: <code>node:sqlite</code> plays PostgreSQL and keeps the four rules worth keeping (restore in one transaction like <code>--single-transaction</code>, a checksum of the dump file, a canary row, a manifest stored separately) and ignores everything else about PostgreSQL. The row counts and hours are computed by the program from the scenario's logical clock.</p>
<div class="out">SIMULATION (not real PostgreSQL) - rules follow the pg_dump / pg_restore pages of the PostgreSQL docs; node:sqlite stands in for the server

== 1. An ordinary week, then the disaster ==
rows on the server at 2026-12-08T14:20:00.000Z: 237
newest backup labflow-2026-12-08.dump.jsonl: 200 rows, taken at 2026-12-08T02:00:00.000Z
server A is destroyed (its disk is gone)

== 2. Restore the newest backup into a NEW server ==
restore finished without error; rows now: 200
proof problems: []
RPO measured (disaster minus backup time): 12.33 hours of data
rows lost for good: 37

== 3. Trap: the newest backup was cut short (disk full while dumping) ==
newest backup refused: checksum mismatch for labflow-2026-12-08.dump.jsonl: file is damaged or incomplete
fell back to labflow-2026-12-07.dump.jsonl: rows 150, proof problems: []
RPO is now 36.33 hours; rows lost for good: 87

== 4. Trap: restoring into a database that already has rows ==
second restore failed: UNIQUE constraint failed: bookings.id
rows after the failed second restore: 200 (the transaction rolled back, nothing doubled)

== 5. Trap: a backup that restores fine but holds the WRONG database ==
restore finished without error; rows now: 0
proof problems: [
 "fewer rows than the previous backup (0 &lt; 200); this table only grows"
]

manifests found in the backup folder: labflow-2026-12-07.dump.jsonl, labflow-2026-12-08.dump.jsonl</div>
<p>Reading section by section:</p>
<ul>
<li><strong>Section 2</strong>: restore done, 200 rows, clean proof. The RPO measured 12.33 hours and <strong>37 rows were lost for good</strong>. That is the figure you hand the product owner, not the sentence "we have backups".</li>
<li><strong>Section 3</strong>: the newest backup was cut short (say the disk filled during the dump). The checksum caught it, the script fell back to the previous day, and the RPO jumped to 36.33 hours, 87 rows lost. <em>A broken backup is not only useless; it makes your RPO worse without anyone knowing.</em> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy VPS 10.3</a> goes deeper into this.</li>
<li><strong>Section 4</strong>: a second restore into a database that already has rows fails, and because it ran in one transaction no row was doubled. With real PostgreSQL, if you forget <code>--single-transaction</code>, <code>pg_restore</code> ignores errors by default and carries on: it runs to the end, prints <code>pg_restore: warning: errors ignored on restore: N</code>, exits with a non-zero code, but the data is already a mix of new and old. If your script does not check the exit code, nobody notices; and without a stop-on-error flag the error lines drown in a long log. Note that <code>--exit-on-error</code> alone only stops at the first error, leaving whatever ran before it in place; the rollback comes from <code>--single-transaction</code>.</li>
<li><strong>Section 5</strong>: a backup of the <em>wrong database</em> (empty) restores with no errors at all, the row count matches the manifest (0 equals 0), the canary matches. Only the comparison against the previous backup ("this table only grows") catches it. The specific rule belongs to your own data; the general point is: <strong>the proof must compare against something outside the backup itself</strong>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating "pg_restore printed no error" as proof.</strong> Section 5 shows a restore can be error-free and still return an empty database. The proof must include at least: row counts of a few main tables against the manifest, a canary row that the backup job writes each time, and a comparison with the previous backup. Only then comes a real route of the application.</p></div>
<p>And when an RPO of 12 hours is too much? Nightly backups cannot make the RPO smaller than a day; to go lower you need to archive the transaction log continuously — <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2 (WAL and point-in-time recovery)</a>. That is a business decision before it is a technical one: how much money is an hour of that data worth. For what a dump <em>does not</em> contain, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-5-thieu-gi">Deploy VPS 10.5</a>.</p>

<h3>Run 3: reading the report of a first drill and a second one</h3>
<p>A toy world running in milliseconds has nothing to hunt. What you need to practise is <em>reading</em> a real report, so the lesson supplies two <strong>SAMPLE</strong> logs written by hand (the numbers are assumptions to show how the tool reads them, not measurements of any machine). The same real stopwatch above reads them. These are the first three lines of log 1, in exactly the format the stopwatch writes:</p>
<pre><code class="language-json">{"ts":"2026-11-02T09:00:00.000Z","ev":"start","note":"SAMPLE LOG written by hand for this lesson - the times are invented, not measured"}
{"ts":"2026-11-02T09:00:20.000Z","ev":"begin","stage":"Tạo API token trên trang quản trị nhà cung cấp","kind":"tay","note":"token hẹp quyền nằm sẵn trong kho bí mật của CI (bài 11.2)"}
{"ts":"2026-11-02T09:04:10.000Z","ev":"end","stage":"Tạo API token trên trang quản trị nhà cung cấp","ok":true}</code></pre>
<div class="out">$ node bam-gio.mjs bao-cao 03-mau-lan-1.jsonl
SAMPLE LOG written by hand for this lesson - the times are invented, not measured
time from zero to a live site (RTO measured): 46:20

wait      20.0 s   1%  (waiting - nothing is running)
HAND       03:50   8%  Tạo API token trên trang quản trị nhà cung cấp
wait      50.0 s   2%  (waiting - nothing is running)
HAND       02:40   6%  Tìm mật khẩu Vault trong ghi chú cá nhân
wait      20.0 s   1%  (waiting - nothing is running)
machine   90.0 s   3%  terraform: dựng máy mới
HAND       02:45   6%  Chờ máy bật, ssh thử, gõ yes cho khoá máy lạ
wait      15.0 s   1%  (waiting - nothing is running)
machine    09:15  20%  ansible: site.yml
HAND       05:15  11%  Thiếu khoá R2 trong vault, sửa tay rồi chạy lại
machine    03:10   7%  ansible: chạy lại
HAND       11:40  25%  Tải bản dump từ R2, gõ pg_restore theo trí nhớ
wait       04:30  10%  (waiting - nothing is running)

hand steps: 5, hand time: 26:10, waiting: 06:15, machine: 13:55
to remove, longest first:
   11:40  Tải bản dump từ R2, gõ pg_restore theo trí nhớ  -&gt; script khôi phục nằm trong role, có bước kiểm chứng
   05:15  Thiếu khoá R2 trong vault, sửa tay rồi chạy lại  -&gt; hợp đồng biến kiểm trước khi chạy (bài 12.2)
   03:50  Tạo API token trên trang quản trị nhà cung cấp  -&gt; token hẹp quyền nằm sẵn trong kho bí mật của CI (bài 11.2)
   02:45  Chờ máy bật, ssh thử, gõ yes cho khoá máy lạ  -&gt; ghim khoá máy chủ, hoặc accept-new chỉ ở lần nối đầu trong playbook
   02:40  Tìm mật khẩu Vault trong ghi chú cá nhân  -&gt; đưa mật khẩu Vault vào kho bí mật của CI và trình quản lý mật khẩu của nhóm

$ node bam-gio.mjs bao-cao 03-mau-lan-2.jsonl
SAMPLE LOG written by hand for this lesson - the times are invented, not measured
time from zero to a live site (RTO measured): 19:05

HAND      30.0 s   3%  Bấm duyệt môi trường prod
machine   90.0 s   8%  terraform: dựng máy mới (apply từ CI)
machine   70.0 s   6%  chờ ssh sẵn sàng (vòng thử có hẹn giờ)
machine    09:10  48%  ansible: site.yml
machine    05:10  27%  khôi phục CSDL bằng script trong role + kiểm chứng
wait      95.0 s   8%  (waiting - nothing is running)

hand steps: 1, hand time: 30.0 s, waiting: 95.0 s, machine: 17:00
to remove, longest first:
  30.0 s  Bấm duyệt môi trường prod  -&gt; cổng duyệt CÓ CHỦ ĐÍCH - giữ</div>
<p>Read the report of run 1 in three layers. <strong>First layer — total time</strong>: 46:20 from zero to a live site. <strong>Second layer — who spends the time</strong>: <em>hand</em> steps take the largest share, machine steps only a part; in a first drill this is almost always true, because code usually builds the box but "the last bit" still lives in someone's head. First place here is restoring the database from memory. <strong>Third layer — the <code>wait</code> rows</strong>: they are time you spend reading, searching, waiting; they are usually invisible when you estimate. Run 2, after removing those steps: only one hand step is left, and it is a <em>deliberate</em> one.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Run 1</span><span class="lz-t">Measure</span><span class="lz-d">Run the drill, keep the log, do not fix anything midway to make the report look nicer.</span></div>
<div class="lz-step"><span class="lz-k">Ledger</span><span class="lz-t">List</span><span class="lz-d">Every HAND row and every big wait row becomes an item with an owner and a deadline.</span></div>
<div class="lz-step"><span class="lz-k">Fix</span><span class="lz-t">Put it in code</span><span class="lz-d">Terraform, an Ansible role, a script, a secret store: change it through a PR like any infrastructure change.</span></div>
<div class="lz-step"><span class="lz-k">Run 2</span><span class="lz-t">Measure again</span><span class="lz-d">An item that still shows up in the report is not done.</span></div>
</div>

<h3>The manual-step ledger: every hand step is a debt with a name</h3>
<p>The report tells you <em>what</em> is slow; the ledger tells you <em>who does what, by when</em>. Do not leave it in scattered notes: write it as YAML in the repo so a machine can check it. Two kinds of hand step must be kept apart, because not every manual step is bad:</p>
<ul>
<li><code>thieu-code</code> ("missing code") — a step that exists only because code is missing: pasting a token, hunting for a password, typing the restore command from memory. It needs a way to remove it, an owner, a deadline, and the lesson/tool to do it with.</li>
<li><code>cong-duyet</code> ("approval gate") — a human gate kept <em>on purpose</em> (like approving the production environment in 12.3). It needs a written reason, so nobody "automates" it away on a tidy-up day.</li>
</ul>
<pre><code class="language-yaml"># Manual-step ledger of a disaster drill. One item per hand step the stopwatch showed.
# loai: thieu-code = a step that exists only because some code is missing (kill it)
#       cong-duyet = a gate kept ON PURPOSE (a human decision), with a reason
drill: 2026-11-02
items:
  - id: M1
    viec: Tạo API token trên trang quản trị nhà cung cấp
    loai: thieu-code
    giay: 230
    cach_loai_bo: token hẹp quyền nằm sẵn trong kho bí mật của CI, apply chạy từ CI
    bai: iac-11-2-oidc
    chu: cuong
    han: 2026-11-09
    trang_thai: da-loai
    bang_chung: 03-mau-lan-2.jsonl không còn bước này
  - id: M2
    viec: Tìm mật khẩu Vault trong ghi chú cá nhân
    loai: thieu-code
    giay: 160
    cach_loai_bo: mật khẩu Vault nằm trong kho bí mật của CI và trình quản lý mật khẩu của nhóm
    bai: iac-8-2-vault
    chu: cuong
    han: 2026-11-09
    trang_thai: da-loai
    bang_chung: 03-mau-lan-2.jsonl không còn bước này
…
  - id: M6
    viec: Bấm duyệt môi trường prod
    loai: cong-duyet
    ly_do: một người nhìn bản plan trước khi chạm máy thật là quyết định, không phải việc thiếu code
…</code></pre>
<p>The ledger's rules are checked by a small piece of Node (reading the YAML with the real js-yaml): a <code>thieu-code</code> item missing its owner/deadline/removal is wrong; a <code>da-loai</code> ("removed") item that cannot point to <em>the line of the next drill that shows the step is gone</em> is wrong; a <code>cong-duyet</code> item with no reason is wrong. Run it on the correct ledger, then on a copy with four careless edits:</p>
<div class="out">top-level keys: drill, items
"han: 2026-11-09" without quotes is read by js-yaml as: a Date object, not a string
== the ledger of the lesson: 7 items, 0 problems
hand time that code can remove (drill 2026-11-02): 26:10
  M5 11:40  da-loai  Tải bản dump từ R2, gõ pg_restore theo trí nhớ
  M4 05:15  da-loai  Thiếu khoá R2 trong vault, sửa tay rồi chạy lại
  M1 03:50  da-loai  Tạo API token trên trang quản trị nhà cung cấp
  M3 02:45  da-loai  Chờ máy bật, ssh thử, gõ yes cho khoá máy lạ
  M2 02:40  da-loai  Tìm mật khẩu Vault trong ghi chú cá nhân
  M7 00:00  chua-lam Xoay lại các khoá đã đi qua máy diễn tập
kept on purpose: M6 Bấm duyệt môi trường prod
still open: M7 (due 2026-12-01)

== the same ledger after four careless edits: 7 items, 4 problems
  PROBLEM M2: a missing-code step needs "chu"
  PROBLEM M3: "da-loai" without proof (which line of the next drill shows it is gone?)
  PROBLEM M6: a deliberate gate needs "ly_do"
  PROBLEM M7: "han" must be YYYY-MM-DD</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — unquoted YAML dates become Date objects.</strong> The first line of the output is what the authoring machine actually saw: an unquoted <code>han: 2026-11-09</code> is read by js-yaml as <em>a Date object</em>, not a string; a regular-expression check on that value flags every row (the lesson's own first run hit exactly this). Many other YAML libraries also turn an unquoted date into a date type: check the library you use. Either quote the date or normalise the value before comparing, as the checker above does.</p></div>
<p>The table below lists the manual steps seen most often in a first drill, and which code removes them. The lesson column points to where the fix is taught:</p>
<table>
<thead><tr><th>Common manual step</th><th>Why it exists</th><th>Remove it with</th></tr></thead>
<tbody>
<tr><td>Creating an API token/key in a console</td><td>Nobody wrote down where the token lives</td><td>A narrowly scoped token in the CI secret store; apply runs from CI (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3</a>)</td></tr>
<tr><td>Hunting for the Vault password, the R2 key</td><td>It exists only in one person's head or on one laptop</td><td>The CI secret store + the team's password manager; a variable contract checked before running (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">8.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2</a>)</td></tr>
<tr><td>Waiting for the machine, trying ssh, typing <code>yes</code> for an unknown host key</td><td>A new machine has a new host key; the first ssh asks for confirmation</td><td>A retry loop with a timeout; the host key pinned through cloud-init, or <code>StrictHostKeyChecking=accept-new</code> for the first connection only (trade-off: you trust the first connection) (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1</a>)</td></tr>
<tr><td>Logging in to a registry to pull private images</td><td>The new machine has no credentials yet</td><td>A login task in the role, secret taken from Vault (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2</a>)</td></tr>
<tr><td>Typing the restore command from memory</td><td>The command was never written down</td><td>A restore script with proof (above), kept in the role</td></tr>
<tr><td>Hand-editing nginx/sshd config on the machine and forgetting to record it</td><td>A quick fix made while things were burning</td><td>Config files owned by a role; drift checks (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>); the lesson "written ≠ in effect" needs a command-based check after applying</td></tr>
<tr><td>Changing DNS by hand</td><td>The new machine's IP differs from the old one's</td><td>The record takes the IP from the machine resource itself (as in the plan above)</td></tr>
</tbody>
</table>

<h3>Drilling safely: break little, learn a lot</h3>
<p>"Delete the production machine on a weekday afternoon" is the most expensive way to learn. There are three levels, from safe to dangerous, and you should climb them in order:</p>
<ol>
<li><strong>In parallel.</strong> Build a <em>second</em> copy (another name, its own test hostname such as <code>drill.</code>) with exactly the same code and restore the backup into it. Production is untouched. Cost: one extra machine for a few hours; many providers bill by the hour, so check the price list of the provider you use.</li>
<li><strong>Staging.</strong> Destroy and rebuild the staging environment (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">5.3</a>) which holds sample data.</li>
<li><strong>Real production, inside an announced maintenance window.</strong> Only after the two levels above are clean and someone is on call.</li>
</ol>
<p>Three things to watch at every level:</p>
<ul>
<li><strong>Blast radius.</strong> The AWS S3 incident in us-east-1 in February 2017: according to AWS's official write-up, an operational command with a mistyped parameter removed more servers than intended (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">aws.amazon.com/message/41926</a>). Your destroy command must target one resource (<code>-replace=exact.address</code>, never a bare <code>destroy</code>), run after a step that re-reads the workspace/environment name, and <strong>never</strong> with credentials that can touch the data tier (volumes, buckets) — that tier already has <code>prevent_destroy</code> in 12.1, but do not rely on a single latch.</li>
<li><strong>Real data on the drill machine.</strong> The backup holds real user data; the drill machine is one more copy of it, needing the same protection, and it must be deleted after the session. On 10/10/2026 cuongthai.com ran tests on a personal machine with the real R2 key, leaving junk on the production bucket, and one automated run sent real report emails; the fix was a storage and email "sandbox" mode when not in production. The drill machine must run in that mode: <strong>do not bring a writable R2 key or a real email-sending key onto the drill machine</strong>.</li>
<li><strong>Third-party limits.</strong> If the new machine requests a TLS certificate from a public issuer by itself, many issuers limit how many times they issue for the same domain in a period; drilling many times can hit it. Read the limits page of the issuer you use before repeating the drill ten times.</li>
</ul>
<div class="callout danger"><p><strong>A forgotten drill machine is an open door.</strong> A machine left running with a copy of real data and an SSH key that was printed on a screen will never be patched or monitored. At the end of the script, delete it (<code>terraform destroy</code> in the drill copy's own workspace), rotate the keys that passed through it (item M7 in the ledger), and check the provider's machine list by eye.</p></div>

<h3>The attacker's corner: attackers read your recovery script too</h3>
<ul>
<li><strong>Deleting the backups as well.</strong> If the server holds a key that can write <em>and delete</em> in the backup bucket, whoever takes the server deletes the backups too — exactly when you need them most. R2 has no token that can write but not delete, so what blocks deletion is a time-limited bucket lock (lesson 12.3); the drill is where you <em>test</em> them instead of trusting them: try to delete a backup with the server's key and see whether it is blocked.</li>
<li><strong>A tampered backup.</strong> If the checksum sits next to the file, whoever edits the file edits the checksum. The manifest should be signed or stored where a different permission writes it, just as the simulation keeps the manifest apart from the dump.</li>
<li><strong>A recovery script that leaks secrets.</strong> Do not print passwords to logs, do not paste keys into drill notes, and scan runbook documents with a secret-detection tool before committing them.</li>
</ul>

<h3>What code can rebuild, and what it CANNOT</h3>
<table>
<thead><tr><th>Can be rebuilt</th><th>Cannot be rebuilt</th></tr></thead>
<tbody>
<tr><td>Machine, network, firewall, DNS, buckets (if the bucket survives)</td><td>Data — you only get back to the moment of the backup</td></tr>
<tr><td>OS configuration, Docker, nginx, Compose</td><td>Secrets that never lived anywhere but the machine</td></tr>
<tr><td>The restore procedure, if it was written down</td><td>Knowledge that sits in one person's head</td></tr>
<tr><td>The same result a second time</td><td>Outside conditions: account quotas, a region's stock of machines, a locked provider account, an expired domain, the phone that holds the 2FA code</td></tr>
</tbody>
</table>
<p>The last row is why the drill ledger should have an "outside-the-code dependencies" section: who holds access to the provider and Cloudflare accounts, where the 2FA recovery codes are, where the domain is registered and when it expires. No IaC tool rebuilds these.</p>

<h3>What about cuongthai.com, and when you do not need this yet</h3>
<p>Today cuongthai.com is one VPS + Docker Compose + <code>deploy-nha.sh</code>, with secrets in <code>.env</code> on the VPS. <strong>The first drill is worth doing even with no Terraform at all</strong>: just start a stopwatch and try to build a second VPS from what you remember. Most of the value is the list of "what I must do by hand" that you get, and it is cheap. Terraform + Ansible only make that list <em>shrink</em> and <em>stay recorded</em>. If the goal is a personal site where losing one evening to recovery is acceptable, do not upgrade to a full pipeline just because it is neat: measure today's RTO, ask "how long can I stand", and invest only in the difference. Data is <em>different</em>: a backup that has been test-restored is the thing worth doing before anything else in this lesson.</p>

<h3>What if…</h3>
<table>
<thead><tr><th>If…</th><th>Then…</th></tr></thead>
<tbody>
<tr><td>The first restore fails</td><td>That is a good result: it failed during a drill, not during a fire. Record the cause in the ledger, fix, repeat.</td></tr>
<tr><td>The machine has the provider's delete protection on</td><td>The destroy command is refused by the API. That is a feature; unlocking is a deliberate step written into the script (see 12.1 for how the provider handles it).</td></tr>
<tr><td>The DNS record is not proxied and has a long TTL</td><td>Part of your users still reach the old IP after the site is back. Lower the TTL before the drill and measure the real time.</td></tr>
<tr><td>The Docker image was deleted from the registry or its content changed</td><td>The new machine pulls a different image or cannot pull. Pin images by a fixed tag or digest and verify that in the drill.</td></tr>
<tr><td>The Terraform state sat on the machine that just died</td><td>You lost the "land title". That is why state belongs in a remote backend (12.1) with its own backup — R2 has no bucket versioning, so you must back it up yourself.</td></tr>
<tr><td>Only one person knows the script</td><td>Next time, someone else runs it. If they cannot, the documentation is not enough.</td></tr>
</tbody>
</table>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Drills on a calendar</strong>, not a one-off event: periodic (quarterly or twice a year), with an owner and minutes. In larger organisations this is often called a "game day" or a disaster-recovery (DR) test signed off by the person responsible.</li>
<li><strong>RTO/RPO are set by the business</strong>; engineers prove whether they are met. A customer of an outsourcing company may demand drill evidence in the contract.</li>
<li>The <strong>runbook</strong> (a step-by-step operations guide) is a by-product of the drill; any step still described as "type by hand" is a line in the backlog.</li>
<li>Run it from a <strong>pipeline</strong>, not one person's laptop (12.3): the result is repeatable and logged.</li>
<li><strong>An intern DevOps in the first week on a project</strong> is rarely handed the destroy command. More often you are asked to read the runbook, run the restore check in a test environment, and point out which step in the document does not work as written — real, safe, valuable work. On outsourcing projects you also often inherit someone else's Terraform/Ansible; the first question to ask is "who last rebuilt this from zero, and what number was recorded?".</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "How do RTO and RPO differ?"</strong></p>
<p>Model answer: RTO is the time from the incident until the service runs again; RPO is the most data you accept losing, expressed as time. With nightly backups the real RPO reaches up to a day, even if you rebuild the machine fast. <em>Follow-up:</em> "How do you reduce RPO?" — archive the transaction log continuously, replicate, and accept the cost trade-off. "Which DR strategies exist?" — the four levels in the table above: backup &amp; restore, pilot light, warm standby, active-active; moving up shrinks RTO/RPO while cost and complexity grow, and no level is worth anything until it has been rehearsed. Be able to say which level you are on and why that is enough. <em>Common mistake:</em> calling RTO "backup time", or thinking that having a backup means having a small RPO.</p>
<p><strong>2. (Intern/fresher → 1–2 years) "How do you know a backup is usable?"</strong></p>
<p>Model answer: only one way: restore it for real into a clean place and check — row counts, a canary row, a comparison with the previous backup, then a real route of the application; do it periodically and automatically. <em>Follow-up:</em> "Why is 'pg_restore printed no error' not enough?" — because it can restore an empty or wrong database, or carry on past errors (by default pg_restore continues when it hits an error, then exits non-zero, so the script must check the exit code; only <code>--single-transaction</code> rolls back). <em>Common mistake:</em> checking the checksum and calling it done; or only checking that the file exists.</p>
<p><strong>3. (1–2 years) "Walk me through a drill that rebuilds infrastructure: what do you do and what do you measure?"</strong></p>
<p>Model answer: start a stopwatch, destroy exactly one machine in a test environment or build in parallel, run Terraform then Ansible then the restore, stop the clock when a route that reads data returns 200, record every hand step and every wait, turn them into a backlog with owners and deadlines, and repeat to see the number fall. <em>Follow-up:</em> "Which step trips people most?" — bootstrap secrets, a new host key, restoring from memory, the application starting before the data is back. <em>Common mistake:</em> measuring from <code>terraform apply</code> instead of from zero; ignoring the waiting time.</p>
<p><strong>4. (3+ years) "The Terraform state was on the machine that just died. What now?"</strong></p>
<p>Model answer: the state should not live on the machine you need to rebuild but in a remote backend with locking and a backup; if it is truly lost, import each resource that still exists, or build in parallel and cut over. In a real disaster, first establish what is still alive at the provider. <em>Follow-up:</em> "How do you prevent it?" — a remote backend, versioning or backups of the state, narrow read permissions (4.2, 4.3). <em>Common mistake:</em> running <code>apply</code> straight away against an empty state and creating duplicate resources.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>bam-gio.mjs</code> into a scratch folder. Test the tool: <code>node bam-gio.mjs bat-dau</code>, then <code>node bam-gio.mjs chay "short sleep" -- node -e "setTimeout(()=&gt;{},1500)"</code>, then <code>node bam-gio.mjs tay "type something by hand" "how to automate it"</code>, wait a few seconds, <code>node bam-gio.mjs xong</code>. To get an "alive" line, start any small server on a port of your choice or use a URL of your own: <code>node bam-gio.mjs song http://127.0.0.1:PORT/</code>. Then <code>node bam-gio.mjs bao-cao</code>.</li>
<li>On your lab VM (12.1, 12.2): write on paper first, <em>without</em> looking at the code, the things you think you will have to do by hand to rebuild from zero. Put the paper away.</li>
<li>Delete the lab VM (if you use Multipass: <code>multipass delete --purge &lt;name&gt;</code>) and rebuild it with exactly the 12.1–12.2 repo, <strong>every command through <code>chay</code>, every spot where you type yourself through <code>tay</code>/<code>xong</code></strong>, restore the data with your restore script, stop with <code>song</code> against a route that reads data. Print <code>bao-cao</code>.</li>
<li>Reopen the paper: how many steps did you guess wrong? Copy each <code>HAND</code> row and each large <code>wait</code> row into a YAML ledger shaped like <code>so-viec-tay.yml</code> (owner, deadline, way to remove).</li>
<li>Fix one item (put it in code, through a PR), delete the VM, and run again. That item must vanish from the report.</li>
</ol><p><strong>Done when:</strong> you have two <code>bao-cao</code> reports from two runs on your own machine, a manual-step ledger with at least three items each carrying a deadline, and at least one item moved to <code>da-loai</code> that points at the line of the second report proving the step is gone.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Multipass VM, no provider account, no Ansible) — on your machine you should see:</strong> a report with <code>machine</code>/<code>HAND</code>/<code>wait</code> rows and a total in minutes for <em>your</em> machine, a route that reads data returning 200 after the restore, and a row count that matches the backup. The <code>multipass delete</code> command really deletes the VM you name: check the name twice.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Disaster drill</span><span class="v">Deliberately breaking part of a system to measure and practise rebuilding it.</span></div>
<div class="kv"><span class="k">RTO (recovery time objective)</span><span class="v">From the incident until the service runs again; measured with a clock.</span></div>
<div class="kv"><span class="k">RPO (recovery point objective)</span><span class="v">The most data you accept losing, expressed as time.</span></div>
<div class="kv"><span class="k">Canary row</span><span class="v">A row the backup job writes every time, so that after a restore you can check it came back correctly.</span></div>
<div class="kv"><span class="k">Runbook</span><span class="v">A step-by-step document for one operational task, such as restoring the database.</span></div>
<div class="kv"><span class="k">Blast radius</span><span class="v">How much one wrong command can destroy.</span></div>
<div class="kv"><span class="k">Bootstrap secrets</span><span class="v">Secrets that must exist outside the machine before anything else can be rebuilt.</span></div>
<div class="kv"><span class="k">Game day</span><span class="v">A session where the whole team rehearses a scripted incident.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Backups and code that have never been rebuilt from zero are only hope; a drill turns hope into a number.</li>
<li>RTO is measured with a clock from zero to a route that reads data returning 200; RPO is the disaster time minus the time of the last usable backup; to shrink either number you climb the DR strategy ladder and pay more.</li>
<li>Restore in the right order (start only the database first), with the right flags (<code>--clean --if-exists --single-transaction --exit-on-error</code>; the trade-off is no <code>--jobs</code>), into the pinned PostgreSQL major version (<code>postgres:&lt;major&gt;</code>, not <code>latest</code>), then <code>ANALYZE</code>, then prove it against something outside the backup.</li>
<li>The waiting gaps and the hand steps are the most valuable findings; put them in a ledger with an owner and a deadline, separating missing-code work from deliberate approval gates.</li>
<li>Drill safely: in parallel first, a narrow blast radius, no real keys on the drill machine, delete the drill machine afterwards.</li>
<li>Terraform and Ansible rebuild the box and what is inside it, not the data, the secrets, or the knowledge in people's heads.</li>
</ul>

<h3>📚 Further reading</h3>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — postmortem of the 31 January 2017 database outage</span><span class="lc-sub">The official write-up: why several layers of backup all failed to work as assumed.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/app-pgrestore.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — pg_restore</span><span class="lc-sub">The documentation page of each flag: <code>--clean</code>, <code>--if-exists</code>, <code>--exit-on-error</code>, <code>--single-transaction</code>, <code>--jobs</code>.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Terraform — the plan command (with <code>-replace</code>)</span><span class="lc-sub">Read the <code>-replace</code> flag this lesson uses to replace a single resource.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS — summary of the S3 us-east-1 event, February 2017</span><span class="lc-sub">One operational command with a wrong parameter, and the lesson on blast radius.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.4 · Diễn tập thảm hoạ</span>
<h2>Xoá máy đi rồi dựng lại có bấm giờ: đo từ số 0 tới web sống, phục hồi dữ liệu từ bản sao lưu, và săn từng bước còn làm tay</h2>
<p class="lead">Bài 12.1 đến 12.3 dựng hạ tầng bằng code và đưa nó vào một đường ống có người duyệt. Nhưng có một câu hỏi mà không dòng code nào tự trả lời: <em>nếu cái máy biến mất ngay bây giờ, bao lâu nữa web sống lại, và mất bao nhiêu dữ liệu?</em> Bài này biến câu hỏi đó thành một buổi <strong>diễn tập thảm hoạ</strong> (disaster drill): bấm đồng hồ, phá máy, dựng lại, khôi phục PostgreSQL, rồi ghi <em>mọi</em> bước bạn vẫn phải gõ tay và xoá từng bước đó bằng code. Học xong bạn có một bộ bấm giờ tự viết, một kịch bản khôi phục có bước kiểm chứng, một sổ "việc tay" có hạn chót, và câu trả lời có số cho câu hỏi phỏng vấn "hạ tầng của bạn dựng lại được thật không?".</p>
<p><strong>Cần có:</strong> repo ba tầng của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-1-terraform">12.1</a> (Terraform), kho Ansible và role sao lưu của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2</a>, đường ống của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3</a>; Node 22+ cho bộ bấm giờ. Bài không dạy lại từng mảnh mà <em>đo xem cả bộ ghép có chạy từ số 0 không</em>. <strong>Ba loại nội dung, ghi rõ từng chỗ:</strong> (1) <strong>chạy thật</strong> ở máy soạn: Terraform 1.5.7 (chỉ <code>terraform_data</code>, không mạng), shellcheck 0.11.0, js-yaml, <code>pg_restore --help</code> của client PostgreSQL 14.19, một server HTTP thật trên 127.0.0.1 và chính bộ bấm giờ của bài; (2) <strong>lệnh cho bạn gõ</strong> trên VPS/VM của bạn (Docker, PostgreSQL thật, rclone, Cloudflare): chỉ in, kèm khung "Chưa chạy trong bài" — máy soạn không dựng được PostgreSQL server (hết đoạn shared memory), không dùng Docker, không có Ansible; (3) <strong>đóng thế và mô phỏng</strong>: "nhà cung cấp cloud" là một thư mục, Ansible là một script đóng thế, PostgreSQL là <code>node:sqlite</code> — mỗi chỗ ghi rõ giữ quy tắc nào và bỏ gì. Số đo là của máy soạn (macOS arm64, Node 26.8.1), một lần chạy; máy bạn sẽ khác, và <strong>thời gian của đồ giả không phải thời gian dựng VPS thật</strong>.</p>

<h3>Vì sao phải diễn tập: sao lưu chưa từng phục hồi chỉ là hy vọng</h3>
<p>Hình dung toà nhà có bình chữa cháy trên tường. Ai cũng tin nó chạy. Nhưng người ta tổ chức <em>diễn tập chữa cháy</em> mỗi năm, vì chỉ lúc diễn tập mới biết vòi bị xẹp, cửa thoát hiểm bị khoá, và không ai nhớ số điện thoại bảo vệ. Hạ tầng cũng vậy: "có Terraform", "có sao lưu hằng đêm" là bình chữa cháy trên tường. Diễn tập là lúc bạn kéo thử cái vòi.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">Deploy VPS 10.2 — PHỤC HỒI mới là con số quan trọng</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">10.4 — Bằng chứng DUY NHẤT là một cú phục hồi</a>: một bản sao lưu chưa từng được khôi phục thì chưa chứng minh được gì, và thời gian <em>phục hồi</em> mới là con số quyết định. Bài này nâng ý đó lên một bậc: không chỉ khôi phục một cái dump, mà dựng lại <em>cả cái máy</em> từ số 0 bằng code rồi mới khôi phục, và đo cả chuỗi.</p></div>
<p>Vụ nổi tiếng nhất: <strong>GitLab.com ngày 31/01/2017</strong>. Theo bản postmortem chính thức của GitLab, một kỹ sư xoá nhầm dữ liệu trên máy CSDL chính khi đang xử lý sự cố nhân bản; GitLab.com ngừng nhiều giờ và <em>mất vĩnh viễn</em> các thay đổi dữ liệu (project, comment, tài khoản, issue, snippet) trong khoảng 17:20–00:00 UTC. Bản snapshot dùng được là bản một kỹ sư tạo tay khoảng 6 giờ trước đó, vì nhiều cơ chế sao lưu khác <em>không chạy được như mọi người tưởng</em>. Bài học không phải "đừng gõ nhầm lệnh" (ai cũng gõ nhầm) mà là: <strong>cái bạn chưa từng khôi phục thì bạn chưa có</strong>. Nguồn: <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem của GitLab</a>.</p>

<h3>Hai con số của buổi diễn tập: RTO và RPO</h3>
<p>Hai chữ viết tắt này xuất hiện trong mọi buổi phỏng vấn về hạ tầng, và hai chữ này hay bị lẫn:</p>
<div class="kv-grid">
<div class="kv"><span class="k">RTO — Recovery Time Objective (thời gian phục hồi chấp nhận được)</span><span class="v">Từ lúc thảm hoạ tới lúc dịch vụ chạy lại, tối đa bao lâu thì doanh nghiệp còn chịu được. Đây là thứ bạn <em>đo</em> bằng đồng hồ.</span></div>
<div class="kv"><span class="k">RPO — Recovery Point Objective (điểm dữ liệu phục hồi chấp nhận được)</span><span class="v">Tối đa bao nhiêu <em>dữ liệu</em> được phép mất, tính bằng thời gian: lấy lúc thảm hoạ trừ lúc của bản sao lưu dùng được cuối cùng. Sao lưu hằng đêm thì RPO thực tế là tới gần một ngày.</span></div>
<div class="kv"><span class="k">Mục tiêu (objective) và số đo (measured)</span><span class="v">RTO/RPO "objective" là lời hứa. Buổi diễn tập cho ra số <em>đo được</em>. Hai số này khác nhau thì đó là phát hiện đáng giá nhất của cả buổi.</span></div>
</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bản sao lưu cuối cùng dùng được</div><div class="lz-nsub">Mọi dòng dữ liệu ghi SAU mốc này nằm chỉ trên cái máy sắp chết.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thảm hoạ</div><div class="lz-nsub">Khoảng từ 1 đến 2 là RPO: dữ liệu mất vĩnh viễn nếu không có cách nào khác (ví dụ ghi nhật ký giao dịch liên tục, xem bài PostgreSQL 15.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Có người nhận ra và bấm đồng hồ</div><div class="lz-nsub">Thời gian phát hiện cũng tính vào RTO thật; buổi diễn tập đo từ lúc bạn bấm "bắt đầu" nên phần này bạn phải cộng thêm bằng việc giám sát (khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dựng hộp, dựng đồ trong hộp, khôi phục dữ liệu</div><div class="lz-nsub">Ba pha của bài này: Terraform, Ansible, khôi phục.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Web sống THẬT</div><div class="lz-nsub">Khoảng từ 3 (hoặc 2) đến 5 là RTO. "Sống thật" nghĩa là trả lời được bằng dữ liệu đúng, không phải chỉ là tiến trình đã bật.</div></div></div>
</div>

<p>RTO và RPO không miễn phí: muốn hai số này nhỏ thì phải trả tiền cho thứ chạy sẵn. Phỏng vấn thường hỏi bốn <strong>mức chiến lược khôi phục thảm hoạ</strong> (DR, disaster recovery), từ rẻ tới đắt. Số trong bảng là <em>bậc độ lớn thường gặp</em> để so sánh, không phải lời hứa của sản phẩm nào; số của bạn là số bạn đo được.</p>
<table>
<thead><tr><th>Mức</th><th>Khi bình thường đang chạy gì</th><th>Sau thảm hoạ</th><th>RTO / RPO thường gặp</th><th>Chi phí</th></tr></thead>
<tbody>
<tr><td><strong>Backup &amp; restore</strong> (sao lưu rồi khôi phục)</td><td>Chỉ có bản sao lưu nằm ngoài máy</td><td>Dựng cả hộp, đồ trong hộp, rồi khôi phục dữ liệu (đúng việc bài này diễn tập)</td><td>RTO: vài giờ hoặc hơn. RPO: tới khoảng cách giữa hai lần sao lưu (giờ tới ngày)</td><td>Thấp nhất</td></tr>
<tr><td><strong>Pilot light</strong> (đèn mồi)</td><td>Chỉ phần dữ liệu được nhân bản liên tục sang nơi khác; máy ứng dụng tắt hoặc chưa dựng</td><td>Dựng/bật phần còn lại quanh cơ sở dữ liệu đã sẵn sàng</td><td>RTO: chục phút tới vài giờ. RPO: giây tới phút</td><td>Thấp tới vừa</td></tr>
<tr><td><strong>Warm standby</strong> (dự phòng ấm)</td><td>Một bản thu nhỏ của cả hệ thống chạy sẵn, nhận ít hoặc không nhận tải</td><td>Nâng cỡ bản dự phòng, đổi DNS/cân bằng tải</td><td>RTO: vài phút. RPO: giây tới phút</td><td>Vừa tới cao</td></tr>
<tr><td><strong>Active-active</strong> (nhiều site cùng chạy)</td><td>Hai hoặc nhiều site cùng nhận tải thật</td><td>Mất một site, các site còn lại gánh tiếp</td><td>RTO: gần 0 tới giây. RPO: gần 0 (nhưng phải giải quyết ghi xung đột giữa các site)</td><td>Cao nhất, phức tạp nhất</td></tr>
</tbody>
</table>
<p><strong>cuongthai.com đang ở mức thấp nhất</strong> (một VPS, dựng lại từ code và bản sao lưu), và với một site cá nhân thì đó là lựa chọn hợp lý: mỗi mức lên cao thêm một máy chạy 24/7, một đường nhân bản phải giám sát và một thứ nữa phải diễn tập, trong khi cái giá của một buổi tối ngừng chạy chỉ là sự bất tiện. Nâng mức khi <em>số đo được</em> của buổi diễn tập vượt cái mà việc kinh doanh chịu nổi, và đi từng bước rẻ trước: sao lưu dày hơn, hoặc lưu liên tục nhật ký giao dịch (15.2) để hạ RPO, trước khi nghĩ tới chạy hai site. Ngay cả mức thấp nhất cũng chỉ đúng nếu bản sao lưu <em>khôi phục được thật</em>; vì vậy mọi mức đều bắt đầu bằng cú khôi phục bạn sắp làm.</p>

<h3>Bước 0: nếu VPS của cuongthai.com biến mất ngay bây giờ</h3>
<p>Trước khi đo, hãy kiểm kê: cái gì <em>sống sót</em> ở ngoài máy, cái gì <em>chết cùng máy</em>. Bảng dưới chỉ dùng những điều đã ghi trong tài liệu vận hành của cuongthai.com; chỗ tài liệu chưa ghi thì ghi đúng là "bạn tự kiểm".</p>
<table>
<thead><tr><th>Thứ</th><th>Ở đâu</th><th>Máy biến mất thì sao</th></tr></thead>
<tbody>
<tr><td>Mã nguồn, ảnh Docker đã build</td><td>Git; ảnh build ở máy nhà rồi đẩy lên registry (GHCR)</td><td>Sống sót. VPS chỉ kéo ảnh về nên không cần build lại trên máy mới.</td></tr>
<tr><td>Ảnh/video người dùng</td><td>Cloudflare R2</td><td>Sống sót (nằm ngoài VPS).</td></tr>
<tr><td>DNS + proxy</td><td>Cloudflare</td><td>Sống sót, nhưng bản ghi còn trỏ vào IP của máy đã chết cho tới khi bạn đổi.</td></tr>
<tr><td>Bí mật (<code>.env</code>)</td><td>Tệp <code>/opt/…/.env</code> trên VPS</td><td><strong>Chết cùng máy</strong> nếu không có bản nào khác ở ngoài. Đây là thứ đầu tiên diễn tập sẽ bắt bạn trả lời.</td></tr>
<tr><td>Cấu hình nginx, drop-in sshd</td><td>Trên VPS</td><td>Chết cùng máy. Theo ghi chép vận hành, <code>deploy-nha.sh</code> chưa bao giờ deploy thay đổi nginx (cấu hình bind-mount nằm ngoài ảnh), và drop-in sshd <code>70-</code> từng thua <code>50-cloud-init</code>: những thứ "chỉ tồn tại trên máy" kiểu này là mồi ngon của buổi diễn tập.</td></tr>
<tr><td>Dữ liệu PostgreSQL</td><td>Trên đĩa VPS</td><td>Chết cùng máy. Còn lại bao nhiêu phụ thuộc vào bản sao lưu.</td></tr>
<tr><td>Bản sao lưu CSDL: có không, ở đâu, lần cuối khôi phục là khi nào</td><td>Tài liệu vận hành chưa ghi ở đây</td><td><strong>Bạn tự kiểm.</strong> Nếu câu trả lời là "không chắc", đó chính là lý do buổi diễn tập đầu tiên tồn tại.</td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Sống ngoài máy</span><span class="lz-v">Git (code Terraform/Ansible), state trên R2 (12.1), bản sao lưu trên R2 (12.2), registry ảnh, Cloudflare</span></div>
<div class="lz-layer"><span class="lz-k">Phải có SẴN trước khi phá</span><span class="lz-v">"Bí mật mồi": token để chạy Terraform, mật khẩu Vault, khoá đọc R2, khoá SSH quản trị, quyền kéo ảnh. Thiếu một món là kịch bản dừng ở bước 1.</span></div>
<div class="lz-layer"><span class="lz-k">Chết cùng máy</span><span class="lz-v">Đĩa của máy (cả dữ liệu PostgreSQL), <code>.env</code> chỉ nằm trên máy, mọi chỉnh sửa tay chưa vào code</span></div>
</div>
<p>Hàng giữa là chỗ <em>con gà và quả trứng</em>: Terraform cần token để tạo máy, nhưng token lại nằm ở đâu? Nếu câu trả lời là "trong ghi chú trên máy bạn" thì buổi diễn tập chỉ chạy được khi laptop của bạn còn sống. Phép thử thật nhất là diễn tập từ một <em>bản clone mới</em> của repo trên máy chưa từng chạm vào dự án, hoặc nhờ bạn cùng nhóm chạy hộ.</p>

<h3>Kịch bản: bảy bước, bước nào cũng có đồng hồ</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0 · Chốt</span><span class="lz-t">Bấm đồng hồ</span><span class="lz-d">Ghi giờ bắt đầu, người làm, bản code (commit) và bản sao lưu sẽ dùng.</span></div>
<div class="lz-step"><span class="lz-k">1 · Phá</span><span class="lz-t">Xoá máy</span><span class="lz-d">Chỉ xoá đúng một máy, đúng tên. Ổ dữ liệu của bản diễn tập không được dính chùm.</span></div>
<div class="lz-step"><span class="lz-k">2 · Hộp</span><span class="lz-t">Terraform</span><span class="lz-d">Máy mới, tường lửa, bản ghi DNS trỏ IP mới.</span></div>
<div class="lz-step"><span class="lz-k">3 · Đồ trong hộp</span><span class="lz-t">Ansible</span><span class="lz-d">Siết SSH, Docker, nginx, Compose. Chạy ra một ứng dụng RỖNG.</span></div>
<div class="lz-step"><span class="lz-k">4 · Dữ liệu</span><span class="lz-t">Khôi phục</span><span class="lz-d">Kéo dump từ R2, khôi phục, kiểm chứng bằng số dòng và dòng canary.</span></div>
<div class="lz-step"><span class="lz-k">5 · Sống</span><span class="lz-t">Kiểm bằng route thật</span><span class="lz-d">Một route đọc dữ liệu trả 200. Dừng đồng hồ.</span></div>
<div class="lz-step"><span class="lz-k">6 · Sổ</span><span class="lz-t">Việc tay</span><span class="lz-d">Mỗi bước tay là một việc cần xoá, có người chịu trách nhiệm và hạn.</span></div>
</div>

<h3>Bộ bấm giờ: một tệp Node, không cần cài gì</h3>
<p>Đồng hồ bấm tay trên điện thoại sẽ bỏ sót đúng thứ quý nhất: những <em>khoảng trống</em> giữa các bước, nơi bạn ngồi đọc màn hình, tìm mật khẩu, hỏi người khác. Công cụ dưới đây ghi một dòng JSON mỗi lần một bước bắt đầu hoặc kết thúc, rồi tự tính ra báo cáo. Bước chạy bằng máy thì bọc bằng <code>chay</code>; bước bạn tự gõ thì ghi bằng <code>tay</code> rồi <code>xong</code>; <code>song</code> hỏi một URL cho tới khi nó trả 200. Chép tệp này, nó chạy trên Node 22+.</p>
<pre><code class="language-javascript">// bam-gio.mjs - đồng hồ bấm giờ cho buổi diễn tập thảm hoạ. Node 22+, không cần gói nào.
//   node bam-gio.mjs bat-dau                    bấm đồng hồ bắt đầu (xoá nhật ký cũ)
//   node bam-gio.mjs chay "tên" -- lệnh đối số  chạy một lệnh như một bước có bấm giờ
//   node bam-gio.mjs tay "tên" ["cách loại bỏ"]  bắt đầu một bước TAY (bạn đang tự gõ)
//   node bam-gio.mjs xong                       kết thúc bước tay
//   node bam-gio.mjs song URL [giây]            hỏi URL tới khi trả 200: web đã sống
//   node bam-gio.mjs bao-cao [nhật ký]          in báo cáo
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const LOG = process.env.DRILL_LOG ?? 'nhat-ky-dien-tap.jsonl';
const [cmd, ...rest] = process.argv.slice(2);
const now = () =&gt; new Date().toISOString();
const write = (ev) =&gt; fs.appendFileSync(LOG, JSON.stringify({ ts: now(), ...ev }) + '&#92;n');
const read = (file = LOG) =&gt;
  fs.readFileSync(file, 'utf8').split('&#92;n').filter(Boolean).map((l) =&gt; JSON.parse(l));

function fmt(ms) {
  if (ms &lt; 1000) return &#96;&#36;{Math.round(ms)} ms&#96;;
  if (ms &lt; 120000) return &#96;&#36;{(ms / 1000).toFixed(1)} s&#96;;
  const s = Math.round(ms / 1000);
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return h ? &#96;&#36;{h}:&#36;{mm}:&#36;{ss}&#96; : &#96;&#36;{mm}:&#36;{ss}&#96;;
}

function report(file) {
  const ev = read(file);
  const start = ev.find((e) =&gt; e.ev === 'start');
  const live = ev.find((e) =&gt; e.ev === 'live');
  if (!start || !live) throw new Error('log needs a start and a live event');
  const t0 = Date.parse(start.ts);
  const rows = [];
  let cursor = t0;
  for (const b of ev.filter((e) =&gt; e.ev === 'begin')) {
    const e = ev.find((x) =&gt; x.ev === 'end' &amp;&amp; x.stage === b.stage &amp;&amp; x.ts &gt;= b.ts);
    const from = Date.parse(b.ts);
    const to = Date.parse(e.ts);
    if (from &gt; cursor) rows.push({ name: '(waiting - nothing is running)', kind: 'wait', ms: from - cursor });
    rows.push({ name: b.stage, kind: b.kind, ms: to - from, note: b.note, ok: e.ok });
    cursor = to;
  }
  const total = Date.parse(live.ts) - t0;
  if (Date.parse(live.ts) &gt; cursor) rows.push({ name: '(waiting - nothing is running)', kind: 'wait', ms: Date.parse(live.ts) - cursor });
  if (start.note) console.log(start.note);
  console.log(&#96;time from zero to a live site (RTO measured): &#36;{fmt(total)}&#96;);
  console.log('');
  const label = { auto: 'machine', tay: 'HAND', wait: 'wait' };
  for (const r of rows) {
    const pct = ((r.ms / total) * 100).toFixed(0).padStart(3);
    console.log(&#96;&#36;{label[r.kind].padEnd(7)} &#36;{fmt(r.ms).padStart(8)} &#36;{pct}%  &#36;{r.name}&#96;);
  }
  const sum = (k) =&gt; rows.filter((r) =&gt; r.kind === k).reduce((a, r) =&gt; a + r.ms, 0);
  const hand = rows.filter((r) =&gt; r.kind === 'tay');
  console.log('');
  console.log(&#96;hand steps: &#36;{hand.length}, hand time: &#36;{fmt(sum('tay'))}, waiting: &#36;{fmt(sum('wait'))}, machine: &#36;{fmt(sum('auto'))}&#96;);
  const failed = rows.filter((r) =&gt; r.ok === false);
  if (failed.length) console.log(&#96;failed stages: &#36;{failed.map((r) =&gt; r.name).join('; ')}&#96;);
  if (hand.length) {
    console.log('to remove, longest first:');
    for (const r of [...hand].sort((a, b) =&gt; b.ms - a.ms)) {
      console.log(&#96;  &#36;{fmt(r.ms).padStart(6)}  &#36;{r.name}&#36;{r.note ? &#96;  -&gt; &#36;{r.note}&#96; : ''}&#96;);
    }
  }
}

if (cmd === 'bat-dau') {
  fs.writeFileSync(LOG, '');
  write({ ev: 'start' });
} else if (cmd === 'chay') {
  const sep = rest.indexOf('--');
  const name = rest[0];
  const [bin, ...args] = rest.slice(sep + 1);
  write({ ev: 'begin', stage: name, kind: 'auto' });
  const r = spawnSync(bin, args, { stdio: 'inherit' });
  write({ ev: 'end', stage: name, ok: r.status === 0, code: r.status });
  process.exit(r.status ?? 1);
} else if (cmd === 'tay') {
  write({ ev: 'begin', stage: rest[0], kind: 'tay', note: rest[1] });
} else if (cmd === 'xong') {
  const open = read().filter((e) =&gt; e.ev === 'begin').at(-1);
  write({ ev: 'end', stage: open.stage, ok: true });
} else if (cmd === 'song') {
  const url = rest[0];
  const deadline = Date.now() + Number(rest[1] ?? 120) * 1000;
  let status = 0;
  while (Date.now() &lt; deadline) {
    status = await fetch(url).then((r) =&gt; r.status, () =&gt; 0);
    if (status === 200) break;
    await new Promise((ok) =&gt; setTimeout(ok, 200));
  }
  if (status !== 200) {
    console.error(&#96;still not alive: last status &#36;{status}&#96;);
    process.exit(1);
  }
  write({ ev: 'live', url, status });
} else if (cmd === 'bao-cao') {
  report(rest[0] ?? LOG);
} else {
  console.error('usage: bat-dau | chay | tay | xong | song | bao-cao');
  process.exit(2);
}</code></pre>
<p>Hai điểm đáng để ý trong mã. Một: <code>song</code> chỉ chấp nhận mã 200, không chấp nhận "kết nối được" — vì ứng dụng rỗng đã mở cổng từ lâu trước khi dữ liệu về. Hai: báo cáo tự chèn các dòng <code>wait</code> (chờ) cho mọi khoảng không bước nào chạy. Trong buổi diễn tập thật, các dòng này thường là phần <em>lớn nhất</em> bạn không ngờ tới.</p>

<h3>Chạy thử 1: dựng lại trong một "thế giới giả" có đồng hồ thật</h3>
<p>Máy soạn không có VPS để xoá, nên bài dựng một thế giới giả để bạn <em>thấy hình dạng</em> của buổi diễn tập. Nói rõ cái nào thật, cái nào đóng thế:</p>
<table>
<thead><tr><th>Thành phần</th><th>Trong bài này</th><th>Trên hạ tầng thật của bạn</th></tr></thead>
<tbody>
<tr><td>Terraform</td><td><strong>Thật</strong>: 1.5.7, <code>terraform_data</code> + <code>local-exec</code>, plan/apply/<code>-replace</code> đúng như thật</td><td><code>hcloud_server</code>, Cloudflare provider (12.1)</td></tr>
<tr><td>Nhà cung cấp cloud</td><td><strong>Đóng thế</strong>: một thư mục; tạo máy = tạo thư mục, xoá máy = xoá luôn "ổ đĩa" bên trong</td><td>API của nhà cung cấp</td></tr>
<tr><td>Ansible</td><td><strong>Đóng thế</strong>: <code>gia-ansible.mjs</code> tạo CSDL rỗng và bật một web nhỏ (máy soạn không có Ansible)</td><td><code>ansible-playbook site.yml</code> (12.2)</td></tr>
<tr><td>PostgreSQL + pg_restore</td><td><strong>Mô phỏng</strong> bằng <code>node:sqlite</code>: giữ quy tắc (một giao dịch, checksum, canary), bỏ mọi thứ còn lại</td><td>PostgreSQL trong Compose</td></tr>
<tr><td>Web + bộ bấm giờ + HTTP</td><td><strong>Thật</strong>: server <code>node:http</code> trên 127.0.0.1:20300, tự đóng; bộ bấm giờ ở trên</td><td>cùng bộ bấm giờ, URL thật của bạn</td></tr>
</tbody>
</table>
<p>"Máy" của thế giới giả được khai báo trong Terraform như một <code>hcloud_server</code> thu nhỏ. Đọc nó, vì hình dạng này sẽ lặp lại với tài nguyên thật: máy là một tài nguyên, bản ghi DNS lấy IP của máy, tường lửa đứng riêng không phụ thuộc máy.</p>
<pre><code class="language-hcl">…
# Đóng thế cho hcloud_server. Tạo máy là tạo một thư mục, xoá máy là xoá thư mục VÀ cả ổ đĩa bên trong.
resource "terraform_data" "server" {
  input = {
    name  = "labflow-web"
    image = var.image
    world = var.world
  }

  provisioner "local-exec" {
    command = "sh &#36;{path.module}/gia-nha-cung-cap.sh create &#36;{self.input.world} &#36;{self.id}"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "sh &#36;{path.module}/gia-nha-cung-cap.sh delete &#36;{self.input.world} &#36;{self.id}"
  }
}

# Đóng thế cho hcloud_firewall: nó KHÔNG phụ thuộc máy, nên thay máy không đụng tới nó.
resource "terraform_data" "firewall" {
  input = {
    name      = "labflow-web-fw"
    web_ports = [80, 443]
  }
}

locals {
  # Máy mới nhận địa chỉ mới trong dải dành cho tài liệu 203.0.113.0/24.
  ip = cidrhost("203.0.113.0/24", parseint(substr(md5(terraform_data.server.id), 0, 2), 16) % 250 + 1)
}

# Đóng thế cho cloudflare_dns_record: trỏ tên vào địa chỉ của máy.
resource "terraform_data" "dns_web" {
  input = {
    name    = "web.lab.example"
    type    = "A"
    content = local.ip
    proxied = true
  }
}
…</code></pre>
<p><strong>Ngày thường:</strong> dựng "máy A", ghi dữ liệu, chạy hai bản sao lưu (lúc 02:00 của hai ngày liên tiếp), rồi ghi thêm một mớ dòng <em>sau</em> bản sao lưu mới nhất. Đồng hồ ở đây là đồng hồ <em>logic</em> của kịch bản (mốc 02:00 và 14:20 do bài đặt), không phải đồng hồ máy.</p>
<div class="out">$ terraform apply -var world=world
Changes to Outputs:
  + ipv4 = (known after apply)
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
Outputs:
ipv4 = "203.0.113.4"
server A is up; bookings on its disk: 237
backup labflow-2026-12-07.dump.jsonl: 150 bookings
backup labflow-2026-12-08.dump.jsonl: 200 bookings
written after the newest backup, only on server A's disk: 37 bookings</div>
<p>Số 37 ở dòng cuối là dữ liệu chỉ nằm trên máy A. Hãy nhớ nó, tí nữa nó là RPO bằng số dòng. Bây giờ, <em>trước</em> khi phá, hỏi Terraform xem nó định làm gì khi bạn đòi thay riêng cái máy bằng cờ <code>-replace</code> (cờ <code>-replace</code> có trong Terraform 1.5.7 của máy soạn; trên hạ tầng thật, cách khác là xoá máy ở bảng điều khiển rồi chạy <code>terraform apply</code> — lần refresh sau sẽ thấy máy đã mất và lên kế hoạch tạo lại):</p>
<div class="out">$ terraform plan -replace=terraform_data.server -var world=world
…
Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  ~ update in-place
-/+ destroy and then create replacement

Terraform will perform the following actions:

  # terraform_data.dns_web will be updated in-place
…
    }

  # terraform_data.server will be replaced, as requested
-/+ resource "terraform_data" "server" {
…

Plan: 1 to add, 1 to change, 1 to destroy.

Changes to Outputs:
  ~ ipv4 = "203.0.113.4" -&gt; (known after apply)</div>
<p>Hai điều nên đọc kỹ ở bản plan này. Một: máy là <code>-/+</code> (xoá rồi tạo lại, "replaced, as requested"). Hai: bản ghi DNS là <code>~</code> (sửa tại chỗ) với <code>content … -&gt; (known after apply)</code>: IP mới chưa biết nên Terraform tự biết phải đi sửa DNS <em>sau</em> khi có máy. Đó là đồ thị phụ thuộc làm việc cho bạn; tường lửa không có trong bản plan vì nó không phụ thuộc máy. Với bản ghi đi qua proxy của Cloudflare, đổi IP gốc thường không phải chờ bộ nhớ đệm DNS của người xem; với bản ghi <em>không</em> qua proxy (như bản ghi <code>ssh</code> trong 12.1) thì TTL là thời gian tối đa các máy khác còn nhớ IP cũ. Tốc độ lan truyền đó là thứ bạn <em>đo</em> chứ không đoán.</p>
<p>Giờ chạy buổi diễn tập có bấm giờ: phá và dựng lại máy bằng Terraform, "chạy playbook", khôi phục CSDL, đợi tới khi <code>/healthz</code> trả 200. Dòng <code>$ …</code> do script ghi để bạn biết lệnh nào đang chạy.</p>
<div class="out">$ node bam-gio.mjs bat-dau
$ node bam-gio.mjs chay "terraform: destroy the old machine, create a new one" -- terraform apply -replace=terraform_data.server ...
  # terraform_data.server will be replaced, as requested
terraform_data.server: Destroying... [id=36c56270-dc4e-6dfd-cd1b-fc43a0e35070]
terraform_data.server (local-exec): Executing: ["/bin/sh" "-c" "sh ./gia-nha-cung-cap.sh delete world 36c56270-dc4e-6dfd-cd1b-fc43a0e35070"]
terraform_data.server: Destruction complete after 0s
terraform_data.server: Creating...
terraform_data.server (local-exec): Executing: ["/bin/sh" "-c" "sh ./gia-nha-cung-cap.sh create world 7d9ac061-8268-917f-f2ff-28de5174f865"]
terraform_data.server: Creation complete after 0s [id=7d9ac061-8268-917f-f2ff-28de5174f865]
Apply complete! Resources: 1 added, 1 changed, 1 destroyed.
old machine still exists: false; old disk still has a database file: false
$ node bam-gio.mjs chay "ansible: configure the machine, start the site" -- node gia-ansible.mjs &lt;disk&gt; 20300
[stand-in for ansible] roles applied: base docker nginx labflow; site started on 127.0.0.1:20300
probe right after the site started (not a stage): GET /healthz -&gt; 503 unhealthy: database is empty
$ node bam-gio.mjs chay "restore the database from the backup" -- node khoi-phuc.mjs &lt;disk&gt; &lt;backups&gt;
restored labflow-2026-12-08.dump.jsonl: 200 bookings, canary 2026-12-08T02:00:00.000Z, proof passed
$ node bam-gio.mjs song http://127.0.0.1:20300/healthz
(alive)
GET /api/bookings/count -&gt; {"bookings":200}</div>
<p>Có ba điều trong output trên đáng dừng lại. <strong>Một</strong>: ổ đĩa của máy cũ biến mất cùng máy (dòng "old disk still has a database file: false"). Đó chính là điều xảy ra với dữ liệu nằm trên đĩa VPS. <strong>Hai</strong>: ngay sau khi "Ansible" bật xong, <code>/healthz</code> trả <strong>503</strong>, "unhealthy: database is empty". Ứng dụng đã chạy, cổng đã mở, nhưng web <em>chưa sống</em>. Nếu bạn dừng đồng hồ ở đây thì bạn đang đo sai. <strong>Ba</strong>: chỉ sau bước khôi phục mới có 200 và <code>{"bookings":200}</code> — nhớ con số 200, không phải 237. Báo cáo:</p>
<div class="out">$ node bam-gio.mjs bao-cao
time from zero to a live site (RTO measured): 936 ms

wait       47 ms   5%  (waiting - nothing is running)
machine    92 ms  10%  terraform: destroy the old machine, create a new one
wait       45 ms   5%  (waiting - nothing is running)
machine    51 ms   5%  ansible: configure the machine, start the site
wait      575 ms  61%  (waiting - nothing is running)
machine    53 ms   6%  restore the database from the backup
wait       73 ms   8%  (waiting - nothing is running)

hand steps: 0, hand time: 0 ms, waiting: 740 ms, machine: 196 ms</div>
<p>Đọc cột đầu: <code>machine</code> là bước chạy bằng máy, <code>wait</code> là khoảng không bước nào chạy, <code>HAND</code> là bước tay (lần này không có — đồ giả thì không cần ai gõ). Các dòng <code>wait</code> ở đây gồm thời gian khởi động tiến trình <code>node</code> cho mỗi lần gọi bộ bấm giờ và một lần thăm dò mà script chen vào giữa; trong buổi thật, <em>đó là bạn đang đọc màn hình</em>. Tổng "từ số 0 tới web sống" tính bằng mili-giây là con số của đồ giả: <strong>nó dạy hình dạng của phép đo, không dạy thời gian của VPS</strong>. Tự đo trên hạ tầng của bạn mới có RTO thật.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dừng đồng hồ khi tiến trình lên, không phải khi dữ liệu về.</strong> Ứng dụng rỗng trả 200 cho trang chủ tĩnh, hoặc container ở trạng thái "Up", nhưng mọi trang đọc dữ liệu đều lỗi. Cuongthai.com từng có đúng kiểu này ở mức nhỏ hơn: bản build 18/08/2026 xanh ở mọi bước mà API vẫn chết 502 khoảng bảy phút, vì "build xanh không có nghĩa là ảnh chạy được". Vạch đích của diễn tập phải là một route <em>đọc dữ liệu thật</em> (như smoke-test sau deploy gọi các route GET cốt lõi và coi 404 là hỏng), cộng với một phép đếm: số dòng khôi phục được có khớp bản sao lưu không.</p></div>

<h3>Khôi phục PostgreSQL: đúng thứ tự, đúng cờ, đúng bằng chứng</h3>
<p>Đây là phần bạn gõ trên máy của mình (Docker + PostgreSQL thật), nên bài in lệnh và dặn bạn kiểm điều gì. Nền tảng: <code>pg_dump</code> với định dạng custom cho ra một tệp mà <code>pg_restore</code> đọc được (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1</a>). Bốn quy tắc mà buổi diễn tập đầu tiên thường vấp:</p>
<ol>
<li><strong>Chỉ bật <code>db</code> trước.</strong> Nếu ứng dụng khởi động trước và tự tạo bảng (migration lúc khởi động), thì <code>pg_restore</code> đụng bảng đã có. Bật cơ sở dữ liệu một mình, đợi <code>pg_isready</code>, khôi phục, kiểm chứng, <em>rồi</em> mới bật ứng dụng. Playbook của bài 12.2 bật cả <code>api</code>, nên nếu bạn vừa chạy nó thì dừng ứng dụng trước khi gọi script dưới đây: <code>docker compose --project-directory /opt/labflow stop api</code>.</li>
<li><strong>Khôi phục vào cơ sở dữ liệu sạch, trong một giao dịch.</strong> Dùng <code>--clean --if-exists</code> để đồ cũ nếu có bị bỏ đi trước. <code>pg_restore</code> không tự dừng khi gặp lỗi; theo chính phần <code>--help</code> (output ở dưới) mặc định là <em>tiếp tục</em>. Vì vậy thêm <code>--single-transaction</code>: cả lần khôi phục là một giao dịch, có lỗi thì hoàn tác hết và không bao giờ để lại CSDL nửa mới nửa cũ (cờ này đã kéo theo dừng-khi-lỗi, nhưng giữ <code>--exit-on-error</code> cho rõ ý). <strong>Cái giá:</strong> <code>--single-transaction</code> xung đột với <code>--jobs</code> (output ở dưới), nên bạn mất khả năng khôi phục song song. Với CSDL cỡ nhỏ tới vừa như của bài này thì đáng đổi; với CSDL hàng trăm GB hãy cân lại bằng RTO đo được.</li>
<li><strong>Chạy <code>ANALYZE</code> sau khi khôi phục.</strong> Với PG ≤17, bản dump không mang thống kê, nên cơ sở dữ liệu mới khôi phục chưa có gì để bộ lập kế hoạch chọn đường tốt; truy vấn đầu tiên có thể chậm một cách khó hiểu (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-10-3-thong-ke-uoc-luong">PostgreSQL 10.3</a>). Từ PG 18, dump có thể mang thống kê theo; chạy <code>ANALYZE</code> vẫn vô hại, nên cứ giữ.</li>
<li><strong>Ghim phiên bản chính (major) của PostgreSQL giống production.</strong> Trong Compose viết <code>postgres:&lt;major&gt;</code> (số major thật của bạn, ví dụ <code>postgres:16</code>), không viết <code>postgres:latest</code>. Ảnh <code>latest</code> đã nhảy sang major mới thì không đọc được thư mục dữ liệu của major cũ, và một máy dựng lại có thể mang bản mới hơn production mà không ai hay. Với dump cũng vậy: khôi phục vào server <em>cũ hơn</em> bản đã dump có thể hỏng vì cú pháp hay tính năng chưa có, và thiếu một extension (như <code>pgcrypto</code>) làm lệnh tạo extension lỗi. Tất cả những lỗi này chỉ lộ ra đúng lúc cháy. Cách làm: <strong>ghi phiên bản server (<code>SHOW server_version</code>) vào biên bản sao lưu</strong> cùng số dòng và canary, rồi để buổi diễn tập đối chiếu nó với phiên bản của server mới (script dưới in dòng <code>server_version=…</code> cho việc này).</li>
</ol>
<p>Script dưới đây gói cả bốn, cộng bước kiểm chứng ở cuối (số dòng và dòng canary phải khớp thứ bản sao lưu đã hứa) và chỉ bật ứng dụng khi kiểm chứng qua. Nó giả định service Compose tên <code>db</code>, bảng <code>bookings</code> và một bảng <code>backup_canary</code> mà job sao lưu của bạn ghi mỗi đêm; <strong>sửa theo Compose của bạn</strong>. Các dòng chú thích ngay trên script giải nghĩa những chỗ hay gây thắc mắc: <code>-T</code>, vì sao <code>&lt; "$dump"</code> đưa được tệp vào <code>pg_restore</code>, <code>pg_isready</code> và <code>ANALYZE</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Khôi phục bản sao lưu vào một CSDL Compose MỚI, rồi chứng minh nó đúng. Giả định có service Compose tên "db".
# cách dùng: dien-tap-khoi-phuc.sh /đường/dẫn/labflow.dump SỐ_DÒNG_HỨA DẤU_CANARY_HỨA
set -Eeuo pipefail

dump="&#36;{1:?path to the .dump file}"
expected_rows="&#36;{2:?rows the manifest promises}"
expected_canary="&#36;{3:?canary stamp the manifest promises}"
cd "&#36;{COMPOSE_DIR:-/opt/labflow}"

# -T = không cấp pseudo-terminal. Thiếu nó, "docker compose exec" cố cấp TTY và báo lỗi hoặc làm hỏng output
# khi stdin là tệp hoặc pipe (cron, CI, "&lt; tệp"). Có -T thì stdin đi thẳng vào container.
psql_db() {
  docker compose exec -T db psql --username labflow --dbname labflow --tuples-only --no-align --command "$1"
}

docker compose up -d db
# pg_isready chỉ hỏi "server có đang nhận kết nối không?" (mã thoát 0 = có). Nó không đăng nhập và không chạy SQL.
for _ in $(seq 1 30); do
  if docker compose exec -T db pg_isready --username labflow --dbname labflow &gt; /dev/null 2&gt;&amp;1; then break; fi
  sleep 2
done
docker compose exec -T db pg_isready --username labflow --dbname labflow
# Ghi phiên bản server vào nhật ký diễn tập: dump phải được khôi phục bằng CÙNG phiên bản chính (major) với production (đã ghim trong Compose).
echo "server_version=$(psql_db 'SHOW server_version')"

# "&lt; $dump" là chuyển hướng của shell trên máy BẠN: nó đưa tệp vào stdin của container, và pg_restore
# đọc đầu vào từ stdin khi không được đưa tên tệp. Nhờ vậy không cần chép dump vào container.
# --single-transaction: được ăn cả ngã về không, nên một lỗi không bao giờ để lại CSDL nửa mới nửa cũ
# (không dùng chung được với --jobs; bạn đánh đổi khả năng khôi phục song song). Giữ --exit-on-error cho rõ ý.
docker compose exec -T db pg_restore --username labflow --dbname labflow &#92;
  --clean --if-exists --no-owner --no-privileges --single-transaction --exit-on-error &lt; "$dump"
# ANALYZE dựng lại thống kê cho bộ lập kế hoạch. Với PG ≤17, dump KHÔNG mang thống kê, nên thiếu bước này
# các truy vấn đầu dùng kế hoạch tệ. (Từ PG 18 dump có thể mang thống kê theo; chạy ANALYZE vẫn vô hại.)
psql_db 'ANALYZE'

rows="$(psql_db 'SELECT count(*) FROM bookings')"
canary="$(psql_db 'SELECT stamp FROM backup_canary WHERE id = 1')"
echo "rows=&#36;{rows} canary=&#36;{canary}"
if [ "$rows" -lt "$expected_rows" ] || [ "$canary" != "$expected_canary" ]; then
  echo "PROOF FAILED: do not start the app" &gt;&amp;2
  exit 1
fi

docker compose up -d</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dựng được PostgreSQL server và không dùng Docker) — trên máy bạn, cần thấy:</strong> <code>pg_isready</code> báo "accepting connections"; <code>pg_restore</code> kết thúc không in lỗi; dòng <code>rows=… canary=…</code> khớp số dòng và dấu canary trong biên bản sao lưu; chỉ khi đó mới có bước <code>docker compose up -d</code>. Cho script chạy trước vào một bản dump bị cắt cụt (dùng <code>head -c</code> cắt một nửa tệp) để thấy nó dừng. <strong>Đạt khi:</strong> bản dump hỏng làm script thoát khác 0 và ứng dụng KHÔNG được bật.</p></div>
<p>Bản <code>pg_restore</code> có sẵn trên máy soạn (client 14.19) cho phép bài chứng minh hai điều bằng output thật. Các cờ có thật, và hai cờ không đi cùng nhau:</p>
<div class="out">…
$ pg_restore --help | grep -E "clean|if-exists|exit-on-error|no-owner|no-privileges|single-transaction|jobs"   (client 14.19 on the lab machine)
  -c, --clean                  clean (drop) database objects before recreating
  -e, --exit-on-error          exit on error, default is to continue
  -j, --jobs=NUM               use this many parallel jobs to restore
  -O, --no-owner               skip restoration of object ownership
  -x, --no-privileges          skip restoration of access privileges (grant/revoke)
  -1, --single-transaction     restore as a single transaction
  --if-exists                  use IF EXISTS when dropping objects
$ pg_restore --jobs 4 --single-transaction --dbname x nofile.dump
pg_restore: error: cannot specify both --single-transaction and multiple jobs
(exit 1)</div>
<p>Sau khi khôi phục, nếu ứng dụng của bạn dùng Prisma, bảng lịch sử migration (<code>_prisma_migrations</code>) nằm trong chính cơ sở dữ liệu nên đã được khôi phục theo; chạy <code>prisma migrate status</code> để chắc là không còn migration nào chờ. Lỗi cuongthai.com đã gặp ngày 03/07/2026 (schema CSDL đi sau ảnh mới nên feed trả 500) nhắc một điều nữa: <strong>phiên bản ảnh ứng dụng phải khớp phiên bản schema trong bản sao lưu</strong>. Kịch bản khôi phục phải ghim cả hai (thẻ ảnh cụ thể, không <code>latest</code>) và ghi cả hai vào nhật ký diễn tập.</p>

<h3>Chạy thử 2: bốn cách một cú "khôi phục thành công" nói dối</h3>
<p>Phần này <strong>mô phỏng</strong>: <code>node:sqlite</code> đóng vai PostgreSQL, giữ đúng bốn quy tắc đáng giữ (khôi phục trong một giao dịch như <code>--single-transaction</code>, checksum của tệp dump, dòng canary, biên bản sao lưu nằm riêng) và bỏ qua mọi thứ khác của PostgreSQL. Con số dòng và số giờ do chương trình tính từ đồng hồ logic của kịch bản.</p>
<div class="out">SIMULATION (not real PostgreSQL) - rules follow the pg_dump / pg_restore pages of the PostgreSQL docs; node:sqlite stands in for the server

== 1. An ordinary week, then the disaster ==
rows on the server at 2026-12-08T14:20:00.000Z: 237
newest backup labflow-2026-12-08.dump.jsonl: 200 rows, taken at 2026-12-08T02:00:00.000Z
server A is destroyed (its disk is gone)

== 2. Restore the newest backup into a NEW server ==
restore finished without error; rows now: 200
proof problems: []
RPO measured (disaster minus backup time): 12.33 hours of data
rows lost for good: 37

== 3. Trap: the newest backup was cut short (disk full while dumping) ==
newest backup refused: checksum mismatch for labflow-2026-12-08.dump.jsonl: file is damaged or incomplete
fell back to labflow-2026-12-07.dump.jsonl: rows 150, proof problems: []
RPO is now 36.33 hours; rows lost for good: 87

== 4. Trap: restoring into a database that already has rows ==
second restore failed: UNIQUE constraint failed: bookings.id
rows after the failed second restore: 200 (the transaction rolled back, nothing doubled)

== 5. Trap: a backup that restores fine but holds the WRONG database ==
restore finished without error; rows now: 0
proof problems: [
 "fewer rows than the previous backup (0 &lt; 200); this table only grows"
]

manifests found in the backup folder: labflow-2026-12-07.dump.jsonl, labflow-2026-12-08.dump.jsonl</div>
<p>Đọc từng mục:</p>
<ul>
<li><strong>Mục 2</strong>: khôi phục xong, 200 dòng, bằng chứng sạch. RPO đo được 12,33 giờ và <strong>37 dòng mất vĩnh viễn</strong>. Đó là con số bạn phải đưa cho chủ sản phẩm, không phải lời "chúng ta có sao lưu".</li>
<li><strong>Mục 3</strong>: bản sao lưu mới nhất bị cắt cụt (ví dụ đĩa đầy giữa lúc dump). Checksum bắt được, kịch bản lùi về bản hôm trước, và RPO nhảy lên 36,33 giờ, mất 87 dòng. <em>Một bản sao lưu hỏng không chỉ vô dụng; nó làm RPO của bạn xấu đi mà không ai hay.</em> Bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy VPS 10.3</a> đi sâu hơn vào chuyện này.</li>
<li><strong>Mục 4</strong>: khôi phục lần hai vào cơ sở dữ liệu đã có dòng thì lỗi, và vì chạy trong một giao dịch nên không dòng nào bị nhân đôi. Với PostgreSQL thật, nếu bạn quên <code>--single-transaction</code>, <code>pg_restore</code> mặc định bỏ qua lỗi và chạy tiếp: nó chạy hết, in cảnh báo <code>pg_restore: warning: errors ignored on restore: N</code>, thoát với mã khác 0, nhưng dữ liệu đã trộn nửa mới nửa cũ. Nếu script không kiểm mã thoát thì không ai thấy; còn thiếu cờ dừng-khi-lỗi thì mấy dòng lỗi đi lẫn trong một cuộn log dài. Lưu ý <code>--exit-on-error</code> đứng một mình chỉ dừng ở lỗi đầu tiên, phần đã chạy trước đó vẫn nằm lại; hoàn tác được là nhờ <code>--single-transaction</code>.</li>
<li><strong>Mục 5</strong>: một bản sao lưu của <em>nhầm cơ sở dữ liệu</em> (rỗng) khôi phục hoàn toàn sạch lỗi, số dòng khớp biên bản (0 bằng 0), canary khớp. Chỉ phép so với bản sao lưu trước ("bảng này chỉ tăng") mới bắt được. Quy tắc cụ thể là của riêng dữ liệu bạn; điều chung là: <strong>kiểm chứng phải so với một thứ ở ngoài chính bản sao lưu</strong>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi "pg_restore không báo lỗi" là bằng chứng.</strong> Mục 5 cho thấy một lần khôi phục có thể sạch lỗi mà vẫn trả về một cơ sở dữ liệu rỗng. Bằng chứng phải gồm ít nhất: số dòng của vài bảng chính so với biên bản, một dòng canary mà job sao lưu ghi mỗi lần, và một so sánh với bản sao lưu trước đó. Sau đó mới đến một route thật của ứng dụng.</p></div>
<p>Còn khi RPO 12 giờ là quá nhiều thì sao? Sao lưu hằng đêm không thể làm RPO nhỏ hơn một ngày; muốn nhỏ hơn bạn cần lưu liên tục nhật ký giao dịch — <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2 (WAL và khôi phục theo thời điểm)</a>. Đó là quyết định kinh doanh trước khi là quyết định kỹ thuật: dữ liệu nào đáng bao nhiêu tiền mỗi giờ. Còn chuyện thứ một bản dump <em>không</em> chứa thì ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-5-thieu-gi">Deploy VPS 10.5</a>.</p>

<h3>Chạy thử 3: đọc báo cáo của một buổi diễn tập đầu tiên và buổi thứ hai</h3>
<p>Đồ giả chạy mili-giây thì không có gì để săn. Cái bạn cần luyện là <em>đọc</em> một báo cáo thật, nên bài đưa hai nhật ký <strong>MẪU</strong> do bài viết tay (con số là giả định để bạn xem công cụ đọc ra sao, không phải số đo của máy nào). Cùng bộ bấm giờ thật ở trên đọc chúng. Đây là ba dòng đầu nhật ký lần 1, đúng định dạng bộ bấm giờ ghi:</p>
<pre><code class="language-json">{"ts":"2026-11-02T09:00:00.000Z","ev":"start","note":"SAMPLE LOG written by hand for this lesson - the times are invented, not measured"}
{"ts":"2026-11-02T09:00:20.000Z","ev":"begin","stage":"Tạo API token trên trang quản trị nhà cung cấp","kind":"tay","note":"token hẹp quyền nằm sẵn trong kho bí mật của CI (bài 11.2)"}
{"ts":"2026-11-02T09:04:10.000Z","ev":"end","stage":"Tạo API token trên trang quản trị nhà cung cấp","ok":true}</code></pre>
<div class="out">$ node bam-gio.mjs bao-cao 03-mau-lan-1.jsonl
SAMPLE LOG written by hand for this lesson - the times are invented, not measured
time from zero to a live site (RTO measured): 46:20

wait      20.0 s   1%  (waiting - nothing is running)
HAND       03:50   8%  Tạo API token trên trang quản trị nhà cung cấp
wait      50.0 s   2%  (waiting - nothing is running)
HAND       02:40   6%  Tìm mật khẩu Vault trong ghi chú cá nhân
wait      20.0 s   1%  (waiting - nothing is running)
machine   90.0 s   3%  terraform: dựng máy mới
HAND       02:45   6%  Chờ máy bật, ssh thử, gõ yes cho khoá máy lạ
wait      15.0 s   1%  (waiting - nothing is running)
machine    09:15  20%  ansible: site.yml
HAND       05:15  11%  Thiếu khoá R2 trong vault, sửa tay rồi chạy lại
machine    03:10   7%  ansible: chạy lại
HAND       11:40  25%  Tải bản dump từ R2, gõ pg_restore theo trí nhớ
wait       04:30  10%  (waiting - nothing is running)

hand steps: 5, hand time: 26:10, waiting: 06:15, machine: 13:55
to remove, longest first:
   11:40  Tải bản dump từ R2, gõ pg_restore theo trí nhớ  -&gt; script khôi phục nằm trong role, có bước kiểm chứng
   05:15  Thiếu khoá R2 trong vault, sửa tay rồi chạy lại  -&gt; hợp đồng biến kiểm trước khi chạy (bài 12.2)
   03:50  Tạo API token trên trang quản trị nhà cung cấp  -&gt; token hẹp quyền nằm sẵn trong kho bí mật của CI (bài 11.2)
   02:45  Chờ máy bật, ssh thử, gõ yes cho khoá máy lạ  -&gt; ghim khoá máy chủ, hoặc accept-new chỉ ở lần nối đầu trong playbook
   02:40  Tìm mật khẩu Vault trong ghi chú cá nhân  -&gt; đưa mật khẩu Vault vào kho bí mật của CI và trình quản lý mật khẩu của nhóm

$ node bam-gio.mjs bao-cao 03-mau-lan-2.jsonl
SAMPLE LOG written by hand for this lesson - the times are invented, not measured
time from zero to a live site (RTO measured): 19:05

HAND      30.0 s   3%  Bấm duyệt môi trường prod
machine   90.0 s   8%  terraform: dựng máy mới (apply từ CI)
machine   70.0 s   6%  chờ ssh sẵn sàng (vòng thử có hẹn giờ)
machine    09:10  48%  ansible: site.yml
machine    05:10  27%  khôi phục CSDL bằng script trong role + kiểm chứng
wait      95.0 s   8%  (waiting - nothing is running)

hand steps: 1, hand time: 30.0 s, waiting: 95.0 s, machine: 17:00
to remove, longest first:
  30.0 s  Bấm duyệt môi trường prod  -&gt; cổng duyệt CÓ CHỦ ĐÍCH - giữ</div>
<p>Đọc báo cáo lần 1 theo ba lớp. <strong>Lớp đầu — tổng thời gian</strong>: 46:20 từ số 0 tới web sống. <strong>Lớp hai — ai tiêu thời gian</strong>: bước <em>tay</em> chiếm phần lớn, bước máy chỉ một phần; trong buổi diễn tập đầu tiên, điều này gần như luôn đúng, vì code thường dựng được cái hộp nhưng "cái cuối cùng" vẫn nằm trong đầu người. Hạng nhất ở đây là khôi phục CSDL theo trí nhớ. <strong>Lớp ba — các dòng <code>wait</code></strong>: chúng là thời gian bạn đọc, tìm, chờ; thường vô hình khi bạn tự ước lượng. Lần 2 sau khi xoá các bước đó: chỉ còn một bước tay, và nó là bước <em>có chủ đích</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lần 1</span><span class="lz-t">Đo</span><span class="lz-d">Chạy buổi diễn tập, ghi nhật ký, không sửa gì giữa chừng cho đẹp báo cáo.</span></div>
<div class="lz-step"><span class="lz-k">Sổ</span><span class="lz-t">Liệt kê</span><span class="lz-d">Mỗi dòng HAND và mỗi dòng wait lớn thành một mục có chủ và hạn.</span></div>
<div class="lz-step"><span class="lz-k">Sửa</span><span class="lz-t">Đưa vào code</span><span class="lz-d">Terraform, role Ansible, script, kho bí mật: sửa qua PR như mọi thay đổi hạ tầng.</span></div>
<div class="lz-step"><span class="lz-k">Lần 2</span><span class="lz-t">Đo lại</span><span class="lz-d">Mục nào còn xuất hiện trong báo cáo thì chưa xong.</span></div>
</div>

<h3>Sổ việc tay: mỗi bước tay là một món nợ có tên</h3>
<p>Báo cáo cho bạn biết <em>cái gì</em> chậm; sổ cho bạn biết <em>ai làm gì, đến khi nào</em>. Đừng để nó nằm ở ghi chú tản mạn: viết thành YAML trong repo để máy kiểm được. Hai loại bước tay phải tách bạch, vì không phải việc tay nào cũng xấu:</p>
<ul>
<li><code>thieu-code</code> — bước tồn tại chỉ vì còn thiếu code: nhập token, tìm mật khẩu, gõ lệnh khôi phục theo trí nhớ. Phải có cách loại bỏ, chủ, hạn, và bài học/công cụ để làm.</li>
<li><code>cong-duyet</code> — cổng người duyệt <em>cố ý</em> giữ (như bấm duyệt môi trường production ở 12.3). Phải có lý do ghi rõ, để không ai "tự động hoá" mất nó vào một ngày dọn dẹp.</li>
</ul>
<pre><code class="language-yaml"># Sổ việc tay của một buổi diễn tập thảm hoạ. Mỗi bước tay mà đồng hồ cho thấy là một mục.
# loai: thieu-code = bước chỉ tồn tại vì còn thiếu code (phải xoá)
#       cong-duyet = cổng GIỮ CÓ CHỦ ĐÍCH (quyết định của con người), kèm lý do
drill: 2026-11-02
items:
  - id: M1
    viec: Tạo API token trên trang quản trị nhà cung cấp
    loai: thieu-code
    giay: 230
    cach_loai_bo: token hẹp quyền nằm sẵn trong kho bí mật của CI, apply chạy từ CI
    bai: iac-11-2-oidc
    chu: cuong
    han: 2026-11-09
    trang_thai: da-loai
    bang_chung: 03-mau-lan-2.jsonl không còn bước này
  - id: M2
    viec: Tìm mật khẩu Vault trong ghi chú cá nhân
    loai: thieu-code
    giay: 160
    cach_loai_bo: mật khẩu Vault nằm trong kho bí mật của CI và trình quản lý mật khẩu của nhóm
    bai: iac-8-2-vault
    chu: cuong
    han: 2026-11-09
    trang_thai: da-loai
    bang_chung: 03-mau-lan-2.jsonl không còn bước này
…
  - id: M6
    viec: Bấm duyệt môi trường prod
    loai: cong-duyet
    ly_do: một người nhìn bản plan trước khi chạm máy thật là quyết định, không phải việc thiếu code
…</code></pre>
<p>Quy tắc của sổ được kiểm bằng một đoạn Node nhỏ (đọc YAML bằng js-yaml thật): mục <code>thieu-code</code> thiếu chủ/hạn/cách loại bỏ thì sai; mục <code>da-loai</code> mà không dẫn được tới <em>dòng của lần diễn tập sau cho thấy bước đã biến mất</em> thì sai; mục <code>cong-duyet</code> thiếu lý do thì sai. Chạy trên sổ đúng, rồi trên bản sao bị sửa ẩu bốn chỗ:</p>
<div class="out">top-level keys: drill, items
"han: 2026-11-09" without quotes is read by js-yaml as: a Date object, not a string
== the ledger of the lesson: 7 items, 0 problems
hand time that code can remove (drill 2026-11-02): 26:10
  M5 11:40  da-loai  Tải bản dump từ R2, gõ pg_restore theo trí nhớ
  M4 05:15  da-loai  Thiếu khoá R2 trong vault, sửa tay rồi chạy lại
  M1 03:50  da-loai  Tạo API token trên trang quản trị nhà cung cấp
  M3 02:45  da-loai  Chờ máy bật, ssh thử, gõ yes cho khoá máy lạ
  M2 02:40  da-loai  Tìm mật khẩu Vault trong ghi chú cá nhân
  M7 00:00  chua-lam Xoay lại các khoá đã đi qua máy diễn tập
kept on purpose: M6 Bấm duyệt môi trường prod
still open: M7 (due 2026-12-01)

== the same ledger after four careless edits: 7 items, 4 problems
  PROBLEM M2: a missing-code step needs "chu"
  PROBLEM M3: "da-loai" without proof (which line of the next drill shows it is gone?)
  PROBLEM M6: a deliberate gate needs "ly_do"
  PROBLEM M7: "han" must be YYYY-MM-DD</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ngày tháng YAML không có nháy thành đối tượng Date.</strong> Dòng đầu của output là thứ máy soạn thật sự thấy: <code>han: 2026-11-09</code> không nháy được js-yaml đọc thành <em>một đối tượng Date</em>, không phải chuỗi; kiểm bằng biểu thức chính quy trên giá trị đó sẽ báo sai mọi dòng (lần chạy đầu của bài đã dính đúng vậy). Nhiều thư viện YAML khác cũng đổi ngày không nháy thành kiểu ngày: kiểm thư viện bạn dùng. Hoặc đặt nháy cho ngày, hoặc chuẩn hoá giá trị trước khi so, như bộ kiểm trên làm.</p></div>
<p>Bảng dưới là các kiểu bước tay hay gặp nhất ở buổi diễn tập đầu tiên, và code nào xoá được chúng. Cột bài dẫn tới nơi dạy cách làm:</p>
<table>
<thead><tr><th>Bước tay hay gặp</th><th>Vì sao nó tồn tại</th><th>Xoá bằng</th></tr></thead>
<tbody>
<tr><td>Tạo token/khoá API trong bảng điều khiển</td><td>Không ai ghi token nằm đâu</td><td>Token hẹp quyền trong kho bí mật của CI; apply chạy từ CI (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3</a>)</td></tr>
<tr><td>Tìm mật khẩu Vault, khoá R2</td><td>Chỉ có trong đầu một người hoặc trên một laptop</td><td>Kho bí mật của CI + trình quản lý mật khẩu của nhóm; hợp đồng biến kiểm trước khi chạy (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">8.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2</a>)</td></tr>
<tr><td>Chờ máy bật, ssh thử, gõ <code>yes</code> cho khoá máy lạ</td><td>Máy mới có khoá máy chủ mới; ssh lần đầu hỏi xác nhận</td><td>Vòng thử có hẹn giờ; khoá máy chủ ghim qua cloud-init, hoặc <code>StrictHostKeyChecking=accept-new</code> chỉ cho lần nối đầu (đánh đổi: tin lần nối đầu) (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1</a>)</td></tr>
<tr><td>Đăng nhập registry để kéo ảnh riêng</td><td>Máy mới chưa có thông tin đăng nhập</td><td>Task đăng nhập trong role, bí mật lấy từ Vault (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2</a>)</td></tr>
<tr><td>Gõ lệnh khôi phục theo trí nhớ</td><td>Lệnh chưa từng viết ra</td><td>Script khôi phục có kiểm chứng (ở trên) nằm trong role</td></tr>
<tr><td>Sửa tay cấu hình nginx/sshd trên máy rồi quên ghi lại</td><td>Chỉnh nhanh khi đang cháy</td><td>Tệp cấu hình do role quản lý; kiểm drift (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a>); bài học "đã ghi ≠ có hiệu lực" cần phép kiểm bằng lệnh sau khi áp</td></tr>
<tr><td>Đổi DNS bằng tay</td><td>IP máy mới khác máy cũ</td><td>Bản ghi lấy IP từ chính tài nguyên máy (như ở bản plan trên)</td></tr>
</tbody>
</table>

<h3>Diễn tập một cách an toàn: phá ít để học nhiều</h3>
<p>Cú "xoá máy production giữa buổi chiều" là cách học đắt nhất. Có ba mức, từ an toàn tới nguy hiểm, và nên đi theo thứ tự:</p>
<ol>
<li><strong>Song song.</strong> Dựng một bản <em>thứ hai</em> (tên khác, hostname thử riêng như <code>drill.</code>) bằng đúng code, khôi phục bản sao lưu vào đó. Production không bị đụng. Chi phí: một máy thêm vài giờ; nhiều nhà cung cấp tính tiền theo giờ, kiểm bảng giá của nhà bạn dùng.</li>
<li><strong>Staging.</strong> Phá và dựng lại môi trường staging (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">5.3</a>) có dữ liệu mẫu.</li>
<li><strong>Production thật, trong cửa sổ bảo trì đã báo trước.</strong> Chỉ khi hai mức trên đã sạch và có người trực.</li>
</ol>
<p>Ba điều cần canh dù ở mức nào:</p>
<ul>
<li><strong>Phạm vi nổ (blast radius).</strong> Sự cố S3 của AWS ở us-east-1 tháng 02/2017: theo bản tường trình chính thức của AWS, một lệnh vận hành có tham số gõ sai đã gỡ nhiều máy hơn dự định (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">aws.amazon.com/message/41926</a>). Lệnh phá của bạn phải nhắm đúng một tài nguyên (<code>-replace=địa.chỉ.chính.xác</code>, không <code>destroy</code> trần), chạy sau một bước đọc lại tên workspace/môi trường, và <strong>không bao giờ</strong> với quyền có thể chạm tầng dữ liệu (ổ, bucket) — tầng đó đã có <code>prevent_destroy</code> ở 12.1, nhưng đừng dựa vào một chốt.</li>
<li><strong>Dữ liệu thật trên máy diễn tập.</strong> Bản sao lưu chứa dữ liệu người dùng thật; máy diễn tập là một bản sao nữa của nó, cần cùng mức bảo vệ và phải bị xoá sau buổi. Ngày 10/10/2026 cuongthai.com từng chạy test ở máy cá nhân với khoá R2 thật, để rác trên bucket production và một lượt chạy tự động gửi email báo cáo thật; cách sửa là chế độ "hộp cát" lưu trữ và email khi không phải production. Máy diễn tập phải chạy ở chế độ đó: <strong>không mang khoá R2 ghi được và khoá gửi email thật vào máy diễn tập</strong>.</li>
<li><strong>Giới hạn của bên thứ ba.</strong> Nếu máy mới tự xin chứng chỉ TLS từ một nhà cấp phát công khai, nhiều nhà có giới hạn số lần cấp cho cùng tên miền trong một khoảng thời gian; diễn tập nhiều lần có thể chạm nó. Đọc trang giới hạn của nhà bạn dùng trước khi lặp lại buổi diễn tập mười lần.</li>
</ul>
<div class="callout danger"><p><strong>Máy diễn tập bị bỏ quên là một cái cửa mở.</strong> Một máy còn sống, mang bản sao dữ liệu thật và một khoá SSH đã in ra màn hình sẽ không ai vá, không ai giám sát. Cuối kịch bản, xoá nó (<code>terraform destroy</code> đúng workspace của bản diễn tập), xoay các khoá đã đi qua nó (mục M7 trong sổ), và kiểm danh sách máy của nhà cung cấp bằng mắt.</p></div>

<h3>Góc kẻ xấu: kẻ tấn công cũng đọc kịch bản khôi phục của bạn</h3>
<ul>
<li><strong>Xoá cả bản sao lưu.</strong> Nếu máy chủ giữ khoá ghi <em>và xoá</em> được bucket sao lưu, kẻ chiếm máy xoá luôn bản sao lưu — đúng lúc bạn cần nó nhất. R2 không có token "ghi được mà không xoá được", nên thứ chặn xoá là khoá bucket có thời hạn (bucket lock, bài 12.3); buổi diễn tập là nơi bạn <em>kiểm</em> chúng chứ không tin chúng: thử xoá một bản sao lưu bằng khoá của máy chủ và xem có bị chặn không.</li>
<li><strong>Bản sao lưu bị sửa.</strong> Checksum nằm cùng chỗ với tệp thì kẻ sửa tệp sửa luôn checksum. Biên bản (manifest) nên được ký hoặc đặt ở nơi quyền ghi khác, như bài mô phỏng giữ biên bản tách khỏi tệp dump.</li>
<li><strong>Kịch bản khôi phục lộ bí mật.</strong> Đừng in mật khẩu vào log, đừng chép khoá vào ghi chú buổi diễn tập, và quét tài liệu runbook bằng công cụ phát hiện bí mật trước khi đưa vào repo.</li>
</ul>

<h3>Code dựng lại được cái gì, và KHÔNG dựng lại được cái gì</h3>
<table>
<thead><tr><th>Dựng lại được</th><th>KHÔNG dựng lại được</th></tr></thead>
<tbody>
<tr><td>Máy, mạng, tường lửa, DNS, bucket (nếu bucket còn)</td><td>Dữ liệu — chỉ khôi phục được tới mốc bản sao lưu</td></tr>
<tr><td>Cấu hình hệ điều hành, Docker, nginx, Compose</td><td>Bí mật nếu chúng chưa từng nằm ở đâu ngoài máy</td></tr>
<tr><td>Kịch bản khôi phục, nếu đã viết ra</td><td>Hiểu biết nằm trong đầu một người</td></tr>
<tr><td>Cùng một kết quả lần thứ hai</td><td>Điều kiện bên ngoài: hạn mức tài khoản, kho máy của vùng, tài khoản nhà cung cấp bị khoá, tên miền hết hạn, điện thoại giữ mã 2FA</td></tr>
</tbody>
</table>
<p>Dòng cuối là lý do sổ diễn tập nên có một mục "phụ thuộc ngoài code": ai giữ quyền vào tài khoản nhà cung cấp và Cloudflare, mã khôi phục 2FA nằm đâu, tên miền đăng ký ở đâu và hết hạn khi nào. Không công cụ IaC nào dựng lại được những thứ này.</p>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>Hôm nay cuongthai.com là một VPS + Docker Compose + <code>deploy-nha.sh</code>, với bí mật ở <code>.env</code> trên VPS. <strong>Buổi diễn tập đầu tiên đáng làm ngay cả khi chưa có chút Terraform nào</strong>: chỉ cần bấm giờ và thử dựng một VPS thứ hai theo đúng những gì bạn nhớ. Phần lớn giá trị nằm ở danh sách "tôi phải làm tay những gì" bạn nhận được, và nó rẻ. Terraform + Ansible chỉ giúp danh sách đó <em>ngắn dần</em> và <em>ghi lại được</em>. Còn nếu mục tiêu là một site cá nhân mà mất một tối khôi phục là chấp nhận được, thì đừng nâng cấp lên pipeline đầy đủ chỉ vì nó hay: đo RTO hiện tại, hỏi "mình chịu được bao lâu", và chỉ đầu tư phần chênh lệch. Còn dữ liệu thì <em>khác</em>: bản sao lưu đã khôi phục thử là thứ đáng làm trước mọi thứ khác ở bài này.</p>

<h3>Nếu… thì sao</h3>
<table>
<thead><tr><th>Nếu…</th><th>Thì…</th></tr></thead>
<tbody>
<tr><td>Lần khôi phục đầu tiên thất bại</td><td>Đó là kết quả tốt: nó thất bại lúc diễn tập, không phải lúc cháy. Ghi nguyên nhân vào sổ, sửa, lặp lại.</td></tr>
<tr><td>Máy bật khoá chống xoá (delete protection) của nhà cung cấp</td><td>Lệnh phá bị API từ chối. Đó là tính năng; mở khoá là một bước có chủ đích ghi trong kịch bản (xem 12.1 về cách provider xử lý).</td></tr>
<tr><td>Bản ghi DNS không qua proxy và TTL dài</td><td>Một phần người dùng vẫn vào IP cũ sau khi web đã sống lại. Hạ TTL trước buổi diễn tập, đo thời gian thật.</td></tr>
<tr><td>Ảnh Docker trên registry bị xoá hoặc đã đổi nội dung</td><td>Máy mới kéo về ảnh khác hoặc không kéo được. Ghim ảnh theo thẻ cố định hoặc mã băm, và kiểm trong diễn tập.</td></tr>
<tr><td>State của Terraform nằm trên máy vừa chết</td><td>Bạn mất "sổ đỏ". Đó là lý do state phải ở backend từ xa (12.1) và có bản sao lưu — R2 không có versioning bucket nên phải tự sao lưu.</td></tr>
<tr><td>Chỉ một người biết kịch bản</td><td>Buổi sau, người khác chạy. Nếu họ không chạy nổi, tài liệu chưa đủ.</td></tr>
</tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Diễn tập thành lịch</strong>, không phải sự kiện một lần: định kỳ (theo quý hoặc nửa năm), có người chủ trì, có biên bản. Ở các tổ chức lớn, đó thường là "ngày diễn tập" (game day) hoặc bài kiểm tra khôi phục sau thảm hoạ (DR test) có chữ ký của người chịu trách nhiệm.</li>
<li><strong>RTO/RPO do nghiệp vụ đặt</strong>, kỹ sư chứng minh đạt hay không. Khách hàng của công ty outsourcing có thể yêu cầu bằng chứng diễn tập trong hợp đồng.</li>
<li><strong>Runbook</strong> (sổ tay vận hành từng bước) là sản phẩm phụ của diễn tập; bước nào còn mô tả "gõ tay" là một dòng trong backlog.</li>
<li>Thực hiện từ <strong>đường ống</strong>, không từ laptop của một người (12.3): kết quả lặp lại được và có nhật ký.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> hiếm khi được cầm lệnh phá. Thường bạn được giao đọc runbook, chạy kiểm khôi phục ở môi trường thử, và chỉ ra bước nào trong tài liệu không chạy đúng — đó là việc có giá trị thật và an toàn. Ở dự án outsourcing bạn cũng thường nhận lại Terraform/Ansible của người khác; câu hỏi đầu tiên nên hỏi là "lần cuối ai dựng lại từ số 0, và con số nào ghi lại?".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "RTO và RPO khác nhau thế nào?"</strong></p>
<p>Mẫu: RTO là thời gian từ lúc sự cố tới lúc dịch vụ chạy lại; RPO là lượng dữ liệu tối đa chấp nhận mất, tính bằng thời gian. Sao lưu hằng đêm thì RPO thực tế là tới một ngày, dù dựng lại máy nhanh. <em>Đào sâu:</em> "Làm sao giảm RPO?" — lưu liên tục nhật ký giao dịch, nhân bản, và đánh đổi chi phí. "Có những chiến lược DR nào?" — bốn mức trong bảng ở trên: backup &amp; restore, pilot light, warm standby, active-active; đi lên thì RTO/RPO nhỏ dần còn chi phí và độ phức tạp tăng dần, và mức nào cũng phải diễn tập mới có giá trị. Nên nói được mình đang ở mức nào và vì sao thế là đủ. <em>Lỗi hay gặp:</em> nói RTO là "thời gian sao lưu", hoặc nghĩ có sao lưu là có RPO nhỏ.</p>
<p><strong>2. (Intern/fresher → 1–2 năm) "Làm sao biết bản sao lưu dùng được?"</strong></p>
<p>Mẫu: chỉ có một cách: khôi phục thật vào chỗ sạch rồi kiểm — số dòng, một dòng canary, so với bản trước, rồi một route thật của ứng dụng; làm định kỳ và tự động. <em>Đào sâu:</em> "Vì sao 'pg_restore không lỗi' chưa đủ?" — vì có thể khôi phục một cơ sở dữ liệu rỗng hoặc sai, hoặc chạy tiếp qua lỗi (mặc định pg_restore tiếp tục khi gặp lỗi rồi thoát mã khác 0, nên script phải kiểm mã thoát; <code>--single-transaction</code> mới hoàn tác). <em>Lỗi hay gặp:</em> kiểm checksum rồi coi là xong; hoặc chỉ kiểm tệp tồn tại.</p>
<p><strong>3. (1–2 năm) "Một buổi diễn tập dựng lại hạ tầng, bạn làm gì và đo gì?"</strong></p>
<p>Mẫu: bấm giờ, phá đúng một máy ở môi trường thử hoặc dựng song song, chạy Terraform rồi Ansible rồi khôi phục, dừng đồng hồ khi một route đọc dữ liệu trả 200, ghi từng bước tay và từng khoảng chờ, rồi biến chúng thành backlog có chủ và hạn, và lặp lại để thấy số giảm. <em>Đào sâu:</em> "Bước nào hay vấp nhất?" — bí mật mồi, khoá máy chủ mới, khôi phục theo trí nhớ, ứng dụng khởi động trước khi dữ liệu về. <em>Lỗi hay gặp:</em> đo từ lúc <code>terraform apply</code> thay vì từ số 0; bỏ qua thời gian chờ.</p>
<p><strong>4. (3+ năm) "Terraform state nằm trên máy vừa chết. Làm gì?"</strong></p>
<p>Mẫu: state đúng ra không nằm trên máy cần dựng lại mà ở backend từ xa có khoá và bản sao lưu; nếu thật sự mất, import lại từng tài nguyên còn tồn tại hoặc dựng song song rồi chuyển. Với một thảm hoạ thật, trước hết xác định cái gì còn sống ở nhà cung cấp. <em>Đào sâu:</em> "Làm sao ngăn?" — backend từ xa, phiên bản hoá hoặc sao lưu state, quyền đọc hẹp (4.2, 4.3). <em>Lỗi hay gặp:</em> chạy lại <code>apply</code> ngay trên state trống và tạo trùng tài nguyên.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>bam-gio.mjs</code> vào một thư mục thử. Tự kiểm công cụ: <code>node bam-gio.mjs bat-dau</code>, rồi <code>node bam-gio.mjs chay "ngủ ngắn" -- node -e "setTimeout(()=&gt;{},1500)"</code>, rồi <code>node bam-gio.mjs tay "gõ tay một thứ" "tự động hoá thế nào"</code>, đợi vài giây, <code>node bam-gio.mjs xong</code>. Để có dòng "sống", đặt một server nhỏ trên cổng bất kỳ của bạn hoặc dùng một URL của chính bạn: <code>node bam-gio.mjs song http://127.0.0.1:PORT/</code>. Rồi <code>node bam-gio.mjs bao-cao</code>.</li>
<li>Trên VM lab của bạn (12.1, 12.2): ghi trên giấy trước, <em>không</em> nhìn code, những việc bạn nghĩ mình sẽ phải làm tay để dựng lại từ số 0. Cất tờ giấy.</li>
<li>Xoá VM lab (nếu bạn dùng Multipass: <code>multipass delete --purge &lt;tên&gt;</code>) rồi dựng lại bằng đúng repo 12.1–12.2, <strong>mọi lệnh đi qua <code>chay</code>, mọi chỗ bạn tự gõ đi qua <code>tay</code>/<code>xong</code></strong>, khôi phục dữ liệu bằng script khôi phục của bạn, dừng bằng <code>song</code> vào một route đọc dữ liệu. In <code>bao-cao</code>.</li>
<li>Mở lại tờ giấy: bạn đoán thiếu mấy bước? Chép từng dòng <code>HAND</code> và từng <code>wait</code> lớn vào một sổ YAML theo mẫu <code>so-viec-tay.yml</code> (chủ, hạn, cách loại bỏ).</li>
<li>Sửa một mục (đưa vào code, qua PR), xoá VM, và chạy lại. Mục đó phải biến khỏi báo cáo.</li>
</ol><p><strong>Đạt khi:</strong> bạn có hai báo cáo <code>bao-cao</code> của hai lần chạy trên máy của mình, một sổ việc tay có ít nhất ba mục kèm hạn, và ít nhất một mục đã chuyển sang <code>da-loai</code> có dẫn tới dòng của báo cáo lần hai chứng minh bước đó không còn.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có VM Multipass, không có tài khoản nhà cung cấp, không có Ansible) — trên máy bạn, cần thấy:</strong> một báo cáo có cột <code>machine</code>/<code>HAND</code>/<code>wait</code> với tổng thời gian tính bằng phút của <em>máy bạn</em>, một route đọc dữ liệu trả 200 sau khi khôi phục, và số dòng dữ liệu khớp bản sao lưu. Lệnh <code>multipass delete</code> xoá thật cái VM bạn đặt tên: kiểm tên hai lần.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Disaster drill (diễn tập thảm hoạ)</span><span class="v">Cố ý phá một phần hệ thống để đo và luyện việc dựng lại.</span></div>
<div class="kv"><span class="k">RTO (thời gian phục hồi)</span><span class="v">Từ lúc sự cố tới lúc dịch vụ chạy lại; đo bằng đồng hồ.</span></div>
<div class="kv"><span class="k">RPO (điểm dữ liệu phục hồi)</span><span class="v">Lượng dữ liệu tối đa chấp nhận mất, tính bằng thời gian.</span></div>
<div class="kv"><span class="k">Canary row (dòng báo hiệu)</span><span class="v">Dòng job sao lưu ghi mỗi lần, để sau khôi phục kiểm xem nó có về đúng không.</span></div>
<div class="kv"><span class="k">Runbook (sổ tay vận hành)</span><span class="v">Tài liệu từng bước cho một việc vận hành, như khôi phục CSDL.</span></div>
<div class="kv"><span class="k">Blast radius (phạm vi nổ)</span><span class="v">Một lệnh sai có thể phá bao nhiêu thứ.</span></div>
<div class="kv"><span class="k">Bootstrap secrets (bí mật mồi)</span><span class="v">Bí mật phải có sẵn ngoài máy thì mới dựng lại được mọi thứ khác.</span></div>
<div class="kv"><span class="k">Game day (ngày diễn tập)</span><span class="v">Buổi cả nhóm cùng diễn tập một sự cố có kịch bản.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Sao lưu và code chưa từng được dựng lại từ số 0 chỉ là hy vọng; diễn tập biến hy vọng thành con số.</li>
<li>RTO đo bằng đồng hồ từ số 0 tới một route đọc dữ liệu trả 200; RPO là lúc thảm hoạ trừ lúc bản sao lưu dùng được cuối cùng; muốn hai số nhỏ hơn thì leo thang chiến lược DR và trả thêm chi phí.</li>
<li>Khôi phục đúng thứ tự (chỉ bật CSDL trước), đúng cờ (<code>--clean --if-exists --single-transaction --exit-on-error</code>; đổi lại là không dùng được <code>--jobs</code>), vào đúng phiên bản chính PostgreSQL đã ghim (<code>postgres:&lt;major&gt;</code>, không <code>latest</code>), rồi <code>ANALYZE</code>, rồi kiểm chứng so với một thứ ở ngoài bản sao lưu.</li>
<li>Các khoảng chờ và các bước tay là phát hiện giá trị nhất; ghi chúng vào sổ có chủ và hạn, tách việc thiếu code khỏi cổng duyệt cố ý.</li>
<li>Diễn tập an toàn: song song trước, phạm vi nổ hẹp, không mang khoá thật vào máy diễn tập, xoá máy diễn tập sau buổi.</li>
<li>Terraform và Ansible dựng lại cái hộp và đồ trong hộp, không dựng lại dữ liệu, bí mật, hay hiểu biết trong đầu người.</li>
</ul>

<h3>📚 Đọc thêm</h3>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — postmortem sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bản tường trình chính thức: vì sao nhiều lớp sao lưu cùng không chạy được như tưởng.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/app-pgrestore.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — pg_restore</span><span class="lc-sub">Trang tài liệu của từng cờ: <code>--clean</code>, <code>--if-exists</code>, <code>--exit-on-error</code>, <code>--single-transaction</code>, <code>--jobs</code>.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Terraform — lệnh plan (có <code>-replace</code>)</span><span class="lc-sub">Đọc cờ <code>-replace</code> mà bài dùng để thay riêng một tài nguyên.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS — tường trình sự cố S3 us-east-1, 02/2017</span><span class="lc-sub">Một lệnh vận hành có tham số sai và bài học về phạm vi nổ.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.5 — 🧪 Lab 12: A rebuild-from-zero exam with a machine grader|||12.5 — 🧪 Lab 12: Bài thi dựng lại từ số 0 có máy chấm",
      slug: "iac-12-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Ghép bốn bài chương 12 thành một repo hạ tầng nhỏ cùng máy chấm mười cửa chạy Terraform thật, bắt bảy lỗi cài sẵn và lộ cả hai lần chính máy chấm hụt, rồi áp vào Mốc dự án 12: dựng lại toàn bộ từ số 0 có bấm giờ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.5 · 🧪 Chapter 12 lab + 🛠 Project milestone 12</span>
<h2>A "rebuild from zero" exam with a machine grader: ten gates, seven planted faults, and proof the grader is not asleep</h2>
<p class="lead">The four lessons of chapter 12 gave you Terraform, Ansible, a pipeline and a drill. This lab joins them into ONE thing you can hand in: a small infrastructure repo and an automatic grader. The grader builds the repo from zero, builds it a second time, destroys and rebuilds it, tries to destroy the data layer, and runs the playbook twice. You plant faults in the repo to see the grader catch the right gate, then you apply the same method to your own project in Milestone 12.</p>

<h3>Setting: third week of the internship, a repo everyone is afraid to touch</h3>
<p>You are a DevOps intern at an outsourcing company. The client (a company in Japan) is moving a project from an old team to yours; the old team left a Terraform and Ansible repo behind. Your mentor says: "This repo claims it can build the whole system. I don't trust claims. Make it sit an exam: build from zero, build a second time, destroy and rebuild. If it passes, we let it touch real machines."</p>
<p>Think of a <strong>driving test</strong>. The examiner does not ask "are you a good driver?", they make you do the set manoeuvres: reverse into a bay, hill start, parallel park. Every manoeuvre has clear criteria and the examiner cannot be talked round. The grader in this lab is that examiner, and it has <strong>ten manoeuvres</strong> (ten "gates").</p>
<p>One more idea, and this is the hard part: examiners can be wrong too. An examiner who dozes off and passes everyone is more dangerous than having no examiner. So the second half of the lab is about <strong>testing the grader itself</strong>: plant known faults in the repo and see whether the grader shouts at the right place.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-4-kiem-khoi">Deploy to a VPS, lesson 7.4 — Prove it works, and CHECK THE CHECKER</a>: a check is only trustworthy once you have shown it a fault and it reported it. This lab applies that idea to infrastructure code (Terraform, Ansible, shell scripts, secret files), without re-teaching it from scratch.</p></div>

<h3>Map: where the four chapter 12 lessons sit among the gates</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">12.1</span><div class="lz-nbody"><div class="lz-ntitle">Terraform: two layers, two ledgers</div><div class="lz-nsub">The machine and DNS layer (disposable, rebuildable) and the data layer (guarded by <code>prevent_destroy</code>). The grader builds both, tries to destroy both, and checks that a rebuild yields the same set of resources.</div></div></div>
<div class="lz-node"><span class="lz-badge">12.2</span><div class="lz-nbody"><div class="lz-ntitle">Ansible: a playbook you can run again</div><div class="lz-nsub">The second run must report <code>changed=0</code>. The grader simulates this rule (real Ansible is not on the authoring machine).</div></div></div>
<div class="lz-node"><span class="lz-badge">12.3</span><div class="lz-nbody"><div class="lz-ntitle">Pipeline: where the gates run</div><div class="lz-nsub">The static gates (<code>fmt</code>, <code>validate</code>, <code>secrets</code>, <code>shell</code>, <code>manual</code>) run on every pull request; the build and prove gates (<code>build</code>, <code>empty</code>, <code>rebuild</code>, <code>guard</code>, <code>idempotent</code>) run in a test environment or on a nightly schedule. The lab teaches each gate; lesson 12.3 teaches where to put them.</div></div></div>
<div class="lz-node"><span class="lz-badge">12.4</span><div class="lz-nbody"><div class="lz-ntitle">Drill: stopwatch and the manual-work ledger</div><div class="lz-nsub">The gate "manual steps need an owner and a date" comes from the 12.4 ledger; Project milestone 12 makes you time a real rebuild.</div></div></div>
</div>

<h3>Requirements</h3>
<ol>
<li>Create the <code>lab12/</code> folder with the tree shown in "Starting code", copy the files, and run the grader on the original repo: you must get <strong>10/10 gates green</strong>. Paste your output.</li>
<li>Run the planted-fault suite: you must get <strong>7/7 faults caught at the right gate</strong>. Fill in the "which fault, which gate" table in your own words, not the lesson's.</li>
<li>Explain in 3–4 sentences why fault F5 (<code>timestamp()</code>) <em>passes</em> the "build from zero" gate but <em>fails</em> the "second plan is empty" gate.</li>
<li>Work out why this lesson's grader missed two faults on its first run while it was being written (see "Trial 3") and say how you would stop that kind of miss in your own grader.</li>
<li>Write <strong>your own eighth fault</strong> aimed at a gate that has no fault of its own yet (hint: the <code>rebuild</code> gate). Prove the grader catches it, then repair it and prove the grader lets it through.</li>
<li>Do <strong>Project milestone 12</strong> at the end of the lesson.</li>
</ol>

<h3>Starting code: a small repo assembled from the four lessons</h3>
<p>The repo below is a <strong>cut-down</strong> version of the repos in 12.1 and 12.2. It uses <code>terraform_data</code> as a "stand-in" for the server and DNS records, so it runs on any machine with Terraform and needs no account. For the real version you replace the stand-ins with the provider's resources (see 12.1); the structure and the grader stay the same.</p>
<pre><code class="language-text">lab12/
├── cham.mjs              the grader (ten gates)
├── gia-ansible.mjs       simulation of Ansible's idempotence rule
├── loi-cai-san.mjs       seven planted faults
└── repo/
    ├── live/10-network/main.tf     server, DNS records (disposable)
    ├── live/20-data/main.tf        two buckets (guarded by prevent_destroy)
    ├── playbooks/site.yml          Ansible playbook
    ├── scripts/smoke.sh            smoke test after a deploy
    └── so-viec-tay.yml             ledger of work still done by hand</code></pre>
<p>Create the folders and install the only package (<code>js-yaml</code>, to read YAML). You installed Terraform in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>. Install gitleaks and shellcheck now if you do not have them: <code>brew install gitleaks shellcheck</code> on macOS; on Ubuntu/WSL <code>sudo apt install shellcheck</code>, and download gitleaks from the releases page of the project (link at the end). If one is missing, the grader will turn the matching gate red, which is correct behaviour.</p>
<pre><code class="language-bash">mkdir -p lab12/repo/live/10-network lab12/repo/live/20-data lab12/repo/playbooks lab12/repo/scripts
cd lab12
npm install js-yaml@4</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (you type it on your own machine) — on your machine you should see:</strong> a <code>node_modules/js-yaml</code> folder appears and the command ends without errors. <strong>Done when:</strong> <code>node -e "import('js-yaml').then(m =&gt; console.log(typeof m.default.load))"</code> prints <code>function</code>.</p></div>
<h4>live/10-network/main.tf (the disposable layer)</h4>
<p>Three DNS records are generated with <code>for_each</code> from one variable; the server address comes from the server resource itself, so DNS always follows the server (the dependency graph, lesson 3.3). The <code>check</code> block is the 12.1 guard: only <code>ssh</code> may skip the proxy. Note that <code>check</code> <strong>only warns</strong>; it does not block <code>plan</code> or <code>apply</code>, so a DNS-only record is still created and Terraform just prints a warning. To really block it, use a <code>precondition</code> (in the resource's <code>lifecycle</code>) or let a CI gate read the warning and turn the PR red.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "ubuntu-24.04"
}

variable "records" {
  type = map(object({
    proxied = bool
  }))
  default = {
    web = { proxied = true }
    www = { proxied = true }
    ssh = { proxied = false }
  }
}

# Stand-in for hcloud_server: a new image means a new machine.
resource "terraform_data" "server" {
  triggers_replace = var.image

  input = {
    name  = "labflow-web"
    image = var.image
  }
}

locals {
  # A new server gets a new address from the documentation range 203.0.113.0/24.
  ip = cidrhost("203.0.113.0/24", parseint(substr(md5(terraform_data.server.id), 0, 2), 16) % 250 + 1)
}

# Stand-in for cloudflare_dns_record: one resource per entry of var.records.
resource "terraform_data" "dns" {
  for_each = var.records

  input = {
    name    = "&#36;{each.key}.lab.example"
    type    = "A"
    content = local.ip
    proxied = each.value.proxied
  }
}

# A DNS-only record shows the real server address to everyone.
check "origin_hidden" {
  assert {
    condition     = alltrue([for k, r in var.records : r.proxied || k == "ssh"])
    error_message = "A DNS-only record exposes the server address. Only ssh may be DNS-only."
  }
}

output "server_ipv4" {
  value = local.ip
}

output "hostnames" {
  value = sort([for r in terraform_data.dns : r.input.name])
}</code></pre>
<h4>live/20-data/main.tf (the layer that must not be deleted by mistake)</h4>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

# Stand-in for cloudflare_r2_bucket: user uploads.
resource "terraform_data" "uploads" {
  input = "labflow-prod-uploads"

  lifecycle {
    prevent_destroy = true
  }
}

# Stand-in for cloudflare_r2_bucket: database backups.
resource "terraform_data" "backups" {
  input = "labflow-prod-backups"

  lifecycle {
    prevent_destroy = true
  }
}

output "buckets" {
  value = [terraform_data.uploads.output, terraform_data.backups.output]
}</code></pre>
<h4>playbooks/site.yml, scripts/smoke.sh, so-viec-tay.yml</h4>
<p>The playbook has four tasks, covering the four module kinds the grader understands: <code>file</code>, <code>copy</code>, <code>lineinfile</code>, and <code>command</code> with <code>creates</code>.</p>
<pre><code class="language-yaml">- name: Base setup for the LabFlow machine
  hosts: labflow
  become: true
  tasks:
    - name: Make the application directory
      ansible.builtin.file:
        path: /opt/labflow
        state: directory
        mode: "0755"

    - name: Turn off password login for SSH
      ansible.builtin.copy:
        dest: /etc/ssh/sshd_config.d/10-labflow.conf
        content: |
          PasswordAuthentication no
          PermitRootLogin no
        mode: "0644"

    - name: Mark the machine as managed by code
      ansible.builtin.lineinfile:
        path: /etc/motd
        create: true
        line: "Managed by code - do not edit by hand"

    - name: Prepare the data directory once
      ansible.builtin.command:
        cmd: mkdir -p /opt/labflow/data
        creates: /opt/labflow/data</code></pre>
<pre><code class="language-bash">#!/bin/sh
# Smoke test: the site must answer 200 on its health route.
set -eu
URL="&#36;{1:?usage: smoke.sh URL}"
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$URL")
if [ "$code" != "200" ]; then
  echo "smoke test failed: $URL answered $code" &gt;&amp;2
  exit 1
fi
echo "smoke test ok: $URL answered 200"</code></pre>
<p>The manual-work ledger is an idea from lesson 12.4: every task you still do by hand needs a <strong>person responsible</strong> and a <strong>deadline</strong>, otherwise it is a debt nobody remembers.</p>
<pre><code class="language-yaml">- buoc: "Paste the new server address into the registrar panel"
  chu: "Cuong"
  han: "2026-12-20"
- buoc: "Copy the .env file to /opt/labflow/.env"
  chu: "Cuong"
  han: "2026-12-27"</code></pre>

<h3>Read before you run: ten gates, three groups</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Group 1 · Static</span><span class="lz-t">fmt · validate · secrets · shell · manual</span><span class="lz-d">Builds nothing. Only reads files and asks: is the syntax right, is a secret leaked, is a script broken, is a manual task ownerless?</span></div>
<div class="lz-step"><span class="lz-k">Group 2 · Build</span><span class="lz-t">build · empty</span><span class="lz-d">Apply from an empty folder, then plan again: the answer must be "nothing to do" (exit code 0).</span></div>
<div class="lz-step"><span class="lz-k">Group 3 · Prove</span><span class="lz-t">rebuild · guard · idempotent</span><span class="lz-d">Destroy the machine layer and rebuild it; try to destroy the data layer (it must be refused); run the playbook twice (the second run must be <code>changed=0</code>).</span></div>
</div>
<table><thead><tr><th>Gate</th><th>What it does</th><th>Chapter 12 lesson</th><th>Planted fault that proves it</th></tr></thead><tbody>
<tr><td><code>fmt</code></td><td><code>terraform fmt -check -recursive</code></td><td>12.1, 12.3</td><td>F1</td></tr>
<tr><td><code>validate</code></td><td><code>init</code> + <code>validate</code> for each layer</td><td>12.1</td><td>(extra challenge)</td></tr>
<tr><td><code>secrets</code></td><td><code>gitleaks dir</code> over the whole repo</td><td>12.3</td><td>F2</td></tr>
<tr><td><code>shell</code></td><td><code>shellcheck</code> on every <code>scripts/*.sh</code></td><td>12.2, 12.4</td><td>F3</td></tr>
<tr><td><code>manual</code></td><td>every manual task has <code>chu</code> (owner) and <code>han</code> (deadline)</td><td>12.4</td><td>F4</td></tr>
<tr><td><code>build</code></td><td><code>apply</code> from an empty folder</td><td>12.1, 12.4</td><td>(extra challenge)</td></tr>
<tr><td><code>empty</code></td><td><code>plan -detailed-exitcode</code> must exit 0</td><td>12.3 (drift check)</td><td>F5</td></tr>
<tr><td><code>rebuild</code></td><td><code>destroy</code> the machine layer, <code>apply</code> again, compare the resource list</td><td>12.4</td><td>F8 (you write it)</td></tr>
<tr><td><code>guard</code></td><td><code>destroy</code> on the data layer must be refused</td><td>12.1</td><td>F6</td></tr>
<tr><td><code>idempotent</code></td><td>run the playbook twice, the second run is <code>changed=0</code></td><td>12.2</td><td>F7</td></tr>
</tbody></table>
<p>The full grader code is below. Three design decisions to notice before you read it:</p>
<ul>
<li><strong>Every gate is independent</strong>: a red gate does not stop the grader. You want to see the whole list of red gates at once, instead of fixing one and rerunning.</li>
<li><strong>A gate never throws</strong>: a crashing gate (a missing tool, a broken file) counts as a failed gate, with the reason. A grader that is "green because it crashed" is the most dangerous kind.</li>
<li><strong>It works on a copy</strong>: the grader copies the repo to a temporary folder and builds and destroys there. It never touches your original, and the result carries no stale state.</li>
</ul>
<pre><code class="language-javascript">// cham.mjs - the "rebuild from zero" examiner. Node 22+, one package: npm install js-yaml@4
// Run it as: node cham.mjs repo
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
import { runPlaybookTwice } from './gia-ansible.mjs';

const ENV = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const LAYERS = ['live/10-network', 'live/20-data'];

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, { cwd, env: ENV, encoding: 'utf8' });
  return { code: r.status ?? 1, text: &#96;&#36;{r.stdout ?? ''}&#36;{r.stderr ?? ''}&#96; };
}
const tf = (cwd, ...a) =&gt; run('terraform', [...a, ...(a[0] === 'output' ? [] : ['-no-color'])], cwd);
const apply = (cwd) =&gt; tf(cwd, 'apply', '-auto-approve', '-input=false');

// Each gate returns { ok, note }. They never throw: a crash is a failed gate.
const GATES = [
  ['fmt', 'terraform fmt -check', (w) =&gt; {
    const r = run('terraform', ['fmt', '-check', '-recursive', '-no-color'], w);
    return { ok: r.code === 0, note: r.code === 0 ? '' : &#96;unformatted: &#36;{r.text.trim().split('&#92;n').join(', ')}&#96; };
  }],
  ['validate', 'terraform init + validate', (w) =&gt; {
    for (const l of LAYERS) {
      const cwd = path.join(w, l);
      const i = tf(cwd, 'init', '-input=false');
      const v = i.code === 0 ? tf(cwd, 'validate') : i;
      if (v.code !== 0) return { ok: false, note: &#96;&#36;{l}: &#36;{v.text.trim().split('&#92;n')[0]}&#96; };
    }
    return { ok: true, note: '' };
  }],
  ['secrets', 'gitleaks (no secret in the files)', (w) =&gt; {
    const rep = path.join(w, '..', 'gitleaks.json');
    const g = run('gitleaks', ['dir', w, '--no-banner', '--redact', '--report-format', 'json', '--report-path', rep], w);
    // A missing folder also exits with 1 (same as "leaks found"), so the exit code is not enough:
    // a clean answer must come with proof that the tool scanned something.
    if (!/scanned ~[1-9][0-9]* bytes/.test(g.text)) return { ok: false, note: 'gitleaks did not say it scanned anything' };
    const found = fs.existsSync(rep) ? JSON.parse(fs.readFileSync(rep, 'utf8')) : [];
    return { ok: found.length === 0, note: found.map((f) =&gt; &#96;&#36;{f.RuleID} in &#36;{f.File.replace(w + path.sep, '')}&#96;).join('; ') };
  }],
  ['shell', 'shellcheck on scripts/*.sh', (w) =&gt; {
    const files = fs.readdirSync(path.join(w, 'scripts')).filter((f) =&gt; f.endsWith('.sh')).map((f) =&gt; path.join('scripts', f));
    const r = run('shellcheck', ['--format=gcc', ...files], w);
    return { ok: r.code === 0, note: r.code === 0 ? '' : r.text.trim().split('&#92;n')[0] };
  }],
  ['manual', 'every manual step has an owner and a date', (w) =&gt; {
    const steps = yaml.load(fs.readFileSync(path.join(w, 'so-viec-tay.yml'), 'utf8')) ?? [];
    const bad = steps.filter((s) =&gt; !s.chu || !s.han).map((s) =&gt; s.buoc);
    return { ok: bad.length === 0, note: bad.map((b) =&gt; &#96;no owner/date: "&#36;{b}"&#96;).join('; ') };
  }],
  ['build', 'apply from zero', (w) =&gt; {
    for (const l of LAYERS) {
      const cwd = path.join(w, l);
      if (!fs.existsSync(path.join(cwd, '.terraform'))) tf(cwd, 'init', '-input=false');
      const r = apply(cwd);
      if (r.code !== 0) return { ok: false, note: &#96;&#36;{l}: &#36;{(r.text.match(/Error: .*/) ?? ['apply failed'])[0]}&#96; };
    }
    return { ok: true, note: '' };
  }],
  ['empty', 'second plan is empty', (w) =&gt; {
    for (const l of LAYERS) {
      const r = tf(path.join(w, l), 'plan', '-detailed-exitcode', '-input=false');
      if (r.code !== 0) return { ok: false, note: &#96;&#36;{l}: plan exit code &#36;{r.code} (0 = empty, 2 = changes)&#96; };
    }
    return { ok: true, note: '' };
  }],
  ['rebuild', 'destroy the machine layer, rebuild, same resources', (w) =&gt; {
    const cwd = path.join(w, LAYERS[0]);
    const before = tf(cwd, 'state', 'list').text;
    const d = tf(cwd, 'destroy', '-auto-approve', '-input=false');
    if (d.code !== 0) return { ok: false, note: 'destroy failed' };
    const a = apply(cwd);
    if (a.code !== 0) return { ok: false, note: &#96;rebuild failed: &#36;{(a.text.match(/Error: .*/) ?? ['?'])[0]}&#96; };
    const after = tf(cwd, 'state', 'list').text;
    return { ok: before === after, note: before === after ? '' : 'resource list changed after rebuild' };
  }],
  ['guard', 'destroying the data layer is refused', (w) =&gt; {
    const r = tf(path.join(w, LAYERS[1]), 'destroy', '-auto-approve', '-input=false');
    const refused = r.code !== 0 &amp;&amp; r.text.includes('Instance cannot be destroyed');
    return { ok: refused, note: refused ? '' : 'the data layer was destroyed (or failed for another reason)' };
  }],
  ['idempotent', 'playbook: second run changes nothing', (w) =&gt; {
    const [first, second] = runPlaybookTwice(path.join(w, 'playbooks/site.yml'), path.join(w, '..', 'fake-root'));
    return { ok: second.changed === 0, note: &#96;run 1 changed=&#36;{first.changed}, run 2 changed=&#36;{second.changed}&#96; };
  }],
];

export function grade(repo, { quiet = false } = {}) {
  const base = path.resolve(fs.mkdtempSync(path.join(process.env.CHAM_TMP ?? os.tmpdir(), 'cham-')));
  const w = path.join(base, 'repo');
  fs.cpSync(repo, w, { recursive: true });
  const rows = [];
  for (const [id, label, fn] of GATES) {
    const t0 = performance.now();
    let r;
    try { r = fn(w); } catch (e) { r = { ok: false, note: &#96;crashed: &#36;{e.message}&#96; }; }
    const s = ((performance.now() - t0) / 1000).toFixed(1);
    rows.push({ id, ok: r.ok, note: r.note });
    if (!quiet) console.log(&#96;&#36;{r.ok ? 'PASS' : 'FAIL'}  &#36;{id.padEnd(10)} &#36;{label}  (&#36;{s} s)&#36;{r.note ? &#96;&#92;n        &#36;{r.note}&#96; : ''}&#96;);
  }
  fs.rmSync(base, { recursive: true, force: true });
  return rows;
}

if (process.argv[1] &amp;&amp; import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const rows = grade(process.argv[2] ?? 'repo');
  const bad = rows.filter((r) =&gt; !r.ok);
  console.log(&#96;&#92;n&#36;{rows.length - bad.length}/&#36;{rows.length} gates passed&#96;);
  process.exit(bad.length ? 1 : 0);
}</code></pre>
<p>The Ansible simulation rules live in a separate file, because this is the part that is <strong>not real Ansible</strong>. The file only applies the idempotence rule of four modules (taken from the <a href="https://docs.ansible.com/ansible/latest/index.html" target="_blank" rel="noopener">docs.ansible.com</a> documentation) to a fake folder: <code>file</code> with <code>state: directory</code> changes nothing if the directory exists; <code>copy</code> with <code>content</code> changes nothing if the content already matches; <code>lineinfile</code> changes nothing if the line is present; <code>command</code> with <code>creates</code> is skipped if the path exists, and without <code>creates</code> it always reports <code>changed</code>. It <strong>ignores</strong> everything else: no SSH, no real commands, no ownership, no variables, no handlers. It also <strong>does not check this point</strong>: real <code>lineinfile</code> has <code>create: false</code> by default and fails when the file does not exist, while the simulation creates the file if it is missing. That is why the <code>/etc/motd</code> task in <code>site.yml</code> declares <code>create: true</code>, so the playbook also works on real Ansible.</p>
<pre><code class="language-javascript">// gia-ansible.mjs - SIMULATION of how Ansible modules decide "changed" or "ok".
// It is NOT Ansible: it runs no command and opens no SSH connection.
// It only applies the idempotence rules of file, copy, lineinfile and command/shell to a fake root folder.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const RULES = 'https://docs.ansible.com/ansible/latest/collections/ansible/builtin/';

function runTask(task, root) {
  const at = (p) =&gt; path.join(root, p);
  const [module] = Object.keys(task).filter((k) =&gt; k.startsWith('ansible.builtin.'));
  const a = task[module] ?? {};
  switch (module) {
    case 'ansible.builtin.file': {
      if (fs.existsSync(at(a.path))) return 'ok';
      fs.mkdirSync(at(a.path), { recursive: true });
      return 'changed';
    }
    case 'ansible.builtin.copy': {
      const f = at(a.dest);
      if (fs.existsSync(f) &amp;&amp; fs.readFileSync(f, 'utf8') === a.content) return 'ok';
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, a.content);
      return 'changed';
    }
    case 'ansible.builtin.lineinfile': {
      const f = at(a.path);
      const text = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
      if (text.split('&#92;n').includes(a.line)) return 'ok';
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, &#96;&#36;{text}&#36;{text &amp;&amp; !text.endsWith('&#92;n') ? '&#92;n' : ''}&#36;{a.line}&#92;n&#96;);
      return 'changed';
    }
    case 'ansible.builtin.command':
    case 'ansible.builtin.shell': {
      const creates = typeof a === 'string' ? undefined : a.creates;
      if (creates &amp;&amp; fs.existsSync(at(creates))) return 'ok'; // the documented skip rule of "creates"
      if (creates) fs.mkdirSync(at(creates), { recursive: true }); // assume the command makes that path
      return 'changed'; // without "creates" a command always reports changed
    }
    default:
      throw new Error(&#96;module not simulated: &#36;{module}&#96;);
  }
}

export function runPlaybook(file, root) {
  const plays = yaml.load(fs.readFileSync(file, 'utf8'));
  const recap = { ok: 0, changed: 0 };
  for (const play of plays) for (const task of play.tasks) recap[runTask(task, root)]++;
  return recap;
}

export function runPlaybookTwice(file, root) {
  fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(root, { recursive: true });
  return [runPlaybook(file, root), runPlaybook(file, root)];
}

if (process.argv[1] &amp;&amp; import.meta.url.endsWith(path.basename(process.argv[1]))) {
  console.log(&#96;SIMULATION (not real Ansible) - rules from &#36;{RULES}&#96;);
  const root = path.join(process.env.CHAM_TMP ?? '.', 'fake-root');
  const [one, two] = runPlaybookTwice(process.argv[2] ?? 'repo/playbooks/site.yml', root);
  console.log(&#96;run 1: ok=&#36;{one.ok} changed=&#36;{one.changed}&#96;);
  console.log(&#96;run 2: ok=&#36;{two.ok} changed=&#36;{two.changed}&#96;);
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>

<h3>Trial 1: the original repo passes ten gates</h3>
<pre><code class="language-bash">node cham.mjs repo</code></pre>
<div class="out">PASS  fmt        terraform fmt -check  (0.0 s)
PASS  validate   terraform init + validate  (0.1 s)
PASS  secrets    gitleaks (no secret in the files)  (0.0 s)
PASS  shell      shellcheck on scripts/*.sh  (0.0 s)
PASS  manual     every manual step has an owner and a date  (0.0 s)
PASS  build      apply from zero  (0.2 s)
PASS  empty      second plan is empty  (0.1 s)
PASS  rebuild    destroy the machine layer, rebuild, same resources  (0.2 s)
PASS  guard      destroying the data layer is refused  (0.0 s)
PASS  idempotent playbook: second run changes nothing  (0.0 s)
        run 1 changed=4, run 2 changed=0

10/10 gates passed</div>
<p>This is one run on the authoring machine (macOS arm64, Node 26.8.1, Terraform 1.5.7); your machine will show different seconds. The numbers are tiny because <code>terraform_data</code> makes no network call and the "machine" is just a line in the state. <strong>Do not read them as the time to build a real VPS</strong>: with real resources, the <code>build</code> and <code>rebuild</code> gates are the slowest, measured in minutes. That is why companies run the static group on every PR (cheap) and the build and prove groups in a test environment or on a schedule.</p>
<p>The line <code>run 1 changed=4, run 2 changed=0</code> is the idempotence proof: the first run fixes four things, the second sees everything already right and does nothing. It is "the housekeeper visits twice: the house is already tidy, so skip it", as lesson 7.3 taught.</p>

<h3>Trial 2: seven planted faults</h3>
<p><code>loi-cai-san.mjs</code> copies the repo to a temporary folder, plants ONE fault, grades it, then checks whether the set of red gates <strong>equals</strong> the gate we predicted (nothing extra, nothing missing). It counts a fault as "caught" only when exactly one gate is red and it is the predicted one.</p>
<pre><code class="language-javascript">// loi-cai-san.mjs - plant seven known faults, one at a time, and check that the examiner catches each
// at the gate we expect. A grader that was never shown a failure has not been tested.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { grade } from './cham.mjs';

const edit = (w, file, from, to) =&gt; {
  const p = path.join(w, file);
  const text = fs.readFileSync(p, 'utf8');
  if (!text.includes(from)) throw new Error(&#96;fault does not apply: &#36;{from}&#96;);
  fs.writeFileSync(p, text.replaceAll(from, to)); // replaceAll: every copy of the line
};
// The fake token is built at run time from pieces, so no token-shaped string sits in this file.
const fakeToken = () =&gt; ['gh', 'p_'].join('') + crypto.randomBytes(27).toString('base64url').replace(/[-_]/g, 'x').slice(0, 36);

const FAULTS = [
  ['F1', 'misaligned "="', 'fmt', (w) =&gt; edit(w, 'live/10-network/main.tf', 'type    = string&#92;n  default = "ubuntu', 'type = string&#92;n  default = "ubuntu')],
  ['F2', 'a token in the code', 'secrets', (w) =&gt; fs.appendFileSync(path.join(w, 'live/10-network/main.tf'), &#96;&#92;n# deploy key: &#36;{fakeToken()}&#92;n&#96;)],
  ['F3', 'unquoted $URL', 'shell', (w) =&gt; edit(w, 'scripts/smoke.sh', '--max-time 10 "$URL"', '--max-time 10 $URL')],
  ['F4', 'manual step without owner', 'manual', (w) =&gt; edit(w, 'so-viec-tay.yml', '  chu: "Cuong"&#92;n  han: "2026-12-27"', '  han: "2026-12-27"')],
  ['F5', 'timestamp() in an input', 'empty', (w) =&gt; edit(w, 'live/10-network/main.tf', 'proxied = each.value.proxied&#92;n', 'proxied = each.value.proxied&#92;n    seen    = timestamp()&#92;n')],
  ['F6', 'prevent_destroy removed', 'guard', (w) =&gt; edit(w, 'live/20-data/main.tf', '    prevent_destroy = true&#92;n', '    prevent_destroy = false&#92;n')],
  ['F7', 'shell task without creates', 'idempotent', (w) =&gt; edit(w, 'playbooks/site.yml', 'ansible.builtin.command:&#92;n        cmd: mkdir -p /opt/labflow/data&#92;n        creates: /opt/labflow/data', 'ansible.builtin.shell:&#92;n        cmd: echo run &gt;&gt; /opt/labflow/run.log')],
];

export function tryFaults(repo, faults = FAULTS) {
  let right = 0;
  for (const [id, what, expected, plant] of faults) {
    const w = fs.mkdtempSync(path.join(process.env.CHAM_TMP ?? os.tmpdir(), 'fault-'));
    fs.cpSync(repo, w, { recursive: true });
    plant(w);
    const failed = grade(w, { quiet: true }).filter((r) =&gt; !r.ok).map((r) =&gt; r.id);
    fs.rmSync(w, { recursive: true, force: true });
    const caught = failed.length === 1 &amp;&amp; failed[0] === expected;
    if (caught) right++;
    console.log(&#96;&#36;{id}  &#36;{what.padEnd(28)} expected: &#36;{expected.padEnd(10)} failed: &#36;{(failed.join(', ') || '(none)').padEnd(10)} &#36;{caught ? 'CAUGHT' : 'MISSED'}&#96;);
  }
  console.log(&#96;&#92;n&#36;{right}/&#36;{faults.length} faults caught at exactly the expected gate&#96;);
  return right === faults.length;
}

if (process.argv[1] &amp;&amp; import.meta.url.endsWith(path.basename(process.argv[1]))) {
  process.exit(tryFaults(process.argv[2] ?? 'repo') ? 0 : 1);
}</code></pre>
<p>The fake token in F2 is assembled from two pieces at run time, and this lesson only shows the masked form <code>ghp_****…</code>. Never paste a token-shaped string into a repo file, even for a test: the repository may block the push, and scanners will raise false alarms every day.</p>
<pre><code class="language-bash">node loi-cai-san.mjs repo</code></pre>
<div class="out">F1  misaligned "="               expected: fmt        failed: fmt        CAUGHT
F2  a token in the code          expected: secrets    failed: secrets    CAUGHT
F3  unquoted $URL                expected: shell      failed: shell      CAUGHT
F4  manual step without owner    expected: manual     failed: manual     CAUGHT
F5  timestamp() in an input      expected: empty      failed: empty      CAUGHT
F6  prevent_destroy removed      expected: guard      failed: guard      CAUGHT
F7  shell task without creates   expected: idempotent failed: idempotent CAUGHT

7/7 faults caught at exactly the expected gate</div>
<table><thead><tr><th>Fault</th><th>What is planted</th><th>Gate that catches it</th><th>Why the other gates stay green</th></tr></thead><tbody>
<tr><td>F1</td><td><code>type = string</code> with a misaligned <code>=</code></td><td><code>fmt</code></td><td>Terraform reads a misaligned file fine; only <code>fmt</code> notices</td></tr>
<tr><td>F2</td><td>a fake "deploy key" in a comment</td><td><code>secrets</code></td><td>A comment changes nothing for Terraform, so only a secret scanner sees it</td></tr>
<tr><td>F3</td><td><code>$URL</code> without double quotes</td><td><code>shell</code></td><td>The script still runs with a normal URL; the bug only fires when the URL contains a space</td></tr>
<tr><td>F4</td><td>a manual task loses its <code>chu</code></td><td><code>manual</code></td><td>The ledger is valid YAML; a missing owner is a <em>process</em> fault</td></tr>
<tr><td>F5</td><td><code>seen = timestamp()</code> inside an <code>input</code></td><td><code>empty</code></td><td><code>apply</code> still succeeds; only the second plan exposes it</td></tr>
<tr><td>F6</td><td><code>prevent_destroy</code> removed from both buckets</td><td><code>guard</code></td><td>The configuration is still valid; only a real destroy shows the guard is gone</td></tr>
<tr><td>F7</td><td>a <code>shell</code> task without <code>creates</code></td><td><code>idempotent</code></td><td>The playbook succeeds on the first run; only a second run exposes it</td></tr>
</tbody></table>
<h4>See F5 with your own eyes: why "apply is green" is not enough</h4>
<p>F5 is the fault most worth understanding. <code>timestamp()</code> returns the current time, and Terraform only knows its value at <em>apply</em> time. So at every plan the <code>seen</code> field will "always be different". The output below is real Terraform: right after the apply, a plan still asks to change all three records.</p>
<div class="out">=== F5: apply, then plan again (input has seen = timestamp())
  # terraform_data.dns["ssh"] will be updated in-place
          ~ seen    = "2026-12-09T11:09:42Z" -&gt; (known after apply)
  # terraform_data.dns["web"] will be updated in-place
          ~ seen    = "2026-12-09T11:09:42Z" -&gt; (known after apply)
  # terraform_data.dns["www"] will be updated in-place
          ~ seen    = "2026-12-09T11:09:42Z" -&gt; (known after apply)
Plan: 0 to add, 3 to change, 0 to destroy.
exit code: 2
…</div>
<p>Exit code <code>2</code> from <code>plan -detailed-exitcode</code> means "there are changes to make" (0 is empty, 1 is an error). The real-world consequence: if the pipeline runs a nightly drift check (lesson 12.3), it will <strong>report red drift every night</strong> even though nobody changed anything. The team learns to ignore the alarm, and the day there is real drift nobody looks. One unstable configuration spoils the whole alerting system.</p>
<h4>See F7: Ansible's second run</h4>
<p>The rule described above is applied to the original playbook. The output below (its first line declares itself a simulation) shows the four tasks changing things on the first run and being skipped on the second. With F7, the <code>shell</code> task without <code>creates</code> always reports <code>changed</code>, so run 2 still counts 1 and the <code>idempotent</code> gate goes red (the F7 line above).</p>
<div class="out">SIMULATION (not real Ansible) - rules from https://docs.ansible.com/ansible/latest/collections/ansible/builtin/
run 1: ok=0 changed=4
run 2: ok=4 changed=0</div>
<div class="callout warn"><p><strong>This is a simulation, not real Ansible.</strong> It keeps the idempotence rule of four modules and ignores everything else (SSH, privileges, variables, handlers, module argument checks). When you run real <code>ansible-playbook</code> on your own VM, what you should see is a recap line with <code>changed=0</code> on the second run; see lesson 12.2 to run it for real. Ansible is not on the authoring machine, so this lesson prints no real Ansible output.</p></div>

<h3>Trial 3: the time the grader missed two faults</h3>
<p>While this lesson was being written, <strong>the grader's own first run missed 2 of the 7 faults</strong> (5/7). Both were faults of the grader, not of the repo, and they are the most valuable lesson of the lab.</p>
<ul>
<li><strong>F2 was missed because the grader scanned... a folder that did not exist.</strong> The temporary path was relative, but gitleaks was started from a different folder, so it could not find the folder to scan. The tool printed an error line and quit, but the gate only checked "is there a leak report?", and no report meant "clean". A green gate that had scanned nothing.</li>
<li><strong>F6 was missed because the lesson's own fault removed <code>prevent_destroy</code> from only ONE of the two buckets.</strong> Terraform still refused to destroy, since the other bucket still had its guard. The <code>guard</code> gate was right to stay green, but the repo was now half-protected, and the gate could not tell "fully protected" from "protected by leftovers". The fix is to remove both (that is the F6 you see now), and an extra challenge: make the <code>guard</code> gate test each resource.</li>
</ul>
<p>Below are the two misses rebuilt on purpose. Note the first lines: gitleaks exits with code <code>1</code> when the folder does not exist, <em>the same code as "found a secret"</em>. So the exit code alone is not enough, and the current grader also demands proof that the tool said "scanned ~… bytes".</p>
<div class="out">$ gitleaks dir folder-that-does-not-exist --no-banner
FTL stat folder-that-does-not-exist: no such file or directory
exit code: 1  (the same code as "leaks found" - the exit code alone cannot tell them apart)

planted: prevent_destroy = false on uploads only (backups still true)
gates failed: (none)
guard gate: PASS - destroy was still refused</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a green gate because the tool never ran.</strong> A gate that says "found nothing" and a gate that says "scanned nothing" give the same result if you only look at the findings list. For every scanning tool, demand two things: <strong>evidence it ran</strong> (files or bytes scanned, or a bait file it must catch) and <strong>a planted fault</strong> it has to catch. If your gate has never gone red, you do not know whether it can.</p></div>

<h3>Hints in three levels</h3>
<p>Try on your own first. Open level 1 only when stuck, then 2, then 3.</p>
<h4>Level 1: a direction</h4>
<p>For Requirement 5: the <code>rebuild</code> gate catches the "builds the first time, dies the second time" kind of fault. Think about what the <code>destroy</code> step <em>does not clean up</em>: files, folders, processes that a command left outside the state ledger when it created the machine.</p>
<h4>Level 2: closer</h4>
<p>A <code>terraform_data</code> resource can hold a <code>provisioner "local-exec"</code> block that runs a shell command at creation. Which command <em>fails when run a second time</em>? Try <code>mkdir</code> on a fixed folder (without <code>-p</code>).</p>
<h4>Level 3: close to the answer</h4>
<p>Add <code>provisioner "local-exec" { command = "mkdir .trace" }</code> to the server resource. The first build creates <code>.trace</code>. <code>destroy</code> removes the resource from the state but not the folder. On the rebuild, <code>mkdir</code> reports "File exists" and the apply dies. Fix it with <code>mkdir -p</code>.</p>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Done when</th></tr></thead><tbody>
<tr><td>Original repo passes 10/10 gates</td><td>2</td><td>Your output has <code>10/10 gates passed</code>; you can say what each gate checks</td></tr>
<tr><td>7/7 planted faults caught</td><td>2</td><td>Your output has <code>7/7 faults caught</code>; the "which fault, which gate" table is in your words</td></tr>
<tr><td>Explain F5</td><td>1.5</td><td>States: <code>timestamp()</code> is only known at apply, the second plan sees a difference, exit code 2, the consequence for a nightly drift check</td></tr>
<tr><td>Understand the two misses</td><td>1.5</td><td>States both causes (scanning a missing folder; half protection) and how to prevent them</td></tr>
<tr><td>Your eighth fault</td><td>2</td><td>Output of one run where the grader CATCHES it (exactly one red gate, the predicted one) and one run that PASSES after the repair</td></tr>
<tr><td>Honesty about the simulation</td><td>1</td><td>The submission says which gates use real tools and which are simulated</td></tr>
</tbody></table>

<h3>What the grader catches, and what it does NOT</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Catches</span><span class="lz-v">syntax, formatting, secrets leaked into files, dangerous shell scripts, ownerless manual work, configuration that builds once but breaks the second time, configuration that changes at every plan, a data layer that lost its delete guard, a non-idempotent playbook.</span></div>
<div class="lz-layer"><span class="lz-k">Does NOT catch</span><span class="lz-v">configuration that is syntactically right but wrong in intent (change the SSH port from 22 to 2222 while the firewall still opens 22: every gate stays green); whether a backup can really be restored (needs a drill, lesson 12.4); over-broad token permissions; differences between a stand-in and the real provider (latency, API limits, partial failures); a gate edited to be always green.</span></div>
<div class="lz-layer"><span class="lz-k">Under every gate</span><span class="lz-v">A person decides which gates are worth having and reads the result. A grader shortens checking; it does not replace judgement.</span></div>
</div>
<p>Three real incidents put this boundary in context (stated only as far as the official sources allow):</p>
<ul>
<li><strong>GitLab.com, 31/01/2017</strong> (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab's official postmortem</a>): while dealing with a replication problem, an engineer deleted data on the primary database machine by mistake. GitLab.com was down for hours and permanently lost data changes between about 17:20 and 00:00 UTC; the usable snapshot was one an engineer had taken by hand about 6 hours earlier, because several other backup mechanisms did not work as everyone assumed. Lesson for this lab: the <code>guard</code> and <code>rebuild</code> gates can stop "one wrong command", but only a <em>restore drill</em> proves backups are usable, and this grader does not do that for you.</li>
<li><strong>S3 us-east-1, 02/2017</strong> (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">AWS's post-incident message</a>): an operations command run with a mistyped parameter removed more servers than intended. The point for us: large destructive actions should go through a slow door with a person looking (a reviewed plan, a guard like <code>prevent_destroy</code>), not through one hurried line.</li>
<li><strong>Knight Capital, 2012</strong> (described qualitatively only; no official page was readable while writing): a trading firm lost a great deal of money partly because one of its servers was not updated like the others. That is the kind of fault that "rebuild every machine from the same code" and the <code>rebuild</code> gate exist to remove, but only if you <em>really rebuild</em> instead of patching each machine by hand.</li>
</ul>
<h4>Attacker's corner: the person being graded must not edit the exam</h4>
<p>Suppose you put the grader inside the same repo and run it on every pull request. A PR that edits <code>cham.mjs</code> so every gate returns <code>ok: true</code> would pass its own gate. (Careless or malicious, the result is the same.) Defences: <strong>the grader runs from the main branch, not from the PR's branch</strong>; the grader files have their own owner (GitHub <code>CODEOWNERS</code>) and changing them needs another reviewer; and the planted-fault suite runs whenever the grader changes, to detect that it has "fallen asleep". The 12.3 pipeline follows the same principle: a PR's workflow must not be able to grant itself more permissions.</p>

<h3>What if…</h3>
<ul>
<li><strong>What if real resources are slow (a real VPS, real buckets)?</strong> Split the runs in two: the static group on every pull request (seconds), the build and prove groups in a test environment, nightly or before a release. Do not drop a gate because it is slow; change <em>where and when</em> it runs.</li>
<li><strong>What if a gate goes red because the provider changed behaviour, not because you edited anything?</strong> That is a real signal: your infrastructure depends on something that moved. Pin provider versions (lesson 6.3), read the release notes, upgrade one step at a time, and let the red gate do its job.</li>
<li><strong>What if you want to "switch off" a gate to meet a deadline?</strong> A gate switched off with no date to switch it back on is a dead gate. If you must, write one line in the manual-work ledger with an owner and a date to turn it back on, exactly as the <code>manual</code> gate demands.</li>
<li><strong>What if the repo already contains a real secret that was committed?</strong> The <code>secrets</code> gate only reports; deleting it from the file is not enough because git history keeps it. Rotate (replace) the secret now; see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy to a VPS, lesson 4.4</a> (a secret that entered git history is a leaked secret).</li>
</ul>

<h3>How it works at a company</h3>
<p>On outsourcing projects the infrastructure is often <strong>not yours</strong>: you inherit the Terraform or Ansible repo of an earlier team, of the client itself, or of a project that has run for years. An intern DevOps' first week usually goes like this:</p>
<ol>
<li><strong>Read-only first.</strong> Run <code>fmt</code>, <code>validate</code> and <code>plan</code> against the dev environment. Do not <code>apply</code> anything, and ask who holds write access to the state before you try anything.</li>
<li><strong>Read the plan like a cost estimate.</strong> The plan of an inherited repo is often not empty on day one (drift left by people who edited by hand). Write down every difference and ask; do not "apply to make it clean".</li>
<li><strong>Every change through a pull request</strong> with a plan attached and a reviewer; apply from a pipeline with approval (lesson 12.3), not from a laptop.</li>
<li><strong>Run the gates like the ten in this lab</strong>, placed in the pipeline the client chose: GitHub Actions, GitLab CI or Jenkins. Different place to run, same gates. The <a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> course teaches each platform, and <a href="/courses/devsecops">DevSecOps</a> teaches deeper scanning.</li>
<li><strong>Runbooks</strong> for a broken state, a stuck lock, an expired token, and for the periodic restore drill. The newest person is often handed the runbook, because they are the only one who is not used to "everyone knows".</li>
</ol>

<h3>Interviewers will ask</h3>
<h4>1. (intern/fresher) "How do you know a Terraform repo can really be rebuilt?"</h4>
<p><strong>Model answer:</strong> Apply from an empty environment, then plan again and demand an empty result (<code>plan -detailed-exitcode</code> exits 0); after that destroy the disposable part, rebuild, and compare that the same set of resources appears. For more certainty, drill a timed rebuild of the whole system.</p>
<p><strong>Follow-up:</strong> "Is an empty plan enough?" No. A plan compares the code with the real state of the resources Terraform manages; it cannot see anything outside the declared resources (secrets placed by hand, data, configuration inside the machine). Only a rebuild from zero exposes them. <strong>Common mistake:</strong> answering "an apply with no errors is enough".</p>
<h4>2. (intern/fresher) "The Ansible playbook still reports changed on the second run. Why, and how do you fix it?"</h4>
<p><strong>Model answer:</strong> Usually a <code>shell</code>/<code>command</code> task with no condition: Ansible cannot know whether the command changed anything, so it always reports changed. Fix it with <code>creates</code> (skip if the path already exists), or <code>changed_when</code>, or better, use a dedicated module (<code>file</code>, <code>copy</code>, <code>lineinfile</code>) because those know their target state.</p>
<p><strong>Follow-up:</strong> "Why does idempotence matter?" Because running again must be safe: after a half-finished run, after someone else ran it, and to check drift by running again. <strong>Common mistake:</strong> using <code>shell</code> for everything out of bash habit.</p>
<h4>3. (1–2 years) "The second plan shows changes although nobody edited anything. Causes?"</h4>
<p><strong>Model answer:</strong> Three groups: unstable values in the configuration (<code>timestamp()</code>, <code>uuid()</code>), the provider normalising a value differently from how you wrote it, or real drift because someone edited by hand. Read the <code>~</code> lines in the plan to see which field changed.</p>
<p><strong>Follow-up:</strong> "How do you tell real drift from an unstable configuration?" Run plan twice in a row right after an apply: if it still changes, the fault is in the configuration; if it only changes after someone touched something, it is drift. <strong>Common mistake:</strong> sprinkling <code>ignore_changes</code> everywhere to make the plan "green", which hides real drift too.</p>
<h4>4. (3+ years) "Design the gates for an infrastructure repo many people edit."</h4>
<p><strong>Model answer:</strong> Static group (fmt, validate, secret scan, config scan, shellcheck, ansible-lint) on every PR; the plan attached to the PR for the reviewer; apply only after merge and through the environment's approval gate; a nightly drift check; a delete guard for the data layer; rebuild and restore drills on a schedule. The grader has its own owner and a suite of planted faults to test itself.</p>
<p><strong>Follow-up:</strong> "Who may edit the gates?" Not the person being checked: the gates run from the main branch, with CODEOWNERS. "Does a green gate mean safe?" No, only that it passed the checks someone thought of. <strong>Common mistake:</strong> treating green as proof of safety, or letting gates run with nobody reading them when they go red.</p>

<h3>For cuongthai.com: when is it worth it</h3>
<p>Today cuongthai.com runs on one VPS with Docker Compose; Docker images are built on your home machine, pushed to GHCR, the VPS pulls and swaps them with the <code>deploy-nha.sh</code> script; secrets live in <code>/opt/…/.env</code> on the VPS. At this size, <strong>all ten gates are too much</strong>, because there is no Terraform or Ansible to grade yet. But the cheapest gates are already worth having, since they match your own real incidents:</p>
<ul>
<li><strong><code>shell</code></strong>: <code>deploy-nha.sh</code> is your most important script; <code>shellcheck</code> runs in seconds and catches quoting, variable and syntax mistakes. But look squarely at its limit: on 23/09/2026 the script pushed <code>HEAD</code> at push time instead of the exact commit that was deployed, so 26 undeployed commits reached GitHub. That is a <em>logic</em> bug, and <code>shellcheck</code> cannot see it. To catch it you must write it as a test (plant the "pushes the wrong commit" fault and demand a red gate), in the spirit of F1–F8.</li>
<li><strong><code>secrets</code></strong>: a secret scan stops keys from entering the repo (your <code>.env</code> sits at <code>/opt/…/.env</code> on the VPS, outside the repo, which is the right place). The 10/10/2026 incident (a real R2 key run from a personal machine put test junk in the production bucket, 98 files cleaned by hand) is something this gate <strong>cannot catch</strong>: the key was not in the repo. You fixed that with a "sandbox" outside production, a different kind of guard.</li>
<li><strong>Test what you just built</strong>: on 18/08/2026 the wrong Dockerfile (Alpine/musl base, Prisma engine built for glibc) left the API dead with 502 for about seven minutes: "a green build does not mean the image runs". The check you added before pushing is the same idea as the "prove" group of gates: after building, run it, do not trust the green tick of the build step alone.</li>
</ul>
<p><strong>When all ten gates become worth building:</strong> when your infrastructure lives in code (Terraform/Ansible), a second person touches it, or losing this VPS would do real damage. Before that, one VPS with a script and one drill of "what if the VPS disappears" (lesson 12.4) gives most of the value for very little work.</p>

<h3>🚀 Extra challenge</h3>
<ul>
<li>Write a planted fault for the <code>validate</code> gate (a variable that does not exist) and for the <code>build</code> gate. You will see several gates go red at once: explain why, and decide how the grader should report the "root cause".</li>
<li>Change the <code>guard</code> gate to try to destroy <em>each</em> resource of the data layer, then rerun the "half protection" case from Trial 3: this time the gate must go red.</li>
<li>Put the grader into a GitHub Actions workflow (lessons 12.3 and 11.1) and add a timing gate: if <code>build</code> exceeds a budget, it goes red. The budget is a number you write down from your first real measurement; do not guess it.</li>
<li>If your machine has <code>tflint</code> or <code>ansible-lint</code> (lesson 10.1), add them as new gates with planted faults of their own. The authoring machine has neither tool, so this lesson prints no output from them.</li>
</ul>

<h3>🛠 Project milestone 12</h3>
<p>Work on the topic you registered in Section 0 (LabFlow or your own). The earlier milestones gave you Terraform configuration, modules, remote state, import, playbooks, Packer and the pipeline. This is the closing milestone: <strong>rebuild everything from zero, timed</strong>, and grade your own repo with the grader.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Grade first</span><span class="lz-d">Copy <code>cham.mjs</code>, change the list of layers to match your repo, and run it until the static gates are green.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Destroy and time it</span><span class="lz-d">In a test environment: destroy the machine layer, start the 12.4 stopwatch, rebuild from zero, wait until the site answers 200.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Record the manual steps</span><span class="lz-d">Every time you had to type something outside the code, add a line to the manual-work ledger with an owner and a deadline.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Do it again</span><span class="lz-d">After removing at least two manual steps, rebuild a second time and compare the times.</span></div>
</div>
<p><strong>Required</strong></p>
<ol>
<li>Your grader running on your topic's infrastructure repo with at least 8 gates, including <code>fmt</code>, <code>secrets</code>, <code>empty</code>, <code>guard</code>, and <code>idempotent</code> or an equivalent for your configuration. Paste the output.</li>
<li>At least <strong>three planted faults specific to your topic</strong>, each caught at exactly one gate; paste one CATCH run and one PASS run after the repair.</li>
<li>A report of two timed rebuilds (first and second): time from zero to a live site, the list of manual steps, and which manual step you removed between the runs. If you have no real test machine, write "not run on a real machine" and use stand-ins as in 12.4; do not claim a measurement on a real machine that you did not make.</li>
<li>Your real <code>so-viec-tay.yml</code>: every task with an owner and a deadline, passing the <code>manual</code> gate.</li>
<li><code>docs/chuong-12.md</code> with: the RTO you measured and how; the RPO you <em>chose</em> and why; a table of "what the code rebuilds and what it does not" (secrets, data, SSH keys, host key fingerprints…); and <strong>three things your grader cannot catch</strong>.</li>
</ol>
<p><strong>Stretch (optional)</strong>: run the grader in GitHub Actions with the plan attached to the PR (lesson 12.3); a nightly drift check; run the planted-fault suite whenever the grader files change.</p>
<pre><code class="language-bash">node cham.mjs repo
node loi-cai-san.mjs repo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no VPS or Cloudflare account of yours) — on your machine you should see:</strong> with your repo on a VM or a test zone, <code>node cham.mjs repo</code> prints one line per gate (PASS or FAIL with a reason) and a summary line <code>N/N gates passed</code>. <strong>Done when:</strong> the summary says every gate is green, and <code>node loi-cai-san.mjs repo</code> prints <code>faults caught at exactly the expected gate</code> with a count equal to the number of faults you planted. Do not run the build and destroy parts against infrastructure that serves real users.</p></div>
<table><thead><tr><th>Topic</th><th>What this milestone means</th></tr></thead><tbody>
<tr><td>LabFlow / SWP391 project site</td><td>A grader for the LabFlow repo (test VPS, test DNS zone, buckets); the timed rebuild includes restoring PostgreSQL from a backup</td></tr>
<tr><td>Blog, portfolio</td><td>One bucket and DNS layer; the <code>guard</code> gate for the image bucket; rebuild a static site from zero in a few minutes</td></tr>
<tr><td>Node.js API with dev and prod</td><td>Two environments with separate state; the <code>empty</code> and <code>rebuild</code> gates for each; a report comparing dev and prod RTO</td></tr>
<tr><td>Spring Boot service</td><td>A Compose deployment playbook run twice; <code>smoke.sh</code> checks the application's health route; the <code>idempotent</code> gate</td></tr>
<tr><td>Home lab</td><td>A Multipass or Vagrant VM as the "real machine"; destroy and rebuild the whole VM, timed</td></tr>
<tr><td>Self-chosen</td><td>All five required items above</td></tr>
</tbody></table>
<p><strong>Done when:</strong> the grader output on your repo is green at every gate you declare; you have a CATCH run and a PASS run for at least three planted faults of your own; two timing reports with real numbers (or a line saying "not run on a real machine"); and <code>docs/chuong-12.md</code> has all five parts. After this milestone, <strong>register your end-of-course project topic</strong> if you have not yet, and reread <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">lesson 12.4</a> to prepare for the final drill.</p>

<h3>✅ Reference solution (read only after you have tried)</h3>
<h4>Requirement 3: explaining F5</h4>
<p>The <code>build</code> gate only asks "did the apply succeed?", and with F5 it did: <code>timestamp()</code> is computed at apply time, so Terraform wrote the value to the state with no error. The <code>empty</code> gate asks a different question: "right after, do the code and the state still agree?". <code>timestamp()</code> is only known at apply, so the plan always sees the <code>seen</code> field as about to change, asks to update all three records, and exits with code 2. Consequence: the nightly drift check becomes a false alarm bell every night.</p>
<h4>Requirement 4: how to prevent the two misses</h4>
<p>(1) Every gate that relies on an outside tool must check evidence that the tool ran (here: gitleaks' "scanned ~… bytes" line) <em>and</em> have a planted fault of its own. (2) A planted fault must describe exactly what it plants: to test "the delete guard is gone" remove it from <em>every</em> resource, or write a gate that tests each resource one by one.</p>
<h4>Requirement 5: fault 8, "builds once, dies the second time"</h4>
<p>Add a <code>provisioner "local-exec"</code> running <code>mkdir .trace</code> to the server resource. The first build creates the folder; <code>destroy</code> removes the resource from the state but the folder is outside the state, so it stays; on the rebuild <code>mkdir</code> fails and Terraform stops. This is real Terraform (the output below is an abridged error excerpt):</p>
<div class="out">…
=== F8: destroy, then apply again (the first build left a folder named .trace)
terraform_data.server (local-exec): Executing: ["/bin/sh" "-c" "mkdir .trace"]
terraform_data.server (local-exec): mkdir: .trace: File exists
Error: local-exec provisioner error
Error running command 'mkdir .trace': exit status 1. Output: mkdir: .trace:
exit code: 1</div>
<p>The grader catches exactly one gate, <code>rebuild</code>; the <code>build</code> and <code>empty</code> gates stay green because the first build and the plan after it are fine. Repair it with <code>mkdir -p</code> (no error when the folder already exists) and the grader lets every gate through:</p>
<div class="out">--- the fault: the build leaves a folder behind and the next build says mkdir again
F8  mkdir leaves a trace         expected: rebuild    failed: rebuild    CAUGHT

1/1 faults caught at exactly the expected gate

--- the repair: mkdir -p does nothing when the folder is already there
F8b  gates failed: (none)</div>
<p>The wider lesson: every <code>local-exec</code> step, every <code>provisioner</code> or <code>cloud-init</code> script should be read with the question "what happens if this runs a second time?". If the answer is "it dies", that is a bug, and only the <code>rebuild</code> gate will see it.</p>
<h4>Template for <code>docs/chuong-12.md</code> (a skeleton; fill in your own numbers)</h4>
<pre><code class="language-text"># Chapter 12: rebuild from zero

## Timing
- Run 1: RTO = (your measurement), how measured: (which stopwatch, from when to when)
- Run 2: RTO = (your measurement); manual steps removed: (list them)

## RPO
- The latest backup loses at most how much data: (the number you chose) because (reason)

## What the code rebuilds and what it does not
| Item | By code? | Who holds it otherwise |
|---|---|---|

## Three things my grader CANNOT catch
1.
2.
3. </code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>repo/</code> plus the three files <code>cham.mjs</code>, <code>gia-ansible.mjs</code> and <code>loi-cai-san.mjs</code> into <code>lab12/</code> as shown (<code>cham.mjs</code> imports <code>gia-ansible.mjs</code>, and without it you get <code>ERR_MODULE_NOT_FOUND</code>; <code>loi-cai-san.mjs</code> is needed in step 4); run <code>node cham.mjs repo</code> and confirm 10/10 gates are green.</li>
<li>Open <code>repo/so-viec-tay.yml</code>, delete the <code>chu</code> line of one task, rerun the grader, and read the reason the <code>manual</code> gate reports.</li>
<li>Restore that line. Copy <code>repo/</code> to <code>repo-thu/</code> (do not experiment in the original <code>repo/</code>: the grader copies <code>.terraform</code> and state into its temporary copy, and a leftover state would spoil the "build from an empty folder" test). In <code>repo-thu/live/10-network</code> run <code>terraform init &amp;&amp; terraform apply</code> first so a state exists; the grader only builds in a temporary copy, so the original repo has no state, and without an apply <code>plan</code> shows only <code>+ create</code>. Then change <code>image</code> in <code>main.tf</code> from <code>ubuntu-24.04</code> to another value, run <code>terraform plan</code> and find the <code>-/+</code> (replace) marker on the server resource; compare with lesson 12.1.</li>
<li>Write the eighth planted fault (Requirement 5) into a copy of the repo and run the grader twice (with the fault and after the repair).</li>
</ol>
<p><strong>Done when:</strong> you have two outputs: one <code>10/10 gates passed</code> on the original repo and one where exactly one gate is red because of a fault you planted yourself; and you can say why that gate is red while the other nine stay green.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">gate</span><span class="v">An automatic check with a pass or fail result; a repo must pass them all to be trusted.</span></div>
<div class="kv"><span class="k">idempotent</span><span class="v">Running it a second time gives the same result and makes no further change; for Ansible that is <code>changed=0</code>.</span></div>
<div class="kv"><span class="k">fault injection</span><span class="v">Deliberately putting a known fault in to see whether a check catches it in the right place.</span></div>
<div class="kv"><span class="k">stand-in</span><span class="v">A fake resource (<code>terraform_data</code>) playing the role of a real server or DNS record so you can practise without an account.</span></div>
<div class="kv"><span class="k">exit code</span><span class="v">The number a command returns when it ends; <code>plan -detailed-exitcode</code> gives 0 (empty), 1 (error), 2 (changes).</span></div>
<div class="kv"><span class="k">RTO / RPO</span><span class="v">The longest outage you accept / the most data you accept to lose (lesson 12.4).</span></div>
<div class="kv"><span class="k">CODEOWNERS</span><span class="v">A GitHub file saying who must review when a given file is changed.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A "rebuildable" infrastructure repo is a claim that needs proof: apply from empty, an empty second plan, destroy and rebuild to the same set of resources.</li>
<li>The ten gates form three groups (static, build, prove); the static group is cheap to run on every PR, the build group runs in a test environment.</li>
<li>A grader must be tested with planted faults: this grader's own first run missed 2 of 7, by scanning a folder that did not exist and by half protection.</li>
<li><code>timestamp()</code> in a configuration gives a green apply but a second plan that is never empty, and it ruins drift alerts.</li>
<li>A gate only catches what someone thought of: whether a backup can be restored, and configuration that is right in syntax but wrong in intent, still need drills and a reader.</li>
<li>The person being graded must not edit the exam: the grader runs from the main branch and has its own owner.</li>
</ul>

<h3>📚 Further reading</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: the plan command</span><span class="lc-sub">Describes <code>-detailed-exitcode</code> and the plan flags, the basis of the <code>empty</code> gate.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Terraform: the terraform_data resource</span><span class="lc-sub">The built-in resource used as a stand-in in the lab; read about <code>input</code>, <code>output</code> and <code>triggers_replace</code>.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">The official page of the secret scanner behind the <code>secrets</code> gate, including the <code>dir</code> command and exit codes.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem of the 31/01/2017 database outage</span><span class="lc-sub">The official account of backups that did not work as assumed; read it to see why restore drills matter.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS: message about the 02/2017 S3 event</span><span class="lc-sub">The official page on an operations command with a mistyped parameter; read it to see why big destructive actions need a guard.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">The shell script checker used by the <code>shell</code> gate.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.5 · 🧪 Lab chương 12 + 🛠 Mốc dự án 12</span>
<h2>Bài thi "dựng lại từ số 0" có máy chấm: mười cửa, bảy lỗi cài sẵn, và bằng chứng rằng máy chấm không ngủ gật</h2>
<p class="lead">Bốn bài của chương 12 cho bạn Terraform, Ansible, đường ống và buổi diễn tập. Lab này ghép chúng thành MỘT thứ nộp được: một repo hạ tầng nhỏ cùng một máy chấm tự động. Máy chấm dựng repo từ số 0, dựng lần hai, xoá rồi dựng lại, thử xoá tầng dữ liệu, chạy playbook hai lần. Bạn cài lỗi vào repo để thấy máy chấm bắt đúng cửa, rồi áp cách làm này vào dự án của bạn ở Mốc 12.</p>

<h3>Bối cảnh: tuần thứ ba thực tập, một repo mà ai cũng sợ động vào</h3>
<p>Bạn là intern DevOps ở một công ty outsourcing. Khách (một công ty bên Nhật) chuyển dự án từ đội cũ sang đội của bạn; đội cũ để lại một repo Terraform và Ansible. Mentor của bạn nói: "Repo này nói nó dựng được cả hệ thống. Anh không tin lời nói. Em cho nó thi: dựng từ số 0, dựng lần hai, xoá rồi dựng lại. Đạt thì mình mới dám cho nó chạm vào máy thật."</p>
<p>Hãy nghĩ tới <strong>kỳ thi sát hạch lái xe</strong>. Giám khảo không hỏi "bạn lái giỏi không", mà bắt bạn chạy đúng bài: lùi chuồng, dừng giữa dốc, ghép xe. Mỗi bài có tiêu chí rõ và người chấm không bị bạn thuyết phục. Máy chấm trong lab này là giám khảo đó, và nó có <strong>mười bài</strong> (mười "cửa").</p>
<p>Còn một ý nữa, và đây là phần khó: giám khảo cũng có thể sai. Một giám khảo ngủ gật cho mọi người đậu còn nguy hiểm hơn không có giám khảo. Vì thế nửa sau của lab là <strong>kiểm lại chính máy chấm</strong>: cài lỗi đã biết vào repo, xem máy chấm có la lên đúng chỗ không.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-4-kiem-khoi">Deploy lên VPS, bài 7.4 — Chứng minh nó chạy, và KIỂM LẠI CHÍNH BỘ KIỂM</a>: một bộ kiểm chỉ đáng tin khi bạn từng cho nó xem một lỗi và nó báo đúng. Lab này áp ý đó vào mã hạ tầng (Terraform, Ansible, script shell, tệp bí mật), không giảng lại từ đầu.</p></div>

<h3>Bản đồ: bốn bài chương 12 nằm ở cửa nào</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">12.1</span><div class="lz-nbody"><div class="lz-ntitle">Terraform: hai tầng, hai cuốn sổ</div><div class="lz-nsub">Tầng máy và DNS (bỏ đi dựng lại được) và tầng dữ liệu (có chốt <code>prevent_destroy</code>). Máy chấm dựng cả hai, xoá thử cả hai, và kiểm xem "dựng lại" ra đúng bộ tài nguyên cũ.</div></div></div>
<div class="lz-node"><span class="lz-badge">12.2</span><div class="lz-nbody"><div class="lz-ntitle">Ansible: playbook chạy lại được</div><div class="lz-nsub">Chạy lần hai phải báo <code>changed=0</code>. Máy chấm mô phỏng quy tắc này (Ansible thật không có trên máy soạn).</div></div></div>
<div class="lz-node"><span class="lz-badge">12.3</span><div class="lz-nbody"><div class="lz-ntitle">Đường ống: cổng chạy ở đâu</div><div class="lz-nsub">Nhóm cửa tĩnh (<code>fmt</code>, <code>validate</code>, <code>secrets</code>, <code>shell</code>, <code>manual</code>) chạy trên mỗi pull request; nhóm dựng và chứng minh (<code>build</code>, <code>empty</code>, <code>rebuild</code>, <code>guard</code>, <code>idempotent</code>) chạy ở môi trường thử hoặc theo lịch ban đêm. Lab dạy từng cửa; bài 12.3 dạy chỗ đặt chúng.</div></div></div>
<div class="lz-node"><span class="lz-badge">12.4</span><div class="lz-nbody"><div class="lz-ntitle">Diễn tập: bấm giờ và sổ việc tay</div><div class="lz-nsub">Cửa "việc tay phải có chủ và hạn" lấy ý từ sổ việc tay của 12.4; Mốc dự án 12 bắt bạn bấm giờ một buổi dựng lại thật.</div></div></div>
</div>

<h3>Yêu cầu</h3>
<ol>
<li>Dựng thư mục <code>lab12/</code> đúng cây ở phần "Mã khởi đầu", chép các tệp, chạy máy chấm lên repo gốc: phải ra <strong>10/10 cửa xanh</strong>. Dán output của bạn.</li>
<li>Chạy bộ lỗi cài sẵn: phải ra <strong>7/7 lỗi bị bắt đúng cửa</strong>. Điền bảng "lỗi nào, cửa nào" bằng chữ của bạn, không chép của bài.</li>
<li>Giải thích bằng 3–4 câu vì sao lỗi F5 (<code>timestamp()</code>) <em>vượt qua</em> cửa "dựng từ số 0" nhưng <em>vỡ</em> ở cửa "plan lần hai rỗng".</li>
<li>Tìm cho ra vì sao máy chấm của bài này từng hụt hai lỗi ở lần chạy đầu khi soạn (xem "Chạy thử 3") và nói cách bạn sẽ chặn kiểu hụt đó trong máy chấm của mình.</li>
<li>Tự viết <strong>lỗi cài sẵn thứ 8</strong> nhắm vào một cửa chưa có lỗi riêng (gợi ý: cửa <code>rebuild</code>). Chứng minh máy chấm bắt nó, rồi sửa lỗi và chứng minh máy chấm cho qua.</li>
<li>Làm <strong>Mốc dự án 12</strong> ở cuối bài.</li>
</ol>

<h3>Mã khởi đầu: một repo nhỏ, ghép từ bốn bài của chương</h3>
<p>Repo dưới đây là bản <strong>rút gọn</strong> của repo ở 12.1 và 12.2. Nó dùng <code>terraform_data</code> làm "đồ thế" (stand-in) cho máy chủ và bản ghi DNS, nên chạy được trên mọi máy có Terraform mà không cần tài khoản nào. Khi sang bản thật, bạn thay đồ thế bằng tài nguyên của nhà cung cấp (xem 12.1); cấu trúc và máy chấm giữ nguyên.</p>
<pre><code class="language-text">lab12/
├── cham.mjs              máy chấm (mười cửa)
├── gia-ansible.mjs       mô phỏng quy tắc idempotent của Ansible
├── loi-cai-san.mjs       bảy lỗi cài sẵn
└── repo/
    ├── live/10-network/main.tf     máy, bản ghi DNS (bỏ đi dựng lại được)
    ├── live/20-data/main.tf        hai bucket (có chốt prevent_destroy)
    ├── playbooks/site.yml          playbook Ansible
    ├── scripts/smoke.sh            kiểm khói sau deploy
    └── so-viec-tay.yml             sổ việc còn làm tay</code></pre>
<p>Tạo khung thư mục và cài gói duy nhất (<code>js-yaml</code>, để đọc YAML). Terraform bạn đã cài ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>. Chưa có gitleaks và shellcheck thì cài ngay: macOS <code>brew install gitleaks shellcheck</code>; Ubuntu/WSL <code>sudo apt install shellcheck</code>, còn gitleaks tải ở trang phát hành của dự án (link cuối bài). Thiếu cái nào thì máy chấm sẽ báo cửa tương ứng đỏ, đó là hành vi đúng.</p>
<pre><code class="language-bash">mkdir -p lab12/repo/live/10-network lab12/repo/live/20-data lab12/repo/playbooks lab12/repo/scripts
cd lab12
npm install js-yaml@4</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (người học tự gõ trên máy mình) — trên máy bạn, cần thấy:</strong> thư mục <code>node_modules/js-yaml</code> xuất hiện, lệnh kết thúc không lỗi. <strong>Đạt khi:</strong> <code>node -e "import('js-yaml').then(m =&gt; console.log(typeof m.default.load))"</code> in <code>function</code>.</p></div>
<h4>live/10-network/main.tf (tầng bỏ đi dựng lại được)</h4>
<p>Ba bản ghi DNS sinh bằng <code>for_each</code> từ một biến; địa chỉ máy lấy từ chính tài nguyên máy nên DNS luôn đi theo máy (đồ thị phụ thuộc, bài 3.3). Khối <code>check</code> là chốt của 12.1: chỉ <code>ssh</code> được phép không qua proxy. Lưu ý: <code>check</code> <strong>chỉ cảnh báo</strong>, không chặn <code>plan</code> hay <code>apply</code>; một bản ghi DNS-only vẫn được tạo, Terraform chỉ in cảnh báo. Muốn chặn thật thì dùng <code>precondition</code> (trong <code>lifecycle</code> của resource) hoặc để cổng CI đọc cảnh báo và bắt PR đỏ.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "ubuntu-24.04"
}

variable "records" {
  type = map(object({
    proxied = bool
  }))
  default = {
    web = { proxied = true }
    www = { proxied = true }
    ssh = { proxied = false }
  }
}

# Đồ thế cho hcloud_server: đổi image nghĩa là máy mới.
resource "terraform_data" "server" {
  triggers_replace = var.image

  input = {
    name  = "labflow-web"
    image = var.image
  }
}

locals {
  # Máy chủ mới nhận địa chỉ mới trong dải dành cho tài liệu 203.0.113.0/24.
  ip = cidrhost("203.0.113.0/24", parseint(substr(md5(terraform_data.server.id), 0, 2), 16) % 250 + 1)
}

# Đồ thế cho cloudflare_dns_record: mỗi phần tử của var.records một tài nguyên.
resource "terraform_data" "dns" {
  for_each = var.records

  input = {
    name    = "&#36;{each.key}.lab.example"
    type    = "A"
    content = local.ip
    proxied = each.value.proxied
  }
}

# Bản ghi chỉ-DNS (không qua proxy) cho mọi người thấy địa chỉ thật của máy chủ.
check "origin_hidden" {
  assert {
    condition     = alltrue([for k, r in var.records : r.proxied || k == "ssh"])
    error_message = "A DNS-only record exposes the server address. Only ssh may be DNS-only."
  }
}

output "server_ipv4" {
  value = local.ip
}

output "hostnames" {
  value = sort([for r in terraform_data.dns : r.input.name])
}</code></pre>
<h4>live/20-data/main.tf (tầng không được xoá nhầm)</h4>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

# Đồ thế cho cloudflare_r2_bucket: tệp người dùng tải lên.
resource "terraform_data" "uploads" {
  input = "labflow-prod-uploads"

  lifecycle {
    prevent_destroy = true
  }
}

# Đồ thế cho cloudflare_r2_bucket: bản sao lưu CSDL.
resource "terraform_data" "backups" {
  input = "labflow-prod-backups"

  lifecycle {
    prevent_destroy = true
  }
}

output "buckets" {
  value = [terraform_data.uploads.output, terraform_data.backups.output]
}</code></pre>
<h4>playbooks/site.yml, scripts/smoke.sh, so-viec-tay.yml</h4>
<p>Playbook có bốn việc, đủ bốn loại module mà máy chấm hiểu: <code>file</code>, <code>copy</code>, <code>lineinfile</code>, <code>command</code> có <code>creates</code>.</p>
<pre><code class="language-yaml">- name: Base setup for the LabFlow machine
  hosts: labflow
  become: true
  tasks:
    - name: Make the application directory
      ansible.builtin.file:
        path: /opt/labflow
        state: directory
        mode: "0755"

    - name: Turn off password login for SSH
      ansible.builtin.copy:
        dest: /etc/ssh/sshd_config.d/10-labflow.conf
        content: |
          PasswordAuthentication no
          PermitRootLogin no
        mode: "0644"

    - name: Mark the machine as managed by code
      ansible.builtin.lineinfile:
        path: /etc/motd
        create: true
        line: "Managed by code - do not edit by hand"

    - name: Prepare the data directory once
      ansible.builtin.command:
        cmd: mkdir -p /opt/labflow/data
        creates: /opt/labflow/data</code></pre>
<pre><code class="language-bash">#!/bin/sh
# Smoke test (kiểm khói): trang phải trả 200 ở route kiểm sức khoẻ.
set -eu
URL="&#36;{1:?usage: smoke.sh URL}"
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$URL")
if [ "$code" != "200" ]; then
  echo "smoke test failed: $URL answered $code" &gt;&amp;2
  exit 1
fi
echo "smoke test ok: $URL answered 200"</code></pre>
<p>Sổ việc tay là ý của bài 12.4: mỗi việc bạn vẫn làm bằng tay phải có <strong>người chịu trách nhiệm</strong> và <strong>hạn</strong>, nếu không nó là món nợ không ai nhớ.</p>
<pre><code class="language-yaml">- buoc: "Paste the new server address into the registrar panel"
  chu: "Cuong"
  han: "2026-12-20"
- buoc: "Copy the .env file to /opt/labflow/.env"
  chu: "Cuong"
  han: "2026-12-27"</code></pre>

<h3>Đọc trước khi chạy: mười cửa, ba nhóm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhóm 1 · Tĩnh</span><span class="lz-t">fmt · validate · secrets · shell · manual</span><span class="lz-d">Không dựng gì. Chỉ đọc tệp và hỏi: có đúng cú pháp, có lộ bí mật, có script lỗi, có việc tay vô chủ không?</span></div>
<div class="lz-step"><span class="lz-k">Nhóm 2 · Dựng</span><span class="lz-t">build · empty</span><span class="lz-d">Apply từ thư mục trống, rồi plan lại: kết quả phải là "không có gì để làm" (mã thoát 0).</span></div>
<div class="lz-step"><span class="lz-k">Nhóm 3 · Chứng minh</span><span class="lz-t">rebuild · guard · idempotent</span><span class="lz-d">Xoá tầng máy rồi dựng lại; thử xoá tầng dữ liệu (phải bị từ chối); chạy playbook hai lần (lần hai phải <code>changed=0</code>).</span></div>
</div>
<table><thead><tr><th>Cửa</th><th>Làm gì</th><th>Bài chương 12</th><th>Lỗi cài sẵn chứng minh nó</th></tr></thead><tbody>
<tr><td><code>fmt</code></td><td><code>terraform fmt -check -recursive</code></td><td>12.1, 12.3</td><td>F1</td></tr>
<tr><td><code>validate</code></td><td><code>init</code> + <code>validate</code> từng tầng</td><td>12.1</td><td>(thử thách thêm)</td></tr>
<tr><td><code>secrets</code></td><td><code>gitleaks dir</code> trên cả repo</td><td>12.3</td><td>F2</td></tr>
<tr><td><code>shell</code></td><td><code>shellcheck</code> mọi <code>scripts/*.sh</code></td><td>12.2, 12.4</td><td>F3</td></tr>
<tr><td><code>manual</code></td><td>mỗi việc tay có <code>chu</code> và <code>han</code></td><td>12.4</td><td>F4</td></tr>
<tr><td><code>build</code></td><td><code>apply</code> từ thư mục trống</td><td>12.1, 12.4</td><td>(thử thách thêm)</td></tr>
<tr><td><code>empty</code></td><td><code>plan -detailed-exitcode</code> phải thoát 0</td><td>12.3 (kiểm drift)</td><td>F5</td></tr>
<tr><td><code>rebuild</code></td><td><code>destroy</code> tầng máy, <code>apply</code> lại, so danh sách tài nguyên</td><td>12.4</td><td>F8 (bạn làm)</td></tr>
<tr><td><code>guard</code></td><td><code>destroy</code> tầng dữ liệu phải bị từ chối</td><td>12.1</td><td>F6</td></tr>
<tr><td><code>idempotent</code></td><td>chạy playbook hai lần, lần hai <code>changed=0</code></td><td>12.2</td><td>F7</td></tr>
</tbody></table>
<p>Mã máy chấm đầy đủ ở dưới. Ba quyết định thiết kế cần để ý trước khi đọc:</p>
<ul>
<li><strong>Mọi cửa độc lập</strong>: một cửa đỏ không làm máy chấm dừng. Bạn muốn thấy cả danh sách cửa đỏ một lần, đỡ sửa từng cái rồi chạy lại.</li>
<li><strong>Cửa không bao giờ ném lỗi ra ngoài</strong>: cửa sập (thiếu công cụ, tệp hỏng) được tính là cửa rớt, kèm lý do. Máy chấm "xanh vì sập" là loại hỏng nguy hiểm nhất.</li>
<li><strong>Chạy trên bản sao</strong>: máy chấm chép repo sang thư mục tạm rồi dựng và phá ở đó. Nó không bao giờ đụng bản của bạn, và kết quả không dính trạng thái cũ.</li>
</ul>
<pre><code class="language-javascript">// cham.mjs - máy chấm bài thi "dựng lại từ số 0". Node 22+, một gói: npm install js-yaml@4
// Chạy bằng: node cham.mjs repo
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
import { runPlaybookTwice } from './gia-ansible.mjs';

const ENV = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const LAYERS = ['live/10-network', 'live/20-data'];

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, { cwd, env: ENV, encoding: 'utf8' });
  return { code: r.status ?? 1, text: &#96;&#36;{r.stdout ?? ''}&#36;{r.stderr ?? ''}&#96; };
}
const tf = (cwd, ...a) =&gt; run('terraform', [...a, ...(a[0] === 'output' ? [] : ['-no-color'])], cwd);
const apply = (cwd) =&gt; tf(cwd, 'apply', '-auto-approve', '-input=false');

// Mỗi cửa trả về { ok, note }. Cửa không bao giờ ném lỗi ra ngoài: cửa sập thì tính là cửa rớt.
const GATES = [
  ['fmt', 'terraform fmt -check', (w) =&gt; {
    const r = run('terraform', ['fmt', '-check', '-recursive', '-no-color'], w);
    return { ok: r.code === 0, note: r.code === 0 ? '' : &#96;unformatted: &#36;{r.text.trim().split('&#92;n').join(', ')}&#96; };
  }],
  ['validate', 'terraform init + validate', (w) =&gt; {
    for (const l of LAYERS) {
      const cwd = path.join(w, l);
      const i = tf(cwd, 'init', '-input=false');
      const v = i.code === 0 ? tf(cwd, 'validate') : i;
      if (v.code !== 0) return { ok: false, note: &#96;&#36;{l}: &#36;{v.text.trim().split('&#92;n')[0]}&#96; };
    }
    return { ok: true, note: '' };
  }],
  ['secrets', 'gitleaks (no secret in the files)', (w) =&gt; {
    const rep = path.join(w, '..', 'gitleaks.json');
    const g = run('gitleaks', ['dir', w, '--no-banner', '--redact', '--report-format', 'json', '--report-path', rep], w);
    // Thư mục không có cũng thoát bằng mã 1 (giống "có lộ bí mật"), nên chỉ nhìn mã thoát là chưa đủ:
    // câu trả lời "sạch" phải kèm bằng chứng là công cụ đã quét được thứ gì đó.
    if (!/scanned ~[1-9][0-9]* bytes/.test(g.text)) return { ok: false, note: 'gitleaks did not say it scanned anything' };
    const found = fs.existsSync(rep) ? JSON.parse(fs.readFileSync(rep, 'utf8')) : [];
    return { ok: found.length === 0, note: found.map((f) =&gt; &#96;&#36;{f.RuleID} in &#36;{f.File.replace(w + path.sep, '')}&#96;).join('; ') };
  }],
  ['shell', 'shellcheck on scripts/*.sh', (w) =&gt; {
    const files = fs.readdirSync(path.join(w, 'scripts')).filter((f) =&gt; f.endsWith('.sh')).map((f) =&gt; path.join('scripts', f));
    const r = run('shellcheck', ['--format=gcc', ...files], w);
    return { ok: r.code === 0, note: r.code === 0 ? '' : r.text.trim().split('&#92;n')[0] };
  }],
  ['manual', 'every manual step has an owner and a date', (w) =&gt; {
    const steps = yaml.load(fs.readFileSync(path.join(w, 'so-viec-tay.yml'), 'utf8')) ?? [];
    const bad = steps.filter((s) =&gt; !s.chu || !s.han).map((s) =&gt; s.buoc);
    return { ok: bad.length === 0, note: bad.map((b) =&gt; &#96;no owner/date: "&#36;{b}"&#96;).join('; ') };
  }],
  ['build', 'apply from zero', (w) =&gt; {
    for (const l of LAYERS) {
      const cwd = path.join(w, l);
      if (!fs.existsSync(path.join(cwd, '.terraform'))) tf(cwd, 'init', '-input=false');
      const r = apply(cwd);
      if (r.code !== 0) return { ok: false, note: &#96;&#36;{l}: &#36;{(r.text.match(/Error: .*/) ?? ['apply failed'])[0]}&#96; };
    }
    return { ok: true, note: '' };
  }],
  ['empty', 'second plan is empty', (w) =&gt; {
    for (const l of LAYERS) {
      const r = tf(path.join(w, l), 'plan', '-detailed-exitcode', '-input=false');
      if (r.code !== 0) return { ok: false, note: &#96;&#36;{l}: plan exit code &#36;{r.code} (0 = empty, 2 = changes)&#96; };
    }
    return { ok: true, note: '' };
  }],
  ['rebuild', 'destroy the machine layer, rebuild, same resources', (w) =&gt; {
    const cwd = path.join(w, LAYERS[0]);
    const before = tf(cwd, 'state', 'list').text;
    const d = tf(cwd, 'destroy', '-auto-approve', '-input=false');
    if (d.code !== 0) return { ok: false, note: 'destroy failed' };
    const a = apply(cwd);
    if (a.code !== 0) return { ok: false, note: &#96;rebuild failed: &#36;{(a.text.match(/Error: .*/) ?? ['?'])[0]}&#96; };
    const after = tf(cwd, 'state', 'list').text;
    return { ok: before === after, note: before === after ? '' : 'resource list changed after rebuild' };
  }],
  ['guard', 'destroying the data layer is refused', (w) =&gt; {
    const r = tf(path.join(w, LAYERS[1]), 'destroy', '-auto-approve', '-input=false');
    const refused = r.code !== 0 &amp;&amp; r.text.includes('Instance cannot be destroyed');
    return { ok: refused, note: refused ? '' : 'the data layer was destroyed (or failed for another reason)' };
  }],
  ['idempotent', 'playbook: second run changes nothing', (w) =&gt; {
    const [first, second] = runPlaybookTwice(path.join(w, 'playbooks/site.yml'), path.join(w, '..', 'fake-root'));
    return { ok: second.changed === 0, note: &#96;run 1 changed=&#36;{first.changed}, run 2 changed=&#36;{second.changed}&#96; };
  }],
];

export function grade(repo, { quiet = false } = {}) {
  const base = path.resolve(fs.mkdtempSync(path.join(process.env.CHAM_TMP ?? os.tmpdir(), 'cham-')));
  const w = path.join(base, 'repo');
  fs.cpSync(repo, w, { recursive: true });
  const rows = [];
  for (const [id, label, fn] of GATES) {
    const t0 = performance.now();
    let r;
    try { r = fn(w); } catch (e) { r = { ok: false, note: &#96;crashed: &#36;{e.message}&#96; }; }
    const s = ((performance.now() - t0) / 1000).toFixed(1);
    rows.push({ id, ok: r.ok, note: r.note });
    if (!quiet) console.log(&#96;&#36;{r.ok ? 'PASS' : 'FAIL'}  &#36;{id.padEnd(10)} &#36;{label}  (&#36;{s} s)&#36;{r.note ? &#96;&#92;n        &#36;{r.note}&#96; : ''}&#96;);
  }
  fs.rmSync(base, { recursive: true, force: true });
  return rows;
}

if (process.argv[1] &amp;&amp; import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const rows = grade(process.argv[2] ?? 'repo');
  const bad = rows.filter((r) =&gt; !r.ok);
  console.log(&#96;&#92;n&#36;{rows.length - bad.length}/&#36;{rows.length} gates passed&#96;);
  process.exit(bad.length ? 1 : 0);
}</code></pre>
<p>Quy tắc mô phỏng Ansible nằm trong một tệp riêng, vì đây là chỗ <strong>không phải Ansible thật</strong>. Tệp này chỉ áp dụng quy tắc idempotent của bốn module (lấy theo tài liệu <a href="https://docs.ansible.com/ansible/latest/index.html" target="_blank" rel="noopener">docs.ansible.com</a>) lên một thư mục giả: <code>file</code> với <code>state: directory</code> thì không đổi nếu thư mục đã có; <code>copy</code> với <code>content</code> thì không đổi nếu nội dung đã giống; <code>lineinfile</code> không đổi nếu dòng đã có; <code>command</code> có <code>creates</code> thì bị bỏ qua nếu đường dẫn đã tồn tại, còn không có <code>creates</code> thì luôn báo <code>changed</code>. Nó <strong>bỏ qua</strong> mọi thứ khác: không SSH, không chạy lệnh, không quyền sở hữu, không biến, không handler. Nó cũng <strong>không kiểm điểm này</strong>: <code>lineinfile</code> thật có <code>create: false</code> mặc định và báo lỗi khi tệp chưa tồn tại, còn mô phỏng tự tạo tệp nếu thiếu. Vì vậy task <code>/etc/motd</code> trong <code>site.yml</code> khai <code>create: true</code>, để playbook cũng chạy đúng trên Ansible thật.</p>
<pre><code class="language-javascript">// gia-ansible.mjs - MÔ PHỎNG cách các module Ansible quyết định "changed" hay "ok".
// Đây KHÔNG phải Ansible: nó không chạy lệnh nào và không mở kết nối SSH nào.
// Nó chỉ áp quy tắc idempotent của file, copy, lineinfile và command/shell lên một thư mục gốc giả.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const RULES = 'https://docs.ansible.com/ansible/latest/collections/ansible/builtin/';

function runTask(task, root) {
  const at = (p) =&gt; path.join(root, p);
  const [module] = Object.keys(task).filter((k) =&gt; k.startsWith('ansible.builtin.'));
  const a = task[module] ?? {};
  switch (module) {
    case 'ansible.builtin.file': {
      if (fs.existsSync(at(a.path))) return 'ok';
      fs.mkdirSync(at(a.path), { recursive: true });
      return 'changed';
    }
    case 'ansible.builtin.copy': {
      const f = at(a.dest);
      if (fs.existsSync(f) &amp;&amp; fs.readFileSync(f, 'utf8') === a.content) return 'ok';
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, a.content);
      return 'changed';
    }
    case 'ansible.builtin.lineinfile': {
      const f = at(a.path);
      const text = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
      if (text.split('&#92;n').includes(a.line)) return 'ok';
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, &#96;&#36;{text}&#36;{text &amp;&amp; !text.endsWith('&#92;n') ? '&#92;n' : ''}&#36;{a.line}&#92;n&#96;);
      return 'changed';
    }
    case 'ansible.builtin.command':
    case 'ansible.builtin.shell': {
      const creates = typeof a === 'string' ? undefined : a.creates;
      if (creates &amp;&amp; fs.existsSync(at(creates))) return 'ok'; // the documented skip rule of "creates"
      if (creates) fs.mkdirSync(at(creates), { recursive: true }); // giả định lệnh tạo ra đúng đường dẫn đó
      return 'changed'; // without "creates" a command always reports changed
    }
    default:
      throw new Error(&#96;module not simulated: &#36;{module}&#96;);
  }
}

export function runPlaybook(file, root) {
  const plays = yaml.load(fs.readFileSync(file, 'utf8'));
  const recap = { ok: 0, changed: 0 };
  for (const play of plays) for (const task of play.tasks) recap[runTask(task, root)]++;
  return recap;
}

export function runPlaybookTwice(file, root) {
  fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(root, { recursive: true });
  return [runPlaybook(file, root), runPlaybook(file, root)];
}

if (process.argv[1] &amp;&amp; import.meta.url.endsWith(path.basename(process.argv[1]))) {
  console.log(&#96;SIMULATION (not real Ansible) - rules from &#36;{RULES}&#96;);
  const root = path.join(process.env.CHAM_TMP ?? '.', 'fake-root');
  const [one, two] = runPlaybookTwice(process.argv[2] ?? 'repo/playbooks/site.yml', root);
  console.log(&#96;run 1: ok=&#36;{one.ok} changed=&#36;{one.changed}&#96;);
  console.log(&#96;run 2: ok=&#36;{two.ok} changed=&#36;{two.changed}&#96;);
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>

<h3>Chạy thử 1: repo gốc qua mười cửa</h3>
<pre><code class="language-bash">node cham.mjs repo</code></pre>
<div class="out">PASS  fmt        terraform fmt -check  (0.0 s)
PASS  validate   terraform init + validate  (0.1 s)
PASS  secrets    gitleaks (no secret in the files)  (0.0 s)
PASS  shell      shellcheck on scripts/*.sh  (0.0 s)
PASS  manual     every manual step has an owner and a date  (0.0 s)
PASS  build      apply from zero  (0.2 s)
PASS  empty      second plan is empty  (0.1 s)
PASS  rebuild    destroy the machine layer, rebuild, same resources  (0.2 s)
PASS  guard      destroying the data layer is refused  (0.0 s)
PASS  idempotent playbook: second run changes nothing  (0.0 s)
        run 1 changed=4, run 2 changed=0

10/10 gates passed</div>
<p>Đây là một lần chạy trên máy soạn (macOS arm64, Node 26.8.1, Terraform 1.5.7); máy bạn sẽ ra số giây khác. Các con số giây rất nhỏ vì <code>terraform_data</code> không gọi mạng và "máy" chỉ là một dòng trong state. <strong>Đừng đọc chúng như thời gian dựng một VPS thật</strong>: với tài nguyên thật, cửa <code>build</code> và <code>rebuild</code> là cửa chậm nhất, tính bằng phút. Vì vậy ở công ty người ta chạy nhóm tĩnh trên mọi PR (rẻ), còn nhóm dựng và chứng minh chạy ở môi trường thử hoặc theo lịch.</p>
<p>Dòng <code>run 1 changed=4, run 2 changed=0</code> là bằng chứng idempotent: lần đầu playbook sửa bốn thứ, lần hai thấy mọi thứ đã đúng và không làm gì. Đó là "người quản gia ghé lần hai: nhà đã gọn thì bỏ qua", đúng như bài 7.3 đã dạy.</p>

<h3>Chạy thử 2: bảy lỗi cài sẵn</h3>
<p><code>loi-cai-san.mjs</code> chép repo sang thư mục tạm, cài MỘT lỗi, chấm, rồi so xem tập cửa đỏ có <strong>đúng bằng</strong> cửa ta mong đợi không (không thừa, không thiếu). Chỉ ghi "bắt được" khi đúng một cửa đỏ và đó là cửa đã dự đoán.</p>
<pre><code class="language-javascript">// loi-cai-san.mjs - cài bảy lỗi đã biết, mỗi lần một lỗi, và kiểm máy chấm có bắt được từng lỗi
// đúng cửa ta mong đợi hay không. Máy chấm chưa từng được cho xem một lỗi thì chưa được kiểm.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { grade } from './cham.mjs';

const edit = (w, file, from, to) =&gt; {
  const p = path.join(w, file);
  const text = fs.readFileSync(p, 'utf8');
  if (!text.includes(from)) throw new Error(&#96;fault does not apply: &#36;{from}&#96;);
  fs.writeFileSync(p, text.replaceAll(from, to)); // replaceAll: thay mọi bản sao của dòng đó
};
// Token giả được ghép lúc chạy từ các mảnh, nên tệp này không chứa sẵn chuỗi nào trông như token thật.
const fakeToken = () =&gt; ['gh', 'p_'].join('') + crypto.randomBytes(27).toString('base64url').replace(/[-_]/g, 'x').slice(0, 36);

const FAULTS = [
  ['F1', 'misaligned "="', 'fmt', (w) =&gt; edit(w, 'live/10-network/main.tf', 'type    = string&#92;n  default = "ubuntu', 'type = string&#92;n  default = "ubuntu')],
  ['F2', 'a token in the code', 'secrets', (w) =&gt; fs.appendFileSync(path.join(w, 'live/10-network/main.tf'), &#96;&#92;n# deploy key: &#36;{fakeToken()}&#92;n&#96;)],
  ['F3', 'unquoted $URL', 'shell', (w) =&gt; edit(w, 'scripts/smoke.sh', '--max-time 10 "$URL"', '--max-time 10 $URL')],
  ['F4', 'manual step without owner', 'manual', (w) =&gt; edit(w, 'so-viec-tay.yml', '  chu: "Cuong"&#92;n  han: "2026-12-27"', '  han: "2026-12-27"')],
  ['F5', 'timestamp() in an input', 'empty', (w) =&gt; edit(w, 'live/10-network/main.tf', 'proxied = each.value.proxied&#92;n', 'proxied = each.value.proxied&#92;n    seen    = timestamp()&#92;n')],
  ['F6', 'prevent_destroy removed', 'guard', (w) =&gt; edit(w, 'live/20-data/main.tf', '    prevent_destroy = true&#92;n', '    prevent_destroy = false&#92;n')],
  ['F7', 'shell task without creates', 'idempotent', (w) =&gt; edit(w, 'playbooks/site.yml', 'ansible.builtin.command:&#92;n        cmd: mkdir -p /opt/labflow/data&#92;n        creates: /opt/labflow/data', 'ansible.builtin.shell:&#92;n        cmd: echo run &gt;&gt; /opt/labflow/run.log')],
];

export function tryFaults(repo, faults = FAULTS) {
  let right = 0;
  for (const [id, what, expected, plant] of faults) {
    const w = fs.mkdtempSync(path.join(process.env.CHAM_TMP ?? os.tmpdir(), 'fault-'));
    fs.cpSync(repo, w, { recursive: true });
    plant(w);
    const failed = grade(w, { quiet: true }).filter((r) =&gt; !r.ok).map((r) =&gt; r.id);
    fs.rmSync(w, { recursive: true, force: true });
    const caught = failed.length === 1 &amp;&amp; failed[0] === expected;
    if (caught) right++;
    console.log(&#96;&#36;{id}  &#36;{what.padEnd(28)} expected: &#36;{expected.padEnd(10)} failed: &#36;{(failed.join(', ') || '(none)').padEnd(10)} &#36;{caught ? 'CAUGHT' : 'MISSED'}&#96;);
  }
  console.log(&#96;&#92;n&#36;{right}/&#36;{faults.length} faults caught at exactly the expected gate&#96;);
  return right === faults.length;
}

if (process.argv[1] &amp;&amp; import.meta.url.endsWith(path.basename(process.argv[1]))) {
  process.exit(tryFaults(process.argv[2] ?? 'repo') ? 0 : 1);
}</code></pre>
<p>Token giả của F2 được ghép từ hai mảnh lúc chạy, và trong bài này chỉ hiện dạng che <code>ghp_****…</code>. Không bao giờ dán một chuỗi trông như token thật vào tệp của repo, kể cả để thử: kho mã có thể bị chặn đẩy, và công cụ quét sẽ báo động giả hằng ngày.</p>
<pre><code class="language-bash">node loi-cai-san.mjs repo</code></pre>
<div class="out">F1  misaligned "="               expected: fmt        failed: fmt        CAUGHT
F2  a token in the code          expected: secrets    failed: secrets    CAUGHT
F3  unquoted $URL                expected: shell      failed: shell      CAUGHT
F4  manual step without owner    expected: manual     failed: manual     CAUGHT
F5  timestamp() in an input      expected: empty      failed: empty      CAUGHT
F6  prevent_destroy removed      expected: guard      failed: guard      CAUGHT
F7  shell task without creates   expected: idempotent failed: idempotent CAUGHT

7/7 faults caught at exactly the expected gate</div>
<table><thead><tr><th>Lỗi</th><th>Cài gì</th><th>Cửa bắt</th><th>Vì sao các cửa khác vẫn xanh</th></tr></thead><tbody>
<tr><td>F1</td><td><code>type = string</code> lệch cột <code>=</code></td><td><code>fmt</code></td><td>Terraform đọc được tệp lệch cột, chỉ <code>fmt</code> thấy</td></tr>
<tr><td>F2</td><td>một "khoá triển khai" giả trong chú thích</td><td><code>secrets</code></td><td>Chú thích không ảnh hưởng gì tới Terraform, nên chỉ máy quét bí mật thấy</td></tr>
<tr><td>F3</td><td><code>$URL</code> không có nháy kép</td><td><code>shell</code></td><td>Script vẫn chạy với URL bình thường; lỗi chỉ nổ khi URL có khoảng trắng</td></tr>
<tr><td>F4</td><td>một việc tay mất <code>chu</code></td><td><code>manual</code></td><td>Sổ việc tay là YAML hợp lệ; thiếu người chịu trách nhiệm là lỗi về <em>quy trình</em></td></tr>
<tr><td>F5</td><td><code>seen = timestamp()</code> trong <code>input</code></td><td><code>empty</code></td><td><code>apply</code> vẫn thành công; chỉ plan lần hai lộ ra</td></tr>
<tr><td>F6</td><td>gỡ <code>prevent_destroy</code> khỏi cả hai bucket</td><td><code>guard</code></td><td>Cấu hình vẫn hợp lệ; chỉ lệnh xoá thật mới cho thấy chốt đã mất</td></tr>
<tr><td>F7</td><td>task <code>shell</code> không có <code>creates</code></td><td><code>idempotent</code></td><td>Playbook chạy lần đầu thành công; chỉ chạy lần hai mới lộ</td></tr>
</tbody></table>
<h4>Nhìn tận mắt F5: vì sao "apply xanh" chưa đủ</h4>
<p>F5 là lỗi nên hiểu kỹ nhất. <code>timestamp()</code> trả về giờ hiện tại, và Terraform chỉ biết giá trị của nó vào lúc <em>apply</em>. Vì thế mỗi lần plan, trường <code>seen</code> luôn "sẽ khác". Output dưới đây là Terraform thật: apply xong, plan ngay lập tức vẫn đòi sửa cả ba bản ghi.</p>
<div class="out">=== F5: apply, then plan again (input has seen = timestamp())
  # terraform_data.dns["ssh"] will be updated in-place
          ~ seen    = "2026-12-09T11:09:42Z" -&gt; (known after apply)
  # terraform_data.dns["web"] will be updated in-place
          ~ seen    = "2026-12-09T11:09:42Z" -&gt; (known after apply)
  # terraform_data.dns["www"] will be updated in-place
          ~ seen    = "2026-12-09T11:09:42Z" -&gt; (known after apply)
Plan: 0 to add, 3 to change, 0 to destroy.
exit code: 2
…</div>
<p>Mã thoát <code>2</code> của <code>plan -detailed-exitcode</code> nghĩa là "có thay đổi sẽ làm" (0 là rỗng, 1 là lỗi). Hậu quả ngoài đời: nếu đường ống chạy kiểm drift hằng đêm (bài 12.3), nó sẽ <strong>báo drift đỏ mỗi đêm</strong> dù không ai sửa gì. Đội học cách phớt lờ báo động, và đến ngày có drift thật thì không ai nhìn. Một cấu hình "không ổn định" làm hỏng cả hệ thống cảnh báo.</p>
<h4>Nhìn F7: Ansible chạy lần hai</h4>
<p>Quy tắc đã nói ở trên được áp dụng lên playbook gốc. Output dưới (dòng đầu tự khai là mô phỏng) cho thấy bốn việc chạy lần đầu và bỏ qua hết ở lần hai. Với F7, việc <code>shell</code> không có <code>creates</code> luôn báo <code>changed</code>, nên lần hai vẫn đếm 1 và cửa <code>idempotent</code> đỏ (dòng F7 ở trên).</p>
<div class="out">SIMULATION (not real Ansible) - rules from https://docs.ansible.com/ansible/latest/collections/ansible/builtin/
run 1: ok=0 changed=4
run 2: ok=4 changed=0</div>
<div class="callout warn"><p><strong>Đây là mô phỏng, không phải Ansible thật.</strong> Nó giữ đúng quy tắc idempotent của bốn module và bỏ qua toàn bộ phần còn lại (SSH, quyền, biến, handler, kiểm tra cú pháp module). Khi chạy <code>ansible-playbook</code> thật trên máy ảo của bạn, kết quả cần thấy là dòng tổng kết <code>changed=0</code> ở lần chạy thứ hai; xem bài 12.2 để chạy thật. Ansible không có trên máy soạn nên bài không in output thật của nó.</p></div>

<h3>Chạy thử 3: lần máy chấm hụt hai lỗi</h3>
<p>Khi soạn bài này, <strong>lần chạy đầu của chính máy chấm hụt 2 trong 7 lỗi</strong> (5/7). Cả hai đều là lỗi của máy chấm, không phải của repo, và chúng là bài học đáng giá nhất của lab.</p>
<ul>
<li><strong>F2 hụt vì máy chấm quét... thư mục không tồn tại.</strong> Đường dẫn tạm là đường dẫn tương đối, nhưng gitleaks được chạy ở một thư mục khác nên không tìm thấy thư mục cần quét. Công cụ in một dòng lỗi và thoát, nhưng cửa chỉ kiểm "có báo cáo rò rỉ không", và không có báo cáo nghĩa là "sạch". Cửa xanh trong khi chưa quét gì.</li>
<li><strong>F6 hụt vì lỗi cài sẵn của bài chỉ gỡ <code>prevent_destroy</code> khỏi MỘT trong hai bucket.</strong> Terraform vẫn từ chối xoá, vì bucket còn lại vẫn có chốt. Cửa <code>guard</code> đúng khi xanh, nhưng repo đã bị bảo vệ một nửa, và cửa chưa phân biệt được "bảo vệ đủ" với "bảo vệ còn sót". Sửa là gỡ cả hai (đó là F6 hiện tại), và là một thử thách thêm: cho cửa <code>guard</code> kiểm từng tài nguyên.</li>
</ul>
<p>Dưới đây là hai ca hụt được dựng lại có chủ ý. Lưu ý dòng đầu: gitleaks thoát với mã <code>1</code> khi thư mục không tồn tại, <em>cùng mã với "tìm thấy bí mật"</em>. Vì thế mã thoát một mình không đủ, và máy chấm hiện tại đòi thêm bằng chứng là công cụ đã nói "scanned ~… bytes".</p>
<div class="out">$ gitleaks dir folder-that-does-not-exist --no-banner
FTL stat folder-that-does-not-exist: no such file or directory
exit code: 1  (the same code as "leaks found" - the exit code alone cannot tell them apart)

planted: prevent_destroy = false on uploads only (backups still true)
gates failed: (none)
guard gate: PASS - destroy was still refused</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cổng xanh vì công cụ không chạy.</strong> Cổng "không tìm thấy gì" và cổng "không quét được gì" cho cùng một kết quả nếu bạn chỉ nhìn danh sách phát hiện. Với mọi công cụ quét, hãy đòi hai thứ: <strong>bằng chứng nó đã chạy</strong> (số tệp, số byte đã quét, hoặc một tệp mồi đã bị bắt) và <strong>một lỗi cài sẵn</strong> mà nó phải bắt. Nếu cổng của bạn chưa từng đỏ, bạn chưa biết nó có thể đỏ.</p></div>

<h3>Gợi ý ba bậc</h3>
<p>Tự làm trước. Kẹt mới mở bậc 1, rồi 2, rồi 3.</p>
<h4>Bậc 1: hướng nghĩ</h4>
<p>Với Yêu cầu 5: cửa <code>rebuild</code> bắt kiểu lỗi "dựng được lần đầu, lần hai thì chết". Hãy nghĩ tới thứ mà bước <code>destroy</code> <em>không dọn</em>: tệp, thư mục, tiến trình mà một lệnh chạy lúc tạo máy để lại ngoài sổ state.</p>
<h4>Bậc 2: gần hơn</h4>
<p>Trong <code>terraform_data</code> có thể thêm khối <code>provisioner "local-exec"</code> chạy một lệnh shell khi tạo. Lệnh nào <em>thất bại khi chạy lần hai</em>? Thử <code>mkdir</code> một thư mục cố định (không có <code>-p</code>).</p>
<h4>Bậc 3: gần lời giải</h4>
<p>Thêm <code>provisioner "local-exec" { command = "mkdir .trace" }</code> vào tài nguyên máy. Lần dựng đầu tạo <code>.trace</code>. <code>destroy</code> xoá tài nguyên khỏi state nhưng không xoá thư mục. Lần dựng lại, <code>mkdir</code> báo "File exists" và apply chết. Sửa bằng <code>mkdir -p</code>.</p>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Repo gốc 10/10 cửa</td><td>2</td><td>Output của bạn có <code>10/10 gates passed</code>; bạn nói được mỗi cửa kiểm gì</td></tr>
<tr><td>7/7 lỗi cài sẵn bị bắt</td><td>2</td><td>Output có <code>7/7 faults caught</code>; bảng "lỗi nào, cửa nào" viết bằng lời của bạn</td></tr>
<tr><td>Giải thích F5</td><td>1,5</td><td>Nêu được: <code>timestamp()</code> chỉ biết lúc apply, plan lần hai thấy khác, mã thoát 2, hậu quả với kiểm drift hằng đêm</td></tr>
<tr><td>Hiểu hai ca hụt</td><td>1,5</td><td>Nêu được cả hai nguyên nhân (quét thư mục không có; bảo vệ một nửa) và cách chặn</td></tr>
<tr><td>Lỗi cài sẵn thứ 8</td><td>2</td><td>Có output một lần máy chấm BẮT (đúng một cửa đỏ, đúng cửa dự đoán) và một lần CHO QUA sau khi sửa</td></tr>
<tr><td>Trung thực về mô phỏng</td><td>1</td><td>Bài nộp ghi rõ cửa nào dùng công cụ thật, cửa nào là mô phỏng</td></tr>
</tbody></table>

<h3>Máy chấm bắt được gì, và KHÔNG bắt được gì</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bắt được</span><span class="lz-v">cú pháp, định dạng, bí mật lộ trong tệp, script shell nguy hiểm, việc tay vô chủ, cấu hình dựng được lần đầu mà vỡ lần hai, cấu hình tự đổi mỗi lần plan, tầng dữ liệu mất chốt chống xoá, playbook không idempotent.</span></div>
<div class="lz-layer"><span class="lz-k">KHÔNG bắt được</span><span class="lz-v">cấu hình đúng cú pháp nhưng sai ý (đổi cổng SSH từ 22 sang 2222 mà firewall vẫn mở 22: mọi cửa vẫn xanh); sao lưu có thật sự khôi phục được không (cần diễn tập, bài 12.4); quyền của token quá rộng; khác biệt giữa "đồ thế" và nhà cung cấp thật (độ trễ, giới hạn API, lỗi từng phần); cửa bị sửa để luôn xanh.</span></div>
<div class="lz-layer"><span class="lz-k">Nền của mọi cửa</span><span class="lz-v">Một con người quyết định cửa nào đáng có và đọc kết quả. Máy chấm rút ngắn việc kiểm, không thay được phán đoán.</span></div>
</div>
<p>Ba sự cố thật đặt ranh giới này vào ngữ cảnh (chỉ nêu đúng mức nguồn chính thức cho phép):</p>
<ul>
<li><strong>GitLab.com, 31/01/2017</strong> (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem chính thức của GitLab</a>): trong lúc xử lý sự cố nhân bản, một kỹ sư xoá nhầm dữ liệu trên máy CSDL chính. GitLab.com ngừng nhiều giờ và mất vĩnh viễn các thay đổi dữ liệu trong khoảng 17:20–00:00 UTC; bản snapshot dùng được là bản một kỹ sư tạo tay khoảng 6 giờ trước đó, vì nhiều cơ chế sao lưu khác không chạy được như mọi người tưởng. Bài học cho lab: cửa <code>guard</code> và <code>rebuild</code> chặn được "xoá nhầm một lệnh", nhưng chỉ một buổi <em>diễn tập phục hồi</em> mới chứng minh sao lưu dùng được, và máy chấm này không làm thay việc đó.</li>
<li><strong>S3 us-east-1, 02/2017</strong> (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">thông báo sau sự cố của AWS</a>): một lệnh vận hành chạy với tham số gõ sai gỡ nhiều máy hơn dự định. Ý của bài: thao tác phá lớn nên đi qua một cánh cửa chậm và có người xem (plan có duyệt, chốt như <code>prevent_destroy</code>), không nằm ở một dòng gõ vội.</li>
<li><strong>Knight Capital, 2012</strong> (chỉ nói định tính, không có trang chính thức đọc được lúc soạn): một công ty giao dịch mất rất nhiều tiền vì trong các máy chủ có một máy không được cập nhật giống những máy còn lại. Đó là loại lỗi mà "dựng lại mọi máy từ cùng một mã" và cửa <code>rebuild</code> sinh ra để loại bỏ, nhưng chỉ khi bạn <em>thật sự dựng lại</em> chứ không vá tay từng máy.</li>
</ul>
<h4>Góc kẻ xấu: người bị chấm không được sửa đề thi</h4>
<p>Giả sử bạn đặt máy chấm vào chính repo và cho nó chạy trên mỗi pull request. Một PR sửa <code>cham.mjs</code> để mọi cửa trả <code>ok: true</code> sẽ cho cả PR đó qua cổng. (Người sửa vô tình hay cố ý, kết quả đều giống nhau.) Cách phòng: <strong>máy chấm chạy từ nhánh chính, không từ nhánh của PR</strong>; tệp máy chấm có người chủ riêng (<code>CODEOWNERS</code> của GitHub) và thay đổi nó cần người duyệt khác; và bộ lỗi cài sẵn chạy mỗi khi máy chấm bị sửa, để phát hiện nó "ngủ gật". Đường ống ở 12.3 có cùng nguyên tắc: workflow của PR không được tự cấp thêm quyền cho mình.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu tài nguyên thật chậm (VPS thật, tạo bucket thật)?</strong> Tách hai tầng chạy: nhóm tĩnh trên mọi pull request (giây), nhóm dựng và chứng minh ở môi trường thử, theo lịch hằng đêm hoặc trước khi phát hành. Đừng bỏ cửa vì chậm; hãy đổi <em>nơi và lúc</em> nó chạy.</li>
<li><strong>Nếu một cửa đỏ vì nhà cung cấp đổi hành vi, không phải vì bạn sửa gì?</strong> Đó là tín hiệu thật: hạ tầng của bạn phụ thuộc vào thứ đã đổi. Ghim phiên bản provider (bài 6.3), đọc ghi chú phát hành, nâng từng bậc, và để cửa đỏ làm đúng việc của nó.</li>
<li><strong>Nếu bạn muốn "tạm tắt" một cửa cho kịp hạn?</strong> Cửa tắt không có ngày bật lại là cửa đã chết. Nếu buộc phải tắt, ghi vào sổ việc tay một dòng có người chịu trách nhiệm và hạn bật lại, đúng như cửa <code>manual</code> đòi.</li>
<li><strong>Nếu repo có bí mật thật đã lỡ commit?</strong> Cửa <code>secrets</code> chỉ báo; xoá khỏi tệp chưa đủ vì lịch sử git vẫn giữ. Xoay (đổi) bí mật ngay; xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy lên VPS, bài 4.4</a> (bí mật lỡ vào lịch sử git là bí mật đã lộ).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Ở dự án outsourcing, hạ tầng thường <strong>không phải bạn viết</strong>: bạn nhận lại repo Terraform hoặc Ansible của đội trước, của chính khách hàng, hoặc của một dự án đã chạy nhiều năm. Tuần đầu của intern DevOps thường như sau:</p>
<ol>
<li><strong>Chỉ đọc trước.</strong> Chạy <code>fmt</code>, <code>validate</code>, và <code>plan</code> trên môi trường dev. Chưa <code>apply</code> gì, và hỏi ai giữ quyền ghi vào state trước khi bạn thử bất cứ thứ gì.</li>
<li><strong>Đọc plan như bản dự toán.</strong> Plan của repo kế thừa thường không rỗng ngay từ ngày đầu (drift do người cũ sửa tay). Ghi lại từng dòng khác và hỏi, đừng "apply cho sạch".</li>
<li><strong>Mọi thay đổi qua pull request</strong> có bản plan đính kèm và một người review; apply từ đường ống có duyệt (bài 12.3), không từ laptop.</li>
<li><strong>Chạy cổng như mười cửa ở lab này</strong>, đặt trong đường ống mà khách chọn: GitHub Actions, GitLab CI hoặc Jenkins. Khác nơi chạy, cùng cổng. Khoá <a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> dạy từng nền tảng, và <a href="/courses/devsecops">DevSecOps</a> dạy quét sâu hơn.</li>
<li><strong>Runbook</strong> cho state hỏng, khoá kẹt, token hết hạn, và cho buổi diễn tập phục hồi định kỳ. Người mới nhất thường là người được giao viết runbook, vì họ là người duy nhất chưa quen với "ai cũng biết".</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<h4>1. (intern/fresher) "Làm sao biết một repo Terraform thật sự dựng lại được?"</h4>
<p><strong>Trả lời mẫu:</strong> Apply từ môi trường trống, rồi plan lại và đòi kết quả rỗng (<code>plan -detailed-exitcode</code> thoát 0); sau đó xoá phần bỏ đi được, dựng lại, và so xem ra cùng bộ tài nguyên. Muốn chắc hơn thì diễn tập dựng cả hệ thống có bấm giờ.</p>
<p><strong>Hỏi đào sâu:</strong> "Plan rỗng đã đủ chưa?" Chưa. Plan so mã với trạng thái thật của các resource Terraform quản lý; nó không thấy thứ ngoài các resource đã khai báo (bí mật đặt tay, dữ liệu, cấu hình trong máy). Chỉ dựng lại từ số 0 mới lộ chúng. <strong>Lỗi hay gặp:</strong> trả lời "apply không lỗi là xong".</p>
<h4>2. (intern/fresher) "Playbook Ansible chạy lần hai vẫn báo changed. Vì sao, sửa thế nào?"</h4>
<p><strong>Trả lời mẫu:</strong> Thường là task <code>shell</code>/<code>command</code> không có điều kiện: Ansible không biết lệnh đó có đổi gì không nên luôn báo changed. Sửa bằng <code>creates</code> (bỏ qua nếu đường dẫn đã có), hoặc <code>changed_when</code>, hoặc tốt hơn là dùng module chuyên dụng (<code>file</code>, <code>copy</code>, <code>lineinfile</code>) vì chúng tự biết trạng thái đích.</p>
<p><strong>Hỏi đào sâu:</strong> "Vì sao idempotent quan trọng?" Vì chạy lại phải an toàn: sau khi chạy dở, sau khi người khác chạy, và để kiểm drift bằng cách chạy lại. <strong>Lỗi hay gặp:</strong> dùng <code>shell</code> cho mọi thứ vì quen bash.</p>
<h4>3. (1–2 năm) "Plan lần hai ra thay đổi dù không ai sửa gì. Nguyên nhân?"</h4>
<p><strong>Trả lời mẫu:</strong> Ba nhóm: giá trị không ổn định trong cấu hình (<code>timestamp()</code>, <code>uuid()</code>), provider chuẩn hoá giá trị khác với cách bạn viết, hoặc drift thật do ai đó sửa tay. Đọc các dòng <code>~</code> trong plan để biết trường nào đổi.</p>
<p><strong>Hỏi đào sâu:</strong> "Làm sao tách drift thật khỏi cấu hình không ổn định?" Chạy plan hai lần liên tiếp ngay sau apply: nếu vẫn đổi thì lỗi nằm ở cấu hình; nếu chỉ đổi sau khi có người động vào thì đó là drift. <strong>Lỗi hay gặp:</strong> rắc <code>ignore_changes</code> khắp nơi cho plan "xanh", giấu luôn cả drift thật.</p>
<h4>4. (3+ năm) "Thiết kế cổng kiểm cho repo hạ tầng có nhiều người cùng sửa."</h4>
<p><strong>Trả lời mẫu:</strong> Nhóm tĩnh (fmt, validate, quét bí mật, quét cấu hình, shellcheck, ansible-lint) trên mọi PR; plan đính kèm PR để người review đọc; apply chỉ sau merge và qua cổng duyệt của environment; kiểm drift hằng đêm; chốt chống xoá cho tầng dữ liệu; diễn tập dựng lại và phục hồi theo lịch. Máy chấm có chủ riêng và có bộ lỗi cài sẵn để kiểm chính nó.</p>
<p><strong>Hỏi đào sâu:</strong> "Ai được sửa cổng?" Không phải người đang bị cổng kiểm: cổng chạy từ nhánh chính, có CODEOWNERS. "Cổng xanh có nghĩa là an toàn?" Không, chỉ nghĩa là qua các kiểm tra đã nghĩ ra. <strong>Lỗi hay gặp:</strong> coi cổng xanh là bằng chứng an toàn, hoặc để cổng chạy mà không ai đọc khi nó đỏ.</p>

<h3>Với cuongthai.com: khi nào đáng làm</h3>
<p>Hôm nay cuongthai.com chạy trên một VPS với Docker Compose; ảnh Docker dựng ở máy nhà, đẩy lên GHCR, VPS kéo về và tráo, bằng script <code>deploy-nha.sh</code>; bí mật nằm ở <code>/opt/…/.env</code> trên VPS. Với quy mô này, <strong>mười cửa đầy đủ là thừa</strong>, vì chưa có Terraform hay Ansible để chấm. Nhưng ba cửa rẻ nhất đã đáng có ngay, vì chúng khớp đúng sự cố có thật của bạn:</p>
<ul>
<li><strong><code>shell</code></strong>: <code>deploy-nha.sh</code> là script quan trọng nhất của bạn; <code>shellcheck</code> chạy trong vài giây và bắt lỗi nháy, biến, cú pháp. Nhưng hãy nhìn thẳng giới hạn của nó: ngày 23/09/2026 script đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy, khiến 26 commit chưa deploy lọt lên GitHub. Đó là lỗi <em>logic</em>, <code>shellcheck</code> không thấy. Muốn bắt nó bạn phải viết thành một phép thử (cài lỗi "đẩy sai commit" và đòi cổng đỏ), đúng tinh thần F1–F8.</li>
<li><strong><code>secrets</code></strong>: quét bí mật chặn khoá lọt vào repo (<code>.env</code> của bạn nằm ở <code>/opt/…/.env</code> trên VPS, ngoài repo, đó là chỗ đúng). Còn vụ 10/10/2026 (khoá R2 thật chạy ở máy cá nhân làm rác test nằm trên bucket production, dọn tay 98 tệp) thì cổng này <strong>không bắt được</strong>: khoá không nằm trong repo. Bạn đã chữa bằng "hộp cát" khi không phải production, một chốt khác loại.</li>
<li><strong>Chạy thử cái vừa dựng</strong>: ngày 18/08/2026 nhầm Dockerfile (nền Alpine/musl, engine Prisma bản glibc) làm API chết 502 khoảng bảy phút, "build xanh không có nghĩa là ảnh chạy được". Chốt kiểm trước khi đẩy mà bạn đã thêm chính là cùng ý với nhóm cửa "chứng minh": dựng xong thì chạy thử, đừng tin mỗi dấu xanh của bước build.</li>
</ul>
<p><strong>Khi nào mới đáng dựng cả mười cửa:</strong> khi hạ tầng của bạn đã nằm trong code (Terraform/Ansible), có người thứ hai chạm vào, hoặc mất cái VPS này sẽ gây thiệt hại thật. Trước lúc đó, một VPS cùng script và một lần diễn tập "VPS biến mất thì sao" (bài 12.4) mang lại phần lớn giá trị với rất ít công.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Viết lỗi cài sẵn cho cửa <code>validate</code> (một biến không tồn tại) và cho cửa <code>build</code>. Bạn sẽ thấy nhiều cửa đỏ cùng lúc: hãy giải thích vì sao và quyết định máy chấm nên báo "lỗi gốc" thế nào.</li>
<li>Sửa cửa <code>guard</code> để thử xoá <em>từng</em> tài nguyên của tầng dữ liệu, rồi chạy lại ca "bảo vệ một nửa" ở Chạy thử 3: lần này cửa phải đỏ.</li>
<li>Đặt máy chấm vào một workflow GitHub Actions (bài 12.3 và 11.1) và thêm một cửa đo thời gian: <code>build</code> quá ngân sách thì đỏ. Ngân sách là con số bạn tự ghi từ lần đo thật đầu tiên, đừng đoán.</li>
<li>Nếu máy bạn có <code>tflint</code> hoặc <code>ansible-lint</code> (bài 10.1), thêm chúng làm cửa mới và viết lỗi cài sẵn riêng. Máy soạn của bài không có hai công cụ này nên bài không in output của chúng.</li>
</ul>

<h3>🛠 Mốc dự án 12</h3>
<p>Làm trên đề tài bạn đã đăng ký ở Mục 0 (LabFlow hoặc đề riêng). Các mốc trước cho bạn cấu hình Terraform, module, state từ xa, import, playbook, Packer và đường ống. Mốc này là mốc kết: <strong>dựng lại toàn bộ từ số 0, có bấm giờ</strong>, và chấm chính repo của bạn bằng máy chấm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chấm trước</span><span class="lz-d">Chép <code>cham.mjs</code>, đổi danh sách tầng cho khớp repo của bạn, chạy tới khi các cửa tĩnh xanh.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xoá và bấm giờ</span><span class="lz-d">Trên môi trường thử: xoá tầng máy, bật bộ bấm giờ của 12.4, dựng lại từ số 0, chờ site trả 200.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi lại bước tay</span><span class="lz-d">Mỗi lần bạn phải gõ gì đó ngoài code là một dòng trong sổ việc tay, có chủ và hạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Làm lại lần hai</span><span class="lz-d">Sau khi xử lý ít nhất hai việc tay, dựng lại lần nữa và so thời gian.</span></div>
</div>
<p><strong>Bắt buộc</strong></p>
<ol>
<li>Máy chấm của bạn chạy trên repo hạ tầng của đề tài với ít nhất 8 cửa, trong đó có <code>fmt</code>, <code>secrets</code>, <code>empty</code>, <code>guard</code> và <code>idempotent</code> hoặc cửa tương đương cho cấu hình của bạn. Dán output.</li>
<li>Ít nhất <strong>ba lỗi cài sẵn riêng của đề tài</strong>, mỗi lỗi bị bắt đúng một cửa; dán output một lần BẮT và một lần CHO QUA sau khi sửa.</li>
<li>Báo cáo hai buổi dựng lại có bấm giờ (lần 1 và lần 2): thời gian từ số 0 tới site sống, danh sách bước tay, và bạn đã loại bỏ bước tay nào giữa hai lần. Nếu bạn chưa có máy thử thật, ghi rõ "chưa chạy trên máy thật" và dùng đồ thế như 12.4; đừng ghi là đã đo trên máy thật khi chưa.</li>
<li><code>so-viec-tay.yml</code> thật của đề tài: mỗi việc có chủ và hạn, qua cửa <code>manual</code>.</li>
<li><code>docs/chuong-12.md</code> gồm: RTO đo được và cách đo; RPO bạn <em>chọn</em> và vì sao; bảng "cái gì dựng lại bằng code, cái gì không" (bí mật, dữ liệu, khoá SSH, mã băm host key…); và <strong>ba điều máy chấm của bạn không bắt được</strong>.</li>
</ol>
<p><strong>Nâng cao (tuỳ chọn)</strong>: chạy máy chấm trong GitHub Actions với plan đính kèm PR (bài 12.3); kiểm drift hằng đêm; bộ lỗi cài sẵn chạy mỗi khi tệp máy chấm đổi.</p>
<pre><code class="language-bash">node cham.mjs repo
node loi-cai-san.mjs repo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có VPS hay tài khoản Cloudflare của bạn) — trên máy bạn, cần thấy:</strong> với repo của bạn trên máy ảo hoặc zone thử, <code>node cham.mjs repo</code> in một dòng mỗi cửa (PASS hoặc FAIL kèm lý do) và dòng tổng kết <code>N/N gates passed</code>. <strong>Đạt khi:</strong> tổng kết là mọi cửa xanh, và <code>node loi-cai-san.mjs repo</code> in <code>faults caught at exactly the expected gate</code> với số bắt được bằng số lỗi bạn cài. Đừng chạy phần dựng và xoá trên hạ tầng đang phục vụ người dùng thật.</p></div>
<table><thead><tr><th>Đề tài</th><th>Mốc này cụ thể là</th></tr></thead><tbody>
<tr><td>LabFlow / web đồ án SWP391</td><td>Máy chấm cho repo LabFlow (VPS thử, DNS zone thử, bucket); buổi dựng lại bấm giờ gồm khôi phục PostgreSQL từ sao lưu</td></tr>
<tr><td>Blog, portfolio</td><td>Một tầng bucket và DNS; cửa <code>guard</code> cho bucket ảnh; dựng lại site tĩnh từ số 0 trong vài phút</td></tr>
<tr><td>API Node.js có dev và prod</td><td>Hai môi trường tách state; cửa <code>empty</code> và <code>rebuild</code> cho từng môi trường; báo cáo RTO của dev so với prod</td></tr>
<tr><td>Dịch vụ Spring Boot</td><td>Playbook triển khai Compose chạy hai lần; <code>smoke.sh</code> kiểm đường kiểm sức khoẻ của ứng dụng; cửa <code>idempotent</code></td></tr>
<tr><td>Phòng lab tại nhà</td><td>Máy ảo Multipass hoặc Vagrant làm "máy thật"; xoá và dựng lại cả máy ảo có bấm giờ</td></tr>
<tr><td>Tự chọn</td><td>Đủ năm mục bắt buộc ở trên</td></tr>
</tbody></table>
<p><strong>Đạt khi:</strong> output máy chấm trên repo của bạn xanh ở mọi cửa bạn khai; có output một lần bắt và một lần cho qua cho ít nhất ba lỗi cài sẵn riêng; hai báo cáo bấm giờ với số liệu thật (hoặc dòng ghi rõ "chưa chạy trên máy thật"); <code>docs/chuong-12.md</code> đủ năm phần. Xong mốc này, hãy <strong>đăng ký đề tài dự án cuối khoá của bạn</strong> nếu chưa làm, và đọc lại <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">bài 12.4</a> để chuẩn bị cho buổi diễn tập cuối.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>Yêu cầu 3: giải thích F5</h4>
<p>Cửa <code>build</code> chỉ hỏi "apply có thành công không", và với F5 nó thành công: <code>timestamp()</code> được tính lúc apply nên Terraform ghi giá trị vào state không lỗi. Cửa <code>empty</code> hỏi câu khác: "ngay sau đó, mã và state còn khớp không". <code>timestamp()</code> chỉ biết giá trị khi apply, nên plan luôn thấy trường <code>seen</code> sẽ khác, đòi sửa cả ba bản ghi, mã thoát 2. Hậu quả: kiểm drift hằng đêm thành cái chuông báo giả mỗi đêm.</p>
<h4>Yêu cầu 4: cách chặn hai ca hụt</h4>
<p>(1) Mọi cửa dựa vào công cụ ngoài phải kiểm bằng chứng công cụ đã chạy (ở đây: câu "scanned ~… bytes" của gitleaks) <em>và</em> có lỗi cài sẵn riêng. (2) Lỗi cài sẵn phải mô tả đúng cái nó cài: muốn kiểm "mất chốt chống xoá" thì gỡ ở <em>mọi</em> tài nguyên, hoặc viết cửa kiểm từng tài nguyên một.</p>
<h4>Yêu cầu 5: lỗi thứ 8, "dựng được lần đầu, chết ở lần hai"</h4>
<p>Thêm vào tài nguyên máy một <code>provisioner "local-exec"</code> chạy <code>mkdir .trace</code>. Lần dựng đầu tạo thư mục; <code>destroy</code> bỏ tài nguyên khỏi state nhưng thư mục nằm ngoài state nên vẫn còn; lần dựng lại <code>mkdir</code> báo lỗi và Terraform dừng. Đây là Terraform thật (output dưới là đoạn lỗi rút gọn):</p>
<div class="out">…
=== F8: destroy, then apply again (the first build left a folder named .trace)
terraform_data.server (local-exec): Executing: ["/bin/sh" "-c" "mkdir .trace"]
terraform_data.server (local-exec): mkdir: .trace: File exists
Error: local-exec provisioner error
Error running command 'mkdir .trace': exit status 1. Output: mkdir: .trace:
exit code: 1</div>
<p>Máy chấm bắt đúng một cửa, <code>rebuild</code>; cửa <code>build</code> và <code>empty</code> vẫn xanh vì lần dựng đầu và plan sau đó đều ổn. Sửa bằng <code>mkdir -p</code> (không báo lỗi khi thư mục đã có) và máy chấm cho qua mọi cửa:</p>
<div class="out">--- the fault: the build leaves a folder behind and the next build says mkdir again
F8  mkdir leaves a trace         expected: rebuild    failed: rebuild    CAUGHT

1/1 faults caught at exactly the expected gate

--- the repair: mkdir -p does nothing when the folder is already there
F8b  gates failed: (none)</div>
<p>Bài học rộng hơn: mọi bước <code>local-exec</code>, mọi script <code>provisioner</code> hay <code>cloud-init</code> đều nên đọc được câu "chạy lần hai thì sao". Nếu câu trả lời là "chết", đó là lỗi, và chỉ cửa <code>rebuild</code> mới thấy.</p>
<h4>Mẫu <code>docs/chuong-12.md</code> (khung, bạn điền số của mình)</h4>
<pre><code class="language-text"># Chương 12: dựng lại từ số 0

## Đo thời gian
- Lần 1: RTO = (số đo của bạn), cách đo: (bộ bấm giờ nào, từ lúc nào tới lúc nào)
- Lần 2: RTO = (số đo của bạn); đã bỏ các bước tay: (liệt kê)

## RPO
- Bản sao lưu gần nhất mất tối đa bao lâu dữ liệu: (con số bạn chọn) vì (lý do)

## Cái gì dựng lại bằng code, cái gì không
| Thứ | Bằng code? | Ai giữ nếu không |
|---|---|---|

## Ba điều máy chấm của tôi KHÔNG bắt được
1.
2.
3. </code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>repo/</code> cùng ba tệp <code>cham.mjs</code>, <code>gia-ansible.mjs</code> và <code>loi-cai-san.mjs</code> vào <code>lab12/</code> theo bài (<code>cham.mjs</code> nạp <code>gia-ansible.mjs</code> khi chạy, thiếu thì báo <code>ERR_MODULE_NOT_FOUND</code>; <code>loi-cai-san.mjs</code> cần cho bước 4); chạy <code>node cham.mjs repo</code> và xác nhận 10/10 cửa xanh.</li>
<li>Mở <code>repo/so-viec-tay.yml</code>, xoá dòng <code>chu</code> của một việc, chạy lại máy chấm và đọc lý do cửa <code>manual</code> báo.</li>
<li>Khôi phục dòng đó. Chép <code>repo/</code> thành <code>repo-thu/</code> (đừng thử trên <code>repo/</code> gốc: máy chấm chép cả <code>.terraform</code> và state sang bản sao, state có sẵn sẽ làm hỏng phép thử "dựng từ thư mục trống"). Trong <code>repo-thu/live/10-network</code> chạy <code>terraform init &amp;&amp; terraform apply</code> trước để có state; máy chấm chỉ dựng trên bản sao tạm nên repo gốc chưa có state, và nếu không apply thì <code>plan</code> chỉ ra <code>+ create</code>. Sau đó đổi <code>image</code> trong <code>main.tf</code> từ <code>ubuntu-24.04</code> sang một giá trị khác, chạy <code>terraform plan</code> và tìm dấu <code>-/+</code> (thay thế) trên tài nguyên máy; đối chiếu với bài 12.1.</li>
<li>Viết lỗi cài sẵn thứ 8 (Yêu cầu 5) vào bản sao của repo, chạy máy chấm hai lần (có lỗi và đã sửa).</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có hai output: một output <code>10/10 gates passed</code> trên repo gốc và một output trong đó đúng một cửa đỏ do lỗi bạn tự cài; và bạn nói được vì sao cửa đó đỏ mà chín cửa kia vẫn xanh.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">gate (cửa chấm)</span><span class="v">Một phép kiểm tự động có kết quả đạt hoặc rớt; repo phải qua hết mới được tin.</span></div>
<div class="kv"><span class="k">idempotent (chạy lại không đổi thêm gì)</span><span class="v">Chạy lần hai cho cùng kết quả và không làm thêm thay đổi; với Ansible là <code>changed=0</code>.</span></div>
<div class="kv"><span class="k">fault injection (cài lỗi có chủ ý)</span><span class="v">Cố ý đưa một lỗi đã biết vào để xem công cụ kiểm có bắt đúng chỗ không.</span></div>
<div class="kv"><span class="k">stand-in (đồ thế)</span><span class="v">Tài nguyên giả (<code>terraform_data</code>) đóng vai máy chủ hay DNS thật để luyện mà không cần tài khoản.</span></div>
<div class="kv"><span class="k">exit code (mã thoát)</span><span class="v">Số một lệnh trả về khi kết thúc; <code>plan -detailed-exitcode</code> cho 0 (rỗng), 1 (lỗi), 2 (có thay đổi).</span></div>
<div class="kv"><span class="k">RTO / RPO</span><span class="v">Thời gian tối đa chấp nhận mất dịch vụ / lượng dữ liệu tối đa chấp nhận mất (bài 12.4).</span></div>
<div class="kv"><span class="k">CODEOWNERS (chủ sở hữu tệp)</span><span class="v">Tệp của GitHub quy định ai phải duyệt khi một tệp nhất định bị sửa.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Repo hạ tầng "dựng lại được" là một lời tuyên bố cần bằng chứng: apply từ trống, plan lần hai rỗng, xoá rồi dựng lại ra cùng bộ tài nguyên.</li>
<li>Mười cửa chia ba nhóm (tĩnh, dựng, chứng minh); nhóm tĩnh rẻ để chạy trên mọi PR, nhóm dựng chạy ở môi trường thử.</li>
<li>Máy chấm phải được kiểm bằng lỗi cài sẵn: lần chạy đầu của chính máy chấm này hụt 2/7 lỗi, vì quét thư mục không tồn tại và vì bảo vệ một nửa.</li>
<li><code>timestamp()</code> trong cấu hình cho apply xanh nhưng plan lần hai không bao giờ rỗng, và làm hỏng cảnh báo drift.</li>
<li>Cửa chỉ bắt cái đã nghĩ ra: sao lưu có phục hồi được không, và cấu hình đúng cú pháp nhưng sai ý, vẫn cần diễn tập và người đọc.</li>
<li>Người bị chấm không được sửa đề thi: máy chấm chạy từ nhánh chính và có chủ riêng.</li>
</ul>

<h3>📚 Đọc thêm</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: lệnh plan</span><span class="lc-sub">Mô tả <code>-detailed-exitcode</code> và các cờ của plan, cơ sở của cửa <code>empty</code>.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Terraform: tài nguyên terraform_data</span><span class="lc-sub">Tài nguyên dựng sẵn dùng làm đồ thế trong lab; đọc <code>input</code>, <code>output</code> và <code>triggers_replace</code>.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Trang chính thức của công cụ quét bí mật dùng ở cửa <code>secrets</code>, gồm lệnh <code>dir</code> và các mã thoát.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">GitLab: postmortem sự cố CSDL 31/01/2017</span><span class="lc-sub">Bài tường thuật chính thức về sao lưu không chạy như tưởng; đọc để thấy vì sao phải diễn tập phục hồi.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS: thông báo sau sự cố S3 02/2017</span><span class="lc-sub">Trang chính thức về một lệnh vận hành gõ sai tham số; đọc để thấy vì sao thao tác phá lớn cần chốt chặn.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Trang công cụ kiểm script shell dùng ở cửa <code>shell</code>.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.6 — Chapter 12 quiz|||12.6 — Kiểm tra Chương 12",
      slug: "iac-12-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về chốt prevent_destroy và khối check, sao lưu pipe gzip và assert mật khẩu, mã băm tệp plan, kiểm drift ba kết cục, RPO/RTO và máy quét chưa quét gì.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Quiz</span>
<h2>A rebuild you have not timed is only a hope; a gate that has never gone red is only a guess</h2>
<p class="lead">Eight situations from Chapter 12, in lesson order, 12 minutes. The chapter put the whole LabFlow stack together: Terraform for the box, Ansible for what is inside it, a pipeline with approvals, a timed disaster drill and a lab with a grader. The quiz did not touch a VPS, Cloudflare or GitHub Actions. Each answer rests on the chapter's lessons plus a real check with Terraform 1.5.7 (local resources only), ansible-core 2.22.1 (run on localhost only, in a throwaway virtualenv), bash and gzip, gitleaks and the Node crypto module, and one small simulation (question 7) that says so on its first line, all recorded in <code>chay/iac-12-6-quiz/01-kiem-cau-hoi.txt</code>.</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: 1–2 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-1-terraform">12.1 Terraform: the box</a> · 3–4 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2 Ansible: what is inside</a> · 5–6 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3 The pipeline</a> · 7 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">12.4 The disaster drill</a> · 8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-5-lab">12.5 Lab 12</a>. Two or more wrong: redo the 12.5 lab, because it makes you break each gate on purpose.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what a prevent_destroy lock stops at plan time, and three ways it can still be bypassed.</li>
<li>I know the difference between a check block (a warning) and a precondition (an error), and where a real gate has to live.</li>
<li>I can list the four levels of evidence for a backup and say which level only a restore can reach.</li>
<li>I know why a saved plan file travels with a hash, and what to do when the hash does not match.</li>
<li>I can tell the three outcomes of a nightly check (no difference, drift, the check itself failed) and the exit code of each.</li>
<li>I can compute RPO and RTO from four times, and say which of the two a more frequent backup improves.</li>
</ul>
<h3>The thread of Chapter 12</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">12.1</span><span class="lz-t">The box</span><span class="lz-d">Terraform layers with their own state; a lock on the data layer is a speed bump, a check only warns.</span></div>
<div class="lz-step"><span class="lz-k">12.2</span><span class="lz-t">Inside the box</span><span class="lz-d">Ansible roles in a fixed order; secrets checked before the machine is touched; a backup is proven by a restore.</span></div>
<div class="lz-step"><span class="lz-k">12.3</span><span class="lz-t">The gate</span><span class="lz-d">Plan again after merge, one hashed file per layer, two environment gates (prod-infra and prod-config), one approver each; nightly checks with three outcomes.</span></div>
<div class="lz-step"><span class="lz-k">12.4</span><span class="lz-t">The clock</span><span class="lz-d">Destroy and rebuild with a timer; RPO and RTO measured from the disaster, not from the start button.</span></div>
<div class="lz-step"><span class="lz-k">12.5</span><span class="lz-t">The examiner</span><span class="lz-d">A grader with ten gates and seven planted faults; the grader itself must be shown to fail.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "No red anywhere, so it is fine".</strong> Three questions of this quiz share one root: a check that warns (question 2), a nightly job that could not run (question 6) and a scanner that scanned an empty folder (question 8) all leave the list of problems empty. An empty list can mean "nothing wrong" or "nobody looked". The habit that separates them is the same each time: ask the tool for evidence that it ran (bytes scanned, an exit code that means "could not run", a restore that counts tables) and give it one fault it must catch (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-5-lab">12.5</a>).</p></div>
<div class="callout warn"><p><strong>On a real project.</strong> In your first week as a DevOps intern on an outsourced project you will probably be handed a repo that someone else wrote, with a pipeline whose checks are green. Before you trust it, ask four things: what does the plan or the approval cover, who owns the lock on the data layer, when was the last restore actually done, and which gate has ever turned red. cuongthai.com (one VPS, Docker Compose, a deploy script run by hand) shows the last question without Terraform: on 18/08/2026 the image was built from the wrong Dockerfile, so build, push and swap were all green and the API answered 502 for about seven minutes; the answer was a check before the push, which is the same idea as a planted fault. For one person on one VPS, a script you can run on a spare machine and a restore you have done once already buy most of what this chapter teaches; the pipeline, the hashed plan files and the grader start to pay off when a second person can change the same infrastructure.</p></div>
<h3>📌 Where to read more</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: custom conditions and checks</span><span class="lc-sub">The official page on check blocks, preconditions and postconditions, the difference behind question 2.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitLab.com postmortem, 31/01/2017</span><span class="lc-sub">The official account of a data loss in which several backup mechanisms did not work as assumed; the real-life version of question 3.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks on GitHub</span><span class="lc-sub">The scanner used in question 8: how it reports findings, and why its exit code alone cannot say "clean".</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Kiểm tra</span>
<h2>Dựng lại mà chưa bấm giờ chỉ là hy vọng; cổng chưa từng đỏ chỉ là phỏng đoán</h2>
<p class="lead">Tám tình huống của Chương 12, xếp theo thứ tự bài, làm trong 12 phút. Chương này ghép cả hệ thống LabFlow: Terraform dựng cái hộp, Ansible dựng thứ nằm trong hộp, đường ống có duyệt, buổi diễn tập thảm hoạ có bấm giờ và bài lab có máy chấm. Khi soạn quiz không chạm vào VPS, Cloudflare hay GitHub Actions nào. Mỗi đáp án dựa trên các bài của chương, kèm một phép kiểm thật với Terraform 1.5.7 (chỉ tài nguyên cục bộ), ansible-core 2.22.1 (chỉ chạy trên localhost, trong virtualenv tạm), bash và gzip, gitleaks, module crypto của Node, cùng một mô phỏng nhỏ (câu 7) có ghi rõ ở dòng đầu, tất cả ghi ở <code>chay/iac-12-6-quiz/01-kiem-cau-hoi.txt</code>.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1–2 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-1-terraform">12.1 Terraform: cái hộp</a> · câu 3–4 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-2-ansible">12.2 Ansible: thứ nằm trong hộp</a> · câu 5–6 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">12.3 Đường ống</a> · câu 7 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">12.4 Diễn tập thảm hoạ</a> · câu 8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-5-lab">12.5 Lab 12</a>. Sai từ hai câu trở lên thì làm lại lab 12.5, vì lab bắt bạn tự phá từng cổng một cách có chủ ý.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được chốt prevent_destroy chặn gì ở bước plan, và ba cách nó vẫn bị vượt.</li>
<li>Tôi phân biệt được khối check (chỉ cảnh báo) với precondition (báo lỗi), và biết cổng thật phải đặt ở đâu.</li>
<li>Tôi kể được bốn mức bằng chứng của một bản sao lưu và nói được mức nào chỉ một lần khôi phục mới chạm tới.</li>
<li>Tôi biết vì sao tệp plan đã lưu đi kèm một mã băm, và phải làm gì khi mã băm không khớp.</li>
<li>Tôi phân biệt được ba kết cục của lượt kiểm đêm (không khác, drift, chính lượt kiểm hỏng) cùng mã thoát của từng kết cục.</li>
<li>Tôi tính được RPO và RTO từ bốn mốc giờ, và nói được sao lưu dày hơn cải thiện số nào trong hai số.</li>
</ul>
<h3>Mạch của Chương 12</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">12.1</span><span class="lz-t">Cái hộp</span><span class="lz-d">Các tầng Terraform có sổ riêng; chốt trên tầng dữ liệu chỉ là gờ giảm tốc, khối check chỉ cảnh báo.</span></div>
<div class="lz-step"><span class="lz-k">12.2</span><span class="lz-t">Trong hộp</span><span class="lz-d">Role Ansible theo thứ tự cố định; bí mật được kiểm trước khi chạm máy; sao lưu được chứng minh bằng một lần khôi phục.</span></div>
<div class="lz-step"><span class="lz-k">12.3</span><span class="lz-t">Cái cổng</span><span class="lz-d">Plan lại sau merge, mỗi tầng một tệp có mã băm, hai cổng environment (prod-infra và prod-config), mỗi cổng một người duyệt; kiểm đêm có ba kết cục.</span></div>
<div class="lz-step"><span class="lz-k">12.4</span><span class="lz-t">Cái đồng hồ</span><span class="lz-d">Xoá rồi dựng lại có bấm giờ; RPO và RTO đo từ lúc thảm hoạ, không phải từ nút bắt đầu.</span></div>
<div class="lz-step"><span class="lz-k">12.5</span><span class="lz-t">Giám khảo</span><span class="lz-d">Máy chấm mười cửa với bảy lỗi cài sẵn; chính máy chấm cũng phải được chứng minh là biết đỏ.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Không thấy đỏ ở đâu nên ổn".</strong> Ba câu của quiz này chung một gốc: khối check chỉ cảnh báo (câu 2), job kiểm đêm không chạy được (câu 6) và máy quét quét một thư mục rỗng (câu 8) đều để danh sách vấn đề trống. Danh sách trống có thể là "không có gì sai" hoặc "chưa ai nhìn". Thói quen phân biệt hai trường hợp luôn giống nhau: đòi công cụ đưa bằng chứng nó đã chạy (số byte đã quét, mã thoát nghĩa là "không chạy được", một lần khôi phục đếm được bảng) và cho nó một lỗi phải bắt được (xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-5-lab">12.5</a>).</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Tuần đầu làm intern DevOps ở một dự án outsourcing, nhiều khả năng bạn được giao một repo do người khác viết, với đường ống có các check xanh. Trước khi tin nó, hãy hỏi bốn câu: plan hay lượt duyệt bao phủ những gì, ai giữ chốt trên tầng dữ liệu, lần khôi phục thật gần nhất là khi nào, và cổng nào từng đỏ. cuongthai.com (một VPS, Docker Compose, script deploy chạy tay) cho thấy câu cuối mà không cần Terraform: ngày 18/08/2026 ảnh bị dựng từ nhầm Dockerfile, nên build, đẩy, tráo đều xanh còn API trả 502 khoảng bảy phút; cách sửa là một chốt kiểm trước khi đẩy, cùng ý với lỗi cài sẵn. Với một người trên một VPS, một script chạy được trên máy dự phòng cộng một lần khôi phục đã làm thật đã mua được phần lớn điều chương này dạy; đường ống, tệp plan có mã băm và máy chấm bắt đầu đáng công khi có người thứ hai được đổi cùng hạ tầng.</p></div>
<h3>📌 Đọc thêm</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: điều kiện tuỳ chỉnh và check</span><span class="lc-sub">Trang chính thức về khối check, precondition và postcondition, khác biệt đứng sau câu 2.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Postmortem GitLab.com, 31/01/2017</span><span class="lc-sub">Bản tường thuật chính thức về một vụ mất dữ liệu mà nhiều cơ chế sao lưu không chạy được như tưởng; bản đời thật của câu 3.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks trên GitHub</span><span class="lc-sub">Máy quét dùng ở câu 8: nó báo phát hiện thế nào, và vì sao chỉ nhìn mã thoát thì không nói được "sạch".</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "The data layer has a bucket resource with prevent_destroy = true, and its name is built from the environment variable: \"labflow-\" + var.env + \"-uploads\". A teammate's pull request changes the default of env from \"prod\" to \"dev\" \"just to try\". CI runs terraform plan. What happens?|||Tầng dữ liệu có một tài nguyên bucket với prevent_destroy = true, và tên bucket ghép từ biến môi trường: \"labflow-\" + var.env + \"-uploads\". Pull request của một đồng đội đổi mặc định của env từ \"prod\" sang \"dev\" \"để thử\". CI chạy terraform plan. Chuyện gì xảy ra?",
            "options": [
              "Terraform renames the bucket in place and the objects stay|||Terraform đổi tên bucket tại chỗ và các đối tượng vẫn còn nguyên",
              "The plan stops with \"Instance cannot be destroyed\", because a new name means destroy + create|||Plan dừng với \"Instance cannot be destroyed\", vì tên mới nghĩa là xoá rồi tạo",
              "Terraform creates the new bucket first, copies the objects, then deletes the old one|||Terraform tạo bucket mới trước, chép đối tượng sang, rồi mới xoá bucket cũ",
              "The plan succeeds and only the later apply is refused, after the new bucket is already created|||Plan chạy qua và chỉ lúc apply mới bị từ chối, sau khi bucket mới đã được tạo xong"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B. Real run (Terraform 1.5.7; terraform_data with triggers_replace stands in for the bucket name): with the lock, the plan fails with \"Error: Instance cannot be destroyed\" and nothing is created. After the lifecycle block is deleted, the same plan prints \"must be replaced\" and \"Plan: 1 to add, 0 to change, 1 to destroy\". The tempting wrong answer is A: a name change on a real bucket is never an in-place update, because an S3-style bucket cannot be renamed. C and D describe things Terraform does not do: it never copies data between resources, and the refusal happens at plan time. Lesson 12.1, section \"Chạy thử 3\" (the three ways the lock is bypassed).|||B. Phép chạy thật (Terraform 1.5.7; terraform_data với triggers_replace đóng vai tên bucket): có chốt thì plan lỗi \"Error: Instance cannot be destroyed\" và chưa tạo gì. Xoá khối lifecycle đi thì cùng plan đó in \"must be replaced\" và \"Plan: 1 to add, 0 to change, 1 to destroy\". Đáp án sai dễ chọn nhất là A: đổi tên bucket thật không bao giờ là cập nhật tại chỗ, vì bucket kiểu S3 không đổi tên được. C và D mô tả việc Terraform không làm: nó không bao giờ chép dữ liệu giữa hai tài nguyên, và lời từ chối xảy ra ngay lúc plan. Bài 12.1, mục \"Chạy thử 3\" (ba cách chốt bị vượt)."
          },
          {
            "question": "A pull request adds the DNS record \"admin\" with proxied = false. The repo has a check block \"origin_address_hidden\" that asserts every record is proxied unless it is on the allowed list. The apply job runs terraform apply -auto-approve after the merge. What do you see?|||Một pull request thêm bản ghi DNS \"admin\" với proxied = false. Repo có khối check \"origin_address_hidden\" khẳng định mọi bản ghi đều bật proxy trừ khi nằm trong danh sách cho phép. Job apply chạy terraform apply -auto-approve sau khi merge. Bạn thấy gì?",
            "options": [
              "An error, \"Check block assertion failed\"; the apply stops there and the record is not created|||Một lỗi \"Check block assertion failed\"; apply dừng ở đó và bản ghi không được tạo",
              "Terraform pauses the job and waits for the reviewer to confirm the failed assertion|||Terraform tạm dừng job và chờ người duyệt xác nhận phép khẳng định đã hỏng",
              "Nothing at all: a check block is only evaluated by terraform test|||Không thấy gì cả: khối check chỉ được chạy bởi terraform test",
              "A warning, \"Check block assertion failed\"; the apply still succeeds and the record exists|||Một cảnh báo \"Check block assertion failed\"; apply vẫn thành công và bản ghi được tạo"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D. Real run (Terraform 1.5.7): with a check block the apply prints \"Warning: Check block assertion failed\" and ends with \"Apply complete! Resources: 2 added\" (exit 0); the same condition written as a precondition on the resource ends with \"Error: Resource precondition failed\" (exit 1) and creates nothing. The tempting wrong answer is A: people read \"assertion failed\" as an error. A check is a reminder for people and dashboards, not a gate. Lesson 12.1 (section on check) and lesson 12.3 (Checkov as the gate).|||D. Phép chạy thật (Terraform 1.5.7): với khối check, apply in \"Warning: Check block assertion failed\" rồi kết thúc \"Apply complete! Resources: 2 added\" (thoát 0); cùng điều kiện đó viết thành precondition trên tài nguyên thì kết thúc \"Error: Resource precondition failed\" (thoát 1) và không tạo gì. Đáp án sai dễ chọn nhất là A: nhiều người đọc \"assertion failed\" là lỗi. check là lời nhắc cho người và bảng theo dõi, không phải cổng. Bài 12.1 (mục check) và bài 12.3 (Checkov làm cổng)."
          },
          {
            "question": "The backup script runs pg_dump | gzip > file.gz without pipefail, and the database container is stopped tonight. The log says \"uploaded\" and \"done\", and the size on R2 equals the size on the server. What is true?|||Script sao lưu chạy pg_dump | gzip > file.gz mà không có pipefail, và đêm nay container cơ sở dữ liệu đã dừng. Nhật ký ghi \"uploaded\" và \"done\", kích thước trên R2 bằng kích thước trên máy chủ. Điều nào đúng?",
            "options": [
              "The file is an empty gzip of about 20 bytes; only a test restore into a throwaway PostgreSQL would reveal it|||Tệp là một gzip rỗng khoảng 20 byte; chỉ khi thử khôi phục vào một PostgreSQL tạm mới lộ ra",
              "gzip fails by itself when its input is empty, so the script stopped and the log lines come from last night|||gzip tự báo lỗi khi đầu vào rỗng, nên script đã dừng và các dòng nhật ký là của đêm trước",
              "The size comparison with R2 proves that the dump is complete, so no further test is needed tonight|||Phép so kích thước với R2 chứng minh bản dump đầy đủ, nên đêm nay không cần kiểm gì thêm",
              "The backup is fine because the exit code of the pipeline is 1 and cron reports it|||Bản sao lưu ổn vì mã thoát của dòng ống là 1 và cron sẽ báo"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A. Real run (bash + gzip, the dump command replaced by false): without pipefail the pipeline exits 0 and gzip writes a 20-byte file that decompresses to 0 bytes; with pipefail it exits 1; a plain redirect also exits 1 and leaves a 0-byte file that a size floor refuses. The tempting wrong answer is C: matching sizes on both sides only proves the upload copied the bytes, not that the bytes are a database. Lesson 12.2, section \"Role pg_backup: sao lưu có bốn mức bằng chứng\"; the GitLab.com outage of 31/01/2017 is the real-life version of \"many backup mechanisms did not work as assumed\".|||A. Phép chạy thật (bash + gzip, lệnh dump thay bằng false): không có pipefail thì dòng ống thoát 0 và gzip ghi ra tệp 20 byte, giải nén ra 0 byte; có pipefail thì thoát 1; chuyển hướng thẳng cũng thoát 1 và để lại tệp 0 byte mà ngưỡng kích thước sẽ từ chối. Đáp án sai dễ chọn nhất là C: hai bên cùng kích thước chỉ chứng minh việc tải lên đã chép đủ byte, không chứng minh các byte đó là một cơ sở dữ liệu. Bài 12.2, mục \"Role pg_backup: sao lưu có bốn mức bằng chứng\"; sự cố GitLab.com 31/01/2017 là bản đời thật của \"nhiều cơ chế sao lưu không chạy được như tưởng\"."
          },
          {
            "question": "site.yml has a pre_task whose assert has ONE condition: postgres_password matches ^[A-Za-z0-9_-]{16,}$. A teammate forgets to replace the template value CHANGE_ME_at_least_16_chars and runs the playbook. What does that assertion do?|||site.yml có một pre_task có phép assert chỉ MỘT điều kiện: postgres_password khớp ^[A-Za-z0-9_-]{16,}$. Một đồng đội quên thay giá trị mẫu CHANGE_ME_at_least_16_chars rồi chạy playbook. Phép assert đó làm gì?",
            "options": [
              "It stops the run, because a password made of a placeholder word is too predictable for the pattern|||Nó dừng lần chạy, vì mật khẩu là một từ giữ chỗ thì quá dễ đoán đối với mẫu này",
              "It stops the run, because the underscore is not allowed in the pattern|||Nó dừng lần chạy, vì dấu gạch dưới không được phép trong mẫu",
              "It lets the run continue: the placeholder fits the pattern, so it becomes the real password|||Nó cho lần chạy đi tiếp: giá trị giữ chỗ khớp mẫu nên trở thành mật khẩu thật",
              "It lets the run continue, but Ansible Vault then refuses to encrypt the placeholder|||Nó cho lần chạy đi tiếp, nhưng sau đó Ansible Vault từ chối mã hoá giá trị giữ chỗ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C. Real run (ansible-core 2.22.1 in a throwaway virtualenv, ansible.builtin.assert with is match(...), recorded in 01-kiem-cau-hoi.txt and 03-ansible-that.txt): with the regex as the only condition, CHANGE_ME_at_least_16_chars goes through (exit 0, failed=0). With the second condition not postgres_password.startswith('CHANGE_ME') added, the same value stops the run (exit 2, failed=1), while \"short\" and a password with \"@\" and \"$\" are stopped by the regex alone. The tempting wrong answer is A: a regex checks shape, not meaning. D is wrong too: ansible-vault encrypt_string encrypted the placeholder without complaint and ansible-vault decrypt returned it unchanged, because Vault does not look at what the value says. Lesson 12.2, section \"site.yml: the order is a design decision\".|||C. Chạy thật (ansible-core 2.22.1 trong virtualenv tạm, ansible.builtin.assert với is match(...), ghi ở 01-kiem-cau-hoi.txt và 03-ansible-that.txt): khi biểu thức chính quy là điều kiện duy nhất, CHANGE_ME_at_least_16_chars đi qua (exit 0, failed=0). Thêm điều kiện thứ hai not postgres_password.startswith('CHANGE_ME') thì chính giá trị đó làm lần chạy dừng (exit 2, failed=1), còn \"short\" và mật khẩu có \"@\", \"$\" bị chính biểu thức chặn. Đáp án sai dễ chọn nhất là A: biểu thức chính quy kiểm hình dạng, không kiểm ý nghĩa. D cũng sai: ansible-vault encrypt_string mã hoá giá trị giữ chỗ không phàn nàn gì và ansible-vault decrypt trả lại nguyên vẹn, vì Vault không đọc nội dung giá trị. Bài 12.2, mục \"site.yml: thứ tự là một quyết định thiết kế\"."
          },
          {
            "question": "In the apply job, the step echo \"$expected  plans/20-data.tfplan\" | sha256sum --check fails, although the person approved the plan an hour ago. What is the right reading and reaction?|||Ở job apply, bước echo \"$expected  plans/20-data.tfplan\" | sha256sum --check báo lỗi, dù người duyệt đã bấm duyệt plan một giờ trước. Cách hiểu và phản ứng đúng là gì?",
            "options": [
              "The hash check is too strict: remove it and run terraform apply -auto-approve so the night is not lost|||Phép kiểm mã băm quá khắt khe: bỏ nó đi và chạy terraform apply -auto-approve để khỏi mất đêm",
              "Harmless: Terraform checks plan files itself, so the hash check is a duplicate|||Vô hại: Terraform tự kiểm tệp plan rồi, phép kiểm mã băm chỉ là thừa",
              "Recompute the hash from the file you have and put that value in the manifest, then apply|||Tính lại mã băm từ tệp đang có, ghi giá trị đó vào bảng kê rồi apply",
              "Stop: this is not the file the reviewer approved; run the plan job again and get a new approval|||Dừng: đây không phải tệp mà người duyệt đã duyệt; chạy lại job plan và xin duyệt lại"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D. Real run (Terraform 1.5.7 and the Node crypto module): the hash of the saved plan file matches itself, but after one byte is flipped it differs, and terraform apply on that file stops with \"Error: Invalid plan file\". The tempting wrong answer is B: Terraform only notices damage that breaks the file, while the manifest also catches a valid but different file, which is the case that matters for the approval. C throws the control away: the hash is the link between \"what the person read\" and \"what runs\". Lesson 12.3, section \"Sau merge: plan lại, một tệp mỗi tầng, hai cổng\".|||D. Phép chạy thật (Terraform 1.5.7 và module crypto của Node): mã băm của tệp plan đã lưu khớp với chính nó, nhưng khi đổi một byte thì lệch, và terraform apply trên tệp đó dừng với \"Error: Invalid plan file\". Đáp án sai dễ chọn nhất là B: Terraform chỉ nhận ra hỏng khi tệp vỡ cấu trúc, còn bảng kê còn bắt được tệp hợp lệ nhưng KHÁC, đúng cái quan trọng cho lượt duyệt. C vứt luôn cái kiểm soát: mã băm là sợi dây nối \"điều người duyệt đã đọc\" với \"điều sẽ chạy\". Bài 12.3, mục \"Sau merge: plan lại, một tệp mỗi tầng, hai cổng\"."
          },
          {
            "question": "For three nights the nightly check of the data layer prints \"CHECK-FAILED: terraform init failed\" and exits 1 (the backend token expired). The other layers print OK. How should you read it?|||Ba đêm liền, lượt kiểm đêm của tầng dữ liệu in \"CHECK-FAILED: terraform init failed\" và thoát 1 (token của backend hết hạn). Các tầng khác in OK. Bạn đọc chuyện này thế nào?",
            "options": [
              "As green: no drift was reported, so the data layer matches the code|||Là xanh: không thấy báo drift, vậy tầng dữ liệu khớp mã",
              "As a third outcome: the check did not run, so that layer is unknown; fix the token|||Là kết cục thứ ba: lượt kiểm chưa chạy, nên tầng đó là chưa biết; sửa token",
              "As drift: run terraform apply on the data layer to bring it back to what the code says|||Là drift: chạy terraform apply cho tầng dữ liệu để đưa nó về đúng những gì mã ghi",
              "As noise: exit code 1 and exit code 0 mean the same to a workflow, so ignore it|||Là nhiễu: với workflow, mã thoát 1 và mã thoát 0 như nhau, nên bỏ qua"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B. Real run of the lesson's own ci/drift-tang.sh on three layers: a layer that matches prints OK and exits 0; a layer whose code differs from its state prints DRIFT with \"update terraform_data.dns\" and exits 2; a layer whose init cannot run prints CHECK-FAILED and exits 1. (In the run the drift is code changed against state, and init breaks on a missing module source; an expired token breaks the same step.) The tempting wrong answer is A: a check that cannot run and a check that finds nothing both leave the \"differences\" list empty, which is the same trap as a scanner that scanned nothing in question 8. Lesson 12.3, section \"Kiểm drift hằng đêm\".|||B. Phép chạy thật script ci/drift-tang.sh của chính bài trên ba tầng: tầng khớp in OK và thoát 0; tầng có mã khác state in DRIFT kèm \"update terraform_data.dns\" và thoát 2; tầng không init được in CHECK-FAILED và thoát 1. (Trong phép chạy, drift là mã đổi so với state, và init hỏng vì thiếu nguồn module; token hết hạn làm hỏng đúng bước đó.) Đáp án sai dễ chọn nhất là A: lượt kiểm không chạy được và lượt kiểm không thấy gì đều để danh sách \"khác biệt\" rỗng, cùng cái bẫy với máy quét chưa quét gì ở câu 8. Bài 12.3, mục \"Kiểm drift hằng đêm\"."
          },
          {
            "question": "Your disaster drill gives these times: last usable backup 02:00, disaster 14:20, timer started 14:35, web alive for real 15:20. The target is \"lose at most 1 hour of data, be back within 2 hours\". Which conclusion and next step are right?|||Buổi diễn tập thảm hoạ cho các mốc: bản sao lưu dùng được cuối cùng 02:00, thảm hoạ 14:20, bấm giờ 14:35, web sống thật 15:20. Mục tiêu là \"mất tối đa 1 giờ dữ liệu, sống lại trong 2 giờ\". Kết luận và bước tiếp theo nào đúng?",
            "options": [
              "Both targets are met, because the rebuild itself took only 45 minutes from the moment the timer started|||Cả hai mục tiêu đều đạt, vì việc dựng lại chỉ mất 45 phút tính từ lúc bấm giờ",
              "The RTO is the problem: shorten the rebuild with a Packer image before anything else|||RTO là vấn đề: rút ngắn việc dựng lại bằng image Packer trước mọi việc khác",
              "The RPO is the problem (12 h 20 min of data lost), the RTO is fine: back up more often|||RPO là vấn đề (mất 12 giờ 20 phút dữ liệu), RTO thì ổn: hãy sao lưu dày hơn",
              "Both are missed, because detection time is not counted|||Cả hai đều hụt, vì thời gian phát hiện không được tính"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C. Calculation with the scenario clock of the lesson (a simulation, the times are inputs, nothing was measured): RPO = 14:20 − 02:00 = 12 h 20 min, over the 1 h target; RTO from the disaster = 15:20 − 14:20 = 1 h 00, under the 2 h target (45 min counted from the timer). The tempting wrong answer is A: it measures from the moment someone pressed start, so the detection gap of 15 minutes disappears; counting from the disaster is the honest number for the business. With hourly backups the worst case becomes one cycle, 1 hour, provided every backup is also restorable (question 3). Lesson 12.4, section \"Hai con số của buổi diễn tập: RTO và RPO\".|||C. Phép tính trên đồng hồ kịch bản của bài (mô phỏng, các mốc giờ là đầu vào, không đo thật): RPO = 14:20 − 02:00 = 12 giờ 20 phút, vượt mục tiêu 1 giờ; RTO từ lúc thảm hoạ = 15:20 − 14:20 = 1 giờ 00, dưới mục tiêu 2 giờ (45 phút nếu tính từ lúc bấm giờ). Đáp án sai dễ chọn nhất là A: nó đo từ lúc có người bấm bắt đầu nên khoảng phát hiện 15 phút biến mất; đo từ lúc thảm hoạ mới là con số trung thực với doanh nghiệp. Sao lưu mỗi giờ thì trường hợp xấu nhất thành đúng một chu kỳ, 1 giờ, với điều kiện mỗi bản đều khôi phục được (câu 3). Bài 12.4, mục \"Hai con số của buổi diễn tập: RTO và RPO\"."
          },
          {
            "question": "The lab's grader has a \"secrets\" gate that goes green when gitleaks reports no findings. The repo folder was moved, the gate still scans the old path, which now exists but is empty, and the gate stays green for weeks. What do you add so this cannot happen silently?|||Máy chấm của lab có cửa \"secrets\" xanh khi gitleaks không báo phát hiện nào. Thư mục repo đã được chuyển chỗ, cửa vẫn quét đường dẫn cũ, giờ vẫn tồn tại nhưng rỗng, và cửa xanh suốt nhiều tuần. Bạn thêm gì để chuyện này không xảy ra âm thầm?",
            "options": [
              "Proof that something was scanned (bytes above zero) and a planted bait the gate must catch|||Bằng chứng đã quét được gì đó (số byte lớn hơn 0) và một mồi mà cửa phải bắt",
              "Nothing: exit code 0 means the repo is clean, which is exactly what the gate wanted to know|||Không cần gì: mã thoát 0 nghĩa là repo sạch, đúng điều mà cửa này muốn biết",
              "Treat any non-zero exit code of gitleaks as \"a secret was found\" and page the whole team|||Coi mọi mã thoát khác 0 của gitleaks là \"đã thấy bí mật\" và gọi cả đội dậy",
              "Run gitleaks twice and compare the two reports|||Chạy gitleaks hai lần rồi so hai báo cáo"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A. Real run (gitleaks 8.30.1, a fake token assembled at run time and printed masked): a folder with a token reports \"leaks found: 1\" and exits 1; the empty folder reports \"scanned ~0 bytes\" and \"no leaks found\" with exit 0; a missing folder prints a FTL line and exits 1, the same code as \"leaks found\". So an exit code alone cannot tell \"clean\" from \"did not look\", and C would also page you for a typo in a path. The tempting wrong answer is B. The lab (12.5) found the same hole in its own grader and closed it with bytes-scanned evidence plus planted faults. On cuongthai.com the same family of lesson happened on 18/08/2026: build, push and swap were all green and the API was down about seven minutes, because the image was built from the wrong Dockerfile.|||A. Phép chạy thật (gitleaks 8.30.1, token giả ghép lúc chạy và in che): thư mục có token báo \"leaks found: 1\" và thoát 1; thư mục rỗng báo \"scanned ~0 bytes\" và \"no leaks found\" với mã thoát 0; thư mục không tồn tại in dòng FTL và thoát 1, cùng mã với \"leaks found\". Nên mã thoát một mình không phân biệt được \"sạch\" với \"chưa nhìn\", và C còn gọi cả đội vì một lỗi gõ đường dẫn. Đáp án sai dễ chọn nhất là B. Lab 12.5 đã gặp đúng lỗ hổng này ở máy chấm của chính nó và bịt bằng bằng chứng số byte đã quét cộng lỗi cài sẵn. Ở cuongthai.com cùng họ bài học đã xảy ra ngày 18/08/2026: build, đẩy, tráo đều xanh mà API chết khoảng bảy phút, vì ảnh dựng từ nhầm Dockerfile."
          }
        ]
      },
    },
  ],
};
