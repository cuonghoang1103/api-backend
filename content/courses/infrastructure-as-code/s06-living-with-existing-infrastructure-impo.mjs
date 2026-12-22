/**
 * infrastructure-as-code — Chapter 6 — Living with existing infrastructure: import and drift / Chương 6 — Sống với hạ tầng có sẵn: import và drift
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T16:52. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 6 — Living with existing infrastructure: import and drift|||Chương 6 — Sống với hạ tầng có sẵn: import và drift",
  description: "Đưa hạ tầng dựng tay vào code mà không phá nó.",
  lessons: [
    {
      title: "6.1 — Importing existing resources: import blocks and generated config|||6.1 — Nhập tài nguyên có sẵn: import block và sinh cấu hình",
      slug: "iac-6-1-import",
      type: "LESSON",
      isFreePreview: true,
      description: "Đưa tài nguyên đang chạy vào Terraform bằng import block, sinh cấu hình nháp, nhập một zone DNS và chỉ chấp nhận bản plan không đổi gì ở vật thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · Import</span>
<h2>An import is finished only when Terraform has adopted the right object without changing anything on it</h2>
<p class="lead">Your domain already has records that were created by hand long ago. How do you bring them into code without the site blinking for a second? After this lesson you can write <code>import</code> blocks, let Terraform draft configuration, import a whole zone with a block generator, and stop any import plan that intends to change or delete.</p>
<p>You need: the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform 1.5 or later, Node 22+, <code>jq</code>, bash/zsh (WSL2 on Windows). The hands-on part needs no network and no account. Output here comes from Terraform 1.5.7 (an old release) on the macOS arm64 authoring machine; newer releases may print a few lines differently, and the order of parallel lines changes from run to run.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: an <code>import</code> block says "this existing thing belongs to that address", and <code>-generate-config-out</code> drafts the resource block, which you clean up by hand. That example is not repeated. We go further: importing many objects at once, reading dangerous import plans, and importing a Cloudflare zone.</p></div>

<h3>Registering a house that people already live in</h3>
<p><strong>Import</strong> (bringing an existing object under management) is like registering the title deed of a house built years ago. Nobody rebuilds the house. Someone measures it and writes "this one is yours" in the register. If the drawing you hand in shows three floors and the real house has two, the next "build to the drawing" will add a floor or knock one down.</p>
<p>Three things have to agree:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Code (.tf)</span><span class="lz-v">The drawing: how you want the object to look. Import does not write this part unless you ask for a draft.</span></div>
<div class="lz-layer"><span class="lz-k">State (the register)</span><span class="lz-v">The line saying "this code address is the object with that ID". Import adds exactly this line.</span></div>
<div class="lz-layer"><span class="lz-k">Real object</span><span class="lz-v">The DNS record, bucket or server that is running. Import only reads it.</span></div>
</div>
<p>The whole job is a six-step loop. Steps 3 and 4 usually repeat a few times:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Inventory</span><span class="lz-d">List what exists and each ID. Decide what you will NOT import.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Write code</span><span class="lz-d">By hand, as a Terraform draft, or with a generator.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Plan</span><span class="lz-d">Read the summary: how many import, add, change, destroy.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Fix code</span><span class="lz-d">Make the CODE match reality until only "import" is left.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Apply</span><span class="lz-d">Apply the exact plan file you read. State gains the lines.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Plan again</span><span class="lz-d">It must say "No changes". Only now are you done.</span></div>
</div>
<p>There are two ways to import. The old one is the <code>terraform import</code> command. The newer one (Terraform 1.5 onwards) is the <strong>import block</strong>, written in code:</p>
<table><thead><tr><th></th><th><code>terraform import</code> command</th><th><code>import</code> block</th></tr></thead><tbody>
<tr><td>Preview</td><td>None. State is written as soon as you press Enter</td><td>Yes. It is part of <code>plan</code></td></tr>
<tr><td>Review</td><td>A command on one person's machine, no trace in the repo</td><td>It is code, so it goes through a pull request</td></tr>
<tr><td>Many objects</td><td>One command each</td><td>Many blocks in one plan</td></tr>
<tr><td>Generate configuration</td><td>No, the resource block must exist first</td><td>Yes, with <code>-generate-config-out</code></td></tr>
</tbody></table>

<h3>Hands-on 1: one object, and Terraform writes the code</h3>
<p>We use <code>terraform_data</code> (a built-in resource that calls nothing outside). <strong>Remember its limit:</strong> there is no real object behind it, so it accepts <em>any</em> string as an ID. A real provider must be able to read the object with that ID, or it reports an error. Create <code>~/iac-lab/import61/mot</code> with a single file, <code>import.tf</code>:</p>
<pre><code class="language-hcl">import {
  to = terraform_data.web
  id = "rec-001"
}</code></pre>
<p><code>to</code> is the <strong>address</strong> in code. <code>id</code> is the <strong>import ID</strong>: the string the provider uses to find the right object. Run <code>terraform init</code>, then <code>terraform plan</code>:</p>
<div class="out">$ terraform plan

Planning failed. Terraform encountered an error while generating this plan.

Error: Import block target does not exist

  on import.tf line 1:
   1: import {

The target for the given import block does not exist. If you wish to
automatically generate config for this resource, use the -generate-config-out
option within terraform plan. Otherwise, make sure the target resource exists
within your configuration. For example:

  terraform plan -generate-config-out=generated.tf</div>
<p>There is no <code>resource</code> block for <code>terraform_data.web</code> yet, so Terraform refuses and suggests generation. <strong>Generated configuration</strong> is written to a <em>new</em> file:</p>
<div class="out">$ terraform plan -generate-config-out=generated.tf
terraform_data.web: Preparing import... [id=rec-001]
terraform_data.web: Refreshing state... [id=rec-001]

Terraform will perform the following actions:

  # terraform_data.web will be imported
  # (config will be generated)
    resource "terraform_data" "web" {
        id = "rec-001"
    }

Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.

Warning: Config generation is experimental

Generating configuration during import is currently experimental, and the
generated configuration format may change in future versions.</div>
<p>Note that this is still only a <code>plan</code>. State has not changed. A file <code>generated.tf</code> has appeared:</p>
<div class="out"># __generated__ by Terraform
# Please review these resources and move them into your main configuration files.

# __generated__ by Terraform from "rec-001"
resource "terraform_data" "web" {
  input            = null
  triggers_replace = null
}</div>
<p>This is a draft. Your job: read every line, drop the <code>null</code> lines (nothing set), give it a readable name, and move it into your main files. The Terraform documentation calls the feature <strong>experimental</strong>. Running the same command again is refused, because Terraform will not overwrite an existing file:</p>
<div class="out">$ terraform plan -generate-config-out=generated.tf

Error: Target generated file already exists

Terraform can only write generated config into a new file. Either choose a
different target location or move all existing configuration out of the
target file, delete it and try again.</div>
<p><strong>Be careful when renaming.</strong> The <code>resource</code> block's name and <code>to</code> in <code>import.tf</code> must be the same. If you rename, change <code>to</code> to match <em>before you apply</em>. Renaming <code>web</code> to <code>site</code>, for example, means editing both places:</p>
<pre><code class="language-hcl">resource "terraform_data" "site" {}   <span class="tok-comment"># generated.tf: the new name</span>

import {
  to = terraform_data.site            <span class="tok-comment"># import.tf: must follow</span>
  id = "rec-001"
}</code></pre>
<p>Change only one of them and <code>to</code> points at a block that no longer exists, so the plan fails:</p>
<div class="out">…
Error: Import block target does not exist

  on import.tf line 1:
   1: import {

The target for the given import block does not exist. If you wish to
automatically generate config for this resource, use the -generate-config-out
option within terraform plan. Otherwise, make sure the target resource exists
within your configuration. For example:
…</div>
<p>If you want to rename after applying, you also need a <code>moved</code> block (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>). <strong>In this lab keep the name <code>web</code></strong>, because later steps still use <code>terraform_data.web</code>.</p>
<p>Now import for real. I check the exit code of <code>plan -detailed-exitcode</code> (0 = nothing, 2 = something pending, 1 = error) before and after:</p>
<div class="out">$ terraform plan -detailed-exitcode
exit code 2
$ terraform apply -auto-approve
terraform_data.web: Preparing import... [id=rec-001]
terraform_data.web: Refreshing state... [id=rec-001]

Terraform will perform the following actions:

  # terraform_data.web will be imported
    resource "terraform_data" "web" {
        id = "rec-001"
    }

Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.
terraform_data.web: Importing... [id=rec-001]
terraform_data.web: Import complete [id=rec-001]

Apply complete! Resources: 1 imported, 0 added, 0 changed, 0 destroyed.
$ terraform plan -detailed-exitcode
exit code 0</div>
<p>The first exit code is 2 even though the plan says <code>0 to add, 0 to change, 0 to destroy</code>: the import itself is pending work. Only after apply does it return 0.</p>

<h3>The old command, and an import block that is silently ignored</h3>
<p>Add <code>resource "terraform_data" "cli" {}</code> to <code>generated.tf</code> and use the old way. No plan, no <code>yes</code> prompt:</p>
<div class="out">$ terraform import terraform_data.cli rec-009
terraform_data.cli: Importing from ID "rec-009"...
terraform_data.cli: Import prepared!
  Prepared terraform_data for import
terraform_data.cli: Refreshing state... [id=rec-009]

Import successful!

The resources that were imported are shown above. These resources are now in
your Terraform state and will henceforth be managed by Terraform.

$ terraform state list
terraform_data.cli
terraform_data.web</div>
<p>Next, change the <code>id</code> in <code>import.tf</code> to a <em>different</em> ID while <code>terraform_data.web</code> is already in state:</p>
<div class="out">$ grep "id = " import.tf
  id = "rec-999"
$ terraform plan
terraform_data.cli: Refreshing state... [id=rec-009]
terraform_data.web: Refreshing state... [id=rec-001]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ terraform state show terraform_data.web
# terraform_data.web:
resource "terraform_data" "web" {
    id = "rec-001"
}</div>
<p>"No changes", and state still holds <code>rec-001</code>. An import block pointing at an address that is already managed does nothing. To bind that address to another object you must first remove the old line from state (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>); editing the import block is not enough.</p>

<h3>An "import" plan that changes or destroys</h3>
<p>Import only writes to the register. But in the same apply, Terraform also compares your code with the object it just adopted and <strong>makes the object match the code</strong>. To see it yourself, create the folder <code>~/iac-lab/import61/bay</code> with two files, <code>main.tf</code> and <code>import.tf</code>. The code there claims values that the imported object does not have:</p>
<pre><code class="language-hcl"># The code claims values that the imported object does not have.
resource "terraform_data" "note" {
  input = "owner: labflow"
}

resource "terraform_data" "bucket" {
  triggers_replace = "labflow-uploads"
}</code></pre>
<pre><code class="language-hcl">import {
  to = terraform_data.note
  id = "note-01"
}

import {
  to = terraform_data.bucket
  id = "bucket-01"
}</code></pre>
<p>In that folder run <code>terraform init</code>, then <code>terraform plan</code>. <strong>Do not apply.</strong></p>
<pre><code class="language-bash">cd ~/iac-lab/import61/bay
terraform init
terraform plan</code></pre>
<div class="out">…
Terraform will perform the following actions:

  # terraform_data.bucket must be replaced
  # (imported from "bucket-01")
  # Warning: this will destroy the imported resource
-/+ resource "terraform_data" "bucket" {
      ~ id               = "bucket-01" -&gt; (known after apply)
      + triggers_replace = "labflow-uploads"
    }

  # terraform_data.note will be updated in-place
  # (imported from "note-01")
  ~ resource "terraform_data" "note" {
        id     = "note-01"
      + input  = "owner: labflow"
      + output = (known after apply)
    }

Plan: 2 to import, 1 to add, 1 to change, 1 to destroy.</div>
<p>Read the line <code># Warning: this will destroy the imported resource</code> slowly. The object you just imported will be <strong>deleted and created again</strong>. For a real bucket that means lost data. For a real server it means a lost server.</p>
<table><thead><tr><th>Summary / symbol</th><th>Meaning during an import</th><th>Action</th></tr></thead><tbody>
<tr><td><code>N to import, 0, 0, 0</code></td><td>Code matches reality</td><td>Safe to apply</td></tr>
<tr><td><code>~</code> (update in place)</td><td>Apply will change the real object to match code</td><td>Fix the code, unless the change is intended (then use a separate pull request)</td></tr>
<tr><td><code>-/+</code> (replace)</td><td>Delete the imported object, create another</td><td>Stop. Find the attribute forcing replacement</td></tr>
<tr><td><code>+</code> (create)</td><td>An address in code has no import block</td><td>Add the import, or you get a duplicate</td></tr>
</tbody></table>
<p>Add <code>prevent_destroy</code> (a lock against destruction, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>) to the bucket block and the plan stops with an error:</p>
<div class="out">…
Error: Instance cannot be destroyed

  on main.tf line 6:
   6: resource "terraform_data" "bucket" {

Resource terraform_data.bucket has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.</div>
<p><strong>The limit of this lock:</strong> <code>prevent_destroy</code> lives <em>inside</em> the <code>resource</code> block, so deleting the whole block removes the lock with it, and the plan still destroys the real object. A separate try with an imported, locked object whose whole block was then deleted:</p>
<div class="out">…
  # terraform_data.web will be destroyed
  # (because terraform_data.web is not in configuration)
  - resource "terraform_data" "web" {
      - id = "rec-777" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>
<p>To stop managing something but keep it, use <code>terraform state rm</code>, or a <code>removed</code> block with <code>lifecycle { destroy = false }</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — silencing differences with <code>ignore_changes</code> to get a "clean" plan.</strong> <code>ignore_changes</code> tells Terraform to disregard differences in an attribute. Add it and the summary looks perfect, but the code still states a value that is wrong, and the next reader believes it. The day you rebuild from nothing (no old object to import), the wrong value is used for real. Avoid it: correct the value in code. Use <code>ignore_changes</code> only when another system really owns that attribute, and write the reason next to it.</p></div>

<h3>Hands-on 2: importing a zone that is live</h3>
<p>A <strong>zone</strong> is the full set of DNS records of one domain. We fake a zone with seven records, then do the real job: read it through an API, generate import blocks, plan, check, apply. Create <code>~/iac-lab/import61/zone</code> with these files:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">zone.json → kiem-ke.mjs</div><div class="lz-nsub">A fake API on 127.0.0.1 that pages its answers. Result: zone-that.json.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">sinh-import.mjs</div><div class="lz-nsub">Turns the inventory into records.auto.tfvars.json and imports.tf.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">main.tf + terraform plan</div><div class="lz-nsub">One resource block with for_each, one key per record.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">cong-import.mjs, so-khop.mjs</div><div class="lz-nsub">A gate on the plan; a field-by-field comparison of code and zone.</div></div></div>
</div>
<p><code>zone.json</code> — the live "truth":</p>
<pre><code class="language-json">{
  "zone": { "id": "zone-thu-01", "name": "lab.example" },
  "records": [
    { "id": "rec01", "type": "A", "name": "web.lab.example", "content": "203.0.113.10", "ttl": 1, "proxied": true },
    { "id": "rec02", "type": "CNAME", "name": "www.lab.example", "content": "web.lab.example", "ttl": 1, "proxied": true },
    { "id": "rec03", "type": "A", "name": "ssh.lab.example", "content": "203.0.113.10", "ttl": 300, "proxied": false },
    { "id": "rec04", "type": "MX", "name": "lab.example", "content": "mail.lab.example", "ttl": 3600, "proxied": false, "priority": 10 },
    { "id": "rec05", "type": "TXT", "name": "lab.example", "content": "&#92;"v=spf1 mx -all&#92;"", "ttl": 3600, "proxied": false },
    { "id": "rec06", "type": "CNAME", "name": "demo.lab.example", "content": "old-demo.hosting.example", "ttl": 1, "proxied": false },
    { "id": "rec07", "type": "TXT", "name": "_acme-challenge.lab.example", "content": "&#92;"token-from-cert-tool&#92;"", "ttl": 120, "proxied": false }
  ]
}</code></pre>
<p><code>kiem-ke.mjs</code> — real APIs return lists in pages (pagination). Reading only the first page loses records without any error:</p>
<pre><code class="language-javascript">// A tiny fake "list DNS records" API on 127.0.0.1, then a client that reads EVERY page.
import fs from 'node:fs';
import http from 'node:http';

const { zone, records } = JSON.parse(fs.readFileSync('zone.json', 'utf8'));
const PORT = 20301;
const PER_PAGE = 3;

const server = http.createServer((req, res) =&gt; {
  const page = Number(new URL(req.url, 'http://x').searchParams.get('page') ?? 1);
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({
    success: true,
    result: records.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    result_info: { page, total_pages: Math.ceil(records.length / PER_PAGE) },
  }));
});

const timer = setTimeout(() =&gt; process.exit(1), 10000);
console.log('MÔ PHỎNG / SIMULATION (not the real Cloudflare API)');
try {
  await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
  const all = [];
  let page = 1;
  let total = 1;
  do {
    const url = &#96;http://127.0.0.1:&#36;{PORT}/zones/&#36;{zone.id}/dns_records?page=&#36;{page}&#96;;
    const body = await (await fetch(url)).json();
    total = body.result_info.total_pages;
    console.log(&#96;page &#36;{page}/&#36;{total}: &#36;{body.result.length} records&#96;);
    all.push(...body.result);
    page += 1;
  } while (page &lt;= total);
  fs.writeFileSync('zone-that.json', JSON.stringify({ zone, records: all }, null, 2));
  for (const r of all) console.log(&#96;&#36;{r.id}  &#36;{r.type.padEnd(6)}&#36;{r.name.padEnd(29)}&#36;{r.proxied ? 'proxied' : 'dns only'}&#96;);
  console.log(&#96;saved &#36;{all.length} records to zone-that.json&#96;);
} finally {
  server.closeAllConnections();
  server.close();
  clearTimeout(timer);
}</code></pre>
<div class="out">$ node kiem-ke.mjs
MÔ PHỎNG / SIMULATION (not the real Cloudflare API)
page 1/3: 3 records
page 2/3: 3 records
page 3/3: 1 records
rec01  A     web.lab.example              proxied
rec02  CNAME www.lab.example              proxied
rec03  A     ssh.lab.example              dns only
rec04  MX    lab.example                  dns only
rec05  TXT   lab.example                  dns only
rec06  CNAME demo.lab.example             dns only
rec07  TXT   _acme-challenge.lab.example  dns only
saved 7 records to zone-that.json
exit code 0</div>
<p><code>sinh-import.mjs</code> does the job people hate most: typing import blocks in bulk. Two decisions live in the code. One, the <code>SKIP</code> list names what is <em>not</em> imported, with a reason. Two, the <code>for_each</code> key is built from type and name (<code>a_web</code>), not from a sequence number (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">lesson 3.2</a>).</p>
<pre><code class="language-javascript">// Inventory in, three files out: values, import blocks for the lab, import blocks for Cloudflare.
import fs from 'node:fs';

const { zone, records } = JSON.parse(fs.readFileSync('zone-that.json', 'utf8'));

// A person decides what NOT to manage, and writes down why.
const SKIP = {
  rec06: 'old demo record: ask its owner first',
  rec07: 'written by the certificate tool, not by us',
};

const values = {};
let lab = '';
let cloud = '';
for (const r of records) {
  if (SKIP[r.id]) {
    console.log(&#96;skip   &#36;{r.id}  &#36;{r.name}: &#36;{SKIP[r.id]}&#96;);
    continue;
  }
  const label = r.name === zone.name ? 'apex' : r.name.replace(&#96;.&#36;{zone.name}&#96;, '');
  const key = &#96;&#36;{r.type}_&#36;{label}&#96;.toLowerCase();
  if (values[key]) throw new Error(&#96;two records would get the key &#36;{key}&#96;);
  const { id, ...rest } = r;
  values[key] = rest;
  const block = (type) =&gt; &#96;import {&#92;n  to = &#36;{type}["&#36;{key}"]&#92;n  id = "&#36;{zone.id}/&#36;{id}"&#92;n}&#92;n&#92;n&#96;;
  lab += block('terraform_data.record');
  cloud += block('cloudflare_dns_record.site');
  console.log(&#96;import &#36;{id}  -&gt; ["&#36;{key}"]&#96;);
}
fs.writeFileSync('records.auto.tfvars.json', &#96;&#36;{JSON.stringify({ records: values }, null, 2)}&#92;n&#96;);
fs.writeFileSync('imports.tf', &#96;&#36;{lab.trimEnd()}&#92;n&#96;);
fs.writeFileSync('imports.cloud.tf.txt', &#96;&#36;{cloud.trimEnd()}&#92;n&#96;);</code></pre>
<div class="out">$ node sinh-import.mjs
import rec01  -&gt; ["a_web"]
import rec02  -&gt; ["cname_www"]
import rec03  -&gt; ["a_ssh"]
import rec04  -&gt; ["mx_apex"]
import rec05  -&gt; ["txt_apex"]
skip   rec06  demo.lab.example: old demo record: ask its owner first
skip   rec07  _acme-challenge.lab.example: written by the certificate tool, not by us
exit code 0</div>
<p>Each record's values are in <code>records.auto.tfvars.json</code> (Terraform loads files with this suffix automatically). The beginning:</p>
<div class="out">{
  "records": {
    "a_web": {
      "type": "A",
      "name": "web.lab.example",
      "content": "203.0.113.10",
      "ttl": 1,
      "proxied": true
…</div>
<p>The generated <code>imports.tf</code>. The ID has two parts, the same shape as a Cloudflare DNS record ID (<code>zone_id/dns_record_id</code>):</p>
<div class="out">import {
  to = terraform_data.record["a_web"]
  id = "zone-thu-01/rec01"
}

import {
  to = terraform_data.record["cname_www"]
  id = "zone-thu-01/rec02"
}
…</div>
<p><code>main.tf</code>. <code>terraform_data.record</code> stands in for <code>cloudflare_dns_record</code>:</p>
<pre><code class="language-hcl">variable "records" {
  type = map(object({
    name     = string
    type     = string
    content  = string
    ttl      = number
    proxied  = bool
    priority = optional(number)
  }))
}

# Stands in for cloudflare_dns_record: one instance per key of the map.
resource "terraform_data" "record" {
  for_each = var.records
}</code></pre>
<p>Why does this block take no <code>name</code>, <code>content</code> and so on? Because <code>terraform_data</code> cannot read values from anywhere: anything you assign shows up as <code>~</code> after import. So in the lab Terraform handles <em>addresses and IDs</em> (for real), and <em>whether values match</em> is simulated by <code>so-khop.mjs</code>. Run <code>terraform init</code>, then save the plan to a file:</p>
<div class="out">…
  # terraform_data.record["a_ssh"] will be imported
    resource "terraform_data" "record" {
        id = "zone-thu-01/rec03"
…
Plan: 5 to import, 0 to add, 0 to change, 0 to destroy.</div>

<h3>The gate: an import pull request may only import</h3>
<p>With 200 records nobody reads the whole plan by eye. <code>terraform show -json</code> turns a plan file into JSON: every resource has <code>actions</code>, and an imported one also has an <code>importing</code> field. <strong>no-op</strong> means nothing is done to the real object.</p>
<pre><code class="language-javascript">// Gate for an import pull request: the saved plan may only import, never change.
// Usage: terraform show -json import.tfplan &gt; plan.json &amp;&amp; node cong-import.mjs plan.json
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const problems = [];
const seen = new Map();
let imported = 0;

for (const rc of plan.resource_changes ?? []) {
  const actions = rc.change.actions.join('+');
  if (actions !== 'no-op' &amp;&amp; actions !== 'read') problems.push(&#96;&#36;{actions}: &#36;{rc.address}&#96;);
  const id = rc.change.importing?.id;
  if (!id) continue;
  imported += 1;
  const key = &#96;&#36;{rc.type} &#36;{id}&#96;;
  if (seen.has(key)) problems.push(&#96;same object twice: &#36;{id} -&gt; &#36;{seen.get(key)} and &#36;{rc.address}&#96;);
  seen.set(key, rc.address);
}

for (const p of problems) console.log(&#96;FAIL &#36;{p}&#96;);
console.log(&#96;&#36;{imported} to import, &#36;{problems.length} problem(s): &#36;{problems.length ? 'REJECTED' : 'OK to apply'}&#96;);
process.exitCode = problems.length ? 1 : 0;</code></pre>
<div class="out">$ terraform show -json import.tfplan &gt; plan.json
$ node cong-import.mjs plan.json
5 to import, 0 problem(s): OK to apply
exit code 0</div>
<p>Now break it. Edit <code>imports.tf</code> so that both <code>a_web</code> and <code>a_ssh</code> take <code>rec01</code> (a very common copy-paste slip):</p>
<div class="out">…
Plan: 5 to import, 0 to add, 0 to change, 0 to destroy.
$ terraform show -json bad.tfplan &gt; plan.json
$ node cong-import.mjs plan.json
FAIL same object twice: zone-thu-01/rec01 -&gt; terraform_data.record["a_ssh"] and terraform_data.record["a_web"]
5 to import, 1 problem(s): REJECTED
…</div>
<p>Terraform 1.5.7 still says <code>5 to import, 0 to add, 0 to change, 0 to destroy</code>, which looks perfect. With two addresses managing one object, editing one overwrites the other and deleting one removes the other's object. The Terraform documentation requires each object to be imported to <em>one</em> address only. (A real provider may behave differently; do not rely on it.)</p>
<p>Second break: forget the import block for <code>a_ssh</code>:</p>
<div class="out">…
  # terraform_data.record["a_ssh"] will be created
  + resource "terraform_data" "record" {
…
Plan: 4 to import, 1 to add, 0 to change, 0 to destroy.
$ terraform show -json bad.tfplan &gt; plan.json
$ node cong-import.mjs plan.json
FAIL create: terraform_data.record["a_ssh"]
4 to import, 1 problem(s): REJECTED
exit code 1</div>

<h3>The plan must be empty after importing</h3>
<p>Restore <code>imports.tf</code>. Before applying, check the values. <code>so-khop.mjs</code> simulates what a real provider does during plan: read the real object and compare field by field.</p>
<pre><code class="language-javascript">// Does the code say exactly what the zone says? Compare field by field.
import fs from 'node:fs';

const { records } = JSON.parse(fs.readFileSync('zone-that.json', 'utf8'));
const code = JSON.parse(fs.readFileSync('records.auto.tfvars.json', 'utf8')).records;
const imports = fs.readFileSync('imports.tf', 'utf8');
const ids = {};
for (const m of imports.matchAll(/&#92;["(.+?)"&#92;]&#92;n&#92;s+id = ".+?&#92;/(.+?)"/g)) ids[m[1]] = m[2];

console.log('MÔ PHỎNG / SIMULATION (not the real Cloudflare provider)');
let diffs = 0;
for (const [key, wanted] of Object.entries(code)) {
  const real = records.find((r) =&gt; r.id === ids[key]);
  if (!real) {
    console.log(&#96;+ &#36;{key}: no real record is bound to it, apply would CREATE one&#96;);
    diffs += 1;
    continue;
  }
  for (const f of ['name', 'type', 'content', 'ttl', 'proxied', 'priority']) {
    if (wanted[f] !== real[f]) {
      console.log(&#96;~ &#36;{key}.&#36;{f}: real &#36;{JSON.stringify(real[f])} -&gt; code &#36;{JSON.stringify(wanted[f])}&#96;);
      diffs += 1;
    }
  }
}
const outside = records.filter((r) =&gt; !Object.values(ids).includes(r.id));
console.log(&#96;differences: &#36;{diffs}&#96;);
console.log(&#96;not managed by this code: &#36;{outside.map((r) =&gt; r.id).join(', ')}&#96;);
process.exitCode = diffs ? 1 : 0;</code></pre>
<div class="out">$ node so-khop.mjs
MÔ PHỎNG / SIMULATION (not the real Cloudflare provider)
differences: 0
not managed by this code: rec06, rec07
exit code 0</div>
<p>Suppose that while writing the code you "tidied things up": changed the TTL of <code>ssh</code> to <code>1</code> (automatic) and dropped the quotes inside the TXT content:</p>
<div class="out">$ node so-khop.mjs
MÔ PHỎNG / SIMULATION (not the real Cloudflare provider)
~ a_ssh.ttl: real 300 -&gt; code 1
~ txt_apex.content: real "&#92;"v=spf1 mx -all&#92;"" -&gt; code "v=spf1 mx -all"
differences: 2
not managed by this code: rec06, rec07
exit code 1</div>
<p>These two <code>~</code> lines are two places where the code is now <strong>wrong</strong> about the zone. The differences are tiny, but with a real provider a difference of this kind may show up as a <code>~</code> line on a live domain; read the plan to confirm.</p>
<p>Fix <code>records.auto.tfvars.json</code>: set the TTL of <code>a_ssh</code> back to <code>300</code> and restore the quotes inside the TXT content. Run <code>node so-khop.mjs</code> until it says <code>differences: 0</code>:</p>
<div class="out">$ node so-khop.mjs
MÔ PHỎNG / SIMULATION (not the real Cloudflare provider)
differences: 0
not managed by this code: rec06, rec07
exit code 0</div>
<p>Only then apply, and apply <strong>the exact plan file you checked</strong>, with no hidden re-plan:</p>
<div class="out">$ terraform apply import.tfplan
terraform_data.record["mx_apex"]: Importing... [id=zone-thu-01/rec04]
terraform_data.record["mx_apex"]: Import complete [id=zone-thu-01/rec04]
terraform_data.record["txt_apex"]: Importing... [id=zone-thu-01/rec05]
terraform_data.record["txt_apex"]: Import complete [id=zone-thu-01/rec05]
terraform_data.record["cname_www"]: Importing... [id=zone-thu-01/rec02]
terraform_data.record["cname_www"]: Import complete [id=zone-thu-01/rec02]
terraform_data.record["a_ssh"]: Importing... [id=zone-thu-01/rec03]
terraform_data.record["a_ssh"]: Import complete [id=zone-thu-01/rec03]
…
Apply complete! Resources: 5 imported, 0 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.record["a_ssh"]
terraform_data.record["a_web"]
terraform_data.record["cname_www"]
terraform_data.record["mx_apex"]
terraform_data.record["txt_apex"]
$ terraform state show 'terraform_data.record["a_web"]'
# terraform_data.record["a_web"]:
resource "terraform_data" "record" {
    id = "zone-thu-01/rec01"
}</div>
<p>Once imported, the <code>import</code> blocks have done their job. Delete them, then prove it:</p>
<div class="out">$ rm imports.tf
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ terraform plan -detailed-exitcode
exit code 0</div>
<p>Why delete? The ID in the block belongs to <em>one</em> specific object. If the same code is used for another environment with an empty state, a leftover block imports that very object into a second register.</p>
<p>A real story with the same way of thinking: on cuongthai.com on 18/08/2026 the backend image built green, pushed green, swapped green, then restarted forever and the API returned 502 for about seven minutes. "It finished without an error" is not proof. The same goes for <code>Import complete</code>: the proof is a following plan that says <code>No changes</code>.</p>
<p>And the most important point: Terraform now <strong>owns</strong> these five objects, including the right to delete them. Remove the key <code>a_ssh</code> from the values file:</p>
<div class="out">…
  # terraform_data.record["a_ssh"] will be destroyed
  # (because key ["a_ssh"] is not in for_each map)
  - resource "terraform_data" "record" {
      - id = "zone-thu-01/rec03" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>
<div class="callout danger"><p>Before the import, deleting a line of code affected nothing. After the import, deleting a line of code deletes the real record. The two skipped records (<code>rec06</code>, <code>rec07</code>) are the opposite: Terraform cannot see them and will not touch them.</p></div>

<h3>What configuration generation cannot do</h3>
<p>Drafting does not support addresses with <code>for_each</code>/<code>count</code> keys:</p>
<div class="out">…
Error: Config generation for count and for_each resources not supported.

Your configuration contains an import block with a "to" address of terraform_data.web["a"]. This resource instance does not exist in configuration.
…</div>
<p>In 1.5.7, <code>id</code> does not accept a variable either:</p>
<div class="out">…
Error: Variables not allowed

  on import.tf line 9, in import:
   9:   id = var.record_id

Variables may not be used here.
…</div>
<table><thead><tr><th>What you want</th><th>Version / how</th></tr></thead><tbody>
<tr><td><code>import</code> block, <code>-generate-config-out</code> (experimental)</td><td>Terraform 1.5</td></tr>
<tr><td><code>id</code> as an expression (variable, attribute) known at plan time</td><td>From 1.6 (1.6.0 CHANGELOG); not in the authoring machine's 1.5.7</td></tr>
<tr><td><code>for_each</code> inside the <code>import</code> block</td><td>From 1.7 (1.7.0 CHANGELOG); on 1.5 generate one block each, as above</td></tr>
<tr><td><code>import</code> block inside a child module</td><td>Not allowed in 1.5.7: root module only. <code>to</code> may point <em>into</em> a module</td></tr>
<tr><td>Draft for a resource inside a module</td><td>Not possible in 1.5.7: write the block in the module first</td></tr>
</tbody></table>
<p>On Terraform 1.7+ the five blocks above collapse into one (not run in this lesson, needs Terraform ≥ 1.7):</p>
<pre><code class="language-hcl">locals {
  record_ids = {
    a_web     = "zone-thu-01/rec01"
    cname_www = "zone-thu-01/rec02"
  }
}

import {
  for_each = local.record_ids
  to       = terraform_data.record[each.key]
  id       = each.value
}</code></pre>

<h3>A real Cloudflare zone</h3>
<p>Each resource type has its own ID format, listed in the <em>Import</em> section at the bottom of its documentation page. According to the Cloudflare provider 5.30.0 documentation:</p>
<table><thead><tr><th>Resource</th><th>Import ID</th></tr></thead><tbody>
<tr><td><code>cloudflare_zone</code></td><td><code>&lt;zone_id&gt;</code></td></tr>
<tr><td><code>cloudflare_dns_record</code></td><td><code>&lt;zone_id&gt;/&lt;dns_record_id&gt;</code></td></tr>
<tr><td><code>cloudflare_r2_bucket</code></td><td><code>&lt;account_id&gt;/&lt;bucket_name&gt;/&lt;jurisdiction&gt;</code> (legal storage region, usually <code>default</code>)</td></tr>
<tr><td><code>cloudflare_ruleset</code> (WAF rules…)</td><td><code>zones/&lt;zone_id&gt;/&lt;ruleset_id&gt;</code> or <code>accounts/…</code></td></tr>
<tr><td><code>cloudflare_r2_bucket_cors</code></td><td><strong>Import not supported yet</strong></td></tr>
</tbody></table>
<p>The last row matters: not everything can be imported. When you hit this, copy the existing CORS rules out first, rehearse on a test bucket, and do not assume a "create" in the plan is harmless.</p>
<p><strong>Should the zone itself be imported?</strong> Usually not: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">lesson 2.5</a> only reads the zone with a data source and manages records. Import <code>cloudflare_zone</code> only when you really want code to manage the zone, in a state of its own.</p>
<p>Create <code>~/iac-lab/import61/cloud</code> with <code>versions.tf</code> and <code>dns.tf</code>:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN</code></pre>
<pre><code class="language-hcl">variable "zone_id" {
  type = string
}

variable "records" {
  type = map(object({
    name     = string
    type     = string
    content  = string
    ttl      = number
    proxied  = bool
    priority = optional(number)
  }))
}

resource "cloudflare_dns_record" "site" {
  for_each = var.records

  zone_id  = var.zone_id
  name     = each.value.name
  type     = each.value.type
  content  = each.value.content
  ttl      = each.value.ttl
  proxied  = each.value.proxied
  priority = each.value.priority

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>Zone and bucket go in a separate folder <code>cloud/data</code> (with the same <code>versions.tf</code>), because they use drafting:</p>
<pre><code class="language-hcl"># Replace the placeholders with the real IDs from your TEST account.
import {
  to = cloudflare_zone.lab
  id = "&lt;zone_id&gt;"
}

import {
  to = cloudflare_r2_bucket.uploads
  id = "&lt;account_id&gt;/&lt;bucket_name&gt;/default"
}</code></pre>
<p>To reshape the real API answer into what <code>sinh-import.mjs</code> reads, use the filter <code>zone/doi-dang.jq</code>:</p>
<pre><code class="language-text"># API response in, the inventory shape used by sinh-import.mjs out.
{
  zone: { id: $zone_id, name: $zone_name },
  records: [ .result[]
    | { id, type, name, content, ttl, proxied, priority }
    | with_entries(select(.value != null)) ]
}</code></pre>
<p>The authoring machine tested the filter with a made-up response using the same field names (not the real API):</p>
<div class="out">zone lab.example, 7 records, same as zone.json: true</div>
<p>On your <strong>test zone</strong> the token only needs <em>read</em> permissions (Zone Read, DNS Read; R2 for the bucket part). With no write permission, even if a plan accidentally holds a <code>~</code>, the API refuses the change. Edit the <code>SKIP</code> list to your real IDs before running.</p>
<p>The API returns the list in pages, so one <code>curl</code> command gets only one page. With an incomplete inventory the gate still says OK, because it only sees what the inventory contains. Save this script as <code>~/iac-lab/import61/zone/lay-trang.sh</code>: it reads <code>page=1</code> up to <code>result_info.total_pages</code>, merges every <code>.result</code> with <code>jq -s</code>, and stops if a page fails or the record count differs from <code>total_count</code>:</p>
<pre><code class="language-bash"># Read EVERY page of the DNS record list and merge them into response.json.
set -euo pipefail
rm -f response.json
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
page=1
total=1
while [ "$page" -le "$total" ]; do
  file="$dir/$(printf '%04d' "$page").json"
  curl -sS --fail -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" &#92;
    "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/dns_records?per_page=100&amp;page=$page" &gt; "$file"
  jq -e '.success' "$file" &gt; /dev/null
  total=$(jq -e '.result_info.total_pages' "$file")
  echo "page $page/$total"
  page=$((page + 1))
done
jq -s '{success: true, result: (map(.result) | add), result_info: {total_count: .[0].result_info.total_count}}' &#92;
  "$dir"/*.json &gt; "$dir/all"
jq -e '(.result | length) == .result_info.total_count' "$dir/all" &gt; /dev/null ||
  { echo "STOP: incomplete inventory" &gt;&amp;2; exit 1; }
cp "$dir/all" response.json
echo "records: $(jq '.result | length' response.json)"</code></pre>
<p>The authoring machine tried the script against a fake API with 7 records in 3 pages (only the API address replaced), including a failing page 2 and a missing record:</p>
<div class="out">SIMULATION: fake paged API on 127.0.0.1
--- ok
page 1/3
page 2/3
page 3/3
records: 7
exit code 0, response.json exists: true
--- fail-page-2
page 1/3
curl: (22) The requested URL returned error: 500
exit code 22, response.json exists: false
--- short
page 1/3
page 2/3
page 3/3
STOP: incomplete inventory
exit code 1, response.json exists: false
…</div>
<p>Then run these in order. The script must print the <code>records: N</code> line before you run what follows:</p>
<pre><code class="language-bash">cd ~/iac-lab/import61/cloud
read -rs CLOUDFLARE_API_TOKEN && export CLOUDFLARE_API_TOKEN   <span class="tok-comment"># paste a read-only token, Enter</span>
export ZONE_ID="id-zone-thu" ZONE_NAME="ten-mien-thu" TF_VAR_zone_id="id-zone-thu"
bash ../zone/lay-trang.sh                        <span class="tok-comment"># every page → response.json</span>
jq --arg zone_id "$ZONE_ID" --arg zone_name "$ZONE_NAME" -f ../zone/doi-dang.jq response.json > zone-that.json
node ../zone/sinh-import.mjs
cp imports.cloud.tf.txt imports.tf               <span class="tok-comment"># import blocks aimed at cloudflare_dns_record</span>
terraform init
terraform plan -out=import.tfplan
terraform show -json import.tfplan > plan.json
node ../zone/cong-import.mjs plan.json

cd data                                          <span class="tok-comment"># fill in the IDs in other.tf first</span>
terraform init
terraform plan -generate-config-out=generated.tf</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not download the Cloudflare provider and has no test account; these <code>.tf</code> files only passed <code>terraform fmt -check</code>) — on your machine you should see:</strong> the script printing <code>page i/n</code> lines and then <code>records: N</code>; a plan summary made only of "to import"; if there is a <code>~</code>, read which field differs and fix <code>records.auto.tfvars.json</code> (check these first: TTL, TXT quotes, record name). Two records with the same type and name make the script stop on a duplicate key: add a suffix. Records with their own <code>data</code> field (SRV, CAA) do not fit this simple generator: put them in <code>SKIP</code> and write them by hand. In <code>data/</code>, <code>generated.tf</code> may need cleaning before a plan works. <strong>Done when:</strong> the gate prints <code>OK to apply</code>, and after <code>terraform apply import.tfplan</code> (switch to a write token only if really needed) the next <code>plan</code> says <code>No changes</code>.</p></div>

<h3>cf-terraforming: Cloudflare's own generator</h3>
<p><strong>cf-terraforming</strong> is a command-line tool released by Cloudflare: it reads your account and prints HCL (Terraform's configuration language) and import blocks. It does the same two jobs as <code>sinh-import.mjs</code>. The releases page shows v0.31.0 as the latest (read on 08/12/2026). The README requires a directory where <code>terraform init</code> has installed the Cloudflare provider:</p>
<pre><code class="language-bash">brew tap cloudflare/cloudflare
brew install cloudflare/cloudflare/cf-terraforming
cd ~/iac-lab/import61/cf-tf          <span class="tok-comment"># has versions.tf, already terraform init-ed</span>
cf-terraforming generate --resource-type "cloudflare_dns_record" --zone "$ZONE_ID" &#92;
  --terraform-binary-path "$(command -v terraform)" > dns.tf
cf-terraforming import --resource-type "cloudflare_dns_record" --zone "$ZONE_ID" &#92;
  --terraform-binary-path "$(command -v terraform)" --modern-import-block > imports.tf
terraform plan</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cf-terraforming) — on your machine you should see:</strong> resource blocks in <code>dns.tf</code> and <code>import</code> blocks in <code>imports.tf</code> (<code>--modern-import-block</code> needs Terraform 1.5+). Open both and read them: each <code>to</code> address must match a resource block, and machine-chosen names usually deserve renaming. The README also says the tool is not intended for CI. <strong>Done when:</strong> the plan says "N to import, 0 to add, 0 to change, 0 to destroy" with N equal to the number of records you meant to import.</p></div>
<table><thead><tr><th>Approach</th><th>Fits when</th><th>Still your job</th></tr></thead><tbody>
<tr><td>Hand-written + import block</td><td>A few objects, clean code from the start</td><td>Look up IDs, type every value correctly</td></tr>
<tr><td><code>-generate-config-out</code></td><td>One unfamiliar object with many attributes</td><td>Clean the draft; unusable for <code>for_each</code></td></tr>
<tr><td>cf-terraforming</td><td>Very many records or rules on Cloudflare</td><td>Rename, group into <code>for_each</code>, filter what should not be managed</td></tr>
<tr><td>Your own script</td><td>You need your own key and skip rules</td><td>Pagination, special record types</td></tr>
</tbody></table>

<h3>The attacker's view: inventory and import code reveal more than you think</h3>
<ul>
<li><strong>Origin address leak.</strong> A proxied record hides the server's real IP behind Cloudflare. But <code>zone-that.json</code>, <code>records.auto.tfvars.json</code> and <code>response.json</code> state it plainly. Push them to a public repo and an attacker can hit the server directly, skipping the filtering layer. Defence: keep the infrastructure repo private; of this lesson's files, put only <code>response.json</code>, <code>zone-that.json</code>, <code>plan.json</code> and <code>*.tfplan</code> in <code>.gitignore</code> (state still stays out of Git, as in chapter 4). <code>records.auto.tfvars.json</code> <strong>must be committed</strong>, in a private repo: it is an input of the configuration (<code>for_each = var.records</code>), and without it CI or another machine has no <code>records</code> variable and cannot plan. Also let the origin firewall accept web traffic only from Cloudflare's IP ranges.</li>
<li><strong>Secrets in state.</strong> Import pulls the object's attributes into state, possibly including sensitive values in clear text (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>). Read <code>generated.tf</code> before committing it.</li>
<li><strong>A planted "import only" pull request.</strong> An import block aimed at another team's object, followed by a later pull request that removes the resource block, deletes that object. <code>prevent_destroy</code> does not stop this, because it disappears with the deleted block. Reviewers check that every ID is really ours.</li>
<li><strong>Dangling records.</strong> The inventory is your chance to find records pointing at retired services (like <code>demo</code> in the lab). Do not import them just because they exist; ask the owner, then delete.</li>
</ul>

<h3>What if…</h3>
<ul>
<li><strong>You imported the wrong object?</strong> Do not delete the <code>resource</code> block and apply, since that deletes the real thing. Run <code>terraform state rm &lt;address&gt;</code>, then <strong>before planning again</strong> fix the ID in the <code>import</code> block, or remove the <code>import</code> block (and the <code>resource</code> block if you will not manage it). Skip this and: with both blocks left, the plan imports the same wrong object again; with a <code>resource</code> but no <code>import</code>, the plan creates a new object. With <code>for_each</code>, "remove" means removing that key from the map, not deleting the whole block.
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">state rm</span><span class="lz-d">Strike the wrong line from the register. The real object is untouched.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Fix code</span><span class="lz-d">Fix the ID, or remove <code>import</code> (and <code>resource</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Plan</span><span class="lz-d">Check: the wrong object is gone, no unwanted <code>+</code> or <code>-</code>.</span></div>
</div>
The way that goes through a pull request (Terraform 1.7+): a <code>removed</code> block with <code>lifecycle { destroy = false }</code>, deleting the matching <code>resource</code> and <code>import</code> blocks at the same time. Without <code>destroy = false</code> (or with <code>true</code>) the real object is deleted. <code>from</code> takes no key such as <code>["a_ssh"]</code>, so to drop a single key use <code>state rm</code>. See <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</li>
<li><strong>Someone edits the dashboard between plan and apply?</strong> The saved plan does not know. Ask the team to keep hands off during the import and plan again right after apply. Detecting drift over time is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>.</li>
<li><strong>The import apply fails halfway?</strong> Run <code>terraform state list</code> to see what made it in, fix the cause, plan again. For addresses already in state their import block does nothing (shown above).</li>
<li><strong>300 objects at once?</strong> Split by layer and into small pull requests (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">lesson 5.4</a>). Import the low-risk kinds first.</li>
</ul>

<h3>What about cuongthai.com?</h3>
<p>cuongthai.com goes Cloudflare (DNS + proxy) → nginx → Docker Compose on one VPS, with images and video on R2. These already exist, so the road into Terraform is import, not an apply from zero. With one operator and rare DNS changes, leaving them in the dashboard plus an inventory exported now and then (the <code>lay-trang.sh</code> script above) is enough. Importing pays off when a second person edits too, when you need a staging copy of the real setup, or when you must rebuild after an incident and cannot remember what you set. Import does not copy files in a bucket or nginx's contents: it manages only the resource "shell", and data still needs its own backups.</p>

<h3>How it is done at work</h3>
<ul>
<li>Outsourcing projects often inherit infrastructure a client built by hand. The first task is an inventory and a written agreement: what to import, what to skip, who owns what.</li>
<li>An import pull request only imports. Value changes come in a later one. The plan is attached, and reviewers check the summary and every ID.</li>
<li>Back up state (<code>terraform state pull</code>) first, apply from CI with an approver, using the approved plan file. It is the same lesson as 23/09/2026 on cuongthai.com: pin exactly what was checked (there, the commit hash) rather than "whatever is current at run time".</li>
<li>There is a freeze window: nobody edits the console by hand during the import.</li>
<li>A first-week intern is often asked to build the ID inventory, write import blocks for a small group, and bring the plan to "0 change".</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern) The company has a hand-made bucket. Can you just write a resource and apply?</strong> Sample: no, Terraform does not see it in state so it plans a new one; the API may refuse the duplicate name or you get a second copy. Import first. <em>Follow-up:</em> why doesn't Terraform find it by name? It identifies objects by the ID recorded in state and does not guess. <em>Common mistake:</em> "import recreates the bucket".</p>
<p><strong>2. (Fresher) How does an import block differ from the terraform import command?</strong> Sample: the block is code, previewed in plan, reviewed, and handles many objects in one run; the command writes state immediately. <em>Follow-up:</em> why does preview matter? Because the same apply may also update or replace what you just imported. <em>Common mistake:</em> believing the old command writes the code.</p>
<p><strong>3. (1–2 years) After adding an import block the plan says "1 to import, 1 to add, 1 to destroy". What now?</strong> Sample: do not apply; find the attribute forcing replacement, make the code match reality until only the import remains; put <code>prevent_destroy</code> on anything holding data (remember its limit: deleting the whole <code>resource</code> block removes the lock too; to stop managing but keep the object, use <code>state rm</code> or <code>removed</code> with <code>destroy = false</code>). <em>Follow-up:</em> why not use <code>ignore_changes</code> to be quick? The code becomes silently wrong, and really wrong at rebuild time. <em>Common mistake:</em> applying "so Terraform syncs it".</p>
<p><strong>4. (3+ years) How would you bring hundreds of live production resources under Terraform?</strong> Sample: inventory, layering and split states, order by risk, generate import blocks, a gate on plan JSON that allows only no-op, a freeze on manual edits, drift checks afterwards. <em>Follow-up:</em> why not one state for speed? Large blast radius, slow plans, hard to restrict permissions. <em>Common mistake:</em> no way back when something is imported wrongly.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>import61/zone</code>, start from a blank register (deleting state is acceptable only in this lab): <code>rm -f terraform.tfstate*</code>. Then <code>node kiem-ke.mjs</code>, <code>node sinh-import.mjs</code>, <code>terraform init</code>, <code>terraform apply</code> (read the plan, type <code>yes</code>), then <code>rm imports.tf</code>.</li>
<li>"The owner says keep the demo record": remove the <code>rec06</code> line from <code>SKIP</code> and run <code>node sinh-import.mjs</code> again.</li>
<li>Run <code>terraform plan -out=import.tfplan</code>, then <code>terraform show -json import.tfplan &gt; plan.json</code> and <code>node cong-import.mjs plan.json</code>.</li>
<li>Change the <code>ttl</code> of <code>a_ssh</code> in <code>records.auto.tfvars.json</code>, run <code>node so-khop.mjs</code>, read the <code>~</code> line, then change it back.</li>
</ol><p><strong>Done when:</strong> step 3 produces exactly the three lines below (among its output), and step 4 prints <code>differences: 0</code> after you restore the value.</p></div>
<div class="out">  # terraform_data.record["cname_demo"] will be imported
Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.
1 to import, 0 problem(s): OK to apply</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Import</span><span class="v">Adding an existing object to state without recreating it.</span></div>
<div class="kv"><span class="k">Import block</span><span class="v">A block in code with <code>to</code> and <code>id</code>, carried out by plan/apply.</span></div>
<div class="kv"><span class="k">Import ID</span><span class="v">The string a provider uses to find the object; each type has its own format.</span></div>
<div class="kv"><span class="k">Generated configuration</span><span class="v">A draft from <code>-generate-config-out</code> that must be read and cleaned.</span></div>
<div class="kv"><span class="k">Inventory</span><span class="v">What exists, its IDs, and what you deliberately leave out.</span></div>
<div class="kv"><span class="k">no-op</span><span class="v">In plan JSON: the real object is not touched.</span></div>
<div class="kv"><span class="k">Pagination</span><span class="v">An API returns a list in several pages; read them all.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Import registers an object that already exists; the code must be written (or generated) to match it.</li>
<li>An <code>import</code> block can be previewed and reviewed; the <code>terraform import</code> command writes state immediately.</li>
<li>A good import plan reads "N to import, 0, 0, 0"; on <code>~</code>, <code>-/+</code> or <code>+</code>, fix the code and do not apply.</li>
<li>After apply the plan must say <code>No changes</code>; from then on, deleting code deletes the real object.</li>
<li>Drafting is experimental and does not support <code>for_each</code>; for many objects use a block generator or cf-terraforming.</li>
<li>Not everything can be imported (R2 CORS in provider 5.30.0); check the Import section of the docs first.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Import</span><span class="lc-sub">The primary page on the import block and its arguments.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import/generating-configuration" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Terraform — Generating configuration</span><span class="lc-sub">The -generate-config-out flag and the limits of the draft.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider</span><span class="lc-sub">Each resource page has an Import section with the ID format.</span></span>
</a>
<a class="link-card" href="https://github.com/cloudflare/cf-terraforming" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">cloudflare/cf-terraforming</span><span class="lc-sub">README: installation, flags, supported resource types.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · Import</span>
<h2>Nhập tài nguyên có sẵn chỉ xong khi Terraform nhận đúng vật mà không đổi gì ở vật đó</h2>
<p class="lead">Tên miền của bạn đã có bản ghi tạo tay từ lâu. Làm sao đưa chúng vào code mà web không chớp một giây? Học xong bài này bạn viết được khối <code>import</code>, để Terraform sinh cấu hình nháp, nhập cả một zone bằng bộ sinh khối import, và chặn được mọi bản plan nhập có ý định sửa hay xoá.</p>
<p>Cần có: thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform 1.5 trở lên, Node 22+, <code>jq</code>, bash/zsh (Windows dùng WSL2). Phần chạy thử không cần mạng hay tài khoản. Output trong bài là của Terraform 1.5.7 (bản cũ) trên máy soạn macOS arm64; bản mới hơn có thể in khác vài dòng, và thứ tự các dòng chạy song song đổi theo từng lần.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: khối <code>import</code> nói "thứ đang tồn tại này thuộc về địa chỉ kia", và <code>-generate-config-out</code> viết nháp khối resource, bản nháp phải dọn tay. Bài này không giảng lại ví dụ đó. Ta đi tiếp: nhập nhiều vật một lúc, đọc những bản plan nhập nguy hiểm, và nhập một zone Cloudflare.</p></div>

<h3>Làm sổ cho căn nhà đang có người ở</h3>
<p><strong>Import</strong> (nhập: đưa một vật đã có vào quản lý) giống làm sổ đỏ cho căn nhà đã xây từ lâu. Không ai xây lại nhà. Cán bộ đến đo, ghi vào sổ "căn này là của anh". Nếu bản vẽ bạn nộp ghi ba tầng mà nhà thật có hai, thì lần "thi công theo bản vẽ" tiếp theo, thợ sẽ xây thêm hoặc đập đi.</p>
<p>Ba thứ phải khớp nhau:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Code (.tf)</span><span class="lz-v">Bản vẽ: bạn muốn vật đó trông thế nào. Import không tự viết phần này, trừ khi bạn yêu cầu sinh nháp.</span></div>
<div class="lz-layer"><span class="lz-k">State (sổ)</span><span class="lz-v">Dòng ghi "địa chỉ này trong code là vật có ID kia". Import chính là thêm dòng này.</span></div>
<div class="lz-layer"><span class="lz-k">Vật thật</span><span class="lz-v">Bản ghi DNS, bucket, máy chủ đang chạy. Import chỉ đọc nó.</span></div>
</div>
<p>Cả quá trình là một vòng sáu bước. Bước 3 và 4 thường lặp lại vài lượt:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Kiểm kê</span><span class="lz-d">Liệt kê vật đang có và ID của nó. Quyết định vật nào KHÔNG nhập.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Viết code</span><span class="lz-d">Tự viết, để Terraform sinh nháp, hoặc dùng công cụ sinh.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Plan</span><span class="lz-d">Đọc dòng tổng: bao nhiêu nhập, thêm, sửa, xoá.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Sửa code</span><span class="lz-d">Sửa CODE cho giống vật thật tới khi chỉ còn "import".</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Apply</span><span class="lz-d">Apply đúng tệp plan đã đọc. State có thêm dòng.</span></div>
<div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Plan lại</span><span class="lz-d">Phải ra "No changes". Lúc này mới được coi là xong.</span></div>
</div>
<p>Có hai cách nhập. Cách cũ là lệnh <code>terraform import</code>. Cách mới (từ Terraform 1.5) là <strong>import block</strong> (khối <code>import</code> viết trong code):</p>
<table><thead><tr><th></th><th>Lệnh <code>terraform import</code></th><th>Khối <code>import</code></th></tr></thead><tbody>
<tr><td>Xem trước</td><td>Không. Ghi state ngay khi gõ</td><td>Có. Nằm trong <code>plan</code></td></tr>
<tr><td>Qua review</td><td>Lệnh trên máy một người, không để lại dấu trong repo</td><td>Là code, đi qua PR (đề nghị gộp để người khác xem)</td></tr>
<tr><td>Nhiều vật</td><td>Mỗi vật một lệnh</td><td>Nhiều khối trong một lượt plan</td></tr>
<tr><td>Sinh cấu hình</td><td>Không, bạn phải viết khối resource trước</td><td>Được, bằng <code>-generate-config-out</code></td></tr>
</tbody></table>

<h3>Chạy thử 1: một vật, để Terraform viết hộ code</h3>
<p>Ta dùng <code>terraform_data</code> (tài nguyên dựng sẵn, không gọi ra ngoài). <strong>Giới hạn phải nhớ:</strong> phía sau nó không có vật thật, nên nó nhận <em>mọi</em> chuỗi làm ID. Provider thật thì phải đọc được vật có ID đó, không thì báo lỗi. Tạo thư mục <code>~/iac-lab/import61/mot</code> chỉ có một tệp <code>import.tf</code>:</p>
<pre><code class="language-hcl">import {
  to = terraform_data.web
  id = "rec-001"
}</code></pre>
<p><code>to</code> là <strong>địa chỉ</strong> trong code. <code>id</code> là <strong>ID import</strong>: chuỗi mà provider dùng để tìm đúng vật ngoài đời. Chạy <code>terraform init</code> rồi <code>terraform plan</code>:</p>
<div class="out">$ terraform plan

Planning failed. Terraform encountered an error while generating this plan.

Error: Import block target does not exist

  on import.tf line 1:
   1: import {

The target for the given import block does not exist. If you wish to
automatically generate config for this resource, use the -generate-config-out
option within terraform plan. Otherwise, make sure the target resource exists
within your configuration. For example:

  terraform plan -generate-config-out=generated.tf</div>
<p>Chưa có khối <code>resource</code> nào cho <code>terraform_data.web</code>, nên Terraform từ chối và gợi ý luôn cách sinh. <strong>Generated config</strong> (cấu hình sinh ra) được ghi vào một tệp <em>mới</em>:</p>
<div class="out">$ terraform plan -generate-config-out=generated.tf
terraform_data.web: Preparing import... [id=rec-001]
terraform_data.web: Refreshing state... [id=rec-001]

Terraform will perform the following actions:

  # terraform_data.web will be imported
  # (config will be generated)
    resource "terraform_data" "web" {
        id = "rec-001"
    }

Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.

Warning: Config generation is experimental

Generating configuration during import is currently experimental, and the
generated configuration format may change in future versions.</div>
<p>Chú ý: lệnh này mới là <code>plan</code>. State chưa đổi. Tệp <code>generated.tf</code> vừa xuất hiện:</p>
<div class="out"># __generated__ by Terraform
# Please review these resources and move them into your main configuration files.

# __generated__ by Terraform from "rec-001"
resource "terraform_data" "web" {
  input            = null
  triggers_replace = null
}</div>
<p>Đây là bản nháp. Việc của bạn: đọc từng dòng, bỏ những dòng <code>null</code> (không đặt gì), đổi tên cho dễ hiểu, rồi chuyển vào tệp chính. Tài liệu Terraform ghi tính năng này còn <strong>thử nghiệm</strong> (experimental). Chạy lại đúng lệnh cũ thì bị chặn, vì Terraform không ghi đè tệp đã có:</p>
<div class="out">$ terraform plan -generate-config-out=generated.tf

Error: Target generated file already exists

Terraform can only write generated config into a new file. Either choose a
different target location or move all existing configuration out of the
target file, delete it and try again.</div>
<p><strong>Cẩn thận khi đổi tên.</strong> Tên khối <code>resource</code> và <code>to</code> trong <code>import.tf</code> phải là một. Nếu đổi tên thì sửa <code>to</code> cho khớp <em>trước khi apply</em>. Ví dụ đổi <code>web</code> thành <code>site</code> thì phải sửa cả hai chỗ:</p>
<pre><code class="language-hcl">resource "terraform_data" "site" {}   <span class="tok-comment"># generated.tf: tên mới</span>

import {
  to = terraform_data.site            <span class="tok-comment"># import.tf: phải đổi theo</span>
  id = "rec-001"
}</code></pre>
<p>Chỉ đổi một chỗ, <code>to</code> trỏ vào khối không còn tồn tại và plan báo lỗi:</p>
<div class="out">…
Error: Import block target does not exist

  on import.tf line 1:
   1: import {

The target for the given import block does not exist. If you wish to
automatically generate config for this resource, use the -generate-config-out
option within terraform plan. Otherwise, make sure the target resource exists
within your configuration. For example:
…</div>
<p>Đã apply rồi mới muốn đổi tên thì cần thêm khối <code>moved</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>). <strong>Trong lab này hãy giữ tên <code>web</code></strong>, vì các bước sau vẫn dùng <code>terraform_data.web</code>.</p>
<p>Giờ nhập thật. Tôi xem mã thoát của <code>plan -detailed-exitcode</code> (0 = không có gì, 2 = có việc phải làm, 1 = lỗi) trước và sau:</p>
<div class="out">$ terraform plan -detailed-exitcode
exit code 2
$ terraform apply -auto-approve
terraform_data.web: Preparing import... [id=rec-001]
terraform_data.web: Refreshing state... [id=rec-001]

Terraform will perform the following actions:

  # terraform_data.web will be imported
    resource "terraform_data" "web" {
        id = "rec-001"
    }

Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.
terraform_data.web: Importing... [id=rec-001]
terraform_data.web: Import complete [id=rec-001]

Apply complete! Resources: 1 imported, 0 added, 0 changed, 0 destroyed.
$ terraform plan -detailed-exitcode
exit code 0</div>
<p>Lúc đầu mã thoát là 2 dù plan ghi <code>0 to add, 0 to change, 0 to destroy</code>: bản thân việc nhập đã là một việc chưa làm. Sau apply mới về 0.</p>

<h3>Lệnh import cũ, và một khối import bị lờ đi trong im lặng</h3>
<p>Thêm <code>resource "terraform_data" "cli" {}</code> vào <code>generated.tf</code> rồi dùng cách cũ. Không có plan, không hỏi <code>yes</code>:</p>
<div class="out">$ terraform import terraform_data.cli rec-009
terraform_data.cli: Importing from ID "rec-009"...
terraform_data.cli: Import prepared!
  Prepared terraform_data for import
terraform_data.cli: Refreshing state... [id=rec-009]

Import successful!

The resources that were imported are shown above. These resources are now in
your Terraform state and will henceforth be managed by Terraform.

$ terraform state list
terraform_data.cli
terraform_data.web</div>
<p>Tiếp theo, sửa <code>id</code> trong <code>import.tf</code> thành một ID <em>khác</em> trong khi địa chỉ <code>terraform_data.web</code> đã có trong state:</p>
<div class="out">$ grep "id = " import.tf
  id = "rec-999"
$ terraform plan
terraform_data.cli: Refreshing state... [id=rec-009]
terraform_data.web: Refreshing state... [id=rec-001]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ terraform state show terraform_data.web
# terraform_data.web:
resource "terraform_data" "web" {
    id = "rec-001"
}</div>
<p>"No changes", và state vẫn giữ <code>rec-001</code>. Địa chỉ đã được quản thì khối <code>import</code> trỏ vào nó không làm gì. Muốn gắn địa chỉ đó sang vật khác, bạn phải gỡ dòng cũ khỏi state trước (xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>), sửa khối import không đủ.</p>

<h3>Bản plan "nhập" mà lại sửa hoặc phá</h3>
<p>Import chỉ ghi vào sổ. Nhưng trong cùng lượt apply, Terraform còn so code với vật vừa nhập và <strong>làm cho vật giống code</strong>. Để thấy tận mắt, tạo thư mục <code>~/iac-lab/import61/bay</code> gồm hai tệp <code>main.tf</code> và <code>import.tf</code>. Code trong đó ghi những giá trị mà vật được nhập không có:</p>
<pre><code class="language-hcl"># Code ghi những giá trị mà vật được nhập không hề có.
resource "terraform_data" "note" {
  input = "owner: labflow"
}

resource "terraform_data" "bucket" {
  triggers_replace = "labflow-uploads"
}</code></pre>
<pre><code class="language-hcl">import {
  to = terraform_data.note
  id = "note-01"
}

import {
  to = terraform_data.bucket
  id = "bucket-01"
}</code></pre>
<p>Trong thư mục đó chạy <code>terraform init</code> rồi <code>terraform plan</code>. <strong>Không apply.</strong></p>
<pre><code class="language-bash">cd ~/iac-lab/import61/bay
terraform init
terraform plan</code></pre>
<div class="out">…
Terraform will perform the following actions:

  # terraform_data.bucket must be replaced
  # (imported from "bucket-01")
  # Warning: this will destroy the imported resource
-/+ resource "terraform_data" "bucket" {
      ~ id               = "bucket-01" -&gt; (known after apply)
      + triggers_replace = "labflow-uploads"
    }

  # terraform_data.note will be updated in-place
  # (imported from "note-01")
  ~ resource "terraform_data" "note" {
        id     = "note-01"
      + input  = "owner: labflow"
      + output = (known after apply)
    }

Plan: 2 to import, 1 to add, 1 to change, 1 to destroy.</div>
<p>Hãy đọc chậm dòng <code># Warning: this will destroy the imported resource</code>. Vật vừa nhập sẽ bị <strong>xoá rồi tạo lại</strong>. Với một bucket thật, đó là mất dữ liệu. Với máy chủ thật, đó là mất máy.</p>
<table><thead><tr><th>Dòng tổng / ký hiệu</th><th>Nghĩa khi đang nhập</th><th>Làm gì</th></tr></thead><tbody>
<tr><td><code>N to import, 0, 0, 0</code></td><td>Code khớp vật thật</td><td>Được apply</td></tr>
<tr><td><code>~</code> (sửa tại chỗ)</td><td>Apply sẽ đổi vật thật theo code</td><td>Sửa code cho giống vật, trừ khi bạn cố ý đổi (nên tách PR khác)</td></tr>
<tr><td><code>-/+</code> (thay mới)</td><td>Xoá vật vừa nhập, tạo vật khác</td><td>Dừng. Tìm thuộc tính gây thay mới</td></tr>
<tr><td><code>+</code> (tạo)</td><td>Có địa chỉ trong code mà thiếu khối import</td><td>Thêm import, nếu không sẽ có bản trùng</td></tr>
</tbody></table>
<p>Thêm <code>prevent_destroy</code> (chốt cấm huỷ, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>) vào khối bucket thì plan dừng hẳn bằng lỗi:</p>
<div class="out">…
Error: Instance cannot be destroyed

  on main.tf line 6:
   6: resource "terraform_data" "bucket" {

Resource terraform_data.bucket has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.</div>
<p><strong>Giới hạn của chốt này:</strong> <code>prevent_destroy</code> nằm <em>trong</em> khối <code>resource</code>, nên xoá cả khối thì chốt mất theo và plan vẫn xoá vật thật. Thử riêng với một vật đã nhập, có chốt, rồi xoá cả khối:</p>
<div class="out">…
  # terraform_data.web will be destroyed
  # (because terraform_data.web is not in configuration)
  - resource "terraform_data" "web" {
      - id = "rec-777" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>
<p>Muốn thôi quản mà vẫn giữ vật thì dùng <code>terraform state rm</code>, hoặc khối <code>removed</code> với <code>lifecycle { destroy = false }</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dập cảnh báo bằng <code>ignore_changes</code> cho plan "sạch".</strong> <code>ignore_changes</code> bảo Terraform bỏ qua khác biệt ở một thuộc tính. Thêm nó vào, dòng tổng đẹp ngay, nhưng code vẫn ghi một giá trị sai so với vật thật, và người đọc code sau này tin giá trị đó. Ngày dựng lại từ đầu (không có vật cũ để nhập), giá trị sai sẽ được dùng thật. Cách tránh: sửa giá trị trong code cho đúng. Chỉ dùng <code>ignore_changes</code> khi có hệ thống khác thực sự quản thuộc tính đó, và ghi lý do cạnh nó.</p></div>

<h3>Chạy thử 2: nhập một zone đang chạy</h3>
<p><strong>Zone</strong> (vùng DNS) là toàn bộ bản ghi của một tên miền. Ta giả lập một zone bảy bản ghi, rồi làm đúng việc thật: đọc qua API, sinh khối import, plan, kiểm, apply. Tạo <code>~/iac-lab/import61/zone</code> với các tệp sau:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">zone.json → kiem-ke.mjs</div><div class="lz-nsub">API giả trên 127.0.0.1, trả từng trang. Kết quả: zone-that.json.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">sinh-import.mjs</div><div class="lz-nsub">Từ kiểm kê sinh records.auto.tfvars.json và imports.tf.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">main.tf + terraform plan</div><div class="lz-nsub">Một khối resource với for_each, mỗi bản ghi một khoá.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">cong-import.mjs, so-khop.mjs</div><div class="lz-nsub">Cổng chặn plan; so từng trường giữa code và zone.</div></div></div>
</div>
<p><code>zone.json</code> — "sự thật" đang chạy:</p>
<pre><code class="language-json">{
  "zone": { "id": "zone-thu-01", "name": "lab.example" },
  "records": [
    { "id": "rec01", "type": "A", "name": "web.lab.example", "content": "203.0.113.10", "ttl": 1, "proxied": true },
    { "id": "rec02", "type": "CNAME", "name": "www.lab.example", "content": "web.lab.example", "ttl": 1, "proxied": true },
    { "id": "rec03", "type": "A", "name": "ssh.lab.example", "content": "203.0.113.10", "ttl": 300, "proxied": false },
    { "id": "rec04", "type": "MX", "name": "lab.example", "content": "mail.lab.example", "ttl": 3600, "proxied": false, "priority": 10 },
    { "id": "rec05", "type": "TXT", "name": "lab.example", "content": "&#92;"v=spf1 mx -all&#92;"", "ttl": 3600, "proxied": false },
    { "id": "rec06", "type": "CNAME", "name": "demo.lab.example", "content": "old-demo.hosting.example", "ttl": 1, "proxied": false },
    { "id": "rec07", "type": "TXT", "name": "_acme-challenge.lab.example", "content": "&#92;"token-from-cert-tool&#92;"", "ttl": 120, "proxied": false }
  ]
}</code></pre>
<p><code>kiem-ke.mjs</code> — API thật trả danh sách theo trang (pagination). Chỉ đọc trang đầu là thiếu bản ghi mà không hề báo lỗi:</p>
<pre><code class="language-javascript">// API "liệt kê bản ghi DNS" giả trên 127.0.0.1, rồi một client đọc HẾT mọi trang.
import fs from 'node:fs';
import http from 'node:http';

const { zone, records } = JSON.parse(fs.readFileSync('zone.json', 'utf8'));
const PORT = 20301;
const PER_PAGE = 3;

const server = http.createServer((req, res) =&gt; {
  const page = Number(new URL(req.url, 'http://x').searchParams.get('page') ?? 1);
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({
    success: true,
    result: records.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    result_info: { page, total_pages: Math.ceil(records.length / PER_PAGE) },
  }));
});

const timer = setTimeout(() =&gt; process.exit(1), 10000);
console.log('MÔ PHỎNG / SIMULATION (not the real Cloudflare API)');
try {
  await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
  const all = [];
  let page = 1;
  let total = 1;
  do {
    const url = &#96;http://127.0.0.1:&#36;{PORT}/zones/&#36;{zone.id}/dns_records?page=&#36;{page}&#96;;
    const body = await (await fetch(url)).json();
    total = body.result_info.total_pages;
    console.log(&#96;page &#36;{page}/&#36;{total}: &#36;{body.result.length} records&#96;);
    all.push(...body.result);
    page += 1;
  } while (page &lt;= total);
  fs.writeFileSync('zone-that.json', JSON.stringify({ zone, records: all }, null, 2));
  for (const r of all) console.log(&#96;&#36;{r.id}  &#36;{r.type.padEnd(6)}&#36;{r.name.padEnd(29)}&#36;{r.proxied ? 'proxied' : 'dns only'}&#96;);
  console.log(&#96;saved &#36;{all.length} records to zone-that.json&#96;);
} finally {
  server.closeAllConnections();
  server.close();
  clearTimeout(timer);
}</code></pre>
<div class="out">$ node kiem-ke.mjs
MÔ PHỎNG / SIMULATION (not the real Cloudflare API)
page 1/3: 3 records
page 2/3: 3 records
page 3/3: 1 records
rec01  A     web.lab.example              proxied
rec02  CNAME www.lab.example              proxied
rec03  A     ssh.lab.example              dns only
rec04  MX    lab.example                  dns only
rec05  TXT   lab.example                  dns only
rec06  CNAME demo.lab.example             dns only
rec07  TXT   _acme-challenge.lab.example  dns only
saved 7 records to zone-that.json
exit code 0</div>
<p><code>sinh-import.mjs</code> làm việc mà người ta ngại nhất: gõ hàng loạt khối import. Hai quyết định nằm trong code. Một, danh sách <code>SKIP</code> ghi vật <em>không</em> nhập kèm lý do. Hai, khoá <code>for_each</code> ghép từ loại và tên (<code>a_web</code>), không dùng số thứ tự (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">bài 3.2</a>).</p>
<pre><code class="language-javascript">// Vào: bản kiểm kê. Ra ba tệp: giá trị, khối import cho lab, khối import cho Cloudflare.
import fs from 'node:fs';

const { zone, records } = JSON.parse(fs.readFileSync('zone-that.json', 'utf8'));

// Con người quyết định cái gì KHÔNG quản, và ghi rõ lý do.
const SKIP = {
  rec06: 'old demo record: ask its owner first',
  rec07: 'written by the certificate tool, not by us',
};

const values = {};
let lab = '';
let cloud = '';
for (const r of records) {
  if (SKIP[r.id]) {
    console.log(&#96;skip   &#36;{r.id}  &#36;{r.name}: &#36;{SKIP[r.id]}&#96;);
    continue;
  }
  const label = r.name === zone.name ? 'apex' : r.name.replace(&#96;.&#36;{zone.name}&#96;, '');
  const key = &#96;&#36;{r.type}_&#36;{label}&#96;.toLowerCase();
  if (values[key]) throw new Error(&#96;two records would get the key &#36;{key}&#96;);
  const { id, ...rest } = r;
  values[key] = rest;
  const block = (type) =&gt; &#96;import {&#92;n  to = &#36;{type}["&#36;{key}"]&#92;n  id = "&#36;{zone.id}/&#36;{id}"&#92;n}&#92;n&#92;n&#96;;
  lab += block('terraform_data.record');
  cloud += block('cloudflare_dns_record.site');
  console.log(&#96;import &#36;{id}  -&gt; ["&#36;{key}"]&#96;);
}
fs.writeFileSync('records.auto.tfvars.json', &#96;&#36;{JSON.stringify({ records: values }, null, 2)}&#92;n&#96;);
fs.writeFileSync('imports.tf', &#96;&#36;{lab.trimEnd()}&#92;n&#96;);
fs.writeFileSync('imports.cloud.tf.txt', &#96;&#36;{cloud.trimEnd()}&#92;n&#96;);</code></pre>
<div class="out">$ node sinh-import.mjs
import rec01  -&gt; ["a_web"]
import rec02  -&gt; ["cname_www"]
import rec03  -&gt; ["a_ssh"]
import rec04  -&gt; ["mx_apex"]
import rec05  -&gt; ["txt_apex"]
skip   rec06  demo.lab.example: old demo record: ask its owner first
skip   rec07  _acme-challenge.lab.example: written by the certificate tool, not by us
exit code 0</div>
<p>Giá trị của từng bản ghi nằm trong <code>records.auto.tfvars.json</code> (Terraform tự nạp tệp có đuôi này). Đoạn đầu:</p>
<div class="out">{
  "records": {
    "a_web": {
      "type": "A",
      "name": "web.lab.example",
      "content": "203.0.113.10",
      "ttl": 1,
      "proxied": true
…</div>
<p>Tệp <code>imports.tf</code> sinh ra. ID có hai phần, giống định dạng của bản ghi DNS Cloudflare (<code>zone_id/dns_record_id</code>):</p>
<div class="out">import {
  to = terraform_data.record["a_web"]
  id = "zone-thu-01/rec01"
}

import {
  to = terraform_data.record["cname_www"]
  id = "zone-thu-01/rec02"
}
…</div>
<p><code>main.tf</code>. <code>terraform_data.record</code> đóng thế <code>cloudflare_dns_record</code>:</p>
<pre><code class="language-hcl">variable "records" {
  type = map(object({
    name     = string
    type     = string
    content  = string
    ttl      = number
    proxied  = bool
    priority = optional(number)
  }))
}

# Đóng thế cloudflare_dns_record: mỗi khoá của map là một bản.
resource "terraform_data" "record" {
  for_each = var.records
}</code></pre>
<p>Vì sao khối này không nhận <code>name</code>, <code>content</code>…? Vì <code>terraform_data</code> không đọc được giá trị từ đâu cả: gán gì vào nó, sau import cũng hiện thành <code>~</code>. Nên ở lab, Terraform lo phần <em>địa chỉ và ID</em> (chạy thật), còn phần <em>giá trị có khớp không</em> do <code>so-khop.mjs</code> mô phỏng. Chạy <code>terraform init</code>, rồi lưu plan ra tệp:</p>
<div class="out">…
  # terraform_data.record["a_ssh"] will be imported
    resource "terraform_data" "record" {
        id = "zone-thu-01/rec03"
…
Plan: 5 to import, 0 to add, 0 to change, 0 to destroy.</div>

<h3>Cổng chặn: pull request nhập chỉ được phép nhập</h3>
<p>Với 200 bản ghi, không ai đọc hết plan bằng mắt. <code>terraform show -json</code> đổi tệp plan thành JSON: mỗi tài nguyên có <code>actions</code>, và vật được nhập có thêm trường <code>importing</code>. <strong>no-op</strong> nghĩa là không làm gì với vật thật.</p>
<pre><code class="language-javascript">// Cổng chặn cho PR nhập: bản plan đã lưu chỉ được nhập, không được đổi gì.
// Cách gọi: terraform show -json import.tfplan &gt; plan.json &amp;&amp; node cong-import.mjs plan.json
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const problems = [];
const seen = new Map();
let imported = 0;

for (const rc of plan.resource_changes ?? []) {
  const actions = rc.change.actions.join('+');
  if (actions !== 'no-op' &amp;&amp; actions !== 'read') problems.push(&#96;&#36;{actions}: &#36;{rc.address}&#96;);
  const id = rc.change.importing?.id;
  if (!id) continue;
  imported += 1;
  const key = &#96;&#36;{rc.type} &#36;{id}&#96;;
  if (seen.has(key)) problems.push(&#96;same object twice: &#36;{id} -&gt; &#36;{seen.get(key)} and &#36;{rc.address}&#96;);
  seen.set(key, rc.address);
}

for (const p of problems) console.log(&#96;FAIL &#36;{p}&#96;);
console.log(&#96;&#36;{imported} to import, &#36;{problems.length} problem(s): &#36;{problems.length ? 'REJECTED' : 'OK to apply'}&#96;);
process.exitCode = problems.length ? 1 : 0;</code></pre>
<div class="out">$ terraform show -json import.tfplan &gt; plan.json
$ node cong-import.mjs plan.json
5 to import, 0 problem(s): OK to apply
exit code 0</div>
<p>Giờ phá thử. Sửa <code>imports.tf</code> để hai địa chỉ <code>a_web</code> và <code>a_ssh</code> cùng nhận <code>rec01</code> (lỗi chép dán rất thường):</p>
<div class="out">…
Plan: 5 to import, 0 to add, 0 to change, 0 to destroy.
$ terraform show -json bad.tfplan &gt; plan.json
$ node cong-import.mjs plan.json
FAIL same object twice: zone-thu-01/rec01 -&gt; terraform_data.record["a_ssh"] and terraform_data.record["a_web"]
5 to import, 1 problem(s): REJECTED
…</div>
<p>Terraform 1.5.7 vẫn ghi <code>5 to import, 0 to add, 0 to change, 0 to destroy</code>, trông hoàn hảo. Hai địa chỉ cùng quản một vật thì sau này sửa chỗ này đè chỗ kia, xoá chỗ này mất vật của chỗ kia. Tài liệu Terraform yêu cầu mỗi vật chỉ nhập vào <em>một</em> địa chỉ. (Provider thật có thể xử lý khác; đừng trông vào đó.)</p>
<p>Phá kiểu hai: quên khối import của <code>a_ssh</code>:</p>
<div class="out">…
  # terraform_data.record["a_ssh"] will be created
  + resource "terraform_data" "record" {
…
Plan: 4 to import, 1 to add, 0 to change, 0 to destroy.
$ terraform show -json bad.tfplan &gt; plan.json
$ node cong-import.mjs plan.json
FAIL create: terraform_data.record["a_ssh"]
4 to import, 1 problem(s): REJECTED
exit code 1</div>

<h3>Plan phải rỗng sau khi nhập</h3>
<p>Trả <code>imports.tf</code> về đúng. Trước khi apply, kiểm giá trị. <code>so-khop.mjs</code> mô phỏng phần mà provider thật làm trong lúc plan: đọc vật thật rồi so từng trường.</p>
<pre><code class="language-javascript">// Code có ghi đúng y những gì zone đang có? So từng trường.
import fs from 'node:fs';

const { records } = JSON.parse(fs.readFileSync('zone-that.json', 'utf8'));
const code = JSON.parse(fs.readFileSync('records.auto.tfvars.json', 'utf8')).records;
const imports = fs.readFileSync('imports.tf', 'utf8');
const ids = {};
for (const m of imports.matchAll(/&#92;["(.+?)"&#92;]&#92;n&#92;s+id = ".+?&#92;/(.+?)"/g)) ids[m[1]] = m[2];

console.log('MÔ PHỎNG / SIMULATION (not the real Cloudflare provider)');
let diffs = 0;
for (const [key, wanted] of Object.entries(code)) {
  const real = records.find((r) =&gt; r.id === ids[key]);
  if (!real) {
    console.log(&#96;+ &#36;{key}: no real record is bound to it, apply would CREATE one&#96;);
    diffs += 1;
    continue;
  }
  for (const f of ['name', 'type', 'content', 'ttl', 'proxied', 'priority']) {
    if (wanted[f] !== real[f]) {
      console.log(&#96;~ &#36;{key}.&#36;{f}: real &#36;{JSON.stringify(real[f])} -&gt; code &#36;{JSON.stringify(wanted[f])}&#96;);
      diffs += 1;
    }
  }
}
const outside = records.filter((r) =&gt; !Object.values(ids).includes(r.id));
console.log(&#96;differences: &#36;{diffs}&#96;);
console.log(&#96;not managed by this code: &#36;{outside.map((r) =&gt; r.id).join(', ')}&#96;);
process.exitCode = diffs ? 1 : 0;</code></pre>
<div class="out">$ node so-khop.mjs
MÔ PHỎNG / SIMULATION (not the real Cloudflare provider)
differences: 0
not managed by this code: rec06, rec07
exit code 0</div>
<p>Giả sử lúc viết code bạn "dọn cho gọn": đổi TTL của <code>ssh</code> thành <code>1</code> (tự động) và bỏ cặp ngoặc kép trong nội dung TXT:</p>
<div class="out">$ node so-khop.mjs
MÔ PHỎNG / SIMULATION (not the real Cloudflare provider)
~ a_ssh.ttl: real 300 -&gt; code 1
~ txt_apex.content: real "&#92;"v=spf1 mx -all&#92;"" -&gt; code "v=spf1 mx -all"
differences: 2
not managed by this code: rec06, rec07
exit code 1</div>
<p>Hai dòng <code>~</code> này là hai chỗ code đang <strong>sai</strong> so với zone. Khác biệt nhỏ xíu, nhưng với provider thật, khác biệt kiểu này có thể hiện thành dòng <code>~</code> trên tên miền đang chạy; đọc plan để xác nhận.</p>
<p>Sửa trong <code>records.auto.tfvars.json</code>: trả TTL của <code>a_ssh</code> về <code>300</code> và trả lại cặp ngoặc kép trong nội dung TXT. Chạy <code>node so-khop.mjs</code> tới khi thấy <code>differences: 0</code>:</p>
<div class="out">$ node so-khop.mjs
MÔ PHỎNG / SIMULATION (not the real Cloudflare provider)
differences: 0
not managed by this code: rec06, rec07
exit code 0</div>
<p>Chỉ lúc đó mới apply, và apply <strong>đúng tệp plan đã kiểm</strong>, không plan lại ngầm:</p>
<div class="out">$ terraform apply import.tfplan
terraform_data.record["mx_apex"]: Importing... [id=zone-thu-01/rec04]
terraform_data.record["mx_apex"]: Import complete [id=zone-thu-01/rec04]
terraform_data.record["txt_apex"]: Importing... [id=zone-thu-01/rec05]
terraform_data.record["txt_apex"]: Import complete [id=zone-thu-01/rec05]
terraform_data.record["cname_www"]: Importing... [id=zone-thu-01/rec02]
terraform_data.record["cname_www"]: Import complete [id=zone-thu-01/rec02]
terraform_data.record["a_ssh"]: Importing... [id=zone-thu-01/rec03]
terraform_data.record["a_ssh"]: Import complete [id=zone-thu-01/rec03]
…
Apply complete! Resources: 5 imported, 0 added, 0 changed, 0 destroyed.
$ terraform state list
terraform_data.record["a_ssh"]
terraform_data.record["a_web"]
terraform_data.record["cname_www"]
terraform_data.record["mx_apex"]
terraform_data.record["txt_apex"]
$ terraform state show 'terraform_data.record["a_web"]'
# terraform_data.record["a_web"]:
resource "terraform_data" "record" {
    id = "zone-thu-01/rec01"
}</div>
<p>Nhập xong, khối <code>import</code> đã hết việc. Xoá nó, rồi chứng minh:</p>
<div class="out">$ rm imports.tf
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
$ terraform plan -detailed-exitcode
exit code 0</div>
<p>Vì sao nên xoá? ID trong khối đó là của <em>một</em> vật cụ thể. Nếu cùng bộ code được dùng cho môi trường khác có state rỗng, khối còn sót sẽ nhập đúng vật đó vào sổ thứ hai.</p>
<p>Chuyện thật cùng kiểu suy nghĩ: trên cuongthai.com ngày 18/08/2026, ảnh backend build xanh, đẩy xanh, tráo xanh rồi khởi động lại vô tận, API chết 502 khoảng bảy phút. "Chạy xong không báo lỗi" không phải bằng chứng. Với import, <code>Import complete</code> cũng vậy: bằng chứng là lượt plan sau đó ra <code>No changes</code>.</p>
<p>Còn điều quan trọng nhất: từ giờ Terraform <strong>sở hữu</strong> năm vật này, kể cả quyền xoá. Bỏ khoá <code>a_ssh</code> khỏi tệp giá trị:</p>
<div class="out">…
  # terraform_data.record["a_ssh"] will be destroyed
  # (because key ["a_ssh"] is not in for_each map)
  - resource "terraform_data" "record" {
      - id = "zone-thu-01/rec03" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>
<div class="callout danger"><p>Trước khi nhập, xoá một dòng code không ảnh hưởng gì. Sau khi nhập, xoá một dòng code là xoá bản ghi thật. Hai bản ghi bị bỏ qua (<code>rec06</code>, <code>rec07</code>) thì ngược lại: Terraform không thấy chúng và không đụng tới.</p></div>

<h3>Những gì sinh cấu hình không làm được</h3>
<p>Sinh nháp không hỗ trợ địa chỉ có khoá <code>for_each</code>/<code>count</code>:</p>
<div class="out">…
Error: Config generation for count and for_each resources not supported.

Your configuration contains an import block with a "to" address of terraform_data.web["a"]. This resource instance does not exist in configuration.
…</div>
<p>Ở 1.5.7, <code>id</code> cũng không nhận biến:</p>
<div class="out">…
Error: Variables not allowed

  on import.tf line 9, in import:
   9:   id = var.record_id

Variables may not be used here.
…</div>
<table><thead><tr><th>Điều bạn muốn</th><th>Phiên bản / cách làm</th></tr></thead><tbody>
<tr><td>Khối <code>import</code>, <code>-generate-config-out</code> (thử nghiệm)</td><td>Terraform 1.5</td></tr>
<tr><td><code>id</code> là biểu thức (biến, thuộc tính), miễn biết được lúc plan</td><td>Từ 1.6 (CHANGELOG 1.6.0); máy soạn 1.5.7 không có</td></tr>
<tr><td><code>for_each</code> ngay trong khối <code>import</code></td><td>Từ 1.7 (CHANGELOG 1.7.0); ở 1.5 phải sinh từng khối như trên</td></tr>
<tr><td>Khối <code>import</code> đặt trong module con</td><td>Không được ở 1.5.7: chỉ đặt ở module gốc. <code>to</code> trỏ <em>vào</em> module thì được</td></tr>
<tr><td>Sinh nháp cho resource nằm trong module</td><td>Không được ở 1.5.7: tự viết khối trong module trước</td></tr>
</tbody></table>
<p>Với Terraform 1.7+, năm khối ở trên gom được thành một (đoạn này không chạy trong bài, cần Terraform ≥ 1.7):</p>
<pre><code class="language-hcl">locals {
  record_ids = {
    a_web     = "zone-thu-01/rec01"
    cname_www = "zone-thu-01/rec02"
  }
}

import {
  for_each = local.record_ids
  to       = terraform_data.record[each.key]
  id       = each.value
}</code></pre>

<h3>Zone Cloudflare thật</h3>
<p>Mỗi loại tài nguyên có định dạng ID riêng, ghi ở mục <em>Import</em> cuối trang tài liệu của nó. Theo tài liệu provider Cloudflare 5.30.0:</p>
<table><thead><tr><th>Tài nguyên</th><th>ID import</th></tr></thead><tbody>
<tr><td><code>cloudflare_zone</code></td><td><code>&lt;zone_id&gt;</code></td></tr>
<tr><td><code>cloudflare_dns_record</code></td><td><code>&lt;zone_id&gt;/&lt;dns_record_id&gt;</code></td></tr>
<tr><td><code>cloudflare_r2_bucket</code></td><td><code>&lt;account_id&gt;/&lt;bucket_name&gt;/&lt;jurisdiction&gt;</code> (vùng pháp lý, thường là <code>default</code>)</td></tr>
<tr><td><code>cloudflare_ruleset</code> (luật WAF…)</td><td><code>zones/&lt;zone_id&gt;/&lt;ruleset_id&gt;</code> hoặc <code>accounts/…</code></td></tr>
<tr><td><code>cloudflare_r2_bucket_cors</code></td><td><strong>Chưa hỗ trợ import</strong></td></tr>
</tbody></table>
<p>Dòng cuối quan trọng: không phải vật nào cũng nhập được. Gặp trường hợp này, chép luật CORS đang có ra trước, thử trên bucket thử, và đừng cho rằng plan "tạo mới" là vô hại.</p>
<p><strong>Zone thì có nên nhập không?</strong> Thường là không: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">bài 2.5</a> chỉ đọc zone bằng data source và quản bản ghi. Chỉ nhập <code>cloudflare_zone</code> khi bạn thật sự muốn code quản bản thân zone, ở một state riêng.</p>
<p>Tạo <code>~/iac-lab/import61/cloud</code> gồm <code>versions.tf</code> và <code>dns.tf</code>:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN</code></pre>
<pre><code class="language-hcl">variable "zone_id" {
  type = string
}

variable "records" {
  type = map(object({
    name     = string
    type     = string
    content  = string
    ttl      = number
    proxied  = bool
    priority = optional(number)
  }))
}

resource "cloudflare_dns_record" "site" {
  for_each = var.records

  zone_id  = var.zone_id
  name     = each.value.name
  type     = each.value.type
  content  = each.value.content
  ttl      = each.value.ttl
  proxied  = each.value.proxied
  priority = each.value.priority

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>Zone và bucket để ở thư mục riêng <code>cloud/data</code> (cùng <code>versions.tf</code>), vì chúng dùng cách sinh nháp:</p>
<pre><code class="language-hcl"># Thay chỗ trong ngoặc nhọn bằng ID thật của tài khoản THỬ.
import {
  to = cloudflare_zone.lab
  id = "&lt;zone_id&gt;"
}

import {
  to = cloudflare_r2_bucket.uploads
  id = "&lt;account_id&gt;/&lt;bucket_name&gt;/default"
}</code></pre>
<p>Để đổi câu trả lời của API thật về đúng dạng mà <code>sinh-import.mjs</code> đọc, dùng bộ lọc <code>zone/doi-dang.jq</code>:</p>
<pre><code class="language-text"># Vào: câu trả lời của API. Ra: dạng kiểm kê mà sinh-import.mjs đọc.
{
  zone: { id: $zone_id, name: $zone_name },
  records: [ .result[]
    | { id, type, name, content, ttl, proxied, priority }
    | with_entries(select(.value != null)) ]
}</code></pre>
<p>Máy soạn thử bộ lọc này với một câu trả lời tự dựng có cùng tên trường (không phải API thật):</p>
<div class="out">zone lab.example, 7 records, same as zone.json: true</div>
<p>Trên <strong>zone thử</strong> của bạn, token chỉ cần quyền <em>đọc</em> (Zone Read, DNS Read; R2 cho phần bucket). Token không có quyền ghi thì dù plan lỡ có <code>~</code>, API cũng từ chối sửa. Sửa danh sách <code>SKIP</code> theo ID thật trước khi chạy.</p>
<p>API trả danh sách theo trang, nên một lệnh <code>curl</code> chỉ lấy được một trang. Kiểm kê thiếu thì cổng vẫn báo OK, vì cổng chỉ thấy những gì có trong bản kiểm kê. Lưu script này thành <code>~/iac-lab/import61/zone/lay-trang.sh</code>: nó đọc <code>page=1</code> tới <code>result_info.total_pages</code>, gộp mọi <code>.result</code> bằng <code>jq -s</code>, và dừng nếu một trang lỗi hoặc số bản ghi không bằng <code>total_count</code>:</p>
<pre><code class="language-bash"># Đọc HẾT mọi trang danh sách bản ghi DNS rồi gộp vào response.json.
set -euo pipefail
rm -f response.json
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
page=1
total=1
while [ "$page" -le "$total" ]; do
  file="$dir/$(printf '%04d' "$page").json"
  curl -sS --fail -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" &#92;
    "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/dns_records?per_page=100&amp;page=$page" &gt; "$file"
  jq -e '.success' "$file" &gt; /dev/null
  total=$(jq -e '.result_info.total_pages' "$file")
  echo "page $page/$total"
  page=$((page + 1))
done
jq -s '{success: true, result: (map(.result) | add), result_info: {total_count: .[0].result_info.total_count}}' &#92;
  "$dir"/*.json &gt; "$dir/all"
jq -e '(.result | length) == .result_info.total_count' "$dir/all" &gt; /dev/null ||
  { echo "STOP: incomplete inventory" &gt;&amp;2; exit 1; }
cp "$dir/all" response.json
echo "records: $(jq '.result | length' response.json)"</code></pre>
<p>Máy soạn thử script với một API giả 7 bản ghi, 3 trang (chỉ thay địa chỉ API), gồm cả trường hợp trang 2 lỗi và trường hợp thiếu bản ghi:</p>
<div class="out">SIMULATION: fake paged API on 127.0.0.1
--- ok
page 1/3
page 2/3
page 3/3
records: 7
exit code 0, response.json exists: true
--- fail-page-2
page 1/3
curl: (22) The requested URL returned error: 500
exit code 22, response.json exists: false
--- short
page 1/3
page 2/3
page 3/3
STOP: incomplete inventory
exit code 1, response.json exists: false
…</div>
<p>Rồi chạy lần lượt. Script phải in dòng <code>records: N</code> thì mới chạy các lệnh sau:</p>
<pre><code class="language-bash">cd ~/iac-lab/import61/cloud
read -rs CLOUDFLARE_API_TOKEN && export CLOUDFLARE_API_TOKEN   <span class="tok-comment"># dán token chỉ đọc, Enter</span>
export ZONE_ID="id-zone-thu" ZONE_NAME="ten-mien-thu" TF_VAR_zone_id="id-zone-thu"
bash ../zone/lay-trang.sh                        <span class="tok-comment"># mọi trang → response.json</span>
jq --arg zone_id "$ZONE_ID" --arg zone_name "$ZONE_NAME" -f ../zone/doi-dang.jq response.json > zone-that.json
node ../zone/sinh-import.mjs
cp imports.cloud.tf.txt imports.tf               <span class="tok-comment"># khối import trỏ vào cloudflare_dns_record</span>
terraform init
terraform plan -out=import.tfplan
terraform show -json import.tfplan > plan.json
node ../zone/cong-import.mjs plan.json

cd data                                          <span class="tok-comment"># điền ID vào other.tf trước</span>
terraform init
terraform plan -generate-config-out=generated.tf</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider Cloudflare và không có tài khoản thử; các tệp <code>.tf</code> mới qua <code>terraform fmt -check</code>) — trên máy bạn, cần thấy:</strong> script in từng dòng <code>page i/n</code> rồi <code>records: N</code>; plan có dòng tổng toàn "to import"; nếu có <code>~</code>, đọc đúng trường bị khác rồi sửa <code>records.auto.tfvars.json</code> (nên soát trước: TTL, ngoặc kép của TXT, tên bản ghi). Hai bản ghi cùng loại cùng tên thì script dừng và báo trùng khoá: thêm hậu tố cho khoá. Bản ghi có trường <code>data</code> riêng (SRV, CAA) không vừa bộ sinh đơn giản này: cho vào <code>SKIP</code> và viết tay. Ở <code>data/</code>, <code>generated.tf</code> có thể cần dọn trước khi plan chạy được. <strong>Đạt khi:</strong> cổng in <code>OK to apply</code>, và sau <code>terraform apply import.tfplan</code> (đổi sang token ghi chỉ khi thật sự cần) lượt <code>plan</code> tiếp theo báo <code>No changes</code>.</p></div>

<h3>cf-terraforming: công cụ sinh sẵn của Cloudflare</h3>
<p><strong>cf-terraforming</strong> là công cụ dòng lệnh do Cloudflare phát hành: đọc tài khoản của bạn, in ra HCL (ngôn ngữ cấu hình của Terraform) và khối import. Nó làm hộ đúng hai việc mà <code>sinh-import.mjs</code> làm. Trang phát hành ghi bản mới nhất là v0.31.0 (đọc ngày 08/12/2026). README yêu cầu một thư mục đã <code>terraform init</code> với provider Cloudflare:</p>
<pre><code class="language-bash">brew tap cloudflare/cloudflare
brew install cloudflare/cloudflare/cf-terraforming
cd ~/iac-lab/import61/cf-tf          <span class="tok-comment"># thư mục có versions.tf, đã terraform init</span>
cf-terraforming generate --resource-type "cloudflare_dns_record" --zone "$ZONE_ID" &#92;
  --terraform-binary-path "$(command -v terraform)" > dns.tf
cf-terraforming import --resource-type "cloudflare_dns_record" --zone "$ZONE_ID" &#92;
  --terraform-binary-path "$(command -v terraform)" --modern-import-block > imports.tf
terraform plan</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cf-terraforming) — trên máy bạn, cần thấy:</strong> <code>dns.tf</code> chứa các khối resource, <code>imports.tf</code> chứa các khối <code>import</code> (<code>--modern-import-block</code> cần Terraform 1.5+). Mở hai tệp ra đọc: địa chỉ trong <code>to</code> phải khớp tên khối resource, và tên máy đặt thường cần đổi cho dễ đọc. README cũng ghi công cụ không dành cho CI. <strong>Đạt khi:</strong> plan ra "N to import, 0 to add, 0 to change, 0 to destroy" với N đúng bằng số bản ghi bạn định nhập.</p></div>
<table><thead><tr><th>Cách</th><th>Hợp khi</th><th>Phải tự lo</th></tr></thead><tbody>
<tr><td>Viết tay + khối import</td><td>Vài vật, muốn code đẹp ngay</td><td>Tra ID, gõ đúng từng giá trị</td></tr>
<tr><td><code>-generate-config-out</code></td><td>Một vật lạ, nhiều thuộc tính</td><td>Dọn nháp; không dùng được cho <code>for_each</code></td></tr>
<tr><td>cf-terraforming</td><td>Rất nhiều bản ghi, luật trên Cloudflare</td><td>Đổi tên, gom thành <code>for_each</code>, lọc vật không nên quản</td></tr>
<tr><td>Script tự viết</td><td>Cần quy tắc đặt khoá và bỏ qua riêng</td><td>Phân trang, kiểu bản ghi đặc biệt</td></tr>
</tbody></table>

<h3>Góc kẻ xấu: bản kiểm kê và code nhập nói ra nhiều hơn bạn nghĩ</h3>
<ul>
<li><strong>Lộ địa chỉ máy gốc.</strong> Bản ghi bật proxy giấu IP thật của máy chủ sau Cloudflare. Nhưng <code>zone-that.json</code>, <code>records.auto.tfvars.json</code>, <code>response.json</code> ghi thẳng IP đó. Đẩy lên repo công khai là kẻ tấn công có thể gọi thẳng vào máy, đi vòng qua lớp lọc. Phòng: repo hạ tầng để riêng tư; trong các tệp của bài này chỉ đưa <code>response.json</code>, <code>zone-that.json</code>, <code>plan.json</code>, <code>*.tfplan</code> vào <code>.gitignore</code> (state vẫn không commit như đã học ở chương 4). <code>records.auto.tfvars.json</code> <strong>phải commit</strong>, trong repo riêng tư: nó là đầu vào của cấu hình (<code>for_each = var.records</code>), thiếu nó thì CI hoặc máy khác không có biến <code>records</code> và không plan được. Thêm nữa, tường lửa máy gốc chỉ nhận lưu lượng web từ dải IP Cloudflare.</li>
<li><strong>Bí mật trong state.</strong> Import kéo thuộc tính của vật vào state, có thể gồm giá trị nhạy cảm dạng rõ (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>). Đọc <code>generated.tf</code> trước khi commit.</li>
<li><strong>PR "chỉ import" cài cắm.</strong> Một khối import trỏ vào vật của đội khác, PR sau bỏ khối resource đi là vật đó bị xoá. <code>prevent_destroy</code> không chặn được trường hợp này, vì nó mất theo khối bị xoá. Người review kiểm từng ID có đúng là vật của mình không.</li>
<li><strong>Bản ghi treo.</strong> Kiểm kê là dịp tìm bản ghi trỏ tới dịch vụ đã bỏ (như <code>demo</code> trong lab). Đừng nhập cho có; hỏi chủ rồi xoá.</li>
</ul>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nhập nhầm vật?</strong> Đừng xoá khối <code>resource</code> rồi apply, vì như thế là xoá vật thật. Chạy <code>terraform state rm &lt;địa chỉ&gt;</code>, rồi <strong>trước khi plan lại</strong> hãy sửa ID trong khối <code>import</code>, hoặc bỏ khối <code>import</code> (và khối <code>resource</code> nếu không quản nữa). Bỏ sót bước này: còn cả hai khối thì plan nhập lại đúng vật nhầm; còn <code>resource</code> mà không có <code>import</code> thì plan tạo vật mới. Với <code>for_each</code>, "bỏ" nghĩa là bỏ khoá đó khỏi map, không xoá cả khối.
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">state rm</span><span class="lz-d">Gạch dòng sai khỏi sổ. Vật thật còn nguyên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sửa code</span><span class="lz-d">Sửa ID, hoặc bỏ <code>import</code> (và <code>resource</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Plan</span><span class="lz-d">Đọc: không còn vật nhầm, không có <code>+</code> hay <code>-</code> ngoài ý muốn.</span></div>
</div>
Cách đi qua PR (Terraform 1.7+): khối <code>removed</code> với <code>lifecycle { destroy = false }</code>, đồng thời xoá khối <code>resource</code> và <code>import</code> tương ứng. Thiếu <code>destroy = false</code> (hoặc đặt <code>true</code>) là vật thật bị xoá. <code>from</code> không nhận khoá như <code>["a_ssh"]</code>, nên muốn gỡ riêng một khoá thì dùng <code>state rm</code>. Xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</li>
<li><strong>Có người sửa dashboard giữa lúc plan và apply?</strong> Plan đã lưu không biết điều đó. Hẹn cả đội không chạm trong lúc nhập, và plan lại ngay sau apply. Phát hiện lệch lâu dài là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>.</li>
<li><strong>Apply nhập dở dang bị lỗi?</strong> Chạy <code>terraform state list</code> xem vật nào đã vào sổ, sửa lỗi rồi plan lại. Địa chỉ đã vào sổ thì khối import của nó không làm gì (thấy ở trên).</li>
<li><strong>300 vật một lúc?</strong> Chia theo tầng và theo PR nhỏ (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">bài 5.4</a>). Nhập loại ít rủi ro trước.</li>
</ul>

<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com đi Cloudflare (DNS + proxy) → nginx → Docker Compose trên một VPS, ảnh và video trên R2. Những thứ này đã tồn tại, nên nếu đưa vào Terraform thì con đường là import, không phải apply từ số 0. Với một người vận hành và ít thay đổi DNS, để nguyên trên dashboard kèm một bản kiểm kê xuất định kỳ (script <code>lay-trang.sh</code> ở trên) là đủ. Đáng nhập khi: có người thứ hai cùng sửa, cần môi trường staging giống thật, hoặc phải dựng lại sau sự cố mà không nhớ đã đặt gì. Import không chép được tệp trong bucket hay nội dung nginx: nó chỉ quản "cái vỏ" tài nguyên, dữ liệu vẫn cần sao lưu riêng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Dự án outsourcing hay nhận lại hạ tầng khách dựng tay. Việc đầu tiên là kiểm kê và thống nhất bằng văn bản: nhập gì, bỏ qua gì, ai chủ.</li>
<li>Một PR nhập chỉ nhập. Muốn đổi giá trị thì PR sau. Bản plan đính kèm PR, người review xem dòng tổng và từng ID.</li>
<li>Sao lưu state (<code>terraform state pull</code>) trước, apply từ CI có người duyệt, đúng tệp plan đã duyệt. Cùng bài học với ngày 23/09/2026 ở cuongthai.com: chốt đúng thứ đã kiểm (khi đó là mã commit), đừng lấy "bản hiện tại lúc chạy".</li>
<li>Có "giờ đóng băng": trong lúc nhập không ai sửa tay trên console.</li>
<li>Intern tuần đầu hay được giao: lập bảng kiểm kê ID, viết khối import cho một nhóm nhỏ, đưa plan về "0 change".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) Công ty có sẵn một bucket tạo tay. Bạn viết resource rồi apply luôn được không?</strong> Mẫu: không, Terraform không thấy nó trong state nên định tạo mới, API có thể từ chối vì trùng tên hoặc sinh bản thứ hai. Phải import trước. <em>Đào sâu:</em> vì sao Terraform không tự tìm theo tên? Vì nó nhận diện vật bằng ID ghi trong state, không đoán. <em>Lỗi hay gặp:</em> nói "import sẽ tạo lại bucket".</p>
<p><strong>2. (Fresher) Khối import khác lệnh terraform import chỗ nào?</strong> Mẫu: khối import nằm trong code, xem trước được trong plan, qua review, nhập nhiều vật một lượt; lệnh ghi state ngay. <em>Đào sâu:</em> vì sao xem trước quan trọng? Vì cùng lượt apply có thể kèm sửa hoặc thay mới vật vừa nhập. <em>Lỗi hay gặp:</em> nghĩ lệnh cũ tự viết code.</p>
<p><strong>3. (1–2 năm) Plan sau khi thêm khối import báo "1 to import, 1 to add, 1 to destroy". Làm gì?</strong> Mẫu: không apply; tìm thuộc tính khiến thay mới, sửa code khớp vật thật tới khi còn mỗi import; bật <code>prevent_destroy</code> cho vật chứa dữ liệu (nhớ giới hạn: xoá cả khối <code>resource</code> thì chốt mất theo; muốn thôi quản mà giữ vật thì dùng <code>state rm</code> hoặc <code>removed</code> với <code>destroy = false</code>). <em>Đào sâu:</em> vì sao không dùng <code>ignore_changes</code> cho nhanh? Vì code sẽ sai âm thầm và sai thật khi dựng lại. <em>Lỗi hay gặp:</em> apply "để Terraform đồng bộ".</p>
<p><strong>4. (3+ năm) Đưa một hệ thống hàng trăm tài nguyên đang chạy production vào Terraform thế nào?</strong> Mẫu: kiểm kê, phân tầng và chia state, thứ tự theo rủi ro, tự động sinh khối import, cổng đọc plan JSON chỉ cho no-op, đóng băng sửa tay, kiểm drift sau đó. <em>Đào sâu:</em> vì sao không một state cho nhanh? Phạm vi hư hại lớn, plan chậm, khó phân quyền. <em>Lỗi hay gặp:</em> không có kế hoạch quay lui khi nhập nhầm.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>import61/zone</code>, làm lại từ sổ trắng (chỉ ở lab này mới được xoá state): <code>rm -f terraform.tfstate*</code>. Rồi <code>node kiem-ke.mjs</code>, <code>node sinh-import.mjs</code>, <code>terraform init</code>, <code>terraform apply</code> (đọc plan rồi gõ <code>yes</code>), sau đó <code>rm imports.tf</code>.</li>
<li>"Chủ bản ghi demo bảo giữ lại": xoá dòng <code>rec06</code> khỏi <code>SKIP</code>, chạy lại <code>node sinh-import.mjs</code>.</li>
<li>Chạy <code>terraform plan -out=import.tfplan</code>, rồi <code>terraform show -json import.tfplan &gt; plan.json</code> và <code>node cong-import.mjs plan.json</code>.</li>
<li>Sửa <code>ttl</code> của <code>a_ssh</code> trong <code>records.auto.tfvars.json</code>, chạy <code>node so-khop.mjs</code>, đọc dòng <code>~</code>, rồi sửa lại.</li>
</ol><p><strong>Đạt khi:</strong> bước 3 cho đúng ba dòng sau (trong số output), và bước 4 sau khi sửa lại in <code>differences: 0</code>.</p></div>
<div class="out">  # terraform_data.record["cname_demo"] will be imported
Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.
1 to import, 0 problem(s): OK to apply</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Import (nhập vào quản lý)</span><span class="v">Thêm một vật đã có vào state, không tạo lại nó.</span></div>
<div class="kv"><span class="k">Import block (khối import)</span><span class="v">Khối trong code gồm <code>to</code> và <code>id</code>, được thực hiện qua plan/apply.</span></div>
<div class="kv"><span class="k">Import ID (mã nhập)</span><span class="v">Chuỗi provider dùng để tìm vật; mỗi loại một định dạng.</span></div>
<div class="kv"><span class="k">Generated config (cấu hình sinh ra)</span><span class="v">Bản nháp HCL từ <code>-generate-config-out</code>, phải đọc và dọn.</span></div>
<div class="kv"><span class="k">Inventory (bản kiểm kê)</span><span class="v">Danh sách vật đang có, ID của chúng, và vật nào bỏ qua.</span></div>
<div class="kv"><span class="k">no-op (không làm gì)</span><span class="v">Trong plan JSON: vật thật không bị đụng tới.</span></div>
<div class="kv"><span class="k">Pagination (phân trang)</span><span class="v">API trả danh sách thành nhiều trang; phải đọc hết.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Import là ghi sổ cho vật đã có; code phải được viết (hoặc sinh) cho khớp vật đó.</li>
<li>Khối <code>import</code> xem trước được và qua review; lệnh <code>terraform import</code> ghi state ngay.</li>
<li>Plan nhập đạt là "N to import, 0, 0, 0"; thấy <code>~</code>, <code>-/+</code> hay <code>+</code> thì sửa code, chưa apply.</li>
<li>Sau apply, plan phải ra <code>No changes</code>; từ lúc đó xoá code là xoá vật thật.</li>
<li>Sinh nháp còn thử nghiệm và không hỗ trợ <code>for_each</code>; nhiều vật thì dùng bộ sinh khối import hoặc cf-terraforming.</li>
<li>Không phải vật nào cũng nhập được (CORS của R2 ở provider 5.30.0); kiểm mục Import trong tài liệu trước.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Import</span><span class="lc-sub">Trang gốc về khối import và các đối số của nó.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import/generating-configuration" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Terraform — Generating configuration</span><span class="lc-sub">Cờ -generate-config-out và giới hạn của bản nháp.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Provider Cloudflare</span><span class="lc-sub">Mỗi trang resource có mục Import ghi định dạng ID.</span></span>
</a>
<a class="link-card" href="https://github.com/cloudflare/cf-terraforming" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">cloudflare/cf-terraforming</span><span class="lc-sub">README: cài đặt, cờ lệnh, danh sách loại tài nguyên hỗ trợ.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.2 — Detecting and handling drift|||6.2 — Phát hiện và xử lý drift",
      slug: "iac-6-2-drift",
      type: "LESSON",
      isFreePreview: true,
      description: "Tách drift khỏi thay đổi đang chờ, hiểu plan -refresh-only bỏ sót gì, chọn sửa code hay ép thực tế theo code, và dựng lượt kiểm drift hằng đêm trong CI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · Drift</span>
<h2>Drift is handled only when a person decides which side is right: the code or reality</h2>
<p class="lead">Someone just edited a DNS record by hand to put out a fire. Does Terraform know, which command tells you, and what will the next apply do to that fix? After this lesson you can separate drift from pending changes, choose the right direction, and build a nightly drift check that does not report a false "clean".</p>
<p>You need: the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform 1.5 or newer, Node 22+, bash/zsh (WSL2 on Windows). The hands-on parts need no network and no account (only the measured example with the <code>local</code> provider needs network to download it). Terraform output here comes from version 1.5.7 (an old release) on the authoring machine, macOS arm64; newer versions may print a few lines differently, and IDs and line order change from run to run.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: <code>plan -refresh-only</code> shows changes made outside Terraform, then you either revert them or write them into the code; <code>-detailed-exitcode</code> returns 2 when there are changes. This lesson goes further: what those two commands do <em>not</em> see, the trap of writing reality into the state, and a complete scheduled check.</p></div>

<h3>Someone repainted the wall: three versions of one truth</h3>
<p><strong>Drift</strong> is when a real object is changed without going through Terraform. Think of someone repainting a wall without telling anyone. The drawing still says white, the house register still says white, the wall is blue.</p>
<p>To say what is out of line, you have to look at all three versions:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Code (.tf)</span><span class="lz-v">What you WANT. Changed through a pull request (PR).</span></div>
<div class="lz-layer"><span class="lz-k">State (register)</span><span class="lz-v">What Terraform REMEMBERS from the last apply.</span></div>
<div class="lz-layer"><span class="lz-k">Real object</span><span class="lz-v">What EXISTS out there: DNS record, bucket, server.</span></div>
</div>
<p>Those three versions give different situations. Name them correctly and you handle them correctly:</p>
<table><thead><tr><th>Situation</th><th>Example</th><th>Is it drift?</th></tr></thead><tbody>
<tr><td>Real object differs from state</td><td>Proxy switched on/off in the dashboard</td><td>Yes</td></tr>
<tr><td>An object in state has disappeared</td><td>Someone deleted a record by hand</td><td>Yes</td></tr>
<tr><td>Code differs from state, reality equals state</td><td>PR merged but not applied</td><td>No: a pending change</td></tr>
<tr><td>A new object made by someone else, not in state</td><td>A test record added by hand</td><td>Reality is off, but Terraform <strong>cannot see it</strong> (unmanaged)</td></tr>
</tbody></table>

<h3>Where drift comes from</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hand edits in the dashboard</div><div class="lz-nsub">The most common source when a team is new to IaC: "just one field".</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Incident fixes</div><div class="lz-nsub">Change an IP, turn off the proxy to debug, then forget to bring it back into code.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Other machines writing too</div><div class="lz-nsub">A certificate tool, an autoscaler, an old script, or a second Terraform state managing the same object.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">An attacker</div><div class="lz-nsub">Whoever holds a token (the secret string that gives API access) adds or changes records.</div></div></div>
</div>
<p>One easy mistake: a plan that was clean yesterday and shows changes today, with unchanged code, does not prove someone edited by hand. A different provider version (the plugin that talks to the vendor) can cause it too; see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">lesson 6.3</a>.</p>

<h3>Try it 1: -refresh-only does not see the code you just edited</h3>
<p><strong>Refresh</strong> is the step where Terraform asks the vendor what each object in the register looks like now. A normal <code>plan</code> refreshes and then compares with the code. <code>plan -refresh-only</code> only plans <em>updates to the register</em> (and root outputs) to match reality; it proposes no infrastructure change.</p>
<p>Create the folder <code>~/iac-lab/drift62</code>. Every file of the hands-on part is saved in this one folder: the three below, and later <code>thuc-te.json</code>, <code>drift.mjs</code>, <code>phan-loai.mjs</code>, <code>kiem-drift.sh</code>. The file name is given right above each code block.</p>
<p>File <code>main.tf</code> (<code>terraform_data</code> stands in for DNS records):</p>
<pre><code class="language-hcl"># Stands in for DNS records: the key is the record name.
variable "records" {
  type = map(object({
    content = string
    ttl     = number
    proxied = bool
  }))
  default = {
    web = { content = "203.0.113.10", ttl = 1, proxied = true }
    api = { content = "203.0.113.10", ttl = 1, proxied = true }
    www = { content = "203.0.113.10", ttl = 1, proxied = true }
    cdn = { content = "203.0.113.20", ttl = 300, proxied = false }
  }
}

resource "terraform_data" "record" {
  for_each = var.records
  input    = each.value
}</code></pre>
<p>File <code>check.tf</code> (explained in the check block section):</p>
<pre><code class="language-hcl"># may-chu.json holds a fact collected from the server (here: written by hand).
check "ssh_root_login" {
  assert {
    condition     = jsondecode(file("&#36;{path.module}/may-chu.json")).permitrootlogin == "no"
    error_message = "The server allows root login over SSH; the baseline says no."
  }
}</code></pre>
<p>File <code>may-chu.json</code>:</p>
<pre><code class="language-json">{ "permitrootlogin": "no" }</code></pre>
<p>Run <code>terraform init</code>, <code>terraform apply -auto-approve</code>, then check:</p>
<div class="out">…
No changes. Your infrastructure still matches the configuration.

Terraform has checked that the real remote objects still match the result of
your most recent changes, and found no differences.
exit code 0</div>
<p>Now change the <code>ttl</code> of <code>cdn</code> in <code>main.tf</code> from 300 to 600 and <strong>do not apply</strong>. TTL (time to live) is how many seconds a DNS answer is kept in cache. Run the two kinds of plan back to back:</p>
<div class="out">$ terraform plan -refresh-only -detailed-exitcode -no-color
…
No changes. Your infrastructure still matches the configuration.

Terraform has checked that the real remote objects still match the result of
your most recent changes, and found no differences.
exit code 0
$ terraform plan -detailed-exitcode -no-color
…
  # terraform_data.record["cdn"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "90919c46-1fd2-5b09-4156-325577b9b374"
      ~ input  = {
          ~ ttl     = 300 -&gt; 600
            # (2 unchanged attributes hidden)
        }
      ~ output = {
          - content = "203.0.113.20"
…
Plan: 0 to add, 1 to change, 0 to destroy.
exit code 2</div>
<p>Same folder, one command returns <strong>0</strong>, the other <strong>2</strong>. Exit codes (the number a program returns) of <code>-detailed-exitcode</code>: 0 no changes, 1 error, 2 changes present. <code>-refresh-only</code> returns 0 because it never asks "what does the code want".</p>
<table><thead><tr><th>Command</th><th>Question it answers</th><th>What it misses</th></tr></thead><tbody>
<tr><td><code>plan</code></td><td>What would apply do now?</td><td>Mixes drift with pending changes. Since 1.2, the "changes outside" note only lists those related to what the plan proposes.</td></tr>
<tr><td><code>plan -refresh-only</code></td><td>Where does reality differ from the register?</td><td>Unapplied code changes; objects not in the register.</td></tr>
<tr><td><code>plan -refresh=false</code></td><td>Where does the code differ from the register?</td><td>All drift, because reality is not read. Do not use it to check drift.</td></tr>
</tbody></table>
<p>The old <code>terraform refresh</code> command is deprecated. According to the docs it is effectively <code>apply -refresh-only -auto-approve</code>: it writes to the register without letting you look first.</p>

<h3>Try it 2: simulate a day when someone clicks around</h3>
<p><code>terraform_data</code> has no real object behind it, so Terraform cannot detect drift on it. This part is a <strong>simulation</strong>: <code>thuc-te.json</code> ("reality") plays the dashboard and <code>drift.mjs</code> compares the three versions. It reads the <em>real</em> code and state exported by Terraform. It keeps the rule "read the real object, record the difference, then compare with code" from the <a href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">terraform plan documentation</a>. It leaves out: identifying objects by ID (here they are matched by name), server-computed values, and <code>-/+</code> replacement.</p>
<p>File <code>thuc-te.json</code>:</p>
<pre><code class="language-json">{
  "web": { "content": "198.51.100.7", "ttl": 1, "proxied": true },
  "api": { "content": "203.0.113.10", "ttl": 1, "proxied": false },
  "cdn": { "content": "203.0.113.20", "ttl": 300, "proxied": false },
  "test": { "content": "192.0.2.66", "ttl": 1, "proxied": false }
}</code></pre>
<p>Compared with the code: <code>web</code> points to another address, <code>api</code> has the proxy off, <code>www</code> is deleted, and there is an extra <code>test</code>.</p>
<p>File <code>drift.mjs</code>. Every run overwrites <code>drift-plan.json</code>; only when called with <code>refresh</code> does it change <code>state.json</code>:</p>
<pre><code class="language-javascript">// Three-way compare: code (plan JSON), state (show JSON), reality (thuc-te.json).
// Usage: node drift.mjs            report only: writes drift-plan.json, state.json unchanged
//        node drift.mjs refresh    copy reality into state.json (like apply -refresh-only)
import fs from 'node:fs';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const byKey = (module) =&gt; Object.fromEntries((module?.resources ?? []).map((r) =&gt; [r.index, r.values.input]));

const stateDoc = load('state.json');
const code = byKey(load('code.json').planned_values.root_module);
const state = byKey(stateDoc.values.root_module);
const real = load('thuc-te.json');

const diff = (a, b) =&gt; Object.keys({ ...a, ...b }).filter((k) =&gt; a?.[k] !== b?.[k]);
const same = (a, b) =&gt; (a &amp;&amp; b ? diff(a, b).length === 0 : !a &amp;&amp; !b);

console.log('MÔ PHỎNG / SIMULATION (not real Terraform): rules from the docs of terraform plan -refresh-only');
const planJson = { resource_drift: [], resource_changes: [] };
for (const key of Object.keys({ ...code, ...state, ...real }).sort()) {
  const [c, s, r] = [code[key], state[key], real[key]];
  const address = &#96;terraform_data.record["&#36;{key}"]&#96;;
  let verdict;
  if (!c &amp;&amp; !s) verdict = 'UNMANAGED  Terraform never sees it';
  else if (!c &amp;&amp; s) verdict = 'REMOVE     removed from code; a normal apply would destroy it';
  else if (!s &amp;&amp; !r) verdict = 'CREATE     not in state, not in reality; apply would create it';
  else if (s &amp;&amp; !r) verdict = 'DELETED    outside; a normal plan would create it again';
  else if (same(c, r) &amp;&amp; same(s, r)) verdict = 'in sync';
  else if (same(c, r)) verdict = &#96;ADOPTED    code already says it; only state is old (&#36;{diff(s, r)})&#96;;
  else if (same(s, r)) verdict = &#96;PENDING    state = reality, code differs; apply would change &#36;{diff(c, r)}&#96;;
  else if (same(c, s)) verdict = &#96;DRIFT      changed outside; apply would revert &#36;{diff(c, r)}&#96;;
  else verdict = &#96;CONFLICT   code, state and reality all differ (&#36;{diff(c, r)})&#96;;
  console.log(&#96;&#36;{key.padEnd(5)} &#36;{verdict}&#96;);

  if (s &amp;&amp; !same(s, r)) planJson.resource_drift.push({ address, change: { actions: [r ? 'update' : 'delete'] } });
  if (c &amp;&amp; !same(c, r)) planJson.resource_changes.push({ address, change: { actions: [r ? 'update' : 'create'] } });
  if (!c &amp;&amp; s &amp;&amp; r) planJson.resource_changes.push({ address, change: { actions: ['delete'] } });
}
fs.writeFileSync('drift-plan.json', JSON.stringify(planJson, null, 2));
console.log(&#96;outside changes (refresh-only would list): &#36;{planJson.resource_drift.length}&#96;);
console.log(&#96;actions a normal apply would take: &#36;{planJson.resource_changes.length}&#96;);

if (process.argv[2] === 'refresh') {
  const resources = stateDoc.values.root_module.resources.filter((x) =&gt; real[x.index]);
  for (const x of resources) x.values.input = real[x.index];
  stateDoc.values.root_module.resources = resources;
  fs.writeFileSync('state.json', JSON.stringify(stateDoc, null, 2));
  console.log('state.json now records reality (the code is unchanged)');
}</code></pre>
<p>Export code and state to JSON and run it (keep <code>ttl = 600</code> unapplied):</p>
<pre><code class="language-bash">terraform plan -out=code.tfplan
terraform show -json code.tfplan &gt; code.json
terraform show -json &gt; state.json
node drift.mjs</code></pre>
<div class="out">$ node drift.mjs
MÔ PHỎNG / SIMULATION (not real Terraform): rules from the docs of terraform plan -refresh-only
api   DRIFT      changed outside; apply would revert proxied
cdn   PENDING    state = reality, code differs; apply would change ttl
test  UNMANAGED  Terraform never sees it
web   DRIFT      changed outside; apply would revert content
www   DELETED    outside; a normal plan would create it again
outside changes (refresh-only would list): 3
actions a normal apply would take: 4
exit code 0</div>
<p>Read line by line. <code>cdn</code> is not drift, it is your own work waiting for apply. The three <code>DRIFT</code>/<code>DELETED</code> lines are drift. <code>test</code> will not be shown by any plan command.</p>
<p>The danger is the number 4. Suppose <code>web</code> was changed by hand last night to rescue an outage. This morning you only mean to change the TTL of <code>cdn</code>, you type apply, and the old (broken) address comes back in the same run.</p>

<h3>The trap: writing reality into the register is not fixing drift</h3>
<p>Many people see <code>-refresh-only</code> report a difference and type <code>terraform apply -refresh-only</code> to "make it go away". Simulate exactly that with <code>node drift.mjs refresh</code>, then run <code>node drift.mjs</code> again:</p>
<div class="out">…
state.json now records reality (the code is unchanged)
exit code 0
$ node drift.mjs
MÔ PHỎNG / SIMULATION (not real Terraform): rules from the docs of terraform plan -refresh-only
api   PENDING    state = reality, code differs; apply would change proxied
cdn   PENDING    state = reality, code differs; apply would change ttl
test  UNMANAGED  Terraform never sees it
web   PENDING    state = reality, code differs; apply would change content
www   CREATE     not in state, not in reality; apply would create it
outside changes (refresh-only would list): 0
actions a normal apply would take: 4
exit code 0</div>
<p>"outside changes" drops to 0, yet apply still has 4 actions. The register now records reality, <em>the code does not</em>. Drift now looks like a pending change, and the sign that "someone edited by hand" will not appear at the next check.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — running <code>apply -refresh-only</code> and reporting "drift handled".</strong> The command only edits the register. The next normal apply still pulls the real object back to the code, possibly when nobody remembers why. How to avoid it: save the <code>plan -refresh-only</code> result in the ticket first, decide which side is right, change the code if needed, and call it done only when a <em>normal</em> <code>plan</code> proposes nothing you did not intend and the drift check reports clean. The command does have a proper use: as the <em>last</em> step, after the decision (next section).</p></div>

<h3>Two directions: change the code to match reality, or force reality to match the code</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Stop applying</span><span class="lz-d">Tell the team. Save the plan and the list of addresses that differ.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ask who and why</span><span class="lz-d">Vendor logs, incident ticket, team chat.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Decide</span><span class="lz-d">Object by object: keep the change or drop it.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Fix through a PR</span><span class="lz-d">Keep: edit the code, merge the PR. Drop: apply. Either way someone reads the plan.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Record state, re-check</span><span class="lz-d"><code>apply</code> or <code>apply -refresh-only</code>, then run the check again. Close the ticket only on CLEAN, and note how to prevent a repeat.</span></div>
</div>
<table><thead><tr><th>Decision</th><th>When</th><th>Action</th></tr></thead><tbody>
<tr><td>Force reality to the code</td><td>The hand change is wrong, a forgotten experiment, or suspicious</td><td><code>plan</code>, read carefully, <code>apply</code></td></tr>
<tr><td>Change code to match reality</td><td>The hand fix is right and must stay</td><td>Edit the value, open a PR, the plan stops asking to revert; after merging, record the state (see below the table)</td></tr>
<tr><td>Deleted by hand, and that is correct</td><td>The object is no longer needed</td><td>Remove it from code (otherwise the plan recreates it), then record the state</td></tr>
<tr><td>Attribute owned by another system</td><td>For example an autoscaler changing the instance count</td><td><code>ignore_changes</code> on exactly that attribute (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>), with the reason written down. It only stops the proposed fix, <strong>not</strong> the report from the check (see "Scheduled plans")</td></tr>
<tr><td>Unmanaged object</td><td>Someone created an extra one</td><td>Find the owner; import it if it should stay (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>), otherwise delete it and record that</td></tr>
</tbody></table>
<h4>Merging the PR is not the end: the state still has to be updated</h4>
<p>Once the change is adopted into the code, code and reality agree, so a normal <code>plan</code> says <code>No changes</code> and returns 0. But the stored state still holds the old value. On every plan Terraform again sees that reality differs from the register and writes that into <code>resource_drift</code> of the plan JSON. The nightly check below reads this field, so it still returns <code>ATTENTION</code> although you think you are done.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">After the merge</span><span class="lz-t">read the plan</span><span class="lz-d"><code>terraform plan</code> and <code>terraform plan -refresh-only</code>: every address shown has a decision.</span></div>
<div class="lz-step"><span class="lz-k">Record</span><span class="lz-t">apply</span><span class="lz-d">If there is still work to do, <code>terraform apply</code>. If only the register is old, <code>terraform apply -refresh-only</code>. Read before typing <code>yes</code>.</span></div>
<div class="lz-step"><span class="lz-k">Accept</span><span class="lz-t">re-check</span><span class="lz-d">Close the ticket when <code>./kiem-drift.sh</code> prints <code>RESULT: CLEAN</code>.</span></div>
</div>
<p>This is the proper use of <code>apply -refresh-only</code>, the opposite of the trap above: there it was run <em>instead of</em> a decision, here it runs <em>after</em> the decision, when the code already tells the truth. It records <em>every</em> outside change in that plan, so do not run it while any object is still undecided.</p>
<p>A real measurement, in a separate folder with the <code>local</code> provider (needs network to download it; <code>terraform_data</code> cannot produce drift). File <code>main.tf</code>:</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "2.9.1" }
  }
}

resource "local_file" "note" {
  filename = "note.txt"
  content  = "hello"
}</code></pre>
<p>After <code>apply</code>, delete <code>note.txt</code> by hand, then remove the <code>resource</code> block from <code>main.tf</code> too (decision: deleting was correct). Copy <code>kiem-drift.sh</code> and <code>phan-loai.mjs</code> (from "Scheduled plans") there. Shortened output:</p>
<div class="out">$ terraform plan -detailed-exitcode -no-color
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
exit code 0
$ ./kiem-drift.sh .
outside change  local_file.note (delete)
terraform plan exit code: 0
RESULT: ATTENTION
exit code 2
$ terraform apply -refresh-only -auto-approve -no-color
…
  # local_file.note has been deleted
…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
exit code 0
$ ./kiem-drift.sh .
nothing to report
terraform plan exit code: 0
RESULT: CLEAN
exit code 0</div>
<p>The plan returns 0 while the script returns 2; only after the state is recorded does the script return 0.</p>
<p>Try "adopt into code" for <code>web</code>: start again from the old state, change the <code>content</code> of <code>web</code> in <code>main.tf</code> to <code>198.51.100.7</code>, export both JSON files again:</p>
<div class="out">$ node drift.mjs
MÔ PHỎNG / SIMULATION (not real Terraform): rules from the docs of terraform plan -refresh-only
api   DRIFT      changed outside; apply would revert proxied
cdn   PENDING    state = reality, code differs; apply would change ttl
test  UNMANAGED  Terraform never sees it
web   ADOPTED    code already says it; only state is old (content)
www   DELETED    outside; a normal plan would create it again
outside changes (refresh-only would list): 3
actions a normal apply would take: 3
exit code 0</div>
<p><code>web</code> becomes <code>ADOPTED</code>: the code already tells the truth, only the register is old. The number of actions apply would take falls from 4 to 3. The register stays old until you record the state as in the section above. When you finish, restore <code>main.tf</code> (<code>web</code> = <code>203.0.113.10</code>, <code>cdn</code> <code>ttl = 300</code>).</p>
<div class="callout warn"><p><strong>What if the drifted object holds data?</strong> Some attributes force Terraform to destroy and recreate (<code>-/+</code>). Then "forcing reality to the code" can mean losing a disk or a bucket. Read the symbols in the plan before typing <code>yes</code>; never apply just to make the red go away.</p></div>

<h3>Check blocks: looking at things Terraform does not manage</h3>
<p>A <strong>check block</strong> (available since Terraform 1.5) is an assertion evaluated on every plan and apply. The <code>check.tf</code> above demands that the server refuses root login over SSH. In the lab you write <code>may-chu.json</code> ("server facts") by hand; in real life a step must collect it from the real machine, or the check only inspects a stale file. Change <code>"no"</code> to <code>"yes"</code> and plan:</p>
<div class="out">…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.

Warning: Check block assertion failed

  on check.tf line 4, in check "ssh_root_login":
   4:     condition     = jsondecode(file("&#36;{path.module}/may-chu.json")).permitrootlogin == "no"
    ├────────────────
    │ path.module is "."

The server allows root login over SSH; the baseline says no.
exit code 0</div>
<p>The warning appears, but the plan says <code>No changes</code> and the <strong>exit code is still 0</strong>. The docs are explicit: a failed check only produces a warning and does not block the operation. A CI job (an automated task on a build server) that only reads the exit code goes green. To catch it you must read the <code>checks</code> field of the JSON plan.</p>
<p>When you are done, change <code>may-chu.json</code> back to <code>"no"</code>.</p>
<p>With real services, the docs allow a <code>data</code> source inside a <code>check</code>, for example calling your website (for real use, pin the <code>http</code> provider version in <code>required_providers</code>, as in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">lesson 2.3</a>). Do not put it in <code>drift62</code>: create a separate folder <code>~/iac-lab/drift62-cloud</code> and save this block there as <code>check-http.tf</code>:</p>
<pre><code class="language-hcl">check "site_is_up" {
  data "http" "home" {
    url = "https://your-test-domain.example/"
  }

  assert {
    condition     = data.http.home.status_code == 200
    error_message = "The home page did not answer 200."
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine cannot download the <code>http</code> provider) — on your machine you should see:</strong> after <code>terraform init</code>, no warning while the page answers 200, and <code>Warning: Check block assertion failed</code> when it answers something else. Done when you have seen both cases with your own test address.</p></div>

<h3>Scheduled plans: a night patrol</h3>
<p>The longer drift stays, the harder it is to find out who did it. So teams let CI (a system that runs jobs on events or on a schedule) plan every night:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">On schedule</span><span class="lz-t">init + plan</span><span class="lz-d">With <code>-detailed-exitcode</code>, plan saved. Never apply.</span></div>
<div class="lz-step"><span class="lz-k">Read JSON</span><span class="lz-t">classify</span><span class="lz-d">resource_drift, resource_changes, checks.</span></div>
<div class="lz-step"><span class="lz-k">0 / 2 / 1</span><span class="lz-t">three outcomes</span><span class="lz-d">Clean; a person must look; the check itself failed.</span></div>
<div class="lz-step"><span class="lz-k">Report</span><span class="lz-t">one ticket</span><span class="lz-d">Someone is responsible for reading and closing it.</span></div>
</div>
<p>In plan JSON, <code>resource_drift</code> lists the changes Terraform detected when comparing reality with the prior state; <code>resource_changes</code> lists what it plans to do. <code>phan-loai.mjs</code> ("classify") prints only <em>addresses and actions</em>, never values, because values can be secrets:</p>
<p>File <code>phan-loai.mjs</code> (in <code>drift62</code>):</p>
<pre><code class="language-javascript">// Reads plan JSON, prints addresses and actions only (never values).
// Exit code: 0 = nothing needs a person, 2 = a person should look.
// Optional chap-nhan.json next to this script: { "address": "reason" }.
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const listFile = new URL('chap-nhan.json', import.meta.url);
const accepted = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : {};
const drifted = new Set((plan.resource_drift ?? []).map((d) =&gt; d.address));
const busy = ({ change }) =&gt; !['no-op', 'read'].includes(change.actions.join('+'));
const planned = new Set((plan.resource_changes ?? []).filter(busy).map((rc) =&gt; rc.address));
const lines = [];
const notes = [];

for (const d of plan.resource_drift ?? []) {
  const action = d.change.actions.join('+');
  const text = &#96;outside change  &#36;{d.address} (&#36;{action})&#96;;
  // accepted: only a listed address, only an update, and nothing planned for it
  if (Object.hasOwn(accepted, d.address) &amp;&amp; action === 'update' &amp;&amp; !planned.has(d.address)) {
    notes.push(&#96;note, accepted: &#36;{d.address} (&#36;{accepted[d.address]})&#96;);
  } else lines.push(text);
}
for (const rc of plan.resource_changes ?? []) {
  if (!busy(rc)) continue;
  const action = rc.change.actions.join('+');
  const why = drifted.has(rc.address) ? 'after outside change' : 'no outside change seen';
  lines.push(&#96;planned &#36;{action.padEnd(14)}&#36;{rc.address} (&#36;{why})&#96;);
}
for (const check of plan.checks ?? []) {
  if (check.status !== 'pass') lines.push(&#96;check &#36;{check.status.padEnd(10)}&#36;{check.address.to_display}&#96;);
}

console.log([...lines, ...notes].join('&#92;n') || 'nothing to report');
process.exitCode = lines.length ? 2 : 0;</code></pre>
<p>Now run it on the <code>drift-plan.json</code> produced by the simulation (same shape, but <strong>not</strong> a real plan). The two earlier experiments (<code>refresh</code> and adopting into code) overwrote <code>drift-plan.json</code>, so rebuild the starting situation first:</p>
<ol>
<li>In <code>main.tf</code>: <code>web</code> is <code>203.0.113.10</code>, and the <code>ttl</code> of <code>cdn</code> is <code>600</code>, not applied.</li>
<li><code>may-chu.json</code> says <code>"no"</code>.</li>
<li>Run the three export commands and <code>node drift.mjs</code> again (this fetches the real <code>state.json</code> again, discarding the copy <code>refresh</code> edited), and only then classify:</li>
</ol>
<pre><code class="language-bash">terraform plan -out=code.tfplan
terraform show -json code.tfplan &gt; code.json
terraform show -json &gt; state.json
node drift.mjs
node phan-loai.mjs drift-plan.json</code></pre>
<p>Output of the last command. In the right situation <code>node drift.mjs</code> reports 3 outside changes and 4 actions:</p>
<div class="out">$ node phan-loai.mjs drift-plan.json
outside change  terraform_data.record["api"] (update)
outside change  terraform_data.record["web"] (update)
outside change  terraform_data.record["www"] (delete)
planned update        terraform_data.record["api"] (after outside change)
planned update        terraform_data.record["cdn"] (no outside change seen)
planned update        terraform_data.record["web"] (after outside change)
planned create        terraform_data.record["www"] (after outside change)
exit code 2</div>
<p>"no outside change seen" only means no external change was seen at that address. It is usually unapplied code, but a provider upgrade can cause it as well. A person still has to read the plan.</p>

<h4>ignore_changes does not turn the job green</h4>
<p><code>ignore_changes</code> only stops Terraform from <em>proposing a fix</em> for that attribute. The outside change is still in <code>resource_drift</code>: in the Terraform 1.5.7 source, the code that builds this list does not look at <code>ignore_changes</code> (this exact case was not run in this lesson). So when an autoscaler moves the instance count from 2 to 5, the plan proposes nothing, but the script still returns 2 every night until the state is updated. There are two ways to handle it:</p>
<ul>
<li><strong>Update the state after looking:</strong> <code>terraform apply -refresh-only</code>, read, then <code>yes</code>. Fits rare changes. When the value moves again, the job goes red again.</li>
<li><strong>List accepted addresses with a reason</strong> in <code>chap-nhan.json</code> ("accepted"), placed next to <code>phan-loai.mjs</code> and changed through a PR. The script only notes them and does not return 2.</li>
</ul>
<p><code>resource_drift</code> does not say which attributes are ignored; to learn which attribute changed you have to compare <code>before</code> with <code>after</code> yourself. The lesson's script does not compare them. It accepts by address under two conditions: the action is <code>update</code>, and the plan intends to do nothing at that address. The price: any other outside change at that address that leads to no proposal is also demoted to a note. Keep the list short, and give each state its own list.</p>
<p>Try it with a <strong>hand-written</strong> plan JSON (not produced by Terraform). File <code>plan-mau.json</code>:</p>
<pre><code class="language-json">{
  "resource_drift": [
    { "address": "example_group.web", "change": { "actions": ["update"] } }
  ],
  "resource_changes": [
    { "address": "example_group.web", "change": { "actions": ["no-op"] } },
    { "address": "example_disk.data", "change": { "actions": ["delete", "create"] } }
  ]
}</code></pre>
<p>Run it once without a list, then create <code>chap-nhan.json</code>:</p>
<pre><code class="language-json">{ "example_group.web": "autoscaler owns the size, see ignore_changes" }</code></pre>
<div class="out">$ node phan-loai.mjs plan-mau.json
outside change  example_group.web (update)
planned delete+create example_disk.data (no outside change seen)
exit code 2
$ node phan-loai.mjs plan-mau.json
planned delete+create example_disk.data (no outside change seen)
note, accepted: example_group.web (autoscaler owns the size, see ignore_changes)
exit code 2
# example_disk.data removed from plan-mau.json
$ node phan-loai.mjs plan-mau.json
note, accepted: example_group.web (autoscaler owns the size, see ignore_changes)
exit code 0</div>
<p>First run: both lines count. Second run: <code>example_group.web</code> is only a note, but destroying and recreating the disk (<code>delete+create</code>) still makes the exit code 2. Third run: in <code>plan-mau.json</code>, delete the <code>example_disk.data</code> line AND the comma at the end of the line above it; only the note is left and the code is 0. When you are done, delete <code>chap-nhan.json</code>.</p>
<p><code>kiem-drift.sh</code> ("drift check") wraps the whole run. Save it in <code>drift62</code>, next to <code>phan-loai.mjs</code>, and run <code>chmod +x kiem-drift.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Nightly drift check for one state. Never applies anything.
# Usage: ./kiem-drift.sh &lt;terraform-dir&gt;
# Exit code: 0 = clean, 2 = needs a person, 1 = the check itself failed.
set -u
dir=&#36;{1:?usage: kiem-drift.sh &lt;terraform-dir&gt;}
here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT # the plan file can contain secrets

fail() {
  echo "RESULT: ERROR (the check did not run to the end)"
  cat "$tmp/log" &gt;&amp;2
  exit 1
}

terraform -chdir="$dir" init -input=false -no-color &gt;"$tmp/log" 2&gt;&amp;1 || fail
terraform -chdir="$dir" plan -input=false -no-color -lock-timeout=5m &#92;
  -detailed-exitcode -out="$tmp/plan.bin" &gt;"$tmp/log" 2&gt;&amp;1
plan_code=$?
if [ "$plan_code" -ne 0 ] &amp;&amp; [ "$plan_code" -ne 2 ]; then fail; fi

terraform -chdir="$dir" show -json "$tmp/plan.bin" &gt;"$tmp/plan.json" 2&gt;"$tmp/log" || fail
node "$here/phan-loai.mjs" "$tmp/plan.json"
report_code=$?
if [ "$report_code" -ne 0 ] &amp;&amp; [ "$report_code" -ne 2 ]; then fail; fi

echo "terraform plan exit code: $plan_code"
if [ "$plan_code" -eq 2 ] || [ "$report_code" -eq 2 ]; then
  echo "RESULT: ATTENTION"
  exit 2
fi
echo "RESULT: CLEAN"</code></pre>
<p>Four real runs. One, everything matches (set the <code>ttl</code> of <code>cdn</code> back to 300 first):</p>
<div class="out">$ ./kiem-drift.sh .
nothing to report
terraform plan exit code: 0
RESULT: CLEAN
exit code 0</div>
<p>Two, <code>ttl = 600</code> not applied:</p>
<div class="out">$ ./kiem-drift.sh .
planned update        terraform_data.record["cdn"] (no outside change seen)
terraform plan exit code: 2
RESULT: ATTENTION
exit code 2</div>
<p>Three, code matches but the check fails. Terraform returns 0, the script still returns 2:</p>
<div class="out">$ ./kiem-drift.sh .
check fail      check.ssh_root_login
terraform plan exit code: 0
RESULT: ATTENTION
exit code 2</div>
<p>Four, delete <code>may-chu.json</code> so the check itself breaks:</p>
<div class="out">$ ./kiem-drift.sh .
RESULT: ERROR (the check did not run to the end)
…
Error: Invalid function argument

  on check.tf line 4, in check "ssh_root_login":
…
Invalid value for "path" parameter: no file exists at "./may-chu.json"; this
function works only with files that are distributed as part of the
configuration source code, so if this file will be created by a resource in
this configuration you must instead obtain this result from an attribute of
that resource.
exit code 1</div>
<p>Keeping 1 and 2 apart matters a lot. If "could not check" (expired token, locked state, no network) counts as "clean", you are blind while believing you are on guard.</p>

<h3>Putting it in GitHub Actions</h3>
<p>Assumed layout: <code>infra/dns/</code> is one state (with a remote backend, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>), both scripts live in <code>ci/</code>. With several states, run it for each one (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">lesson 5.4</a>).</p>
<pre><code class="language-yaml">name: drift
on:
  schedule:
    - cron: "17 22 * * *" # UTC: 05:17 the next morning in Vietnam
  workflow_dispatch:

permissions:
  contents: read
  issues: write

concurrency:
  group: drift-prod-dns

jobs:
  plan:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_ACCESS_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_SECRET_ACCESS_KEY }}
      GH_TOKEN: &#36;{{ github.token }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - name: Check drift
        id: drift
        run: |
          set +e
          ./ci/kiem-drift.sh infra/dns &gt; summary.txt
          echo "code=$?" &gt;&gt; "$GITHUB_OUTPUT"
          cat summary.txt
      - name: Open or update the issue
        if: steps.drift.outputs.code == '2'
        run: |
          number=$(gh issue list --state open --search "Drift in infra/dns in:title" &#92;
            --json number --jq '.[0].number // empty')
          if [ -n "$number" ]; then
            gh issue comment "$number" --body-file summary.txt
          else
            gh issue create --title "Drift in infra/dns" --body-file summary.txt
          fi
      - name: Turn the run red
        if: steps.drift.outputs.code != '0'
        run: exit 1</code></pre>
<p>This file passed <code>actionlint</code> and was parsed with <code>js-yaml</code> on the authoring machine:</p>
<div class="out">$ terraform fmt -check -diff cloud lab
exit code 0
$ actionlint drift.yml
exit code 0
$ shellcheck lab/kiem-drift.sh
exit code 0
$ node doc-yaml.mjs
top-level keys: name, on, permissions, concurrency, jobs
steps: 5</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not run GitHub Actions and has no real backend or token) — on your machine you should see:</strong> pressing <em>Run workflow</em> with nothing changed gives a green job; after editing a record in your test zone by hand, the job goes red and an issue titled "Drift in infra/dns" appears; running once more adds a comment instead of a second issue. Done when all three hold.</p></div>
<ul>
<li>If you use <code>chap-nhan.json</code>, put it in <code>ci/</code> next to the script.</li>
<li><code>terraform_wrapper: false</code>: turns off the wrapper that <code>setup-terraform</code> enables by default, so the script receives Terraform's exit code directly.</li>
<li><code>set +e</code>: the default shell of a step is <code>bash -e</code>, which stops on any non-zero code, while 2 is a result we want to read.</li>
<li>Schedules are in UTC, run only on the default branch, and can be delayed under load. In a public repository with no activity for 60 days, scheduled workflows are disabled automatically. Read more: <a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">how late schedule really runs</a>.</li>
<li>The vendor token only reads DNS of that one zone. Access to the state must be enough to take the lock. Do not switch locking off with <code>-lock=false</code> for convenience.</li>
<li>If the state has required variables, pass them as <code>TF_VAR_name</code> environment variables; if one is missing the check returns 1, not "clean".</li>
<li>In a public repository anyone can read logs and issues. Resource addresses are information too; keep this in a private repository.</li>
<li>The lesson pins version tags for readability; companies usually pin actions by SHA (commit hash).</li>
</ul>

<h3>Try a real record in a test zone</h3>
<p>Use the test domain and narrow token from lesson 0.1, not the domain that serves your site.</p>
<p>Work in a separate folder, for example <code>~/iac-lab/drift62-cloud</code> (the same one as <code>check-http.tf</code> if you tried it). Do not copy into <code>drift62</code>: the file below is also called <code>main.tf</code> and would overwrite the lab's <code>main.tf</code>. The <code>main.tf</code> of the new folder:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN

variable "zone_id" {
  type = string # the ID of your TEST zone
}

variable "test_zone" {
  type = string # for example: your-test-domain.example
}

resource "cloudflare_dns_record" "drift_demo" {
  zone_id = var.zone_id
  name    = "drift-demo.&#36;{var.test_zone}"
  type    = "A"
  content = "203.0.113.10"
  ttl     = 300
  proxied = false
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/drift62-cloud
export CLOUDFLARE_API_TOKEN=...   <span class="tok-comment"># token of the TEST zone, never write it to a file</span>
export TF_VAR_zone_id=...          <span class="tok-comment"># the two variables of the TEST zone</span>
export TF_VAR_test_zone=...
terraform init
terraform apply
<span class="tok-comment"># Now in the dashboard: change TTL or content of drift-demo, add another record by hand</span>
terraform plan -refresh-only -detailed-exitcode
terraform plan -detailed-exitcode</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine cannot download the Cloudflare provider and has no account) — on your machine you should see:</strong> the <code>-refresh-only</code> command reports that <code>cloudflare_dns_record.drift_demo</code> changed outside; the normal plan proposes <code>~</code> back to the value in code; the record you added by hand appears nowhere. Done when you see all three, then run <code>terraform destroy</code> and delete the extra record by hand.</p></div>

<h3>Attacker's view: the record Terraform will never mention</h3>
<p>Suppose a DNS token leaks. The attacker <em>adds</em> a subdomain pointing to their machine to host a fake login page. Tonight's plan still says <code>CLEAN</code>, because the new record is not in the state. Second scenario: they turn off the proxy on a record and the origin server's IP address is exposed.</p>
<ul>
<li>Compare the <em>complete</em> record list from the API with the list in state. Reading every page was done in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>.</li>
<li>Read the <strong>audit log</strong>. According to Cloudflare's docs it records user actions through both the dashboard and the API.</li>
<li>If you suspect a break-in: keep evidence, revoke the token, then repair. A hasty apply destroys the state of affairs you need to investigate.</li>
</ul>

<h3>What about cuongthai.com</h3>
<p>cuongthai.com is one VPS, Docker Compose and a deploy script run by hand. It already has two lessons from the same family as drift. The deploy script never shipped nginx configuration changes to the server, because that file is bind-mounted into the container from outside and is not part of the image: the repo said one thing, the machine ran another. And an sshd configuration file named <code>70-…</code> lost to <code>50-cloud-init</code>: "written" does not mean "in effect".</p>
<p>Terraform cannot inspect file contents on the VPS if it does not manage them. The cheapest thing you can do today is compare a hash (a file's fingerprint) between repo and server. Later, Ansible with <code>--check --diff</code> does this for the whole machine (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">lesson 7.2</a>).</p>
<pre><code class="language-bash">sha256sum nginx.conf                                  <span class="tok-comment"># in the repo (macOS: shasum -a 256)</span>
ssh you@your-server sha256sum /path/to/nginx.conf     <span class="tok-comment"># on the server</span></code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (no server) — on your machine you should see:</strong> two identical hash strings. A difference means repo and server have diverged. Even when equal, still check that the process has loaded the file.</p></div>
<p>When is a nightly drift check worth it? When state manages something important and more than one person (or tool) can change it. Alone, with a few rarely changing DNS records, running <code>plan</code> by hand before each apply is enough.</p>

<h3>How companies do it</h3>
<ul>
<li>Console access to production is mostly read-only. There is an emergency path for hand edits, with a rule to bring the change back into code right after.</li>
<li>Every change goes through a PR with the plan attached (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">lesson 1.4</a>). If the plan contains things the PR did not touch, stop and ask.</li>
<li>Scheduled drift checks per state, alerting a channel someone watches. An alert that rings forever with nobody acting gets ignored.</li>
<li>HCP Terraform (HashiCorp's managed service) offers drift detection in a paid edition; GitOps for Kubernetes clusters compares continuously (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-4-gitops">lesson 11.4</a>).</li>
<li>An intern in the first week on an inherited project: run plan for reading only, if allowed. If you see unexpected changes, tell your mentor and <strong>do not apply</strong>.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1 (intern). "What is drift and how do you detect it?"</strong> Sample answer: the real object was changed outside Terraform; <code>plan -refresh-only</code> to see it, <code>plan</code> to know what apply would do. Follow-up: "Why can the two commands return different exit codes?" Common mistake: calling every non-empty plan drift.</p>
<p><strong>2 (fresher). "You see drift. Can you just apply?"</strong> Sample answer: not yet; find who changed it and why, then revert or adopt. Follow-up: "Why might the hand fix be what keeps the site alive?" Common mistake: "just apply, the code is the source of truth".</p>
<p><strong>3 (1–2 years). "How would you set up drift alerts?"</strong> Sample answer: scheduled job, <code>-detailed-exitcode</code>, separate errors from changes, read the JSON plan, never apply, narrow token, no secrets in logs. Follow-up: "The job has been green for a month; how do you know it still really runs?" Common mistake: not handling code 1; forgetting the schedule can be disabled.</p>
<p><strong>4 (3+ years). "What does Terraform's drift detection miss?"</strong> Sample answer: objects not in state, attributes the provider does not read back, attributes in <code>ignore_changes</code> are never proposed for correction (though they still show up in <code>resource_drift</code>), contents inside servers. Compensate with inventory comparison, audit logs, configuration tools, restricted permissions. Follow-up: "Why not block hand edits entirely?" Common mistake: believing "a clean plan means the infrastructure is right".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>drift62</code> with the lesson's files, <code>init</code>, <code>apply</code>. Change the <code>ttl</code> of <code>cdn</code> to 600, run both kinds of plan and note the two exit codes.</li>
<li>Export <code>code.json</code> and <code>state.json</code>, run <code>node drift.mjs</code>. Before running, guess the label of all five lines.</li>
<li>Change the <code>content</code> of <code>web</code> in the code to <code>198.51.100.7</code>, export again, run again.</li>
<li>Restore <code>main.tf</code>. Change <code>may-chu.json</code> to <code>"yes"</code>, run <code>./kiem-drift.sh .</code>, then <code>echo $?</code>.</li>
<li>Write three lines: for <code>api</code> and <code>test</code>, whom you would ask, and what, before deciding.</li>
</ol><p><strong>Done when:</strong> step 1 gives 0 and 2; step 3 shows the line <code>web   ADOPTED</code> and <code>actions a normal apply would take: 3</code>; step 4 prints <code>check fail      check.ssh_root_login</code> and exit code 2.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Drift</span><span class="v">A real object changed without going through Terraform.</span></div>
<div class="kv"><span class="k">Refresh</span><span class="v">Asking the vendor for the current condition of objects in state.</span></div>
<div class="kv"><span class="k">Refresh-only plan</span><span class="v">Shows how state would change to match reality, without touching infrastructure.</span></div>
<div class="kv"><span class="k">Pending change</span><span class="v">Code changed but not applied.</span></div>
<div class="kv"><span class="k">Unmanaged</span><span class="v">An object that exists but is not in state.</span></div>
<div class="kv"><span class="k">check block</span><span class="v">An assertion; failure warns but does not block.</span></div>
<div class="kv"><span class="k">Audit log</span><span class="v">Records who did what and when on an account.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Look at all three versions (code, state, reality) before calling a difference drift.</li>
<li><code>-refresh-only</code> does not see unapplied code, and no plan command sees objects outside state.</li>
<li><code>apply -refresh-only</code> only edits the register; with unchanged code the next apply still pulls reality back.</li>
<li>Every drifted object needs an owned decision: revert, adopt into code, ignore with a reason, or import.</li>
<li>After deciding you still have to record the state and see the check report CLEAN; <code>ignore_changes</code> alone does not do that.</li>
<li>A nightly check must separate clean / look / broken, and must read <code>checks</code> too.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/tutorials/state/resource-drift" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform tutorial — Manage resource drift</span><span class="lc-sub">Follow a drift example on a real cloud resource.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">terraform plan — command reference</span><span class="lc-sub">-refresh-only, -refresh=false, -detailed-exitcode, -lock-timeout.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Terraform — Checks</span><span class="lc-sub">Why checks only warn, and how to put a data source inside.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform — JSON output format</span><span class="lc-sub">The meaning of resource_drift and resource_changes.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/fundamentals/account/account-security/audit-logs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Audit logs</span><span class="lc-sub">Find out who changed what on the account.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · Drift</span>
<h2>Drift chỉ được xử lý xong khi một người quyết định bên nào đúng: code hay thực tế</h2>
<p class="lead">Ai đó vừa sửa tay một bản ghi DNS lúc chữa cháy. Terraform có biết không, biết bằng lệnh nào, và apply lần tới sẽ làm gì với bản sửa đó? Học xong bài này bạn tách được drift khỏi thay đổi đang chờ, chọn đúng hướng xử lý, và dựng được một lượt kiểm drift hằng đêm không báo "sạch" nhầm.</p>
<p>Cần có: thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform 1.5 trở lên, Node 22+, bash/zsh (Windows dùng WSL2). Phần chạy thử không cần mạng hay tài khoản (riêng ví dụ đo với provider <code>local</code> cần mạng để tải provider). Output Terraform trong bài là của bản 1.5.7 (bản cũ) trên máy soạn macOS arm64; bản mới hơn có thể in khác vài dòng, ID và thứ tự dòng đổi theo từng lần chạy.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: <code>plan -refresh-only</code> cho thấy thay đổi làm bên ngoài Terraform, rồi bạn hoặc trả lại, hoặc đưa vào code; <code>-detailed-exitcode</code> trả 2 khi có thay đổi. Bài này đi tiếp: những thứ hai lệnh đó <em>không</em> thấy, cái bẫy khi ghi thực tế vào state, và một lượt kiểm định kỳ hoàn chỉnh.</p></div>

<h3>Có người lén sơn lại tường: ba bản của cùng một sự thật</h3>
<p><strong>Drift</strong> (trôi lệch) là khi vật thật bị đổi mà không đi qua Terraform. Liên tưởng: có người lén sơn lại tường rồi không báo. Bản vẽ vẫn ghi màu trắng, sổ nhà vẫn ghi màu trắng, tường thật thì xanh.</p>
<p>Muốn nói đúng chuyện gì đang lệch, phải nhìn đủ ba bản:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Code (.tf)</span><span class="lz-v">Điều bạn MUỐN. Đổi qua pull request (PR: đề nghị gộp code để người khác xem).</span></div>
<div class="lz-layer"><span class="lz-k">State (sổ)</span><span class="lz-v">Điều Terraform GHI NHỚ từ lần apply gần nhất.</span></div>
<div class="lz-layer"><span class="lz-k">Vật thật</span><span class="lz-v">Điều ĐANG CÓ ngoài đời: bản ghi DNS, bucket, máy chủ.</span></div>
</div>
<p>Từ ba bản đó ra các tình huống khác nhau. Gọi đúng tên thì mới xử đúng:</p>
<table><thead><tr><th>Tình huống</th><th>Ví dụ</th><th>Có phải drift?</th></tr></thead><tbody>
<tr><td>Vật thật khác state</td><td>Bật/tắt proxy trên dashboard (bảng điều khiển web)</td><td>Có</td></tr>
<tr><td>Vật trong state đã biến mất</td><td>Ai đó xoá bản ghi bằng tay</td><td>Có</td></tr>
<tr><td>Code khác state, vật thật y như state</td><td>PR đã gộp mà chưa apply</td><td>Không: thay đổi đang chờ (pending)</td></tr>
<tr><td>Vật mới do người khác tạo, không có trong state</td><td>Một bản ghi thử thêm tay</td><td>Là lệch thực tế, nhưng Terraform <strong>không thấy</strong> (unmanaged: không được quản)</td></tr>
</tbody></table>

<h3>Drift đến từ đâu</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sửa tay trên dashboard</div><div class="lz-nsub">Nguồn hay gặp nhất khi đội mới chuyển sang IaC: "chỉ đổi một ô thôi".</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chữa cháy lúc sự cố</div><div class="lz-nsub">Đổi IP, tắt proxy để dò lỗi, rồi quên đưa về code.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Máy khác cùng sửa</div><div class="lz-nsub">Công cụ cấp chứng chỉ, bộ tự co giãn, một script cũ, hoặc một state Terraform thứ hai cùng quản một vật.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kẻ xấu</div><div class="lz-nsub">Người cầm được token (chuỗi khoá truy cập API) thêm hoặc đổi bản ghi.</div></div></div>
</div>
<p>Một chi tiết dễ nhầm: plan sạch hôm qua, hôm nay có thay đổi dù code không đổi, chưa chắc là có người sửa. Đổi phiên bản provider (phần bổ trợ nói chuyện với nhà cung cấp) cũng gây ra được; xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">bài 6.3</a>.</p>

<h3>Chạy thử 1: -refresh-only không nhìn thấy code bạn vừa sửa</h3>
<p><strong>Refresh</strong> (đọc lại) là bước Terraform hỏi nhà cung cấp xem từng vật trong sổ giờ ra sao. <code>plan</code> thường làm refresh rồi so với code. <code>plan -refresh-only</code> chỉ lập kế hoạch <em>cập nhật sổ</em> (và output gốc) cho khớp vật thật; nó không đề xuất đổi hạ tầng.</p>
<p>Tạo thư mục <code>~/iac-lab/drift62</code>. Mọi tệp của phần chạy thử đều lưu trong đúng thư mục này: ba tệp ngay dưới đây, và về sau là <code>thuc-te.json</code>, <code>drift.mjs</code>, <code>phan-loai.mjs</code>, <code>kiem-drift.sh</code>. Tên tệp ghi ngay trên mỗi khối mã.</p>
<p>Tệp <code>main.tf</code> (<code>terraform_data</code> đóng thế bản ghi DNS):</p>
<pre><code class="language-hcl"># Đóng thế bản ghi DNS: khoá là tên bản ghi.
variable "records" {
  type = map(object({
    content = string
    ttl     = number
    proxied = bool
  }))
  default = {
    web = { content = "203.0.113.10", ttl = 1, proxied = true }
    api = { content = "203.0.113.10", ttl = 1, proxied = true }
    www = { content = "203.0.113.10", ttl = 1, proxied = true }
    cdn = { content = "203.0.113.20", ttl = 300, proxied = false }
  }
}

resource "terraform_data" "record" {
  for_each = var.records
  input    = each.value
}</code></pre>
<p>Tệp <code>check.tf</code> (sẽ giải thích ở mục check block):</p>
<pre><code class="language-hcl"># may-chu.json chứa dữ kiện thu từ máy chủ (ở đây: viết tay).
check "ssh_root_login" {
  assert {
    condition     = jsondecode(file("&#36;{path.module}/may-chu.json")).permitrootlogin == "no"
    error_message = "The server allows root login over SSH; the baseline says no."
  }
}</code></pre>
<p>Tệp <code>may-chu.json</code>:</p>
<pre><code class="language-json">{ "permitrootlogin": "no" }</code></pre>
<p>Chạy <code>terraform init</code>, <code>terraform apply -auto-approve</code>, rồi kiểm:</p>
<div class="out">…
No changes. Your infrastructure still matches the configuration.

Terraform has checked that the real remote objects still match the result of
your most recent changes, and found no differences.
exit code 0</div>
<p>Bây giờ sửa <code>ttl</code> của <code>cdn</code> trong <code>main.tf</code> từ 300 thành 600, <strong>không apply</strong>. TTL (time to live) là số giây một câu trả lời DNS được giữ trong bộ đệm. Chạy hai loại plan liền nhau:</p>
<div class="out">$ terraform plan -refresh-only -detailed-exitcode -no-color
…
No changes. Your infrastructure still matches the configuration.

Terraform has checked that the real remote objects still match the result of
your most recent changes, and found no differences.
exit code 0
$ terraform plan -detailed-exitcode -no-color
…
  # terraform_data.record["cdn"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "90919c46-1fd2-5b09-4156-325577b9b374"
      ~ input  = {
          ~ ttl     = 300 -&gt; 600
            # (2 unchanged attributes hidden)
        }
      ~ output = {
          - content = "203.0.113.20"
…
Plan: 0 to add, 1 to change, 0 to destroy.
exit code 2</div>
<p>Cùng một thư mục, một lệnh trả <strong>0</strong>, một lệnh trả <strong>2</strong>. Mã thoát (con số chương trình trả về) của <code>-detailed-exitcode</code>: 0 là không có thay đổi, 1 là lỗi, 2 là có thay đổi. <code>-refresh-only</code> trả 0 vì nó không hỏi "code muốn gì".</p>
<table><thead><tr><th>Lệnh</th><th>Trả lời câu hỏi</th><th>Bỏ sót</th></tr></thead><tbody>
<tr><td><code>plan</code></td><td>Apply bây giờ sẽ làm gì?</td><td>Trộn drift với thay đổi đang chờ. Từ bản 1.2, ghi chú "thay đổi bên ngoài" chỉ nêu những thứ có liên quan tới đề xuất trong plan.</td></tr>
<tr><td><code>plan -refresh-only</code></td><td>Vật thật đã khác sổ ở đâu?</td><td>Thay đổi code chưa apply; vật không có trong sổ.</td></tr>
<tr><td><code>plan -refresh=false</code></td><td>Code khác sổ ở đâu?</td><td>Mọi drift, vì không đọc vật thật. Đừng dùng để kiểm drift.</td></tr>
</tbody></table>
<p>Lệnh cũ <code>terraform refresh</code> đã bị đánh dấu lỗi thời (deprecated). Theo tài liệu, nó tương đương <code>apply -refresh-only -auto-approve</code>, tức ghi vào sổ mà không cho bạn xem trước.</p>

<h3>Chạy thử 2: mô phỏng một ngày có người bấm tay</h3>
<p><code>terraform_data</code> không có vật thật phía sau, nên Terraform không thể phát hiện drift trên nó. Phần này là <strong>mô phỏng</strong>: tệp <code>thuc-te.json</code> đóng vai dashboard, còn <code>drift.mjs</code> so ba bản. Nó đọc code và state <em>thật</em> do Terraform xuất ra. Nó giữ đúng quy tắc "đọc vật thật, ghi nhận khác biệt, rồi so với code" theo <a href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">tài liệu terraform plan</a>. Nó bỏ qua: nhận vật theo ID (ở đây khớp theo tên), giá trị do máy chủ tính, thay mới <code>-/+</code>.</p>
<p>Tệp <code>thuc-te.json</code>:</p>
<pre><code class="language-json">{
  "web": { "content": "198.51.100.7", "ttl": 1, "proxied": true },
  "api": { "content": "203.0.113.10", "ttl": 1, "proxied": false },
  "cdn": { "content": "203.0.113.20", "ttl": 300, "proxied": false },
  "test": { "content": "192.0.2.66", "ttl": 1, "proxied": false }
}</code></pre>
<p>So với code: <code>web</code> bị trỏ sang địa chỉ khác, <code>api</code> bị tắt proxy, <code>www</code> bị xoá, và có thêm <code>test</code>.</p>
<p>Tệp <code>drift.mjs</code>. Mỗi lần chạy nó ghi đè <code>drift-plan.json</code>; chỉ khi gọi kèm <code>refresh</code> nó mới sửa <code>state.json</code>:</p>
<pre><code class="language-javascript">// So ba bản: code (plan JSON), state (show JSON), thực tế (thuc-te.json).
// Cách gọi: node drift.mjs          chỉ báo cáo: ghi drift-plan.json, không đổi state.json
//           node drift.mjs refresh  chép thực tế vào state.json (như apply -refresh-only)
import fs from 'node:fs';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const byKey = (module) =&gt; Object.fromEntries((module?.resources ?? []).map((r) =&gt; [r.index, r.values.input]));

const stateDoc = load('state.json');
const code = byKey(load('code.json').planned_values.root_module);
const state = byKey(stateDoc.values.root_module);
const real = load('thuc-te.json');

const diff = (a, b) =&gt; Object.keys({ ...a, ...b }).filter((k) =&gt; a?.[k] !== b?.[k]);
const same = (a, b) =&gt; (a &amp;&amp; b ? diff(a, b).length === 0 : !a &amp;&amp; !b);

console.log('MÔ PHỎNG / SIMULATION (not real Terraform): rules from the docs of terraform plan -refresh-only');
const planJson = { resource_drift: [], resource_changes: [] };
for (const key of Object.keys({ ...code, ...state, ...real }).sort()) {
  const [c, s, r] = [code[key], state[key], real[key]];
  const address = &#96;terraform_data.record["&#36;{key}"]&#96;;
  let verdict;
  if (!c &amp;&amp; !s) verdict = 'UNMANAGED  Terraform never sees it';
  else if (!c &amp;&amp; s) verdict = 'REMOVE     removed from code; a normal apply would destroy it';
  else if (!s &amp;&amp; !r) verdict = 'CREATE     not in state, not in reality; apply would create it';
  else if (s &amp;&amp; !r) verdict = 'DELETED    outside; a normal plan would create it again';
  else if (same(c, r) &amp;&amp; same(s, r)) verdict = 'in sync';
  else if (same(c, r)) verdict = &#96;ADOPTED    code already says it; only state is old (&#36;{diff(s, r)})&#96;;
  else if (same(s, r)) verdict = &#96;PENDING    state = reality, code differs; apply would change &#36;{diff(c, r)}&#96;;
  else if (same(c, s)) verdict = &#96;DRIFT      changed outside; apply would revert &#36;{diff(c, r)}&#96;;
  else verdict = &#96;CONFLICT   code, state and reality all differ (&#36;{diff(c, r)})&#96;;
  console.log(&#96;&#36;{key.padEnd(5)} &#36;{verdict}&#96;);

  if (s &amp;&amp; !same(s, r)) planJson.resource_drift.push({ address, change: { actions: [r ? 'update' : 'delete'] } });
  if (c &amp;&amp; !same(c, r)) planJson.resource_changes.push({ address, change: { actions: [r ? 'update' : 'create'] } });
  if (!c &amp;&amp; s &amp;&amp; r) planJson.resource_changes.push({ address, change: { actions: ['delete'] } });
}
fs.writeFileSync('drift-plan.json', JSON.stringify(planJson, null, 2));
console.log(&#96;outside changes (refresh-only would list): &#36;{planJson.resource_drift.length}&#96;);
console.log(&#96;actions a normal apply would take: &#36;{planJson.resource_changes.length}&#96;);

if (process.argv[2] === 'refresh') {
  const resources = stateDoc.values.root_module.resources.filter((x) =&gt; real[x.index]);
  for (const x of resources) x.values.input = real[x.index];
  stateDoc.values.root_module.resources = resources;
  fs.writeFileSync('state.json', JSON.stringify(stateDoc, null, 2));
  console.log('state.json now records reality (the code is unchanged)');
}</code></pre>
<p>Xuất code và state ra JSON rồi chạy (vẫn để <code>ttl = 600</code> chưa apply):</p>
<pre><code class="language-bash">terraform plan -out=code.tfplan
terraform show -json code.tfplan &gt; code.json
terraform show -json &gt; state.json
node drift.mjs</code></pre>
<div class="out">$ node drift.mjs
MÔ PHỎNG / SIMULATION (not real Terraform): rules from the docs of terraform plan -refresh-only
api   DRIFT      changed outside; apply would revert proxied
cdn   PENDING    state = reality, code differs; apply would change ttl
test  UNMANAGED  Terraform never sees it
web   DRIFT      changed outside; apply would revert content
www   DELETED    outside; a normal plan would create it again
outside changes (refresh-only would list): 3
actions a normal apply would take: 4
exit code 0</div>
<p>Đọc từng dòng. <code>cdn</code> không phải drift, đó là việc của bạn đang chờ apply. Ba dòng <code>DRIFT</code>/<code>DELETED</code> là drift. <code>test</code> không lệnh plan nào chỉ ra cho bạn.</p>
<p>Nguy hiểm nằm ở con số 4. Giả sử <code>web</code> được đổi tay đêm qua để cứu một sự cố. Sáng nay bạn chỉ định sửa TTL của <code>cdn</code>, gõ apply, và địa chỉ cũ (đang hỏng) quay lại cùng lượt.</p>

<h3>Cái bẫy: ghi thực tế vào sổ chưa phải là sửa drift</h3>
<p>Nhiều người thấy <code>-refresh-only</code> báo lệch thì gõ <code>terraform apply -refresh-only</code> cho "hết lệch". Mô phỏng đúng việc đó bằng <code>node drift.mjs refresh</code>, rồi chạy lại <code>node drift.mjs</code>:</p>
<div class="out">…
state.json now records reality (the code is unchanged)
exit code 0
$ node drift.mjs
MÔ PHỎNG / SIMULATION (not real Terraform): rules from the docs of terraform plan -refresh-only
api   PENDING    state = reality, code differs; apply would change proxied
cdn   PENDING    state = reality, code differs; apply would change ttl
test  UNMANAGED  Terraform never sees it
web   PENDING    state = reality, code differs; apply would change content
www   CREATE     not in state, not in reality; apply would create it
outside changes (refresh-only would list): 0
actions a normal apply would take: 4
exit code 0</div>
<p>"outside changes" về 0, nhưng vẫn còn 4 việc apply sẽ làm. Sổ đã ghi theo thực tế, <em>code thì chưa</em>. Drift giờ trông y như thay đổi đang chờ, và dấu vết "ai đó đã sửa tay" không còn hiện ra ở lần kiểm sau.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy <code>apply -refresh-only</code> rồi báo "đã xử lý drift".</strong> Lệnh này chỉ sửa sổ. Lần apply thường kế tiếp vẫn kéo vật thật về theo code, lúc đó có thể chẳng ai còn nhớ vì sao. Cách tránh: lưu kết quả <code>plan -refresh-only</code> vào phiếu việc trước, quyết định bên nào đúng, sửa code nếu cần, và chỉ coi là xong khi <code>plan</code> <em>thường</em> không còn đề xuất gì ngoài ý muốn và lượt kiểm drift báo sạch. Lệnh này vẫn có chỗ dùng đúng: ở bước <em>cuối</em>, sau khi đã quyết định (mục ngay dưới).</p></div>

<h3>Hai hướng xử lý: sửa code theo thực tế, hay ép thực tế theo code</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Dừng apply</span><span class="lz-d">Báo cả đội. Lưu bản plan và danh sách địa chỉ bị lệch.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Hỏi ai, vì sao</span><span class="lz-d">Xem nhật ký của nhà cung cấp, phiếu sự cố, kênh chat của đội.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Quyết định</span><span class="lz-d">Từng vật một: giữ thay đổi hay bỏ.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Sửa qua PR</span><span class="lz-d">Giữ: sửa code, gộp PR. Bỏ: apply. Cả hai đều có người xem plan.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Ghi state, kiểm lại</span><span class="lz-d"><code>apply</code> hoặc <code>apply -refresh-only</code>, rồi chạy lại lượt kiểm. Thấy CLEAN mới đóng phiếu, ghi cách ngăn lần sau.</span></div>
</div>
<table><thead><tr><th>Quyết định</th><th>Khi nào</th><th>Làm gì</th></tr></thead><tbody>
<tr><td>Ép thực tế theo code</td><td>Thay đổi tay sai, thử xong quên, hoặc đáng ngờ</td><td><code>plan</code>, đọc kỹ, <code>apply</code></td></tr>
<tr><td>Sửa code theo thực tế</td><td>Bản sửa tay đúng và cần giữ</td><td>Sửa giá trị trong code, PR, plan không còn đòi trả lại; gộp xong thì ghi state (xem dưới bảng)</td></tr>
<tr><td>Đã xoá tay và xoá là đúng</td><td>Vật không còn cần</td><td>Bỏ nó khỏi code (nếu không, plan sẽ tạo lại), rồi ghi state</td></tr>
<tr><td>Thuộc tính do hệ thống khác quản</td><td>Ví dụ bộ tự co giãn đổi số máy</td><td><code>ignore_changes</code> cho đúng thuộc tính đó (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>), ghi lý do. Chỉ hết đề xuất sửa, <strong>không</strong> hết bị lượt kiểm báo (xem mục "Plan định kỳ")</td></tr>
<tr><td>Vật không được quản</td><td>Ai đó tạo thêm</td><td>Tìm chủ; cần giữ thì import (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>), không thì xoá có ghi lại</td></tr>
</tbody></table>
<h4>Gộp PR chưa phải là xong: state còn phải được cập nhật</h4>
<p>Nhận thay đổi vào code xong, code và vật thật đã khớp, nên <code>plan</code> thường báo <code>No changes</code> và trả mã 0. Nhưng state đã lưu vẫn giữ giá trị cũ. Mỗi lần plan, Terraform lại thấy vật thật khác sổ và ghi điều đó vào <code>resource_drift</code> của plan JSON. Lượt kiểm hằng đêm ở dưới đọc trường này, nên vẫn trả <code>ATTENTION</code> dù bạn tưởng đã xong.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Sau khi gộp PR</span><span class="lz-t">xem plan</span><span class="lz-d"><code>terraform plan</code> và <code>terraform plan -refresh-only</code>: mọi địa chỉ hiện ra đều đã có quyết định.</span></div>
<div class="lz-step"><span class="lz-k">Ghi sổ</span><span class="lz-t">apply</span><span class="lz-d">Còn việc phải làm thì <code>terraform apply</code>. Chỉ còn sổ cũ thì <code>terraform apply -refresh-only</code>. Đọc rồi mới gõ <code>yes</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nghiệm thu</span><span class="lz-t">kiểm lại</span><span class="lz-d"><code>./kiem-drift.sh</code> in <code>RESULT: CLEAN</code> thì đóng phiếu.</span></div>
</div>
<p>Đây là cách dùng đúng của <code>apply -refresh-only</code>, ngược với cái bẫy ở trên: ở đó nó được chạy <em>thay cho</em> quyết định, còn ở đây chạy <em>sau</em> quyết định, khi code đã nói đúng. Nó ghi <em>mọi</em> thay đổi bên ngoài trong bản plan đó, nên còn một vật chưa quyết thì chưa chạy.</p>
<p>Ví dụ đo thật, trong một thư mục riêng với provider <code>local</code> (cần mạng để tải; <code>terraform_data</code> không tạo ra drift được). Tệp <code>main.tf</code>:</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "2.9.1" }
  }
}

resource "local_file" "note" {
  filename = "note.txt"
  content  = "hello"
}</code></pre>
<p><code>apply</code> xong, xoá tay <code>note.txt</code>, rồi xoá luôn khối <code>resource</code> khỏi <code>main.tf</code> (quyết định: xoá là đúng). Chép <code>kiem-drift.sh</code> và <code>phan-loai.mjs</code> (mục "Plan định kỳ") vào đó. Output rút gọn:</p>
<div class="out">$ terraform plan -detailed-exitcode -no-color
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
exit code 0
$ ./kiem-drift.sh .
outside change  local_file.note (delete)
terraform plan exit code: 0
RESULT: ATTENTION
exit code 2
$ terraform apply -refresh-only -auto-approve -no-color
…
  # local_file.note has been deleted
…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
exit code 0
$ ./kiem-drift.sh .
nothing to report
terraform plan exit code: 0
RESULT: CLEAN
exit code 0</div>
<p>Plan trả 0 mà script trả 2; ghi sổ xong script mới trả 0.</p>
<p>Thử hướng "nhận vào code" cho <code>web</code>: bắt đầu lại từ state cũ, đổi <code>content</code> của <code>web</code> trong <code>main.tf</code> thành <code>198.51.100.7</code>, xuất lại hai tệp JSON:</p>
<div class="out">$ node drift.mjs
MÔ PHỎNG / SIMULATION (not real Terraform): rules from the docs of terraform plan -refresh-only
api   DRIFT      changed outside; apply would revert proxied
cdn   PENDING    state = reality, code differs; apply would change ttl
test  UNMANAGED  Terraform never sees it
web   ADOPTED    code already says it; only state is old (content)
www   DELETED    outside; a normal plan would create it again
outside changes (refresh-only would list): 3
actions a normal apply would take: 3
exit code 0</div>
<p><code>web</code> thành <code>ADOPTED</code>: code đã nói đúng thực tế, chỉ sổ còn cũ. Số việc apply sẽ làm giảm từ 4 xuống 3. Sổ vẫn cũ cho tới khi bạn ghi state như mục trên. Làm xong thí nghiệm, trả <code>main.tf</code> về như lúc đầu (<code>web</code> = <code>203.0.113.10</code>, <code>cdn</code> <code>ttl = 300</code>).</p>
<div class="callout warn"><p><strong>Nếu vật lệch là thứ chứa dữ liệu thì sao?</strong> Có thuộc tính đổi xong là Terraform phải xoá rồi tạo lại (<code>-/+</code>). "Ép thực tế theo code" lúc đó có thể là mất đĩa hay mất bucket. Đọc ký hiệu trong plan trước khi gõ <code>yes</code>, đừng apply cho "hết đỏ".</p></div>

<h3>Check block: soi thứ Terraform không quản</h3>
<p><strong>check block</strong> (khối <code>check</code>, có từ Terraform 1.5) là một câu khẳng định được kiểm mỗi lần plan và apply. Tệp <code>check.tf</code> ở trên đòi máy chủ không cho root đăng nhập SSH. Ở lab, <code>may-chu.json</code> do bạn viết tay; ngoài đời phải có một bước thu thập nó từ máy thật, nếu không check chỉ soi một tệp cũ. Đổi <code>"no"</code> thành <code>"yes"</code> rồi plan:</p>
<div class="out">…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.

Warning: Check block assertion failed

  on check.tf line 4, in check "ssh_root_login":
   4:     condition     = jsondecode(file("&#36;{path.module}/may-chu.json")).permitrootlogin == "no"
    ├────────────────
    │ path.module is "."

The server allows root login over SSH; the baseline says no.
exit code 0</div>
<p>Cảnh báo hiện ra, nhưng <code>No changes</code> và <strong>mã thoát vẫn 0</strong>. Tài liệu ghi rõ: check hỏng chỉ sinh cảnh báo (warning), không chặn thao tác. Một job CI (việc chạy tự động trên máy chủ build) chỉ nhìn mã thoát sẽ báo xanh. Muốn bắt được, phải đọc trường <code>checks</code> trong plan dạng JSON.</p>
<p>Thử xong, đổi <code>may-chu.json</code> về <code>"no"</code>.</p>
<p>Với dịch vụ thật, tài liệu cho phép đặt một <code>data</code> bên trong <code>check</code>, ví dụ gọi trang web của bạn (khi dùng thật, ghim phiên bản provider <code>http</code> trong <code>required_providers</code>, cách làm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">bài 2.3</a>). Đừng đặt vào <code>drift62</code>: tạo thư mục riêng <code>~/iac-lab/drift62-cloud</code> và lưu khối này thành <code>check-http.tf</code> ở đó:</p>
<pre><code class="language-hcl">check "site_is_up" {
  data "http" "home" {
    url = "https://your-test-domain.example/"
  }

  assert {
    condition     = data.http.home.status_code == 200
    error_message = "The home page did not answer 200."
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải được provider <code>http</code>) — trên máy bạn, cần thấy:</strong> sau <code>terraform init</code>, plan không cảnh báo khi trang trả 200, và có <code>Warning: Check block assertion failed</code> khi trả mã khác. Đạt khi bạn thấy cả hai trường hợp với địa chỉ thử của mình.</p></div>

<h3>Plan định kỳ: cho máy đi tuần mỗi đêm</h3>
<p>Drift để càng lâu càng khó hỏi ra ai sửa. Vì thế đội cho CI (hệ thống tự chạy việc khi có sự kiện hoặc theo lịch) chạy plan hằng đêm:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Theo lịch</span><span class="lz-t">init + plan</span><span class="lz-d">Có <code>-detailed-exitcode</code> và lưu plan. Không bao giờ apply.</span></div>
<div class="lz-step"><span class="lz-k">Đọc JSON</span><span class="lz-t">phân loại</span><span class="lz-d">resource_drift, resource_changes, checks.</span></div>
<div class="lz-step"><span class="lz-k">0 / 2 / 1</span><span class="lz-t">ba kết cục</span><span class="lz-d">Sạch; cần người xem; bản thân lượt kiểm hỏng.</span></div>
<div class="lz-step"><span class="lz-k">Báo</span><span class="lz-t">một phiếu việc</span><span class="lz-d">Có người chịu trách nhiệm đọc và đóng.</span></div>
</div>
<p>Trong plan JSON, <code>resource_drift</code> là những thay đổi Terraform thấy khi so vật thật với sổ cũ; <code>resource_changes</code> là việc nó định làm. <code>phan-loai.mjs</code> chỉ in <em>địa chỉ và hành động</em>, không in giá trị, vì giá trị có thể là bí mật:</p>
<p>Tệp <code>phan-loai.mjs</code> (trong <code>drift62</code>):</p>
<pre><code class="language-javascript">// Đọc plan JSON, chỉ in địa chỉ và hành động (không bao giờ in giá trị).
// Mã thoát: 0 = không có gì cần người xử, 2 = cần người xem.
// Tuỳ chọn: chap-nhan.json cạnh script này: { "địa chỉ": "lý do" }.
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const listFile = new URL('chap-nhan.json', import.meta.url);
const accepted = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : {};
const drifted = new Set((plan.resource_drift ?? []).map((d) =&gt; d.address));
const busy = ({ change }) =&gt; !['no-op', 'read'].includes(change.actions.join('+'));
const planned = new Set((plan.resource_changes ?? []).filter(busy).map((rc) =&gt; rc.address));
const lines = [];
const notes = [];

for (const d of plan.resource_drift ?? []) {
  const action = d.change.actions.join('+');
  const text = &#96;outside change  &#36;{d.address} (&#36;{action})&#96;;
  // chấp nhận: chỉ địa chỉ có trong danh sách, chỉ update, và plan không định làm gì với nó
  if (Object.hasOwn(accepted, d.address) &amp;&amp; action === 'update' &amp;&amp; !planned.has(d.address)) {
    notes.push(&#96;note, accepted: &#36;{d.address} (&#36;{accepted[d.address]})&#96;);
  } else lines.push(text);
}
for (const rc of plan.resource_changes ?? []) {
  if (!busy(rc)) continue;
  const action = rc.change.actions.join('+');
  const why = drifted.has(rc.address) ? 'after outside change' : 'no outside change seen';
  lines.push(&#96;planned &#36;{action.padEnd(14)}&#36;{rc.address} (&#36;{why})&#96;);
}
for (const check of plan.checks ?? []) {
  if (check.status !== 'pass') lines.push(&#96;check &#36;{check.status.padEnd(10)}&#36;{check.address.to_display}&#96;);
}

console.log([...lines, ...notes].join('&#92;n') || 'nothing to report');
process.exitCode = lines.length ? 2 : 0;</code></pre>
<p>Giờ chạy nó trên <code>drift-plan.json</code> mà mô phỏng sinh ra (cùng hình dạng, nhưng <strong>không phải</strong> plan thật). Hai thí nghiệm trước (<code>refresh</code> và nhận vào code) đã ghi đè <code>drift-plan.json</code>, nên phải dựng lại tình huống ban đầu:</p>
<ol>
<li>Trong <code>main.tf</code>: <code>web</code> là <code>203.0.113.10</code>, còn <code>ttl</code> của <code>cdn</code> để <code>600</code>, không apply.</li>
<li><code>may-chu.json</code> là <code>"no"</code>.</li>
<li>Chạy lại ba lệnh xuất và <code>node drift.mjs</code> (lệnh này lấy lại <code>state.json</code> thật, bỏ bản mà <code>refresh</code> đã sửa), rồi mới phân loại:</li>
</ol>
<pre><code class="language-bash">terraform plan -out=code.tfplan
terraform show -json code.tfplan &gt; code.json
terraform show -json &gt; state.json
node drift.mjs
node phan-loai.mjs drift-plan.json</code></pre>
<p>Output của lệnh cuối. Đúng tình huống thì <code>node drift.mjs</code> báo 3 thay đổi bên ngoài và 4 việc:</p>
<div class="out">$ node phan-loai.mjs drift-plan.json
outside change  terraform_data.record["api"] (update)
outside change  terraform_data.record["web"] (update)
outside change  terraform_data.record["www"] (delete)
planned update        terraform_data.record["api"] (after outside change)
planned update        terraform_data.record["cdn"] (no outside change seen)
planned update        terraform_data.record["web"] (after outside change)
planned create        terraform_data.record["www"] (after outside change)
exit code 2</div>
<p>Chữ "no outside change seen" chỉ có nghĩa là không thấy thay đổi bên ngoài ở địa chỉ đó. Nó thường là code chưa apply, nhưng cũng có thể do đổi phiên bản provider. Người đọc vẫn phải xem plan.</p>

<h4>ignore_changes không làm job hết đỏ</h4>
<p><code>ignore_changes</code> chỉ chặn Terraform <em>đề xuất sửa</em> thuộc tính đó. Thay đổi bên ngoài vẫn nằm trong <code>resource_drift</code>: đọc mã nguồn Terraform 1.5.7 thì phần lập danh sách này không xét tới <code>ignore_changes</code> (bài chưa chạy thử đúng trường hợp này). Vì vậy bộ tự co giãn đổi số máy từ 2 lên 5 thì plan không đề xuất gì, nhưng script vẫn trả 2 mỗi đêm cho tới khi state được cập nhật. Có hai cách xử:</p>
<ul>
<li><strong>Cập nhật state sau khi đã xem:</strong> <code>terraform apply -refresh-only</code>, đọc, rồi <code>yes</code>. Hợp với thay đổi hiếm. Giá trị đổi lần nữa thì job lại đỏ.</li>
<li><strong>Khai địa chỉ được chấp nhận kèm lý do</strong> trong <code>chap-nhan.json</code>, đặt cạnh <code>phan-loai.mjs</code> và sửa qua PR. Script chỉ ghi chú, không trả 2.</li>
</ul>
<p><code>resource_drift</code> không cho biết thuộc tính nào đang được ignore; muốn biết thuộc tính nào đã đổi phải tự so <code>before</code> với <code>after</code>. Script trong bài không so, mà chấp nhận theo địa chỉ với hai điều kiện: hành động là <code>update</code>, và plan không định làm gì với địa chỉ đó. Cái giá: mọi thay đổi bên ngoài khác ở địa chỉ ấy mà không sinh đề xuất cũng bị hạ xuống thành ghi chú. Danh sách càng ngắn càng tốt, và mỗi state nên có danh sách riêng.</p>
<p>Thử bằng một plan JSON <strong>viết tay</strong> (không phải của Terraform). Tệp <code>plan-mau.json</code>:</p>
<pre><code class="language-json">{
  "resource_drift": [
    { "address": "example_group.web", "change": { "actions": ["update"] } }
  ],
  "resource_changes": [
    { "address": "example_group.web", "change": { "actions": ["no-op"] } },
    { "address": "example_disk.data", "change": { "actions": ["delete", "create"] } }
  ]
}</code></pre>
<p>Chạy lần đầu khi chưa có danh sách, rồi tạo <code>chap-nhan.json</code>:</p>
<pre><code class="language-json">{ "example_group.web": "autoscaler owns the size, see ignore_changes" }</code></pre>
<div class="out">$ node phan-loai.mjs plan-mau.json
outside change  example_group.web (update)
planned delete+create example_disk.data (no outside change seen)
exit code 2
$ node phan-loai.mjs plan-mau.json
planned delete+create example_disk.data (no outside change seen)
note, accepted: example_group.web (autoscaler owns the size, see ignore_changes)
exit code 2
# example_disk.data removed from plan-mau.json
$ node phan-loai.mjs plan-mau.json
note, accepted: example_group.web (autoscaler owns the size, see ignore_changes)
exit code 0</div>
<p>Lần một: cả hai dòng đều tính. Lần hai: <code>example_group.web</code> chỉ còn là ghi chú, nhưng việc xoá rồi tạo lại đĩa (<code>delete+create</code>) vẫn làm mã thoát là 2. Lần ba: trong <code>plan-mau.json</code>, xoá dòng <code>example_disk.data</code> VÀ dấu phẩy ở cuối dòng ngay trên nó thì còn mỗi ghi chú, mã 0. Thử xong, xoá <code>chap-nhan.json</code>.</p>
<p><code>kiem-drift.sh</code> gói cả lượt kiểm. Lưu nó trong <code>drift62</code>, cạnh <code>phan-loai.mjs</code>, rồi <code>chmod +x kiem-drift.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Kiểm drift hằng đêm cho một state. Không bao giờ apply.
# Cách gọi: ./kiem-drift.sh &lt;thư-mục-terraform&gt;
# Mã thoát: 0 = sạch, 2 = cần người xem, 1 = chính lượt kiểm bị hỏng.
set -u
dir=&#36;{1:?usage: kiem-drift.sh &lt;terraform-dir&gt;}
here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT # tệp plan có thể chứa bí mật

fail() {
  echo "RESULT: ERROR (the check did not run to the end)"
  cat "$tmp/log" &gt;&amp;2
  exit 1
}

terraform -chdir="$dir" init -input=false -no-color &gt;"$tmp/log" 2&gt;&amp;1 || fail
terraform -chdir="$dir" plan -input=false -no-color -lock-timeout=5m &#92;
  -detailed-exitcode -out="$tmp/plan.bin" &gt;"$tmp/log" 2&gt;&amp;1
plan_code=$?
if [ "$plan_code" -ne 0 ] &amp;&amp; [ "$plan_code" -ne 2 ]; then fail; fi

terraform -chdir="$dir" show -json "$tmp/plan.bin" &gt;"$tmp/plan.json" 2&gt;"$tmp/log" || fail
node "$here/phan-loai.mjs" "$tmp/plan.json"
report_code=$?
if [ "$report_code" -ne 0 ] &amp;&amp; [ "$report_code" -ne 2 ]; then fail; fi

echo "terraform plan exit code: $plan_code"
if [ "$plan_code" -eq 2 ] || [ "$report_code" -eq 2 ]; then
  echo "RESULT: ATTENTION"
  exit 2
fi
echo "RESULT: CLEAN"</code></pre>
<p>Bốn tình huống chạy thật. Một, mọi thứ khớp (trả <code>ttl</code> của <code>cdn</code> về 300 trước):</p>
<div class="out">$ ./kiem-drift.sh .
nothing to report
terraform plan exit code: 0
RESULT: CLEAN
exit code 0</div>
<p>Hai, <code>ttl = 600</code> chưa apply:</p>
<div class="out">$ ./kiem-drift.sh .
planned update        terraform_data.record["cdn"] (no outside change seen)
terraform plan exit code: 2
RESULT: ATTENTION
exit code 2</div>
<p>Ba, code khớp nhưng check hỏng. Terraform trả 0, script vẫn trả 2:</p>
<div class="out">$ ./kiem-drift.sh .
check fail      check.ssh_root_login
terraform plan exit code: 0
RESULT: ATTENTION
exit code 2</div>
<p>Bốn, xoá <code>may-chu.json</code> để lượt kiểm tự hỏng:</p>
<div class="out">$ ./kiem-drift.sh .
RESULT: ERROR (the check did not run to the end)
…
Error: Invalid function argument

  on check.tf line 4, in check "ssh_root_login":
…
Invalid value for "path" parameter: no file exists at "./may-chu.json"; this
function works only with files that are distributed as part of the
configuration source code, so if this file will be created by a resource in
this configuration you must instead obtain this result from an attribute of
that resource.
exit code 1</div>
<p>Phân biệt 1 và 2 rất quan trọng. "Không kiểm được" (token hết hạn, state đang bị khoá, mạng đứt) mà bị coi là "sạch" thì bạn mù mà tưởng mình đang canh.</p>

<h3>Đưa vào GitHub Actions</h3>
<p>Bố cục giả định: <code>infra/dns/</code> là một state (đã có backend từ xa, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>), hai script nằm trong <code>ci/</code>. Nhiều state thì chạy cho từng cái (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-4-cau-truc">bài 5.4</a>).</p>
<pre><code class="language-yaml">name: drift
on:
  schedule:
    - cron: "17 22 * * *" # giờ UTC: tức 05:17 sáng hôm sau ở Việt Nam
  workflow_dispatch:

permissions:
  contents: read
  issues: write

concurrency:
  group: drift-prod-dns

jobs:
  plan:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }}
      AWS_ACCESS_KEY_ID: &#36;{{ secrets.STATE_ACCESS_KEY_ID }}
      AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.STATE_SECRET_ACCESS_KEY }}
      GH_TOKEN: &#36;{{ github.token }}
    steps:
      - uses: actions/checkout@v7.0.1
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - name: Check drift
        id: drift
        run: |
          set +e
          ./ci/kiem-drift.sh infra/dns &gt; summary.txt
          echo "code=$?" &gt;&gt; "$GITHUB_OUTPUT"
          cat summary.txt
      - name: Open or update the issue
        if: steps.drift.outputs.code == '2'
        run: |
          number=$(gh issue list --state open --search "Drift in infra/dns in:title" &#92;
            --json number --jq '.[0].number // empty')
          if [ -n "$number" ]; then
            gh issue comment "$number" --body-file summary.txt
          else
            gh issue create --title "Drift in infra/dns" --body-file summary.txt
          fi
      - name: Turn the run red
        if: steps.drift.outputs.code != '0'
        run: exit 1</code></pre>
<p>Tệp này đã qua <code>actionlint</code> và đọc lại bằng <code>js-yaml</code> trên máy soạn:</p>
<div class="out">$ terraform fmt -check -diff cloud lab
exit code 0
$ actionlint drift.yml
exit code 0
$ shellcheck lab/kiem-drift.sh
exit code 0
$ node doc-yaml.mjs
top-level keys: name, on, permissions, concurrency, jobs
steps: 5</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không chạy GitHub Actions, không có backend hay token thật) — trên máy bạn, cần thấy:</strong> bấm <em>Run workflow</em> khi chưa sửa gì thì job xanh; sửa tay một bản ghi ở zone thử rồi chạy lại thì job đỏ và có một issue (phiếu việc) tên "Drift in infra/dns"; chạy thêm lần nữa thì thêm bình luận, không mở issue thứ hai. Đạt khi đúng cả ba.</p></div>
<ul>
<li>Nếu dùng <code>chap-nhan.json</code>, đặt nó trong <code>ci/</code> cạnh script.</li>
<li><code>terraform_wrapper: false</code>: bỏ lớp bọc mà <code>setup-terraform</code> bật mặc định, để script nhận thẳng mã thoát của Terraform.</li>
<li><code>set +e</code>: shell mặc định của bước là <code>bash -e</code>, gặp mã khác 0 là dừng ngay, trong khi 2 là kết quả ta cần đọc.</li>
<li>Lịch tính theo UTC, chỉ chạy trên nhánh mặc định, có thể trễ khi hệ thống đông. Kho công khai không có hoạt động 60 ngày thì lịch bị tắt tự động. Đọc thêm: <a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">schedule trễ tới đâu</a>.</li>
<li>Token chỉ quyền đọc DNS của đúng zone. Quyền với state phải đủ để lấy khoá. Đừng tắt khoá bằng <code>-lock=false</code> cho tiện.</li>
<li>State có biến bắt buộc thì cấp qua biến môi trường <code>TF_VAR_tên_biến</code>; thiếu thì lượt kiểm trả 1, không phải "sạch".</li>
<li>Kho công khai thì log và issue ai cũng đọc được. Địa chỉ tài nguyên cũng là thông tin; để việc này ở kho riêng tư.</li>
<li>Bài ghim theo thẻ phiên bản cho dễ đọc; ở công ty thường ghim action theo SHA (mã commit).</li>
</ul>

<h3>Thử với một bản ghi thật ở zone thử</h3>
<p>Dùng tên miền thử và token phạm vi hẹp của bài 0.1, không dùng tên miền đang chạy web.</p>
<p>Làm trong thư mục riêng, ví dụ <code>~/iac-lab/drift62-cloud</code> (cùng chỗ với <code>check-http.tf</code> nếu bạn đã thử). Đừng chép vào <code>drift62</code>: tệp dưới đây cũng tên <code>main.tf</code> và sẽ đè mất <code>main.tf</code> của lab. Tệp <code>main.tf</code> của thư mục mới:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # đọc biến CLOUDFLARE_API_TOKEN

variable "zone_id" {
  type = string # ID của zone THỬ
}

variable "test_zone" {
  type = string # ví dụ: your-test-domain.example
}

resource "cloudflare_dns_record" "drift_demo" {
  zone_id = var.zone_id
  name    = "drift-demo.&#36;{var.test_zone}"
  type    = "A"
  content = "203.0.113.10"
  ttl     = 300
  proxied = false
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/drift62-cloud
export CLOUDFLARE_API_TOKEN=...   <span class="tok-comment"># token của zone THỬ, đừng ghi vào tệp</span>
export TF_VAR_zone_id=...          <span class="tok-comment"># hai biến của zone THỬ</span>
export TF_VAR_test_zone=...
terraform init
terraform apply
<span class="tok-comment"># Giờ vào dashboard: đổi TTL hoặc nội dung của drift-demo, thêm tay một bản ghi khác</span>
terraform plan -refresh-only -detailed-exitcode
terraform plan -detailed-exitcode</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải được provider Cloudflare và không có tài khoản) — trên máy bạn, cần thấy:</strong> lệnh <code>-refresh-only</code> nêu <code>cloudflare_dns_record.drift_demo</code> đã đổi bên ngoài; plan thường đề xuất <code>~</code> đưa về giá trị trong code; bản ghi bạn thêm tay không xuất hiện ở đâu cả. Đạt khi bạn thấy đủ ba điều, rồi <code>terraform destroy</code> và xoá tay bản ghi thêm.</p></div>

<h3>Góc kẻ xấu: bản ghi mà Terraform không bao giờ kể cho bạn</h3>
<p>Giả định: token DNS bị lộ. Kẻ xấu <em>thêm</em> một tên miền con trỏ về máy của họ để dựng trang đăng nhập giả. Plan đêm nay vẫn <code>CLEAN</code>, vì bản ghi mới không có trong state. Kịch bản thứ hai: họ tắt proxy của một bản ghi, và địa chỉ IP máy gốc lộ ra.</p>
<ul>
<li>Đối chiếu <em>toàn bộ</em> danh sách bản ghi lấy qua API với danh sách trong state. Cách đọc hết mọi trang đã làm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>.</li>
<li>Xem <strong>audit log</strong> (nhật ký kiểm toán). Theo tài liệu Cloudflare, nó ghi thao tác của người dùng qua cả dashboard lẫn API.</li>
<li>Nếu nghi bị xâm nhập: giữ bằng chứng, thu hồi token, rồi mới sửa. Apply vội làm mất trạng thái bạn cần điều tra.</li>
</ul>

<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com đang là một VPS, Docker Compose và script deploy chạy tay. Đã có hai bài học cùng họ với drift. Script deploy chưa bao giờ đẩy thay đổi cấu hình nginx lên máy, vì tệp đó được gắn từ ngoài vào container (bind-mount), không nằm trong ảnh: repo nói một đằng, máy chạy một nẻo. Và một tệp cấu hình sshd tên <code>70-…</code> đã thua tệp <code>50-cloud-init</code>: "đã ghi" không đồng nghĩa "có hiệu lực".</p>
<p>Terraform không soi được nội dung tệp trên VPS nếu nó không quản. Việc rẻ nhất làm được ngay là so mã băm (dấu vân tay của tệp) giữa repo và máy. Về sau, Ansible với <code>--check --diff</code> làm việc này cho cả máy (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">bài 7.2</a>).</p>
<pre><code class="language-bash">sha256sum nginx.conf                                  <span class="tok-comment"># trong repo (macOS: shasum -a 256)</span>
ssh you@your-server sha256sum /path/to/nginx.conf     <span class="tok-comment"># trên máy chủ</span></code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (không có máy chủ) — trên máy bạn, cần thấy:</strong> hai chuỗi băm giống hệt nhau. Khác nhau nghĩa là repo và máy đã lệch. Kể cả giống nhau, vẫn phải kiểm tiến trình đã nạp tệp đó.</p></div>
<p>Khi nào đáng dựng kiểm drift hằng đêm? Khi đã có state quản thứ quan trọng và có hơn một người (hoặc hơn một công cụ) sửa được. Một mình, vài bản ghi DNS ít đổi: chạy <code>plan</code> tay trước mỗi lần apply là đủ.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Quyền trên console của prod chủ yếu là chỉ đọc. Có đường khẩn cấp để sửa tay, kèm quy định đưa thay đổi về code ngay sau đó.</li>
<li>Mọi thay đổi đi qua PR có bản plan đính kèm (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">bài 1.4</a>). Plan có thứ không phải của PR thì dừng lại hỏi.</li>
<li>Kiểm drift định kỳ cho từng state, cảnh báo vào một kênh có người trực. Cảnh báo kêu mãi mà không ai xử thì sẽ bị lờ đi.</li>
<li>HCP Terraform (dịch vụ quản lý của HashiCorp) có tính năng phát hiện drift ở gói trả phí; GitOps cho cụm Kubernetes tự so liên tục (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-4-gitops">bài 11.4</a>).</li>
<li>Intern tuần đầu ở dự án nhận lại: hãy chạy plan chỉ để đọc, nếu được phép. Thấy thay đổi lạ thì báo người hướng dẫn, <strong>không apply</strong>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "Drift là gì, phát hiện bằng cách nào?"</strong> Trả lời mẫu: vật thật bị đổi ngoài Terraform; dùng <code>plan -refresh-only</code> để xem, <code>plan</code> để biết apply sẽ làm gì. Hỏi tiếp: "Vì sao hai lệnh có thể trả mã thoát khác nhau?" Lỗi hay gặp: gọi mọi plan khác rỗng là drift.</p>
<p><strong>2 (fresher). "Thấy drift thì apply luôn được không?"</strong> Trả lời mẫu: chưa; tìm ai sửa và vì sao, rồi chọn trả lại hoặc đưa vào code. Hỏi tiếp: "Vì sao bản sửa tay có thể đang giữ web sống?" Lỗi hay gặp: "cứ apply vì code là nguồn sự thật".</p>
<p><strong>3 (1–2 năm). "Dựng cảnh báo drift thế nào?"</strong> Trả lời mẫu: job theo lịch, <code>-detailed-exitcode</code>, tách lỗi khỏi thay đổi, đọc plan JSON, không apply, token quyền hẹp, không in bí mật. Hỏi tiếp: "Job xanh cả tháng, làm sao biết nó còn chạy thật?" Lỗi hay gặp: không xử lý mã 1; quên lịch có thể bị tắt.</p>
<p><strong>4 (3+ năm). "Drift detection của Terraform bỏ sót gì?"</strong> Trả lời mẫu: vật không có trong state, thuộc tính provider không đọc về, thuộc tính trong <code>ignore_changes</code> sẽ không bị đề xuất sửa (dù vẫn hiện trong <code>resource_drift</code>), nội dung bên trong máy chủ. Bù bằng đối chiếu kiểm kê, audit log, công cụ cấu hình, giới hạn quyền. Hỏi tiếp: "Vì sao không chặn hẳn sửa tay?" Lỗi hay gặp: tin "plan sạch nghĩa là hạ tầng đúng".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng <code>drift62</code> với các tệp trong bài, <code>init</code>, <code>apply</code>. Đổi <code>ttl</code> của <code>cdn</code> thành 600, chạy hai loại plan và ghi lại hai mã thoát.</li>
<li>Xuất <code>code.json</code>, <code>state.json</code>, chạy <code>node drift.mjs</code>. Trước khi chạy, tự đoán nhãn của năm dòng.</li>
<li>Đổi <code>content</code> của <code>web</code> trong code thành <code>198.51.100.7</code>, xuất lại, chạy lại.</li>
<li>Trả <code>main.tf</code> về ban đầu. Đổi <code>may-chu.json</code> thành <code>"yes"</code>, chạy <code>./kiem-drift.sh .</code>, rồi <code>echo $?</code>.</li>
<li>Viết ba dòng: với <code>api</code> và <code>test</code> bạn sẽ hỏi ai, câu gì, trước khi quyết định.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 ra 0 và 2; bước 3 có dòng <code>web   ADOPTED</code> và <code>actions a normal apply would take: 3</code>; bước 4 in <code>check fail      check.ssh_root_login</code> và mã thoát 2.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Drift (trôi lệch)</span><span class="v">Vật thật bị đổi không qua Terraform.</span></div>
<div class="kv"><span class="k">Refresh (đọc lại)</span><span class="v">Hỏi nhà cung cấp tình trạng hiện tại của các vật trong state.</span></div>
<div class="kv"><span class="k">Refresh-only plan (plan chỉ cập nhật sổ)</span><span class="v">Cho xem sổ cần sửa gì để khớp thực tế, không đổi hạ tầng.</span></div>
<div class="kv"><span class="k">Pending change (thay đổi đang chờ)</span><span class="v">Code đã đổi nhưng chưa apply.</span></div>
<div class="kv"><span class="k">Unmanaged (không được quản)</span><span class="v">Vật tồn tại nhưng không có trong state.</span></div>
<div class="kv"><span class="k">check block (khối kiểm)</span><span class="v">Câu khẳng định, hỏng thì cảnh báo chứ không chặn.</span></div>
<div class="kv"><span class="k">Audit log (nhật ký kiểm toán)</span><span class="v">Ghi ai làm gì, lúc nào trên tài khoản.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nhìn đủ ba bản (code, state, vật thật) rồi mới gọi một khác biệt là drift.</li>
<li><code>-refresh-only</code> không thấy code chưa apply, và không lệnh plan nào thấy vật ngoài state.</li>
<li><code>apply -refresh-only</code> chỉ sửa sổ; code chưa đổi thì lần apply sau vẫn kéo vật thật về.</li>
<li>Mỗi vật lệch cần một quyết định có người chịu trách nhiệm: trả lại, nhận vào code, bỏ qua có lý do, hoặc import.</li>
<li>Quyết xong còn phải ghi state và thấy lượt kiểm báo CLEAN; <code>ignore_changes</code> một mình không làm được việc đó.</li>
<li>Lượt kiểm hằng đêm phải tách ba kết cục sạch / cần xem / hỏng, và đọc cả <code>checks</code>.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/tutorials/state/resource-drift" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform tutorial — Manage resource drift</span><span class="lc-sub">Làm theo một ví dụ drift trên tài nguyên cloud thật.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">terraform plan — tham chiếu lệnh</span><span class="lc-sub">-refresh-only, -refresh=false, -detailed-exitcode, -lock-timeout.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/checks" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Terraform — Checks</span><span class="lc-sub">Vì sao check chỉ cảnh báo, và cách đặt data bên trong.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform — JSON output format</span><span class="lc-sub">Ý nghĩa của resource_drift và resource_changes.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/fundamentals/account/account-security/audit-logs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Audit logs</span><span class="lc-sub">Tìm ai đã đổi gì trên tài khoản.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Upgrading Terraform and providers without surprises|||6.3 — Nâng cấp Terraform và provider không bất ngờ",
      slug: "iac-6-3-nang-cap",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc changelog, nâng từng bậc, dùng plan JSON chặn bản nâng cấp đòi xoá, đi từ Cloudflare provider v4 sang v5 và chuyển sang OpenTofu có đường lui.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · Upgrades</span>
<h2>A safe upgrade is a change of its own, and its proof is a plan run against the real state</h2>
<p class="lead">The repository runs Terraform 1.5.7 and Cloudflare provider 4, while every document you read is written for newer releases. How do you upgrade without one morning finding "2 to destroy" in the plan? After this lesson you can read release notes, upgrade in steps, let a script block an upgrade that wants to delete things, and know the way to Cloudflare provider v5 and to OpenTofu.</p>
<p>You need: the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform 1.5 or newer, <code>jq</code>, Node 22+, bash/zsh (on Windows use WSL2). The hands-on part needs no network and no account. The outputs come from Terraform <strong>1.5.7</strong> (old, used on purpose as the starting point) on the authoring machine, macOS arm64. The current release at writing time was <strong>1.17.3</strong> (2 December 2026); newer versions may print a few lines differently, and IDs and line order change from run to run.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform basics</a>: pin with <code>~&gt;</code> so a major release never arrives by surprise, and commit the lock file <code>.terraform.lock.hcl</code>. This lesson continues with what happens <em>after pinning</em>: the day you lift the pin on purpose.</p></div>
<p>The lock file and <code>init -upgrade</code> were dissected in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">lesson 2.3</a>, the <code>moved</code> block in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>. Here we use them without teaching them again.</p>

<h3>Four things have their own version</h3>
<p>Think of renovating a house: there is a <em>contractor</em>, a <em>specialist from each brand</em>, a <em>standard room design</em> and the <em>site logbook</em>. Replacing any of them can push the work off course, each in a different way. In Terraform:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Core (the terraform program)</span><span class="lz-v">The contractor. Pinned by <code>required_version</code> in code and a <code>.terraform-version</code> file for tfenv (a version manager).</span></div>
<div class="lz-layer"><span class="lz-k">Provider (plugin for one platform)</span><span class="lz-v">The brand specialist. Pinned by <code>required_providers</code>; the selected release is recorded in <code>.terraform.lock.hcl</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Module (reusable configuration)</span><span class="lz-v">The standard design. Pinned by <code>version</code> (registry) or a Git tag; the lock file does <em>not</em> record modules.</span></div>
<div class="lz-layer"><span class="lz-k">State (the record of what is yours)</span><span class="lz-v">Cannot be pinned. A newer tool rewrites it in its own shape, and an older one may not be able to read it again.</span></div>
</div>
<p>Why upgrade at all? Old releases stop being patched, features you need are missing (<code>removed</code> arrived in 1.7), and a new provider may require a newer core. The longer you wait, the more changes one upgrade has to swallow. Security patches are not free either: the OpenTofu 1.13.11 release notes (30 November 2026) contain a fix that changes how the <code>ssh</code> provisioner (a block that runs commands over SSH) checks the jump host key, flagged as breaking for some configurations. A small version number does not mean "no need to read".</p>

<h3>Read the changelog and upgrade guide like a medicine leaflet</h3>
<p>The <strong>changelog</strong> lists everything that changed in each release. The <strong>upgrade guide</strong> says what you have to do. Look for these headings:</p>
<table><thead><tr><th>Look for</th><th>It means</th><th>What you do</th></tr></thead><tbody>
<tr><td>BREAKING CHANGES</td><td>Configuration that works today may stop working</td><td>Search your repository, fix before or together</td></tr>
<tr><td>UPGRADE NOTES</td><td>Behaviour changed, take care when moving up</td><td>Read every line against your repository</td></tr>
<tr><td>deprecated</td><td>Still works, will disappear later</td><td>Fix while you have time</td></tr>
<tr><td>removed</td><td>Gone</td><td>Must be fixed before upgrading</td></tr>
</tbody></table>
<p>HashiCorp publishes compatibility promises for the 1.x series. The main points, from the documentation page read on 8 December 2026:</p>
<ul>
<li>You should be able to upgrade from <em>any</em> 1.x release to any later 1.x release.</li>
<li><strong>Downgrading is not guaranteed</strong>: later releases may use new state formats.</li>
<li>Behaviour of providers and external modules is <em>not</em> part of the promise.</li>
<li>Human-readable output is not a stable interface; programs should read JSON.</li>
</ul>
<p>Milestones worth knowing if you start from 1.5.7 (read from each series' changelog; this is <em>not</em> a complete list, and the 1.9 and 1.12–1.17 series were not read for this lesson):</p>
<table><thead><tr><th>Release</th><th>What reaches you</th></tr></thead><tbody>
<tr><td>1.6.0</td><td><code>terraform test</code> arrives. The <code>s3</code> backend renames several arguments (old names deprecated).</td></tr>
<tr><td>1.7.0</td><td>The <code>removed</code> block arrives. <code>terraform graph</code> prints a simplified resource-only graph by default.</td></tr>
<tr><td>1.8.0</td><td><code>moved</code> can move between <em>two resource types</em>, when the provider supports it.</td></tr>
<tr><td>1.10.0</td><td>The <code>s3</code> backend <em>removes</em> the old top-level role arguments (use the <code>assume_role</code> block); adds native S3 state locking.</td></tr>
<tr><td>1.11.0</td><td><code>use_lockfile</code> is generally available; DynamoDB locking is deprecated.</td></tr>
</tbody></table>
<p>If you keep state on R2 through the <code>s3</code> backend (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>) with 1.5-style settings, this is what to change:</p>
<table><thead><tr><th>Old name</th><th>New name (since 1.6.0)</th></tr></thead><tbody>
<tr><td><code>endpoint = "..."</code></td><td><code>endpoints = { s3 = "..." }</code></td></tr>
<tr><td><code>force_path_style</code></td><td><code>use_path_style</code></td></tr>
<tr><td><code>shared_credentials_file</code></td><td><code>shared_credentials_files</code></td></tr>
</tbody></table>
<p><strong>Renaming these three is not enough for R2.</strong> On 1.6 or later you must <em>add</em> <code>skip_requesting_account_id = true</code> (needs 1.6.1+) and <code>skip_s3_checksum = true</code> (needs 1.6.3+), two arguments 1.5.7 does not have; keep the older <code>skip_*</code> flags. Compare with the full configuration in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>; it also turns on <code>use_lockfile</code> and requires 1.11+, so leave that line out if you stop at an earlier release.</p>
<p>After editing the backend block, <code>init</code> asks you to decide. If bucket and <code>key</code> are the same and only the spelling changed, <code>terraform init -reconfigure</code> (reconfigure, copy no state) is the usual choice; moving the state somewhere else is what <code>-migrate-state</code> is for.</p>
<p>To read a changelog in the terminal (needs the network; change the series number):</p>
<pre><code class="language-bash">curl -s https://raw.githubusercontent.com/hashicorp/terraform/v1.6/CHANGELOG.md | less
# inside less: type /UPGRADE then Enter to jump to the section; q to quit</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the demos make no external network calls) — on your machine you should see:</strong> the 1.6 series changelog, including upgrade notes for 1.6.0. <strong>Done when</strong> you have found the sentence about the S3 backend yourself.</p></div>

<h3>Upgrade in steps: one pull request changes one thing</h3>
<p>If a single pull request (a proposal to merge code, reviewed by someone else) upgrades core, upgrades a provider and edits records, a strange plan has no obvious culprit. It is like starting three medicines on one day and then getting a rash.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 0</span><span class="lz-t">Plan must be clean</span><span class="lz-d">Deal with drift and pending changes first (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>).</span></div>
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Snapshot and back up</span><span class="lz-d">Note core and provider releases; back up state; pin what runs today.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Read the notes</span><span class="lz-d">Every release between where you are and where you go.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Change ONE thing</span><span class="lz-d">Core, or one provider, or one module.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Plan on the real state</span><span class="lz-d">Expected: "No changes". Anything else must be explained line by line.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Dev first, prod later</span><span class="lz-d">Apply in a test environment, plan again, only then prod (what real users hit).</span></div>
</div>
<p>"In steps" has two meanings. Under the 1.x promise you do <em>not</em> have to install 1.6, 1.7, 1.8 in turn; you may jump. You <em>still have to read</em> the notes of every series you cross, and you should stop at an intermediate release when a guide demands it (Cloudflare below is an example). Releases before 1.0 have their own upgrade paths; for a 0.x repository, find the guide of that exact release.</p>
<p>Pinning depends on the role. According to the version constraint documentation, a <strong>root module</strong> (the folder where you run <code>apply</code>) should use <code>~&gt;</code> to set both a floor and a ceiling; a <strong>reusable module</strong> should only set a minimum (<code>&gt;=</code>), so its users can still move up.</p>
<p>Upgrading a provider is deliberate, with three commands:</p>
<pre><code class="language-bash">terraform init -upgrade            # pick the newest release still allowed by constraints
terraform providers lock -platform=darwin_arm64 -platform=linux_amd64
git diff .terraform.lock.hcl       # read: which provider, from which release to which</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (it needs a provider downloaded from a registry) — on your machine you should see:</strong> <code>init -upgrade</code> reports the installed release, and <code>git diff</code> shows <code>version</code> and <code>hashes</code> changing for the provider you meant to upgrade. <strong>Done when</strong> no other provider moved by accident. The mechanism was run for real with a fake provider in lesson 2.3.</p></div>

<h3>Hands-on 1: build "running infrastructure" and photograph it</h3>
<p>We need a real upgrade to dissect, without any account. We use local modules with <code>terraform_data</code> (a built-in resource that calls nothing outside), each standing in for a DNS record. Three module folders are three "releases": <code>dns-v1</code> (1.0.0), <code>dns-v2</code> (2.0.0, renames), <code>dns-v2-moved</code> (2.1.0).</p>
<pre><code class="language-bash">cd iac-lab
mkdir -p nang-cap/modules/dns-v1 nang-cap/modules/dns-v2 nang-cap/modules/dns-v2-moved
cd nang-cap</code></pre>
<p>File <code>main.tf</code>:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0, &lt; 2.0.0"
}

module "dns" {
  source = "./modules/dns-v1"
  records = {
    www = "203.0.113.10"
    api = "203.0.113.11"
  }
}</code></pre>
<p>File <code>modules/dns-v1/main.tf</code>:</p>
<pre><code class="language-hcl"># dns module 1.0.0 - terraform_data stands in for a DNS record.
variable "records" {
  type = map(string)
}

resource "terraform_data" "record" {
  for_each = var.records
  input    = { name = each.key, value = each.value, ttl = 1 }
}</code></pre>
<p>Check the tool first. This should be your first command in an unfamiliar repository:</p>
<div class="out">$ terraform version -json
{
  "terraform_version": "1.5.7",
  "platform": "darwin_arm64",
  "provider_selections": {},
  "terraform_outdated": false
}</div>
<p>Run <code>terraform init</code>, then <code>terraform apply -auto-approve</code>. Then look at three numbers on the logbook cover:</p>
<div class="out">$ terraform apply -auto-approve
…
Plan: 2 to add, 0 to change, 0 to destroy.
module.dns.terraform_data.record["api"]: Creating...
module.dns.terraform_data.record["www"]: Creating...
module.dns.terraform_data.record["api"]: Creation complete after 0s [id=1a0b15bb-4c10-463a-88bb-a41c01d1b091]
module.dns.terraform_data.record["www"]: Creation complete after 0s [id=bf5f05aa-a168-37f8-e2c6-7cf8a34c3dc2]

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
$ jq '{version, terraform_version, serial}' terraform.tfstate
{
  "version": 4,
  "terraform_version": "1.5.7",
  "serial": 1
}</div>
<div class="kv-grid">
<div class="kv"><span class="k">version</span><span class="v">Version of the state file <em>format</em>, not of Terraform.</span></div>
<div class="kv"><span class="k">terraform_version</span><span class="v">The core release that last wrote the state.</span></div>
<div class="kv"><span class="k">serial</span><span class="v">Grows when the state is rewritten; used to refuse overwriting with an older copy.</span></div>
</div>
<p>Now take the snapshot <em>before</em> touching anything: a state copy to restore from, a JSON copy to compare, and a hash proving the backup was not altered (on Linux use <code>sha256sum</code>). Both files can contain secrets in clear text: do not commit them, store them as carefully as state.</p>
<div class="out">$ terraform state pull &gt; truoc.tfstate
$ terraform show -json &gt; truoc.json
$ shasum -a 256 truoc.tfstate
268f4ae139aaa219e493d46cd10b9d4dce3901b3a2ec4ad5f3e1c80788f667b7  truoc.tfstate</div>

<h3>Hands-on 2: release 2.0.0 renames one thing and the plan wants to delete everything</h3>
<p>Module 2.0.0 renames resource <code>record</code> to <code>dns_record</code> and field <code>value</code> to <code>content</code>. It is a miniature of exactly the kind of change the Cloudflare provider made in v5. File <code>modules/dns-v2/main.tf</code>:</p>
<pre><code class="language-hcl"># dns module 2.0.0 - renamed: "record" -&gt; "dns_record", "value" -&gt; "content".
variable "records" {
  type = map(string)
}

resource "terraform_data" "dns_record" {
  for_each = var.records
  input    = { name = each.key, content = each.value, ttl = 1 }
}</code></pre>
<p>Your code changes <em>one line</em>: in <code>main.tf</code>, <code>source = "./modules/dns-v1"</code> becomes <code>"./modules/dns-v2"</code>. Run <code>terraform init</code> (a new module source needs init) and plan:</p>
<div class="out">$ terraform plan -out=up.tfplan
…
Terraform will perform the following actions:

  # module.dns.terraform_data.dns_record["api"] will be created
  + resource "terraform_data" "dns_record" {
…
  # module.dns.terraform_data.record["api"] will be destroyed
  # (because terraform_data.record is not in configuration)
…
Plan: 2 to add, 0 to change, 2 to destroy.</div>
<p>Terraform cannot guess that two names are one thing. To it, <code>record</code> was removed from code and <code>dns_record</code> is brand new. With real DNS, the gap between "delete" and "create" is time when the name has no record.</p>
<p>Human eyes skim long plans. Give the machine an <strong>upgrade gate</strong> (an automatic checkpoint) that reads the plan as JSON. Save as <code>cong-nang-cap.mjs</code>:</p>
<pre><code class="language-javascript">// Upgrade gate. Reads plan JSON, prints addresses and actions only (never values).
// Exit code: 0 = no resource changes, 2 = a person must read it, 3 = something gets deleted.
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const count = { create: 0, update: 0, delete: 0, moved: 0 };
let changed = false;

for (const rc of plan.resource_changes ?? []) {
  const { actions } = rc.change;
  if (rc.previous_address) {
    count.moved += 1;
    console.log(&#96;moved    &#36;{rc.previous_address} -&gt; &#36;{rc.address}&#96;);
  }
  if (actions.every((a) =&gt; a === 'no-op' || a === 'read')) continue;
  changed = true; // forget, and any action not counted below
  for (const a of actions) if (a in count) count[a] += 1;
  console.log(&#96;&#36;{actions.join('+').padEnd(8)} &#36;{rc.address}&#96;);
}

console.log(&#96;terraform &#36;{plan.terraform_version}:&#96;, JSON.stringify(count));
const code = count.delete ? 3 : changed ? 2 : 0;
console.log({ 0: 'PASS: nothing changes', 2: 'READ: someone must approve these changes', 3: 'STOP: the plan deletes resources' }[code]);
process.exitCode = code;</code></pre>
<p>Note the <code>changed</code> variable. Since Terraform 1.7, a <code>removed</code> block with <code>lifecycle { destroy = false }</code> (drop from state, keep the real object) appears in plan JSON as <code>["forget"]</code>. That is not <code>create</code>, <code>update</code> or <code>delete</code>: a gate counting only those three would print "PASS" while state is about to forget a resource. So the gate works the other way round: any action other than <code>no-op</code> and <code>read</code> needs a reader (code 2), and a <code>delete</code> stops (code 3). The authoring machine runs 1.5.7 and cannot produce a real <code>forget</code> plan; this path was only tried with a hand-written JSON file.</p>
<p>Save the plan to a file with <code>-out</code> first, then convert it:</p>
<div class="out">$ terraform show -json up.tfplan &gt; up.json
$ node cong-nang-cap.mjs up.json
create   module.dns.terraform_data.dns_record["api"]
create   module.dns.terraform_data.dns_record["www"]
delete   module.dns.terraform_data.record["api"]
delete   module.dns.terraform_data.record["www"]
terraform 1.5.7: {"create":2,"update":0,"delete":2,"moved":0}
STOP: the plan deletes resources
[exit 3]</div>
<p>Exit code 3: stop. What if someone applies anyway? The authoring machine tried it on a <em>copy</em> of the folder and compared before and after by ID:</p>
<div class="out">$ node anh-chup.mjs truoc.json sau.json
LOST     module.dns.terraform_data.record["api"]
LOST     module.dns.terraform_data.record["www"]
NEW      module.dns.terraform_data.dns_record["api"]
NEW      module.dns.terraform_data.dns_record["www"]
before=2 after=2 lost=2 new=2
[exit 3]</div>
<p>The count is still 2, which looks fine at a glance. But both old IDs are gone and two new ones appeared. Counting resources proves nothing; comparing IDs does.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "<code>init</code> passed, <code>validate</code> is green, so the upgrade is fine".</strong> Neither command reads your state. Module 2.0.0 above is perfectly valid and still wants to delete everything. Only a <code>plan</code> against that environment's real state tells you what will happen. A plan in a fresh folder with empty state always says "create" and proves nothing.</p></div>

<h3>Hands-on 3: release 2.1.0 ships <code>moved</code>, and IDs survive</h3>
<p>The module author fixes it with a <code>moved</code> block (the old address is now the new address). File <code>modules/dns-v2-moved/main.tf</code>:</p>
<pre><code class="language-hcl"># dns module 2.1.0 - same as 2.0.0, plus a "moved" block.
variable "records" {
  type = map(string)
}

resource "terraform_data" "dns_record" {
  for_each = var.records
  input    = { name = each.key, content = each.value, ttl = 1 }
}

moved {
  from = terraform_data.record
  to   = terraform_data.dns_record
}</code></pre>
<p>Point <code>source</code> at <code>"./modules/dns-v2-moved"</code>, <code>init</code>, plan:</p>
<div class="out">$ terraform plan -out=up.tfplan
…
Terraform will perform the following actions:

  # module.dns.terraform_data.dns_record["api"] will be updated in-place
  # (moved from module.dns.terraform_data.record["api"])
  ~ resource "terraform_data" "dns_record" {
        id     = "1a0b15bb-4c10-463a-88bb-a41c01d1b091"
      ~ input  = {
          + content = "203.0.113.11"
            name    = "api"
          - value   = "203.0.113.11"
            # (1 unchanged attribute hidden)
…
Plan: 0 to add, 2 to change, 0 to destroy.</div>
<p>The delete-and-create pair is gone; what remains is <code>~</code> (update in place) and a <code>moved from</code> line. The gate now says something else:</p>
<div class="out">$ terraform show -json up.tfplan &gt; up.json
$ node cong-nang-cap.mjs up.json
moved    module.dns.terraform_data.record["api"] -&gt; module.dns.terraform_data.dns_record["api"]
update   module.dns.terraform_data.dns_record["api"]
moved    module.dns.terraform_data.record["www"] -&gt; module.dns.terraform_data.dns_record["www"]
update   module.dns.terraform_data.dns_record["www"]
terraform 1.5.7: {"create":0,"update":2,"delete":0,"moved":2}
READ: someone must approve these changes
[exit 2]</div>
<p>Code 2 means "a person must read this". Here the change is what we wanted: a field was renamed, IDs are kept. Apply <em>the exact plan file you read</em>, then plan again. The upgrade is finished only when the plan is clean:</p>
<div class="out">$ terraform apply up.tfplan
…
Apply complete! Resources: 0 added, 2 changed, 0 destroyed.
$ terraform plan -detailed-exitcode
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[exit 0]</div>
<p>Compare by ID. Save as <code>anh-chup.mjs</code>, then run <code>terraform show -json &gt; sau.json</code>:</p>
<pre><code class="language-javascript">// Compares two "terraform show -json" snapshots of state by resource ID.
// Usage: node anh-chup.mjs before.json after.json   (exit 3 if an ID disappeared or appeared)
import fs from 'node:fs';

function ids(file) {
  const found = new Map();
  const walk = (mod) =&gt; {
    for (const r of mod?.resources ?? []) if (r.mode === 'managed') found.set(r.values.id, r.address);
    for (const child of mod?.child_modules ?? []) walk(child);
  };
  walk(JSON.parse(fs.readFileSync(file, 'utf8')).values?.root_module);
  return found;
}

const [before, after] = process.argv.slice(2, 4).map(ids);
let lost = 0;
for (const [id, address] of before) {
  const now = after.get(id);
  if (!now) lost += 1;
  console.log(!now ? &#96;LOST     &#36;{address}&#96; : now === address ? &#96;same     &#36;{address}&#96; : &#96;renamed  &#36;{address} -&gt; &#36;{now}&#96;);
}
const added = [...after].filter(([id]) =&gt; !before.has(id));
for (const [, address] of added) console.log(&#96;NEW      &#36;{address}&#96;);
console.log(&#96;before=&#36;{before.size} after=&#36;{after.size} lost=&#36;{lost} new=&#36;{added.length}&#96;);
process.exitCode = lost || added.length ? 3 : 0;</code></pre>
<div class="out">$ terraform show -json &gt; sau.json
$ node anh-chup.mjs truoc.json sau.json
renamed  module.dns.terraform_data.record["api"] -&gt; module.dns.terraform_data.dns_record["api"]
renamed  module.dns.terraform_data.record["www"] -&gt; module.dns.terraform_data.dns_record["www"]
before=2 after=2 lost=0 new=0
[exit 0]</div>
<p>Two addresses renamed, nothing lost, nothing new. This acceptance test works for any migration, including the move to OpenTofu. Limits: this small tool compares IDs only, not the values inside; the gate above also ignores <code>output</code> changes, and a plan with only <code>moved</code> entries (action <code>no-op</code>) still exits 0 although addresses in state will change.</p>

<h3>Can you go back?</h3>
<p>Suppose you apply and then regret it. The first reflex is to push the backup with <code>state push</code>. The authoring machine tried:</p>
<div class="out">$ jq '{version, terraform_version, serial}' terraform.tfstate
{
  "version": 4,
  "terraform_version": "1.5.7",
  "serial": 4
}
$ terraform state push truoc.tfstate
Failed to write state: cannot import state with serial 1 over newer state with serial 4
[exit 1]</div>
<p>Refused, and that is good: the current state has a higher <code>serial</code>, and Terraform will not let an older copy overwrite it. A <code>-force</code> flag exists, but use it only when you are sure nothing was created since the backup, otherwise those objects become orphans: alive in the world, missing from the record. Full recovery is lesson 4.4.</p>
<p>Next question: is a colleague on an old release stopped when opening state written by a new one? The authoring machine <strong>edited copies by hand</strong> (lab only) to fake two cases. First, a newer <code>terraform_version</code>:</p>
<div class="out">$ jq '{version, terraform_version, serial}' terraform.tfstate
{
  "version": 4,
  "terraform_version": "1.17.3",
  "serial": 4
}
$ terraform plan
module.dns.terraform_data.dns_record["api"]: Refreshing state... [id=1a0b15bb-4c10-463a-88bb-a41c01d1b091]
module.dns.terraform_data.dns_record["www"]: Refreshing state... [id=bf5f05aa-a168-37f8-e2c6-7cf8a34c3dc2]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[exit 0]</div>
<p>1.5.7 carries on without a word. Second, an unknown state format <code>version</code>:</p>
<div class="out">$ jq '{version, terraform_version, serial}' terraform.tfstate
{
  "version": 5,
  "terraform_version": "1.5.7",
  "serial": 4
}
$ terraform plan

Error: Error acquiring the state lock

Error message: Unsupported state file format: The state file uses format
version 5, which is not supported by Terraform 1.5.7. This state file was
created by Terraform 1.5.7.

Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[exit 1]</div>
<div class="callout warn"><p><strong>Do not trust the headline.</strong> "Error acquiring the state lock" is misleading here: nobody holds a lock. The real cause is the <code>Unsupported state file format</code> line below it. <strong>Do not run <code>force-unlock</code> and do not add <code>-lock=false</code></strong>, even though the message mentions it: neither makes an old binary read a new format, and both teach you to switch off a safety catch. What to do is run a Terraform release that can read that format, usually the one that wrote the state.</p></div>
<p>This time it is blocked. A careful conclusion: <strong>do not count on state to stop old binaries</strong>. The experiment used hand-edited state, not state really written by 1.17.3, so it only shows that this number alone is not the lock. The lock you can set is <code>required_version</code>. Change it to <code>"~&gt; 1.17.0"</code> and run with 1.5.7:</p>
<div class="out">$ terraform plan

Error: Unsupported Terraform Core version

  on main.tf line 2, in terraform:
   2:   required_version = "~&gt; 1.17.0"

This configuration does not support Terraform version 1.5.7. To proceed,
either choose another supported Terraform version or update this version
constraint. Version constraints are normally set for good reason, so updating
the constraint may lead to other errors or unexpected behavior.
[exit 1]</div>
<p>The machine that forgot to upgrade is stopped at the door. A saved plan file also records which release built it; after switching tools, make a new plan instead of carrying the old one over:</p>
<div class="out">$ terraform show -json up.tfplan | jq '{format_version, terraform_version}'
{
  "format_version": "1.2",
  "terraform_version": "1.5.7"
}</div>
<table><thead><tr><th>How far you got</th><th>Way back</th></tr></thead><tbody>
<tr><td>Only <code>init</code>/<code>plan</code></td><td><code>git restore</code> code and lock file, <code>init</code> again.</td></tr>
<tr><td>Applied, state rewritten</td><td>Restore the previous state (versioning or a copy) together with the old code and old tool, then plan to compare.</td></tr>
<tr><td>Apply deleted real objects</td><td>Old state does not bring them back. Recreate them and restore data from backups.</td></tr>
</tbody></table>

<h3>A provider major release: Cloudflare v4 to v5</h3>
<p>The official guide calls v5 a <strong>ground-up rewrite</strong>, generated from Cloudflare's API description (OpenAPI). For people writing Terraform, names and shapes change widely:</p>
<table><thead><tr><th>v4</th><th>v5</th></tr></thead><tbody>
<tr><td><code>cloudflare_record</code></td><td><code>cloudflare_dns_record</code></td></tr>
<tr><td><code>value</code> (deprecated in 4.52.5, <code>content</code> replaces it)</td><td>only <code>content</code></td></tr>
<tr><td><code>ttl</code> optional</td><td><code>ttl</code> required (<code>1</code> = automatic)</td></tr>
<tr><td><code>name = "www"</code></td><td>the upgrade guide requires the full name (<code>www.your-domain</code>)</td></tr>
<tr><td><code>data { ... }</code> (block)</td><td><code>data = { ... }</code> (argument)</td></tr>
<tr><td><code>allow_overwrite</code>, <code>hostname</code></td><td>removed</td></tr>
<tr><td><code>cloudflare_access_application</code></td><td><code>cloudflare_zero_trust_access_application</code></td></tr>
<tr><td><code>cloudflare_zone_settings_override</code></td><td>removed; one <code>cloudflare_zone_setting</code> per setting</td></tr>
</tbody></table>
<p>One record, written for v4:</p>
<pre><code class="language-hcl"># Provider v4 style (the last v4 line before moving to v5).
terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "4.52.5"
    }
  }
}

variable "zone_id" {
  type = string
}

resource "cloudflare_record" "www" {
  zone_id = var.zone_id
  name    = "www"
  type    = "A"
  value   = "203.0.113.10"
  proxied = true
}</code></pre>
<p>And for v5, with <code>moved</code> linking the old address to the new type:</p>
<pre><code class="language-hcl"># The same record, written for provider v5.
terraform {
  required_version = "&gt;= 1.8.0" # "moved" between two resource types
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~&gt; 5.30.0"
    }
  }
}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string
}

resource "cloudflare_dns_record" "www" {
  zone_id = var.zone_id
  name    = "www.&#36;{var.zone_name}"
  type    = "A"
  content = "203.0.113.10"
  proxied = true
  ttl     = 1
}

moved {
  from = cloudflare_record.www
  to   = cloudflare_dns_record.www
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not download the Cloudflare provider; both files only passed <code>terraform fmt -check</code>, which checks formatting only) — on your machine you should see:</strong> with a <em>test</em> zone and a narrow token, the plan after switching to v5 reports the record as moved and no <code>destroy</code>. <strong>Done when</strong> a second plan after apply says "No changes".</p></div>
<p>Before using the real tool, write a tiny version to understand what it looks for. Save <code>quet-v4.mjs</code> next to folders <code>cloud/v4</code> and <code>cloud/v5</code> holding the two files above:</p>
<pre><code class="language-javascript">// Finds a few provider-v4 patterns in .tf files. A teaching miniature, NOT tf-migrate.
// Usage: node quet-v4.mjs &lt;dir&gt;   (exit 2 when something must change)
import fs from 'node:fs';
import path from 'node:path';

const ZT = 'cloudflare_zero_trust_'; // tiền tố tên tài nguyên ở provider v5
const TYPES = {
  cloudflare_record: 'cloudflare_dns_record',
  cloudflare_access_application: ZT + 'access_application',
  cloudflare_access_policy: ZT + 'access_policy',
  cloudflare_tunnel: ZT + 'tunnel_cloudflared',
  cloudflare_zone_settings_override: 'cloudflare_zone_setting (one per setting)',
};
const RECORD_LINES = [
  [/^&#92;s*value&#92;s*=/, '"value" is gone: use "content"'],
  [/^&#92;s*allow_overwrite&#92;s*=/, '"allow_overwrite" was removed'],
  [/^&#92;s*data&#92;s*&#92;{/, 'block "data {" becomes attribute "data = {"'],
];

console.log('MÔ PHỎNG (không phải tf-migrate thật) — quy tắc theo version-5-upgrade.md của provider cloudflare v5.30.0');
let found = 0;
const dir = process.argv[2];
for (const file of fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.tf')).sort()) {
  let record = null;
  const report = (n, text) =&gt; { found += 1; console.log(&#96;&#36;{file}:&#36;{n} &#36;{text}&#96;); };
  fs.readFileSync(path.join(dir, file), 'utf8').split('&#92;n').forEach((line, i) =&gt; {
    const head = line.match(/^resource&#92;s+"(&#92;w+)"&#92;s+"(&#92;w+)"/);
    if (head &amp;&amp; TYPES[head[1]]) report(i + 1, &#96;&#36;{head[1]} -&gt; &#36;{TYPES[head[1]]}&#96;);
    if (head?.[1] === 'cloudflare_record') record = { start: i + 1, ttl: false };
    if (!record) return;
    for (const [re, text] of RECORD_LINES) if (re.test(line)) report(i + 1, text);
    if (/^&#92;s*ttl&#92;s*=/.test(line)) record.ttl = true;
    if (line === '}') {
      if (!record.ttl) report(record.start, '"ttl" is required in v5, this block has none');
      record = null;
    }
  });
}
console.log(&#96;&#36;{found} thing(s) to change&#96;);
process.exitCode = found ? 2 : 0;</code></pre>
<div class="out">$ node quet-v4.mjs cloud/v4
MÔ PHỎNG (không phải tf-migrate thật) — quy tắc theo version-5-upgrade.md của provider cloudflare v5.30.0
main.tf:15 cloudflare_record -&gt; cloudflare_dns_record
main.tf:19 "value" is gone: use "content"
main.tf:15 "ttl" is required in v5, this block has none
3 thing(s) to change
[exit 2]
$ node quet-v4.mjs cloud/v5
MÔ PHỎNG (không phải tf-migrate thật) — quy tắc theo version-5-upgrade.md của provider cloudflare v5.30.0
0 thing(s) to change
[exit 0]</div>
<p>This is a <strong>simulation</strong> of a few rules by line matching (the first output line, in Vietnamese, says: simulation, not the real tf-migrate, rules taken from the v5.30.0 upgrade guide). It ignores deeply nested blocks, modules, names generated by <code>for_each</code> and dozens of other resources. The real path according to the provider's migration guide (v5.30.0):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Reach v4.52.5 first</div><div class="lz-nsub">Mandatory from anything lower. <code>init -upgrade</code>, plan, apply until clean.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A new enough Terraform</div><div class="lz-nsub"><code>moved</code> between two types needs 1.8+. Upgrading core is its own pull request, done first.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Back up state</div><div class="lz-nsub"><code>terraform state pull</code> into a file kept outside Git.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">tf-migrate rewrites code</div><div class="lz-nsub">Dry run first. It edits <code>.tf</code> files and generates <code>moved</code>; it does not touch state.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">New constraint, init, plan, apply, plan</div><div class="lz-nsub">From v5.19 the provider ships state upgraders for many resource types, run during plan/apply.</div></div></div>
</div>
<pre><code class="language-bash">terraform state pull > terraform.tfstate.backup
tf-migrate migrate --dry-run --source-version v4 --target-version v5
tf-migrate migrate --source-version v4 --target-version v5
grep -rn "MIGRATION WARNING" .        # places the tool could not handle
# set the provider constraint to "~> 5.30.0", then:
terraform init -upgrade
terraform plan > plan.txt
tf-migrate verify-drift --file plan.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no tf-migrate; download it from the releases page of <code>cloudflare/tf-migrate</code>) — on your machine you should see:</strong> the dry run lists what would change without writing files; <code>git diff</code> after the real run touches only <code>.tf</code> files; <code>verify-drift</code> exits 0 when the plan has no unexpected changes. <strong>Done when</strong> every "MIGRATION WARNING" is handled and the plan has no <code>destroy</code> you did not intend.</p></div>
<p>The guide warns clearly about two places. One: a <code>cloudflare_access_policy</code> tied to an application (with <code>application_id</code>) must be rewritten as <code>policies</code> inside the application; applying the tool's output without adding them can leave the application <em>with no access policies</em>. Two: some resources cannot be moved automatically and need <code>state rm</code> followed by <code>import</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>). If you are somewhere in v5.0–v5.16, read the "stepping stone" section of the guide before jumping to the newest release.</p>

<h3>Moving from Terraform to OpenTofu</h3>
<p>OpenTofu is the open-source fork created in 2023 after HashiCorp changed the licence; the story and the choice are in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">lesson 1.3</a>. Moving is not an "upgrade": you hire <em>a different contractor</em> who reads the same kind of drawings. Do it only for a reason (licence, features such as state encryption in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>, a client requirement).</p>
<p>Steps following the OpenTofu migration guide:</p>
<pre><code class="language-bash">terraform plan                    # must be clean first
terraform state pull > truoc.tfstate
terraform show -json > truoc.json
git status                        # code is committed

tofu --version
tofu init                         # downloads providers from the OpenTofu registry
git diff .terraform.lock.hcl
tofu plan                         # expected: "No changes"
tofu apply                        # rewrites state in OpenTofu's format if needed
tofu show -json > sau.json
node anh-chup.mjs truoc.json sau.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no OpenTofu) — on your machine you should see:</strong> <code>tofu plan</code> reports no changes (or exactly what Terraform's plan showed before); <code>anh-chup.mjs</code> prints <code>lost=0 new=0</code>. If anything unexpected appears, <strong>do not apply</strong>. <strong>Done when</strong> a later harmless change plans and applies with <code>tofu</code>.</p></div>
<p><strong>Way back.</strong> That page says: stop using OpenTofu, restore backups if state changed, then <code>terraform init</code> and <code>terraform plan</code>, checking for surprises. Add one step before <code>init</code>: return code and lock file to the commit from before the move. <code>tofu init</code> rewrote <code>.terraform.lock.hcl</code> against the OpenTofu registry; if you leave that file and run <code>terraform init</code>, provider versions may be selected again, an upgrade nobody asked for.</p>
<pre><code class="language-bash">git restore .terraform.lock.hcl   # uncommitted change: get the lock file back (restore .tf too if edited)
# if already committed after the move, take it from the earlier commit:
# git restore --source=&lt;commit&gt; -- .terraform.lock.hcl "*.tf"
terraform init                    # install the locked provider releases again
terraform plan                    # expect: "No changes"</code></pre>
<ul>
<li><strong>Do not bundle work.</strong> Do not turn on state encryption in the same move: Terraform cannot read encrypted state, so you would cut off your own retreat.</li>
<li><strong>The whole team switches a given state together.</strong> One person on <code>terraform</code> and another on <code>tofu</code> against one state is asking for trouble. Change CI, documents and laptops in one go.</li>
<li><strong>Check your version pair.</strong> The general page does not say which OpenTofu release matches your Terraform release, and both now have their own features. Read the migration notes for your release and try it in dev. Latest stable OpenTofu at writing time: 1.13.11.</li>
</ul>

<h3>Let CI be the upgrade gate</h3>
<p><strong>CI</strong> (a machine that runs checks on every pull request) uses the release written in <code>.terraform-version</code>, refuses to modify the lock file, plans with a read-only token and runs the gate. Put <code>cong-nang-cap.mjs</code> next to the configuration:</p>
<pre><code class="language-yaml"># Runs only on pull requests from upgrade/* branches: new version, same state, read-only plan.
name: upgrade-check
on:
  pull_request:
    paths: ["**/*.tf", "**/.terraform.lock.hcl", ".terraform-version"]
permissions:
  contents: read
concurrency:
  group: upgrade-check-&#36;{{ github.ref }}
  cancel-in-progress: false
jobs:
  plan:
    if: startsWith(github.head_ref, 'upgrade/')
    runs-on: ubuntu-24.04
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }} # read-only token
    steps:
      - uses: actions/checkout@v7.0.1
      - id: pin
        run: echo "tf=$(cat .terraform-version)" &gt;&gt; "$GITHUB_OUTPUT"
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: &#36;{{ steps.pin.outputs.tf }}
          terraform_wrapper: false
      - run: terraform init -input=false -lockfile=readonly
      - run: terraform validate
      - run: terraform plan -input=false -lock-timeout=60s -out=up.tfplan
      - run: terraform show -json up.tfplan &gt; up.json
      - run: node cong-nang-cap.mjs up.json</code></pre>
<p>This file passed <code>actionlint</code> and was parsed with js-yaml; it has not run on GitHub. It assumes the configuration sits at the repository root with a backend configured; add the backend credentials yourself (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a> will cover this).</p>
<p><strong>The gate is for upgrade pull requests only.</strong> It treats <em>every</em> resource change as a reason to stop, including a record you meant to add. If it ran on every pull request touching <code>.tf</code>, normal work would turn red too and the team would learn to ignore red. So the <code>if</code> line runs the job only when the pull request's source branch starts with <code>upgrade/</code>:</p>
<table><thead><tr><th>Pull request from</th><th>Content</th><th>Expected result</th></tr></thead><tbody>
<tr><td><code>feat/add-record</code></td><td>Adds one record</td><td>Job skipped, not red</td></tr>
<tr><td><code>upgrade/terraform-1.8</code></td><td>Version change only, empty plan</td><td>Green, code 0</td></tr>
<tr><td><code>upgrade/dns-module-2</code></td><td>Module upgrade, plan has <code>update</code></td><td>Red, code 2: the reviewer reads the plan and decides; do not edit the gate to make it green</td></tr>
</tbody></table>
<p><code>on.pull_request.branches</code> is not the tool here, because that filter looks at the <em>target</em> branch (for example <code>main</code>). The price of filtering by name: a version bump on a differently named branch (including pull requests opened by Renovate or Dependabot) slips past the gate. Agree on the prefix, or widen the condition to the branch names those tools use. Normal pull requests still need their plan reviewed in your daily process; this workflow does not do that.</p>

<h3>The attacker's angle: a new release is new code holding your token</h3>
<p>Upgrading a provider or module downloads someone else's code and runs it next to your Cloudflare token. Defences: check the <code>source</code> address; read the lock file diff instead of approving blindly; for external modules, read the diff between the two tags; plan with a read-only token. CI actions are the same: the <code>tj-actions/changed-files</code> incident (CVE-2025-30066, March 2025) showed a popular action modified to leak secrets into logs, so pinning actions by SHA (commit hash) is stronger than by tag. The example above uses tags for readability.</p>

<h3>What if…?</h3>
<ul>
<li><strong>The plan after a provider upgrade shows <code>~</code> on many resources although code did not change?</strong> A new release may change defaults or how values are read. Do not apply just to make it go away. Read the provider changelog, find the field, then decide.</li>
<li><strong>A colleague already applied with a newer release?</strong> Do not rush to downgrade. Move the team up and update <code>required_version</code> and <code>.terraform-version</code>.</li>
<li><strong>An urgent fix arrives in the middle of an upgrade?</strong> Keep the upgrade on its own branch while the main branch stays pinned. As long as the new release has not applied to prod, the fix path stays open.</li>
<li><strong>You use Pulumi or CloudFormation?</strong> Same principles: pin, read notes, preview, one thing at a time.</li>
</ul>

<h3>What about cuongthai.com?</h3>
<p>cuongthai.com runs one VPS + Docker Compose + a <code>deploy-nha.sh</code> script. On 18 August 2026 a backend image was built with the wrong Dockerfile: build green, push green, swap green, then the API returned 502 for about seven minutes. The lesson applies directly: a "green" step does not prove the thing works; you need a check close to reality (for Terraform, a plan on the real state). Upgrading Terraform is only a job once you have Terraform. For one person with a few rarely changing DNS records, pinning one release and upgrading every few months is enough; the CI gate is worth adding when a second person edits, or when one wrong plan could take down a domain that serves users.</p>

<h3>How companies do it</h3>
<ul>
<li>Versions live in the repository (<code>required_version</code>, <code>.terraform-version</code>, lock file), not in memory.</li>
<li>An upgrade is its own ticket and pull request, with the plan and the way back attached, and a reviewer.</li>
<li>It travels dev → staging (rehearsal) → prod, one state per environment.</li>
<li>Before the prod step: back up state and agree to pause other applies.</li>
<li>Some tools open version bump pull requests automatically (Renovate, Dependabot); a person still reads the plan.</li>
<li>Your first intern week on an outsourcing project: you often inherit a repository pinned to old releases. Do not casually run <code>init -upgrade</code> or install the newest release and apply. Run <code>terraform version</code>, read <code>required_version</code> and the lock file, ask the owner.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1 (intern/fresher). "How do you keep a team on the same Terraform and provider releases?"</strong> Sample answer: <code>required_version</code>, <code>required_providers</code>, commit the lock file, add <code>.terraform-version</code>; CI uses the same. <em>Follow-up:</em> "Why a lock file if you already have <code>~&gt;</code>?" A constraint allows a range, the lock file records one release. <em>Common mistake:</em> thinking the lock file records modules.</p>
<p><strong>2 (intern/fresher). "A provider major upgrade: what do you do first?"</strong> Sample answer: make sure the plan is clean, back up state, read the upgrade guide, change only that, plan in dev. <em>Follow-up:</em> "Why clean first?" So every later change can be blamed on the upgrade. <em>Common mistake:</em> "run <code>init -upgrade</code> and apply".</p>
<p><strong>3 (1–2 years). "After upgrading, the plan wants to delete and recreate records whose resource type was renamed. What now?"</strong> Sample answer: stop; link addresses with <code>moved</code> if the provider supports it (across types needs 1.8+), otherwise <code>state rm</code> then <code>import</code>; plan until no destroy remains. <em>Follow-up:</em> "Does <code>state rm</code> delete the real object?" No, it only strikes it from the record. <em>Common mistake:</em> hiding it with <code>ignore_changes</code>.</p>
<p><strong>4 (3+ years). "How would you move 30 states to OpenTofu, and back out?"</strong> Sample answer: inventory releases and features in use, pilot on a low-risk state, back up, require an empty plan and unchanged IDs, switch CI at the same time, add no new features, then proceed in batches. <em>Follow-up:</em> "When does the way back close?" Once state carries something Terraform cannot read, or code uses features only OpenTofu has. <em>Common mistake:</em> promising "100% compatible".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>iac-lab/nang-cap</code> as above with <code>dns-v1</code>, apply, then create <code>truoc.tfstate</code> and <code>truoc.json</code>.</li>
<li>Point <code>source</code> at <code>dns-v2</code>, <code>init</code>, <code>plan -out=up.tfplan</code>, <code>show -json</code> into <code>up.json</code>, run the gate. <em>Do not apply.</em></li>
<li>Switch to <code>dns-v2-moved</code>, repeat, read the plan, apply the plan file, plan again.</li>
<li>Take the "after" snapshot: <code>terraform show -json &gt; sau.json</code>. Compare: <code>node anh-chup.mjs truoc.json sau.json</code>. Then try <code>terraform state push truoc.tfstate</code>.</li>
<li>Set <code>required_version</code> to <code>"~&gt; 1.0.0"</code>, run plan, read the error, restore it.</li>
</ol><p><strong>Done when:</strong> the gate says <code>STOP</code> (code 3) in step 2 and <code>READ</code> (code 2) in step 3; the plan after apply says "No changes"; <code>anh-chup.mjs</code> prints <code>lost=0 new=0</code>; <code>state push</code> is refused because of <code>serial</code>; step 5 reports "Unsupported Terraform Core version".</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Changelog</span><span class="v">The list of what changed in each release.</span></div>
<div class="kv"><span class="k">Breaking change</span><span class="v">A change that stops working things or alters their behaviour.</span></div>
<div class="kv"><span class="k">Deprecated</span><span class="v">Still usable but announced for removal.</span></div>
<div class="kv"><span class="k">Downgrade</span><span class="v">Going back to an older release; not guaranteed within 1.x.</span></div>
<div class="kv"><span class="k">Gate</span><span class="v">An automatic check you must pass to continue.</span></div>
<div class="kv"><span class="k">Serial</span><span class="v">A growing number that lets Terraform refuse an older overwrite.</span></div>
<div class="kv"><span class="k">State upgrader</span><span class="v">Provider code that converts stored data to a new shape.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Core, provider, module and state are all versioned; one pull request changes one of them.</li>
<li>Read the upgrade notes of every release you cross, even though you may jump within 1.x.</li>
<li>Proof of a safe upgrade is a plan on the real state: no unintended destroy, empty after apply, IDs unchanged.</li>
<li>Back up state first; downgrading or pushing an old copy over a newer one is not an easy way back.</li>
<li>Cloudflare v4 → v5 renames widely: reach 4.52.5 first, use Terraform 1.8+ for cross-type <code>moved</code>, read every warning.</li>
<li>Moving to OpenTofu: back up, <code>tofu init</code>, get an empty plan before applying; add no new features at the same time.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/v1-compatibility-promises" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform v1.x Compatibility Promises</span><span class="lc-sub">What is promised to stay the same across 1.x upgrades, and what is not.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/upgrade-guides" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Terraform Upgrade Guides</span><span class="lc-sub">The upgrade guide of each release; choose the version in the page selector.</span></span>
</a>
<a class="link-card" href="https://github.com/cloudflare/terraform-provider-cloudflare/blob/v5.30.0/docs/guides/version-5-migration.md" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider: Version 5 Migration</span><span class="lc-sub">Order of steps, rename table and warnings; read before touching a real zone.</span></span>
</a>
<a class="link-card" href="https://github.com/cloudflare/tf-migrate" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">cloudflare/tf-migrate</span><span class="lc-sub">Installation, flags and limits of the v4 to v5 code migration tool.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/intro/migration/migration-guide/" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">OpenTofu: Migration guide</span><span class="lc-sub">Back up, switch, check the plan, and roll back.</span></span>
</a>
<a class="link-card" href="https://github.com/opentofu/opentofu/releases" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">OpenTofu releases</span><span class="lc-sub">Notes of each release, including security fixes that change behaviour.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · Nâng cấp</span>
<h2>Nâng cấp an toàn là một thay đổi riêng, và bằng chứng của nó là bản plan chạy trên state thật</h2>
<p class="lead">Repo đang chạy Terraform 1.5.7 và provider Cloudflare đời 4, còn tài liệu bạn đọc toàn viết cho bản mới. Nâng thế nào để không có buổi sáng mở plan ra thấy "2 to destroy"? Học xong bài này bạn đọc được ghi chú phát hành, nâng từng bậc, chặn bằng máy một bản nâng cấp đòi xoá, và biết đường chuyển sang Cloudflare provider v5 và OpenTofu.</p>
<p>Cần có: thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform 1.5 trở lên, <code>jq</code>, Node 22+, bash/zsh (Windows dùng WSL2). Phần chạy thử không cần mạng hay tài khoản. Output trong bài là của Terraform <strong>1.5.7</strong> (bản cũ, cố ý dùng làm điểm xuất phát) trên máy soạn macOS arm64. Bản hiện hành lúc soạn là <strong>1.17.3</strong> (02/12/2026); bản mới có thể in khác vài dòng, ID và thứ tự dòng đổi theo từng lần chạy.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản</a>: ghim phiên bản bằng <code>~&gt;</code> để không nhảy bản lớn bất ngờ, và commit tệp khoá <code>.terraform.lock.hcl</code>. Bài này đi tiếp phần <em>sau khi đã ghim</em>: lúc bạn chủ động gỡ ghim để đi lên.</p></div>
<p>Cơ chế của tệp khoá và <code>init -upgrade</code> đã mổ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">bài 2.3</a>, khối <code>moved</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>. Ở đây ta dùng chúng, không giảng lại.</p>

<h3>Bốn thứ có phiên bản riêng</h3>
<p>Liên tưởng: sửa nhà thì có <em>chủ thầu</em>, <em>thợ của từng hãng</em>, <em>bản thiết kế mẫu</em> và <em>cuốn sổ công trình</em>. Đổi người nào cũng có thể làm công trình lệch, theo một kiểu khác nhau. Trong Terraform:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Core (chương trình terraform)</span><span class="lz-v">Chủ thầu. Ghim bằng <code>required_version</code> trong code và tệp <code>.terraform-version</code> cho tfenv (trình quản lý phiên bản).</span></div>
<div class="lz-layer"><span class="lz-k">Provider (trình cắm cho một nền tảng)</span><span class="lz-v">Thợ của hãng. Ghim bằng <code>required_providers</code>; bản đã chọn nằm trong <code>.terraform.lock.hcl</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Module (khối cấu hình dùng lại)</span><span class="lz-v">Bản thiết kế mẫu. Ghim bằng <code>version</code> (registry) hoặc tag Git; tệp khoá <em>không</em> ghi module.</span></div>
<div class="lz-layer"><span class="lz-k">State (sổ ghi vật nào là của mình)</span><span class="lz-v">Không ghim được. Công cụ mới ghi lại sổ theo khuôn của nó, và bản cũ chưa chắc đọc lại được.</span></div>
</div>
<p>Vì sao phải nâng, sao không để yên? Bản cũ dần không còn được vá, tính năng bạn cần không có (ví dụ <code>removed</code> từ 1.7), và provider mới có thể đòi bản core mới. Để càng lâu, một lần nâng càng gộp nhiều thay đổi. Vá bảo mật cũng không miễn phí: ghi chú phát hành OpenTofu 1.13.11 (30/11/2026) có một bản vá làm đổi cách <code>ssh</code> provisioner (khối chạy lệnh qua SSH) kiểm khoá của máy nhảy trung gian, và được đánh dấu là thay đổi phá vỡ với một số cấu hình. Số phiên bản nhỏ không có nghĩa là "khỏi đọc".</p>

<h3>Đọc changelog và hướng dẫn nâng cấp như đọc tờ hướng dẫn thuốc</h3>
<p><strong>Changelog</strong> (nhật ký thay đổi) liệt kê mọi thứ đổi trong mỗi bản. <strong>Upgrade guide</strong> (hướng dẫn nâng cấp) nói bạn phải làm gì. Đọc theo thứ tự này, tìm đúng các mục:</p>
<table><thead><tr><th>Tìm chữ</th><th>Nghĩa là</th><th>Bạn làm gì</th></tr></thead><tbody>
<tr><td>BREAKING CHANGES (thay đổi phá vỡ)</td><td>Cấu hình đang chạy được có thể hết chạy</td><td>Tìm trong repo, sửa trước hoặc cùng lúc</td></tr>
<tr><td>UPGRADE NOTES (ghi chú nâng cấp)</td><td>Hành vi đổi, cần chú ý khi lên</td><td>Đọc từng dòng, đối chiếu với repo</td></tr>
<tr><td>deprecated (sắp bỏ)</td><td>Còn chạy, nhưng sẽ biến mất ở bản sau</td><td>Sửa lúc đang rảnh, đừng đợi bị bỏ</td></tr>
<tr><td>removed (đã bỏ)</td><td>Không còn nữa</td><td>Bắt buộc sửa trước khi lên</td></tr>
</tbody></table>
<p>HashiCorp có lời hứa tương thích cho dòng 1.x (v1.x compatibility promises). Nội dung chính, theo trang tài liệu đọc ngày 08/12/2026:</p>
<ul>
<li>Nên nâng được từ <em>bất kỳ</em> bản 1.x nào lên bản 1.x mới hơn.</li>
<li><strong>Hạ bản (downgrade) thì không được bảo đảm</strong>: bản sau có thể dùng định dạng state mới.</li>
<li>Hành vi của provider và module bên ngoài <em>không</em> nằm trong lời hứa.</li>
<li>Chữ in ra cho người đọc không phải giao diện ổn định; máy muốn đọc thì dùng JSON.</li>
</ul>
<p>Vài mốc đáng biết nếu bạn đi từ 1.5.7 lên (đọc từ changelog của từng dòng; đây <em>không</em> phải danh sách đầy đủ, các dòng 1.9 và 1.12–1.17 bài này không đọc):</p>
<table><thead><tr><th>Bản</th><th>Điều chạm tới bạn</th></tr></thead><tbody>
<tr><td>1.6.0</td><td>Có <code>terraform test</code>. Backend <code>s3</code> đổi nhiều tên đối số (tên cũ thành deprecated).</td></tr>
<tr><td>1.7.0</td><td>Có khối <code>removed</code>. <code>terraform graph</code> mặc định in đồ thị rút gọn chỉ gồm tài nguyên.</td></tr>
<tr><td>1.8.0</td><td><code>moved</code> chuyển được giữa <em>hai loại</em> tài nguyên, khi provider hỗ trợ.</td></tr>
<tr><td>1.10.0</td><td>Backend <code>s3</code> <em>bỏ hẳn</em> các đối số nhận role cũ ở cấp ngoài (phải dùng khối <code>assume_role</code>); thêm khoá state ngay trên S3.</td></tr>
<tr><td>1.11.0</td><td><code>use_lockfile</code> thành chính thức; khoá bằng DynamoDB bị đánh dấu sắp bỏ.</td></tr>
</tbody></table>
<p>Nếu bạn cất state trên R2 bằng backend <code>s3</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>) với cấu hình kiểu 1.5, đây là chỗ phải sửa:</p>
<table><thead><tr><th>Tên cũ</th><th>Tên mới (từ 1.6.0)</th></tr></thead><tbody>
<tr><td><code>endpoint = "..."</code></td><td><code>endpoints = { s3 = "..." }</code></td></tr>
<tr><td><code>force_path_style</code></td><td><code>use_path_style</code></td></tr>
<tr><td><code>shared_credentials_file</code></td><td><code>shared_credentials_files</code></td></tr>
</tbody></table>
<p><strong>Đổi ba tên này chưa đủ cho R2.</strong> Khi lên 1.6 trở lên, phải <em>thêm</em> <code>skip_requesting_account_id = true</code> (cần 1.6.1+) và <code>skip_s3_checksum = true</code> (cần 1.6.3+), là hai đối số 1.5.7 chưa có; các cờ <code>skip_*</code> cũ vẫn giữ. Đối chiếu với cấu hình đầy đủ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>; cấu hình đó còn bật <code>use_lockfile</code> và đòi 1.11+, nên nếu bạn mới dừng ở bản thấp hơn thì chưa thêm dòng ấy.</p>
<p>Đổi cấu hình backend thì <code>init</code> sẽ hỏi lại. Nếu vẫn đúng bucket và đúng <code>key</code> cũ, chỉ đổi cách viết, <code>terraform init -reconfigure</code> (cấu hình lại, không chép state đi đâu) là lựa chọn thường dùng; đổi chỗ cất sổ thì mới là <code>-migrate-state</code>.</p>
<p>Muốn đọc changelog ngay trong terminal (lệnh cần mạng, thay số dòng bản):</p>
<pre><code class="language-bash">curl -s https://raw.githubusercontent.com/hashicorp/terraform/v1.6/CHANGELOG.md | less
# trong less: gõ /UPGRADE rồi Enter để nhảy tới mục cần đọc; q để thoát</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (demo không gọi mạng ngoài) — trên máy bạn, cần thấy:</strong> văn bản changelog của dòng 1.6, trong đó có mục ghi chú nâng cấp cho bản 1.6.0. <strong>Đạt khi</strong> bạn tự tìm được câu nói về backend S3.</p></div>

<h3>Nâng từng bước: mỗi pull request chỉ đổi một thứ</h3>
<p>Nếu cùng một PR (pull request: đề nghị gộp code để người khác xem) vừa nâng core, vừa nâng provider, vừa sửa bản ghi, thì khi plan lạ bạn không biết thủ phạm là ai. Giống đổi ba loại thuốc một ngày rồi bị dị ứng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 0</span><span class="lz-t">Plan phải sạch</span><span class="lz-d">Còn drift hay thay đổi chờ thì xử lý trước (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chụp ảnh và sao lưu</span><span class="lz-d">Ghi bản core, provider; sao lưu state; ghim bản đang chạy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đọc ghi chú</span><span class="lz-d">Mọi bản nằm giữa bản đang dùng và bản đích.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đổi MỘT thứ</span><span class="lz-d">Core, hoặc một provider, hoặc một module.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Plan trên state thật</span><span class="lz-d">Mong đợi: "No changes". Khác đi thì phải giải thích được từng dòng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Dev trước, prod sau</span><span class="lz-d">Apply ở môi trường thử, plan lại, rồi mới tới prod (môi trường người dùng thật).</span></div>
</div>
<p>"Từng bước" có hai nghĩa, đừng lẫn. Theo lời hứa 1.x, bạn <em>không bắt buộc</em> cài lần lượt 1.6, 1.7, 1.8… mà được nhảy thẳng. Nhưng bạn <em>vẫn phải đọc</em> ghi chú của mọi dòng đi qua, và nên dừng ở bản trung gian khi một hướng dẫn đòi như vậy (provider Cloudflare dưới đây là ví dụ). Các bản trước 1.0 có đường nâng riêng; gặp repo 0.x thì tìm hướng dẫn của đúng bản đó.</p>
<p>Ghim cũng theo vai. Theo tài liệu ràng buộc phiên bản: <strong>module gốc</strong> (thư mục bạn chạy <code>apply</code>) nên dùng <code>~&gt;</code> để có cả chặn dưới và chặn trên; <strong>module dùng lại</strong> chỉ nên đặt bản tối thiểu (<code>&gt;=</code>), để người dùng nó còn đường nâng.</p>
<p>Nâng provider là việc có chủ ý, làm theo bộ ba lệnh:</p>
<pre><code class="language-bash">terraform init -upgrade            # chọn bản mới nhất còn khớp ràng buộc
terraform providers lock -platform=darwin_arm64 -platform=linux_amd64
git diff .terraform.lock.hcl       # đọc: provider nào, từ bản nào sang bản nào</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (cần provider tải từ registry) — trên máy bạn, cần thấy:</strong> <code>init -upgrade</code> báo bản được cài, còn <code>git diff</code> cho thấy <code>version</code> và các <code>hashes</code> (mã băm) đổi đúng ở provider bạn định nâng. <strong>Đạt khi</strong> không có provider nào khác đổi theo ngoài ý muốn. Cơ chế này đã chạy thật bằng provider giả ở bài 2.3.</p></div>

<h3>Chạy thử 1: dựng "hạ tầng đang chạy" và chụp ảnh nó</h3>
<p>Ta cần một bản nâng cấp có thật để mổ, mà không cần tài khoản. Dùng module cục bộ với <code>terraform_data</code> (tài nguyên dựng sẵn, không gọi ra ngoài), mỗi cái đóng thế một bản ghi DNS. Ba thư mục module là ba "bản phát hành": <code>dns-v1</code> (1.0.0), <code>dns-v2</code> (2.0.0, đổi tên), <code>dns-v2-moved</code> (2.1.0).</p>
<pre><code class="language-bash">cd iac-lab
mkdir -p nang-cap/modules/dns-v1 nang-cap/modules/dns-v2 nang-cap/modules/dns-v2-moved
cd nang-cap</code></pre>
<p>Tệp <code>main.tf</code>:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0, &lt; 2.0.0"
}

module "dns" {
  source = "./modules/dns-v1"
  records = {
    www = "203.0.113.10"
    api = "203.0.113.11"
  }
}</code></pre>
<p>Tệp <code>modules/dns-v1/main.tf</code>:</p>
<pre><code class="language-hcl"># module dns 1.0.0 - terraform_data đóng thế một bản ghi DNS.
variable "records" {
  type = map(string)
}

resource "terraform_data" "record" {
  for_each = var.records
  input    = { name = each.key, value = each.value, ttl = 1 }
}</code></pre>
<p>Kiểm công cụ trước. Đây là dòng đầu tiên bạn nên chạy trong một repo lạ:</p>
<div class="out">$ terraform version -json
{
  "terraform_version": "1.5.7",
  "platform": "darwin_arm64",
  "provider_selections": {},
  "terraform_outdated": false
}</div>
<p>Chạy <code>terraform init</code> rồi <code>terraform apply -auto-approve</code>. Sau đó xem ba con số trên bìa sổ:</p>
<div class="out">$ terraform apply -auto-approve
…
Plan: 2 to add, 0 to change, 0 to destroy.
module.dns.terraform_data.record["api"]: Creating...
module.dns.terraform_data.record["www"]: Creating...
module.dns.terraform_data.record["api"]: Creation complete after 0s [id=1a0b15bb-4c10-463a-88bb-a41c01d1b091]
module.dns.terraform_data.record["www"]: Creation complete after 0s [id=bf5f05aa-a168-37f8-e2c6-7cf8a34c3dc2]

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
$ jq '{version, terraform_version, serial}' terraform.tfstate
{
  "version": 4,
  "terraform_version": "1.5.7",
  "serial": 1
}</div>
<div class="kv-grid">
<div class="kv"><span class="k">version</span><span class="v">Phiên bản của <em>khuôn</em> tệp state, không phải của Terraform.</span></div>
<div class="kv"><span class="k">terraform_version</span><span class="v">Bản core đã ghi sổ lần gần nhất.</span></div>
<div class="kv"><span class="k">serial (số thứ tự)</span><span class="v">Tăng khi sổ được ghi lại; dùng để chặn ghi đè bằng sổ cũ.</span></div>
</div>
<p>Giờ chụp ảnh <em>trước</em> khi đụng bất cứ thứ gì: một bản state để khôi phục, một bản JSON để so, và một mã băm để biết tệp sao lưu không bị đổi (Linux dùng <code>sha256sum</code>). Hai tệp này có thể chứa bí mật dạng rõ: không commit, cất như cất state.</p>
<div class="out">$ terraform state pull &gt; truoc.tfstate
$ terraform show -json &gt; truoc.json
$ shasum -a 256 truoc.tfstate
268f4ae139aaa219e493d46cd10b9d4dce3901b3a2ec4ad5f3e1c80788f667b7  truoc.tfstate</div>

<h3>Chạy thử 2: bản 2.0.0 đổi một cái tên, plan đòi xoá hết</h3>
<p>Module 2.0.0 đổi tên tài nguyên <code>record</code> thành <code>dns_record</code> và trường <code>value</code> thành <code>content</code>. Đây là bản thu nhỏ của đúng kiểu thay đổi mà provider Cloudflare làm ở v5. Tệp <code>modules/dns-v2/main.tf</code>:</p>
<pre><code class="language-hcl"># module dns 2.0.0 - đổi tên: "record" -&gt; "dns_record", "value" -&gt; "content".
variable "records" {
  type = map(string)
}

resource "terraform_data" "dns_record" {
  for_each = var.records
  input    = { name = each.key, content = each.value, ttl = 1 }
}</code></pre>
<p>Code của bạn chỉ đổi <em>một dòng</em>: trong <code>main.tf</code>, <code>source = "./modules/dns-v1"</code> thành <code>"./modules/dns-v2"</code>. Chạy <code>terraform init</code> (đổi nguồn module phải init lại) rồi plan:</p>
<div class="out">$ terraform plan -out=up.tfplan
…
Terraform will perform the following actions:

  # module.dns.terraform_data.dns_record["api"] will be created
  + resource "terraform_data" "dns_record" {
…
  # module.dns.terraform_data.record["api"] will be destroyed
  # (because terraform_data.record is not in configuration)
…
Plan: 2 to add, 0 to change, 2 to destroy.</div>
<p>Terraform không đoán được hai tên là một vật. Với nó, <code>record</code> đã bị gỡ khỏi code, còn <code>dns_record</code> là đồ mới. Với DNS thật, khoảng giữa "xoá" và "tạo" là lúc tên miền không có bản ghi.</p>
<p>Mắt người đọc plan dài rất dễ lướt. Cho máy một <strong>cổng nâng cấp</strong> (gate: chốt chặn tự động), đọc plan dạng JSON. Lưu thành <code>cong-nang-cap.mjs</code>:</p>
<pre><code class="language-javascript">// Cổng nâng cấp. Đọc plan JSON, chỉ in địa chỉ và hành động (không in giá trị).
// Mã thoát: 0 = không đổi tài nguyên, 2 = người phải đọc, 3 = có thứ bị xoá.
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const count = { create: 0, update: 0, delete: 0, moved: 0 };
let changed = false;

for (const rc of plan.resource_changes ?? []) {
  const { actions } = rc.change;
  if (rc.previous_address) {
    count.moved += 1;
    console.log(&#96;moved    &#36;{rc.previous_address} -&gt; &#36;{rc.address}&#96;);
  }
  if (actions.every((a) =&gt; a === 'no-op' || a === 'read')) continue;
  changed = true; // forget, và mọi hành động không được đếm bên dưới
  for (const a of actions) if (a in count) count[a] += 1;
  console.log(&#96;&#36;{actions.join('+').padEnd(8)} &#36;{rc.address}&#96;);
}

console.log(&#96;terraform &#36;{plan.terraform_version}:&#96;, JSON.stringify(count));
const code = count.delete ? 3 : changed ? 2 : 0;
console.log({ 0: 'PASS: nothing changes', 2: 'READ: someone must approve these changes', 3: 'STOP: the plan deletes resources' }[code]);
process.exitCode = code;</code></pre>
<p>Chú ý biến <code>changed</code>. Từ Terraform 1.7, khối <code>removed</code> với <code>lifecycle { destroy = false }</code> (gỡ khỏi state, giữ vật thật) hiện trong plan JSON là <code>["forget"]</code>. Đó không phải <code>create</code>, <code>update</code> hay <code>delete</code>: một cổng chỉ đếm ba loại này sẽ in "PASS" trong khi sổ sắp quên một tài nguyên. Vì vậy cổng làm ngược lại: mọi hành động khác <code>no-op</code> và <code>read</code> đều bắt người đọc (mã 2), có <code>delete</code> thì dừng (mã 3). Máy soạn dùng 1.5.7 nên chưa tạo được plan <code>forget</code> thật; nhánh này mới thử bằng một tệp JSON viết tay.</p>
<p>Nhớ lưu plan ra tệp bằng <code>-out</code> rồi mới đổi sang JSON:</p>
<div class="out">$ terraform show -json up.tfplan &gt; up.json
$ node cong-nang-cap.mjs up.json
create   module.dns.terraform_data.dns_record["api"]
create   module.dns.terraform_data.dns_record["www"]
delete   module.dns.terraform_data.record["api"]
delete   module.dns.terraform_data.record["www"]
terraform 1.5.7: {"create":2,"update":0,"delete":2,"moved":0}
STOP: the plan deletes resources
[exit 3]</div>
<p>Mã thoát 3: dừng. Nếu ai đó vẫn apply thì sao? Máy soạn thử trên một <em>bản sao</em> của thư mục, rồi so ảnh trước và sau theo ID. Kết quả:</p>
<div class="out">$ node anh-chup.mjs truoc.json sau.json
LOST     module.dns.terraform_data.record["api"]
LOST     module.dns.terraform_data.record["www"]
NEW      module.dns.terraform_data.dns_record["api"]
NEW      module.dns.terraform_data.dns_record["www"]
before=2 after=2 lost=2 new=2
[exit 3]</div>
<p>Số lượng vẫn là 2, nhìn qua tưởng ổn. Nhưng cả hai ID cũ đã mất, hai ID mới sinh ra. Đếm tài nguyên không chứng minh được gì; so ID mới thấy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "<code>init</code> qua, <code>validate</code> xanh, vậy nâng cấp ổn".</strong> Hai lệnh đó không đọc state. Module 2.0.0 ở trên hợp lệ hoàn toàn mà vẫn đòi xoá sạch. Chỉ <code>plan</code> trên đúng state của môi trường đó mới cho biết chuyện gì sẽ xảy ra. Plan ở thư mục mới tinh, state rỗng, luôn chỉ ra "tạo mới" và chẳng chứng minh gì.</p></div>

<h3>Chạy thử 3: bản 2.1.0 kèm <code>moved</code>, ID được giữ</h3>
<p>Tác giả module sửa bằng một khối <code>moved</code> (đã chuyển nhà: địa chỉ cũ nay là địa chỉ mới). Tệp <code>modules/dns-v2-moved/main.tf</code>:</p>
<pre><code class="language-hcl"># module dns 2.1.0 - như 2.0.0, thêm khối "moved".
variable "records" {
  type = map(string)
}

resource "terraform_data" "dns_record" {
  for_each = var.records
  input    = { name = each.key, content = each.value, ttl = 1 }
}

moved {
  from = terraform_data.record
  to   = terraform_data.dns_record
}</code></pre>
<p>Đổi <code>source</code> thành <code>"./modules/dns-v2-moved"</code>, <code>init</code>, plan:</p>
<div class="out">$ terraform plan -out=up.tfplan
…
Terraform will perform the following actions:

  # module.dns.terraform_data.dns_record["api"] will be updated in-place
  # (moved from module.dns.terraform_data.record["api"])
  ~ resource "terraform_data" "dns_record" {
        id     = "1a0b15bb-4c10-463a-88bb-a41c01d1b091"
      ~ input  = {
          + content = "203.0.113.11"
            name    = "api"
          - value   = "203.0.113.11"
            # (1 unchanged attribute hidden)
…
Plan: 0 to add, 2 to change, 0 to destroy.</div>
<p>Cặp xoá-tạo đã biến mất; còn lại là <code>~</code> (sửa tại chỗ) và dòng <code>moved from</code>. Cổng bây giờ nói khác:</p>
<div class="out">$ terraform show -json up.tfplan &gt; up.json
$ node cong-nang-cap.mjs up.json
moved    module.dns.terraform_data.record["api"] -&gt; module.dns.terraform_data.dns_record["api"]
update   module.dns.terraform_data.dns_record["api"]
moved    module.dns.terraform_data.record["www"] -&gt; module.dns.terraform_data.dns_record["www"]
update   module.dns.terraform_data.dns_record["www"]
terraform 1.5.7: {"create":0,"update":2,"delete":0,"moved":2}
READ: someone must approve these changes
[exit 2]</div>
<p>Mã 2 nghĩa là "người phải đọc". Ở đây thay đổi đúng ý: trường đổi tên, ID giữ nguyên. Apply <em>đúng tệp plan đã đọc</em>, rồi plan lại. Bản nâng cấp chỉ xong khi plan sạch:</p>
<div class="out">$ terraform apply up.tfplan
…
Apply complete! Resources: 0 added, 2 changed, 0 destroyed.
$ terraform plan -detailed-exitcode
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[exit 0]</div>
<p>So ảnh theo ID. Lưu thành <code>anh-chup.mjs</code>, rồi <code>terraform show -json &gt; sau.json</code>:</p>
<pre><code class="language-javascript">// So hai ảnh chụp state "terraform show -json" theo ID tài nguyên.
// Cách gọi: node anh-chup.mjs truoc.json sau.json   (thoát 3 nếu có ID mất đi hoặc mới sinh)
import fs from 'node:fs';

function ids(file) {
  const found = new Map();
  const walk = (mod) =&gt; {
    for (const r of mod?.resources ?? []) if (r.mode === 'managed') found.set(r.values.id, r.address);
    for (const child of mod?.child_modules ?? []) walk(child);
  };
  walk(JSON.parse(fs.readFileSync(file, 'utf8')).values?.root_module);
  return found;
}

const [before, after] = process.argv.slice(2, 4).map(ids);
let lost = 0;
for (const [id, address] of before) {
  const now = after.get(id);
  if (!now) lost += 1;
  console.log(!now ? &#96;LOST     &#36;{address}&#96; : now === address ? &#96;same     &#36;{address}&#96; : &#96;renamed  &#36;{address} -&gt; &#36;{now}&#96;);
}
const added = [...after].filter(([id]) =&gt; !before.has(id));
for (const [, address] of added) console.log(&#96;NEW      &#36;{address}&#96;);
console.log(&#96;before=&#36;{before.size} after=&#36;{after.size} lost=&#36;{lost} new=&#36;{added.length}&#96;);
process.exitCode = lost || added.length ? 3 : 0;</code></pre>
<div class="out">$ terraform show -json &gt; sau.json
$ node anh-chup.mjs truoc.json sau.json
renamed  module.dns.terraform_data.record["api"] -&gt; module.dns.terraform_data.dns_record["api"]
renamed  module.dns.terraform_data.record["www"] -&gt; module.dns.terraform_data.dns_record["www"]
before=2 after=2 lost=0 new=0
[exit 0]</div>
<p>Hai địa chỉ đổi tên, không mất, không sinh thêm. Đây là tiêu chí nghiệm thu bạn dùng lại được cho mọi cuộc di chuyển, kể cả sang OpenTofu. Giới hạn: công cụ nhỏ này chỉ so ID, không so giá trị bên trong; cổng ở trên cũng bỏ qua thay đổi của <code>output</code>, và một plan chỉ có <code>moved</code> (hành động <code>no-op</code>) vẫn ra mã 0 dù địa chỉ trong sổ sẽ đổi.</p>

<h3>Quay lại được không?</h3>
<p>Giả sử apply xong mới thấy không ổn. Phản xạ đầu tiên: đẩy bản state sao lưu trở lại bằng <code>state push</code>. Máy soạn thử:</p>
<div class="out">$ jq '{version, terraform_version, serial}' terraform.tfstate
{
  "version": 4,
  "terraform_version": "1.5.7",
  "serial": 4
}
$ terraform state push truoc.tfstate
Failed to write state: cannot import state with serial 1 over newer state with serial 4
[exit 1]</div>
<p>Bị từ chối, và đó là điều tốt: sổ hiện tại có <code>serial</code> lớn hơn, Terraform không cho sổ cũ đè sổ mới. Có cờ <code>-force</code> để ép, nhưng chỉ dùng khi bạn chắc từ lúc sao lưu đến giờ không ai tạo thêm vật gì, không thì những vật đó thành "mồ côi": còn trên đời mà sổ không ghi. Cách khôi phục đầy đủ nằm ở bài 4.4.</p>
<p>Câu hỏi tiếp: đồng nghiệp còn bản cũ mở sổ do bản mới ghi thì có bị chặn không? Máy soạn <strong>sửa tay trên bản sao</strong> (chỉ làm trong lab) để giả hai tình huống. Một: số <code>terraform_version</code> mới hơn:</p>
<div class="out">$ jq '{version, terraform_version, serial}' terraform.tfstate
{
  "version": 4,
  "terraform_version": "1.17.3",
  "serial": 4
}
$ terraform plan
module.dns.terraform_data.dns_record["api"]: Refreshing state... [id=1a0b15bb-4c10-463a-88bb-a41c01d1b091]
module.dns.terraform_data.dns_record["www"]: Refreshing state... [id=bf5f05aa-a168-37f8-e2c6-7cf8a34c3dc2]

No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
[exit 0]</div>
<p>1.5.7 chạy tiếp, không một lời cảnh báo. Hai: số <code>version</code> của khuôn state lạ:</p>
<div class="out">$ jq '{version, terraform_version, serial}' terraform.tfstate
{
  "version": 5,
  "terraform_version": "1.5.7",
  "serial": 4
}
$ terraform plan

Error: Error acquiring the state lock

Error message: Unsupported state file format: The state file uses format
version 5, which is not supported by Terraform 1.5.7. This state file was
created by Terraform 1.5.7.

Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
[exit 1]</div>
<div class="callout warn"><p><strong>Đừng tin dòng tiêu đề.</strong> "Error acquiring the state lock" ở đây gây hiểu nhầm: không ai đang giữ khoá cả. Nguyên nhân thật nằm ở dòng <code>Unsupported state file format</code> ngay dưới. <strong>Đừng chạy <code>force-unlock</code> và đừng thêm <code>-lock=false</code></strong> dù thông báo có gợi ý: cả hai không làm bản cũ đọc được khuôn mới, mà còn tập cho bạn thói quen tắt chốt an toàn. Việc cần làm là chạy bằng bản Terraform đọc được khuôn đó, thường là bản đã ghi ra state.</p></div>
<p>Lần này bị chặn. Kết luận thận trọng: <strong>đừng trông vào state để chặn bản cũ</strong>. Thử nghiệm này dùng state sửa tay, không phải state do 1.17.3 ghi thật, nên nó chỉ cho thấy riêng con số đó không phải cái chốt. Cái chốt bạn đặt được là <code>required_version</code>. Đổi nó thành <code>"~&gt; 1.17.0"</code> rồi chạy bằng 1.5.7:</p>
<div class="out">$ terraform plan

Error: Unsupported Terraform Core version

  on main.tf line 2, in terraform:
   2:   required_version = "~&gt; 1.17.0"

This configuration does not support Terraform version 1.5.7. To proceed,
either choose another supported Terraform version or update this version
constraint. Version constraints are normally set for good reason, so updating
the constraint may lead to other errors or unexpected behavior.
[exit 1]</div>
<p>Máy người quên nâng bị dừng ngay ở cửa. Tệp plan đã lưu cũng ghi bản đã tạo ra nó; đổi công cụ thì tạo plan mới, đừng mang plan cũ sang:</p>
<div class="out">$ terraform show -json up.tfplan | jq '{format_version, terraform_version}'
{
  "format_version": "1.2",
  "terraform_version": "1.5.7"
}</div>
<table><thead><tr><th>Bạn đã làm tới đâu</th><th>Đường lui</th></tr></thead><tbody>
<tr><td>Mới <code>init</code>/<code>plan</code></td><td><code>git restore</code> code và tệp khoá, <code>init</code> lại.</td></tr>
<tr><td>Đã apply, state đã ghi lại</td><td>Khôi phục bản state trước đó (versioning hoặc bản sao), kèm đúng code và bản công cụ cũ, rồi plan để đối chiếu.</td></tr>
<tr><td>Apply đã xoá vật thật</td><td>State cũ không làm vật sống lại. Phải tạo lại, và phục hồi dữ liệu từ sao lưu.</td></tr>
</tbody></table>

<h3>Provider Cloudflare đổi bản lớn: từ v4 sang v5</h3>
<p>Theo hướng dẫn chính thức, v5 là bản <strong>viết lại từ đầu</strong>, sinh mã từ đặc tả API (OpenAPI) của Cloudflare. Với người viết Terraform, nghĩa là tên và hình dạng đổi hàng loạt:</p>
<table><thead><tr><th>v4</th><th>v5</th></tr></thead><tbody>
<tr><td><code>cloudflare_record</code></td><td><code>cloudflare_dns_record</code></td></tr>
<tr><td><code>value</code> (đã deprecated ở 4.52.5, có <code>content</code> thay)</td><td>chỉ còn <code>content</code></td></tr>
<tr><td><code>ttl</code> tuỳ chọn</td><td><code>ttl</code> bắt buộc (<code>1</code> = tự động)</td></tr>
<tr><td><code>name = "www"</code></td><td>hướng dẫn nâng cấp yêu cầu tên đầy đủ (<code>www.ten-mien</code>)</td></tr>
<tr><td><code>data { ... }</code> (block)</td><td><code>data = { ... }</code> (đối số)</td></tr>
<tr><td><code>allow_overwrite</code>, <code>hostname</code></td><td>đã bỏ</td></tr>
<tr><td><code>cloudflare_access_application</code></td><td><code>cloudflare_zero_trust_access_application</code></td></tr>
<tr><td><code>cloudflare_zone_settings_override</code></td><td>bỏ; thay bằng từng <code>cloudflare_zone_setting</code></td></tr>
</tbody></table>
<p>Cùng một bản ghi, viết kiểu v4:</p>
<pre><code class="language-hcl"># Kiểu provider v4 (chặng v4 cuối trước khi sang v5).
terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "4.52.5"
    }
  }
}

variable "zone_id" {
  type = string
}

resource "cloudflare_record" "www" {
  zone_id = var.zone_id
  name    = "www"
  type    = "A"
  value   = "203.0.113.10"
  proxied = true
}</code></pre>
<p>Và kiểu v5, kèm <code>moved</code> nối địa chỉ cũ sang loại mới:</p>
<pre><code class="language-hcl"># Cùng bản ghi đó, viết cho provider v5.
terraform {
  required_version = "&gt;= 1.8.0" # "moved" giữa hai loại tài nguyên
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~&gt; 5.30.0"
    }
  }
}

variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string
}

resource "cloudflare_dns_record" "www" {
  zone_id = var.zone_id
  name    = "www.&#36;{var.zone_name}"
  type    = "A"
  content = "203.0.113.10"
  proxied = true
  ttl     = 1
}

moved {
  from = cloudflare_record.www
  to   = cloudflare_dns_record.www
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider Cloudflare; hai tệp chỉ qua <code>terraform fmt -check</code>, chỉ kiểm định dạng) — trên máy bạn, cần thấy:</strong> với zone <em>thử</em> và token phạm vi hẹp, plan sau khi đổi sang v5 báo bản ghi được chuyển (<code>moved</code>) và không có <code>destroy</code>. <strong>Đạt khi</strong> apply xong, plan lại ra "No changes".</p></div>
<p>Trước khi dùng công cụ thật, tự viết một bản tí hon để hiểu nó tìm gì. Lưu <code>quet-v4.mjs</code> cạnh thư mục <code>cloud/v4</code> và <code>cloud/v5</code> chứa hai tệp trên:</p>
<pre><code class="language-javascript">// Tìm vài mẫu của provider v4 trong tệp .tf. Bản tí hon để học, KHÔNG phải tf-migrate.
// Cách gọi: node quet-v4.mjs &lt;thư-mục&gt;   (thoát 2 khi có chỗ phải sửa)
import fs from 'node:fs';
import path from 'node:path';

const ZT = 'cloudflare_zero_trust_'; // tiền tố tên tài nguyên ở provider v5
const TYPES = {
  cloudflare_record: 'cloudflare_dns_record',
  cloudflare_access_application: ZT + 'access_application',
  cloudflare_access_policy: ZT + 'access_policy',
  cloudflare_tunnel: ZT + 'tunnel_cloudflared',
  cloudflare_zone_settings_override: 'cloudflare_zone_setting (one per setting)',
};
const RECORD_LINES = [
  [/^&#92;s*value&#92;s*=/, '"value" is gone: use "content"'],
  [/^&#92;s*allow_overwrite&#92;s*=/, '"allow_overwrite" was removed'],
  [/^&#92;s*data&#92;s*&#92;{/, 'block "data {" becomes attribute "data = {"'],
];

console.log('MÔ PHỎNG (không phải tf-migrate thật) — quy tắc theo version-5-upgrade.md của provider cloudflare v5.30.0');
let found = 0;
const dir = process.argv[2];
for (const file of fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.tf')).sort()) {
  let record = null;
  const report = (n, text) =&gt; { found += 1; console.log(&#96;&#36;{file}:&#36;{n} &#36;{text}&#96;); };
  fs.readFileSync(path.join(dir, file), 'utf8').split('&#92;n').forEach((line, i) =&gt; {
    const head = line.match(/^resource&#92;s+"(&#92;w+)"&#92;s+"(&#92;w+)"/);
    if (head &amp;&amp; TYPES[head[1]]) report(i + 1, &#96;&#36;{head[1]} -&gt; &#36;{TYPES[head[1]]}&#96;);
    if (head?.[1] === 'cloudflare_record') record = { start: i + 1, ttl: false };
    if (!record) return;
    for (const [re, text] of RECORD_LINES) if (re.test(line)) report(i + 1, text);
    if (/^&#92;s*ttl&#92;s*=/.test(line)) record.ttl = true;
    if (line === '}') {
      if (!record.ttl) report(record.start, '"ttl" is required in v5, this block has none');
      record = null;
    }
  });
}
console.log(&#96;&#36;{found} thing(s) to change&#96;);
process.exitCode = found ? 2 : 0;</code></pre>
<div class="out">$ node quet-v4.mjs cloud/v4
MÔ PHỎNG (không phải tf-migrate thật) — quy tắc theo version-5-upgrade.md của provider cloudflare v5.30.0
main.tf:15 cloudflare_record -&gt; cloudflare_dns_record
main.tf:19 "value" is gone: use "content"
main.tf:15 "ttl" is required in v5, this block has none
3 thing(s) to change
[exit 2]
$ node quet-v4.mjs cloud/v5
MÔ PHỎNG (không phải tf-migrate thật) — quy tắc theo version-5-upgrade.md của provider cloudflare v5.30.0
0 thing(s) to change
[exit 0]</div>
<p>Đây là <strong>mô phỏng</strong> vài quy tắc bằng so mẫu từng dòng. Nó bỏ qua block lồng sâu, module, <code>for_each</code> sinh tên, và hàng chục tài nguyên khác. Đường đi thật theo hướng dẫn di chuyển của provider (đọc bản v5.30.0):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lên v4.52.5 trước</div><div class="lz-nsub">Ở bản thấp hơn thì bắt buộc. <code>init -upgrade</code>, plan, apply cho sạch.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Terraform đủ mới</div><div class="lz-nsub"><code>moved</code> giữa hai loại cần 1.8+. Nâng core là một PR riêng, làm trước.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu state</div><div class="lz-nsub"><code>terraform state pull</code> ra tệp, cất ngoài Git.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">tf-migrate sửa code</div><div class="lz-nsub">Chạy thử khô trước. Nó sửa tệp <code>.tf</code> và sinh <code>moved</code>, không sửa state.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đổi ràng buộc, init, plan, apply, plan</div><div class="lz-nsub">Từ v5.19, provider có sẵn bộ nâng state cho nhiều loại tài nguyên, chạy lúc plan/apply.</div></div></div>
</div>
<pre><code class="language-bash">terraform state pull > terraform.tfstate.backup
tf-migrate migrate --dry-run --source-version v4 --target-version v5
tf-migrate migrate --source-version v4 --target-version v5
grep -rn "MIGRATION WARNING" .        # chỗ công cụ không tự làm được
# sửa ràng buộc provider thành "~> 5.30.0", rồi:
terraform init -upgrade
terraform plan > plan.txt
tf-migrate verify-drift --file plan.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tf-migrate; tải tại trang releases của <code>cloudflare/tf-migrate</code>) — trên máy bạn, cần thấy:</strong> lượt chạy thử khô liệt kê những gì sẽ đổi mà không ghi tệp; <code>git diff</code> sau lượt thật chỉ chạm tệp <code>.tf</code>; <code>verify-drift</code> thoát 0 khi plan không có thay đổi ngoài dự kiến. <strong>Đạt khi</strong> mọi dòng "MIGRATION WARNING" đã được xử lý và plan không có <code>destroy</code> nào bạn không chủ ý.</p></div>
<p>Hai chỗ hướng dẫn cảnh báo rõ. Một: <code>cloudflare_access_policy</code> gắn vào một ứng dụng (có <code>application_id</code>) phải viết lại thành <code>policies</code> nằm trong ứng dụng; apply kết quả của công cụ mà chưa thêm có thể làm ứng dụng <em>mất hết chính sách truy cập</em>. Hai: một số tài nguyên không tự chuyển được, phải <code>state rm</code> rồi <code>import</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>). Nếu đang ở khoảng v5.0–v5.16, đọc mục "stepping stone" (bản bàn đạp) trong hướng dẫn trước khi nhảy lên bản mới nhất.</p>

<h3>Chuyển Terraform sang OpenTofu</h3>
<p>OpenTofu là nhánh mã nguồn mở tách ra năm 2023 sau khi HashiCorp đổi giấy phép; câu chuyện và cách chọn đã có ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">bài 1.3</a>. Chuyển không phải là "nâng cấp": bạn đổi sang <em>chủ thầu khác</em> dùng chung kiểu bản vẽ. Chỉ làm khi có lý do (giấy phép, tính năng như mã hoá state ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>, yêu cầu của khách).</p>
<p>Các bước theo trang Migration guide của OpenTofu:</p>
<pre><code class="language-bash">terraform plan                    # phải sạch trước đã
terraform state pull > truoc.tfstate
terraform show -json > truoc.json
git status                        # code đã commit

tofu --version
tofu init                         # tải provider từ registry của OpenTofu
git diff .terraform.lock.hcl
tofu plan                         # mong đợi: "No changes"
tofu apply                        # ghi lại state theo khuôn của OpenTofu nếu cần
tofu show -json > sau.json
node anh-chup.mjs truoc.json sau.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có OpenTofu) — trên máy bạn, cần thấy:</strong> <code>tofu plan</code> báo không có thay đổi (hoặc đúng bằng plan của Terraform trước đó); <code>anh-chup.mjs</code> in <code>lost=0 new=0</code>. Có thay đổi ngoài dự kiến thì <strong>đừng apply</strong>. <strong>Đạt khi</strong> sau đó một thay đổi nhỏ vô hại plan và apply được bằng <code>tofu</code>.</p></div>
<p><strong>Đường lui.</strong> Trang đó nêu: dừng dùng OpenTofu, khôi phục sao lưu nếu state đã đổi, rồi <code>terraform init</code> và <code>terraform plan</code>, kiểm không có thay đổi lạ. Thêm một bước trước <code>init</code>: đưa code và tệp khoá về commit trước khi chuyển. <code>tofu init</code> đã ghi lại <code>.terraform.lock.hcl</code> theo registry của OpenTofu; để nguyên tệp đó mà chạy <code>terraform init</code> thì bản provider có thể được chọn lại, thành một lần nâng ngoài ý muốn.</p>
<pre><code class="language-bash">git restore .terraform.lock.hcl   # thay đổi chưa commit: lấy lại tệp khoá (sửa cả .tf thì restore cả .tf)
# nếu đã commit sau khi chuyển, lấy từ commit trước đó:
# git restore --source=&lt;commit&gt; -- .terraform.lock.hcl "*.tf"
terraform init                    # cài lại đúng bản provider đã khoá
terraform plan                    # mong đợi: "No changes"</code></pre>
<ul>
<li><strong>Đừng gộp việc.</strong> Không bật mã hoá state trong cùng đợt chuyển: Terraform không đọc được sổ đã mã hoá, bạn tự cắt đường lui.</li>
<li><strong>Cả đội cùng chuyển một state.</strong> Người chạy <code>terraform</code>, người chạy <code>tofu</code> trên cùng một sổ là công thức gây rối. Đổi CI, tài liệu và máy mọi người trong một đợt.</li>
<li><strong>Kiểm đúng cặp phiên bản.</strong> Trang chung không nêu bản OpenTofu nào ứng với bản Terraform nào của bạn; hai bên đã có tính năng riêng. Đọc trang di chuyển cho đúng bản và thử ở dev. Bản OpenTofu ổn định mới nhất lúc soạn: 1.13.11.</li>
</ul>

<h3>Để CI làm cổng nâng cấp</h3>
<p><strong>CI</strong> (máy tự chạy kiểm tra trên mỗi PR) dùng đúng bản ghi trong <code>.terraform-version</code>, từ chối tự sửa tệp khoá, plan bằng token chỉ đọc, và chạy cổng ở trên. Đặt <code>cong-nang-cap.mjs</code> cùng thư mục cấu hình:</p>
<pre><code class="language-yaml"># Chỉ chạy trên PR từ nhánh upgrade/*: bản mới, state cũ, plan chỉ đọc.
name: upgrade-check
on:
  pull_request:
    paths: ["**/*.tf", "**/.terraform.lock.hcl", ".terraform-version"]
permissions:
  contents: read
concurrency:
  group: upgrade-check-&#36;{{ github.ref }}
  cancel-in-progress: false
jobs:
  plan:
    if: startsWith(github.head_ref, 'upgrade/')
    runs-on: ubuntu-24.04
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_PLAN_TOKEN }} # token chỉ đọc
    steps:
      - uses: actions/checkout@v7.0.1
      - id: pin
        run: echo "tf=$(cat .terraform-version)" &gt;&gt; "$GITHUB_OUTPUT"
      - uses: hashicorp/setup-terraform@v4.0.1
        with:
          terraform_version: &#36;{{ steps.pin.outputs.tf }}
          terraform_wrapper: false
      - run: terraform init -input=false -lockfile=readonly
      - run: terraform validate
      - run: terraform plan -input=false -lock-timeout=60s -out=up.tfplan
      - run: terraform show -json up.tfplan &gt; up.json
      - run: node cong-nang-cap.mjs up.json</code></pre>
<p>Tệp này đã qua <code>actionlint</code> và đọc lại bằng js-yaml; chưa chạy trên GitHub. Nó giả định cấu hình ở gốc repo và đã cấu hình backend; thông tin đăng nhập cho backend bạn tự thêm (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a> sẽ học kỹ).</p>
<p><strong>Cổng chỉ dành cho PR nâng cấp.</strong> Cổng coi <em>mọi</em> thay đổi tài nguyên là đáng dừng lại, kể cả một bản ghi bạn cố ý thêm. Nếu nó chạy trên mọi PR sửa <code>.tf</code>, PR bình thường cũng đỏ và cả đội sẽ quen bỏ qua màu đỏ. Vì vậy dòng <code>if</code> chỉ cho job chạy khi nhánh nguồn của PR bắt đầu bằng <code>upgrade/</code>:</p>
<table><thead><tr><th>PR từ nhánh</th><th>Nội dung</th><th>Kết quả mong đợi</th></tr></thead><tbody>
<tr><td><code>feat/add-record</code></td><td>Thêm một bản ghi</td><td>Job bị bỏ qua (skipped), không đỏ</td></tr>
<tr><td><code>upgrade/terraform-1.8</code></td><td>Chỉ đổi phiên bản, plan rỗng</td><td>Xanh, mã 0</td></tr>
<tr><td><code>upgrade/dns-module-2</code></td><td>Nâng module, plan có <code>update</code></td><td>Đỏ, mã 2: người review đọc plan rồi quyết định, không sửa cổng cho nó xanh</td></tr>
</tbody></table>
<p>Không dùng <code>on.pull_request.branches</code> cho việc này, vì bộ lọc đó xét nhánh <em>đích</em> (ví dụ <code>main</code>). Cái giá của cách lọc theo tên: PR nâng phiên bản đặt tên nhánh khác (kể cả PR do Renovate, Dependabot tự mở) sẽ lọt qua mà không qua cổng. Hãy thống nhất tiền tố, hoặc mở rộng điều kiện cho đúng tên nhánh các công cụ đó dùng. PR thường vẫn cần được xem plan theo quy trình hằng ngày; workflow này không làm việc đó.</p>

<h3>Góc kẻ xấu: bản mới là mã mới cầm token của bạn</h3>
<p>Nâng cấp provider hay module là tải mã người khác về chạy cạnh token Cloudflare. Phòng như sau: kiểm đúng địa chỉ <code>source</code>; đọc <code>git diff</code> của tệp khoá thay vì bấm duyệt cho qua; với module bên ngoài, đọc diff giữa hai tag; plan bằng token chỉ đọc. Với action trong CI cũng vậy: vụ <code>tj-actions/changed-files</code> (CVE-2025-30066, 03/2025) cho thấy action phổ biến bị chèn mã làm lộ bí mật vào log, nên ghim action theo SHA (mã commit) chắc hơn theo tag. Ví dụ trên dùng tag cho dễ đọc.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Plan sau nâng provider báo <code>~</code> ở nhiều tài nguyên dù code không đổi?</strong> Bản mới có thể đổi giá trị mặc định hoặc cách đọc. Đừng apply cho hết. Đọc changelog của provider, tìm trường đó, rồi mới quyết.</li>
<li><strong>Một đồng nghiệp đã apply bằng bản mới hơn?</strong> Đừng vội hạ bản. Cả đội nâng theo, cập nhật <code>required_version</code> và <code>.terraform-version</code>.</li>
<li><strong>Cần vá gấp lúc đang nâng dở?</strong> Giữ nhánh nâng cấp riêng, nhánh chính vẫn ghim bản cũ. Chưa apply bản mới vào prod thì đường vá vẫn thông.</li>
<li><strong>Dùng Pulumi hay CloudFormation?</strong> Cùng nguyên tắc: ghim, đọc ghi chú, xem trước, một thứ một lần.</li>
</ul>

<h3>Với cuongthai.com thì sao?</h3>
<p>cuongthai.com chạy một VPS + Docker Compose + script <code>deploy-nha.sh</code>. Ngày 18/08/2026 một ảnh backend dựng bằng nhầm Dockerfile: build xanh, đẩy xanh, tráo xanh, rồi API trả 502 khoảng bảy phút. Bài học đó áp thẳng vào đây: một bước "xanh" không chứng minh thứ chạy được, phải có phép kiểm sát với thực tế (với Terraform là plan trên state thật). Còn công việc nâng cấp Terraform chỉ tồn tại khi đã có Terraform. Với một người, vài bản ghi DNS ít đổi, ghim một bản và mỗi vài tháng nâng một lượt là đủ; cổng CI đáng thêm khi có người thứ hai cùng sửa, hoặc khi một plan sai có thể làm sập tên miền đang phục vụ người dùng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Phiên bản nằm trong repo (<code>required_version</code>, <code>.terraform-version</code>, tệp khoá), không nằm trong trí nhớ.</li>
<li>Nâng cấp là ticket riêng, PR riêng, đính kèm bản plan và đường lui; có người review.</li>
<li>Đi dev → staging (bản diễn tập) → prod, mỗi môi trường một state.</li>
<li>Trước đợt prod: sao lưu state, thống nhất tạm dừng các apply khác.</li>
<li>Có công cụ mở PR nâng phiên bản tự động (ví dụ Renovate, Dependabot); người vẫn phải đọc plan.</li>
<li>Tuần đầu intern ở dự án outsourcing: hay nhận lại repo ghim bản cũ. Đừng "tiện tay" chạy <code>init -upgrade</code> hay cài bản mới nhất rồi apply. Chạy <code>terraform version</code>, đọc <code>required_version</code> và tệp khoá, hỏi người phụ trách.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Làm sao để cả đội dùng cùng một bản Terraform và provider?"</strong> Trả lời mẫu: <code>required_version</code>, <code>required_providers</code>, commit tệp khoá, thêm <code>.terraform-version</code>; CI dùng đúng bản đó. <em>Hỏi sâu:</em> "Vì sao có <code>~&gt;</code> rồi vẫn cần tệp khoá?" Ràng buộc cho phép một khoảng, tệp khoá ghi đúng một bản. <em>Lỗi hay gặp:</em> tưởng tệp khoá ghi cả module.</p>
<p><strong>2 (intern/fresher). "Nâng provider lên bản lớn, bạn làm gì trước?"</strong> Trả lời mẫu: đảm bảo plan sạch, sao lưu state, đọc upgrade guide, đổi riêng thứ đó, plan ở dev. <em>Hỏi sâu:</em> "Vì sao plan phải sạch trước?" Để mọi thay đổi xuất hiện sau đó đều quy được cho bản nâng cấp. <em>Lỗi hay gặp:</em> "chạy <code>init -upgrade</code> rồi apply".</p>
<p><strong>3 (1–2 năm). "Plan sau nâng cấp đòi xoá và tạo lại bản ghi vừa bị đổi tên loại. Xử lý?"</strong> Trả lời mẫu: dừng; nối địa chỉ bằng <code>moved</code> nếu provider hỗ trợ (giữa hai loại cần 1.8+), không thì <code>state rm</code> rồi <code>import</code>; plan tới khi không còn destroy. <em>Hỏi sâu:</em> "<code>state rm</code> có xoá vật thật không?" Không, chỉ gạch khỏi sổ. <em>Lỗi hay gặp:</em> dùng <code>ignore_changes</code> để giấu.</p>
<p><strong>4 (3+ năm). "Chuyển 30 state sang OpenTofu thế nào, lui ra sao?"</strong> Trả lời mẫu: kiểm kê phiên bản và tính năng đang dùng, chọn một state ít rủi ro làm thí điểm, sao lưu, tiêu chí là plan rỗng và ID giữ nguyên, đổi CI cùng lúc, không gộp tính năng mới, rồi đi theo đợt. <em>Hỏi sâu:</em> "Khi nào đường lui khép lại?" Khi state đã mang thứ Terraform không đọc được, hoặc code đã dùng tính năng chỉ OpenTofu có. <em>Lỗi hay gặp:</em> hứa "tương thích 100%".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng <code>iac-lab/nang-cap</code> như trên với <code>dns-v1</code>, apply, rồi tạo <code>truoc.tfstate</code> và <code>truoc.json</code>.</li>
<li>Đổi <code>source</code> sang <code>dns-v2</code>, <code>init</code>, <code>plan -out=up.tfplan</code>, <code>show -json</code> ra <code>up.json</code>, chạy cổng. <em>Đừng apply.</em></li>
<li>Đổi sang <code>dns-v2-moved</code>, làm lại, đọc plan, apply tệp plan, plan lại.</li>
<li>Chụp ảnh sau: <code>terraform show -json &gt; sau.json</code>. So hai ảnh: <code>node anh-chup.mjs truoc.json sau.json</code>. Rồi thử <code>terraform state push truoc.tfstate</code>.</li>
<li>Đổi <code>required_version</code> thành <code>"~&gt; 1.0.0"</code>, chạy plan, đọc lỗi, đổi lại.</li>
</ol><p><strong>Đạt khi:</strong> cổng báo <code>STOP</code> (mã 3) ở bước 2 và <code>READ</code> (mã 2) ở bước 3; plan sau apply ra "No changes"; <code>anh-chup.mjs</code> in <code>lost=0 new=0</code>; <code>state push</code> bị từ chối vì <code>serial</code>; bước 5 báo "Unsupported Terraform Core version".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Changelog (nhật ký thay đổi)</span><span class="v">Danh sách điều đổi theo từng bản phát hành.</span></div>
<div class="kv"><span class="k">Breaking change (thay đổi phá vỡ)</span><span class="v">Thay đổi làm thứ đang chạy được hết chạy hoặc đổi hành vi.</span></div>
<div class="kv"><span class="k">Deprecated (sắp bỏ)</span><span class="v">Còn dùng được nhưng được báo trước là sẽ gỡ.</span></div>
<div class="kv"><span class="k">Downgrade (hạ bản)</span><span class="v">Quay về bản cũ hơn; dòng 1.x không bảo đảm làm được.</span></div>
<div class="kv"><span class="k">Gate (cổng chặn)</span><span class="v">Bước kiểm tự động, không đạt thì không đi tiếp.</span></div>
<div class="kv"><span class="k">Serial (số thứ tự state)</span><span class="v">Con số tăng dần giúp từ chối ghi đè bằng sổ cũ.</span></div>
<div class="kv"><span class="k">State upgrader (bộ nâng state)</span><span class="v">Mã trong provider đổi dữ liệu sổ sang hình dạng mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Core, provider, module và state là bốn thứ có phiên bản; mỗi PR chỉ đổi một thứ.</li>
<li>Đọc UPGRADE NOTES và hướng dẫn của mọi bản đi qua, dù được phép nhảy thẳng trong dòng 1.x.</li>
<li>Bằng chứng nâng cấp an toàn là plan trên state thật: không destroy ngoài ý muốn, apply xong thì rỗng, ID giữ nguyên.</li>
<li>Sao lưu state trước; hạ bản và đẩy sổ cũ đè sổ mới đều không phải đường lui dễ dàng.</li>
<li>Cloudflare v4 → v5 đổi tên hàng loạt: lên 4.52.5 trước, Terraform 1.8+ cho <code>moved</code> khác loại, đọc mọi cảnh báo.</li>
<li>Sang OpenTofu: sao lưu, <code>tofu init</code>, plan rỗng, rồi mới apply; đừng gộp thêm tính năng mới.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/v1-compatibility-promises" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform v1.x Compatibility Promises</span><span class="lc-sub">Điều gì được hứa giữ nguyên khi nâng trong dòng 1.x, và điều gì không.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/upgrade-guides" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Terraform Upgrade Guides</span><span class="lc-sub">Hướng dẫn nâng cấp của từng bản; chọn đúng phiên bản ở ô chọn của trang.</span></span>
</a>
<a class="link-card" href="https://github.com/cloudflare/terraform-provider-cloudflare/blob/v5.30.0/docs/guides/version-5-migration.md" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider: Version 5 Migration</span><span class="lc-sub">Thứ tự các bước, bảng đổi tên và cảnh báo; đọc trước khi đụng zone thật.</span></span>
</a>
<a class="link-card" href="https://github.com/cloudflare/tf-migrate" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">cloudflare/tf-migrate</span><span class="lc-sub">Cách cài, các cờ và giới hạn của công cụ chuyển code v4 sang v5.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/intro/migration/migration-guide/" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">OpenTofu: Migration guide</span><span class="lc-sub">Sao lưu, chuyển, kiểm plan và đường lui.</span></span>
</a>
<a class="link-card" href="https://github.com/opentofu/opentofu/releases" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">OpenTofu releases</span><span class="lc-sub">Ghi chú từng bản, gồm cả bản vá bảo mật có đổi hành vi.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — 🧪 Lab 6: import, drift and a safe module upgrade + milestone 6|||6.4 — 🧪 Lab 6: nhập, bắt drift, nâng module an toàn + 🛠 Mốc dự án 6",
      slug: "iac-6-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Gộp cả chương 6: nhập một zone làm tay mà không đổi gì, tự viết công cụ bắt drift, phân xử một đêm bị sửa lén và nâng module không tạo lại vật nào.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · Lab 6 + project milestone 6</span>
<h2>Take over a hand-made zone: import it, catch who edited it, then upgrade a module without recreating anything</h2>
<p class="lead">You inherit a domain and a bucket (a file container) built by hand, only half imported into Terraform. This lab turns all of chapter 6 into four PRs (pull requests: proposed code changes that someone else reviews) with an eight-point grader. When you finish, your output proves that you can import without changing anything, detect drift (a real object changed without going through Terraform), handle each kind of difference, and upgrade a module while every object keeps its ID.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Terraform 1.5 or newer, Node 22+, bash or zsh (on Windows use WSL2). The main lab needs no network and no account. The output here comes from the authoring machine (macOS arm64, Terraform 1.5.7, which is an old release, Node 26.8.1); IDs and the order of parallel lines will differ on yours.</p>

<h3>Context: "whose zone is this?"</h3>
<p>This is an invented scenario. In your first week as an intern you are given the infrastructure of LabFlow (a lab-room booking and equipment lending system). The zone (all DNS records of one domain) has six records, plus one bucket for images. Everything was created by hand on the dashboard (the web control panel). The previous person half wrote a Terraform folder, moved to another project and left one sentence:</p>
<blockquote><p>"The import is almost done, just apply the rest."</p></blockquote>
<p>Everyday picture: you take over a house with people living in it and a half-written register. Before "building according to the drawing" you must measure whether the drawing matches the real house. After that you walk round regularly to see who secretly repainted a wall. And when you renumber the rooms in the register, no room may be knocked down.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: state (Terraform's register of which objects it manages), the <code>import</code> block, and <code>plan -refresh-only</code> for changes made outside. This lab does not teach them again. It makes you use them in one run, on a configuration with planted faults.</p></div>
<table><thead><tr><th>Chapter 6 lesson</th><th>Where the lab uses it</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1 Import</a></td><td>PR 1: read the import plan, gate it, compare every value, decide what not to import</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2 Drift</a></td><td>PR 2 and PR 4: three-way compare, choose a direction, a scheduled check that never says "clean" by mistake</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">6.3 Upgrades</a></td><td>PR 3: a new module release wants to destroy; block it, add <code>moved</code></td></tr>
</tbody></table>
<p>So that it runs with no network and no Cloudflare account, the lab does not use a real provider (the plug-in that talks to a vendor) but two stand-ins. <code>terraform_data</code> (a built-in resource that calls nothing outside) plays the DNS records and the bucket. The file <code>cloud-gia.json</code> plays the "real cloud".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Code: records.auto.tfvars.json</div><div class="lz-nsub">What you WANT. Changed only through a PR.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">State: dns/terraform.tfstate</div><div class="lz-nsub">What Terraform REMEMBERS: which address is the object with which ID, and the values of the last apply.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cloud: cloud-gia.json</div><div class="lz-nsub">What EXISTS. dashboard.mjs edits it without telling anyone.</div></div></div>
</div>
<div class="callout warn"><p><strong>Limits of the stand-ins.</strong> A real provider reads the real object during refresh. <code>terraform_data</code> reads nothing. So "read the cloud" and "change the cloud" are done by Node scripts in this lab, and they print <code>MÔ PHỎNG / SIMULATION</code> as their first line. The <code>terraform</code> parts (plan, import, state, moved) are real runs. The idea "read the real object, compare with the register" follows the refresh step in the <a href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">plan command documentation</a>. The simulation ignores: attribute schemas, provider-computed values, API pagination, token permissions, state locking.</p></div>

<h3>Requirements</h3>
<ol>
<li>PR 1 may only <em>import</em>: 0 add, 0 change, 0 destroy. Values in code must match the cloud.</li>
<li>Every object you do not import must be listed in <code>khong-quan.json</code> ("not managed") with a reason.</li>
<li>Write <code>drift.mjs</code> yourself: match objects by ID, and return exit code (the number a program returns when it ends) 0 for clean, 2 for "a person must look", 1 for "could not check".</li>
<li>After the "night of hand edits": keep the emergency fix, revert the careless change, rebuild what was deleted, deal with the unknown object.</li>
<li>PR 3: move the four records into module release 2.0 with nothing destroyed or recreated.</li>
<li>PR 4: <code>kiem-dem.sh</code> ("nightly check") checks both plan and drift, never applies, and never reports clean on failure.</li>
<li>Every PR has a description: the plan summary line, the decisions taken, the way back (how to return to the previous situation if the PR turns out to be wrong; explained just below).</li>
<li>Never commit state files, the <code>tfplan</code> file or <code>plan.json</code> (they can contain secrets).</li>
</ol>
<h4>What "the way back" means</h4>
<p>Reverting the commit in git (<code>git revert</code>) changes the <strong>code only</strong>. State and the real objects stay as the apply left them. So the way back has to say what you do for each of the three:</p>
<table><thead><tr><th>Layer</th><th>Does reverting the commit undo it?</th><th>What you also need</th></tr></thead><tbody>
<tr><td>Code</td><td>Yes</td><td>A plan afterwards, read before any apply</td></tr>
<tr><td>State (which address owns which ID)</td><td>No</td><td><code>state rm</code> to let go of an object, or a <code>moved</code> block to give it its old address back</td></tr>
<tr><td>Real objects</td><td>No</td><td>Set the old value and apply; for something deleted, create it again from a saved copy</td></tr>
</tbody></table>
<p>Before each apply, save a copy of state: <code>terraform -chdir=dns state pull &gt; truoc-pr.tfstate</code> (<em>truoc-pr</em> means "before the PR"). Never commit it. It is a record to compare with, not an undo button: pushing an old state back can overwrite later changes. Before the very first apply there is no state yet, so there is little to save. Write your own descriptions first; a model is in the reference solution.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">Import</span><span class="lz-d">plan → gate → compare → apply exactly the plan file you read.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Drift</span><span class="lz-d">Record values, someone edits by hand overnight, you judge each item.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Module upgrade</span><span class="lz-d">Plan wants to destroy → block → add moved → 0/0/0.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">Nightly check</span><span class="lz-d">One command, three exit codes, read-only.</span></div>
</div>

<h3>Starter code</h3>
<p>Create <code>~/iac-lab/lab6/dns</code> (<code>mkdir -p ~/iac-lab/lab6/dns</code>). The three Terraform files go in <code>dns/</code>, everything else in <code>lab6/</code>. Run every command from <code>lab6/</code>.</p>
<p><code>cloud-gia.json</code> — what is running. The IDs are shaped like Cloudflare import IDs (<code>zone/record</code>) but are fake:</p>
<pre><code class="language-json">{
  "objects": [
    { "id": "zone-lab/rec-01", "name": "web", "type": "A", "content": "203.0.113.10", "proxied": true },
    { "id": "zone-lab/rec-02", "name": "www", "type": "CNAME", "content": "web.labflow.example", "proxied": true },
    { "id": "zone-lab/rec-03", "name": "api", "type": "A", "content": "203.0.113.10", "proxied": true },
    { "id": "zone-lab/rec-04", "name": "ssh", "type": "A", "content": "203.0.113.10", "proxied": false },
    { "id": "zone-lab/rec-05", "name": "_acme-challenge", "type": "TXT", "content": "token-from-cert-tool", "proxied": false },
    { "id": "zone-lab/rec-06", "name": "demo", "type": "CNAME", "content": "old-demo.hosting.example", "proxied": false },
    { "id": "acc-lab/labflow-uploads/default", "name": "labflow-uploads", "type": "R2", "content": "apac", "proxied": false }
  ]
}</code></pre>
<p><code>khong-quan.json</code> — objects deliberately not managed, with reasons (only one line so far):</p>
<pre><code class="language-json">{
  "zone-lab/rec-05": "written by the certificate tool, not by us"
}</code></pre>
<p><code>dns/main.tf</code>:</p>
<pre><code class="language-text"># LabFlow DNS and bucket, handed over half-imported.
# Each terraform_data below stands in for one real Cloudflare object.
variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = bool
  }))
}

resource "terraform_data" "record" {
  for_each = var.records
}

resource "terraform_data" "uploads" {
  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p><code>dns/records.auto.tfvars.json</code> (a variable file Terraform loads automatically):</p>
<pre><code class="language-json">{
  "records": {
    "web": { "name": "web", "type": "A", "content": "203.0.113.10", "proxied": true },
    "www": { "name": "www", "type": "CNAME", "content": "web.labflow.example", "proxied": true },
    "api": { "name": "api", "type": "A", "content": "203.0.113.10", "proxied": false },
    "ssh": { "name": "ssh", "type": "A", "content": "203.0.113.10", "proxied": false }
  }
}</code></pre>
<p><code>dns/imports.tf</code>:</p>
<pre><code class="language-text">import {
  to = terraform_data.record["web"]
  id = "zone-lab/rec-01"
}

import {
  to = terraform_data.record["www"]
  id = "zone-lab/rec-02"
}

import {
  to = terraform_data.record["api"]
  id = "zone-lab/rec-03"
}

import {
  to = terraform_data.uploads
  id = "acc-lab/labflow-uploads/default"
}</code></pre>
<p><code>cong.mjs</code> — the gate: a program reads the plan as JSON and lets only imports and address changes through.</p>
<pre><code class="language-javascript">// Gate: the saved plan may import and move, but must not create, change or destroy.
// Usage (from lab6): terraform -chdir=dns show -json tfplan | node cong.mjs
let text = '';
for await (const chunk of process.stdin) text += chunk;
const plan = JSON.parse(text); // empty or broken input throws: the gate stays closed

let imported = 0;
let moved = 0;
let bad = 0;
for (const r of plan.resource_changes ?? []) {
  if (r.change.importing) imported += 1;
  if (r.previous_address) moved += 1;
  const action = r.change.actions.join('+');
  if (action === 'no-op' || action === 'read') continue;
  console.log(&#96;&#36;{action.padEnd(14)} &#36;{r.address}&#96;);
  bad += 1;
}
console.log(&#96;import &#36;{imported}, move &#36;{moved}, other actions &#36;{bad}: &#36;{bad ? 'REJECTED' : 'OK to apply'}&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<p><code>so-khop.mjs</code> — compares code values with the cloud before you apply an import:</p>
<pre><code class="language-javascript">// Before applying an import plan: does the code say what the cloud says?
// Usage (from lab6): terraform -chdir=dns show -json tfplan &gt; plan.json &amp;&amp; node so-khop.mjs plan.json
import fs from 'node:fs';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const plan = load(process.argv[2]);
const code = load('dns/records.auto.tfvars.json').records;
const cloud = load('cloud-gia.json').objects;
const skipped = load('khong-quan.json');

console.log('MÔ PHỎNG / SIMULATION (a real provider reads these values itself)');
let problems = 0;
const bound = new Set();
for (const r of plan.resource_changes ?? []) {
  const id = r.change.importing?.id;
  if (id) bound.add(id);
  if (r.name !== 'record') continue;
  const real = cloud.find((o) =&gt; o.id === id);
  if (!real) {
    console.log(&#96;no real object  &#36;{r.address}&#96;);
    problems += 1;
    continue;
  }
  for (const [field, value] of Object.entries(code[r.index])) {
    if (real[field] === value) continue;
    console.log(&#96;wrong value     &#36;{r.address}.&#36;{field}: cloud &#36;{real[field]}, code &#36;{value}&#96;);
    problems += 1;
  }
}
for (const o of cloud) {
  if (bound.has(o.id) || Object.hasOwn(skipped, o.id)) continue;
  console.log(&#96;undecided       &#36;{o.id} (&#36;{o.type} &#36;{o.name})&#96;);
  problems += 1;
}
console.log(&#96;&#36;{problems} problem(s)&#96;);
process.exitCode = problems ? 1 : 0;</code></pre>
<p><code>dashboard.mjs</code> — the fake web dashboard:</p>
<pre><code class="language-javascript">// The fake web dashboard: changes cloud-gia.json without telling Terraform.
// node dashboard.mjs dem-qua        what happened last night
// node dashboard.mjs xoa &lt;id&gt;       delete one object by hand
import fs from 'node:fs';

const file = 'cloud-gia.json';
const cloud = JSON.parse(fs.readFileSync(file, 'utf8'));
const find = (id) =&gt; cloud.objects.find((o) =&gt; o.id === id);
const [command, id] = process.argv.slice(2);

if (command === 'dem-qua') {
  find('zone-lab/rec-01').proxied = false; // "just to debug", never turned back on
  find('zone-lab/rec-03').content = '203.0.113.99'; // emergency move to the spare server
  cloud.objects = cloud.objects.filter((o) =&gt; o.id !== 'zone-lab/rec-02'); // www deleted
  cloud.objects.push({ id: 'zone-lab/rec-07', name: 'promo', type: 'CNAME', content: 'unknown-shop.example', proxied: false });
  console.log('MÔ PHỎNG / SIMULATION: someone worked on the dashboard last night');
} else if (command === 'xoa' &amp;&amp; find(id)) {
  cloud.objects = cloud.objects.filter((o) =&gt; o.id !== id);
  console.log(&#96;MÔ PHỎNG / SIMULATION: deleted &#36;{id} by hand&#96;);
} else {
  console.error('usage: node dashboard.mjs dem-qua | xoa &lt;id&gt;');
  process.exit(1);
}
fs.writeFileSync(file, &#96;&#36;{JSON.stringify(cloud, null, 2)}&#92;n&#96;);</code></pre>
<p><code>provider-gia.mjs</code> — plays the "change the cloud" part of apply, only for the records you name:</p>
<pre><code class="language-javascript">// The fake provider: what a real "apply" would do to the cloud for the records you name.
// It writes the values stored in STATE into cloud-gia.json (creating the object if it is gone).
// Usage (from lab6): node provider-gia.mjs web www
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const file = process.env.CLOUD_FILE ?? 'cloud-gia.json';
const cloud = JSON.parse(fs.readFileSync(file, 'utf8'));
const state = JSON.parse(execFileSync('terraform', ['-chdir=dns', 'show', '-json'], { encoding: 'utf8' }));
const all = (m) =&gt; [...(m.resources ?? []), ...(m.child_modules ?? []).flatMap(all)];

console.log('MÔ PHỎNG / SIMULATION (not a real provider)');
for (const name of process.argv.slice(2)) {
  const r = all(state.values.root_module).find((x) =&gt; x.values.input?.name === name);
  if (!r) throw new Error(&#96;no record named &#36;{name} in state&#96;);
  const wanted = { id: r.values.id, ...r.values.input };
  const i = cloud.objects.findIndex((o) =&gt; o.id === wanted.id);
  if (i &lt; 0) cloud.objects.push(wanted);
  else cloud.objects[i] = wanted;
  console.log(&#96;&#36;{i &lt; 0 ? 'created' : 'updated'}  &#36;{name}: &#36;{wanted.content} proxied=&#36;{wanted.proxied}&#96;);
}
fs.writeFileSync(file, &#96;&#36;{JSON.stringify(cloud, null, 2)}&#92;n&#96;);</code></pre>
<p><code>drift.mjs</code> — an empty frame that <strong>you must write</strong>:</p>
<pre><code class="language-javascript">// YOUR JOB. Compare code, state and cloud; match cloud objects by ID, never by name.
// Exit code: 0 = clean, 2 = a person must look, 1 = the check itself failed.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const code = load('dns/records.auto.tfvars.json').records;
const cloud = load(process.env.CLOUD_FILE ?? 'cloud-gia.json').objects;
const skipped = load('khong-quan.json');
const state = JSON.parse(execFileSync('terraform', ['-chdir=dns', 'show', '-json'], { encoding: 'utf8' }));

console.log('MÔ PHỎNG / SIMULATION (a real provider does this during refresh)');
// TODO 1: collect every managed resource of state, child modules included
// TODO 2: for each one print DELETED, CHANGED, ADOPTED, PENDING or ok
// TODO 3: report cloud objects that no state entry owns (unless listed in khong-quan.json)
// TODO 4: set the exit code
console.error('drift.mjs is not written yet');
process.exitCode = 1;</code></pre>
<p><code>.gitignore</code> — put it in <code>lab6/</code> <strong>before your first commit</strong>. The lab itself produces <code>dns/tfplan</code>, <code>plan.json</code> and <code>dns/terraform.tfstate.backup</code>:</p>
<pre><code class="language-text"># Never commit: these can contain secrets
.terraform/
*.tfstate
*.tfstate.*
tfplan
*.tfplan
plan.json
terraform.tfvars
# .terraform.lock.hcl is deliberately NOT listed: commit it</code></pre>
<p><code>.terraform.lock.hcl</code> records the exact provider versions and their checksums, so it belongs in git. The main lab uses only the built-in provider and may not create one; the Cloudflare version below does. <code>.gitignore</code> does not untrack a file that was already committed, and a committed secret stays in history.</p>
<p>Do what the previous person said, but <em>plan only</em>:</p>
<pre><code class="language-bash">terraform -chdir=dns init
terraform -chdir=dns plan -out=tfplan
terraform -chdir=dns show -json tfplan | node cong.mjs
terraform -chdir=dns show -json tfplan &gt; plan.json &amp;&amp; node so-khop.mjs plan.json</code></pre>
<div class="out">…
  # terraform_data.record["ssh"] will be created
  + resource "terraform_data" "record" {
      + id = (known after apply)
    }
…
Plan: 4 to import, 1 to add, 0 to change, 0 to destroy.</div>
<div class="out">$ terraform -chdir=dns show -json tfplan | node cong.mjs
create         terraform_data.record["ssh"]
import 4, move 0, other actions 1: REJECTED
[exit 1]
$ terraform -chdir=dns show -json tfplan &gt; plan.json &amp;&amp; node so-khop.mjs plan.json
MÔ PHỎNG / SIMULATION (a real provider reads these values itself)
wrong value     terraform_data.record["api"].proxied: cloud true, code false
no real object  terraform_data.record["ssh"]
undecided       zone-lab/rec-04 (A ssh)
undecided       zone-lab/rec-06 (CNAME demo)
4 problem(s)
[exit 1]</div>
<p>"Just apply the rest" means Terraform intends to CREATE an <code>ssh</code> record that already exists: in the lab the register gains a ghost object (an entry with nothing real behind it); on Cloudflare the API refuses the identical record ("An identical record already exists") and the apply fails halfway; with a resource type that allows duplicates you end up with two objects. And Terraform does not see the wrong <code>proxied</code> value (whether traffic goes through Cloudflare's proxy) on <code>api</code> at all, because there is nothing behind <code>terraform_data</code> to read.</p>

<h3>PR 1 — Import without changing anything</h3>
<p>Fix until all three are true: the gate prints <code>OK to apply</code>, <code>so-khop.mjs</code> prints <code>0 problem(s)</code>, and the summary line has no add, change or destroy. Then run <code>terraform -chdir=dns apply tfplan</code>; <code>plan -detailed-exitcode</code> must return 0.</p>
<p>Answer this in the PR description: the <code>demo</code> record points to an old hosting service. Import it, delete it, or leave it? Who decides?</p>
<div class="callout warn"><p><strong>The attacker's view.</strong> A CNAME (alias record) that still points to a service you abandoned is a dangling record. If that service lets someone else register the old name, they can serve content under your domain (subdomain takeover). Defence: take inventory regularly, ask the owner, delete the record when the service is gone. "Do not import" must come with a task that somebody owns, not with forgetting.</p></div>

<h3>PR 2 — Record the values, then someone edits by hand overnight</h3>
<p>A real provider reads the attributes during import. With <code>terraform_data</code> the register holds only the ID. So <strong>only in this lab</strong>, add one line to the <code>record</code> block so that state has values to compare:</p>
<pre><code class="language-text"># LabFlow DNS and bucket.
# Each terraform_data below stands in for one real Cloudflare object.
variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = bool
  }))
}

resource "terraform_data" "record" {
  for_each = var.records
  input    = each.value # lab only: terraform_data cannot read values by itself
}

resource "terraform_data" "uploads" {
  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>The plan must now say <code>0 to add, 4 to change, 0 to destroy</code>. This only writes into the register. Apply, write <code>drift.mjs</code>, and while nobody has broken anything it must print only <code>ok</code> plus two <code>note</code> lines and exit with 0. Its contract:</p>
<table><thead><tr><th>Label</th><th>When</th><th>Exit code</th></tr></thead><tbody>
<tr><td><code>ok</code></td><td>Code, state and cloud agree (the bucket is only checked for existence)</td><td>0</td></tr>
<tr><td><code>note</code></td><td>Not managed, but declared in <code>khong-quan.json</code></td><td>0</td></tr>
<tr><td><code>CHANGED</code></td><td>Cloud differs from state, and code does not follow the cloud yet</td><td>2</td></tr>
<tr><td><code>ADOPTED</code></td><td>Cloud differs from state, but code already matches the cloud</td><td>2</td></tr>
<tr><td><code>DELETED</code></td><td>An ID in state no longer exists in the cloud</td><td>2</td></tr>
<tr><td><code>PENDING</code></td><td>Cloud matches state, code differs</td><td>2</td></tr>
<tr><td><code>UNMANAGED</code></td><td>In the cloud, owned by no state, not declared</td><td>2</td></tr>
<tr><td>(error)</td><td>Cannot read the cloud, cannot run <code>terraform</code>, or state is empty</td><td>1</td></tr>
</tbody></table>
<p>Once it works, let the night happen:</p>
<pre><code class="language-bash">node dashboard.mjs dem-qua
terraform -chdir=dns plan</code></pre>
<div class="out">$ node dashboard.mjs dem-qua
MÔ PHỎNG / SIMULATION: someone worked on the dashboard last night
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "No changes", so nobody touched the infrastructure.</strong> Here Terraform says "No changes" because <code>terraform_data</code> does not read the cloud. With a real provider, plan does see a <em>managed</em> object that was edited or deleted, but still does not see objects someone else added. In both cases "No changes" only speaks about what Terraform reads. Defence: know what your tool reads, and add an inventory step that compares against the list of real objects.</p></div>
<p>Now run <code>node drift.mjs</code>. You should see four items that need a person. Before typing any fixing command, copy the blank table below into the PR description and fill one row per item: where is <em>code right</em> (force the cloud back), where is the <em>cloud right</em> (change the code), and what is still unknown (ask, check the logs).</p>
<table><thead><tr><th>Item</th><th>Who is right (code / cloud / unknown)</th><th>Action</th></tr></thead><tbody>
<tr><td>…</td><td>…</td><td>…</td></tr>
<tr><td>…</td><td>…</td><td>…</td></tr>
<tr><td>…</td><td>…</td><td>…</td></tr>
<tr><td>…</td><td>…</td><td>…</td></tr>
</tbody></table>
<p>What the team can tell you:</p>
<ul>
<li><code>api</code> was moved urgently to the spare server <code>203.0.113.99</code> because the old one had a failing disk.</li>
<li>The proxy of <code>web</code> was turned off "to debug" and forgotten.</li>
<li>Nobody admits deleting <code>www</code>, and nobody knows what <code>promo</code> is.</li>
</ul>

<h3>PR 3 — Module release 2.0 renames the resource and the keys</h3>
<p>The platform team releases <code>zone</code> module 2.0: a new resource name and new <code>for_each</code> keys shaped <code>type-name</code>. Create <code>dns/modules/zone/main.tf</code>:</p>
<pre><code class="language-text"># Release 2.0 of the team's "zone" module: new resource name, new key format.
variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = bool
  }))
}

resource "terraform_data" "this" {
  for_each = { for r in var.records : lower("&#36;{r.type}-&#36;{r.name}") =&gt; r }
  input    = each.value
}</code></pre>
<p>and replace <code>dns/main.tf</code> with:</p>
<pre><code class="language-text">variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = bool
  }))
}

module "zone" {
  source  = "./modules/zone"
  records = var.records
}

resource "terraform_data" "uploads" {
  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>Delete <code>dns/imports.tf</code> if it is still there (its blocks point at the old addresses). Run <code>init</code>, then plan and send it through the gate:</p>
<div class="out">…
Plan: 4 to add, 0 to change, 4 to destroy.
$ terraform -chdir=dns show -json tfplan | node cong.mjs
delete         terraform_data.record["api"]
delete         terraform_data.record["ssh"]
delete         terraform_data.record["web"]
delete         terraform_data.record["www"]
create         module.zone.terraform_data.this["a-api"]
create         module.zone.terraform_data.this["a-ssh"]
create         module.zone.terraform_data.this["a-web"]
create         module.zone.terraform_data.this["cname-www"]
import 0, move 0, other actions 8: REJECTED
[exit 1]</div>
<p>With a real provider, applying this would delete four records that are serving users and then create them again. Your job: make the gate print <code>move 4, other actions 0</code>. Do not edit the module.</p>

<h3>PR 4 — One nightly command</h3>
<p>Write <code>kiem-dem.sh</code> (remember <code>chmod +x kiem-dem.sh</code>). It runs <code>terraform plan -detailed-exitcode</code> and <code>node drift.mjs</code>, then prints <code>RESULT: CLEAN</code> (code 0), <code>RESULT: ATTENTION</code> (code 2) or <code>RESULT: ERROR</code> (code 1). Fail closed: anything uncertain must never become CLEAN. Test it by renaming <code>cloud-gia.json</code>, running it, and renaming it back.</p>

<h3>The grader</h3>
<p><code>cham.mjs</code> reads state, cloud and code, then runs your <code>drift.mjs</code> against two deliberately altered copies of the cloud (one new value, one new name) and against a path that does not exist:</p>
<pre><code class="language-javascript">// Grader for lab 6. Usage (from the lab6 folder): node cham.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const run = (cmd, args, env = {}) =&gt; spawnSync(cmd, args, { encoding: 'utf8', env: { ...process.env, ...env } });

const cloud = load('cloud-gia.json').objects;
const code = Object.values(load('dns/records.auto.tfvars.json').records);
const shown = run('terraform', ['-chdir=dns', 'show', '-json']);
const root = shown.status === 0 ? (JSON.parse(shown.stdout).values?.root_module ?? {}) : {};
const all = (m) =&gt; [...(m.resources ?? []), ...(m.child_modules ?? []).flatMap(all)];
const managed = all(root);
const record = (name) =&gt; managed.find((r) =&gt; r.values.input?.name === name);
const inCloud = (name) =&gt; cloud.find((o) =&gt; o.name === name);
const byId = (id) =&gt; cloud.find((o) =&gt; o.id === id);
const same = (a, b) =&gt; ['name', 'type', 'content', 'proxied'].every((f) =&gt; a[f] === b[f]);
const kept = { web: 'zone-lab/rec-01', api: 'zone-lab/rec-03', ssh: 'zone-lab/rec-04' };

// two broken copies of the cloud (a new value, a new name): your drift.mjs must notice both
const check = (env) =&gt; run('node', ['drift.mjs'], env).status;
const altered = (change) =&gt; {
  fs.writeFileSync('cham-tam.json', JSON.stringify({ objects: cloud.map((o) =&gt; (o.name === 'ssh' ? { ...o, ...change } : o)) }));
  return check({ CLOUD_FILE: 'cham-tam.json' });
};
const clean = check();
const caught = altered({ content: '198.51.100.7' });
const renamed = altered({ name: 'shell' });
const broken = check({ CLOUD_FILE: 'no-such-file.json' });
fs.rmSync('cham-tam.json');

const checks = [
  ['web, api, ssh and the bucket are still the same objects',
    Object.entries(kept).every(([n, id]) =&gt; record(n)?.values.id === id)
      &amp;&amp; managed.some((r) =&gt; r.values.id === 'acc-lab/labflow-uploads/default')],
  ['every record in code exists in the cloud, with the same values',
    code.every((r) =&gt; {
      const real = byId(record(r.name)?.values.id);
      return Boolean(real) &amp;&amp; same(r, real);
    })],
  ['the emergency fix survived (api -&gt; 203.0.113.99)',
    inCloud('api')?.content === '203.0.113.99' &amp;&amp; code.some((r) =&gt; r.name === 'api' &amp;&amp; r.content === '203.0.113.99')],
  ['web is behind the proxy again', inCloud('web')?.proxied === true],
  ['the unknown record is gone, the skipped ones are untouched',
    !inCloud('promo') &amp;&amp; Boolean(inCloud('_acme-challenge')) &amp;&amp; Boolean(inCloud('demo'))],
  ['the four records live in module.zone',
    managed.filter((r) =&gt; r.address.startsWith('module.zone.')).length === 4],
  ['terraform plan reports no changes',
    run('terraform', ['-chdir=dns', 'plan', '-detailed-exitcode', '-input=false']).status === 0],
  ['drift.mjs: 0 clean, 2 new value or name, 1 cannot check',
    clean === 0 &amp;&amp; caught === 2 &amp;&amp; renamed === 2 &amp;&amp; broken === 1],
];

for (const [name, ok] of checks) console.log(&#96;&#36;{ok ? 'ok ' : 'BAD'}  &#36;{name}&#96;);
const passed = checks.filter(([, ok]) =&gt; ok).length;
console.log(&#96;&#36;{passed}/&#36;{checks.length} checks pass&#96;);
process.exitCode = passed === checks.length ? 0 : 1;</code></pre>

<h3>Hints in three levels</h3>
<p>If you are stuck, read one level at a time, not all three.</p>
<h4>Level 1 — how to think</h4>
<ul>
<li>PR 1: every line <code>so-khop.mjs</code> prints is a decision. Fix the code, not the cloud.</li>
<li>PR 2: the ID is the only thing that stays when people rename or edit.</li>
<li>Night edits: handle the "cloud is right" items FIRST, only then force the cloud.</li>
<li>PR 3: you met the block that says "this object changed address" in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li><code>terraform show -json</code> prints state; resources inside modules sit in <code>child_modules</code>, so walk it recursively.</li>
<li>Recorded values are in <code>values.input</code>, the ID is in <code>values.id</code>.</li>
<li>For <code>www</code>: a real provider notices the object is gone and proposes to create it. In the lab you must remove it from the register with <code>terraform state rm</code>.</li>
<li>Write one <code>moved</code> block per key, with <code>from</code> and <code>to</code>.</li>
</ul>
<h4>Level 3 — close to the answer</h4>
<ul>
<li>After <code>state rm</code>, read the summary line carefully. If you see <code>to import</code> instead of <code>to add</code>, ask: which block in the folder is still talking about <code>www</code>?</li>
<li>Order: change the IP of <code>api</code> in tfvars → plan → apply; <code>node provider-gia.mjs web</code>; <code>state rm</code> www → apply → <code>node provider-gia.mjs www</code>; save the evidence about <code>promo</code>, then <code>node dashboard.mjs xoa zone-lab/rec-07</code>.</li>
<li>A <code>moved</code> target looks like <code>module.zone.terraform_data.this["a-web"]</code>.</li>
<li>In the shell, join the two exit codes into one string and use <code>case</code>.</li>
</ul>

<h3>Rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead><tbody>
<tr><td>PR 1 only imports; values match; skipped objects have reasons</td><td>Gate says <code>OK to apply</code>, <code>so-khop.mjs</code> 0 problems, read <code>khong-quan.json</code></td><td>2</td></tr>
<tr><td><code>drift.mjs</code> matches by ID, sees objects inside modules, has all three exit codes</td><td><code>cham.mjs</code> line 8 + code reading</td><td>2</td></tr>
<tr><td>Correct judgement: keep the emergency fix, restore the proxy, rebuild www, deal with the unknown object</td><td><code>cham.mjs</code> lines 2–5</td><td>2</td></tr>
<tr><td>Module upgrade recreates nothing</td><td><code>cham.mjs</code> lines 1, 6, 7</td><td>2</td></tr>
<tr><td><code>kiem-dem.sh</code> reports ERROR when it breaks</td><td>Rename <code>cloud-gia.json</code> and run</td><td>1</td></tr>
<tr><td>PR descriptions are complete: summary line, decisions, way back, a note about <code>promo</code></td><td>Someone else can read and follow them</td><td>1</td></tr>
</tbody></table>
<p>8 points or more passes. Committing a state or plan file means doing it again, whatever the total.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Gate 1: plan</span><span class="lz-v">Terraform says what it intends to do. Nothing has changed.</span></div>
<div class="lz-layer"><span class="lz-k">Gate 2: a program reads the plan</span><span class="lz-v">cong.mjs blocks every create, update and delete in an import PR or an address-change PR.</span></div>
<div class="lz-layer"><span class="lz-k">Gate 3: a person reads</span><span class="lz-v">A program cannot tell a firefighting edit from a destructive one. A person decides.</span></div>
<div class="lz-layer"><span class="lz-k">Gate 4: check afterwards</span><span class="lz-v">kiem-dem.sh runs on a schedule and reports when reality drifts again.</span></div>
</div>

<h3>The real version on Cloudflare</h3>
<p>PR 1 against your own test zone and test bucket looks like this (a separate folder <code>lab6/that/</code>, two files):</p>
<pre><code class="language-text"># Real-world version of PR 1. Use a TEST zone and a narrowly scoped token.
terraform {
  required_version = "&gt;= 1.6.0" # variables in an import "id"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN

variable "account_id" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "record_id" {
  type = string # ID of ONE existing record in the test zone
}

variable "record" {
  type = object({
    name    = string
    type    = string
    content = string
    ttl     = number
    proxied = bool
  })
}

variable "bucket_name" {
  type = string
}

variable "bucket_location" {
  type = string # copy it from the existing bucket
}

resource "cloudflare_dns_record" "web" {
  zone_id = var.zone_id
  name    = var.record.name
  type    = var.record.type
  content = var.record.content
  ttl     = var.record.ttl
  proxied = var.record.proxied
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = var.bucket_name
  location   = var.bucket_location

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<pre><code class="language-text"># "id" built from variables needs Terraform 1.6 or newer.
import {
  to = cloudflare_dns_record.web
  id = "&#36;{var.zone_id}/&#36;{var.record_id}"
}

import {
  to = cloudflare_r2_bucket.uploads
  id = "&#36;{var.account_id}/&#36;{var.bucket_name}/default"
}</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN=...      <span class="tok-comment"># narrow token, test zone only; never write it into a repo file</span>
terraform init
terraform plan -out=import.tfplan    <span class="tok-comment"># fill the variables from an uncommitted terraform.tfvars</span>
terraform show -json import.tfplan | node ../cong.mjs</code></pre>
<p>Read the plan yourself. <strong>Only when the gate prints <code>OK to apply</code></strong>, run the second block:</p>
<pre><code class="language-bash">terraform apply import.tfplan        <span class="tok-comment"># applies exactly the plan you read</span>
terraform plan -detailed-exitcode    <span class="tok-comment"># 0 = no changes, 2 = still differs, 1 = error</span></code></pre>
<p>The gate only looks at the kind of action; it does not compare values the way <code>so-khop.mjs</code> does. Here the real provider does the comparing: a variable that differs from the real object shows up as an update, which the gate rejects. Neither of them lists objects you forgot to import, so keep your own inventory.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no downloaded Cloudflare provider and no account) — on your machine you should see:</strong> the plan says two objects will be imported. A <code>~</code> or <code>-/+</code> line means a variable does not match the real object yet: fix the variable, do not apply. The two files above were only checked with <code>terraform fmt -check</code>. An <code>id</code> built from variables needs Terraform 1.6 or newer. <strong>Done when:</strong> the gate prints <code>OK to apply</code>, and after the apply <code>plan -detailed-exitcode</code> says <code>No changes</code> and returns 0.</p></div>

<h3>How it is done at work</h3>
<ul>
<li>On outsourcing projects (work done for a client) you often inherit hand-built infrastructure. The first job is an inventory: what object, what ID, who owns it, managed or not. No table, no apply.</li>
<li>Imports go through their own PR with the plan attached and someone else approving. Do not mix imports with configuration changes.</li>
<li>Drift checks run on a schedule, with a read-only token where the vendor allows it; results become a ticket with an owner. A workflow example is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>; approved apply in CI comes in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a>.</li>
<li>Firefighting may edit by hand, but it must be written down and followed at once by a PR that brings it into code. The runbook (step-by-step handling guide) says who does it.</li>
<li>Upgrading a module or provider is a separate PR. The delete gate is run by a program; do not rely on a reviewer reading 200 lines.</li>
</ul>
<p>A real case showing why a gate is worth it: according to AWS's own summary, the S3 us-east-1 disruption of February 2017 started with an operational command entered with a wrong parameter, which removed more servers than intended. That was not Terraform. The lesson that carries over: a command with the power to delete needs a machine check of its scope <em>before</em> it runs.</p>

<h3>The interviewer will ask</h3>
<p><strong>1 (intern). "There is a DNS record created by hand. How do you bring it into Terraform?"</strong><br>Model answer: write the resource block and an <code>import</code> block with the right ID, plan, fix the code until only "to import" remains, apply, plan again and expect "No changes".<br>Follow-up: "Why not just run <code>terraform import</code>?" The old command writes state at once, with no plan for others to review.<br>Common mistake: believing import writes correct code by itself, or applying while the plan still shows <code>~</code>.</p>
<p><strong>2 (fresher). "Plan says No changes. Is the infrastructure surely the same as the code?"</strong><br>Model answer: only for objects in state and attributes the provider reads. Objects added outside are invisible; attributes under <code>ignore_changes</code> are not corrected even if they differ.<br>Follow-up: "How would you find unknown objects then?" Take inventory through the vendor API and compare with the IDs in state; read the audit log (record of who did what).<br>Common mistake: answering "yes, it is".</p>
<p><strong>3 (1–2 years). "Someone edited things by hand during an incident last night. What do you do this morning?"</strong><br>Model answer: do not apply yet. See what differs and ask the person; bring correct fixes into code first, let apply revert wrong ones; treat unknown objects as a security question.<br>Follow-up: "Why not apply right away to get clean?" Because apply returns the emergency fix to the old value and the incident comes back.<br>Common mistake: assuming the code is always right.</p>
<p><strong>4 (3+ years). "Your module renames a resource and many teams use it. How do you release it?"</strong><br>Model answer: ship <code>moved</code> blocks inside the module, bump the version according to how breaking it is, write upgrade notes, try it on one team's real state, gate deletions in CI.<br>Follow-up: "When is a <code>moved</code> block inside the module not enough?" When keys depend on each consumer's own data, they must write their own blocks; or when objects move to a different state.<br>Common mistake: "tell everyone to run <code>state mv</code> by hand".</p>

<h3>For cuongthai.com: when is this worth doing</h3>
<p>cuongthai.com runs on one VPS with Docker Compose, Cloudflare and R2, deployed by a script run by hand. On 02/07/2026 production was running an old, half-built image that did not mount the <code>/api/v1/gifs</code> route, so it returned 404; a smoke test (a quick check after deploy) that blocks on 404 was added afterwards. Same spirit as this lab: do not trust "I already did it", measure reality.</p>
<p>A DNS zone that rarely changes and has one keeper can live on careful notes. Importing it into Terraform pays off when a second person edits it, when you need to rebuild an environment from zero, or when you cannot answer "who created this record and why". Terraform on DNS also cannot see configuration files inside the VPS; that is Ansible's job from chapter 7.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li><code>drift.mjs</code> matches code to state by <code>name</code>. A real zone may hold two records with the same name. Make it still correct, then add a second record to prove it.</li>
<li>The bucket is only checked for existence. Record its location (<code>content</code>) in state and compare it.</li>
<li>Give every line of <code>khong-quan.json</code> a review date; once it passes, the item needs a person.</li>
<li>Also print a JSON report with only addresses and labels, no values, to attach to a ticket.</li>
</ul>

<h3>🛠 Project milestone 6</h3>
<p>Apply this to the topic you registered in the <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-8-bat-dau-tai-day">opening lesson</a> (or "LabFlow infrastructure as code"). Continue in the milestone 5 repository.</p>
<table><thead><tr><th>Deliverable</th><th>Content</th></tr></thead><tbody>
<tr><td><code>docs/kiem-ke.md</code> (inventory)</td><td>At least six existing objects: type, ID (mask sensitive parts), owner, managed or not, reason</td></tr>
<tr><td>Import PR</td><td>At least three real objects in a test zone/account, with a plan that only says "to import". No account: use a <code>cloud-gia.json</code> describing your own topic's infrastructure</td></tr>
<tr><td>Scheduled drift check</td><td>A script with three exit codes + a schedule (cron or a workflow as in lesson 6.2)</td></tr>
<tr><td><code>docs/runbook-drift.md</code></td><td>One page: who receives the report, three questions to answer before applying, the way back</td></tr>
<tr><td><code>docs/nang-cap.md</code> (upgrades)</td><td>Pinned versions (core, provider, module) and the steps to move up one level as in lesson 6.3</td></tr>
</tbody></table>
<p><strong>Done when:</strong> someone else edits one value in the test environment without telling you and the next check exits with 2 and names the right object; with read access broken (wrong token) the check exits with 1, not 0.</p>

<h3>✅ Reference solution (read only after finishing)</h3>
<h4>PR 1</h4>
<p>Three fixes: add the <code>ssh</code> import block (<code>to = terraform_data.record["ssh"]</code>, <code>id = "zone-lab/rec-04"</code>); change <code>proxied</code> of <code>api</code> to <code>true</code>; add <code>"zone-lab/rec-06": "old demo, owner unknown: ask before touching"</code> to <code>khong-quan.json</code>.</p>
<div class="out">…
Plan: 5 to import, 0 to add, 0 to change, 0 to destroy.
$ terraform -chdir=dns show -json tfplan | node cong.mjs
import 5, move 0, other actions 0: OK to apply
$ terraform -chdir=dns show -json tfplan &gt; plan.json &amp;&amp; node so-khop.mjs plan.json
MÔ PHỎNG / SIMULATION (a real provider reads these values itself)
0 problem(s)
Apply complete! Resources: 5 imported, 0 added, 0 changed, 0 destroyed.</div>
<h4>drift.mjs</h4>
<pre><code class="language-javascript">// Compare code, state and cloud; match cloud objects by ID, never by name.
// Exit code: 0 = clean, 2 = a person must look, 1 = the check itself failed.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const code = load('dns/records.auto.tfvars.json').records;
const cloud = load(process.env.CLOUD_FILE ?? 'cloud-gia.json').objects;
const skipped = load('khong-quan.json');
const state = JSON.parse(execFileSync('terraform', ['-chdir=dns', 'show', '-json'], { encoding: 'utf8' }));

console.log('MÔ PHỎNG / SIMULATION (a real provider does this during refresh)');
const all = (m) =&gt; [...(m.resources ?? []), ...(m.child_modules ?? []).flatMap(all)];
const managed = all(state.values?.root_module ?? {}).filter((r) =&gt; r.mode === 'managed');
if (managed.length === 0) throw new Error('state is empty: wrong folder or wrong backend?');

const fields = ['name', 'type', 'content', 'proxied'];
const diff = (a, b) =&gt; fields.filter((f) =&gt; a[f] !== b[f]);
const byName = Object.fromEntries(Object.values(code).map((r) =&gt; [r.name, r]));
let attention = 0;
const used = new Set(); // code entries already paired with a state entry
const report = (verdict, what, detail = '') =&gt; {
  console.log(&#96;&#36;{verdict.padEnd(10)} &#36;{what}&#36;{detail &amp;&amp; &#96;  &#36;{detail}&#96;}&#96;);
  if (verdict !== 'ok' &amp;&amp; verdict !== 'note') attention += 1;
};

for (const r of managed) {
  const real = cloud.find((o) =&gt; o.id === r.values.id);
  const saved = r.values.input;
  if (!real) report('DELETED', r.address, 'gone from the cloud');
  else if (!saved) report('ok', r.address, '(existence only)');
  else {
    const wanted = byName[saved.name] ?? byName[real.name]; // real.name: a rename already adopted
    if (wanted) used.add(wanted);
    if (!wanted) report('PENDING', r.address, 'removed from code');
    else if (diff(real, saved).length) {
      if (diff(wanted, real).length === 0) report('ADOPTED', r.address, 'code matches cloud, state is old');
      else report('CHANGED', r.address, diff(saved, real).map((f) =&gt; &#96;&#36;{f}: &#36;{saved[f]} -&gt; &#36;{real[f]}&#96;).join(', '));
    } else if (diff(wanted, saved).length) report('PENDING', r.address, &#96;code differs: &#36;{diff(wanted, saved)}&#96;);
    else report('ok', r.address);
  }
}
for (const r of Object.values(code)) {
  if (!used.has(r) &amp;&amp; !managed.some((m) =&gt; m.values.input?.name === r.name)) report('PENDING', r.name, 'in code, not in state');
}
const owned = new Set(managed.map((r) =&gt; r.values.id));
for (const o of cloud) {
  if (owned.has(o.id)) continue;
  if (Object.hasOwn(skipped, o.id)) report('note', o.id, &#96;not managed: &#36;{skipped[o.id]}&#96;);
  else report('UNMANAGED', o.id, &#96;&#36;{o.type} &#36;{o.name} -&gt; &#36;{o.content}&#96;);
}
console.log(&#96;&#36;{attention} item(s) need a person&#96;);
process.exitCode = attention ? 2 : 0;</code></pre>
<p>The four compared fields include <code>name</code>: someone can rename a record while its ID stays. Check it on a copy of the cloud, before any other change:</p>
<pre><code class="language-bash">sed 's/"name": "ssh"/"name": "shell"/' cloud-gia.json &gt; thu.json
CLOUD_FILE=thu.json node drift.mjs</code></pre>
<div class="out">$ CLOUD_FILE=thu.json node drift.mjs
MÔ PHỎNG / SIMULATION (a real provider does this during refresh)
ok         terraform_data.record["api"]
CHANGED    terraform_data.record["ssh"]  name: ssh -&gt; shell
ok         terraform_data.record["web"]
ok         terraform_data.record["www"]
ok         terraform_data.uploads  (existence only)
note       zone-lab/rec-05  not managed: written by the certificate tool, not by us
note       zone-lab/rec-06  not managed: old demo, owner unknown: ask before touching
1 item(s) need a person
[exit 2]</div>
<p>Limits of this solution: code is matched to state by <code>name</code>, falling back to the cloud's name for a rename already written into code (assumes one record per name), TTL (how long answers are cached) is not compared, the bucket is only checked for existence.</p>
<h4>The night of hand edits</h4>
<div class="out">$ node drift.mjs
MÔ PHỎNG / SIMULATION (a real provider does this during refresh)
CHANGED    terraform_data.record["api"]  content: 203.0.113.10 -&gt; 203.0.113.99
ok         terraform_data.record["ssh"]
CHANGED    terraform_data.record["web"]  proxied: true -&gt; false
DELETED    terraform_data.record["www"]  gone from the cloud
ok         terraform_data.uploads  (existence only)
note       zone-lab/rec-05  not managed: written by the certificate tool, not by us
note       zone-lab/rec-06  not managed: old demo, owner unknown: ask before touching
UNMANAGED  zone-lab/rec-07  CNAME promo -&gt; unknown-shop.example
4 item(s) need a person
[exit 2]</div>
<table><thead><tr><th>Item</th><th>Who is right</th><th>Action</th></tr></thead><tbody>
<tr><td><code>api</code> got a new IP</td><td>Cloud (firefighting with a reason)</td><td>Change the code first, then apply</td></tr>
<tr><td><code>web</code> proxy off</td><td>Code</td><td>Force the cloud back; with the proxy off, web traffic goes straight to the origin server (see below)</td></tr>
<tr><td><code>www</code> deleted</td><td>Code</td><td>Rebuild it, and find out who deleted it</td></tr>
<tr><td>unknown <code>promo</code></td><td>Not known: treat as suspicious</td><td>Capture or export the record and the audit log, tell the person in charge, delete it; if it stays unclear who created it, secure the account (below)</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Turning the proxy back on does not hide the server.</strong> <code>ssh</code> is DNS-only (<code>proxied=false</code>) and points to the same IP <code>203.0.113.10</code> as <code>web</code>, so that record still reveals the origin machine. Proxying <code>web</code> only restores the shield for web traffic; you also need a firewall that accepts ports 80/443 only from Cloudflare's IP ranges.</p></div>
<p><strong>The unknown record may mean a stolen login.</strong> A record created on the dashboard can come from a person's account that was taken over, so rotating an API token is not enough, and deleting at once destroys evidence. Order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Keep evidence</span><span class="lz-d">Screenshot or export the record and the audit log.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tell the owner</span><span class="lz-d">The person in charge of the domain or of security.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Delete</span><span class="lz-d">Remove the unknown record.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Creator unclear?</span><span class="lz-d">Revoke sessions, change passwords, check 2FA, account members and every API token.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — applying at once to get "clean" before taking the fix into code.</strong> Code and register still hold the old IP. Forcing the cloud to that sends <code>api</code> back to the server with the failing disk. Try it on a copy of the cloud (<code>cp cloud-gia.json thu.json</code>) to see:</p></div>
<div class="out">$ CLOUD_FILE=thu.json node provider-gia.mjs api
MÔ PHỎNG / SIMULATION (not a real provider)
updated  api: 203.0.113.10 proxied=true</div>
<p>The right order: change <code>content</code> of <code>api</code> in tfvars to <code>203.0.113.99</code>. <code>drift.mjs</code> switches the label from <code>CHANGED</code> to <code>ADOPTED</code>, and the plan only updates the register:</p>
<div class="out">ADOPTED    terraform_data.record["api"]  code matches cloud, state is old
…
          ~ content = "203.0.113.10" -&gt; "203.0.113.99"
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Apply, then <code>node provider-gia.mjs web</code>. With a real provider one apply would both restore the proxy and recreate <code>www</code>. In the lab <code>www</code> must first leave the register, and this is where people trip if they still keep <code>imports.tf</code>:</p>
<div class="out">$ terraform -chdir=dns state rm 'terraform_data.record["www"]'
Removed terraform_data.record["www"]
Successfully removed 1 resource instance(s).
…
  # terraform_data.record["www"] will be updated in-place
  # (imported from "zone-lab/rec-02")
…
Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.</div>
<p>Terraform does not create a new one; it <em>imports the dead ID again</em>: the <code>import</code> block is still there, and since the address has just left state the block is active again. (<code>terraform_data</code> accepts any ID; a real provider has to read the object, so the result will differ.) Do not apply. Delete the file and plan again:</p>
<div class="out">$ rm dns/imports.tf
…
Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Apply, then let the "provider" create the object and clean up the unknown record:</p>
<div class="out">$ node provider-gia.mjs www
MÔ PHỎNG / SIMULATION (not a real provider)
created  www: web.labflow.example proxied=true
$ node dashboard.mjs xoa zone-lab/rec-07
MÔ PHỎNG / SIMULATION: deleted zone-lab/rec-07 by hand
$ node drift.mjs
MÔ PHỎNG / SIMULATION (a real provider does this during refresh)
ok         terraform_data.record["api"]
ok         terraform_data.record["ssh"]
ok         terraform_data.record["web"]
ok         terraform_data.record["www"]
ok         terraform_data.uploads  (existence only)
note       zone-lab/rec-05  not managed: written by the certificate tool, not by us
note       zone-lab/rec-06  not managed: old demo, owner unknown: ask before touching
0 item(s) need a person</div>
<h4>PR 3</h4>
<p><code>dns/moved.tf</code>:</p>
<pre><code class="language-text">moved {
  from = terraform_data.record["web"]
  to   = module.zone.terraform_data.this["a-web"]
}

moved {
  from = terraform_data.record["www"]
  to   = module.zone.terraform_data.this["cname-www"]
}

moved {
  from = terraform_data.record["api"]
  to   = module.zone.terraform_data.this["a-api"]
}

moved {
  from = terraform_data.record["ssh"]
  to   = module.zone.terraform_data.this["a-ssh"]
}</code></pre>
<div class="out">…
  # terraform_data.record["web"] has moved to module.zone.terraform_data.this["a-web"]
…
Plan: 0 to add, 0 to change, 0 to destroy.
$ terraform -chdir=dns show -json tfplan | node cong.mjs
import 0, move 4, other actions 0: OK to apply
…
$ terraform -chdir=dns state list
terraform_data.uploads
module.zone.terraform_data.this["a-api"]
module.zone.terraform_data.this["a-ssh"]
module.zone.terraform_data.this["a-web"]
module.zone.terraform_data.this["cname-www"]</div>
<p>Notice that <code>drift.mjs</code> still works after the refactor (reorganising code without changing behaviour) because it walks child modules and matches by ID. A version that read only <code>root_module</code> would report four records as unknown objects.</p>
<h4>PR 4</h4>
<pre><code class="language-bash">#!/usr/bin/env bash
# Nightly check. Never applies anything.
# Exit code: 0 = clean, 2 = needs a person, 1 = the check itself failed.
set -u
cd "$(dirname "$0")" || exit 1

terraform -chdir=dns plan -input=false -no-color -detailed-exitcode &gt;/dev/null
plan_code=$?
node drift.mjs
drift_code=$?

echo "plan=$plan_code drift=$drift_code"
case "$plan_code$drift_code" in
  00) echo "RESULT: CLEAN" ;;
  02 | 20 | 22)
    echo "RESULT: ATTENTION"
    exit 2
    ;;
  *)
    echo "RESULT: ERROR"
    exit 1
    ;;
esac</code></pre>
<div class="out">$ ./kiem-dem.sh
MÔ PHỎNG / SIMULATION (a real provider does this during refresh)
ok         terraform_data.uploads  (existence only)
ok         module.zone.terraform_data.this["a-api"]
ok         module.zone.terraform_data.this["a-ssh"]
ok         module.zone.terraform_data.this["a-web"]
ok         module.zone.terraform_data.this["cname-www"]
note       zone-lab/rec-05  not managed: written by the certificate tool, not by us
note       zone-lab/rec-06  not managed: old demo, owner unknown: ask before touching
0 item(s) need a person
plan=0 drift=0
RESULT: CLEAN
$ ./kiem-dem.sh      # cloud-gia.json renamed away
Error: ENOENT: no such file or directory, open 'cloud-gia.json'
plan=0 drift=1
RESULT: ERROR
exit 1</div>
<p>And the grader:</p>
<div class="out">$ node cham.mjs
ok   web, api, ssh and the bucket are still the same objects
ok   every record in code exists in the cloud, with the same values
ok   the emergency fix survived (api -&gt; 203.0.113.99)
ok   web is behind the proxy again
ok   the unknown record is gone, the skipped ones are untouched
ok   the four records live in module.zone
ok   terraform plan reports no changes
ok   drift.mjs: 0 clean, 2 new value or name, 1 cannot check
8/8 checks pass</div>

<h4>PR descriptions: a model</h4>
<table><thead><tr><th>PR</th><th>Plan summary line</th><th>Decisions</th><th>Way back</th></tr></thead><tbody>
<tr><td>1 Import</td><td><code>5 to import, 0 to add, 0 to change, 0 to destroy</code></td><td><code>api</code> code follows the cloud (<code>proxied = true</code>); <code>demo</code> and <code>_acme-challenge</code> not managed</td><td>Let go of exactly the five addresses just imported, remove the <code>import</code> blocks, revert the code; real objects are untouched</td></tr>
<tr><td>2 Drift</td><td><code>0 to add, 4 to change, 0 to destroy</code></td><td><code>api</code> keep cloud; <code>web</code> and <code>www</code> follow code; <code>promo</code> evidence saved, reported, deleted</td><td>Reverting code does not undo fixes made on the cloud: set the old value in code and apply</td></tr>
<tr><td>3 Module 2.0</td><td><code>0 to add, 0 to change, 0 to destroy</code>, <code>move 4</code></td><td>Module not edited; one <code>moved</code> block per key</td><td>Revert the code and add <code>moved</code> in the opposite direction, removing the old blocks</td></tr>
<tr><td>4 Nightly check</td><td>No plan change</td><td>Read-only, three exit codes</td><td>Switch off the schedule and revert the script; nothing in state or cloud to undo</td></tr>
</tbody></table>
<p><strong>The <code>demo</code> question, model answer:</strong> "Leave it as it is in this PR: not imported, not deleted. The person responsible for the domain decides whether the old hosting service is still in use, by 22/12/2026. If it is gone, the record is deleted in its own PR. If someone else could register the old name, this cannot wait for the deadline."</p>
<p><strong>Way back from PR 1.</strong> The commands (the state copy was taken before):</p>
<pre><code class="language-bash">terraform -chdir=dns state rm 'terraform_data.record["web"]' 'terraform_data.record["www"]' &#92;
  'terraform_data.record["api"]' 'terraform_data.record["ssh"]' terraform_data.uploads
rm dns/imports.tf
terraform -chdir=dns plan</code></pre>
<div class="out">Successfully removed 5 resource instance(s).
…
Plan: 5 to add, 0 to change, 0 to destroy.</div>
<p>Look at that line: <code>state rm</code> plus removing the <code>import</code> blocks is only half. The code still describes five objects that state no longer holds, so Terraform wants to create them. <strong>Do not apply.</strong> Revert the code of PR 1 as well (the resource blocks it added). In this lab part of that code came from the previous person, so the equivalent is: empty <code>records</code> and remove the <code>uploads</code> block. The plan then says <code>No changes</code>, and nothing real was touched.</p>
<p><strong>Way back from PR 2.</strong> Example: the spare server turns out worse and <code>api</code> must return. Put <code>203.0.113.10</code> back in tfvars, plan, apply (in the lab also <code>node provider-gia.mjs api</code>), and only after checking the old server works. A recreated <code>www</code> or a deleted <code>promo</code> does not come back or disappear through a revert either: change code and apply, or recreate from the saved export.</p>
<p><strong>Way back from PR 3.</strong> Restore the <code>dns/main.tf</code> of PR 2, then replace the whole content of <code>dns/moved.tf</code> with the reverse blocks:</p>
<pre><code class="language-text">moved {
  from = module.zone.terraform_data.this["a-web"]
  to   = terraform_data.record["web"]
}

moved {
  from = module.zone.terraform_data.this["cname-www"]
  to   = terraform_data.record["www"]
}

moved {
  from = module.zone.terraform_data.this["a-api"]
  to   = terraform_data.record["api"]
}

moved {
  from = module.zone.terraform_data.this["a-ssh"]
  to   = terraform_data.record["ssh"]
}</code></pre>
<div class="out">Plan: 0 to add, 0 to change, 0 to destroy.
import 0, move 4, other actions 0: OK to apply</div>
<p>Replace, do not append. With the old blocks still there, Terraform 1.5.7 stops, because the old block says to move away from an address that the code declares again:</p>
<div class="out">Error: Moved object still exists

  on moved.tf line 1:
   1: moved {

This statement declares a move from terraform_data.record["web"], but that
resource instance is still declared at main.tf:13,14.
…</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>After finishing the lab, back up: <code>cp cloud-gia.json cloud.bak; cp khong-quan.json skip.bak; cp dns/records.auto.tfvars.json tfvars.bak</code>.</li>
<li>Delete the bucket: <code>node dashboard.mjs xoa acc-lab/labflow-uploads/default</code>, run <code>node drift.mjs</code>. Write down why "recreate the bucket" is NOT enough. (Hint: where are the files, and has a backup ever been restored?) Restore: <code>cp cloud.bak cloud-gia.json</code>.</li>
<li>Change the IP of <code>ssh</code> in tfvars to <code>203.0.113.20</code> without applying, run <code>./kiem-dem.sh</code>. Predict the two numbers <code>plan=</code> and <code>drift=</code> first. Restore.</li>
<li>Remove the <code>rec-06</code> line from <code>khong-quan.json</code> (drop the leftover comma too), run again, predict first. Restore.</li>
</ol>
<p><strong>Done when:</strong> step 2 prints <code>DELETED    terraform_data.uploads</code>; step 3 prints <code>plan=2 drift=2</code>; step 4 prints <code>plan=0 drift=2</code> with <code>UNMANAGED  zone-lab/rec-06</code>; at the end <code>node cham.mjs</code> prints <code>8/8 checks pass</code> again.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Import</span><span class="v">Recording in state that an existing object belongs to an address in code.</span></div>
<div class="kv"><span class="k">Drift</span><span class="v">A real object changed without going through Terraform.</span></div>
<div class="kv"><span class="k">Unmanaged</span><span class="v">A real object owned by no state, so plan never mentions it.</span></div>
<div class="kv"><span class="k">Gate</span><span class="v">A program that reads the plan and refuses actions that are not allowed.</span></div>
<div class="kv"><span class="k">moved block</span><span class="v">Tells Terraform an object now lives at a new address, so do not destroy and recreate it.</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">If the check cannot run, report an error, not "clean".</span></div>
<div class="kv"><span class="k">Dangling record</span><span class="v">A DNS record still pointing at an abandoned service.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>On a handover, take inventory and read the plan first; never "just apply the rest".</li>
<li>A correct import only says "to import", and the values in code match the real objects.</li>
<li>"No changes" only speaks about what Terraform can read.</li>
<li>On drift, decide which side is right, and bring the correct fix into code BEFORE applying.</li>
<li>A module upgrade that renames or rekeys needs <code>moved</code> and a delete gate.</li>
<li>An automated check must tell apart clean, needs a person, and could not check.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">Terraform — Import</span><span class="lc-sub">The import block and how to write the destination resource.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Terraform — the plan command</span><span class="lc-sub">refresh-only, detailed-exitcode, saved plan files.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">What state holds and why it must be protected.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS — summary of the S3 us-east-1 disruption (2017)</span><span class="lc-sub">An operational command with a wrong parameter, and what AWS changed afterwards.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · Lab chương 6 + Mốc dự án 6</span>
<h2>Nhận bàn giao một zone làm tay: nhập vào code, bắt được ai sửa lén, rồi nâng module mà không vật nào bị tạo lại</h2>
<p class="lead">Bạn nhận một tên miền và một bucket (ngăn chứa tệp) dựng bằng tay, mới nhập vào Terraform được một nửa. Lab gộp cả chương 6 thành bốn PR (pull request: đề nghị gộp code để người khác xem) và có máy chấm tám tiêu chí. Làm xong, bạn chứng minh được bằng output: nhập mà không đổi gì, phát hiện drift (trôi lệch: vật thật bị đổi không qua Terraform), xử đúng từng kiểu lệch, và nâng một module mà ID của mọi vật giữ nguyên.</p>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Terraform 1.5 trở lên, Node 22+, bash hoặc zsh (Windows dùng WSL2). Lab chính không cần mạng, không cần tài khoản. Output trong bài chạy trên máy soạn (macOS arm64, Terraform 1.5.7 là bản cũ, Node 26.8.1); ID và thứ tự các dòng chạy song song sẽ khác ở máy bạn.</p>

<h3>Bối cảnh: "zone này là của ai?"</h3>
<p>Đây là tình huống dựng ra. Tuần đầu thực tập, bạn được giao hạ tầng của LabFlow (hệ thống đặt phòng lab, mượn thiết bị). Zone (vùng DNS: toàn bộ bản ghi của một tên miền) có sáu bản ghi, kèm một bucket ảnh. Tất cả tạo tay trên dashboard (bảng điều khiển web). Người trước viết dở một thư mục Terraform rồi chuyển dự án, để lại đúng một câu:</p>
<blockquote><p>"Nhập gần xong rồi, apply nốt là được."</p></blockquote>
<p>Liên tưởng đời thường: bạn nhận một căn nhà đang có người ở, sổ ghi dở. Trước khi "thi công theo bản vẽ", phải đo lại xem bản vẽ có đúng nhà thật không. Sau đó phải đi một vòng định kỳ xem ai lén sơn lại tường. Và khi đổi cách đánh số phòng trong sổ, không được đập phòng nào.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4 — State</a>: state (sổ Terraform ghi nó đang quản vật nào), khối <code>import</code>, và <code>plan -refresh-only</code> cho thay đổi làm bên ngoài. Lab này không giảng lại. Nó bắt bạn dùng chúng liền một mạch, trên một cấu hình có lỗi cài sẵn.</p></div>
<table><thead><tr><th>Bài của chương 6</th><th>Lab dùng ở đâu</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1 Import</a></td><td>PR 1: đọc plan nhập, cổng chặn, so từng giá trị, quyết định vật nào không nhập</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2 Drift</a></td><td>PR 2 và PR 4: so ba bản, chọn hướng xử lý, kiểm định kỳ không báo "sạch" nhầm</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">6.3 Nâng cấp</a></td><td>PR 3: bản module mới đòi xoá, chặn lại, thêm <code>moved</code></td></tr>
</tbody></table>
<p>Để chạy được không cần mạng hay tài khoản Cloudflare, lab không dùng provider (phần bổ trợ nói chuyện với nhà cung cấp) thật mà dùng hai thứ đóng thế. <code>terraform_data</code> (tài nguyên dựng sẵn, không gọi ra ngoài) đóng vai bản ghi DNS và bucket. Tệp <code>cloud-gia.json</code> đóng vai "đám mây thật".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Code: records.auto.tfvars.json</div><div class="lz-nsub">Điều bạn MUỐN. Chỉ đổi bằng PR.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">State: dns/terraform.tfstate</div><div class="lz-nsub">Điều Terraform GHI NHỚ: địa chỉ nào là vật có ID nào, giá trị lần apply gần nhất.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cloud: cloud-gia.json</div><div class="lz-nsub">Điều ĐANG CÓ. dashboard.mjs sửa nó mà không báo ai.</div></div></div>
</div>
<div class="callout warn"><p><strong>Ranh giới của đóng thế.</strong> Provider thật tự đọc vật thật ở bước refresh (đọc lại). <code>terraform_data</code> không đọc gì cả. Vì thế những việc "đọc cloud" và "sửa cloud" trong lab do script Node làm, và chúng in dòng đầu <code>MÔ PHỎNG / SIMULATION</code>. Phần <code>terraform</code> (plan, import, state, moved) là chạy thật. Ý tưởng "đọc vật thật rồi so với sổ" theo bước refresh trong <a href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">tài liệu lệnh plan</a>. Mô phỏng bỏ qua: lược đồ thuộc tính, giá trị provider tự tính, phân trang API, quyền của token, khoá state.</p></div>

<h3>Yêu cầu</h3>
<ol>
<li>PR 1 chỉ được <em>nhập</em>: 0 add, 0 change, 0 destroy. Giá trị trong code phải khớp cloud.</li>
<li>Vật nào không nhập phải nằm trong <code>khong-quan.json</code> kèm lý do.</li>
<li>Tự viết <code>drift.mjs</code>: khớp vật theo ID, trả mã thoát (exit code: con số chương trình trả khi kết thúc) 0 là sạch, 2 là cần người xem, 1 là không kiểm được.</li>
<li>Sau "đêm bị sửa tay": giữ được bản sửa khẩn cấp, trả lại thứ bị đổi bừa, dựng lại thứ bị xoá, xử vật lạ.</li>
<li>PR 3: đưa bốn bản ghi vào module bản 2.0, không vật nào bị xoá hay tạo lại.</li>
<li>PR 4: <code>kiem-dem.sh</code> kiểm cả plan lẫn drift, không bao giờ apply, lỗi thì không được báo sạch.</li>
<li>Mỗi PR có mô tả: dòng tổng của plan, quyết định đã chọn, đường quay lại (cách trở về tình trạng cũ nếu PR hoá ra sai; giải thích ngay dưới đây).</li>
<li>Không commit tệp state, tệp <code>tfplan</code> hay <code>plan.json</code> (chúng có thể chứa bí mật).</li>
</ol>
<h4>"Đường quay lại" là gì</h4>
<p>Revert commit trong git (<code>git revert</code>: tạo commit đảo ngược) chỉ đổi <strong>code</strong>. State và vật thật vẫn giữ nguyên như lúc apply để lại. Vì vậy đường quay lại phải nói rõ bạn làm gì với cả ba lớp:</p>
<table><thead><tr><th>Lớp</th><th>Revert commit có hoàn tác không?</th><th>Cần làm thêm</th></tr></thead><tbody>
<tr><td>Code</td><td>Có</td><td>Plan lại và đọc trước khi apply bất cứ gì</td></tr>
<tr><td>State (địa chỉ nào giữ ID nào)</td><td>Không</td><td><code>state rm</code> để buông một vật, hoặc khối <code>moved</code> để trả nó về địa chỉ cũ</td></tr>
<tr><td>Vật thật</td><td>Không</td><td>Đặt lại giá trị cũ rồi apply; vật đã xoá thì tạo lại từ bản đã lưu</td></tr>
</tbody></table>
<p>Trước mỗi lần apply, sao lưu state: <code>terraform -chdir=dns state pull &gt; truoc-pr.tfstate</code>. Không commit tệp này. Nó là bản ghi để đối chiếu, không phải nút hoàn tác: đẩy một state cũ trở lại có thể đè mất thay đổi về sau. Trước lần apply đầu tiên chưa có state nên gần như không có gì để lưu. Hãy tự viết mô tả trước; bản mẫu nằm trong lời giải tham khảo.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">Nhập</span><span class="lz-d">plan → cổng → so khớp → apply đúng tệp plan đã đọc.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Drift</span><span class="lz-d">Ghi sổ giá trị, một đêm có người sửa tay, bạn phân xử từng mục.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Nâng module</span><span class="lz-d">Plan đòi xoá → chặn → thêm moved → 0/0/0.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">Kiểm đêm</span><span class="lz-d">Một lệnh, ba mã thoát, chỉ đọc.</span></div>
</div>

<h3>Mã khởi đầu</h3>
<p>Tạo <code>~/iac-lab/lab6/dns</code> (<code>mkdir -p ~/iac-lab/lab6/dns</code>). Ba tệp Terraform nằm trong <code>dns/</code>, mọi tệp khác nằm ở <code>lab6/</code>. Mọi lệnh trong bài đứng ở <code>lab6/</code>.</p>
<p><code>cloud-gia.json</code> — cái đang chạy. ID có dạng giống ID import của Cloudflare (<code>zone/bản ghi</code>), nhưng là giả:</p>
<pre><code class="language-json">{
  "objects": [
    { "id": "zone-lab/rec-01", "name": "web", "type": "A", "content": "203.0.113.10", "proxied": true },
    { "id": "zone-lab/rec-02", "name": "www", "type": "CNAME", "content": "web.labflow.example", "proxied": true },
    { "id": "zone-lab/rec-03", "name": "api", "type": "A", "content": "203.0.113.10", "proxied": true },
    { "id": "zone-lab/rec-04", "name": "ssh", "type": "A", "content": "203.0.113.10", "proxied": false },
    { "id": "zone-lab/rec-05", "name": "_acme-challenge", "type": "TXT", "content": "token-from-cert-tool", "proxied": false },
    { "id": "zone-lab/rec-06", "name": "demo", "type": "CNAME", "content": "old-demo.hosting.example", "proxied": false },
    { "id": "acc-lab/labflow-uploads/default", "name": "labflow-uploads", "type": "R2", "content": "apac", "proxied": false }
  ]
}</code></pre>
<p><code>khong-quan.json</code> — vật cố ý không quản, kèm lý do (mới có một dòng):</p>
<pre><code class="language-json">{
  "zone-lab/rec-05": "written by the certificate tool, not by us"
}</code></pre>
<p><code>dns/main.tf</code>:</p>
<pre><code class="language-text"># DNS và bucket của LabFlow, bàn giao khi mới nhập một nửa.
# Mỗi terraform_data dưới đây đóng vai một vật thật trên Cloudflare.
variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = bool
  }))
}

resource "terraform_data" "record" {
  for_each = var.records
}

resource "terraform_data" "uploads" {
  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p><code>dns/records.auto.tfvars.json</code> (tệp biến Terraform tự nạp):</p>
<pre><code class="language-json">{
  "records": {
    "web": { "name": "web", "type": "A", "content": "203.0.113.10", "proxied": true },
    "www": { "name": "www", "type": "CNAME", "content": "web.labflow.example", "proxied": true },
    "api": { "name": "api", "type": "A", "content": "203.0.113.10", "proxied": false },
    "ssh": { "name": "ssh", "type": "A", "content": "203.0.113.10", "proxied": false }
  }
}</code></pre>
<p><code>dns/imports.tf</code>:</p>
<pre><code class="language-text">import {
  to = terraform_data.record["web"]
  id = "zone-lab/rec-01"
}

import {
  to = terraform_data.record["www"]
  id = "zone-lab/rec-02"
}

import {
  to = terraform_data.record["api"]
  id = "zone-lab/rec-03"
}

import {
  to = terraform_data.uploads
  id = "acc-lab/labflow-uploads/default"
}</code></pre>
<p><code>cong.mjs</code> — cổng chặn (gate): máy đọc plan dạng JSON, chỉ cho qua việc nhập và đổi địa chỉ.</p>
<pre><code class="language-javascript">// Cổng chặn: tệp plan được nhập và đổi địa chỉ, không được tạo, sửa hay xoá.
// Cách dùng (đứng ở lab6): terraform -chdir=dns show -json tfplan | node cong.mjs
let text = '';
for await (const chunk of process.stdin) text += chunk;
const plan = JSON.parse(text); // đầu vào rỗng hoặc hỏng thì ném lỗi: cổng vẫn đóng

let imported = 0;
let moved = 0;
let bad = 0;
for (const r of plan.resource_changes ?? []) {
  if (r.change.importing) imported += 1;
  if (r.previous_address) moved += 1;
  const action = r.change.actions.join('+');
  if (action === 'no-op' || action === 'read') continue;
  console.log(&#96;&#36;{action.padEnd(14)} &#36;{r.address}&#96;);
  bad += 1;
}
console.log(&#96;import &#36;{imported}, move &#36;{moved}, other actions &#36;{bad}: &#36;{bad ? 'REJECTED' : 'OK to apply'}&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<p><code>so-khop.mjs</code> — so giá trị code với cloud trước khi apply một bản nhập:</p>
<pre><code class="language-javascript">// Trước khi apply một bản nhập: code có ghi đúng như cloud không?
// Cách dùng (đứng ở lab6): terraform -chdir=dns show -json tfplan &gt; plan.json &amp;&amp; node so-khop.mjs plan.json
import fs from 'node:fs';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const plan = load(process.argv[2]);
const code = load('dns/records.auto.tfvars.json').records;
const cloud = load('cloud-gia.json').objects;
const skipped = load('khong-quan.json');

console.log('MÔ PHỎNG / SIMULATION (a real provider reads these values itself)');
let problems = 0;
const bound = new Set();
for (const r of plan.resource_changes ?? []) {
  const id = r.change.importing?.id;
  if (id) bound.add(id);
  if (r.name !== 'record') continue;
  const real = cloud.find((o) =&gt; o.id === id);
  if (!real) {
    console.log(&#96;no real object  &#36;{r.address}&#96;);
    problems += 1;
    continue;
  }
  for (const [field, value] of Object.entries(code[r.index])) {
    if (real[field] === value) continue;
    console.log(&#96;wrong value     &#36;{r.address}.&#36;{field}: cloud &#36;{real[field]}, code &#36;{value}&#96;);
    problems += 1;
  }
}
for (const o of cloud) {
  if (bound.has(o.id) || Object.hasOwn(skipped, o.id)) continue;
  console.log(&#96;undecided       &#36;{o.id} (&#36;{o.type} &#36;{o.name})&#96;);
  problems += 1;
}
console.log(&#96;&#36;{problems} problem(s)&#96;);
process.exitCode = problems ? 1 : 0;</code></pre>
<p><code>dashboard.mjs</code> — bảng điều khiển web giả:</p>
<pre><code class="language-javascript">// Dashboard giả: sửa cloud-gia.json mà không báo cho Terraform.
// node dashboard.mjs dem-qua        chuyện xảy ra đêm qua
// node dashboard.mjs xoa &lt;id&gt;       xoá tay một vật
import fs from 'node:fs';

const file = 'cloud-gia.json';
const cloud = JSON.parse(fs.readFileSync(file, 'utf8'));
const find = (id) =&gt; cloud.objects.find((o) =&gt; o.id === id);
const [command, id] = process.argv.slice(2);

if (command === 'dem-qua') {
  find('zone-lab/rec-01').proxied = false; // "tắt để dò lỗi", rồi không bật lại
  find('zone-lab/rec-03').content = '203.0.113.99'; // chuyển khẩn sang máy dự phòng
  cloud.objects = cloud.objects.filter((o) =&gt; o.id !== 'zone-lab/rec-02'); // www bị xoá
  cloud.objects.push({ id: 'zone-lab/rec-07', name: 'promo', type: 'CNAME', content: 'unknown-shop.example', proxied: false });
  console.log('MÔ PHỎNG / SIMULATION: someone worked on the dashboard last night');
} else if (command === 'xoa' &amp;&amp; find(id)) {
  cloud.objects = cloud.objects.filter((o) =&gt; o.id !== id);
  console.log(&#96;MÔ PHỎNG / SIMULATION: deleted &#36;{id} by hand&#96;);
} else {
  console.error('usage: node dashboard.mjs dem-qua | xoa &lt;id&gt;');
  process.exit(1);
}
fs.writeFileSync(file, &#96;&#36;{JSON.stringify(cloud, null, 2)}&#92;n&#96;);</code></pre>
<p><code>provider-gia.mjs</code> — đóng vai phần "sửa cloud" của apply, chỉ cho những bản ghi bạn nêu tên:</p>
<pre><code class="language-javascript">// Provider giả: việc một "apply" thật sẽ làm lên cloud, cho các bản ghi bạn nêu tên.
// Nó ghi giá trị đang nằm trong STATE vào cloud-gia.json (vật mất thì tạo lại).
// Cách dùng (đứng ở lab6): node provider-gia.mjs web www
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const file = process.env.CLOUD_FILE ?? 'cloud-gia.json';
const cloud = JSON.parse(fs.readFileSync(file, 'utf8'));
const state = JSON.parse(execFileSync('terraform', ['-chdir=dns', 'show', '-json'], { encoding: 'utf8' }));
const all = (m) =&gt; [...(m.resources ?? []), ...(m.child_modules ?? []).flatMap(all)];

console.log('MÔ PHỎNG / SIMULATION (not a real provider)');
for (const name of process.argv.slice(2)) {
  const r = all(state.values.root_module).find((x) =&gt; x.values.input?.name === name);
  if (!r) throw new Error(&#96;no record named &#36;{name} in state&#96;);
  const wanted = { id: r.values.id, ...r.values.input };
  const i = cloud.objects.findIndex((o) =&gt; o.id === wanted.id);
  if (i &lt; 0) cloud.objects.push(wanted);
  else cloud.objects[i] = wanted;
  console.log(&#96;&#36;{i &lt; 0 ? 'created' : 'updated'}  &#36;{name}: &#36;{wanted.content} proxied=&#36;{wanted.proxied}&#96;);
}
fs.writeFileSync(file, &#96;&#36;{JSON.stringify(cloud, null, 2)}&#92;n&#96;);</code></pre>
<p><code>drift.mjs</code> — khung rỗng, <strong>bạn phải viết</strong>:</p>
<pre><code class="language-javascript">// VIỆC CỦA BẠN. So code, state và cloud; khớp vật trên cloud theo ID, không theo tên.
// Mã thoát: 0 = sạch, 2 = cần người xem, 1 = chính lượt kiểm bị hỏng.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const code = load('dns/records.auto.tfvars.json').records;
const cloud = load(process.env.CLOUD_FILE ?? 'cloud-gia.json').objects;
const skipped = load('khong-quan.json');
const state = JSON.parse(execFileSync('terraform', ['-chdir=dns', 'show', '-json'], { encoding: 'utf8' }));

console.log('MÔ PHỎNG / SIMULATION (a real provider does this during refresh)');
// TODO 1: gom mọi resource đang quản trong state, kể cả module con
// TODO 2: với mỗi cái in DELETED, CHANGED, ADOPTED, PENDING hoặc ok
// TODO 3: báo vật trên cloud không state nào giữ (trừ vật khai trong khong-quan.json)
// TODO 4: đặt mã thoát
console.error('drift.mjs is not written yet');
process.exitCode = 1;</code></pre>
<p><code>.gitignore</code> — đặt vào <code>lab6/</code> <strong>trước commit đầu tiên</strong>. Chính lab sẽ sinh ra <code>dns/tfplan</code>, <code>plan.json</code> và <code>dns/terraform.tfstate.backup</code>:</p>
<pre><code class="language-text"># Không bao giờ commit: có thể chứa bí mật
.terraform/
*.tfstate
*.tfstate.*
tfplan
*.tfplan
plan.json
terraform.tfvars
# cố ý KHÔNG liệt kê .terraform.lock.hcl: hãy commit nó</code></pre>
<p><code>.terraform.lock.hcl</code> ghi đúng phiên bản provider và mã băm kiểm tra, nên phải nằm trong git. Lab chính chỉ dùng provider dựng sẵn nên có thể không sinh tệp này; bản Cloudflare phía dưới thì có. <code>.gitignore</code> không gỡ được tệp đã lỡ commit, và bí mật đã commit thì vẫn còn trong lịch sử.</p>
<p>Chạy thử đúng như người bàn giao dặn, nhưng <em>chỉ plan</em>:</p>
<pre><code class="language-bash">terraform -chdir=dns init
terraform -chdir=dns plan -out=tfplan
terraform -chdir=dns show -json tfplan | node cong.mjs
terraform -chdir=dns show -json tfplan &gt; plan.json &amp;&amp; node so-khop.mjs plan.json</code></pre>
<div class="out">…
  # terraform_data.record["ssh"] will be created
  + resource "terraform_data" "record" {
      + id = (known after apply)
    }
…
Plan: 4 to import, 1 to add, 0 to change, 0 to destroy.</div>
<div class="out">$ terraform -chdir=dns show -json tfplan | node cong.mjs
create         terraform_data.record["ssh"]
import 4, move 0, other actions 1: REJECTED
[exit 1]
$ terraform -chdir=dns show -json tfplan &gt; plan.json &amp;&amp; node so-khop.mjs plan.json
MÔ PHỎNG / SIMULATION (a real provider reads these values itself)
wrong value     terraform_data.record["api"].proxied: cloud true, code false
no real object  terraform_data.record["ssh"]
undecided       zone-lab/rec-04 (A ssh)
undecided       zone-lab/rec-06 (CNAME demo)
4 problem(s)
[exit 1]</div>
<p>"Apply nốt là được" nghĩa là Terraform định TẠO MỚI một bản ghi <code>ssh</code> đã tồn tại: trong lab, sổ nhận thêm một vật ma (mục trong sổ không ứng với vật thật nào); trên Cloudflare, API từ chối bản trùng ("An identical record already exists") và apply hỏng giữa chừng; với loại tài nguyên cho phép trùng thì bạn có hai vật. Còn lỗi <code>proxied</code> (đi qua proxy của Cloudflare hay không) ở <code>api</code> thì Terraform không hề thấy, vì phía sau <code>terraform_data</code> không có gì để đọc.</p>

<h3>PR 1 — Nhập mà không đổi gì</h3>
<p>Sửa tới khi cả ba điều đúng: cổng in <code>OK to apply</code>, <code>so-khop.mjs</code> in <code>0 problem(s)</code>, dòng tổng không có add, change hay destroy. Rồi <code>terraform -chdir=dns apply tfplan</code> và <code>plan -detailed-exitcode</code> phải trả 0.</p>
<p>Câu phải trả lời trong mô tả PR: bản ghi <code>demo</code> trỏ tới một dịch vụ hosting cũ. Nhập, xoá, hay để đó? Ai là người quyết?</p>
<div class="callout warn"><p><strong>Góc kẻ xấu.</strong> CNAME (bản ghi bí danh) còn trỏ tới một dịch vụ bạn đã bỏ gọi là dangling record (bản ghi treo). Nếu dịch vụ đó cho người khác đăng ký lại đúng tên cũ, họ phục vụ được nội dung dưới tên miền của bạn (subdomain takeover: chiếm tên miền con). Cách phòng: kiểm kê định kỳ, hỏi chủ, xoá bản ghi khi dịch vụ đã tắt. "Không nhập" phải đi kèm một việc có người nhận, không phải quên luôn.</p></div>

<h3>PR 2 — Ghi sổ, rồi một đêm có người sửa tay</h3>
<p>Provider thật đọc luôn thuộc tính lúc nhập. <code>terraform_data</code> thì sổ chỉ có ID. Nên <strong>riêng trong lab</strong>, thêm một dòng vào khối <code>record</code> để sổ có giá trị mà so:</p>
<pre><code class="language-text"># DNS và bucket của LabFlow.
# Mỗi terraform_data dưới đây đóng vai một vật thật trên Cloudflare.
variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = bool
  }))
}

resource "terraform_data" "record" {
  for_each = var.records
  input    = each.value # chỉ trong lab: terraform_data không tự đọc được giá trị
}

resource "terraform_data" "uploads" {
  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>Plan lúc này phải ra <code>0 to add, 4 to change, 0 to destroy</code>. Đây chỉ là ghi vào sổ. Apply, viết <code>drift.mjs</code>, và khi chưa ai phá gì nó phải in toàn <code>ok</code>, hai dòng <code>note</code> (ghi chú), mã thoát 0. Hợp đồng của nó:</p>
<table><thead><tr><th>Nhãn</th><th>Khi nào</th><th>Mã thoát</th></tr></thead><tbody>
<tr><td><code>ok</code></td><td>Code, state, cloud giống nhau (bucket chỉ kiểm còn tồn tại)</td><td>0</td></tr>
<tr><td><code>note</code></td><td>Vật không quản nhưng đã khai trong <code>khong-quan.json</code></td><td>0</td></tr>
<tr><td><code>CHANGED</code></td><td>Cloud khác state, và code cũng chưa theo cloud</td><td>2</td></tr>
<tr><td><code>ADOPTED</code> (đã nhận vào code)</td><td>Cloud khác state, nhưng code đã giống cloud</td><td>2</td></tr>
<tr><td><code>DELETED</code></td><td>ID trong state không còn trên cloud</td><td>2</td></tr>
<tr><td><code>PENDING</code> (đang chờ apply)</td><td>Cloud giống state, code khác</td><td>2</td></tr>
<tr><td><code>UNMANAGED</code> (không được quản)</td><td>Có trên cloud, không state nào giữ, không khai báo</td><td>2</td></tr>
<tr><td>(lỗi)</td><td>Không đọc được cloud, không chạy được <code>terraform</code>, state rỗng</td><td>1</td></tr>
</tbody></table>
<p>Viết xong thì cho đêm xảy ra:</p>
<pre><code class="language-bash">node dashboard.mjs dem-qua
terraform -chdir=dns plan</code></pre>
<div class="out">$ node dashboard.mjs dem-qua
MÔ PHỎNG / SIMULATION: someone worked on the dashboard last night
…
No changes. Your infrastructure matches the configuration.

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "No changes" nên hạ tầng không bị ai đụng.</strong> Ở đây Terraform nói "No changes" vì <code>terraform_data</code> không đọc cloud. Với provider thật, plan thấy được vật <em>đã quản</em> bị sửa hay xoá, nhưng vẫn không thấy vật người khác tạo thêm. Trong cả hai trường hợp, "No changes" chỉ nói về những gì Terraform đang đọc. Cách tránh: biết rõ công cụ đọc gì, và có thêm bước kiểm kê so với danh sách vật thật.</p></div>
<p>Giờ chạy <code>node drift.mjs</code>. Bạn phải thấy bốn mục cần người xem. Trước khi gõ bất cứ lệnh sửa nào, chép bảng trống dưới đây vào mô tả PR và điền mỗi mục một dòng: mục nào <em>code đúng</em> (ép cloud về), mục nào <em>cloud đúng</em> (sửa code theo), mục nào chưa biết (hỏi, tra nhật ký).</p>
<table><thead><tr><th>Mục</th><th>Ai đúng (code / cloud / chưa biết)</th><th>Làm gì</th></tr></thead><tbody>
<tr><td>…</td><td>…</td><td>…</td></tr>
<tr><td>…</td><td>…</td><td>…</td></tr>
<tr><td>…</td><td>…</td><td>…</td></tr>
<tr><td>…</td><td>…</td><td>…</td></tr>
</tbody></table>
<p>Bối cảnh bạn hỏi được từ đội:</p>
<ul>
<li><code>api</code> được chuyển khẩn sang máy dự phòng <code>203.0.113.99</code> vì máy cũ hỏng đĩa.</li>
<li>Proxy của <code>web</code> bị tắt "để dò lỗi" rồi quên.</li>
<li>Không ai nhận đã xoá <code>www</code>, và không ai biết <code>promo</code> là gì.</li>
</ul>

<h3>PR 3 — Module bản 2.0 đổi tên và đổi khoá</h3>
<p>Đội nền tảng phát hành module <code>zone</code> bản 2.0: tên resource mới, khoá <code>for_each</code> mới dạng <code>loại-tên</code>. Tạo <code>dns/modules/zone/main.tf</code>:</p>
<pre><code class="language-text"># Bản 2.0 của module "zone": tên resource mới, kiểu khoá mới.
variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = bool
  }))
}

resource "terraform_data" "this" {
  for_each = { for r in var.records : lower("&#36;{r.type}-&#36;{r.name}") =&gt; r }
  input    = each.value
}</code></pre>
<p>và thay <code>dns/main.tf</code> bằng:</p>
<pre><code class="language-text">variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = bool
  }))
}

module "zone" {
  source  = "./modules/zone"
  records = var.records
}

resource "terraform_data" "uploads" {
  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>Xoá <code>dns/imports.tf</code> nếu còn (các khối đó trỏ vào địa chỉ cũ). Chạy <code>init</code> rồi plan và đưa qua cổng:</p>
<div class="out">…
Plan: 4 to add, 0 to change, 4 to destroy.
$ terraform -chdir=dns show -json tfplan | node cong.mjs
delete         terraform_data.record["api"]
delete         terraform_data.record["ssh"]
delete         terraform_data.record["web"]
delete         terraform_data.record["www"]
create         module.zone.terraform_data.this["a-api"]
create         module.zone.terraform_data.this["a-ssh"]
create         module.zone.terraform_data.this["a-web"]
create         module.zone.terraform_data.this["cname-www"]
import 0, move 0, other actions 8: REJECTED
[exit 1]</div>
<p>Với provider thật, apply bản này là xoá bốn bản ghi đang phục vụ người dùng rồi tạo lại. Việc của bạn: làm cho cổng in <code>move 4, other actions 0</code>. Không sửa module.</p>

<h3>PR 4 — Một lệnh kiểm đêm</h3>
<p>Viết <code>kiem-dem.sh</code> (nhớ <code>chmod +x kiem-dem.sh</code>). Nó chạy <code>terraform plan -detailed-exitcode</code> và <code>node drift.mjs</code>, rồi in <code>RESULT: CLEAN</code> (mã 0), <code>RESULT: ATTENTION</code> (mã 2) hoặc <code>RESULT: ERROR</code> (mã 1). Fail closed (hỏng thì đóng cửa): bất cứ điều gì không chắc đều không được thành CLEAN. Thử bằng cách đổi tên <code>cloud-gia.json</code> đi, chạy, rồi đổi lại.</p>

<h3>Máy chấm</h3>
<p><code>cham.mjs</code> đọc state, cloud và code, rồi chạy <code>drift.mjs</code> của bạn trên hai bản cloud bị sửa cố ý (một bản đổi giá trị, một bản đổi tên) và một đường dẫn không tồn tại:</p>
<pre><code class="language-javascript">// Máy chấm lab 6. Cách dùng (đứng ở thư mục lab6): node cham.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const run = (cmd, args, env = {}) =&gt; spawnSync(cmd, args, { encoding: 'utf8', env: { ...process.env, ...env } });

const cloud = load('cloud-gia.json').objects;
const code = Object.values(load('dns/records.auto.tfvars.json').records);
const shown = run('terraform', ['-chdir=dns', 'show', '-json']);
const root = shown.status === 0 ? (JSON.parse(shown.stdout).values?.root_module ?? {}) : {};
const all = (m) =&gt; [...(m.resources ?? []), ...(m.child_modules ?? []).flatMap(all)];
const managed = all(root);
const record = (name) =&gt; managed.find((r) =&gt; r.values.input?.name === name);
const inCloud = (name) =&gt; cloud.find((o) =&gt; o.name === name);
const byId = (id) =&gt; cloud.find((o) =&gt; o.id === id);
const same = (a, b) =&gt; ['name', 'type', 'content', 'proxied'].every((f) =&gt; a[f] === b[f]);
const kept = { web: 'zone-lab/rec-01', api: 'zone-lab/rec-03', ssh: 'zone-lab/rec-04' };

// hai bản cloud bị sửa (đổi giá trị, đổi tên): drift.mjs của bạn phải phát hiện cả hai
const check = (env) =&gt; run('node', ['drift.mjs'], env).status;
const altered = (change) =&gt; {
  fs.writeFileSync('cham-tam.json', JSON.stringify({ objects: cloud.map((o) =&gt; (o.name === 'ssh' ? { ...o, ...change } : o)) }));
  return check({ CLOUD_FILE: 'cham-tam.json' });
};
const clean = check();
const caught = altered({ content: '198.51.100.7' });
const renamed = altered({ name: 'shell' });
const broken = check({ CLOUD_FILE: 'no-such-file.json' });
fs.rmSync('cham-tam.json');

const checks = [
  ['web, api, ssh and the bucket are still the same objects',
    Object.entries(kept).every(([n, id]) =&gt; record(n)?.values.id === id)
      &amp;&amp; managed.some((r) =&gt; r.values.id === 'acc-lab/labflow-uploads/default')],
  ['every record in code exists in the cloud, with the same values',
    code.every((r) =&gt; {
      const real = byId(record(r.name)?.values.id);
      return Boolean(real) &amp;&amp; same(r, real);
    })],
  ['the emergency fix survived (api -&gt; 203.0.113.99)',
    inCloud('api')?.content === '203.0.113.99' &amp;&amp; code.some((r) =&gt; r.name === 'api' &amp;&amp; r.content === '203.0.113.99')],
  ['web is behind the proxy again', inCloud('web')?.proxied === true],
  ['the unknown record is gone, the skipped ones are untouched',
    !inCloud('promo') &amp;&amp; Boolean(inCloud('_acme-challenge')) &amp;&amp; Boolean(inCloud('demo'))],
  ['the four records live in module.zone',
    managed.filter((r) =&gt; r.address.startsWith('module.zone.')).length === 4],
  ['terraform plan reports no changes',
    run('terraform', ['-chdir=dns', 'plan', '-detailed-exitcode', '-input=false']).status === 0],
  ['drift.mjs: 0 clean, 2 new value or name, 1 cannot check',
    clean === 0 &amp;&amp; caught === 2 &amp;&amp; renamed === 2 &amp;&amp; broken === 1],
];

for (const [name, ok] of checks) console.log(&#96;&#36;{ok ? 'ok ' : 'BAD'}  &#36;{name}&#96;);
const passed = checks.filter(([, ok]) =&gt; ok).length;
console.log(&#96;&#36;{passed}/&#36;{checks.length} checks pass&#96;);
process.exitCode = passed === checks.length ? 0 : 1;</code></pre>

<h3>Gợi ý ba bậc</h3>
<p>Kẹt thì đọc từng bậc, đừng đọc cả ba một lượt.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>PR 1: mỗi dòng <code>so-khop.mjs</code> in ra là một quyết định. Sửa code, đừng sửa cloud.</li>
<li>PR 2: ID là thứ duy nhất không đổi khi người ta đổi tên hay nội dung.</li>
<li>Đêm sửa tay: xử mục nào "cloud đúng" TRƯỚC, rồi mới ép cloud.</li>
<li>PR 3: bạn đã gặp khối nói "vật này đổi địa chỉ" ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</li>
</ul>
<h4>Bậc 2 — công cụ</h4>
<ul>
<li><code>terraform show -json</code> in state; resource trong module nằm ở <code>child_modules</code>, phải duyệt đệ quy (gọi lại chính mình).</li>
<li>Giá trị đã ghi sổ nằm ở <code>values.input</code>, ID ở <code>values.id</code>.</li>
<li>Với <code>www</code>: provider thật tự thấy vật biến mất và đề xuất tạo. Ở lab, bạn phải gỡ nó khỏi sổ bằng <code>terraform state rm</code>.</li>
<li>Khối <code>moved</code> viết cho từng khoá, có <code>from</code> và <code>to</code>.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>Sau <code>state rm</code>, đọc kỹ dòng tổng. Nếu thấy <code>to import</code> thay vì <code>to add</code>, hãy hỏi: khối nào trong thư mục vẫn đang nói về <code>www</code>?</li>
<li>Thứ tự: sửa IP của <code>api</code> trong tfvars → plan → apply; <code>node provider-gia.mjs web</code>; <code>state rm</code> www → apply → <code>node provider-gia.mjs www</code>; lưu bằng chứng về <code>promo</code> rồi mới <code>node dashboard.mjs xoa zone-lab/rec-07</code>.</li>
<li>Đích của <code>moved</code> có dạng <code>module.zone.terraform_data.this["a-web"]</code>.</li>
<li>Trong shell, ghép hai mã thoát thành một chuỗi rồi dùng <code>case</code>.</li>
</ul>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody>
<tr><td>PR 1 chỉ nhập; giá trị khớp; vật bỏ qua có lý do</td><td>Cổng <code>OK to apply</code>, <code>so-khop.mjs</code> 0 problem, đọc <code>khong-quan.json</code></td><td>2</td></tr>
<tr><td><code>drift.mjs</code> khớp theo ID, thấy vật trong module, đủ ba mã thoát</td><td><code>cham.mjs</code> dòng 8 + đọc code</td><td>2</td></tr>
<tr><td>Phân xử đúng: giữ bản sửa khẩn, trả lại proxy, dựng lại www, xử vật lạ</td><td><code>cham.mjs</code> dòng 2–5</td><td>2</td></tr>
<tr><td>Nâng module không tạo lại gì</td><td><code>cham.mjs</code> dòng 1, 6, 7</td><td>2</td></tr>
<tr><td><code>kiem-dem.sh</code> hỏng thì báo ERROR</td><td>Đổi tên <code>cloud-gia.json</code> rồi chạy</td><td>1</td></tr>
<tr><td>Mô tả PR đủ: dòng tổng, quyết định, đường quay lại, ghi chú về <code>promo</code></td><td>Người khác đọc và làm theo được</td><td>1</td></tr>
</tbody></table>
<p>Từ 8 điểm là đạt. Commit tệp state hoặc tệp plan thì làm lại, bất kể tổng điểm.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cổng 1: plan</span><span class="lz-v">Terraform nói nó định làm gì. Chưa đổi gì.</span></div>
<div class="lz-layer"><span class="lz-k">Cổng 2: máy đọc plan</span><span class="lz-v">cong.mjs chặn mọi create, update, delete trong PR nhập và PR đổi địa chỉ.</span></div>
<div class="lz-layer"><span class="lz-k">Cổng 3: người đọc</span><span class="lz-v">Máy không biết bản sửa tay nào là chữa cháy, bản nào là phá. Người phải quyết.</span></div>
<div class="lz-layer"><span class="lz-k">Cổng 4: kiểm sau</span><span class="lz-v">kiem-dem.sh chạy định kỳ, báo khi thực tế lại trôi.</span></div>
</div>

<h3>Bản thật trên Cloudflare</h3>
<p>PR 1 trên một zone thử và một bucket thử của bạn trông như sau (thư mục riêng <code>lab6/that/</code>, hai tệp):</p>
<pre><code class="language-text"># Bản thật của PR 1. Dùng zone THỬ và token quyền hẹp.
terraform {
  required_version = "&gt;= 1.6.0" # biến trong "id" của import

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN

variable "account_id" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "record_id" {
  type = string # ID của MỘT bản ghi đang có trong zone thử
}

variable "record" {
  type = object({
    name    = string
    type    = string
    content = string
    ttl     = number
    proxied = bool
  })
}

variable "bucket_name" {
  type = string
}

variable "bucket_location" {
  type = string # chép đúng từ bucket đang có
}

resource "cloudflare_dns_record" "web" {
  zone_id = var.zone_id
  name    = var.record.name
  type    = var.record.type
  content = var.record.content
  ttl     = var.record.ttl
  proxied = var.record.proxied
}

resource "cloudflare_r2_bucket" "uploads" {
  account_id = var.account_id
  name       = var.bucket_name
  location   = var.bucket_location

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<pre><code class="language-text"># "id" ghép từ biến cần Terraform 1.6 trở lên.
import {
  to = cloudflare_dns_record.web
  id = "&#36;{var.zone_id}/&#36;{var.record_id}"
}

import {
  to = cloudflare_r2_bucket.uploads
  id = "&#36;{var.account_id}/&#36;{var.bucket_name}/default"
}</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN=...      <span class="tok-comment"># token hẹp, chỉ zone thử; đừng ghi vào tệp trong repo</span>
terraform init
terraform plan -out=import.tfplan    <span class="tok-comment"># điền biến bằng tệp terraform.tfvars không commit</span>
terraform show -json import.tfplan | node ../cong.mjs</code></pre>
<p>Tự đọc bản plan. <strong>Chỉ khi cổng in <code>OK to apply</code></strong> mới chạy khối thứ hai:</p>
<pre><code class="language-bash">terraform apply import.tfplan        <span class="tok-comment"># apply đúng bản plan đã đọc</span>
terraform plan -detailed-exitcode    <span class="tok-comment"># 0 = không đổi gì, 2 = còn lệch, 1 = lỗi</span></code></pre>
<p>Cổng chỉ nhìn loại hành động, không so giá trị như <code>so-khop.mjs</code>. Ở đây provider thật làm việc so: biến khác vật thật sẽ hiện thành một lệnh update, và cổng từ chối. Cả hai đều không liệt kê vật bạn quên nhập, nên vẫn phải tự giữ bảng kiểm kê.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider Cloudflare, không có tài khoản) — trên máy bạn, cần thấy:</strong> plan ghi hai vật sẽ được nhập. Nếu có dòng <code>~</code> hoặc <code>-/+</code> thì giá trị biến chưa khớp vật thật: sửa biến, không apply. Hai tệp trên mới được kiểm bằng <code>terraform fmt -check</code>. <code>id</code> ghép từ biến cần Terraform 1.6 trở lên. <strong>Đạt khi:</strong> cổng in <code>OK to apply</code>, apply xong thì <code>plan -detailed-exitcode</code> in <code>No changes</code> và trả mã 0.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Ở dự án outsourcing (làm thuê cho khách), bạn hay nhận lại hạ tầng dựng tay. Việc đầu tiên là kiểm kê: vật gì, ID gì, ai là chủ, quản hay không. Chưa có bảng đó thì chưa apply.</li>
<li>Nhập đi qua PR riêng, có bản plan đính kèm, người khác duyệt. Không trộn nhập với đổi cấu hình.</li>
<li>Kiểm drift chạy theo lịch với token chỉ đọc nếu nhà cung cấp cho phép; kết quả thành phiếu việc có người nhận. Mẫu workflow (quy trình tự động của GitHub Actions) đã có ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>; apply có duyệt trong CI sẽ dạy ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a>.</li>
<li>Chữa cháy được phép sửa tay, nhưng phải ghi lại và có PR đưa về code ngay sau đó. Runbook (sổ tay xử lý từng bước) nói rõ ai làm.</li>
<li>Nâng module hay provider là PR riêng. Cổng chặn xoá chạy bằng máy, không trông vào việc người review đọc hết 200 dòng.</li>
</ul>
<p>Một chuyện thật cho thấy vì sao cổng chặn đáng giá: sự cố S3 vùng us-east-1 tháng 02/2017, theo bản tường trình của AWS, bắt đầu từ một lệnh vận hành nhập sai tham số, gỡ nhiều máy chủ hơn dự định. Đó không phải Terraform. Bài học dùng được ở đây: lệnh có sức xoá cần một lớp máy kiểm phạm vi <em>trước khi</em> chạy.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "Có sẵn một bản ghi DNS tạo tay, đưa vào Terraform thế nào?"</strong><br>Trả lời mẫu: viết khối resource và khối <code>import</code> với đúng ID, chạy plan, sửa code tới khi chỉ còn "to import", apply, plan lại phải "No changes".<br>Hỏi tiếp: "Vì sao không chạy thẳng <code>terraform import</code>?" Lệnh cũ ghi state ngay, không có bản plan cho người khác xem.<br>Lỗi hay gặp: nghĩ import tự viết code cho đúng, hoặc apply khi plan còn <code>~</code>.</p>
<p><strong>2 (fresher). "Plan báo No changes. Hạ tầng có chắc giống code không?"</strong><br>Trả lời mẫu: chỉ chắc cho các vật trong state và các thuộc tính provider đọc được. Vật tạo thêm bên ngoài thì không thấy; thuộc tính trong <code>ignore_changes</code> thì khác cũng không sửa.<br>Hỏi tiếp: "Vậy tìm vật lạ bằng gì?" Kiểm kê qua API của nhà cung cấp rồi so với ID trong state; xem audit log (nhật ký ai làm gì).<br>Lỗi hay gặp: trả lời "chắc chắn giống".</p>
<p><strong>3 (1–2 năm). "Đêm qua có người sửa tay lúc sự cố. Sáng nay bạn làm gì?"</strong><br>Trả lời mẫu: chưa apply. Xem lệch gì, hỏi người sửa; bản sửa đúng thì đưa vào code trước, sai thì để apply trả về; vật lạ coi như nghi vấn bảo mật.<br>Hỏi tiếp: "Vì sao không apply luôn cho sạch?" Vì apply trả cả bản sửa khẩn về giá trị cũ, sự cố tái diễn.<br>Lỗi hay gặp: coi code luôn đúng.</p>
<p><strong>4 (3+ năm). "Module bạn đổi tên resource, nhiều đội đang dùng. Phát hành thế nào?"</strong><br>Trả lời mẫu: kèm khối <code>moved</code> trong module, tăng phiên bản theo mức phá vỡ, ghi hướng dẫn nâng cấp, thử trên state thật của một đội, cổng chặn xoá trong CI.<br>Hỏi tiếp: "Khi nào <code>moved</code> trong module không đủ?" Khi khoá phụ thuộc dữ liệu riêng của từng bên dùng, họ phải tự viết khối của mình; hoặc khi vật chuyển sang state khác.<br>Lỗi hay gặp: "bảo mọi người <code>state mv</code> tay".</p>

<h3>Với cuongthai.com: khi nào đáng làm</h3>
<p>cuongthai.com chạy một VPS, Docker Compose, Cloudflare và R2, deploy bằng một script chạy tay. Ngày 02/07/2026, production chạy một bản build cũ dựng dở, thiếu route <code>/api/v1/gifs</code> nên trả 404; sau đó có thêm smoke-test (kiểm nhanh sau deploy) chặn 404. Cùng một tinh thần với lab: đừng tin "mình đã làm rồi", hãy đo thực tế.</p>
<p>Zone DNS ít đổi, một người quản thì ghi chép cẩn thận vẫn đủ. Đáng nhập vào Terraform khi có người thứ hai cùng sửa, khi cần dựng lại môi trường từ số 0, hoặc khi bạn không trả lời được "bản ghi này ai tạo, để làm gì". Terraform trên DNS cũng không thấy được tệp cấu hình bên trong VPS; phần đó là việc của Ansible từ chương 7.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><code>drift.mjs</code> đang khớp code với state bằng <code>name</code>. Zone thật có thể có hai bản ghi cùng tên. Sửa để vẫn đúng, rồi tự thêm bản ghi thứ hai để chứng minh.</li>
<li>Bucket mới chỉ được kiểm "còn tồn tại". Ghi thêm vùng lưu (<code>content</code>) vào sổ và so nó.</li>
<li>Cho mỗi dòng trong <code>khong-quan.json</code> một hạn xem lại; quá hạn thì thành mục cần người xem.</li>
<li>In thêm báo cáo JSON chỉ gồm địa chỉ và nhãn, không có giá trị, để gửi vào phiếu việc.</li>
</ul>

<h3>🛠 Mốc dự án 6</h3>
<p>Áp vào đề tài bạn đã đăng ký ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-8-bat-dau-tai-day">bài mở đầu</a> (hoặc "Hạ tầng LabFlow bằng code"). Dùng tiếp repo của mốc 5.</p>
<table><thead><tr><th>Đầu ra nộp</th><th>Nội dung</th></tr></thead><tbody>
<tr><td><code>docs/kiem-ke.md</code></td><td>Ít nhất sáu vật đang có: loại, ID (che phần nhạy cảm), chủ, quản hay không, lý do</td></tr>
<tr><td>PR nhập</td><td>Ít nhất ba vật thật ở zone/tài khoản thử, kèm bản plan chỉ có "to import". Không có tài khoản: dùng <code>cloud-gia.json</code> tả đúng hạ tầng đề tài của bạn</td></tr>
<tr><td>Kiểm drift định kỳ</td><td>Script ba mã thoát + lịch chạy (cron: bộ hẹn giờ, hoặc workflow theo bài 6.2)</td></tr>
<tr><td><code>docs/runbook-drift.md</code></td><td>Một trang: ai nhận báo, ba câu hỏi phải trả lời trước khi apply, đường quay lại</td></tr>
<tr><td><code>docs/nang-cap.md</code></td><td>Phiên bản đang ghim (core, provider, module) và các bước nâng một bậc theo bài 6.3</td></tr>
</tbody></table>
<p><strong>Đạt khi:</strong> người khác sửa tay một giá trị trên môi trường thử mà không báo bạn, lượt kiểm kế tiếp trả mã 2 và gọi đúng tên vật; tắt quyền đọc (token sai) thì lượt kiểm trả mã 1, không phải 0.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>PR 1</h4>
<p>Ba chỗ sửa: thêm khối nhập <code>ssh</code> (<code>to = terraform_data.record["ssh"]</code>, <code>id = "zone-lab/rec-04"</code>); đổi <code>proxied</code> của <code>api</code> thành <code>true</code>; thêm vào <code>khong-quan.json</code> dòng <code>"zone-lab/rec-06": "old demo, owner unknown: ask before touching"</code> (demo cũ, chưa rõ chủ, hỏi trước khi đụng).</p>
<div class="out">…
Plan: 5 to import, 0 to add, 0 to change, 0 to destroy.
$ terraform -chdir=dns show -json tfplan | node cong.mjs
import 5, move 0, other actions 0: OK to apply
$ terraform -chdir=dns show -json tfplan &gt; plan.json &amp;&amp; node so-khop.mjs plan.json
MÔ PHỎNG / SIMULATION (a real provider reads these values itself)
0 problem(s)
Apply complete! Resources: 5 imported, 0 added, 0 changed, 0 destroyed.</div>
<h4>drift.mjs</h4>
<pre><code class="language-javascript">// So code, state và cloud; khớp vật trên cloud theo ID, không theo tên.
// Mã thoát: 0 = sạch, 2 = cần người xem, 1 = chính lượt kiểm bị hỏng.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const load = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const code = load('dns/records.auto.tfvars.json').records;
const cloud = load(process.env.CLOUD_FILE ?? 'cloud-gia.json').objects;
const skipped = load('khong-quan.json');
const state = JSON.parse(execFileSync('terraform', ['-chdir=dns', 'show', '-json'], { encoding: 'utf8' }));

console.log('MÔ PHỎNG / SIMULATION (a real provider does this during refresh)');
const all = (m) =&gt; [...(m.resources ?? []), ...(m.child_modules ?? []).flatMap(all)];
const managed = all(state.values?.root_module ?? {}).filter((r) =&gt; r.mode === 'managed');
if (managed.length === 0) throw new Error('state is empty: wrong folder or wrong backend?');

const fields = ['name', 'type', 'content', 'proxied'];
const diff = (a, b) =&gt; fields.filter((f) =&gt; a[f] !== b[f]);
const byName = Object.fromEntries(Object.values(code).map((r) =&gt; [r.name, r]));
let attention = 0;
const used = new Set(); // mục trong code đã ghép với một mục trong state
const report = (verdict, what, detail = '') =&gt; {
  console.log(&#96;&#36;{verdict.padEnd(10)} &#36;{what}&#36;{detail &amp;&amp; &#96;  &#36;{detail}&#96;}&#96;);
  if (verdict !== 'ok' &amp;&amp; verdict !== 'note') attention += 1;
};

for (const r of managed) {
  const real = cloud.find((o) =&gt; o.id === r.values.id);
  const saved = r.values.input;
  if (!real) report('DELETED', r.address, 'gone from the cloud');
  else if (!saved) report('ok', r.address, '(existence only)');
  else {
    const wanted = byName[saved.name] ?? byName[real.name]; // real.name: tên mới đã được nhận vào code
    if (wanted) used.add(wanted);
    if (!wanted) report('PENDING', r.address, 'removed from code');
    else if (diff(real, saved).length) {
      if (diff(wanted, real).length === 0) report('ADOPTED', r.address, 'code matches cloud, state is old');
      else report('CHANGED', r.address, diff(saved, real).map((f) =&gt; &#96;&#36;{f}: &#36;{saved[f]} -&gt; &#36;{real[f]}&#96;).join(', '));
    } else if (diff(wanted, saved).length) report('PENDING', r.address, &#96;code differs: &#36;{diff(wanted, saved)}&#96;);
    else report('ok', r.address);
  }
}
for (const r of Object.values(code)) {
  if (!used.has(r) &amp;&amp; !managed.some((m) =&gt; m.values.input?.name === r.name)) report('PENDING', r.name, 'in code, not in state');
}
const owned = new Set(managed.map((r) =&gt; r.values.id));
for (const o of cloud) {
  if (owned.has(o.id)) continue;
  if (Object.hasOwn(skipped, o.id)) report('note', o.id, &#96;not managed: &#36;{skipped[o.id]}&#96;);
  else report('UNMANAGED', o.id, &#96;&#36;{o.type} &#36;{o.name} -&gt; &#36;{o.content}&#96;);
}
console.log(&#96;&#36;{attention} item(s) need a person&#96;);
process.exitCode = attention ? 2 : 0;</code></pre>
<p>Bốn trường được so có cả <code>name</code>: người ta đổi được tên bản ghi mà ID vẫn nguyên. Kiểm trên một bản sao của cloud, khi chưa có thay đổi nào khác:</p>
<pre><code class="language-bash">sed 's/"name": "ssh"/"name": "shell"/' cloud-gia.json &gt; thu.json
CLOUD_FILE=thu.json node drift.mjs</code></pre>
<div class="out">$ CLOUD_FILE=thu.json node drift.mjs
MÔ PHỎNG / SIMULATION (a real provider does this during refresh)
ok         terraform_data.record["api"]
CHANGED    terraform_data.record["ssh"]  name: ssh -&gt; shell
ok         terraform_data.record["web"]
ok         terraform_data.record["www"]
ok         terraform_data.uploads  (existence only)
note       zone-lab/rec-05  not managed: written by the certificate tool, not by us
note       zone-lab/rec-06  not managed: old demo, owner unknown: ask before touching
1 item(s) need a person
[exit 2]</div>
<p>Giới hạn của lời giải: code khớp state theo <code>name</code>, nếu tên mới đã được ghi vào code thì tìm theo tên trên cloud (giả định mỗi tên một bản ghi), không so TTL (thời gian được nhớ đệm), bucket chỉ kiểm tồn tại.</p>
<h4>Đêm sửa tay</h4>
<div class="out">$ node drift.mjs
MÔ PHỎNG / SIMULATION (a real provider does this during refresh)
CHANGED    terraform_data.record["api"]  content: 203.0.113.10 -&gt; 203.0.113.99
ok         terraform_data.record["ssh"]
CHANGED    terraform_data.record["web"]  proxied: true -&gt; false
DELETED    terraform_data.record["www"]  gone from the cloud
ok         terraform_data.uploads  (existence only)
note       zone-lab/rec-05  not managed: written by the certificate tool, not by us
note       zone-lab/rec-06  not managed: old demo, owner unknown: ask before touching
UNMANAGED  zone-lab/rec-07  CNAME promo -&gt; unknown-shop.example
4 item(s) need a person
[exit 2]</div>
<table><thead><tr><th>Mục</th><th>Ai đúng</th><th>Làm gì</th></tr></thead><tbody>
<tr><td><code>api</code> đổi IP</td><td>Cloud (chữa cháy có lý do)</td><td>Sửa code trước, rồi apply</td></tr>
<tr><td><code>web</code> tắt proxy</td><td>Code</td><td>Ép cloud về; proxy tắt thì lưu lượng web đi thẳng vào máy chủ gốc (xem dưới bảng)</td></tr>
<tr><td><code>www</code> bị xoá</td><td>Code</td><td>Dựng lại, và tìm xem ai xoá</td></tr>
<tr><td><code>promo</code> lạ</td><td>Chưa biết: coi là nghi vấn</td><td>Chụp hoặc xuất bản ghi và audit log, báo người phụ trách, xoá; nếu không rõ ai tạo thì khoá chặt tài khoản (xem dưới)</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Bật lại proxy chưa giấu được máy chủ.</strong> <code>ssh</code> là bản ghi DNS-only (<code>proxied=false</code>) và trỏ cùng IP <code>203.0.113.10</code> với <code>web</code>, nên bản ghi đó vẫn làm lộ máy gốc. Bật proxy cho <code>web</code> chỉ khôi phục lớp che cho lưu lượng web; còn cần tường lửa chỉ nhận dải IP của Cloudflare ở cổng 80/443.</p></div>
<p><strong>Bản ghi lạ có thể là dấu hiệu tài khoản bị chiếm.</strong> Bản ghi tạo trên dashboard có thể đến từ tài khoản của một người đã bị chiếm, nên đổi API token là chưa đủ, còn xoá ngay thì mất bằng chứng. Thứ tự:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Giữ bằng chứng</span><span class="lz-d">Chụp hoặc xuất bản ghi và audit log.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Báo người phụ trách</span><span class="lz-d">Người giữ tên miền hoặc người lo bảo mật.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Xoá</span><span class="lz-d">Gỡ bản ghi lạ.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Không rõ ai tạo?</span><span class="lz-d">Thu hồi phiên đăng nhập, đổi mật khẩu, kiểm tra 2FA, thành viên tài khoản và mọi API token.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — apply ngay cho "sạch" trước khi nhận bản sửa vào code.</strong> Code và sổ vẫn ghi IP cũ. Ép cloud theo đó là đưa <code>api</code> về máy hỏng đĩa. Thử trên một bản sao của cloud (<code>cp cloud-gia.json thu.json</code>) để thấy:</p></div>
<div class="out">$ CLOUD_FILE=thu.json node provider-gia.mjs api
MÔ PHỎNG / SIMULATION (not a real provider)
updated  api: 203.0.113.10 proxied=true</div>
<p>Đúng thứ tự: sửa <code>content</code> của <code>api</code> trong tfvars thành <code>203.0.113.99</code>. <code>drift.mjs</code> đổi nhãn từ <code>CHANGED</code> sang <code>ADOPTED</code>, và plan chỉ còn việc cập nhật sổ:</p>
<div class="out">ADOPTED    terraform_data.record["api"]  code matches cloud, state is old
…
          ~ content = "203.0.113.10" -&gt; "203.0.113.99"
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Apply, rồi <code>node provider-gia.mjs web</code>. Với provider thật, một lần apply vừa trả proxy vừa tạo lại <code>www</code>. Ở lab, <code>www</code> phải gỡ khỏi sổ trước, và đây là chỗ nhiều người vấp nếu còn giữ <code>imports.tf</code>:</p>
<div class="out">$ terraform -chdir=dns state rm 'terraform_data.record["www"]'
Removed terraform_data.record["www"]
Successfully removed 1 resource instance(s).
…
  # terraform_data.record["www"] will be updated in-place
  # (imported from "zone-lab/rec-02")
…
Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.</div>
<p>Terraform không tạo mới mà <em>nhập lại ID đã chết</em>: khối <code>import</code> còn nằm đó, và địa chỉ vừa rời khỏi state nên khối lại có hiệu lực. (<code>terraform_data</code> nhận mọi ID; provider thật phải đọc được vật, kết quả sẽ khác.) Đừng apply. Xoá tệp rồi plan lại:</p>
<div class="out">$ rm dns/imports.tf
…
Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Apply, rồi cho "provider" tạo vật và dọn bản ghi lạ:</p>
<div class="out">$ node provider-gia.mjs www
MÔ PHỎNG / SIMULATION (not a real provider)
created  www: web.labflow.example proxied=true
$ node dashboard.mjs xoa zone-lab/rec-07
MÔ PHỎNG / SIMULATION: deleted zone-lab/rec-07 by hand
$ node drift.mjs
MÔ PHỎNG / SIMULATION (a real provider does this during refresh)
ok         terraform_data.record["api"]
ok         terraform_data.record["ssh"]
ok         terraform_data.record["web"]
ok         terraform_data.record["www"]
ok         terraform_data.uploads  (existence only)
note       zone-lab/rec-05  not managed: written by the certificate tool, not by us
note       zone-lab/rec-06  not managed: old demo, owner unknown: ask before touching
0 item(s) need a person</div>
<h4>PR 3</h4>
<p><code>dns/moved.tf</code>:</p>
<pre><code class="language-text">moved {
  from = terraform_data.record["web"]
  to   = module.zone.terraform_data.this["a-web"]
}

moved {
  from = terraform_data.record["www"]
  to   = module.zone.terraform_data.this["cname-www"]
}

moved {
  from = terraform_data.record["api"]
  to   = module.zone.terraform_data.this["a-api"]
}

moved {
  from = terraform_data.record["ssh"]
  to   = module.zone.terraform_data.this["a-ssh"]
}</code></pre>
<div class="out">…
  # terraform_data.record["web"] has moved to module.zone.terraform_data.this["a-web"]
…
Plan: 0 to add, 0 to change, 0 to destroy.
$ terraform -chdir=dns show -json tfplan | node cong.mjs
import 0, move 4, other actions 0: OK to apply
…
$ terraform -chdir=dns state list
terraform_data.uploads
module.zone.terraform_data.this["a-api"]
module.zone.terraform_data.this["a-ssh"]
module.zone.terraform_data.this["a-web"]
module.zone.terraform_data.this["cname-www"]</div>
<p>Để ý: <code>drift.mjs</code> vẫn chạy sau refactor (sắp xếp lại code mà không đổi hành vi) vì nó duyệt cả module con và khớp theo ID. Bản chỉ đọc <code>root_module</code> sẽ báo bốn bản ghi là vật lạ.</p>
<h4>PR 4</h4>
<pre><code class="language-bash">#!/usr/bin/env bash
# Kiểm hằng đêm. Không bao giờ apply.
# Mã thoát: 0 = sạch, 2 = cần người xem, 1 = chính lượt kiểm bị hỏng.
set -u
cd "$(dirname "$0")" || exit 1

terraform -chdir=dns plan -input=false -no-color -detailed-exitcode &gt;/dev/null
plan_code=$?
node drift.mjs
drift_code=$?

echo "plan=$plan_code drift=$drift_code"
case "$plan_code$drift_code" in
  00) echo "RESULT: CLEAN" ;;
  02 | 20 | 22)
    echo "RESULT: ATTENTION"
    exit 2
    ;;
  *)
    echo "RESULT: ERROR"
    exit 1
    ;;
esac</code></pre>
<div class="out">$ ./kiem-dem.sh
MÔ PHỎNG / SIMULATION (a real provider does this during refresh)
ok         terraform_data.uploads  (existence only)
ok         module.zone.terraform_data.this["a-api"]
ok         module.zone.terraform_data.this["a-ssh"]
ok         module.zone.terraform_data.this["a-web"]
ok         module.zone.terraform_data.this["cname-www"]
note       zone-lab/rec-05  not managed: written by the certificate tool, not by us
note       zone-lab/rec-06  not managed: old demo, owner unknown: ask before touching
0 item(s) need a person
plan=0 drift=0
RESULT: CLEAN
$ ./kiem-dem.sh      # cloud-gia.json renamed away
Error: ENOENT: no such file or directory, open 'cloud-gia.json'
plan=0 drift=1
RESULT: ERROR
exit 1</div>
<p>Và máy chấm:</p>
<div class="out">$ node cham.mjs
ok   web, api, ssh and the bucket are still the same objects
ok   every record in code exists in the cloud, with the same values
ok   the emergency fix survived (api -&gt; 203.0.113.99)
ok   web is behind the proxy again
ok   the unknown record is gone, the skipped ones are untouched
ok   the four records live in module.zone
ok   terraform plan reports no changes
ok   drift.mjs: 0 clean, 2 new value or name, 1 cannot check
8/8 checks pass</div>

<h4>Mô tả PR mẫu</h4>
<table><thead><tr><th>PR</th><th>Dòng tổng của plan</th><th>Quyết định</th><th>Đường quay lại</th></tr></thead><tbody>
<tr><td>1 Nhập</td><td><code>5 to import, 0 to add, 0 to change, 0 to destroy</code></td><td><code>api</code> sửa code theo cloud (<code>proxied = true</code>); <code>demo</code> và <code>_acme-challenge</code> không quản</td><td>Buông đúng năm địa chỉ vừa nhập, gỡ khối <code>import</code>, revert code; vật thật còn nguyên</td></tr>
<tr><td>2 Drift</td><td><code>0 to add, 4 to change, 0 to destroy</code></td><td><code>api</code> giữ theo cloud; <code>web</code>, <code>www</code> theo code; <code>promo</code> lưu bằng chứng, báo, xoá</td><td>Revert code không tự hoàn tác bản sửa trên cloud: phải đổi giá trị trong code rồi apply</td></tr>
<tr><td>3 Module 2.0</td><td><code>0 to add, 0 to change, 0 to destroy</code>, <code>move 4</code></td><td>Không sửa module; mỗi khoá một khối <code>moved</code></td><td>Revert code và thêm <code>moved</code> chiều ngược, bỏ các khối cũ</td></tr>
<tr><td>4 Kiểm đêm</td><td>Plan không đổi</td><td>Chỉ đọc, ba mã thoát</td><td>Tắt lịch chạy và revert script; state và cloud không có gì phải hoàn tác</td></tr>
</tbody></table>
<p><strong>Câu hỏi về <code>demo</code>, trả lời mẫu:</strong> "PR này để nguyên: không nhập, không xoá. Người phụ trách tên miền quyết dịch vụ hosting cũ còn dùng không, hạn 22/12/2026. Nếu đã bỏ thì xoá bản ghi bằng một PR riêng. Nếu người khác đăng ký lại được tên cũ thì không được đợi tới hạn."</p>
<p><strong>Quay lại từ PR 1.</strong> Các lệnh (bản sao state đã lấy từ trước):</p>
<pre><code class="language-bash">terraform -chdir=dns state rm 'terraform_data.record["web"]' 'terraform_data.record["www"]' &#92;
  'terraform_data.record["api"]' 'terraform_data.record["ssh"]' terraform_data.uploads
rm dns/imports.tf
terraform -chdir=dns plan</code></pre>
<div class="out">Successfully removed 5 resource instance(s).
…
Plan: 5 to add, 0 to change, 0 to destroy.</div>
<p>Nhìn dòng đó: <code>state rm</code> cộng gỡ khối <code>import</code> mới là một nửa. Code vẫn mô tả năm vật mà state không còn giữ, nên Terraform đòi tạo mới. <strong>Đừng apply.</strong> Phải revert cả code của PR 1 (các khối resource mà PR đó thêm). Trong lab, một phần code này do người trước viết, nên việc tương đương là: để <code>records</code> rỗng và bỏ khối <code>uploads</code>. Khi đó plan in <code>No changes</code>, và không vật thật nào bị đụng.</p>
<p><strong>Quay lại từ PR 2.</strong> Ví dụ máy dự phòng hoá ra còn tệ hơn và <code>api</code> phải về chỗ cũ. Ghi lại <code>203.0.113.10</code> vào tfvars, plan, apply (trong lab chạy thêm <code>node provider-gia.mjs api</code>), và chỉ làm sau khi kiểm máy cũ đã chạy tốt. <code>www</code> đã dựng lại hay <code>promo</code> đã xoá cũng không tự mất đi hay quay về nhờ revert: phải sửa code rồi apply, hoặc tạo lại từ bản đã xuất.</p>
<p><strong>Quay lại từ PR 3.</strong> Trả <code>dns/main.tf</code> về bản của PR 2, rồi thay toàn bộ nội dung <code>dns/moved.tf</code> bằng các khối chiều ngược:</p>
<pre><code class="language-text">moved {
  from = module.zone.terraform_data.this["a-web"]
  to   = terraform_data.record["web"]
}

moved {
  from = module.zone.terraform_data.this["cname-www"]
  to   = terraform_data.record["www"]
}

moved {
  from = module.zone.terraform_data.this["a-api"]
  to   = terraform_data.record["api"]
}

moved {
  from = module.zone.terraform_data.this["a-ssh"]
  to   = terraform_data.record["ssh"]
}</code></pre>
<div class="out">Plan: 0 to add, 0 to change, 0 to destroy.
import 0, move 4, other actions 0: OK to apply</div>
<p>Thay, đừng nối thêm. Còn các khối cũ thì Terraform 1.5.7 dừng lại, vì khối cũ bảo chuyển đi khỏi một địa chỉ mà code lại đang khai:</p>
<div class="out">Error: Moved object still exists

  on moved.tf line 1:
   1: moved {

This statement declares a move from terraform_data.record["web"], but that
resource instance is still declared at main.tf:13,14.
…</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm xong lab, sao lưu: <code>cp cloud-gia.json cloud.bak; cp khong-quan.json skip.bak; cp dns/records.auto.tfvars.json tfvars.bak</code>.</li>
<li>Xoá bucket: <code>node dashboard.mjs xoa acc-lab/labflow-uploads/default</code>, chạy <code>node drift.mjs</code>. Viết ra: vì sao "dựng lại bucket" KHÔNG đủ? (Gợi ý: tệp bên trong đâu, bản sao lưu đã thử phục hồi chưa.) Khôi phục: <code>cp cloud.bak cloud-gia.json</code>.</li>
<li>Đổi IP của <code>ssh</code> trong tfvars thành <code>203.0.113.20</code> mà không apply, chạy <code>./kiem-dem.sh</code>. Đoán trước hai số <code>plan=</code> và <code>drift=</code>. Khôi phục.</li>
<li>Xoá dòng <code>rec-06</code> khỏi <code>khong-quan.json</code> (nhớ bỏ cả dấu phẩy thừa), chạy lại, đoán trước. Khôi phục.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 in <code>DELETED    terraform_data.uploads</code>; bước 3 in <code>plan=2 drift=2</code>; bước 4 in <code>plan=0 drift=2</code> kèm <code>UNMANAGED  zone-lab/rec-06</code>; cuối cùng <code>node cham.mjs</code> lại in <code>8/8 checks pass</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Import (nhập)</span><span class="v">Ghi vào state rằng một vật đã có thuộc về một địa chỉ trong code.</span></div>
<div class="kv"><span class="k">Drift (trôi lệch)</span><span class="v">Vật thật bị đổi mà không đi qua Terraform.</span></div>
<div class="kv"><span class="k">Unmanaged (không được quản)</span><span class="v">Vật có thật nhưng không state nào giữ, nên plan không nhắc tới.</span></div>
<div class="kv"><span class="k">Gate (cổng chặn)</span><span class="v">Máy đọc plan và từ chối khi có hành động không được phép.</span></div>
<div class="kv"><span class="k">moved (khối đổi địa chỉ)</span><span class="v">Báo Terraform vật cũ nay ở địa chỉ mới, đừng xoá và tạo lại.</span></div>
<div class="kv"><span class="k">Fail closed (hỏng thì đóng)</span><span class="v">Không kiểm được thì báo lỗi, không báo sạch.</span></div>
<div class="kv"><span class="k">Dangling record (bản ghi treo)</span><span class="v">Bản ghi DNS còn trỏ tới dịch vụ đã bỏ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nhận bàn giao thì kiểm kê và đọc plan trước, đừng "apply nốt".</li>
<li>Bản nhập đúng chỉ có "to import", và giá trị trong code khớp vật thật.</li>
<li>"No changes" chỉ nói về những gì Terraform đọc được.</li>
<li>Gặp drift: quyết định bên nào đúng, đưa bản sửa đúng vào code TRƯỚC khi apply.</li>
<li>Nâng module đổi tên hay đổi khoá cần <code>moved</code> và một cổng chặn xoá.</li>
<li>Lượt kiểm tự động phải phân biệt sạch, cần người xem và không kiểm được.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">Terraform — Import</span><span class="lc-sub">Khối import và cách viết resource đích.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Terraform — lệnh plan</span><span class="lc-sub">refresh-only, detailed-exitcode, tệp plan đã lưu.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">State giữ gì và vì sao phải bảo vệ nó.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS — tường trình sự cố S3 us-east-1 (2017)</span><span class="lc-sub">Một lệnh vận hành sai tham số và các thay đổi AWS làm sau đó.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — Chapter 6 quiz|||6.5 — Kiểm tra chương 6 (8 câu)",
      slug: "iac-6-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống của chương 6: plan import đòi huỷ, import nhầm ID, bỏ quản mà giữ vật, drift và thay đổi đang chờ, khối check, nâng module và lùi state.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Quiz</span>
<h2>"No error" is not the same as "safe": read what the plan will do to the real object</h2>
<p class="lead">Eight situations from Chapter 6, in lesson order. You have 12 minutes. In each one, separate three things: the code (what you want), the state (the register of what Terraform manages) and the real object. The behaviour behind the questions was run with Terraform 1.5.7 (an old release) using terraform_data (a built-in resource that only records values) and local modules; no cloud provider was called.</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: questions 1–3 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1 Import</a>, questions 4–6 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2 Drift</a>, questions 7–8 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">6.3 Upgrades</a>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-4-lab">Lab 6</a> puts all three together; redo it if two or more answers were wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can read an import plan and say whether it only imports, or also changes or destroys something.</li>
<li>I know what to do when an address was bound to the wrong ID, and how to stop managing an object without deleting it.</li>
<li>I can tell drift (a real object changed outside Terraform) from a change that is merged but not applied.</li>
<li>I can say what apply -refresh-only writes, and what the next normal apply still does.</li>
<li>I know which result of a check block a CI job (an automated task on a build server) has to read.</li>
<li>I can upgrade a module without recreating objects, and explain why an old state copy is not an undo button.</li>
</ul>
<h3>The thread of Chapter 6</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">6.1</span><span class="lz-t">Adopt</span><span class="lz-d">Import what already exists. Done only when the plan wants to change nothing.</span></div>
<div class="lz-step"><span class="lz-k">6.2</span><span class="lz-t">Watch</span><span class="lz-d">Find what changed outside. A person decides which side is right.</span></div>
<div class="lz-step"><span class="lz-k">6.3</span><span class="lz-t">Upgrade</span><span class="lz-d">One pull request changes one thing. The proof is a plan on the real state.</span></div>
<div class="lz-step"><span class="lz-k">6.4</span><span class="lz-t">Prove</span><span class="lz-d">A hand-made zone: import it, judge a night of hand edits, upgrade without recreating.</span></div>
</div>
<h3>What each command touches</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">plan</span><span class="lz-v">Writes no infrastructure. It tells you what apply intends to do.</span></div>
<div class="lz-layer"><span class="lz-k">apply -refresh-only</span><span class="lz-v">Writes state (and root outputs) to match reality. Code and real objects are unchanged.</span></div>
<div class="lz-layer"><span class="lz-k">state rm</span><span class="lz-v">Removes a line from state. The real object stays; Terraform no longer knows it. If its resource block stays in code (with no import block), the next apply tries to create it again.</span></div>
<div class="lz-layer"><span class="lz-k">apply</span><span class="lz-v">Changes real objects to match the code, including objects imported in the same run.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "No changes, so nobody touched anything".</strong> Drift detection only covers objects already in state, as far as the provider can read them. A record someone added by hand is in no state, so no plan mentions it. A failed check block can sit under a "No changes" line with exit code 0. And an import block aimed at an address already in state is skipped without a word. Before you say "clean", name what was actually compared.</p></div>
<div class="callout warn"><p><strong>On a real project.</strong> In your first intern week on inherited infrastructure, run plan for reading only (if you are allowed), and tell your mentor about anything unexpected before any apply. Expect interview questions such as "how do you bring a hand-made DNS record into Terraform" and "you see drift: can you just apply?". For cuongthai.com (one VPS, Docker Compose, a deploy script run by hand), a DNS zone that one person rarely changes can live on careful notes; import and scheduled checks pay off when a second person edits, or when you cannot say who created a record and why.</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — import blocks</span><span class="lc-sub">How an import block binds an existing object to an address, and what to check in the plan.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — the plan command</span><span class="lc-sub">Refresh-only mode, -detailed-exitcode and saving a plan to a file.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Kiểm tra</span>
<h2>"Không báo lỗi" chưa phải là "an toàn": hãy đọc xem plan sẽ làm gì với vật thật</h2>
<p class="lead">Tám tình huống của Chương 6, xếp theo thứ tự bài. Bạn có 12 phút. Câu nào cũng tách ba thứ ra: code (điều bạn muốn), state (sổ trạng thái, ghi Terraform đang quản vật nào) và vật thật. Plan (bản dự kiến thay đổi) và apply (thực hiện thay đổi) là hai bước khác nhau. Hành vi làm nên các câu hỏi đã được chạy bằng Terraform 1.5.7 (bản cũ), dùng terraform_data (tài nguyên dựng sẵn, chỉ ghi giá trị) và module (khối cấu hình dùng lại) cục bộ; không gọi provider (thành phần nói chuyện với từng hãng cloud) nào.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1–3 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">6.1 Import</a>, câu 4–6 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2 Drift</a>, câu 7–8 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">6.3 Nâng cấp</a>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-4-lab">Lab 6</a> gộp cả ba bài; sai từ hai câu trở lên thì làm lại lab.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được plan import (nhập vật đã có vào cho Terraform quản) và nói được nó chỉ nhập, hay còn sửa hoặc huỷ gì đó.</li>
<li>Tôi biết làm gì khi một địa chỉ bị gắn nhầm ID, và cách thôi quản một vật mà không xoá nó.</li>
<li>Tôi phân biệt được drift (vật thật bị đổi mà không qua Terraform) với thay đổi đã merge nhưng chưa apply.</li>
<li>Tôi nói được apply -refresh-only (chỉ chép thực tế vào sổ) ghi gì, và lần apply thường sau đó vẫn làm gì.</li>
<li>Tôi biết job CI (việc tự động chạy trên máy build) phải đọc kết quả nào của khối check (khẳng định được kiểm mỗi lần plan).</li>
<li>Tôi nâng được module mà không tạo lại vật nào, và giải thích được vì sao bản state cũ không phải nút hoàn tác.</li>
</ul>
<h3>Mạch của Chương 6</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">6.1</span><span class="lz-t">Nhận về</span><span class="lz-d">Import thứ đã có sẵn. Chỉ xong khi plan không còn muốn đổi gì.</span></div>
<div class="lz-step"><span class="lz-k">6.2</span><span class="lz-t">Canh giữ</span><span class="lz-d">Tìm chỗ bị đổi từ bên ngoài. Con người quyết bên nào đúng.</span></div>
<div class="lz-step"><span class="lz-k">6.3</span><span class="lz-t">Nâng cấp</span><span class="lz-d">Một pull request (đề xuất sửa code) chỉ đổi một thứ. Bằng chứng là plan trên state thật.</span></div>
<div class="lz-step"><span class="lz-k">6.4</span><span class="lz-t">Chứng minh</span><span class="lz-d">Một zone (toàn bộ bản ghi của một tên miền) làm tay: nhập vào, phân xử một đêm bị sửa lén, nâng cấp không tạo lại.</span></div>
</div>
<h3>Mỗi lệnh chạm vào đâu</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">plan</span><span class="lz-v">Không ghi gì lên hạ tầng. Chỉ nói apply định làm gì.</span></div>
<div class="lz-layer"><span class="lz-k">apply -refresh-only</span><span class="lz-v">Ghi state (và output ở gốc) cho khớp thực tế. Code và vật thật giữ nguyên.</span></div>
<div class="lz-layer"><span class="lz-k">state rm</span><span class="lz-v">Gạch một dòng khỏi sổ. Vật thật còn nguyên, Terraform không còn biết tới nó. Nếu khối resource còn trong code (không kèm khối import), lần apply sau sẽ tìm cách tạo lại.</span></div>
<div class="lz-layer"><span class="lz-k">apply</span><span class="lz-v">Đổi vật thật cho giống code, kể cả vật vừa được import trong cùng lượt.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "No changes nên chẳng ai đụng gì".</strong> Việc dò drift chỉ xét vật đã có trong state, và chỉ những gì provider đọc được từ chúng. Bản ghi ai đó thêm tay không nằm trong state nào, nên không plan nào nhắc tới. Một khối check trượt có thể nằm ngay dưới dòng "No changes" với mã thoát 0. Còn khối import trỏ vào địa chỉ đã có trong state thì bị bỏ qua không một lời. Trước khi nói "sạch", hãy gọi tên thứ đã thật sự được đem so.</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Tuần đầu thực tập với hạ tầng nhận bàn giao, chỉ chạy plan để đọc (nếu được phép), thấy gì lạ thì báo người hướng dẫn trước, chưa apply. Câu phỏng vấn nên chờ đợi: "có bản ghi DNS tạo tay, bạn đưa vào Terraform thế nào" và "thấy drift thì apply luôn được không". Với cuongthai.com (một VPS, Docker Compose, script deploy chạy tay), một zone DNS ít đổi và chỉ một người giữ thì ghi chép cẩn thận vẫn đủ; import và kiểm định kỳ đáng làm khi có người thứ hai cùng sửa, hoặc khi bạn không trả lời được "bản ghi này ai tạo, để làm gì".</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/import" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — khối import</span><span class="lc-sub">Khối import gắn vật đã có vào địa chỉ ra sao, và cần kiểm gì trong plan.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — lệnh plan</span><span class="lc-sub">Chế độ refresh-only, -detailed-exitcode và lưu plan ra tệp.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "You are importing (putting an existing object under Terraform) a media bucket that is full of files. terraform_data stands in for the bucket, and triggers_replace stands for a setting that cannot be changed in place.\n\n# terraform_data.media must be replaced\n#   (imported from \"acc-lab/labflow-media\")\n# Warning: this will destroy the imported resource\n    + triggers_replace = \"apac\"\nPlan: 1 to import, 1 to add, 0 to change, 1 to destroy.\n\nWhat do you do?|||Bạn đang import (đưa vật đã có vào cho Terraform quản) một bucket (ngăn chứa tệp) đầy tệp. terraform_data đóng thế bucket, còn triggers_replace đóng thế một thiết lập không sửa tại chỗ được.\n\n# terraform_data.media must be replaced\n#   (imported from \"acc-lab/labflow-media\")\n# Warning: this will destroy the imported resource\n    + triggers_replace = \"apac\"\nPlan: 1 to import, 1 to add, 0 to change, 1 to destroy.\n\nBạn làm gì?",
            "options": [
              "Apply it: an import only writes to state, so the real bucket is not touched|||Apply luôn: import chỉ ghi vào state, nên bucket thật không bị đụng tới",
              "Add ignore_changes = all so that the plan stops reporting any difference|||Thêm ignore_changes = all để plan thôi báo mọi chỗ khác nhau",
              "Do not apply; make the code match the real object until only \"to import\" is left|||Không apply; sửa code cho khớp vật thật tới khi chỉ còn \"to import\"",
              "Use the terraform import command instead, then run apply as usual|||Chuyển sang dùng lệnh terraform import, rồi apply như bình thường"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "In the same apply that records the import, Terraform also makes the object match the code. Here that means destroy and create again. When the code stopped claiming the value, the same run showed \"1 to import, 0 to add, 0 to change, 0 to destroy\". \"An import only writes to state\" is the tempting answer, but the summary line says 1 to destroy. ignore_changes = all can quiet the plan while the code still says something false.|||Ngay trong lượt apply ghi nhận import, Terraform còn bắt vật thật cho giống code. Ở đây nghĩa là huỷ rồi tạo lại. Khi code thôi khai giá trị đó, chạy thật ra \"1 to import, 0 to add, 0 to change, 0 to destroy\". \"Import chỉ ghi state\" là đáp án dễ chọn nhầm, nhưng dòng tổng kết ghi rõ 1 to destroy. ignore_changes = all (bỏ qua mọi khác biệt) có thể làm plan im đi trong khi code vẫn nói sai."
          },
          {
            "question": "You applied an import with the wrong ID: rec-08 belongs to another record, the right one is rec-03. You corrected the import block, but:\n\nimport {\n  to = terraform_data.api\n  id = \"zone-lab/rec-03\"      # was rec-08\n}\n\n$ terraform plan\nNo changes. Your infrastructure matches the configuration.\n\nHow do you rebind the address without harming either record?|||Bạn đã apply một lệnh import với ID sai: rec-08 là của bản ghi khác, đúng ra phải là rec-03. Bạn sửa khối import, nhưng:\n\nimport {\n  to = terraform_data.api\n  id = \"zone-lab/rec-03\"      # was rec-08\n}\n\n$ terraform plan\nNo changes. Your infrastructure matches the configuration.\n\nLàm sao gắn lại địa chỉ mà không hại bản ghi nào?",
            "options": [
              "Run terraform state rm terraform_data.api, then plan and expect \"1 to import\"|||Chạy terraform state rm terraform_data.api, rồi plan và chờ thấy \"1 to import\"",
              "Run terraform destroy -target=terraform_data.api, then apply the import again|||Chạy terraform destroy -target=terraform_data.api, rồi apply import lại",
              "Run terraform apply -auto-approve so that the new ID is written into state|||Chạy terraform apply -auto-approve để ID mới được ghi vào state",
              "Rename import.tf and run init again so that Terraform reads the block once more|||Đổi tên tệp import.tf rồi init lại để Terraform đọc lại khối đó"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "An import block that points at an address already in state does nothing, so state still holds rec-08. state rm only removes the line from state; the real object stays. Afterwards the plan read rec-03 and said \"1 to import\". destroy -target is the dangerous choice: that address is still bound to rec-08, so it would delete the other record for real.|||Khối import trỏ tới địa chỉ đã có trong state thì không làm gì, nên state vẫn giữ rec-08. state rm (gạch khỏi sổ) chỉ xoá dòng trong state, vật thật còn nguyên. Sau đó plan đọc rec-03 và báo \"1 to import\". destroy -target là lựa chọn nguy hiểm: địa chỉ đó còn đang gắn với rec-08, nên bản ghi của người khác bị xoá thật."
          },
          {
            "question": "An old record was imported last month. The team wants Terraform to stop managing it, but the record must stay online. A teammate deleted the whole resource block and the import block, saying \"it had prevent_destroy, so it is safe\".\n\n# terraform_data.legacy will be destroyed\n# (because terraform_data.legacy is not in configuration)\nPlan: 0 to add, 0 to change, 1 to destroy.\n\nWith Terraform 1.5.7, what is the right move?|||Một bản ghi cũ đã được import tháng trước. Đội muốn Terraform thôi quản nó, nhưng bản ghi phải tiếp tục chạy. Một bạn xoá cả khối resource lẫn khối import và nói \"nó có prevent_destroy nên an toàn\".\n\n# terraform_data.legacy will be destroyed\n# (because terraform_data.legacy is not in configuration)\nPlan: 0 to add, 0 to change, 1 to destroy.\n\nVới Terraform 1.5.7, bước đúng là gì?",
            "options": [
              "Apply: prevent_destroy will still refuse the deletion at apply time|||Cứ apply: prevent_destroy vẫn sẽ chặn việc xoá lúc apply",
              "Put back only the import block, so the record is protected as imported|||Chỉ đặt lại khối import, để bản ghi được bảo vệ vì đã import",
              "Apply now, then import the same record again right after Terraform has removed it|||Cứ apply, rồi import lại đúng bản ghi đó ngay sau khi Terraform xoá xong nó",
              "Do not apply; run terraform state rm on the address, keep the block deleted|||Không apply; chạy terraform state rm cho địa chỉ đó, giữ khối đã xoá"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "prevent_destroy is written inside the resource block, so deleting the block removes the guard with it. The plan above would delete the real record. state rm makes Terraform forget the address without touching the object; the plan then said \"No changes\". From Terraform 1.7 a removed block with destroy = false does the same in code. Trusting the guard is the tempting mistake: it no longer exists.|||prevent_destroy (chốt cấm huỷ) nằm bên trong khối resource, nên xoá khối là xoá luôn chốt. Plan ở trên sẽ xoá bản ghi thật. state rm làm Terraform quên địa chỉ mà không đụng vật thật; sau đó plan ra \"No changes\". Từ Terraform 1.7, khối removed với destroy = false làm việc đó ngay trong code. Tin vào cái chốt là lỗi dễ mắc nhất: nó không còn nữa."
          },
          {
            "question": "On Friday a pull request changing a TTL (how long a DNS answer is cached) was merged but never applied. The nightly job has been green all weekend. It runs only the first command; on Monday you also run the second.\n\n$ terraform plan -refresh-only -detailed-exitcode   # exit 0\n$ terraform plan -detailed-exitcode                 # exit 2\n  ~ ttl = 300 -> 3600\n\nWhich reading is correct?|||Thứ Sáu, một pull request (đề xuất sửa code) đổi TTL (thời gian lưu đệm câu trả lời DNS) đã được merge nhưng chưa apply. Job chạy đêm xanh suốt cuối tuần. Job chỉ chạy lệnh thứ nhất; sáng thứ Hai bạn chạy thêm lệnh thứ hai.\n\n$ terraform plan -refresh-only -detailed-exitcode   # exit 0\n$ terraform plan -detailed-exitcode                 # exit 2\n  ~ ttl = 300 -> 3600\n\nĐọc thế nào là đúng?",
            "options": [
              "Someone changed the TTL by hand, so this is drift that the first command missed|||Có người sửa tay TTL, tức là drift mà lệnh đầu bỏ sót",
              "No outside change was seen; the code change is still waiting to be applied|||Không thấy thay đổi từ bên ngoài; thay đổi trong code còn chờ apply",
              "The state file is damaged, because two plans of one folder must always agree|||Tệp state bị hỏng, vì hai plan cùng một thư mục phải luôn khớp",
              "Exit code 2 means the second command failed, so only the first can be trusted|||Mã 2 nghĩa là lệnh thứ hai bị lỗi, nên chỉ tin được lệnh đầu"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "-refresh-only asks \"does reality differ from state?\" and never asks what the code wants. A normal plan also compares with the code. With -detailed-exitcode, 0 is no changes, 1 is an error, 2 is changes present. This is a pending change, not drift. Calling every non-empty plan drift is the common mistake. A nightly job that should catch both needs a normal plan and has to look at outside changes too.|||-refresh-only chỉ hỏi \"thực tế có khác state không\", không hề hỏi code muốn gì. Plan thường còn so với code. Với -detailed-exitcode: 0 là không đổi, 1 là lỗi, 2 là có thay đổi. Đây là thay đổi đang chờ, không phải drift (trôi cấu hình do sửa ngoài Terraform). Gọi mọi plan không rỗng là drift là lỗi hay gặp. Job đêm muốn bắt cả hai thì phải chạy plan thường và đọc cả phần thay đổi từ bên ngoài."
          },
          {
            "question": "During last night’s outage someone moved the api record to a spare server by hand. In the morning a teammate ran terraform apply -refresh-only, approved it, and closed the ticket as \"drift handled\". The code was not edited. Assume a real DNS provider.\n\n# code\ncontent = \"203.0.113.10\"     # old server\n# real record, and now also state\ncontent = \"203.0.113.99\"     # spare server\n\nWhat happens at the next normal apply?|||Đêm qua có sự cố, một người sửa tay bản ghi api sang máy dự phòng. Sáng nay một bạn chạy terraform apply -refresh-only, bấm duyệt, rồi đóng ticket (phiếu việc) với ghi chú \"đã xử lý drift\". Code không ai sửa. Giả sử provider DNS thật.\n\n# code\ncontent = \"203.0.113.10\"     # old server\n# real record, and now also state\ncontent = \"203.0.113.99\"     # spare server\n\nLần apply thường kế tiếp sẽ ra sao?",
            "options": [
              "Nothing: state and reality agree, so Terraform keeps the spare server|||Không sao: state và thực tế khớp nhau, nên Terraform giữ máy dự phòng",
              "Terraform rewrites the code to 203.0.113.99 so that all three agree|||Terraform tự sửa code thành 203.0.113.99 để cả ba khớp nhau",
              "It stops with an error, because state was refreshed but the code was not|||Nó dừng với lỗi, vì state đã được làm mới còn code thì chưa",
              "It proposes ~ back to 203.0.113.10, undoing the emergency fix|||Nó đề xuất ~ đổi về 203.0.113.10, gỡ mất bản sửa khẩn cấp"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "apply -refresh-only only writes reality into state. Terraform makes reality follow the code, and the code still holds the old address, so the next plan proposes ~ content \"203.0.113.99\" -> \"203.0.113.10\". (Checked here by editing a copy of state by hand, because terraform_data has no real object.) \"State and reality agree\" sounds safe but forgets the third version: the code. Put the correct value in code through a pull request first.|||apply -refresh-only chỉ chép thực tế vào state. Terraform bắt thực tế đi theo code, mà code còn địa chỉ cũ, nên plan sau đề xuất ~ content \"203.0.113.99\" -> \"203.0.113.10\". (Ở đây kiểm bằng cách sửa tay một bản state trong lab, vì terraform_data không có vật thật.) \"State khớp thực tế\" nghe an toàn nhưng quên mất bản thứ ba là code. Đưa giá trị đúng vào code qua pull request trước đã."
          },
          {
            "question": "A check block asserts that the TLS certificate has more than 14 days left. The CI job runs the command below and turns red only when the exit code is not 0. This morning only 5 days are left.\n\n$ terraform plan -detailed-exitcode -out=p.tfplan\nNo changes. Your infrastructure matches the configuration.\nWarning: Check block assertion failed\n  Certificate expires in 14 days or less.\n\nWhat does the job show, and what is the fix?|||Một khối check (khẳng định được kiểm mỗi lần plan) đòi chứng chỉ TLS còn hơn 14 ngày. Job CI (máy chạy việc tự động) chạy lệnh dưới và chỉ đỏ khi mã thoát khác 0. Sáng nay chứng chỉ chỉ còn 5 ngày.\n\n$ terraform plan -detailed-exitcode -out=p.tfplan\nNo changes. Your infrastructure matches the configuration.\nWarning: Check block assertion failed\n  Certificate expires in 14 days or less.\n\nJob hiện màu gì, và sửa thế nào?",
            "options": [
              "Green; also read the checks field of terraform show -json p.tfplan and fail on it|||Xanh; đọc thêm trường checks của terraform show -json p.tfplan để cho job đỏ",
              "Red; a failed check already returns exit code 1, so nothing needs to change|||Đỏ; check trượt đã trả sẵn mã thoát 1, nên job này không cần sửa gì thêm",
              "Red; a failed check returns exit code 2, because it counts as a change waiting for apply|||Đỏ; check trượt trả mã thoát 2, vì nó được tính là một thay đổi đang chờ apply",
              "Green; add -refresh-only so that the warning becomes a blocking error|||Xanh; thêm -refresh-only để cảnh báo biến thành lỗi chặn lại"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A failed check block only warns. The run ended with exit code 0, so a job that reads only the exit code stays green. The plan JSON held check.tls_days_left with status \"fail\"; a script can read that and fail the job. \"Exit code 2\" is tempting, but 2 means the plan has changes, and a check is not a change. Keep a script error (cannot read the plan) separate from \"clean\".|||Check trượt chỉ in cảnh báo. Lượt chạy kết thúc với mã thoát 0, nên job chỉ đọc mã thoát vẫn xanh. Plan dạng JSON có check.tls_days_left với status \"fail\"; script đọc chỗ đó rồi cho job đỏ. \"Mã 2\" dễ chọn nhầm, nhưng 2 nghĩa là plan có thay đổi, còn check không phải thay đổi. Nhớ tách trường hợp script lỗi (không đọc được plan) khỏi \"sạch\"."
          },
          {
            "question": "You upgrade a module (reusable configuration) to a new release. init and validate both succeed. Treat the two objects as real buckets holding files.\n\n# module.files.terraform_data.box[\"avatars\"] will be destroyed\n# module.files.terraform_data.box[\"reports\"] will be destroyed\n# module.files.terraform_data.bucket[\"avatars\"] will be created\n# module.files.terraform_data.bucket[\"reports\"] will be created\nPlan: 2 to add, 0 to change, 2 to destroy.\n\nWhat is the right action?|||Bạn nâng một module (khối cấu hình dùng lại) lên bản mới. init và validate đều qua. Hãy coi hai vật dưới đây là bucket thật đang chứa tệp.\n\n# module.files.terraform_data.box[\"avatars\"] will be destroyed\n# module.files.terraform_data.box[\"reports\"] will be destroyed\n# module.files.terraform_data.bucket[\"avatars\"] will be created\n# module.files.terraform_data.bucket[\"reports\"] will be created\nPlan: 2 to add, 0 to change, 2 to destroy.\n\nViệc đúng cần làm là gì?",
            "options": [
              "Apply: there are two objects before and two after, so nothing is really lost|||Apply: trước có hai vật, sau vẫn hai vật, nên không mất gì cả",
              "Stop; link old and new addresses with moved, then plan until 0 to destroy|||Dừng; nối địa chỉ cũ với mới bằng moved, rồi plan tới khi 0 to destroy",
              "Apply: validate already proved the new release is compatible with this state|||Apply: validate chạy qua đã chứng minh bản mới tương thích với state hiện có",
              "Delete the lock file and run init -upgrade again to get a clean plan|||Xoá tệp khoá rồi chạy init -upgrade lại để được plan sạch"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The resource was renamed from box to bucket. Without help Terraform sees one thing removed and another new one. With a moved block the same plan said \"0 to add, 0 to change, 0 to destroy\" and both IDs stayed. validate never reads your state, so it cannot see this. Counting objects (two before, two after) proves nothing: compare IDs.|||Resource bị đổi tên từ box sang bucket. Không ai chỉ thì Terraform thấy một thứ bị bỏ và một thứ mới. Có khối moved (khai \"địa chỉ cũ nay là địa chỉ mới\"), plan ra \"0 to add, 0 to change, 0 to destroy\" và cả hai ID còn nguyên. validate không hề đọc state của bạn nên không thể thấy chuyện này. Đếm số vật (trước hai, sau hai) không chứng minh gì: phải so ID."
          },
          {
            "question": "Before an upgrade you saved before.tfstate. Since then, teammates added the records api and ssh with two applies. Now you want to undo your upgrade.\n\n$ terraform state push before.tfstate\nFailed to write state: cannot import state with serial 1 over newer state with serial 5\n\nA colleague says \"just add -force\". What do you answer?|||Trước khi nâng cấp bạn đã lưu before.tfstate. Từ đó tới giờ, đồng đội thêm bản ghi api và ssh qua hai lần apply. Bây giờ bạn muốn lùi việc nâng cấp của mình.\n\n$ terraform state push before.tfstate\nFailed to write state: cannot import state with serial 1 over newer state with serial 5\n\nMột bạn bảo \"thêm -force là xong\". Bạn trả lời sao?",
            "options": [
              "Agree: serial is only a counter, and -force changes nothing except that number|||Đồng ý: serial chỉ là số đếm, -force không đổi gì ngoài con số đó",
              "Agree: then run apply, which brings api and ssh back with their old IDs|||Đồng ý: rồi apply, api và ssh sẽ quay lại đúng ID cũ",
              "No: that copy does not know api and ssh; keep current state and plan the way back|||Không: bản đó không biết api và ssh; giữ state hiện tại, lùi bằng code và plan",
              "No: edit the serial inside before.tfstate to 6, then push it again without using -force|||Không: sửa serial bên trong before.tfstate thành 6, rồi push lại mà không cần -force"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The refusal protects you. When forced in the lab, state listed only record[\"web\"], and the next plan wanted to create api and ssh again although they had already been made: with a real provider they become orphans, duplicates or an apply error. Revert the code or tool change you want to undo, plan against the current state and read it. Editing the serial by hand is the same overwrite in disguise.|||Việc từ chối đang bảo vệ bạn. Khi ép thử trong lab, state chỉ còn record[\"web\"], và plan sau đó đòi tạo lại api, ssh dù chúng đã được tạo: với provider thật chúng thành vật mồ côi, bị nhân đôi hoặc apply lỗi. Hãy lùi đúng phần code hay công cụ muốn bỏ, plan trên state hiện tại rồi đọc. Sửa tay serial (số thứ tự ghi state) cũng chỉ là ghi đè trá hình."
          }
        ]
      },
    },
  ],
};
