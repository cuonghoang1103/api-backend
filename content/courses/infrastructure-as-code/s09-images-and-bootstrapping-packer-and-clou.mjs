/**
 * infrastructure-as-code — Chapter 9 — Images and bootstrapping: Packer and cloud-init / Chương 9 — Image và khởi tạo máy: Packer và cloud-init
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T04:03. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 9 — Images and bootstrapping: Packer and cloud-init|||Chương 9 — Image và khởi tạo máy: Packer và cloud-init",
  description: "Máy mới lên là đã đúng cấu hình.",
  lessons: [
    {
      title: "9.1 — cloud-init: user-data for first boot|||9.1 — cloud-init: user-data cho lần khởi động đầu",
      slug: "iac-9-1-cloud-init",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết user data tạo tài khoản, khoá SSH và gói cho máy mới, gọi ansible-pull, hiểu thứ tự và tần suất module, đọc log khi hỏng và tránh bẫy cấu hình sshd.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · cloud-init</span>
<h2>A new machine reads your note on its first boot, and does most of it only once</h2>
<p class="lead">You have just created a server. Who creates the account, installs the SSH key and the first packages while nobody can log in yet? This lesson writes the user data that does it, connects it to <code>ansible-pull</code>, reads the logs when it fails, and untangles the trap of cloud-init writing sshd settings.</p>
<p><strong>You need:</strong> the lab from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a> (Terraform, Multipass, an SSH key), Node 22+ and the <code>js-yaml</code> package (<code>npm install js-yaml@4</code>).</p>
<div class="callout warn"><p>The authoring machine (macOS) has <strong>no cloud-init, no Ansible and runs no virtual machine</strong>. The lesson keeps three kinds of content apart: Terraform, git, sshd and shellcheck <strong>really ran</strong>; cloud-init and ansible-pull behaviour is <strong>simulated</strong> (the output says SIMULATION); commands on a virtual machine are <strong>for you to type</strong>.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-2-user-data">Cloud AWS 4.2 — Initialisation with user data</a>: when you create a machine you send some user data along, so it can set itself up on first boot.</p></div>
<p>In this course, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">lesson 1.2</a> placed cloud-init next to Terraform, Ansible and Packer. This lesson goes inside: run order, run frequency, checking before you create a machine, and debugging.</p>

<h3>What cloud-init does, and how your note reaches the machine</h3>
<p><strong>cloud-init</strong> ships in many Linux cloud images (base disks). Picture hiring a house-sitter and taping a note to the door: "on the first day, change the lock, switch the power on, buy supplies". They read it and do it. They do not start over the next morning.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You send user data</span><span class="lz-d">Through Terraform, a web console, or <code>multipass launch --cloud-init</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The provider holds it</span><span class="lz-d">The machine reads it back from a datasource, for example a metadata service (facts about itself) on the internal network.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">cloud-init reads line 1</span><span class="lz-d">The first line decides what kind of content this is.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Modules do the work</span><span class="lz-d">Each module handles one job: accounts, packages, files, commands.</span></div>
</div>
<p>The first line matters because it is the label on the whole file:</p>
<table><thead><tr><th>First line</th><th>cloud-init treats it as</th></tr></thead><tbody>
<tr><td><code>#cloud-config</code></td><td>YAML configuration (what we use)</td></tr>
<tr><td><code>#!/bin/sh</code></td><td>A shell script, run in the final stage</td></tr>
<tr><td><code>#include</code></td><td>A list of URLs to fetch</td></tr>
<tr><td><code>## template: jinja</code></td><td>A Jinja template to render first</td></tr>
<tr><td><code>Content-Type: multipart/mixed; …</code></td><td>Several parts in one bundle (MIME format)</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code># cloud-config</code> (with a space) or putting a comment line above it.</strong> To YAML it is only a comment, so your editor stays quiet. cloud-init no longer recognises the file as cloud-config: it logs an "unhandled userdata" warning and the machine still boots normally, just without any account of yours. Fix: <code>#cloud-config</code> is always line 1, and a program checks it before you create anything.</p></div>

<h3>Five boot stages: order decides what can see what</h3>
<p>The cloud-init documentation splits boot into five stages that run one after another. You do not write the order in user data; it lives in the module lists of the image (<code>/etc/cloud/cloud.cfg</code>).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Detect</span><span class="lz-v">Works out which platform it is running on.</span></div>
<div class="lz-layer"><span class="lz-k">2. Local</span><span class="lz-v"><code>cloud-init-local.service</code> — runs very early, none of your modules yet.</span></div>
<div class="lz-layer"><span class="lz-k">3. Network</span><span class="lz-v"><code>cloud-init-network.service</code> (older releases call it <code>cloud-init.service</code>) — <code>bootcmd</code>, <code>write_files</code>, accounts, and <code>ssh_pwauth</code> on newer releases (such as 25.2).</span></div>
<div class="lz-layer"><span class="lz-k">4. Config</span><span class="lz-v"><code>cloud-config.service</code> — here <code>runcmd</code> only <strong>writes</strong> a script; older releases (such as 24.1) handle <code>ssh_pwauth</code> here.</span></div>
<div class="lz-layer"><span class="lz-k">5. Final</span><span class="lz-v"><code>cloud-final.service</code> — packages, <code>defer</code> files, <code>ansible</code>, and only then it <strong>runs</strong> the <code>runcmd</code> script.</span></div>
</div>
<p>From the Ubuntu <code>cloud.cfg</code> template in the cloud-init source, three consequences are worth remembering:</p>
<ul>
<li><code>write_files</code> runs <strong>before</strong> accounts are created. For a file owned by <code>deploy</code> you need <code>defer: true</code> (postpone to the final stage).</li>
<li><code>packages</code> are installed in the final stage. Do not write a <code>bootcmd</code> that calls a package not installed yet.</li>
<li>The <code>ansible</code> module runs <strong>before</strong> <code>runcmd</code>. Whatever the playbook needs must not be prepared by <code>runcmd</code>.</li>
</ul>
<p>Moving keys around inside the YAML file changes none of this.</p>
<div class="callout warn"><p><strong>The stage of <code>ssh_pwauth</code> depends on the release.</strong> The <code>set_passwords</code> module handles this key. Newer releases (such as 25.2) put it in the Network stage, older ones (such as 24.1) in the Config stage. Your 24.04 image may follow either order, so look at <code>/etc/cloud/cloud.cfg</code> on your machine: is <code>set_passwords</code> listed under <code>cloud_init_modules</code> (Network) or <code>cloud_config_modules</code> (Config)?</p></div>
<pre><code class="language-bash">grep -nE "^cloud_(init|config|final)_modules|set.passwords" /etc/cloud/cloud.cfg    # run on the Ubuntu VM</code></pre>

<h3>The complete user data: account, SSH key, packages, config files</h3>
<p>Create <code>~/iac-lab/ci91</code> and save this as <code>cloud-init.yaml.tftpl</code>. The <code>.tftpl</code> suffix marks a Terraform template: the three <code>&#36;{...}</code> places get real values.</p>
<pre><code class="language-yaml">#cloud-config
# First boot only. Keeping the machine right later is Ansible's job.
users:
  - default
  - name: deploy
    groups: sudo
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    lock_passwd: true
    ssh_authorized_keys:
      - "&#36;{ssh_public_key}"

ssh_pwauth: false
disable_root: true

package_update: true
packages:
  - git
  - python3

bootcmd:
  - echo "booted at $(date -Is)" &gt;&gt; /var/log/labflow-boot.log

write_files:
  - path: /etc/ssh/sshd_config.d/01-labflow-first-boot.conf
    owner: root:root
    permissions: "0644"
    content: |
      PasswordAuthentication no
      KbdInteractiveAuthentication no
      PermitRootLogin no
  - path: /home/deploy/READ-ME.txt
    owner: deploy:deploy
    permissions: "0644"
    defer: true
    content: |
      Built from code. Do not edit by hand: change the repository.

ansible:
  install_method: distro
  package_name: ansible-core
  pull:
    - url: "&#36;{repo_url}"
      checkout: "&#36;{branch}"
      playbook_names: [local.yml]

runcmd:
  - mkdir -p /run/sshd &amp;&amp; sshd -t &amp;&amp; systemctl try-reload-or-restart ssh</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing the shell variable <code>&#36;{HOME}</code> in a <code>.tftpl</code> file.</strong> <code>templatefile()</code> reads the whole file before any machine sees it: <code>&#36;{HOME}</code> in <code>runcmd</code>, in <code>write_files</code>, even in a comment line, is taken as a template variable, and <code>plan</code> fails with <code>vars map does not contain key "HOME"</code>. <code>%{</code> is template syntax too (used for <code>if</code> and <code>for</code>). To get the literal characters, write <code>$&#36;{HOME}</code> and <code>%%{</code>; <code>$(date -Is)</code> and <code>$HOME</code> without braces can stay as they are.</p></div>
<table><thead><tr><th>You write in <code>.tftpl</code></th><th>The machine receives</th></tr></thead><tbody>
<tr><td><code>$&#36;{HOME}</code></td><td><code>&#36;{HOME}</code></td></tr>
<tr><td><code>curl -w "%%{http_code}"</code></td><td><code>curl -w "%{http_code}"</code></td></tr>
<tr><td><code>$HOME</code>, <code>$(date -Is)</code></td><td>Unchanged</td></tr>
<tr><td><code>&#36;{HOME}</code></td><td>Nothing: <code>plan</code> fails</td></tr>
</tbody></table>
<div class="kv-grid">
<div class="kv"><span class="k">users + - default</span><span class="v"><code>default</code> keeps the image's default account. Leave it out and the key your provider supplies for that account may never be installed.</span></div>
<div class="kv"><span class="k">lock_passwd</span><span class="v">Default <code>true</code>: the account cannot log in with a password.</span></div>
<div class="kv"><span class="k">sudo NOPASSWD</span><span class="v">Lets <code>deploy</code> become root without a password. Handy for automation; whoever holds the private key has root.</span></div>
<div class="kv"><span class="k">disable_root</span><span class="v">Default <code>true</code>: blocks root login with the keys the provider attached. It does not replace <code>PermitRootLogin no</code>.</span></div>
<div class="kv"><span class="k">package_update, packages</span><span class="v">Refresh the package index, then install. <code>git</code> is needed by <code>ansible-pull</code>.</span></div>
<div class="kv"><span class="k">bootcmd vs runcmd</span><span class="v"><code>bootcmd</code> runs early, on <strong>every</strong> boot. <code>runcmd</code> runs late, <strong>once</strong> per machine.</span></div>
<div class="kv"><span class="k">write_files.permissions</span><span class="v">A quoted octal string such as <code>"0644"</code>. The default <code>owner</code> is <code>root:root</code>.</span></div>
</div>
<p>About the last line: <code>runcmd</code> joins the lines into one shell script, and if a line fails the next one still runs. So two dependent actions go on <strong>one line</strong> with <code>&amp;&amp;</code>: reload sshd only if its configuration parses (<code>sshd -t</code>). <code>mkdir -p /run/sshd</code> comes first because <code>sshd -t</code> needs that directory, which may not exist yet on a freshly booted machine.</p>

<h3>Check before creating a machine: the cheapest place to catch a mistake</h3>
<p>Finding the mistake after creating a machine costs minutes per round, and sometimes you cannot even get in to look. On a machine that has cloud-init, the official command is:</p>
<pre><code class="language-bash">cloud-init schema -c user-data.yaml --annotate     # check against the official schema
cloud-init --version</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cloud-init) — on your machine you should see:</strong> run it inside an Ubuntu VM; a good file is reported valid, and for a bad one <code>--annotate</code> marks the offending line. Done when your file is reported valid.</p></div>
<p>Your laptop usually has no <code>cloud-init</code>, so the lesson adds a small script that catches a few common mistakes. It does <strong>not</strong> replace <code>cloud-init schema</code>. A broken file to try, <code>bad-user-data.yaml</code>:</p>
<pre><code class="language-yaml"># cloud-config
users:
  - default
  - name: deploy
    plain_text_passwd: "DEMO-not-a-real-password"
package:
  - git
write_files:
  - path: /home/deploy/app.env
    owner: deploy:deploy
    permissions: 0644
    content: |
      NODE_ENV=production</code></pre>
<p>And <code>check-user-data.mjs</code>:</p>
<pre><code class="language-javascript">// check-user-data.mjs — a few first-boot mistakes, checked before any machine is created.
// This is NOT "cloud-init schema". Usage: node check-user-data.mjs &lt;file&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const file = process.argv[2];
const text = fs.readFileSync(file, 'utf8');
const problems = [];

if (text.split('&#92;n')[0] !== '#cloud-config') problems.push('line 1 is not exactly "#cloud-config"');
const doc = yaml.load(text);

// Only the keys this lesson uses; the real schema knows many more.
const known = ['users', 'ssh_pwauth', 'disable_root', 'package_update', 'packages', 'bootcmd', 'write_files', 'ansible', 'runcmd'];
for (const key of Object.keys(doc)) if (!known.includes(key)) problems.push(&#96;unknown top-level key "&#36;{key}"&#96;);

if (doc.ssh_pwauth === undefined) problems.push('ssh_pwauth is not set: cloud-init leaves PasswordAuthentication as the image had it');

const users = (doc.users ?? []).filter((u) =&gt; typeof u === 'object');
for (const u of users)
  for (const key of ['passwd', 'plain_text_passwd', 'hashed_passwd'])
    if (u[key] !== undefined) problems.push(&#96;user "&#36;{u.name}" carries &#36;{key}: anyone who can read user data gets it&#96;);

for (const f of doc.write_files ?? []) {
  if (f.permissions !== undefined &amp;&amp; typeof f.permissions !== 'string')
    problems.push(&#96;&#36;{f.path}: permissions is a &#36;{typeof f.permissions} (&#36;{f.permissions}), write it as a quoted string like "0644"&#96;);
  const owner = String(f.owner ?? 'root').split(':')[0];
  if (users.some((u) =&gt; u.name === owner) &amp;&amp; !f.defer)
    problems.push(&#96;&#36;{f.path}: owner "&#36;{owner}" does not exist yet when write_files runs, add defer: true&#96;);
}

console.log(&#96;checked &#36;{file.split('/').pop()}: top-level keys = &#36;{Object.keys(doc).join(', ')}&#96;);
if (problems.length === 0) console.log('OK: none of the mistakes this script knows');
for (const p of problems) console.log(&#96;FAIL &#36;{p}&#96;);
process.exit(problems.length ? 1 : 0);</code></pre>
<p>Really run on the authoring machine (<code>rendered-user-data.yaml</code> is the template above with values filled in):</p>
<div class="out">$ node check-user-data.mjs rendered-user-data.yaml
checked rendered-user-data.yaml: top-level keys = users, ssh_pwauth, disable_root, package_update, packages, bootcmd, write_files, ansible, runcmd
OK: none of the mistakes this script knows
exit code: 0

$ node check-user-data.mjs bad-user-data.yaml
checked bad-user-data.yaml: top-level keys = users, package, write_files
FAIL line 1 is not exactly "#cloud-config"
FAIL unknown top-level key "package"
FAIL ssh_pwauth is not set: cloud-init leaves PasswordAuthentication as the image had it
FAIL user "deploy" carries plain_text_passwd: anyone who can read user data gets it
FAIL /home/deploy/app.env: permissions is a number (644), write it as a quoted string like "0644"
FAIL /home/deploy/app.env: owner "deploy" does not exist yet when write_files runs, add defer: true
exit code: 1</div>
<p>Pause on <code>permissions is a number (644)</code>. You typed <code>0644</code>, yet the YAML reader produced a <strong>number</strong>. YAML libraries do not agree on numbers with a leading zero (the 644 here is how <code>js-yaml</code> reads it). Quote it and there is nothing left to guess.</p>

<h3>From the Terraform side: a new note can mean a new machine</h3>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">Lesson 1.2</a> showed that on <code>hcloud_server</code>, changing <code>user_data</code> leads to <code>-/+</code> (destroy and recreate). You can rehearse it for free with <code>terraform_data</code> playing the server. Two new things: render the template with <code>templatefile()</code> and stop a broken note with a <code>precondition</code>. Save as <code>main.tf</code> next to the template:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "ssh_public_key" {
  type    = string
  default = "ssh-ed25519 REPLACE_WITH_YOUR_PUBLIC_KEY iac-lab"
}

variable "repo_url" {
  type    = string
  default = "https://example.com/labflow/infra.git"
}

variable "branch" {
  type    = string
  default = "main"
}

locals {
  user_data = templatefile("&#36;{path.module}/cloud-init.yaml.tftpl", {
    ssh_public_key = var.ssh_public_key
    repo_url       = var.repo_url
    branch         = var.branch
  })
}

# Stand-in for a server: a new user data text means a new machine.
resource "terraform_data" "server" {
  input            = "iac-web"
  triggers_replace = sha256(local.user_data)

  lifecycle {
    precondition {
      condition     = startswith(local.user_data, "#cloud-config&#92;n")
      error_message = "The first line of user data must be exactly #cloud-config."
    }

    precondition {
      condition     = can(yamldecode(local.user_data))
      error_message = "The rendered user data is not valid YAML."
    }

    precondition {
      condition     = length(local.user_data) &lt;= 16384
      error_message = "User data is longer than 16384 characters (EC2 limits it to 16 KB)."
    }
  }
}

output "user_data_sha256" {
  value = substr(sha256(local.user_data), 0, 12)
}

# "sensitive" only keeps apply quiet here; it does not encrypt anything.
output "user_data" {
  value     = local.user_data
  sensitive = true
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/ci91
terraform init
terraform apply -auto-approve</code></pre>
<p>Real output from Terraform 1.5.7 (your id will differ):</p>
<div class="out">$ terraform apply -auto-approve
Plan: 1 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + user_data        = (sensitive value)
  + user_data_sha256 = "4bd3ab16fc4f"
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=084e37a7-14c3-b59e-6f53-dc1f61c199b3]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

user_data = &lt;sensitive&gt;
user_data_sha256 = "4bd3ab16fc4f"</div>
<p>Now plan twice: first with nothing edited, then after changing one word in a <strong>comment line</strong> of the template (<code>only</code> becomes <code>ONLY</code>).</p>
<div class="out">$ terraform plan        # nothing edited
No changes. Your infrastructure matches the configuration.

$ terraform plan        # one comment line edited in the template
  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "084e37a7-14c3-b59e-6f53-dc1f61c199b3" -&gt; (known after apply)
      ~ output           = "iac-web" -&gt; (known after apply)
      ~ triggers_replace = "4bd3ab16fc4fc3daa1644d010a308cefc72ad095edb929fade3bd3913e026315" -&gt; "989ca4b86737d92749b0fbc05e4132416914ab1e2e855333498d40b9387fc93c"
        # (1 unchanged attribute hidden)
    }
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>One comment line is enough to replace the "machine", because we hash (fingerprint) the whole text. Change line 1 to <code># cloud-config</code> and the <code>precondition</code> stops it at plan time (the line dumping the whole text is cut):</p>
<div class="out">$ terraform plan        # line 1 changed to "# cloud-config"
Error: Resource precondition failed
…
  35:       condition     = startswith(local.user_data, "#cloud-config&#92;n")
…
The first line of user data must be exactly #cloud-config.
exit code: 1</div>
<p>For a real machine, here is the Hetzner version (a VPS provider you met in 1.2). The new part is <code>ignore_changes</code> (from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>):</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
  }
}

variable "server_type" {
  type = string
}

variable "ssh_key_name" {
  type = string
}

variable "repo_url" {
  type = string
}

variable "ssh_public_key" {
  type = string
}

resource "hcloud_server" "web" {
  name        = "labflow-web"
  image       = "ubuntu-24.04"
  server_type = var.server_type
  ssh_keys    = [var.ssh_key_name]

  user_data = templatefile("&#36;{path.module}/../cloud-init.yaml.tftpl", {
    ssh_public_key = var.ssh_public_key
    repo_url       = var.repo_url
    branch         = "main"
  })

  lifecycle {
    # A long-lived server: do not replace it just because the first-boot note changed.
    ignore_changes = [user_data]
  }
}</code></pre>
<p>Save this file as <code>~/iac-lab/ci91/hcloud/main.tf</code> and run the commands <strong>inside the <code>hcloud/</code> subfolder</strong>; the template stays in the parent folder, which is why the path has <code>/../</code>. Before <code>plan</code>, pass your Hetzner project API token and the four variables as environment variables. The token goes into no file in the repository; without it you get an authentication error, and without the variables Terraform stops to ask for them.</p>
<pre><code class="language-bash">cd ~/iac-lab/ci91/hcloud
export HCLOUD_TOKEN=…                  # your token; do not write it to a file
export TF_VAR_server_type=…            # machine type, see Hetzner pricing
export TF_VAR_ssh_key_name=…           # NAME of an SSH key already on Hetzner
export TF_VAR_repo_url=https://…       # public repository containing local.yml
export TF_VAR_ssh_public_key="$(cat ~/.ssh/iac_lab.pub)"
terraform init
terraform plan</code></pre>
<p>A hand-typed <code>export</code> line may stay in your shell history; run <code>unset HCLOUD_TOKEN</code> when you are done. With no repository yet, remove the <code>ansible:</code> block from the template (<code>repo_url</code> still needs some value).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine downloads no external provider and has no cloud account) — on your machine you should see:</strong> the file has only passed <code>terraform fmt -check</code>. After <code>init</code>, <code>plan</code> should add exactly 1 <code>hcloud_server</code>; <code>apply</code> only if you accept paying for it, and <code>destroy</code> afterwards. Done when: after applying, editing a comment in the template does not make <code>plan</code> ask to replace the machine.</p></div>
<table><thead><tr><th>Choice</th><th>You get</th><th>You pay</th></tr></thead><tbody>
<tr><td>Default: new user data replaces the machine</td><td>The machine always matches the code</td><td>Data on its disk goes with it; only fits machines that keep no data</td></tr>
<tr><td><code>ignore_changes = [user_data]</code></td><td>A long-lived machine is not replaced by accident</td><td>Code says one thing, the old machine stays as born; plan stops reminding you</td></tr>
</tbody></table>
<p>Neither is right by default. If the machine runs PostgreSQL, do not let a comment line delete it. Replace versus patch is the topic of <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">lesson 9.3</a>.</p>

<h3>Once per instance: why editing user data and rebooting changes nothing</h3>
<p>cloud-init remembers what it has done. The <strong>instance-id</strong> (the identity of this exact machine) comes from the platform. At boot it compares the cached id with the current one; if they differ, this is a new machine. Most modules run <em>once-per-instance</em>, recorded as marker files in <code>/var/lib/cloud/instance/sem/</code>. A few run <em>always</em>, for example <code>bootcmd</code>.</p>
<p>Save <code>boot-sim.mjs</code> next to the other files. It reads your own user data and simulates five situations:</p>
<pre><code class="language-javascript">// boot-sim.mjs — which first-boot modules run on which boot?
// SIMULATION, not cloud-init. Keeps: Ubuntu module order and module frequency.
// Skips: everything the modules really do, failures, vendor data, most modules.
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
const files = doc.write_files ?? [];

// [stage, module, how often, does our user data give it work?]
const modules = [
  ['network', 'bootcmd', 'always', !!doc.bootcmd],
  ['network', 'write_files', 'instance', files.some((f) =&gt; !f.defer)],
  ['network', 'users_groups', 'instance', !!doc.users],
  // 'network' as in newer releases (e.g. 25.2); older ones (e.g. 24.1) run it in 'config'
  ['network', 'set_passwords', 'instance', doc.ssh_pwauth !== undefined],
  ['config', 'runcmd (writes the script)', 'instance', !!doc.runcmd],
  ['final', 'package_update_upgrade_install', 'instance', !!(doc.packages || doc.package_update)],
  ['final', 'write_files_deferred', 'instance', files.some((f) =&gt; f.defer)],
  ['final', 'ansible', 'instance', !!doc.ansible],
  ['final', 'scripts_user (runs runcmd)', 'instance', !!doc.runcmd],
];

const done = new Set(); // like /var/lib/cloud/instances/&lt;id&gt;/sem/
function boot(title, instanceId) {
  const ran = [];
  for (const [stage, name, how, wanted] of modules) {
    if (!wanted) continue;
    const mark = &#96;&#36;{instanceId}/&#36;{name}&#96;;
    if (how === 'instance' &amp;&amp; done.has(mark)) continue;
    done.add(mark);
    ran.push(&#96;  &#36;{stage.padEnd(8)}&#36;{name}&#96;);
  }
  console.log(&#96;# &#36;{title} (instance-id &#36;{instanceId}): &#36;{ran.length} ran&#96;);
  console.log(ran.join('&#92;n'));
}

boot('1. first boot', 'i-aaa');
boot('2. reboot', 'i-aaa');
boot('3. user data edited, then reboot', 'i-aaa');
done.clear(); // cloud-init clean removes the cached state
console.log('$ cloud-init clean');
boot('4. boot after clean', 'i-aaa');
boot('5. a NEW server from the same user data', 'i-bbb');</code></pre>
<pre><code class="language-bash">terraform output -raw user_data &gt; rendered-user-data.yaml
node boot-sim.mjs rendered-user-data.yaml</code></pre>
<div class="out">SIMULATION (not real cloud-init) — module order and frequency from the cloud-init docs and cloud.cfg template
# set_passwords: network stage as in newer releases (e.g. 25.2); config stage in older ones (e.g. 24.1)
# 1. first boot (instance-id i-aaa): 9 ran
  network bootcmd
  network write_files
  network users_groups
  network set_passwords
  config  runcmd (writes the script)
  final   package_update_upgrade_install
  final   write_files_deferred
  final   ansible
  final   scripts_user (runs runcmd)
# 2. reboot (instance-id i-aaa): 1 ran
  network bootcmd
# 3. user data edited, then reboot (instance-id i-aaa): 1 ran
  network bootcmd
$ cloud-init clean
# 4. boot after clean (instance-id i-aaa): 9 ran
  network bootcmd
  network write_files
  network users_groups
  network set_passwords
  config  runcmd (writes the script)
  final   package_update_upgrade_install
  final   write_files_deferred
  final   ansible
  final   scripts_user (runs runcmd)
# 5. a NEW server from the same user data (instance-id i-bbb): 9 ran
  network bootcmd
  network write_files
  network users_groups
  network set_passwords
  config  runcmd (writes the script)
  final   package_update_upgrade_install
  final   write_files_deferred
  final   ansible
  final   scripts_user (runs runcmd)</div>
<p>The simulation keeps only module order and frequency; it does no real work, models no failure and skips many modules. The <code>network</code> next to <code>set_passwords</code> in the output is the order of newer releases (such as 25.2); on older ones (such as 24.1) this module belongs to the <code>config</code> stage. The number of modules run in each situation is the same. Read situation 3: after editing user data and rebooting, only <code>bootcmd</code> runs. (Some platforms do not even let you edit the user data of a running machine.)</p>
<p>In a <strong>lab</strong>, to run everything again on the same machine:</p>
<pre><code class="language-bash">sudo cloud-init clean --logs --reboot    # lab VM ONLY: remove cached state and logs, then reboot</code></pre>
<div class="callout danger"><p><strong>Never run this on a machine that is serving users.</strong> The documentation warns that on a re-run, things such as SSH keys or passwords may be overwritten. <code>write_files</code> also overwrites existing files. Not run in this lesson (the authoring machine has no cloud-init).</p></div>

<h3>Calling ansible-pull: the machine fetches its own configuration</h3>
<p>In chapters 7 and 8, Ansible <strong>pushes</strong>: your computer connects to the server over SSH. <code>ansible-pull</code> reverses it: <strong>the server pulls</strong> a Git repository and runs a playbook on itself. Instead of a housekeeper visiting every house, each house fetches the latest to-do list from the notice board.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">cloud-init installs ansible-core</div><div class="lz-nsub">Keys <code>install_method: distro</code> + <code>package_name</code>. If an <code>ansible</code> command already exists, nothing is installed.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ansible-pull clones the repository</div><div class="lz-nsub"><code>url</code> and <code>checkout</code> (branch, tag or commit).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">local.yml runs on that same machine</div><div class="lz-nsub"><code>hosts: localhost</code>, <code>connection: local</code>: no SSH needed, no inbound port to open.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Optional: a timer pulls again</div><div class="lz-nsub">The cloud-init module runs once; keeping the machine right later needs its own schedule.</div></div></div>
</div>
<p>Your repository needs a <code>local.yml</code> at its root:</p>
<pre><code class="language-yaml">- name: Converge this machine (run by ansible-pull)
  hosts: localhost
  connection: local
  become: true

  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present

    - name: Write the lab page
      ansible.builtin.copy:
        dest: /var/www/html/index.html
        content: "LabFlow lab server&#92;n"
        mode: "0644"

    - name: Keep nginx running
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true</code></pre>
<p>The playbook uses only <code>ansible.builtin</code> modules, because the <code>ansible-core</code> package carries no outside collections. On versions: <code>pull:</code> as a list with <code>playbook_names</code> is the form in the current documentation (the single-object form and <code>playbook_name</code> are deprecated since cloud-init 25.2). An older image may not understand the new form: check <code>cloud-init --version</code> and run <code>cloud-init schema</code> on the very image you use.</p>
<p>To pull on a schedule, use a systemd timer (see <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">Linux &amp; Bash 11.2</a>):</p>
<pre><code class="language-yaml">#cloud-config
# Add to the user data above if the machine must keep pulling after first boot.
write_files:
  - path: /etc/systemd/system/ansible-pull.service
    permissions: "0644"
    content: |
      [Unit]
      Description=Converge this machine from Git
      Wants=network-online.target
      After=network-online.target

      [Service]
      Type=oneshot
      ExecStart=/usr/bin/ansible-pull -U https://example.com/labflow/infra.git -C main -d /var/lib/ansible-pull -i localhost, local.yml
  - path: /etc/systemd/system/ansible-pull.timer
    permissions: "0644"
    content: |
      [Unit]
      Description=Run ansible-pull every 30 minutes

      [Timer]
      OnBootSec=5min
      OnUnitActiveSec=30min
      RandomizedDelaySec=2min

      [Install]
      WantedBy=timers.target
runcmd:
  - systemctl daemon-reload
  - systemctl enable --now ansible-pull.timer</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cloud-init, Ansible or systemd) — on your machine you should see:</strong> only the YAML parsing was checked. Do not paste this block under your user data as it is: <code>write_files</code> and <code>runcmd</code> would appear twice in one file. Merge the items into the two existing lists and change the URL to your repository. Done when: <code>systemctl list-timers</code> shows <code>ansible-pull.timer</code>.</p></div>
<p>The <code>-o</code> flag (<code>--only-if-changed</code>) sounds attractive: run the playbook only when the repository has new commits. This simulation uses <strong>real git</strong> and a fake "playbook" that only makes a file match the repository:</p>
<pre><code class="language-javascript">// pull-sim.mjs — what does "ansible-pull -o" skip?
// REAL: git (a bare repository and a checkout, in a temporary folder).
// SIMULATION, not Ansible: the "playbook" only makes files equal to the repository.
// Rule kept: -o runs the playbook only if the repository has been updated.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pull-sim-'));
const [origin, author, checkout, machine] = ['origin.git', 'author', 'checkout', 'machine'].map((n) =&gt; path.join(root, n));
const git = (cwd, ...args) =&gt; execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.com', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

function publish(content, message) {
  fs.writeFileSync(path.join(author, 'index.html'), content);
  git(author, 'add', 'index.html');
  git(author, 'commit', '-m', message);
  git(author, 'push', 'origin', 'HEAD:main');
}

function pull(onlyIfChanged) {
  const before = fs.existsSync(checkout) ? git(checkout, 'rev-parse', 'HEAD') : null;
  if (!before) git(root, 'clone', '--branch', 'main', origin, checkout);
  else { git(checkout, 'fetch', 'origin'); git(checkout, 'reset', '--hard', 'origin/main'); }
  const updated = before !== git(checkout, 'rev-parse', 'HEAD');
  if (onlyIfChanged &amp;&amp; !updated) return 'repository unchanged -&gt; playbook SKIPPED';
  const want = fs.readFileSync(path.join(checkout, 'index.html'), 'utf8');
  const target = path.join(machine, 'index.html');
  const same = fs.existsSync(target) &amp;&amp; fs.readFileSync(target, 'utf8') === want;
  if (!same) fs.writeFileSync(target, want);
  return &#96;playbook ran -&gt; ok=&#36;{same ? 1 : 0} changed=&#36;{same ? 0 : 1}&#96;;
}

const show = () =&gt; fs.readFileSync(path.join(machine, 'index.html'), 'utf8').trim();

try {
  fs.mkdirSync(machine);
  git(root, 'init', '--bare', '--initial-branch=main', origin);
  git(root, 'clone', origin, author);
  publish('version 1&#92;n', 'page v1');

  console.log(&#96;1. first run, -o        : &#36;{pull(true)} | page = &#36;{show()}&#96;);
  console.log(&#96;2. nothing new, -o      : &#36;{pull(true)} | page = &#36;{show()}&#96;);
  fs.writeFileSync(path.join(machine, 'index.html'), 'edited by hand&#92;n');
  console.log('   someone edits the page on the server');
  console.log(&#96;3. next run, -o         : &#36;{pull(true)} | page = &#36;{show()}&#96;);
  console.log(&#96;4. next run, without -o : &#36;{pull(false)} | page = &#36;{show()}&#96;);
  publish('version 2&#92;n', 'page v2');
  console.log(&#96;5. new commit, -o       : &#36;{pull(true)} | page = &#36;{show()}&#96;);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>
<div class="out">SIMULATION (not real ansible-pull) — real git, fake playbook
1. first run, -o        : playbook ran -&gt; ok=0 changed=1 | page = version 1
2. nothing new, -o      : repository unchanged -&gt; playbook SKIPPED | page = version 1
   someone edits the page on the server
3. next run, -o         : repository unchanged -&gt; playbook SKIPPED | page = edited by hand
4. next run, without -o : playbook ran -&gt; ok=0 changed=1 | page = version 1
5. new commit, -o       : playbook ran -&gt; ok=0 changed=1 | page = version 2</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding <code>-o</code> to save resources and believing the machine stays correct.</strong> Line 3: someone edited a file on the machine, the repository did not change, the playbook was skipped and the difference stays. <code>-o</code> asks "is the repository newer?", not "is the machine still right?". To repair drift (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>), drop <code>-o</code> and write an idempotent playbook (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">lesson 7.3</a>).</p></div>
<table><thead><tr><th></th><th>Push (ansible-playbook)</th><th>Pull (ansible-pull)</th></tr></thead><tbody>
<tr><td>Who starts it</td><td>A control machine or CI</td><td>The server itself</td></tr>
<tr><td>Needs inbound SSH</td><td>Yes</td><td>Not for configuration</td></tr>
<tr><td>Knowing which machine failed</td><td>Visible in the run summary</td><td>You must collect logs and alert yourself</td></tr>
<tr><td>Fits when</td><td>Few machines, controlled rollout</td><td>Machines are born and removed all the time</td></tr>
</tbody></table>

<h3>When the machine comes up wrong: read the logs in order</h3>
<p>cloud-init usually fails quietly: the machine still boots. Follow this order instead of guessing.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Finished?</span><span class="lz-d"><code>cloud-init status --wait --long</code></span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Right note received?</span><span class="lz-d"><code>sudo cloud-init query userdata</code></span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Which module complained?</span><span class="lz-d"><code>/var/log/cloud-init.log</code></span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">What did commands print?</span><span class="lz-d"><code>/var/log/cloud-init-output.log</code></span></div>
</div>
<pre><code class="language-bash">cloud-init status --wait --long
sudo cloud-init query userdata | head -n 5
sudo cloud-init schema --system --annotate
sudo grep -nE "WARNING|ERROR|Traceback" /var/log/cloud-init.log
sudo tail -n 50 /var/log/cloud-init-output.log
sudo ls /var/lib/cloud/instance/sem/
sudo cloud-init analyze blame     # which modules took longest
cat /var/log/labflow-boot.log     # the file our bootcmd writes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cloud-init) — on your machine you should see:</strong> status <code>done</code> when all is well (with <code>extended_status</code> also <code>done</code>); <code>degraded done</code> means finished with recoverable errors; any <code>error</code> means failure. <code>query userdata</code> must print exactly what you sent, starting with <code>#cloud-config</code>. Logs are appended across boots, so watch the timestamps. Done when you can point at the log line of a mistake you made on purpose.</p></div>
<p><strong>Do not stop at the <code>status:</code> line.</strong> A machine with recoverable errors still prints <code>status: done</code>; the words <code>degraded done</code> are in the <code>extended_status</code> field. Read both <code>extended_status</code> and <code>recoverable_errors</code>. The shape to watch for (a shortened illustration based on the documentation, <strong>not real output</strong>):</p>
<pre><code class="language-text">status: done                      &lt;- looks fine
extended_status: degraded done    &lt;- not entirely fine
errors: []
recoverable_errors:               &lt;- read what went wrong
WARNING:
    - (the warning text)</code></pre>
<p>Older cloud-init releases may not have these two fields. Then <code>status: done</code> is not enough to conclude anything: search <code>/var/log/cloud-init.log</code> for <code>WARNING</code> and <code>Traceback</code>.</p>
<p>According to the documentation, <code>cloud-init status</code> exits with 0 (success), 1 (unrecoverable error) or 2 (recoverable error; newer releases). This waiting script tells the three apart, so CI does not go on configuring a half-built machine:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run ON the new server: block until first boot is over, and say how it ended.
set -euo pipefail

rc=0
cloud-init status --wait --long || rc=$?

case "$rc" in
  0) echo "READY: first boot finished cleanly" ;;
  2)
    echo "DEGRADED: finished, but with recoverable errors. Read them before going on."
    exit 2
    ;;
  *)
    echo "FAILED: cloud-init status exit code $rc"
    exit 1
    ;;
esac</code></pre>
<p>Tried with a <strong>fake</strong> <code>cloud-init</code> command returning each code, and checked with real shellcheck:</p>
<div class="out">SIMULATION (a fake cloud-init command) — exit codes from the cloud-init docs

$ ./wait-ready.sh
(fake cloud-init, exit 0)
READY: first boot finished cleanly
exit code: 0

$ ./wait-ready.sh
(fake cloud-init, exit 2)
DEGRADED: finished, but with recoverable errors. Read them before going on.
exit code: 2

$ ./wait-ready.sh
(fake cloud-init, exit 1)
FAILED: cloud-init status exit code 1
exit code: 1</div>
<div class="out">$ shellcheck wait-ready.sh
exit code: 0</div>
<p>If you use <code>sudo cloud-init collect-logs</code> to send material to a colleague, open the archive first: it gathers logs and possibly user data. For methodical log reading, see <a href="/courses/log-tu-a-den-z">Reading &amp; Mastering Logs</a>.</p>

<h3>The sshd trap: cloud-init is also a writer of configuration</h3>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">Lesson 7.5</a> ran the experiment: sshd keeps the <strong>first</strong> value it reads, so a drop-in (extra config file) named <code>70-</code> loses to <code>50-cloud-init.conf</code>; cuongthai.com hit exactly that. Here we look from the side of "who creates that 50 file". From the source of the <code>set_passwords</code> module:</p>
<table><thead><tr><th><code>ssh_pwauth</code></th><th>What cloud-init does</th></tr></thead><tbody>
<tr><td><code>true</code> or <code>false</code></td><td>Writes <code>PasswordAuthentication yes/no</code>. With an included <code>sshd_config.d</code> directory it writes <code>50-cloud-init.conf</code>, otherwise <code>sshd_config</code>. If the file changed and the service is running, sshd is restarted.</td></tr>
<tr><td>Not set</td><td>Leaves it alone. The value is whatever the image or provider chose, which means <strong>you do not know it</strong>.</td></tr>
</tbody></table>
<p>A common manual move is editing <code>/etc/ssh/sshd_config</code> with <code>sed</code>. A new experiment, real <code>sshd -T</code> on the authoring machine with a temporary main file that starts with <code>Include</code>:</p>
<div class="out"># main file: yes   | drop-in 50-cloud-init.conf: yes
PasswordAuthentication yes

# main file edited to "no" (sed on sshd_config)
PasswordAuthentication yes

# drop-in says no (what ssh_pwauth: false writes), main file still yes
PasswordAuthentication no</div>
<p>The middle case is the trap: the main file says <code>no</code>, the effective value is still <code>yes</code>. So the user data in this lesson does two things: <code>ssh_pwauth: false</code> (cloud-init itself writes <code>no</code>) and a <code>01-</code> drop-in (read before files that sort after it, including ones the image ships). Then still verify on the machine:</p>
<pre><code class="language-bash">sudo ls /etc/ssh/sshd_config.d/
sudo sshd -T | grep -iE "^(passwordauthentication|permitrootlogin|kbdinteractiveauthentication) "</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ubuntu machine) — on your machine you should see:</strong> all three lines say <code>no</code>. Done when that holds <em>and</em> you open a new SSH session with your key before closing the old one.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — feeling safe because the file is there.</strong> "Written" is not "in force". A lower-numbered file, or a <code>Match</code> block, can still give another result. Trust only <code>sshd -T</code> plus a real login attempt.</p></div>

<h3>The attacker's view: user data is no place for secrets</h3>
<p>Putting a database password in user data is like writing the safe combination on the note taped to the door. The cloud-init documentation shows the note survives in several places:</p>
<ul>
<li>On the machine's disk: <code>/var/lib/cloud/instance/user-data.txt</code>.</li>
<li>Through the metadata service: about EC2 the documentation says it is a network service, so non-root users on the machine can read it too. An SSRF flaw (tricking the server into fetching a URL for you, see <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1</a>) in your app could be used to ask that service.</li>
<li>On the tooling side: the repository, saved plans, Terraform state (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>).</li>
</ul>
<p>Defence: user data holds only things that may leak (<strong>public</strong> keys, package names, public repository URLs). Secrets arrive later through Vault or a secret manager (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">lesson 8.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-5-sops-age">8.5</a>). And do not write <code>curl … | bash</code> in <code>runcmd</code>: that runs, as root, code someone else can change. The Codecov incident (2021) is the reminder: its Bash Uploader script was altered to send CI environment variables elsewhere.</p>
<p>One more thing with <code>ansible-pull</code>: whoever can push to that branch <strong>has root on every machine that pulls it</strong>. Protect the branch, require review, consider pinning <code>checkout</code> to a tag. A private repository needs a read-only key, and that private key must not sit in user data either.</p>
<p><strong>What if…?</strong> If the Git server is down just as a new machine boots, <code>ansible-pull</code> has nothing to run: the machine comes up with only what cloud-init did (account, key, sshd). That is why "opening the door" lives in user data and the application does not. For a machine that must be ready quickly with fewer network dependencies, bake it into an image with Packer (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">lesson 9.2</a>).</p>

<h3>cuongthai.com: when is it worth it</h3>
<div class="note-ct"><p>cuongthai.com runs on <strong>one long-lived VPS</strong>: deploys by script, secrets in a <code>.env</code> file on the machine. Adding user data today <strong>changes nothing</strong> on the running machine, because most modules act only on a new one. Its value appears the day another machine must be built: a provider change, a dead server, or the drill in chapter 12. Cheap and worth doing early: write a small user data file and try it on a virtual machine. Not needed yet: scheduled <code>ansible-pull</code> for a single machine, when you can run <code>ansible-playbook</code> from home.</p></div>

<h3>How it is done at a company</h3>
<ul>
<li>User data lives in the repository and changes through a pull request with its plan; reviewers look for <code>-/+</code> first.</li>
<li>Keep it short: open the way in (account, key, monitoring agent), leave the rest to Ansible or an image.</li>
<li>CI checks it with <code>cloud-init schema</code> in a container or machine matching the target image release.</li>
<li>The pipeline waits on <code>cloud-init status --wait</code> before the next configuration step.</li>
<li>For an AWS client: EC2 user data is limited to 16 KB (before base64 encoding). Azure and GCP have their own ways to pass it: read that platform's documentation.</li>
</ul>
<p><strong>A DevOps intern in week one</strong> often meets "the new machine will not accept SSH" or "Ansible fails because the machine has nothing on it". Your job: collect the status and the two log files, compare the user data the machine received with the file in the repository, then report with the log line. Do not fix it by hand and stay silent.</p>

<h3>What the interviewer will ask</h3>
<p><strong>1 (intern/fresher). "What is cloud-init and how does it differ from Ansible?"</strong><br>Sample: cloud-init initialises a machine on first boot from user data, running inside it; Ansible manages configuration and can run again at any time. <em>Follow-up:</em> why not put everything in user data? It runs once, is hard to test, and changing it can replace the machine. <em>Common mistake:</em> "cloud-init runs again on every boot".</p>
<p><strong>2 (intern/fresher). "The machine was created but your user cannot SSH in. What do you check?"</strong><br>Sample: get in through the console or the default account, look at <code>cloud-init status --long</code>, the received user data and its first line, then the two logs. <em>Follow-up:</em> why did the machine boot although the note was wrong? A failed initialisation does not stop the operating system booting. <em>Common mistake:</em> recreating the machine again and again without reading logs.</p>
<p><strong>3 (1–2 years). "You changed user_data and the plan wants to replace a machine holding data. What now?"</strong><br>Sample: do not apply; split the change, apply it to the running machine with Ansible; consider <code>ignore_changes</code> and write down why; move data off the machine in the long run. <em>Follow-up:</em> what does <code>ignore_changes</code> cost? Code and machine diverge and plan stays silent. <em>Common mistake:</em> believing Terraform will gently edit the inside of the machine.</p>
<p><strong>4 (3+ years). "When would you choose ansible-pull over pushing from CI?"</strong><br>Sample: machines that come and go (auto scaling groups), networks that allow no inbound access, large fleets; in exchange you need somewhere to collect results and strict branch protection. <em>Follow-up:</em> why not <code>-o</code> if you want drift repaired? It skips when the repository is unchanged. <em>Common mistake:</em> forgetting that push access to the repository equals root on the fleet.</p>

<h3>Try it step by step on a virtual machine</h3>
<p>These steps tie everything together. Pass your public key through a variable, and <strong>remove the <code>ansible:</code> block</strong> from the template if you do not yet have a public repository containing <code>local.yml</code> (the <code>example.com</code> address is a placeholder; left as it is, the pull step fails).</p>
<pre><code class="language-bash">cd ~/iac-lab/ci91
npm install js-yaml@4
export TF_VAR_ssh_public_key="$(cat ~/.ssh/iac_lab.pub)"
# export TF_VAR_repo_url=https://…      # your public repository
terraform apply -auto-approve
terraform output -raw user_data &gt; rendered-user-data.yaml
node check-user-data.mjs rendered-user-data.yaml
multipass launch noble --name iac-ci91 --cloud-init rendered-user-data.yaml
multipass exec iac-ci91 -- cloud-init status --wait --long
multipass info iac-ci91                       # find the IP address
ssh -i ~/.ssh/iac_lab deploy@VM_IP            # put the IP here</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine runs no virtual machine) — on your machine you should see:</strong> status ends at <code>done</code>; SSH works with your key; <code>/home/deploy/READ-ME.txt</code> belongs to <code>deploy</code>. Multipass on Windows: see the file-copying notes in lesson 0.1. Remove just this machine afterwards: <code>multipass delete --purge iac-ci91</code>. Done when all three hold.</p></div>
<p>For the "LabFlow infrastructure as code" project: milestone 9 is in the <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-4-lab">chapter 9 lab</a>, and today's user data is its first piece.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>~/iac-lab/ci91</code>, create <code>cloud-init.yaml.tftpl</code> and <code>main.tf</code>, run <code>terraform init</code> then <code>apply</code>. Add the <code>curl</code> package to <code>packages</code> and guess the plan symbol before running plan.</li>
<li>Run <code>node check-user-data.mjs bad-user-data.yaml</code> and repair the broken file until the script says OK.</li>
<li>Run <code>boot-sim.mjs</code>; then delete <code>bootcmd</code> from the rendered file and guess how many modules run on reboot.</li>
<li>If your computer can run VMs: with no public repository containing <code>local.yml</code>, first <strong>delete the <code>ansible:</code> block</strong> from the template (left on the <code>example.com</code> address, the pull step fails). Render the user data again (step 3 edited the old copy), create <code>iac-ci91</code>, read the log, restart once and read it again. If you already created <code>iac-ci91</code> in the section above, remove it first: <code>multipass delete --purge iac-ci91</code>.
<pre><code class="language-bash">cd ~/iac-lab/ci91
export TF_VAR_ssh_public_key="$(cat ~/.ssh/iac_lab.pub)"
terraform apply -auto-approve
terraform output -raw user_data &gt; rendered-user-data.yaml
multipass launch noble --name iac-ci91 --cloud-init rendered-user-data.yaml
multipass exec iac-ci91 -- cloud-init status --wait --long
multipass exec iac-ci91 -- cat /var/log/labflow-boot.log     # first boot
multipass restart iac-ci91
multipass exec iac-ci91 -- cloud-init status --wait --long
multipass exec iac-ci91 -- cat /var/log/labflow-boot.log     # after the restart</code></pre></li>
</ol><p><strong>Done when:</strong> step 1's plan says <code>1 to add, 0 to change, 1 to destroy</code>; step 2 prints <code>OK: none of the mistakes this script knows</code>; step 3 shows <code>0 ran</code> for the reboot; in step 4 the log grows by one line per boot while packages and accounts are not recreated.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">cloud-init</span><span class="v">The program in the image that follows user data as the machine boots.</span></div>
<div class="kv"><span class="k">user data</span><span class="v">Content you send along when creating a machine.</span></div>
<div class="kv"><span class="k">instance-id</span><span class="v">How cloud-init tells a new machine from an old one.</span></div>
<div class="kv"><span class="k">module</span><span class="v">One cloud-init job, with its own stage and frequency.</span></div>
<div class="kv"><span class="k">defer</span><span class="v">Write the file in the final stage, after accounts and packages exist.</span></div>
<div class="kv"><span class="k">ansible-pull</span><span class="v">The machine clones a repository and runs a playbook on itself.</span></div>
<div class="kv"><span class="k">drop-in</span><span class="v">A small config file in an included directory.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Line 1 must be exactly <code>#cloud-config</code>; otherwise the machine boots without your configuration.</li>
<li>Stages and modules fix the order: <code>write_files</code> before accounts, <code>ansible</code> before <code>runcmd</code>.</li>
<li>Most modules run once per instance; editing user data does not fix an old machine.</li>
<li>Changing user data in Terraform can replace the machine: read <code>-/+</code> and choose deliberately between replacing and <code>ignore_changes</code>.</li>
<li>Debug in order: status, received user data, <code>cloud-init.log</code>, <code>cloud-init-output.log</code>.</li>
<li>Set <code>ssh_pwauth</code> explicitly, verify with <code>sshd -T</code>, and never put secrets in user data.</li>
</ul>
<p>Read next: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">9.2 — Packer</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3 — Immutable infrastructure</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3 — SSH</a> · <a href="/roadmap/devops">DevOps roadmap</a>.</p>
<a class="link-card" href="https://docs.cloud-init.io/en/latest/explanation/boot.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">cloud-init — Boot stages</span><span class="lc-sub">The five stages and their systemd services.</span></span>
</a>
<a class="link-card" href="https://docs.cloud-init.io/en/latest/reference/modules.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">cloud-init — Module reference</span><span class="lc-sub">Every key of users, write_files, ansible, and each module frequency.</span></span>
</a>
<a class="link-card" href="https://docs.cloud-init.io/en/latest/howto/debugging.html" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">cloud-init — Debugging</span><span class="lc-sub">From status to logs when a machine comes up wrong.</span></span>
</a>
<a class="link-card" href="https://docs.cloud-init.io/en/latest/howto/rerun_cloud_init.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">cloud-init — Re-running</span><span class="lc-sub">clean and other ways to re-run, with warnings.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/cli/ansible-pull.html" target="_blank" rel="noopener">
  <span class="lc-ico">⬇️</span>
  <span class="lc-body"><span class="lc-title">ansible-pull</span><span class="lc-sub">The -U, -C, -d, -o flags and how the playbook is chosen.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/functions/templatefile" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Terraform — templatefile</span><span class="lc-sub">Template syntax and how to write a literal dollar sequence.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS EC2 — User data</span><span class="lc-sub">Size limit and how user data runs on EC2.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">What happens when a downloaded script is altered.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · cloud-init</span>
<h2>Máy mới đọc tờ hướng dẫn của bạn lúc bật lần đầu, và phần lớn việc trong đó chỉ làm một lần</h2>
<p class="lead">Bạn vừa tạo một máy chủ mới. Ai tạo tài khoản, đặt khoá SSH, cài gói đầu tiên cho nó khi chưa ai đăng nhập được? Bài này viết tờ user-data làm việc đó, nối nó với <code>ansible-pull</code>, đọc log khi nó hỏng, và gỡ cái bẫy cloud-init ghi cấu hình sshd.</p>
<p><strong>Cần có:</strong> lab ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a> (Terraform, Multipass, khoá SSH), Node 22+ và gói <code>js-yaml</code> (<code>npm install js-yaml@4</code>).</p>
<div class="callout warn"><p>Máy soạn bài (macOS) <strong>không có cloud-init, không có Ansible, không chạy máy ảo</strong>. Bài tách ba loại nội dung: Terraform, git, sshd, shellcheck <strong>chạy thật</strong>; hành vi của cloud-init và ansible-pull được <strong>mô phỏng</strong> (output có chữ SIMULATION — mô phỏng); lệnh trên máy ảo là <strong>lệnh cho bạn gõ</strong>.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-2-user-data">Cloud AWS 4.2 — Khởi tạo bằng user data</a>: khi tạo máy, bạn gửi kèm một đoạn user data (dữ liệu người dùng) để máy tự làm việc lúc khởi động đầu.</p></div>
<p>Trong khoá này, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">bài 1.2</a> đã đặt cloud-init cạnh Terraform, Ansible, Packer. Bài này đi vào bên trong: thứ tự chạy, tần suất chạy, kiểm trước khi tạo máy và gỡ lỗi.</p>

<h3>cloud-init làm gì, và tờ giấy đó đi đường nào vào máy</h3>
<p><strong>cloud-init</strong> (chương trình khởi tạo máy) có sẵn trong nhiều image (bản đĩa gốc) Linux cho cloud. Liên tưởng: bạn thuê một người giữ nhà và dán tờ giấy lên cửa: "ngày đầu nhận nhà thì thay khoá, bật điện, mua đồ". Người đó đọc và làm. Hôm sau họ không làm lại từ đầu.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn gửi user data</span><span class="lz-d">Qua Terraform, trang quản trị, hoặc <code>multipass launch --cloud-init</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhà cung cấp giữ hộ</span><span class="lz-d">Máy lấy lại qua một nguồn dữ liệu (datasource), ví dụ dịch vụ metadata (thông tin về chính máy) trong mạng nội bộ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">cloud-init đọc dòng đầu</span><span class="lz-d">Dòng đầu quyết định đây là loại nội dung gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Module làm việc</span><span class="lz-d">Mỗi module (khối chức năng) lo một việc: tài khoản, gói, tệp, lệnh.</span></div>
</div>
<p>Dòng đầu tiên rất quan trọng, vì nó là "nhãn" của cả tệp:</p>
<table><thead><tr><th>Dòng đầu</th><th>cloud-init hiểu là</th></tr></thead><tbody>
<tr><td><code>#cloud-config</code></td><td>Cấu hình YAML (cái ta dùng)</td></tr>
<tr><td><code>#!/bin/sh</code></td><td>Một script shell, chạy ở giai đoạn cuối</td></tr>
<tr><td><code>#include</code></td><td>Danh sách URL cần tải về</td></tr>
<tr><td><code>## template: jinja</code></td><td>Mẫu Jinja cần dựng trước</td></tr>
<tr><td><code>Content-Type: multipart/mixed; …</code></td><td>Nhiều phần trong một gói (định dạng MIME)</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code># cloud-config</code> (có dấu cách) hoặc để một dòng chú thích lên trên.</strong> Với YAML thì đó chỉ là chú thích, nên trình soạn thảo không kêu. Nhưng cloud-init không còn nhận ra đây là cloud-config: nó ghi cảnh báo "unhandled userdata" vào log và máy vẫn bật bình thường, chỉ là không có tài khoản nào của bạn. Cách tránh: <code>#cloud-config</code> luôn là dòng 1, và kiểm bằng máy trước khi tạo.</p></div>

<h3>Năm giai đoạn khởi động: thứ tự quyết định việc gì thấy được việc gì</h3>
<p>Tài liệu cloud-init chia lần khởi động thành năm giai đoạn chạy lần lượt. Bạn không viết thứ tự trong user data; thứ tự nằm trong danh sách module của image (<code>/etc/cloud/cloud.cfg</code>).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Detect</span><span class="lz-v">Nhận ra đang chạy trên nền tảng nào.</span></div>
<div class="lz-layer"><span class="lz-k">2. Local</span><span class="lz-v"><code>cloud-init-local.service</code> — chạy rất sớm, chưa chạy module nào của bạn.</span></div>
<div class="lz-layer"><span class="lz-k">3. Network</span><span class="lz-v"><code>cloud-init-network.service</code> (bản cũ tên <code>cloud-init.service</code>) — <code>bootcmd</code>, <code>write_files</code>, tài khoản, và <code>ssh_pwauth</code> ở bản mới (như 25.2).</span></div>
<div class="lz-layer"><span class="lz-k">4. Config</span><span class="lz-v"><code>cloud-config.service</code> — trong đó <code>runcmd</code> mới chỉ <strong>ghi</strong> script; bản cũ hơn (như 24.1) xử lý <code>ssh_pwauth</code> ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">5. Final</span><span class="lz-v"><code>cloud-final.service</code> — cài gói, tệp <code>defer</code>, <code>ansible</code>, rồi mới <strong>chạy</strong> script của <code>runcmd</code>.</span></div>
</div>
<p>Theo mẫu <code>cloud.cfg</code> của Ubuntu trong mã nguồn cloud-init, ba hệ quả đáng nhớ:</p>
<ul>
<li><code>write_files</code> chạy <strong>trước</strong> khi tạo tài khoản. Muốn tệp thuộc về <code>deploy</code> thì phải thêm <code>defer: true</code> (hoãn tới giai đoạn cuối).</li>
<li><code>packages</code> được cài ở giai đoạn cuối. Đừng viết <code>bootcmd</code> gọi một gói chưa cài.</li>
<li>Module <code>ansible</code> chạy <strong>trước</strong> <code>runcmd</code>. Thứ gì playbook cần thì không được chuẩn bị bằng <code>runcmd</code>.</li>
</ul>
<p>Bạn viết khoá nào lên trên trong tệp YAML cũng không đổi được các thứ tự này.</p>
<div class="callout warn"><p><strong>Giai đoạn của <code>ssh_pwauth</code> tuỳ phiên bản.</strong> Khoá này do module <code>set_passwords</code> xử lý. Bản mới (như 25.2) đặt nó ở giai đoạn Network, bản cũ hơn (như 24.1) đặt ở giai đoạn Config. Image 24.04 của bạn có thể theo một trong hai thứ tự, nên hãy xem <code>/etc/cloud/cloud.cfg</code> trên máy bạn: <code>set_passwords</code> nằm dưới <code>cloud_init_modules</code> (Network) hay <code>cloud_config_modules</code> (Config).</p></div>
<pre><code class="language-bash">grep -nE "^cloud_(init|config|final)_modules|set.passwords" /etc/cloud/cloud.cfg    # chạy trên máy ảo Ubuntu</code></pre>

<h3>Tờ user-data đầy đủ: tài khoản, khoá SSH, gói, tệp cấu hình</h3>
<p>Tạo thư mục <code>~/iac-lab/ci91</code> và lưu tệp sau thành <code>cloud-init.yaml.tftpl</code>. Đuôi <code>.tftpl</code> nghĩa là mẫu của Terraform: ba chỗ <code>&#36;{...}</code> sẽ được thay bằng giá trị thật. Dòng chú thích tiếng Anh ở dòng 2 nghĩa là "chỉ cho lần khởi động đầu; giữ máy đúng về sau là việc của Ansible". Hãy chép nguyên văn: bài băm cả đoạn chữ, nên đổi một ký tự là hash khác với output bên dưới.</p>
<pre><code class="language-yaml">#cloud-config
# First boot only. Keeping the machine right later is Ansible's job.
users:
  - default
  - name: deploy
    groups: sudo
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    lock_passwd: true
    ssh_authorized_keys:
      - "&#36;{ssh_public_key}"

ssh_pwauth: false
disable_root: true

package_update: true
packages:
  - git
  - python3

bootcmd:
  - echo "booted at $(date -Is)" &gt;&gt; /var/log/labflow-boot.log

write_files:
  - path: /etc/ssh/sshd_config.d/01-labflow-first-boot.conf
    owner: root:root
    permissions: "0644"
    content: |
      PasswordAuthentication no
      KbdInteractiveAuthentication no
      PermitRootLogin no
  - path: /home/deploy/READ-ME.txt
    owner: deploy:deploy
    permissions: "0644"
    defer: true
    content: |
      Built from code. Do not edit by hand: change the repository.

ansible:
  install_method: distro
  package_name: ansible-core
  pull:
    - url: "&#36;{repo_url}"
      checkout: "&#36;{branch}"
      playbook_names: [local.yml]

runcmd:
  - mkdir -p /run/sshd &amp;&amp; sshd -t &amp;&amp; systemctl try-reload-or-restart ssh</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết biến shell <code>&#36;{HOME}</code> trong tệp <code>.tftpl</code>.</strong> <code>templatefile()</code> đọc cả tệp trước khi máy nào thấy nó: <code>&#36;{HOME}</code> trong <code>runcmd</code>, <code>write_files</code>, kể cả trong dòng chú thích, bị hiểu là biến của mẫu, và <code>plan</code> báo <code>vars map does not contain key "HOME"</code>. <code>%{</code> cũng là cú pháp mẫu (dùng cho <code>if</code>, <code>for</code>). Muốn ra ký tự nguyên văn thì viết <code>$&#36;{HOME}</code> và <code>%%{</code>; còn <code>$(date -Is)</code> và <code>$HOME</code> không có ngoặc nhọn thì giữ nguyên được.</p></div>
<table><thead><tr><th>Bạn viết trong <code>.tftpl</code></th><th>Máy nhận được</th></tr></thead><tbody>
<tr><td><code>$&#36;{HOME}</code></td><td><code>&#36;{HOME}</code></td></tr>
<tr><td><code>curl -w "%%{http_code}"</code></td><td><code>curl -w "%{http_code}"</code></td></tr>
<tr><td><code>$HOME</code>, <code>$(date -Is)</code></td><td>Giữ nguyên</td></tr>
<tr><td><code>&#36;{HOME}</code></td><td>Không nhận gì: <code>plan</code> lỗi</td></tr>
</tbody></table>
<div class="kv-grid">
<div class="kv"><span class="k">users + - default</span><span class="v"><code>default</code> giữ tài khoản mặc định của image. Bỏ nó đi thì khoá do nhà cung cấp cấp cho tài khoản đó có thể không được đặt.</span></div>
<div class="kv"><span class="k">lock_passwd (khoá mật khẩu)</span><span class="v">Mặc định <code>true</code>: tài khoản không đăng nhập bằng mật khẩu được.</span></div>
<div class="kv"><span class="k">sudo NOPASSWD</span><span class="v">Cho <code>deploy</code> thành root không hỏi mật khẩu. Tiện cho tự động hoá; ai có khoá riêng là có root.</span></div>
<div class="kv"><span class="k">disable_root</span><span class="v">Mặc định <code>true</code>: chặn đăng nhập root bằng khoá nhà cung cấp gắn vào. Nó không thay cho <code>PermitRootLogin no</code>.</span></div>
<div class="kv"><span class="k">package_update, packages</span><span class="v">Làm mới danh sách gói rồi cài. <code>git</code> cần cho <code>ansible-pull</code>.</span></div>
<div class="kv"><span class="k">bootcmd vs runcmd</span><span class="v"><code>bootcmd</code> chạy sớm, ở <strong>mọi</strong> lần khởi động. <code>runcmd</code> chạy muộn, <strong>một lần</strong> cho mỗi máy.</span></div>
<div class="kv"><span class="k">write_files.permissions</span><span class="v">Chuỗi bát phân có ngoặc kép, ví dụ <code>"0644"</code>. Mặc định <code>owner</code> là <code>root:root</code>.</span></div>
</div>
<p>Lưu ý nhỏ ở dòng cuối: <code>runcmd</code> ghép các dòng thành một script shell, một dòng hỏng thì dòng sau vẫn chạy. Vì vậy hai việc phụ thuộc nhau được viết trên <strong>một dòng</strong> bằng <code>&amp;&amp;</code>: cấu hình sshd có đúng cú pháp (<code>sshd -t</code>) thì mới nạp lại. <code>mkdir -p /run/sshd</code> đi trước vì <code>sshd -t</code> cần thư mục đó, mà trên máy vừa bật nó có thể chưa có.</p>

<h3>Kiểm trước khi tạo máy: rẻ nhất là bắt lỗi ở đây</h3>
<p>Tạo một máy rồi mới biết sai thì tốn vài phút mỗi vòng, và có khi bạn không vào được máy để xem. Lệnh chính thức trên máy có cloud-init là:</p>
<pre><code class="language-bash">cloud-init schema -c user-data.yaml --annotate     # kiểm theo lược đồ chính thức
cloud-init --version</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cloud-init) — trên máy bạn, cần thấy:</strong> chạy trong máy ảo Ubuntu; tệp đúng thì lệnh báo hợp lệ, tệp sai thì <code>--annotate</code> đánh dấu đúng dòng sai. Đạt khi tệp của bạn được báo hợp lệ.</p></div>
<p>Máy tính của bạn thường không có <code>cloud-init</code>, nên bài viết thêm một script nhỏ bắt vài lỗi hay gặp. Nó <strong>không</strong> thay thế <code>cloud-init schema</code>. Tệp hỏng để thử, <code>bad-user-data.yaml</code>:</p>
<pre><code class="language-yaml"># cloud-config
users:
  - default
  - name: deploy
    plain_text_passwd: "DEMO-not-a-real-password"
package:
  - git
write_files:
  - path: /home/deploy/app.env
    owner: deploy:deploy
    permissions: 0644
    content: |
      NODE_ENV=production</code></pre>
<p>Và <code>check-user-data.mjs</code>:</p>
<pre><code class="language-javascript">// check-user-data.mjs — bắt vài lỗi lần khởi động đầu, trước khi tạo máy nào.
// Đây KHÔNG phải "cloud-init schema". Cách dùng: node check-user-data.mjs &lt;tệp&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const file = process.argv[2];
const text = fs.readFileSync(file, 'utf8');
const problems = [];

if (text.split('&#92;n')[0] !== '#cloud-config') problems.push('line 1 is not exactly "#cloud-config"');
const doc = yaml.load(text);

// Chỉ các khoá bài này dùng; lược đồ thật biết nhiều hơn.
const known = ['users', 'ssh_pwauth', 'disable_root', 'package_update', 'packages', 'bootcmd', 'write_files', 'ansible', 'runcmd'];
for (const key of Object.keys(doc)) if (!known.includes(key)) problems.push(&#96;unknown top-level key "&#36;{key}"&#96;);

if (doc.ssh_pwauth === undefined) problems.push('ssh_pwauth is not set: cloud-init leaves PasswordAuthentication as the image had it');

const users = (doc.users ?? []).filter((u) =&gt; typeof u === 'object');
for (const u of users)
  for (const key of ['passwd', 'plain_text_passwd', 'hashed_passwd'])
    if (u[key] !== undefined) problems.push(&#96;user "&#36;{u.name}" carries &#36;{key}: anyone who can read user data gets it&#96;);

for (const f of doc.write_files ?? []) {
  if (f.permissions !== undefined &amp;&amp; typeof f.permissions !== 'string')
    problems.push(&#96;&#36;{f.path}: permissions is a &#36;{typeof f.permissions} (&#36;{f.permissions}), write it as a quoted string like "0644"&#96;);
  const owner = String(f.owner ?? 'root').split(':')[0];
  if (users.some((u) =&gt; u.name === owner) &amp;&amp; !f.defer)
    problems.push(&#96;&#36;{f.path}: owner "&#36;{owner}" does not exist yet when write_files runs, add defer: true&#96;);
}

console.log(&#96;checked &#36;{file.split('/').pop()}: top-level keys = &#36;{Object.keys(doc).join(', ')}&#96;);
if (problems.length === 0) console.log('OK: none of the mistakes this script knows');
for (const p of problems) console.log(&#96;FAIL &#36;{p}&#96;);
process.exit(problems.length ? 1 : 0);</code></pre>
<p>Chạy thật trên máy soạn (tệp <code>rendered-user-data.yaml</code> là tờ mẫu ở trên sau khi điền giá trị):</p>
<div class="out">$ node check-user-data.mjs rendered-user-data.yaml
checked rendered-user-data.yaml: top-level keys = users, ssh_pwauth, disable_root, package_update, packages, bootcmd, write_files, ansible, runcmd
OK: none of the mistakes this script knows
exit code: 0

$ node check-user-data.mjs bad-user-data.yaml
checked bad-user-data.yaml: top-level keys = users, package, write_files
FAIL line 1 is not exactly "#cloud-config"
FAIL unknown top-level key "package"
FAIL ssh_pwauth is not set: cloud-init leaves PasswordAuthentication as the image had it
FAIL user "deploy" carries plain_text_passwd: anyone who can read user data gets it
FAIL /home/deploy/app.env: permissions is a number (644), write it as a quoted string like "0644"
FAIL /home/deploy/app.env: owner "deploy" does not exist yet when write_files runs, add defer: true
exit code: 1</div>
<p>Dòng <code>permissions is a number (644)</code> đáng dừng lại. Bạn gõ <code>0644</code> nhưng trình đọc YAML đưa ra một <strong>con số</strong>. Các thư viện YAML đọc số có số 0 đứng đầu không giống nhau (số 644 ở đây là cách đọc của <code>js-yaml</code>). Đóng ngoặc kép thì không còn gì để đoán.</p>

<h3>Từ phía Terraform: đổi tờ giấy là đổi máy</h3>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">Bài 1.2</a> đã cho thấy với <code>hcloud_server</code>, đổi <code>user_data</code> dẫn tới <code>-/+</code> (xoá rồi tạo lại). Bạn tập được điều đó không cần tiền, bằng <code>terraform_data</code> đóng vai máy chủ. Thêm hai thứ mới: dựng mẫu bằng <code>templatefile()</code> và chặn tờ hỏng bằng <code>precondition</code> (điều kiện kiểm trước). Lưu thành <code>main.tf</code> cạnh tệp mẫu:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "ssh_public_key" {
  type    = string
  default = "ssh-ed25519 REPLACE_WITH_YOUR_PUBLIC_KEY iac-lab"
}

variable "repo_url" {
  type    = string
  default = "https://example.com/labflow/infra.git"
}

variable "branch" {
  type    = string
  default = "main"
}

locals {
  user_data = templatefile("&#36;{path.module}/cloud-init.yaml.tftpl", {
    ssh_public_key = var.ssh_public_key
    repo_url       = var.repo_url
    branch         = var.branch
  })
}

# Đóng vai máy chủ: user data đổi chữ là máy mới.
resource "terraform_data" "server" {
  input            = "iac-web"
  triggers_replace = sha256(local.user_data)

  lifecycle {
    precondition {
      condition     = startswith(local.user_data, "#cloud-config&#92;n")
      error_message = "The first line of user data must be exactly #cloud-config."
    }

    precondition {
      condition     = can(yamldecode(local.user_data))
      error_message = "The rendered user data is not valid YAML."
    }

    precondition {
      condition     = length(local.user_data) &lt;= 16384
      error_message = "User data is longer than 16384 characters (EC2 limits it to 16 KB)."
    }
  }
}

output "user_data_sha256" {
  value = substr(sha256(local.user_data), 0, 12)
}

# "sensitive" ở đây chỉ để apply đỡ in dài; nó không mã hoá gì cả.
output "user_data" {
  value     = local.user_data
  sensitive = true
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/ci91
terraform init
terraform apply -auto-approve</code></pre>
<p>Output chạy thật bằng Terraform 1.5.7 (mã id trên máy bạn sẽ khác):</p>
<div class="out">$ terraform apply -auto-approve
Plan: 1 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + user_data        = (sensitive value)
  + user_data_sha256 = "4bd3ab16fc4f"
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=084e37a7-14c3-b59e-6f53-dc1f61c199b3]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

user_data = &lt;sensitive&gt;
user_data_sha256 = "4bd3ab16fc4f"</div>
<p>Bây giờ plan lại hai lần: lần đầu không sửa gì, lần hai chỉ đổi một chữ trong <strong>dòng chú thích</strong> của tệp mẫu (<code>only</code> thành <code>ONLY</code>).</p>
<div class="out">$ terraform plan        # nothing edited
No changes. Your infrastructure matches the configuration.

$ terraform plan        # one comment line edited in the template
  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "084e37a7-14c3-b59e-6f53-dc1f61c199b3" -&gt; (known after apply)
      ~ output           = "iac-web" -&gt; (known after apply)
      ~ triggers_replace = "4bd3ab16fc4fc3daa1644d010a308cefc72ad095edb929fade3bd3913e026315" -&gt; "989ca4b86737d92749b0fbc05e4132416914ab1e2e855333498d40b9387fc93c"
        # (1 unchanged attribute hidden)
    }
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Một dòng chú thích cũng đủ để "máy" bị thay, vì ta băm (tạo dấu vân tay) cả đoạn chữ. Đổi dòng 1 thành <code># cloud-config</code> thì <code>precondition</code> chặn ngay ở plan (đã cắt dòng in toàn bộ nội dung):</p>
<div class="out">$ terraform plan        # line 1 changed to "# cloud-config"
Error: Resource precondition failed
…
  35:       condition     = startswith(local.user_data, "#cloud-config&#92;n")
…
The first line of user data must be exactly #cloud-config.
exit code: 1</div>
<p>Với máy thật, đây là bản cho Hetzner (một nhà cung cấp VPS, đã gặp ở bài 1.2). Điểm mới là <code>ignore_changes</code> (bỏ qua thay đổi, học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>):</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
  }
}

variable "server_type" {
  type = string
}

variable "ssh_key_name" {
  type = string
}

variable "repo_url" {
  type = string
}

variable "ssh_public_key" {
  type = string
}

resource "hcloud_server" "web" {
  name        = "labflow-web"
  image       = "ubuntu-24.04"
  server_type = var.server_type
  ssh_keys    = [var.ssh_key_name]

  user_data = templatefile("&#36;{path.module}/../cloud-init.yaml.tftpl", {
    ssh_public_key = var.ssh_public_key
    repo_url       = var.repo_url
    branch         = "main"
  })

  lifecycle {
    # Máy sống lâu: đừng thay nó chỉ vì tờ hướng dẫn lần đầu đổi.
    ignore_changes = [user_data]
  }
}</code></pre>
<p>Lưu tệp này thành <code>~/iac-lab/ci91/hcloud/main.tf</code> và chạy lệnh <strong>trong thư mục con <code>hcloud/</code></strong>; tệp mẫu vẫn nằm ở thư mục cha, vì thế đường dẫn có <code>/../</code>. Trước khi <code>plan</code>, đưa token API của dự án Hetzner và bốn biến vào qua biến môi trường. Token không ghi vào tệp nào trong repo; thiếu nó thì lỗi xác thực, thiếu biến thì Terraform dừng lại hỏi.</p>
<pre><code class="language-bash">cd ~/iac-lab/ci91/hcloud
export HCLOUD_TOKEN=…                  # token của bạn; không ghi vào tệp
export TF_VAR_server_type=…            # loại máy, xem bảng giá Hetzner
export TF_VAR_ssh_key_name=…           # TÊN một khoá SSH đã có trên Hetzner
export TF_VAR_repo_url=https://…       # repo công khai chứa local.yml
export TF_VAR_ssh_public_key="$(cat ~/.ssh/iac_lab.pub)"
terraform init
terraform plan</code></pre>
<p>Dòng <code>export</code> gõ tay có thể nằm lại trong lịch sử shell; xong việc thì <code>unset HCLOUD_TOKEN</code>. Chưa có repo thì bỏ khối <code>ansible:</code> khỏi tệp mẫu (biến <code>repo_url</code> vẫn phải đặt một giá trị bất kỳ).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider ngoài, không có tài khoản cloud) — trên máy bạn, cần thấy:</strong> tệp mới chỉ qua <code>terraform fmt -check</code>. Sau <code>init</code>, <code>plan</code> phải báo thêm đúng 1 <code>hcloud_server</code>; chỉ <code>apply</code> khi chấp nhận trả tiền máy, thử xong thì <code>destroy</code>. Đạt khi: sửa chú thích trong tệp mẫu sau khi apply mà <code>plan</code> không đòi thay máy.</p></div>
<table><thead><tr><th>Cách</th><th>Được</th><th>Mất</th></tr></thead><tbody>
<tr><td>Để mặc định: đổi user data thì thay máy</td><td>Máy luôn khớp với code</td><td>Dữ liệu trên đĩa máy đó mất theo; chỉ hợp máy không giữ dữ liệu</td></tr>
<tr><td><code>ignore_changes = [user_data]</code></td><td>Máy sống lâu không bị thay oan</td><td>Code nói một đằng, máy cũ vẫn như lúc sinh ra; plan không nhắc nữa</td></tr>
</tbody></table>
<p>Không có cách nào "đúng sẵn". Máy chạy PostgreSQL thì đừng để một dòng chú thích xoá nó. Chuyện thay hay vá sẽ bàn kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">bài 9.3</a>.</p>

<h3>Một lần cho mỗi instance: vì sao sửa user data rồi reboot không có gì đổi</h3>
<p>cloud-init nhớ mình đã làm gì. <strong>instance-id</strong> (mã của đúng cái máy này) do nền tảng cấp. Lúc khởi động, nó so mã đã lưu với mã hiện tại; khác nhau thì coi là máy mới. Phần lớn module chạy <em>once-per-instance</em> (một lần cho mỗi máy), đánh dấu bằng tệp trong <code>/var/lib/cloud/instance/sem/</code>. Một số chạy <em>always</em> (mọi lần), ví dụ <code>bootcmd</code>.</p>
<p>Lưu <code>boot-sim.mjs</code> cạnh các tệp trên. Nó đọc chính tờ user data của bạn và mô phỏng năm tình huống:</p>
<pre><code class="language-javascript">// boot-sim.mjs — module nào chạy ở lần khởi động nào?
// MÔ PHỎNG, không phải cloud-init. Giữ: thứ tự module của Ubuntu và tần suất.
// Bỏ qua: việc thật của module, lỗi, vendor data, phần lớn module.
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
const files = doc.write_files ?? [];

// [giai đoạn, module, tần suất, user data có giao việc cho nó không?]
const modules = [
  ['network', 'bootcmd', 'always', !!doc.bootcmd],
  ['network', 'write_files', 'instance', files.some((f) =&gt; !f.defer)],
  ['network', 'users_groups', 'instance', !!doc.users],
  // 'network' là theo bản mới (như 25.2); bản cũ hơn (như 24.1) chạy nó ở 'config'
  ['network', 'set_passwords', 'instance', doc.ssh_pwauth !== undefined],
  ['config', 'runcmd (writes the script)', 'instance', !!doc.runcmd],
  ['final', 'package_update_upgrade_install', 'instance', !!(doc.packages || doc.package_update)],
  ['final', 'write_files_deferred', 'instance', files.some((f) =&gt; f.defer)],
  ['final', 'ansible', 'instance', !!doc.ansible],
  ['final', 'scripts_user (runs runcmd)', 'instance', !!doc.runcmd],
];

const done = new Set(); // giống /var/lib/cloud/instances/&lt;id&gt;/sem/
function boot(title, instanceId) {
  const ran = [];
  for (const [stage, name, how, wanted] of modules) {
    if (!wanted) continue;
    const mark = &#96;&#36;{instanceId}/&#36;{name}&#96;;
    if (how === 'instance' &amp;&amp; done.has(mark)) continue;
    done.add(mark);
    ran.push(&#96;  &#36;{stage.padEnd(8)}&#36;{name}&#96;);
  }
  console.log(&#96;# &#36;{title} (instance-id &#36;{instanceId}): &#36;{ran.length} ran&#96;);
  console.log(ran.join('&#92;n'));
}

boot('1. first boot', 'i-aaa');
boot('2. reboot', 'i-aaa');
boot('3. user data edited, then reboot', 'i-aaa');
done.clear(); // cloud-init clean xoá trạng thái đã lưu
console.log('$ cloud-init clean');
boot('4. boot after clean', 'i-aaa');
boot('5. a NEW server from the same user data', 'i-bbb');</code></pre>
<pre><code class="language-bash">terraform output -raw user_data &gt; rendered-user-data.yaml
node boot-sim.mjs rendered-user-data.yaml</code></pre>
<div class="out">SIMULATION (not real cloud-init) — module order and frequency from the cloud-init docs and cloud.cfg template
# set_passwords: network stage as in newer releases (e.g. 25.2); config stage in older ones (e.g. 24.1)
# 1. first boot (instance-id i-aaa): 9 ran
  network bootcmd
  network write_files
  network users_groups
  network set_passwords
  config  runcmd (writes the script)
  final   package_update_upgrade_install
  final   write_files_deferred
  final   ansible
  final   scripts_user (runs runcmd)
# 2. reboot (instance-id i-aaa): 1 ran
  network bootcmd
# 3. user data edited, then reboot (instance-id i-aaa): 1 ran
  network bootcmd
$ cloud-init clean
# 4. boot after clean (instance-id i-aaa): 9 ran
  network bootcmd
  network write_files
  network users_groups
  network set_passwords
  config  runcmd (writes the script)
  final   package_update_upgrade_install
  final   write_files_deferred
  final   ansible
  final   scripts_user (runs runcmd)
# 5. a NEW server from the same user data (instance-id i-bbb): 9 ran
  network bootcmd
  network write_files
  network users_groups
  network set_passwords
  config  runcmd (writes the script)
  final   package_update_upgrade_install
  final   write_files_deferred
  final   ansible
  final   scripts_user (runs runcmd)</div>
<p>Mô phỏng chỉ giữ thứ tự module và tần suất; nó không làm việc thật, không mô phỏng lỗi và bỏ qua nhiều module. Chữ <code>network</code> cạnh <code>set_passwords</code> trong output là thứ tự của bản mới (như 25.2); trên bản cũ hơn (như 24.1) module này thuộc giai đoạn <code>config</code>. Số module chạy ở mỗi tình huống không đổi. Đọc tình huống 3: sửa user data rồi khởi động lại, chỉ <code>bootcmd</code> chạy. (Có nền tảng còn không cho sửa user data của máy đang chạy.)</p>
<p>Trong <strong>lab</strong>, muốn chạy lại từ đầu trên cùng máy:</p>
<pre><code class="language-bash">sudo cloud-init clean --logs --reboot    # CHỈ trong máy ảo lab: xoá trạng thái đã lưu và log, rồi khởi động lại</code></pre>
<div class="callout danger"><p><strong>Đừng chạy lệnh này trên máy đang phục vụ.</strong> Tài liệu cảnh báo khi chạy lại, những thứ như khoá SSH hay mật khẩu có thể bị ghi đè. <code>write_files</code> cũng ghi đè tệp đã có. Chưa chạy trong bài (máy soạn không có cloud-init).</p></div>

<h3>Gọi ansible-pull: máy tự kéo cấu hình về</h3>
<p>Ở chương 7 và 8, Ansible <strong>đẩy</strong> (push): máy của bạn SSH vào máy chủ. <code>ansible-pull</code> làm ngược lại: <strong>máy chủ tự kéo</strong> (pull) repo Git về rồi chạy playbook cho chính nó. Liên tưởng: thay vì quản gia tới từng nhà, mỗi nhà tự lấy bản danh sách việc mới nhất từ bảng tin.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">cloud-init cài ansible-core</div><div class="lz-nsub">Khoá <code>install_method: distro</code> + <code>package_name</code>. Máy đã có lệnh <code>ansible</code> thì không cài thêm.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ansible-pull clone repo</div><div class="lz-nsub"><code>url</code> và <code>checkout</code> (nhánh, tag hoặc commit).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy local.yml trên chính máy đó</div><div class="lz-nsub"><code>hosts: localhost</code>, <code>connection: local</code>: không cần SSH, không cần ai mở cổng vào.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tuỳ chọn: timer kéo lại định kỳ</div><div class="lz-nsub">Module của cloud-init chỉ chạy một lần; muốn giữ máy đúng về sau thì cần lịch riêng.</div></div></div>
</div>
<p>Repo của bạn cần một tệp <code>local.yml</code> ở gốc:</p>
<pre><code class="language-yaml">- name: Converge this machine (run by ansible-pull)
  hosts: localhost
  connection: local
  become: true

  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present

    - name: Write the lab page
      ansible.builtin.copy:
        dest: /var/www/html/index.html
        content: "LabFlow lab server&#92;n"
        mode: "0644"

    - name: Keep nginx running
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true</code></pre>
<p>Playbook chỉ dùng module <code>ansible.builtin</code>, vì gói <code>ansible-core</code> không kèm các collection ngoài. Về phiên bản: dạng <code>pull:</code> là một danh sách với <code>playbook_names</code> là dạng của tài liệu hiện hành (dạng một đối tượng và <code>playbook_name</code> bị đánh dấu lỗi thời từ cloud-init 25.2). Image cũ hơn có thể không hiểu dạng mới: xem <code>cloud-init --version</code> và chạy <code>cloud-init schema</code> trên đúng image bạn dùng.</p>
<p>Muốn kéo định kỳ, dùng systemd timer (đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">Linux &amp; Bash 11.2</a>):</p>
<pre><code class="language-yaml">#cloud-config
# Ghép vào user data ở trên nếu máy phải kéo lại sau lần đầu.
write_files:
  - path: /etc/systemd/system/ansible-pull.service
    permissions: "0644"
    content: |
      [Unit]
      Description=Converge this machine from Git
      Wants=network-online.target
      After=network-online.target

      [Service]
      Type=oneshot
      ExecStart=/usr/bin/ansible-pull -U https://example.com/labflow/infra.git -C main -d /var/lib/ansible-pull -i localhost, local.yml
  - path: /etc/systemd/system/ansible-pull.timer
    permissions: "0644"
    content: |
      [Unit]
      Description=Run ansible-pull every 30 minutes

      [Timer]
      OnBootSec=5min
      OnUnitActiveSec=30min
      RandomizedDelaySec=2min

      [Install]
      WantedBy=timers.target
runcmd:
  - systemctl daemon-reload
  - systemctl enable --now ansible-pull.timer</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cloud-init, Ansible, systemd) — trên máy bạn, cần thấy:</strong> mới chỉ kiểm YAML đọc được. Đừng dán nguyên khối này xuống dưới tờ user data: <code>write_files</code> và <code>runcmd</code> sẽ xuất hiện hai lần trong một tệp. Hãy ghép các phần tử vào đúng hai danh sách đã có, và đổi URL thành repo của bạn. Đạt khi: <code>systemctl list-timers</code> thấy <code>ansible-pull.timer</code>.</p></div>
<p>Cờ <code>-o</code> (<code>--only-if-changed</code>) nghe hấp dẫn: chỉ chạy playbook khi repo có commit mới. Mô phỏng sau dùng <strong>git thật</strong> và một "playbook" giả chỉ làm cho tệp giống repo:</p>
<pre><code class="language-javascript">// pull-sim.mjs — "ansible-pull -o" bỏ qua cái gì?
// THẬT: git (một kho bare và một bản checkout, trong thư mục tạm).
// MÔ PHỎNG, không phải Ansible: "playbook" chỉ làm tệp giống kho.
// Quy tắc giữ: -o chỉ chạy playbook khi kho vừa được cập nhật.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pull-sim-'));
const [origin, author, checkout, machine] = ['origin.git', 'author', 'checkout', 'machine'].map((n) =&gt; path.join(root, n));
const git = (cwd, ...args) =&gt; execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.com', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

function publish(content, message) {
  fs.writeFileSync(path.join(author, 'index.html'), content);
  git(author, 'add', 'index.html');
  git(author, 'commit', '-m', message);
  git(author, 'push', 'origin', 'HEAD:main');
}

function pull(onlyIfChanged) {
  const before = fs.existsSync(checkout) ? git(checkout, 'rev-parse', 'HEAD') : null;
  if (!before) git(root, 'clone', '--branch', 'main', origin, checkout);
  else { git(checkout, 'fetch', 'origin'); git(checkout, 'reset', '--hard', 'origin/main'); }
  const updated = before !== git(checkout, 'rev-parse', 'HEAD');
  if (onlyIfChanged &amp;&amp; !updated) return 'repository unchanged -&gt; playbook SKIPPED';
  const want = fs.readFileSync(path.join(checkout, 'index.html'), 'utf8');
  const target = path.join(machine, 'index.html');
  const same = fs.existsSync(target) &amp;&amp; fs.readFileSync(target, 'utf8') === want;
  if (!same) fs.writeFileSync(target, want);
  return &#96;playbook ran -&gt; ok=&#36;{same ? 1 : 0} changed=&#36;{same ? 0 : 1}&#96;;
}

const show = () =&gt; fs.readFileSync(path.join(machine, 'index.html'), 'utf8').trim();

try {
  fs.mkdirSync(machine);
  git(root, 'init', '--bare', '--initial-branch=main', origin);
  git(root, 'clone', origin, author);
  publish('version 1&#92;n', 'page v1');

  console.log(&#96;1. first run, -o        : &#36;{pull(true)} | page = &#36;{show()}&#96;);
  console.log(&#96;2. nothing new, -o      : &#36;{pull(true)} | page = &#36;{show()}&#96;);
  fs.writeFileSync(path.join(machine, 'index.html'), 'edited by hand&#92;n');
  console.log('   someone edits the page on the server');
  console.log(&#96;3. next run, -o         : &#36;{pull(true)} | page = &#36;{show()}&#96;);
  console.log(&#96;4. next run, without -o : &#36;{pull(false)} | page = &#36;{show()}&#96;);
  publish('version 2&#92;n', 'page v2');
  console.log(&#96;5. new commit, -o       : &#36;{pull(true)} | page = &#36;{show()}&#96;);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>
<div class="out">SIMULATION (not real ansible-pull) — real git, fake playbook
1. first run, -o        : playbook ran -&gt; ok=0 changed=1 | page = version 1
2. nothing new, -o      : repository unchanged -&gt; playbook SKIPPED | page = version 1
   someone edits the page on the server
3. next run, -o         : repository unchanged -&gt; playbook SKIPPED | page = edited by hand
4. next run, without -o : playbook ran -&gt; ok=0 changed=1 | page = version 1
5. new commit, -o       : playbook ran -&gt; ok=0 changed=1 | page = version 2</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm <code>-o</code> cho đỡ tốn tài nguyên rồi tưởng máy được giữ đúng.</strong> Dòng 3: có người sửa tay trên máy, repo không đổi, playbook bị bỏ qua và chỗ lệch nằm yên. <code>-o</code> chỉ hỏi "repo có mới không", không hỏi "máy có còn đúng không". Muốn tự sửa drift (lệch cấu hình, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>) thì bỏ <code>-o</code> và viết playbook idempotent (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">bài 7.3</a>).</p></div>
<table><thead><tr><th></th><th>Push (ansible-playbook)</th><th>Pull (ansible-pull)</th></tr></thead><tbody>
<tr><td>Ai khởi xướng</td><td>Máy điều khiển hoặc CI</td><td>Chính máy chủ</td></tr>
<tr><td>Cần mở SSH vào máy</td><td>Có</td><td>Không cần cho việc cấu hình</td></tr>
<tr><td>Biết máy nào lỗi</td><td>Thấy ngay ở bảng tổng kết</td><td>Phải tự gom log, tự cảnh báo</td></tr>
<tr><td>Hợp khi</td><td>Ít máy, muốn kiểm soát từng đợt</td><td>Máy sinh ra và mất đi liên tục</td></tr>
</tbody></table>

<h3>Khi máy lên mà không đúng: đọc log theo thứ tự</h3>
<p>cloud-init hỏng thường im lặng: máy vẫn bật. Hãy đi theo thứ tự này, đừng đoán.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Xong chưa?</span><span class="lz-d"><code>cloud-init status --wait --long</code></span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Nhận đúng tờ chưa?</span><span class="lz-d"><code>sudo cloud-init query userdata</code></span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Module nào kêu?</span><span class="lz-d"><code>/var/log/cloud-init.log</code></span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Lệnh in gì?</span><span class="lz-d"><code>/var/log/cloud-init-output.log</code></span></div>
</div>
<pre><code class="language-bash">cloud-init status --wait --long
sudo cloud-init query userdata | head -n 5
sudo cloud-init schema --system --annotate
sudo grep -nE "WARNING|ERROR|Traceback" /var/log/cloud-init.log
sudo tail -n 50 /var/log/cloud-init-output.log
sudo ls /var/lib/cloud/instance/sem/
sudo cloud-init analyze blame     # module nào tốn thời gian nhất
cat /var/log/labflow-boot.log     # tệp do bootcmd của ta ghi</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cloud-init) — trên máy bạn, cần thấy:</strong> trạng thái <code>done</code> khi mọi thứ ổn (và <code>extended_status</code> cũng là <code>done</code>); <code>degraded done</code> nghĩa là xong nhưng có lỗi bỏ qua được; có chữ <code>error</code> là hỏng. <code>query userdata</code> phải in đúng tờ bạn gửi, bắt đầu bằng <code>#cloud-config</code>. Log được nối thêm qua các lần khởi động, nên để ý mốc giờ. Đạt khi bạn chỉ ra được dòng log của một lỗi bạn cố ý tạo.</p></div>
<p><strong>Đừng dừng ở dòng <code>status:</code>.</strong> Máy có lỗi bỏ qua được vẫn in <code>status: done</code>; chữ <code>degraded done</code> nằm ở trường <code>extended_status</code>. Phải đọc cả <code>extended_status</code> và <code>recoverable_errors</code>. Hình dạng cần để ý (minh hoạ rút gọn theo tài liệu, <strong>không phải output chạy thật</strong>):</p>
<pre><code class="language-text">status: done                      &lt;- trông như ổn
extended_status: degraded done    &lt;- không ổn hẳn
errors: []
recoverable_errors:               &lt;- đọc xem cái gì đã hỏng
WARNING:
    - (nội dung cảnh báo)</code></pre>
<p>Bản cloud-init cũ có thể không có hai trường này. Khi đó <code>status: done</code> chưa đủ để kết luận: hãy tìm <code>WARNING</code> và <code>Traceback</code> trong <code>/var/log/cloud-init.log</code>.</p>
<p>Theo tài liệu, <code>cloud-init status</code> trả mã thoát 0 (thành công), 1 (lỗi không phục hồi được), 2 (lỗi phục hồi được; bản mới). Script chờ máy sau đây phân biệt cả ba, để CI không cấu hình tiếp một máy dở dang:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy TRÊN máy mới: đợi lần khởi động đầu xong và nói kết cục.
set -euo pipefail

rc=0
cloud-init status --wait --long || rc=$?

case "$rc" in
  0) echo "READY: first boot finished cleanly" ;;
  2)
    echo "DEGRADED: finished, but with recoverable errors. Read them before going on."
    exit 2
    ;;
  *)
    echo "FAILED: cloud-init status exit code $rc"
    exit 1
    ;;
esac</code></pre>
<p>Thử bằng một lệnh <code>cloud-init</code> <strong>giả</strong> trả về từng mã, và kiểm bằng shellcheck thật:</p>
<div class="out">SIMULATION (a fake cloud-init command) — exit codes from the cloud-init docs

$ ./wait-ready.sh
(fake cloud-init, exit 0)
READY: first boot finished cleanly
exit code: 0

$ ./wait-ready.sh
(fake cloud-init, exit 2)
DEGRADED: finished, but with recoverable errors. Read them before going on.
exit code: 2

$ ./wait-ready.sh
(fake cloud-init, exit 1)
FAILED: cloud-init status exit code 1
exit code: 1</div>
<div class="out">$ shellcheck wait-ready.sh
exit code: 0</div>
<p>Nếu <code>sudo cloud-init collect-logs</code> được dùng để gửi cho đồng nghiệp, hãy mở gói ra xem trước: nó gom log và có thể cả user data. Đọc log cho có phương pháp ở khoá <a href="/courses/log-tu-a-den-z">Đọc &amp; làm chủ log</a>.</p>

<h3>Bẫy sshd: cloud-init cũng là một người ghi cấu hình</h3>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">Bài 7.5</a> đã chạy thí nghiệm: sshd lấy giá trị đọc <strong>đầu tiên</strong>, nên drop-in (tệp cấu hình thả thêm) tên <code>70-</code> thua <code>50-cloud-init.conf</code>; cuongthai.com từng gặp đúng chuyện đó. Ở đây nhìn từ phía "ai tạo ra tệp 50 ấy". Theo mã nguồn module <code>set_passwords</code>:</p>
<table><thead><tr><th><code>ssh_pwauth</code></th><th>cloud-init làm gì</th></tr></thead><tbody>
<tr><td><code>true</code> hoặc <code>false</code></td><td>Ghi <code>PasswordAuthentication yes/no</code>. Có thư mục <code>sshd_config.d</code> được Include thì ghi vào <code>50-cloud-init.conf</code>, không thì ghi vào <code>sshd_config</code>. Tệp đổi và dịch vụ đang chạy thì khởi động lại sshd.</td></tr>
<tr><td>Không khai</td><td>Không đụng vào. Giá trị là của image hoặc của nhà cung cấp, tức là <strong>bạn không biết</strong>.</td></tr>
</tbody></table>
<p>Thao tác tay hay gặp là sửa thẳng <code>/etc/ssh/sshd_config</code> bằng <code>sed</code>. Thí nghiệm mới, chạy <code>sshd -T</code> thật trên máy soạn với một tệp chính tạm có <code>Include</code> ở đầu:</p>
<div class="out"># main file: yes   | drop-in 50-cloud-init.conf: yes
PasswordAuthentication yes

# main file edited to "no" (sed on sshd_config)
PasswordAuthentication yes

# drop-in says no (what ssh_pwauth: false writes), main file still yes
PasswordAuthentication no</div>
<p>Ca giữa là cái bẫy: tệp chính đã ghi <code>no</code>, giá trị hiệu lực vẫn <code>yes</code>. Tờ user data của bài vì thế làm hai việc: <code>ssh_pwauth: false</code> (để chính cloud-init ghi <code>no</code>) và đặt drop-in <code>01-</code> (để được đọc trước các tệp đứng sau nó theo tên, kể cả tệp image mang sẵn). Rồi vẫn kiểm trên máy:</p>
<pre><code class="language-bash">sudo ls /etc/ssh/sshd_config.d/
sudo sshd -T | grep -iE "^(passwordauthentication|permitrootlogin|kbdinteractiveauthentication) "</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có máy Ubuntu) — trên máy bạn, cần thấy:</strong> cả ba dòng đều là <code>no</code>. Đạt khi đúng như vậy <em>và</em> bạn mở được một phiên SSH mới bằng khoá trước khi đóng phiên cũ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy tệp đã nằm đó là yên tâm.</strong> "Đã ghi" không phải "có hiệu lực". Một tệp số nhỏ hơn, hoặc khối <code>Match</code>, vẫn có thể cho kết quả khác. Chỉ tin <code>sshd -T</code> cộng một lần đăng nhập thử.</p></div>

<h3>Góc kẻ xấu: user data không phải chỗ giữ bí mật</h3>
<p>Dán mật khẩu cơ sở dữ liệu vào user data giống viết mã két lên tờ giấy dán cửa. Tài liệu cloud-init cho thấy tờ giấy đó còn lại ở nhiều nơi:</p>
<ul>
<li>Trên đĩa máy: <code>/var/lib/cloud/instance/user-data.txt</code>.</li>
<li>Qua dịch vụ metadata: tài liệu nói về EC2 rằng đây là dịch vụ mạng, nên người dùng không phải root trên máy cũng đọc được. Một lỗi SSRF (lừa server đi gọi URL hộ, xem <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Web Security 6.1</a>) trong app của bạn có thể bị dùng để hỏi dịch vụ này.</li>
<li>Ở phía công cụ: repo, bản plan, state của Terraform (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>).</li>
</ul>
<p>Cách phòng: user data chỉ chứa thứ lộ cũng được (khoá <strong>công khai</strong>, tên gói, URL repo công khai). Bí mật đưa vào sau bằng Vault hoặc trình quản lý bí mật (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">bài 8.2</a>, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-5-sops-age">8.5</a>). Và đừng viết <code>curl … | bash</code> trong <code>runcmd</code>: đó là chạy bằng root một đoạn mã người khác có thể đổi. Vụ Codecov (2021) là lời nhắc: script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài.</p>
<p>Với <code>ansible-pull</code> còn một điều: ai đẩy được commit vào nhánh đó là <strong>có quyền root trên mọi máy đang kéo nó</strong>. Hãy bảo vệ nhánh, bắt review, cân nhắc ghim <code>checkout</code> vào tag. Repo riêng tư cần khoá chỉ-đọc, và khoá riêng đó cũng không được nằm trong user data.</p>
<p><strong>Nếu… thì sao?</strong> Nếu repo Git chết đúng lúc máy mới bật thì <code>ansible-pull</code> không có gì để chạy: máy lên với đúng phần cloud-init đã làm (tài khoản, khoá, sshd). Đó là lý do phần "mở cửa" nằm trong user data, còn phần ứng dụng thì không. Cần máy sẵn sàng nhanh và ít phụ thuộc mạng hơn thì đóng sẵn vào image bằng Packer (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">bài 9.2</a>).</p>

<h3>cuongthai.com: khi nào đáng dùng</h3>
<div class="note-ct"><p>cuongthai.com chạy trên <strong>một VPS sống lâu</strong>: deploy bằng script, bí mật ở tệp <code>.env</code> trên máy. Thêm user data bây giờ <strong>không đổi gì</strong> cho máy đang chạy, vì phần lớn module chỉ làm lúc máy mới. Giá trị của nó hiện ra ngày phải dựng máy khác: đổi nhà cung cấp, máy hỏng, hay diễn tập ở chương 12. Việc nên làm sớm và rẻ: viết sẵn tờ user data nhỏ, thử trên máy ảo. Chưa cần: <code>ansible-pull</code> định kỳ cho một máy duy nhất, khi bạn có thể chạy <code>ansible-playbook</code> từ máy nhà.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>User data nằm trong repo, đổi qua PR (yêu cầu gộp mã) kèm bản plan; người review tìm dấu <code>-/+</code> trước tiên.</li>
<li>Giữ nó ngắn: mở đường vào (tài khoản, khoá, agent giám sát), phần còn lại giao Ansible hoặc image.</li>
<li>CI kiểm bằng <code>cloud-init schema</code> trong một container hay máy cùng bản với image đích.</li>
<li>Pipeline chờ <code>cloud-init status --wait</code> trước khi chạy bước cấu hình tiếp theo.</li>
<li>Khách dùng AWS: user data của EC2 giới hạn 16 KB (trước khi mã hoá base64). Azure, GCP có cách gửi riêng: đọc tài liệu của đúng nền tảng.</li>
</ul>
<p><strong>Intern DevOps tuần đầu</strong> hay gặp câu "máy mới tạo mà không SSH được" hoặc "Ansible chạy lỗi vì máy chưa có gì". Việc của bạn: lấy trạng thái và hai tệp log, so user data máy nhận được với tệp trong repo, rồi báo kèm dòng log. Đừng sửa tay trên máy rồi im lặng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "cloud-init là gì, khác Ansible chỗ nào?"</strong><br>Mẫu: cloud-init khởi tạo máy lúc bật lần đầu từ user data, chạy ngay trong máy; Ansible quản cấu hình, chạy lại được bất cứ lúc nào. <em>Đào sâu:</em> vì sao không viết hết vào user data? Vì chạy một lần, khó thử, đổi nó có thể làm thay máy. <em>Hay sai:</em> "cloud-init chạy lại mỗi lần khởi động".</p>
<p><strong>2 (intern/fresher). "Tạo máy xong không SSH được bằng user của bạn, kiểm gì?"</strong><br>Mẫu: vào bằng console hoặc tài khoản mặc định, xem <code>cloud-init status --long</code>, user data đã nhận, dòng đầu, rồi hai tệp log. <em>Đào sâu:</em> vì sao máy vẫn bật dù tờ giấy sai? Vì khởi tạo hỏng không chặn hệ điều hành khởi động. <em>Hay sai:</em> xoá máy tạo lại nhiều lần mà không đọc log.</p>
<p><strong>3 (1–2 năm). "Bạn đổi user_data và plan muốn thay máy đang giữ dữ liệu. Làm gì?"</strong><br>Mẫu: không apply; tách thay đổi, áp lên máy đang chạy bằng Ansible; cân nhắc <code>ignore_changes</code> và ghi rõ lý do; chuyển dữ liệu ra ngoài máy về lâu dài. <em>Đào sâu:</em> vì sao <code>ignore_changes</code> có giá? Code và máy lệch nhau mà plan không báo. <em>Hay sai:</em> tin rằng Terraform sẽ "sửa nhẹ" bên trong máy.</p>
<p><strong>4 (3+ năm). "Khi nào chọn ansible-pull thay vì push từ CI?"</strong><br>Mẫu: máy tự sinh tự mất (nhóm tự co giãn), mạng không cho vào, số máy lớn; đổi lại phải có nơi gom kết quả và bảo vệ nhánh nghiêm. <em>Đào sâu:</em> vì sao không dùng <code>-o</code> nếu muốn sửa drift? Vì nó bỏ qua khi repo không đổi. <em>Hay sai:</em> quên rằng quyền push repo = quyền root cả đội máy.</p>

<h3>Chạy thử từng bước trên máy ảo</h3>
<p>Bốn bước dưới đây nối mọi thứ lại. Đặt khoá công khai của bạn qua biến, và <strong>bỏ khối <code>ansible:</code></strong> khỏi tệp mẫu nếu bạn chưa có repo công khai chứa <code>local.yml</code> (địa chỉ <code>example.com</code> chỉ là chỗ giữ, để nguyên thì bước pull sẽ lỗi).</p>
<pre><code class="language-bash">cd ~/iac-lab/ci91
npm install js-yaml@4
export TF_VAR_ssh_public_key="$(cat ~/.ssh/iac_lab.pub)"
# export TF_VAR_repo_url=https://…      # repo công khai của bạn
terraform apply -auto-approve
terraform output -raw user_data &gt; rendered-user-data.yaml
node check-user-data.mjs rendered-user-data.yaml
multipass launch noble --name iac-ci91 --cloud-init rendered-user-data.yaml
multipass exec iac-ci91 -- cloud-init status --wait --long
multipass info iac-ci91                       # lấy địa chỉ IP
ssh -i ~/.ssh/iac_lab deploy@IP_CỦA_VM        # thay IP</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không chạy máy ảo) — trên máy bạn, cần thấy:</strong> lệnh status kết thúc ở <code>done</code>; SSH vào được bằng khoá; <code>/home/deploy/READ-ME.txt</code> thuộc <code>deploy</code>. Multipass trên Windows: đọc lại phần chép tệp ở bài 0.1. Xoá riêng máy này khi xong: <code>multipass delete --purge iac-ci91</code>. Đạt khi cả ba điều trên đúng.</p></div>
<p>Muốn ghi lại tiến độ dự án "Hạ tầng LabFlow bằng code": mốc 9 làm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-4-lab">lab chương 9</a>, và tờ user data hôm nay là mảnh đầu của nó.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>~/iac-lab/ci91</code>, tạo <code>cloud-init.yaml.tftpl</code> và <code>main.tf</code>, chạy <code>terraform init</code> rồi <code>apply</code>. Thêm gói <code>curl</code> vào <code>packages</code> và đoán dấu của plan trước khi chạy.</li>
<li>Chạy <code>node check-user-data.mjs bad-user-data.yaml</code>, sửa tệp hỏng cho tới khi script báo OK.</li>
<li>Chạy <code>boot-sim.mjs</code>; thử xoá <code>bootcmd</code> khỏi bản đã dựng và đoán số module ở lần reboot.</li>
<li>Nếu máy chạy được máy ảo: chưa có repo công khai chứa <code>local.yml</code> thì <strong>xoá khối <code>ansible:</code></strong> khỏi tệp mẫu trước (để nguyên địa chỉ <code>example.com</code> thì bước pull lỗi). Dựng lại tờ user data (bước 3 đã sửa bản cũ), tạo <code>iac-ci91</code>, đọc log, khởi động lại một lần rồi đọc lần nữa. Đã tạo <code>iac-ci91</code> ở mục trên thì xoá trước: <code>multipass delete --purge iac-ci91</code>.
<pre><code class="language-bash">cd ~/iac-lab/ci91
export TF_VAR_ssh_public_key="$(cat ~/.ssh/iac_lab.pub)"
terraform apply -auto-approve
terraform output -raw user_data &gt; rendered-user-data.yaml
multipass launch noble --name iac-ci91 --cloud-init rendered-user-data.yaml
multipass exec iac-ci91 -- cloud-init status --wait --long
multipass exec iac-ci91 -- cat /var/log/labflow-boot.log     # lần đầu
multipass restart iac-ci91
multipass exec iac-ci91 -- cloud-init status --wait --long
multipass exec iac-ci91 -- cat /var/log/labflow-boot.log     # sau khi khởi động lại</code></pre></li>
</ol><p><strong>Đạt khi:</strong> bước 1 plan ghi <code>1 to add, 0 to change, 1 to destroy</code>; bước 2 in <code>OK: none of the mistakes this script knows</code>; bước 3 lần reboot ghi <code>0 ran</code>; bước 4 tệp log tăng thêm một dòng sau mỗi lần khởi động còn gói và tài khoản không bị tạo lại.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">cloud-init (khởi tạo máy)</span><span class="v">Chương trình trong image làm theo user data khi máy khởi động.</span></div>
<div class="kv"><span class="k">user data (dữ liệu người dùng)</span><span class="v">Nội dung bạn gửi kèm lúc tạo máy.</span></div>
<div class="kv"><span class="k">instance-id (mã máy)</span><span class="v">Dấu hiệu để cloud-init biết đây là máy mới hay máy cũ.</span></div>
<div class="kv"><span class="k">module (khối chức năng)</span><span class="v">Một việc của cloud-init, có giai đoạn và tần suất riêng.</span></div>
<div class="kv"><span class="k">defer (hoãn lại)</span><span class="v">Ghi tệp ở giai đoạn cuối, sau khi đã có tài khoản và gói.</span></div>
<div class="kv"><span class="k">ansible-pull (kéo về chạy)</span><span class="v">Máy tự clone repo và chạy playbook cho chính nó.</span></div>
<div class="kv"><span class="k">drop-in (tệp thả thêm)</span><span class="v">Tệp cấu hình nhỏ trong thư mục được Include.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Dòng 1 phải đúng là <code>#cloud-config</code>; sai thì máy vẫn bật nhưng không có cấu hình của bạn.</li>
<li>Thứ tự do giai đoạn và module quyết định: <code>write_files</code> trước tài khoản, <code>ansible</code> trước <code>runcmd</code>.</li>
<li>Phần lớn module chạy một lần cho mỗi instance; sửa user data không tự sửa máy cũ.</li>
<li>Đổi user data trong Terraform có thể thay cả máy: đọc <code>-/+</code> và chọn có ý thức giữa thay máy và <code>ignore_changes</code>.</li>
<li>Gỡ lỗi theo thứ tự: status, user data đã nhận, <code>cloud-init.log</code>, <code>cloud-init-output.log</code>.</li>
<li>Đặt <code>ssh_pwauth</code> rõ ràng, kiểm bằng <code>sshd -T</code>, và không bao giờ để bí mật trong user data.</li>
</ul>
<p>Đọc tiếp: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">9.2 — Packer</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3 — Hạ tầng bất biến</a> · <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3 — SSH</a> · <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
<a class="link-card" href="https://docs.cloud-init.io/en/latest/explanation/boot.html" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">cloud-init — Các giai đoạn khởi động</span><span class="lc-sub">Năm giai đoạn và dịch vụ systemd tương ứng.</span></span>
</a>
<a class="link-card" href="https://docs.cloud-init.io/en/latest/reference/modules.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">cloud-init — Danh mục module</span><span class="lc-sub">Mọi khoá của users, write_files, ansible, và tần suất từng module.</span></span>
</a>
<a class="link-card" href="https://docs.cloud-init.io/en/latest/howto/debugging.html" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">cloud-init — Gỡ lỗi</span><span class="lc-sub">Đi từ trạng thái tới log khi máy lên không đúng.</span></span>
</a>
<a class="link-card" href="https://docs.cloud-init.io/en/latest/howto/rerun_cloud_init.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">cloud-init — Chạy lại</span><span class="lc-sub">clean và các cách chạy lại, kèm cảnh báo.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/cli/ansible-pull.html" target="_blank" rel="noopener">
  <span class="lc-ico">⬇️</span>
  <span class="lc-body"><span class="lc-title">ansible-pull</span><span class="lc-sub">Các cờ -U, -C, -d, -o và cách chọn playbook.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/functions/templatefile" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Terraform — templatefile</span><span class="lc-sub">Cú pháp mẫu và cách viết ký tự đô-la theo nghĩa đen.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS EC2 — User data</span><span class="lc-sub">Giới hạn kích thước và cách user data chạy trên EC2.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Thông báo bảo mật</span><span class="lc-sub">Một script tải về bị sửa thì hậu quả ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — Building golden images with Packer|||9.2 — Dựng golden image với Packer",
      slug: "iac-9-2-packer",
      type: "LESSON",
      isFreePreview: true,
      description: "Đúc golden image bằng template Packer và playbook Ansible, niêm phong, đúc cho nhiều cloud, đặt phiên bản và để Terraform ghim đúng bản.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Packer and golden images</span>
<h2>Install once in the factory, then every server comes out of the same numbered mould</h2>
<p class="lead">Installing everything again on each new machine is slow, and every machine ends up a little different. This lesson uses Packer to pre-build images (template disks) from an HCL template and an Ansible playbook, builds for two clouds, versions the result, and lets Terraform pick exactly one version.</p>
<p><strong>You need:</strong> the lab from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a> (Terraform, SSH key), Docker on your machine, and <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">lesson 7.2 on playbooks</a> plus <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">lesson 9.1 on cloud-init</a>. The build script also uses <code>jq</code> (a command-line JSON tool; check with <code>jq --version</code>).</p>
<div class="callout warn"><p>The authoring machine <strong>has no Packer, no Ansible, and does not use Docker</strong>. Terraform 1.5.7, git, <code>seal.sh</code> and shellcheck are <strong>real runs</strong>. The Packer templates and the playbook are only syntax-checked (HCL through <code>terraform fmt</code>, YAML through js-yaml); they have <strong>not</strong> been through <code>packer validate</code> or a build. Packer, Docker and cloud commands are for you to type.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 — Tags move, digests do not</a>: a tag is a label that can be moved to another build; a digest (content hash) names exactly one. This lesson applies that idea to server images.</p></div>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">Lesson 1.2</a> of this course introduced <code>source</code>, <code>provisioner</code> and a small Docker template driven by shell commands. Here we continue: Ansible, sealing, several clouds, versions.</p>

<h3>A golden image: the house is prefabricated in the factory</h3>
<p>A <strong>golden image</strong> is an image with all the common parts pre-installed, tested, and given a version name. Picture it: instead of trucking bricks to every plot and building there, you assemble the house in a factory, inspect it, then deliver it. <strong>Packer</strong> is that factory: it starts a temporary machine, installs, snapshots it, and deletes the temporary machine.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Start a temporary machine</span><span class="lz-d">From a base image (Ubuntu 24.04). The <code>source</code> block describes it.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Install</span><span class="lz-d">The <code>provisioner</code> blocks run in order: shell, Ansible.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Seal</span><span class="lz-d">Remove the temporary machine's identity and traces; stop if a secret is there.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Snapshot and delete</span><span class="lz-d">The result is an artifact: a Docker image, a snapshot, or an AMI (AWS machine image).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Record</span><span class="lz-d">A post-processor tags the result and writes a manifest. Nothing has been tested yet.</span></div>
</div>
<p>The most important question is not syntax but: <strong>what goes into the image, and what waits until later?</strong></p>
<table><thead><tr><th>Moment</th><th>Tool</th><th>What belongs there</th></tr></thead><tbody>
<tr><td>Image build</td><td>Packer + Ansible</td><td>OS packages, nginx, monitoring agent, configuration identical in every environment</td></tr>
<tr><td>First boot</td><td>cloud-init (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">lesson 9.1</a>)</td><td>Host name, public SSH key, which environment the machine belongs to</td></tr>
<tr><td>Run time</td><td>Compose, a secret manager</td><td>Passwords, tokens, application version, data</td></tr>
</tbody></table>
<p><strong>What if?</strong> If you bake the database password into the image, every machine made from it, and everyone who can read the image, has that password. Changing it means rebuilding.</p>

<h3>Install Packer</h3>
<p>Following HashiCorp's install page. The latest release at the time of writing (9 December 2026) is Packer 1.16.3.</p>
<pre><code class="language-bash">brew tap hashicorp/tap                 # macOS
brew install hashicorp/tap/packer
packer version
# Ubuntu: add HashiCorp's apt repository as the install page shows, then: sudo apt update && sudo apt install packer
# Windows: download the zip from the install page, unpack it, add the folder to PATH</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Packer) — on your machine you should see:</strong> <code>packer version</code> prints a version. Done when it is 1.16.0 or later, because the template below requires that.</p></div>

<h3>The HCL template: five kinds of block, read top to bottom</h3>
<p><strong>HCL</strong> is the configuration language you already used with Terraform. A Packer template lives in files ending in <code>.pkr.hcl</code>.</p>
<div class="kv-grid">
<div class="kv"><span class="k">packer { }</span><span class="v">Minimum Packer version and <code>required_plugins</code>, pinned to exact numbers.</span></div>
<div class="kv"><span class="k">variable</span><span class="v">An input. <code>validation</code> rejects bad values early.</span></div>
<div class="kv"><span class="k">source "type" "name"</span><span class="v">Where to build and from which base image. Referenced as <code>source.type.name</code>.</span></div>
<div class="kv"><span class="k">build { }</span><span class="v">Joins sources with <code>provisioner</code> steps, run in the order written.</span></div>
<div class="kv"><span class="k">post-processor</span><span class="v">What to do with the artifact once it exists. It runs inside <code>packer build</code>, before any test you run afterwards.</span></div>
</div>
<p>Create <code>~/iac-lab/pk92/images</code> and save the file below as <code>labflow.pkr.hcl</code>. It builds a Docker image so you can practise without cloud costs; virtual machines come later.</p>
<pre><code class="language-text">packer {
  required_version = "&gt;= 1.16.0"
  required_plugins {
    docker = {
      source  = "github.com/hashicorp/docker"
      version = "= 1.1.5"
    }
    ansible = {
      source  = "github.com/hashicorp/ansible"
      version = "= 1.1.6"
    }
  }
}

variable "image_version" {
  type = string

  validation {
    condition     = can(regex("^[0-9]{4}[.][0-9]{2}[.][0-9]{2}-[0-9a-f]{7,40}$", var.image_version))
    error_message = "Use the form YYYY.MM.DD-abcdef0 (see image-version.sh)."
  }
}

variable "base_image" {
  type    = string
  default = "ubuntu:24.04" # pin by digest for real work
}

source "docker" "ubuntu" {
  image  = var.base_image
  commit = true
  changes = [
    "EXPOSE 80",
    "ENTRYPOINT [&#92;"nginx&#92;", &#92;"-g&#92;", &#92;"daemon off;&#92;"]",
  ]
}

build {
  name    = "labflow"
  sources = ["source.docker.ubuntu"]

  # 1. ansible-local runs inside the machine, so install Ansible there first
  provisioner "shell" {
    inline = [
      "apt-get update",
      "DEBIAN_FRONTEND=noninteractive apt-get install -y ansible-core",
    ]
  }

  # 2. the playbook describes what the image contains
  provisioner "ansible-local" {
    playbook_file   = "playbook.yml"
    command         = "LC_ALL=C.UTF-8 ansible-playbook"
    extra_arguments = ["--extra-vars", "image_version=&#36;{var.image_version}"]
  }

  # 3. remove the build tool, then seal the image
  provisioner "shell" {
    inline = [
      "DEBIAN_FRONTEND=noninteractive apt-get purge -y --auto-remove ansible-core",
    ]
  }

  provisioner "shell" {
    script           = "seal.sh"
    environment_vars = ["SEAL_ROOT=/", "SEAL_ALLOW_SYSTEM_ROOT=1"]
  }

  # 4. name the result and write down what was built
  post-processor "docker-tag" {
    repository = "labflow-base"
    tags       = [var.image_version]
  }

  post-processor "manifest" {
    output = "manifest.json"
    custom_data = {
      image_version = var.image_version
      base_image    = var.base_image
    }
  }
}</code></pre>
<p>Three details worth a pause:</p>
<ul>
<li>With the Docker builder you must choose <strong>exactly one</strong> of <code>commit</code> (save as an image), <code>export_path</code> (export a tar file), or <code>discard</code> (throw away, good for trials).</li>
<li><code>changes</code> are Dockerfile-style instructions applied to the committed image. We set <code>ENTRYPOINT</code> so the container runs nginx.</li>
<li><code>image_version</code> has no <code>default</code>. You cannot build without passing it, and <code>validation</code> rejects values such as <code>latest</code> or <code>v2</code>.</li>
</ul>
<p>Unlike a Dockerfile (see <a href="/courses/docker/learn?lessonSlug=dk-6-1-multi-stage">Docker 6.1</a>), Packer does not turn each step into a cached layer, but the same style of recipe also builds virtual machine images. For a Node application image, a Dockerfile is still the right choice.</p>

<h3>The Ansible provisioner: reuse a playbook instead of writing more scripts</h3>
<p>The Ansible plugin has two provisioners. They differ in <strong>where Ansible runs</strong>:</p>
<table><thead><tr><th></th><th><code>ansible</code></th><th><code>ansible-local</code></th></tr></thead><tbody>
<tr><td>Ansible runs on</td><td>The machine running Packer</td><td>Inside the temporary machine</td></tr>
<tr><td>Ansible must be installed on</td><td>Your machine or the CI runner</td><td>The temporary machine (the provisioner does not install it)</td></tr>
<tr><td>Connection to the temporary machine</td><td>SSH (or WinRM)</td><td>None needed: it runs locally</td></tr>
<tr><td>Fits</td><td>Cloud virtual machines</td><td>Docker practice; targets you cannot reach the Ansible way</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>On Windows?</strong> <code>ansible</code> needs <code>ansible-playbook</code> on the machine that runs Packer, and Ansible does not support Windows as a control node (the machine Ansible runs from). So run the cloud part, both Packer and Ansible, inside WSL (Windows Subsystem for Linux).</p></div>
<p>The docs say using <code>ansible</code> with the Docker builder needs extra setup (the plugin's SSH proxy, or a different connection type). The Docker exercise therefore uses <code>ansible-local</code>: install <code>ansible-core</code>, run the playbook, then remove it so the image does not carry the build tool. Save as <code>playbook.yml</code> in the same folder:</p>
<pre><code class="language-yaml">- name: What every LabFlow web server has
  hosts: all
  gather_facts: false

  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Write the default page
      ansible.builtin.copy:
        dest: /var/www/html/index.html
        content: "LabFlow image {{ image_version }}&#92;n"
        mode: "0644"

    - name: Record the image version inside the image
      ansible.builtin.copy:
        dest: /etc/labflow-release
        content: "image_version={{ image_version }}&#92;n"
        mode: "0644"</code></pre>
<p>The playbook uses only <code>ansible.builtin</code> modules because <code>ansible-core</code> ships without extra collections. <code>hosts: all</code> lets the same file run under both provisioners. It does not declare <code>become</code> (switch to root): in the container we already are root, and for virtual machines the template passes <code>--become</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the playbook works on the VPS, so it will work during an image build.</strong> A container has no systemd, so a <code>service</code> or <code>systemd</code> task that starts a service may fail. On a freshly booted VM, cloud-init may still hold the apt lock. Avoid it: separate "install files" (baked into the image) from "start services", and on a VM wait with <code>cloud-init status --wait</code> first.</p></div>

<h3>Seal before the snapshot: an image is a photocopy of the whole disk</h3>
<p>The temporary machine has SSH host keys, a <code>machine-id</code> (machine identifier), the temporary key Packer logged in with, and command history. Snapshot it as is and every child shares one identity. Picture it: photocopying the builder's key ring and handing a copy to every flat. Save <code>seal.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Last step before the snapshot: remove what must not be cloned.
set -euo pipefail

root="&#36;{SEAL_ROOT:?set SEAL_ROOT to the directory to clean}"
root="&#36;{root%/}"
if [ -z "$root" ] &amp;&amp; [ "&#36;{SEAL_ALLOW_SYSTEM_ROOT:-0}" != "1" ]; then
  echo "refusing to clean / without SEAL_ALLOW_SYSTEM_ROOT=1" &gt;&amp;2
  exit 2
fi

# identity of the build machine: every clone must make its own
rm -f "$root"/etc/ssh/ssh_host_*
if [ -f "$root"/etc/machine-id ]; then : &gt;"$root"/etc/machine-id; fi

# access and traces left by the build
rm -f "$root"/root/.ssh/authorized_keys "$root"/home/*/.ssh/authorized_keys
rm -f "$root"/root/.bash_history "$root"/home/*/.bash_history
rm -rf "$root"/var/lib/apt/lists/*
if [ -z "$root" ] &amp;&amp; command -v cloud-init &gt;/dev/null; then
  cloud-init clean --logs --seed
fi

# secrets are never deleted quietly: their presence fails the build
left=$(find "$root"/root "$root"/home "$root"/opt "$root"/srv -type f &#92;
  &#92;( -name '.env' -o -name '*.pem' -o -name 'id_rsa' -o -name 'id_ed25519' &#92;) 2&gt;/dev/null || true)
if [ -n "$left" ]; then
  echo "FAIL: secret-looking files are inside the image:" &gt;&amp;2
  echo "&#36;{left//"$root"/}" &gt;&amp;2
  exit 1
fi
echo "sealed"</code></pre>
<p>The script refuses to clean <code>/</code> without an explicit permission variable, so you cannot run it on a real machine by accident. The authoring machine ran it for real on a <strong>fake directory</strong> with a planted <code>.env</code> holding a fake password:</p>
<div class="out"># fake machine before sealing
  etc/labflow-release (5 bytes)
  etc/machine-id (17 bytes)
  etc/ssh/ssh_host_ed25519_key (5 bytes)
  etc/ssh/ssh_host_ed25519_key.pub (5 bytes)
  etc/ssh/sshd_config (5 bytes)
  opt/labflow/.env (26 bytes)
  root/.bash_history (5 bytes)
  root/.ssh/authorized_keys (5 bytes)
  var/lib/apt/lists/some-index (5 bytes)

$ SEAL_ROOT=fakeroot ./seal.sh
FAIL: secret-looking files are inside the image:
/opt/labflow/.env
exit code: 1

# .env removed from the recipe, build again
$ SEAL_ROOT=fakeroot ./seal.sh
sealed
exit code: 0

# fake machine after sealing
  etc/labflow-release (5 bytes)
  etc/machine-id (0 bytes)
  etc/ssh/sshd_config (5 bytes)

$ SEAL_ROOT=/ ./seal.sh
refusing to clean / without SEAL_ALLOW_SYSTEM_ROOT=1
exit code: 2</div>
<p>The first build fails because of <code>.env</code>. That is deliberate: if the script deleted it quietly, the recipe would still be copying a secret onto the machine and nobody would know. Know the limit: it only looks for a few <strong>file names</strong> under <code>/root</code>, <code>/home</code>, <code>/opt</code>, <code>/srv</code>; a secret in a differently named file gets through. Deeper scanning is a job for secret scanners (to be covered in the <a href="/courses/devsecops">DevSecOps</a> course).</p>
<div class="callout danger"><p><strong>Attacker's view.</strong> Anyone who can download the image can read every file in it: sharing an image publicly by mistake shares the whole disk. In the other direction, a base image picked at random may come with something planted: that is why the AMI filter must state <code>owners</code>. The xz-utils backdoor (CVE-2024-3094, 2024) also showed that even an official release can be tampered with; then you must know which images contain the bad version and rebuild them.</p></div>

<h3>Images for several clouds: one recipe, one artifact per place</h3>
<p>One <code>build</code> accepts several <code>source</code> blocks. Packer runs them in parallel (limit with <code>-parallel-builds</code>). There is no "one image for every cloud": each place produces its own artifact; only the <strong>recipe</strong> is shared.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">One playbook.yml + one seal.sh</div><div class="lz-nsub">The shared part, kept in Git.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">source.hcloud.web</div><div class="lz-nsub">Starts a temporary Hetzner server and produces a snapshot labelled <code>app</code>, <code>version</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">source.amazon-ebs.web</div><div class="lz-nsub">Starts a temporary EC2 instance in one region and produces a tagged AMI. For other regions add <code>ami_regions</code> to copy it.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">manifest.json</div><div class="lz-nsub">A raw record per artifact: ID and version. Not yet a release: copy it into the release ledger only after the image passes its tests.</div></div></div>
</div>
<p>Save as <code>~/iac-lab/pk92/cloud/cloud.pkr.hcl</code> (its own folder, so it does not mix with the Docker template):</p>
<pre><code class="language-text">packer {
  required_plugins {
    hcloud = {
      source  = "github.com/hetznercloud/hcloud"
      version = "= 1.8.2"
    }
    amazon = {
      source  = "github.com/hashicorp/amazon"
      version = "= 1.8.4"
    }
    ansible = {
      source  = "github.com/hashicorp/ansible"
      version = "= 1.1.6"
    }
  }
}

variable "image_version" {
  type = string
}

variable "hcloud_server_type" {
  type = string
}

variable "hcloud_location" {
  type = string
}

variable "aws_region" {
  type = string
}

variable "aws_instance_type" {
  type = string
}

# token: read from the HCLOUD_TOKEN environment variable
source "hcloud" "web" {
  image         = "ubuntu-24.04"
  location      = var.hcloud_location
  server_type   = var.hcloud_server_type
  ssh_username  = "root"
  snapshot_name = "labflow-web-&#36;{var.image_version}"
  snapshot_labels = {
    app     = "labflow"
    version = var.image_version
  }
}

# credentials: read from the usual AWS environment or profile
source "amazon-ebs" "web" {
  region        = var.aws_region
  instance_type = var.aws_instance_type
  ssh_username  = "ubuntu"
  ami_name      = "labflow-web-&#36;{var.image_version}"

  source_ami_filter {
    owners      = ["099720109477"] # Canonical
    most_recent = true
    filters = {
      name                = "ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"
      root-device-type    = "ebs"
      virtualization-type = "hvm"
    }
  }

  tags = {
    app     = "labflow"
    version = var.image_version
  }
}

build {
  name    = "labflow-vm"
  sources = ["source.hcloud.web", "source.amazon-ebs.web"]

  provisioner "shell" {
    inline = ["cloud-init status --wait"]
  }

  # Ansible runs on YOUR machine and connects to the temporary server
  provisioner "ansible" {
    playbook_file = "../images/playbook.yml"
    user          = build.User
    use_proxy     = false
    extra_arguments = [
      "--become",
      "--extra-vars", "image_version=&#36;{var.image_version}",
    ]
  }

  # a step for one cloud only
  provisioner "shell" {
    only   = ["amazon-ebs.web"]
    inline = ["echo 'cloud=aws' | sudo tee -a /etc/labflow-release"]
  }

  provisioner "shell" {
    script           = "../images/seal.sh"
    environment_vars = ["SEAL_ROOT=/", "SEAL_ALLOW_SYSTEM_ROOT=1"]
    execute_command  = "sudo sh -c '{{ .Vars }} {{ .Path }}'"
  }

  post-processor "manifest" {
    output = "manifest.json"
    custom_data = {
      image_version = var.image_version
    }
  }
}</code></pre>
<table><thead><tr><th>Difference</th><th>hcloud (Hetzner)</th><th>amazon-ebs (AWS)</th></tr></thead><tbody>
<tr><td>Choosing the base image</td><td>A name: <code>ubuntu-24.04</code></td><td><code>source_ami_filter</code> + Canonical's <code>owners</code></td></tr>
<tr><td>SSH account</td><td><code>root</code></td><td><code>ubuntu</code></td></tr>
<tr><td>Artifact name</td><td><code>snapshot_name</code></td><td><code>ami_name</code>, must be unique</td></tr>
<tr><td>Marking</td><td><code>snapshot_labels</code></td><td><code>tags</code></td></tr>
</tbody></table>
<p>The <code>ansible</code> provisioner here runs on your machine, so install Ansible there first (on Windows: do all of this inside WSL).</p>
<p><code>user = build.User</code> picks up each source's account. <code>only</code> inside a provisioner uses <code>type.name</code>. On the command line, <code>-only</code> matches the full build name:</p>
<p><strong>What goes into the four extra variables?</strong></p>
<ul>
<li><code>hcloud_server_type</code> is the size of the temporary server, <code>hcloud_location</code> the data centre. Offers change, so look up what is on sale now: in the Hetzner Console, open the "create server" screen; or, with the <code>hcloud</code> command-line tool installed, run the two <code>list</code> commands below.</li>
<li>Pick an <strong>x86</strong> type (see the architecture column), not ARM: <code>consume-hcloud/main.tf</code> looks for <code>with_architecture = "x86"</code> and the AWS filter asks for <code>amd64</code>, so this lesson assumes x86 throughout. Check that the type is offered in the location you chose.</li>
<li>Why pass AWS variables when building only Hetzner? A variable without a <code>default</code> must always get a value, even if the part using it is not built. With <code>-only</code> on hcloud, Packer never starts the AWS builder, so any text will do (here <code>unused</code>). When you build for AWS, use a real region and an x86 instance type.</li>
</ul>
<pre><code class="language-bash">cd ~/iac-lab/pk92/cloud
export HCLOUD_TOKEN=…                      # a test-project token; never written to a file
hcloud server-type list                    # pick an x86 type
hcloud location list                       # pick a location
SERVER_TYPE=…
LOCATION=…
packer init .
packer build -only=labflow-vm.hcloud.web &#92;
  -var image_version=2026.12.09-0000000 &#92;
  -var hcloud_server_type="$SERVER_TYPE" -var hcloud_location="$LOCATION" &#92;
  -var aws_region=unused -var aws_instance_type=unused .   # placeholders: AWS is not built</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Packer, Ansible or cloud account) — on your machine you should see:</strong> Packer creates a temporary server, runs the playbook, creates a snapshot and deletes the server. Both the temporary server and the snapshot <strong>cost money</strong>; afterwards check no temporary server is left and delete test snapshots. The rule about unused AWS values comes from the variables documentation and Packer's source code, not from a run. Done when the snapshot carries a <code>version</code> label with the value you passed.</p></div>
<p>A client on Azure would use the Azure plugin's <code>azure-arm</code> builder (not taught here). "Multi-architecture" container images (x86 and ARM) are a different topic, see <a href="/courses/docker/learn?lessonSlug=dk-15-1-buildx-bake">Docker 15.1</a>.</p>

<h3>Versioning: without a number you cannot roll back</h3>
<p>The rule: <strong>a released version never changes its contents</strong>. The version number must lead back to the commit that built it (the same spirit as <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">Deploy to a VPS 1.4</a>).</p>
<p>Keep two files apart. <code>manifest.json</code> is what Packer writes <em>during</em> <code>packer build</code>: "this was built". <code>releases.json</code>, the <strong>release ledger</strong>, is what your script writes <em>after</em> the tests: "this may be used". Like a factory: a product coming off the line is not yet on the shop shelf.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Commit</span><span class="lz-d">The recipe is in Git, the tree is clean.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Number</span><span class="lz-d">Commit date + short commit id.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Build and test</span><span class="lz-d"><code>packer build</code> already tags the image and writes <code>manifest.json</code>; the tests run after that. On failure the script removes the tag and releases nothing.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Release</span><span class="lz-d">Only after the tests pass is the entry (ID + version) copied into <code>releases.json</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Pin</span><span class="lz-d">A pull request changes the number per environment.</span></div>
</div>
<p>Save <code>image-version.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Version = commit date (UTC) + short commit id. No commit, no version.
set -euo pipefail

if [ -n "$(git status --porcelain)" ]; then
  echo "refusing: there are uncommitted changes" &gt;&amp;2
  exit 1
fi
day=$(TZ=UTC0 git log -1 --date=format-local:%Y.%m.%d --format=%cd)
sha=$(git rev-parse --short=7 HEAD)
printf '%s-%s&#92;n' "$day" "$sha"</code></pre>
<p>A real run against a throw-away Git repository (your commit ids will differ):</p>
<div class="out">$ ./image-version.sh
2026.12.09-b2cd1b1
exit code: 0

# playbook.yml edited, not committed
$ ./image-version.sh
refusing: there are uncommitted changes
exit code: 1

# committed
$ ./image-version.sh
2026.12.09-99d6510
exit code: 0</div>
<p>Packer writes <code>manifest.json</code>, and the build script (next section) writes <code>releases.json</code>. Put both in <code>.gitignore</code>, otherwise on the next build the script sees unknown files and refuses. Save as <code>images/.gitignore</code>:</p>
<pre><code class="language-text">manifest.json
releases.json
releases.json.tmp</code></pre>
<p><strong>Then where is the ledger kept?</strong> Not in this folder alone: a CI runner is thrown away after the job, and colleagues and Terraform cannot read your disk. After the tests pass, CI must save the ledger somewhere durable and shared (an artifact store, object storage with versioning, or HCP Packer), and download it again before the next build or plan; labels and tags on the cloud images can serve as the lookup too. The local <code>manifest.json</code> and <code>releases.json</code> are only temporary copies.</p>
<p>On the consuming side, Terraform reads the <strong>release ledger</strong> and picks <strong>exactly one</strong> version. Create <code>~/iac-lab/pk92/consume</code>. The ledger below is a <strong>hand-written sample</strong> following the entry structure in the manifest docs, not produced by Packer; the IDs are fake. Save it as <code>releases-after.json</code>:</p>
<pre><code class="language-json">{
  "builds": [
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1795000000,
      "files": null,
      "artifact_id": "100000001",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000001",
      "custom_data": {
        "image_version": "2026.11.18-3c9e1a2"
      }
    },
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1796100000,
      "files": null,
      "artifact_id": "100000002",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000002",
      "custom_data": {
        "image_version": "2026.12.01-8f4b2d7"
      }
    },
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1796700000,
      "files": null,
      "artifact_id": "100000003",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000003",
      "custom_data": {
        "image_version": "2026.12.08-b71c0e4"
      }
    }
  ]
}</code></pre>
<p>You also need <code>releases.json</code>: the same file with only the first two entries. Let <code>jq</code> make it, then check that it is valid JSON:</p>
<pre><code class="language-bash">jq 'del(.builds[2])' releases-after.json > releases.json
jq . releases.json                 # must print two entries and no error</code></pre>
<p>If you edit by hand instead, delete the third entry <strong>and the comma after the second</strong> <code>}</code>. JSON forbids a trailing comma, and Terraform's <code>jsondecode</code> error for it is hard to read; <code>jq .</code> points at the line.</p>
<p>And <code>main.tf</code>. Here <code>newest</code> means <strong>the entry built last</strong> (largest <code>build_time</code>, the build's timestamp in seconds), not the version name that sorts last:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "releases" {
  type    = string
  default = "releases.json" # the release ledger: only builds that passed their tests
}

variable "image_version" {
  type    = string
  default = "2026.12.01-8f4b2d7" # the pin, changed by pull request
}

locals {
  builds = jsondecode(file("&#36;{path.module}/&#36;{var.releases}")).builds
  images = { for b in local.builds : b.custom_data.image_version =&gt; b.artifact_id }
  # newest = built last (build_time), not the biggest version name
  newest = [for b in local.builds : b.custom_data.image_version if b.build_time == max(local.builds[*].build_time...)][0]
  chosen = var.image_version == "latest" ? local.newest : var.image_version
}

# stands in for a server: a different image means a new machine
resource "terraform_data" "server" {
  input            = local.chosen
  triggers_replace = lookup(local.images, local.chosen, "missing")

  lifecycle {
    precondition {
      condition     = contains(keys(local.images), local.chosen)
      error_message = "Version &#36;{local.chosen} is not in the release ledger."
    }
  }
}

check "image_is_current" {
  assert {
    condition     = local.chosen == local.newest
    error_message = "Running &#36;{local.chosen}, newest image is &#36;{local.newest}."
  }
}

output "image_id" {
  value = terraform_data.server.triggers_replace
}</code></pre>
<p>Why not sort the names? Take two commits made on the same day:</p>
<table><thead><tr><th>Version</th><th><code>build_time</code></th><th>Sorted by name</th><th>By <code>build_time</code></th></tr></thead><tbody>
<tr><td><code>2026.12.09-f000000</code></td><td>100 (earlier)</td><td>"newest" (wrong)</td><td></td></tr>
<tr><td><code>2026.12.09-0aaaaaa</code></td><td>200 (later)</td><td></td><td>newest</td></tr>
</tbody></table>
<p>The times 100 and 200 are made up for readability. One consequence to know: if you build an old commit again today, that entry becomes <code>newest</code>, because it was built last.</p>
<p>The sample ledger covers one cloud. If a ledger holds artifacts from both clouds for the same version, the <code>for</code> expression reports a duplicate key; add a filter on <code>builder_type</code> (check the real values in the file Packer writes).</p>
<pre><code class="language-bash">cd ~/iac-lab/pk92/consume
terraform init
terraform apply -auto-approve
terraform plan -var releases=releases-after.json
terraform plan -var releases=releases-after.json -var image_version=latest
terraform plan -var image_version=2026.10.01-0000000</code></pre>
<p>Real runs with Terraform 1.5.7. The first apply (top trimmed):</p>
<div class="out">  # terraform_data.server will be created
  + resource "terraform_data" "server" {
      + id               = (known after apply)
      + input            = "2026.12.01-8f4b2d7"
      + output           = (known after apply)
      + triggers_replace = "100000002"
    }

Plan: 1 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + image_id = "100000002"
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=d714bf93-d082-edaf-1114-0bdee1d34339]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

image_id = "100000002"</div>
<p>A newer image appears in the ledger but the pin is unchanged: nothing is replaced, the <code>check</code> block only <strong>reminds</strong> you:</p>
<div class="out">$ terraform plan -var releases=releases-after.json
terraform_data.server: Refreshing state... [id=d714bf93-d082-edaf-1114-0bdee1d34339]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.

Warning: Check block assertion failed

  on main.tf line 38, in check "image_is_current":
  38:     condition     = local.chosen == local.newest
    ├────────────────
    │ local.chosen is "2026.12.01-8f4b2d7"
    │ local.newest is "2026.12.08-b71c0e4"

Running 2026.12.01-8f4b2d7, newest image is 2026.12.08-b71c0e4.</div>
<p>Same ledger, but choosing <code>latest</code>: the "machine" is replaced although <strong>nobody edited the code</strong>:</p>
<div class="out">Terraform will perform the following actions:

  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "d714bf93-d082-edaf-1114-0bdee1d34339" -&gt; (known after apply)
      ~ input            = "2026.12.01-8f4b2d7" -&gt; "2026.12.08-b71c0e4"
      ~ output           = "2026.12.01-8f4b2d7" -&gt; (known after apply)
      ~ triggers_replace = "100000002" -&gt; "100000003"
    }

Plan: 1 to add, 0 to change, 1 to destroy.

Changes to Outputs:
  ~ image_id = "100000002" -&gt; "100000003"</div>
<p>Pinning a version that does not exist stops at plan:</p>
<div class="out">$ terraform plan -var image_version=2026.10.01-0000000
terraform_data.server: Refreshing state... [id=d714bf93-d082-edaf-1114-0bdee1d34339]

Planning failed. Terraform encountered an error while generating this plan.


Warning: Check block assertion failed

  on main.tf line 38, in check "image_is_current":
  38:     condition     = local.chosen == local.newest
    ├────────────────
    │ local.chosen is "2026.10.01-0000000"
    │ local.newest is "2026.12.01-8f4b2d7"

Running 2026.10.01-0000000, newest image is 2026.12.01-8f4b2d7.

Error: Resource precondition failed

  on main.tf line 30, in resource "terraform_data" "server":
  30:       condition     = contains(keys(local.images), local.chosen)
    ├────────────────
    │ local.chosen is "2026.10.01-0000000"
    │ local.images is object with 2 attributes

Version 2026.10.01-0000000 is not in the release ledger.
exit code: 1</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>most_recent = true</code> or "latest" for production.</strong> A colleague builds a trial image, and your next apply (maybe just to fix a DNS record) drags a server replacement along. Avoid it: real environments pin an exact version in code and change it by pull request. Also: do not infer "newest" from names, because commit ids do not sort by time; the code above compares <code>build_time</code>.</p></div>
<p>On a real cloud, replace the ledger lookup with a data source by label or by name. The file <code>consume-hcloud/main.tf</code>:</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
    aws = {
      source  = "hashicorp/aws"
      version = "~&gt; 6.0"
    }
  }
}

variable "image_version" {
  type = string
}

variable "server_type" {
  type = string
}

data "hcloud_image" "labflow" {
  with_selector     = "app=labflow,version=&#36;{var.image_version}"
  with_architecture = "x86"
}

data "aws_ami" "labflow" {
  owners = ["self"]

  filter {
    name   = "name"
    values = ["labflow-web-&#36;{var.image_version}"]
  }
}

resource "hcloud_server" "web" {
  name        = "labflow-web"
  image       = data.hcloud_image.labflow.id
  server_type = var.server_type
}

output "aws_ami_id" {
  value = data.aws_ami.labflow.id
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine downloads no external providers) — on your machine you should see:</strong> the file has only passed <code>terraform fmt -check</code>. <code>plan</code> needs both a Hetzner token and AWS credentials; if you use one cloud, delete the other cloud's blocks. Done when plan finds exactly one image for the pinned version, and you read the <code>-/+</code> mark carefully when changing the number.</p></div>
<p>Why keep a release ledger? With a flaw such as Log4Shell (CVE-2021-44228, 2021), the first question is "which machines run a build containing that library". A version on the image and in <code>/etc/labflow-release</code> makes it answerable. Some companies use a registry service, for example HCP Packer (the <code>hcp_packer_registry</code> block, needs an HCP account).</p>

<h3>Step by step: build, test, only then use</h3>
<p>cuongthai.com learnt this the hard way: on 18 August 2026 a backend image was built from the wrong Dockerfile; the build was green, the push was green, but at run time it restarted forever. <strong>A finished build does not mean a working image.</strong> Yet by the time <code>packer build</code> returns, the post-processors have already tagged the image and written <code>manifest.json</code>. So <code>build.sh</code> must clean up after a failed test and release only a passing one:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Build one version, test it, and never overwrite an existing one.
set -euo pipefail
cd "$(dirname "$0")"

version=$(./image-version.sh)
tag="labflow-base:$version"

if docker image inspect "$tag" &gt;/dev/null 2&gt;&amp;1; then
  echo "refusing: $tag already exists, commit a change to get a new version" &gt;&amp;2
  exit 1
fi
# releases.json is the release ledger: only builds that passed the tests
[ -f releases.json ] || echo '{"builds": []}' &gt;releases.json
if jq -e --arg v "$version" 'any(.builds[]; .custom_data.image_version == $v)' releases.json &gt;/dev/null; then
  echo "refusing: $version is already released" &gt;&amp;2
  exit 1
fi

packer init .
packer validate -var "image_version=$version" .
rm -f manifest.json # so that it only describes this run
packer build -var "image_version=$version" . # also tags and writes manifest.json

# the image must prove it works before anyone uses it
smoke_test() {
  docker run --rm --entrypoint nginx "$tag" -t &amp;&amp;
    docker run --rm --entrypoint cat "$tag" /etc/labflow-release | grep -x "image_version=$version"
}
if ! smoke_test; then
  docker rmi "$tag" &gt;/dev/null
  echo "FAIL: $tag did not pass the tests: tag removed, not released" &gt;&amp;2
  exit 1
fi

# release: copy this run's entry into the release ledger
jq -s '{builds: (.[0].builds + .[1].builds)}' releases.json manifest.json &gt;releases.json.tmp
mv releases.json.tmp releases.json
echo "OK: $tag released"</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">packer build</div><div class="lz-nsub">Image tagged, <code>manifest.json</code> written. Not tested, not released.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">smoke_test</div><div class="lz-nsub">A quick check: is the nginx config valid, is the version file right?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Fails: docker rmi</div><div class="lz-nsub">Tag removed, <code>releases.json</code> untouched. You can fix the cause and run again.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Passes: release</div><div class="lz-nsub">The entry is appended to <code>releases.json</code>. Terraform reads only this ledger.</div></div></div>
</div>
<p>The cloud template has no such script. The same rule applies: start a throw-away machine from the new snapshot or AMI, test it, and only then copy its <code>manifest.json</code> entry into the release ledger. If it fails, delete the snapshot or deregister the AMI.</p>
<pre><code class="language-bash">cd ~/iac-lab/pk92/images        # holds labflow.pkr.hcl, playbook.yml, seal.sh, image-version.sh, build.sh, .gitignore
chmod +x *.sh
packer fmt -check .
git init && git add . && git commit -m "golden image v1"
./build.sh
./build.sh                      # second time: must be refused
docker run -d --name pk92 -p 8092:80 labflow-base:$(./image-version.sh)
curl -s http://localhost:8092
docker rm -f pk92
jq . releases.json              # one released entry</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Packer and does not use Docker) — on your machine you should see:</strong> the first run downloads plugins, runs the playbook, prints <code>sealed</code>, tags the image and ends with an <code>OK:</code> line, and <code>releases.json</code> has one entry; the second stops with <code>refusing:</code>; <code>curl</code> returns a <code>LabFlow image</code> line with the version. If <code>fmt -check</code> or <code>validate</code> complains, read the line it points to (this template has not been checked by a real Packer). Done when all of these hold.</p></div>
<p>When a build fails, do not rerun it ten times. By default Packer cleans up the temporary machine on error (<code>-on-error=cleanup</code>). Use <code>-on-error=ask</code> so it asks first and you can look in place; set <code>PACKER_LOG=1</code> for a detailed log. If you keep a cloud machine, remember to delete it.</p>

<h3>cuongthai.com: when it is worth it</h3>
<div class="note-ct"><p>cuongthai.com already "prefabricates" at the <strong>application</strong> level: Docker images are built on the home machine, pushed to a registry, and the VPS only pulls and swaps, because building on the VPS was once killed for running out of RAM. The <strong>server</strong> level is one long-lived VPS, so a golden image brings little yet: you would use it once, when rebuilding the machine. cloud-init + Ansible is enough. Golden images pay off when machines are created often (autoscaling), many identical ones are needed, or a client requires servers that are born hardened. And remember: things mounted from outside (bind mounts, such as the nginx config file) are <strong>not</strong> inside the image, so rebuilding does not change them; <code>deploy-nha.sh</code> had never deployed an nginx change for that reason.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Templates and playbooks live in Git and change through reviewed pull requests.</li>
<li>CI runs <code>packer fmt -check</code> and <code>packer validate</code> on the pull request; real builds happen after merge with short-lived credentials (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a> will teach OIDC).</li>
<li>The release ledger lives in shared, durable storage (artifact store, object storage, HCP Packer with its channels), or the team relies on cloud labels and tags; a file left on a runner is lost with the runner. HCP Packer receives build metadata from Packer itself, so there a channel, not the mere presence of a build, should say what has passed.</li>
<li>An image is tested on a throw-away machine, then "promoted" from dev to staging and prod by changing the pin. It is not rebuilt per environment.</li>
<li>Rebuild on a schedule to pick up patches, and prune old images by a retention rule (never delete the running one or the one you need to roll back to).</li>
<li>On outsourcing projects you often inherit someone else's template. Find four things first: the base image, the provisioners, where the version is kept, and who consumes the image.</li>
</ul>
<p><strong>An intern DevOps in week one</strong> is often asked to "add a package to the project image". The right way: edit the playbook, open a pull request, read the build log, note the new version, let the owner change the pin. Do not SSH into production and install by hand.</p>

<h3>What interviewers ask</h3>
<p><strong>1 (intern/fresher). "How does Packer differ from Terraform and Ansible?"</strong><br>Sample: Packer builds images; Terraform creates resources, including machines from images; Ansible configures the inside, and Packer can call it during a build. <em>Follow-up:</em> why not let Terraform install packages? It manages resource lifecycles and does not know the state inside a machine. <em>Common mistake:</em> "Packer is Docker for VMs", then being unable to explain builders.</p>
<p><strong>2 (intern/fresher). "What does a golden image solve, and what does it cost?"</strong><br>Sample: faster, identical machines, less dependence on package repositories at boot; the price is a rebuild for each change, storage, and version management. <em>Follow-up:</em> why can two builds of the same file differ? The base image and repository packages change over time. <em>Common mistake:</em> "with images you no longer need patching".</p>
<p><strong>3 (1–2 years). "How do you version an image and roll it to production?"</strong><br>Sample: an immutable version tied to a commit, build, tests, an entry in the release ledger only if they pass, then a pull request changing the pin per environment; rolling back restores the old number. <em>Follow-up:</em> why not <code>most_recent</code>? The plan changes while the code does not. <em>Common mistake:</em> overwriting the same name "to avoid editing".</p>
<p><strong>4 (3+ years). "A dangerous library is found in a golden image. What now?"</strong><br>Sample: use the release ledger to find which versions contain it and which machines run them; build a fixed version, test, replace gradually; mark the bad one as not to be used (AWS has <code>deprecate_at</code> to mark an AMI deprecated, which is not the same as blocking it). <em>Follow-up:</em> why replace instead of patching over SSH? Hand patching creates drift and new machines are still vulnerable. <em>Common mistake:</em> patching running machines and forgetting to rebuild the image.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do the Terraform part in <code>~/iac-lab/pk92/consume</code>: apply, then the three plan commands. Predict each plan before running it.</li>
<li>Change the <code>default</code> of <code>image_version</code> to <code>2026.11.18-3c9e1a2</code> (a rollback) and run <code>terraform plan</code> with <code>releases.json</code>.</li>
<li>Make a fake directory: <code>mkdir -p fake/opt/app &amp;&amp; touch fake/opt/app/.env</code>, run <code>SEAL_ROOT=fake ./seal.sh</code>, delete the file and run again, then <code>rm -rf fake</code> (so the repository is clean for step 4). Always point it at the fake directory, never at <code>/</code>.</li>
<li>If you have Packer and Docker: run <code>./build.sh</code> twice, edit the page line in the playbook, commit, and build a second version.</li>
</ol><p><strong>Done when:</strong> step 2 reports <code>1 to add, 0 to change, 1 to destroy</code>; step 3 prints <code>FAIL:</code> with exit code 1 the first time and <code>sealed</code> the second; step 4 <code>docker images labflow-base</code> lists two different tags and <code>jq '.builds | length' releases.json</code> prints <code>2</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">golden image</span><span class="v">A pre-installed, tested, versioned image.</span></div>
<div class="kv"><span class="k">builder / source</span><span class="v">A plugin that knows how to build on a platform, and its settings.</span></div>
<div class="kv"><span class="k">provisioner</span><span class="v">Work done inside the temporary machine before the snapshot.</span></div>
<div class="kv"><span class="k">post-processor</span><span class="v">Tagging, recording or pushing once the artifact exists.</span></div>
<div class="kv"><span class="k">artifact</span><span class="v">The image, snapshot or AMI and its ID.</span></div>
<div class="kv"><span class="k">manifest</span><span class="v">The JSON file Packer writes about what was built.</span></div>
<div class="kv"><span class="k">release ledger</span><span class="v">The list of builds that passed their tests (<code>releases.json</code>), kept in shared storage.</span></div>
<div class="kv"><span class="k">pin</span><span class="v">Naming one exact version in code.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Packer starts a temporary machine, runs provisioners, snapshots an image and deletes the machine.</li>
<li><code>ansible</code> runs on your machine; <code>ansible-local</code> runs inside the temporary one and needs Ansible installed there.</li>
<li>Seal before the snapshot; secrets never live in an image.</li>
<li>Several clouds share the recipe, but each gets its own artifact and ID.</li>
<li>Tie versions to commits and never overwrite; real environments pin a number, not "latest".</li>
<li>Release (record in the ledger) only what passed its tests, and keep that ledger in shared storage; one long-lived VPS usually does not need golden images yet.</li>
</ul>
<p>Read next: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3 — Immutable infrastructure</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-4-lab">9.4 — Chapter 9 lab</a> · <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">GitHub Actions 15.2 — Build the image once</a> · <a href="/roadmap/devops">DevOps roadmap</a>.</p>
<a class="link-card" href="https://developer.hashicorp.com/packer/docs/templates/hcl_templates/blocks/build" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Packer — The build block</span><span class="lc-sub">Joining sources, provisioners and post-processors.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/integrations/hashicorp/ansible/latest/components/provisioner/ansible" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Packer — Ansible provisioner</span><span class="lc-sub">use_proxy, user, extra_arguments, with ansible-local next to it.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/integrations/hashicorp/amazon/latest/components/builder/ebs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Packer — amazon-ebs</span><span class="lc-sub">source_ami_filter, ami_name, ami_regions.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/integrations/hetznercloud/hcloud/latest" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Packer — Hetzner Cloud plugin</span><span class="lc-sub">Building snapshots on Hetzner.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/docs/post-processors/manifest" target="_blank" rel="noopener">
  <span class="lc-ico">🗒️</span>
  <span class="lc-body"><span class="lc-title">Packer — manifest</span><span class="lc-sub">The ledger structure and custom_data.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/install" target="_blank" rel="noopener">
  <span class="lc-ico">⬇️</span>
  <span class="lc-body"><span class="lc-title">Install Packer</span><span class="lc-sub">Official installation per operating system.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">oss-security — the xz/liblzma backdoor</span><span class="lc-sub">The original 2024 report.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — Security</span><span class="lc-sub">Log4Shell and the fixed releases.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · Packer và golden image</span>
<h2>Cài đặt một lần trong xưởng, rồi mọi máy chủ sinh ra từ cùng một khuôn có số phiên bản</h2>
<p class="lead">Mỗi máy mới lại chạy cài đặt từ đầu thì chậm và mỗi máy một khác. Bài này dùng Packer đúc sẵn image (bản đĩa mẫu) bằng một template (tệp mẫu) HCL và playbook (kịch bản việc) Ansible, đúc cho hai cloud, đặt phiên bản, rồi để Terraform chọn đúng bản.</p>
<p><strong>Cần có:</strong> lab ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a> (Terraform, khoá SSH), Docker trên máy bạn, và đã đọc <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">bài 7.2 về playbook</a> cùng <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">bài 9.1 về cloud-init</a>. Script build còn dùng <code>jq</code> (công cụ đọc JSON trên dòng lệnh; kiểm bằng <code>jq --version</code>).</p>
<div class="callout warn"><p>Máy soạn bài <strong>không có Packer, không có Ansible và không dùng Docker</strong>. Terraform 1.5.7, git, <code>seal.sh</code> và shellcheck là <strong>chạy thật</strong>. Template Packer và playbook chỉ được kiểm cú pháp (HCL qua <code>terraform fmt</code>, YAML qua js-yaml), <strong>chưa</strong> qua <code>packer validate</code> hay build. Lệnh Packer, Docker và cloud là lệnh cho bạn gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 — Tag thì di chuyển, digest thì không</a>: tag là cái nhãn có thể bị dán sang bản khác; digest (mã băm nội dung) chỉ đúng một bản. Bài này áp ý đó cho image máy chủ.</p></div>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">Bài 1.2</a> trong khoá này đã giới thiệu <code>source</code>, <code>provisioner</code> và một template Docker nhỏ dùng lệnh shell. Ở đây ta đi tiếp: Ansible, niêm phong, nhiều cloud, phiên bản.</p>

<h3>Golden image: đúc căn nhà lắp ghép trong xưởng</h3>
<p><strong>Golden image</strong> (bản đĩa chuẩn) là image đã cài sẵn mọi thứ chung, đã được thử, và có tên phiên bản. Liên tưởng: thay vì chở gạch tới từng lô đất rồi xây, bạn lắp sẵn căn nhà trong xưởng, kiểm xong mới chở đi. <strong>Packer</strong> là cái xưởng đó: nó bật một máy tạm, cài đặt, chụp lại, rồi xoá máy tạm.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bật máy tạm</span><span class="lz-d">Từ image gốc (Ubuntu 24.04). Phần này do khối <code>source</code> mô tả.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cài đặt</span><span class="lz-d">Các <code>provisioner</code> chạy lần lượt: shell, Ansible.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Niêm phong</span><span class="lz-d">Xoá danh tính và dấu vết của máy tạm; thấy bí mật thì dừng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chụp và xoá máy tạm</span><span class="lz-d">Ra một artifact (sản phẩm): image Docker, snapshot (ảnh chụp đĩa) hoặc AMI (image của AWS).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi sổ</span><span class="lz-d">Post-processor (bước xử lý sau) gắn tag, ghi tệp manifest (sổ kê). Lúc này chưa có gì được thử.</span></div>
</div>
<p>Câu hỏi quan trọng nhất không phải cú pháp mà là: <strong>cái gì đóng vào image, cái gì để sau?</strong></p>
<table><thead><tr><th>Thời điểm</th><th>Công cụ</th><th>Nên đặt gì</th></tr></thead><tbody>
<tr><td>Lúc đúc image</td><td>Packer + Ansible</td><td>Gói hệ điều hành, nginx, agent giám sát, cấu hình giống nhau ở mọi môi trường</td></tr>
<tr><td>Lúc bật máy lần đầu</td><td>cloud-init (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">bài 9.1</a>)</td><td>Tên máy, khoá SSH công khai, biết mình thuộc môi trường nào</td></tr>
<tr><td>Lúc chạy</td><td>Compose, trình quản lý bí mật</td><td>Mật khẩu, token, phiên bản ứng dụng, dữ liệu</td></tr>
</tbody></table>
<p><strong>Nếu… thì sao?</strong> Nếu bạn đóng mật khẩu cơ sở dữ liệu vào image, mọi máy sinh ra từ nó, và mọi người đọc được image, đều có mật khẩu đó. Đổi mật khẩu cũng phải đúc lại.</p>

<h3>Cài Packer</h3>
<p>Theo trang cài đặt của HashiCorp. Bản mới nhất lúc soạn (09/12/2026) là Packer 1.16.3.</p>
<pre><code class="language-bash">brew tap hashicorp/tap                 # macOS
brew install hashicorp/tap/packer
packer version
# Ubuntu: thêm kho apt của HashiCorp theo trang cài đặt, rồi: sudo apt update && sudo apt install packer
# Windows: tải tệp zip từ trang cài đặt, giải nén, thêm thư mục vào PATH</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Packer) — trên máy bạn, cần thấy:</strong> <code>packer version</code> in ra một phiên bản. Đạt khi bản đó từ 1.16.0 trở lên, vì template dưới đây yêu cầu vậy.</p></div>

<h3>Template HCL: năm loại khối, đọc từ trên xuống</h3>
<p><strong>HCL</strong> là ngôn ngữ cấu hình bạn đã dùng với Terraform. Template Packer đặt trong tệp đuôi <code>.pkr.hcl</code>.</p>
<div class="kv-grid">
<div class="kv"><span class="k">packer { }</span><span class="v">Phiên bản Packer tối thiểu và <code>required_plugins</code> (plugin cần tải), ghim số cụ thể.</span></div>
<div class="kv"><span class="k">variable</span><span class="v">Đầu vào. Có <code>validation</code> để chặn giá trị sai ngay từ đầu.</span></div>
<div class="kv"><span class="k">source "loại" "tên"</span><span class="v">Dựng ở đâu, từ image gốc nào. Gọi lại là <code>source.loại.tên</code>.</span></div>
<div class="kv"><span class="k">build { }</span><span class="v">Ghép nguồn với các bước <code>provisioner</code>, chạy theo thứ tự viết.</span></div>
<div class="kv"><span class="k">post-processor</span><span class="v">Làm gì với sản phẩm khi nó đã có. Nó chạy ngay trong <code>packer build</code>, trước mọi bài thử bạn chạy sau đó.</span></div>
</div>
<p>Tạo thư mục <code>~/iac-lab/pk92/images</code> và lưu tệp sau thành <code>labflow.pkr.hcl</code>. Ví dụ dựng image Docker để bạn tập không tốn tiền cloud; phần máy ảo ở mục sau.</p>
<pre><code class="language-text">packer {
  required_version = "&gt;= 1.16.0"
  required_plugins {
    docker = {
      source  = "github.com/hashicorp/docker"
      version = "= 1.1.5"
    }
    ansible = {
      source  = "github.com/hashicorp/ansible"
      version = "= 1.1.6"
    }
  }
}

variable "image_version" {
  type = string

  validation {
    condition     = can(regex("^[0-9]{4}[.][0-9]{2}[.][0-9]{2}-[0-9a-f]{7,40}$", var.image_version))
    error_message = "Use the form YYYY.MM.DD-abcdef0 (see image-version.sh)."
  }
}

variable "base_image" {
  type    = string
  default = "ubuntu:24.04" # làm thật thì ghim bằng digest
}

source "docker" "ubuntu" {
  image  = var.base_image
  commit = true
  changes = [
    "EXPOSE 80",
    "ENTRYPOINT [&#92;"nginx&#92;", &#92;"-g&#92;", &#92;"daemon off;&#92;"]",
  ]
}

build {
  name    = "labflow"
  sources = ["source.docker.ubuntu"]

  # 1. ansible-local chạy bên trong máy tạm, nên cài Ansible vào đó trước
  provisioner "shell" {
    inline = [
      "apt-get update",
      "DEBIAN_FRONTEND=noninteractive apt-get install -y ansible-core",
    ]
  }

  # 2. playbook mô tả image chứa những gì
  provisioner "ansible-local" {
    playbook_file   = "playbook.yml"
    command         = "LC_ALL=C.UTF-8 ansible-playbook"
    extra_arguments = ["--extra-vars", "image_version=&#36;{var.image_version}"]
  }

  # 3. gỡ công cụ dùng để dựng, rồi niêm phong image
  provisioner "shell" {
    inline = [
      "DEBIAN_FRONTEND=noninteractive apt-get purge -y --auto-remove ansible-core",
    ]
  }

  provisioner "shell" {
    script           = "seal.sh"
    environment_vars = ["SEAL_ROOT=/", "SEAL_ALLOW_SYSTEM_ROOT=1"]
  }

  # 4. đặt tên cho kết quả và ghi sổ đã dựng gì
  post-processor "docker-tag" {
    repository = "labflow-base"
    tags       = [var.image_version]
  }

  post-processor "manifest" {
    output = "manifest.json"
    custom_data = {
      image_version = var.image_version
      base_image    = var.base_image
    }
  }
}</code></pre>
<p>Ba chỗ đáng dừng lại:</p>
<ul>
<li>Với builder (bộ dựng) Docker, bạn phải chọn <strong>đúng một</strong> trong ba: <code>commit</code> (lưu thành image), <code>export_path</code> (xuất tệp tar), <code>discard</code> (bỏ đi, hợp để thử).</li>
<li><code>changes</code> là các chỉ thị kiểu Dockerfile áp lên image được lưu. Ta đặt <code>ENTRYPOINT</code> để container chạy nginx.</li>
<li><code>image_version</code> không có <code>default</code>. Quên truyền thì không build được, và <code>validation</code> chặn các giá trị như <code>latest</code> hay <code>v2</code>.</li>
</ul>
<p>Khác Dockerfile (xem <a href="/courses/docker/learn?lessonSlug=dk-6-1-multi-stage">Docker 6.1</a>): Packer không chia mỗi bước thành một lớp được cache, nhưng cùng một cách viết lại đúc được cả image máy ảo. Với ảnh ứng dụng Node, Dockerfile vẫn là lựa chọn đúng.</p>

<h3>Provisioner Ansible: dùng lại playbook thay vì viết thêm script</h3>
<p>Plugin Ansible có hai provisioner, khác nhau ở chỗ <strong>Ansible chạy ở đâu</strong>:</p>
<table><thead><tr><th></th><th><code>ansible</code></th><th><code>ansible-local</code></th></tr></thead><tbody>
<tr><td>Ansible chạy ở</td><td>Máy đang chạy Packer</td><td>Bên trong máy tạm</td></tr>
<tr><td>Phải cài Ansible ở</td><td>Máy bạn hoặc runner (máy chạy việc) của CI</td><td>Máy tạm (provisioner không tự cài)</td></tr>
<tr><td>Nối vào máy tạm</td><td>SSH (hoặc WinRM)</td><td>Không cần: chạy tại chỗ</td></tr>
<tr><td>Hợp với</td><td>Máy ảo trên cloud</td><td>Bài tập với Docker; máy không cho nối vào kiểu Ansible</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Dùng Windows?</strong> <code>ansible</code> cần có <code>ansible-playbook</code> trên máy chạy Packer, mà Ansible không hỗ trợ Windows làm máy điều khiển (control node — máy phát lệnh Ansible). Vì vậy hãy chạy phần cloud, cả Packer lẫn Ansible, trong WSL (Windows Subsystem for Linux — Linux chạy bên trong Windows).</p></div>
<p>Tài liệu cho biết dùng <code>ansible</code> với builder Docker cần cấu hình thêm (nhờ bộ trung chuyển SSH của plugin hoặc đổi kiểu kết nối). Bài tập Docker vì thế dùng <code>ansible-local</code>: cài <code>ansible-core</code>, chạy playbook, rồi gỡ đi để image không mang theo công cụ dựng. Lưu thành <code>playbook.yml</code> cùng thư mục:</p>
<pre><code class="language-yaml">- name: What every LabFlow web server has
  hosts: all
  gather_facts: false

  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Write the default page
      ansible.builtin.copy:
        dest: /var/www/html/index.html
        content: "LabFlow image {{ image_version }}&#92;n"
        mode: "0644"

    - name: Record the image version inside the image
      ansible.builtin.copy:
        dest: /etc/labflow-release
        content: "image_version={{ image_version }}&#92;n"
        mode: "0644"</code></pre>
<p>Playbook chỉ dùng module <code>ansible.builtin</code> vì <code>ansible-core</code> không kèm collection ngoài. <code>hosts: all</code> để cùng tệp này chạy được ở cả hai kiểu provisioner. Nó không khai <code>become</code> (lên quyền root): trong container đã là root, còn trên máy ảo ta truyền <code>--become</code> từ template.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — playbook chạy được trên VPS nên chắc chạy được lúc đúc image.</strong> Trong container không có systemd, nên task <code>service</code> hay <code>systemd</code> bật dịch vụ có thể lỗi. Trên máy ảo mới bật thì cloud-init có thể đang giữ khoá apt. Cách tránh: tách việc "cài tệp" (đúc vào image) khỏi việc "khởi động dịch vụ", và trên máy ảo chờ <code>cloud-init status --wait</code> trước.</p></div>

<h3>Niêm phong trước khi chụp: image là bản photocopy của cả cái đĩa</h3>
<p>Máy tạm có khoá máy chủ SSH, <code>machine-id</code> (mã định danh máy), khoá tạm để Packer đăng nhập, lịch sử lệnh. Chụp nguyên thì mọi máy con dùng chung danh tính. Liên tưởng: photocopy cả chùm chìa khoá của người thợ rồi phát cho mọi căn hộ. Lưu <code>seal.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước cuối trước khi chụp: xoá thứ không được phép nhân bản.
set -euo pipefail

root="&#36;{SEAL_ROOT:?set SEAL_ROOT to the directory to clean}"
root="&#36;{root%/}"
if [ -z "$root" ] &amp;&amp; [ "&#36;{SEAL_ALLOW_SYSTEM_ROOT:-0}" != "1" ]; then
  echo "refusing to clean / without SEAL_ALLOW_SYSTEM_ROOT=1" &gt;&amp;2
  exit 2
fi

# danh tính của máy dựng: mỗi bản sao phải tự sinh cái của nó
rm -f "$root"/etc/ssh/ssh_host_*
if [ -f "$root"/etc/machine-id ]; then : &gt;"$root"/etc/machine-id; fi

# quyền vào và dấu vết do lúc dựng để lại
rm -f "$root"/root/.ssh/authorized_keys "$root"/home/*/.ssh/authorized_keys
rm -f "$root"/root/.bash_history "$root"/home/*/.bash_history
rm -rf "$root"/var/lib/apt/lists/*
if [ -z "$root" ] &amp;&amp; command -v cloud-init &gt;/dev/null; then
  cloud-init clean --logs --seed
fi

# bí mật không được lặng lẽ xoá: thấy là cho build hỏng
left=$(find "$root"/root "$root"/home "$root"/opt "$root"/srv -type f &#92;
  &#92;( -name '.env' -o -name '*.pem' -o -name 'id_rsa' -o -name 'id_ed25519' &#92;) 2&gt;/dev/null || true)
if [ -n "$left" ]; then
  echo "FAIL: secret-looking files are inside the image:" &gt;&amp;2
  echo "&#36;{left//"$root"/}" &gt;&amp;2
  exit 1
fi
echo "sealed"</code></pre>
<p>Script từ chối dọn <code>/</code> nếu không có biến cho phép, để bạn không lỡ chạy nó trên máy thật. Máy soạn chạy thật nó trên một <strong>thư mục giả</strong> có cài sẵn một tệp <code>.env</code> chứa mật khẩu giả:</p>
<div class="out"># fake machine before sealing
  etc/labflow-release (5 bytes)
  etc/machine-id (17 bytes)
  etc/ssh/ssh_host_ed25519_key (5 bytes)
  etc/ssh/ssh_host_ed25519_key.pub (5 bytes)
  etc/ssh/sshd_config (5 bytes)
  opt/labflow/.env (26 bytes)
  root/.bash_history (5 bytes)
  root/.ssh/authorized_keys (5 bytes)
  var/lib/apt/lists/some-index (5 bytes)

$ SEAL_ROOT=fakeroot ./seal.sh
FAIL: secret-looking files are inside the image:
/opt/labflow/.env
exit code: 1

# .env removed from the recipe, build again
$ SEAL_ROOT=fakeroot ./seal.sh
sealed
exit code: 0

# fake machine after sealing
  etc/labflow-release (5 bytes)
  etc/machine-id (0 bytes)
  etc/ssh/sshd_config (5 bytes)

$ SEAL_ROOT=/ ./seal.sh
refusing to clean / without SEAL_ALLOW_SYSTEM_ROOT=1
exit code: 2</div>
<p>Lần đầu build hỏng vì có <code>.env</code>. Đó là chủ ý: nếu script lặng lẽ xoá, công thức vẫn đang chép bí mật vào máy và không ai biết. Lưu ý giới hạn: nó chỉ tìm vài <strong>tên tệp</strong> trong <code>/root</code>, <code>/home</code>, <code>/opt</code>, <code>/srv</code>; bí mật nằm trong tệp tên khác thì lọt. Quét kỹ hơn là việc của công cụ quét bí mật (sẽ học kỹ ở khoá <a href="/courses/devsecops">DevSecOps</a>).</p>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Ai tải được image thì đọc được mọi tệp trong đó: chia sẻ nhầm image ra công khai là chia sẻ cả đĩa. Chiều ngược lại, image gốc lấy bừa có thể đã bị cài sẵn thứ xấu: vì vậy bộ lọc AMI phải ghi <code>owners</code> (chủ sở hữu) rõ ràng. Cửa hậu trong xz-utils (CVE-2024-3094, 2024) còn cho thấy bản phát hành chính thức cũng có thể bị cài; khi đó phải biết image nào chứa bản xấu và đúc lại.</p></div>

<h3>Image cho nhiều cloud: một công thức, mỗi nơi một sản phẩm</h3>
<p>Một <code>build</code> nhận nhiều <code>source</code>. Packer chạy chúng song song (giới hạn bằng <code>-parallel-builds</code>). Không có "một image dùng cho mọi cloud": mỗi nơi ra một sản phẩm riêng, chỉ <strong>công thức</strong> là chung.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Một playbook.yml + một seal.sh</div><div class="lz-nsub">Phần chung, nằm trong Git.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">source.hcloud.web</div><div class="lz-nsub">Bật máy chủ tạm ở Hetzner, ra một snapshot có nhãn <code>app</code>, <code>version</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">source.amazon-ebs.web</div><div class="lz-nsub">Bật EC2 tạm ở một region (vùng), ra một AMI có tag. Cần region khác thì thêm <code>ami_regions</code> để sao chép.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">manifest.json</div><div class="lz-nsub">Bản ghi thô cho mỗi sản phẩm: ID và phiên bản. Chưa phải phát hành: chỉ chép sang sổ phát hành sau khi image qua kiểm thử.</div></div></div>
</div>
<p>Lưu thành <code>~/iac-lab/pk92/cloud/cloud.pkr.hcl</code> (thư mục riêng, để không trộn với template Docker):</p>
<pre><code class="language-text">packer {
  required_plugins {
    hcloud = {
      source  = "github.com/hetznercloud/hcloud"
      version = "= 1.8.2"
    }
    amazon = {
      source  = "github.com/hashicorp/amazon"
      version = "= 1.8.4"
    }
    ansible = {
      source  = "github.com/hashicorp/ansible"
      version = "= 1.1.6"
    }
  }
}

variable "image_version" {
  type = string
}

variable "hcloud_server_type" {
  type = string
}

variable "hcloud_location" {
  type = string
}

variable "aws_region" {
  type = string
}

variable "aws_instance_type" {
  type = string
}

# token: đọc từ biến môi trường HCLOUD_TOKEN
source "hcloud" "web" {
  image         = "ubuntu-24.04"
  location      = var.hcloud_location
  server_type   = var.hcloud_server_type
  ssh_username  = "root"
  snapshot_name = "labflow-web-&#36;{var.image_version}"
  snapshot_labels = {
    app     = "labflow"
    version = var.image_version
  }
}

# thông tin xác thực: đọc từ biến môi trường hoặc profile AWS như thường lệ
source "amazon-ebs" "web" {
  region        = var.aws_region
  instance_type = var.aws_instance_type
  ssh_username  = "ubuntu"
  ami_name      = "labflow-web-&#36;{var.image_version}"

  source_ami_filter {
    owners      = ["099720109477"] # Canonical
    most_recent = true
    filters = {
      name                = "ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"
      root-device-type    = "ebs"
      virtualization-type = "hvm"
    }
  }

  tags = {
    app     = "labflow"
    version = var.image_version
  }
}

build {
  name    = "labflow-vm"
  sources = ["source.hcloud.web", "source.amazon-ebs.web"]

  provisioner "shell" {
    inline = ["cloud-init status --wait"]
  }

  # Ansible chạy trên máy CỦA BẠN và nối vào máy chủ tạm
  provisioner "ansible" {
    playbook_file = "../images/playbook.yml"
    user          = build.User
    use_proxy     = false
    extra_arguments = [
      "--become",
      "--extra-vars", "image_version=&#36;{var.image_version}",
    ]
  }

  # một bước chỉ dành cho một cloud
  provisioner "shell" {
    only   = ["amazon-ebs.web"]
    inline = ["echo 'cloud=aws' | sudo tee -a /etc/labflow-release"]
  }

  provisioner "shell" {
    script           = "../images/seal.sh"
    environment_vars = ["SEAL_ROOT=/", "SEAL_ALLOW_SYSTEM_ROOT=1"]
    execute_command  = "sudo sh -c '{{ .Vars }} {{ .Path }}'"
  }

  post-processor "manifest" {
    output = "manifest.json"
    custom_data = {
      image_version = var.image_version
    }
  }
}</code></pre>
<table><thead><tr><th>Khác nhau</th><th>hcloud (Hetzner)</th><th>amazon-ebs (AWS)</th></tr></thead><tbody>
<tr><td>Chọn image gốc</td><td>Tên: <code>ubuntu-24.04</code></td><td><code>source_ami_filter</code> + <code>owners</code> của Canonical</td></tr>
<tr><td>Tài khoản SSH</td><td><code>root</code></td><td><code>ubuntu</code></td></tr>
<tr><td>Tên sản phẩm</td><td><code>snapshot_name</code></td><td><code>ami_name</code>, phải là duy nhất</td></tr>
<tr><td>Đánh dấu</td><td><code>snapshot_labels</code></td><td><code>tags</code></td></tr>
</tbody></table>
<p>Provisioner <code>ansible</code> ở đây chạy trên máy bạn, nên cài Ansible vào máy đó trước (Windows: làm toàn bộ phần này trong WSL).</p>
<p><code>user = build.User</code> lấy đúng tài khoản của từng source. <code>only</code> trong provisioner ghi theo <code>loại.tên</code>. Trên dòng lệnh, <code>-only</code> so theo tên build đầy đủ:</p>
<p><strong>Bốn biến phải truyền thêm thì điền gì?</strong></p>
<ul>
<li><code>hcloud_server_type</code> là cỡ máy tạm, <code>hcloud_location</code> là trung tâm dữ liệu. Danh mục bán thay đổi theo thời gian, nên hãy tra loại đang còn bán: trong Hetzner Console (trang quản trị web), mở màn hình tạo máy chủ; hoặc cài công cụ dòng lệnh <code>hcloud</code> rồi chạy hai lệnh <code>list</code> bên dưới.</li>
<li>Chọn loại <strong>x86</strong> (xem cột kiến trúc), không chọn ARM: <code>consume-hcloud/main.tf</code> tìm <code>with_architecture = "x86"</code> và bộ lọc AWS đòi <code>amd64</code>, nên cả bài giả định x86. Kiểm xem loại đó có bán ở location bạn chọn.</li>
<li>Chỉ build Hetzner sao vẫn phải truyền biến AWS? Biến không có <code>default</code> thì lúc nào cũng phải có giá trị, kể cả khi phần dùng nó không được build. Với <code>-only</code> trỏ vào hcloud, Packer không khởi động builder AWS, nên điền chữ gì cũng được (ở đây là <code>unused</code>). Khi build cho AWS thì điền region thật và loại instance x86.</li>
</ul>
<pre><code class="language-bash">cd ~/iac-lab/pk92/cloud
export HCLOUD_TOKEN=…                      # token dự án thử; không ghi vào tệp
hcloud server-type list                    # chọn một loại x86
hcloud location list                       # chọn một location
SERVER_TYPE=…
LOCATION=…
packer init .
packer build -only=labflow-vm.hcloud.web &#92;
  -var image_version=2026.12.09-0000000 &#92;
  -var hcloud_server_type="$SERVER_TYPE" -var hcloud_location="$LOCATION" &#92;
  -var aws_region=unused -var aws_instance_type=unused .   # giá trị điền cho có: không build AWS</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Packer, Ansible hay tài khoản cloud) — trên máy bạn, cần thấy:</strong> Packer tạo một máy tạm, chạy playbook, tạo snapshot rồi xoá máy tạm. Máy tạm và snapshot đều <strong>tính tiền</strong>; xong việc hãy vào xem còn máy tạm nào sót và xoá snapshot thử. Điều "giá trị AWS điền bừa cũng được" rút từ tài liệu về biến và mã nguồn Packer, chưa chạy thử. Đạt khi snapshot mang nhãn <code>version</code> đúng giá trị bạn truyền.</p></div>
<p>Khách dùng Azure thì có builder <code>azure-arm</code> của plugin Azure (không dạy ở đây). Còn "đa kiến trúc" (x86 và ARM) của image container là chuyện khác, xem <a href="/courses/docker/learn?lessonSlug=dk-15-1-buildx-bake">Docker 15.1</a>.</p>

<h3>Phiên bản hoá: không có số thì không lùi được</h3>
<p>Quy tắc: <strong>một phiên bản đã phát hành thì không bao giờ đổi nội dung</strong>. Số phiên bản phải chỉ ngược về được commit đã đúc ra nó (cùng tinh thần với <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">Deploy VPS 1.4</a>).</p>
<p>Phân biệt hai tệp. <code>manifest.json</code> do Packer ghi <em>trong lúc</em> <code>packer build</code>, nghĩa là "đã đúc ra". <code>releases.json</code> là <strong>sổ phát hành</strong>, do script của bạn ghi <em>sau khi</em> thử, nghĩa là "được phép dùng". Giống xưởng sản xuất: hàng vừa ra khỏi dây chuyền chưa phải hàng đã lên kệ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Commit</span><span class="lz-d">Công thức đã vào Git, repo sạch.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Đặt số</span><span class="lz-d">Ngày commit + mã commit ngắn.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Đúc và thử</span><span class="lz-d"><code>packer build</code> đã gắn tag và ghi <code>manifest.json</code> ngay; sau đó mới chạy thử. Hỏng thì script gỡ tag và không phát hành.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Phát hành</span><span class="lz-d">Thử đạt rồi mới chép mục (ID + phiên bản) vào <code>releases.json</code>.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Ghim</span><span class="lz-d">Pull request đổi số ở từng môi trường.</span></div>
</div>
<p>Lưu <code>image-version.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Phiên bản = ngày commit (UTC) + mã commit ngắn. Chưa commit thì chưa có phiên bản.
set -euo pipefail

if [ -n "$(git status --porcelain)" ]; then
  echo "refusing: there are uncommitted changes" &gt;&amp;2
  exit 1
fi
day=$(TZ=UTC0 git log -1 --date=format-local:%Y.%m.%d --format=%cd)
sha=$(git rev-parse --short=7 HEAD)
printf '%s-%s&#92;n' "$day" "$sha"</code></pre>
<p>Chạy thật với một kho Git tạm (mã commit trên máy bạn sẽ khác):</p>
<div class="out">$ ./image-version.sh
2026.12.09-b2cd1b1
exit code: 0

# playbook.yml edited, not committed
$ ./image-version.sh
refusing: there are uncommitted changes
exit code: 1

# committed
$ ./image-version.sh
2026.12.09-99d6510
exit code: 0</div>
<p>Packer ghi <code>manifest.json</code>, còn script build (mục sau) ghi <code>releases.json</code>. Đưa cả hai vào <code>.gitignore</code>, nếu không lần build sau script thấy tệp lạ và từ chối. Lưu thành <code>images/.gitignore</code>:</p>
<pre><code class="language-text">manifest.json
releases.json
releases.json.tmp</code></pre>
<p><strong>Vậy sổ được giữ ở đâu?</strong> Không thể chỉ nằm trong thư mục này: runner của CI bị xoá sau mỗi việc, còn đồng nghiệp và Terraform không đọc được đĩa của bạn. Thử đạt xong, CI phải lưu sổ vào nơi bền và dùng chung (artifact store — kho chứa sản phẩm của CI, object storage — kho tệp kiểu S3/R2 có bật phiên bản, hoặc HCP Packer), rồi tải về trước lần build hay plan sau; nhãn/tag gắn trên image ở cloud cũng dùng để tra được. <code>manifest.json</code> và <code>releases.json</code> trên máy chỉ là bản tạm.</p>
<p>Phía dùng image: Terraform đọc <strong>sổ phát hành</strong> và chọn <strong>đúng một</strong> bản. Tạo <code>~/iac-lab/pk92/consume</code>. Tệp sổ dưới đây là <strong>mẫu tự soạn</strong> theo cấu trúc một mục trong tài liệu manifest, không phải do Packer sinh ra; các ID là giả. Lưu thành <code>releases-after.json</code>:</p>
<pre><code class="language-json">{
  "builds": [
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1795000000,
      "files": null,
      "artifact_id": "100000001",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000001",
      "custom_data": {
        "image_version": "2026.11.18-3c9e1a2"
      }
    },
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1796100000,
      "files": null,
      "artifact_id": "100000002",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000002",
      "custom_data": {
        "image_version": "2026.12.01-8f4b2d7"
      }
    },
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1796700000,
      "files": null,
      "artifact_id": "100000003",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000003",
      "custom_data": {
        "image_version": "2026.12.08-b71c0e4"
      }
    }
  ]
}</code></pre>
<p>Bạn cần thêm <code>releases.json</code>: cũng tệp đó nhưng chỉ có hai mục đầu. Để <code>jq</code> tạo giúp, rồi kiểm là JSON hợp lệ:</p>
<pre><code class="language-bash">jq 'del(.builds[2])' releases-after.json > releases.json
jq . releases.json                 # phải in ra hai mục, không báo lỗi</code></pre>
<p>Nếu sửa tay, hãy xoá phần tử thứ ba <strong>và cả dấu phẩy sau dấu</strong> <code>}</code> <strong>của phần tử thứ hai</strong>. JSON không cho phép dấu phẩy thừa, và lỗi <code>jsondecode</code> của Terraform cho chỗ này khó đọc; <code>jq .</code> chỉ ra dòng sai.</p>
<p>Và <code>main.tf</code>. Ở đây <code>newest</code> (mới nhất) là <strong>bản được đúc sau cùng</strong> (<code>build_time</code> lớn nhất — thời điểm build tính bằng giây), không phải tên phiên bản xếp cuối theo chữ cái:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "releases" {
  type    = string
  default = "releases.json" # sổ phát hành: chỉ những bản đã qua kiểm thử
}

variable "image_version" {
  type    = string
  default = "2026.12.01-8f4b2d7" # số ghim, đổi bằng pull request
}

locals {
  builds = jsondecode(file("&#36;{path.module}/&#36;{var.releases}")).builds
  images = { for b in local.builds : b.custom_data.image_version =&gt; b.artifact_id }
  # newest = bản được đúc sau cùng (build_time), không phải tên phiên bản lớn nhất
  newest = [for b in local.builds : b.custom_data.image_version if b.build_time == max(local.builds[*].build_time...)][0]
  chosen = var.image_version == "latest" ? local.newest : var.image_version
}

# đóng vai máy chủ: image khác nghĩa là máy mới
resource "terraform_data" "server" {
  input            = local.chosen
  triggers_replace = lookup(local.images, local.chosen, "missing")

  lifecycle {
    precondition {
      condition     = contains(keys(local.images), local.chosen)
      error_message = "Version &#36;{local.chosen} is not in the release ledger."
    }
  }
}

check "image_is_current" {
  assert {
    condition     = local.chosen == local.newest
    error_message = "Running &#36;{local.chosen}, newest image is &#36;{local.newest}."
  }
}

output "image_id" {
  value = terraform_data.server.triggers_replace
}</code></pre>
<p>Vì sao không sắp theo tên? Xét hai commit trong cùng một ngày:</p>
<table><thead><tr><th>Phiên bản</th><th><code>build_time</code></th><th>Sắp theo tên</th><th>Theo <code>build_time</code></th></tr></thead><tbody>
<tr><td><code>2026.12.09-f000000</code></td><td>100 (đúc trước)</td><td>"mới nhất" (sai)</td><td></td></tr>
<tr><td><code>2026.12.09-0aaaaaa</code></td><td>200 (đúc sau)</td><td></td><td>mới nhất</td></tr>
</tbody></table>
<p>Số 100 và 200 là số đặt cho dễ đọc. Một hệ quả cần biết: hôm nay đúc lại một commit cũ thì mục đó thành <code>newest</code>, vì nó được đúc sau cùng.</p>
<p>Sổ mẫu chỉ có một cloud. Nếu sổ chứa sản phẩm của cả hai cloud cùng một phiên bản, biểu thức <code>for</code> sẽ báo trùng khoá; khi đó thêm điều kiện lọc theo <code>builder_type</code> (xem giá trị thật trong tệp Packer ghi ra).</p>
<pre><code class="language-bash">cd ~/iac-lab/pk92/consume
terraform init
terraform apply -auto-approve
terraform plan -var releases=releases-after.json
terraform plan -var releases=releases-after.json -var image_version=latest
terraform plan -var image_version=2026.10.01-0000000</code></pre>
<p>Chạy thật bằng Terraform 1.5.7. Lần apply đầu (cắt phần đầu):</p>
<div class="out">  # terraform_data.server will be created
  + resource "terraform_data" "server" {
      + id               = (known after apply)
      + input            = "2026.12.01-8f4b2d7"
      + output           = (known after apply)
      + triggers_replace = "100000002"
    }

Plan: 1 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + image_id = "100000002"
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=d714bf93-d082-edaf-1114-0bdee1d34339]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

image_id = "100000002"</div>
<p>Có image mới xuất hiện trong sổ, nhưng số ghim không đổi: không thay gì, chỉ <strong>nhắc</strong> bằng khối <code>check</code>:</p>
<div class="out">$ terraform plan -var releases=releases-after.json
terraform_data.server: Refreshing state... [id=d714bf93-d082-edaf-1114-0bdee1d34339]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.

Warning: Check block assertion failed

  on main.tf line 38, in check "image_is_current":
  38:     condition     = local.chosen == local.newest
    ├────────────────
    │ local.chosen is "2026.12.01-8f4b2d7"
    │ local.newest is "2026.12.08-b71c0e4"

Running 2026.12.01-8f4b2d7, newest image is 2026.12.08-b71c0e4.</div>
<p>Cùng sổ đó nhưng chọn <code>latest</code> (mới nhất): "máy" bị thay dù <strong>không ai sửa code</strong>:</p>
<div class="out">Terraform will perform the following actions:

  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "d714bf93-d082-edaf-1114-0bdee1d34339" -&gt; (known after apply)
      ~ input            = "2026.12.01-8f4b2d7" -&gt; "2026.12.08-b71c0e4"
      ~ output           = "2026.12.01-8f4b2d7" -&gt; (known after apply)
      ~ triggers_replace = "100000002" -&gt; "100000003"
    }

Plan: 1 to add, 0 to change, 1 to destroy.

Changes to Outputs:
  ~ image_id = "100000002" -&gt; "100000003"</div>
<p>Ghim nhầm một bản không có thì dừng ngay ở plan:</p>
<div class="out">$ terraform plan -var image_version=2026.10.01-0000000
terraform_data.server: Refreshing state... [id=d714bf93-d082-edaf-1114-0bdee1d34339]

Planning failed. Terraform encountered an error while generating this plan.


Warning: Check block assertion failed

  on main.tf line 38, in check "image_is_current":
  38:     condition     = local.chosen == local.newest
    ├────────────────
    │ local.chosen is "2026.10.01-0000000"
    │ local.newest is "2026.12.01-8f4b2d7"

Running 2026.10.01-0000000, newest image is 2026.12.01-8f4b2d7.

Error: Resource precondition failed

  on main.tf line 30, in resource "terraform_data" "server":
  30:       condition     = contains(keys(local.images), local.chosen)
    ├────────────────
    │ local.chosen is "2026.10.01-0000000"
    │ local.images is object with 2 attributes

Version 2026.10.01-0000000 is not in the release ledger.
exit code: 1</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>most_recent = true</code> hoặc "latest" cho production.</strong> Một đồng nghiệp đúc image thử, và lần apply kế tiếp của bạn (có thể chỉ để sửa một bản ghi DNS) kéo theo việc thay máy chủ. Cách tránh: môi trường thật ghim số phiên bản cụ thể trong code; đổi số bằng pull request. Thêm một điều: đừng suy "mới nhất" từ tên, vì mã commit không xếp theo thời gian; đoạn mã ở trên so <code>build_time</code>.</p></div>
<p>Trên cloud thật, thay việc đọc sổ bằng data source (khối tra cứu) theo nhãn hoặc theo tên. Tệp <code>consume-hcloud/main.tf</code>:</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
    aws = {
      source  = "hashicorp/aws"
      version = "~&gt; 6.0"
    }
  }
}

variable "image_version" {
  type = string
}

variable "server_type" {
  type = string
}

data "hcloud_image" "labflow" {
  with_selector     = "app=labflow,version=&#36;{var.image_version}"
  with_architecture = "x86"
}

data "aws_ami" "labflow" {
  owners = ["self"]

  filter {
    name   = "name"
    values = ["labflow-web-&#36;{var.image_version}"]
  }
}

resource "hcloud_server" "web" {
  name        = "labflow-web"
  image       = data.hcloud_image.labflow.id
  server_type = var.server_type
}

output "aws_ami_id" {
  value = data.aws_ami.labflow.id
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider ngoài) — trên máy bạn, cần thấy:</strong> tệp mới chỉ qua <code>terraform fmt -check</code>. <code>plan</code> cần cả token Hetzner lẫn thông tin AWS; chỉ dùng một cloud thì xoá các khối của cloud kia. Đạt khi plan tìm đúng một image cho phiên bản bạn ghim, và đọc kỹ dấu <code>-/+</code> khi đổi số.</p></div>
<p>Vì sao cần sổ phát hành? Khi có lỗ hổng như Log4Shell (CVE-2021-44228, 2021), câu hỏi đầu tiên là "máy nào đang chạy bản có thư viện đó". Có phiên bản trên image và trong <code>/etc/labflow-release</code> thì trả lời được. Có công ty dùng dịch vụ sổ đăng ký riêng, ví dụ HCP Packer (khối <code>hcp_packer_registry</code>, cần tài khoản HCP).</p>

<h3>Chạy thử từng bước: đúc, thử, rồi mới dùng</h3>
<p>cuongthai.com từng học bài này theo cách đau: ngày 18/08/2026 một ảnh backend dựng nhầm Dockerfile, build xanh, đẩy xanh, nhưng chạy thì khởi động lại vô tận. <strong>Build xong không có nghĩa là chạy được.</strong> Thế mà lúc <code>packer build</code> trả về, post-processor đã gắn tag và ghi <code>manifest.json</code> rồi. Vì vậy <code>build.sh</code> phải tự dọn khi thử hỏng, và chỉ phát hành bản đã đạt:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dựng một phiên bản, thử nó, và không bao giờ ghi đè bản đã có.
set -euo pipefail
cd "$(dirname "$0")"

version=$(./image-version.sh)
tag="labflow-base:$version"

if docker image inspect "$tag" &gt;/dev/null 2&gt;&amp;1; then
  echo "refusing: $tag already exists, commit a change to get a new version" &gt;&amp;2
  exit 1
fi
# releases.json là sổ phát hành: chỉ những bản đã qua kiểm thử
[ -f releases.json ] || echo '{"builds": []}' &gt;releases.json
if jq -e --arg v "$version" 'any(.builds[]; .custom_data.image_version == $v)' releases.json &gt;/dev/null; then
  echo "refusing: $version is already released" &gt;&amp;2
  exit 1
fi

packer init .
packer validate -var "image_version=$version" .
rm -f manifest.json # để nó chỉ mô tả lần chạy này
packer build -var "image_version=$version" . # lệnh này cũng gắn tag và ghi manifest.json

# image phải chứng minh chạy được trước khi ai đó dùng
smoke_test() {
  docker run --rm --entrypoint nginx "$tag" -t &amp;&amp;
    docker run --rm --entrypoint cat "$tag" /etc/labflow-release | grep -x "image_version=$version"
}
if ! smoke_test; then
  docker rmi "$tag" &gt;/dev/null
  echo "FAIL: $tag did not pass the tests: tag removed, not released" &gt;&amp;2
  exit 1
fi

# phát hành: chép mục của lần chạy này vào sổ phát hành
jq -s '{builds: (.[0].builds + .[1].builds)}' releases.json manifest.json &gt;releases.json.tmp
mv releases.json.tmp releases.json
echo "OK: $tag released"</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">packer build</div><div class="lz-nsub">Image đã có tag, <code>manifest.json</code> đã ghi. Chưa thử, chưa phát hành.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">smoke_test (thử khói)</div><div class="lz-nsub">Kiểm nhanh: cấu hình nginx hợp lệ không, tệp phiên bản đúng không?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hỏng: docker rmi</div><div class="lz-nsub">Gỡ tag, <code>releases.json</code> giữ nguyên. Sửa nguyên nhân rồi chạy lại được.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đạt: phát hành</div><div class="lz-nsub">Mục được nối vào <code>releases.json</code>. Terraform chỉ đọc sổ này.</div></div></div>
</div>
<p>Template cloud không có script như vậy. Quy tắc vẫn thế: bật một máy bỏ đi từ snapshot hoặc AMI mới, thử, đạt rồi mới chép mục trong <code>manifest.json</code> sang sổ phát hành. Hỏng thì xoá snapshot hoặc huỷ đăng ký (deregister) AMI.</p>
<pre><code class="language-bash">cd ~/iac-lab/pk92/images        # có labflow.pkr.hcl, playbook.yml, seal.sh, image-version.sh, build.sh, .gitignore
chmod +x *.sh
packer fmt -check .
git init && git add . && git commit -m "golden image v1"
./build.sh
./build.sh                      # lần hai: phải bị từ chối
docker run -d --name pk92 -p 8092:80 labflow-base:$(./image-version.sh)
curl -s http://localhost:8092
docker rm -f pk92
jq . releases.json              # một mục đã phát hành</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Packer, không dùng Docker) — trên máy bạn, cần thấy:</strong> lần một tải plugin, chạy playbook, in <code>sealed</code>, gắn tag và kết thúc bằng dòng <code>OK:</code>, và <code>releases.json</code> có một mục; lần hai dừng với <code>refusing:</code>; <code>curl</code> trả dòng <code>LabFlow image</code> kèm số phiên bản. Nếu <code>fmt -check</code> hay <code>validate</code> báo lỗi, đọc đúng dòng được chỉ (template này chưa được Packer thật kiểm). Đạt khi tất cả điều trên đúng.</p></div>
<p>Khi build hỏng, đừng chạy lại cả chục lần. Mặc định Packer dọn máy tạm khi lỗi (<code>-on-error=cleanup</code>). Dùng <code>-on-error=ask</code> để nó hỏi trước khi dọn, bạn vào xem tại chỗ; đặt <code>PACKER_LOG=1</code> để có log chi tiết. Giữ máy tạm trên cloud thì nhớ xoá.</p>

<h3>cuongthai.com: khi nào đáng dùng</h3>
<div class="note-ct"><p>cuongthai.com đã làm "đúc sẵn" ở tầng <strong>ứng dụng</strong>: ảnh Docker dựng ở máy nhà, đẩy lên registry (kho ảnh), VPS chỉ kéo về và tráo, vì build trên VPS từng bị giết do hết RAM. Còn tầng <strong>máy chủ</strong> là một VPS sống lâu, nên golden image chưa mang lại nhiều: đúc xong cũng chỉ dùng một lần khi dựng lại máy. Cloud-init + Ansible là đủ. Golden image đáng công khi tạo máy thường xuyên (autoscaling — tự co giãn số máy), cần nhiều máy giống hệt, hoặc khách yêu cầu máy sinh ra đã được siết sẵn. Và nhớ: thứ gắn từ ngoài vào (bind mount, như tệp cấu hình nginx) <strong>không</strong> nằm trong ảnh — đúc lại ảnh không đổi được nó; <code>deploy-nha.sh</code> từng chưa bao giờ deploy thay đổi nginx vì lý do đó.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Template và playbook nằm trong Git; đổi qua PR có người review.</li>
<li>CI chạy <code>packer fmt -check</code> và <code>packer validate</code> trên PR; chỉ đúc thật khi đã merge, bằng thông tin xác thực ngắn hạn (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a> sẽ dạy OIDC).</li>
<li>Sổ phát hành nằm ở nơi bền, dùng chung (artifact store, object storage, HCP Packer cùng các channel — kênh đánh dấu bản được dùng), hoặc nhóm dựa vào nhãn/tag trên cloud; tệp để lại trên runner thì mất cùng runner. HCP Packer nhận thông tin build ngay từ Packer, nên ở đó phải dùng channel, chứ không phải "có mặt trong sổ", để nói bản nào đã đạt.</li>
<li>Image được thử trên một máy tạm, rồi mới "thăng cấp" từ dev sang staging, prod bằng cách đổi số ghim. Không đúc lại cho từng môi trường.</li>
<li>Đúc lại theo lịch để nhận bản vá, và dọn image cũ theo quy định giữ lại (đừng xoá bản đang chạy hoặc bản cần để lùi).</li>
<li>Dự án outsourcing: bạn thường nhận lại một template người khác viết. Tìm bốn thứ trước: image gốc, các provisioner, nơi chứa phiên bản, ai đang dùng image.</li>
</ul>
<p><strong>Intern DevOps tuần đầu</strong> hay được giao: "thêm một gói vào image của dự án". Việc đúng: sửa playbook, mở PR, đọc log build, ghi phiên bản mới, để người phụ trách đổi số ghim. Không SSH vào máy production cài tay.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Packer khác Terraform và Ansible thế nào?"</strong><br>Mẫu: Packer đúc image; Terraform tạo tài nguyên, trong đó có máy từ image; Ansible cấu hình bên trong máy, và Packer có thể gọi Ansible lúc đúc. <em>Đào sâu:</em> vì sao không để Terraform cài gói? Terraform quản vòng đời tài nguyên, không biết trạng thái bên trong máy. <em>Hay sai:</em> "Packer là Docker cho máy ảo" rồi không giải thích được builder.</p>
<p><strong>2 (intern/fresher). "Golden image giải quyết gì, đổi lại gì?"</strong><br>Mẫu: máy lên nhanh hơn, giống nhau, ít phụ thuộc kho gói lúc bật; đổi lại mỗi thay đổi phải đúc lại, tốn chỗ lưu, phải quản phiên bản. <em>Đào sâu:</em> vì sao hai lần đúc cùng tệp có thể khác nhau? Image gốc và gói trong kho đổi theo thời gian. <em>Hay sai:</em> "dùng image thì khỏi cần vá".</p>
<p><strong>3 (1–2 năm). "Bạn đặt phiên bản và đưa image mới ra production thế nào?"</strong><br>Mẫu: phiên bản không đổi gắn với commit, đúc, thử, đạt mới ghi sổ phát hành, rồi PR đổi số ghim từng môi trường; lùi là trả số cũ. <em>Đào sâu:</em> vì sao không dùng <code>most_recent</code>? Plan đổi mà code không đổi. <em>Hay sai:</em> ghi đè cùng một tên để "đỡ phải sửa".</p>
<p><strong>4 (3+ năm). "Phát hiện thư viện nguy hiểm trong golden image, làm gì?"</strong><br>Mẫu: tra sổ phát hành xem phiên bản nào chứa, máy nào đang chạy; đúc bản vá, thử, thay dần; đánh dấu bản xấu không cho dùng (AWS có <code>deprecate_at</code> để đánh dấu AMI lỗi thời, nhưng đó chưa phải là chặn). <em>Đào sâu:</em> vì sao thay chứ không SSH vào vá? Vá tay tạo drift và máy mới sinh ra vẫn lỗi. <em>Hay sai:</em> vá máy đang chạy rồi quên đúc lại image.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm phần Terraform trong <code>~/iac-lab/pk92/consume</code>: apply, rồi ba lệnh plan. Trước mỗi lệnh, đoán plan sẽ ghi gì.</li>
<li>Đổi <code>default</code> của <code>image_version</code> sang <code>2026.11.18-3c9e1a2</code> (lùi bản) và chạy <code>terraform plan</code> với <code>releases.json</code>.</li>
<li>Tạo thư mục giả: <code>mkdir -p fake/opt/app &amp;&amp; touch fake/opt/app/.env</code>, chạy <code>SEAL_ROOT=fake ./seal.sh</code>, xoá tệp rồi chạy lại, cuối cùng <code>rm -rf fake</code> (để repo sạch cho bước 4). Luôn trỏ vào thư mục giả, không bao giờ vào <code>/</code>.</li>
<li>Nếu có Packer và Docker: chạy <code>./build.sh</code> hai lần, sửa dòng trang trong playbook, commit, đúc bản thứ hai.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 ghi <code>1 to add, 0 to change, 1 to destroy</code>; bước 3 lần một in <code>FAIL:</code> với mã thoát 1, lần hai in <code>sealed</code>; bước 4 <code>docker images labflow-base</code> có hai tag khác nhau và <code>jq '.builds | length' releases.json</code> in <code>2</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">golden image (bản đĩa chuẩn)</span><span class="v">Image cài sẵn, đã thử, có phiên bản.</span></div>
<div class="kv"><span class="k">builder / source (bộ dựng / nguồn)</span><span class="v">Plugin biết dựng ở một nền tảng, và cấu hình của nó.</span></div>
<div class="kv"><span class="k">provisioner (bước cài đặt)</span><span class="v">Việc chạy trong máy tạm trước khi chụp.</span></div>
<div class="kv"><span class="k">post-processor (xử lý sau)</span><span class="v">Gắn tag, ghi sổ, đẩy đi sau khi có sản phẩm.</span></div>
<div class="kv"><span class="k">artifact (sản phẩm dựng ra)</span><span class="v">Image, snapshot hoặc AMI cùng ID của nó.</span></div>
<div class="kv"><span class="k">manifest (sổ kê)</span><span class="v">Tệp JSON Packer ghi về những gì đã dựng.</span></div>
<div class="kv"><span class="k">release ledger (sổ phát hành)</span><span class="v">Danh sách bản đã qua kiểm thử (<code>releases.json</code>), giữ ở nơi dùng chung.</span></div>
<div class="kv"><span class="k">pin (ghim)</span><span class="v">Chỉ định đúng một phiên bản trong code.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Packer bật máy tạm, chạy provisioner, chụp thành image rồi xoá máy tạm.</li>
<li><code>ansible</code> chạy trên máy của bạn, <code>ansible-local</code> chạy trong máy tạm và cần Ansible cài sẵn ở đó.</li>
<li>Niêm phong trước khi chụp; bí mật không bao giờ nằm trong image.</li>
<li>Nhiều cloud dùng chung công thức, mỗi cloud một sản phẩm và một ID riêng.</li>
<li>Phiên bản gắn với commit, không ghi đè; môi trường thật ghim số, không dùng "latest".</li>
<li>Chỉ phát hành (ghi sổ) bản đã thử đạt, và giữ sổ đó ở nơi dùng chung; một VPS sống lâu thường chưa cần golden image.</li>
</ul>
<p>Đọc tiếp: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3 — Hạ tầng bất biến</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-4-lab">9.4 — Lab chương 9</a> · <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">GitHub Actions 15.2 — Dựng ảnh một lần</a> · <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
<a class="link-card" href="https://developer.hashicorp.com/packer/docs/templates/hcl_templates/blocks/build" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Packer — Khối build</span><span class="lc-sub">Ghép source, provisioner và post-processor.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/integrations/hashicorp/ansible/latest/components/provisioner/ansible" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Packer — Provisioner Ansible</span><span class="lc-sub">use_proxy, user, extra_arguments và bản ansible-local bên cạnh.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/integrations/hashicorp/amazon/latest/components/builder/ebs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Packer — amazon-ebs</span><span class="lc-sub">source_ami_filter, ami_name, ami_regions.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/integrations/hetznercloud/hcloud/latest" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Packer — plugin Hetzner Cloud</span><span class="lc-sub">Đúc snapshot trên Hetzner.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/docs/post-processors/manifest" target="_blank" rel="noopener">
  <span class="lc-ico">🗒️</span>
  <span class="lc-body"><span class="lc-title">Packer — manifest</span><span class="lc-sub">Cấu trúc tệp sổ và custom_data.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/install" target="_blank" rel="noopener">
  <span class="lc-ico">⬇️</span>
  <span class="lc-body"><span class="lc-title">Cài Packer</span><span class="lc-sub">Cách cài chính thức theo hệ điều hành.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">oss-security — cửa hậu trong xz/liblzma</span><span class="lc-sub">Thư báo gốc năm 2024.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — Bảo mật</span><span class="lc-sub">Log4Shell và các bản đã vá.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Immutable infrastructure: replace, do not patch|||9.3 — Hạ tầng bất biến: thay, không vá",
      slug: "iac-9-3-immutable",
      type: "LESSON",
      isFreePreview: true,
      description: "Khi nào thay cả máy thay vì vá, vì sao máy có PostgreSQL phải tách dữ liệu trước, và cách làm blue-green, thay máy an toàn bằng Terraform.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3 · Immutable infrastructure</span>
<h2>Replace a machine that holds nothing precious; move the data out first when it does</h2>
<p class="lead">Lesson 9.2 gave you a versioned image (template disk). This lesson answers the next question: how do you roll a new image out, which machines may be replaced, which may not, and how do you write that in Terraform.</p>
<p><strong>You need:</strong> Terraform from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Node 22 or newer, and ideally <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">lesson 9.2</a>. <code>for_each</code> (many resources from one map) and <code>lifecycle</code> (lifecycle rules) are recalled where used.</p>
<div class="callout warn"><p><strong>Real runs</strong> on the authoring machine: Terraform 1.5.7 with <code>terraform_data</code> (a stand-in resource built into Terraform that creates nothing in a cloud), Node and <code>jq</code>. The UID and collation checks run in throwaway Docker containers. The two Hetzner/Cloudflare configurations near the end passed <code>terraform fmt</code> and <code>terraform validate</code>, but were <strong>never applied to any cloud</strong>.</p></div>

<h3>Patch or replace: top up the water bottle in use, or swap the bottle</h3>
<p>A <strong>mutable</strong> machine (changed in place) lives long and is patched step by step: SSH in, <code>apt upgrade</code>, run the playbook again. <strong>Immutable</strong> means nobody changes a running machine. To change something you bake a new image, create a new machine from it, move users over, then remove the old one. Picture a 20-litre water bottle past its date: you swap the whole bottle instead of topping it up and hoping the inside is still clean.</p>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">Lesson 1.2</a> compared the two with a three-server simulation. Kief Morris described the <em>ImmutableServer</em> in 2013: once deployed it is never modified, only replaced; that article credits Ben Butler-Cole with the name. A year earlier, in 2012, Martin Fowler described the <em>PhoenixServer</em>: burn servers down on purpose now and then and rebuild them, so anything that drifted from the recipe is washed away.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Bake</span><span class="lz-d">A new versioned image (lesson 9.2), tested.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Create alongside</span><span class="lz-d">The new machine starts next to the old one. Users stay on the old one.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Health check</span><span class="lz-d">Call the new machine. "Created" does not mean "able to serve".</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Move traffic</span><span class="lz-d">Change DNS or the load balancer (it stands in front and shares out requests).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Keep, then remove</span><span class="lz-d">Keep the old machine for a while for instant rollback, then delete it.</span></div>
</div>
<p>Keeping two sets of machines and flipping users from one to the other is called <strong>blue-green</strong>. The colours are only labels for the set serving and the set being prepared.</p>

<h3>When it fits: stateless machines</h3>
<p><strong>Stateless</strong> means the machine holds nothing that only it has. There is a very clear test: <strong>"If this machine vanished right now, what would we lose?"</strong> If the answer is "nothing, we rebuild it", you can replace it. That is <em>cattle</em> (numbered herd animals), unlike a <em>pet</em> (named, nursed one by one).</p>
<p>State likes to hide where nobody looks:</p>
<table><thead><tr><th>Living on the machine</th><th>Lost on replacement</th><th>Move it to</th></tr></thead><tbody>
<tr><td>Files users upload</td><td>Images and documents vanish</td><td>Object storage (files over an API) such as S3, R2</td></tr>
<tr><td>Login sessions held in a Node process's memory</td><td>Everyone is logged out</td><td>Redis or a shared database</td></tr>
<tr><td>Logs written to files</td><td>The evidence you need later is gone</td><td>Ship to a log collector</td></tr>
<tr><td>Scheduled jobs (cron)</td><td>Nobody runs them; or they run twice with two machines</td><td>One single owner of the schedule</td></tr>
<tr><td>Certificates and keys generated on the box</td><td>Must be issued again, possibly rate limited</td><td>Issue from a secret store, or terminate TLS in front</td></tr>
<tr><td>Hand edits under <code>/etc</code></td><td>Old bugs come back</td><td>Into the image recipe or a playbook</td></tr>
<tr><td>IP address, SSH host key</td><td>DNS, firewalls, <code>known_hosts</code> point wrong</td><td>An address separate from the machine; generated host lists</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — with two machines alive, scheduled jobs run twice.</strong> While blue and green are both on, a cron job that emails reminders and exists on both sends them twice, even though web users reach only one. Moving DNS does not stop cron. Avoid it: run background work in one separate place, or take a shared lock (a record in the database or Redis) so only one machine runs.</p></div>

<h3>Try it: a blue-green fleet with Terraform</h3>
<p>Create <code>~/iac-lab/im93/web</code>. <code>server</code> plays a server (one per colour), <code>router</code> plays DNS or a load balancer. Save as <code>main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "fleet" {
  type = map(string) # colour =&gt; image version
}

variable "live" {
  type = string # which colour receives users
}

variable "bad_images" {
  type    = set(string)
  default = ["web-2026.12.07"] # pretend this image fails its health check
}

# Stands in for one server per colour. A new image means a new server.
resource "terraform_data" "server" {
  for_each = var.fleet

  input = {
    image   = each.value
    healthy = !contains(var.bad_images, each.value)
  }
  triggers_replace = each.value

  lifecycle {
    create_before_destroy = true
  }
}

# Stands in for the DNS record or load balancer in front of the fleet.
resource "terraform_data" "router" {
  input = {
    colour = var.live
    image  = terraform_data.server[var.live].output.image
  }

  lifecycle {
    precondition {
      condition     = terraform_data.server[var.live].output.healthy
      error_message = "The target server is not healthy: users stay where they are."
    }
  }
}

output "serving" {
  value = "&#36;{terraform_data.router.output.colour} -&gt; &#36;{terraform_data.router.output.image}"
}</code></pre>
<p>Three things to understand. <code>for_each</code> creates one "machine" per colour in the <code>fleet</code> map. When <code>triggers_replace</code> changes (a new image) the machine is replaced, not edited. <code>precondition</code> (must be true before acting) blocks a switch to an unhealthy machine. Health here is faked: image <code>web-2026.12.07</code> is defined to be broken.</p>
<p><strong>Step 1 — blue only.</strong> Save <code>terraform.tfvars</code>:</p>
<pre><code class="language-text">fleet = {
  blue = "web-2026.12.01"
}
live = "blue"</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/im93/web
terraform init
terraform apply          # read the plan, then type yes</code></pre>
<p>On the authoring machine the command ran with <code>-auto-approve</code> (no question) to capture output. The last lines:</p>
<div class="out">Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

Outputs:

serving = "blue -&gt; web-2026.12.01"</div>
<p><strong>Step 2 — build green alongside</strong>, without moving users. In <code>terraform.tfvars</code> add the line <code>green = "web-2026.12.07"</code> inside <code>fleet</code>, keep <code>live = "blue"</code>, apply:</p>
<div class="out">  # terraform_data.server["green"] will be created
  + resource "terraform_data" "server" {
      + id               = (known after apply)
      + input            = {
          + healthy = false
          + image   = "web-2026.12.07"
        }
      + output           = (known after apply)
      + triggers_replace = "web-2026.12.07"
    }

Plan: 1 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

serving = "blue -&gt; web-2026.12.01"</div>
<p>Only <code>1 to add</code>. Blue and the router are untouched. <strong>Step 3 — try switching to green</strong>: set <code>live = "green"</code> and run <code>terraform plan</code>:</p>
<div class="out">Planning failed. Terraform encountered an error while generating this plan.


Error: Resource precondition failed

  on main.tf line 42, in resource "terraform_data" "router":
  42:       condition     = terraform_data.server[var.live].output.healthy
    ├────────────────
    │ terraform_data.server is object with 2 attributes
    │ var.live is "green"

The target server is not healthy: users stay where they are.
exit code: 1</div>
<p>Terraform refuses at plan time. Users are still on blue. <strong>Step 4 — fix green</strong>: set <code>green = "web-2026.12.08"</code>, put <code>live = "blue"</code> back, and save the plan to a file to read it:</p>
<pre><code class="language-bash">terraform plan -out=tfplan
terraform show tfplan</code></pre>
<div class="out">  # terraform_data.server["green"] must be replaced
+/- resource "terraform_data" "server" {
      ~ id               = "eb4034a8-ec79-75ad-103b-37ea0fe6ca56" -&gt; (known after apply)
      ~ input            = {
          ~ healthy = false -&gt; true
          ~ image   = "web-2026.12.07" -&gt; "web-2026.12.08"
        }
      ~ output           = {
          - healthy = false
          - image   = "web-2026.12.07"
        } -&gt; (known after apply)
      ~ triggers_replace = "web-2026.12.07" -&gt; "web-2026.12.08"
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p><code>+/-</code> means <strong>create the new one first, destroy the old one after</strong>, thanks to <code>create_before_destroy</code>. The broken machine is not "repaired", it is replaced. You can also let a program read the plan:</p>
<div class="out">$ terraform show -json tfplan | jq -r '.resource_changes[] | "&#92;(.address)  &#92;(.change.actions | join(","))"'
terraform_data.router  no-op
terraform_data.server["blue"]  no-op
terraform_data.server["green"]  create,delete</div>
<p><code>create,delete</code> is create first. <code>delete,create</code> would mean a gap with no machine. <strong>Step 5</strong>: <code>terraform apply tfplan</code>, then set <code>live = "green"</code> and apply:</p>
<div class="out">  # terraform_data.router will be updated in-place
  ~ resource "terraform_data" "router" {
        id     = "140afbe5-66d4-bc7d-24e2-e0586248fc85"
      ~ input  = {
          ~ colour = "blue" -&gt; "green"
          ~ image  = "web-2026.12.01" -&gt; "web-2026.12.08"
        }
…
Plan: 0 to add, 1 to change, 0 to destroy.
…
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.

Outputs:

serving = "green -&gt; web-2026.12.08"</div>
<p>This is the most important thing in the lesson: while moving users, the plan holds only <code>~</code> (update in place) on the router. No machine is created or destroyed. <strong>Rolling back</strong> is just as cheap: with <code>live = "blue"</code>, <code>plan</code> prints (do not apply):</p>
<div class="out">  # terraform_data.router will be updated in-place
  ~ resource "terraform_data" "router" {
        id     = "140afbe5-66d4-bc7d-24e2-e0586248fc85"
      ~ input  = {
          ~ colour = "green" -&gt; "blue"
          ~ image  = "web-2026.12.08" -&gt; "web-2026.12.01"
        }
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p><strong>What if</strong> you remove blue from <code>fleet</code> while <code>live</code> is still <code>blue</code>? The plan prints the intended destroy, then stops with an error, so nothing can be applied:</p>
<div class="out">Error: Invalid index

  on main.tf line 42, in resource "terraform_data" "router":
  42:       condition     = terraform_data.server[var.live].output.healthy
    ├────────────────
    │ terraform_data.server is object with 1 attribute "green"
    │ var.live is "blue"

The given key does not identify an element in this collection value.
exit code: 1</div>
<p><strong>Step 6 — retire the old machine</strong> once you are confident: <code>fleet</code> holds only <code>green</code>, <code>live = "green"</code>, apply:</p>
<div class="out">  # terraform_data.server["blue"] will be destroyed
  # (because key ["blue"] is not in for_each map)
…
Plan: 0 to add, 0 to change, 1 to destroy.
…
Apply complete! Resources: 0 added, 0 changed, 1 destroyed.

Outputs:

serving = "green -&gt; web-2026.12.08"</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">fleet = {blue}, live = blue</div><div class="lz-nsub">Normal state.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">fleet = {blue, green}, live = blue</div><div class="lz-nsub">First pull request: only <code>+</code>. Then test green.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">fleet = {blue, green}, live = green</div><div class="lz-nsub">Second pull request: only <code>~</code> on the router. Rollback reverts this one line.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">fleet = {green}, live = green</div><div class="lz-nsub">Third pull request: only <code>-</code>. The fast way back is gone.</div></div></div>
</div>

<h3>What if you merge two steps into one</h3>
<p>From that state, add blue again with the broken image <strong>and</strong> switch to it in one go: <code>fleet</code> holds <code>green = "web-2026.12.08"</code>, <code>blue = "web-2026.12.07"</code>, and <code>live = "blue"</code>. This time the plan shows no error, because the new machine does not exist yet and Terraform cannot know its health. The condition is checked during apply:</p>
<div class="out">Plan: 1 to add, 1 to change, 0 to destroy.

Changes to Outputs:
  ~ serving = "green -&gt; web-2026.12.08" -&gt; (known after apply)
terraform_data.server["blue"]: Creating...
terraform_data.server["blue"]: Creation complete after 0s [id=32775f18-5d9c-0bf8-1613-c7840a6ca610]

Error: Resource precondition failed

  on main.tf line 42, in resource "terraform_data" "router":
  42:       condition     = terraform_data.server[var.live].output.healthy
    ├────────────────
    │ terraform_data.server is object with 2 attributes
    │ var.live is "blue"

The target server is not healthy: users stay where they are.
exit code: 1</div>
<div class="out">$ terraform state list
terraform_data.router
terraform_data.server["blue"]
terraform_data.server["green"]

$ terraform output -no-color serving
"green -&gt; web-2026.12.08"</div>
<p>The broken machine was created (and on a real cloud, billed), but the router still points at <code>green</code>. The guard kept users where they were. It exists only because we wrote it. Without the <code>precondition</code>, Terraform treats "the API says created" as enough and switches at once. Clean up: delete the <code>blue</code> line, set <code>live = "green"</code>, apply.</p>
<div class="callout warn"><p><strong>Limit of the model.</strong> <code>healthy</code> is computed once at creation. A real machine can be healthy at creation and break later. A real check is an HTTP request to the new machine (from the pipeline or the load balancer's health check) run right before the switch.</p></div>
<p><strong>Same image, but you still want a new machine</strong> (suspected hand edits, or a phoenix drill): use <code>-replace</code> (force replacement of one resource, available since Terraform 0.15.2):</p>
<p>Type the whole argument inside single quotes, so the shell leaves <code>[ ]</code> and the double quotes around <code>green</code> alone:</p>
<pre><code class="language-bash">terraform plan '-replace=terraform_data.server["green"]'</code></pre>
<div class="out">$ terraform plan '-replace=terraform_data.server["green"]'
…
  # terraform_data.server["green"] will be replaced, as requested
+/- resource "terraform_data" "server" {
      ~ id               = "1b0f3060-076e-c6af-cad7-e272aa4c32b7" -&gt; (known after apply)
      ~ output           = {
          - healthy = true
          - image   = "web-2026.12.08"
        } -&gt; (known after apply)
        # (2 unchanged attributes hidden)
    }

Plan: 1 to add, 1 to change, 1 to destroy.</div>
<div class="callout danger"><p>Here <code>green</code> <strong>is the <code>live</code> colour</strong>. The toy model is safe because it has <code>create_before_destroy</code> (<code>+/-</code>). The cloud sample below does not: <code>-replace</code> on the live server will <strong>destroy first, create second</strong> and cause an outage. Build the other colour, check it, switch <code>live</code> to it, and only then <code>-replace</code> this one.</p></div>

<h3>When it does not fit: a machine with PostgreSQL</h3>
<p>A database is the opposite case: its value is precisely what sits on disk. The next experiment shows it with real files. Create <code>~/iac-lab/im93/disk</code>. Each folder under <code>cloud/</code> is a "disk": <code>server-disk</code> is built into the machine, <code>data-volume</code> is a <strong>volume</strong> (a separate disk with its own life, like an external drive). Save <code>disk.mjs</code>:</p>
<pre><code class="language-javascript">// A toy "cloud disk": real folders under ./cloud, nothing else is touched.
import fs from 'node:fs';
import path from 'node:path';

const [action, target = 'cloud', line] = process.argv.slice(2);
const full = path.resolve(target);
const root = path.resolve('cloud');
if (full !== root &amp;&amp; !full.startsWith(root + path.sep)) {
  console.error(&#96;refusing: &#36;{target} is outside ./cloud&#96;);
  process.exit(1);
}

if (action === 'make') fs.mkdirSync(full, { recursive: true });
if (action === 'wipe') fs.rmSync(full, { recursive: true, force: true });
if (action === 'add') fs.appendFileSync(full, &#96;&#36;{line}&#92;n&#96;);
if (action === 'list') {
  for (const dir of fs.readdirSync(full).sort()) {
    const files = fs.readdirSync(path.join(full, dir)).sort();
    if (files.length === 0) console.log(&#96;&#36;{dir}/  (empty)&#96;);
    for (const f of files) {
      const rows = fs.readFileSync(path.join(full, dir, f), 'utf8').trim().split('&#92;n');
      console.log(&#96;&#36;{dir}/&#36;{f}  &#36;{rows.length} row(s): &#36;{rows.join(', ')}&#96;);
    }
  }
}</code></pre>
<p>And <code>main.tf</code>. <code>provisioner "local-exec"</code> runs a command on your computer when a resource is created, or when destroyed if it has <code>when = destroy</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "ubuntu-v1"
}

# A separate data disk: it has its own life and its own lock.
resource "terraform_data" "volume" {
  input = "cloud/data-volume"

  provisioner "local-exec" {
    command = "node disk.mjs make &#36;{self.input}"
  }

  lifecycle {
    prevent_destroy = true
  }
}

# The machine: its built-in disk is born and dies with it.
resource "terraform_data" "server" {
  input            = "cloud/server-disk"
  triggers_replace = var.image

  provisioner "local-exec" {
    command = "node disk.mjs make &#36;{self.input}"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "node disk.mjs wipe &#36;{self.input}"
  }

  depends_on = [terraform_data.volume]
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/im93/disk
terraform init
terraform apply
node disk.mjs add cloud/server-disk/orders.txt order-1
node disk.mjs add cloud/server-disk/orders.txt order-2
node disk.mjs add cloud/data-volume/orders.txt order-1
node disk.mjs add cloud/data-volume/orders.txt order-2
node disk.mjs list</code></pre>
<div class="out">$ node disk.mjs list
data-volume/orders.txt  2 row(s): order-1, order-2
server-disk/orders.txt  2 row(s): order-1, order-2</div>
<p>Both "disks" hold the same two orders. Now change the machine's image:</p>
<pre><code class="language-bash">terraform apply -var image=ubuntu-v2</code></pre>
<div class="out">  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "eab17410-707c-be76-2529-cded626ef236" -&gt; (known after apply)
      ~ output           = "cloud/server-disk" -&gt; (known after apply)
      ~ triggers_replace = "ubuntu-v1" -&gt; "ubuntu-v2"
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<div class="out">terraform_data.server: Destroying... [id=eab17410-707c-be76-2529-cded626ef236]
terraform_data.server: Provisioning with 'local-exec'...
terraform_data.server (local-exec): Executing: ["/bin/sh" "-c" "node disk.mjs wipe cloud/server-disk"]
terraform_data.server: Destruction complete after 0s
terraform_data.server: Creating...
terraform_data.server: Provisioning with 'local-exec'...
terraform_data.server (local-exec): Executing: ["/bin/sh" "-c" "node disk.mjs make cloud/server-disk"]
terraform_data.server: Creation complete after 0s [id=bdbe535a-2aff-a12e-9632-fe90f96180bc]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.</div>
<div class="out">$ node disk.mjs list
data-volume/orders.txt  2 row(s): order-1, order-2
server-disk/  (empty)</div>
<p>The data on the machine's disk is gone, with no warning beyond <code>-/+ ... must be replaced</code>. Terraform does not know there were orders on it. The volume is intact. Now try destroying everything:</p>
<div class="out">Error: Instance cannot be destroyed

  on main.tf line 11:
  11: resource "terraform_data" "volume" {

Resource terraform_data.volume has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
exit code: 1</div>
<p><code>prevent_destroy</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>) blocks this plan. It does not block someone deleting the whole <code>resource</code> block from the code, or deleting in the web console. To clean the lab: remove the <code>lifecycle</code> block, then <code>terraform destroy</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Containers, app processes</span><span class="lz-v">Replace freely: small, fast, no data</span></div>
<div class="lz-layer"><span class="lz-k">Web servers, background workers</span><span class="lz-v">Replaceable once all state has moved out</span></div>
<div class="lz-layer"><span class="lz-k">Database machine</span><span class="lz-v">Only its "shell" is replaced, with a planned stop</span></div>
<div class="lz-layer"><span class="lz-k">Data (volume, backups)</span><span class="lz-v">Never replaced. Outlives every machine</span></div>
</div>

<h3>Replacing a database machine properly</h3>
<p>There are three options, and not all are "immutable":</p>
<table><thead><tr><th>Option</th><th>How</th><th>Fits when</th><th>Price</th></tr></thead><tbody>
<tr><td>Cloud-managed database (<a href="/courses/cloud-aws/learn?lessonSlug=aws-6-1-rds">such as RDS</a>)</td><td>The provider patches and swaps machines; your data stays with the service</td><td>The project has budget</td><td>Money, less control</td></tr>
<tr><td>Separate volume, replaceable machine</td><td>PostgreSQL data on a volume; replace the machine and re-attach</td><td>Self-hosted, a short stop is acceptable</td><td>Needs a procedure and drills</td></tr>
<tr><td>Keep the machine, patch in place</td><td>Ansible + backups you have restored</td><td>One VPS, data on its disk</td><td>The machine is a "pet" and drifts</td></tr>
</tbody></table>
<p>The PostgreSQL version decides how hard it is. Per the PostgreSQL docs, a <strong>minor</strong> release (fixes, same major number) never changes the storage format: replace the executables while the server is down, the data directory stays. A <strong>major</strong> release may change it: use <code>pg_upgrade</code>, dump and restore (export then load), or logical replication (copying logical changes). So booting a new image with a new PostgreSQL major and attaching the old volume is <strong>not enough</strong>.</p>
<div class="callout warn"><p><strong>Check box before replacing — the same major is still not enough.</strong> Check all four; the last three are <em>outside</em> the PostgreSQL version number and can still break attaching the old volume to a new image:</p>
<ul>
<li><strong>Same major:</strong> run <code>cat PG_VERSION</code> in the data directory and compare with <code>postgres --version</code> on the new image.</li>
<li><strong>Same CPU architecture:</strong> <code>uname -m</code> must match on the old and new machine. A data directory cannot move between x86 (<code>x86_64</code>) and ARM (<code>aarch64</code>): switching <code>server_type</code> to an ARM line means dump and restore.</li>
<li><strong>Same UID/GID:</strong> the disk records the UID/GID (numeric ids of the user and group), not the name <code>postgres</code>. Compare <code>id postgres</code> on the new image with <code>stat -c '%u:%g' DATA_DIRECTORY</code>. If they differ, the directory permissions are wrong and PostgreSQL may refuse to start; while it is stopped, <code>chown -R</code> to the new numbers.</li>
<li><strong>Collation library:</strong> a collation (the rule for ordering text) comes from the operating system's glibc or from ICU. A new image may ship another version, the order changes, and old indexes are still sorted the old way: queries can miss rows and unique constraints can let duplicates in, with no error pointing at the cause.</li>
</ul></div>
<p>Both official images below are PostgreSQL, yet the <code>postgres</code> user has different numbers (really run on the authoring machine):</p>
<div class="out">$ docker run --rm --entrypoint id postgres:18 postgres
uid=999(postgres) gid=999(postgres) groups=999(postgres),101(ssl-cert)
$ docker run --rm --entrypoint id postgres:17-alpine postgres
uid=70(postgres) gid=70(postgres) groups=70(postgres),70(postgres)</div>
<p>For collation, record the version numbers before replacing; after starting the new machine, run the first query below again (PostgreSQL 15 or newer) and look for <code>collation version mismatch</code> in the log. The output comes from a throwaway PostgreSQL 18 container. To make the warning appear, the script deliberately changed the recorded version in the system catalog to <code>2.00</code> after the first query; <strong>never do that on a real database</strong>.</p>
<div class="out">postgres=# SELECT datname, datcollversion, pg_database_collation_actual_version(oid) AS actual FROM pg_database WHERE datallowconn;
  datname  | datcollversion | actual 
-----------+----------------+--------
 postgres  | 2.41           | 2.41
 template1 | 2.41           | 2.41
(2 rows)
postgres=# REINDEX DATABASE postgres;
WARNING:  database "postgres" has a collation version mismatch
DETAIL:  The database was created using collation version 2.00, but the operating system provides version 2.41.
HINT:  Rebuild all objects in this database that use the default collation and run ALTER DATABASE postgres REFRESH COLLATION VERSION, or build PostgreSQL with the right library version.
REINDEX
postgres=# ALTER DATABASE postgres REFRESH COLLATION VERSION;
WARNING:  database "postgres" has a collation version mismatch
DETAIL:  The database was created using collation version 2.00, but the operating system provides version 2.41.
HINT:  Rebuild all objects in this database that use the default collation and run ALTER DATABASE postgres REFRESH COLLATION VERSION, or build PostgreSQL with the right library version.
NOTICE:  changing version from 2.00 to 2.41
ALTER DATABASE</div>
<p>Order of work when the collation library changed: keep the app off → <code>REINDEX DATABASE</code> for <em>each</em> database → only then <code>ALTER DATABASE … REFRESH COLLATION VERSION</code> (for collations set on individual columns use <code>ALTER COLLATION … REFRESH VERSION</code>). <code>REFRESH</code> only records the new number to silence the warning; it does <strong>not</strong> check that indexes were rebuilt. Tables range-partitioned on text need checking too. And no warning does not prove safety: not every collation, in every PostgreSQL release, records a version to compare. If you know glibc or ICU changed, <code>REINDEX</code> anyway.</p>
<p>Procedure for replacing the shell of a database machine with a separate volume (same major):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Back up and test the restore</span><span class="lz-d">A backup you never restored does not count.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Stop writes</span><span class="lz-d">Show a maintenance page or stop the app.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Stop PostgreSQL cleanly</span><span class="lz-d">Then unmount the volume. Terraform does neither for you.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Read the plan, apply</span><span class="lz-d">Server <code>-/+</code>; the volume must show no <code>-</code> or <code>-/+</code>.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Mount, verify, start</span><span class="lz-d">Ansible or cloud-init mounts the volume (example further down); confirm it is the right volume before starting PostgreSQL.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Compare</span><span class="lz-d">Count rows in key tables, run a smoke test, then open to users.</span></div>
</div>
<p>Why stop? The PostgreSQL docs say that copying the data directory with ordinary file tools while the server runs does not give a usable backup. The exception is a consistent snapshot (disk picture) of the file system, WAL (write-ahead log) included; on start it recovers as after a crash.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the volume is not mounted and PostgreSQL starts anyway.</strong> The official PostgreSQL Docker image initialises a new database when it finds an empty data directory. If mounting fails, the mount point is empty: the site comes up, no error, no orders, and users start writing into the wrong database. Avoid it: make the service depend on the mount (<code>RequiresMountsFor=</code> in a systemd unit) and check a marker file on the volume before starting.</p></div>
<p>One more thing: rolling an image back does <strong>not</strong> roll data back. If the new version already ran a migration (a table structure change), flipping the router to the old machine may break it. Migrations must work both ways while blue and green coexist. Further reading: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-2-lui-noi-doi">Deploy VPS 6.2 on rollbacks that mislead</a>.</p>

<h3>Combining it with Terraform</h3>
<table><thead><tr><th>Tool</th><th>What it does</th><th>Use when</th></tr></thead><tbody>
<tr><td><code>for_each</code> by colour + a <code>live</code> variable</td><td>Two sets of machines, switched by one line</td><td>You must test before switching and roll back fast</td></tr>
<tr><td><code>create_before_destroy</code></td><td>Reverses the order: create, then destroy</td><td>Two copies may coexist (no name clash)</td></tr>
<tr><td><code>replace_triggered_by</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">lesson 3.3</a>)</td><td>Replace this when another resource changes</td><td>Outside configuration that requires a rebuild</td></tr>
<tr><td><code>-replace=address</code></td><td>Force one replacement</td><td>A machine is suspect or was edited by hand</td></tr>
<tr><td><code>prevent_destroy</code> + separate volume</td><td>Blocks plans that delete data</td><td>Anything holding data</td></tr>
</tbody></table>
<p>A pattern for a web fleet (stateless), saved as <code>cloud/web/main.tf</code>; images are found by their <code>version</code> label as in lesson 9.2. It leaves out the firewall, HTTPS on the origin and data, and only shows the switching:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "hcloud" {}     # HCLOUD_TOKEN
provider "cloudflare" {} # CLOUDFLARE_API_TOKEN

variable "fleet" {
  type = map(string) # colour =&gt; image version
}

variable "live" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "server_type" {
  type = string
}

variable "location" {
  type = string
}

variable "ssh_key_name" {
  type = string
}

data "hcloud_image" "web" {
  for_each          = var.fleet
  with_selector     = "app=labflow,version=&#36;{each.value}"
  with_architecture = "x86"
}

resource "hcloud_server" "web" {
  for_each    = var.fleet
  name        = "labflow-web-&#36;{each.key}"
  image       = data.hcloud_image.web[each.key].id
  server_type = var.server_type
  location    = var.location
  ssh_keys    = [var.ssh_key_name]
  labels      = { app = "labflow", colour = each.key }
}

# Users keep talking to Cloudflare; only the origin address changes.
resource "cloudflare_dns_record" "app" {
  zone_id = var.zone_id
  name    = "app"
  type    = "A"
  content = hcloud_server.web[var.live].ipv4_address
  ttl     = 1 # automatic
  proxied = true
}

# Needed to call the new server before switching users to it.
output "ips" {
  value = { for k, s in hcloud_server.web : k =&gt; s.ipv4_address }
}</code></pre>
<div class="callout danger"><p><strong>Do not change the image of the <code>live</code> colour.</strong> Unlike the toy model, this pattern has no <code>create_before_destroy</code>, because the server name depends only on the colour and two servers may not share a name. Changing the image of the serving colour should give <code>-/+</code>: the machine is destroyed first and users see errors. Always put the new image on the <em>idle</em> colour.</p></div>
<p>The <code>output "ips"</code> block at the end of the file gives you each server's address. After applying the first pull request, call the new server directly (here <code>green</code>; replace <code>/</code> with your app's health path, and the image must already serve HTTP on port 80):</p>
<pre><code class="language-bash">terraform output ips
curl -fsS --max-time 5 "http://$(terraform output -json ips | jq -r .green)/"</code></pre>
<p><code>-f</code> makes <code>curl</code> exit with an error when the server answers 4xx/5xx. This command was not run in this lesson.</p>
<p>This lets you switch <code>live</code> with one line. It has <strong>no</strong> health check: follow the three pull requests in the map above, and call the new server's IP between the first and the second. Because the record is <code>proxied</code>, users keep talking to Cloudflare's address; only the origin address behind it changes. With an unproxied DNS record, clients remember the old address until the TTL (how long they may cache it) expires, so keep the old machine longer.</p>
<p>And a pattern for a machine with data, <code>cloud/stateful/main.tf</code>: the volume and the IP address are separate resources that outlive the server.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
  }
}

provider "hcloud" {} # HCLOUD_TOKEN

variable "image" {
  type = string # a pinned image ID, changed by pull request
}

variable "server_type" {
  type = string
}

variable "location" {
  type = string
}

variable "ssh_key_name" {
  type = string
}

# Outlives every server: the PostgreSQL data directory goes here.
resource "hcloud_volume" "pgdata" {
  name              = "labflow-pgdata"
  size              = 20 # GB
  location          = var.location
  format            = "ext4"
  delete_protection = true

  lifecycle {
    prevent_destroy = true
  }
}

# The address also outlives the server.
resource "hcloud_primary_ip" "db" {
  name          = "labflow-db-ip"
  type          = "ipv4"
  location      = var.location
  assignee_type = "server"
  auto_delete   = false
}

resource "hcloud_server" "db" {
  name        = "labflow-db"
  image       = var.image
  server_type = var.server_type
  location    = var.location
  ssh_keys    = [var.ssh_key_name]

  public_net {
    ipv4_enabled = true
    ipv4         = hcloud_primary_ip.db.id
    ipv6_enabled = false
  }
}

resource "hcloud_volume_attachment" "pgdata" {
  volume_id = hcloud_volume.pgdata.id
  server_id = hcloud_server.db.id
  automount = false # mounting is your cloud-init or Ansible job
}

output "db_ip" {
  value = hcloud_primary_ip.db.ip_address
}

output "pgdata_device" {
  value = hcloud_volume.pgdata.linux_device # /dev/disk/by-id/scsi-0HC_Volume_&lt;id&gt;
}</code></pre>
<div class="callout danger"><p><strong>This sample has no firewall.</strong> It is a database server with a public IPv4 and no <code>hcloud_firewall</code>. Before real use: add one, <strong>do not open port 5432 to the Internet</strong>, and allow SSH only from your own or your CI's addresses.</p></div>
<p>It <strong>deliberately</strong> has no <code>create_before_destroy</code>: two servers cannot hold one IP and one volume together, and two PostgreSQL servers must not open one data directory. Replacing this machine means downtime. <code>auto_delete = false</code> stops deleting the server from deleting the IP.</p>
<p><strong>This sample does not do the mounting.</strong> <code>automount = false</code> and no <code>user_data</code> mean Hetzner only <em>plugs the disk in</em>. Nobody mounts it (attaches it to a folder), nobody installs PostgreSQL or points it at the volume: a new server will <strong>not</strong> come up with your database. That is the job of cloud-init or Ansible, and it must run again after <em>every</em> replacement.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Terraform</span><span class="lz-t">Plug in</span><span class="lz-d">The volume shows up as the device <code>/dev/disk/by-id/scsi-0HC_Volume_&lt;id&gt;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Ansible</span><span class="lz-t">Mount</span><span class="lz-d">Write one line into <code>/etc/fstab</code> (the list of disks mounted at boot), then mount.</span></div>
<div class="lz-step"><span class="lz-k">You or the playbook</span><span class="lz-t">Check</span><span class="lz-d"><code>findmnt /mnt/pgdata</code> shows the right device and the old data is there.</span></div>
<div class="lz-step"><span class="lz-k">Last</span><span class="lz-t">Start PostgreSQL</span><span class="lz-d">Point it at a subfolder, for example <code>/mnt/pgdata/data</code>.</span></div>
</div>
<p>Example <code>cloud/stateful/mount.yml</code> (needs the <code>ansible.posix</code> collection):</p>
<pre><code class="language-yaml"># Run after every server replacement: the new server does not know this volume yet.
- hosts: all
  become: true
  tasks:
    - name: Mount the existing data volume and record it in /etc/fstab
      ansible.posix.mount:
        src: "{{ pgdata_device }}"
        path: /mnt/pgdata
        fstype: ext4
        opts: discard,nofail,defaults
        state: mounted # writes fstab and mounts; it never formats</code></pre>
<pre><code class="language-bash">ansible-galaxy collection install ansible.posix
ansible-playbook -i "$(terraform output -raw db_ip)," -u root mount.yml &#92;
  -e pgdata_device="$(terraform output -raw pgdata_device)"</code></pre>
<p>The line this module writes into <code>/etc/fstab</code> (<code>12345678</code> is an example ID):</p>
<pre><code class="language-text">/dev/disk/by-id/scsi-0HC_Volume_12345678 /mnt/pgdata ext4 discard,nofail,defaults 0 0</code></pre>
<div class="callout danger"><p><strong>Never format a volume that already holds data.</strong> Do not run <code>mkfs</code> on this device and do not add a "create filesystem" step to the playbook or cloud-init. The volume was formatted once, when it was created (<code>format = "ext4"</code>). If mounting fails, stop and find out why; <code>mkfs</code> wipes the data. <code>nofail</code> lets the machine boot when the disk is missing, which is one more reason to stop PostgreSQL from starting without the mount (see the trap under "Replacing a database machine properly").</p></div>
<p><strong>Trying the replacement.</strong> You must apply once first: with an empty state, changing <code>image</code> only shows <code>create</code>, nothing gets replaced, and "the volume has no <code>delete</code>" is true for no reason.</p>
<pre><code class="language-bash">export HCLOUD_TOKEN=…                 # token of a TEST project
terraform init
export TF_VAR_server_type=… TF_VAR_location=… TF_VAR_ssh_key_name=…
terraform plan -out=tfplan -var image=OLD_IMAGE_ID
terraform apply tfplan                      # COSTS MONEY: real server, volume, IP
terraform plan -out=tfplan -var image=NEW_IMAGE_ID
terraform show -json tfplan | jq -r '.resource_changes[] | "&#92;(.address)  &#92;(.change.actions | join(","))"'</code></pre>
<div class="callout warn"><p><strong>Not run against a cloud (no test account) — on your machine you should see:</strong> the first plan creates four resources. The second plan, after you applied, filtered with <code>jq</code> gives:</p>
<pre><code class="language-text">hcloud_primary_ip.db  no-op
hcloud_server.db  delete,create
hcloud_volume.pgdata  no-op
hcloud_volume_attachment.pgdata  delete,create</code></pre>
<p><strong>Done when</strong> the server is <code>delete,create</code> while the volume and the IP are <code>no-op</code>. The volume attachment is replaced along with the server. The authoring machine could only check this with an offline plan against a hand-written state. Servers, volumes and IPs cost money; remove them after testing.</p>
<p><strong>To delete the volume, lift both locks:</strong> remove <code>prevent_destroy</code>, set <code>delete_protection = false</code>, run <code>terraform apply</code>, and only then <code>terraform destroy</code>. The <code>hcloud</code> provider documentation says the provider lifts the lock itself when Terraform deletes (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a> follows that sentence), but the delete code of <code>hcloud_volume</code> in 1.71.0 does not do it. Running the real provider against a fake API on the authoring machine (the fake refuses deletion while locked), it only sent the delete request and stopped at <code>volume is protected (protected)</code>. Not tried on a real Hetzner account; the four steps above are right either way.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Git: image recipe</div><div class="lz-nsub">Edit the playbook, open a pull request.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Packer: bake and test</div><div class="lz-nsub">On success, record it in the release ledger (lesson 9.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Git: bump the version</div><div class="lz-nsub">Pull request with the plan; the reviewer reads <code>+/-</code> and <code>-/+</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Terraform: replace machines</div><div class="lz-nsub">cloud-init (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">lesson 9.1</a>) fills in only what is specific to a machine.</div></div></div>
</div>

<h3>What if, and the attacker's view</h3>
<p><strong>An incident at 2 a.m.: may I fix by hand?</strong> If you must SSH in to put out the fire, treat that machine as dirty: write the commands down, put them in the recipe, then replace the machine. Otherwise the next replacement drops your fix.</p>
<p><strong>One machine missed an update?</strong> Knight Capital in 2012 is often told as the lesson of one server differing from the rest. Replacing a whole fleet from one image makes that class of fault less likely, provided you can verify that no old machine is still taking work.</p>
<p><strong>Typed on the wrong machine?</strong> At GitLab.com on 31 January 2017, data was removed by mistake on the primary database server while handling a replication problem, and several backup mechanisms did not work as assumed. A database machine is not something you "delete and rebuild"; the last layer is a backup you have restored.</p>
<div class="callout danger"><p><strong>Attacker's view.</strong> Replacing from a clean image can wash away what an attacker installed on the machine. But: keys and tokens already read stay leaked and must be rotated (renewed); a hole in the application or the image remains, so the new machine is broken into again; and deleting at once destroys the evidence. When you suspect intrusion: isolate the machine, snapshot the disk and keep the logs first, then replace.</p></div>

<h3>Where cuongthai.com stands</h3>
<div class="note-ct"><p>cuongthai.com is already immutable at the <strong>application layer</strong>: Docker images are built on a home machine, the VPS only pulls and swaps containers. The <strong>VPS</strong> underneath is long-lived and also holds PostgreSQL and Redis, so it fails the "lose the machine, lose what?" test.</p>
<p>The 18 August 2026 incident (backend image built from the wrong Dockerfile, API returning 502 for about seven minutes) shows that "replacing" is not safe by itself: the new thing must run and be checked <em>before</em> it takes users. The bind-mounted nginx configuration (mounted straight from the machine into the container) lives outside the image: state on the machine that swapping containers never touches.</p>
<p><strong>When would it be worth more?</strong> Today one VPS + Compose + a script is enough; two machines for blue-green means paying more while the data is still a single point. Do these first: a PostgreSQL backup you have restored, machine configuration in code, and a rebuild drill (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">lesson 12.4</a>). Replacing whole machines pays off once data is separate from the application machine and you need more than one. Swapping at container level: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy VPS 13.4</a>; two machines behind a load balancer: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2</a>.</p></div>

<h3>How companies do it</h3>
<p>In the first week of a DevOps internship you may get a task like "move the web fleet to the new image". Your part:</p>
<ul>
<li>Change the image version in a pull request and attach the plan. No hand edits in the console; they create drift (reality differing from code, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>).</li>
<li>Scan the plan for <code>-</code> and <code>-/+</code> on anything holding data. If you see one, stop and ask.</li>
<li>dev → staging → prod, a separate state each; apply from CI with an approver, not from a laptop.</li>
<li>Have a runbook (step-by-step guide) for replacing the database machine, saying who decides a rollback and how.</li>
<li>On AWS a fleet usually lives in an <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-2-auto-scaling">Auto Scaling group</a> and is replaced gradually rather than in two colours. Whatever the cloud, the questions stay: what do we check before switching, and where is the data.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1 (intern/fresher). "What is immutable infrastructure and how does it differ from patching?"</strong><br>Sample: "A running machine is never modified; to change it I bake a new image and replace the machine. Machines are identical and rollback is easy; the price is a longer change loop and data kept off the machine."<br><em>Follow-up:</em> "Why does patching cause differences?" Each machine goes through its own command history, and some get missed.<br><em>Common mistake:</em> "We use Docker, so everything is immutable". Containers are replaced; the host may still be hand edited.</p>
<p><strong>2 (intern → 1 year). "Which machines would you not replace this way?"</strong><br>Sample: "Ones holding state only they have: databases, disk-backed queues. To replace them I move data to a volume or a managed service and accept a separate procedure."<br><em>Follow-up:</em> "Why not let two PostgreSQL servers share the volume to avoid downtime?" A data directory may be opened by one PostgreSQL server only; near-zero downtime needs replication.<br><em>Common mistake:</em> "<code>prevent_destroy</code> makes it safe". It is not a backup.</p>
<p><strong>3 (1–2 years). "How do you do blue-green with Terraform?"</strong><br>Sample: "Two groups with <code>for_each</code>, one variable choosing which takes traffic; create, check, switch, then destroy, each in its own apply."<br><em>Follow-up:</em> "Why not one apply?" A machine that exists may not be able to serve, and there is no pause for a human check.<br><em>Common mistake:</em> calling <code>create_before_destroy</code> blue-green. It only reorders; it keeps no old copy to return to.</p>
<p><strong>4 (3+ years). "The new version changes the database schema. How do you roll back?"</strong><br>Sample: "Split into compatible steps: add the column first, ship code that handles old and new, drop the old column later. Then flipping back still works."<br><em>Follow-up:</em> "Why not restore a backup to roll back?" Everything written after the backup is lost.<br><em>Common mistake:</em> talking only about the image and forgetting the data.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do the <code>im93/web</code> lab from step 1 to step 6. Before each apply, write down which symbol you expect.</li>
<li>Merge the steps: add a new colour using image <code>web-2026.12.07</code> and switch <code>live</code> at once. Run <code>terraform output serving</code> after the failed apply.</li>
<li>Do the <code>im93/disk</code> lab, running <code>node disk.mjs list</code> before and after changing <code>image</code>.</li>
<li>Take one of your projects (the LabFlow group project, say) and write a table "what lives on the machine → what is lost → where it goes" with at least five rows.</li>
</ol><p><strong>Done when:</strong> step 2 still prints the old colour; step 3 shows <code>server-disk/  (empty)</code> while <code>data-volume/orders.txt</code> keeps 2 rows; your table in step 4 has five rows and you can say which machine could be replaced today.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Immutable</span><span class="v">Never modify a running machine; replace it.</span></div>
<div class="kv"><span class="k">Stateless</span><span class="v">Losing the machine loses nothing only it had.</span></div>
<div class="kv"><span class="k">Blue-green</span><span class="v">Two sets of machines; traffic flips between them.</span></div>
<div class="kv"><span class="k">Volume</span><span class="v">A disk with its own life, attached where needed.</span></div>
<div class="kv"><span class="k">Health check</span><span class="v">A test telling whether a machine can serve yet.</span></div>
<div class="kv"><span class="k">Rollback</span><span class="v">Return users to the previous version; data does not roll back by itself.</span></div>
<div class="kv"><span class="k">-replace</span><span class="v">Ask Terraform to replace a resource although code is unchanged.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Immutable means replace, not patch: bake, create alongside, check, switch, then remove the old machine.</li>
<li>The test before replacing: "if this machine vanished now, what would we lose?".</li>
<li>Make create, switch and destroy three applies; the switch should show only <code>~</code> on the front layer.</li>
<li>Replacing a machine loses its disk; data belongs on a volume or a separate service, and still needs a restored-and-tested backup.</li>
<li>A PostgreSQL minor release swaps executables and a major one needs a data migration; even on the same major, check CPU architecture, UID and the collation library.</li>
</ul>
<p>Read next: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-4-lab">9.4 — Chapter 9 lab</a> · <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">Docker 7.2 — Volumes</a> · <a href="/courses/docker/learn?lessonSlug=dk-11-4-cap-nhat-quay-lui">Docker 11.4 — Updates and rollback</a></p>
<a class="link-card" href="https://martinfowler.com/bliki/ImmutableServer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ImmutableServer — Kief Morris (2013)</span><span class="lc-sub">The original article: replace instead of modify, and how to handle data.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/bliki/PhoenixServer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">PhoenixServer — Martin Fowler (2012)</span><span class="lc-sub">Why servers should be burnt down and rebuilt regularly.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform — lifecycle</span><span class="lc-sub">create_before_destroy, prevent_destroy, replace_triggered_by and their limits.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Terraform — plan command</span><span class="lc-sub">The -replace and -out options.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/upgrading.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — upgrading a cluster</span><span class="lc-sub">Minor versus major releases.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/backup-file.html" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — file system level backup</span><span class="lc-sub">Why not copy the data directory of a running server.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — postmortem of the 31 January 2017 database outage</span><span class="lc-sub">Backups count only once a restore has been rehearsed.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3 · Hạ tầng bất biến</span>
<h2>Máy không giữ gì quý thì thay cả máy; máy đang giữ dữ liệu thì phải tách dữ liệu ra trước</h2>
<p class="lead">Bài 9.2 đã cho bạn một image (bản đĩa mẫu) có số phiên bản. Bài này trả lời câu tiếp theo: có image mới rồi thì đưa nó lên thế nào, máy nào được phép thay, máy nào không, và viết điều đó bằng Terraform ra sao.</p>
<p><strong>Cần có:</strong> Terraform đã cài ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Node 22 trở lên, và nên đọc <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">bài 9.2</a>. Khối <code>for_each</code> (tạo nhiều tài nguyên từ một map) và <code>lifecycle</code> (quy tắc vòng đời) được nhắc lại ngay tại chỗ.</p>
<div class="callout warn"><p>Phần <strong>chạy thật</strong> trên máy soạn: Terraform 1.5.7 với <code>terraform_data</code> (tài nguyên giả có sẵn trong Terraform, không tạo gì trên cloud), Node và <code>jq</code>. Phần kiểm UID và collation chạy trên container Docker vứt đi. Hai cấu hình Hetzner/Cloudflare ở gần cuối đã qua <code>terraform fmt</code> và <code>terraform validate</code>, nhưng <strong>chưa apply lên cloud nào</strong>.</p></div>

<h3>Vá hay thay: sửa bình nước đang dùng, hay đổi bình mới</h3>
<p><strong>Mutable</strong> (sửa được tại chỗ) là máy sống lâu và được vá dần: SSH vào, <code>apt upgrade</code>, chạy lại playbook. <strong>Immutable</strong> (bất biến) là máy đã chạy thì không ai sửa. Muốn đổi, bạn đúc image mới, dựng máy mới từ nó, chuyển người dùng sang, rồi bỏ máy cũ. Liên tưởng: bình nước 20 lít hết hạn thì đổi cả bình, không ai châm thêm và hy vọng bên trong vẫn sạch.</p>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">Bài 1.2</a> đã so hai kiểu bằng mô phỏng ba máy chủ. Kief Morris viết về <em>ImmutableServer</em> (máy chủ bất biến) năm 2013: máy đã triển khai thì không bao giờ bị sửa, chỉ bị thay; bài đó ghi Ben Butler-Cole là người đặt tên. Trước đó, năm 2012, Martin Fowler viết về <em>PhoenixServer</em> (máy chủ phượng hoàng): thỉnh thoảng cố ý đốt máy đi và dựng lại, để mọi thứ lệch khỏi công thức bị rửa trôi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đúc</span><span class="lz-d">Image mới có số phiên bản (bài 9.2), đã thử.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Dựng song song</span><span class="lz-d">Máy mới lên cạnh máy cũ. Người dùng vẫn ở máy cũ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm sức khoẻ</span><span class="lz-d">Gọi thử máy mới. "Tạo xong" chưa có nghĩa là "phục vụ được".</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chuyển lưu lượng</span><span class="lz-d">Đổi DNS hoặc load balancer (bộ cân bằng tải: đứng trước và chia yêu cầu).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Giữ rồi bỏ</span><span class="lz-d">Giữ máy cũ một thời gian để lùi ngay, sau đó mới xoá.</span></div>
</div>
<p>Cách giữ hai bộ máy rồi gạt người dùng từ bộ này sang bộ kia gọi là <strong>blue-green</strong> (xanh–lục). Hai màu chỉ là nhãn để phân biệt bộ đang phục vụ và bộ đang chuẩn bị.</p>

<h3>Khi nào hợp: máy stateless</h3>
<p><strong>Stateless</strong> (không giữ trạng thái) nghĩa là máy không giữ thứ gì mà chỉ mình nó có. Có một câu thử rất rõ: <strong>"Máy này biến mất ngay bây giờ thì ta mất gì?"</strong> Trả lời "không mất gì, dựng lại là được" thì thay được. Đó là <em>cattle</em> (đàn bò đánh số), khác <em>pet</em> (thú cưng có tên, phải chăm từng con).</p>
<p>Trạng thái hay trốn ở những chỗ không ai để ý:</p>
<table><thead><tr><th>Thứ đang nằm trên máy</th><th>Mất khi thay máy</th><th>Chuyển đi đâu</th></tr></thead><tbody>
<tr><td>Tệp người dùng tải lên</td><td>Ảnh, tài liệu biến mất</td><td>Object storage (kho tệp qua API) như S3, R2</td></tr>
<tr><td>Phiên đăng nhập giữ trong bộ nhớ tiến trình Node</td><td>Mọi người bị đăng xuất</td><td>Redis hoặc CSDL dùng chung</td></tr>
<tr><td>Log ghi ra tệp</td><td>Mất bằng chứng khi cần điều tra</td><td>Đẩy về hệ gom log</td></tr>
<tr><td>Việc hẹn giờ (cron)</td><td>Không ai chạy; hoặc chạy hai lần khi có hai máy</td><td>Một nơi duy nhất làm chủ lịch</td></tr>
<tr><td>Chứng chỉ, khoá tạo trên máy</td><td>Phải xin lại, có thể bị giới hạn tần suất</td><td>Cấp từ kho bí mật, hoặc đặt TLS ở lớp phía trước</td></tr>
<tr><td>Chỉnh sửa tay trong <code>/etc</code></td><td>Lỗi cũ quay lại</td><td>Vào công thức image hoặc playbook</td></tr>
<tr><td>Địa chỉ IP, khoá máy chủ SSH</td><td>DNS, tường lửa, <code>known_hosts</code> trỏ sai</td><td>IP tách rời máy; danh sách máy sinh tự động</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai máy cùng sống thì việc hẹn giờ chạy hai lần.</strong> Trong lúc xanh và lục cùng bật, cron gửi email nhắc lịch có trên cả hai máy sẽ gửi hai lần, dù người dùng web chỉ vào một máy. Chuyển DNS không tắt được cron. Cách tránh: việc nền chạy ở một nơi riêng, hoặc có khoá chung (một bản ghi trong CSDL/Redis) để chỉ một máy được chạy.</p></div>

<h3>Chạy thử: đội máy xanh–lục bằng Terraform</h3>
<p>Tạo thư mục <code>~/iac-lab/im93/web</code>. <code>server</code> đóng vai máy chủ (mỗi màu một cái), <code>router</code> đóng vai DNS hay load balancer. Lưu thành <code>main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "fleet" {
  type = map(string) # màu =&gt; phiên bản image
}

variable "live" {
  type = string # màu nào đang nhận người dùng
}

variable "bad_images" {
  type    = set(string)
  default = ["web-2026.12.07"] # quy ước: image này không qua kiểm sức khoẻ
}

# Đóng vai mỗi màu một máy chủ. Image mới nghĩa là máy mới.
resource "terraform_data" "server" {
  for_each = var.fleet

  input = {
    image   = each.value
    healthy = !contains(var.bad_images, each.value)
  }
  triggers_replace = each.value

  lifecycle {
    create_before_destroy = true
  }
}

# Đóng vai bản ghi DNS hoặc load balancer đứng trước đội máy.
resource "terraform_data" "router" {
  input = {
    colour = var.live
    image  = terraform_data.server[var.live].output.image
  }

  lifecycle {
    precondition {
      condition     = terraform_data.server[var.live].output.healthy
      error_message = "The target server is not healthy: users stay where they are."
    }
  }
}

output "serving" {
  value = "&#36;{terraform_data.router.output.colour} -&gt; &#36;{terraform_data.router.output.image}"
}</code></pre>
<p>Ba chỗ cần hiểu. <code>for_each</code> tạo một "máy" cho mỗi màu trong map <code>fleet</code>. <code>triggers_replace</code> đổi (image đổi) thì máy bị thay, không bị sửa. <code>precondition</code> (điều kiện phải đúng trước khi làm) chặn việc chuyển sang máy không khoẻ. Ở đây "khoẻ hay không" là giả: image <code>web-2026.12.07</code> được quy ước là hỏng.</p>
<p><strong>Bước 1 — chỉ có máy xanh.</strong> Lưu <code>terraform.tfvars</code>:</p>
<pre><code class="language-text">fleet = {
  blue = "web-2026.12.01"
}
live = "blue"</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/im93/web
terraform init
terraform apply          # đọc plan rồi gõ yes</code></pre>
<p>Trên máy soạn lệnh chạy với <code>-auto-approve</code> (không hỏi lại) để ghi output. Hai dòng cuối:</p>
<div class="out">Apply complete! Resources: 2 added, 0 changed, 0 destroyed.

Outputs:

serving = "blue -&gt; web-2026.12.01"</div>
<p><strong>Bước 2 — dựng máy lục bên cạnh</strong>, người dùng chưa chuyển. Sửa <code>terraform.tfvars</code>, thêm dòng <code>green = "web-2026.12.07"</code> vào trong <code>fleet</code>, giữ <code>live = "blue"</code>, rồi apply:</p>
<div class="out">  # terraform_data.server["green"] will be created
  + resource "terraform_data" "server" {
      + id               = (known after apply)
      + input            = {
          + healthy = false
          + image   = "web-2026.12.07"
        }
      + output           = (known after apply)
      + triggers_replace = "web-2026.12.07"
    }

Plan: 1 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

serving = "blue -&gt; web-2026.12.01"</div>
<p>Chỉ có <code>1 to add</code>. Máy xanh và router không bị đụng. <strong>Bước 3 — thử chuyển sang máy lục</strong>: đổi <code>live = "green"</code> rồi chạy <code>terraform plan</code>:</p>
<div class="out">Planning failed. Terraform encountered an error while generating this plan.


Error: Resource precondition failed

  on main.tf line 42, in resource "terraform_data" "router":
  42:       condition     = terraform_data.server[var.live].output.healthy
    ├────────────────
    │ terraform_data.server is object with 2 attributes
    │ var.live is "green"

The target server is not healthy: users stay where they are.
exit code: 1</div>
<p>Terraform từ chối ngay ở bước plan. Người dùng vẫn ở máy xanh. <strong>Bước 4 — sửa máy lục</strong>: đặt <code>green = "web-2026.12.08"</code>, trả <code>live = "blue"</code>, rồi lưu plan ra tệp để đọc:</p>
<pre><code class="language-bash">terraform plan -out=tfplan
terraform show tfplan</code></pre>
<div class="out">  # terraform_data.server["green"] must be replaced
+/- resource "terraform_data" "server" {
      ~ id               = "eb4034a8-ec79-75ad-103b-37ea0fe6ca56" -&gt; (known after apply)
      ~ input            = {
          ~ healthy = false -&gt; true
          ~ image   = "web-2026.12.07" -&gt; "web-2026.12.08"
        }
      ~ output           = {
          - healthy = false
          - image   = "web-2026.12.07"
        } -&gt; (known after apply)
      ~ triggers_replace = "web-2026.12.07" -&gt; "web-2026.12.08"
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Dấu <code>+/-</code> nghĩa là <strong>tạo bản mới trước, xoá bản cũ sau</strong>, nhờ <code>create_before_destroy</code>. Máy hỏng không được "sửa", nó bị thay. Bạn cũng có thể cho máy đọc plan thay vì đọc mắt:</p>
<div class="out">$ terraform show -json tfplan | jq -r '.resource_changes[] | "&#92;(.address)  &#92;(.change.actions | join(","))"'
terraform_data.router  no-op
terraform_data.server["blue"]  no-op
terraform_data.server["green"]  create,delete</div>
<p><code>create,delete</code> là tạo trước xoá sau. Nếu thấy <code>delete,create</code> nghĩa là có khoảng trống không có máy. <strong>Bước 5</strong>: <code>terraform apply tfplan</code>, rồi đổi <code>live = "green"</code> và apply:</p>
<div class="out">  # terraform_data.router will be updated in-place
  ~ resource "terraform_data" "router" {
        id     = "140afbe5-66d4-bc7d-24e2-e0586248fc85"
      ~ input  = {
          ~ colour = "blue" -&gt; "green"
          ~ image  = "web-2026.12.01" -&gt; "web-2026.12.08"
        }
…
Plan: 0 to add, 1 to change, 0 to destroy.
…
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.

Outputs:

serving = "green -&gt; web-2026.12.08"</div>
<p>Đây là điều đáng nhớ nhất của cả bài: lúc chuyển người dùng, plan chỉ có <code>~</code> (sửa tại chỗ) trên router. Không máy nào được tạo hay xoá. <strong>Lùi lại</strong> cũng rẻ y như vậy: đặt <code>live = "blue"</code> thì <code>plan</code> in ra (đừng apply):</p>
<div class="out">  # terraform_data.router will be updated in-place
  ~ resource "terraform_data" "router" {
        id     = "140afbe5-66d4-bc7d-24e2-e0586248fc85"
      ~ input  = {
          ~ colour = "green" -&gt; "blue"
          ~ image  = "web-2026.12.08" -&gt; "web-2026.12.01"
        }
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p><strong>Nếu… thì sao</strong> bạn xoá màu xanh khỏi <code>fleet</code> trong khi <code>live</code> còn là <code>blue</code>? Plan in ra dự định xoá, rồi dừng vì lỗi, nên không apply được:</p>
<div class="out">Error: Invalid index

  on main.tf line 42, in resource "terraform_data" "router":
  42:       condition     = terraform_data.server[var.live].output.healthy
    ├────────────────
    │ terraform_data.server is object with 1 attribute "green"
    │ var.live is "blue"

The given key does not identify an element in this collection value.
exit code: 1</div>
<p><strong>Bước 6 — bỏ máy cũ</strong> khi đã yên tâm: <code>fleet</code> chỉ còn <code>green</code>, <code>live = "green"</code>, apply:</p>
<div class="out">  # terraform_data.server["blue"] will be destroyed
  # (because key ["blue"] is not in for_each map)
…
Plan: 0 to add, 0 to change, 1 to destroy.
…
Apply complete! Resources: 0 added, 0 changed, 1 destroyed.

Outputs:

serving = "green -&gt; web-2026.12.08"</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">fleet = {blue}, live = blue</div><div class="lz-nsub">Trạng thái bình thường.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">fleet = {blue, green}, live = blue</div><div class="lz-nsub">PR (pull request — yêu cầu gộp mã để người khác duyệt) thứ nhất: chỉ <code>+</code>. Sau đó thử máy lục.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">fleet = {blue, green}, live = green</div><div class="lz-nsub">PR thứ hai: chỉ <code>~</code> trên router. Lùi lại là đảo đúng dòng này.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">fleet = {green}, live = green</div><div class="lz-nsub">PR thứ ba: chỉ <code>-</code>. Hết đường lùi nhanh.</div></div></div>
</div>

<h3>Gộp hai bước làm một thì sao</h3>
<p>Từ trạng thái trên, thử thêm lại màu xanh bằng image hỏng <strong>và</strong> chuyển sang nó trong cùng một lần: <code>fleet</code> gồm <code>green = "web-2026.12.08"</code>, <code>blue = "web-2026.12.07"</code>, còn <code>live = "blue"</code>. Lần này plan không báo lỗi, vì máy mới chưa tồn tại nên Terraform chưa biết nó khoẻ hay không. Điều kiện được kiểm trong lúc apply:</p>
<div class="out">Plan: 1 to add, 1 to change, 0 to destroy.

Changes to Outputs:
  ~ serving = "green -&gt; web-2026.12.08" -&gt; (known after apply)
terraform_data.server["blue"]: Creating...
terraform_data.server["blue"]: Creation complete after 0s [id=32775f18-5d9c-0bf8-1613-c7840a6ca610]

Error: Resource precondition failed

  on main.tf line 42, in resource "terraform_data" "router":
  42:       condition     = terraform_data.server[var.live].output.healthy
    ├────────────────
    │ terraform_data.server is object with 2 attributes
    │ var.live is "blue"

The target server is not healthy: users stay where they are.
exit code: 1</div>
<div class="out">$ terraform state list
terraform_data.router
terraform_data.server["blue"]
terraform_data.server["green"]

$ terraform output -no-color serving
"green -&gt; web-2026.12.08"</div>
<p>Máy hỏng đã được tạo (và trên cloud thật thì đã tính tiền), nhưng router vẫn trỏ <code>green</code>. Chốt chặn đã giữ người dùng lại. Nhưng chốt này chỉ có vì ta viết nó. Không có <code>precondition</code>, Terraform coi "API báo tạo xong" là đủ và chuyển ngay. Dọn dẹp: xoá dòng <code>blue</code>, đặt <code>live = "green"</code>, apply.</p>
<div class="callout warn"><p><strong>Giới hạn của mô hình.</strong> <code>healthy</code> ở đây được tính một lần lúc tạo. Máy thật có thể khoẻ lúc tạo rồi hỏng sau. Phép kiểm thật là một yêu cầu HTTP tới máy mới (từ pipeline hoặc từ health check của load balancer) chạy ngay trước khi chuyển.</p></div>
<p><strong>Cùng image mà vẫn muốn máy mới</strong> (nghi máy bị sửa tay, hay muốn diễn tập kiểu phượng hoàng) thì dùng <code>-replace</code> (ép thay một tài nguyên, có từ Terraform 0.15.2):</p>
<p>Gõ lệnh với cả cụm nằm trong nháy đơn, để shell không đụng tới <code>[ ]</code> và dấu nháy kép quanh <code>green</code>:</p>
<pre><code class="language-bash">terraform plan '-replace=terraform_data.server["green"]'</code></pre>
<div class="out">$ terraform plan '-replace=terraform_data.server["green"]'
…
  # terraform_data.server["green"] will be replaced, as requested
+/- resource "terraform_data" "server" {
      ~ id               = "1b0f3060-076e-c6af-cad7-e272aa4c32b7" -&gt; (known after apply)
      ~ output           = {
          - healthy = true
          - image   = "web-2026.12.08"
        } -&gt; (known after apply)
        # (2 unchanged attributes hidden)
    }

Plan: 1 to add, 1 to change, 1 to destroy.</div>
<div class="callout danger"><p>Ở đây <code>green</code> <strong>đang là <code>live</code></strong>. Mô hình đồ chơi an toàn vì có <code>create_before_destroy</code> (<code>+/-</code>). Mẫu cloud ở dưới không có: <code>-replace</code> máy đang live sẽ <strong>xoá trước, tạo sau</strong> và gây gián đoạn. Hãy dựng màu kia, kiểm, chuyển <code>live</code> sang đó, rồi mới <code>-replace</code> máy này.</p></div>

<h3>Khi nào không: máy có PostgreSQL</h3>
<p>CSDL là thứ trái ngược hẳn: giá trị của nó chính là thứ nằm trên đĩa. Thí nghiệm sau cho bạn thấy bằng tệp thật. Tạo <code>~/iac-lab/im93/disk</code>. Mỗi thư mục con trong <code>cloud/</code> là một "đĩa": <code>server-disk</code> là đĩa gắn liền với máy, <code>data-volume</code> là <strong>volume</strong> (ổ đĩa rời, sống độc lập với máy, như ổ cứng cắm ngoài). Lưu <code>disk.mjs</code>:</p>
<pre><code class="language-javascript">// "Đĩa cloud" đồ chơi: thư mục thật dưới ./cloud, không đụng gì khác.
import fs from 'node:fs';
import path from 'node:path';

const [action, target = 'cloud', line] = process.argv.slice(2);
const full = path.resolve(target);
const root = path.resolve('cloud');
if (full !== root &amp;&amp; !full.startsWith(root + path.sep)) {
  console.error(&#96;refusing: &#36;{target} is outside ./cloud&#96;);
  process.exit(1);
}

if (action === 'make') fs.mkdirSync(full, { recursive: true });
if (action === 'wipe') fs.rmSync(full, { recursive: true, force: true });
if (action === 'add') fs.appendFileSync(full, &#96;&#36;{line}&#92;n&#96;);
if (action === 'list') {
  for (const dir of fs.readdirSync(full).sort()) {
    const files = fs.readdirSync(path.join(full, dir)).sort();
    if (files.length === 0) console.log(&#96;&#36;{dir}/  (empty)&#96;);
    for (const f of files) {
      const rows = fs.readFileSync(path.join(full, dir, f), 'utf8').trim().split('&#92;n');
      console.log(&#96;&#36;{dir}/&#36;{f}  &#36;{rows.length} row(s): &#36;{rows.join(', ')}&#96;);
    }
  }
}</code></pre>
<p>Và <code>main.tf</code>. <code>provisioner "local-exec"</code> chạy một lệnh trên máy bạn khi tài nguyên được tạo, hoặc khi bị xoá nếu có <code>when = destroy</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "ubuntu-v1"
}

# Đĩa dữ liệu rời: có vòng đời riêng và chốt riêng.
resource "terraform_data" "volume" {
  input = "cloud/data-volume"

  provisioner "local-exec" {
    command = "node disk.mjs make &#36;{self.input}"
  }

  lifecycle {
    prevent_destroy = true
  }
}

# Cái máy: đĩa gắn liền sinh ra và mất đi cùng nó.
resource "terraform_data" "server" {
  input            = "cloud/server-disk"
  triggers_replace = var.image

  provisioner "local-exec" {
    command = "node disk.mjs make &#36;{self.input}"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "node disk.mjs wipe &#36;{self.input}"
  }

  depends_on = [terraform_data.volume]
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/im93/disk
terraform init
terraform apply
node disk.mjs add cloud/server-disk/orders.txt order-1
node disk.mjs add cloud/server-disk/orders.txt order-2
node disk.mjs add cloud/data-volume/orders.txt order-1
node disk.mjs add cloud/data-volume/orders.txt order-2
node disk.mjs list</code></pre>
<div class="out">$ node disk.mjs list
data-volume/orders.txt  2 row(s): order-1, order-2
server-disk/orders.txt  2 row(s): order-1, order-2</div>
<p>Hai "đĩa" đang có cùng hai đơn hàng. Giờ đổi image của máy:</p>
<pre><code class="language-bash">terraform apply -var image=ubuntu-v2</code></pre>
<div class="out">  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "eab17410-707c-be76-2529-cded626ef236" -&gt; (known after apply)
      ~ output           = "cloud/server-disk" -&gt; (known after apply)
      ~ triggers_replace = "ubuntu-v1" -&gt; "ubuntu-v2"
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<div class="out">terraform_data.server: Destroying... [id=eab17410-707c-be76-2529-cded626ef236]
terraform_data.server: Provisioning with 'local-exec'...
terraform_data.server (local-exec): Executing: ["/bin/sh" "-c" "node disk.mjs wipe cloud/server-disk"]
terraform_data.server: Destruction complete after 0s
terraform_data.server: Creating...
terraform_data.server: Provisioning with 'local-exec'...
terraform_data.server (local-exec): Executing: ["/bin/sh" "-c" "node disk.mjs make cloud/server-disk"]
terraform_data.server: Creation complete after 0s [id=bdbe535a-2aff-a12e-9632-fe90f96180bc]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.</div>
<div class="out">$ node disk.mjs list
data-volume/orders.txt  2 row(s): order-1, order-2
server-disk/  (empty)</div>
<p>Dữ liệu trên đĩa của máy đã mất, không có cảnh báo nào ngoài dòng <code>-/+ ... must be replaced</code>. Terraform không biết trên đĩa có đơn hàng. Volume còn nguyên. Thử xoá tất cả:</p>
<div class="out">Error: Instance cannot be destroyed

  on main.tf line 11:
  11: resource "terraform_data" "volume" {

Resource terraform_data.volume has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
exit code: 1</div>
<p><code>prevent_destroy</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>) chặn được plan này. Nó không chặn khi ai đó xoá cả khối <code>resource</code> khỏi mã, hay xoá trên trang quản trị. Muốn dọn lab: bỏ khối <code>lifecycle</code> rồi <code>terraform destroy</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Container, tiến trình app</span><span class="lz-v">Thay thoải mái: nhỏ, nhanh, không giữ dữ liệu</span></div>
<div class="lz-layer"><span class="lz-k">Máy chủ web, máy chạy việc nền</span><span class="lz-v">Thay được, nếu đã chuyển hết trạng thái ra ngoài</span></div>
<div class="lz-layer"><span class="lz-k">Máy chạy CSDL</span><span class="lz-v">Chỉ thay "vỏ máy", theo quy trình có dừng dịch vụ</span></div>
<div class="lz-layer"><span class="lz-k">Dữ liệu (volume, bản sao lưu)</span><span class="lz-v">Không bao giờ thay. Sống lâu hơn mọi máy</span></div>
</div>

<h3>Thay máy CSDL cho đúng</h3>
<p>Có ba lựa chọn, không phải cái nào cũng "bất biến":</p>
<table><thead><tr><th>Lựa chọn</th><th>Làm thế nào</th><th>Hợp khi</th><th>Cái giá</th></tr></thead><tbody>
<tr><td>CSDL do cloud quản (<a href="/courses/cloud-aws/learn?lessonSlug=aws-6-1-rds">như RDS</a>)</td><td>Nhà cung cấp vá và thay máy; bạn giữ dữ liệu qua dịch vụ</td><td>Dự án có ngân sách</td><td>Tiền, ít quyền can thiệp</td></tr>
<tr><td>Volume rời, máy thay được</td><td>Dữ liệu PostgreSQL ở volume; thay máy rồi gắn lại volume</td><td>Tự vận hành, chấp nhận dừng ngắn</td><td>Phải có quy trình và diễn tập</td></tr>
<tr><td>Giữ máy, vá tại chỗ</td><td>Ansible + sao lưu đã thử phục hồi</td><td>Một VPS, dữ liệu trên đĩa máy</td><td>Máy là "thú cưng", dễ trôi dạt</td></tr>
</tbody></table>
<p>Phiên bản PostgreSQL quyết định độ khó. Theo tài liệu PostgreSQL, bản <strong>minor</strong> (vá lỗi, cùng số chính) không đổi định dạng lưu trữ: thay chương trình khi máy chủ đã dừng, thư mục dữ liệu giữ nguyên. Bản <strong>major</strong> (đổi số chính) có thể đổi định dạng: phải <code>pg_upgrade</code>, dump rồi restore (xuất ra rồi nạp lại), hoặc logical replication (sao chép theo thay đổi logic). Tức là image mới mang PostgreSQL major mới rồi gắn volume cũ vào là <strong>không đủ</strong>.</p>
<div class="callout warn"><p><strong>Ô kiểm trước khi thay — cùng bản major vẫn chưa đủ.</strong> Kiểm đủ bốn mục; ba mục sau nằm <em>ngoài</em> số phiên bản PostgreSQL nhưng vẫn làm hỏng việc gắn volume cũ vào image mới:</p>
<ul>
<li><strong>Cùng major:</strong> chạy <code>cat PG_VERSION</code> trong thư mục dữ liệu, so với <code>postgres --version</code> của image mới.</li>
<li><strong>Cùng kiến trúc CPU:</strong> <code>uname -m</code> trên máy cũ và máy mới phải giống nhau. Thư mục dữ liệu không chuyển được giữa x86 (<code>x86_64</code>) và ARM (<code>aarch64</code>): đổi <code>server_type</code> sang dòng ARM thì phải dump rồi restore.</li>
<li><strong>Cùng UID/GID:</strong> UID/GID (số định danh của user và nhóm) mới là thứ đĩa ghi lại, không phải tên <code>postgres</code>. So <code>id postgres</code> trên image mới với <code>stat -c '%u:%g' THƯ_MỤC_DỮ_LIỆU</code>. Lệch thì quyền thư mục sai và PostgreSQL có thể không khởi động; khi nó đã dừng, <code>chown -R</code> sang số mới.</li>
<li><strong>Thư viện collation:</strong> collation (quy tắc sắp thứ tự chữ) lấy từ glibc hoặc ICU của hệ điều hành. Image mới có thể mang bản khác, thứ tự đổi, còn index cũ vẫn xếp theo thứ tự cũ: truy vấn có thể bỏ sót dòng, ràng buộc unique có thể để lọt bản trùng, mà không có lỗi nào chỉ rõ.</li>
</ul></div>
<p>Hai image chính thức dưới đây cùng là PostgreSQL nhưng user <code>postgres</code> mang số khác nhau (chạy thật trên máy soạn):</p>
<div class="out">$ docker run --rm --entrypoint id postgres:18 postgres
uid=999(postgres) gid=999(postgres) groups=999(postgres),101(ssl-cert)
$ docker run --rm --entrypoint id postgres:17-alpine postgres
uid=70(postgres) gid=70(postgres) groups=70(postgres),70(postgres)</div>
<p>Với collation, trước khi thay hãy ghi lại số phiên bản; sau khi bật máy mới, chạy lại đúng câu truy vấn đầu tiên dưới đây (cần PostgreSQL 15 trở lên) và tìm dòng <code>collation version mismatch</code> trong log. Output lấy từ một container PostgreSQL 18 vứt đi. Để làm hiện cảnh báo, script đã cố ý sửa số phiên bản trong bảng hệ thống thành <code>2.00</code> sau câu đầu; <strong>đừng làm vậy trên CSDL thật</strong>.</p>
<div class="out">postgres=# SELECT datname, datcollversion, pg_database_collation_actual_version(oid) AS actual FROM pg_database WHERE datallowconn;
  datname  | datcollversion | actual 
-----------+----------------+--------
 postgres  | 2.41           | 2.41
 template1 | 2.41           | 2.41
(2 rows)
postgres=# REINDEX DATABASE postgres;
WARNING:  database "postgres" has a collation version mismatch
DETAIL:  The database was created using collation version 2.00, but the operating system provides version 2.41.
HINT:  Rebuild all objects in this database that use the default collation and run ALTER DATABASE postgres REFRESH COLLATION VERSION, or build PostgreSQL with the right library version.
REINDEX
postgres=# ALTER DATABASE postgres REFRESH COLLATION VERSION;
WARNING:  database "postgres" has a collation version mismatch
DETAIL:  The database was created using collation version 2.00, but the operating system provides version 2.41.
HINT:  Rebuild all objects in this database that use the default collation and run ALTER DATABASE postgres REFRESH COLLATION VERSION, or build PostgreSQL with the right library version.
NOTICE:  changing version from 2.00 to 2.41
ALTER DATABASE</div>
<p>Thứ tự xử lý khi thư viện collation đổi: giữ app tắt → <code>REINDEX DATABASE</code> cho <em>từng</em> CSDL → rồi mới <code>ALTER DATABASE … REFRESH COLLATION VERSION</code> (collation đặt riêng cho cột thì dùng <code>ALTER COLLATION … REFRESH VERSION</code>). Lệnh <code>REFRESH</code> chỉ ghi số mới để tắt cảnh báo, <strong>không</strong> kiểm index đã dựng lại chưa. Bảng phân vùng theo khoảng chữ cũng phải soát. Và không thấy cảnh báo chưa chắc là an toàn: không phải collation nào, bản PostgreSQL nào cũng ghi số phiên bản để so. Đã biết glibc hay ICU đổi thì cứ <code>REINDEX</code>.</p>
<p>Quy trình thay vỏ máy CSDL có volume rời (cùng bản major):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sao lưu và thử phục hồi</span><span class="lz-d">Chưa phục hồi thử thì coi như chưa có bản sao lưu.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Dừng ghi</span><span class="lz-d">Bật trang bảo trì hoặc dừng app.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Dừng PostgreSQL êm</span><span class="lz-d">Rồi gỡ gắn (unmount) volume. Terraform không làm hai việc này thay bạn.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đọc plan, apply</span><span class="lz-d">Máy <code>-/+</code>; volume không được có <code>-</code> hay <code>-/+</code>.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Gắn, kiểm, khởi động</span><span class="lz-d">Ansible hoặc cloud-init mount volume (ví dụ ở mục dưới); kiểm đúng volume rồi mới bật PostgreSQL.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Đối chiếu</span><span class="lz-d">Đếm dòng vài bảng chính, chạy smoke-test (thử nhanh chức năng chính), rồi mở cho người dùng.</span></div>
</div>
<p>Vì sao phải dừng? Tài liệu PostgreSQL ghi: chép thư mục dữ liệu bằng công cụ tệp thông thường khi máy chủ đang chạy không cho ra bản dùng được. Ngoại lệ là snapshot (ảnh chụp đĩa) nhất quán của cả hệ tệp, gồm cả WAL (nhật ký ghi trước); khi bật lên, nó phục hồi như sau một lần sập.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — volume chưa gắn mà PostgreSQL vẫn khởi động.</strong> Image Docker chính thức của PostgreSQL gặp thư mục dữ liệu rỗng thì khởi tạo một CSDL mới. Nếu bước gắn volume hỏng, thư mục điểm gắn trống: web lên bình thường, không lỗi, nhưng không có đơn hàng nào, và người dùng bắt đầu ghi vào CSDL sai. Cách tránh: bắt dịch vụ phụ thuộc điểm gắn (trong unit systemd là <code>RequiresMountsFor=</code>), và kiểm một tệp đánh dấu trên volume trước khi bật.</p></div>
<p>Một điều nữa: lùi image <strong>không</strong> lùi dữ liệu. Nếu bản mới đã chạy migration (đổi cấu trúc bảng), gạt router về máy cũ có thể làm máy cũ lỗi. Migration cần tương thích cả hai chiều trong lúc xanh và lục cùng tồn tại. Đọc thêm: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-2-lui-noi-doi">Deploy VPS 6.2 — Cú lùi nói dối</a>.</p>

<h3>Kết hợp với Terraform</h3>
<table><thead><tr><th>Công cụ</th><th>Làm gì</th><th>Dùng khi</th></tr></thead><tbody>
<tr><td><code>for_each</code> theo màu + biến <code>live</code></td><td>Hai bộ máy, chuyển bằng một dòng</td><td>Cần kiểm máy mới trước khi chuyển và lùi nhanh</td></tr>
<tr><td><code>create_before_destroy</code></td><td>Đảo thứ tự: tạo trước, xoá sau</td><td>Cho phép hai bản cùng tồn tại (tên không đụng)</td></tr>
<tr><td><code>replace_triggered_by</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">bài 3.3</a>)</td><td>Tài nguyên khác đổi thì thay tài nguyên này</td><td>Cấu hình nằm ngoài nhưng đổi là phải dựng lại máy</td></tr>
<tr><td><code>-replace=địa_chỉ</code></td><td>Ép thay một lần</td><td>Máy nghi hỏng, nghi bị sửa tay</td></tr>
<tr><td><code>prevent_destroy</code> + tách volume</td><td>Chặn plan xoá dữ liệu</td><td>Mọi thứ giữ dữ liệu</td></tr>
</tbody></table>
<p>Một mẫu cho đội web (stateless). Lưu ở <code>cloud/web/main.tf</code>; image tìm theo nhãn <code>version</code> như bài 9.2. Mẫu bỏ qua tường lửa, HTTPS ở máy gốc và dữ liệu, chỉ để thấy cách chuyển:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "hcloud" {}     # HCLOUD_TOKEN
provider "cloudflare" {} # CLOUDFLARE_API_TOKEN

variable "fleet" {
  type = map(string) # màu =&gt; phiên bản image
}

variable "live" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "server_type" {
  type = string
}

variable "location" {
  type = string
}

variable "ssh_key_name" {
  type = string
}

data "hcloud_image" "web" {
  for_each          = var.fleet
  with_selector     = "app=labflow,version=&#36;{each.value}"
  with_architecture = "x86"
}

resource "hcloud_server" "web" {
  for_each    = var.fleet
  name        = "labflow-web-&#36;{each.key}"
  image       = data.hcloud_image.web[each.key].id
  server_type = var.server_type
  location    = var.location
  ssh_keys    = [var.ssh_key_name]
  labels      = { app = "labflow", colour = each.key }
}

# Người dùng vẫn nói chuyện với Cloudflare; chỉ địa chỉ máy gốc đổi.
resource "cloudflare_dns_record" "app" {
  zone_id = var.zone_id
  name    = "app"
  type    = "A"
  content = hcloud_server.web[var.live].ipv4_address
  ttl     = 1 # tự động
  proxied = true
}

# Cần để gọi thử máy mới trước khi chuyển người dùng sang.
output "ips" {
  value = { for k, s in hcloud_server.web : k =&gt; s.ipv4_address }
}</code></pre>
<div class="callout danger"><p><strong>Đừng đổi image của màu đang <code>live</code>.</strong> Khác mô hình đồ chơi, mẫu này không có <code>create_before_destroy</code>, vì tên máy chỉ phụ thuộc màu và hai máy không được trùng tên. Đổi image của màu đang phục vụ thì hãy chờ đợi <code>-/+</code>: máy bị xoá trước, người dùng gặp lỗi. Luôn đặt image mới vào màu đang <em>rảnh</em>.</p></div>
<p>Khối <code>output "ips"</code> cuối tệp cho bạn địa chỉ từng máy. Sau khi apply PR thứ nhất, gọi thẳng máy mới (ở đây là <code>green</code>; thay <code>/</code> bằng đường kiểm sức khoẻ của app, và image phải đang phục vụ HTTP cổng 80):</p>
<pre><code class="language-bash">terraform output ips
curl -fsS --max-time 5 "http://$(terraform output -json ips | jq -r .green)/"</code></pre>
<p><code>-f</code> làm <code>curl</code> thoát với mã lỗi khi máy trả 4xx/5xx. Lệnh này chưa chạy trong bài.</p>
<p>Cấu hình này cho phép đổi <code>live</code> bằng một dòng. Nó <strong>không</strong> có phép kiểm sức khoẻ: hãy làm đúng ba PR như sơ đồ ở trên, và gọi thử IP máy mới giữa PR một và PR hai. Vì bản ghi bật <code>proxied</code>, người dùng vẫn nói chuyện với địa chỉ của Cloudflare, chỉ địa chỉ máy gốc phía sau đổi. Bản ghi DNS không proxy thì máy khách còn nhớ địa chỉ cũ cho tới khi hết TTL (thời gian được phép nhớ), nên phải giữ máy cũ lâu hơn.</p>
<p>Và mẫu cho máy có dữ liệu, <code>cloud/stateful/main.tf</code>: volume và địa chỉ IP là tài nguyên riêng, sống lâu hơn máy.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
  }
}

provider "hcloud" {} # HCLOUD_TOKEN

variable "image" {
  type = string # ID image đã ghim, đổi bằng pull request
}

variable "server_type" {
  type = string
}

variable "location" {
  type = string
}

variable "ssh_key_name" {
  type = string
}

# Sống lâu hơn mọi máy: thư mục dữ liệu PostgreSQL đặt ở đây.
resource "hcloud_volume" "pgdata" {
  name              = "labflow-pgdata"
  size              = 20 # GB
  location          = var.location
  format            = "ext4"
  delete_protection = true

  lifecycle {
    prevent_destroy = true
  }
}

# Địa chỉ cũng sống lâu hơn máy.
resource "hcloud_primary_ip" "db" {
  name          = "labflow-db-ip"
  type          = "ipv4"
  location      = var.location
  assignee_type = "server"
  auto_delete   = false
}

resource "hcloud_server" "db" {
  name        = "labflow-db"
  image       = var.image
  server_type = var.server_type
  location    = var.location
  ssh_keys    = [var.ssh_key_name]

  public_net {
    ipv4_enabled = true
    ipv4         = hcloud_primary_ip.db.id
    ipv6_enabled = false
  }
}

resource "hcloud_volume_attachment" "pgdata" {
  volume_id = hcloud_volume.pgdata.id
  server_id = hcloud_server.db.id
  automount = false # gắn vào hệ tệp là việc của cloud-init hoặc Ansible
}

output "db_ip" {
  value = hcloud_primary_ip.db.ip_address
}

output "pgdata_device" {
  value = hcloud_volume.pgdata.linux_device # /dev/disk/by-id/scsi-0HC_Volume_&lt;id&gt;
}</code></pre>
<div class="callout danger"><p><strong>Mẫu này thiếu tường lửa.</strong> Đây là máy CSDL có IPv4 công khai mà không có <code>hcloud_firewall</code>. Trước khi dùng thật: thêm tường lửa, <strong>không mở cổng 5432 ra Internet</strong>, và chỉ cho SSH từ địa chỉ của bạn hay của CI.</p></div>
<p>Ở đây <strong>cố ý không</strong> có <code>create_before_destroy</code>: hai máy không thể cùng giữ một địa chỉ IP và một volume, và hai PostgreSQL không được cùng mở một thư mục dữ liệu. Thay máy này nghĩa là có thời gian dừng. <code>auto_delete = false</code> để xoá máy không kéo theo xoá IP.</p>
<p><strong>Mẫu này chưa làm bước mount.</strong> <code>automount = false</code> và không có <code>user_data</code> nghĩa là Hetzner chỉ <em>cắm</em> ổ vào máy. Chưa ai mount (gắn ổ vào một thư mục), chưa ai cài PostgreSQL hay trỏ nó vào volume: máy mới lên sẽ <strong>không</strong> tự có CSDL của bạn. Đó là việc của cloud-init hoặc Ansible, và phải chạy lại sau <em>mỗi</em> lần thay máy.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Terraform</span><span class="lz-t">Cắm ổ</span><span class="lz-d">Volume hiện ra dưới dạng thiết bị <code>/dev/disk/by-id/scsi-0HC_Volume_&lt;id&gt;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Ansible</span><span class="lz-t">Mount</span><span class="lz-d">Ghi một dòng vào <code>/etc/fstab</code> (danh sách ổ tự mount khi khởi động) rồi mount.</span></div>
<div class="lz-step"><span class="lz-k">Bạn hoặc playbook</span><span class="lz-t">Kiểm</span><span class="lz-d"><code>findmnt /mnt/pgdata</code> đúng thiết bị, dữ liệu cũ còn đó.</span></div>
<div class="lz-step"><span class="lz-k">Sau cùng</span><span class="lz-t">Bật PostgreSQL</span><span class="lz-d">Trỏ vào một thư mục con, ví dụ <code>/mnt/pgdata/data</code>.</span></div>
</div>
<p>Ví dụ <code>cloud/stateful/mount.yml</code> (cần collection <code>ansible.posix</code>):</p>
<pre><code class="language-yaml"># Chạy sau mỗi lần thay máy: máy mới chưa biết gì về volume này.
- hosts: all
  become: true
  tasks:
    - name: Mount the existing data volume and record it in /etc/fstab
      ansible.posix.mount:
        src: "{{ pgdata_device }}"
        path: /mnt/pgdata
        fstype: ext4
        opts: discard,nofail,defaults
        state: mounted # ghi fstab rồi mount; không bao giờ format</code></pre>
<pre><code class="language-bash">ansible-galaxy collection install ansible.posix
ansible-playbook -i "$(terraform output -raw db_ip)," -u root mount.yml &#92;
  -e pgdata_device="$(terraform output -raw pgdata_device)"</code></pre>
<p>Dòng mà module này ghi vào <code>/etc/fstab</code> (<code>12345678</code> là ID ví dụ):</p>
<pre><code class="language-text">/dev/disk/by-id/scsi-0HC_Volume_12345678 /mnt/pgdata ext4 discard,nofail,defaults 0 0</code></pre>
<div class="callout danger"><p><strong>Tuyệt đối không format lại volume đã có dữ liệu.</strong> Không chạy <code>mkfs</code> trên thiết bị này, không thêm bước "tạo hệ tệp" vào playbook hay cloud-init. Volume đã được định dạng một lần lúc tạo (<code>format = "ext4"</code>). Mount lỗi thì dừng lại tìm nguyên nhân; <code>mkfs</code> xoá sạch dữ liệu. <code>nofail</code> cho máy vẫn khởi động khi ổ vắng mặt, nên càng phải chặn PostgreSQL chạy khi chưa mount (xem bẫy ở mục "Thay máy CSDL cho đúng").</p></div>
<p><strong>Thử việc thay máy.</strong> Phải apply một lần trước: khi state còn trống, đổi <code>image</code> chỉ ra <code>create</code>, không có gì để thay, và "volume không có <code>delete</code>" đúng một cách vô nghĩa.</p>
<pre><code class="language-bash">export HCLOUD_TOKEN=…                 # token của dự án THỬ
terraform init
export TF_VAR_server_type=… TF_VAR_location=… TF_VAR_ssh_key_name=…
terraform plan -out=tfplan -var image=ID_IMAGE_CU
terraform apply tfplan                      # TỐN TIỀN: tạo máy, volume, IP thật
terraform plan -out=tfplan -var image=ID_IMAGE_MOI
terraform show -json tfplan | jq -r '.resource_changes[] | "&#92;(.address)  &#92;(.change.actions | join(","))"'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trên cloud (không có tài khoản thử) — trên máy bạn, cần thấy:</strong> plan đầu tạo bốn tài nguyên. Plan thứ hai, sau khi đã apply, lọc bằng <code>jq</code> ra:</p>
<pre><code class="language-text">hcloud_primary_ip.db  no-op
hcloud_server.db  delete,create
hcloud_volume.pgdata  no-op
hcloud_volume_attachment.pgdata  delete,create</code></pre>
<p><strong>Đạt khi</strong> server là <code>delete,create</code>, còn volume và IP là <code>no-op</code>. Phần gắn volume bị thay theo server. Máy soạn chỉ kiểm được kết quả này bằng plan ngoại tuyến trên một state dựng tay. Máy chủ, volume, IP đều tính tiền; thử xong thì xoá.</p>
<p><strong>Muốn xoá volume phải gỡ cả hai chốt:</strong> bỏ <code>prevent_destroy</code>, đổi <code>delete_protection = false</code>, <code>terraform apply</code>, rồi mới <code>terraform destroy</code>. Tài liệu provider <code>hcloud</code> ghi rằng provider tự mở khoá khi Terraform xoá (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a> dẫn theo câu đó), nhưng mã xoá <code>hcloud_volume</code> bản 1.71.0 không làm việc này. Chạy provider thật với một API giả trên máy soạn (API giả từ chối xoá khi còn khoá): nó chỉ gửi lệnh xoá và dừng ở <code>volume is protected (protected)</code>. Chưa thử trên tài khoản Hetzner thật; làm theo bốn bước trên thì đúng trong cả hai trường hợp.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Git: công thức image</div><div class="lz-nsub">Sửa playbook, mở PR.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Packer: đúc và thử</div><div class="lz-nsub">Đạt thì ghi vào sổ phát hành (bài 9.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Git: đổi số phiên bản</div><div class="lz-nsub">PR kèm plan, người review đọc ký hiệu <code>+/-</code>, <code>-/+</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Terraform: thay máy</div><div class="lz-nsub">cloud-init (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">bài 9.1</a>) chỉ điền phần riêng của máy.</div></div></div>
</div>

<h3>Nếu… thì sao, và góc kẻ xấu</h3>
<p><strong>2 giờ sáng có sự cố, sửa tay được không?</strong> Nếu buộc phải SSH vào dập lửa, hãy coi máy đó đã bẩn: ghi lại lệnh, đưa vào công thức, rồi thay máy. Không thì lần thay sau, bản sửa biến mất.</p>
<p><strong>Một máy bị bỏ sót khi cập nhật thì sao?</strong> Vụ Knight Capital 2012 thường được kể như bài học về một máy chủ lệch cấu hình so với các máy còn lại. Thay cả đội từ cùng một image làm loại lỗi đó khó xảy ra hơn, với điều kiện bạn kiểm được rằng không còn máy cũ nào đang nhận việc.</p>
<p><strong>Gõ nhầm máy thì sao?</strong> Tại GitLab.com ngày 31/01/2017, dữ liệu bị xoá nhầm trên máy CSDL chính khi đang xử lý sự cố nhân bản, và nhiều cơ chế sao lưu không chạy như tưởng. Máy CSDL không phải thứ "hỏng thì xoá dựng lại"; lớp bảo vệ cuối là bản sao lưu đã phục hồi thử.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Thay máy từ image sạch có thể cuốn trôi thứ kẻ tấn công cài trên máy. Nhưng: khoá và token đã bị đọc thì vẫn bị lộ, phải xoay (đổi mới); lỗ hổng trong ứng dụng hay trong image vẫn còn nguyên, máy mới bị vào lại; và nếu xoá máy ngay, bạn xoá luôn bằng chứng. Khi nghi bị xâm nhập: cắt máy khỏi mạng, chụp đĩa và giữ log trước, rồi mới thay.</p></div>

<h3>cuongthai.com đang ở đâu</h3>
<div class="note-ct"><p>cuongthai.com đã bất biến ở <strong>tầng ứng dụng</strong>: ảnh Docker build ở máy nhà, VPS chỉ kéo về và tráo container. Còn <strong>cái VPS</strong> bên dưới là máy sống lâu, giữ luôn PostgreSQL và Redis, tức không đạt câu thử "mất máy thì mất gì".</p>
<p>Sự cố 18/08/2026 (ảnh backend dựng nhầm Dockerfile, API trả 502 khoảng bảy phút) cho thấy "thay" không tự an toàn: thứ mới phải chạy được và được kiểm <em>trước khi</em> nhận người dùng. Cấu hình nginx bind-mount (gắn thẳng từ máy vào container) nằm ngoài ảnh là một phần trạng thái trên máy mà thay container không đụng tới.</p>
<p><strong>Khi nào đáng làm hơn?</strong> Hôm nay một VPS + Compose + script vẫn đủ; dựng hai máy cho blue-green nghĩa là trả thêm tiền mà dữ liệu vẫn là một điểm duy nhất. Việc đáng làm trước: sao lưu PostgreSQL đã phục hồi thử, đưa cấu hình máy vào mã, và diễn tập dựng lại (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">bài 12.4</a>). Thay cả máy đáng dùng khi dữ liệu đã tách khỏi máy ứng dụng và bạn cần hơn một máy. Tráo ở mức container: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy VPS 13.4</a>; hai máy sau load balancer: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2</a>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu intern ở dự án, bạn thường được giao việc kiểu "nâng image cho đội web". Việc của bạn gồm:</p>
<ul>
<li>Đổi số phiên bản image trong một PR, đính kèm plan. Không sửa tay trên console; sửa tay sinh drift (thực tế lệch khỏi mã, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>).</li>
<li>Đọc plan tìm <code>-</code> và <code>-/+</code> trên bất cứ thứ gì giữ dữ liệu. Thấy là dừng và hỏi.</li>
<li>dev → staging → prod, mỗi môi trường một state riêng; apply từ CI có người duyệt, không từ laptop.</li>
<li>Có runbook (sổ tay từng bước) cho thay máy CSDL, ghi rõ ai quyết định lùi và lùi bằng cách nào.</li>
<li>Trên AWS, đội máy thường nằm trong <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-2-auto-scaling">Auto Scaling group</a> và được thay lần lượt thay vì hai màu. Dự án dùng cloud nào thì câu hỏi vẫn là: kiểm gì trước khi chuyển, dữ liệu nằm đâu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Immutable infrastructure là gì, khác vá tại chỗ ra sao?"</strong><br>Mẫu: "Máy đã chạy thì không sửa; muốn đổi thì đúc image mới và thay máy. Được các máy giống nhau và lùi dễ; đổi lại vòng thay đổi lâu hơn và dữ liệu phải để ngoài máy."<br><em>Đào sâu:</em> "Vì sao vá tại chỗ lại sinh lệch?" Mỗi máy trải qua lịch sử lệnh khác nhau, có máy bị bỏ sót.<br><em>Lỗi hay gặp:</em> "Dùng Docker là cả hệ đã bất biến". Container được thay, máy chủ bên dưới có thể vẫn sửa tay.</p>
<p><strong>2 (intern → 1 năm). "Máy nào bạn không thay kiểu này?"</strong><br>Mẫu: "Máy giữ trạng thái chỉ mình nó có: CSDL, hàng đợi lưu trên đĩa. Muốn thay thì tách dữ liệu ra volume hoặc dùng dịch vụ quản lý, và chấp nhận quy trình riêng."<br><em>Đào sâu:</em> "Vì sao không cho hai PostgreSQL cùng dùng volume để khỏi dừng?" Một thư mục dữ liệu chỉ được một máy chủ PostgreSQL mở; muốn gần như không dừng thì dùng nhân bản (replication).<br><em>Lỗi hay gặp:</em> "bật <code>prevent_destroy</code> là an toàn". Nó không phải bản sao lưu.</p>
<p><strong>3 (1–2 năm). "Làm blue-green bằng Terraform thế nào?"</strong><br>Mẫu: "Hai nhóm máy bằng <code>for_each</code>, một biến chọn nhóm nhận lưu lượng; dựng, kiểm, chuyển, rồi mới xoá, mỗi việc một lần apply."<br><em>Đào sâu:</em> "Vì sao không gộp một lần apply?" Máy mới tạo xong chưa chắc phục vụ được, và không có điểm dừng để người kiểm.<br><em>Lỗi hay gặp:</em> coi <code>create_before_destroy</code> là blue-green. Nó chỉ đảo thứ tự, không giữ bản cũ để lùi.</p>
<p><strong>4 (3+ năm). "Bản mới có đổi cấu trúc CSDL. Lùi thế nào?"</strong><br>Mẫu: "Tách thành các bước tương thích: thêm cột trước, phát hành mã dùng cả cũ lẫn mới, bỏ cột cũ ở lần sau. Khi đó gạt về máy cũ vẫn chạy."<br><em>Đào sâu:</em> "Vì sao không restore bản sao lưu để lùi?" Mất mọi dữ liệu ghi sau lúc sao lưu.<br><em>Lỗi hay gặp:</em> chỉ nói chuyện lùi image mà quên dữ liệu.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm lab <code>im93/web</code> từ bước 1 tới bước 6. Trước mỗi lần apply, viết ra giấy bạn đoán sẽ thấy ký hiệu nào.</li>
<li>Thử gộp: thêm màu mới dùng image <code>web-2026.12.07</code> và chuyển <code>live</code> trong cùng một lần. Chạy <code>terraform output serving</code> sau khi apply lỗi.</li>
<li>Làm lab <code>im93/disk</code>, chạy <code>node disk.mjs list</code> trước và sau khi đổi <code>image</code>.</li>
<li>Lấy một dự án của bạn (đồ án nhóm LabFlow chẳng hạn), lập bảng "thứ đang nằm trên máy → mất gì → chuyển đi đâu" với ít nhất năm dòng.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 vẫn in ra màu cũ; bước 3 cho thấy <code>server-disk/  (empty)</code> trong khi <code>data-volume/orders.txt</code> còn 2 dòng; bảng ở bước 4 có đủ năm dòng và bạn trả lời được máy nào thay được ngay hôm nay.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Immutable (bất biến)</span><span class="v">Không sửa máy đang chạy, chỉ thay bằng máy mới.</span></div>
<div class="kv"><span class="k">Stateless (không giữ trạng thái)</span><span class="v">Mất máy không mất gì mà chỉ nó có.</span></div>
<div class="kv"><span class="k">Blue-green (xanh–lục)</span><span class="v">Hai bộ máy, gạt lưu lượng từ bộ này sang bộ kia.</span></div>
<div class="kv"><span class="k">Volume (ổ đĩa rời)</span><span class="v">Đĩa sống độc lập, gắn vào máy nào cần.</span></div>
<div class="kv"><span class="k">Health check (kiểm sức khoẻ)</span><span class="v">Phép thử cho biết máy phục vụ được chưa.</span></div>
<div class="kv"><span class="k">Rollback (lùi bản)</span><span class="v">Đưa người dùng về bản trước; không tự lùi dữ liệu.</span></div>
<div class="kv"><span class="k">-replace (ép thay)</span><span class="v">Yêu cầu Terraform thay một tài nguyên dù mã không đổi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bất biến là thay chứ không vá: đúc, dựng song song, kiểm, chuyển, rồi mới bỏ máy cũ.</li>
<li>Câu thử trước khi thay: "máy này biến mất ngay bây giờ thì ta mất gì?".</li>
<li>Tách ba việc dựng, chuyển, xoá thành ba lần apply; lúc chuyển, plan chỉ nên có <code>~</code> ở lớp phía trước.</li>
<li>Thay máy là mất đĩa của máy đó; dữ liệu phải ở volume hay dịch vụ riêng, và vẫn cần bản sao lưu đã phục hồi thử.</li>
<li>PostgreSQL bản minor thay chương trình được, bản major cần chuyển dữ liệu; cùng major vẫn phải kiểm kiến trúc CPU, UID và thư viện collation.</li>
</ul>
<p>Đọc tiếp: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-4-lab">9.4 — Lab chương 9</a> · <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">Docker 7.2 — Volume</a> · <a href="/courses/docker/learn?lessonSlug=dk-11-4-cap-nhat-quay-lui">Docker 11.4 — Cập nhật và quay lui</a></p>
<a class="link-card" href="https://martinfowler.com/bliki/ImmutableServer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ImmutableServer — Kief Morris (2013)</span><span class="lc-sub">Bài gốc: thay thay vì sửa, và phần xử lý dữ liệu.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/bliki/PhoenixServer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">PhoenixServer — Martin Fowler (2012)</span><span class="lc-sub">Vì sao nên định kỳ đốt máy rồi dựng lại.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform — lifecycle</span><span class="lc-sub">create_before_destroy, prevent_destroy, replace_triggered_by và các giới hạn.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Terraform — lệnh plan</span><span class="lc-sub">Tuỳ chọn -replace và -out.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/upgrading.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — nâng cấp cụm</span><span class="lc-sub">Khác nhau giữa bản minor và major.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/backup-file.html" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — sao lưu mức hệ tệp</span><span class="lc-sub">Vì sao không chép thư mục dữ liệu khi máy chủ đang chạy.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — postmortem sự cố CSDL 31/01/2017</span><span class="lc-sub">Sao lưu chỉ có giá trị khi đã diễn tập phục hồi.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — 🧪 Lab 9: replace a server without losing orders + Milestone 9|||9.4 — 🧪 Lab 9: thay máy chủ mà không mất đơn hàng + Mốc dự án 9",
      slug: "iac-9-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Qua bốn PR: viết lại user-data, chặn phát hành image hỏng, tách dữ liệu và chuyển xanh–lục bằng Terraform, viết cửa kiểm plan; có máy chấm 8 tiêu chí và mốc dự án 9.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4 · Chapter 9 lab + Project milestone 9</span>
<h2>Replace a server without losing a single order: four PRs from one "pet" to two replaceable machines</h2>
<p class="lead">You inherit a single server: its boot sheet is wrong, a broken image (template disk) can still be released, and the orders live on the machine's own disk. When you finish, your output proves that users moved to a new machine, the way back still exists, and a dangerous plan is stopped before apply.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform 1.5.7 or newer, Node 22+, Git, <code>jq</code> (a command-line JSON reader), bash or zsh (on Windows use WSL2). <code>npm install</code> needs the network once. No cloud account.</p>
<div class="callout warn"><p><strong>Three kinds of content in this lab.</strong> (1) <em>Really run</em> on the authoring machine (macOS arm64, Node 26.8.1, Terraform 1.5.7): every <code>terraform</code> and <code>node</code> command that has an output block. (2) <em>Simulated</em>: <code>terraform_data</code> (a built-in Terraform resource that creates nothing in any cloud) plays the servers, the disk and the traffic switch; folders under <code>cloud/</code> play the disks; the two <code>candidates/</code> folders play Packer results and test results. <code>grade.mjs</code> is a home-made checker, not <code>cloud-init schema</code>. (3) <em>Not run</em>: virtual machines, cloud-init, Packer, a real cloud.</p></div>

<h3>The situation: a machine nobody dares to touch</h3>
<p>This situation is invented. In your first internship week you get the infrastructure repository of LabFlow (a system for booking lab rooms and borrowing equipment). The ticket says:</p>
<blockquote><p>"Move the web server to the new image. Do not lose any equipment order. And not like last time, when a broken image got through."</p></blockquote>
<p>Everyday picture: you move a restaurant to a new house while guests are still eating. The cash box must not be in the house you are about to demolish. Power and water in the new house are checked before you walk guests over. And you keep the old house for a few days in case the new roof leaks.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1 — A rollback that works</a>: a rollback is only real while the old version still exists and has been tried. This lab does not re-teach application rollback. It makes you keep the way back at the server level, with Terraform.</p></div>
<table>
<thead><tr><th>Chapter 9 lesson</th><th>Where the lab uses it</th></tr></thead>
<tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1 cloud-init</a></td><td>PR 1: rewrite the user data (the text sent along when a machine is created)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">9.2 Packer</a></td><td>PR 2: release only tested builds; pin versions</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3 Immutable infrastructure</a></td><td>PR 3: move data out, build blue-green; PR 4: let a program read the plan</td></tr>
</tbody>
</table>
<p>The lab also reuses <code>moved</code> (a block saying "this resource has a new address, do not rebuild it") from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a> and <code>prevent_destroy</code> (a rule that blocks deletion) from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">A new boot sheet</span><span class="lz-d">Write boot/v1, leave v0 alone. Criteria C1–C2.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">The release door</span><span class="lz-d">release.mjs records only builds that passed their tests. C3.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Move data, replace machine</span><span class="lz-d">Separate volume, moved, blue-green, pinned versions. C4–C7.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">The plan gate</span><span class="lz-d">gate.mjs reads the plan as JSON and can say "stop". C8.</span></div>
</div>
<p>A PR (pull request: a proposal to merge code that someone else reads first) may simply be a separate commit with a description if you work alone.</p>

<h3>Requirements</h3>
<ol>
<li>Create <code>boot/v1.yaml.tftpl</code>: correct first line, no unknown keys, SSH password login off (both <code>ssh_pwauth</code> and a drop-in named <code>0x-</code>, an extra config file with a low leading number). The grader only accepts the top-level keys <code>users</code>, <code>ssh_pwauth</code>, <code>disable_root</code>, <code>package_update</code>, <code>packages</code>, <code>write_files</code>, <code>runcmd</code>; real cloud-init has many more. <strong>Do not edit <code>boot/v0.yaml.tftpl</code></strong>.</li>
<li>No secret in v1; files owned by a newly created user need <code>defer</code> (written late); file modes are quoted strings.</li>
<li><code>node release.mjs &lt;manifest&gt; &lt;ledger&gt; &lt;test-result&gt;</code> records a build only when the test passed, is about that version, and the version is new. When refused: exit code 1, ledger unchanged. <strong>Once it works, release <code>candidates/good</code> into <code>releases.json</code> yourself</strong> with your own script (and try <code>candidates/bad</code> to watch it get refused). The image <code>2026.12.09-d4e5f60</code> that green pins in PR 3 is in the ledger only because of this step; without it C4 and the green machine's <code>precondition</code> fail.</li>
<li>No <code>"latest"</code> left in the configuration. Every server pins a version that is in the ledger; an unknown version is stopped at <code>plan</code> with <code>not in the release ledger</code>.</li>
<li>Orders live on <code>terraform_data.volume</code> (a separate disk) with <code>prevent_destroy</code>, all three of them.</li>
<li>The running machine becomes <code>terraform_data.server["blue"]</code> <strong>without being rebuilt</strong> (same <code>id</code>).</li>
<li><code>green</code> serves, <code>blue</code> still exists. When <code>failed_health</code> contains the target colour, <code>plan</code> must fail with <code>failed its health check</code>.</li>
<li>Write <code>gate.mjs &lt;plan.json&gt;</code>: exit 0 means pass, 2 means a person must look, 1 means it could not check. Stop when: the data volume is destroyed; the serving machine is destroyed or replaced; one apply both builds a machine and sends users to it. Exit 1 (could not check) when: the plan has no <code>terraform_data.router</code>, the plan has <code>"errored": true</code>, or the file is not JSON; the grader tries all three.</li>
</ol>
<h4>Interface contract (the grader looks for exactly these names)</h4>
<p>PR 3 and PR 4 cannot be done alone if you must guess names, so this is the full list of what <code>grade.mjs</code> reads. Outside this table, name things as you like.</p>
<table>
<thead><tr><th>Name</th><th>It must be</th><th>Read by</th></tr></thead>
<tbody>
<tr><td><code>variable "fleet"</code></td><td><code>map(object({ image = string, boot = string, disk = string }))</code>; the keys are the colours <code>blue</code>, <code>green</code>. <code>image</code>: a version in the ledger; <code>boot</code>: a file name in <code>boot/</code> without the extension (<code>v0</code>, <code>v1</code>); <code>disk</code>: a subfolder of <code>cloud/</code></td><td>C4 (<code>-var fleet=…</code>), C7</td></tr>
<tr><td><code>variable "live"</code></td><td>The string <code>"blue"</code> or <code>"green"</code>: the colour that receives users</td><td>C4, C7 (<code>-var live=…</code>)</td></tr>
<tr><td><code>variable "failed_health"</code></td><td>A set of strings, default empty. When it contains the target colour the plan must fail with <code>failed its health check</code></td><td>C7 (<code>-var 'failed_health=["green"]'</code>)</td></tr>
<tr><td><code>terraform_data.server["blue"]</code> and <code>["green"]</code></td><td><code>for_each = var.fleet</code>; <code>input = "cloud/&lt;disk&gt;"</code>. For blue not to be replaced, both elements of <code>triggers_replace</code> (the image id from the ledger, the <code>sha256</code> of the rendered boot sheet) must produce exactly the old values. A version missing from the ledger makes the plan fail with <code>not in the release ledger</code></td><td>C4, C6, C7, C8</td></tr>
<tr><td><code>terraform_data.router</code></td><td><code>input = { colour = var.live, … }</code> (C7 reads <code>output.colour</code>, <code>gate.mjs</code> reads <code>input.colour</code> in the plan); has a <code>precondition</code> that blocks a colour listed in <code>failed_health</code></td><td>C7, C8</td></tr>
<tr><td><code>terraform_data.volume</code></td><td><code>input = "cloud/data-volume"</code>; <code>prevent_destroy = true</code> written in <code>main.tf</code>; holds <code>order-1</code> to <code>order-3</code></td><td>C5, C8</td></tr>
<tr><td>The old machine</td><td><code>terraform_data.web</code> renamed to <code>server["blue"]</code> through a <code>moved { … }</code> block in <code>main.tf</code>; blue uses the disk <code>web-disk</code>; <code>.lab-original-id</code> is the <code>id</code> saved at the start</td><td>C6</td></tr>
<tr><td><code>terraform.tfvars</code></td><td>One line per machine containing <code>image = "…"</code>. Blue: <code>2026.12.01-8f4b2d7</code>, <code>v0</code>, <code>web-disk</code>. Green: <code>2026.12.09-d4e5f60</code>, <code>v1</code>, <code>green-disk</code>. At the end of the lab <code>live = "green"</code></td><td>C4, C7</td></tr>
<tr><td><code>main.tf</code></td><td>The string <code>"latest"</code> appears nowhere</td><td>C4</td></tr>
</tbody>
</table>
<div class="callout ok"><p><strong>The lab's data model (one model, used consistently).</strong> Orders live on ONE shared volume <code>cloud/data-volume</code>; blue and green both connect to it (the router records <code>data = cloud/data-volume</code>). <code>web-disk</code> and <code>green-disk</code> are only each machine's own disk: after the copy in PR 3a, <code>web-disk</code> is a frozen copy, <code>green-disk</code> is empty, and nobody writes new orders to either. Consequence: moving <code>live</code> back to blue still shows every order written after the switch, with nothing to copy back. This is a toy model with no real application reading the volume; in a real cloud a block volume usually attaches to one machine only, so a "shared volume" has to be a separate database machine or a managed service.</p></div>
<p>The "way back" of a PR is how you return if the PR is wrong. With infrastructure, <code>git revert</code> (a commit that undoes another) changes code only, not machines:</p>
<table>
<thead><tr><th>What you changed</th><th>Is reverting the commit enough?</th><th>What is left to do</th></tr></thead>
<tbody>
<tr><td>Switched <code>live</code> to green</td><td>No</td><td>Apply; the plan should only modify the router</td></tr>
<tr><td>Released an image into the ledger</td><td>For the ledger yes, for images already pulled no</td><td>Change the pin everywhere that uses it</td></tr>
<tr><td>Removed the blue machine</td><td>No</td><td>Apply creates a <em>new</em> machine; the old disk does not return</td></tr>
<tr><td>Orders written to the shared volume after the switch</td><td>Nothing to do with Git; moving <code>live</code> back loses nothing (blue uses the same volume)</td><td>Only a worry when the new version changed the data <em>format</em> in a way the old one cannot read: then you need a backup taken before the switch</td></tr>
</tbody>
</table>

<h3>Starter code</h3>
<pre><code class="language-bash">mkdir -p ~/iac-lab/lab94 &amp;&amp; cd ~/iac-lab/lab94
mkdir -p boot candidates/bad candidates/good
npm install js-yaml@4</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">main.tf</span><span class="lz-v">One single server; image chosen by "latest"</span></div>
<div class="lz-layer"><span class="lz-k">boot/v0.yaml.tftpl</span><span class="lz-v">The user data the running machine received</span></div>
<div class="lz-layer"><span class="lz-k">releases.json</span><span class="lz-v">Release ledger: images that may be used</span></div>
<div class="lz-layer"><span class="lz-k">candidates/</span><span class="lz-v">Two fresh builds: one fails its test, one passes</span></div>
<div class="lz-layer"><span class="lz-k">release.mjs · shop.mjs · grade.mjs</span><span class="lz-v">Release script (wrong today) · toy disks · grader</span></div>
</div>
<p><strong><code>main.tf</code></strong></p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "image_version" {
  type    = string
  default = "latest"
}

variable "ssh_public_key" {
  type    = string
  default = "ssh-ed25519 REPLACE_WITH_YOUR_PUBLIC_KEY iac-lab"
}

locals {
  builds = jsondecode(file("&#36;{path.module}/releases.json")).builds
  images = { for b in local.builds : b.custom_data.image_version =&gt; b.artifact_id }
  newest = [for b in local.builds : b.custom_data.image_version if b.build_time == max(local.builds[*].build_time...)][0]
  chosen = var.image_version == "latest" ? local.newest : var.image_version
}

# The only server. Its orders live on its own disk.
resource "terraform_data" "web" {
  input = "cloud/web-disk"
  triggers_replace = [
    local.images[local.chosen],
    sha256(templatefile("&#36;{path.module}/boot/v0.yaml.tftpl", { ssh_public_key = var.ssh_public_key })),
  ]

  provisioner "local-exec" {
    command = "node shop.mjs make &#36;{self.input}"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "node shop.mjs wipe &#36;{self.input}"
  }
}

output "serving" {
  value = "web -&gt; &#36;{local.chosen}"
}</code></pre>
<p><strong><code>boot/v0.yaml.tftpl</code></strong></p>
<pre><code class="language-yaml">#cloud-config
users:
  - default
  - name: deploy
    groups: sudo
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - "&#36;{ssh_public_key}"

package:
  - nginx

write_files:
  - path: /etc/ssh/sshd_config.d/70-labflow.conf
    content: |
      PasswordAuthentication no
  - path: /home/deploy/app.env
    owner: deploy:deploy
    permissions: 0644
    content: |
      DB_PASSWORD=DEMO-not-a-real-password</code></pre>
<p>The ledger holds two versions. The image IDs are fake.</p>
<p><strong><code>releases.json</code></strong></p>
<pre><code class="language-json">{
  "builds": [
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1795000000,
      "files": null,
      "artifact_id": "100000001",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000001",
      "custom_data": {
        "image_version": "2026.11.18-3c9e1a2"
      }
    },
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1796100000,
      "files": null,
      "artifact_id": "100000002",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000002",
      "custom_data": {
        "image_version": "2026.12.01-8f4b2d7"
      }
    }
  ]
}</code></pre>
<p><strong><code>candidates/bad/manifest.json</code></strong></p>
<pre><code class="language-json">{
  "builds": [
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1796700000,
      "files": null,
      "artifact_id": "100000003",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000003",
      "custom_data": {
        "image_version": "2026.12.08-b71c0e4"
      }
    }
  ]
}</code></pre>
<p><strong><code>candidates/bad/smoke.json</code></strong></p>
<pre><code class="language-json">{
  "image_version": "2026.12.08-b71c0e4",
  "passed": false,
  "note": "nginx -t failed"
}</code></pre>
<p><strong><code>candidates/good/manifest.json</code></strong></p>
<pre><code class="language-json">{
  "builds": [
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1796800000,
      "files": null,
      "artifact_id": "100000004",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000004",
      "custom_data": {
        "image_version": "2026.12.09-d4e5f60"
      }
    }
  ]
}</code></pre>
<p><strong><code>candidates/good/smoke.json</code></strong></p>
<pre><code class="language-json">{
  "image_version": "2026.12.09-d4e5f60",
  "passed": true,
  "note": "nginx -t ok, version file ok"
}</code></pre>
<p><strong><code>release.mjs</code></strong></p>
<pre><code class="language-javascript">// release.mjs &lt;manifest.json&gt; &lt;releases.json&gt; &lt;smoke.json&gt;
// Handed over as is: it copies whatever Packer built into the release ledger.
import fs from 'node:fs';

const [manifestPath, ledgerPath] = process.argv.slice(2);
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const ledger = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));

ledger.builds.push(...manifest.builds);
fs.writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2) + '&#92;n');
console.log(&#96;RELEASED &#36;{manifest.builds[0].custom_data.image_version}&#96;);</code></pre>
<p>Copy <code>shop.mjs</code> and <code>grade.mjs</code> as they are. <code>shop.mjs</code> only touches folders under <code>cloud/</code>.</p>
<p><strong><code>shop.mjs</code></strong></p>
<pre><code class="language-javascript">// Toy disks: real folders under ./cloud. Nothing outside it is touched.
import fs from 'node:fs';
import path from 'node:path';

const [action, a, b] = process.argv.slice(2);
const root = path.resolve('cloud');

function inside(p) {
  const full = path.resolve(p);
  if (!full.startsWith(root + path.sep)) throw new Error(&#96;refusing: &#36;{p} is outside ./cloud&#96;);
  return full;
}
const orders = (disk) =&gt; {
  const file = path.join(root, disk, 'orders.txt');
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim().split('&#92;n') : [];
};

if (action === 'make') fs.mkdirSync(inside(a), { recursive: true });
if (action === 'wipe') fs.rmSync(inside(a), { recursive: true, force: true });
if (action === 'order') fs.appendFileSync(inside(path.join('cloud', a, 'orders.txt')), &#96;&#36;{b}&#92;n&#96;);
if (action === 'copy') {
  // Copy, then read both sides back. Never overwrite a disk that already has data.
  if (orders(b).length &gt; 0) throw new Error(&#96;refusing: &#36;{b} already has orders&#96;);
  fs.copyFileSync(inside(path.join('cloud', a, 'orders.txt')), inside(path.join('cloud', b, 'orders.txt')));
  const same = orders(a).join() === orders(b).join();
  console.log(&#96;copied &#36;{a} -&gt; &#36;{b}: &#36;{orders(b).length} order(s), identical=&#36;{same}&#96;);
}
if (action === 'list') {
  for (const disk of fs.readdirSync(root).sort()) {
    const rows = orders(disk);
    console.log(&#96;&#36;{disk.padEnd(12)} &#36;{rows.length} order(s) &#36;{rows.join(', ')}&#96;);
  }
}</code></pre>
<p><strong><code>grade.mjs</code></strong></p>
<pre><code class="language-javascript">// The grader: eight checks. Run it from the lab folder after terraform init: node grade.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import yaml from 'js-yaml';

const run = (cmd, args) =&gt; spawnSync(cmd, args, { encoding: 'utf8', timeout: 60000 });
const read = (p) =&gt; fs.readFileSync(p, 'utf8');
const json = (p) =&gt; JSON.parse(read(p));
const need = (ok, why) =&gt; {
  if (!ok) throw new Error(why);
};
const resources = () =&gt; JSON.parse(run('terraform', ['show', '-json']).stdout).values?.root_module?.resources ?? [];
const res = (address) =&gt; resources().find((r) =&gt; r.address === address)?.values;
const userData = () =&gt; {
  need(fs.existsSync('boot/v1.yaml.tftpl'), 'boot/v1.yaml.tftpl does not exist yet');
  const text = read('boot/v1.yaml.tftpl').replaceAll('&#36;{ssh_public_key}', 'ssh-ed25519 KEY');
  return { text, doc: yaml.load(text) };
};

const checks = {
  'C1 v1 user data: header, known keys, SSH closed to passwords': () =&gt; {
    const { text, doc } = userData();
    need(text.startsWith('#cloud-config&#92;n'), 'line 1 is not #cloud-config');
    const known = ['users', 'ssh_pwauth', 'disable_root', 'package_update', 'packages', 'write_files', 'runcmd'];
    const odd = Object.keys(doc).filter((k) =&gt; !known.includes(k));
    need(odd.length === 0, &#96;unknown key: &#36;{odd.join(', ')}&#96;);
    need(doc.ssh_pwauth === false, 'ssh_pwauth is not false');
    const dropIn = (doc.write_files ?? []).find((f) =&gt; /sshd_config&#92;.d&#92;/0&#92;d-/.test(f.path));
    need(dropIn?.content.includes('PasswordAuthentication no'), 'no 0x- sshd drop-in that turns passwords off');
  },
  'C2 v1 user data: no secret, defer where needed, quoted modes': () =&gt; {
    const { text, doc } = userData();
    need(!/PASSWORD=|SECRET|TOKEN|PRIVATE KEY/.test(text), 'something that looks like a secret');
    const names = (doc.users ?? []).filter((u) =&gt; typeof u === 'object').map((u) =&gt; u.name);
    for (const f of doc.write_files ?? []) {
      need(f.permissions === undefined || typeof f.permissions === 'string', &#96;&#36;{f.path}: mode is not a quoted string&#96;);
      need(!names.includes(String(f.owner ?? 'root').split(':')[0]) || f.defer === true, &#96;&#36;{f.path}: needs defer&#96;);
    }
  },
  'C3 release.mjs publishes only a tested, new version': () =&gt; {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rel-'));
    const ledger = path.join(dir, 'releases.json');
    const file = (name, data) =&gt; {
      fs.writeFileSync(path.join(dir, name), JSON.stringify(data));
      return path.join(dir, name);
    };
    const build = (v) =&gt; ({ builds: [{ build_time: 2, artifact_id: '9', custom_data: { image_version: v } }] });
    const attempt = (manifest, smoke) =&gt; {
      const before = read(ledger);
      const r = run(process.execPath, ['release.mjs', manifest, ledger, smoke]);
      return { code: r.status, changed: read(ledger) !== before };
    };
    try {
      file('releases.json', build('old'));
      const m = file('m.json', build('new'));
      const cases = [
        ['smoke failed', attempt(m, file('s1.json', { image_version: 'new', passed: false }))],
        ['smoke of another version', attempt(m, file('s2.json', { image_version: 'x', passed: true }))],
        ['no smoke file', attempt(m, path.join(dir, 'missing.json'))],
      ];
      for (const [name, r] of cases) need(r.code === 1 &amp;&amp; !r.changed, &#96;&#36;{name}: exit &#36;{r.code}, ledger changed=&#36;{r.changed}&#96;);
      const good = attempt(m, file('s3.json', { image_version: 'new', passed: true }));
      need(good.code === 0 &amp;&amp; good.changed, 'a good build was not released');
      const twice = attempt(m, path.join(dir, 's3.json'));
      need(twice.code === 1 &amp;&amp; !twice.changed, 'the same version was released twice');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
  'C4 versions are pinned and checked against the ledger': () =&gt; {
    need(!read('main.tf').includes('"latest"'), 'main.tf still understands "latest"');
    need(fs.existsSync('terraform.tfvars'), 'no terraform.tfvars');
    const released = json('releases.json').builds.map((b) =&gt; b.custom_data.image_version);
    const pins = [...read('terraform.tfvars').matchAll(/image&#92;s*=&#92;s*"([^"]+)"/g)].map((m) =&gt; m[1]);
    need(pins.length &gt; 0 &amp;&amp; pins.every((v) =&gt; released.includes(v)), &#96;pinned: &#36;{pins.join(', ') || 'nothing'}&#96;);
    const bogus = 'fleet={blue={image="2000.01.01-0000000",boot="v0",disk="web-disk"}}';
    const r = run('terraform', ['plan', '-input=false', '-no-color', '-var', bogus, '-var', 'live=blue']);
    need(r.status !== 0 &amp;&amp; r.stderr.includes('not in the release ledger'), 'an unknown version is not refused');
  },
  'C5 orders live on a protected data volume': () =&gt; {
    need(res('terraform_data.volume'), 'no terraform_data.volume in state');
    need(/prevent_destroy&#92;s*=&#92;s*true/.test(read('main.tf')), 'no prevent_destroy');
    const file = 'cloud/data-volume/orders.txt';
    need(fs.existsSync(file), 'the volume has no orders');
    for (const id of ['order-1', 'order-2', 'order-3']) need(read(file).includes(id), &#96;&#36;{id} is missing&#96;);
  },
  'C6 the old server became blue without being rebuilt': () =&gt; {
    need(/moved&#92;s*&#92;{/.test(read('main.tf')), 'no moved block');
    need(fs.existsSync('.lab-original-id'), '.lab-original-id is missing');
    const now = res('terraform_data.server["blue"]')?.id;
    need(now === read('.lab-original-id').trim(), 'blue is not the machine you started with');
  },
  'C7 green serves, blue waits, an unhealthy target is refused': () =&gt; {
    const router = res('terraform_data.router')?.output;
    need(router?.colour === 'green', 'the router does not point at green');
    need(res('terraform_data.server["blue"]'), 'blue is gone: no quick way back');
    const r = run('terraform', ['plan', '-input=false', '-no-color', '-var', 'failed_health=["green"]']);
    need(r.status !== 0 &amp;&amp; r.stderr.includes('failed its health check'), 'a failed health check does not stop the plan');
  },
  'C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check': () =&gt; {
    need(fs.existsSync('gate.mjs'), 'gate.mjs does not exist yet');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
    const change = (address, actions, before, after) =&gt; ({ address, change: { actions, before, after } });
    const router = (from, to) =&gt;
      change('terraform_data.router', [from === to ? 'no-op' : 'update'], { input: { colour: from } }, { input: { colour: to } });
    const server = (colour, ...actions) =&gt; change(&#96;terraform_data.server["&#36;{colour}"]&#96;, actions, {}, {});
    const cases = [
      ['nothing risky', 0, [router('green', 'green'), server('blue', 'delete', 'create')]],
      ['switch only', 0, [router('green', 'blue'), server('blue', 'no-op')]],
      ['live server replaced', 2, [router('green', 'green'), server('green', 'delete', 'create')]],
      ['live server removed', 2, [router('green', 'green'), server('green', 'delete')]],
      ['volume destroyed', 2, [router('green', 'green'), change('terraform_data.volume', ['delete'], {}, null)]],
      ['build and switch at once', 2, [router('blue', 'green'), server('green', 'create')]],
      ['no router in the plan', 1, [server('blue', 'no-op')]],
    ];
    try {
      const file = path.join(dir, 'plan.json');
      for (const [name, want, resource_changes] of cases) {
        fs.writeFileSync(file, JSON.stringify({ resource_changes }));
        const got = run(process.execPath, ['gate.mjs', file]).status;
        need(got === want, &#96;&#36;{name}: exit &#36;{got}, expected &#36;{want}&#96;);
      }
      fs.writeFileSync(file, JSON.stringify({ errored: true, resource_changes: cases[0][2] }));
      need(run(process.execPath, ['gate.mjs', file]).status === 1, 'a failed plan must exit 1');
      fs.writeFileSync(file, 'not json');
      need(run(process.execPath, ['gate.mjs', file]).status === 1, 'a broken file must exit 1');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
};

let passed = 0;
for (const [name, check] of Object.entries(checks)) {
  try {
    check();
    passed++;
    console.log(&#96;PASS  &#36;{name}&#96;);
  } catch (e) {
    console.log(&#96;FAIL  &#36;{name}  &lt;- &#36;{e.message.split('&#92;n')[0]}&#96;);
  }
}
console.log(&#96;&#36;{passed}/8 checks pass&#96;);
process.exitCode = passed === 8 ? 0 : 1;</code></pre>
<p><strong><code>.gitignore</code></strong></p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
tfplan
plan.json
cloud/
node_modules/
package.json
package-lock.json
.lab-original-id</code></pre>
<p>Build the server, record three equipment orders, and <strong>save the machine's <code>id</code></strong> (C6 needs it):</p>
<pre><code class="language-bash">git init -q &amp;&amp; git add -A &amp;&amp; git commit -qm "start: handed over"
terraform init
terraform apply                      # read the plan, then type yes
for id in order-1 order-2 order-3; do node shop.mjs order web-disk $id; done
terraform show -json | jq -r '.values.root_module.resources[]
  | select(.address=="terraform_data.web").values.id' &gt; .lab-original-id
node shop.mjs list
node grade.mjs</code></pre>
<p>The last two commands on the authoring machine (<code>apply</code> ran with <code>-auto-approve</code>, which skips the question, so the output could be recorded):</p>
<div class="out">$ node shop.mjs list
web-disk     3 order(s) order-1, order-2, order-3</div>
<div class="out">$ node grade.mjs
FAIL  C1 v1 user data: header, known keys, SSH closed to passwords  &lt;- boot/v1.yaml.tftpl does not exist yet
FAIL  C2 v1 user data: no secret, defer where needed, quoted modes  &lt;- boot/v1.yaml.tftpl does not exist yet
FAIL  C3 release.mjs publishes only a tested, new version  &lt;- smoke failed: exit 0, ledger changed=true
FAIL  C4 versions are pinned and checked against the ledger  &lt;- main.tf still understands "latest"
FAIL  C5 orders live on a protected data volume  &lt;- no terraform_data.volume in state
FAIL  C6 the old server became blue without being rebuilt  &lt;- no moved block
FAIL  C7 green serves, blue waits, an unhealthy target is refused  &lt;- the router does not point at green
FAIL  C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check  &lt;- gate.mjs does not exist yet
0/8 checks pass
exit=1</div>
<p>Before fixing anything, see why this is urgent. Release the <em>broken</em> build with the inherited script, then only <code>plan</code>, <strong>do not apply</strong>:</p>
<pre><code class="language-bash">node release.mjs candidates/bad/manifest.json releases.json candidates/bad/smoke.json
terraform plan
git checkout releases.json           # put the ledger back</code></pre>
<div class="out">$ node release.mjs candidates/bad/manifest.json releases.json candidates/bad/smoke.json
RELEASED 2026.12.08-b71c0e4
$ terraform plan
…
  # terraform_data.web must be replaced
-/+ resource "terraform_data" "web" {
      ~ id               = "e214d588-e78b-699d-5880-1fb7c1e751b9" -&gt; (known after apply)
      ~ output           = "cloud/web-disk" -&gt; (known after apply)
      ~ triggers_replace = [
          - "100000002",
          + "100000003",
            "3cb9c65e7bad5947b0ab0c46903b61ea3503fd67a6fcbb412f4c44d604e56aaf",
        ]
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Read three things. A build that failed its test still says <code>RELEASED</code>. Nobody edited <code>main.tf</code>, yet "latest" changed the plan. And <code>-/+</code> means the machine is destroyed and created again, together with the disk that holds three orders.</p>
<div class="callout danger"><p>In the lab, applying that plan really deletes the <code>cloud/web-disk</code> folder. In a cloud it is the machine's disk. Your infrastructure is one <code>yes</code> away from that.</p></div>

<h3>Hints in three levels</h3>
<p>Read level 1 only after 15 stuck minutes. Each level is more specific than the one before.</p>
<h4>Level 1 — how to think</h4>
<ul>
<li>PR 1: what happens if you change one word in the boot sheet of the <em>running</em> machine? Look at <code>triggers_replace</code>.</li>
<li>PR 2: "built" and "allowed to be used" are two different things. Who tells them apart?</li>
<li>PR 3: what must outlive every machine? How can Terraform know the old machine and <code>blue</code> are the same one?</li>
<li>PR 4: a person reading a 300-line plan at 11 pm can miss a <code>-</code>. What can a program read?</li>
</ul>
<h4>Level 2 — tools to use</h4>
<ul>
<li>PR 1: copy v0 to v1 and edit v1. Run <code>node grade.mjs</code> and read each FAIL sentence.</li>
<li>PR 2: read all three files inside <code>try/catch</code>; set <code>process.exitCode</code>; write the ledger to a temporary file, then rename.</li>
<li>PR 3: three small steps. (a) only add the volume, apply, then <code>node shop.mjs copy web-disk data-volume</code>. (b) switch to <code>for_each</code> with <code>moved</code>. (c) add green, and only then change <code>live</code>.</li>
<li>PR 4: <code>terraform plan -out=tfplan</code>, then <code>terraform show -json tfplan</code>; look at <code>resource_changes[].change.actions</code>, <code>before</code>, <code>after</code>.</li>
</ul>
<h4>Level 3 — close to the solution</h4>
<ul>
<li>PR 1: <code>package:</code> is an unknown key (the right one is <code>packages:</code>); <code>app.env</code> must not be in user data; rename the drop-in to <code>01-labflow.conf</code>.</li>
<li>PR 3a: after PR 2, "latest" points at the new build. When applying the volume step, pass <code>-var=image_version=2026.12.01-8f4b2d7</code> so the server stays put.</li>
<li>PR 3b: in <code>main.tf</code> <strong>remove</strong> the variable <code>image_version</code> and the locals <code>newest</code>, <code>chosen</code> (C4 forbids any <code>"latest"</code> string), add the variables <code>fleet</code>, <code>live</code>, the <code>for_each</code> and the <code>moved</code> block (names and types: the "Interface contract" table in Requirements). Skeleton:</li>
</ul>
<pre><code class="language-hcl">resource "terraform_data" "server" {
  for_each = var.fleet
  input    = "cloud/&#36;{each.value.disk}"
  # triggers_replace: the same two elements as the old machine, taken from each.value
}

moved {
  from = terraform_data.web
  to   = terraform_data.server["blue"]
}</code></pre>
<ul>
<li>PR 3b (continued): in <code>terraform.tfvars</code>, <code>blue = { image = "2026.12.01-8f4b2d7", boot = "v0", disk = "web-disk" }</code>. Both elements of <code>triggers_replace</code> must produce <em>exactly the old values</em>, and <code>input</code> is still <code>cloud/web-disk</code>.</li>
<li>PR 3c: the router's <code>precondition</code> (a condition that must hold before acting) is <code>!contains(var.failed_health, var.live)</code>.</li>
<li>PR 4: the serving colour is the router's <code>before.input.colour</code>; with no router in state yet, take <code>after</code>. A replacement shows as <code>delete,create</code> or <code>create,delete</code>, so searching for <code>delete</code> is enough.</li>
</ul>

<h3>Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>How it is checked</th><th>Points</th></tr></thead>
<tbody>
<tr><td>C1 v1 opens the right door</td><td><code>grade.mjs</code></td><td>1</td></tr>
<tr><td>C2 v1 has no secret, defer, modes</td><td><code>grade.mjs</code></td><td>1</td></tr>
<tr><td>C3 only tested builds are released</td><td><code>grade.mjs</code> runs five cases</td><td>1</td></tr>
<tr><td>C4 pinned and checked against the ledger</td><td><code>grade.mjs</code></td><td>1</td></tr>
<tr><td>C5 orders on a locked volume</td><td><code>grade.mjs</code></td><td>1</td></tr>
<tr><td>C6 blue is the old machine, not rebuilt</td><td><code>grade.mjs</code> compares the <code>id</code></td><td>1</td></tr>
<tr><td>C7 green serves, a bad target is refused</td><td><code>grade.mjs</code></td><td>1</td></tr>
<tr><td>C8 plan gate with three exit codes</td><td><code>grade.mjs</code> runs nine cases</td><td>1</td></tr>
<tr><td>Four PR descriptions with the <code>Plan:</code> line and the way back</td><td>A person: do they say what a revert cannot undo?</td><td>1</td></tr>
<tr><td>v1 tried on a VM, or limits stated</td><td>With a VM: paste <code>status</code> and <code>sshd -T</code>. Without: three things the grader cannot check</td><td>1</td></tr>
</tbody>
</table>
<p>If you applied a plan that wiped the orders and then typed the three orders back in: PR 3 scores 0. The grader will not know, but you will.</p>

<h3>The lab's two traps</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — the data was copied, so the move looks done, while the app is still writing.</strong> On the authoring machine, one more order was written to the old disk after <code>copy</code> (in a copy of the folder): the new volume does not have it. How to avoid: stop writes (maintenance) before copying, compare after copying, then reopen. With real PostgreSQL you do not copy files while it runs; see the procedure in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">lesson 9.3</a>.</p></div>
<div class="out">$ node shop.mjs order web-disk order-4
$ node shop.mjs list
data-volume  3 order(s) order-1, order-2, order-3
web-disk     4 order(s) order-1, order-2, order-3, order-4</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the plan failed and the next step still reads the plan file.</strong> With Terraform 1.5.7 on the authoring machine, a failed <code>plan -out=tfplan</code> <em>still wrote</em> <code>tfplan</code>. <code>show -json</code> then lists unfinished changes and no flag reports the failure (<code>.errored</code> is <code>null</code>). <code>apply</code> refuses it. The current documentation has an <code>errored</code> field. How to avoid: chain the commands with <code>&amp;&amp;</code> so a failed plan stops everything.</p></div>
<p>Reproduce it yourself (after PR 4, when the lab is in its final state and you have <code>gate.mjs</code>). A failed plan needs two things: a change that makes Terraform want to replace blue, and an error. Append a comment line to the <strong>end of <code>boot/v0.yaml.tftpl</code></strong> (it changes blue's user-data hash, so the plan asks to replace blue), then report green as failing its health check so the router's <code>precondition</code> breaks the plan:</p>
<pre><code class="language-bash">echo '# edit' &gt;&gt; boot/v0.yaml.tftpl
terraform plan -out=tfplan -var 'failed_health=["green"]'   # error, exit 1
terraform show -json tfplan &gt; plan.json
jq -r '.errored, (.resource_changes[] | "&#92;(.address) &#92;(.change.actions | join(","))")' plan.json
node gate.mjs plan.json
terraform apply tfplan</code></pre>
<div class="out">$ echo '# edit' &gt;&gt; boot/v0.yaml.tftpl
$ terraform plan -out=tfplan -var 'failed_health=["green"]'
…
exit=1
$ terraform show -json tfplan &gt; plan.json
$ jq -r '.errored, (.resource_changes[] | "&#92;(.address) &#92;(.change.actions | join(","))")' plan.json
null
terraform_data.server["blue"] delete,create
terraform_data.server["green"] no-op
terraform_data.volume no-op
$ node gate.mjs plan.json
CANNOT CHECK: cannot tell which server is serving
exit=1
$ terraform apply tfplan
Error: Cannot apply incomplete plan

Terraform encountered an error when generating this plan, so it cannot be
applied.
exit=1</div>
<p>Read the result. The plan exits 1, yet the list still holds <code>server["blue"] delete,create</code> and <code>.errored</code> is <code>null</code>: nothing says the list is incomplete. This half-finished plan has <em>no router</em>, so the lesson's <code>gate.mjs</code> prints <code>CANNOT CHECK</code> (exit 1) because it cannot tell which machine is serving. In this case the gate did not reach a wrong conclusion, but only because its rule needs the router, not because of any general guarantee. A script that only reads the JSON and checks neither the router nor <code>errored</code> could treat the unfinished list as complete; that is an argument, and the output above does not prove it. Restore the boot sheet:</p>
<pre><code class="language-bash">git checkout boot/v0.yaml.tftpl &amp;&amp; rm -f tfplan plan.json</code></pre>
<p>This is the right way to do it:</p>
<pre><code class="language-bash">terraform plan -out=tfplan &amp;&amp; terraform show -json tfplan &gt; plan.json &amp;&amp; node gate.mjs plan.json &amp;&amp; terraform apply tfplan</code></pre>
<p>That line applies only when all three earlier steps exit with 0. If the gate returns 2 the chain stops, and a person reads the plan and decides.</p>

<h3>What if…, and the attacker's view</h3>
<ul>
<li><strong>You set <code>TF_VAR_ssh_public_key</code> to your real key after building?</strong> The user data of <em>every</em> colour changes, the hash changes, and both machines ask to be replaced at once. The key is part of the recipe: set it from the start, and change it one colour at a time.</li>
<li><strong>You delete a whole <code>resource</code> block that has a destroy-time <code>provisioner</code>?</strong> According to the documentation that cleanup command will not run, because it left with the block. Turning on <code>create_before_destroy</code> also stops destroy-time provisioners from running. That is why the solution does not use it: the new machine is a different <code>for_each</code> key, so it is already created first.</li>
<li><strong>Does changing <code>user_data</code> show <code>-/+</code> or <code>~</code>?</strong> It depends on the provider; do not treat "user data changed ⇒ machine replaced" as a law. In the lab the machine is replaced because I put the user-data hash into <code>triggers_replace</code>. With <code>aws_instance</code>, according to the provider documentation, the default is to stop and start the machine in place (<code>~</code>) unless you set <code>user_data_replace_on_change = true</code> (only then <code>-/+</code>). And cloud-init by default runs user data once per instance, so an in-place edit may never be applied to the old machine. The safe habit: read the <code>-/+</code> or <code>~</code> in the plan of the provider you really use (I did not run a real provider in this lesson).</li>
<li><strong>Someone adds a line to <code>releases.json</code> by hand?</strong> <code>release.mjs</code> cannot stop manual edits. A real ledger lives where only CI can write, and every change leaves a trace.</li>
</ul>
<p><strong>The attacker's view.</strong> The password in <code>v0</code> is fake, but treat it as real: writing a clean <code>v1</code> revokes <em>nothing</em>. The value is still in Git history, in the state, in the <code>user_data</code> output, and on the old machine's disk. What you must do is change the password where it is issued, then clean up. Whoever can push one line into the release ledger also decides what the machines run, so write access to it must be as narrow as deploy access.</p>

<h3>The real version on a virtual machine</h3>
<p>This part tries your <code>green</code> sheet with real cloud-init. It needs Multipass and the <code>~/.ssh/iac_lab</code> key from lesson 0.1. Replace the fake key with your public key <em>outside</em> Terraform, so the state does not change:</p>
<pre><code class="language-bash">terraform output -json user_data | jq -r .green &#92;
  | sed "s|ssh-ed25519 REPLACE_WITH_YOUR_PUBLIC_KEY iac-lab|$(cat ~/.ssh/iac_lab.pub)|" &gt; ../lab94-user-data.yaml
multipass launch noble --name iac-lab94 --cloud-init ../lab94-user-data.yaml
multipass exec iac-lab94 -- cloud-init status --wait --long
multipass exec iac-lab94 -- sudo cloud-init schema --system
multipass exec iac-lab94 -- sudo sshd -T | grep -iE "^(passwordauthentication|permitrootlogin) "</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cloud-init and runs no virtual machine) — on your machine you should see:</strong> <code>status</code> ends at <code>done</code> (read <code>extended_status</code> too), <code>schema</code> reports no error, both <code>sshd -T</code> lines are <code>no</code>. <strong>Done when</strong> all three hold. If not, that is a real finding the grader cannot see: read <code>/var/log/cloud-init.log</code> (<code>multipass exec iac-lab94 -- sudo less /var/log/cloud-init.log</code>) <em>before</em> deleting the machine.</p></div>
<p>Only when you have the results (or have copied the log out), delete the machine:</p>
<pre><code class="language-bash">multipass delete --purge iac-lab94</code></pre>

<h3>How companies do it</h3>
<ul>
<li>Changing an image is a PR that changes exactly the version number, with the plan attached. Nobody edits by hand in a console.</li>
<li>A pipeline builds and tests images; only that step may write to the release ledger. The right to <code>apply</code> belongs to CI, with an approver, not to a laptop.</li>
<li>The plan gate is usually written with a policy tool (rules written as code) instead of a home-made script; you will study it in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">lesson 10.4</a>.</li>
<li>Replacing a database machine follows a runbook (step-by-step handbook): a backup that has been restored once, a maintenance window, a person who decides to roll back.</li>
<li>A first-week intern often gets exactly this: "upgrade the image in dev". Read the plan, look for <code>-</code> and <code>-/+</code>, and ask when you see them on anything that holds data.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "You changed user_data and the plan shows -/+. What does it mean?"</strong></p>
<ul>
<li>Sample answer: "The machine will be destroyed and created again. I check what data it holds and whether it is serving, and I do not apply yet."</li>
<li>Follow-up: "Why does changing one comment line replace the machine?" — in the lab model, because the <code>sha256</code> of the whole text sits in <code>triggers_replace</code>, and a hash knows nothing about meaning. And: "Is that so for every provider?" — no: <code>aws_instance</code> edits in place by default (<code>~</code>) unless <code>user_data_replace_on_change = true</code>; it depends on the provider, so read <code>-/+</code> or <code>~</code> in the plan.</li>
<li>Common mistake: "Terraform will log in and fix the configuration".</li>
</ul>
<p><strong>2. (Intern → 1 year) "How do you move a resource into for_each without destroying it?"</strong></p>
<ul>
<li>Sample answer: "Write a moved block from the old address to the keyed address, keep every value that forces replacement, then require a plan with 0 to destroy."</li>
<li>Follow-up: "Why can a plan still replace it despite moved?" — moved only changes the address; a force-replacement argument with a new value still replaces.</li>
<li>Common mistake: running <code>state rm</code> and letting Terraform create a second machine.</li>
</ul>
<p><strong>3. (1–2 years) "How do you stop a pipeline from applying a change that deletes the database?"</strong></p>
<ul>
<li>Sample answer: "Layers: prevent_destroy, a policy that reads the plan JSON, an approver, cloud permissions that forbid deletion, and a backup that has been restored."</li>
<li>Follow-up: "Why is prevent_destroy not enough?" — remove the whole resource block from code and the rule leaves with it.</li>
<li>Common mistake: naming only one layer, or "we review carefully".</li>
</ul>
<p><strong>4. (3+ years) "What does your plan gate miss?"</strong></p>
<ul>
<li>Sample answer: "It only knows the addresses and rules I wrote. It does not see data written by the application, changes outside Terraform, or a standby machine being destroyed unless I wrote a rule for it."</li>
<li>Follow-up: "Why is an allow-list usually safer?" — a new kind of resource is stopped until someone judges it, instead of passing silently.</li>
<li>Common mistake: treating "the pipeline is green" as proof of safety.</li>
</ul>

<h3>For cuongthai.com: when it is worth it</h3>
<p>cuongthai.com runs one VPS that holds both PostgreSQL and Redis; application images are built on a home machine and the VPS pulls them. So that machine is exactly where this lab starts: a "pet" carrying its own data. Adding a blue-green pair now costs more money while the data still has only one home. One VPS, Compose and a script are still enough.</p>
<p>Two small things are worth taking today. First, the "tested before used" door. On 18/08/2026 a backend image built from the wrong Dockerfile built green and pushed green, then the API returned 502 for about seven minutes; a check before pushing is the same idea as <code>release.mjs</code>. Second, a user data file written in advance and tried on a virtual machine, for the day another server is needed. Blue-green is worth it once data has left the application machine and you accept paying for a second one.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>The reference <code>gate.mjs</code> passes a plan that replaces <code>blue</code> while <code>green</code> is serving (see the PR 4 output). That loses the way back, and in the lab the old disk too. Add a rule: replacing or deleting <em>any</em> existing machine returns 2, unless a <code>--retire blue</code> flag is given.</li>
<li>End blue's life: delete the <code>blue</code> line from <code>terraform.tfvars</code> (<code>live</code> is already green), only <code>plan</code>, <strong>do not apply</strong>. Read the plan and answer three questions: (a) the plan only says <code>server["blue"] will be destroyed</code>, so why will the <code>web-disk</code> disk vanish too, though no line tells anything to delete it? (hint: look for <code>when = destroy</code> in the <code>server</code> block, and notice the block is still there, only the <code>blue</code> key was dropped); (b) how would you keep it if you wanted to (two directions: remove the <code>wipe</code> provisioner first, or <code>terraform state rm</code> before dropping blue; I did not run these two, check them with <code>plan</code>); (c) should you keep it, given it is a frozen copy and not a backup?</li>
<li>The ledger does not know who released what. Add the commit SHA and the test time to each entry, and refuse entries without them.</li>
<li>With Packer and Docker: replace the two <code>candidates/</code> folders with <code>build.sh</code> from lesson 9.2, so a real test produces <code>smoke.json</code>.</li>
</ul>
<p>To compare with question (a), here is the plan of challenge 2 on the authoring machine (the <code>plan</code> never mentions <code>web-disk</code>). I really applied it in a <em>copy</em> of the lab folder: <code>node shop.mjs wipe cloud/web-disk</code> ran, the <code>web-disk</code> folder was gone, and the shared volume still held three orders.</p>
<div class="out">$ terraform plan
…
  # terraform_data.server["blue"] will be destroyed
  # (because key ["blue"] is not in for_each map)
  - resource "terraform_data" "server" {
      - id               = "e214d588-e78b-699d-5880-1fb7c1e751b9" -&gt; null
      - input            = "cloud/web-disk" -&gt; null
      - output           = "cloud/web-disk" -&gt; null
      - triggers_replace = [
          - "100000002",
          - "3cb9c65e7bad5947b0ab0c46903b61ea3503fd67a6fcbb412f4c44d604e56aaf",
        ] -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>

<h3>🛠 Project milestone 9</h3>
<p>Work on the topic you registered in Section 0 (LabFlow or your own). Milestones 7–8 gave you playbooks and roles; milestone 9 is about the moment a machine is <em>born</em>.</p>
<p><strong>Hand in:</strong></p>
<ol>
<li><code>docs/image-and-boot.md</code>: a three-column table "baked into the image · set at first boot · supplied at run time" for everything your machine needs.</li>
<li>One user data file (<code>cloud-init</code>) tried on a virtual machine, <em>or</em> one Packer template that built a versioned image. Pick one and write two lines of reasons.</li>
<li>A table "if this machine vanishes, what is lost → where should it move" with at least five rows, marking which machine could be replaced today.</li>
<li><code>docs/replace-machine.md</code>: the replacement steps, the check before moving users, the way back, and the data that cannot come back.</li>
</ol>
<table>
<thead><tr><th>Topic</th><th>A sensible goal for this milestone</th></tr></thead>
<tbody>
<tr><td>LabFlow / SWP391 team web app</td><td>User data that builds a Compose host; say clearly where PostgreSQL data lives</td></tr>
<tr><td>Blog, portfolio</td><td>A stateless nginx machine: try the full replacement cycle with VMs</td></tr>
<tr><td>Node.js API with dev and prod</td><td>One recipe, two environments pinning two versions</td></tr>
<tr><td>Spring Boot service</td><td>Image with the Java runtime and firewall; configuration kept outside</td></tr>
<tr><td>Home lab</td><td>Delete one VM and rebuild it from the repository alone, record the time</td></tr>
<tr><td>Your own</td><td>All four items above</td></tr>
</tbody>
</table>
<p><strong>Done when:</strong> from an empty virtual machine and your repository the machine comes up as documented without any install command typed by hand; <code>git log -p</code> shows no real secret. Without a virtual machine, write "not run on a real machine" instead of claiming it passed.</p>

<h3>✅ Reference solution (read after you finish)</h3>
<h4>PR 1 — boot sheet v1</h4>
<p><strong><code>boot/v1.yaml.tftpl</code></strong></p>
<pre><code class="language-yaml">#cloud-config
users:
  - default
  - name: deploy
    groups: sudo
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - "&#36;{ssh_public_key}"

ssh_pwauth: false
disable_root: true
package_update: true
packages:
  - nginx

write_files:
  - path: /etc/ssh/sshd_config.d/01-labflow.conf
    permissions: "0644"
    content: |
      PasswordAuthentication no
      KbdInteractiveAuthentication no
      PermitRootLogin no
  - path: /home/deploy/READ-ME.txt
    owner: deploy:deploy
    permissions: "0644"
    defer: true
    content: |
      Built from code. Secrets arrive later, not in user data.

runcmd:
  - mkdir -p /run/sshd &amp;&amp; sshd -t &amp;&amp; systemctl try-reload-or-restart ssh</code></pre>
<div class="out">$ node grade.mjs
PASS  C1 v1 user data: header, known keys, SSH closed to passwords
PASS  C2 v1 user data: no secret, defer where needed, quoted modes
FAIL  C3 release.mjs publishes only a tested, new version  &lt;- smoke failed: exit 0, ledger changed=true
FAIL  C4 versions are pinned and checked against the ledger  &lt;- main.tf still understands "latest"
FAIL  C5 orders live on a protected data volume  &lt;- no terraform_data.volume in state
FAIL  C6 the old server became blue without being rebuilt  &lt;- no moved block
FAIL  C7 green serves, blue waits, an unhealthy target is refused  &lt;- the router does not point at green
FAIL  C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check  &lt;- gate.mjs does not exist yet
2/8 checks pass
exit=1</div>
<p><code>v0</code> stays as it was, mistakes included: it describes the running machine <em>as it was really built</em>. To get rid of the mistakes you replace the machine, you do not rewrite its history. A leaked secret is handled separately, immediately, without waiting for the replacement.</p>
<h4>PR 2 — the release door</h4>
<p><strong><code>release.mjs</code></strong></p>
<pre><code class="language-javascript">// release.mjs &lt;manifest.json&gt; &lt;releases.json&gt; &lt;smoke.json&gt;
// Publish one build, only when it was tested and its version is new. Exit 1 = refused.
import fs from 'node:fs';

const [manifestPath, ledgerPath, smokePath] = process.argv.slice(2);
const load = (p) =&gt; JSON.parse(fs.readFileSync(p, 'utf8'));

try {
  const { builds } = load(manifestPath);
  if (builds.length !== 1) throw new Error('the manifest must describe exactly one build');
  const version = builds[0].custom_data.image_version;
  const smoke = load(smokePath);
  if (smoke.image_version !== version) throw new Error(&#96;the test result is not about &#36;{version}&#96;);
  if (smoke.passed !== true) throw new Error(&#96;&#36;{version} did not pass its tests&#96;);
  const ledger = load(ledgerPath);
  if (ledger.builds.some((b) =&gt; b.custom_data.image_version === version))
    throw new Error(&#96;&#36;{version} is already released&#96;);
  ledger.builds.push(builds[0]);
  // write beside, then rename: a crash never leaves half a ledger
  fs.writeFileSync(&#96;&#36;{ledgerPath}.tmp&#96;, JSON.stringify(ledger, null, 2) + '&#92;n');
  fs.renameSync(&#96;&#36;{ledgerPath}.tmp&#96;, ledgerPath);
  console.log(&#96;RELEASED &#36;{version}&#96;);
} catch (e) {
  console.log(&#96;REFUSED: &#36;{e.message}&#96;);
  process.exitCode = 1;
}</code></pre>
<div class="out">$ node release.mjs candidates/bad/manifest.json releases.json candidates/bad/smoke.json
REFUSED: 2026.12.08-b71c0e4 did not pass its tests
exit=1
$ node release.mjs candidates/good/manifest.json releases.json candidates/good/smoke.json
RELEASED 2026.12.09-d4e5f60
exit=0
$ node release.mjs candidates/good/manifest.json releases.json candidates/good/smoke.json
REFUSED: 2026.12.09-d4e5f60 is already released
exit=1</div>
<div class="out">$ node grade.mjs
PASS  C1 v1 user data: header, known keys, SSH closed to passwords
PASS  C2 v1 user data: no secret, defer where needed, quoted modes
PASS  C3 release.mjs publishes only a tested, new version
FAIL  C4 versions are pinned and checked against the ledger  &lt;- main.tf still understands "latest"
FAIL  C5 orders live on a protected data volume  &lt;- no terraform_data.volume in state
FAIL  C6 the old server became blue without being rebuilt  &lt;- no moved block
FAIL  C7 green serves, blue waits, an unhealthy target is refused  &lt;- the router does not point at green
FAIL  C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check  &lt;- gate.mjs does not exist yet
3/8 checks pass
exit=1</div>
<p>The old configuration still says "latest", so releasing a <em>good</em> build is enough for the plan to demand replacing the only server:</p>
<div class="out">  # terraform_data.web must be replaced
-/+ resource "terraform_data" "web" {
      ~ id               = "e214d588-e78b-699d-5880-1fb7c1e751b9" -&gt; (known after apply)
      ~ output           = "cloud/web-disk" -&gt; (known after apply)
      ~ triggers_replace = [
          - "100000002",
          + "100000004",
            "3cb9c65e7bad5947b0ab0c46903b61ea3503fd67a6fcbb412f4c44d604e56aaf",
        ]
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Do not apply. This is why PR 3 pins versions.</p>
<h4>PR 3a — add the volume, copy the data</h4>
<p>Add only this block to the old <code>main.tf</code>:</p>
<p><strong><code>main.tf</code></strong></p>
<pre><code class="language-hcl"># The data disk: its own life, its own lock.
resource "terraform_data" "volume" {
  input = "cloud/data-volume"

  provisioner "local-exec" {
    command = "node shop.mjs make &#36;{self.input}"
  }

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<pre><code class="language-bash">terraform apply -var=image_version=2026.12.01-8f4b2d7
node shop.mjs copy web-disk data-volume
node shop.mjs list</code></pre>
<div class="out">  # terraform_data.volume will be created
  + resource "terraform_data" "volume" {
      + id     = (known after apply)
      + input  = "cloud/data-volume"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<div class="out">$ node shop.mjs copy web-disk data-volume
copied web-disk -&gt; data-volume: 3 order(s), identical=true
$ node shop.mjs list
data-volume  3 order(s) order-1, order-2, order-3
web-disk     3 order(s) order-1, order-2, order-3</div>
<h4>PR 3b — the old machine becomes blue</h4>
<p>Replace <code>main.tf</code> with the final version and create a <code>terraform.tfvars</code> that holds blue only:</p>
<p><strong><code>main.tf</code></strong></p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "fleet" {
  type = map(object({
    image = string # a version from the release ledger
    boot  = string # which user data file in boot/
    disk  = string # name of the server's own disk
  }))
}

variable "live" {
  type = string # the colour that receives users
}

variable "failed_health" {
  type    = set(string)
  default = [] # colours whose health check failed, filled in by the pipeline
}

variable "ssh_public_key" {
  type    = string
  default = "ssh-ed25519 REPLACE_WITH_YOUR_PUBLIC_KEY iac-lab"
}

locals {
  builds = jsondecode(file("&#36;{path.module}/releases.json")).builds
  images = { for b in local.builds : b.custom_data.image_version =&gt; b.artifact_id }
  user_data = {
    for colour, s in var.fleet : colour =&gt;
    templatefile("&#36;{path.module}/boot/&#36;{s.boot}.yaml.tftpl", { ssh_public_key = var.ssh_public_key })
  }
}

# The data disk: its own life, its own lock.
resource "terraform_data" "volume" {
  input = "cloud/data-volume"

  provisioner "local-exec" {
    command = "node shop.mjs make &#36;{self.input}"
  }

  lifecycle {
    prevent_destroy = true
  }
}

# One server per colour. A new image or new user data means a new server.
resource "terraform_data" "server" {
  for_each = var.fleet
  input    = "cloud/&#36;{each.value.disk}"
  triggers_replace = [
    lookup(local.images, each.value.image, "missing"),
    sha256(local.user_data[each.key]),
  ]

  provisioner "local-exec" {
    command = "node shop.mjs make &#36;{self.input}"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "node shop.mjs wipe &#36;{self.input}"
  }

  lifecycle {
    precondition {
      condition     = contains(keys(local.images), each.value.image)
      error_message = "Version &#36;{each.value.image} is not in the release ledger."
    }
  }
}

# Stands in for the DNS record or load balancer.
resource "terraform_data" "router" {
  input = {
    colour = var.live
    image  = var.fleet[var.live].image
    data   = terraform_data.volume.output
  }
  depends_on = [terraform_data.server]

  lifecycle {
    precondition {
      condition     = !contains(var.failed_health, var.live)
      error_message = "The &#36;{var.live} server failed its health check: users stay where they are."
    }
  }
}

# The old single server is now the blue one. Same machine, new address.
moved {
  from = terraform_data.web
  to   = terraform_data.server["blue"]
}

output "serving" {
  value = "&#36;{terraform_data.router.output.colour} -&gt; &#36;{terraform_data.router.output.image}"
}

output "user_data" {
  value = local.user_data
}</code></pre>
<p><strong><code>terraform.tfvars</code></strong></p>
<pre><code class="language-hcl">fleet = {
  blue = { image = "2026.12.01-8f4b2d7", boot = "v0", disk = "web-disk" }
}
live = "blue"</code></pre>
<p>Try leaving out the <code>moved</code> block first to see what it does for you. The key lines of that plan:</p>
<div class="out">  # terraform_data.router will be created
  # terraform_data.server["blue"] will be created
  # terraform_data.web will be destroyed
  # (because terraform_data.web is not in configuration)
Plan: 2 to add, 0 to change, 1 to destroy.</div>
<p>With <code>moved</code>:</p>
<div class="out">  # terraform_data.router will be created
  + resource "terraform_data" "router" {
      + id     = (known after apply)
      + input  = {
          + colour = "blue"
          + data   = "cloud/data-volume"
          + image  = "2026.12.01-8f4b2d7"
        }
      + output = (known after apply)
    }

  # terraform_data.web has moved to terraform_data.server["blue"]
    resource "terraform_data" "server" {
        id               = "e214d588-e78b-699d-5880-1fb7c1e751b9"
        # (3 unchanged attributes hidden)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Running <code>gate.mjs</code> (written in PR 4) on both plans:</p>
<div class="out"># plan without the moved block
$ node gate.mjs plan.json
STOP terraform_data.web is serving users and would be destroyed
exit=2
# plan with the moved block
$ node gate.mjs plan.json
PASS (serving: blue)
exit=0</div>
<p>Make sure the <code>moved</code> block is in <code>main.tf</code> (if you just removed it to experiment), then save the plan and apply exactly that file:</p>
<pre><code class="language-bash">terraform plan -out=tfplan           # must show "has moved" and Plan: 1 to add, 0 to change, 0 to destroy.
terraform apply tfplan</code></pre>
<p>Result: <code>Apply complete! Resources: 1 added, 0 changed, 0 destroyed.</code> (only the router is created). The old machine keeps its <code>id</code>, and <code>node grade.mjs</code> now passes C4–C6.</p>
<p><strong>Make a deliberate mistake (optional, after 3b is applied).</strong> Change blue to <code>boot = "v1"</code> in <code>terraform.tfvars</code>, only <code>plan</code>, do not apply, then change it back:</p>
<div class="out">$ terraform plan
…
  # terraform_data.server["blue"] must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "e214d588-e78b-699d-5880-1fb7c1e751b9" -&gt; (known after apply)
      ~ output           = "cloud/web-disk" -&gt; (known after apply)
      ~ triggers_replace = [
            "100000002",
          - "3cb9c65e7bad5947b0ab0c46903b61ea3503fd67a6fcbb412f4c44d604e56aaf",
          + "a8dd008c959cc633565235893c002ec1384c86bf056330be95be4267d7d519d7",
        ]
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Blue keeps its image, but the second element of <code>triggers_replace</code> (the user-data hash) changed, so the running machine asks to be replaced. That is why blue's <code>boot</code> must stay at <code>v0</code>.</p>
<h4>PR 3c — build green, check, switch</h4>
<p>From here on, apply in two commands so that what gets applied is exactly what you read:</p>
<pre><code class="language-bash">terraform plan -out=tfplan           # read the Plan: line carefully
terraform apply tfplan</code></pre>
<p>Edit <code>terraform.tfvars</code>, add the green line but <strong>keep <code>live = "blue"</code></strong>:</p>
<p><strong><code>terraform.tfvars</code></strong></p>
<pre><code class="language-hcl">fleet = {
  blue  = { image = "2026.12.01-8f4b2d7", boot = "v0", disk = "web-disk" }
  green = { image = "2026.12.09-d4e5f60", boot = "v1", disk = "green-disk" }
}
live = "blue"</code></pre>
<div class="out">  # terraform_data.server["green"] will be created
  + resource "terraform_data" "server" {
      + id               = (known after apply)
      + input            = "cloud/green-disk"
      + output           = (known after apply)
      + triggers_replace = [
          + "100000004",
          + "a8dd008c959cc633565235893c002ec1384c86bf056330be95be4267d7d519d7",
        ]
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>The gap between the two applies is when you check the new machine. If the check fails, the pipeline passes that colour in <code>failed_health</code> and Terraform refuses to switch:</p>
<div class="out">$ terraform plan -var live=green -var 'failed_health=["green"]'
Planning failed. Terraform encountered an error while generating this plan.

Error: Resource precondition failed

  on main.tf line 86, in resource "terraform_data" "router":
  86:       condition     = !contains(var.failed_health, var.live)
    ├────────────────
    │ var.failed_health is set of string with 1 element
    │ var.live is "green"

The green server failed its health check: users stay where they are.

exit=1</div>
<p>When the check passes, change one line to <code>live = "green"</code>:</p>
<p><strong><code>terraform.tfvars</code></strong></p>
<pre><code class="language-hcl">fleet = {
  blue  = { image = "2026.12.01-8f4b2d7", boot = "v0", disk = "web-disk" }
  green = { image = "2026.12.09-d4e5f60", boot = "v1", disk = "green-disk" }
}
live = "green"</code></pre>
<div class="out">  # terraform_data.router will be updated in-place
  ~ resource "terraform_data" "router" {
        id     = "7eb5b0fc-795f-44b4-c42c-02f1ab75d779"
      ~ input  = {
          ~ colour = "blue" -&gt; "green"
          ~ image  = "2026.12.01-8f4b2d7" -&gt; "2026.12.09-d4e5f60"
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - colour = "blue"
          - data   = "cloud/data-volume"
          - image  = "2026.12.01-8f4b2d7"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Only a <code>~</code> on the router. No machine is created or destroyed. After applying:</p>
<div class="out">$ node grade.mjs
PASS  C1 v1 user data: header, known keys, SSH closed to passwords
PASS  C2 v1 user data: no secret, defer where needed, quoted modes
PASS  C3 release.mjs publishes only a tested, new version
PASS  C4 versions are pinned and checked against the ledger
PASS  C5 orders live on a protected data volume
PASS  C6 the old server became blue without being rebuilt
PASS  C7 green serves, blue waits, an unhealthy target is refused
FAIL  C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check  &lt;- gate.mjs does not exist yet
7/8 checks pass
exit=1</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">web (image 12.01, boot v0)</div><div class="lz-nsub">Orders on the machine's own disk</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">web + data-volume</div><div class="lz-nsub">Orders copied to a separate disk and compared</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">blue + router</div><div class="lz-nsub">New address through moved, not rebuilt</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">blue + green, live = blue</div><div class="lz-nsub">Check green; users have not seen it</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">live = green</div><div class="lz-nsub">blue waits as the way back</div></div></div>
</div>
<h4>PR 4 — the plan gate</h4>
<p><strong><code>gate.mjs</code></strong></p>
<pre><code class="language-javascript">// gate.mjs &lt;plan.json&gt;   (made with: terraform show -json tfplan)
// Exit 0: pass. Exit 2: a person must look. Exit 1: could not check.
import fs from 'node:fs';

try {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  // newer Terraform marks a failed plan; 1.5.7 does not, so only gate after plan exits 0
  if (plan.errored) throw new Error('planning failed, the change list is incomplete');
  const changes = plan.resource_changes;
  const router = changes.find((c) =&gt; c.address === 'terraform_data.router')?.change;
  const live = router?.before?.input.colour ?? router?.after?.input.colour;
  if (!live) throw new Error('cannot tell which server is serving');

  const find = (address) =&gt; changes.find((c) =&gt; c.address === address);
  // a replacement is listed as delete+create or create+delete, so look for delete
  const destroys = (c) =&gt; c?.change.actions.includes('delete');
  const problems = [];
  if (destroys(find('terraform_data.volume'))) problems.push('the data volume would be destroyed');
  for (const address of ['terraform_data.web', &#96;terraform_data.server["&#36;{live}"]&#96;])
    if (destroys(find(address))) problems.push(&#96;&#36;{address} is serving users and would be destroyed&#96;);
  const next = router.after?.input.colour;
  if (!next) problems.push('the router would be removed');
  else if (next !== live &amp;&amp; find(&#96;terraform_data.server["&#36;{next}"]&#96;)?.change.actions.includes('create'))
    problems.push(&#96;&#36;{next} is built and gets the users in the same apply&#96;);

  if (problems.length === 0) console.log(&#96;PASS (serving: &#36;{live})&#96;);
  for (const p of problems) console.log(&#96;STOP &#36;{p}&#96;);
  process.exitCode = problems.length ? 2 : 0;
} catch (e) {
  console.log(&#96;CANNOT CHECK: &#36;{e.message}&#96;);
  process.exitCode = 1;
}</code></pre>
<p>Four real plans, one change each (apply was not run):</p>
<div class="out"># rollback: live = blue, nothing else
Plan: 0 to add, 1 to change, 0 to destroy.
$ node gate.mjs plan.json
PASS (serving: green)
exit=0
# one comment added to boot/v1 (green is serving)
Plan: 1 to add, 0 to change, 1 to destroy.
$ node gate.mjs plan.json
STOP terraform_data.server["green"] is serving users and would be destroyed
exit=2
# one comment added to boot/v0 (blue is the way back)
Plan: 1 to add, 0 to change, 1 to destroy.
$ node gate.mjs plan.json
PASS (serving: green)
exit=0
# the whole volume block deleted from main.tf
Plan: 0 to add, 1 to change, 1 to destroy.
$ node gate.mjs plan.json
STOP the data volume would be destroyed
exit=2</div>
<p>Read the third case: the gate <em>passes</em> a plan that replaces the standby machine. It followed the rules it was given, and a rule is missing. That is the first challenge above. The fourth case shows that removing the whole volume block from code removes <code>prevent_destroy</code> with it, leaving only the gate. While the block is still there:</p>
<div class="out">$ terraform plan -destroy
Error: Instance cannot be destroyed

  on main.tf line 37:
  37: resource "terraform_data" "volume" {

Resource terraform_data.volume has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
exit=1</div>
<p>Final state:</p>
<div class="out">$ node grade.mjs
PASS  C1 v1 user data: header, known keys, SSH closed to passwords
PASS  C2 v1 user data: no secret, defer where needed, quoted modes
PASS  C3 release.mjs publishes only a tested, new version
PASS  C4 versions are pinned and checked against the ledger
PASS  C5 orders live on a protected data volume
PASS  C6 the old server became blue without being rebuilt
PASS  C7 green serves, blue waits, an unhealthy target is refused
PASS  C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check
8/8 checks pass
exit=0
$ node shop.mjs list
data-volume  3 order(s) order-1, order-2, order-3
green-disk   0 order(s) 
web-disk     3 order(s) order-1, order-2, order-3</div>
<p><code>web-disk</code> still holds the old copy of the orders. Do not mistake it for a backup: it has been frozen since the copy, and it disappears with the blue machine.</p>
<h4>Sample PR description (the switch)</h4>
<pre><code class="language-text">Change: live blue -&gt; green (image 2026.12.09-d4e5f60, boot v1)
Plan: 0 to add, 1 to change, 0 to destroy. Gate: PASS.
Health check of green: NOT checked in the lab. failed_health is filled in by the pipeline and defaults to empty (open). In a real system: call green on its own address and paste the version it returns here.
Way back: live = "blue", apply. No machine is created or destroyed. Orders written to the shared volume after the switch are still there.
Cannot be undone: the web-disk copy (lost when blue is deleted); and if the new version changed the data format, a backup taken before the switch is needed.</code></pre>
<div class="callout warn"><p><strong>In the lab the health check is only a flag.</strong> <code>failed_health</code> defaults to <code>[]</code>, so the router's <code>precondition</code> is open when nobody passes anything: fail-open (allowed by default). The lab has no step that calls green to see which version it runs, which is why the sample says "not checked" instead of claiming something that never happened. A real system needs that step, and should flip it to fail-closed: the pipeline must pass the check result (no default value) before a switch is possible.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the folder, run the "latest" bait (release the broken build with the inherited script, then <code>terraform plan</code>), read the <code>-/+</code> line and say out loud what happens to the three orders.</li>
<li>Do PR 1 and PR 2 until <code>grade.mjs</code> passes C1–C3. With your own script release <code>candidates/good</code> into the ledger (and try <code>candidates/bad</code> to see <code>REFUSED</code>).</li>
<li>The configuration still says "latest" (PR 3 not done). Run <code>terraform plan</code> again, <strong>do not apply</strong>: thanks to the good build now in the ledger, the only machine asks to be replaced. Point at the element of <code>triggers_replace</code> that changed from <code>100000002</code> to <code>100000004</code>, and say why PR 3 must pin versions.</li>
<li>Write the description for PR 1 and PR 2 following the sample in the solution: the <code>Plan:</code> line and "way back / cannot be undone".</li>
<li>PR 3 and PR 4 continue after the 20 minutes (the "deliberate mistake" step sits after PR 3b in the solution).</li>
</ol><p><strong>Done when:</strong> <code>node grade.mjs</code> prints <code>3/8 checks pass</code> (C1–C3 PASS) after step 2; the plan in step 3 contains <code>must be replaced</code> and <code>Plan: 1 to add, 0 to change, 1 to destroy.</code>; both PR descriptions name at least one thing a revert cannot undo. After the whole lab it must be <code>8/8 checks pass</code> and <code>terraform plan</code> prints <code>No changes.</code></p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">user data</span><span class="v">The instructions cloud-init follows on first boot.</span></div>
<div class="kv"><span class="k">release ledger</span><span class="v">The list of tested images that may be used.</span></div>
<div class="kv"><span class="k">smoke test</span><span class="v">A few quick checks that the new build runs at all.</span></div>
<div class="kv"><span class="k">blue-green</span><span class="v">Two machines side by side; one change moves the users.</span></div>
<div class="kv"><span class="k">moved</span><span class="v">Tells Terraform this is the same resource under a new name.</span></div>
<div class="kv"><span class="k">gate</span><span class="v">A program that reads the plan and lets it through or stops it.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Describe the running machine as it was really built; the new thing gets a new key instead of overwriting.</li>
<li>Built is not the same as usable: only tested builds enter the ledger, and environments pin exact versions.</li>
<li>Data leaves the machine first, and is compared, before you think about replacing the machine.</li>
<li>Build, check, switch and remove are four separate applies; the switch should show only <code>~</code>.</li>
<li>A plan gate stops only the rules you wrote, and is trustworthy only when the plan exited with 0.</li>
</ul>
<p><strong>Next:</strong> <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-5-quiz">9.5 — Chapter 9 quiz</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">10.1 — Static checks</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy VPS 10.3 — The broken backup</a> · <a href="/roadmap/devops">DevOps roadmap</a>.</p>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — JSON Output Format</span><span class="lc-sub">The plan structure gate.mjs reads: resource_changes, actions, previous_address, errored.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/provisioners/syntax" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Provisioners</span><span class="lc-sub">When destroy-time provisioners run and when they do not.</span></span>
</a>
<a class="link-card" href="https://cloudinit.readthedocs.io/en/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">cloud-init documentation</span><span class="lc-sub">Look up user data keys, schema validation and logs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4 · Lab chương 9 + Mốc dự án 9</span>
<h2>Thay máy chủ mà không mất đơn hàng nào: bốn PR từ một con "thú cưng" tới hai máy thay được</h2>
<p class="lead">Bạn nhận một máy chủ duy nhất: tờ khởi động của nó sai, image (bản đĩa mẫu) hỏng vẫn được phát hành, và đơn hàng nằm trên chính đĩa của máy. Làm xong lab, bạn chứng minh bằng output rằng người dùng đã chuyển sang máy mới, đường lùi còn nguyên, và một bản plan nguy hiểm bị chặn trước khi apply.</p>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform 1.5.7 trở lên, Node 22+, Git, <code>jq</code> (công cụ đọc JSON trên dòng lệnh), bash hoặc zsh (Windows dùng WSL2). Lệnh <code>npm install</code> cần mạng một lần. Không cần tài khoản cloud.</p>
<div class="callout warn"><p><strong>Ba loại nội dung trong lab.</strong> (1) <em>Chạy thật</em> ở máy soạn (macOS arm64, Node 26.8.1, Terraform 1.5.7): mọi lệnh <code>terraform</code> và <code>node</code> có khối output. (2) <em>Mô phỏng</em>: <code>terraform_data</code> (tài nguyên có sẵn của Terraform, không tạo gì trên cloud) đóng vai máy chủ, ổ đĩa và bộ chuyển lưu lượng; thư mục trong <code>cloud/</code> đóng vai đĩa; hai thư mục <code>candidates/</code> đóng vai kết quả Packer và kết quả kiểm thử. <code>grade.mjs</code> là bộ kiểm tự viết, không phải <code>cloud-init schema</code>. (3) <em>Chưa chạy</em>: máy ảo, cloud-init, Packer, cloud thật.</p></div>

<h3>Bối cảnh: một cái máy không ai dám đụng</h3>
<p>Đây là tình huống dựng ra. Tuần đầu thực tập, bạn được giao repo hạ tầng của LabFlow (hệ thống đặt phòng lab, mượn thiết bị). Người phụ trách viết trong phiếu việc:</p>
<blockquote><p>"Đưa web lên image mới. Đừng làm mất đơn mượn thiết bị. Mà cũng đừng để như lần trước: image hỏng vẫn lọt lên."</p></blockquote>
<p>Liên tưởng đời thường: bạn phải chuyển quán sang nhà mới trong khi khách vẫn đang ăn. Két tiền không được nằm trong căn nhà sắp phá. Nhà mới phải được kiểm điện nước trước khi dẫn khách sang. Và nhà cũ giữ lại ít hôm, phòng khi nhà mới dột.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-6-1-lui-chay-duoc">Deploy VPS 6.1 — Cú lùi chạy được</a>: lùi bản chỉ có thật khi bản cũ vẫn còn đó và đã được thử. Lab này không giảng lại cách lùi ứng dụng. Nó bắt bạn giữ đường lùi ở tầng máy chủ, bằng Terraform.</p></div>
<table>
<thead><tr><th>Bài của chương 9</th><th>Lab dùng ở đâu</th></tr></thead>
<tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1 cloud-init</a></td><td>PR 1: viết lại user-data (dữ liệu gửi kèm lúc tạo máy)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">9.2 Packer</a></td><td>PR 2: chỉ phát hành bản đã thử; ghim phiên bản</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3 Hạ tầng bất biến</a></td><td>PR 3: tách dữ liệu, dựng máy xanh–lục; PR 4: đọc plan bằng máy</td></tr>
</tbody>
</table>
<p>Lab còn dùng lại <code>moved</code> (khối báo "tài nguyên này đổi địa chỉ, đừng tạo lại") ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a> và <code>prevent_destroy</code> (quy tắc chặn xoá) ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">Tờ khởi động mới</span><span class="lz-d">Viết boot/v1, giữ nguyên v0. Tiêu chí C1–C2.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Cửa phát hành</span><span class="lz-d">release.mjs chỉ ghi sổ bản đã thử đạt. C3.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Tách dữ liệu, thay máy</span><span class="lz-d">Ổ rời, moved, xanh–lục, ghim phiên bản. C4–C7.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">Cửa kiểm plan</span><span class="lz-d">gate.mjs đọc plan dạng JSON và biết nói "dừng". C8.</span></div>
</div>
<p>PR (pull request: đề nghị gộp code để người khác xem trước) ở đây có thể chỉ là một commit riêng kèm mô tả, nếu bạn làm một mình.</p>

<h3>Yêu cầu</h3>
<ol>
<li>Tạo <code>boot/v1.yaml.tftpl</code>: dòng đầu đúng, không khoá lạ, tắt đăng nhập SSH bằng mật khẩu (cả <code>ssh_pwauth</code> lẫn drop-in tên <code>0x-</code>, tức tệp cấu hình thả thêm có số đứng đầu nhỏ). Máy chấm chỉ nhận các khoá cấp ngoài cùng <code>users</code>, <code>ssh_pwauth</code>, <code>disable_root</code>, <code>package_update</code>, <code>packages</code>, <code>write_files</code>, <code>runcmd</code>; cloud-init thật có nhiều khoá hơn. <strong>Không sửa <code>boot/v0.yaml.tftpl</code></strong>.</li>
<li>Trong v1 không có bí mật; tệp thuộc user mới tạo phải có <code>defer</code> (ghi muộn); quyền tệp là chuỗi có ngoặc kép.</li>
<li><code>node release.mjs &lt;manifest&gt; &lt;sổ&gt; &lt;kết-quả-thử&gt;</code> chỉ ghi sổ khi kết quả thử đạt, đúng phiên bản và phiên bản chưa từng có. Bị từ chối thì mã thoát 1 và sổ không đổi. <strong>Sửa xong, tự phát hành <code>candidates/good</code> vào <code>releases.json</code></strong> bằng chính script của bạn (và thử <code>candidates/bad</code> để thấy nó bị từ chối). Image <code>2026.12.09-d4e5f60</code> mà green ghim ở PR 3 chỉ có trong sổ nhờ bước này; thiếu nó thì C4 và <code>precondition</code> của máy green hỏng.</li>
<li>Không còn <code>"latest"</code> trong cấu hình. Mỗi máy ghim một phiên bản có trong sổ; phiên bản lạ bị chặn ở <code>plan</code> với câu <code>not in the release ledger</code>.</li>
<li>Đơn hàng nằm trên <code>terraform_data.volume</code> (ổ đĩa rời) có <code>prevent_destroy</code>, đủ ba đơn.</li>
<li>Máy đang chạy trở thành <code>terraform_data.server["blue"]</code> mà <strong>không bị tạo lại</strong> (cùng <code>id</code>).</li>
<li>Máy <code>green</code> phục vụ, <code>blue</code> còn đó. Nếu biến <code>failed_health</code> (danh sách màu trượt kiểm sức khoẻ) chứa màu đích thì <code>plan</code> phải lỗi với câu <code>failed its health check</code>.</li>
<li>Tự viết <code>gate.mjs &lt;plan.json&gt;</code>: mã thoát 0 là cho qua, 2 là người phải xem, 1 là không kiểm được. Dừng khi: ổ dữ liệu bị xoá; máy đang phục vụ bị xoá hoặc thay; vừa tạo máy vừa chuyển người dùng sang trong một lần apply. Mã thoát 1 (không kiểm được) khi: plan không có <code>terraform_data.router</code>, plan có <code>"errored": true</code>, hoặc tệp không phải JSON; máy chấm thử cả ba.</li>
</ol>
<h4>Hợp đồng giao diện (máy chấm tìm đúng các tên này)</h4>
<p>Không đoán được tên thì PR 3 và PR 4 không tự làm được, nên đây là danh sách đầy đủ những chỗ <code>grade.mjs</code> đọc. Ngoài bảng này bạn đặt tên tuỳ ý.</p>
<table>
<thead><tr><th>Tên</th><th>Phải như thế nào</th><th>Ai đọc</th></tr></thead>
<tbody>
<tr><td><code>variable "fleet"</code></td><td><code>map(object({ image = string, boot = string, disk = string }))</code>; khoá là màu <code>blue</code>, <code>green</code>. <code>image</code>: phiên bản có trong sổ; <code>boot</code>: tên tệp trong <code>boot/</code> bỏ đuôi (<code>v0</code>, <code>v1</code>); <code>disk</code>: thư mục con của <code>cloud/</code></td><td>C4 (<code>-var fleet=…</code>), C7</td></tr>
<tr><td><code>variable "live"</code></td><td>Chuỗi <code>"blue"</code> hoặc <code>"green"</code>: màu đang nhận người dùng</td><td>C4, C7 (<code>-var live=…</code>)</td></tr>
<tr><td><code>variable "failed_health"</code></td><td>Tập chuỗi, mặc định rỗng. Chứa màu đích thì plan lỗi với <code>failed its health check</code></td><td>C7 (<code>-var 'failed_health=["green"]'</code>)</td></tr>
<tr><td><code>terraform_data.server["blue"]</code> và <code>["green"]</code></td><td><code>for_each = var.fleet</code>; <code>input = "cloud/&lt;disk&gt;"</code>. Để blue không bị thay, hai phần tử của <code>triggers_replace</code> (id image trong sổ, băm <code>sha256</code> của tờ khởi động đã dựng) phải ra đúng giá trị cũ. Phiên bản không có trong sổ thì plan lỗi với <code>not in the release ledger</code></td><td>C4, C6, C7, C8</td></tr>
<tr><td><code>terraform_data.router</code></td><td><code>input = { colour = var.live, … }</code> (C7 đọc <code>output.colour</code>, <code>gate.mjs</code> đọc <code>input.colour</code> trong plan); có <code>precondition</code> chặn màu trong <code>failed_health</code></td><td>C7, C8</td></tr>
<tr><td><code>terraform_data.volume</code></td><td><code>input = "cloud/data-volume"</code>; <code>prevent_destroy = true</code> viết trong <code>main.tf</code>; trên ổ có <code>order-1</code> tới <code>order-3</code></td><td>C5, C8</td></tr>
<tr><td>Máy cũ</td><td><code>terraform_data.web</code> đổi thành <code>server["blue"]</code> bằng khối <code>moved { … }</code> trong <code>main.tf</code>; blue dùng đĩa <code>web-disk</code>; <code>.lab-original-id</code> là <code>id</code> ghi từ đầu</td><td>C6</td></tr>
<tr><td><code>terraform.tfvars</code></td><td>Mỗi máy một dòng có <code>image = "…"</code>. Blue: <code>2026.12.01-8f4b2d7</code>, <code>v0</code>, <code>web-disk</code>. Green: <code>2026.12.09-d4e5f60</code>, <code>v1</code>, <code>green-disk</code>. Cuối lab <code>live = "green"</code></td><td>C4, C7</td></tr>
<tr><td><code>main.tf</code></td><td>Không còn chuỗi <code>"latest"</code> ở bất kỳ đâu</td><td>C4</td></tr>
</tbody>
</table>
<div class="callout ok"><p><strong>Mô hình dữ liệu của lab (một mô hình, dùng nhất quán).</strong> Đơn hàng sống ở MỘT ổ chung <code>cloud/data-volume</code>; blue và green cùng nối tới nó (router ghi <code>data = cloud/data-volume</code>). <code>web-disk</code> và <code>green-disk</code> chỉ là đĩa riêng của từng máy: sau khi chép ở PR 3a, <code>web-disk</code> là bản sao đông cứng, <code>green-disk</code> rỗng, và không ai ghi đơn mới vào chúng. Hệ quả: lùi <code>live</code> về blue vẫn thấy mọi đơn ghi sau khi chuyển, không cần chép ngược. Đây là mô hình đồ chơi, không có ứng dụng thật đọc ổ; trên cloud thật một ổ khối thường chỉ gắn vào một máy, nên "ổ chung" phải là một máy CSDL riêng hoặc dịch vụ được quản.</p></div>
<p>"Đường quay lại" của mỗi PR là cách trở về nếu PR sai. Với hạ tầng, <code>git revert</code> (tạo commit đảo ngược) chỉ đổi code, chưa đổi máy:</p>
<table>
<thead><tr><th>Thứ bạn đổi</th><th>Revert commit là đủ chưa?</th><th>Còn phải làm gì</th></tr></thead>
<tbody>
<tr><td>Chuyển <code>live</code> sang green</td><td>Chưa</td><td>Apply; plan chỉ nên sửa router</td></tr>
<tr><td>Phát hành một image vào sổ</td><td>Sổ thì được, image đã tải đi thì không</td><td>Đổi số ghim ở mọi nơi đang dùng bản đó</td></tr>
<tr><td>Xoá máy blue</td><td>Không</td><td>Apply tạo một máy <em>mới</em>; đĩa cũ không quay lại</td></tr>
<tr><td>Đơn hàng ghi vào ổ chung sau khi chuyển</td><td>Không liên quan tới Git; lùi <code>live</code> không làm mất (blue cùng nối ổ này)</td><td>Chỉ lo khi bản mới đã đổi <em>định dạng</em> dữ liệu mà bản cũ không đọc được: khi đó cần bản sao lưu lấy trước lúc chuyển</td></tr>
</tbody>
</table>

<h3>Mã khởi đầu</h3>
<pre><code class="language-bash">mkdir -p ~/iac-lab/lab94 &amp;&amp; cd ~/iac-lab/lab94
mkdir -p boot candidates/bad candidates/good
npm install js-yaml@4</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">main.tf</span><span class="lz-v">Một máy duy nhất; image chọn theo "latest"</span></div>
<div class="lz-layer"><span class="lz-k">boot/v0.yaml.tftpl</span><span class="lz-v">Tờ user-data máy đang chạy đã nhận</span></div>
<div class="lz-layer"><span class="lz-k">releases.json</span><span class="lz-v">Sổ phát hành: những image được phép dùng</span></div>
<div class="lz-layer"><span class="lz-k">candidates/</span><span class="lz-v">Hai bản mới đúc: một bản thử hỏng, một bản đạt</span></div>
<div class="lz-layer"><span class="lz-k">release.mjs · shop.mjs · grade.mjs</span><span class="lz-v">Script phát hành (đang sai) · ổ đĩa đồ chơi · máy chấm</span></div>
</div>
<p><strong><code>main.tf</code></strong></p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "image_version" {
  type    = string
  default = "latest"
}

variable "ssh_public_key" {
  type    = string
  default = "ssh-ed25519 REPLACE_WITH_YOUR_PUBLIC_KEY iac-lab"
}

locals {
  builds = jsondecode(file("&#36;{path.module}/releases.json")).builds
  images = { for b in local.builds : b.custom_data.image_version =&gt; b.artifact_id }
  newest = [for b in local.builds : b.custom_data.image_version if b.build_time == max(local.builds[*].build_time...)][0]
  chosen = var.image_version == "latest" ? local.newest : var.image_version
}

# Máy duy nhất. Đơn hàng nằm trên đĩa của chính nó.
resource "terraform_data" "web" {
  input = "cloud/web-disk"
  triggers_replace = [
    local.images[local.chosen],
    sha256(templatefile("&#36;{path.module}/boot/v0.yaml.tftpl", { ssh_public_key = var.ssh_public_key })),
  ]

  provisioner "local-exec" {
    command = "node shop.mjs make &#36;{self.input}"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "node shop.mjs wipe &#36;{self.input}"
  }
}

output "serving" {
  value = "web -&gt; &#36;{local.chosen}"
}</code></pre>
<p><strong><code>boot/v0.yaml.tftpl</code></strong></p>
<pre><code class="language-yaml">#cloud-config
users:
  - default
  - name: deploy
    groups: sudo
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - "&#36;{ssh_public_key}"

package:
  - nginx

write_files:
  - path: /etc/ssh/sshd_config.d/70-labflow.conf
    content: |
      PasswordAuthentication no
  - path: /home/deploy/app.env
    owner: deploy:deploy
    permissions: 0644
    content: |
      DB_PASSWORD=DEMO-not-a-real-password</code></pre>
<p>Sổ phát hành có hai bản. Mã image là mã giả.</p>
<p><strong><code>releases.json</code></strong></p>
<pre><code class="language-json">{
  "builds": [
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1795000000,
      "files": null,
      "artifact_id": "100000001",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000001",
      "custom_data": {
        "image_version": "2026.11.18-3c9e1a2"
      }
    },
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1796100000,
      "files": null,
      "artifact_id": "100000002",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000002",
      "custom_data": {
        "image_version": "2026.12.01-8f4b2d7"
      }
    }
  ]
}</code></pre>
<p><strong><code>candidates/bad/manifest.json</code></strong></p>
<pre><code class="language-json">{
  "builds": [
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1796700000,
      "files": null,
      "artifact_id": "100000003",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000003",
      "custom_data": {
        "image_version": "2026.12.08-b71c0e4"
      }
    }
  ]
}</code></pre>
<p><strong><code>candidates/bad/smoke.json</code></strong></p>
<pre><code class="language-json">{
  "image_version": "2026.12.08-b71c0e4",
  "passed": false,
  "note": "nginx -t failed"
}</code></pre>
<p><strong><code>candidates/good/manifest.json</code></strong></p>
<pre><code class="language-json">{
  "builds": [
    {
      "name": "web",
      "builder_type": "hcloud",
      "build_time": 1796800000,
      "files": null,
      "artifact_id": "100000004",
      "packer_run_uuid": "00000000-0000-0000-0000-000000000004",
      "custom_data": {
        "image_version": "2026.12.09-d4e5f60"
      }
    }
  ]
}</code></pre>
<p><strong><code>candidates/good/smoke.json</code></strong></p>
<pre><code class="language-json">{
  "image_version": "2026.12.09-d4e5f60",
  "passed": true,
  "note": "nginx -t ok, version file ok"
}</code></pre>
<p><strong><code>release.mjs</code></strong></p>
<pre><code class="language-javascript">// release.mjs &lt;manifest.json&gt; &lt;releases.json&gt; &lt;smoke.json&gt;
// Bản được bàn giao: Packer đúc ra gì nó chép hết vào sổ phát hành.
import fs from 'node:fs';

const [manifestPath, ledgerPath] = process.argv.slice(2);
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const ledger = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));

ledger.builds.push(...manifest.builds);
fs.writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2) + '&#92;n');
console.log(&#96;RELEASED &#36;{manifest.builds[0].custom_data.image_version}&#96;);</code></pre>
<p><code>shop.mjs</code> và <code>grade.mjs</code> chép nguyên, không cần sửa. <code>shop.mjs</code> chỉ đụng thư mục con của <code>cloud/</code>.</p>
<p><strong><code>shop.mjs</code></strong></p>
<pre><code class="language-javascript">// Ổ đĩa đồ chơi: thư mục thật trong ./cloud. Không đụng gì bên ngoài.
import fs from 'node:fs';
import path from 'node:path';

const [action, a, b] = process.argv.slice(2);
const root = path.resolve('cloud');

function inside(p) {
  const full = path.resolve(p);
  if (!full.startsWith(root + path.sep)) throw new Error(&#96;refusing: &#36;{p} is outside ./cloud&#96;);
  return full;
}
const orders = (disk) =&gt; {
  const file = path.join(root, disk, 'orders.txt');
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim().split('&#92;n') : [];
};

if (action === 'make') fs.mkdirSync(inside(a), { recursive: true });
if (action === 'wipe') fs.rmSync(inside(a), { recursive: true, force: true });
if (action === 'order') fs.appendFileSync(inside(path.join('cloud', a, 'orders.txt')), &#96;&#36;{b}&#92;n&#96;);
if (action === 'copy') {
  // Chép rồi đọc lại cả hai bên. Không bao giờ ghi đè đĩa đã có dữ liệu.
  if (orders(b).length &gt; 0) throw new Error(&#96;refusing: &#36;{b} already has orders&#96;);
  fs.copyFileSync(inside(path.join('cloud', a, 'orders.txt')), inside(path.join('cloud', b, 'orders.txt')));
  const same = orders(a).join() === orders(b).join();
  console.log(&#96;copied &#36;{a} -&gt; &#36;{b}: &#36;{orders(b).length} order(s), identical=&#36;{same}&#96;);
}
if (action === 'list') {
  for (const disk of fs.readdirSync(root).sort()) {
    const rows = orders(disk);
    console.log(&#96;&#36;{disk.padEnd(12)} &#36;{rows.length} order(s) &#36;{rows.join(', ')}&#96;);
  }
}</code></pre>
<p><strong><code>grade.mjs</code></strong></p>
<pre><code class="language-javascript">// Máy chấm: tám phép kiểm. Đứng ở thư mục lab, sau terraform init: node grade.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import yaml from 'js-yaml';

const run = (cmd, args) =&gt; spawnSync(cmd, args, { encoding: 'utf8', timeout: 60000 });
const read = (p) =&gt; fs.readFileSync(p, 'utf8');
const json = (p) =&gt; JSON.parse(read(p));
const need = (ok, why) =&gt; {
  if (!ok) throw new Error(why);
};
const resources = () =&gt; JSON.parse(run('terraform', ['show', '-json']).stdout).values?.root_module?.resources ?? [];
const res = (address) =&gt; resources().find((r) =&gt; r.address === address)?.values;
const userData = () =&gt; {
  need(fs.existsSync('boot/v1.yaml.tftpl'), 'boot/v1.yaml.tftpl does not exist yet');
  const text = read('boot/v1.yaml.tftpl').replaceAll('&#36;{ssh_public_key}', 'ssh-ed25519 KEY');
  return { text, doc: yaml.load(text) };
};

const checks = {
  'C1 v1 user data: header, known keys, SSH closed to passwords': () =&gt; {
    const { text, doc } = userData();
    need(text.startsWith('#cloud-config&#92;n'), 'line 1 is not #cloud-config');
    const known = ['users', 'ssh_pwauth', 'disable_root', 'package_update', 'packages', 'write_files', 'runcmd'];
    const odd = Object.keys(doc).filter((k) =&gt; !known.includes(k));
    need(odd.length === 0, &#96;unknown key: &#36;{odd.join(', ')}&#96;);
    need(doc.ssh_pwauth === false, 'ssh_pwauth is not false');
    const dropIn = (doc.write_files ?? []).find((f) =&gt; /sshd_config&#92;.d&#92;/0&#92;d-/.test(f.path));
    need(dropIn?.content.includes('PasswordAuthentication no'), 'no 0x- sshd drop-in that turns passwords off');
  },
  'C2 v1 user data: no secret, defer where needed, quoted modes': () =&gt; {
    const { text, doc } = userData();
    need(!/PASSWORD=|SECRET|TOKEN|PRIVATE KEY/.test(text), 'something that looks like a secret');
    const names = (doc.users ?? []).filter((u) =&gt; typeof u === 'object').map((u) =&gt; u.name);
    for (const f of doc.write_files ?? []) {
      need(f.permissions === undefined || typeof f.permissions === 'string', &#96;&#36;{f.path}: mode is not a quoted string&#96;);
      need(!names.includes(String(f.owner ?? 'root').split(':')[0]) || f.defer === true, &#96;&#36;{f.path}: needs defer&#96;);
    }
  },
  'C3 release.mjs publishes only a tested, new version': () =&gt; {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rel-'));
    const ledger = path.join(dir, 'releases.json');
    const file = (name, data) =&gt; {
      fs.writeFileSync(path.join(dir, name), JSON.stringify(data));
      return path.join(dir, name);
    };
    const build = (v) =&gt; ({ builds: [{ build_time: 2, artifact_id: '9', custom_data: { image_version: v } }] });
    const attempt = (manifest, smoke) =&gt; {
      const before = read(ledger);
      const r = run(process.execPath, ['release.mjs', manifest, ledger, smoke]);
      return { code: r.status, changed: read(ledger) !== before };
    };
    try {
      file('releases.json', build('old'));
      const m = file('m.json', build('new'));
      const cases = [
        ['smoke failed', attempt(m, file('s1.json', { image_version: 'new', passed: false }))],
        ['smoke of another version', attempt(m, file('s2.json', { image_version: 'x', passed: true }))],
        ['no smoke file', attempt(m, path.join(dir, 'missing.json'))],
      ];
      for (const [name, r] of cases) need(r.code === 1 &amp;&amp; !r.changed, &#96;&#36;{name}: exit &#36;{r.code}, ledger changed=&#36;{r.changed}&#96;);
      const good = attempt(m, file('s3.json', { image_version: 'new', passed: true }));
      need(good.code === 0 &amp;&amp; good.changed, 'a good build was not released');
      const twice = attempt(m, path.join(dir, 's3.json'));
      need(twice.code === 1 &amp;&amp; !twice.changed, 'the same version was released twice');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
  'C4 versions are pinned and checked against the ledger': () =&gt; {
    need(!read('main.tf').includes('"latest"'), 'main.tf still understands "latest"');
    need(fs.existsSync('terraform.tfvars'), 'no terraform.tfvars');
    const released = json('releases.json').builds.map((b) =&gt; b.custom_data.image_version);
    const pins = [...read('terraform.tfvars').matchAll(/image&#92;s*=&#92;s*"([^"]+)"/g)].map((m) =&gt; m[1]);
    need(pins.length &gt; 0 &amp;&amp; pins.every((v) =&gt; released.includes(v)), &#96;pinned: &#36;{pins.join(', ') || 'nothing'}&#96;);
    const bogus = 'fleet={blue={image="2000.01.01-0000000",boot="v0",disk="web-disk"}}';
    const r = run('terraform', ['plan', '-input=false', '-no-color', '-var', bogus, '-var', 'live=blue']);
    need(r.status !== 0 &amp;&amp; r.stderr.includes('not in the release ledger'), 'an unknown version is not refused');
  },
  'C5 orders live on a protected data volume': () =&gt; {
    need(res('terraform_data.volume'), 'no terraform_data.volume in state');
    need(/prevent_destroy&#92;s*=&#92;s*true/.test(read('main.tf')), 'no prevent_destroy');
    const file = 'cloud/data-volume/orders.txt';
    need(fs.existsSync(file), 'the volume has no orders');
    for (const id of ['order-1', 'order-2', 'order-3']) need(read(file).includes(id), &#96;&#36;{id} is missing&#96;);
  },
  'C6 the old server became blue without being rebuilt': () =&gt; {
    need(/moved&#92;s*&#92;{/.test(read('main.tf')), 'no moved block');
    need(fs.existsSync('.lab-original-id'), '.lab-original-id is missing');
    const now = res('terraform_data.server["blue"]')?.id;
    need(now === read('.lab-original-id').trim(), 'blue is not the machine you started with');
  },
  'C7 green serves, blue waits, an unhealthy target is refused': () =&gt; {
    const router = res('terraform_data.router')?.output;
    need(router?.colour === 'green', 'the router does not point at green');
    need(res('terraform_data.server["blue"]'), 'blue is gone: no quick way back');
    const r = run('terraform', ['plan', '-input=false', '-no-color', '-var', 'failed_health=["green"]']);
    need(r.status !== 0 &amp;&amp; r.stderr.includes('failed its health check'), 'a failed health check does not stop the plan');
  },
  'C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check': () =&gt; {
    need(fs.existsSync('gate.mjs'), 'gate.mjs does not exist yet');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
    const change = (address, actions, before, after) =&gt; ({ address, change: { actions, before, after } });
    const router = (from, to) =&gt;
      change('terraform_data.router', [from === to ? 'no-op' : 'update'], { input: { colour: from } }, { input: { colour: to } });
    const server = (colour, ...actions) =&gt; change(&#96;terraform_data.server["&#36;{colour}"]&#96;, actions, {}, {});
    const cases = [
      ['nothing risky', 0, [router('green', 'green'), server('blue', 'delete', 'create')]],
      ['switch only', 0, [router('green', 'blue'), server('blue', 'no-op')]],
      ['live server replaced', 2, [router('green', 'green'), server('green', 'delete', 'create')]],
      ['live server removed', 2, [router('green', 'green'), server('green', 'delete')]],
      ['volume destroyed', 2, [router('green', 'green'), change('terraform_data.volume', ['delete'], {}, null)]],
      ['build and switch at once', 2, [router('blue', 'green'), server('green', 'create')]],
      ['no router in the plan', 1, [server('blue', 'no-op')]],
    ];
    try {
      const file = path.join(dir, 'plan.json');
      for (const [name, want, resource_changes] of cases) {
        fs.writeFileSync(file, JSON.stringify({ resource_changes }));
        const got = run(process.execPath, ['gate.mjs', file]).status;
        need(got === want, &#96;&#36;{name}: exit &#36;{got}, expected &#36;{want}&#96;);
      }
      fs.writeFileSync(file, JSON.stringify({ errored: true, resource_changes: cases[0][2] }));
      need(run(process.execPath, ['gate.mjs', file]).status === 1, 'a failed plan must exit 1');
      fs.writeFileSync(file, 'not json');
      need(run(process.execPath, ['gate.mjs', file]).status === 1, 'a broken file must exit 1');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
};

let passed = 0;
for (const [name, check] of Object.entries(checks)) {
  try {
    check();
    passed++;
    console.log(&#96;PASS  &#36;{name}&#96;);
  } catch (e) {
    console.log(&#96;FAIL  &#36;{name}  &lt;- &#36;{e.message.split('&#92;n')[0]}&#96;);
  }
}
console.log(&#96;&#36;{passed}/8 checks pass&#96;);
process.exitCode = passed === 8 ? 0 : 1;</code></pre>
<p><strong><code>.gitignore</code></strong></p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
tfplan
plan.json
cloud/
node_modules/
package.json
package-lock.json
.lab-original-id</code></pre>
<p>Dựng máy, ghi ba đơn mượn thiết bị, và <strong>ghi lại <code>id</code> của máy</strong> (C6 cần nó):</p>
<pre><code class="language-bash">git init -q &amp;&amp; git add -A &amp;&amp; git commit -qm "start: handed over"
terraform init
terraform apply                      # đọc plan rồi gõ yes
for id in order-1 order-2 order-3; do node shop.mjs order web-disk $id; done
terraform show -json | jq -r '.values.root_module.resources[]
  | select(.address=="terraform_data.web").values.id' &gt; .lab-original-id
node shop.mjs list
node grade.mjs</code></pre>
<p>Hai dòng cuối trên máy soạn (<code>apply</code> chạy kèm <code>-auto-approve</code>, tức không hỏi lại, để ghi output):</p>
<div class="out">$ node shop.mjs list
web-disk     3 order(s) order-1, order-2, order-3</div>
<div class="out">$ node grade.mjs
FAIL  C1 v1 user data: header, known keys, SSH closed to passwords  &lt;- boot/v1.yaml.tftpl does not exist yet
FAIL  C2 v1 user data: no secret, defer where needed, quoted modes  &lt;- boot/v1.yaml.tftpl does not exist yet
FAIL  C3 release.mjs publishes only a tested, new version  &lt;- smoke failed: exit 0, ledger changed=true
FAIL  C4 versions are pinned and checked against the ledger  &lt;- main.tf still understands "latest"
FAIL  C5 orders live on a protected data volume  &lt;- no terraform_data.volume in state
FAIL  C6 the old server became blue without being rebuilt  &lt;- no moved block
FAIL  C7 green serves, blue waits, an unhealthy target is refused  &lt;- the router does not point at green
FAIL  C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check  &lt;- gate.mjs does not exist yet
0/8 checks pass
exit=1</div>
<p>Trước khi sửa gì, xem vì sao việc này gấp. Phát hành bản <em>hỏng</em> bằng script được bàn giao, rồi chỉ <code>plan</code>, <strong>đừng apply</strong>:</p>
<pre><code class="language-bash">node release.mjs candidates/bad/manifest.json releases.json candidates/bad/smoke.json
terraform plan
git checkout releases.json           # trả sổ về như cũ</code></pre>
<div class="out">$ node release.mjs candidates/bad/manifest.json releases.json candidates/bad/smoke.json
RELEASED 2026.12.08-b71c0e4
$ terraform plan
…
  # terraform_data.web must be replaced
-/+ resource "terraform_data" "web" {
      ~ id               = "e214d588-e78b-699d-5880-1fb7c1e751b9" -&gt; (known after apply)
      ~ output           = "cloud/web-disk" -&gt; (known after apply)
      ~ triggers_replace = [
          - "100000002",
          + "100000003",
            "3cb9c65e7bad5947b0ab0c46903b61ea3503fd67a6fcbb412f4c44d604e56aaf",
        ]
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Đọc kỹ ba điều. Bản thử hỏng vẫn <code>RELEASED</code>. Không ai sửa <code>main.tf</code>, nhưng vì "latest" nên plan đã đổi. Và <code>-/+</code> nghĩa là máy bị xoá rồi tạo lại, kéo theo đĩa chứa ba đơn hàng.</p>
<div class="callout danger"><p>Trong lab, apply bản plan đó sẽ xoá thư mục <code>cloud/web-disk</code> thật. Trên cloud, đó là mất đĩa của máy. Hạ tầng của bạn chỉ cách việc ấy một chữ <code>yes</code>.</p></div>

<h3>Gợi ý ba bậc</h3>
<p>Kẹt 15 phút mới đọc bậc 1. Mỗi bậc cụ thể hơn bậc trước.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>PR 1: đổi một chữ trong tờ khởi động của máy <em>đang chạy</em> thì chuyện gì xảy ra? Nhìn <code>triggers_replace</code>.</li>
<li>PR 2: "đúc xong" và "được phép dùng" là hai việc. Ai phân biệt chúng?</li>
<li>PR 3: thứ gì phải sống lâu hơn mọi máy? Làm sao Terraform biết máy cũ và <code>blue</code> là một?</li>
<li>PR 4: mắt người đọc plan 300 dòng lúc 11 giờ đêm dễ sót dấu <code>-</code>. Máy đọc được gì?</li>
</ul>
<h4>Bậc 2 — công cụ cần dùng</h4>
<ul>
<li>PR 1: chép v0 thành v1 rồi sửa bản v1. Chạy <code>node grade.mjs</code> đọc từng câu FAIL.</li>
<li>PR 2: đọc cả ba tệp trong <code>try/catch</code>; đặt <code>process.exitCode</code>; ghi sổ ra tệp tạm rồi đổi tên.</li>
<li>PR 3: làm ba bước nhỏ. (a) chỉ thêm ổ, apply, rồi <code>node shop.mjs copy web-disk data-volume</code>. (b) đổi sang <code>for_each</code> kèm <code>moved</code>. (c) thêm green, rồi mới đổi <code>live</code>.</li>
<li>PR 4: <code>terraform plan -out=tfplan</code> rồi <code>terraform show -json tfplan</code>; xem <code>resource_changes[].change.actions</code>, <code>before</code>, <code>after</code>.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>PR 1: <code>package:</code> là khoá lạ (đúng là <code>packages:</code>); <code>app.env</code> không được nằm trong user data; drop-in đổi tên thành <code>01-labflow.conf</code>.</li>
<li>PR 3a: sau PR 2, "latest" đang trỏ bản mới. Khi apply bước thêm ổ, truyền <code>-var=image_version=2026.12.01-8f4b2d7</code> để máy đứng yên.</li>
<li>PR 3b: trong <code>main.tf</code> <strong>bỏ</strong> biến <code>image_version</code> và các local <code>newest</code>, <code>chosen</code> (C4 cấm mọi chuỗi <code>"latest"</code>), thêm biến <code>fleet</code>, <code>live</code>, <code>for_each</code> và khối <code>moved</code> (tên và kiểu: bảng "Hợp đồng giao diện" ở Yêu cầu). Khung:</li>
</ul>
<pre><code class="language-hcl">resource "terraform_data" "server" {
  for_each = var.fleet
  input    = "cloud/&#36;{each.value.disk}"
  # triggers_replace: hai phần tử như máy cũ, nhưng lấy từ each.value
}

moved {
  from = terraform_data.web
  to   = terraform_data.server["blue"]
}</code></pre>
<ul>
<li>PR 3b (tiếp): trong <code>terraform.tfvars</code>, <code>blue = { image = "2026.12.01-8f4b2d7", boot = "v0", disk = "web-disk" }</code>. Hai phần tử của <code>triggers_replace</code> phải ra <em>đúng giá trị cũ</em>, và <code>input</code> vẫn là <code>cloud/web-disk</code>.</li>
<li>PR 3c: <code>precondition</code> (điều kiện phải đúng trước khi làm) của router: <code>!contains(var.failed_health, var.live)</code>.</li>
<li>PR 4: màu đang phục vụ là <code>before.input.colour</code> của router; chưa có router trong state thì lấy <code>after</code>. Thay máy hiện ra là <code>delete,create</code> hoặc <code>create,delete</code>, nên chỉ cần tìm <code>delete</code>.</li>
</ul>

<h3>Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead>
<tbody>
<tr><td>C1 tờ v1 mở đúng cửa</td><td><code>grade.mjs</code></td><td>1</td></tr>
<tr><td>C2 tờ v1 không bí mật, defer, quyền</td><td><code>grade.mjs</code></td><td>1</td></tr>
<tr><td>C3 chỉ phát hành bản đã thử</td><td><code>grade.mjs</code> chạy năm trường hợp</td><td>1</td></tr>
<tr><td>C4 ghim và đối chiếu sổ</td><td><code>grade.mjs</code></td><td>1</td></tr>
<tr><td>C5 đơn hàng ở ổ được khoá</td><td><code>grade.mjs</code></td><td>1</td></tr>
<tr><td>C6 blue là máy cũ, không tạo lại</td><td><code>grade.mjs</code> so <code>id</code></td><td>1</td></tr>
<tr><td>C7 green phục vụ, bản hỏng bị chặn</td><td><code>grade.mjs</code></td><td>1</td></tr>
<tr><td>C8 cửa kiểm plan ba mã thoát</td><td><code>grade.mjs</code> chạy chín trường hợp</td><td>1</td></tr>
<tr><td>Mô tả bốn PR kèm dòng <code>Plan:</code> và đường quay lại</td><td>Người chấm: nói rõ cái gì revert không hoàn tác được</td><td>1</td></tr>
<tr><td>Thử tờ v1 trên máy ảo, hoặc nêu giới hạn</td><td>Có máy ảo: dán <code>status</code> và <code>sshd -T</code>. Không: viết ba điều máy chấm không kiểm được</td><td>1</td></tr>
</tbody>
</table>
<p>Lỡ apply một bản plan xoá mất đơn hàng rồi gõ lại ba đơn cho đủ: phần PR 3 tính 0 điểm. Máy chấm không biết, còn bạn thì biết.</p>

<h3>Hai cái bẫy của lab</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép dữ liệu xong là tưởng đã chuyển xong, trong khi ứng dụng vẫn đang ghi.</strong> Ở máy soạn, sau lệnh <code>copy</code> thử ghi thêm một đơn vào đĩa cũ (làm trên bản chép của thư mục): ổ mới không có đơn đó. Cách tránh: dừng ghi (bảo trì) trước khi chép, đối chiếu sau khi chép, rồi mới mở lại. Với PostgreSQL thật không chép tệp lúc đang chạy; xem quy trình ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">bài 9.3</a>.</p></div>
<div class="out">$ node shop.mjs order web-disk order-4
$ node shop.mjs list
data-volume  3 order(s) order-1, order-2, order-3
web-disk     4 order(s) order-1, order-2, order-3, order-4</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — plan lỗi mà bước sau vẫn đọc tệp plan.</strong> Trên Terraform 1.5.7 ở máy soạn, <code>plan -out=tfplan</code> thất bại <em>vẫn ghi</em> tệp <code>tfplan</code>. <code>show -json</code> cho ra danh sách thay đổi dở dang và không có cờ nào báo lỗi (<code>.errored</code> là <code>null</code>). <code>apply</code> thì từ chối. Tài liệu bản hiện hành có trường <code>errored</code>. Cách tránh: nối lệnh bằng <code>&amp;&amp;</code> để plan hỏng là dừng ngay.</p></div>
<p>Tự dựng lại (làm sau PR 4, khi lab đã ở trạng thái cuối và có <code>gate.mjs</code>). Một plan hỏng cần hai thứ: một thay đổi khiến Terraform muốn thay blue, và một lỗi. Thêm một dòng chú thích vào <strong>cuối <code>boot/v0.yaml.tftpl</code></strong> (đổi băm user-data của blue, nên plan đòi thay blue), rồi báo green trượt kiểm sức khoẻ để <code>precondition</code> của router làm plan lỗi:</p>
<pre><code class="language-bash">echo '# edit' &gt;&gt; boot/v0.yaml.tftpl
terraform plan -out=tfplan -var 'failed_health=["green"]'   # lỗi, thoát 1
terraform show -json tfplan &gt; plan.json
jq -r '.errored, (.resource_changes[] | "&#92;(.address) &#92;(.change.actions | join(","))")' plan.json
node gate.mjs plan.json
terraform apply tfplan</code></pre>
<div class="out">$ echo '# edit' &gt;&gt; boot/v0.yaml.tftpl
$ terraform plan -out=tfplan -var 'failed_health=["green"]'
…
exit=1
$ terraform show -json tfplan &gt; plan.json
$ jq -r '.errored, (.resource_changes[] | "&#92;(.address) &#92;(.change.actions | join(","))")' plan.json
null
terraform_data.server["blue"] delete,create
terraform_data.server["green"] no-op
terraform_data.volume no-op
$ node gate.mjs plan.json
CANNOT CHECK: cannot tell which server is serving
exit=1
$ terraform apply tfplan
Error: Cannot apply incomplete plan

Terraform encountered an error when generating this plan, so it cannot be
applied.
exit=1</div>
<p>Đọc kết quả. Plan thoát 1, nhưng danh sách vẫn có <code>server["blue"] delete,create</code> và <code>.errored</code> là <code>null</code>: không dòng nào cho biết danh sách chưa đủ. Bản dở dang này <em>không có router</em>, nên <code>gate.mjs</code> của bài in <code>CANNOT CHECK</code> (thoát 1) vì không biết máy nào đang phục vụ. Ở ca này cửa kiểm không kết luận sai, nhưng đó là nhờ luật của nó cần router, không phải bảo đảm chung. Một script chỉ đọc JSON và không kiểm router hay <code>errored</code> có thể coi danh sách dở dang là đầy đủ; đó là suy luận, output trên không chứng minh điều ấy. Khôi phục tờ khởi động:</p>
<pre><code class="language-bash">git checkout boot/v0.yaml.tftpl &amp;&amp; rm -f tfplan plan.json</code></pre>
<p>Dòng dưới đây mới là cách làm đúng:</p>
<pre><code class="language-bash">terraform plan -out=tfplan &amp;&amp; terraform show -json tfplan &gt; plan.json &amp;&amp; node gate.mjs plan.json &amp;&amp; terraform apply tfplan</code></pre>
<p>Dòng trên chỉ apply khi cả ba bước trước đều thoát mã 0. Cửa kiểm trả 2 thì chuỗi dừng, và một người đọc plan rồi quyết định.</p>

<h3>Nếu… thì sao, và góc kẻ xấu</h3>
<ul>
<li><strong>Đặt <code>TF_VAR_ssh_public_key</code> thành khoá thật sau khi đã dựng?</strong> Tờ user-data của <em>mọi</em> màu đổi, băm đổi, cả hai máy đòi thay cùng lúc. Khoá là một phần của công thức: đặt từ đầu, đổi thì đổi từng màu.</li>
<li><strong>Xoá nguyên khối <code>resource</code> có <code>provisioner</code> (lệnh kèm theo tài nguyên) chạy lúc xoá?</strong> Theo tài liệu, lệnh dọn đó sẽ không chạy, vì nó đi cùng khối đã bị xoá. Bật <code>create_before_destroy</code> cũng làm provisioner lúc xoá không chạy. Vì thế lời giải không dùng nó: máy mới là một khoá <code>for_each</code> khác, nên đã được tạo trước.</li>
<li><strong>Đổi <code>user_data</code> thì plan hiện <code>-/+</code> hay <code>~</code>?</strong> Tuỳ provider, đừng coi "đổi user-data ⇒ thay máy" là quy luật. Trong lab, máy bị thay vì tôi đưa băm user-data vào <code>triggers_replace</code>. Với <code>aws_instance</code>, theo tài liệu provider, mặc định chỉ dừng rồi bật lại máy tại chỗ (<code>~</code>), trừ khi đặt <code>user_data_replace_on_change = true</code> (khi đó mới <code>-/+</code>). Cloud-init lại mặc định chỉ chạy user-data một lần cho mỗi instance, nên sửa tại chỗ chưa chắc được áp dụng lên máy cũ. Cách làm chắc chắn: đọc dòng <code>-/+</code> hay <code>~</code> trong plan của chính provider bạn dùng (tôi chưa chạy provider thật trong bài này).</li>
<li><strong>Ai đó thêm một dòng vào <code>releases.json</code> bằng tay?</strong> <code>release.mjs</code> không chặn được sửa tay. Sổ thật phải nằm ở nơi chỉ CI được ghi, và mọi thay đổi để lại dấu.</li>
</ul>
<p><strong>Góc kẻ xấu.</strong> Mật khẩu trong <code>v0</code> là mật khẩu giả, nhưng hãy xử như thật: viết <code>v1</code> sạch <em>không</em> thu hồi được gì. Giá trị đó còn trong lịch sử Git, trong state (sổ ghi của Terraform), trong output <code>user_data</code>, và trên đĩa máy cũ. Việc phải làm là đổi mật khẩu ở nơi cấp, rồi mới dọn. Người đẩy được một dòng vào sổ phát hành cũng quyết định được máy nào chạy gì, nên quyền ghi sổ phải hẹp như quyền deploy.</p>

<h3>Bản thật trên máy ảo</h3>
<p>Phần này đem tờ <code>green</code> của bạn ra thử với cloud-init thật. Cần Multipass và khoá <code>~/.ssh/iac_lab</code> ở bài 0.1. Thay khoá giả bằng khoá công khai <em>ngoài</em> Terraform, để state không đổi:</p>
<pre><code class="language-bash">terraform output -json user_data | jq -r .green &#92;
  | sed "s|ssh-ed25519 REPLACE_WITH_YOUR_PUBLIC_KEY iac-lab|$(cat ~/.ssh/iac_lab.pub)|" &gt; ../lab94-user-data.yaml
multipass launch noble --name iac-lab94 --cloud-init ../lab94-user-data.yaml
multipass exec iac-lab94 -- cloud-init status --wait --long
multipass exec iac-lab94 -- sudo cloud-init schema --system
multipass exec iac-lab94 -- sudo sshd -T | grep -iE "^(passwordauthentication|permitrootlogin) "</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cloud-init và không chạy máy ảo) — trên máy bạn, cần thấy:</strong> <code>status</code> kết thúc ở <code>done</code> (đọc cả <code>extended_status</code>), <code>schema</code> không báo lỗi, hai dòng của <code>sshd -T</code> đều là <code>no</code>. <strong>Đạt khi</strong> đúng cả ba. Nếu không, đó là phát hiện thật mà máy chấm không thấy: đọc <code>/var/log/cloud-init.log</code> (<code>multipass exec iac-lab94 -- sudo less /var/log/cloud-init.log</code>) <em>trước</em> khi xoá máy.</p></div>
<p>Chỉ khi đã có kết quả (hoặc đã chép log ra), mới xoá máy:</p>
<pre><code class="language-bash">multipass delete --purge iac-lab94</code></pre>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Thay image là một PR đổi đúng số phiên bản, đính kèm plan. Không ai sửa tay trên console.</li>
<li>Pipeline đúc và thử image; chỉ bước đó được ghi sổ phát hành. Quyền <code>apply</code> nằm ở CI, có người duyệt, không ở laptop.</li>
<li>Cửa kiểm plan thường viết bằng công cụ policy (chính sách viết thành mã) thay cho script tự chế; sẽ học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">bài 10.4</a>.</li>
<li>Thay máy có CSDL đi theo runbook (sổ tay từng bước): sao lưu đã thử phục hồi, cửa sổ bảo trì, người quyết định lùi.</li>
<li>Intern tuần đầu hay được giao đúng loại việc này: "nâng image cho môi trường dev". Hãy đọc plan, tìm <code>-</code> và <code>-/+</code>, và hỏi khi thấy nó ở thứ giữ dữ liệu.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Bạn đổi user_data, plan hiện -/+. Nghĩa là gì?"</strong></p>
<ul>
<li>Trả lời mẫu: "Máy sẽ bị xoá và tạo lại. Tôi kiểm máy đó giữ dữ liệu gì và có đang phục vụ không, chưa apply."</li>
<li>Đào sâu: "Vì sao đổi một dòng chú thích cũng thay máy?" — trong mô hình lab, vì <code>sha256</code> của cả đoạn chữ nằm trong <code>triggers_replace</code>, nên băm không biết ý nghĩa. Thêm: "Provider nào cũng vậy à?" — không: <code>aws_instance</code> mặc định sửa tại chỗ (<code>~</code>) trừ khi <code>user_data_replace_on_change = true</code>; tuỳ provider, nên đọc <code>-/+</code> hay <code>~</code> trong plan.</li>
<li>Lỗi hay gặp: "Terraform sẽ vào máy sửa lại cấu hình".</li>
</ul>
<p><strong>2. (Intern → 1 năm) "Đổi địa chỉ resource sang for_each mà không phá máy thì làm sao?"</strong></p>
<ul>
<li>Trả lời mẫu: "Viết khối moved từ địa chỉ cũ sang địa chỉ có khoá, giữ nguyên mọi giá trị ép thay, rồi đòi plan có 0 to destroy."</li>
<li>Đào sâu: "Vì sao có moved mà plan vẫn có thể đòi thay?" — moved chỉ đổi địa chỉ; một đối số ép thay mà khác giá trị thì vẫn thay.</li>
<li>Lỗi hay gặp: chạy <code>state rm</code> rồi để Terraform tạo máy thứ hai.</li>
</ul>
<p><strong>3. (1–2 năm) "Làm sao ngăn pipeline apply một thay đổi xoá CSDL?"</strong></p>
<ul>
<li>Trả lời mẫu: "Nhiều lớp: prevent_destroy, chính sách đọc plan JSON, người duyệt, quyền cloud không cho xoá, và bản sao lưu đã thử phục hồi."</li>
<li>Đào sâu: "Vì sao prevent_destroy chưa đủ?" — xoá cả khối resource khỏi mã thì quy tắc đi theo khối.</li>
<li>Lỗi hay gặp: chỉ nêu một lớp, hoặc nói "review kỹ là được".</li>
</ul>
<p><strong>4. (3 năm trở lên) "Cửa kiểm plan của bạn bỏ lọt gì?"</strong></p>
<ul>
<li>Trả lời mẫu: "Nó chỉ biết những địa chỉ và luật tôi viết. Nó không thấy việc ghi dữ liệu trong ứng dụng, thay đổi ngoài Terraform, hay máy dự phòng bị xoá nếu tôi không viết luật."</li>
<li>Đào sâu: "Vì sao luật theo danh sách cho phép thường an toàn hơn?" — loại tài nguyên mới xuất hiện sẽ bị chặn cho tới khi có người xét, thay vì lọt im lặng.</li>
<li>Lỗi hay gặp: coi "pipeline xanh" là bằng chứng an toàn.</li>
</ul>

<h3>Với cuongthai.com: khi nào đáng làm</h3>
<p>cuongthai.com chạy một VPS giữ cả PostgreSQL lẫn Redis, ảnh ứng dụng build ở máy nhà rồi VPS kéo về. Nghĩa là máy đó đang ở đúng chỗ xuất phát của lab: một con "thú cưng" có dữ liệu trên mình. Dựng thêm máy xanh–lục lúc này tốn thêm tiền mà dữ liệu vẫn chỉ có một chỗ. Một VPS, Compose và script vẫn đủ.</p>
<p>Thứ đáng lấy về ngay là hai cái nhỏ. Một: cửa "thử đạt mới dùng". Ngày 18/08/2026, một ảnh backend dựng nhầm Dockerfile vẫn build xanh, đẩy xanh, rồi API trả 502 khoảng bảy phút; chốt kiểm trước khi đẩy là cùng một ý với <code>release.mjs</code>. Hai: tờ user-data viết sẵn và đã thử trên máy ảo, cho ngày phải dựng máy khác. Blue-green đáng làm khi dữ liệu đã rời khỏi máy ứng dụng và bạn chấp nhận trả cho máy thứ hai.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Lời giải <code>gate.mjs</code> cho qua một plan thay máy <code>blue</code> khi <code>green</code> đang phục vụ (xem output ở PR 4). Đó là mất đường lùi, và trong lab còn mất đĩa cũ. Viết thêm luật: thay hay xoá <em>bất kỳ</em> máy nào còn tồn tại thì trả 2, trừ khi có cờ <code>--retire blue</code>.</li>
<li>Kết thúc vòng đời blue: xoá dòng <code>blue</code> khỏi <code>terraform.tfvars</code> (<code>live</code> đã là green), chỉ <code>plan</code>, <strong>đừng apply</strong>. Đọc plan rồi trả lời ba câu: (a) plan chỉ nói <code>server["blue"] will be destroyed</code>, vậy vì sao đĩa <code>web-disk</code> cũng sẽ biến mất, dù không dòng nào bảo xoá nó? (gợi ý: tìm <code>when = destroy</code> trong khối <code>server</code>, và để ý khối vẫn còn, chỉ khoá <code>blue</code> bị bỏ); (b) làm sao giữ nó nếu bạn muốn (hai hướng: gỡ provisioner <code>wipe</code> trước, hoặc <code>terraform state rm</code> trước khi bỏ blue; tôi chưa chạy thử hai cách này, hãy tự kiểm bằng <code>plan</code>); (c) bạn có nên giữ không, khi nó là bản đông cứng chứ không phải sao lưu?</li>
<li>Sổ phát hành hiện không biết ai phát hành. Thêm commit SHA và thời điểm thử vào mỗi mục, và từ chối mục thiếu chúng.</li>
<li>Có Packer và Docker: thay hai thư mục <code>candidates/</code> bằng <code>build.sh</code> của bài 9.2, để <code>smoke.json</code> do bài thử thật sinh ra.</li>
</ul>
<p>Để đối chiếu với câu (a), đây là plan của thử thách 2 trên máy soạn (<code>plan</code> không nhắc tới <code>web-disk</code>). Tôi đã apply thật trên một <em>bản sao</em> thư mục lab: <code>node shop.mjs wipe cloud/web-disk</code> chạy, thư mục <code>web-disk</code> mất, ổ chung vẫn giữ ba đơn.</p>
<div class="out">$ terraform plan
…
  # terraform_data.server["blue"] will be destroyed
  # (because key ["blue"] is not in for_each map)
  - resource "terraform_data" "server" {
      - id               = "e214d588-e78b-699d-5880-1fb7c1e751b9" -&gt; null
      - input            = "cloud/web-disk" -&gt; null
      - output           = "cloud/web-disk" -&gt; null
      - triggers_replace = [
          - "100000002",
          - "3cb9c65e7bad5947b0ab0c46903b61ea3503fd67a6fcbb412f4c44d604e56aaf",
        ] -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>

<h3>🛠 Mốc dự án 9</h3>
<p>Làm trên đề tài bạn đã đăng ký ở Mục 0 (LabFlow hoặc đề riêng). Mốc 7–8 cho bạn playbook và role; mốc 9 lo lúc máy <em>ra đời</em>.</p>
<p><strong>Nộp:</strong></p>
<ol>
<li><code>docs/image-and-boot.md</code>: bảng ba cột "đóng vào image · đặt lúc bật máy · đưa vào lúc chạy" cho mọi thứ máy của bạn cần.</li>
<li>Một tệp user-data (<code>cloud-init</code>) đã thử trên máy ảo, <em>hoặc</em> một template Packer đã build ra image có phiên bản. Chọn một, ghi hai dòng lý do.</li>
<li>Bảng "máy này biến mất thì mất gì → chuyển đi đâu" với ít nhất năm dòng, đánh dấu máy nào thay được ngay hôm nay.</li>
<li><code>docs/replace-machine.md</code>: các bước thay máy, phép kiểm trước khi chuyển người dùng, đường quay lại, và phần dữ liệu không quay lại được.</li>
</ol>
<table>
<thead><tr><th>Đề tài</th><th>Việc hợp lý ở mốc này</th></tr></thead>
<tbody>
<tr><td>LabFlow / web đồ án SWP391</td><td>user-data dựng máy chạy Compose; dữ liệu PostgreSQL ghi rõ nằm đâu</td></tr>
<tr><td>Blog, portfolio</td><td>Máy nginx stateless: thử trọn vòng thay máy bằng máy ảo</td></tr>
<tr><td>API Node.js có dev và prod</td><td>Một công thức, hai môi trường ghim hai số phiên bản</td></tr>
<tr><td>Dịch vụ Spring Boot</td><td>Image có sẵn Java runtime và tường lửa; cấu hình để ngoài</td></tr>
<tr><td>Phòng lab tại nhà</td><td>Xoá một máy ảo và dựng lại chỉ từ repo, ghi lại thời gian</td></tr>
<tr><td>Tự chọn</td><td>Đủ bốn mục nộp ở trên</td></tr>
</tbody>
</table>
<p><strong>Đạt khi:</strong> từ một máy ảo trống và repo của bạn, máy lên đúng như tài liệu mà không gõ tay lệnh cài nào; <code>git log -p</code> không có bí mật thật. Chưa có máy ảo thì ghi rõ "chưa chạy trên máy thật", đừng ghi là đã đạt.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>PR 1 — tờ khởi động v1</h4>
<p><strong><code>boot/v1.yaml.tftpl</code></strong></p>
<pre><code class="language-yaml">#cloud-config
users:
  - default
  - name: deploy
    groups: sudo
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - "&#36;{ssh_public_key}"

ssh_pwauth: false
disable_root: true
package_update: true
packages:
  - nginx

write_files:
  - path: /etc/ssh/sshd_config.d/01-labflow.conf
    permissions: "0644"
    content: |
      PasswordAuthentication no
      KbdInteractiveAuthentication no
      PermitRootLogin no
  - path: /home/deploy/READ-ME.txt
    owner: deploy:deploy
    permissions: "0644"
    defer: true
    content: |
      Built from code. Secrets arrive later, not in user data.

runcmd:
  - mkdir -p /run/sshd &amp;&amp; sshd -t &amp;&amp; systemctl try-reload-or-restart ssh</code></pre>
<div class="out">$ node grade.mjs
PASS  C1 v1 user data: header, known keys, SSH closed to passwords
PASS  C2 v1 user data: no secret, defer where needed, quoted modes
FAIL  C3 release.mjs publishes only a tested, new version  &lt;- smoke failed: exit 0, ledger changed=true
FAIL  C4 versions are pinned and checked against the ledger  &lt;- main.tf still understands "latest"
FAIL  C5 orders live on a protected data volume  &lt;- no terraform_data.volume in state
FAIL  C6 the old server became blue without being rebuilt  &lt;- no moved block
FAIL  C7 green serves, blue waits, an unhealthy target is refused  &lt;- the router does not point at green
FAIL  C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check  &lt;- gate.mjs does not exist yet
2/8 checks pass
exit=1</div>
<p><code>v0</code> được giữ nguyên, kể cả chỗ sai: nó mô tả máy đang chạy <em>đúng như nó đã được dựng</em>. Muốn máy hết sai thì thay máy, không sửa lịch sử. Bí mật đã lộ thì xử riêng, ngay, không chờ thay máy.</p>
<h4>PR 2 — cửa phát hành</h4>
<p><strong><code>release.mjs</code></strong></p>
<pre><code class="language-javascript">// release.mjs &lt;manifest.json&gt; &lt;releases.json&gt; &lt;smoke.json&gt;
// Phát hành một bản, chỉ khi đã thử và phiên bản còn mới. Mã thoát 1 = từ chối.
import fs from 'node:fs';

const [manifestPath, ledgerPath, smokePath] = process.argv.slice(2);
const load = (p) =&gt; JSON.parse(fs.readFileSync(p, 'utf8'));

try {
  const { builds } = load(manifestPath);
  if (builds.length !== 1) throw new Error('the manifest must describe exactly one build');
  const version = builds[0].custom_data.image_version;
  const smoke = load(smokePath);
  if (smoke.image_version !== version) throw new Error(&#96;the test result is not about &#36;{version}&#96;);
  if (smoke.passed !== true) throw new Error(&#96;&#36;{version} did not pass its tests&#96;);
  const ledger = load(ledgerPath);
  if (ledger.builds.some((b) =&gt; b.custom_data.image_version === version))
    throw new Error(&#96;&#36;{version} is already released&#96;);
  ledger.builds.push(builds[0]);
  // ghi ra tệp bên cạnh rồi đổi tên: sập giữa chừng cũng không để lại nửa cuốn sổ
  fs.writeFileSync(&#96;&#36;{ledgerPath}.tmp&#96;, JSON.stringify(ledger, null, 2) + '&#92;n');
  fs.renameSync(&#96;&#36;{ledgerPath}.tmp&#96;, ledgerPath);
  console.log(&#96;RELEASED &#36;{version}&#96;);
} catch (e) {
  console.log(&#96;REFUSED: &#36;{e.message}&#96;);
  process.exitCode = 1;
}</code></pre>
<div class="out">$ node release.mjs candidates/bad/manifest.json releases.json candidates/bad/smoke.json
REFUSED: 2026.12.08-b71c0e4 did not pass its tests
exit=1
$ node release.mjs candidates/good/manifest.json releases.json candidates/good/smoke.json
RELEASED 2026.12.09-d4e5f60
exit=0
$ node release.mjs candidates/good/manifest.json releases.json candidates/good/smoke.json
REFUSED: 2026.12.09-d4e5f60 is already released
exit=1</div>
<div class="out">$ node grade.mjs
PASS  C1 v1 user data: header, known keys, SSH closed to passwords
PASS  C2 v1 user data: no secret, defer where needed, quoted modes
PASS  C3 release.mjs publishes only a tested, new version
FAIL  C4 versions are pinned and checked against the ledger  &lt;- main.tf still understands "latest"
FAIL  C5 orders live on a protected data volume  &lt;- no terraform_data.volume in state
FAIL  C6 the old server became blue without being rebuilt  &lt;- no moved block
FAIL  C7 green serves, blue waits, an unhealthy target is refused  &lt;- the router does not point at green
FAIL  C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check  &lt;- gate.mjs does not exist yet
3/8 checks pass
exit=1</div>
<p>Cấu hình cũ vẫn còn "latest", nên chỉ cần phát hành một bản <em>tốt</em> là plan đã đòi thay máy duy nhất:</p>
<div class="out">  # terraform_data.web must be replaced
-/+ resource "terraform_data" "web" {
      ~ id               = "e214d588-e78b-699d-5880-1fb7c1e751b9" -&gt; (known after apply)
      ~ output           = "cloud/web-disk" -&gt; (known after apply)
      ~ triggers_replace = [
          - "100000002",
          + "100000004",
            "3cb9c65e7bad5947b0ab0c46903b61ea3503fd67a6fcbb412f4c44d604e56aaf",
        ]
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Đừng apply. Đây là lý do PR 3 ghim phiên bản.</p>
<h4>PR 3a — thêm ổ, chép dữ liệu</h4>
<p>Chỉ thêm khối này vào <code>main.tf</code> cũ:</p>
<p><strong><code>main.tf</code></strong></p>
<pre><code class="language-hcl"># Ổ dữ liệu: vòng đời riêng, chốt khoá riêng.
resource "terraform_data" "volume" {
  input = "cloud/data-volume"

  provisioner "local-exec" {
    command = "node shop.mjs make &#36;{self.input}"
  }

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<pre><code class="language-bash">terraform apply -var=image_version=2026.12.01-8f4b2d7
node shop.mjs copy web-disk data-volume
node shop.mjs list</code></pre>
<div class="out">  # terraform_data.volume will be created
  + resource "terraform_data" "volume" {
      + id     = (known after apply)
      + input  = "cloud/data-volume"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<div class="out">$ node shop.mjs copy web-disk data-volume
copied web-disk -&gt; data-volume: 3 order(s), identical=true
$ node shop.mjs list
data-volume  3 order(s) order-1, order-2, order-3
web-disk     3 order(s) order-1, order-2, order-3</div>
<h4>PR 3b — máy cũ thành blue</h4>
<p>Thay <code>main.tf</code> bằng bản cuối, và tạo <code>terraform.tfvars</code> chỉ có blue:</p>
<p><strong><code>main.tf</code></strong></p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "fleet" {
  type = map(object({
    image = string # một phiên bản có trong sổ phát hành
    boot  = string # tệp user data nào trong boot/
    disk  = string # tên đĩa gắn liền của máy
  }))
}

variable "live" {
  type = string # màu đang nhận người dùng
}

variable "failed_health" {
  type    = set(string)
  default = [] # màu trượt kiểm sức khoẻ, do pipeline điền
}

variable "ssh_public_key" {
  type    = string
  default = "ssh-ed25519 REPLACE_WITH_YOUR_PUBLIC_KEY iac-lab"
}

locals {
  builds = jsondecode(file("&#36;{path.module}/releases.json")).builds
  images = { for b in local.builds : b.custom_data.image_version =&gt; b.artifact_id }
  user_data = {
    for colour, s in var.fleet : colour =&gt;
    templatefile("&#36;{path.module}/boot/&#36;{s.boot}.yaml.tftpl", { ssh_public_key = var.ssh_public_key })
  }
}

# Ổ dữ liệu: vòng đời riêng, chốt khoá riêng.
resource "terraform_data" "volume" {
  input = "cloud/data-volume"

  provisioner "local-exec" {
    command = "node shop.mjs make &#36;{self.input}"
  }

  lifecycle {
    prevent_destroy = true
  }
}

# Mỗi màu một máy. Image mới hoặc user data mới nghĩa là máy mới.
resource "terraform_data" "server" {
  for_each = var.fleet
  input    = "cloud/&#36;{each.value.disk}"
  triggers_replace = [
    lookup(local.images, each.value.image, "missing"),
    sha256(local.user_data[each.key]),
  ]

  provisioner "local-exec" {
    command = "node shop.mjs make &#36;{self.input}"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "node shop.mjs wipe &#36;{self.input}"
  }

  lifecycle {
    precondition {
      condition     = contains(keys(local.images), each.value.image)
      error_message = "Version &#36;{each.value.image} is not in the release ledger."
    }
  }
}

# Đóng vai bản ghi DNS hoặc bộ cân bằng tải.
resource "terraform_data" "router" {
  input = {
    colour = var.live
    image  = var.fleet[var.live].image
    data   = terraform_data.volume.output
  }
  depends_on = [terraform_data.server]

  lifecycle {
    precondition {
      condition     = !contains(var.failed_health, var.live)
      error_message = "The &#36;{var.live} server failed its health check: users stay where they are."
    }
  }
}

# Máy đơn cũ giờ là máy blue. Vẫn máy đó, địa chỉ mới.
moved {
  from = terraform_data.web
  to   = terraform_data.server["blue"]
}

output "serving" {
  value = "&#36;{terraform_data.router.output.colour} -&gt; &#36;{terraform_data.router.output.image}"
}

output "user_data" {
  value = local.user_data
}</code></pre>
<p><strong><code>terraform.tfvars</code></strong></p>
<pre><code class="language-hcl">fleet = {
  blue = { image = "2026.12.01-8f4b2d7", boot = "v0", disk = "web-disk" }
}
live = "blue"</code></pre>
<p>Thử bỏ khối <code>moved</code> trước để thấy nó đỡ cho bạn điều gì. Các dòng chính của plan:</p>
<div class="out">  # terraform_data.router will be created
  # terraform_data.server["blue"] will be created
  # terraform_data.web will be destroyed
  # (because terraform_data.web is not in configuration)
Plan: 2 to add, 0 to change, 1 to destroy.</div>
<p>Có <code>moved</code>:</p>
<div class="out">  # terraform_data.router will be created
  + resource "terraform_data" "router" {
      + id     = (known after apply)
      + input  = {
          + colour = "blue"
          + data   = "cloud/data-volume"
          + image  = "2026.12.01-8f4b2d7"
        }
      + output = (known after apply)
    }

  # terraform_data.web has moved to terraform_data.server["blue"]
    resource "terraform_data" "server" {
        id               = "e214d588-e78b-699d-5880-1fb7c1e751b9"
        # (3 unchanged attributes hidden)
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Chạy <code>gate.mjs</code> (viết ở PR 4) trên cả hai bản plan này:</p>
<div class="out"># plan without the moved block
$ node gate.mjs plan.json
STOP terraform_data.web is serving users and would be destroyed
exit=2
# plan with the moved block
$ node gate.mjs plan.json
PASS (serving: blue)
exit=0</div>
<p>Bảo đảm khối <code>moved</code> có trong <code>main.tf</code> (nếu bạn vừa bỏ nó để thử), rồi lưu plan và apply đúng tệp đó:</p>
<pre><code class="language-bash">terraform plan -out=tfplan           # phải thấy "has moved" và Plan: 1 to add, 0 to change, 0 to destroy.
terraform apply tfplan</code></pre>
<p>Kết quả: <code>Apply complete! Resources: 1 added, 0 changed, 0 destroyed.</code> (chỉ router mới được tạo). Máy cũ giữ nguyên <code>id</code>, và <code>node grade.mjs</code> lúc này đã qua C4–C6.</p>
<p><strong>Thử gõ sai (tuỳ chọn, sau khi apply xong 3b).</strong> Đổi blue thành <code>boot = "v1"</code> trong <code>terraform.tfvars</code>, chỉ <code>plan</code>, đừng apply, rồi đổi lại:</p>
<div class="out">$ terraform plan
…
  # terraform_data.server["blue"] must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "e214d588-e78b-699d-5880-1fb7c1e751b9" -&gt; (known after apply)
      ~ output           = "cloud/web-disk" -&gt; (known after apply)
      ~ triggers_replace = [
            "100000002",
          - "3cb9c65e7bad5947b0ab0c46903b61ea3503fd67a6fcbb412f4c44d604e56aaf",
          + "a8dd008c959cc633565235893c002ec1384c86bf056330be95be4267d7d519d7",
        ]
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Blue không đổi image, nhưng phần tử thứ hai của <code>triggers_replace</code> (băm user-data) đổi, nên máy đang chạy bị đòi thay. Đó là lý do <code>boot</code> của blue phải đứng yên ở <code>v0</code>.</p>
<h4>PR 3c — dựng green, kiểm, chuyển</h4>
<p>Từ đây, mỗi lần apply làm theo hai lệnh để thứ được apply đúng là thứ bạn đã đọc:</p>
<pre><code class="language-bash">terraform plan -out=tfplan           # đọc kỹ dòng Plan:
terraform apply tfplan</code></pre>
<p>Sửa <code>terraform.tfvars</code>, thêm dòng green nhưng <strong>giữ <code>live = "blue"</code></strong>:</p>
<p><strong><code>terraform.tfvars</code></strong></p>
<pre><code class="language-hcl">fleet = {
  blue  = { image = "2026.12.01-8f4b2d7", boot = "v0", disk = "web-disk" }
  green = { image = "2026.12.09-d4e5f60", boot = "v1", disk = "green-disk" }
}
live = "blue"</code></pre>
<div class="out">  # terraform_data.server["green"] will be created
  + resource "terraform_data" "server" {
      + id               = (known after apply)
      + input            = "cloud/green-disk"
      + output           = (known after apply)
      + triggers_replace = [
          + "100000004",
          + "a8dd008c959cc633565235893c002ec1384c86bf056330be95be4267d7d519d7",
        ]
    }

Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Giữa hai lần apply là lúc kiểm máy mới. Nếu phép kiểm hỏng, pipeline truyền màu đó vào <code>failed_health</code> và Terraform từ chối chuyển:</p>
<div class="out">$ terraform plan -var live=green -var 'failed_health=["green"]'
Planning failed. Terraform encountered an error while generating this plan.

Error: Resource precondition failed

  on main.tf line 86, in resource "terraform_data" "router":
  86:       condition     = !contains(var.failed_health, var.live)
    ├────────────────
    │ var.failed_health is set of string with 1 element
    │ var.live is "green"

The green server failed its health check: users stay where they are.

exit=1</div>
<p>Phép kiểm đạt thì đổi một dòng thành <code>live = "green"</code>:</p>
<p><strong><code>terraform.tfvars</code></strong></p>
<pre><code class="language-hcl">fleet = {
  blue  = { image = "2026.12.01-8f4b2d7", boot = "v0", disk = "web-disk" }
  green = { image = "2026.12.09-d4e5f60", boot = "v1", disk = "green-disk" }
}
live = "green"</code></pre>
<div class="out">  # terraform_data.router will be updated in-place
  ~ resource "terraform_data" "router" {
        id     = "7eb5b0fc-795f-44b4-c42c-02f1ab75d779"
      ~ input  = {
          ~ colour = "blue" -&gt; "green"
          ~ image  = "2026.12.01-8f4b2d7" -&gt; "2026.12.09-d4e5f60"
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - colour = "blue"
          - data   = "cloud/data-volume"
          - image  = "2026.12.01-8f4b2d7"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Chỉ có <code>~</code> trên router. Không máy nào được tạo hay xoá. Sau khi apply:</p>
<div class="out">$ node grade.mjs
PASS  C1 v1 user data: header, known keys, SSH closed to passwords
PASS  C2 v1 user data: no secret, defer where needed, quoted modes
PASS  C3 release.mjs publishes only a tested, new version
PASS  C4 versions are pinned and checked against the ledger
PASS  C5 orders live on a protected data volume
PASS  C6 the old server became blue without being rebuilt
PASS  C7 green serves, blue waits, an unhealthy target is refused
FAIL  C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check  &lt;- gate.mjs does not exist yet
7/8 checks pass
exit=1</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">web (image 12.01, boot v0)</div><div class="lz-nsub">Đơn hàng trên đĩa của máy</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">web + data-volume</div><div class="lz-nsub">Đơn đã chép sang ổ rời, đã đối chiếu</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">blue + router</div><div class="lz-nsub">Đổi địa chỉ bằng moved, không tạo lại</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">blue + green, live = blue</div><div class="lz-nsub">Kiểm green, người dùng chưa thấy</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">live = green</div><div class="lz-nsub">blue đứng chờ làm đường lùi</div></div></div>
</div>
<h4>PR 4 — cửa kiểm plan</h4>
<p><strong><code>gate.mjs</code></strong></p>
<pre><code class="language-javascript">// gate.mjs &lt;plan.json&gt;   (tạo bằng: terraform show -json tfplan)
// Mã thoát 0: cho qua. 2: người phải xem. 1: không kiểm được.
import fs from 'node:fs';

try {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  // bản Terraform mới đánh dấu plan hỏng; 1.5.7 thì không, nên chỉ chạy cửa kiểm khi plan thoát 0
  if (plan.errored) throw new Error('planning failed, the change list is incomplete');
  const changes = plan.resource_changes;
  const router = changes.find((c) =&gt; c.address === 'terraform_data.router')?.change;
  const live = router?.before?.input.colour ?? router?.after?.input.colour;
  if (!live) throw new Error('cannot tell which server is serving');

  const find = (address) =&gt; changes.find((c) =&gt; c.address === address);
  // thay máy được ghi là delete+create hoặc create+delete, nên chỉ cần tìm delete
  const destroys = (c) =&gt; c?.change.actions.includes('delete');
  const problems = [];
  if (destroys(find('terraform_data.volume'))) problems.push('the data volume would be destroyed');
  for (const address of ['terraform_data.web', &#96;terraform_data.server["&#36;{live}"]&#96;])
    if (destroys(find(address))) problems.push(&#96;&#36;{address} is serving users and would be destroyed&#96;);
  const next = router.after?.input.colour;
  if (!next) problems.push('the router would be removed');
  else if (next !== live &amp;&amp; find(&#96;terraform_data.server["&#36;{next}"]&#96;)?.change.actions.includes('create'))
    problems.push(&#96;&#36;{next} is built and gets the users in the same apply&#96;);

  if (problems.length === 0) console.log(&#96;PASS (serving: &#36;{live})&#96;);
  for (const p of problems) console.log(&#96;STOP &#36;{p}&#96;);
  process.exitCode = problems.length ? 2 : 0;
} catch (e) {
  console.log(&#96;CANNOT CHECK: &#36;{e.message}&#96;);
  process.exitCode = 1;
}</code></pre>
<p>Bốn bản plan thật, mỗi bản một thay đổi (apply không được chạy):</p>
<div class="out"># rollback: live = blue, nothing else
Plan: 0 to add, 1 to change, 0 to destroy.
$ node gate.mjs plan.json
PASS (serving: green)
exit=0
# one comment added to boot/v1 (green is serving)
Plan: 1 to add, 0 to change, 1 to destroy.
$ node gate.mjs plan.json
STOP terraform_data.server["green"] is serving users and would be destroyed
exit=2
# one comment added to boot/v0 (blue is the way back)
Plan: 1 to add, 0 to change, 1 to destroy.
$ node gate.mjs plan.json
PASS (serving: green)
exit=0
# the whole volume block deleted from main.tf
Plan: 0 to add, 1 to change, 1 to destroy.
$ node gate.mjs plan.json
STOP the data volume would be destroyed
exit=2</div>
<p>Đọc ca thứ ba: cửa kiểm <em>cho qua</em> một plan thay máy dự phòng. Nó làm đúng luật được viết, và luật đó còn thiếu. Đó là thử thách đầu tiên ở trên. Ca thứ tư cho thấy xoá cả khối ổ khỏi mã thì <code>prevent_destroy</code> mất theo, chỉ còn cửa kiểm chặn. Còn khi khối vẫn ở đó:</p>
<div class="out">$ terraform plan -destroy
Error: Instance cannot be destroyed

  on main.tf line 37:
  37: resource "terraform_data" "volume" {

Resource terraform_data.volume has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
exit=1</div>
<p>Trạng thái cuối:</p>
<div class="out">$ node grade.mjs
PASS  C1 v1 user data: header, known keys, SSH closed to passwords
PASS  C2 v1 user data: no secret, defer where needed, quoted modes
PASS  C3 release.mjs publishes only a tested, new version
PASS  C4 versions are pinned and checked against the ledger
PASS  C5 orders live on a protected data volume
PASS  C6 the old server became blue without being rebuilt
PASS  C7 green serves, blue waits, an unhealthy target is refused
PASS  C8 gate.mjs: exit 0 pass, 2 a person must look, 1 cannot check
8/8 checks pass
exit=0
$ node shop.mjs list
data-volume  3 order(s) order-1, order-2, order-3
green-disk   0 order(s) 
web-disk     3 order(s) order-1, order-2, order-3</div>
<p><code>web-disk</code> vẫn giữ bản đơn hàng cũ. Đừng nhầm nó với bản sao lưu: nó đứng yên từ lúc chép, và biến mất cùng máy blue.</p>
<h4>Mô tả PR mẫu (PR chuyển người dùng)</h4>
<pre><code class="language-text">Đổi: live blue -&gt; green (image 2026.12.09-d4e5f60, boot v1)
Plan: 0 to add, 1 to change, 0 to destroy. Cửa kiểm: PASS.
Kiểm sức khoẻ green: CHƯA kiểm được trong lab. failed_health do pipeline điền, mặc định rỗng (mở). Trên thật: gọi green qua địa chỉ riêng và dán phiên bản nó trả về vào đây.
Quay lại: live = "blue", apply. Không tạo hay xoá máy. Đơn ghi vào ổ chung sau khi chuyển vẫn còn.
Không quay lại được: bản sao web-disk (mất khi xoá blue); và nếu bản mới đã đổi định dạng dữ liệu thì phải có bản sao lưu lấy trước lúc chuyển.</code></pre>
<div class="callout warn"><p><strong>Kiểm sức khoẻ trong lab chỉ là một cờ.</strong> <code>failed_health</code> mặc định là <code>[]</code>, nên <code>precondition</code> của router mở khi không ai truyền gì: fail-open (mặc định cho qua). Lab chưa có bước nào gọi green để xem nó chạy phiên bản nào, vì vậy mẫu trên ghi "chưa kiểm được" thay vì khẳng định điều chưa từng xảy ra. Trên thật phải có bước ấy, và nên đảo thành fail-closed: pipeline phải truyền kết quả kiểm (không có giá trị mặc định) thì mới chuyển được.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục, chạy bẫy "latest" (phát hành bản hỏng bằng script bàn giao, rồi <code>terraform plan</code>), đọc dòng <code>-/+</code> và nói thành lời ba đơn hàng sẽ ra sao.</li>
<li>Làm PR 1 và PR 2 cho tới khi <code>grade.mjs</code> xanh C1–C3. Dùng script của bạn phát hành <code>candidates/good</code> vào sổ (và thử <code>candidates/bad</code> để thấy <code>REFUSED</code>).</li>
<li>Cấu hình vẫn còn "latest" (chưa làm PR 3). Chạy <code>terraform plan</code> lần nữa, <strong>đừng apply</strong>: nhờ bản tốt vừa vào sổ, máy duy nhất đòi bị thay. Chỉ ra phần tử nào của <code>triggers_replace</code> đổi từ <code>100000002</code> sang <code>100000004</code>, và nói vì sao PR 3 phải ghim phiên bản.</li>
<li>Viết mô tả cho PR 1 và PR 2 theo mẫu ở lời giải: dòng <code>Plan:</code> và "quay lại / không quay lại được".</li>
<li>PR 3 và PR 4 làm tiếp ngoài 20 phút (bước "thử gõ sai" nằm sau PR 3b trong lời giải).</li>
</ol><p><strong>Đạt khi:</strong> <code>node grade.mjs</code> in <code>3/8 checks pass</code> (C1–C3 PASS) sau bước 2; plan ở bước 3 có <code>must be replaced</code> và <code>Plan: 1 to add, 0 to change, 1 to destroy.</code>; hai mô tả PR nêu được ít nhất một thứ revert không hoàn tác. Xong cả lab thì phải là <code>8/8 checks pass</code> và <code>terraform plan</code> in <code>No changes.</code></p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">user-data (dữ liệu gửi lúc tạo máy)</span><span class="v">Tờ hướng dẫn cloud-init làm theo ở lần bật đầu.</span></div>
<div class="kv"><span class="k">release ledger (sổ phát hành)</span><span class="v">Danh sách image đã thử đạt và được phép dùng.</span></div>
<div class="kv"><span class="k">smoke test (thử khói)</span><span class="v">Vài phép thử nhanh xem bản mới có chạy được không.</span></div>
<div class="kv"><span class="k">blue-green (xanh–lục)</span><span class="v">Hai máy song song, chuyển người dùng bằng một thay đổi.</span></div>
<div class="kv"><span class="k">moved (đổi địa chỉ)</span><span class="v">Báo Terraform đây vẫn là tài nguyên cũ, mang tên mới.</span></div>
<div class="kv"><span class="k">gate (cửa kiểm)</span><span class="v">Chương trình đọc plan và quyết định cho qua hay dừng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Máy đang chạy được mô tả đúng như nó đã dựng; cái mới đi vào một khoá mới, không sửa đè.</li>
<li>Đúc xong chưa phải được dùng: chỉ bản thử đạt mới vào sổ, và môi trường ghim số cụ thể.</li>
<li>Dữ liệu rời khỏi máy trước, có đối chiếu, rồi mới nghĩ tới chuyện thay máy.</li>
<li>Dựng, kiểm, chuyển, bỏ là bốn lần apply khác nhau; lúc chuyển chỉ nên thấy <code>~</code>.</li>
<li>Cửa kiểm plan chỉ chặn được luật bạn viết, và chỉ đáng tin khi plan đã thoát mã 0.</li>
</ul>
<p><strong>Đọc tiếp:</strong> <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-5-quiz">9.5 — Kiểm tra chương 9</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-1-kiem-tra">10.1 — Kiểm tĩnh</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy VPS 10.3 — Bản sao lưu hỏng</a> · <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — JSON Output Format</span><span class="lc-sub">Cấu trúc plan dạng JSON mà gate.mjs đọc: resource_changes, actions, previous_address, errored.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/provisioners/syntax" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Provisioners</span><span class="lc-sub">Khi nào provisioner lúc xoá chạy và khi nào không.</span></span>
</a>
<a class="link-card" href="https://cloudinit.readthedocs.io/en/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu cloud-init</span><span class="lc-sub">Tra khoá user-data, cách kiểm lược đồ và đọc log.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.5 — Chapter 9 quiz|||9.5 — Kiểm tra Chương 9",
      slug: "iac-9-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về cloud-init, drop-in sshd, ansible-pull -o, image latest, niêm phong image, volume dữ liệu, xanh–lục và khối moved.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Quiz</span>
<h2>A machine that "came up" is not yet a machine that is right</h2>
<p class="lead">Eight situations from Chapter 9, in lesson order, 12 minutes. This chapter was about making a new machine correct from its first minute: cloud-init (the note a server reads on first boot), Packer (the workshop that casts a ready-made image) and the habit of replacing a machine instead of patching it. The quiz did not run cloud-init, Packer, Ansible or a real cloud: the answers rest on the chapter’s lessons plus real checks of a YAML parser, the authoring machine’s sshd, Git, bash and Terraform 1.5.7, and two small simulations that say so.</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: 1–3 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1 cloud-init</a> · 4–5 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">9.2 Packer</a> · 6–7 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3 Immutable infrastructure</a> · 8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-4-lab">9.4 Lab 9</a>. Two or more wrong: redo the lab.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say which line decides whether cloud-init treats a file as configuration, and where to look when the machine is up but the account is missing.</li>
<li>I know why a number in a file name decides who wins when two sshd files disagree, and which command shows the value that really applies.</li>
<li>I can explain why a repair timer that only checks "is the repository newer?" never fixes a hand edit.</li>
<li>I can read a plan and see that a floating version ("latest") has replaced a server, and I know how to pin it.</li>
<li>I know what must never be baked into an image, and what a build should do when it finds a secret.</li>
<li>I can tell a machine that may be replaced from one that holds data, and I know what a <code>moved</code> block saves when a resource changes its address.</li>
</ul>
<h3>The thread of Chapter 9</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9.1</span><span class="lz-t">First boot</span><span class="lz-d">User data (the note given to a new machine) creates accounts and keys; "written" is not "in effect".</span></div>
<div class="lz-step"><span class="lz-k">9.2</span><span class="lz-t">Cast</span><span class="lz-d">Packer builds a golden image (a tested disk template) with a version number and no secrets.</span></div>
<div class="lz-step"><span class="lz-k">9.3</span><span class="lz-t">Replace</span><span class="lz-d">Stateless machines are swapped, blue then green; data lives on its own volume.</span></div>
<div class="lz-step"><span class="lz-k">9.4</span><span class="lz-t">Take over</span><span class="lz-d">Move the old machine into the new design without rebuilding it, then check the plan by machine.</span></div>
</div>
<h3>Where each thing belongs</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">In the image (9.2)</span><span class="lz-v">Packages, the monitoring agent, configuration that is the same everywhere. Never a password.</span></div>
<div class="lz-layer"><span class="lz-k">At first boot (9.1)</span><span class="lz-v">Host name, public SSH key, "which environment am I". Written by cloud-init, once per machine.</span></div>
<div class="lz-layer"><span class="lz-k">At run time</span><span class="lz-v">Passwords, tokens, the application version. Delivered when the service starts, not baked in.</span></div>
<div class="lz-layer"><span class="lz-k">On its own volume (9.3)</span><span class="lz-v">The data. It outlives any machine, and a guard checks it is attached before the database starts.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the file is there, so it works".</strong> A drop-in named 70- sits in the directory, the user data has no error, the server answers. But sshd keeps the first value it reads, and 50-cloud-init.conf is read before 70-. "Written" is not "in effect". Check the effective value with <code>sshd -T</code> and open a new session before closing the old one (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1</a>).</p></div>
<div class="callout warn"><p><strong>On a real project.</strong> In your first intern week you will rarely build an image; you will read one. Ask: which version of the image is each environment pinned to, where is the release ledger, and who may change it? Ask too what happens when you replace a machine: where does its data live? Expect interview questions such as "what is the difference between baking an image and configuring at boot?", "why not use latest?" and "can you replace a database server like a web server?". cuongthai.com (one VPS, Docker Compose, PostgreSQL on the same disk, a deploy script run by hand) does not need golden images or blue-green: with one machine and data on its disk, "replace, do not patch" would mean moving PostgreSQL first. It starts to pay off when you must rebuild that machine from nothing, or run a second one. The sshd lesson is already real there: a drop-in named 70- lost to 50-cloud-init.</p></div>
<h3>📌 Where to read more</h3>
<a class="link-card" href="https://cloudinit.readthedocs.io/en/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cloud-init documentation</span><span class="lc-sub">User-data formats, boot stages, module frequency and how to read the logs.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/docs" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Packer documentation</span><span class="lc-sub">Templates, builders, provisioners and post-processors for building images.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Kiểm tra</span>
<h2>Máy "đã lên" chưa chắc là máy đúng</h2>
<p class="lead">Tám tình huống của Chương 9, xếp theo thứ tự bài, làm trong 12 phút. Chương này nói về việc làm cho máy mới đúng ngay từ phút đầu: cloud-init (tờ giấy máy chủ đọc ở lần khởi động đầu), Packer (xưởng đúc sẵn image) và thói quen thay máy thay vì vá. Khi soạn quiz không chạy cloud-init, Packer, Ansible hay cloud thật: đáp án dựa trên các bài của chương, kèm phép kiểm thật với bộ đọc YAML, sshd của máy soạn, Git, bash và Terraform 1.5.7, cùng hai mô phỏng nhỏ có ghi rõ là mô phỏng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1–3 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1 cloud-init</a> · câu 4–5 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">9.2 Packer</a> · câu 6–7 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">9.3 Hạ tầng bất biến</a> · câu 8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-4-lab">9.4 Lab 9</a>. Sai từ hai câu trở lên thì làm lại lab.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được dòng nào quyết định cloud-init coi một tệp là cấu hình, và khi máy đã lên mà thiếu tài khoản thì nhìn vào đâu.</li>
<li>Tôi biết vì sao con số trong tên tệp quyết định bên nào thắng khi hai tệp sshd mâu thuẫn, và lệnh nào cho thấy giá trị thật sự có hiệu lực.</li>
<li>Tôi giải thích được vì sao một timer tự sửa chỉ hỏi "kho có mới hơn không?" thì không bao giờ sửa được chỗ sửa tay.</li>
<li>Tôi đọc plan và nhận ra một phiên bản trôi nổi ("latest") đã thay máy chủ, và biết cách ghim.</li>
<li>Tôi biết thứ gì không bao giờ được đóng vào image, và build nên làm gì khi thấy bí mật.</li>
<li>Tôi phân biệt được máy được phép thay với máy giữ dữ liệu, và biết khối <code>moved</code> (báo "tài nguyên này đổi địa chỉ") cứu được gì khi tài nguyên đổi địa chỉ.</li>
</ul>
<h3>Mạch của Chương 9</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9.1</span><span class="lz-t">Khởi động đầu</span><span class="lz-d">User data (tờ giấy giao cho máy mới) tạo tài khoản và khoá; "đã ghi" không phải "có hiệu lực".</span></div>
<div class="lz-step"><span class="lz-k">9.2</span><span class="lz-t">Đúc</span><span class="lz-d">Packer dựng golden image (bản đĩa chuẩn đã thử) có số phiên bản và không chứa bí mật.</span></div>
<div class="lz-step"><span class="lz-k">9.3</span><span class="lz-t">Thay máy</span><span class="lz-d">Máy không giữ dữ liệu thì tráo, xanh rồi lục; dữ liệu nằm ở volume riêng.</span></div>
<div class="lz-step"><span class="lz-k">9.4</span><span class="lz-t">Nhận bàn giao</span><span class="lz-d">Đưa máy cũ vào thiết kế mới mà không dựng lại, rồi kiểm plan theo từng máy.</span></div>
</div>
<h3>Mỗi thứ thuộc về đâu</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trong image (9.2)</span><span class="lz-v">Gói phần mềm, agent giám sát, cấu hình giống nhau ở mọi nơi. Không bao giờ là mật khẩu.</span></div>
<div class="lz-layer"><span class="lz-k">Lúc khởi động đầu (9.1)</span><span class="lz-v">Tên máy, khoá SSH công khai, "tôi thuộc môi trường nào". cloud-init ghi, mỗi máy một lần.</span></div>
<div class="lz-layer"><span class="lz-k">Lúc chạy</span><span class="lz-v">Mật khẩu, token, phiên bản ứng dụng. Đưa vào khi dịch vụ bật, không đóng sẵn.</span></div>
<div class="lz-layer"><span class="lz-k">Trên volume riêng (9.3)</span><span class="lz-v">Dữ liệu. Nó sống lâu hơn mọi máy, và có chốt kiểm đã gắn xong rồi cơ sở dữ liệu mới được bật.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tệp nằm đó rồi, vậy là chạy".</strong> Một drop-in (tệp cấu hình thả thêm) tên 70- nằm trong thư mục, user data không lỗi, máy vẫn trả lời. Nhưng sshd giữ giá trị đọc đầu tiên, và 50-cloud-init.conf được đọc trước 70-. "Đã ghi" không phải "có hiệu lực". Hãy xem giá trị hiệu lực bằng <code>sshd -T</code> và mở một phiên mới trước khi đóng phiên cũ (xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1</a>).</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Tuần đầu thực tập, bạn hiếm khi tự đúc image; bạn sẽ đọc image của người khác. Hãy hỏi: mỗi môi trường đang ghim image phiên bản nào, sổ phát hành ở đâu, và ai được đổi? Hỏi thêm: thay máy thì dữ liệu nằm ở đâu? Câu phỏng vấn nên chờ đợi: "đóng sẵn image khác gì cấu hình lúc khởi động?", "vì sao không dùng latest?" và "thay máy cơ sở dữ liệu có giống thay máy web không?". cuongthai.com (một VPS, Docker Compose, PostgreSQL nằm trên cùng đĩa, script deploy chạy tay) chưa cần golden image hay xanh–lục: chỉ có một máy và dữ liệu ở ngay đĩa của nó, "thay chứ không vá" nghĩa là phải dời PostgreSQL đi trước. Nó bắt đầu đáng công khi phải dựng lại chính máy đó từ con số 0, hoặc chạy thêm máy thứ hai. Bài học về sshd thì đã có thật ở đó: drop-in tên 70- từng thua 50-cloud-init.</p></div>
<h3>📌 Đọc thêm</h3>
<a class="link-card" href="https://cloudinit.readthedocs.io/en/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu cloud-init</span><span class="lc-sub">Các định dạng user data, giai đoạn khởi động, tần suất module và cách đọc log.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/docs" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Packer</span><span class="lc-sub">Template, builder, provisioner và post-processor để dựng image.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A teammate starts the user data (the text handed to a new server on first boot) with \"# cloud-config\" (a space after the #), then a valid users: list with the account deploy. The editor shows no error and the server boots, but there is no deploy account. Why?|||Đồng đội mở đầu user data (đoạn chữ giao cho máy mới ở lần khởi động đầu) bằng \"# cloud-config\" (có dấu cách sau #), rồi một danh sách users: hợp lệ với tài khoản deploy. Trình soạn thảo không báo lỗi, máy vẫn bật, nhưng không có tài khoản deploy. Vì sao?",
            "options": [
              "The file is not valid YAML, so cloud-init refuses to boot the server|||Tệp không phải YAML hợp lệ nên cloud-init từ chối cho máy khởi động",
              "The first line must be exactly \"#cloud-config\"; with a space it is only a comment, so cloud-init does not recognise the type, logs an \"unhandled userdata\" warning and skips the file|||Dòng đầu phải đúng \"#cloud-config\"; có dấu cách thì chỉ là chú thích, cloud-init không nhận ra loại, ghi cảnh báo \"unhandled userdata\" và bỏ qua tệp",
              "cloud-init reads user data only on the second boot, so the account appears after a reboot|||cloud-init chỉ đọc user data ở lần khởi động thứ hai, nên tài khoản sẽ xuất hiện sau khi reboot",
              "The users module cannot run on the first boot, because the network is not ready yet|||Module users không chạy được ở lần khởi động đầu vì mạng chưa sẵn sàng"
            ],
            "correctIndex": 1,
            "explanation": "B. The type of user data is decided by its first line. The check run for this quiz read both versions with a real YAML parser: both are valid YAML and give the account deploy, which is why the editor stays silent and why A is wrong. Only the version without the space counts as cloud-config. Always make \"#cloud-config\" line 1 and validate before creating the server (lesson 9.1).|||B. Loại của user data được quyết định bởi dòng đầu. Phép kiểm chạy cho quiz này đọc cả hai bản bằng bộ đọc YAML thật: cả hai đều là YAML hợp lệ và cho ra tài khoản deploy, nên trình soạn thảo mới im lặng, và vì thế A sai. Chỉ bản không có dấu cách mới được tính là cloud-config. Luôn đặt \"#cloud-config\" ở dòng 1 và kiểm trước khi tạo máy (bài 9.1).",
            "points": 1
          },
          {
            "question": "The image ships /etc/ssh/sshd_config.d/50-cloud-init.conf with \"PasswordAuthentication yes\", and sshd_config includes that directory at the top. Your user data writes 70-hardening.conf with \"PasswordAuthentication no\". Password logins still work. What fixes it, and how do you prove it?|||Image có sẵn /etc/ssh/sshd_config.d/50-cloud-init.conf chứa \"PasswordAuthentication yes\", và sshd_config nạp thư mục đó ở đầu tệp. User data của bạn ghi 70-hardening.conf chứa \"PasswordAuthentication no\". Đăng nhập bằng mật khẩu vẫn được. Sửa thế nào, và chứng minh ra sao?",
            "options": [
              "Reboot the server, because sshd reads the drop-in directory only at boot|||Khởi động lại máy, vì sshd chỉ đọc thư mục drop-in lúc boot",
              "Rename the file to 99-hardening.conf so that it is read last and wins|||Đổi tên tệp thành 99-hardening.conf để nó được đọc sau cùng và thắng",
              "Edit the main sshd_config with sed to say \"no\"; the main file always has the last word|||Dùng sed sửa sshd_config chính thành \"no\"; tệp chính luôn có tiếng nói cuối",
              "Name the file 01-hardening.conf (or let cloud-init write it with ssh_pwauth: false), then prove it with \"sshd -T\" and a fresh login|||Đặt tên 01-hardening.conf (hoặc để cloud-init tự ghi bằng ssh_pwauth: false), rồi chứng minh bằng \"sshd -T\" và một lần đăng nhập thử"
            ],
            "correctIndex": 3,
            "explanation": "D. sshd keeps the FIRST value it reads, and drop-ins are read in file-name order, so 01- beats 50-, while 70- loses to it. The run for this quiz used the real sshd -T of the authoring machine: with 50 and 70 the answer was \"yes\", after renaming 70 to 01 it was \"no\". B is the tempting mirror image: a bigger number is read later, which is exactly why it loses. C fails for the same reason: with the Include at the top, a line in the main file is read after the drop-ins (the lesson 7.5 experiment).|||D. sshd giữ giá trị ĐỌC ĐẦU TIÊN, và drop-in được đọc theo thứ tự tên tệp, nên 01- thắng 50-, còn 70- thua nó. Phép kiểm chạy cho quiz này dùng sshd -T thật của máy soạn: với 50 và 70 kết quả là \"yes\", đổi 70 thành 01 thì ra \"no\". B là phương án đảo ngược hấp dẫn: số lớn hơn được đọc sau, nên chính là lý do nó thua. C sai cùng lý do: khi Include nằm ở đầu, dòng trong tệp chính được đọc sau các drop-in (thí nghiệm ở bài 7.5).",
            "points": 1
          },
          {
            "question": "A timer runs \"ansible-pull -o\" every 15 minutes on a server. Someone edits the nginx config by hand on the server; nobody pushes to the repository. Half an hour later the hand edit is still there. What explains it and what is the fix?|||Một timer chạy \"ansible-pull -o\" mỗi 15 phút trên máy chủ. Có người sửa tay cấu hình nginx trên máy; không ai push lên kho. Nửa giờ sau chỗ sửa tay vẫn còn nguyên. Điều gì giải thích và sửa thế nào?",
            "options": [
              "-o runs the playbook only when the repository has new commits, so nothing repairs the hand edit; drop -o and keep the playbook idempotent|||-o chỉ chạy playbook khi kho có commit mới, nên không gì sửa lại chỗ sửa tay; bỏ -o và giữ playbook idempotent (chạy lại vẫn an toàn)",
              "ansible-pull never overwrites a file that someone edited by hand|||ansible-pull không bao giờ ghi đè tệp đã bị ai đó sửa tay",
              "The timer stopped because of the hand edit; restart the timer|||Timer đã dừng vì chỗ sửa tay; hãy khởi động lại timer",
              "-o puts the playbook in check mode, so it reports differences but never changes anything|||-o đưa playbook vào check mode (chạy thử), nên chỉ báo khác biệt chứ không đổi gì"
            ],
            "correctIndex": 0,
            "explanation": "A. -o asks \"is the repository newer?\", not \"is the machine still right?\". The simulation for this quiz (real Git, fake playbook; the rule is taken from the ansible-pull page) shows the playbook skipped while the page stays \"edited by hand\", and run again as soon as -o is removed. D is wrong: check mode is --check (not -o); -o only means \"run only if the repository changed\". Drift repair needs a playbook that runs every time and is idempotent (lessons 6.2, 7.3, 9.1).|||A. -o hỏi \"kho có mới hơn không?\", không hỏi \"máy có còn đúng không?\". Mô phỏng cho quiz này (Git thật, playbook giả; quy tắc lấy từ trang ansible-pull) cho thấy playbook bị bỏ qua và trang vẫn là \"edited by hand\", rồi chạy lại ngay khi bỏ -o. D sai: check mode là --check (không phải -o); -o chỉ có nghĩa \"chỉ chạy khi kho có thay đổi\". Muốn tự sửa drift cần playbook chạy mọi lần và idempotent (bài 6.2, 7.3, 9.1).",
            "points": 1
          },
          {
            "question": "Your Terraform picks the web image with image_version = \"latest\", meaning the newest build in the release ledger. On Monday you change only one DNS record, yet the plan says \"1 to add, 1 to destroy\" for the web server. On Sunday a colleague added a test image to the ledger. What is going on, and what is the lasting fix?|||Terraform của bạn chọn image web bằng image_version = \"latest\", nghĩa là bản mới nhất trong sổ phát hành. Thứ Hai bạn chỉ sửa một bản ghi DNS, nhưng plan báo \"1 to add, 1 to destroy\" cho máy web. Chủ nhật đồng nghiệp vừa thêm một image thử vào sổ. Chuyện gì xảy ra, và cách sửa lâu dài là gì?",
            "options": [
              "A Terraform bug; apply anyway and the state will correct itself|||Lỗi của Terraform; cứ apply, state sẽ tự đúng lại",
              "Every DNS change replaces the server, because the record depends on it|||Mọi thay đổi DNS đều thay máy chủ, vì bản ghi phụ thuộc vào nó",
              "\"latest\" now resolves to the colleague’s test build, so the server’s image changed; pin an exact version in code and change it only by pull request|||\"latest\" giờ trỏ tới bản thử của đồng nghiệp nên image của máy đã đổi; hãy ghim đúng số phiên bản trong code và chỉ đổi bằng pull request",
              "Packer deletes images after a week, so Terraform must rebuild the server|||Packer xoá image sau một tuần nên Terraform phải dựng lại máy"
            ],
            "correctIndex": 2,
            "explanation": "C. Real Terraform 1.5.7 run for this quiz: with \"latest\" the plan says the resource \"must be replaced\" (1 to add, 1 to destroy) as soon as a newer build appears in the ledger; with the exact version pinned the same plan says \"No changes\". A is dangerous: apply would swap the server. B is wrong, since a DNS record does not replace its target (lesson 9.2).|||C. Lần chạy Terraform 1.5.7 thật cho quiz này: với \"latest\", plan báo tài nguyên \"must be replaced\" (1 to add, 1 to destroy) ngay khi sổ có bản đúc mới hơn; ghim đúng số phiên bản thì cùng plan đó báo \"No changes\". A nguy hiểm: apply sẽ tráo máy. B sai, vì bản ghi DNS không làm thay máy mà nó trỏ tới (bài 9.2).",
            "points": 1
          },
          {
            "question": "The last step before the snapshot is seal.sh. Your build fails with: \"FAIL: secret-looking files are inside the image: /opt/labflow/.env\". What is the right move?|||Bước cuối trước khi chụp image là seal.sh. Build của bạn hỏng với dòng: \"FAIL: secret-looking files are inside the image: /opt/labflow/.env\". Cách xử lý đúng là gì?",
            "options": [
              "Make the script delete the .env quietly and continue, so the build turns green again|||Cho script lặng lẽ xoá .env rồi đi tiếp, để build xanh lại",
              "Remove the step that copies .env from the recipe, deliver the password at run time, and build again|||Bỏ bước chép .env khỏi công thức, đưa mật khẩu vào lúc chạy, rồi đúc lại",
              "Rename the file to .env.bak so that the scan no longer matches|||Đổi tên tệp thành .env.bak để phép quét không còn khớp",
              "Keep the file and mark the image private, so only the team can read it|||Giữ tệp và đặt image ở chế độ riêng tư, chỉ nhóm mình đọc được"
            ],
            "correctIndex": 1,
            "explanation": "B. Real run of the lesson’s seal.sh on a fake root: it exits 1 with that message while the .env is there, and prints \"sealed\" (exit 0) once the recipe no longer copies it; it also empties machine-id and removes the SSH host keys. A silent delete (A) leaves a recipe that still copies the secret and hides the fact. C passes only because the scan looks at a few file names; the secret stays in the image. D: everyone who can read the image, and every machine built from it, still holds the password (lesson 9.2).|||B. Chạy thật seal.sh của bài trên một thư mục gốc giả: nó thoát mã 1 với đúng thông báo đó khi còn .env, và in \"sealed\" (mã 0) khi công thức không còn chép tệp; nó cũng làm rỗng machine-id và xoá khoá SSH của máy. Xoá lặng lẽ (A) để công thức vẫn chép bí mật và giấu sự việc. C qua được chỉ vì phép quét chỉ nhìn vài tên tệp; bí mật vẫn nằm trong image. D: ai đọc được image, và mọi máy dựng từ nó, vẫn giữ mật khẩu (bài 9.2).",
            "points": 1
          },
          {
            "question": "You replace the database server. The step that attaches the data volume fails, but the PostgreSQL container still starts. The site loads with no errors, yet there are zero orders and users keep writing. What happened, and what prevents it?|||Bạn thay máy chủ cơ sở dữ liệu. Bước gắn volume dữ liệu hỏng, nhưng container PostgreSQL vẫn khởi động. Web mở bình thường, không lỗi, nhưng có 0 đơn hàng và người dùng vẫn đang ghi. Chuyện gì xảy ra, và phòng thế nào?",
            "options": [
              "PostgreSQL saw an empty data directory and created a brand-new database; make the service depend on the mount (RequiresMountsFor=) and check a marker file on the volume before starting|||PostgreSQL thấy thư mục dữ liệu rỗng nên tạo một CSDL mới tinh; bắt dịch vụ phụ thuộc điểm gắn (RequiresMountsFor=) và kiểm một tệp đánh dấu trên volume trước khi bật",
              "Terraform deleted the volume while replacing the server; prevent_destroy would have restored the orders|||Terraform đã xoá volume khi thay máy; prevent_destroy sẽ khôi phục lại đơn hàng",
              "PostgreSQL restored the last backup automatically, and the backup was empty|||PostgreSQL tự khôi phục bản sao lưu gần nhất, và bản đó rỗng",
              "Cloudflare is serving an old cached page; purge the cache|||Cloudflare đang trả trang cũ trong cache; hãy xoá cache"
            ],
            "correctIndex": 0,
            "explanation": "A. The official PostgreSQL Docker image initialises a new database when the data directory is empty, with no error. The simulation for this quiz shows that, and a real bash guard that refuses to start when the marker file is missing (exit 1) and allows it when the file is there (exit 0). B is wrong in two ways: nothing was deleted, and prevent_destroy blocks a plan, it does not restore data. This is why the stateful machine gets a separate volume and a guard (lesson 9.3).|||A. Image Docker chính thức của PostgreSQL khởi tạo CSDL mới khi thư mục dữ liệu rỗng, không báo lỗi. Mô phỏng cho quiz này cho thấy điều đó, cùng một chốt bash thật: từ chối khởi động khi thiếu tệp đánh dấu (mã 1) và cho qua khi có tệp (mã 0). B sai hai chỗ: không có gì bị xoá, và prevent_destroy chặn một plan chứ không khôi phục dữ liệu. Vì vậy máy giữ dữ liệu cần volume riêng và một chốt kiểm (bài 9.3).",
            "points": 1
          },
          {
            "question": "In a blue-green setup, one pull request adds a \"green\" machine with a bad image AND switches live to green. The router has a precondition: the target must be healthy. terraform plan shows no error. During apply you see \"Resource precondition failed\". What is the state afterwards?|||Trong mô hình xanh–lục, một pull request vừa thêm máy \"green\" với image hỏng VÀ chuyển live sang green. Router có precondition: máy đích phải khoẻ. terraform plan không báo lỗi. Lúc apply bạn thấy \"Resource precondition failed\". Sau đó trạng thái ra sao?",
            "options": [
              "Terraform rolls back: green is destroyed and the state is as before|||Terraform tự lùi: green bị xoá và state trở lại như trước",
              "The router switched to green anyway; the precondition only prints a warning|||Router vẫn chuyển sang green; precondition chỉ in cảnh báo",
              "This should have failed at plan, so the plan itself is faulty|||Lỗi này lẽ ra phải hiện ở plan, nên chính plan bị hỏng",
              "The bad green machine now exists (and on a real cloud costs money), but the router still points to blue, so users stay on blue; split the change into two pull requests|||Máy green hỏng đã được tạo (trên cloud thật là đã tính tiền), nhưng router vẫn trỏ blue nên người dùng ở lại blue; hãy tách thành hai pull request"
            ],
            "correctIndex": 3,
            "explanation": "D. Real Terraform 1.5.7 run for this quiz: the plan passes (\"1 to add, 1 to change\"), because the new machine does not exist yet and its health is unknown; apply creates it, then the router’s precondition fails. \"terraform state list\" still shows the green machine, and the output still reads \"blue -> web-v1\". Terraform has no rollback (A). The guard works, but only because we wrote it. Safer: PR one adds green and you test it; PR two switches live (lesson 9.3).|||D. Lần chạy Terraform 1.5.7 thật cho quiz này: plan vẫn qua (\"1 to add, 1 to change\") vì máy mới chưa tồn tại nên chưa biết khoẻ hay không; apply tạo máy rồi precondition của router mới hỏng. \"terraform state list\" vẫn liệt kê máy green, và output vẫn là \"blue -> web-v1\". Terraform không có rollback (A). Chốt chặn có tác dụng, nhưng chỉ vì ta tự viết nó. An toàn hơn: PR một thêm green và bạn thử nó; PR hai mới chuyển live (bài 9.3).",
            "points": 1
          },
          {
            "question": "In the lab you refactor the single machine terraform_data.web (it holds the orders) into terraform_data.server[\"blue\"] using for_each. The plan says \"Plan: 1 to add, 0 to change, 1 to destroy\". You want the same machine kept. What do you add?|||Trong lab, bạn tái cấu trúc máy duy nhất terraform_data.web (đang giữ đơn hàng) thành terraform_data.server[\"blue\"] bằng for_each. Plan báo \"Plan: 1 to add, 0 to change, 1 to destroy\". Bạn muốn giữ nguyên chính cái máy đó. Cần thêm gì?",
            "options": [
              "Nothing: apply, then restore the orders from a backup|||Không thêm gì: apply rồi khôi phục đơn hàng từ bản sao lưu",
              "Run \"terraform state rm terraform_data.web\" and apply; Terraform then adopts the machine under the new name|||Chạy \"terraform state rm terraform_data.web\" rồi apply; Terraform sẽ nhận máy đó dưới tên mới",
              "A moved block: from = terraform_data.web, to = terraform_data.server[\"blue\"]; the plan then says \"has moved\" with 0 to add, 0 to destroy|||Một khối moved: from = terraform_data.web, to = terraform_data.server[\"blue\"]; plan khi đó báo \"has moved\" với 0 to add, 0 to destroy",
              "Add lifecycle { prevent_destroy = true } to the new resource so it cannot be destroyed|||Thêm lifecycle { prevent_destroy = true } vào tài nguyên mới để nó không bị xoá"
            ],
            "correctIndex": 2,
            "explanation": "C. Real Terraform 1.5.7 run for this quiz: without moved the plan destroys terraform_data.web and creates the new address; with the moved block it prints \"terraform_data.web has moved to terraform_data.server[\"blue\"]\" and \"0 to add, 0 to change, 0 to destroy\", and the resource id is the same before and after apply. B is the tempting one: state rm only makes Terraform forget the old machine, so it creates a new one. D does nothing here: prevent_destroy only protects a resource that is still in the configuration, and the old address terraform_data.web was removed from it, so the real plan stays \"1 to add, 1 to destroy\" with no error and the old machine is still deleted and recreated. To keep the machine you need moved (lessons 3.4, 4.4, 9.4).|||C. Lần chạy Terraform 1.5.7 thật cho quiz này: không có moved thì plan xoá terraform_data.web và tạo địa chỉ mới; có khối moved thì plan in \"terraform_data.web has moved to terraform_data.server[\"blue\"]\" và \"0 to add, 0 to change, 0 to destroy\", và id của tài nguyên giống hệt trước và sau apply. B là phương án hấp dẫn: state rm chỉ khiến Terraform quên máy cũ nên nó tạo máy mới. D không có tác dụng: prevent_destroy chỉ bảo vệ tài nguyên còn trong cấu hình, mà địa chỉ cũ terraform_data.web đã bị bỏ khỏi cấu hình, nên plan thật vẫn là \"1 to add, 1 to destroy\", không báo lỗi, và máy cũ vẫn bị xoá rồi tạo lại. Để giữ máy phải dùng moved (bài 3.4, 4.4, 9.4).",
            "points": 1
          }
        ]
      },
    },
  ],
};
