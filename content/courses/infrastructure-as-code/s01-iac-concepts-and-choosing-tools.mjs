/**
 * infrastructure-as-code — Chapter 1 — IaC concepts and choosing tools / Chương 1 — Khái niệm IaC và chọn công cụ
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T10:20. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — IaC concepts and choosing tools|||Chương 1 — Khái niệm IaC và chọn công cụ",
  description: "Khai báo vs mệnh lệnh, cấp phát vs cấu hình.",
  lessons: [
    {
      title: "1.1 — Declarative vs imperative, and the idea of desired state|||1.1 — Khai báo vs mệnh lệnh, và ý tưởng trạng thái mong muốn",
      slug: "iac-1-1-khai-bao",
      type: "LESSON",
      isFreePreview: true,
      description: "Mô tả kết quả thay vì các bước: so script bash với công cụ khai báo, hiểu hội tụ, idempotent và drift bằng mô phỏng và Terraform chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · Declarative, imperative and desired state</span>
<h2>A declarative tool takes a goal, compares it with reality, and does only what is missing</h2>
<p class="lead">Why does a deploy script work perfectly the first time and break the second? This lesson shows the difference between "listing the steps" and "describing the result", using bash scripts, a small simulation and real Terraform on your own machine.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-1-vi-sao">Cloud AWS 11.1 — why clicking by hand does not scale</a>: infrastructure written as code rebuilds identically, has a plan to preview and a history in Git. We do not measure that again. Here we open up the <em>mechanism</em>: how the tool knows what to do, what happens on a second run, and what happens when it stops halfway.</p></div>
<p><strong>You need:</strong> bash (macOS, Linux, or WSL on Windows; not Git Bash, because there Terraform runs the <code>local-exec</code> commands with <code>cmd</code>), Node 22 or newer, and Terraform installed as in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1 — Lab setup</a>. No cloud account.</p>

<h3>Ordering a dish, or standing in the kitchen reading out each move</h3>
<p>In a restaurant you say "one beef pho, light on the onion". You describe the <em>result</em>. The cook knows whether the broth is already boiling and does only what is left. Now the other way: you stand in the kitchen reading "turn the stove knob, pour water, drop the noodles". If the stove is already on, "turn the knob" may switch it off. The steps are right only if you guessed the starting situation correctly.</p>
<p>These two styles have names:</p>
<ul>
<li><strong>Imperative</strong>: you write the <em>steps</em>, in order. A bash script is the familiar example.</li>
<li><strong>Declarative</strong>: you write the <em>result</em> that must exist. The tool finds the steps.</li>
<li><strong>Desired state</strong>: that written-down result. Think of the photo of the finished dish on the kitchen wall.</li>
<li><strong>Current state</strong>: what actually exists right now.</li>
</ul>
<table>
<thead><tr><th>Question</th><th>Imperative</th><th>Declarative</th></tr></thead>
<tbody>
<tr><td>What do you write?</td><td>"Create the folder, add this line, start the service"</td><td>"This folder exists, the file has this line, the service is running"</td></tr>
<tr><td>Who checks the starting point?</td><td>You, with your own <code>if</code> statements</td><td>The tool, on every run</td></tr>
<tr><td>Machine already half right</td><td>Easy to fail or duplicate work</td><td>Does only the other half</td></tr>
<tr><td>What does reading the file tell you?</td><td>What someone intended to do</td><td>What the system should look like</td></tr>
</tbody>
</table>

<h3>Describing the result instead of the steps: the comparison loop</h3>
<p>The common idea behind declarative tools is a loop of four jobs. Remember this picture, because Terraform, Ansible, Docker Compose and Kubernetes are all variations of it. They agree on "create what is missing, update what differs", but they <strong>do not agree</strong> on what to do with surplus things.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Read the goal</span><span class="lz-d">Read the file describing the desired state.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Look at reality</span><span class="lz-d">Ask the real system (and the tool's own notebook, if it has one) what exists.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Compute the difference</span><span class="lz-d">Missing: create. Different: update. Surplus: deleted or not, depending on the tool. This is the plan (the quote before renovating).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Do only the difference</span><span class="lz-d">Apply (the workers start). No difference means no work.</span></div>
</div>
<p>"Surplus" here means something you once created and have now removed from the description:</p>
<table>
<thead><tr><th>Tool</th><th>You remove it from the file and run again</th><th>To get rid of it</th></tr></thead>
<tbody>
<tr><td>Terraform / OpenTofu</td><td>The plan proposes destroying it, because it is still in state</td><td>Apply that plan</td></tr>
<tr><td>Ansible</td><td>There is no state record: the line or package stays on the machine</td><td>Declare <code>state: absent</code></td></tr>
<tr><td>Docker Compose</td><td>The removed service's container becomes an orphan and stays</td><td>Add <code>--remove-orphans</code></td></tr>
<tr><td>Kubernetes (<code>kubectl apply</code>)</td><td>The object stays in the cluster</td><td>Delete it explicitly (<code>kubectl delete</code>) or configure pruning</td></tr>
</tbody>
</table>
<p>The key word of this lesson is <strong>convergence</strong>: whatever the starting situation, a run moves the system towards the same goal. Empty machine, half-built machine, hand-edited machine: same file, same command.</p>
<p>"Declarative" and "imperative" are not two sealed boxes. Tools sit on a scale:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Typing commands over SSH</span><span class="lz-v">Purely imperative. The steps live in the typist's head.</span></div>
<div class="lz-layer"><span class="lz-k">Bash script</span><span class="lz-v">Imperative, but written down. Safe re-runs need checks you add yourself.</span></div>
<div class="lz-layer"><span class="lz-k">Ansible playbook</span><span class="lz-v">Tasks run in the order you write them (imperative), while each module usually describes a state (declarative).</span></div>
<div class="lz-layer"><span class="lz-k">Docker Compose</span><span class="lz-v">The file describes the services that must run; <code>up</code> creates or recreates containers to match.</span></div>
<div class="lz-layer"><span class="lz-k">Terraform / OpenTofu</span><span class="lz-v">Declarative, with a state file of what it manages, ordering inferred from references.</span></div>
</div>

<h3>Experiment 1: an imperative script, run twice</h3>
<p>First, open a terminal where you want to keep the lab, create the folder <code>iac-1-1/sh</code> and step into it:</p>
<pre><code class="language-bash">mkdir -p iac-1-1/sh &amp;&amp; cd iac-1-1/sh</code></pre>
<p>Now save the file <code>setup-naive.sh</code> below into this very folder. The "server" is only a <code>server/</code> folder on your machine, so run it freely.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Imperative: a list of steps. The "server" is just a local folder.
set -euo pipefail
mkdir -p server

echo "step 1: set the log limit"
echo "LOG_MAX_SIZE=10m" &gt;&gt;server/app.env

echo "step 2: create the releases folder"
mkdir server/releases

echo "step 3: record the version"
echo "1.0.0" &gt;server/releases/current
echo "done"</code></pre>
<pre><code class="language-bash">chmod +x setup-naive.sh
./setup-naive.sh
./setup-naive.sh
cat server/app.env</code></pre>
<div class="out">$ ./setup-naive.sh
step 1: set the log limit
step 2: create the releases folder
step 3: record the version
done
[exit 0]

$ ./setup-naive.sh
step 1: set the log limit
step 2: create the releases folder
mkdir: server/releases: File exists
[exit 1]

$ cat server/app.env
LOG_MAX_SIZE=10m
LOG_MAX_SIZE=10m
[exit 0]</div>
<p>Three things to read. One: the second run <strong>stops halfway</strong> at step 2, because <code>mkdir</code> without <code>-p</code> fails when the folder exists, and <code>set -e</code> makes the script exit at once. Two: step 1 had already run again, so <code>app.env</code> holds <strong>two identical lines</strong>. Three: step 3 never ran. The machine is now in a situation the script never considered. (Output from the authoring machine, macOS; Linux words the <code>mkdir</code> error a little differently.)</p>
<p>The <code>[exit 1]</code> line was added by the demo runner so you can see the exit code (the number a program returns; 0 means success). On your machine, type <code>echo $?</code> right after the command.</p>

<h3>Idempotency: once or ten times, same result</h3>
<p><strong>Idempotent</strong>: doing it once or many times leaves the same final state. Picture the lift call button: press it once or ten times, one lift is called. An "add to cart" button pressed ten times gives ten items: not idempotent.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-16-1-dung-may">Linux &amp; Bash 16.1 — building a new VPS with a re-runnable script</a>, and on the HTTP side in <a href="/courses/api-design/learn?lessonSlug=api-1-2-phuong-thuc">API Design 1.2 — safe, idempotent, PUT and PATCH</a>. The core idea is the same: sending it again must not add consequences. This lesson goes one step further: <em>re-runnable</em> is not yet <em>correct</em>.</p></div>
<p>The common fix is to make each step check before it acts (check-then-act). Create <code>setup-guard.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Safe to run twice: every step checks before it acts.
set -euo pipefail
mkdir -p server/releases
touch server/app.env

if grep -q '^LOG_MAX_SIZE=' server/app.env; then
  echo "ok       LOG_MAX_SIZE"
else
  echo "LOG_MAX_SIZE=10m" &gt;&gt;server/app.env
  echo "changed  LOG_MAX_SIZE"
fi</code></pre>
<pre><code class="language-bash">rm -rf server
chmod +x setup-guard.sh
./setup-guard.sh
./setup-guard.sh</code></pre>
<div class="out">$ ./setup-guard.sh
changed  LOG_MAX_SIZE
[exit 0]

$ ./setup-guard.sh
ok       LOG_MAX_SIZE
[exit 0]</div>
<p>First run <code>changed</code>, second run <code>ok</code> (nothing to do). The script is idempotent. Now play a colleague who "temporarily" edits the value on the server and forgets:</p>
<pre><code class="language-bash">echo "LOG_MAX_SIZE=500m" &gt; server/app.env
./setup-guard.sh
cat server/app.env</code></pre>
<div class="out">$ ./setup-guard.sh
ok       LOG_MAX_SIZE
[exit 0]

$ cat server/app.env
LOG_MAX_SIZE=500m
[exit 0]</div>
<p>The script says <code>ok</code> while the value is <code>500m</code>. It only asks "is there such a line?", never "is the value right?". The gap between what you wrote and reality is called <strong>drift</strong> — someone repainted the wall without telling you.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the script re-ran without errors" means the server is right.</strong> No error only proves the script did not trip. A check like "file exists, skip" keeps the script silent about a wrong value. Avoid it by checking the <em>value</em> (better: the value actually <em>in effect</em>), not just existence.</p></div>
<p>cuongthai.com has met exactly this "written but not in effect" problem: an extra SSH config file named <code>70-…</code> lost to <code>50-cloud-init</code>, because <code>sshd</code> takes the first value it reads. The file was there and its content was right, yet the machine did not follow it. The real desired state is "sshd is running with setting X", verified with <code>sshd -T</code>.</p>

<h3>Converging on the state: compare the value, fix only the gap</h3>
<p>Upgrade the script: compare the exact value, rewrite if wrong. Create <code>setup-converge.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Compare the VALUE, not just the existence.
set -euo pipefail
mkdir -p server
touch server/app.env

ensure() {
  local key=$1 value=$2
  if [ "$(grep "^$key=" server/app.env || true)" = "$key=$value" ]; then
    echo "ok       $key"
    return
  fi
  { grep -v "^$key=" server/app.env || true; echo "$key=$value"; } &gt;server/app.env.tmp
  # overwrite in place (cat), do not mv: the file keeps its inode
  cat server/app.env.tmp &gt;server/app.env
  rm server/app.env.tmp
  echo "changed  $key"
}

ensure LOG_MAX_SIZE 10m</code></pre>
<p>Run it twice, then add a stray line by hand and run a third time. The server still holds <code>500m</code> from the previous experiment:</p>
<pre><code class="language-bash">chmod +x setup-converge.sh
./setup-converge.sh
./setup-converge.sh
echo "DEBUG=1" &gt;&gt; server/app.env
./setup-converge.sh
cat server/app.env</code></pre>
<div class="out">$ ./setup-converge.sh
changed  LOG_MAX_SIZE
[exit 0]

$ ./setup-converge.sh
ok       LOG_MAX_SIZE
[exit 0]

$ ./setup-converge.sh
ok       LOG_MAX_SIZE
[exit 0]

$ cat server/app.env
LOG_MAX_SIZE=10m
DEBUG=1
[exit 0]</div>
<p><code>500m</code> was pulled back to <code>10m</code>: that is convergence. But <code>DEBUG=1</code> stays and the script says <code>ok</code>. It only knows the keys it was told about. It cannot tell which lines are surplus, and if tomorrow you delete <code>ensure LOG_MAX_SIZE 10m</code> from the script, that line stays on the server forever.</p>
<p>A small but expensive detail: <code>ensure</code> overwrites with <code>cat</code>, not <code>mv</code>. <code>mv</code> puts a different file in place, with a different <strong>inode</strong> (the file's number in the filesystem), and a container that bind-mounts the file (attaches the host file directly) keeps seeing the old one — see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1</a>. The price: <code>cat</code> is not atomic, so an interruption mid-write can leave a partial file. Every "simple" job in a script drags a decision you must make yourself.</p>

<h3>A forty-line simulation of a converging tool</h3>
<p>To know what is surplus and delete it, the tool must <em>remember what it created</em>. Terraform calls that notebook <strong>state</strong> — like a land title saying which plot is yours. The simulation uses three JSON files: <code>desired.json</code> (the goal), <code>world.json</code> (playing the real server), <code>owned.json</code> (the notebook). From <code>sh</code>, create a <code>sim</code> folder next to it, step into it, then save the two files below:</p>
<pre><code class="language-bash">mkdir -p ../sim &amp;&amp; cd ../sim</code></pre>
<pre><code class="language-json">{
  "web": { "image": "labflow-web:1.0.0" },
  "api": { "image": "labflow-api:1.0.0" },
  "redis": { "image": "redis:7" }
}</code></pre>
<pre><code class="language-javascript">// A SIMULATION of "desired state": world.json plays the server,
// owned.json plays the notebook of things this tool created.
import fs from 'node:fs';

const load = (f, fallback) =&gt; (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : fallback);
const save = (f, v) =&gt; fs.writeFileSync(f, JSON.stringify(v, null, 2) + '&#92;n');

const desired = load('desired.json');
const world = load('world.json', {});
const owned = new Set(load('owned.json', []));
const [command = 'plan', failOn] = process.argv.slice(2);

// 1. compare what we want with what is really there
const actions = [];
for (const [name, want] of Object.entries(desired)) {
  if (!(name in world)) actions.push(['create', name]);
  else if (world[name].image !== want.image) actions.push(['update', name]);
}
// 2. delete only what we created ourselves and no longer want
for (const name of owned) if (!(name in desired) &amp;&amp; name in world) actions.push(['delete', name]);

console.log('MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan');
for (const name in world) if (!owned.has(name) &amp;&amp; !(name in desired)) console.log(&#96;  not managed: &#36;{name}&#96;);
if (actions.length === 0) console.log('  no changes');
for (const [verb, name] of actions) console.log(&#96;  plan: &#36;{verb} &#36;{name}&#96;);
if (command !== 'apply') process.exit(0);

// 3. act, and write the notebook after EVERY action
for (const [verb, name] of actions) {
  if (name === failOn) {
    console.log(&#96;  FAILED: &#36;{verb} &#36;{name}&#96;);
    process.exit(1);
  }
  if (verb === 'delete') {
    delete world[name];
    owned.delete(name);
  } else {
    world[name] = { ...desired[name] };
    owned.add(name);
  }
  save('world.json', world);
  save('owned.json', [...owned]);
  console.log(&#96;  done: &#36;{verb} &#36;{name}&#96;);
}</code></pre>
<p>The first argument is <code>plan</code> or <code>apply</code>; the optional second one names an item you want to <em>break</em> to fake an incident. First run with <code>api</code> failing, then run twice more.</p>
<pre><code class="language-bash">node reconcile.mjs apply api
node reconcile.mjs apply
node reconcile.mjs apply</code></pre>
<div class="out">$ node reconcile.mjs apply api
MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
  plan: create web
  plan: create api
  plan: create redis
  done: create web
  FAILED: create api
[exit 1]

$ node reconcile.mjs apply
MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
  plan: create api
  plan: create redis
  done: create api
  done: create redis
[exit 0]

$ node reconcile.mjs apply
MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
  no changes
[exit 0]</div>
<p>(The first line of the output is Vietnamese for "SIMULATION, not real Terraform — rules follow the plan documentation".) This is why people love the declarative style. Run one stopped after creating <code>web</code>. For run two you did <em>not</em> edit anything or remember where it stopped: the tool saw <code>web</code> existed and created only the rest. Run three: <code>no changes</code>.</p>
<p>Now play the hand editor. Open <code>world.json</code>, change the <code>web</code> image to <code>labflow-web:0.9.0</code> and add an entry <code>"debug-shell": { "image": "alpine" }</code>. Then run <code>node reconcile.mjs apply</code>:</p>
<div class="out">$ node reconcile.mjs apply
MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
  not managed: debug-shell
  plan: update web
  done: update web
[exit 0]</div>
<p><code>web</code> is pulled back to the goal. <code>debug-shell</code> is only reported as "not managed" and left alone. Finally, remove the <code>redis</code> entry from <code>desired.json</code> (and the trailing comma) and apply:</p>
<div class="out">$ node reconcile.mjs apply
MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
  not managed: debug-shell
  plan: delete redis
  done: delete redis
[exit 0]</div>
<p><code>redis</code> is deleted because it is in the notebook but no longer in the goal. The four cases below describe a tool <strong>with a record</strong>, such as Terraform (and this simulation). Do not carry them over as they are to Ansible or Compose:</p>
<table>
<thead><tr><th>In the goal?</th><th>Exists for real?</th><th>In the notebook?</th><th>What the tool does</th></tr></thead>
<tbody>
<tr><td>Yes</td><td>No</td><td>—</td><td>Create</td></tr>
<tr><td>Yes</td><td>Yes, but different</td><td>Yes</td><td>Update to match</td></tr>
<tr><td>No</td><td>Yes</td><td>Yes</td><td>Delete</td></tr>
<tr><td>No</td><td>Yes</td><td>No</td><td>Leave it (it does not know what that is)</td></tr>
</tbody>
</table>
<p><strong>What the simulation keeps and drops.</strong> Kept: compare goal with reality and list create/update/delete, delete only what it manages, write the notebook after each action. Dropped: real API calls, dependencies between items, parallelism, locking when two people run at once, and <code>import</code> (taking over something that already exists). On that last point: if an item with the same name already exists, this simulation is more lenient than real Terraform, which does not adopt a resource it was never told is its own.</p>

<h3>Real Terraform: stop halfway, then run again</h3>
<p>Lesson 0.8 taught you to read plan symbols. Now look at Terraform through convergence. <code>terraform_data</code> is a built-in resource that creates nothing in any cloud and only records into state. Create a <code>tf</code> folder next to <code>sim</code>, then save <code>main.tf</code> into it:</p>
<pre><code class="language-bash">mkdir -p ../tf &amp;&amp; cd ../tf</code></pre>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "services" {
  type = map(string)
  default = {
    web = "labflow-web:1.0.0"
    api = "labflow-api:1.0.0"
  }
}

# Written FIRST in the file, but created LAST: it refers to a service.
resource "terraform_data" "dns_record" {
  input = {
    name   = "labflow.example.com"
    target = terraform_data.service["web"].id
  }
}

resource "terraform_data" "service" {
  for_each = var.services
  input    = each.value

  # Practice only: "api" cannot start until the file api-ready.flag exists.
  provisioner "local-exec" {
    command = "test &#92;"$NAME&#92;" != api || test -f api-ready.flag"
    environment = {
      NAME = each.key
    }
  }
}</code></pre>
<p>The file is written in HCL, Terraform's language, which chapter 2 teaches properly. For now you only need to be able to read each piece of syntax:</p>
<table>
<thead><tr><th>Syntax</th><th>Meaning in this file</th></tr></thead>
<tbody>
<tr><td><code>terraform { required_version }</code></td><td>Demands Terraform 1.5.0 or newer.</td></tr>
<tr><td><code>variable "services"</code></td><td>Declares an input variable named <code>services</code>; <code>default</code> is the value used when you pass nothing. Read it back as <code>var.services</code>.</td></tr>
<tr><td><code>map(string)</code></td><td>The variable's type: a lookup table "name → string", here service name → image.</td></tr>
<tr><td><code>resource "terraform_data" "service"</code></td><td>One thing that must exist. The first word is the <em>type</em>, the second is the <em>name</em> you choose to refer to it in code.</td></tr>
<tr><td><code>for_each = var.services</code></td><td>Each element of the map creates its own instance: <code>terraform_data.service["web"]</code> and <code>terraform_data.service["api"]</code>.</td></tr>
<tr><td><code>each.key</code>, <code>each.value</code></td><td>The name and value of the current element. For the <code>web</code> instance: <code>web</code> and <code>labflow-web:1.0.0</code>.</td></tr>
<tr><td><code>input</code></td><td>The value <code>terraform_data</code> stores in state. The <code>output</code> line in a plan is a copy of it.</td></tr>
<tr><td><code>terraform_data.service["web"].id</code></td><td>Takes the <code>id</code> (identifier) of the <code>web</code> instance. Using it makes <code>dns_record</code> depend on <code>service</code>.</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">web = "labflow-web:1.0.0"</div><div class="lz-nsub">for_each creates <code>service["web"]</code>, whose <code>input</code> is <code>labflow-web:1.0.0</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">api = "labflow-api:1.0.0"</div><div class="lz-nsub">for_each creates <code>service["api"]</code>, whose <code>input</code> is <code>labflow-api:1.0.0</code>.</div></div></div>
</div>
<p>The <code>provisioner "local-exec"</code> block (runs a shell command on your computer when the resource is created) is here only to make <code>api</code> fail <em>on purpose</em> until the file <code>api-ready.flag</code> exists. Treat the flag file as "the <code>api</code> image has been pushed to the registry (the image store)". The Terraform documentation advises using provisioners only when there is no other way.</p>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve
terraform state list</code></pre>
<div class="out">Plan: 3 to add, 0 to change, 0 to destroy.
…
terraform_data.service["web"]: Creation complete after 0s [id=1b5e9cc5-4453-0450-0874-f4dc9db9f654]
terraform_data.dns_record: Creating...
terraform_data.dns_record: Creation complete after 0s [id=57dfee6d-a4e4-309e-2b80-dd4004aaa3a7]

Error: local-exec provisioner error

  with terraform_data.service["api"],
  on main.tf line 26, in resource "terraform_data" "service":
  26:   provisioner "local-exec" {

Error running command 'test "$NAME" != api || test -f api-ready.flag': exit
status 1. Output: 
[exit 1]

$ terraform state list
terraform_data.dns_record
terraform_data.service["api"]
terraform_data.service["web"]
[exit 0]</div>
<p>Part succeeded, part failed, and Terraform <strong>does not roll back</strong>. <code>web</code> and <code>dns_record</code> are kept. <code>api</code> is still in state but marked <strong>tainted</strong> (suspect, must be redone) because its creation-time provisioner failed. Lines from parallel work may appear in another order on your machine; this is one run.</p>
<p>Pretend the image reached the registry, then run the <em>same command</em>:</p>
<pre><code class="language-bash">touch api-ready.flag
terraform apply -auto-approve
terraform plan -detailed-exitcode
echo $?</code></pre>
<div class="out">  # terraform_data.service["api"] is tainted, so must be replaced
-/+ resource "terraform_data" "service" {
      ~ id     = "9bcfbd5b-bd92-956b-733e-06dd47f45c46" -&gt; (known after apply)
      ~ output = "labflow-api:1.0.0" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.
…
Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
[exit 0]

$ terraform plan -detailed-exitcode
terraform_data.service["web"]: Refreshing state... [id=1b5e9cc5-4453-0450-0874-f4dc9db9f654]
terraform_data.service["api"]: Refreshing state... [id=8b9a8314-3cbe-5cc0-76d5-9682c531e32a]
terraform_data.dns_record: Refreshing state... [id=57dfee6d-a4e4-309e-2b80-dd4004aaa3a7]

No changes. Your infrastructure matches the configuration.
…
[exit 0]</div>
<p>Only <code>api</code> is replaced (<code>-/+</code>: destroy, then create). The other two are untouched. The next plan answers <code>No changes</code>. The <code>-detailed-exitcode</code> option turns the exit code into a machine-readable signal: <strong>0</strong> nothing to change, <strong>2</strong> changes present, <strong>1</strong> error.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">apply 1</span><span class="lz-t">Breaks at api</span><span class="lz-d">web and dns_record done; api marked tainted.</span></div>
<div class="lz-step"><span class="lz-k">fix the cause</span><span class="lz-t">Create the flag file</span><span class="lz-d">No code edit, no state edit.</span></div>
<div class="lz-step"><span class="lz-k">apply 2</span><span class="lz-t">Redoes api only</span><span class="lz-d">1 added, 1 destroyed.</span></div>
<div class="lz-step"><span class="lz-k">plan</span><span class="lz-t">No changes</span><span class="lz-d">Converged, exit code 0.</span></div>
</div>
<p><strong><code>plan</code> compares three things, not two.</strong> In the output above, three <code>Refreshing state...</code> lines come before <code>No changes</code>. That is the <strong>refresh</strong> step (reading reality again). The three things involved are:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">state</span><span class="lz-t">What do I manage?</span><span class="lz-d">The record says which object id the address <code>service["web"]</code> stands for.</span></div>
<div class="lz-step"><span class="lz-k">refresh</span><span class="lz-t">What is it like now?</span><span class="lz-d">Terraform asks the provider (the plugin that talks to the vendor) about that very object.</span></div>
<div class="lz-step"><span class="lz-k">code</span><span class="lz-t">What do you want?</span><span class="lz-d">Compare the <code>.tf</code> files with what was just read.</span></div>
<div class="lz-step"><span class="lz-k">plan</span><span class="lz-t">The difference</span><span class="lz-d">A list of create, update, destroy; or <code>No changes</code>.</span></div>
</div>
<p>Take a real resource such as a DNS record. The code says address A, state also says A, but someone edited it in the console to B. Refresh reads B, the code says A, so the plan proposes changing B back to A. That is how <strong>drift</strong> shows up. If the object was deleted by hand, refresh does not find it and the plan proposes creating it again. On the other hand, refresh never asks about something that was never in state. <code>plan</code> itself changes no infrastructure and does not write the refreshed values into the state file.</p>
<div class="callout warn"><p><strong>The limit of this exercise:</strong> <code>terraform_data</code> lives only in state, so there is <em>nothing outside to read</em>. The <code>Refreshing state...</code> line still appears, but it cannot detect any drift. With real resources, refresh only sees the attributes the provider reads back.</p></div>

<h3>Change the goal, not the procedure</h3>
<p>To move <code>api</code> to 1.1.0 and add a <code>worker</code> (a background process), you change only the <em>description</em>. We use <code>-var</code> for speed; in a real project you edit the file and commit.</p>
<pre><code class="language-bash">terraform plan -detailed-exitcode -var 'services={web="labflow-web:1.0.0",api="labflow-api:1.1.0",worker="labflow-worker:1.0.0"}'</code></pre>
<div class="out">  # terraform_data.service["api"] will be updated in-place
  ~ resource "terraform_data" "service" {
        id     = "8b9a8314-3cbe-5cc0-76d5-9682c531e32a"
      ~ input  = "labflow-api:1.0.0" -&gt; "labflow-api:1.1.0"
      ~ output = "labflow-api:1.0.0" -&gt; (known after apply)
    }

  # terraform_data.service["worker"] will be created
  + resource "terraform_data" "service" {
      + id     = (known after apply)
      + input  = "labflow-worker:1.0.0"
      + output = (known after apply)
    }

Plan: 1 to add, 1 to change, 0 to destroy.
[exit 2]</div>
<p>You never wrote "create worker" or "update api". Terraform inferred it: one addition (<code>+</code>), one in-place update (<code>~</code>), and <code>web</code> is already right so it is absent. Also note: on an in-place update the creation-time provisioner does <em>not</em> run again.</p>
<p>Now drop <code>api</code> from the description:</p>
<pre><code class="language-bash">terraform plan -var 'services={web="labflow-web:1.0.0"}'</code></pre>
<div class="out">  # terraform_data.service["api"] will be destroyed
  # (because key ["api"] is not in for_each map)
  - resource "terraform_data" "service" {
      - id     = "8b9a8314-3cbe-5cc0-76d5-9682c531e32a" -&gt; null
      - input  = "labflow-api:1.0.0" -&gt; null
      - output = "labflow-api:1.0.0" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
[exit 0]</div>
<p>Removing a line of description means <strong>destroying a real resource</strong>. In a bash script, removing a command only means "do not do that next time". This difference is both the power and the danger: what if the line removed by mistake is the database? So read the plan before applying; chapter 3 adds <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">prevent_destroy</a>.</p>
<p>And ordering? Look at <code>main.tf</code> again: <code>dns_record</code> is written <em>first</em> but created <em>after</em> <code>web</code>. In Terraform's declarative language, the order of blocks in the file does not decide execution order; references do. <code>terraform graph</code> prints that graph:</p>
<pre><code class="language-bash">terraform graph</code></pre>
<div class="out">digraph {
…
		"[root] terraform_data.dns_record (expand)" [label = "terraform_data.dns_record", shape = "box"]
		"[root] terraform_data.service (expand)" [label = "terraform_data.service", shape = "box"]
		"[root] var.services" [label = "var.services", shape = "note"]
…
		"[root] terraform_data.dns_record (expand)" -&gt; "[root] terraform_data.service (expand)"
…
		"[root] terraform_data.service (expand)" -&gt; "[root] var.services"</div>
<p>Read the arrow <code>A -&gt; B</code> as "A depends on B". <code>dns_record</code> points at <code>service</code>, so <code>service</code> goes first. The graph is drawn per <code>resource</code> block, not per <code>web</code> or <code>api</code> instance. This is the output of 1.5.7; since Terraform 1.7 you need <code>terraform graph -type=plan</code> to see <code>var.services</code> and the <code>[root]</code> names. Lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3</a> digs into this graph.</p>

<h3>A declarative tool can still be non-idempotent</h3>
<p>Create a <code>tf-time</code> folder next to <code>tf</code>, then save into it a three-line <code>main.tf</code> that records the "deploy time" in a resource:</p>
<pre><code class="language-bash">mkdir -p ../tf-time &amp;&amp; cd ../tf-time</code></pre>
<pre><code class="language-text">resource "terraform_data" "release" {
  input = "deployed at &#36;{timestamp()}"
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve
terraform plan -detailed-exitcode</code></pre>
<div class="out">$ terraform plan -detailed-exitcode
…
  # terraform_data.release will be updated in-place
  ~ resource "terraform_data" "release" {
        id     = "c91cca1c-a532-3fee-fb61-24c2576adc0d"
      ~ input  = "deployed at 2026-12-08T08:57:58Z" -&gt; (known after apply)
      ~ output = "deployed at 2026-12-08T08:57:58Z" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
[exit 2]</div>
<p><code>timestamp()</code> returns the current time, so the goal differs on every plan. A moving goal never converges: the plan always reports a change, reviewers get used to it and ignore it, and one day they ignore a real change too.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the plan always says "1 to change" and nobody cares.</strong> A clean plan must be the normal case. Avoid it: keep values that differ per run (time, regenerated random numbers) out of the description; after every apply, plan once more and demand <code>No changes</code>.</p></div>
<p>The opposite trap exists too: a goal that is too vague. If you write the image <code>labflow-api:latest</code>, the text in the file stays the same even when the image behind it changed, so a tool comparing text may see "nothing to do". A goal must point at exactly <em>one</em> thing. For a container image, only the <strong>digest</strong> (a hash of the content, written as <code>image@sha256:…</code>) is immutable. A tag is just a label and can be pushed over, even <code>1.0.0</code>. A version tag or a commit SHA tag can be trusted only when your team or the registry forbids overwriting.</p>

<h3>The same idea in Ansible and Docker Compose</h3>
<p><strong>Ansible</strong> is like a housekeeper visiting each house with a to-do list and skipping what is already done. The two tasks below aim at the same job, but one piles up lines on every run:</p>
<pre><code class="language-yaml">- name: Log limit for the app
  hosts: lab
  become: true
  tasks:
    # Imperative: appends one more line on every run
    - name: Append with a shell command
      ansible.builtin.shell: echo "LOG_MAX_SIZE=10m" &gt;&gt; /opt/labflow/app.env

    # Declarative: describes the line that must be there
    - name: Keep the LOG_MAX_SIZE line at the wanted value
      ansible.builtin.lineinfile:
        path: /opt/labflow/app.env
        regexp: "^LOG_MAX_SIZE="
        line: LOG_MAX_SIZE=10m
        create: true</code></pre>
<p>A <code>shell</code> task only hands your command to a shell; Ansible does not know what "done" looks like. The <code>lineinfile</code> task describes the line that must exist: add if missing, replace if different. Per the documentation, if several lines match <code>regexp</code>, only the <em>last</em> match is replaced. The file parses with a YAML reader:</p>
<div class="out">playbook.yml: 1 play, keys: name, hosts, become, tasks; tasks: 2
compose.yaml: keys: services; services: web, cache</div>
<p>Ansible <strong>has no state record</strong>. If you delete the <code>lineinfile</code> task from the playbook and run again, the <code>LOG_MAX_SIZE</code> line is still on the machine; the same goes for an installed package. To remove it you must declare that with <code>state: absent</code> ("this must not exist"). For example, the file <code>playbook-absent.yml</code>:</p>
<pre><code class="language-yaml">- name: Remove the log limit
  hosts: lab
  become: true
  tasks:
    - name: Make sure no LOG_MAX_SIZE line is left
      ansible.builtin.lineinfile:
        path: /opt/labflow/app.env
        regexp: "^LOG_MAX_SIZE="
        state: absent</code></pre>
<p>To run it yourself you need Ansible on your computer and a test VM you can log into over SSH. The <code>lab</code> group in the line <code>hosts: lab</code> is defined in an <strong>inventory</strong> file (the list of machines). Save this <code>inventory.ini</code> next to <code>playbook.yml</code> (the file above), replacing the address and login name with those of your VM:</p>
<pre><code class="language-text"># Replace with the address and login user of YOUR test VM
[lab]
192.168.56.10 ansible_user=ubuntu</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># test the connection, then create the folder on the VM</span>
ansible lab -i inventory.ini -m ansible.builtin.ping
ansible lab -i inventory.ini -b -m ansible.builtin.file -a "path=/opt/labflow state=directory"
<span class="tok-comment"># run the playbook twice</span>
ansible-playbook -i inventory.ini playbook.yml
ansible-playbook -i inventory.ini playbook.yml</code></pre>
<p><code>-i</code> points at the inventory file, <code>-b</code> runs with sudo. If sudo on the VM asks for a password, add <code>-K</code> to the commands that use sudo (the folder command and <code>ansible-playbook</code>).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible) — on your machine you should see:</strong> after the two runs above, the <code>shell</code> task reports <code>changed</code> every time and the file grows by one line; the <code>lineinfile</code> task reports <code>ok</code> on the second run. Done when: with the <code>shell</code> task removed, the second run shows <code>changed=0</code>. Studied in depth in lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3 — Idempotency</a>.</p></div>
<p><strong>Docker Compose</strong>, which you already use, is declarative too. Try it in an empty folder on your own computer, not on a running VPS:</p>
<pre><code class="language-yaml">services:
  web:
    image: nginx:1.27-alpine
    restart: unless-stopped
  cache:
    image: redis:7-alpine
    restart: unless-stopped</code></pre>
<pre><code class="language-bash">docker compose up -d
docker compose up -d
<span class="tok-comment"># remove the cache service from compose.yaml, then run:</span>
docker compose up -d
docker ps -a
docker compose up -d --remove-orphans
docker compose down</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine may not use Docker) — on your machine you should see:</strong> according to the <code>docker compose up</code> documentation, a container is recreated only when the service configuration or image changed, so the second command replaces nothing. After removing <code>cache</code> from the file, its old container becomes an <strong>orphan</strong> and stays until you add <code>--remove-orphans</code>. Done when: before that flag <code>docker ps -a</code> still lists the <code>cache</code> container, and after it the container is gone.</p></div>

<h3>Compared with the cuongthai.com deploy script</h3>
<p>cuongthai.com runs Docker Compose on one VPS. <code>deploy-nha.sh</code> follows a sequence: build images on a home machine, push to a registry, the VPS pulls and swaps containers, then a smoke test (calls the main routes). It is <strong>imperative</strong> for orchestration, on top of a <strong>declarative</strong> file (Compose) for running containers. That mix is normal: "build, then push, then swap" really is an ordered sequence of steps.</p>
<table>
<thead><tr><th>What really happened</th><th>Seen through "desired state"</th><th>Lesson:</th></tr></thead>
<tbody>
<tr><td>2026-09-23: the script pushed <code>HEAD</code> at push time instead of the deployed commit, and 26 undeployed commits reached GitHub</td><td>The goal was not pinned; it moved while the script ran</td><td>Pin the commit hash (SHA) at the start and use that SHA in every step</td></tr>
<tr><td>2026-07-02: production ran a half-built image and <code>/api/v1/gifs</code> returned 404</td><td>"The steps ran" does not prove "the result is right"</td><td>Check the result: a smoke test blocks 404 routes</td></tr>
<tr><td><code>deploy-nha.sh</code> had never deployed an nginx change</td><td>The bind-mounted file is outside the image, and no step handled it</td><td>What is in neither the description nor a step does not travel by itself</td></tr>
<tr><td>2026-07-03: two deploy processes raced and the feed returned 500 errors</td><td>Two processes moved the system at once, with nothing keeping the order</td><td>One deploy path, fixed order. Terraform uses state locking (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>)</td></tr>
</tbody>
</table>
<p><strong>When is a script still enough?</strong> One VPS, one operator, and the job is a one-off chain of actions (build, push, run a migration — a database structure change, smoke test): a clear script is a good choice. A declarative tool pays off for things that <em>persist</em> and must stay right: DNS records, an R2 bucket, firewall rules, packages and services on a machine; especially when you must rebuild, add a second environment, or a second person edits.</p>
<div class="note-ct"><p>Sort your LabFlow project into two columns: "this is an action" (run a migration, announce a deploy) and "this must always be so" (DNS record, image bucket, open ports). The second column is the candidate for IaC.</p></div>

<h3>What if… and the attacker's angle</h3>
<ul>
<li><strong>What if someone edits by hand and the tool runs again?</strong> If the tool can read and manages that field, it proposes to revert the hand edit. A firefighting edit that never reaches the code can bring the incident back at the next apply.</li>
<li><strong>What if the tool cannot read reality?</strong> It sees no drift. <code>terraform_data</code> reads nothing from the outside world; lesson 0.9 showed a plan reporting no changes while files were gone.</li>
<li><strong>What if the step cannot be undone, like sending an email?</strong> Do not force it into "state". It is an action; prevent duplicates with a record or an idempotency key (an identifier that recognises a repeated request).</li>
</ul>
<div class="callout danger"><p><strong>Attacker's angle:</strong> someone who gets into a server may leave a back door, such as a strange SSH key or container. A declarative tool does <em>not</em> hunt for it: like <code>debug-shell</code> in the simulation, what is not managed is left alone. To say "only these keys may exist" you must declare that intent (for example the <code>ansible.posix.authorized_key</code> module has an <code>exclusive</code> option — misuse it and you lock yourself out). The other direction: whoever can change the repository gets their change <em>obediently</em> applied. Defence: protect the main branch, require review, and separately check what is outside the tool's reach.</p></div>

<h3>How it is done at a company</h3>
<p>In your first week on an outsourcing project you often inherit a Terraform or Ansible repository someone else wrote. The first job is not to apply but to ask: <em>does this code still match reality?</em></p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Check that code matches reality</div><div class="lz-nsub">Run <code>terraform plan</code>, do not apply yet, and read every difference.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Edit the description on a branch</div><div class="lz-nsub">No hand edits in the console (the provider's web admin page): they create drift.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pull request with the plan attached</div><div class="lz-nsub">The reviewer reads the add, change and destroy counts. Any <code>destroy</code> must be explained.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Apply from CI with approval</div><div class="lz-nsub">CI (an automation server that runs when code changes), not a personal laptop.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Prove convergence</div><div class="lz-nsub">Clean plan after apply; check the real service too. Scheduled plans catch drift.</div></div></div>
</div>
<p><strong>How to read step 0.</strong> It needs <code>terraform init</code> first, and you must be sure you are pointing at the right state, environment and variable files. <code>No changes</code> means the things Terraform manages and can read match the code; it says nothing about hand-made things outside state. If there is a difference, do not jump to conclusions: someone may have edited by hand, or code may have been merged but never applied. Find out which before moving to step 1.</p>
<p>With Ansible, step 0 is a dry run in <strong>check mode</strong> (reports what would change without changing it), with <code>--diff</code> to see the differing content:</p>
<pre><code class="language-bash">ansible-playbook -i inventory.ini playbook.yml --check --diff</code></pre>
<div class="callout warn"><p>In check mode, <code>shell</code> and <code>command</code> tasks are <strong>skipped</strong> by default (except in a few cases, such as when <code>creates</code>/<code>removes</code> is declared), because Ansible cannot guess what the command would do. A "nothing changes" result therefore proves nothing about those tasks: read the <code>skipping</code> lines and the <code>skipped</code> count at the end.</p></div>
<p>After applying, the bar for a playbook at step 4 is a second run with <code>changed=0</code>. The client may choose Jenkins, GitLab or Azure DevOps; the steps stay.</p>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "How does declarative differ from imperative?"</strong><br>
Sample answer: "Imperative writes the steps; declarative writes the end state, and the tool compares it with reality and plans the steps. A bash script versus Terraform."<br>
Follow-up: "Why does that help when an apply stops halfway?" — the next run recomputes the gap from reality, so it need not know where it stopped.<br>
Common mistake: "declarative has no order". It has one, inferred from dependencies.</p>
<p><strong>2. (Intern → 1 year) "What is idempotency? Give a non-idempotent command and fix it."</strong><br>
Sample answer: "Many runs give the same final state. <code>echo X &gt;&gt; file</code> is not idempotent; fix it by ensuring the file has exactly that line, or use <code>lineinfile</code>."<br>
Follow-up: "Why can an <code>if</code> check still be wrong?" — if it checks only existence, a wrong value passes.<br>
Common mistake: thinking idempotent means "no error on the second run".</p>
<p><strong>3. (1–2 years) "A Terraform apply failed halfway. What do you do?"</strong><br>
Sample answer: "Read the error, see what state records, fix the cause, plan and read it carefully before applying again. Terraform does not roll back."<br>
Follow-up: "Why is a resource proposed for replacement?" — it was marked tainted because creation did not complete.<br>
Common mistake: deleting the state file to "start over" — Terraform forgets what it created and may create duplicates.</p>
<p><strong>4. (3+ years) "When would you NOT go declarative?"</strong><br>
Sample answer: "When the job is a one-off action or needs a strict business order: data migrations, failover drills. I write a procedure with checks at each step and a way back."<br>
Follow-up: "Why not put the migration in a provisioner?" — the plan cannot describe what it will do, and by default a provisioner runs only when the resource is created.<br>
Common mistake: assuming declarative is always better.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>sh/</code>, run <code>rm -rf server</code>, then run <code>setup-naive.sh</code> twice. Write down where the machine was left.</li>
<li>Add a line <code>ensure APP_PORT 3000</code> to <code>setup-converge.sh</code>, run twice, edit the value to <code>9999</code> by hand, run again.</li>
<li>With <code>reconcile.mjs</code>: delete <code>world.json</code> and <code>owned.json</code>, run <code>apply api</code> to fake a failure, then <code>apply</code> twice.</li>
<li>In <code>tf/</code> (keep the flag file), change <code>default</code> in <code>main.tf</code>: add <code>worker</code>. Plan, apply, then <code>terraform plan -detailed-exitcode; echo $?</code>.</li>
<li>Clean up: <code>terraform destroy -auto-approve</code> in both <code>tf/</code> and <code>tf-time/</code>.</li>
</ol><p><strong>Done when:</strong> step 2 prints <code>changed  APP_PORT</code>, then <code>ok       APP_PORT</code>, then <code>changed  APP_PORT</code> again after the hand edit; the last run of step 3 prints <code>no changes</code>; step 4 prints <code>0</code> after the apply.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Imperative</span><span class="v">Write the steps to perform, in order.</span></div>
<div class="kv"><span class="k">Declarative</span><span class="v">Write the result that must exist; the tool finds the steps.</span></div>
<div class="kv"><span class="k">Desired state</span><span class="v">A description of what the system should look like.</span></div>
<div class="kv"><span class="k">Convergence</span><span class="v">From any starting point, moving towards the same goal.</span></div>
<div class="kv"><span class="k">Idempotent</span><span class="v">Once or many times, the same final state.</span></div>
<div class="kv"><span class="k">Drift</span><span class="v">Reality differs from the description, often from hand edits.</span></div>
<div class="kv"><span class="k">State</span><span class="v">The record of which resources the tool manages.</span></div>
<div class="kv"><span class="k">Tainted</span><span class="v">A resource not fully created; the next plan proposes replacing it.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Imperative writes the route, declarative writes the destination; the tool computes the route from where you are.</li>
<li>Idempotent is not enough: a script that only checks "it exists" stays silent about a wrong value.</li>
<li>Convergence lets you run the very same command after a half-finished run.</li>
<li>To remove surplus things the tool must remember what it manages; things outside its record are left alone.</li>
<li>Values that change on every run destroy idempotency; the plan after an apply must be clean.</li>
<li>Scripts still suit chains of actions; long-lived things are what you should declare.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform Language</span><span class="lc-sub">The declarative HCL language: read the introduction on block order and dependencies.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">How plan compares code with reality; the -detailed-exitcode option.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Terraform State</span><span class="lc-sub">Why the tool needs a record of what it manages.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">The built-in resource used in this lesson.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/provisioners" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Terraform provisioners</span><span class="lc-sub">When provisioners run, what tainted means, why to avoid them.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/reference_appendices/glossary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Ansible Glossary</span><span class="lc-sub">Ansible’s definition of idempotency.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/lineinfile_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">✏️</span>
  <span class="lc-body"><span class="lc-title">ansible.builtin.lineinfile</span><span class="lc-sub">The path, regexp and line parameters and how matches are replaced.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/cli/docker/compose/up/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">docker compose up</span><span class="lc-sub">When containers are recreated; the --remove-orphans flag.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Khai báo, mệnh lệnh và trạng thái mong muốn</span>
<h2>Công cụ khai báo nhận một cái đích, tự so với hiện tại, rồi chỉ làm phần còn thiếu</h2>
<p class="lead">Vì sao một script deploy chạy lần đầu ngon lành, chạy lần hai lại hỏng? Bài này cho bạn thấy sự khác nhau giữa "liệt kê các bước" và "mô tả kết quả", bằng script bash, một mô phỏng nhỏ và Terraform chạy thật trên máy bạn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-1-vi-sao">Cloud AWS 11.1 — Vì sao bấm tay không mở rộng được</a>: hạ tầng viết thành mã thì dựng lại giống nhau, có plan để xem trước, có lịch sử trong Git. Bài này không đo lại chuyện đó. Ta mổ xẻ <em>cơ chế bên trong</em>: công cụ làm sao biết phải làm gì, chạy lại thì sao, và khi nó đứt giữa chừng thì sao.</p></div>
<p><strong>Cần chuẩn bị:</strong> bash (macOS, Linux, hoặc WSL trên Windows; đừng dùng Git Bash, vì ở đó Terraform chạy lệnh <code>local-exec</code> bằng <code>cmd</code>), Node 22 trở lên, và Terraform đã cài ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1 — Dựng lab</a>. Không cần tài khoản cloud nào.</p>

<h3>Gọi món, hay đứng trong bếp đọc từng thao tác</h3>
<p>Vào quán, bạn nói "một tô phở bò, ít hành". Bạn mô tả <em>kết quả</em>. Đầu bếp tự biết nồi nước đã sôi chưa, bánh đã trụng chưa, và chỉ làm phần còn thiếu. Giờ thử cách khác: bạn đứng trong bếp đọc "bật bếp, đổ nước, thả bánh". Nếu bếp đã bật sẵn, câu "bật bếp" có thể thành vặn tắt nó. Các bước chỉ đúng khi bạn đoán đúng tình trạng ban đầu.</p>
<p>Hai cách đó trong nghề có tên:</p>
<ul>
<li><strong>Imperative</strong> (mệnh lệnh): bạn viết <em>các bước</em> phải làm, theo thứ tự. Script bash là ví dụ quen nhất.</li>
<li><strong>Declarative</strong> (khai báo): bạn viết <em>kết quả</em> phải có. Công cụ tự tìm các bước.</li>
<li><strong>Desired state</strong> (trạng thái mong muốn): chính là cái kết quả được viết ra đó. Giống tấm ảnh món ăn mẫu dán trên tường bếp.</li>
<li><strong>Current state</strong> (trạng thái hiện tại): thứ đang thật sự tồn tại ngay lúc này.</li>
</ul>
<table>
<thead><tr><th>Câu hỏi</th><th>Mệnh lệnh</th><th>Khai báo</th></tr></thead>
<tbody>
<tr><td>Bạn viết gì?</td><td>"Tạo thư mục, ghi dòng này, khởi động dịch vụ"</td><td>"Thư mục này tồn tại, tệp có dòng này, dịch vụ đang chạy"</td></tr>
<tr><td>Ai xét tình trạng ban đầu?</td><td>Bạn, bằng các câu <code>if</code> tự viết</td><td>Công cụ, mỗi lần chạy</td></tr>
<tr><td>Máy đã đúng một nửa</td><td>Dễ lỗi hoặc làm trùng</td><td>Chỉ làm nửa còn lại</td></tr>
<tr><td>Đọc tệp thì biết gì?</td><td>Đã định làm những việc gì</td><td>Hệ thống phải trông ra sao</td></tr>
</tbody>
</table>

<h3>Mô tả kết quả thay vì các bước: vòng so sánh</h3>
<p>Ý chung của công cụ khai báo là một vòng bốn việc. Hãy nhớ hình này, vì Terraform, Ansible, Docker Compose và Kubernetes đều là biến thể của nó. Chúng giống nhau ở chỗ "thiếu thì tạo, khác thì sửa", nhưng <strong>không giống nhau</strong> ở chỗ xử lý thứ thừa.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đọc đích</span><span class="lz-d">Đọc tệp mô tả trạng thái mong muốn.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Xem hiện tại</span><span class="lz-d">Hỏi hệ thống thật (và sổ ghi của công cụ, nếu có) xem đang có gì.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Tính phần lệch</span><span class="lz-d">Thiếu thì tạo, khác thì sửa; thừa thì có xoá hay không là tuỳ công cụ. Đây là bản plan (bảng dự toán trước khi sửa nhà).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Làm đúng phần lệch</span><span class="lz-d">Apply (thợ bắt đầu làm). Không có gì lệch thì không làm gì.</span></div>
</div>
<p>"Thừa" ở đây là thứ bạn từng tạo, nay đã bỏ khỏi mô tả:</p>
<table>
<thead><tr><th>Công cụ</th><th>Bạn bỏ nó khỏi tệp, rồi chạy lại</th><th>Muốn gỡ thì</th></tr></thead>
<tbody>
<tr><td>Terraform / OpenTofu</td><td>Plan đề xuất xoá, vì nó còn trong sổ state</td><td>Apply bản plan đó</td></tr>
<tr><td>Ansible</td><td>Không có sổ state: dòng hay gói đã tạo vẫn còn trên máy</td><td>Khai báo <code>state: absent</code></td></tr>
<tr><td>Docker Compose</td><td>Container của dịch vụ đã bỏ thành mồ côi và vẫn còn</td><td>Thêm <code>--remove-orphans</code></td></tr>
<tr><td>Kubernetes (<code>kubectl apply</code>)</td><td>Đối tượng vẫn còn trong cụm</td><td>Xoá tường minh (<code>kubectl delete</code>) hoặc cấu hình prune (dọn thứ thừa)</td></tr>
</tbody>
</table>
<p>Từ khoá của cả bài là <strong>convergence</strong> (hội tụ): xuất phát từ tình trạng nào thì sau khi chạy, hệ thống cũng tiến về cùng một đích. Máy trống, máy dựng dở, máy bị ai sửa tay: cùng một tệp, cùng một lệnh.</p>
<p>"Khai báo" và "mệnh lệnh" không phải hai hộp tách hẳn. Công cụ nằm trên một dải:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Gõ lệnh tay qua SSH</span><span class="lz-v">Mệnh lệnh thuần. Các bước nằm trong đầu người gõ.</span></div>
<div class="lz-layer"><span class="lz-k">Script bash</span><span class="lz-v">Mệnh lệnh, nhưng đã viết ra. Muốn chạy lại an toàn phải tự thêm kiểm tra.</span></div>
<div class="lz-layer"><span class="lz-k">Playbook Ansible</span><span class="lz-v">Các task chạy theo thứ tự bạn viết (mệnh lệnh), còn mỗi module thường mô tả trạng thái (khai báo).</span></div>
<div class="lz-layer"><span class="lz-k">Docker Compose</span><span class="lz-v">Tệp mô tả các dịch vụ phải chạy; <code>up</code> tạo hoặc tạo lại container cho khớp.</span></div>
<div class="lz-layer"><span class="lz-k">Terraform / OpenTofu</span><span class="lz-v">Khai báo, có sổ state ghi những gì mình quản, tự suy ra thứ tự từ tham chiếu.</span></div>
</div>

<h3>Chạy thử 1: script mệnh lệnh chạy hai lần</h3>
<p>Trước hết, mở terminal ở nơi bạn muốn để bài lab, tạo thư mục <code>iac-1-1/sh</code> và bước vào đó:</p>
<pre><code class="language-bash">mkdir -p iac-1-1/sh &amp;&amp; cd iac-1-1/sh</code></pre>
<p>Giờ lưu tệp <code>setup-naive.sh</code> dưới đây vào đúng thư mục này. "Server" ở đây chỉ là thư mục <code>server/</code> trên máy bạn, nên chạy thoải mái.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Mệnh lệnh: một danh sách bước. "Server" chỉ là một thư mục trên máy.
set -euo pipefail
mkdir -p server

echo "step 1: set the log limit"
echo "LOG_MAX_SIZE=10m" &gt;&gt;server/app.env

echo "step 2: create the releases folder"
mkdir server/releases

echo "step 3: record the version"
echo "1.0.0" &gt;server/releases/current
echo "done"</code></pre>
<pre><code class="language-bash">chmod +x setup-naive.sh
./setup-naive.sh
./setup-naive.sh
cat server/app.env</code></pre>
<div class="out">$ ./setup-naive.sh
step 1: set the log limit
step 2: create the releases folder
step 3: record the version
done
[exit 0]

$ ./setup-naive.sh
step 1: set the log limit
step 2: create the releases folder
mkdir: server/releases: File exists
[exit 1]

$ cat server/app.env
LOG_MAX_SIZE=10m
LOG_MAX_SIZE=10m
[exit 0]</div>
<p>Đọc kỹ ba điều. Một: lần hai <strong>dừng giữa chừng</strong> ở bước 2, vì <code>mkdir</code> không có <code>-p</code> báo lỗi khi thư mục đã có, và <code>set -e</code> cho script thoát ngay. Hai: bước 1 đã kịp chạy lại, nên <code>app.env</code> có <strong>hai dòng giống nhau</strong>. Ba: bước 3 không chạy. Máy giờ ở một tình trạng mà script chưa từng tính tới. (Output đo trên máy soạn macOS; trên Linux câu báo lỗi của <code>mkdir</code> viết khác một chút.)</p>
<p>Dòng <code>[exit 1]</code> do trình chạy demo in thêm để bạn thấy mã thoát (exit code — con số chương trình trả về, 0 là thành công). Trên máy bạn, gõ <code>echo $?</code> ngay sau lệnh để xem.</p>

<h3>Tính idempotent: chạy một lần hay mười lần cho cùng kết quả</h3>
<p><strong>Idempotent</strong> (chạy lại không đổi gì thêm): làm một lần hay nhiều lần, trạng thái cuối như nhau. Liên tưởng: nút gọi thang máy. Bấm một lần hay mười lần, vẫn chỉ một chiếc thang được gọi. Còn nút "thêm vào giỏ" bấm mười lần là mười món: không idempotent.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-16-1-dung-may">Linux &amp; Bash 16.1 — dựng VPS mới bằng script chạy lại không hỏng</a>, và ở phía HTTP là <a href="/courses/api-design/learn?lessonSlug=api-1-2-phuong-thuc">API Design 1.2 — safe, idempotent, PUT và PATCH</a>. Ý cốt lõi giống nhau: gửi lại không được gây thêm hậu quả. Bài này đi tiếp một bước: <em>chạy lại được</em> vẫn chưa chắc đã <em>đúng</em>.</p></div>
<p>Cách sửa phổ biến là cho mỗi bước tự kiểm trước khi làm (check-then-act). Tạo <code>setup-guard.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy hai lần vẫn an toàn: bước nào cũng kiểm rồi mới làm.
set -euo pipefail
mkdir -p server/releases
touch server/app.env

if grep -q '^LOG_MAX_SIZE=' server/app.env; then
  echo "ok       LOG_MAX_SIZE"
else
  echo "LOG_MAX_SIZE=10m" &gt;&gt;server/app.env
  echo "changed  LOG_MAX_SIZE"
fi</code></pre>
<pre><code class="language-bash">rm -rf server
chmod +x setup-guard.sh
./setup-guard.sh
./setup-guard.sh</code></pre>
<div class="out">$ ./setup-guard.sh
changed  LOG_MAX_SIZE
[exit 0]

$ ./setup-guard.sh
ok       LOG_MAX_SIZE
[exit 0]</div>
<p>Lần đầu <code>changed</code> (đã đổi), lần hai <code>ok</code> (không cần làm). Script này idempotent. Giờ giả làm một đồng nghiệp "sửa tạm" giá trị trên server rồi quên:</p>
<pre><code class="language-bash">echo "LOG_MAX_SIZE=500m" &gt; server/app.env
./setup-guard.sh
cat server/app.env</code></pre>
<div class="out">$ ./setup-guard.sh
ok       LOG_MAX_SIZE
[exit 0]

$ cat server/app.env
LOG_MAX_SIZE=500m
[exit 0]</div>
<p>Script báo <code>ok</code> trong khi giá trị đang là <code>500m</code>. Nó chỉ hỏi "có dòng này chưa", không hỏi "giá trị có đúng không". Chỗ lệch giữa điều bạn viết và thực tế gọi là <strong>drift</strong> (trôi lệch) — như có người lén sơn lại tường mà không báo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "script chạy lại không lỗi" nghĩa là server đúng.</strong> Không lỗi chỉ chứng minh script không vấp. Một câu kiểm kiểu "tệp tồn tại thì bỏ qua" làm script im lặng trước giá trị sai. Cách tránh: kiểm <em>giá trị</em> (hoặc tốt hơn: kiểm giá trị đang <em>có hiệu lực</em>), không chỉ kiểm sự tồn tại.</p></div>
<p>cuongthai.com từng gặp đúng loại chuyện "đã ghi mà không có hiệu lực": một tệp cấu hình SSH phụ tên <code>70-…</code> thua tệp <code>50-cloud-init</code>, vì <code>sshd</code> lấy giá trị đọc được đầu tiên. Tệp có đó, nội dung đúng, nhưng máy không làm theo. Trạng thái mong muốn thật sự là "sshd đang chạy với thiết lập X", kiểm bằng <code>sshd -T</code>.</p>

<h3>Hội tụ về trạng thái: so giá trị, rồi sửa đúng chỗ lệch</h3>
<p>Nâng script lên: so đúng giá trị, sai thì viết lại. Tạo <code>setup-converge.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# So GIÁ TRỊ, không chỉ xem có tồn tại hay không.
set -euo pipefail
mkdir -p server
touch server/app.env

ensure() {
  local key=$1 value=$2
  if [ "$(grep "^$key=" server/app.env || true)" = "$key=$value" ]; then
    echo "ok       $key"
    return
  fi
  { grep -v "^$key=" server/app.env || true; echo "$key=$value"; } &gt;server/app.env.tmp
  # ghi đè tại chỗ (cat), không mv: tệp giữ nguyên inode
  cat server/app.env.tmp &gt;server/app.env
  rm server/app.env.tmp
  echo "changed  $key"
}

ensure LOG_MAX_SIZE 10m</code></pre>
<p>Chạy hai lần, rồi tự tay thêm một dòng lạ và chạy lần ba. Server lúc này đang còn <code>500m</code> từ thí nghiệm trước:</p>
<pre><code class="language-bash">chmod +x setup-converge.sh
./setup-converge.sh
./setup-converge.sh
echo "DEBUG=1" &gt;&gt; server/app.env
./setup-converge.sh
cat server/app.env</code></pre>
<div class="out">$ ./setup-converge.sh
changed  LOG_MAX_SIZE
[exit 0]

$ ./setup-converge.sh
ok       LOG_MAX_SIZE
[exit 0]

$ ./setup-converge.sh
ok       LOG_MAX_SIZE
[exit 0]

$ cat server/app.env
LOG_MAX_SIZE=10m
DEBUG=1
[exit 0]</div>
<p>Giá trị <code>500m</code> đã được kéo về <code>10m</code>: đó là hội tụ. Nhưng <code>DEBUG=1</code> vẫn nằm đó và script báo <code>ok</code>. Script chỉ biết những khoá nó được kể tên. Nó không có cách nào biết dòng nào là thừa, và nếu mai bạn xoá <code>ensure LOG_MAX_SIZE 10m</code> khỏi script thì dòng đó vẫn ở lại trên server mãi mãi.</p>
<p>Một chi tiết nhỏ mà đắt: hàm <code>ensure</code> ghi đè bằng <code>cat</code> chứ không dùng <code>mv</code>. <code>mv</code> thay tệp cũ bằng tệp khác, mang <strong>inode</strong> (số hiệu tệp trong hệ tệp) khác, và container đang bind-mount (gắn thẳng tệp của máy vào) sẽ vẫn thấy tệp cũ — xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1</a>. Đổi lại, <code>cat</code> không nguyên tử: đứt đúng lúc đang ghi thì tệp có thể dở dang. Bạn thấy chưa: mỗi việc "đơn giản" trong script đều kéo theo một quyết định bạn phải tự nghĩ.</p>

<h3>Mô phỏng một bộ hội tụ trong bốn mươi dòng</h3>
<p>Muốn biết cái gì thừa để xoá, công cụ cần <em>nhớ nó đã tạo những gì</em>. Cuốn sổ đó trong Terraform gọi là <strong>state</strong> — như sổ đỏ ghi mảnh đất nào là của mình. Mô phỏng dưới đây dùng ba tệp JSON: <code>desired.json</code> (đích), <code>world.json</code> (đóng vai server thật), <code>owned.json</code> (sổ ghi). Từ thư mục <code>sh</code>, tạo thư mục <code>sim</code> nằm cạnh nó, bước vào, rồi lưu hai tệp dưới đây:</p>
<pre><code class="language-bash">mkdir -p ../sim &amp;&amp; cd ../sim</code></pre>
<pre><code class="language-json">{
  "web": { "image": "labflow-web:1.0.0" },
  "api": { "image": "labflow-api:1.0.0" },
  "redis": { "image": "redis:7" }
}</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG "trạng thái mong muốn": world.json đóng vai server,
// owned.json đóng vai cuốn sổ ghi những thứ công cụ đã tạo.
import fs from 'node:fs';

const load = (f, fallback) =&gt; (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : fallback);
const save = (f, v) =&gt; fs.writeFileSync(f, JSON.stringify(v, null, 2) + '&#92;n');

const desired = load('desired.json');
const world = load('world.json', {});
const owned = new Set(load('owned.json', []));
const [command = 'plan', failOn] = process.argv.slice(2);

// 1. so thứ muốn có với thứ đang có thật
const actions = [];
for (const [name, want] of Object.entries(desired)) {
  if (!(name in world)) actions.push(['create', name]);
  else if (world[name].image !== want.image) actions.push(['update', name]);
}
// 2. chỉ xoá thứ chính mình tạo mà nay không muốn nữa
for (const name of owned) if (!(name in desired) &amp;&amp; name in world) actions.push(['delete', name]);

console.log('MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan');
for (const name in world) if (!owned.has(name) &amp;&amp; !(name in desired)) console.log(&#96;  not managed: &#36;{name}&#96;);
if (actions.length === 0) console.log('  no changes');
for (const [verb, name] of actions) console.log(&#96;  plan: &#36;{verb} &#36;{name}&#96;);
if (command !== 'apply') process.exit(0);

// 3. làm, và ghi sổ sau MỖI việc
for (const [verb, name] of actions) {
  if (name === failOn) {
    console.log(&#96;  FAILED: &#36;{verb} &#36;{name}&#96;);
    process.exit(1);
  }
  if (verb === 'delete') {
    delete world[name];
    owned.delete(name);
  } else {
    world[name] = { ...desired[name] };
    owned.add(name);
  }
  save('world.json', world);
  save('owned.json', [...owned]);
  console.log(&#96;  done: &#36;{verb} &#36;{name}&#96;);
}</code></pre>
<p>Tham số đầu là <code>plan</code> hoặc <code>apply</code>; tham số thứ hai (nếu có) là tên mục bạn muốn <em>làm hỏng</em> để giả sự cố. Chạy: lần đầu cho <code>api</code> hỏng, rồi chạy lại hai lần.</p>
<pre><code class="language-bash">node reconcile.mjs apply api
node reconcile.mjs apply
node reconcile.mjs apply</code></pre>
<div class="out">$ node reconcile.mjs apply api
MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
  plan: create web
  plan: create api
  plan: create redis
  done: create web
  FAILED: create api
[exit 1]

$ node reconcile.mjs apply
MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
  plan: create api
  plan: create redis
  done: create api
  done: create redis
[exit 0]

$ node reconcile.mjs apply
MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
  no changes
[exit 0]</div>
<p>Đây là lý do người ta yêu cách khai báo. Lần một đứt sau khi tạo <code>web</code>. Lần hai bạn <em>không phải</em> sửa script, không phải nhớ "đang dở ở bước nào": công cụ tự thấy <code>web</code> đã có, chỉ tạo phần thiếu. Lần ba: <code>no changes</code>.</p>
<p>Giờ đóng vai người sửa tay. Mở <code>world.json</code>, đổi ảnh của <code>web</code> thành <code>labflow-web:0.9.0</code> và thêm một mục <code>"debug-shell": { "image": "alpine" }</code>. Rồi chạy <code>node reconcile.mjs apply</code>:</p>
<div class="out">$ node reconcile.mjs apply
MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
  not managed: debug-shell
  plan: update web
  done: update web
[exit 0]</div>
<p><code>web</code> bị kéo về đúng đích. <code>debug-shell</code> thì chỉ được báo "không quản" và để yên. Cuối cùng, xoá mục <code>redis</code> khỏi <code>desired.json</code> (nhớ bỏ cả dấu phẩy thừa) rồi apply:</p>
<div class="out">$ node reconcile.mjs apply
MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
  not managed: debug-shell
  plan: delete redis
  done: delete redis
[exit 0]</div>
<p><code>redis</code> bị xoá vì nó nằm trong sổ mà không còn trong đích. Bốn tình huống dưới đây là cách làm của công cụ <strong>có sổ</strong> như Terraform (và mô phỏng này). Đừng áp nguyên cho Ansible hay Compose:</p>
<table>
<thead><tr><th>Trong đích?</th><th>Có ngoài đời?</th><th>Có trong sổ?</th><th>Công cụ làm gì</th></tr></thead>
<tbody>
<tr><td>Có</td><td>Không</td><td>—</td><td>Tạo</td></tr>
<tr><td>Có</td><td>Có, nhưng khác</td><td>Có</td><td>Sửa cho khớp</td></tr>
<tr><td>Không</td><td>Có</td><td>Có</td><td>Xoá</td></tr>
<tr><td>Không</td><td>Có</td><td>Không</td><td>Để yên (không biết đó là gì)</td></tr>
</tbody>
</table>
<p><strong>Mô phỏng giữ gì, bỏ gì.</strong> Giữ: so đích với hiện tại rồi lập danh sách tạo/sửa/xoá, chỉ xoá thứ mình quản, ghi sổ sau mỗi việc. Bỏ: gọi API thật, phụ thuộc giữa các mục, chạy song song, khoá sổ khi hai người cùng chạy, và chuyện <code>import</code> (nhận quản một thứ có sẵn). Riêng điểm cuối: nếu một mục trùng tên đã có sẵn ngoài đời, mô phỏng này dễ dãi hơn Terraform thật, vốn không tự nhận một tài nguyên nó chưa được bảo là của mình.</p>

<h3>Chạy thật với Terraform: đứt giữa chừng rồi chạy lại</h3>
<p>Bài 0.8 đã cho bạn đọc các dấu trong plan. Giờ nhìn Terraform dưới góc hội tụ. <code>terraform_data</code> là tài nguyên có sẵn, không tạo gì trên cloud, chỉ ghi vào state. Tạo thư mục <code>tf</code> cạnh <code>sim</code>, rồi lưu tệp <code>main.tf</code> vào đó:</p>
<pre><code class="language-bash">mkdir -p ../tf &amp;&amp; cd ../tf</code></pre>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "services" {
  type = map(string)
  default = {
    web = "labflow-web:1.0.0"
    api = "labflow-api:1.0.0"
  }
}

# Viết ĐẦU tiên trong tệp, nhưng tạo SAU: vì nó trỏ tới một service.
resource "terraform_data" "dns_record" {
  input = {
    name   = "labflow.example.com"
    target = terraform_data.service["web"].id
  }
}

resource "terraform_data" "service" {
  for_each = var.services
  input    = each.value

  # Chỉ để tập: "api" không tạo được khi chưa có tệp api-ready.flag.
  provisioner "local-exec" {
    command = "test &#92;"$NAME&#92;" != api || test -f api-ready.flag"
    environment = {
      NAME = each.key
    }
  }
}</code></pre>
<p>Tệp này viết bằng HCL, ngôn ngữ của Terraform, Chương 2 mới dạy kỹ. Lúc này chỉ cần đọc được từng cú pháp:</p>
<table>
<thead><tr><th>Cú pháp</th><th>Nghĩa trong tệp này</th></tr></thead>
<tbody>
<tr><td><code>terraform { required_version }</code></td><td>Đòi Terraform từ 1.5.0 trở lên.</td></tr>
<tr><td><code>variable "services"</code></td><td>Khai một biến đầu vào tên <code>services</code>; <code>default</code> là giá trị dùng khi bạn không truyền gì. Đọc lại bằng <code>var.services</code>.</td></tr>
<tr><td><code>map(string)</code></td><td>Kiểu của biến: một bảng tra "tên → chuỗi", ở đây là tên dịch vụ → ảnh.</td></tr>
<tr><td><code>resource "terraform_data" "service"</code></td><td>Một thứ cần tồn tại. Từ đầu là <em>loại</em>, từ sau là <em>tên</em> bạn đặt để gọi nó trong mã.</td></tr>
<tr><td><code>for_each = var.services</code></td><td>Mỗi phần tử của map tạo ra một bản riêng: <code>terraform_data.service["web"]</code> và <code>terraform_data.service["api"]</code>.</td></tr>
<tr><td><code>each.key</code>, <code>each.value</code></td><td>Tên và giá trị của phần tử đang xét. Với bản <code>web</code>: <code>web</code> và <code>labflow-web:1.0.0</code>.</td></tr>
<tr><td><code>input</code></td><td>Giá trị mà <code>terraform_data</code> cất vào state. Dòng <code>output</code> trong plan là bản sao của nó.</td></tr>
<tr><td><code>terraform_data.service["web"].id</code></td><td>Lấy <code>id</code> (mã định danh) của bản <code>web</code>. Dùng nó nghĩa là <code>dns_record</code> phụ thuộc vào <code>service</code>.</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">web = "labflow-web:1.0.0"</div><div class="lz-nsub">for_each tạo <code>service["web"]</code>, có <code>input</code> là <code>labflow-web:1.0.0</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">api = "labflow-api:1.0.0"</div><div class="lz-nsub">for_each tạo <code>service["api"]</code>, có <code>input</code> là <code>labflow-api:1.0.0</code>.</div></div></div>
</div>
<p>Khối <code>provisioner "local-exec"</code> (chạy một lệnh shell trên máy bạn lúc tạo tài nguyên) ở đây chỉ để <em>cố ý</em> làm <code>api</code> hỏng cho tới khi có tệp <code>api-ready.flag</code>. Hãy coi tệp cờ là "ảnh <code>api</code> đã được đẩy lên registry (kho chứa ảnh)". Tài liệu Terraform khuyên chỉ dùng provisioner khi không còn cách khác.</p>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve
terraform state list</code></pre>
<div class="out">Plan: 3 to add, 0 to change, 0 to destroy.
…
terraform_data.service["web"]: Creation complete after 0s [id=1b5e9cc5-4453-0450-0874-f4dc9db9f654]
terraform_data.dns_record: Creating...
terraform_data.dns_record: Creation complete after 0s [id=57dfee6d-a4e4-309e-2b80-dd4004aaa3a7]

Error: local-exec provisioner error

  with terraform_data.service["api"],
  on main.tf line 26, in resource "terraform_data" "service":
  26:   provisioner "local-exec" {

Error running command 'test "$NAME" != api || test -f api-ready.flag': exit
status 1. Output: 
[exit 1]

$ terraform state list
terraform_data.dns_record
terraform_data.service["api"]
terraform_data.service["web"]
[exit 0]</div>
<p>Một phần đã xong, một phần hỏng, và Terraform <strong>không tự quay lui</strong> (rollback). <code>web</code> và <code>dns_record</code> được giữ lại. <code>api</code> vẫn có trong state, nhưng bị đánh dấu <strong>tainted</strong> (bị nghi hỏng, lần sau phải làm lại) vì provisioner lúc tạo đã thất bại. Thứ tự các dòng chạy song song có thể khác trên máy bạn; đây là một lần chạy.</p>
<p>Giả như ảnh đã lên registry, rồi chạy <em>đúng lệnh cũ</em>:</p>
<pre><code class="language-bash">touch api-ready.flag
terraform apply -auto-approve
terraform plan -detailed-exitcode
echo $?</code></pre>
<div class="out">  # terraform_data.service["api"] is tainted, so must be replaced
-/+ resource "terraform_data" "service" {
      ~ id     = "9bcfbd5b-bd92-956b-733e-06dd47f45c46" -&gt; (known after apply)
      ~ output = "labflow-api:1.0.0" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.
…
Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
[exit 0]

$ terraform plan -detailed-exitcode
terraform_data.service["web"]: Refreshing state... [id=1b5e9cc5-4453-0450-0874-f4dc9db9f654]
terraform_data.service["api"]: Refreshing state... [id=8b9a8314-3cbe-5cc0-76d5-9682c531e32a]
terraform_data.dns_record: Refreshing state... [id=57dfee6d-a4e4-309e-2b80-dd4004aaa3a7]

No changes. Your infrastructure matches the configuration.
…
[exit 0]</div>
<p>Chỉ <code>api</code> bị thay (<code>-/+</code>: xoá rồi tạo lại). Hai tài nguyên kia không bị đụng. Lần plan sau trả lời <code>No changes</code>. Tuỳ chọn <code>-detailed-exitcode</code> đổi mã thoát thành tín hiệu cho máy đọc: <strong>0</strong> là không có gì đổi, <strong>2</strong> là có thay đổi, <strong>1</strong> là lỗi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">apply lần 1</span><span class="lz-t">Đứt ở api</span><span class="lz-d">web, dns_record xong; api bị đánh dấu tainted.</span></div>
<div class="lz-step"><span class="lz-k">sửa nguyên nhân</span><span class="lz-t">Tạo tệp cờ</span><span class="lz-d">Không sửa mã, không sửa state.</span></div>
<div class="lz-step"><span class="lz-k">apply lần 2</span><span class="lz-t">Chỉ làm lại api</span><span class="lz-d">1 added, 1 destroyed.</span></div>
<div class="lz-step"><span class="lz-k">plan</span><span class="lz-t">No changes</span><span class="lz-d">Đã hội tụ, mã thoát 0.</span></div>
</div>
<p><strong><code>plan</code> so ba thứ, không phải hai.</strong> Trong output trên, trước câu <code>No changes</code> là ba dòng <code>Refreshing state...</code>. Đó là bước <strong>refresh</strong> (đọc lại thực tế). Ba thứ tham gia là:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">state</span><span class="lz-t">Đang quản cái gì?</span><span class="lz-d">Sổ cho biết địa chỉ <code>service["web"]</code> ứng với đối tượng có id nào.</span></div>
<div class="lz-step"><span class="lz-k">refresh</span><span class="lz-t">Nó giờ ra sao?</span><span class="lz-d">Terraform hỏi provider (phần bổ trợ nói chuyện với nhà cung cấp) về đúng đối tượng đó.</span></div>
<div class="lz-step"><span class="lz-k">mã</span><span class="lz-t">Bạn muốn gì?</span><span class="lz-d">So tệp <code>.tf</code> với kết quả vừa đọc.</span></div>
<div class="lz-step"><span class="lz-k">plan</span><span class="lz-t">Phần lệch</span><span class="lz-d">Danh sách tạo, sửa, xoá; hoặc <code>No changes</code>.</span></div>
</div>
<p>Ví dụ với một tài nguyên thật như bản ghi DNS. Mã ghi địa chỉ A, state cũng ghi A, nhưng ai đó đã sửa tay trên console thành B. Refresh đọc được B, so với mã là A, nên plan đề xuất sửa B về A. Đó là cách <strong>drift</strong> lộ ra. Nếu đối tượng đã bị xoá tay, refresh không tìm thấy nó và plan đề xuất tạo lại. Ngược lại, thứ chưa bao giờ nằm trong state thì refresh không hỏi tới. Bản thân <code>plan</code> không sửa hạ tầng, cũng không ghi kết quả refresh vào tệp state.</p>
<div class="callout warn"><p><strong>Giới hạn của bài tập này:</strong> <code>terraform_data</code> chỉ sống trong state, <em>không có gì bên ngoài để đọc</em>. Dòng <code>Refreshing state...</code> vẫn hiện ra, nhưng không thể phát hiện drift nào. Với tài nguyên thật, refresh chỉ thấy được những thuộc tính mà provider đọc về.</p></div>

<h3>Đổi cái đích, không đổi cách làm</h3>
<p>Muốn nâng <code>api</code> lên 1.1.0 và thêm một <code>worker</code> (tiến trình làm việc nền), bạn chỉ đổi <em>mô tả</em>. Ở đây đổi bằng <code>-var</code> cho nhanh; ở dự án thật bạn sửa tệp và commit.</p>
<pre><code class="language-bash">terraform plan -detailed-exitcode -var 'services={web="labflow-web:1.0.0",api="labflow-api:1.1.0",worker="labflow-worker:1.0.0"}'</code></pre>
<div class="out">  # terraform_data.service["api"] will be updated in-place
  ~ resource "terraform_data" "service" {
        id     = "8b9a8314-3cbe-5cc0-76d5-9682c531e32a"
      ~ input  = "labflow-api:1.0.0" -&gt; "labflow-api:1.1.0"
      ~ output = "labflow-api:1.0.0" -&gt; (known after apply)
    }

  # terraform_data.service["worker"] will be created
  + resource "terraform_data" "service" {
      + id     = (known after apply)
      + input  = "labflow-worker:1.0.0"
      + output = (known after apply)
    }

Plan: 1 to add, 1 to change, 0 to destroy.
[exit 2]</div>
<p>Bạn không viết câu "tạo worker" hay "sửa api" nào cả. Terraform tự suy ra: một cái thêm (<code>+</code>), một cái sửa tại chỗ (<code>~</code>), còn <code>web</code> đã đúng nên không xuất hiện. Nhớ thêm: sửa tại chỗ thì provisioner lúc tạo <em>không</em> chạy lại.</p>
<p>Giờ bỏ <code>api</code> khỏi mô tả:</p>
<pre><code class="language-bash">terraform plan -var 'services={web="labflow-web:1.0.0"}'</code></pre>
<div class="out">  # terraform_data.service["api"] will be destroyed
  # (because key ["api"] is not in for_each map)
  - resource "terraform_data" "service" {
      - id     = "8b9a8314-3cbe-5cc0-76d5-9682c531e32a" -&gt; null
      - input  = "labflow-api:1.0.0" -&gt; null
      - output = "labflow-api:1.0.0" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
[exit 0]</div>
<p>Xoá một dòng mô tả nghĩa là <strong>xoá tài nguyên thật</strong>. Với script bash, xoá một dòng lệnh chỉ nghĩa là "lần sau không làm việc đó nữa". Khác biệt này vừa là sức mạnh vừa là chỗ nguy hiểm: nếu dòng bị xoá nhầm là cơ sở dữ liệu thì sao? Vì vậy phải đọc plan trước khi apply; Chương 3 dạy thêm <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">prevent_destroy</a>.</p>
<p>Còn thứ tự? Nhìn lại <code>main.tf</code>: <code>dns_record</code> viết <em>trước</em> nhưng được tạo <em>sau</em> <code>web</code>. Trong ngôn ngữ khai báo của Terraform, thứ tự khối trong tệp không quyết định thứ tự chạy; tham chiếu mới quyết định. Lệnh <code>terraform graph</code> in ra đồ thị đó:</p>
<pre><code class="language-bash">terraform graph</code></pre>
<div class="out">digraph {
…
		"[root] terraform_data.dns_record (expand)" [label = "terraform_data.dns_record", shape = "box"]
		"[root] terraform_data.service (expand)" [label = "terraform_data.service", shape = "box"]
		"[root] var.services" [label = "var.services", shape = "note"]
…
		"[root] terraform_data.dns_record (expand)" -&gt; "[root] terraform_data.service (expand)"
…
		"[root] terraform_data.service (expand)" -&gt; "[root] var.services"</div>
<p>Mũi tên <code>A -&gt; B</code> đọc là "A phụ thuộc B". <code>dns_record</code> trỏ vào <code>service</code>, nên <code>service</code> đi trước. Đồ thị này vẽ theo khối <code>resource</code>, không vẽ riêng từng bản sao <code>web</code>, <code>api</code>. Đây là output của 1.5.7; từ Terraform 1.7 phải gõ <code>terraform graph -type=plan</code> mới thấy <code>var.services</code> và các tên <code>[root]</code>. Bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3</a> đào sâu đồ thị này.</p>

<h3>Viết bằng công cụ khai báo vẫn có thể không idempotent</h3>
<p>Tạo thư mục <code>tf-time</code> cạnh <code>tf</code>, rồi lưu vào đó một tệp <code>main.tf</code> chỉ ba dòng, ghi "giờ deploy" vào tài nguyên:</p>
<pre><code class="language-bash">mkdir -p ../tf-time &amp;&amp; cd ../tf-time</code></pre>
<pre><code class="language-text">resource "terraform_data" "release" {
  input = "deployed at &#36;{timestamp()}"
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve
terraform plan -detailed-exitcode</code></pre>
<div class="out">$ terraform plan -detailed-exitcode
…
  # terraform_data.release will be updated in-place
  ~ resource "terraform_data" "release" {
        id     = "c91cca1c-a532-3fee-fb61-24c2576adc0d"
      ~ input  = "deployed at 2026-12-08T08:57:58Z" -&gt; (known after apply)
      ~ output = "deployed at 2026-12-08T08:57:58Z" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
[exit 2]</div>
<p><code>timestamp()</code> trả giờ hiện tại, nên mỗi lần plan cái đích lại khác. Một đích di chuyển thì không bao giờ hội tụ: plan luôn báo thay đổi, người review quen mắt và bỏ qua, rồi một ngày bỏ qua luôn thay đổi thật.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — plan lúc nào cũng "1 to change" mà ai cũng kệ.</strong> Một plan sạch phải là bình thường. Cách tránh: không đưa giá trị đổi mỗi lần chạy (giờ, số ngẫu nhiên sinh lại) vào mô tả; sau mỗi apply, chạy plan lần nữa và đòi <code>No changes</code>.</p></div>
<p>Bẫy ngược lại cũng có: cái đích viết quá mơ hồ. Ghi ảnh <code>labflow-api:latest</code> thì chữ trong tệp không đổi dù ảnh phía sau đã khác, nên công cụ so chữ có thể thấy "không có gì để làm". Đích phải chỉ đúng <em>một</em> thứ. Với ảnh container, chỉ <strong>digest</strong> (mã băm của nội dung, viết dạng <code>image@sha256:…</code>) là bất biến. Tag thì chỉ là cái nhãn và có thể bị đẩy đè, kể cả <code>1.0.0</code>. Tag theo phiên bản hoặc theo commit SHA chỉ đáng tin khi đội của bạn hoặc registry cấm ghi đè.</p>

<h3>Cùng ý tưởng ở Ansible và Docker Compose</h3>
<p><strong>Ansible</strong> giống người quản gia đi từng nhà làm theo danh sách việc, việc nào xong rồi thì bỏ qua. Hai task dưới đây nhắm cùng một việc, nhưng một cái chạy lại sẽ chồng thêm dòng:</p>
<pre><code class="language-yaml">- name: Log limit for the app
  hosts: lab
  become: true
  tasks:
    # Mệnh lệnh: mỗi lần chạy lại nối thêm một dòng
    - name: Append with a shell command
      ansible.builtin.shell: echo "LOG_MAX_SIZE=10m" &gt;&gt; /opt/labflow/app.env

    # Khai báo: mô tả dòng phải có
    - name: Keep the LOG_MAX_SIZE line at the wanted value
      ansible.builtin.lineinfile:
        path: /opt/labflow/app.env
        regexp: "^LOG_MAX_SIZE="
        line: LOG_MAX_SIZE=10m
        create: true</code></pre>
<p>Task <code>shell</code> chỉ chuyển lệnh của bạn cho shell, Ansible không biết "xong" trông ra sao. Task <code>lineinfile</code> mô tả dòng phải có: thiếu thì thêm, khác thì thay. Lưu ý theo tài liệu: nếu nhiều dòng cùng khớp <code>regexp</code>, nó chỉ thay dòng khớp <em>cuối cùng</em>. Tệp đã đọc lại được bằng bộ đọc YAML:</p>
<div class="out">playbook.yml: 1 play, keys: name, hosts, become, tasks; tasks: 2
compose.yaml: keys: services; services: web, cache</div>
<p>Ansible <strong>không có sổ state</strong>. Nếu bạn xoá task <code>lineinfile</code> khỏi playbook rồi chạy lại, dòng <code>LOG_MAX_SIZE</code> vẫn nằm trên máy; gói đã cài cũng vậy. Muốn gỡ, bạn phải khai báo điều đó bằng <code>state: absent</code> ("thứ này không được tồn tại"). Ví dụ tệp <code>playbook-absent.yml</code>:</p>
<pre><code class="language-yaml">- name: Remove the log limit
  hosts: lab
  become: true
  tasks:
    - name: Make sure no LOG_MAX_SIZE line is left
      ansible.builtin.lineinfile:
        path: /opt/labflow/app.env
        regexp: "^LOG_MAX_SIZE="
        state: absent</code></pre>
<p>Để tự chạy, bạn cần Ansible trên máy mình và một máy ảo thử đăng nhập được bằng SSH. Nhóm <code>lab</code> trong dòng <code>hosts: lab</code> được khai ở tệp <strong>inventory</strong> (danh sách máy). Lưu tệp <code>inventory.ini</code> này cạnh <code>playbook.yml</code> (tệp ở trên), thay địa chỉ và tên đăng nhập bằng của máy ảo bạn:</p>
<pre><code class="language-text"># Thay bằng địa chỉ và tên đăng nhập máy ảo thử CỦA BẠN
[lab]
192.168.56.10 ansible_user=ubuntu</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># thử kết nối, rồi tạo sẵn thư mục trên máy ảo</span>
ansible lab -i inventory.ini -m ansible.builtin.ping
ansible lab -i inventory.ini -b -m ansible.builtin.file -a "path=/opt/labflow state=directory"
<span class="tok-comment"># chạy playbook hai lần</span>
ansible-playbook -i inventory.ini playbook.yml
ansible-playbook -i inventory.ini playbook.yml</code></pre>
<p><code>-i</code> chỉ tệp inventory, <code>-b</code> chạy bằng quyền sudo. Nếu sudo trên máy ảo hỏi mật khẩu, thêm <code>-K</code> vào hai loại lệnh có dùng sudo (lệnh tạo thư mục và <code>ansible-playbook</code>).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible) — trên máy bạn, cần thấy:</strong> sau hai lần chạy các lệnh trên, task <code>shell</code> lần nào cũng báo <code>changed</code> và tệp dài thêm một dòng; task <code>lineinfile</code> ở lần hai báo <code>ok</code>. Đạt khi: bỏ task <code>shell</code>, lần chạy thứ hai có <code>changed=0</code>. Chi tiết học kỹ ở bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3 — Tính idempotent</a>.</p></div>
<p><strong>Docker Compose</strong> bạn đã dùng cũng là khai báo. Thử trong một thư mục trống trên máy cá nhân, không phải trên VPS đang chạy:</p>
<pre><code class="language-yaml">services:
  web:
    image: nginx:1.27-alpine
    restart: unless-stopped
  cache:
    image: redis:7-alpine
    restart: unless-stopped</code></pre>
<pre><code class="language-bash">docker compose up -d
docker compose up -d
<span class="tok-comment"># xoá dịch vụ cache khỏi compose.yaml rồi chạy:</span>
docker compose up -d
docker ps -a
docker compose up -d --remove-orphans
docker compose down</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> theo tài liệu <code>docker compose up</code>, container chỉ bị tạo lại khi cấu hình dịch vụ hoặc ảnh đã đổi, nên lệnh thứ hai không thay container. Sau khi xoá <code>cache</code> khỏi tệp, container cũ của nó thành <strong>orphan</strong> (mồ côi) và còn đó, cho tới khi bạn thêm <code>--remove-orphans</code>. Đạt khi: trước cờ đó <code>docker ps -a</code> còn thấy container <code>cache</code>, sau cờ đó thì hết.</p></div>

<h3>So với script deploy của cuongthai.com</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS. <code>deploy-nha.sh</code> đi theo trình tự: build ảnh ở máy nhà, đẩy lên registry, VPS kéo về và tráo container, rồi smoke test (gọi thử các route chính). Đó là <strong>mệnh lệnh</strong> ở khâu điều phối, dựa trên một tệp <strong>khai báo</strong> (Compose) ở khâu chạy container. Phối hợp như vậy là bình thường: "build rồi mới đẩy rồi mới tráo" vốn là các bước có thứ tự.</p>
<table>
<thead><tr><th>Chuyện thật</th><th>Nhìn bằng "trạng thái mong muốn"</th><th>Bài học</th></tr></thead>
<tbody>
<tr><td>23/09/2026: script đẩy <code>HEAD</code> lúc đẩy thay vì commit đã deploy, 26 commit chưa deploy lọt lên GitHub</td><td>Cái đích không được chốt; nó trôi trong lúc script chạy</td><td>Chốt mã commit (SHA) ngay lúc bắt đầu, mọi bước dùng đúng SHA đó</td></tr>
<tr><td>02/07/2026: production chạy bản build dở, <code>/api/v1/gifs</code> trả 404</td><td>"Các bước đã chạy" không chứng minh "kết quả đúng"</td><td>Kiểm kết quả: smoke test chặn route 404</td></tr>
<tr><td><code>deploy-nha.sh</code> chưa bao giờ deploy thay đổi nginx</td><td>Tệp bind-mount nằm ngoài ảnh, và không bước nào lo cho nó</td><td>Thứ không nằm trong mô tả hay trong bước nào thì không tự đi theo</td></tr>
<tr><td>03/07/2026: hai quy trình deploy đua nhau, feed trả lỗi 500</td><td>Hai quy trình cùng lúc kéo hệ thống đi, không ai giữ trình tự</td><td>Một đường deploy, trình tự cố định. Terraform dùng khoá state (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>)</td></tr>
</tbody>
</table>
<p><strong>Khi nào script vẫn đủ?</strong> Một VPS, một người vận hành, việc là một chuỗi hành động một lần (build, đẩy, chạy migration — bước đổi cấu trúc cơ sở dữ liệu, smoke test): script rõ ràng là lựa chọn tốt. Công cụ khai báo đáng dùng khi có thứ <em>tồn tại lâu dài</em> mà bạn cần giữ đúng: bản ghi DNS, bucket R2, tường lửa, gói và dịch vụ trên máy; nhất là khi phải dựng lại, có môi trường thứ hai, hoặc có người thứ hai cùng sửa.</p>
<div class="note-ct"><p>Tập nhìn dự án LabFlow của bạn theo hai cột: "việc là một hành động" (chạy migration, gửi thông báo đã deploy) và "thứ phải luôn như thế" (bản ghi DNS, bucket ảnh, cổng mở). Cột thứ hai là ứng viên cho IaC.</p></div>

<h3>Nếu… thì sao, và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu ai đó sửa tay rồi công cụ chạy lại?</strong> Nếu công cụ đọc được và quản trường đó, thay đổi tay sẽ bị đề xuất đảo ngược. Sửa tay lúc chữa cháy mà không đưa vào mã thì lần apply sau có thể làm sự cố quay lại.</li>
<li><strong>Nếu công cụ không đọc được thực tế?</strong> Nó không thấy drift. <code>terraform_data</code> không đọc gì ngoài đời; bài 0.9 đã cho bạn thấy plan báo không đổi trong khi tệp đã mất.</li>
<li><strong>Nếu bước đó không có cách đảo ngược, như gửi email?</strong> Đừng ép nó thành "trạng thái". Nó là hành động; chặn gửi trùng bằng sổ ghi hoặc khoá idempotency (mã nhận ra yêu cầu gửi lại).</li>
</ul>
<div class="callout danger"><p><strong>Góc kẻ xấu:</strong> kẻ vào được server có thể để lại cửa sau, ví dụ một khoá SSH lạ hay một container lạ. Công cụ khai báo <em>không</em> tự quét ra nó: như <code>debug-shell</code> trong mô phỏng, thứ không được quản thì được để yên. Muốn "chỉ được có đúng những khoá này", bạn phải khai báo ý đó (ví dụ module <code>ansible.posix.authorized_key</code> có tuỳ chọn <code>exclusive</code> — dùng sai sẽ tự khoá mình ra ngoài). Chiều ngược lại: ai sửa được repo thì công cụ sẽ <em>ngoan ngoãn</em> áp thay đổi của họ. Cách phòng: bảo vệ nhánh chính, bắt buộc review, và kiểm riêng những thứ ngoài tầm quản.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu ở dự án outsourcing, bạn thường nhận một repo Terraform hoặc Ansible người khác viết. Việc đầu tiên không phải là apply, mà là hỏi: <em>mã này có còn khớp thực tế không?</em></p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm mã có khớp thực tế</div><div class="lz-nsub">Chạy <code>terraform plan</code>, chưa apply, và đọc mọi khác biệt.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sửa mô tả trong nhánh riêng</div><div class="lz-nsub">Không sửa tay trên console (trang quản trị web của nhà cung cấp): sửa tay sinh drift.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pull request kèm bản plan</div><div class="lz-nsub">Người review đọc số dòng thêm, sửa, xoá. Có <code>destroy</code> thì hỏi cho ra lẽ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Apply từ CI, có người duyệt</div><div class="lz-nsub">CI (máy chạy tự động mỗi khi mã đổi), không phải laptop cá nhân.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chứng minh đã hội tụ</div><div class="lz-nsub">Plan sau apply sạch; kiểm cả dịch vụ thật. Plan định kỳ để bắt drift.</div></div></div>
</div>
<p><strong>Đọc bước 0 thế nào.</strong> Trước đó cần <code>terraform init</code>, và phải chắc mình đang trỏ đúng state, đúng môi trường, đúng tệp biến. <code>No changes</code> nghĩa là những thứ Terraform đang quản và đọc được khớp với mã; nó không nói gì về thứ tạo tay nằm ngoài state. Có khác biệt thì chưa vội kết luận: có thể ai đó sửa tay, cũng có thể mã đã merge nhưng chưa từng apply. Hỏi cho rõ rồi mới sang bước 1.</p>
<p>Với Ansible, bước 0 là chạy thử ở <strong>check mode</strong> (báo sẽ đổi gì mà không đổi), kèm <code>--diff</code> để xem nội dung khác nhau:</p>
<pre><code class="language-bash">ansible-playbook -i inventory.ini playbook.yml --check --diff</code></pre>
<div class="callout warn"><p>Ở check mode, task <code>shell</code> và <code>command</code> mặc định <strong>bị bỏ qua</strong> (trừ vài trường hợp như có khai <code>creates</code>/<code>removes</code>), vì Ansible không đoán được lệnh sẽ làm gì. Kết quả "không có gì đổi" vì thế không chứng minh gì cho các task đó: hãy đọc dòng <code>skipping</code> và số <code>skipped</code> ở cuối.</p></div>
<p>Sau khi đã apply, tiêu chuẩn của playbook ở bước 4 là chạy lần hai phải <code>changed=0</code>. Công cụ khách hàng chọn có thể là Jenkins, GitLab hay Azure DevOps; các bước trên giữ nguyên.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Declarative khác imperative thế nào?"</strong><br>
Trả lời mẫu: "Imperative là viết các bước; declarative là viết trạng thái cuối, công cụ so với hiện tại rồi tự lập các bước. Ví dụ script bash so với Terraform."<br>
Đào sâu: "Vì sao điều đó giúp khi apply đứt giữa chừng?" — vì lần chạy sau tính lại phần lệch từ thực tế, không cần biết đã dở ở bước nào.<br>
Lỗi hay gặp: "declarative thì không có thứ tự". Có thứ tự, công cụ suy ra nó từ phụ thuộc.</p>
<p><strong>2. (Intern → 1 năm) "Idempotent là gì? Viết một lệnh không idempotent rồi sửa."</strong><br>
Trả lời mẫu: "Chạy nhiều lần cho cùng trạng thái cuối. <code>echo X &gt;&gt; tệp</code> không idempotent; sửa bằng cách đảm bảo tệp có đúng dòng đó, hoặc dùng <code>lineinfile</code>."<br>
Đào sâu: "Vì sao có <code>if</code> kiểm trước vẫn có thể sai?" — nếu chỉ kiểm tồn tại thì giá trị sai vẫn lọt.<br>
Lỗi hay gặp: hiểu idempotent là "chạy lần hai không báo lỗi".</p>
<p><strong>3. (1–2 năm) "Apply Terraform hỏng nửa chừng. Bạn làm gì?"</strong><br>
Trả lời mẫu: "Đọc lỗi, xem state còn ghi gì, sửa nguyên nhân, chạy plan rồi đọc kỹ trước khi apply lại. Terraform không tự rollback."<br>
Đào sâu: "Vì sao có tài nguyên bị đề xuất thay mới?" — nó bị đánh dấu tainted do tạo không trọn vẹn.<br>
Lỗi hay gặp: xoá tệp state để "làm lại từ đầu" — Terraform sẽ quên những gì đã tạo và có thể tạo trùng.</p>
<p><strong>4. (3 năm trở lên) "Khi nào bạn KHÔNG dùng cách khai báo?"</strong><br>
Trả lời mẫu: "Việc là hành động một lần hoặc cần thứ tự nghiệp vụ chặt: migration dữ liệu, diễn tập chuyển hệ dự phòng. Em viết quy trình có kiểm tra từng bước và có đường quay lại."<br>
Đào sâu: "Vì sao không nhét migration vào provisioner?" — plan không mô tả được nó sẽ làm gì, và mặc định provisioner chỉ chạy lúc tạo tài nguyên.<br>
Lỗi hay gặp: coi khai báo lúc nào cũng hơn.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>sh/</code>, chạy <code>rm -rf server</code> rồi chạy <code>setup-naive.sh</code> hai lần. Ghi ra giấy: máy đang dở ở đâu.</li>
<li>Thêm vào <code>setup-converge.sh</code> một dòng <code>ensure APP_PORT 3000</code>, chạy hai lần, sửa tay thành <code>9999</code>, chạy lại.</li>
<li>Với <code>reconcile.mjs</code>: xoá <code>world.json</code> và <code>owned.json</code>, chạy <code>apply api</code> để giả hỏng, rồi <code>apply</code> hai lần.</li>
<li>Trong <code>tf/</code> (giữ nguyên tệp cờ), đổi <code>default</code> trong <code>main.tf</code>: thêm <code>worker</code>. Chạy plan, apply, rồi <code>terraform plan -detailed-exitcode; echo $?</code>.</li>
<li>Dọn: <code>terraform destroy -auto-approve</code> ở cả <code>tf/</code> và <code>tf-time/</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in <code>changed  APP_PORT</code>, rồi <code>ok       APP_PORT</code>, rồi sau khi sửa tay lại <code>changed  APP_PORT</code>; bước 3 lần cuối in <code>no changes</code>; bước 4 in <code>0</code> sau khi apply.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Imperative (mệnh lệnh)</span><span class="v">Viết các bước phải làm theo thứ tự.</span></div>
<div class="kv"><span class="k">Declarative (khai báo)</span><span class="v">Viết kết quả phải có; công cụ tự tìm bước.</span></div>
<div class="kv"><span class="k">Desired state (trạng thái mong muốn)</span><span class="v">Mô tả hệ thống phải trông ra sao.</span></div>
<div class="kv"><span class="k">Convergence (hội tụ)</span><span class="v">Từ tình trạng nào cũng tiến về cùng một đích.</span></div>
<div class="kv"><span class="k">Idempotent (chạy lại không đổi thêm)</span><span class="v">Một lần hay nhiều lần, trạng thái cuối như nhau.</span></div>
<div class="kv"><span class="k">Drift (trôi lệch)</span><span class="v">Thực tế khác với mô tả, thường do sửa tay.</span></div>
<div class="kv"><span class="k">State (sổ trạng thái)</span><span class="v">Sổ ghi tài nguyên nào do công cụ quản.</span></div>
<div class="kv"><span class="k">Tainted (đánh dấu phải làm lại)</span><span class="v">Tài nguyên tạo không trọn; plan sau đề xuất thay.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mệnh lệnh viết đường đi, khai báo viết đích; công cụ khai báo tính đường đi từ tình trạng hiện tại.</li>
<li>Idempotent chưa đủ: script chỉ kiểm "đã có" vẫn im lặng trước giá trị sai.</li>
<li>Hội tụ cho phép chạy lại đúng một lệnh sau khi đứt giữa chừng.</li>
<li>Muốn xoá được thứ thừa, công cụ phải nhớ nó quản gì; thứ ngoài sổ được để yên.</li>
<li>Giá trị đổi mỗi lần chạy phá idempotent; plan sau apply phải sạch.</li>
<li>Script vẫn hợp cho chuỗi hành động; thứ tồn tại lâu dài mới nên khai báo.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform Language</span><span class="lc-sub">Ngôn ngữ khai báo HCL: đọc phần mở đầu về thứ tự khối và phụ thuộc.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">Cách plan so mã với thực tế; tuỳ chọn -detailed-exitcode.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Terraform State</span><span class="lc-sub">Vì sao công cụ cần sổ ghi để biết nó quản gì.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">Tài nguyên dựng sẵn dùng trong bài.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/provisioners" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Terraform provisioners</span><span class="lc-sub">Khi nào provisioner chạy, tainted là gì, vì sao nên tránh.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/reference_appendices/glossary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Ansible Glossary</span><span class="lc-sub">Định nghĩa Idempotency theo Ansible.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/lineinfile_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">✏️</span>
  <span class="lc-body"><span class="lc-title">ansible.builtin.lineinfile</span><span class="lc-sub">Tham số path, regexp, line và cách thay dòng khớp.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/cli/docker/compose/up/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">docker compose up</span><span class="lc-sub">Khi nào container bị tạo lại; cờ --remove-orphans.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Provisioning vs configuration management vs image building|||1.2 — Cấp phát vs quản lý cấu hình vs dựng image",
      slug: "iac-1-2-cap-phat-cau-hinh",
      type: "LESSON",
      isFreePreview: true,
      description: "Terraform tạo máy, Ansible cấu hình máy, Packer đóng image: mutable với immutable, chỗ bàn giao và chỗ giẫm chân, có Terraform chạy thật và mô phỏng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · Provisioning, configuration management and image building</span>
<h2>Creating a machine, keeping it right, and casting it in advance are three different jobs</h2>
<p class="lead">Terraform, Ansible and Packer are often lumped together as "IaC tools". This lesson answers: what each one looks after, where they step on each other, and when to repair an old machine versus replace it. Afterwards you can assign every job on a server to the right tool.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy to a VPS 13.1 — Compose on a VPS</a>: a container image holds code and runtime and is not edited in place; to change it you change the tag and recreate the container. Docker is not retaught here. We take that idea <em>down to the whole machine</em> and put it next to the other two jobs.</p></div>
<p><strong>You need:</strong> Node 22 or later, Terraform installed in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1 — Lab setup</a>, and the "desired state" idea from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">lesson 1.1</a>. The parts that really run need no cloud account.</p>

<h3>Three workers for one house</h3>
<p>A rented room you can live in takes three kinds of work. A builder <em>constructs</em> it: walls, door, wiring. A housekeeper <em>arranges</em> the inside: bed, curtains, and checks every week that things are still right. A prefab factory <em>casts</em> a whole furnished room in advance, ready on delivery.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Provisioning</span><span class="v">Creating resources: virtual machines, networks, DNS records, buckets (file storage). They did not exist before.</span></div>
<div class="kv"><span class="k">Configuration management</span><span class="v">Bringing the inside of a running machine into line: users, packages, config files, services.</span></div>
<div class="kv"><span class="k">Image building</span><span class="v">Packaging a disk or container image with everything installed, so a new machine is born correct.</span></div>
<div class="kv"><span class="k">Image</span><span class="v">The mould used to create machines or containers. It is a file, not a running machine.</span></div>
</div>
<p>See a server as stacked layers. Read from the bottom up:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Application</span><span class="lz-v">Next.js, Express, PostgreSQL, Redis. Changes most often. Here: Docker Compose + a deploy script.</span></div>
<div class="lz-layer"><span class="lz-k">Configuration inside the machine</span><span class="lz-v">Docker installed, SSH hardened, firewall, log rotation. Ansible's job (configuration management).</span></div>
<div class="lz-layer"><span class="lz-k">Operating system image</span><span class="lz-v">The base disk, e.g. Ubuntu 24.04, or one you cast yourself. Packer's job (image building).</span></div>
<div class="lz-layer"><span class="lz-k">Infrastructure resources</span><span class="lz-v">Virtual machine, IP address, DNS, bucket. Terraform's job (provisioning).</span></div>
</div>

<h3>Terraform creates the machine</h3>
<p><strong>Terraform</strong> (and its open-source sibling OpenTofu) talks to the vendor's <strong>API</strong> (the door through which programs give orders). The translator for each vendor is a <strong>provider</strong> — like a tradesperson specialised in one brand. The example asks for a virtual machine at Hetzner Cloud, a VPS vendor. Yours may differ; the idea stays.</p>
<pre><code class="language-text">terraform {
  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
  }
}

# The token comes from the HCLOUD_TOKEN environment variable, never from code.
provider "hcloud" {}

variable "server_type" {
  type = string
}

variable "ssh_key_name" {
  type = string
}

resource "hcloud_server" "web" {
  name        = "labflow-web"
  image       = "ubuntu-24.04"
  server_type = var.server_type
  ssh_keys    = [var.ssh_key_name]
  user_data   = file("&#36;{path.module}/cloud-init.yaml")
}

output "web_ip" {
  value = hcloud_server.web.ipv4_address
}</code></pre>
<p>To try it, save it as <code>main.tf</code> in its own folder (not with the <code>terraform_data</code> exercise further down). Reading the file: <code>required_providers</code> pins one exact provider version. <code>image</code> picks the base disk. <code>server_type</code> picks the size. <code>ssh_keys</code> is the name of an SSH key already registered with the vendor. <code>user_data</code> is the instruction sheet for the first boot (next section). <code>output</code> exposes the IP address for other tools.</p>
<pre><code class="language-bash"><span class="tok-comment"># needs cloud-init.yaml (next section) in the same folder, and a token for a test project</span>
export HCLOUD_TOKEN=...
terraform init
terraform plan -var server_type=... -var ssh_key_name=...</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no external providers and no cloud account) — on your machine you should see:</strong> <code>init</code> downloads the <code>hetznercloud/hcloud</code> provider; <code>plan</code> says it will add one <code>hcloud_server.web</code> and creates nothing yet. The file above has only been checked for formatting with <code>terraform fmt -check</code>, not <code>validate</code>d. Done when: the plan has exactly 1 new resource. Only <code>apply</code> if you accept paying for the machine, and <code>destroy</code> afterwards.</p></div>
<p>Terraform knows the machine <em>exists</em>, its size and its IP. It does <strong>not</strong> look inside: if someone logs in over SSH and removes Docker, <code>plan</code> never notices.</p>

<h3>cloud-init: the note taped to a new machine's door</h3>
<p><strong>cloud-init</strong> is a program present in many Linux cloud images. On the first boot it reads the <strong>user data</strong> sent along when the machine was created and follows it. Let it do only the "open the door" part: create a user, attach an SSH key, install Python so Ansible can get in.</p>
<p>Save as <code>cloud-init.yaml</code> (next to the hcloud <code>main.tf</code>):</p>
<pre><code class="language-yaml">#cloud-config
# Only what Ansible needs to get in: one user, one key, Python.
users:
  - default
  - name: deploy
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - ssh-ed25519 REPLACE_WITH_YOUR_PUBLIC_KEY
package_update: true
packages:
  - python3</code></pre>
<p>The <code>- default</code> line keeps the image's default user. The <code>sudo</code> line lets <code>deploy</code> use sudo without a password: handy for automation, but whoever gets the SSH key also gets root. Weigh that, and replace <code>REPLACE_WITH_YOUR_PUBLIC_KEY</code> with your <em>public</em> key.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing <code>cloud-init.yaml</code> and waiting for the old machine to follow.</strong> According to the cloud-init source and docs, creating users, installing packages and running <code>runcmd</code> happen <em>once per instance</em> (one particular machine), not again on later boots. Editing the file does not reconfigure a running machine. And Terraform? With the <code>hcloud_server</code> of the example above (the 1.71.0 provider source declares <code>user_data</code> as <code>ForceNew</code>, meaning a change requires a new resource), changing <code>user_data</code> makes the plan show <code>-/+</code>: <strong>the machine is deleted and recreated</strong>, and the data on its disk goes with it. The provider compares a hash of the whole content, so editing one comment line in the file counts as a change. Other providers may behave differently, always read the plan. Avoid it: cloud-init handles the first boot only; whatever must stay right goes to Ansible or into the image.</p></div>
<p>Lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1</a> will cover cloud-init properly.</p>

<h3>Ansible configures the machine</h3>
<p><strong>Ansible</strong> is the housekeeper: it logs into each machine over SSH, walks through a list of jobs and skips the ones already done. The list is a <strong>playbook</strong>, each job a <strong>task</strong>. The list of machines is the <strong>inventory</strong>. Managed machines need no resident software (agent), usually just SSH and Python.</p>
<p>Save as <code>playbook.yml</code> in a folder named <code>iac-1-2/</code> (the working folder of this lesson; create it if it does not exist):</p>
<pre><code class="language-yaml">- name: Configure LabFlow servers
  hosts: labflow
  become: true
  tasks:
    - name: Docker and the Compose plugin are installed
      ansible.builtin.apt:
        name: [docker.io, docker-compose-v2]
        state: present
        update_cache: true

    - name: Docker log rotation is configured
      ansible.builtin.copy:
        dest: /etc/docker/daemon.json
        mode: "0644"
        content: |
          {"log-driver": "json-file", "log-opts": {"max-size": "10m", "max-file": "3"}}
      notify: Restart docker

  handlers:
    - name: Restart docker
      ansible.builtin.service:
        name: docker
        state: restarted</code></pre>
<p>The two tasks describe two things that must be true. <code>apt</code>: two packages are present. <code>copy</code>: the file has exactly this content (<code>max-size</code> and <code>max-file</code> cap log size). <code>notify</code> tells a <strong>handler</strong> (a task that runs only when something changed) to restart Docker.</p>
<div class="callout danger"><p><strong>Careful on a machine that is serving users:</strong> by default, restarting the Docker service stops the running containers too (unless <code>live-restore</code> is enabled), and the new log settings in <code>daemon.json</code> only apply to containers created afterwards. This playbook is for a lab machine or a maintenance window.</p></div>
<p><strong>To run real Ansible</strong> you need a real machine: use the lab VM from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>. You <em>write</em> <code>inventory.ini</code> <em>yourself</em>, putting the machine under the group <code>[labflow]</code> (the playbook says <code>hosts: labflow</code>) with the VM's IP and an SSH user that has sudo. Keep it in its own subfolder, because the script in the hand-over section overwrites <code>inventory.ini</code> in <code>iac-1-2/</code>. From the folder that contains <code>iac-1-2/</code>:</p>
<pre><code class="language-bash">mkdir -p iac-1-2/ansible-vm
cp iac-1-2/playbook.yml iac-1-2/ansible-vm/
cd iac-1-2/ansible-vm</code></pre>
<p>Save as <code>inventory.ini</code> in <code>ansible-vm/</code>, replacing <code>REPLACE_WITH_VM_IP</code> with your VM's IP:</p>
<pre><code class="language-text">[labflow]
iac-web ansible_host=REPLACE_WITH_VM_IP ansible_user=deploy ansible_ssh_private_key_file=~/.ssh/iac_lab</code></pre>
<p>That line matches the Multipass VM of lesson 0.1. With Vagrant: the user is <code>vagrant</code>, the IP is <code>192.168.56.10</code>, and the key is the <code>IdentityFile</code> path you got in that lesson. Then run:</p>
<pre><code class="language-bash">ansible-playbook -i inventory.ini playbook.yml --check --diff
ansible-playbook -i inventory.ini playbook.yml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible) — on your machine you should see:</strong> on the first real run against a fresh Ubuntu VM, both tasks report <code>changed</code> and the handler runs; run it again and the recap shows <code>changed=0</code> with no handler. With <code>--check</code> on a blank machine, a task that depends on a package not yet installed may fail, because nothing was really installed. Done when: the second run has <code>changed=0</code>.</p></div>

<h3>Packer builds the image</h3>
<p>HashiCorp's <strong>Packer</strong> creates images by following the same recipe, written in a description file. It starts a temporary machine (or container), runs the install steps, snapshots it into an image, then throws the temporary one away. "Where to build" is the <strong>source</strong>; "what to install" is the <strong>provisioner</strong> (an install step inside).</p>
<div class="callout warn"><p><strong>"Same recipe" is not yet "identical":</strong> machines are alike when they are all created from <em>ONE</em> image that has already been built. Building the same file again next month may give a different image, because the <code>ubuntu:24.04</code> tag and the packages fetched by <code>apt-get update</code> and then <code>install nginx</code> change over time. For a later build to match too, you must pin the base image by <strong>digest</strong> (a hash of its content, like <code>ubuntu@sha256:…</code>) and pin package versions (like <code>nginx=version</code>). The sample file below pins neither.</p></div>
<p>Save the file below as <code>labflow.pkr.hcl</code> in its own folder. This example builds with Docker, so you can try it on your own machine without paying a cloud:</p>
<pre><code class="language-text">packer {
  required_plugins {
    docker = {
      source  = "github.com/hashicorp/docker"
      version = "= 1.1.5"
    }
  }
}

variable "image_version" {
  type    = string
  default = "1"
}

source "docker" "ubuntu" {
  image  = "ubuntu:24.04"
  commit = true
}

build {
  sources = ["source.docker.ubuntu"]

  provisioner "shell" {
    inline = [
      "apt-get update",
      "DEBIAN_FRONTEND=noninteractive apt-get install -y nginx",
      "echo 'image_version=&#36;{var.image_version}' &gt; /etc/labflow-release",
    ]
  }

  post-processor "docker-tag" {
    repository = "labflow-base"
    tags       = [var.image_version]
  }
}</code></pre>
<pre><code class="language-bash">packer init .
packer validate .
packer build -var image_version=1 .
docker run --rm --entrypoint cat labflow-base:1 /etc/labflow-release</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Packer and does not use Docker) — on your machine you should see:</strong> <code>init</code> downloads Docker plugin 1.1.5; <code>build</code> pulls <code>ubuntu:24.04</code>, installs nginx, then tags <code>labflow-base:1</code>; the last command prints <code>image_version=1</code>. The sample file has only had its HCL layout checked, not <code>packer validate</code>. Done when: building again with <code>image_version=2</code> adds an image tagged <code>2</code> while tag <code>1</code> is untouched.</p></div>
<p>The Docker image here is for practice. To cast a <strong>virtual machine</strong> image (usually called a golden image) you change <code>source</code> to your cloud vendor's type. Packer also has a provisioner that can run an Ansible playbook, so one configuration recipe serves both places. Lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">9.2</a> will do this.</p>
<p>And the <code>Dockerfile</code> you know? That is image building too, for the application layer.</p>

<h3>The four side by side</h3>
<table>
<thead><tr><th></th><th>Terraform</th><th>cloud-init</th><th>Ansible</th><th>Packer</th></tr></thead>
<tbody>
<tr><td>Main job</td><td>Provision resources</td><td>Initialise on first boot</td><td>Manage configuration</td><td>Build images</td></tr>
<tr><td>Runs when</td><td>Infrastructure must change</td><td>A new machine first boots</td><td>Whenever you want the machine right again</td><td>Before machines are created</td></tr>
<tr><td>Works with</td><td>The vendor API</td><td>The inside of that machine</td><td>Running machines, over SSH</td><td>A temporary build machine</td></tr>
<tr><td>Output</td><td>Resources + state record</td><td>A machine with its door open</td><td>A correctly configured machine</td><td>A versioned image</td></tr>
<tr><td>Notices hand edits inside the machine</td><td>No</td><td>No</td><td>Yes, for what the playbook describes, when you run it again</td><td>No</td></tr>
</tbody>
</table>

<h3>Mutable vs immutable: repair or replace</h3>
<p><strong>Mutable</strong> means a machine lives long and is edited in place, like an old house patched wherever it breaks. <strong>Immutable</strong> means a running machine is not edited; to change it you cast a new image, create a new machine and drop the old one. It is swapping the whole 20-litre water jug instead of topping up the one in use.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">mutable 1</span><span class="lz-t">An old machine exists</span><span class="lz-d">Edited many times; nobody remembers all of it.</span></div>
<div class="lz-step"><span class="lz-k">mutable 2</span><span class="lz-t">Apply the change to it</span><span class="lz-d">Playbook, apt upgrade, hand edits.</span></div>
<div class="lz-step"><span class="lz-k">mutable 3</span><span class="lz-t">Still that machine</span><span class="lz-d">Going back means writing reverse steps.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">immutable 1</span><span class="lz-t">Cast image v2</span><span class="lz-d">Once, tested before use.</span></div>
<div class="lz-step"><span class="lz-k">immutable 2</span><span class="lz-t">Create new machines from v2</span><span class="lz-d">Wait for health checks to pass.</span></div>
<div class="lz-step"><span class="lz-k">immutable 3</span><span class="lz-t">Move users over</span><span class="lz-d">Drop the old ones. Rolling back means creating from v1.</span></div>
</div>
<p>The simulation below takes three servers through three releases in both ways. During release two, <code>s2</code> is unreachable; one night someone firefights on <code>s3</code> and writes nothing down. Each machine is summed up as a <strong>fingerprint</strong> (a short hash of its configuration): identical machines give identical codes.</p>
<p>Go into the working folder <code>iac-1-2/</code> (if you are inside <code>ansible-vm/</code>, first return to the folder you started from), then save <code>fleet.mjs</code> into it:</p>
<pre><code class="language-bash">mkdir -p iac-1-2 &amp;&amp; cd iac-1-2</code></pre>
<pre><code class="language-javascript">// SIMULATION: three servers, three releases, two ways of delivering them.
import { createHash } from 'node:crypto';

console.log('MÔ PHỎNG (không phải server thật) — quy tắc theo martinfowler.com/bliki/ImmutableServer.html');
const releases = [
  { node: '22', log_limit: 'none' },
  { node: '22', log_limit: '10m' },
  { node: '24', log_limit: '10m' },
];
const print = (s) =&gt; createHash('sha256')
  .update(JSON.stringify(Object.entries(s).sort())).digest('hex').slice(0, 8);
const show = (title, fleet) =&gt; {
  console.log(&#96;&#92;n&#36;{title}&#96;);
  for (const [name, s] of Object.entries(fleet)) console.log(&#96;  &#36;{name}  &#36;{print(s)}  &#36;{JSON.stringify(s)}&#96;);
};

// Mutable: edit the machines that are already running.
const mutable = { s1: { ...releases[0] }, s2: { ...releases[0] }, s3: { ...releases[0] } };
for (const name of ['s1', 's3']) mutable[name].log_limit = '10m'; // s2 was unreachable
mutable.s3.debug_port = 'open'; // a hand fix at night, never written down
for (const name of ['s1', 's2', 's3']) mutable[name].node = '24'; // release 3 only upgrades Node
show('MUTABLE after release 3', mutable);

// Immutable: build one image per release, then replace every machine with it.
const images = releases.map((r) =&gt; Object.freeze({ ...r }));
let immutable = {};
for (const image of images) immutable = { s1: { ...image }, s2: { ...image }, s3: { ...image } };
show('IMMUTABLE after release 3', immutable);

immutable = { s1: { ...images[1] }, s2: { ...images[1] }, s3: { ...images[1] } };
show('IMMUTABLE rolled back to image 2', immutable);</code></pre>
<pre><code class="language-bash">node fleet.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải server thật) — quy tắc theo martinfowler.com/bliki/ImmutableServer.html

MUTABLE after release 3
  s1  627c798f  {"node":"24","log_limit":"10m"}
  s2  69a3901e  {"node":"24","log_limit":"none"}
  s3  938bf56c  {"node":"24","log_limit":"10m","debug_port":"open"}

IMMUTABLE after release 3
  s1  627c798f  {"node":"24","log_limit":"10m"}
  s2  627c798f  {"node":"24","log_limit":"10m"}
  s3  627c798f  {"node":"24","log_limit":"10m"}

IMMUTABLE rolled back to image 2
  s1  ddfe1cb4  {"node":"22","log_limit":"10m"}
  s2  ddfe1cb4  {"node":"22","log_limit":"10m"}
  s3  ddfe1cb4  {"node":"22","log_limit":"10m"}</div>
<p>The first line of the output is in Vietnamese; it says "SIMULATION (not real servers)". On the mutable side all three machines are "on Node 24" yet have three different fingerprints. Looking at the application version shows nothing odd. On the immutable side the three match exactly, and going back to image 2 is just picking the old mould. The simulation <em>ignores</em> image build time, data on disk and traffic switching, and assumes every replacement succeeds.</p>
<table>
<thead><tr><th>Question</th><th>Mutable</th><th>Immutable</th></tr></thead>
<tbody>
<tr><td>Change one config line</td><td>Fast: run the playbook</td><td>Slower: rebuild and replace</td></tr>
<tr><td>Are machines alike</td><td>Tend to drift over time</td><td>Alike at birth, if nobody edits them later</td></tr>
<tr><td>Rollback</td><td>Write the reverse steps yourself</td><td>Reuse the previous image (data and database schema do not roll back by themselves)</td></tr>
<tr><td>Data on the machine's disk</td><td>Stays there</td><td>Goes with the machine, so it must live elsewhere</td></tr>
<tr><td>Patching a vulnerability</td><td>Update in place</td><td>Rebuild and replace; an old image does not heal</td></tr>
</tbody>
</table>
<p><strong>Data decides.</strong> A web machine holding no data of its own can be replaced freely. A machine keeping PostgreSQL on its own disk must not be replaced that way until the data is moved to a separate volume or service and a restore has been rehearsed.</p>

<h3>Real run: Terraform updates in place or replaces</h3>
<p>Now see those two styles in a plan. <code>terraform_data</code> is a built-in resource that creates nothing in the real world, so it plays the "machine" and the "machine's configuration". Note the casting: in practice the configuration layer usually belongs to Ansible; here Terraform plays both only to show how the layers relate.</p>
<p>Still inside <code>iac-1-2</code>, install the YAML library (used by the configuration simulation):</p>
<pre><code class="language-bash">npm install js-yaml@4</code></pre>
<p>Save this <code>main.tf</code> into the same folder:</p>
<pre><code class="language-text">variable "servers" {
  type    = map(string)
  default = { web = "192.0.2.10", worker = "192.0.2.11" }
}

variable "image_version" {
  type    = string
  default = "labflow-base-1"
}

variable "log_max_size" {
  type    = string
  default = "10m"
}

# Layer 1, provisioning: the machine. A different image means a NEW machine.
resource "terraform_data" "server" {
  for_each         = var.servers
  triggers_replace = var.image_version
  input            = { ip = each.value, image = var.image_version }
}

# Layer 2, configuration: edited in place, redone when the machine is new.
resource "terraform_data" "config" {
  for_each         = var.servers
  triggers_replace = terraform_data.server[each.key].id
  input            = { log_max_size = var.log_max_size }
}

output "hosts" {
  value = { for name, s in terraform_data.server : name =&gt; s.output.ip }
}</code></pre>
<p>The two <code>192.0.2.x</code> addresses belong to a range reserved for documentation, not real machines. <code>triggers_replace</code> means: when this value changes, delete the resource and create a new one.</p>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve</code></pre>
<div class="out">Plan: 4 to add, 0 to change, 0 to destroy.
…
terraform_data.server["worker"]: Creating...
terraform_data.server["web"]: Creation complete after 0s [id=e0a635db-5a31-cd5a-6de4-d27c128713c5]
terraform_data.server["worker"]: Creation complete after 0s [id=03834b8a-9a0a-0676-be3e-c63c95708919]
terraform_data.config["worker"]: Creating...
terraform_data.config["web"]: Creating...
terraform_data.config["worker"]: Creation complete after 0s [id=1ac2782a-542c-dd52-00ab-28c345b04c7c]
terraform_data.config["web"]: Creation complete after 0s [id=dd0ea12f-77a7-1e1b-49e7-79b70d46ff24]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
…
hosts = {
  "web" = "192.0.2.10"
  "worker" = "192.0.2.11"
}</div>
<p>Change one configuration setting (log size 10 MB to 20 MB):</p>
<pre><code class="language-bash">terraform plan -var log_max_size=20m</code></pre>
<div class="out">  # terraform_data.config["web"] will be updated in-place
  ~ resource "terraform_data" "config" {
        id               = "dd0ea12f-77a7-1e1b-49e7-79b70d46ff24"
      ~ input            = {
          ~ log_max_size = "10m" -&gt; "20m"
        }
      ~ output           = {
          - log_max_size = "10m"
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
…
Plan: 0 to add, 2 to change, 0 to destroy.</div>
<p>The <code>~</code> mark: <strong>update in place</strong>. The <code>id</code> stays, the machine is untouched. This is the picture of mutable. Now change the image:</p>
<pre><code class="language-bash">terraform plan -var image_version=labflow-base-2</code></pre>
<div class="out">  # terraform_data.config["web"] must be replaced
-/+ resource "terraform_data" "config" {
      ~ id               = "dd0ea12f-77a7-1e1b-49e7-79b70d46ff24" -&gt; (known after apply)
      ~ output           = {
          - log_max_size = "10m"
        } -&gt; (known after apply)
      ~ triggers_replace = "e0a635db-5a31-cd5a-6de4-d27c128713c5" -&gt; (known after apply) # forces replacement
        # (1 unchanged attribute hidden)
…
  # terraform_data.server["web"] must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "e0a635db-5a31-cd5a-6de4-d27c128713c5" -&gt; (known after apply)
      ~ input            = {
          ~ image = "labflow-base-1" -&gt; "labflow-base-2"
            # (1 unchanged attribute hidden)
        }
      ~ output           = {
          - image = "labflow-base-1"
          - ip    = "192.0.2.10"
        } -&gt; (known after apply)
      ~ triggers_replace = "labflow-base-1" -&gt; "labflow-base-2"
…
Plan: 4 to add, 0 to change, 4 to destroy.</div>
<p>The <code>-/+</code> mark: <strong>destroy, then create</strong>, and the <code>id</code> will be a new one. A new machine means the configuration is redone from scratch (<code>config</code> is <code>-/+</code> too). This is the picture of immutable. Notice the order "destroy, then create": with a real machine, the gap in between is downtime. Reversing the order (<code>create_before_destroy</code>) is taught in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>.</p>
<div class="callout warn"><p><strong>Where the model differs from reality:</strong> the machine here keeps its IP after replacement only because we typed the IP in. A real VM that is recreated may get a different IP and has a new SSH host key. Everything pointing at the old machine (DNS, inventory, <code>known_hosts</code>) has to follow.</p></div>
<pre><code class="language-bash">terraform apply -auto-approve -var image_version=labflow-base-2
terraform graph</code></pre>
<div class="out">terraform_data.config["worker"]: Destroying... [id=1ac2782a-542c-dd52-00ab-28c345b04c7c]
terraform_data.config["worker"]: Destruction complete after 0s
terraform_data.config["web"]: Destroying... [id=dd0ea12f-77a7-1e1b-49e7-79b70d46ff24]
terraform_data.config["web"]: Destruction complete after 0s
terraform_data.server["worker"]: Destroying... [id=03834b8a-9a0a-0676-be3e-c63c95708919]
terraform_data.server["web"]: Destroying... [id=e0a635db-5a31-cd5a-6de4-d27c128713c5]
terraform_data.server["worker"]: Destruction complete after 0s
terraform_data.server["web"]: Destruction complete after 0s
terraform_data.server["worker"]: Creating...
terraform_data.server["web"]: Creating...
terraform_data.server["worker"]: Creation complete after 0s [id=d103cb5c-ddf2-a42c-7bc7-bc973f590434]
terraform_data.server["web"]: Creation complete after 0s [id=98ef170f-694d-d08c-80ef-1f050f28c912]
terraform_data.config["web"]: Creating...
terraform_data.config["worker"]: Creating...
terraform_data.config["web"]: Creation complete after 0s [id=e1b88ee4-6146-9316-32d6-45c75189aeaa]
terraform_data.config["worker"]: Creation complete after 0s [id=9f6d0f11-83c5-0c9e-bd88-042b5a44f966]

Apply complete! Resources: 4 added, 0 changed, 4 destroyed.</div>
<p>Read <code>A -&gt; B</code> as "A depends on B": <code>config</code> depends on <code>server</code>. (Output of 1.5.7; since Terraform 1.7 add <code>-type=plan</code> to see the <code>var.*</code> lines.) So on replacement the configuration is removed first and the machine second; creation runs the other way round.</p>
<div class="out">digraph {
…
		"[root] terraform_data.config (expand)" -&gt; "[root] terraform_data.server (expand)"
…
		"[root] terraform_data.server (expand)" -&gt; "[root] var.image_version"</div>

<h3>Where they meet: the hand-over from Terraform to Ansible</h3>
<p>Terraform has just created the machines and knows their IPs. Ansible needs a list of IPs. If you copy IPs into the inventory by hand, one replacement makes the list wrong. The clean way: Terraform emits <code>output</code> as JSON and a small script turns it into an inventory.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Packer casts an image (if used)</div><div class="lz-nsub">Output: a versioned image name or ID.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Terraform creates machines from it</div><div class="lz-nsub">Output: <code>output</code> with machine addresses. cloud-init opens SSH.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Generate the inventory</div><div class="lz-nsub">From the output, never typed.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ansible configures</div><div class="lz-nsub">Run it again any time to pull machines back into line.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Deploy the application</div><div class="lz-nsub">Compose pulls images, swaps containers, smoke test.</div></div></div>
</div>
<p>Also save <code>inventory.mjs</code> into the same folder:</p>
<pre><code class="language-javascript">// Turn "terraform output -json" into an Ansible inventory file.
import fs from 'node:fs';

const data = JSON.parse(fs.readFileSync(0, 'utf8'));
const lines = Object.entries(data.hosts.value)
  .map(([name, ip]) =&gt; &#96;&#36;{name} ansible_host=&#36;{ip} ansible_user=deploy&#96;);
const text = ['[labflow]', ...lines].join('&#92;n') + '&#92;n';
fs.writeFileSync('inventory.ini', text);
process.stdout.write(text);</code></pre>
<pre><code class="language-bash">terraform output -json | node inventory.mjs</code></pre>
<div class="out">[labflow]
web ansible_host=192.0.2.10 ansible_user=deploy
worker ansible_host=192.0.2.11 ansible_user=deploy</div>
<p>This is real Terraform output going through a real script. (The Ansible ecosystem also has <strong>dynamic inventory</strong> — plugins that ask the vendor API which machines exist.)</p>
<div class="callout warn"><p><strong>This inventory is only for <code>configure.mjs</code>.</strong> <code>192.0.2.10</code> and <code>.11</code> are documentation IPs with no machine behind them: give this file to <code>ansible-playbook</code> and the hosts are reported unreachable. <code>inventory.mjs</code> does not work with the hcloud example at the start either, because it reads an output named <code>hosts</code> while that example outputs <code>web_ip</code>. To run real Ansible, use the hand-written file from the section "Ansible configures the machine".</p></div>
<p>The authoring machine has no Ansible, so step 4 is <em>simulated</em>: each "machine" is a folder. The script reads the very <code>playbook.yml</code> above (you saved it in <code>iac-1-2/</code> in the Ansible section) and the <code>inventory.ini</code> just generated, and writes only when content differs.</p>
<p>Save as <code>configure.mjs</code> (in <code>iac-1-2/</code>):</p>
<pre><code class="language-javascript">// SIMULATION of a configuration run. Each "server" is a folder under hosts/.
// Reads the real playbook.yml and inventory.ini; understands only apt and copy.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu Ansible: khác mới changed, có changed mới chạy handler');
const [play] = yaml.load(fs.readFileSync('playbook.yml', 'utf8'));
const hosts = fs.readFileSync('inventory.ini', 'utf8').split('&#92;n')
  .filter((l) =&gt; l.includes('ansible_host=')).map((l) =&gt; l.split(' ')[0]);

for (const host of hosts) {
  const root = path.join('hosts', host);
  fs.mkdirSync(root, { recursive: true });
  const read = (f) =&gt; (fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), 'utf8') : '');
  const write = (f, s) =&gt; fs.writeFileSync(path.join(root, f), s);
  const notified = new Set();
  let ok = 0;
  let changed = 0;
  for (const task of play.tasks) {
    let diff = false;
    if (task['ansible.builtin.apt']) {
      const have = new Set(read('packages').split('&#92;n').filter(Boolean));
      const missing = task['ansible.builtin.apt'].name.filter((p) =&gt; !have.has(p));
      diff = missing.length &gt; 0;
      if (diff) write('packages', [...have, ...missing].join('&#92;n') + '&#92;n');
    } else if (task['ansible.builtin.copy']) {
      const { dest, content } = task['ansible.builtin.copy'];
      const file = path.basename(dest);
      diff = read(file) !== content;
      if (diff) write(file, content);
    } else {
      throw new Error(&#96;unsupported task: &#36;{task.name}&#96;);
    }
    if (diff) { changed += 1; if (task.notify) notified.add(task.notify); } else ok += 1;
    console.log(&#96;&#36;{host.padEnd(7)} &#36;{(diff ? 'changed' : 'ok').padEnd(8)} &#36;{task.name}&#96;);
  }
  for (const h of notified) console.log(&#96;&#36;{host.padEnd(7)} handler  &#36;{h}&#96;);
  console.log(&#96;&#36;{host.padEnd(7)} recap    ok=&#36;{ok} changed=&#36;{changed}&#96;);
}</code></pre>
<pre><code class="language-bash">node configure.mjs
node configure.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu Ansible: khác mới changed, có changed mới chạy handler
web     changed  Docker and the Compose plugin are installed
web     changed  Docker log rotation is configured
web     handler  Restart docker
web     recap    ok=0 changed=2
worker  changed  Docker and the Compose plugin are installed
worker  changed  Docker log rotation is configured
worker  handler  Restart docker
worker  recap    ok=0 changed=2

MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu Ansible: khác mới changed, có changed mới chạy handler
web     ok       Docker and the Compose plugin are installed
web     ok       Docker log rotation is configured
web     recap    ok=2 changed=0
worker  ok       Docker and the Compose plugin are installed
worker  ok       Docker log rotation is configured
worker  recap    ok=2 changed=0</div>
<p>The first output line is in Vietnamese: "SIMULATION (not real Ansible) — rule from the Ansible docs: changed only when different, handler only after a change". First run: everything is <code>changed</code> and handlers run. Second run: <code>changed=0</code>, nothing restarts. Now play someone editing <code>worker</code> by hand:</p>
<pre><code class="language-bash">echo '{}' &gt; hosts/worker/daemon.json
node configure.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu Ansible: khác mới changed, có changed mới chạy handler
web     ok       Docker and the Compose plugin are installed
web     ok       Docker log rotation is configured
web     recap    ok=2 changed=0
worker  ok       Docker and the Compose plugin are installed
worker  changed  Docker log rotation is configured
worker  handler  Restart docker
worker  recap    ok=1 changed=1</div>
<p>Only <code>worker</code> is repaired, and the handler runs only there. That is what configuration management does well: pulling living machines back into line. The simulation <em>ignores</em> SSH, permissions and real packages, and finishes one machine before the next (real Ansible runs each task across several machines).</p>

<h3>Stepping on toes: one thing, two owners</h3>
<p>The tools can do each other's work, so they are easy to mix up:</p>
<table>
<thead><tr><th>Overlap</th><th>Possible?</th><th>Prefer</th></tr></thead>
<tbody>
<tr><td>Terraform runs commands inside a machine with a <code>provisioner</code></td><td>Yes</td><td>Avoid. The Terraform docs advise exhausting alternatives first; the plan cannot show what the command will change</td></tr>
<tr><td>Ansible creates VMs with cloud modules (e.g. the <code>hetzner.hcloud</code> or <code>amazon.aws</code> collections)</td><td>Yes</td><td>Fine for small jobs; long-lived infrastructure that must drop leftovers suits Terraform (it has state)</td></tr>
<tr><td>cloud-init installs the whole software stack</td><td>Yes</td><td>Keep it small; it does not keep the machine right later</td></tr>
<tr><td>Packer pre-installs, or Ansible installs on the running machine</td><td>Both</td><td>Rarely changing, slow to install: into the image. Per-environment values (and secrets): at run time</td></tr>
</tbody>
</table>
<p>The most dangerous case is <strong>two tools managing the same thing</strong>. Say the Terraform side declares port 80 open and the Ansible playbook declares it closed:</p>
<p>Save as <code>two-owners.mjs</code> (also in <code>iac-1-2/</code>):</p>
<pre><code class="language-javascript">// SIMULATION: two tools both believe they own the same firewall setting.
console.log('MÔ PHỎNG (không phải Terraform/Ansible thật) — quy tắc: công cụ nào chạy sau thì giá trị của nó thắng');
const server = { open_ports: '22,80,443' };
const owners = [
  { tool: 'terraform-side', wants: '22,80,443' },
  { tool: 'ansible-side  ', wants: '22,443' },
];
for (let round = 1; round &lt;= 3; round += 1) {
  for (const { tool, wants } of owners) {
    const diff = server.open_ports !== wants;
    const before = server.open_ports;
    server.open_ports = wants;
    console.log(&#96;round &#36;{round}  &#36;{tool}  &#36;{diff ? &#96;changed  &#36;{before} -&gt; &#36;{wants}&#96; : 'ok'}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node two-owners.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Terraform/Ansible thật) — quy tắc: công cụ nào chạy sau thì giá trị của nó thắng
round 1  terraform-side  ok
round 1  ansible-side    changed  22,80,443 -&gt; 22,443
round 2  terraform-side  changed  22,443 -&gt; 22,80,443
round 2  ansible-side    changed  22,80,443 -&gt; 22,443
round 3  terraform-side  changed  22,443 -&gt; 22,80,443
round 3  ansible-side    changed  22,80,443 -&gt; 22,443</div>
<p>The first output line says "SIMULATION (not real Terraform/Ansible) — rule: whoever runs last wins". From round two every run is <code>changed</code>, and whether port 80 is open depends on who ran last. Neither tool reports a "conflict", because each only sees a machine that differs from its wish. (In real life a vendor firewall and <code>ufw</code> inside the machine are <em>two</em> separate layers; this simulation is about exactly <em>one</em> setting written by both sides.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "declare it in both places to be safe".</strong> Declaring twice adds no safety, it starts a tug-of-war. Avoid it: keep a table "this thing — which tool owns it" in the repository README, exactly one owner per thing.</p></div>

<h3>How cuongthai.com does these three jobs today</h3>
<table>
<thead><tr><th>Job</th><th>Today</th><th>Comment</th></tr></thead>
<tbody>
<tr><td>Provisioning (VPS, Cloudflare DNS, R2 bucket)</td><td>Built by hand</td><td>Candidate for Terraform, starting with DNS and R2</td></tr>
<tr><td>Machine configuration (SSH, Docker, nginx)</td><td>Done by hand on the VPS</td><td>Candidate for Ansible</td></tr>
<tr><td>Application image building</td><td>Built on a home machine, pushed to a registry, the VPS only pulls and swaps containers</td><td>Already immutable at the application layer</td></tr>
</tbody>
</table>
<p>One system can be mutable <em>and</em> immutable: containers are replaced while the VPS underneath is edited in place. Real stories show the boundaries:</p>
<ul>
<li><strong>18/08/2026:</strong> the backend image was built from the wrong Dockerfile; build, push and swap were all green, then the API returned 502 for about seven minutes. Immutability does <em>not</em> make an image correct. Run the image before pushing it.</li>
<li><strong>Building on the VPS</strong> once got killed by the operating system for running out of RAM (exit 137), and the build cache once swelled to 7.6 GB on the disk holding PostgreSQL. Building images elsewhere separates the factory from the home.</li>
<li><strong><code>deploy-nha.sh</code> never deployed nginx changes:</strong> the bind-mounted config file (attached straight from the host into the container) lives outside the image. What is not in the image needs another owner.</li>
<li><strong>An sshd drop-in named <code>70-</code> lost to <code>50-cloud-init</code>:</strong> the file was written but had no effect. A configuration tool reporting <code>changed</code> only proves it wrote; verify the effect, for example with <code>sshd -T</code>.</li>
</ul>
<div class="note-ct"><p><strong>When is it not needed yet?</strong> One VPS, one person, Compose and a script: keeping that works fine. Add Ansible when you have to rebuild the machine (or fear you cannot). Add Terraform when DNS records, buckets and rules are so many you no longer know who changed what. Packer and golden images pay off when machines are created often or many identical ones are needed; with one VPS, usually not yet.</p></div>

<h3>What if…, and the attacker's angle</h3>
<ul>
<li><strong>What if a 2 a.m. incident needs a fix right now on an immutable machine?</strong> The right path is to build the fix and replace. If you must hand-edit, write it down, put it into code, and still replace: otherwise the next replacement erases the fix.</li>
<li><strong>What if your SWP391 team project has one shared rented machine?</strong> A short playbook plus Compose is enough for the team to rebuild it. No machine image needed yet.</li>
<li><strong>What if Terraform replaces a machine but the inventory is old?</strong> Ansible configures the wrong address or cannot get in. Regenerate the inventory after every apply.</li>
</ul>
<div class="callout danger"><p><strong>Attacker's angle:</strong> an image gets copied many times, so whatever slips into it is copied too. SSH keys, <code>.env</code> files and tokens baked in at build time can be read by anyone who obtains the image. The foundation must be trustworthy as well: in March 2024 a backdoor was found in official upstream releases of the xz/liblzma library, aimed at sshd (CVE-2024-3094). Defence: take base images from official sources, pin versions, bake no secrets, scan and rebuild regularly. Replacing a machine from a clean image can wipe what an attacker installed on it, but does not help if the image or repository itself is tainted, and does not revoke leaked secrets.</p></div>

<h3>How it is done at a company</h3>
<p>In your first week on a project you usually inherit a repository someone else wrote. First, map out <em>who owns what</em>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Read the folder tree</span><span class="lz-d"><code>*.tf</code> is provisioning; <code>playbooks/</code>, <code>roles/</code> are configuration; <code>*.pkr.hcl</code> is image building.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ask whether machines are replaced or edited</span><span class="lz-d">That rule decides whether you may SSH in and change things.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Change through a pull request</span><span class="lz-d">With the plan (Terraform) or the <code>--check --diff</code> result (Ansible).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Run from CI with an approver</span><span class="lz-d">Not from a personal laptop against real environments.</span></div>
</div>
<p>Habits of teams doing it well: images are versioned and tested before use; no hand edits in the console (they create <strong>drift</strong> — reality diverging from code); dev and prod use separate state; <code>ansible-playbook --check --diff</code> or <code>terraform plan</code> runs on a schedule to detect drift, while fixing it is a separate, approved run (a real playbook run <em>changes</em> the machine, and with the playbook in this lesson it may also restart Docker); a runbook (operating manual) exists for replacing machines. The client may require AWS or Azure, Jenkins or GitLab; the three-job split stays, only tool names change.</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "How does Terraform differ from Ansible?"</strong><br>
Model answer: "Terraform mainly provisions resources through APIs and remembers them in state. Ansible mainly configures the inside of running machines over SSH. They are often chained."<br>
Follow-up: "Why can't Ansible replace Terraform for deleting leftover resources?" — Ansible keeps no state record; removal must be declared with <code>state: absent</code>.<br>
Common mistake: "Terraform can do nothing inside a machine and Ansible cannot create one". Both can; it is just not their strength.</p>
<p><strong>2. (Intern → 1 year) "What is immutable infrastructure, what do you gain and lose?"</strong><br>
Model answer: "You do not edit running machines; you replace them with ones from a new image. Gain: alike machines, easy rollback. Cost: a slower change loop and data must live outside the machine."<br>
Follow-up: "Why can it still drift?" — if people still SSH in to edit, or machines update packages on their own after birth.<br>
Common mistake: "using Docker makes the whole system immutable". Containers are replaced; the host may still be hand-edited.</p>
<p><strong>3. (1–2 years) "How does Ansible learn the IP of a machine Terraform just created?"</strong><br>
Model answer: "Export an <code>output</code> and generate the inventory, or use a dynamic inventory that queries the vendor API and filters by labels."<br>
Follow-up: "Why not have Terraform call Ansible from a provisioner?" — by default a provisioner runs only at creation, the plan cannot describe it, and a failure marks the resource as half-created.<br>
Common mistake: typing IPs into an inventory file in the repository.</p>
<p><strong>4. (3 years and up) "A team hand-edits 20 machines over SSH. Where do you move them, in what order?"</strong><br>
Model answer: "Inventory first. Write playbooks describing the current state, run <code>--check</code> to see which machines differ, converge small groups. Only then cast images for the machines that hold no data."<br>
Follow-up: "Why not replace everything with a golden image at once?" — without knowing what a machine holds, replacing it loses it.<br>
Common mistake: proposing a tool before asking what data the machines keep.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>iac-1-2/</code>, clean the state and fake folders: <code>terraform destroy -auto-approve</code> then <code>rm -rf hosts</code>. Then <code>terraform apply -auto-approve</code>, <code>terraform output -json | node inventory.mjs</code>, <code>node configure.mjs</code>.</li>
<li>In <code>main.tf</code>, add <code>batch = "192.0.2.12"</code> to the <code>servers</code> map. Run <code>plan</code> (read add/change/destroy), then <code>apply</code>, regenerate the inventory and run <code>configure.mjs</code> again.</li>
<li>In <code>fleet.mjs</code>, change the list <code>['s1', 's3']</code> to <code>['s1', 's2', 's3']</code> (s2 was reachable). Predict which fingerprints will match, then run.</li>
<li>Write 6 jobs of your project's server (for example open port 443, create a DNS record, install Docker) and name the owner of each: Terraform, cloud-init, Ansible, image or deploy script.</li>
<li>Clean up: <code>terraform destroy -auto-approve</code>.</li>
</ol><p><strong>Done when:</strong> step 2 plans <code>2 to add, 0 to change, 0 to destroy</code> and only <code>batch</code> has <code>changed=2</code> while <code>web</code> and <code>worker</code> have <code>changed=0</code>; in step 3 <code>s1</code> and <code>s2</code> share a code and <code>s3</code> still differs; in step 4 no job has two owners, and wherever you differ from the suggested answers below you can say why.</p></div>

<p><strong>Suggested answers for step 4</strong> (do your own first). How to sort: things created through a vendor API → Terraform; things needed <em>before</em> anyone can get into the machine → cloud-init; things inside the machine that must stay right over time → Ansible or the image; things done at every release → the deploy script.</p>
<table>
<thead><tr><th>Job</th><th>Suggested owner</th><th>Why</th></tr></thead>
<tbody>
<tr><td>Create a DNS record</td><td>Terraform</td><td>A resource at the DNS vendor, created through an API, outside the machine.</td></tr>
<tr><td>Create the user and SSH key the first time</td><td>cloud-init</td><td>Ansible cannot get in without them. If keys need changing later, hand ownership over to Ansible entirely; do not edit <code>user_data</code> (see the cloud-init trap).</td></tr>
<tr><td>Install Docker</td><td>Ansible (or the image)</td><td>Pick one. Long-lived machines: Ansible. Machines replaced often: bake it into the image.</td></tr>
<tr><td>Harden SSH (for example disable password login)</td><td>Ansible</td><td>Must stay right over time; verify the effect with <code>sshd -T</code>.</td></tr>
<tr><td>Open port 443 on the vendor firewall</td><td>Terraform</td><td>A layer outside the machine, configured through the API.</td></tr>
<tr><td>Open port 443 with <code>ufw</code> inside the machine</td><td>Ansible</td><td>A layer inside the machine. This is a <em>different</em> setting from the row above: state which layer, and if you use both they are two jobs.</td></tr>
<tr><td>Swap the container to the new version</td><td>deploy script</td><td>Changes with each release, not with the infrastructure.</td></tr>
</tbody>
</table>
<p>This is not the only right answer. What is required is that every setting has exactly one owner.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Provisioning</span><span class="v">Creating infrastructure resources through APIs.</span></div>
<div class="kv"><span class="k">Configuration management</span><span class="v">Keeping the inside of running machines as intended.</span></div>
<div class="kv"><span class="k">Image building</span><span class="v">Preparing a versioned mould to create machines from.</span></div>
<div class="kv"><span class="k">Golden image</span><span class="v">A pre-installed, pre-checked machine image shared by all.</span></div>
<div class="kv"><span class="k">Mutable</span><span class="v">Long-lived machines with changes piled on top.</span></div>
<div class="kv"><span class="k">Immutable</span><span class="v">Never edited, only replaced with a new version.</span></div>
<div class="kv"><span class="k">User data</span><span class="v">Instructions sent at creation time for cloud-init.</span></div>
<div class="kv"><span class="k">Inventory</span><span class="v">What Ansible reads to know which machines to enter.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Terraform creates resources, Ansible keeps the inside right, Packer casts images; cloud-init covers the first boot.</li>
<li>In a plan, <code>~</code> edits in place and <code>-/+</code> destroys then creates: read carefully before applying.</li>
<li>Immutable gives alike machines and easy rollback, at the price of a slower loop and data living elsewhere.</li>
<li>Join the tools with machine-readable output, never hand-copied IPs.</li>
<li>One owner per thing; with two owners every run says "changed".</li>
<li>One VPS with Compose and a script is fine; add a tool when the problem it solves really hurts.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/provisioners/syntax" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Terraform provisioners</span><span class="lc-sub">Why Terraform advises against running commands inside machines.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">The built-in resource and triggers_replace used here.</span></span>
</a>
<a class="link-card" href="https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/server.md" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">hcloud_server</span><span class="lc-sub">The arguments used by the provisioning example.</span></span>
</a>
<a class="link-card" href="https://github.com/hetznercloud/terraform-provider-hcloud/blob/v1.71.0/internal/server/resource.go" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">hcloud_server source (v1.71.0)</span><span class="lc-sub">The code that declares user_data as ForceNew.</span></span>
</a>
<a class="link-card" href="https://github.com/canonical/cloud-init/blob/main/doc/rtd/explanation/first_boot.rst" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">cloud-init — first boot</span><span class="lc-sub">How cloud-init detects a first boot and what runs again.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_handlers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Ansible handlers</span><span class="lc-sub">Handlers run only when a task reports changed.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/docs/intro" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Packer</span><span class="lc-sub">What Packer is and how an image build works.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/integrations/hashicorp/docker/latest/components/builder/docker" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Packer Docker builder</span><span class="lc-sub">image, commit and the docker-tag post-processor.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/bliki/ImmutableServer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧊</span>
  <span class="lc-body"><span class="lc-title">ImmutableServer (Martin Fowler)</span><span class="lc-sub">The immutable server idea and its trade-offs.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">xz-utils backdoor (oss-security)</span><span class="lc-sub">The original backdoor report of 29 March 2024.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · Cấp phát, quản lý cấu hình và dựng image</span>
<h2>Tạo ra máy, làm cho máy đúng, và đúc sẵn máy là ba công việc khác nhau</h2>
<p class="lead">Terraform, Ansible, Packer hay bị gọi chung là "công cụ IaC". Bài này trả lời: mỗi cái lo việc gì, chỗ nào chúng giẫm chân nhau, và khi nào nên sửa máy cũ, khi nào nên thay máy mới. Học xong, bạn xếp được từng việc trên một server vào đúng công cụ.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy lên VPS 13.1 — Compose trên VPS</a>: ảnh container chứa mã và môi trường chạy, không sửa tại chỗ; muốn đổi thì đổi tag rồi tạo lại container. Bài này không dạy lại Docker. Ta mang ý tưởng đó <em>xuống cả cái máy</em>, và đặt nó cạnh hai công việc còn lại.</p></div>
<p><strong>Cần chuẩn bị:</strong> Node 22 trở lên, Terraform đã cài ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1 — Dựng lab</a>, và ý "trạng thái mong muốn" ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">bài 1.1</a>. Phần chạy thật không cần tài khoản cloud.</p>

<h3>Ba người thợ của một căn nhà</h3>
<p>Muốn có một căn phòng trọ ở được, cần ba loại việc. Thợ xây <em>dựng</em> phòng: tường, cửa, đường điện. Người quản gia <em>sắp đặt</em> bên trong: kê giường, lắp rèm, mỗi tuần kiểm lại xem còn đúng không. Còn xưởng nhà lắp ghép thì <em>đúc sẵn</em> cả căn phòng đã có nội thất, chở tới là ở.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Provisioning (cấp phát)</span><span class="v">Tạo ra tài nguyên: máy ảo, mạng, bản ghi DNS, bucket (kho chứa tệp). Trước đó chúng chưa tồn tại.</span></div>
<div class="kv"><span class="k">Configuration management (quản lý cấu hình)</span><span class="v">Đưa phần bên trong một máy đang chạy về đúng ý: người dùng, gói phần mềm, tệp cấu hình, dịch vụ.</span></div>
<div class="kv"><span class="k">Image building (dựng image)</span><span class="v">Đóng gói sẵn một bản đĩa hay ảnh container đã cài đủ thứ, để máy mới sinh ra là đã đúng.</span></div>
<div class="kv"><span class="k">Image (ảnh/bản đúc)</span><span class="v">Cái khuôn để tạo máy hoặc container. Nó là tệp, chưa phải máy đang chạy.</span></div>
</div>
<p>Nhìn một server như các tầng chồng lên nhau. Đọc từ dưới lên:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ứng dụng</span><span class="lz-v">Next.js, Express, PostgreSQL, Redis. Đổi thường xuyên nhất. Ở đây: Docker Compose + script deploy.</span></div>
<div class="lz-layer"><span class="lz-k">Cấu hình trong máy</span><span class="lz-v">Docker đã cài, SSH đã siết, tường lửa, xoay vòng log. Việc của Ansible (quản lý cấu hình).</span></div>
<div class="lz-layer"><span class="lz-k">Image hệ điều hành</span><span class="lz-v">Bản đĩa gốc, ví dụ Ubuntu 24.04, hoặc bản bạn tự đúc. Việc của Packer (dựng image).</span></div>
<div class="lz-layer"><span class="lz-k">Tài nguyên hạ tầng</span><span class="lz-v">Máy ảo, địa chỉ IP, DNS, bucket. Việc của Terraform (cấp phát).</span></div>
</div>

<h3>Terraform tạo máy</h3>
<p><strong>Terraform</strong> (và bản mã nguồn mở anh em là OpenTofu) nói chuyện với <strong>API</strong> (cửa để chương trình ra lệnh) của nhà cung cấp. Phần phiên dịch cho từng nhà gọi là <strong>provider</strong> — như thợ chuyên từng hãng. Ví dụ dưới đây xin một máy ảo ở Hetzner Cloud, một nhà cung cấp VPS. Nhà cung cấp của bạn có thể khác; ý tưởng giữ nguyên.</p>
<pre><code class="language-text">terraform {
  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
  }
}

# Token lấy từ biến môi trường HCLOUD_TOKEN, không bao giờ viết trong mã.
provider "hcloud" {}

variable "server_type" {
  type = string
}

variable "ssh_key_name" {
  type = string
}

resource "hcloud_server" "web" {
  name        = "labflow-web"
  image       = "ubuntu-24.04"
  server_type = var.server_type
  ssh_keys    = [var.ssh_key_name]
  user_data   = file("&#36;{path.module}/cloud-init.yaml")
}

output "web_ip" {
  value = hcloud_server.web.ipv4_address
}</code></pre>
<p>Nếu muốn thử, lưu nó thành <code>main.tf</code> trong một thư mục riêng (đừng để chung với bài tập <code>terraform_data</code> phía sau). Đọc tệp: <code>required_providers</code> ghim đúng một phiên bản provider. <code>image</code> chọn bản đĩa gốc. <code>server_type</code> chọn cỡ máy. <code>ssh_keys</code> là tên khoá SSH đã khai sẵn ở nhà cung cấp. <code>user_data</code> là tờ hướng dẫn cho lần bật máy đầu (mục ngay sau). <code>output</code> đưa địa chỉ IP ra ngoài để công cụ khác dùng.</p>
<pre><code class="language-bash"><span class="tok-comment"># cần cloud-init.yaml (mục dưới) cùng thư mục, và token của một dự án thử</span>
export HCLOUD_TOKEN=...
terraform init
terraform plan -var server_type=... -var ssh_key_name=...</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider ngoài và không có tài khoản cloud) — trên máy bạn, cần thấy:</strong> <code>init</code> tải provider <code>hetznercloud/hcloud</code>; <code>plan</code> báo sẽ thêm một <code>hcloud_server.web</code> và chưa tạo gì. Tệp trên mới được kiểm định dạng bằng <code>terraform fmt -check</code>, chưa được <code>validate</code>. Đạt khi: plan có đúng 1 tài nguyên mới. Chỉ <code>apply</code> khi bạn chấp nhận trả tiền máy, và <code>destroy</code> sau khi thử.</p></div>
<p>Terraform biết máy <em>tồn tại</em>, cỡ nào, IP nào. Nó <strong>không</strong> nhìn vào trong máy: ai đó SSH vào gỡ Docker, <code>plan</code> vẫn không hay biết.</p>

<h3>cloud-init: tờ giấy dán trên cửa máy mới</h3>
<p><strong>cloud-init</strong> là chương trình có sẵn trong nhiều image Linux cho cloud. Lần đầu máy bật, nó đọc <strong>user data</strong> (dữ liệu người dùng gửi kèm khi tạo máy) và làm theo. Hãy để nó làm đúng phần "mở cửa": tạo người dùng, gắn khoá SSH, cài Python để Ansible vào được.</p>
<p>Lưu thành <code>cloud-init.yaml</code> (cạnh <code>main.tf</code> của hcloud):</p>
<pre><code class="language-yaml">#cloud-config
# Chỉ đủ để Ansible vào được: một người dùng, một khoá, Python.
users:
  - default
  - name: deploy
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - ssh-ed25519 REPLACE_WITH_YOUR_PUBLIC_KEY
package_update: true
packages:
  - python3</code></pre>
<p>Dòng <code>- default</code> giữ lại người dùng mặc định của image. Dòng <code>sudo</code> cho <code>deploy</code> chạy sudo không hỏi mật khẩu: tiện cho tự động hoá, nhưng ai lấy được khoá SSH là có luôn quyền root. Hãy cân nhắc, và thay chỗ <code>REPLACE_WITH_YOUR_PUBLIC_KEY</code> bằng khoá <em>công khai</em> của bạn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa <code>cloud-init.yaml</code> rồi chờ máy cũ đổi theo.</strong> Theo mã nguồn và tài liệu cloud-init, các phần tạo người dùng, cài gói, chạy <code>runcmd</code> chạy <em>một lần cho mỗi instance</em> (một máy cụ thể), không chạy lại ở các lần khởi động sau. Sửa tệp không tự cấu hình lại máy đang chạy. Còn Terraform thì sao? Với <code>hcloud_server</code> trong ví dụ trên (mã provider 1.71.0 khai <code>user_data</code> là <code>ForceNew</code>, tức đổi là phải tạo mới), đổi <code>user_data</code> làm plan ra <code>-/+</code>: <strong>xoá máy, tạo lại</strong>, dữ liệu trên đĩa của máy đó mất theo. Provider so mã băm của cả nội dung, nên sửa một dòng chú thích trong tệp cũng tính là đổi. Provider khác có thể khác, luôn đọc plan. Cách tránh: cloud-init chỉ lo lần đầu; thứ cần giữ đúng lâu dài thì giao cho Ansible hoặc đưa vào image.</p></div>
<p>Bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1</a> sẽ học kỹ cloud-init.</p>

<h3>Ansible cấu hình máy</h3>
<p><strong>Ansible</strong> là người quản gia: đăng nhập vào từng máy qua SSH, đi theo danh sách việc, việc nào đã xong thì bỏ qua. Danh sách việc gọi là <strong>playbook</strong>, mỗi việc là một <strong>task</strong>. Danh sách máy gọi là <strong>inventory</strong>. Máy bị điều khiển không cần cài phần mềm thường trú (agent), thường chỉ cần SSH và Python.</p>
<p>Lưu thành <code>playbook.yml</code> trong thư mục <code>iac-1-2/</code> (thư mục làm việc của bài; tạo nó nếu chưa có):</p>
<pre><code class="language-yaml">- name: Configure LabFlow servers
  hosts: labflow
  become: true
  tasks:
    - name: Docker and the Compose plugin are installed
      ansible.builtin.apt:
        name: [docker.io, docker-compose-v2]
        state: present
        update_cache: true

    - name: Docker log rotation is configured
      ansible.builtin.copy:
        dest: /etc/docker/daemon.json
        mode: "0644"
        content: |
          {"log-driver": "json-file", "log-opts": {"max-size": "10m", "max-file": "3"}}
      notify: Restart docker

  handlers:
    - name: Restart docker
      ansible.builtin.service:
        name: docker
        state: restarted</code></pre>
<p>Hai task mô tả hai điều phải đúng. <code>apt</code>: hai gói phải có mặt. <code>copy</code>: tệp phải có đúng nội dung này (<code>max-size</code> và <code>max-file</code> giới hạn dung lượng log). <code>notify</code> báo cho <strong>handler</strong> (việc chỉ chạy khi có thay đổi) khởi động lại Docker.</p>
<div class="callout danger"><p><strong>Cẩn thận trên máy đang phục vụ:</strong> mặc định, khởi động lại dịch vụ Docker làm các container đang chạy dừng theo (trừ khi đã bật <code>live-restore</code>), và cấu hình log mới trong <code>daemon.json</code> chỉ áp cho container được tạo sau đó. Playbook này dành cho máy lab hoặc lúc có cửa sổ bảo trì.</p></div>
<p><strong>Muốn chạy Ansible thật</strong> thì cần một máy thật: dùng máy ảo lab ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>. Bạn <em>tự viết</em> tệp <code>inventory.ini</code>, đặt máy dưới nhóm <code>[labflow]</code> (playbook ghi <code>hosts: labflow</code>) với IP của VM và một user SSH có quyền sudo. Để riêng một thư mục con, vì script ở mục "Chỗ giao nhau" sẽ ghi đè <code>inventory.ini</code> trong <code>iac-1-2/</code>. Đứng ở thư mục chứa <code>iac-1-2/</code>:</p>
<pre><code class="language-bash">mkdir -p iac-1-2/ansible-vm
cp iac-1-2/playbook.yml iac-1-2/ansible-vm/
cd iac-1-2/ansible-vm</code></pre>
<p>Lưu thành <code>inventory.ini</code> trong <code>ansible-vm/</code>, thay <code>REPLACE_WITH_VM_IP</code> bằng IP máy ảo của bạn:</p>
<pre><code class="language-text">[labflow]
iac-web ansible_host=REPLACE_WITH_VM_IP ansible_user=deploy ansible_ssh_private_key_file=~/.ssh/iac_lab</code></pre>
<p>Dòng trên theo máy Multipass của bài 0.1. Nếu bạn dùng Vagrant: user là <code>vagrant</code>, IP là <code>192.168.56.10</code>, khoá là đường dẫn <code>IdentityFile</code> đã lấy ở bài đó. Rồi chạy:</p>
<pre><code class="language-bash">ansible-playbook -i inventory.ini playbook.yml --check --diff
ansible-playbook -i inventory.ini playbook.yml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible) — trên máy bạn, cần thấy:</strong> lần chạy thật đầu tiên trên một máy ảo Ubuntu mới, hai task báo <code>changed</code> và handler chạy; chạy lần nữa thì dòng tổng kết có <code>changed=0</code> và handler không chạy. Ở <code>--check</code> trên máy trắng, task phụ thuộc gói chưa cài có thể báo lỗi vì chưa có gì được cài thật. Đạt khi: lần thứ hai <code>changed=0</code>.</p></div>

<h3>Packer đóng image</h3>
<p><strong>Packer</strong> của HashiCorp là công cụ tạo image theo cùng một công thức, ghi trong một tệp mô tả. Nó dựng một máy (hoặc container) tạm, chạy các bước cài đặt, chụp lại thành image, rồi bỏ máy tạm. Phần "dựng ở đâu" gọi là <strong>source</strong>; phần "cài gì" gọi là <strong>provisioner</strong> (bước cài đặt bên trong).</p>
<div class="callout warn"><p><strong>"Cùng công thức" chưa phải "giống hệt":</strong> các máy giống nhau khi cùng tạo từ <em>MỘT</em> image đã đúc. Đúc lại cùng tệp vào tháng sau có thể ra image khác, vì tag <code>ubuntu:24.04</code> và các gói mà <code>apt-get update</code> rồi <code>install nginx</code> lấy về đều đổi theo thời gian. Muốn lần đúc sau cũng giống thì phải ghim image gốc bằng <strong>digest</strong> (mã băm nội dung, dạng <code>ubuntu@sha256:…</code>) và ghim phiên bản gói (dạng <code>nginx=phiên-bản</code>). Tệp mẫu dưới đây chưa ghim hai thứ đó.</p></div>
<p>Lưu tệp dưới đây tên <code>labflow.pkr.hcl</code> vào một thư mục riêng. Ví dụ này dùng Docker làm nơi dựng, để bạn thử được trên máy mình mà không tốn tiền cloud:</p>
<pre><code class="language-text">packer {
  required_plugins {
    docker = {
      source  = "github.com/hashicorp/docker"
      version = "= 1.1.5"
    }
  }
}

variable "image_version" {
  type    = string
  default = "1"
}

source "docker" "ubuntu" {
  image  = "ubuntu:24.04"
  commit = true
}

build {
  sources = ["source.docker.ubuntu"]

  provisioner "shell" {
    inline = [
      "apt-get update",
      "DEBIAN_FRONTEND=noninteractive apt-get install -y nginx",
      "echo 'image_version=&#36;{var.image_version}' &gt; /etc/labflow-release",
    ]
  }

  post-processor "docker-tag" {
    repository = "labflow-base"
    tags       = [var.image_version]
  }
}</code></pre>
<pre><code class="language-bash">packer init .
packer validate .
packer build -var image_version=1 .
docker run --rm --entrypoint cat labflow-base:1 /etc/labflow-release</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Packer và không dùng Docker) — trên máy bạn, cần thấy:</strong> <code>init</code> tải plugin Docker bản 1.1.5; <code>build</code> kéo <code>ubuntu:24.04</code>, cài nginx, rồi gắn tag <code>labflow-base:1</code>; lệnh cuối in dòng <code>image_version=1</code>. Tệp mẫu mới được kiểm cách trình bày HCL, chưa qua <code>packer validate</code>. Đạt khi: build lại với <code>image_version=2</code> thì có thêm image tag <code>2</code>, còn tag <code>1</code> vẫn nguyên.</p></div>
<p>Image Docker ở đây là để tập. Khi đúc image <strong>máy ảo</strong> (thường gọi là golden image — bản đúc chuẩn), bạn đổi <code>source</code> sang loại của nhà cung cấp cloud. Packer cũng có provisioner gọi được playbook Ansible, nên một công thức cấu hình dùng được ở cả hai nơi. Bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">9.2</a> sẽ làm phần này.</p>
<p>Còn <code>Dockerfile</code> bạn đã quen? Nó cũng là dựng image, cho tầng ứng dụng.</p>

<h3>Đặt bốn thứ cạnh nhau</h3>
<table>
<thead><tr><th></th><th>Terraform</th><th>cloud-init</th><th>Ansible</th><th>Packer</th></tr></thead>
<tbody>
<tr><td>Việc chính</td><td>Cấp phát tài nguyên</td><td>Khởi tạo lần bật đầu</td><td>Quản lý cấu hình</td><td>Dựng image</td></tr>
<tr><td>Chạy khi nào</td><td>Khi hạ tầng cần đổi</td><td>Máy mới bật lần đầu</td><td>Mỗi lần bạn muốn máy đúng lại</td><td>Trước khi tạo máy</td></tr>
<tr><td>Làm việc với</td><td>API nhà cung cấp</td><td>Bên trong chính máy đó</td><td>Máy đang chạy, qua SSH</td><td>Máy tạm để đúc</td></tr>
<tr><td>Đầu ra</td><td>Tài nguyên + sổ state</td><td>Máy đã mở cửa</td><td>Máy đúng cấu hình</td><td>Một image có phiên bản</td></tr>
<tr><td>Phát hiện bị sửa tay trong máy</td><td>Không</td><td>Không</td><td>Có, với thứ playbook mô tả, khi bạn chạy lại</td><td>Không</td></tr>
</tbody>
</table>

<h3>Mutable vs immutable: sửa máy hay thay máy</h3>
<p><strong>Mutable</strong> (thay đổi được) nghĩa là máy sống lâu và được sửa tại chỗ, như căn nhà cũ cứ hỏng đâu sửa đó. <strong>Immutable</strong> (bất biến) nghĩa là máy đã chạy thì không sửa; muốn đổi thì đúc image mới, tạo máy mới, bỏ máy cũ. Giống đổi cả bình nước 20 lít thay vì châm thêm vào bình đang dùng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">mutable 1</span><span class="lz-t">Có máy cũ</span><span class="lz-d">Đã qua nhiều lần sửa, không ai nhớ hết.</span></div>
<div class="lz-step"><span class="lz-k">mutable 2</span><span class="lz-t">Chạy thay đổi lên nó</span><span class="lz-d">Playbook, apt upgrade, sửa tay.</span></div>
<div class="lz-step"><span class="lz-k">mutable 3</span><span class="lz-t">Vẫn máy đó</span><span class="lz-d">Lùi lại nghĩa là phải viết các bước đảo ngược.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">immutable 1</span><span class="lz-t">Đúc image v2</span><span class="lz-d">Một lần, thử trước khi dùng.</span></div>
<div class="lz-step"><span class="lz-k">immutable 2</span><span class="lz-t">Tạo máy mới từ v2</span><span class="lz-d">Chờ kiểm sức khoẻ đạt.</span></div>
<div class="lz-step"><span class="lz-k">immutable 3</span><span class="lz-t">Chuyển người dùng sang</span><span class="lz-d">Bỏ máy cũ. Lùi lại là tạo máy từ v1.</span></div>
</div>
<p>Mô phỏng dưới đây cho ba server đi qua ba đợt phát hành bằng hai cách. Trong đợt hai, <code>s2</code> không kết nối được; một đêm nào đó, ai đó chữa cháy trên <code>s3</code> và không ghi lại. Mỗi máy được tóm thành một <strong>dấu vân tay</strong> (mã băm ngắn của cấu hình): giống nhau thì mã giống nhau.</p>
<p>Vào thư mục làm việc <code>iac-1-2/</code> (nếu bạn đang ở trong <code>ansible-vm/</code> thì quay ra thư mục ban đầu trước), rồi lưu tệp <code>fleet.mjs</code> vào đó:</p>
<pre><code class="language-bash">mkdir -p iac-1-2 &amp;&amp; cd iac-1-2</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG: ba server, ba đợt phát hành, hai cách đưa thay đổi lên.
import { createHash } from 'node:crypto';

console.log('MÔ PHỎNG (không phải server thật) — quy tắc theo martinfowler.com/bliki/ImmutableServer.html');
const releases = [
  { node: '22', log_limit: 'none' },
  { node: '22', log_limit: '10m' },
  { node: '24', log_limit: '10m' },
];
const print = (s) =&gt; createHash('sha256')
  .update(JSON.stringify(Object.entries(s).sort())).digest('hex').slice(0, 8);
const show = (title, fleet) =&gt; {
  console.log(&#96;&#92;n&#36;{title}&#96;);
  for (const [name, s] of Object.entries(fleet)) console.log(&#96;  &#36;{name}  &#36;{print(s)}  &#36;{JSON.stringify(s)}&#96;);
};

// Mutable: sửa ngay trên các máy đang chạy.
const mutable = { s1: { ...releases[0] }, s2: { ...releases[0] }, s3: { ...releases[0] } };
for (const name of ['s1', 's3']) mutable[name].log_limit = '10m'; // s2 lúc đó không kết nối được
mutable.s3.debug_port = 'open'; // sửa tay lúc đêm, không ghi lại
for (const name of ['s1', 's2', 's3']) mutable[name].node = '24'; // đợt 3 chỉ nâng Node
show('MUTABLE after release 3', mutable);

// Immutable: mỗi đợt đúc một image, rồi thay mọi máy bằng nó.
const images = releases.map((r) =&gt; Object.freeze({ ...r }));
let immutable = {};
for (const image of images) immutable = { s1: { ...image }, s2: { ...image }, s3: { ...image } };
show('IMMUTABLE after release 3', immutable);

immutable = { s1: { ...images[1] }, s2: { ...images[1] }, s3: { ...images[1] } };
show('IMMUTABLE rolled back to image 2', immutable);</code></pre>
<pre><code class="language-bash">node fleet.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải server thật) — quy tắc theo martinfowler.com/bliki/ImmutableServer.html

MUTABLE after release 3
  s1  627c798f  {"node":"24","log_limit":"10m"}
  s2  69a3901e  {"node":"24","log_limit":"none"}
  s3  938bf56c  {"node":"24","log_limit":"10m","debug_port":"open"}

IMMUTABLE after release 3
  s1  627c798f  {"node":"24","log_limit":"10m"}
  s2  627c798f  {"node":"24","log_limit":"10m"}
  s3  627c798f  {"node":"24","log_limit":"10m"}

IMMUTABLE rolled back to image 2
  s1  ddfe1cb4  {"node":"22","log_limit":"10m"}
  s2  ddfe1cb4  {"node":"22","log_limit":"10m"}
  s3  ddfe1cb4  {"node":"22","log_limit":"10m"}</div>
<p>Ở nhánh mutable, cả ba máy đều "đã lên Node 24" nhưng ba dấu vân tay khác nhau. Nhìn phiên bản ứng dụng thì không thấy gì lạ. Ở nhánh immutable, ba máy trùng khít, và lùi về image 2 chỉ là chọn lại khuôn cũ. Mô phỏng <em>bỏ qua</em> thời gian đúc image, dữ liệu trên đĩa, việc chuyển lưu lượng, và giả định mọi máy đều được thay thành công.</p>
<table>
<thead><tr><th>Câu hỏi</th><th>Mutable</th><th>Immutable</th></tr></thead>
<tbody>
<tr><td>Sửa một dòng cấu hình</td><td>Nhanh: chạy playbook</td><td>Chậm hơn: đúc lại, thay máy</td></tr>
<tr><td>Các máy có giống nhau không</td><td>Dễ trôi dạt theo thời gian</td><td>Giống nhau lúc mới sinh ra, nếu không ai sửa sau đó</td></tr>
<tr><td>Quay lui</td><td>Phải tự viết bước ngược</td><td>Dùng lại image trước (dữ liệu và cấu trúc CSDL thì không tự lùi)</td></tr>
<tr><td>Dữ liệu trên đĩa máy</td><td>Vẫn nằm đó</td><td>Mất cùng máy, nên phải để ở nơi khác</td></tr>
<tr><td>Vá lỗ hổng</td><td>Cập nhật tại chỗ</td><td>Phải đúc lại và thay; image cũ không tự lành</td></tr>
</tbody>
</table>
<p><strong>Dữ liệu là chỗ quyết định.</strong> Máy web không giữ dữ liệu riêng thì thay thoải mái. Máy đang chứa PostgreSQL trên đĩa của nó thì không được thay kiểu đó khi chưa tách dữ liệu ra ổ đĩa riêng hay dịch vụ riêng, và chưa diễn tập phục hồi.</p>

<h3>Chạy thật: Terraform sửa tại chỗ hay thay mới</h3>
<p>Giờ nhìn đúng hai kiểu đó trong plan. <code>terraform_data</code> là tài nguyên dựng sẵn, không tạo gì ngoài đời, nên ta dùng nó đóng vai "máy" và "cấu hình của máy". Lưu ý vai: trong thực tế, tầng cấu hình thường do Ansible lo; ở đây Terraform đóng cả hai vai chỉ để bạn thấy quan hệ giữa hai tầng.</p>
<p>Vẫn trong thư mục <code>iac-1-2</code>, cài thư viện đọc YAML (dùng ở phần mô phỏng cấu hình):</p>
<pre><code class="language-bash">npm install js-yaml@4</code></pre>
<p>Lưu tệp <code>main.tf</code> này vào cùng thư mục:</p>
<pre><code class="language-text">variable "servers" {
  type    = map(string)
  default = { web = "192.0.2.10", worker = "192.0.2.11" }
}

variable "image_version" {
  type    = string
  default = "labflow-base-1"
}

variable "log_max_size" {
  type    = string
  default = "10m"
}

# Tầng 1, cấp phát: cái máy. Image khác nghĩa là máy MỚI.
resource "terraform_data" "server" {
  for_each         = var.servers
  triggers_replace = var.image_version
  input            = { ip = each.value, image = var.image_version }
}

# Tầng 2, cấu hình: sửa tại chỗ, làm lại khi máy là máy mới.
resource "terraform_data" "config" {
  for_each         = var.servers
  triggers_replace = terraform_data.server[each.key].id
  input            = { log_max_size = var.log_max_size }
}

output "hosts" {
  value = { for name, s in terraform_data.server : name =&gt; s.output.ip }
}</code></pre>
<p>Hai địa chỉ <code>192.0.2.x</code> thuộc dải dành riêng cho tài liệu, không phải máy thật. <code>triggers_replace</code> nghĩa là: giá trị này đổi thì xoá tài nguyên và tạo cái mới.</p>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve</code></pre>
<div class="out">Plan: 4 to add, 0 to change, 0 to destroy.
…
terraform_data.server["worker"]: Creating...
terraform_data.server["web"]: Creation complete after 0s [id=e0a635db-5a31-cd5a-6de4-d27c128713c5]
terraform_data.server["worker"]: Creation complete after 0s [id=03834b8a-9a0a-0676-be3e-c63c95708919]
terraform_data.config["worker"]: Creating...
terraform_data.config["web"]: Creating...
terraform_data.config["worker"]: Creation complete after 0s [id=1ac2782a-542c-dd52-00ab-28c345b04c7c]
terraform_data.config["web"]: Creation complete after 0s [id=dd0ea12f-77a7-1e1b-49e7-79b70d46ff24]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
…
hosts = {
  "web" = "192.0.2.10"
  "worker" = "192.0.2.11"
}</div>
<p>Đổi một thông số cấu hình (log 10 MB thành 20 MB):</p>
<pre><code class="language-bash">terraform plan -var log_max_size=20m</code></pre>
<div class="out">  # terraform_data.config["web"] will be updated in-place
  ~ resource "terraform_data" "config" {
        id               = "dd0ea12f-77a7-1e1b-49e7-79b70d46ff24"
      ~ input            = {
          ~ log_max_size = "10m" -&gt; "20m"
        }
      ~ output           = {
          - log_max_size = "10m"
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
…
Plan: 0 to add, 2 to change, 0 to destroy.</div>
<p>Dấu <code>~</code>: <strong>sửa tại chỗ</strong>. <code>id</code> giữ nguyên, máy không bị đụng. Đây là hình ảnh của mutable. Giờ đổi image:</p>
<pre><code class="language-bash">terraform plan -var image_version=labflow-base-2</code></pre>
<div class="out">  # terraform_data.config["web"] must be replaced
-/+ resource "terraform_data" "config" {
      ~ id               = "dd0ea12f-77a7-1e1b-49e7-79b70d46ff24" -&gt; (known after apply)
      ~ output           = {
          - log_max_size = "10m"
        } -&gt; (known after apply)
      ~ triggers_replace = "e0a635db-5a31-cd5a-6de4-d27c128713c5" -&gt; (known after apply) # forces replacement
        # (1 unchanged attribute hidden)
…
  # terraform_data.server["web"] must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "e0a635db-5a31-cd5a-6de4-d27c128713c5" -&gt; (known after apply)
      ~ input            = {
          ~ image = "labflow-base-1" -&gt; "labflow-base-2"
            # (1 unchanged attribute hidden)
        }
      ~ output           = {
          - image = "labflow-base-1"
          - ip    = "192.0.2.10"
        } -&gt; (known after apply)
      ~ triggers_replace = "labflow-base-1" -&gt; "labflow-base-2"
…
Plan: 4 to add, 0 to change, 4 to destroy.</div>
<p>Dấu <code>-/+</code>: <strong>xoá rồi tạo lại</strong>, và <code>id</code> sẽ là mã mới. Máy mới kéo theo cấu hình phải làm lại từ đầu (<code>config</code> cũng <code>-/+</code>). Đây là hình ảnh của immutable. Để ý thứ tự "destroy rồi mới create": với máy thật, khoảng giữa là lúc dịch vụ ngừng. Cách đảo thứ tự (<code>create_before_destroy</code>) học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>.</p>
<div class="callout warn"><p><strong>Chỗ mô hình khác thực tế:</strong> máy ở đây giữ nguyên IP sau khi thay vì IP do ta gõ vào. Máy ảo thật được tạo lại có thể nhận IP khác và có khoá máy chủ SSH (host key) mới. Mọi thứ trỏ vào máy cũ (DNS, inventory, <code>known_hosts</code>) phải đi theo.</p></div>
<pre><code class="language-bash">terraform apply -auto-approve -var image_version=labflow-base-2
terraform graph</code></pre>
<div class="out">terraform_data.config["worker"]: Destroying... [id=1ac2782a-542c-dd52-00ab-28c345b04c7c]
terraform_data.config["worker"]: Destruction complete after 0s
terraform_data.config["web"]: Destroying... [id=dd0ea12f-77a7-1e1b-49e7-79b70d46ff24]
terraform_data.config["web"]: Destruction complete after 0s
terraform_data.server["worker"]: Destroying... [id=03834b8a-9a0a-0676-be3e-c63c95708919]
terraform_data.server["web"]: Destroying... [id=e0a635db-5a31-cd5a-6de4-d27c128713c5]
terraform_data.server["worker"]: Destruction complete after 0s
terraform_data.server["web"]: Destruction complete after 0s
terraform_data.server["worker"]: Creating...
terraform_data.server["web"]: Creating...
terraform_data.server["worker"]: Creation complete after 0s [id=d103cb5c-ddf2-a42c-7bc7-bc973f590434]
terraform_data.server["web"]: Creation complete after 0s [id=98ef170f-694d-d08c-80ef-1f050f28c912]
terraform_data.config["web"]: Creating...
terraform_data.config["worker"]: Creating...
terraform_data.config["web"]: Creation complete after 0s [id=e1b88ee4-6146-9316-32d6-45c75189aeaa]
terraform_data.config["worker"]: Creation complete after 0s [id=9f6d0f11-83c5-0c9e-bd88-042b5a44f966]

Apply complete! Resources: 4 added, 0 changed, 4 destroyed.</div>
<p>Đọc <code>A -&gt; B</code> là "A phụ thuộc B": <code>config</code> phụ thuộc <code>server</code>. (Output của 1.5.7; từ Terraform 1.7 thêm <code>-type=plan</code> mới thấy các dòng <code>var.*</code>.) Vì thế lúc thay, cấu hình bị gỡ trước, máy bị gỡ sau; lúc tạo thì ngược lại.</p>
<div class="out">digraph {
…
		"[root] terraform_data.config (expand)" -&gt; "[root] terraform_data.server (expand)"
…
		"[root] terraform_data.server (expand)" -&gt; "[root] var.image_version"</div>

<h3>Chỗ giao nhau: bàn giao từ Terraform sang Ansible</h3>
<p>Terraform vừa tạo máy và biết IP. Ansible cần danh sách IP. Nếu bạn chép tay IP vào inventory, một lần thay máy là danh sách sai. Cách sạch: Terraform xuất <code>output</code> dạng JSON, một script nhỏ biến nó thành inventory.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Packer đúc image (nếu dùng)</div><div class="lz-nsub">Đầu ra: tên hoặc ID image có phiên bản.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Terraform tạo máy từ image đó</div><div class="lz-nsub">Đầu ra: <code>output</code> chứa địa chỉ máy. cloud-init mở cửa SSH.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sinh inventory</div><div class="lz-nsub">Từ output, không gõ tay.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ansible cấu hình</div><div class="lz-nsub">Chạy lại bất cứ lúc nào để kéo máy về đúng.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Deploy ứng dụng</div><div class="lz-nsub">Compose kéo ảnh, tráo container, smoke test.</div></div></div>
</div>
<p>Lưu thêm <code>inventory.mjs</code> vào cùng thư mục:</p>
<pre><code class="language-javascript">// Biến "terraform output -json" thành tệp inventory cho Ansible.
import fs from 'node:fs';

const data = JSON.parse(fs.readFileSync(0, 'utf8'));
const lines = Object.entries(data.hosts.value)
  .map(([name, ip]) =&gt; &#96;&#36;{name} ansible_host=&#36;{ip} ansible_user=deploy&#96;);
const text = ['[labflow]', ...lines].join('&#92;n') + '&#92;n';
fs.writeFileSync('inventory.ini', text);
process.stdout.write(text);</code></pre>
<pre><code class="language-bash">terraform output -json | node inventory.mjs</code></pre>
<div class="out">[labflow]
web ansible_host=192.0.2.10 ansible_user=deploy
worker ansible_host=192.0.2.11 ansible_user=deploy</div>
<p>Đây là output Terraform thật, qua một script thật. (Hệ sinh thái Ansible còn có <strong>dynamic inventory</strong> — plugin tự hỏi API nhà cung cấp xem đang có máy nào.)</p>
<div class="callout warn"><p><strong>Inventory này chỉ dùng cho <code>configure.mjs</code>.</strong> <code>192.0.2.10</code> và <code>.11</code> là IP tài liệu, không có máy nào ở đó: đưa tệp này cho <code>ansible-playbook</code> thì máy báo unreachable. <code>inventory.mjs</code> cũng không dùng được cho ví dụ hcloud ở đầu bài, vì nó đọc output tên <code>hosts</code>, còn ví dụ đó xuất <code>web_ip</code>. Chạy Ansible thật thì dùng tệp tự viết ở mục "Ansible cấu hình máy".</p></div>
<p>Máy soạn không có Ansible, nên bước 4 ta <em>mô phỏng</em>: mỗi "máy" là một thư mục. Script đọc đúng <code>playbook.yml</code> ở trên (bạn đã lưu nó trong <code>iac-1-2/</code> ở mục Ansible) và <code>inventory.ini</code> vừa sinh, rồi chỉ ghi khi nội dung khác.</p>
<p>Lưu thành <code>configure.mjs</code> (trong <code>iac-1-2/</code>):</p>
<pre><code class="language-javascript">// MÔ PHỎNG một lượt cấu hình. Mỗi "server" là một thư mục trong hosts/.
// Đọc đúng playbook.yml và inventory.ini; chỉ hiểu apt và copy.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu Ansible: khác mới changed, có changed mới chạy handler');
const [play] = yaml.load(fs.readFileSync('playbook.yml', 'utf8'));
const hosts = fs.readFileSync('inventory.ini', 'utf8').split('&#92;n')
  .filter((l) =&gt; l.includes('ansible_host=')).map((l) =&gt; l.split(' ')[0]);

for (const host of hosts) {
  const root = path.join('hosts', host);
  fs.mkdirSync(root, { recursive: true });
  const read = (f) =&gt; (fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), 'utf8') : '');
  const write = (f, s) =&gt; fs.writeFileSync(path.join(root, f), s);
  const notified = new Set();
  let ok = 0;
  let changed = 0;
  for (const task of play.tasks) {
    let diff = false;
    if (task['ansible.builtin.apt']) {
      const have = new Set(read('packages').split('&#92;n').filter(Boolean));
      const missing = task['ansible.builtin.apt'].name.filter((p) =&gt; !have.has(p));
      diff = missing.length &gt; 0;
      if (diff) write('packages', [...have, ...missing].join('&#92;n') + '&#92;n');
    } else if (task['ansible.builtin.copy']) {
      const { dest, content } = task['ansible.builtin.copy'];
      const file = path.basename(dest);
      diff = read(file) !== content;
      if (diff) write(file, content);
    } else {
      throw new Error(&#96;unsupported task: &#36;{task.name}&#96;);
    }
    if (diff) { changed += 1; if (task.notify) notified.add(task.notify); } else ok += 1;
    console.log(&#96;&#36;{host.padEnd(7)} &#36;{(diff ? 'changed' : 'ok').padEnd(8)} &#36;{task.name}&#96;);
  }
  for (const h of notified) console.log(&#96;&#36;{host.padEnd(7)} handler  &#36;{h}&#96;);
  console.log(&#96;&#36;{host.padEnd(7)} recap    ok=&#36;{ok} changed=&#36;{changed}&#96;);
}</code></pre>
<pre><code class="language-bash">node configure.mjs
node configure.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu Ansible: khác mới changed, có changed mới chạy handler
web     changed  Docker and the Compose plugin are installed
web     changed  Docker log rotation is configured
web     handler  Restart docker
web     recap    ok=0 changed=2
worker  changed  Docker and the Compose plugin are installed
worker  changed  Docker log rotation is configured
worker  handler  Restart docker
worker  recap    ok=0 changed=2

MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu Ansible: khác mới changed, có changed mới chạy handler
web     ok       Docker and the Compose plugin are installed
web     ok       Docker log rotation is configured
web     recap    ok=2 changed=0
worker  ok       Docker and the Compose plugin are installed
worker  ok       Docker log rotation is configured
worker  recap    ok=2 changed=0</div>
<p>Lần đầu: mọi thứ <code>changed</code>, handler chạy. Lần hai: <code>changed=0</code>, không khởi động lại gì. Giờ giả làm người sửa tay trên <code>worker</code>:</p>
<pre><code class="language-bash">echo '{}' &gt; hosts/worker/daemon.json
node configure.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo tài liệu Ansible: khác mới changed, có changed mới chạy handler
web     ok       Docker and the Compose plugin are installed
web     ok       Docker log rotation is configured
web     recap    ok=2 changed=0
worker  ok       Docker and the Compose plugin are installed
worker  changed  Docker log rotation is configured
worker  handler  Restart docker
worker  recap    ok=1 changed=1</div>
<p>Chỉ <code>worker</code> bị sửa lại, và handler chỉ chạy ở đó. Đó là việc quản lý cấu hình làm tốt: kéo máy đang sống về đúng. Mô phỏng <em>bỏ qua</em> SSH, quyền, gói thật, và chạy hết máy này tới máy kia (Ansible thật chạy từng task trên nhiều máy).</p>

<h3>Chỗ giẫm chân: một thứ, hai chủ</h3>
<p>Các công cụ làm được cả việc của nhau, nên dễ lẫn:</p>
<table>
<thead><tr><th>Chồng lấn</th><th>Làm được không</th><th>Nên chọn</th></tr></thead>
<tbody>
<tr><td>Terraform chạy lệnh trong máy bằng <code>provisioner</code></td><td>Được</td><td>Tránh. Tài liệu Terraform khuyên thử hết cách khác trước; plan không cho biết lệnh sẽ đổi gì</td></tr>
<tr><td>Ansible tạo máy ảo bằng module cloud (ví dụ collection <code>hetzner.hcloud</code>, <code>amazon.aws</code>)</td><td>Được</td><td>Hợp cho việc nhỏ; hạ tầng sống lâu cần biết xoá thứ thừa thì dùng Terraform (có state)</td></tr>
<tr><td>cloud-init cài cả bộ phần mềm</td><td>Được</td><td>Giữ nhỏ; nó không giữ máy đúng về sau</td></tr>
<tr><td>Packer cài sẵn, hay Ansible cài lúc máy đã chạy</td><td>Cả hai</td><td>Thứ ít đổi và cài lâu: đưa vào image. Thứ đổi theo môi trường (và bí mật): đưa vào lúc chạy</td></tr>
</tbody>
</table>
<p>Nguy hiểm nhất là <strong>hai công cụ cùng quản một thứ</strong>. Giả sử bên Terraform khai tường lửa mở cổng 80, còn playbook bên Ansible khai đóng:</p>
<p>Lưu thành <code>two-owners.mjs</code> (cũng trong <code>iac-1-2/</code>):</p>
<pre><code class="language-javascript">// MÔ PHỎNG: hai công cụ đều tưởng mình làm chủ cùng một thiết lập tường lửa.
console.log('MÔ PHỎNG (không phải Terraform/Ansible thật) — quy tắc: công cụ nào chạy sau thì giá trị của nó thắng');
const server = { open_ports: '22,80,443' };
const owners = [
  { tool: 'terraform-side', wants: '22,80,443' },
  { tool: 'ansible-side  ', wants: '22,443' },
];
for (let round = 1; round &lt;= 3; round += 1) {
  for (const { tool, wants } of owners) {
    const diff = server.open_ports !== wants;
    const before = server.open_ports;
    server.open_ports = wants;
    console.log(&#96;round &#36;{round}  &#36;{tool}  &#36;{diff ? &#96;changed  &#36;{before} -&gt; &#36;{wants}&#96; : 'ok'}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node two-owners.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Terraform/Ansible thật) — quy tắc: công cụ nào chạy sau thì giá trị của nó thắng
round 1  terraform-side  ok
round 1  ansible-side    changed  22,80,443 -&gt; 22,443
round 2  terraform-side  changed  22,443 -&gt; 22,80,443
round 2  ansible-side    changed  22,80,443 -&gt; 22,443
round 3  terraform-side  changed  22,443 -&gt; 22,80,443
round 3  ansible-side    changed  22,80,443 -&gt; 22,443</div>
<p>Từ vòng hai, lần chạy nào cũng <code>changed</code>, và cổng 80 mở hay đóng tuỳ ai chạy sau. Không công cụ nào báo "có xung đột", vì mỗi bên chỉ thấy máy bị lệch so với ý mình. (Ngoài đời, tường lửa của nhà cung cấp và <code>ufw</code> trong máy là <em>hai</em> lớp khác nhau; mô phỏng này nói về đúng <em>một</em> thiết lập bị hai bên ghi.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "cứ khai ở cả hai nơi cho chắc".</strong> Khai trùng không làm chắc hơn, nó làm hai bên giằng co. Cách tránh: viết một bảng "thứ này — công cụ nào làm chủ" ngay trong README của repo, mỗi thứ đúng một chủ.</p></div>

<h3>cuongthai.com đang làm ba việc này thế nào</h3>
<table>
<thead><tr><th>Công việc</th><th>Hiện tại</th><th>Nhận xét</th></tr></thead>
<tbody>
<tr><td>Cấp phát (VPS, DNS Cloudflare, bucket R2)</td><td>Dựng tay</td><td>Ứng viên cho Terraform, bắt đầu từ DNS và R2</td></tr>
<tr><td>Cấu hình máy (SSH, Docker, nginx)</td><td>Làm tay trên VPS</td><td>Ứng viên cho Ansible</td></tr>
<tr><td>Dựng image ứng dụng</td><td>Build ở máy nhà, đẩy lên registry, VPS chỉ kéo và tráo container</td><td>Đã theo kiểu bất biến ở tầng ứng dụng</td></tr>
</tbody>
</table>
<p>Một hệ có thể <em>vừa</em> mutable <em>vừa</em> immutable: container được thay mới, còn cái VPS bên dưới được sửa tại chỗ. Mấy chuyện thật cho thấy ranh giới:</p>
<ul>
<li><strong>18/08/2026:</strong> ảnh backend dựng nhầm Dockerfile; build, đẩy, tráo đều xanh rồi API trả 502 khoảng bảy phút. Bất biến <em>không</em> làm image đúng. Image phải được chạy thử trước khi đẩy.</li>
<li><strong>Build ngay trên VPS</strong> từng bị hệ điều hành giết vì hết RAM (exit 137), cache build từng phình 7,6 GB trên đĩa chứa PostgreSQL. Dựng image ở nơi khác là tách việc "đúc" khỏi máy "ở".</li>
<li><strong><code>deploy-nha.sh</code> chưa bao giờ deploy thay đổi nginx:</strong> tệp cấu hình bind-mount (gắn thẳng từ máy vào container) nằm ngoài ảnh. Thứ không nằm trong image thì phải có người khác làm chủ.</li>
<li><strong>Drop-in sshd tên <code>70-</code> thua <code>50-cloud-init</code>:</strong> tệp đã ghi nhưng không có hiệu lực. Công cụ cấu hình báo <code>changed</code> chỉ chứng minh đã ghi; phải kiểm hiệu lực, ví dụ bằng <code>sshd -T</code>.</li>
</ul>
<div class="note-ct"><p><strong>Khi nào chưa cần?</strong> Một VPS, một người, Compose và script: giữ nguyên cũng chạy tốt. Nên thêm Ansible khi bạn phải dựng lại máy (hoặc sợ không dựng lại được). Nên thêm Terraform khi DNS, bucket, quy tắc đã nhiều tới mức không nhớ ai sửa gì. Packer và golden image đáng công khi tạo máy thường xuyên hoặc cần nhiều máy giống hệt nhau; với một VPS thì thường là chưa.</p></div>

<h3>Nếu… thì sao, và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu sự cố lúc 2 giờ sáng cần sửa ngay trên máy bất biến?</strong> Đường đúng là đúc bản sửa và thay máy. Nếu buộc phải sửa tay, ghi lại, đưa vào mã, rồi vẫn thay máy: không thì lần thay sau bản sửa biến mất.</li>
<li><strong>Nếu đồ án SWP391 chỉ có một máy thuê chung?</strong> Một playbook ngắn cộng Compose là đủ để cả nhóm dựng lại. Chưa cần đúc image máy.</li>
<li><strong>Nếu Terraform thay máy mà inventory vẫn là bản cũ?</strong> Ansible cấu hình nhầm địa chỉ hoặc không vào được. Sinh inventory lại sau mỗi apply.</li>
</ul>
<div class="callout danger"><p><strong>Góc kẻ xấu:</strong> image là thứ được nhân bản, nên cái gì lọt vào image cũng được nhân bản theo. Khoá SSH, tệp <code>.env</code>, token nhét vào lúc đúc thì ai lấy được image đều đọc được. Phần nền cũng phải tin được: tháng 03/2024, cửa hậu được phát hiện trong bản phát hành chính thức của thư viện xz/liblzma, nhắm vào sshd (CVE-2024-3094). Cách phòng: lấy image gốc từ nguồn chính thức, ghim phiên bản, không đúc bí mật vào image, quét và đúc lại định kỳ. Thay máy từ image sạch có thể xoá thứ kẻ tấn công cài trên máy, nhưng không giúp gì nếu chính image hay repo đã bị cài, và không thu hồi bí mật đã lộ.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu ở dự án, bạn thường nhận một repo người khác viết. Việc đầu tiên là vẽ ra <em>ai làm chủ cái gì</em>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đọc cây thư mục</span><span class="lz-d"><code>*.tf</code> là cấp phát; <code>playbooks/</code>, <code>roles/</code> là cấu hình; <code>*.pkr.hcl</code> là dựng image.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Hỏi máy được thay hay được sửa</span><span class="lz-d">Quy ước này quyết định bạn có được SSH vào chỉnh hay không.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đổi qua pull request</span><span class="lz-d">Kèm bản plan (Terraform) hoặc kết quả <code>--check --diff</code> (Ansible).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chạy từ CI có người duyệt</span><span class="lz-d">Không chạy từ laptop cá nhân vào môi trường thật.</span></div>
</div>
<p>Thói quen hay gặp ở đội làm tốt: image có phiên bản và được thử trước khi dùng; không sửa tay trên console (sửa tay sinh <strong>drift</strong> — thực tế lệch khỏi mã); môi trường dev và prod dùng state riêng; chạy <code>ansible-playbook --check --diff</code> hoặc <code>terraform plan</code> định kỳ để phát hiện lệch, còn sửa thì chạy riêng, có duyệt (chạy playbook thật là <em>sửa</em> máy, với playbook trong bài còn có thể khởi động lại Docker); có runbook (sổ tay xử lý) cho việc thay máy. Khách hàng có thể bắt dùng AWS hay Azure, Jenkins hay GitLab; cách chia ba việc vẫn thế, chỉ tên công cụ đổi.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Terraform khác Ansible thế nào?"</strong><br>
Trả lời mẫu: "Terraform chủ yếu cấp phát tài nguyên qua API và nhớ chúng trong state. Ansible chủ yếu cấu hình bên trong máy đang chạy qua SSH. Hai cái thường nối tiếp nhau."<br>
Đào sâu: "Vì sao Ansible không thay được Terraform khi cần xoá tài nguyên thừa?" — Ansible không có sổ state; muốn gỡ phải khai <code>state: absent</code>.<br>
Lỗi hay gặp: nói "Terraform không làm được gì trong máy, Ansible không tạo được máy". Cả hai đều làm được, chỉ không phải thế mạnh.</p>
<p><strong>2. (Intern → 1 năm) "Immutable infrastructure là gì, được gì, mất gì?"</strong><br>
Trả lời mẫu: "Không sửa máy đang chạy mà thay bằng máy từ image mới. Được: các máy giống nhau, quay lui dễ. Mất: vòng đổi chậm hơn, dữ liệu phải để ngoài máy."<br>
Đào sâu: "Vì sao vẫn có thể trôi dạt?" — nếu còn SSH vào sửa, hoặc máy tự cập nhật gói sau khi sinh.<br>
Lỗi hay gặp: "dùng Docker là đã immutable cả hệ". Container thì thay, máy chủ bên dưới có thể vẫn sửa tay.</p>
<p><strong>3. (1–2 năm) "Làm sao Ansible biết IP máy Terraform vừa tạo?"</strong><br>
Trả lời mẫu: "Xuất <code>output</code> rồi sinh inventory, hoặc dùng dynamic inventory hỏi API nhà cung cấp, lọc theo nhãn."<br>
Đào sâu: "Vì sao không để Terraform gọi Ansible bằng provisioner?" — provisioner mặc định chỉ chạy lúc tạo, plan không mô tả được, hỏng thì tài nguyên bị đánh dấu tạo dở.<br>
Lỗi hay gặp: chép tay IP vào tệp inventory trong repo.</p>
<p><strong>4. (3 năm trở lên) "Đội đang SSH sửa tay 20 máy. Bạn chuyển sang đâu, theo thứ tự nào?"</strong><br>
Trả lời mẫu: "Kiểm kê trước. Viết playbook mô tả hiện trạng, chạy <code>--check</code> để thấy máy nào lệch, hội tụ từng nhóm nhỏ. Sau đó mới đúc image cho nhóm máy không giữ dữ liệu."<br>
Đào sâu: "Vì sao không thay hết bằng golden image ngay?" — chưa biết máy đang chứa gì thì thay là mất.<br>
Lỗi hay gặp: đề xuất công cụ trước khi hỏi máy giữ dữ liệu gì.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>iac-1-2/</code>, dọn state và thư mục giả: <code>terraform destroy -auto-approve</code> rồi <code>rm -rf hosts</code>. Sau đó <code>terraform apply -auto-approve</code>, <code>terraform output -json | node inventory.mjs</code>, <code>node configure.mjs</code>.</li>
<li>Trong <code>main.tf</code>, thêm <code>batch = "192.0.2.12"</code> vào map <code>servers</code>. Chạy <code>plan</code> (đọc số thêm/sửa/xoá), rồi <code>apply</code>, sinh lại inventory, chạy lại <code>configure.mjs</code>.</li>
<li>Trong <code>fleet.mjs</code>, đổi danh sách <code>['s1', 's3']</code> thành <code>['s1', 's2', 's3']</code> (s2 đã kết nối được). Đoán trước dấu vân tay nào sẽ trùng, rồi chạy.</li>
<li>Viết 6 việc của server dự án bạn (ví dụ mở cổng 443, tạo bản ghi DNS, cài Docker) và ghi chủ của từng việc: Terraform, cloud-init, Ansible, image hay script deploy.</li>
<li>Dọn: <code>terraform destroy -auto-approve</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 plan ghi <code>2 to add, 0 to change, 0 to destroy</code> và chỉ <code>batch</code> có <code>changed=2</code>, còn <code>web</code>, <code>worker</code> có <code>changed=0</code>; bước 3 <code>s1</code> và <code>s2</code> trùng mã, <code>s3</code> vẫn khác; bước 4 không việc nào có hai chủ, và chỗ nào khác bảng đáp án gợi ý dưới đây thì bạn nói được lý do.</p></div>

<p><strong>Đáp án gợi ý cho bước 4</strong> (tự làm xong rồi mới đọc). Cách xếp: thứ tạo qua API nhà cung cấp → Terraform; thứ cần có <em>trước khi</em> vào được máy → cloud-init; thứ nằm trong máy và phải giữ đúng lâu dài → Ansible hoặc image; mỗi lần ra bản mới → script deploy.</p>
<table>
<thead><tr><th>Việc</th><th>Chủ gợi ý</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td>Tạo bản ghi DNS</td><td>Terraform</td><td>Tài nguyên ở nhà cung cấp DNS, tạo qua API, nằm ngoài máy.</td></tr>
<tr><td>Tạo user và khoá SSH lần đầu</td><td>cloud-init</td><td>Phải có thì Ansible mới vào được. Về sau cần đổi khoá thì chuyển hẳn quyền làm chủ sang Ansible; đừng sửa <code>user_data</code> (xem bẫy cloud-init).</td></tr>
<tr><td>Cài Docker</td><td>Ansible (hoặc image)</td><td>Chọn một. Máy sống lâu: Ansible. Máy được thay thường xuyên: cài sẵn vào image.</td></tr>
<tr><td>Siết SSH (ví dụ tắt đăng nhập bằng mật khẩu)</td><td>Ansible</td><td>Cần giữ đúng lâu dài và kiểm hiệu lực bằng <code>sshd -T</code>.</td></tr>
<tr><td>Mở cổng 443 ở firewall của nhà cung cấp</td><td>Terraform</td><td>Lớp ngoài máy, cấu hình qua API.</td></tr>
<tr><td>Mở cổng 443 bằng <code>ufw</code> trong máy</td><td>Ansible</td><td>Lớp trong máy. Đây là thiết lập <em>khác</em> với dòng trên: ghi rõ lớp nào, nếu dùng cả hai thì là hai việc.</td></tr>
<tr><td>Tráo container sang bản mới</td><td>script deploy</td><td>Đổi theo từng đợt phát hành, không phải theo hạ tầng.</td></tr>
</tbody>
</table>
<p>Đáp án này không phải cách duy nhất đúng. Điều bắt buộc là mỗi thiết lập có đúng một chủ.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Provisioning (cấp phát)</span><span class="v">Tạo tài nguyên hạ tầng qua API.</span></div>
<div class="kv"><span class="k">Configuration management (quản lý cấu hình)</span><span class="v">Giữ phần bên trong máy đang chạy đúng ý.</span></div>
<div class="kv"><span class="k">Image building (dựng image)</span><span class="v">Đóng sẵn khuôn có phiên bản để tạo máy.</span></div>
<div class="kv"><span class="k">Golden image (bản đúc chuẩn)</span><span class="v">Image máy đã cài và kiểm sẵn, dùng chung.</span></div>
<div class="kv"><span class="k">Mutable (sửa tại chỗ)</span><span class="v">Máy sống lâu, thay đổi chồng lên nhau.</span></div>
<div class="kv"><span class="k">Immutable (bất biến)</span><span class="v">Không sửa, chỉ thay bằng bản mới.</span></div>
<div class="kv"><span class="k">User data (dữ liệu khởi tạo)</span><span class="v">Chỉ dẫn gửi kèm lúc tạo máy cho cloud-init.</span></div>
<div class="kv"><span class="k">Inventory (danh sách máy)</span><span class="v">Ansible đọc để biết vào máy nào.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Terraform tạo tài nguyên, Ansible làm cho bên trong máy đúng, Packer đúc sẵn image; cloud-init lo lần bật đầu.</li>
<li>Trong plan, <code>~</code> là sửa tại chỗ, <code>-/+</code> là xoá rồi tạo lại: đọc kỹ trước khi apply.</li>
<li>Immutable cho máy giống nhau và quay lui dễ, đổi lại vòng đổi chậm hơn và dữ liệu phải để ngoài máy.</li>
<li>Nối hai công cụ bằng output máy đọc được, không chép tay IP.</li>
<li>Mỗi thứ đúng một chủ; hai chủ thì lần chạy nào cũng "changed".</li>
<li>Một VPS với Compose và script vẫn ổn; thêm công cụ khi việc nó giải quyết đã thật sự làm bạn đau.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/provisioners/syntax" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Terraform provisioners</span><span class="lc-sub">Vì sao Terraform khuyên tránh chạy lệnh trong máy.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">terraform_data</span><span class="lc-sub">Tài nguyên dựng sẵn và triggers_replace dùng trong bài.</span></span>
</a>
<a class="link-card" href="https://github.com/hetznercloud/terraform-provider-hcloud/blob/main/docs/resources/server.md" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">hcloud_server</span><span class="lc-sub">Các đối số tạo máy trong ví dụ cấp phát.</span></span>
</a>
<a class="link-card" href="https://github.com/hetznercloud/terraform-provider-hcloud/blob/v1.71.0/internal/server/resource.go" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">hcloud_server source (v1.71.0)</span><span class="lc-sub">Mã khai user_data là ForceNew.</span></span>
</a>
<a class="link-card" href="https://github.com/canonical/cloud-init/blob/main/doc/rtd/explanation/first_boot.rst" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">cloud-init — first boot</span><span class="lc-sub">cloud-init nhận ra lần khởi động đầu thế nào, cái gì chạy lại.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_handlers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Ansible handlers</span><span class="lc-sub">Handler chỉ chạy khi task báo changed.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/docs/intro" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Packer</span><span class="lc-sub">Packer là gì và vòng dựng image.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/packer/integrations/hashicorp/docker/latest/components/builder/docker" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Packer Docker builder</span><span class="lc-sub">image, commit và post-processor docker-tag.</span></span>
</a>
<a class="link-card" href="https://martinfowler.com/bliki/ImmutableServer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧊</span>
  <span class="lc-body"><span class="lc-title">ImmutableServer (Martin Fowler)</span><span class="lc-sub">Ý tưởng máy bất biến, được và mất.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">xz-utils backdoor (oss-security)</span><span class="lc-sub">Thư gốc báo cửa hậu 29/03/2024.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — The landscape: Terraform, OpenTofu, Pulumi, CloudFormation, CDK, Ansible, Salt, Nix|||1.3 — Toàn cảnh: Terraform, OpenTofu, Pulumi, CloudFormation, CDK, Ansible, Salt, Nix",
      slug: "iac-1-3-chon",
      type: "LESSON",
      isFreePreview: true,
      description: "So tám công cụ IaC theo việc làm, cách viết, mức bị khoá chân và giấy phép (BSL và OpenTofu), có Terraform chạy thật, và cách chọn cho đội nhỏ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · The IaC tool landscape</span>
<h2>Choosing an IaC tool means choosing four things: its job, how you write it, what ties you down, and its licence</h2>
<p class="lead">Terraform, OpenTofu, Pulumi, CloudFormation, CDK, Ansible, Salt, Nix: eight names that often sit in one job advert. This lesson answers: which does what, how HCL differs from a programming language, what the 2023 licence change affects, and what a small team should pick. Afterwards you can defend your choice in an interview.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-1-vi-sao">Cloud AWS 11.1 — Why clicking by hand does not scale</a>: it has a table comparing Terraform, OpenTofu, CloudFormation and CDK on AWS. The core idea: HCL reaches many vendors, while CloudFormation and CDK are for AWS and let AWS keep the records. We do not repeat that table; we widen it to eight tools and focus on <em>how to choose</em>.</p></div>
<p><strong>You need:</strong> Node 22.18 or later (runs <code>.ts</code> files directly), Terraform installed in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1 — Lab setup</a>, and the division of jobs from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">lesson 1.2</a>. The parts that really run need no cloud account.</p>

<h3>Choosing a tool is like choosing a vehicle</h3>
<p>Nobody asks "which vehicle is best". They ask: people or cargo, who can drive it, where to refuel, buy or rent. IaC tools are the same. Before comparing names, answer four questions.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Which job?</div><div class="lz-nsub">Provisioning (creating machines, DNS, buckets) or configuration management (adjusting the inside of a machine).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Written in what?</div><div class="lz-nsub">The tool's own language (a DSL, domain-specific language: made for one kind of job), YAML, or a general programming language.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tied to what?</div><div class="lz-nsub">One cloud or many, and who keeps the state (the record of which resources are yours).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Which licence?</div><div class="lz-nsub">Open source, a licence with conditions, or one vendor's service.</div></div></div>
</div>

<h3>A map of the eight names</h3>
<table><thead><tr><th>Tool</th><th>Main job</th><th>You write</th><th>Who keeps the record</th><th>Source licence</th></tr></thead><tbody>
<tr><td><strong>Terraform</strong></td><td>Provisioning</td><td>HCL (or JSON)</td><td>A state file, you choose where</td><td>BSL 1.1 from 1.6.0</td></tr>
<tr><td><strong>OpenTofu</strong></td><td>Provisioning</td><td>HCL (or JSON)</td><td>A state file, you choose where</td><td>MPL 2.0</td></tr>
<tr><td><strong>Pulumi</strong></td><td>Provisioning</td><td>TypeScript, JavaScript, Python, Go, .NET, Java, YAML, HCL</td><td>Pulumi Cloud (default) or self-managed</td><td>Apache 2.0</td></tr>
<tr><td><strong>CloudFormation</strong></td><td>Provisioning, AWS only</td><td>YAML or JSON</td><td>AWS, in a "stack"</td><td>An AWS service</td></tr>
<tr><td><strong>AWS CDK</strong></td><td>Provisioning, on AWS</td><td>TypeScript, JavaScript, Python, Java, C#, Go</td><td>AWS, through CloudFormation</td><td>Apache 2.0</td></tr>
<tr><td><strong>Ansible</strong></td><td>Machine configuration</td><td>YAML (playbooks)</td><td>No Terraform-style state file</td><td>GPL v3</td></tr>
<tr><td><strong>Salt</strong></td><td>Machine configuration, remote execution</td><td>SLS files, usually YAML</td><td>No Terraform-style state file</td><td>Apache 2.0</td></tr>
<tr><td><strong>Nix / NixOS</strong></td><td>Packages and whole operating system configuration</td><td>The Nix language</td><td>Configuration "generations" on the machine itself</td><td>LGPL 2.1</td></tr>
</tbody></table>
<p>The licence column was read from the licence file in each project's repository on 8 December 2026. The table lists only the <em>main</em> job: many tools can reach into other jobs (Ansible can create cloud resources too), but that is not where they are strongest.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Provider</span><span class="v">Software that knows how to call one vendor's API, like a tradesperson for one brand.</span></div>
<div class="kv"><span class="k">Agent</span><span class="v">A program installed on a managed machine, always waiting for orders.</span></div>
<div class="kv"><span class="k">Lock-in</span><span class="v">Switching costs so much that leaving is hard.</span></div>
<div class="kv"><span class="k">Fork</span><span class="v">Copying a project's code and developing it in a separate direction.</span></div>
</div>

<h3>The AWS-only pair: CloudFormation and CDK</h3>
<p><strong>CloudFormation</strong> is an AWS service. You hand in a <strong>template</strong> (a description), AWS builds a <strong>stack</strong> (a set of resources managed together: created, updated, deleted as one). Picture handing a drawing to the building management: they do the work and keep the file.</p>
<pre><code class="language-yaml">AWSTemplateFormatVersion: "2010-09-09"
Description: Image bucket for the LabFlow test environment
Resources:
  Uploads:
    Type: AWS::S3::Bucket
    DeletionPolicy: Retain
    Properties:
      VersioningConfiguration:
        Status: Enabled</code></pre>
<p><code>DeletionPolicy: Retain</code> means deleting the stack <em>keeps</em> the bucket, so user images survive. According to the AWS docs, if creating a stack fails, CloudFormation rolls back what it just created; if an update fails, it restores the stack to the last known working state. It also offers drift detection (real configuration changed outside the tool).</p>
<p><strong>CDK</strong> (Cloud Development Kit) lets you write in a programming language and generates a CloudFormation template:</p>
<pre><code class="language-typescript">import { Stack } from 'aws-cdk-lib';
import type { StackProps } from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import type { Construct } from 'constructs';

export class UploadsStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);
    new s3.Bucket(this, 'Uploads', { versioned: true });
  }
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You write TypeScript</span><span class="lz-d">Classes, loops and functions, like any program.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">cdk synth</span><span class="lz-d">Runs the program and produces a CloudFormation template.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">cdk deploy</span><span class="lz-d">Sends the template to CloudFormation.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">A stack on AWS</span><span class="lz-d">AWS builds the resources and keeps the record.</span></div>
</div>
<p>(The two snippets above are not run in this lesson: they need an AWS account, and CDK needs the <code>aws-cdk-lib</code> package. The YAML was only parsed with js-yaml; the TypeScript file was only parsed by Node’s type stripper to check syntax, with no type check. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-pulumi-cdk">Lesson 1.5</a> will cover CDK and Pulumi properly.)</p>

<h3>The configuration pair: Ansible and Salt</h3>
<p><strong>Ansible</strong> needs no agent: from a control machine it enters each server over SSH, like a housekeeper visiting each house with a list of jobs. The same wish, "nginx is installed and running", in Ansible:</p>
<pre><code class="language-yaml">- name: nginx is installed and running
  hosts: web
  become: true
  tasks:
    - name: nginx package is present
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: nginx starts now and on boot
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true</code></pre>
<p><strong>Salt</strong> usually follows a <strong>master/minion</strong> model: one commanding server (master), and an agent (minion) on each managed machine. Salt also has a <code>salt-ssh</code> mode that needs no minion. The same wish as an SLS file (Salt's state file; in Salt, “state” is the condition you <em>want</em> the machine to reach (like a <code>.tf</code> file), not a record of resources like <code>terraform.tfstate</code>):</p>
<pre><code class="language-yaml">nginx:
  pkg.installed: []
  service.running:
    - enable: True
    - require:
      - pkg: nginx</code></pre>
<p>(Neither file is run in this lesson: the authoring machine has neither Ansible nor Salt. Both were only parsed with js-yaml.) If you are job hunting, learn Ansible first, because this course goes deep on it in Chapters 7–8. Knowing Salt exists and being able to read an SLS file is enough for now.</p>

<h3>Nix: describing the whole operating system</h3>
<p><strong>Nix</strong> is a package and configuration tool; <strong>NixOS</strong> is a Linux distribution built around it. The Nix language is a small functional language made for this job; nix.dev suggests picturing it as "JSON with functions". You describe the whole machine in files and can <strong>roll back</strong> (return to the previous version). Instead of repairing a room, each time you build a new copy of it from the drawing and keep the key to the old one.</p>
<pre><code class="language-text">{ ... }:
{
  services.nginx.enable = true;
  services.openssh.enable = true;
  services.openssh.settings.PasswordAuthentication = false;
  networking.firewall.allowedTCPPorts = [ 22 80 443 ];
}</code></pre>
<p>(This fragment is not run in this lesson and no Nix tool has checked it — the authoring machine has no Nix. It is only <em>a piece</em> of a NixOS configuration, not enough to boot a machine.) The price: a new language and a quite different way of thinking. A frequently mentioned part, <em>flakes</em>, is still labelled an experimental feature on nix.dev.</p>

<h3>HCL or a real programming language?</h3>
<p><strong>HCL</strong> (HashiCorp Configuration Language) is the language of Terraform and OpenTofu. It is like a form with boxes: few ways to be clever, and everyone's reads alike. A programming language is a blank sheet: anything goes, including hard-to-read things. Try both on one job: three records for <code>www</code>, <code>api</code> and <code>admin</code>. Create a folder <code>iac-1-3/</code> and save this as <code>main.tf</code>:</p>
<pre><code class="language-text">locals {
  ip = "192.0.2.10"

  services = {
    www   = { public = true }
    api   = { public = true }
    admin = { public = false }
  }

  records = {
    for name, s in local.services : name =&gt; {
      content = local.ip
      proxied = s.public
    }
  }
}

resource "terraform_data" "record" {
  for_each = local.records
  input    = each.value
}

output "names" {
  value = keys(terraform_data.record)
}</code></pre>
<p><code>terraform_data</code> is a built-in resource playing a "record on paper", so no cloud is needed. <code>for_each</code> makes one resource per element (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">lesson 3.2</a> will cover it). Run:</p>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve</code></pre>
<p>Output from the authoring machine (macOS arm64, Terraform 1.5.7), trimmed:</p>
<div class="out">Plan: 3 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.

Outputs:

names = [
  "admin",
  "api",
  "www",
]</div>

<h3>The same infrastructure, written in TypeScript</h3>
<p>Terraform also reads <code>.tf.json</code> files. So let a TypeScript program <em>generate</em> the configuration. Save two files next to <code>main.tf</code>. First <code>records.ts</code>, holding the data and the function:</p>
<pre><code class="language-typescript">export type Service = { public: boolean };

export const services: Record&lt;string, Service&gt; = {
  www: { public: true },
  api: { public: true },
  admin: { public: false },
};

export function records(input: Record&lt;string, Service&gt;, onlyPublic = false) {
  return Object.fromEntries(
    Object.entries(input)
      .filter(([, s]) =&gt; !onlyPublic || s.public)
      .map(([name, s]) =&gt; [name, { content: '192.0.2.10', proxied: s.public }]),
  );
}</code></pre>
<p>Then <code>gen.ts</code>, which writes <code>main.tf.json</code>:</p>
<pre><code class="language-typescript">import fs from 'node:fs';
import { records, services } from './records.ts';

const onlyPublic = process.argv.includes('--only-public');
const config = {
  resource: {
    terraform_data: {
      record: { for_each: records(services, onlyPublic), input: '&#36;{each.value}' },
    },
  },
  output: { names: { value: '&#36;{keys(terraform_data.record)}' } },
};

fs.writeFileSync('main.tf.json', JSON.stringify(config, null, 2) + '&#92;n');
console.log('wrote main.tf.json:', Object.keys(config.resource.terraform_data.record.for_each).join(', '));</code></pre>
<pre><code class="language-bash">node gen.ts
mv main.tf main.tf.off     # Windows PowerShell: ren main.tf main.tf.off
terraform plan</code></pre>
<div class="out">wrote main.tf.json: www, api, admin
…
No changes. Your infrastructure matches the configuration.</div>
<p>Read the <code>No changes</code> line carefully. The state still comes from the HCL apply, the configuration is now produced by TypeScript, and Terraform sees no difference. <strong>A declarative engine looks only at the resulting description, not at how you wrote it.</strong></p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">How you write</span><span class="lz-v">HCL, or a TypeScript/Python program.</span></div>
<div class="lz-layer"><span class="lz-k">Description of desired state</span><span class="lz-v">A list of resources and their attributes.</span></div>
<div class="lz-layer"><span class="lz-k">Comparison engine</span><span class="lz-v">Compares it with state and reality, produces a plan.</span></div>
<div class="lz-layer"><span class="lz-k">Vendor API</span><span class="lz-v">Really creates, changes, deletes.</span></div>
</div>
<p>Pulumi and CDK share the idea "a program produces the description", but work differently from this demo: Pulumi has its own engine and state, CDK generates a CloudFormation template. The demo is only a tiny generator so you can <em>see</em> the idea. Pulumi looks like this:</p>
<pre><code class="language-typescript">import * as aws from '@pulumi/aws';

for (const env of ['dev', 'staging']) {
  new aws.s3.Bucket(&#96;uploads-&#36;{env}&#96;, { tags: { env } });
}</code></pre>
<p>(Not run in this lesson: it needs the Pulumi CLI, the <code>@pulumi/aws</code> package and an AWS account; the file was only syntax-checked, not type-checked.) CDK for Terraform (CDKTF), which let you write Terraform in TypeScript, is marked by HashiCorp as <em>deprecated</em> since 10 December 2025. Do not start new projects with it.</p>

<h3>The price of a real language: one flag, one record gone</h3>
<p>A real language gives you tests. Save <code>records.test.ts</code> and run <code>node --test records.test.ts</code>:</p>
<pre><code class="language-typescript">import test from 'node:test';
import assert from 'node:assert/strict';
import { records, services } from './records.ts';

test('every service gets a record', () =&gt; {
  assert.deepEqual(Object.keys(records(services)), Object.keys(services));
});

test('internal services are never proxied', () =&gt; {
  assert.equal(records(services).admin.proxied, false);
});</code></pre>
<div class="out">✔ every service gets a record (5.847417ms)
✔ internal services are never proxied (0.113166ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 115.040833</div>
<p>Two green tests. Now someone runs the generator with <code>--only-public</code> (public services only), say copied from a demo environment's command:</p>
<pre><code class="language-bash">node gen.ts --only-public
terraform plan</code></pre>
<div class="out">wrote main.tf.json: www, api
…
  # terraform_data.record["admin"] will be destroyed
  # (because key ["admin"] is not in for_each map)
…
Plan: 0 to add, 0 to change, 1 to destroy.</div>
<p>The plan wants to <strong>destroy <code>admin</code></strong>. The tests missed it because they only check the function with its default value. Lesson: with any tool, the <em>plan</em> (or preview, or change set) is still the last thing you must read. Run <code>node gen.ts</code> again without the flag and the plan is clean:</p>
<div class="out">No changes. Your infrastructure matches the configuration.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — keeping both <code>main.tf</code> and <code>main.tf.json</code> in one folder.</strong> Terraform reads every <code>.tf</code> and <code>.tf.json</code> file of a folder and merges them. Forget the rename and you get these two errors, one for the resource and one for the <code>names</code> output (really run):</p></div>
<div class="out">Error: Duplicate resource "terraform_data" configuration

  on main.tf.json line 4, in resource.terraform_data:
   4:       "record": {

A terraform_data resource named "record" was already declared at
main.tf:18,1-35. Resource names must be unique per type in each module.

Error: Duplicate output definition

  on main.tf.json line 24, in output:
  24:     "names": {

An output named "names" was already defined at main.tf:23,1-15. Output names
must be unique within a module.</div>
<table><thead><tr><th></th><th>HCL</th><th>Programming language (Pulumi, CDK)</th></tr></thead><tbody>
<tr><td>A newcomer reading it</td><td>Predictable, same shape everywhere</td><td>Depends on the author</td></tr>
<tr><td>Loops, functions, types</td><td>Present but limited</td><td>Complete</td></tr>
<tr><td>Testing</td><td>Terraform's own tooling (lesson 10.2)</td><td>Familiar test frameworks</td></tr>
<tr><td>Non-programmers</td><td>Quicker to learn</td><td>Must know the language first</td></tr>
<tr><td>Risk</td><td>Long-winded repetition</td><td>Tangled logic hides the real infrastructure</td></tr>
</tbody></table>

<h3>Locked to one cloud, or multi-cloud</h3>
<p>You often hear: "Terraform is multi-cloud, so switching clouds is easy". Half true. One DNS record at Cloudflare (<code>cloudflare.tf</code>) and at AWS Route 53 (<code>route53.tf</code>). Save both in a <em>separate</em> folder named <code>iac-1-3-lock/</code>, outside <code>iac-1-3/</code>: if they sit together, Terraform reads them too and asks for real providers.</p>
<pre><code class="language-text">resource "cloudflare_dns_record" "site" {
  zone_id = var.zone_id
  name    = "www.example.com"
  type    = "A"
  content = "192.0.2.10"
  ttl     = 1
  proxied = true
}</code></pre>
<pre><code class="language-text">resource "aws_route53_record" "site" {
  zone_id = var.zone_id
  name    = "www.example.com"
  type    = "A"
  ttl     = 300
  records = ["192.0.2.10"]
}</code></pre>
<p>A bit of Node reads both files and compares argument names; save it as <code>compare.mjs</code> in <code>iac-1-3-lock/</code> and run <code>node compare.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';

function read(file) {
  const text = fs.readFileSync(file, 'utf8');
  const type = text.match(/^resource "([a-z0-9_]+)"/m)[1];
  const args = [...text.matchAll(/^ {2}([a-z_]+)&#92;s*=/gm)].map((m) =&gt; m[1]);
  return { type, args };
}

const a = read('cloudflare.tf');
const b = read('route53.tf');
const only = (x, y) =&gt; x.args.filter((n) =&gt; !y.args.includes(n)).join(', ');

console.log('resource types:', a.type, '|', b.type);
console.log('same argument name:', a.args.filter((n) =&gt; b.args.includes(n)).join(', '));
console.log(&#96;only in &#36;{a.type}:&#96;, only(a, b));
console.log(&#96;only in &#36;{b.type}:&#96;, only(b, a));</code></pre>
<div class="out">resource types: cloudflare_dns_record | aws_route53_record
same argument name: zone_id, name, type, ttl
only in cloudflare_dns_record: content, proxied
only in aws_route53_record: records</div>
<p>(The two <code>.tf</code> files only passed <code>terraform fmt -check</code>; they were not <code>validate</code>d or applied, which needs real providers and accounts. The script compares argument <em>names</em> only, not meaning.) The resource types are entirely different. The same IP value is <code>content</code> on one side and a <code>records</code> list on the other; <code>proxied</code> (route through Cloudflare's network) does not exist in Route 53. <strong>Changing cloud means rewriting the resource blocks.</strong> What travels with you is the <em>language, the workflow and your skill</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Skills and workflow</span><span class="lz-v">PR, plan, state, modules. The most portable.</span></div>
<div class="lz-layer"><span class="lz-k">Tool and language</span><span class="lz-v">HCL/Pulumi can be reused; CloudFormation never leaves AWS.</span></div>
<div class="lz-layer"><span class="lz-k">Resource blocks</span><span class="lz-v">Tightly bound to one vendor. Change vendor, rewrite.</span></div>
<div class="lz-layer"><span class="lz-k">Data and vendor-specific services</span><span class="lz-v">Hardest to leave: databases, queues, permissions. No IaC tool moves them for you.</span></div>
</div>
<p>Being locked to one cloud is not automatically bad. A company that only uses AWS may choose CloudFormation or CDK so it does not keep state itself. What matters is <em>knowing what you trade for what</em>.</p>

<h3>The BSL licence and OpenTofu</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2014</span><span class="lz-t">Terraform is open source</span><span class="lz-d">Under MPL 2.0 (Mozilla Public License).</span></div>
<div class="lz-step"><span class="lz-k">10 Aug 2023</span><span class="lz-t">HashiCorp changes the licence</span><span class="lz-d">To BSL (Business Source License) 1.1; applies to Terraform 1.6.0 onwards.</span></div>
<div class="lz-step"><span class="lz-k">Late Aug 2023</span><span class="lz-t">The community forks</span><span class="lz-d">The group behind the OpenTF manifesto forks from the MPL code.</span></div>
<div class="lz-step"><span class="lz-k">20 Sep 2023</span><span class="lz-t">OpenTofu</span><span class="lz-d">Announced by the Linux Foundation, renamed from OpenTF.</span></div>
</div>
<p><strong>BSL</strong> lets you read the source but attaches conditions, so it is no longer an open source licence. Terraform's LICENSE file (read on 8 December 2026, licensor given as IBM) says, in short:</p>
<ul>
<li>You <strong>may use it in production</strong>, unless you offer Terraform to third parties on a hosted or embedded basis in order to compete with IBM's paid versions.</li>
<li>Use for an organisation's internal purposes is <strong>not</strong> considered competing.</li>
<li>Four years after a version is published, that version changes to MPL 2.0.</li>
</ul>
<p>So a student using Terraform for a course project or a personal site does not run into that restriction. A company selling services built around Terraform needs its legal team to read the original. This is a study summary, not legal advice.</p>
<p><strong>OpenTofu</strong> stays on MPL 2.0 and uses the <code>tofu</code> command. Its migration page says it <em>aims</em> to stay compatible with Terraform configurations, that most code works unchanged, and advises backing up state and code before moving. The two now have their own features; for example OpenTofu can encrypt state and plan files on your side (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a> will cover it). The latest stable release on the releases page at writing time was 1.13.11 (30 November 2026). Migration belongs to <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">lesson 6.3</a>.</p>
<p>The authoring machine runs Terraform 1.5.7, from the line still under MPL 2.0, but old. A team should <em>pin its tool version</em>. Try it: in a new folder <code>iac-1-3-pin/</code> (outside <code>iac-1-3/</code>), save <code>main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.6.0"
}

resource "terraform_data" "demo" {
  input = "never reached on an older binary"
}</code></pre>
<pre><code class="language-bash">terraform init</code></pre>
<div class="out">Error: Unsupported Terraform Core version

  on main.tf line 2, in terraform:
   2:   required_version = "&gt;= 1.6.0"

This configuration does not support Terraform version 1.5.7. To proceed,
either choose another supported Terraform version or update this version
constraint. Version constraints are normally set for good reason, so updating
the constraint may lead to other errors or unexpected behavior.
[exit 1]</div>
<p>If your Terraform is 1.6 or later, <code>init</code> will pass; to see the error, change the constraint to <code>"&lt; 1.0.0"</code>. <code>required_version</code> is like a sign at a gate saying which vehicles may enter: it stops people early, before they run the wrong version.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing that <code>tofu</code> and <code>terraform</code> look alike and mixing them on one state.</strong> Today person A applies with <code>terraform</code>, tomorrow person B applies with <code>tofu</code> or a newer version: state may be written in a way the other cannot read, and a feature one side owns (such as encrypted state) certainly cannot be opened by the other. Avoid it: each project fixes <em>one</em> tool and one version range, written in the README and CI; migration is planned work with a backup.</p></div>

<h3>What a small team should pick</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does the project already have a tool?</span><span class="lz-d">If yes, use it. Do not switch for taste.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Creating resources or adjusting machines?</span><span class="lz-d">Creating: a provisioning tool. Inside machines: Ansible.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">AWS only, for good?</span><span class="lz-d">Consider CDK/CloudFormation. Otherwise Terraform/OpenTofu or Pulumi.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Who will maintain it?</span><span class="lz-d">A team strong in TypeScript: Pulumi is worth a try. Mixed developers and operators: HCL.</span></div>
</div>
<table><thead><tr><th>Situation</th><th>Suggestion</th><th>Reason</th></tr></thead><tbody>
<tr><td>One VPS + Cloudflare, one person (like cuongthai.com)</td><td>Terraform or OpenTofu for DNS/R2; Ansible for the machine</td><td>Two tools, one job each, plenty of documentation</td></tr>
<tr><td>A university group project (SWP391) deployed to one machine</td><td>Docker Compose + a README; add Ansible if the machine is rebuilt often</td><td>Few cloud resources to manage yet</td></tr>
<tr><td>A client project on AWS only, team writes TypeScript</td><td>CDK, if the client agrees</td><td>AWS keeps state, same language as the application</td></tr>
<tr><td>A company selling a hosted Terraform-running platform</td><td>Ask legal; consider OpenTofu</td><td>Exactly where the BSL condition applies</td></tr>
</tbody></table>
<p>These are suggestions, not laws. This course picks <strong>Terraform (typeable as OpenTofu) + Ansible</strong>, with Packer in Chapter 9. One rule matters more than tool names: <em>each thing has exactly one owner</em>.</p>
<h3>cuongthai.com: when nothing needs to change yet</h3>
<p>Today the site runs Cloudflare → nginx → Docker Compose on one VPS; images are built on a home machine, then the <code>deploy-nha.sh</code> script has the VPS pull and swap them. Docker Compose is already a declarative description of the application layer. What is still built by hand: DNS records, R2 buckets and the configuration inside the machine. Terraform/OpenTofu becomes worth adding when an environment must be rebuilt or duplicated, or when a second person edits the infrastructure; Ansible when a second machine must be set up or the old one rebuilt. Swapping the deploy script for Pulumi or CDK just because you like TypeScript solves nothing yet.</p>

<h3>What if…, and the attacker's view</h3>
<p><strong>What if</strong> a client insists on a tool you never learned? Read the new tool with the four questions at the top: which job, written in what, where the record lives, which licence. Then find its "look first" command (plan, preview, change set, check) before learning its "do it" command.</p>
<p><strong>Attacker's view:</strong> running Pulumi or CDK is <em>running a program</em>, with every package it imports. Terraform is not harmless either: providers are real programs running on whatever machine runs the plan. So "only a plan" on a stranger's pull request, in CI that holds cloud tokens, is still running a stranger's code. A real supply chain lesson: in 2021, Codecov's Bash Uploader script was modified to send CI environment variables out, and customers had to rotate (replace) all their CI secrets. Defence: pin versions of tools, providers and packages; keep lock files; use narrowly scoped tokens; give no secrets to pipelines for outsiders' PRs.</p>

<h3>How it is done at work</h3>
<p>In your first internship week on an outsourcing project you usually do not choose the tool. You <em>inherit</em> code others wrote. Do these in order:</p>
<ol>
<li>Recognise the tool from file names: <code>.tf</code>, <code>Pulumi.yaml</code>, <code>cdk.json</code>, CloudFormation templates, <code>playbooks/</code> or <code>roles/</code> folders, <code>.sls</code> files, <code>.nix</code> files.</li>
<li>Find where versions are pinned: <code>required_version</code>, <code>.terraform.lock.hcl</code>, <code>package.json</code>.</li>
<li>Ask: where is the state, who may apply, from CI or from a laptop.</li>
<li>Run only the preview command, and only once you have been given access. Do not edit by hand in the console.</li>
</ol>
<p>Changing tools is a documented decision: reasons, risks, way back. An intern may propose it, but does not do it alone.</p>

<h3>The interviewer will ask</h3>
<p><strong>1 (intern/fresher). "How is Terraform different from Ansible?"</strong> Model answer: Terraform mainly provisions resources and keeps state to know what it manages; Ansible mainly configures the inside of machines over SSH, without an agent. They can overlap, so a team must decide who owns what. <em>Follow-up:</em> "Why does Terraform need state?" It must know which real resource matches which block, including things already removed from the code. <em>Common mistake:</em> saying "Ansible cannot be declarative".</p>
<p><strong>2 (intern/fresher). "What is OpenTofu and why does it exist?"</strong> Model answer: an open source (MPL 2.0) fork of Terraform under the Linux Foundation, born after HashiCorp moved Terraform to BSL 1.1 in 2023. <em>Follow-up:</em> "Is a company using Terraform internally in breach?" Per the LICENSE file, internal use is not considered competing; ask legal about a specific case. <em>Common mistake:</em> saying "Terraform now costs money".</p>
<p><strong>3 (1–2 years). "When would you choose Pulumi/CDK over HCL?"</strong> Model answer: when the team is strong in a language, needs richer logic and tests, and commits to reviewing previews carefully; CDK adds the condition of AWS only. <em>Follow-up:</em> "Biggest risk?" Program logic changes the set of resources in ways a code-diff reviewer does not see, like the <code>--only-public</code> flag above. <em>Common mistake:</em> only saying "TypeScript feels familiar".</p>
<p><strong>4 (3+ years). "Is multi-cloud through Terraform real?"</strong> Model answer: one tool and workflow work for many vendors, but resource blocks do not transfer; the real cost is data, networking and permissions. <em>Follow-up:</em> "So should modules hide all differences?" Usually not: a common abstraction keeps only the overlap and is hard to debug. <em>Common mistake:</em> promising "just swap the provider".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>iac-1-3/main.tf</code> as above, run <code>init</code> and <code>apply -auto-approve</code>.</li>
<li>Add <code>records.ts</code> and <code>gen.ts</code>; run <code>node gen.ts</code>, rename <code>main.tf</code> to <code>main.tf.off</code>, then <code>terraform plan</code>.</li>
<li>Run <code>node gen.ts --only-public</code> and <code>terraform plan</code>. Write one sentence on why <code>admin</code> is about to be destroyed. <em>Do not apply.</em></li>
<li>Run <code>node gen.ts</code> and <code>terraform plan</code> again.</li>
<li>Write a README for LabFlow: which tool you pick, with answers to four questions (which job it does, what you write it in, where state lives / what ties you down, which licence), plus one reason <em>not</em> to pick another tool.</li>
</ol><p><strong>Done when:</strong> steps 2 and 4 print <code>No changes.</code>; step 3 prints <code>Plan: 0 to add, 0 to change, 1 to destroy.</code>; the README answers all four questions from the top of the lesson.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">HCL</span><span class="v">The block syntax used by Terraform and OpenTofu.</span></div>
<div class="kv"><span class="k">DSL</span><span class="v">A language designed for one kind of job.</span></div>
<div class="kv"><span class="k">BSL</span><span class="v">Source is visible, use has conditions, and after a period it converts to an open licence.</span></div>
<div class="kv"><span class="k">MPL</span><span class="v">An open source licence from Mozilla.</span></div>
<div class="kv"><span class="k">Stack</span><span class="v">A CloudFormation group of resources created, updated and deleted together.</span></div>
<div class="kv"><span class="k">Master/minion</span><span class="v">Salt's model: a commanding server and agents on managed machines.</span></div>
<div class="kv"><span class="k">Lock-in</span><span class="v">Difficulty leaving a tool or vendor because switching is costly.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Compare tools with four questions: which job, written in what, tied to what, which licence.</li>
<li>Terraform, OpenTofu, Pulumi, CloudFormation and CDK mainly provision; Ansible and Salt mainly configure; Nix describes the whole operating system.</li>
<li>HCL or TypeScript, it ends up as a description for an engine to compare; always read the plan.</li>
<li>Multi-cloud means reusing tools and skills, not resource blocks.</li>
<li>From 1.6.0 Terraform is under BSL 1.1; OpenTofu stays on MPL 2.0; fix one tool and version per project.</li>
<li>Small teams: follow what the project has, use the fewest tools, give each thing one owner.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/syntax/json" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform JSON syntax</span><span class="lc-sub">Why a program-generated .tf.json file is valid configuration.</span></span>
</a>
<a class="link-card" href="https://raw.githubusercontent.com/hashicorp/terraform/main/LICENSE" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform LICENSE (BSL 1.1)</span><span class="lc-sub">The original conditions; read the Additional Use Grant.</span></span>
</a>
<a class="link-card" href="https://www.linuxfoundation.org/press/announcing-opentofu" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation: OpenTofu</span><span class="lc-sub">The announcement of 20 September 2023.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/manifesto/" target="_blank" rel="noopener">
  <span class="lc-ico">✊</span>
  <span class="lc-body"><span class="lc-title">OpenTofu manifesto</span><span class="lc-sub">Why the fork happened, in its founders’ words.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/intro/migration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">Migrating to OpenTofu</span><span class="lc-sub">Backup and migration steps from Terraform.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cdktf" target="_blank" rel="noopener">
  <span class="lc-ico">⛔</span>
  <span class="lc-body"><span class="lc-title">CDK for Terraform</span><span class="lc-sub">The page stating CDKTF is deprecated.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/state-and-backends/" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Pulumi state and backends</span><span class="lc-sub">Where Pulumi keeps state.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/cloudformation-overview.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">How CloudFormation works</span><span class="lc-sub">Templates, stacks, change sets and rollback.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/home.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS CDK guide</span><span class="lc-sub">How CDK deploys through CloudFormation.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/getting_started/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Introduction to Ansible</span><span class="lc-sub">The agentless, SSH-based architecture.</span></span>
</a>
<a class="link-card" href="https://docs.saltproject.io/salt/user-guide/en/latest/topics/overview.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧂</span>
  <span class="lc-body"><span class="lc-title">Salt overview</span><span class="lc-sub">Master, minion and salt-ssh.</span></span>
</a>
<a class="link-card" href="https://nix.dev/tutorials/nix-language" target="_blank" rel="noopener">
  <span class="lc-ico">❄️</span>
  <span class="lc-body"><span class="lc-title">Nix language basics</span><span class="lc-sub">Reading the Nix language from scratch.</span></span>
</a>
<a class="link-card" href="https://nix.dev/concepts/flakes" target="_blank" rel="noopener">
  <span class="lc-ico">🧫</span>
  <span class="lc-body"><span class="lc-title">Nix flakes</span><span class="lc-sub">The experimental status of flakes.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">The tampered CI upload script incident.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Toàn cảnh công cụ IaC</span>
<h2>Chọn công cụ IaC là chọn bốn thứ: việc nó làm, cách bạn viết, chỗ bạn bị buộc vào, và giấy phép</h2>
<p class="lead">Terraform, OpenTofu, Pulumi, CloudFormation, CDK, Ansible, Salt, Nix: tám cái tên hay nằm chung trong một tin tuyển dụng. Bài này trả lời: cái nào làm việc gì, viết bằng HCL hay ngôn ngữ lập trình khác nhau ở đâu, đổi giấy phép năm 2023 ảnh hưởng gì, và một đội nhỏ nên chọn gì. Học xong bạn giải thích được lựa chọn của mình trong buổi phỏng vấn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-1-vi-sao">Cloud AWS 11.1 — Vì sao bấm tay không mở rộng được</a>: có bảng so bốn công cụ Terraform, OpenTofu, CloudFormation, CDK trên AWS. Ý cốt lõi: HCL đi được nhiều nhà cung cấp, còn CloudFormation và CDK dành cho AWS và để AWS giữ sổ. Bài này không giảng lại bảng đó, mà mở rộng ra tám công cụ và đi vào <em>cách chọn</em>.</p></div>
<p><strong>Cần có:</strong> Node 22.18 trở lên (chạy thẳng tệp <code>.ts</code>), Terraform đã cài ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1 — Dựng lab</a>, và cách chia việc ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">bài 1.2</a>. Phần chạy thật không cần tài khoản cloud.</p>

<h3>Chọn công cụ giống chọn xe</h3>
<p>Không ai hỏi "xe nào tốt nhất". Người ta hỏi: chở người hay chở hàng, ai lái được, đổ xăng ở đâu, mua đứt hay thuê. Công cụ IaC cũng vậy. Trước khi so tên, hãy trả lời bốn câu.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Việc gì?</div><div class="lz-nsub">Cấp phát (provisioning: tạo máy, DNS, bucket) hay quản lý cấu hình (configuration management: chỉnh bên trong máy).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Viết bằng gì?</div><div class="lz-nsub">Ngôn ngữ riêng của công cụ (DSL, domain-specific language: ngôn ngữ chỉ để làm một loại việc), YAML, hay ngôn ngữ lập trình thật.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Buộc vào đâu?</div><div class="lz-nsub">Một cloud hay nhiều cloud, và ai giữ state (sổ ghi tài nguyên nào là của mình).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Giấy phép gì?</div><div class="lz-nsub">Mã nguồn mở, giấy phép có điều kiện, hay dịch vụ của một hãng.</div></div></div>
</div>

<h3>Bản đồ tám cái tên</h3>
<table><thead><tr><th>Công cụ</th><th>Việc chính</th><th>Bạn viết bằng</th><th>Ai giữ sổ</th><th>Giấy phép mã nguồn</th></tr></thead><tbody>
<tr><td><strong>Terraform</strong></td><td>Cấp phát</td><td>HCL (hoặc JSON)</td><td>Tệp state, bạn chọn chỗ cất</td><td>BSL 1.1 từ bản 1.6.0</td></tr>
<tr><td><strong>OpenTofu</strong></td><td>Cấp phát</td><td>HCL (hoặc JSON)</td><td>Tệp state, bạn chọn chỗ cất</td><td>MPL 2.0</td></tr>
<tr><td><strong>Pulumi</strong></td><td>Cấp phát</td><td>TypeScript, JavaScript, Python, Go, .NET, Java, YAML, HCL</td><td>Pulumi Cloud (mặc định) hoặc tự cất</td><td>Apache 2.0</td></tr>
<tr><td><strong>CloudFormation</strong></td><td>Cấp phát, chỉ AWS</td><td>YAML hoặc JSON</td><td>AWS, trong "stack"</td><td>Dịch vụ của AWS</td></tr>
<tr><td><strong>AWS CDK</strong></td><td>Cấp phát, trên AWS</td><td>TypeScript, JavaScript, Python, Java, C#, Go</td><td>AWS, qua CloudFormation</td><td>Apache 2.0</td></tr>
<tr><td><strong>Ansible</strong></td><td>Cấu hình máy</td><td>YAML (playbook)</td><td>Không có tệp state kiểu Terraform</td><td>GPL v3</td></tr>
<tr><td><strong>Salt</strong></td><td>Cấu hình máy, chạy lệnh từ xa</td><td>Tệp SLS, thường là YAML</td><td>Không có tệp state kiểu Terraform</td><td>Apache 2.0</td></tr>
<tr><td><strong>Nix / NixOS</strong></td><td>Quản gói và cấu hình cả hệ điều hành</td><td>Ngôn ngữ Nix</td><td>Các "thế hệ" cấu hình trên chính máy đó</td><td>LGPL 2.1</td></tr>
</tbody></table>
<p>Cột giấy phép đọc từ tệp giấy phép trong kho mã của từng dự án ngày 08/12/2026. Bảng chỉ ghi <em>việc chính</em>: nhiều công cụ làm lấn sang việc khác được (Ansible cũng tạo được tài nguyên cloud), nhưng đó không phải chỗ mạnh nhất của nó.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Provider (bộ nối nhà cung cấp)</span><span class="v">Phần mềm biết gọi API của một hãng, như người thợ chuyên một hãng.</span></div>
<div class="kv"><span class="k">Agent (phần mềm thường trú)</span><span class="v">Chương trình cài sẵn trên máy được quản, luôn chờ lệnh.</span></div>
<div class="kv"><span class="k">Lock-in (bị khoá chân)</span><span class="v">Đổi sang thứ khác tốn công đến mức bạn khó rời đi.</span></div>
<div class="kv"><span class="k">Fork (rẽ nhánh)</span><span class="v">Chép mã của một dự án rồi phát triển tiếp theo hướng riêng.</span></div>
</div>

<h3>Nhóm của riêng AWS: CloudFormation và CDK</h3>
<p><strong>CloudFormation</strong> là dịch vụ của AWS. Bạn nộp một <strong>template</strong> (bản mô tả), AWS dựng ra một <strong>stack</strong> (cụm tài nguyên được quản chung: tạo, sửa, xoá cùng nhau). Liên tưởng: bạn đưa bản vẽ cho ban quản lý toà nhà, họ tự thi công và tự giữ hồ sơ.</p>
<pre><code class="language-yaml">AWSTemplateFormatVersion: "2010-09-09"
Description: Image bucket for the LabFlow test environment
Resources:
  Uploads:
    Type: AWS::S3::Bucket
    DeletionPolicy: Retain
    Properties:
      VersioningConfiguration:
        Status: Enabled</code></pre>
<p><code>DeletionPolicy: Retain</code> nghĩa là khi xoá stack thì <em>giữ lại</em> bucket, tránh mất ảnh người dùng. Theo tài liệu AWS, nếu tạo stack bị lỗi, CloudFormation hoàn tác (rollback) những gì nó vừa tạo; nếu cập nhật lỗi, nó đưa stack về trạng thái chạy tốt gần nhất. Nó cũng có tính năng dò drift (cấu hình thật bị sửa ngoài công cụ).</p>
<p><strong>CDK</strong> (Cloud Development Kit) cho bạn viết bằng ngôn ngữ lập trình, rồi sinh ra template CloudFormation:</p>
<pre><code class="language-typescript">import { Stack } from 'aws-cdk-lib';
import type { StackProps } from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import type { Construct } from 'constructs';

export class UploadsStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);
    new s3.Bucket(this, 'Uploads', { versioned: true });
  }
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn viết TypeScript</span><span class="lz-d">Lớp, vòng lặp, hàm như chương trình bình thường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">cdk synth</span><span class="lz-d">Chạy chương trình, sinh ra template CloudFormation.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">cdk deploy</span><span class="lz-d">Gửi template cho CloudFormation.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Stack trên AWS</span><span class="lz-d">AWS dựng tài nguyên và giữ hồ sơ.</span></div>
</div>
<p>(Hai đoạn trên không chạy trong bài: cần tài khoản AWS, và CDK cần cài gói <code>aws-cdk-lib</code>. YAML chỉ được đọc lại bằng js-yaml; tệp TypeScript chỉ được bộ bóc kiểu của Node đọc để kiểm cú pháp, chưa kiểm kiểu. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-pulumi-cdk">Bài 1.5</a> sẽ đi kỹ vào CDK và Pulumi.)</p>

<h3>Nhóm cấu hình máy: Ansible và Salt</h3>
<p><strong>Ansible</strong> không cần agent: nó đi từ máy điều khiển qua SSH vào từng máy, như quản gia đi từng nhà với một danh sách việc. Cùng ý "nginx phải được cài và đang chạy", viết bằng Ansible:</p>
<pre><code class="language-yaml">- name: nginx is installed and running
  hosts: web
  become: true
  tasks:
    - name: nginx package is present
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: nginx starts now and on boot
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true</code></pre>
<p><strong>Salt</strong> thường theo mô hình <strong>master/minion</strong>: một máy chủ chỉ huy (master), mỗi máy được quản chạy một agent (minion). Salt cũng có chế độ <code>salt-ssh</code> không cần minion. Cùng ý đó, viết thành tệp SLS (tệp trạng thái của Salt; ở Salt, “state” là trạng thái bạn <em>muốn</em> máy đạt được (giống tệp <code>.tf</code>), không phải sổ ghi tài nguyên như <code>terraform.tfstate</code>):</p>
<pre><code class="language-yaml">nginx:
  pkg.installed: []
  service.running:
    - enable: True
    - require:
      - pkg: nginx</code></pre>
<p>(Hai tệp này không chạy trong bài: máy soạn không có Ansible lẫn Salt. Cả hai chỉ được đọc lại bằng js-yaml.) Với người đang đi tìm việc, hãy học Ansible trước vì khoá này đi sâu nó ở Chương 7–8. Biết Salt tồn tại và đọc hiểu được tệp SLS là đủ cho giai đoạn này.</p>

<h3>Nix: mô tả cả hệ điều hành</h3>
<p><strong>Nix</strong> là công cụ quản gói và cấu hình; <strong>NixOS</strong> là bản Linux dựng quanh nó. Ngôn ngữ Nix là một ngôn ngữ hàm nhỏ, viết riêng cho việc này; tài liệu nix.dev gợi ý hình dung nó như "JSON có hàm". Bạn mô tả cả máy trong tệp, và có thể <strong>rollback</strong> (quay lại bản trước). Liên tưởng: thay vì sửa căn phòng, mỗi lần bạn dựng một bản phòng mới theo bản vẽ, và vẫn giữ chìa khoá phòng cũ.</p>
<pre><code class="language-text">{ ... }:
{
  services.nginx.enable = true;
  services.openssh.enable = true;
  services.openssh.settings.PasswordAuthentication = false;
  networking.firewall.allowedTCPPorts = [ 22 80 443 ];
}</code></pre>
<p>(Đoạn này không chạy trong bài và chưa được công cụ Nix nào kiểm — máy soạn không có Nix. Nó chỉ là <em>một mảnh</em> cấu hình NixOS, không đủ để khởi động một máy.) Cái giá: phải học một ngôn ngữ và một cách nghĩ khác hẳn. Một phần hay được nhắc tới là <em>flakes</em> vẫn được tài liệu nix.dev ghi là tính năng thử nghiệm.</p>

<h3>HCL hay ngôn ngữ lập trình thật?</h3>
<p><strong>HCL</strong> (HashiCorp Configuration Language) là ngôn ngữ của Terraform và OpenTofu. Nó giống một tờ đơn có ô điền: ít đường để làm bậy, ai đọc cũng giống nhau. Ngôn ngữ thật giống giấy trắng: viết gì cũng được, gồm cả thứ khó đọc. Hãy thử trên cùng một việc: ba bản ghi cho <code>www</code>, <code>api</code>, <code>admin</code>. Tạo thư mục <code>iac-1-3/</code>, lưu thành <code>main.tf</code>:</p>
<pre><code class="language-text">locals {
  ip = "192.0.2.10"

  services = {
    www   = { public = true }
    api   = { public = true }
    admin = { public = false }
  }

  records = {
    for name, s in local.services : name =&gt; {
      content = local.ip
      proxied = s.public
    }
  }
}

resource "terraform_data" "record" {
  for_each = local.records
  input    = each.value
}

output "names" {
  value = keys(terraform_data.record)
}</code></pre>
<p><code>terraform_data</code> là tài nguyên dựng sẵn, đóng vai "bản ghi trên giấy" nên không cần cloud. <code>for_each</code> tạo mỗi phần tử một tài nguyên (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">bài 3.2</a> sẽ học kỹ). Chạy:</p>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve</code></pre>
<p>Kết quả đo trên máy soạn (macOS arm64, Terraform 1.5.7), đã cắt bớt:</p>
<div class="out">Plan: 3 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.

Outputs:

names = [
  "admin",
  "api",
  "www",
]</div>

<h3>Cùng hạ tầng đó, viết bằng TypeScript</h3>
<p>Terraform đọc được cả tệp <code>.tf.json</code>. Vậy ta để một chương trình TypeScript <em>sinh ra</em> cấu hình. Lưu hai tệp cạnh <code>main.tf</code>. Đầu tiên là <code>records.ts</code>, chứa dữ liệu và hàm:</p>
<pre><code class="language-typescript">export type Service = { public: boolean };

export const services: Record&lt;string, Service&gt; = {
  www: { public: true },
  api: { public: true },
  admin: { public: false },
};

export function records(input: Record&lt;string, Service&gt;, onlyPublic = false) {
  return Object.fromEntries(
    Object.entries(input)
      .filter(([, s]) =&gt; !onlyPublic || s.public)
      .map(([name, s]) =&gt; [name, { content: '192.0.2.10', proxied: s.public }]),
  );
}</code></pre>
<p>Rồi <code>gen.ts</code>, ghi ra <code>main.tf.json</code>:</p>
<pre><code class="language-typescript">import fs from 'node:fs';
import { records, services } from './records.ts';

const onlyPublic = process.argv.includes('--only-public');
const config = {
  resource: {
    terraform_data: {
      record: { for_each: records(services, onlyPublic), input: '&#36;{each.value}' },
    },
  },
  output: { names: { value: '&#36;{keys(terraform_data.record)}' } },
};

fs.writeFileSync('main.tf.json', JSON.stringify(config, null, 2) + '&#92;n');
console.log('wrote main.tf.json:', Object.keys(config.resource.terraform_data.record.for_each).join(', '));</code></pre>
<pre><code class="language-bash">node gen.ts
mv main.tf main.tf.off     # Windows PowerShell: ren main.tf main.tf.off
terraform plan</code></pre>
<div class="out">wrote main.tf.json: www, api, admin
…
No changes. Your infrastructure matches the configuration.</div>
<p>Đọc kỹ dòng <code>No changes</code>. State vẫn là của lần apply bằng HCL, còn cấu hình giờ do TypeScript sinh ra, và Terraform không thấy khác gì. <strong>Bộ máy khai báo chỉ nhìn kết quả mô tả, không quan tâm bạn viết nó bằng cách nào.</strong></p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cách bạn viết</span><span class="lz-v">HCL, hoặc chương trình TypeScript/Python.</span></div>
<div class="lz-layer"><span class="lz-k">Bản mô tả trạng thái mong muốn</span><span class="lz-v">Danh sách tài nguyên và thuộc tính.</span></div>
<div class="lz-layer"><span class="lz-k">Bộ máy so sánh</span><span class="lz-v">So mô tả với state và thực tế, ra plan.</span></div>
<div class="lz-layer"><span class="lz-k">API nhà cung cấp</span><span class="lz-v">Tạo, sửa, xoá thật.</span></div>
</div>
<p>Pulumi và CDK cùng theo ý "chương trình tạo ra mô tả", nhưng cơ chế khác demo này: Pulumi có bộ máy và state riêng, CDK sinh template CloudFormation. Demo chỉ là bộ sinh tí hon để bạn <em>nhìn thấy</em> ý tưởng. Dạng Pulumi trông như sau:</p>
<pre><code class="language-typescript">import * as aws from '@pulumi/aws';

for (const env of ['dev', 'staging']) {
  new aws.s3.Bucket(&#96;uploads-&#36;{env}&#96;, { tags: { env } });
}</code></pre>
<p>(Không chạy trong bài: cần Pulumi CLI, gói <code>@pulumi/aws</code> và tài khoản AWS; tệp chỉ được kiểm cú pháp, chưa kiểm kiểu.) Còn CDK for Terraform (CDKTF), từng cho viết Terraform bằng TypeScript, đã được HashiCorp ghi là <em>ngừng dùng</em> (deprecated) từ 10/12/2025. Đừng bắt đầu dự án mới bằng nó.</p>

<h3>Cái giá của ngôn ngữ thật: một cờ, một bản ghi biến mất</h3>
<p>Có ngôn ngữ thật thì có test. Lưu <code>records.test.ts</code> rồi chạy <code>node --test records.test.ts</code>:</p>
<pre><code class="language-typescript">import test from 'node:test';
import assert from 'node:assert/strict';
import { records, services } from './records.ts';

test('every service gets a record', () =&gt; {
  assert.deepEqual(Object.keys(records(services)), Object.keys(services));
});

test('internal services are never proxied', () =&gt; {
  assert.equal(records(services).admin.proxied, false);
});</code></pre>
<div class="out">✔ every service gets a record (5.847417ms)
✔ internal services are never proxied (0.113166ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 115.040833</div>
<p>Hai test xanh. Bây giờ ai đó chạy bộ sinh với cờ <code>--only-public</code> (chỉ lấy dịch vụ công khai), ví dụ chép từ lệnh của môi trường demo:</p>
<pre><code class="language-bash">node gen.ts --only-public
terraform plan</code></pre>
<div class="out">wrote main.tf.json: www, api
…
  # terraform_data.record["admin"] will be destroyed
  # (because key ["admin"] is not in for_each map)
…
Plan: 0 to add, 0 to change, 1 to destroy.</div>
<p>Plan đòi <strong>xoá <code>admin</code></strong>. Test không bắt được, vì test chỉ kiểm hàm với giá trị mặc định. Bài học: dùng công cụ nào thì <em>bản plan</em> (hay preview, change set) vẫn là thứ cuối cùng phải đọc. Chạy lại <code>node gen.ts</code> không cờ, plan trở về sạch:</p>
<div class="out">No changes. Your infrastructure matches the configuration.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để cả <code>main.tf</code> và <code>main.tf.json</code> trong một thư mục.</strong> Terraform đọc mọi tệp <code>.tf</code> và <code>.tf.json</code> của thư mục rồi gộp làm một. Quên đổi tên thì gặp hai lỗi này, một cho resource và một cho output <code>names</code> (chạy thật):</p></div>
<div class="out">Error: Duplicate resource "terraform_data" configuration

  on main.tf.json line 4, in resource.terraform_data:
   4:       "record": {

A terraform_data resource named "record" was already declared at
main.tf:18,1-35. Resource names must be unique per type in each module.

Error: Duplicate output definition

  on main.tf.json line 24, in output:
  24:     "names": {

An output named "names" was already defined at main.tf:23,1-15. Output names
must be unique within a module.</div>
<table><thead><tr><th></th><th>HCL</th><th>Ngôn ngữ lập trình (Pulumi, CDK)</th></tr></thead><tbody>
<tr><td>Người mới trong đội đọc</td><td>Dễ đoán, khuôn giống nhau</td><td>Tuỳ người viết</td></tr>
<tr><td>Vòng lặp, hàm, kiểu</td><td>Có nhưng hạn chế</td><td>Đầy đủ</td></tr>
<tr><td>Test</td><td>Công cụ riêng của Terraform (bài 10.2)</td><td>Framework test quen thuộc</td></tr>
<tr><td>Người không chuyên lập trình</td><td>Học được nhanh hơn</td><td>Phải biết ngôn ngữ trước</td></tr>
<tr><td>Rủi ro</td><td>Lặp lại dài dòng</td><td>Logic rắc rối che mất hạ tầng thật</td></tr>
</tbody></table>

<h3>Khoá vào một cloud hay đa cloud</h3>
<p>Câu hay nghe: "Terraform đa cloud, nên đổi cloud dễ". Đúng một nửa. Cùng một bản ghi DNS, ở Cloudflare (<code>cloudflare.tf</code>) và ở AWS Route 53 (<code>route53.tf</code>). Lưu hai tệp này vào một thư mục <em>riêng</em> tên <code>iac-1-3-lock/</code>, nằm ngoài <code>iac-1-3/</code>: nếu đặt chung, Terraform sẽ đọc luôn chúng và đòi provider thật.</p>
<pre><code class="language-text">resource "cloudflare_dns_record" "site" {
  zone_id = var.zone_id
  name    = "www.example.com"
  type    = "A"
  content = "192.0.2.10"
  ttl     = 1
  proxied = true
}</code></pre>
<pre><code class="language-text">resource "aws_route53_record" "site" {
  zone_id = var.zone_id
  name    = "www.example.com"
  type    = "A"
  ttl     = 300
  records = ["192.0.2.10"]
}</code></pre>
<p>Một đoạn Node đọc hai tệp và so tên đối số, lưu thành <code>compare.mjs</code> cùng thư mục <code>iac-1-3-lock/</code> rồi chạy <code>node compare.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';

function read(file) {
  const text = fs.readFileSync(file, 'utf8');
  const type = text.match(/^resource "([a-z0-9_]+)"/m)[1];
  const args = [...text.matchAll(/^ {2}([a-z_]+)&#92;s*=/gm)].map((m) =&gt; m[1]);
  return { type, args };
}

const a = read('cloudflare.tf');
const b = read('route53.tf');
const only = (x, y) =&gt; x.args.filter((n) =&gt; !y.args.includes(n)).join(', ');

console.log('resource types:', a.type, '|', b.type);
console.log('same argument name:', a.args.filter((n) =&gt; b.args.includes(n)).join(', '));
console.log(&#96;only in &#36;{a.type}:&#96;, only(a, b));
console.log(&#96;only in &#36;{b.type}:&#96;, only(b, a));</code></pre>
<div class="out">resource types: cloudflare_dns_record | aws_route53_record
same argument name: zone_id, name, type, ttl
only in cloudflare_dns_record: content, proxied
only in aws_route53_record: records</div>
<p>(Hai tệp <code>.tf</code> chỉ qua <code>terraform fmt -check</code>; chưa <code>validate</code>, chưa apply: cần provider và tài khoản thật. Script chỉ so <em>tên</em> đối số, không so ý nghĩa.) Loại tài nguyên khác hẳn nhau. Cùng một giá trị IP, bên này là <code>content</code>, bên kia là danh sách <code>records</code>; <code>proxied</code> (cho đi qua mạng Cloudflare) không có bên Route 53. <strong>Đổi cloud là viết lại các khối resource.</strong> Thứ mang đi được là <em>ngôn ngữ, quy trình và kỹ năng</em> của bạn.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Kỹ năng và quy trình</span><span class="lz-v">PR, plan, state, module. Mang đi được nhiều nhất.</span></div>
<div class="lz-layer"><span class="lz-k">Công cụ và ngôn ngữ</span><span class="lz-v">HCL/Pulumi dùng lại được; CloudFormation thì không ra khỏi AWS.</span></div>
<div class="lz-layer"><span class="lz-k">Khối resource</span><span class="lz-v">Gắn chặt vào một hãng. Đổi hãng thì viết lại.</span></div>
<div class="lz-layer"><span class="lz-k">Dữ liệu và dịch vụ đặc thù</span><span class="lz-v">Khó rời nhất: cơ sở dữ liệu, hàng đợi, quyền truy cập. Công cụ IaC không chuyển hộ.</span></div>
</div>
<p>Khoá vào một cloud không tự nhiên là xấu. Công ty chỉ dùng AWS có thể chọn CloudFormation hoặc CDK để khỏi tự giữ state. Cái cần là <em>biết mình đang đổi gì lấy gì</em>.</p>

<h3>Giấy phép BSL và OpenTofu</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2014</span><span class="lz-t">Terraform mã nguồn mở</span><span class="lz-d">Giấy phép MPL 2.0 (Mozilla Public License).</span></div>
<div class="lz-step"><span class="lz-k">10/08/2023</span><span class="lz-t">HashiCorp đổi giấy phép</span><span class="lz-d">Sang BSL (Business Source License) 1.1; áp cho Terraform 1.6.0 trở đi.</span></div>
<div class="lz-step"><span class="lz-k">Cuối 08/2023</span><span class="lz-t">Cộng đồng fork</span><span class="lz-d">Nhóm đứng sau tuyên ngôn OpenTF rẽ nhánh từ bản MPL.</span></div>
<div class="lz-step"><span class="lz-k">20/09/2023</span><span class="lz-t">OpenTofu</span><span class="lz-d">Linux Foundation công bố, đổi tên từ OpenTF.</span></div>
</div>
<p><strong>BSL</strong> cho bạn xem mã nguồn nhưng kèm điều kiện, nên không còn là giấy phép mã nguồn mở. Tệp LICENSE của Terraform (đọc ngày 08/12/2026, bên cấp phép ghi là IBM) nói, tóm ý:</p>
<ul>
<li>Bạn <strong>được dùng cho production</strong>, trừ khi đem Terraform cung cấp cho bên thứ ba dưới dạng dịch vụ chạy hộ hoặc nhúng vào sản phẩm để cạnh tranh với bản trả phí của IBM.</li>
<li>Dùng cho việc nội bộ của tổ chức <strong>không</strong> bị coi là cạnh tranh.</li>
<li>Sau bốn năm kể từ ngày một bản được phát hành, bản đó chuyển sang MPL 2.0.</li>
</ul>
<p>Như vậy sinh viên dùng Terraform dựng hạ tầng cho đồ án hay web của mình không vướng điều cấm đó. Công ty bán dịch vụ xoay quanh Terraform thì cần pháp chế đọc bản gốc. Đây là tóm tắt để học, không phải tư vấn pháp lý.</p>
<p><strong>OpenTofu</strong> giữ MPL 2.0, gõ lệnh <code>tofu</code>. Tài liệu chuyển đổi của OpenTofu nói họ <em>hướng tới</em> tương thích với cấu hình Terraform, phần lớn mã chạy không cần sửa, và khuyên sao lưu state cùng mã trước khi chuyển. Hai bên đã có tính năng riêng, ví dụ OpenTofu mã hoá được state và tệp plan ngay phía máy bạn (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a> sẽ học kỹ). Bản ổn định mới nhất trên trang phát hành lúc soạn là 1.13.11 (30/11/2026). Cách chuyển nằm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-3-nang-cap">bài 6.3</a>.</p>
<p>Máy soạn dùng Terraform 1.5.7, bản thuộc dòng còn MPL 2.0 nhưng đã cũ. Một đội nên <em>ghim phiên bản công cụ</em>. Thử: tạo thư mục mới <code>iac-1-3-pin/</code> (ngoài <code>iac-1-3/</code>), lưu <code>main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.6.0"
}

resource "terraform_data" "demo" {
  input = "never reached on an older binary"
}</code></pre>
<pre><code class="language-bash">terraform init</code></pre>
<div class="out">Error: Unsupported Terraform Core version

  on main.tf line 2, in terraform:
   2:   required_version = "&gt;= 1.6.0"

This configuration does not support Terraform version 1.5.7. To proceed,
either choose another supported Terraform version or update this version
constraint. Version constraints are normally set for good reason, so updating
the constraint may lead to other errors or unexpected behavior.
[exit 1]</div>
<p>Trên máy bạn nếu Terraform từ 1.6 trở lên thì <code>init</code> sẽ qua; muốn thấy lỗi, đổi ràng buộc thành <code>"&lt; 1.0.0"</code>. <code>required_version</code> giống biển "chỉ xe từ tải trọng này được vào": chặn sớm, trước khi ai đó chạy nhầm bản.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy <code>tofu</code> và <code>terraform</code> giống nhau rồi dùng lẫn trên cùng một state.</strong> Hôm nay người A apply bằng <code>terraform</code>, mai người B apply bằng <code>tofu</code> hoặc một bản mới hơn: state có thể được ghi theo cách bản kia không đọc được, và tính năng riêng của một bên (như state đã mã hoá) chắc chắn bên kia không mở được. Cách tránh: mỗi dự án chốt <em>một</em> công cụ và một dải phiên bản, ghi trong README và CI; chuyển đổi là một việc có kế hoạch, có sao lưu.</p></div>

<h3>Chọn gì cho đội nhỏ</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Dự án đã có công cụ?</span><span class="lz-d">Có thì dùng đúng nó. Đừng đổi vì sở thích.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Tạo tài nguyên hay chỉnh máy?</span><span class="lz-d">Tạo: nhóm cấp phát. Chỉnh trong máy: Ansible.</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Chỉ AWS, mãi mãi?</span><span class="lz-d">Cân nhắc CDK/CloudFormation. Không thì Terraform/OpenTofu hoặc Pulumi.</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Ai sẽ bảo trì?</span><span class="lz-d">Cả đội giỏi TypeScript: Pulumi đáng thử. Đội lẫn dev và vận hành: HCL.</span></div>
</div>
<table><thead><tr><th>Tình huống</th><th>Gợi ý</th><th>Lý do</th></tr></thead><tbody>
<tr><td>Một VPS + Cloudflare, một người (như cuongthai.com)</td><td>Terraform hoặc OpenTofu cho DNS/R2; Ansible cho máy</td><td>Hai công cụ, mỗi cái một việc, tài liệu nhiều</td></tr>
<tr><td>Đồ án nhóm SWP391 triển khai lên một máy</td><td>Docker Compose + README; thêm Ansible nếu phải dựng lại máy nhiều lần</td><td>Chưa nhiều tài nguyên cloud để quản</td></tr>
<tr><td>Dự án khách chỉ dùng AWS, đội viết TypeScript</td><td>CDK, nếu khách đồng ý</td><td>AWS giữ state, cùng ngôn ngữ với ứng dụng</td></tr>
<tr><td>Công ty bán nền tảng chạy hộ Terraform</td><td>Hỏi pháp chế; cân nhắc OpenTofu</td><td>Đúng chỗ điều kiện BSL chạm tới</td></tr>
</tbody></table>
<p>Đây là gợi ý, không phải luật. Khoá này chọn <strong>Terraform (gõ được bằng OpenTofu) + Ansible</strong>, và Packer ở Chương 9. Quy tắc quan trọng hơn tên công cụ: <em>một thứ chỉ có một chủ</em>.</p>
<h3>cuongthai.com: khi nào chưa cần đổi gì</h3>
<p>Hiện web chạy Cloudflare → nginx → Docker Compose trên một VPS; ảnh được build ở máy nhà, rồi script <code>deploy-nha.sh</code> cho VPS kéo về và tráo. Docker Compose đã là một bản khai báo cho tầng ứng dụng. Phần còn dựng tay là bản ghi DNS, bucket R2 và cấu hình bên trong máy. Chỉ đáng thêm Terraform/OpenTofu khi phải dựng lại hoặc nhân đôi môi trường, hoặc khi người thứ hai cùng sửa hạ tầng; chỉ đáng thêm Ansible khi phải dựng máy thứ hai hoặc dựng lại máy cũ. Còn đổi script deploy lấy Pulumi hay CDK chỉ vì thích TypeScript thì chưa giải quyết việc gì.</p>

<h3>Nếu… thì sao, và góc kẻ xấu</h3>
<p><strong>Nếu</strong> khách bắt dùng công cụ bạn chưa học? Dùng bốn câu hỏi ở đầu bài để đọc công cụ mới: nó làm việc gì, viết bằng gì, giữ sổ ở đâu, giấy phép gì. Rồi tìm lệnh "xem trước" của nó (plan, preview, change set, check) trước khi học lệnh "làm".</p>
<p><strong>Góc kẻ xấu:</strong> chạy Pulumi hay CDK là <em>chạy chương trình</em>, kèm mọi gói nó nhập vào. Terraform cũng không vô hại: provider là chương trình thật chạy trên máy chạy plan. Vì vậy "chỉ plan thôi" trên một pull request lạ, trong CI đang giữ token cloud, vẫn là chạy mã người lạ. Bài học chuỗi cung ứng có thật: năm 2021, script Bash Uploader của Codecov bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải xoay (đổi mới) toàn bộ bí mật CI. Cách phòng: ghim phiên bản công cụ, provider, gói; giữ tệp khoá phiên bản; token phạm vi hẹp; không đưa bí mật cho pipeline của PR từ người ngoài.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu OJT ở một dự án outsourcing, bạn thường không được chọn công cụ. Bạn <em>nhận lại</em> mã người khác viết. Việc nên làm theo thứ tự:</p>
<ol>
<li>Nhìn đuôi tệp để nhận công cụ: <code>.tf</code>, <code>Pulumi.yaml</code>, <code>cdk.json</code>, template CloudFormation, thư mục <code>playbooks/</code> hay <code>roles/</code>, tệp <code>.sls</code>, <code>.nix</code>.</li>
<li>Tìm chỗ ghim phiên bản: <code>required_version</code>, <code>.terraform.lock.hcl</code>, <code>package.json</code>.</li>
<li>Hỏi: state ở đâu, ai được apply, apply từ CI hay từ laptop.</li>
<li>Chỉ chạy lệnh xem trước, và chỉ khi được cấp quyền. Không sửa tay trên console.</li>
</ol>
<p>Việc đổi công cụ là một quyết định có tài liệu: lý do, rủi ro, cách quay lui. Intern đề xuất được, nhưng không tự làm.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Terraform khác Ansible thế nào?"</strong> Trả lời mẫu: Terraform chủ yếu cấp phát tài nguyên và giữ state để biết mình quản gì; Ansible chủ yếu cấu hình bên trong máy qua SSH, không cần agent. Hai bên làm lấn được, nên đội cần quy định ai làm chủ cái gì. <em>Hỏi tiếp:</em> "Vì sao Terraform cần state?" Vì phải biết tài nguyên thật nào ứng với khối nào trong mã, gồm cả thứ đã bị xoá khỏi mã. <em>Lỗi hay gặp:</em> nói "Ansible không khai báo được".</p>
<p><strong>2 (intern/fresher). "OpenTofu là gì, sao có nó?"</strong> Trả lời mẫu: nhánh mã nguồn mở (MPL 2.0) của Terraform, thuộc Linux Foundation, ra đời sau khi HashiCorp chuyển Terraform sang BSL 1.1 năm 2023. <em>Hỏi tiếp:</em> "Công ty dùng Terraform nội bộ có vi phạm không?" Theo tệp LICENSE, dùng nội bộ không bị coi là cạnh tranh; trường hợp cụ thể thì hỏi pháp chế. <em>Lỗi hay gặp:</em> nói "Terraform giờ phải trả tiền".</p>
<p><strong>3 (1–2 năm). "Khi nào chọn Pulumi/CDK thay HCL?"</strong> Trả lời mẫu: khi đội mạnh về một ngôn ngữ, cần logic và test phong phú, và chấp nhận phải review kỹ preview; CDK thêm điều kiện chỉ làm AWS. <em>Hỏi tiếp:</em> "Rủi ro lớn nhất?" Logic trong chương trình làm thay đổi tập tài nguyên mà người review diff mã không thấy, như cờ <code>--only-public</code> ở trên. <em>Lỗi hay gặp:</em> chỉ nói "vì TypeScript quen hơn".</p>
<p><strong>4 (3+ năm). "Đa cloud nhờ Terraform có thật không?"</strong> Trả lời mẫu: một công cụ và quy trình dùng được cho nhiều hãng, nhưng khối resource không chuyển được; chi phí thật nằm ở dữ liệu, mạng, quyền. <em>Hỏi tiếp:</em> "Vậy có nên viết module che hết khác biệt?" Thường không: lớp trừu tượng chung chỉ giữ được phần giao nhau và khó gỡ lỗi. <em>Lỗi hay gặp:</em> hứa "đổi cloud chỉ cần đổi provider".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>iac-1-3/main.tf</code> như bài, chạy <code>init</code> và <code>apply -auto-approve</code>.</li>
<li>Thêm <code>records.ts</code>, <code>gen.ts</code>; chạy <code>node gen.ts</code>, đổi tên <code>main.tf</code> thành <code>main.tf.off</code>, rồi <code>terraform plan</code>.</li>
<li>Chạy <code>node gen.ts --only-public</code> rồi <code>terraform plan</code>. Viết một câu giải thích vì sao <code>admin</code> sắp bị xoá. <em>Không apply.</em></li>
<li>Chạy lại <code>node gen.ts</code> và <code>terraform plan</code>.</li>
<li>Viết README cho LabFlow: bạn chọn công cụ nào và trả lời bốn câu (làm việc gì, viết bằng gì, state nằm đâu/buộc vào đâu, giấy phép gì), thêm một lý do <em>không</em> chọn công cụ khác.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 và 4 in <code>No changes.</code>; bước 3 in <code>Plan: 0 to add, 0 to change, 1 to destroy.</code>; README trả lời đủ bốn câu hỏi ở đầu bài.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">HCL (ngôn ngữ cấu hình của HashiCorp)</span><span class="v">Cú pháp khối dùng trong Terraform và OpenTofu.</span></div>
<div class="kv"><span class="k">DSL (ngôn ngữ chuyên dụng)</span><span class="v">Ngôn ngữ thiết kế cho một loại việc.</span></div>
<div class="kv"><span class="k">BSL (giấy phép Business Source)</span><span class="v">Xem được mã, dùng có điều kiện, sau một thời hạn chuyển sang giấy phép mở.</span></div>
<div class="kv"><span class="k">MPL (giấy phép công cộng Mozilla)</span><span class="v">Một giấy phép mã nguồn mở.</span></div>
<div class="kv"><span class="k">Stack (cụm tài nguyên CloudFormation)</span><span class="v">Nhóm tài nguyên tạo, sửa, xoá cùng nhau.</span></div>
<div class="kv"><span class="k">Master/minion (chủ và tay chân)</span><span class="v">Mô hình Salt: máy chỉ huy và agent trên máy được quản.</span></div>
<div class="kv"><span class="k">Lock-in (bị khoá chân)</span><span class="v">Khó rời một công cụ hay một hãng vì chi phí chuyển đổi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>So công cụ bằng bốn câu: việc gì, viết bằng gì, buộc vào đâu, giấy phép gì.</li>
<li>Terraform, OpenTofu, Pulumi, CloudFormation, CDK chủ yếu cấp phát; Ansible, Salt chủ yếu cấu hình; Nix mô tả cả hệ điều hành.</li>
<li>Viết bằng HCL hay TypeScript thì cuối cùng vẫn là một bản mô tả để bộ máy so sánh; luôn đọc plan.</li>
<li>Đa cloud là dùng lại công cụ và kỹ năng, không phải dùng lại khối resource.</li>
<li>Từ 1.6.0 Terraform theo BSL 1.1; OpenTofu giữ MPL 2.0; chốt một công cụ và phiên bản cho mỗi dự án.</li>
<li>Đội nhỏ: theo thứ dự án đang có, ít công cụ nhất, mỗi thứ một chủ.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/syntax/json" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform JSON syntax</span><span class="lc-sub">Vì sao tệp .tf.json do chương trình sinh ra vẫn là cấu hình hợp lệ.</span></span>
</a>
<a class="link-card" href="https://raw.githubusercontent.com/hashicorp/terraform/main/LICENSE" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform LICENSE (BSL 1.1)</span><span class="lc-sub">Bản gốc điều kiện sử dụng; đọc mục Additional Use Grant.</span></span>
</a>
<a class="link-card" href="https://www.linuxfoundation.org/press/announcing-opentofu" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation: OpenTofu</span><span class="lc-sub">Thông cáo ngày 20/09/2023.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/manifesto/" target="_blank" rel="noopener">
  <span class="lc-ico">✊</span>
  <span class="lc-body"><span class="lc-title">OpenTofu manifesto</span><span class="lc-sub">Lý do rẽ nhánh theo lời những người khởi xướng.</span></span>
</a>
<a class="link-card" href="https://opentofu.org/docs/intro/migration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">Migrating to OpenTofu</span><span class="lc-sub">Các bước sao lưu và chuyển từ Terraform.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cdktf" target="_blank" rel="noopener">
  <span class="lc-ico">⛔</span>
  <span class="lc-body"><span class="lc-title">CDK for Terraform</span><span class="lc-sub">Trang ghi CDKTF đã ngừng dùng.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/state-and-backends/" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Pulumi state and backends</span><span class="lc-sub">Pulumi giữ state ở đâu.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/cloudformation-overview.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">How CloudFormation works</span><span class="lc-sub">Template, stack, change set và rollback.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/home.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">AWS CDK guide</span><span class="lc-sub">CDK triển khai qua CloudFormation thế nào.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/getting_started/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Introduction to Ansible</span><span class="lc-sub">Kiến trúc không agent, đi qua SSH.</span></span>
</a>
<a class="link-card" href="https://docs.saltproject.io/salt/user-guide/en/latest/topics/overview.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧂</span>
  <span class="lc-body"><span class="lc-title">Salt overview</span><span class="lc-sub">Master, minion và salt-ssh.</span></span>
</a>
<a class="link-card" href="https://nix.dev/tutorials/nix-language" target="_blank" rel="noopener">
  <span class="lc-ico">❄️</span>
  <span class="lc-body"><span class="lc-title">Nix language basics</span><span class="lc-sub">Đọc hiểu ngôn ngữ Nix từ đầu.</span></span>
</a>
<a class="link-card" href="https://nix.dev/concepts/flakes" target="_blank" rel="noopener">
  <span class="lc-ico">🧫</span>
  <span class="lc-body"><span class="lc-title">Nix flakes</span><span class="lc-sub">Trạng thái thử nghiệm của flakes.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">Sự cố script tải trong CI bị sửa.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — IaC workflow: Git, pull requests, review of plans|||1.4 — Quy trình IaC: Git, pull request, review bản plan",
      slug: "iac-1-4-git",
      type: "LESSON",
      isFreePreview: true,
      description: "Đưa mọi thay đổi hạ tầng qua pull request: đọc plan như đọc diff, apply đúng bản đã duyệt, giữ bí mật khỏi repo và không sửa tay trên console.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · The IaC workflow</span>
<h2>An infrastructure change is safe only when someone reads the plan first, and that exact plan is applied</h2>
<p class="lead">Your infrastructure code is in Git, but in what order do you change it? This lesson answers: what goes into a pull request (PR) for infrastructure, how to read a plan, and why you do not edit things by hand in the provider console. Afterwards you can open and review a Terraform PR yourself.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr">Git 6.1 — Anatomy of a pull request</a>, <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 — Branch protection and CODEOWNERS</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform basics</a>: a PR is where others read a change before it merges; the main branch is locked; <code>plan</code> previews, <code>apply</code> acts. This lesson goes further: reviewing the <em>effect</em> of a change, applying exactly what was approved, and dealing with manual edits.</p></div>
<p><strong>You need:</strong> Git, Node 22 or newer, <code>jq</code> (a JSON tool), Terraform installed in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1 — Lab setup</a>, and the idea of desired state from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">lesson 1.1</a>. No cloud account. The authoring machine runs Terraform 1.5.7 (an old release); newer releases may word things a little differently.</p>

<h3>The quote before the wall comes down</h3>
<p>A decent renovation has three steps. The builder hands over a <em>quote</em>: which wall comes down, which pipe gets replaced. The owner reads and signs. Only then does the work start, <em>exactly as signed</em>. For infrastructure the quote is the plan, the signature is the PR approval, and the demolition is <code>apply</code>.</p>
<p>When reviewing application code you read the <strong>diff</strong> (the text that differs between two versions). For infrastructure that is not enough: it shows <em>which text changed</em>, not <em>which real thing gets deleted</em>. So an infrastructure PR always has two things to read: the diff and the plan.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Branch</span><span class="lz-t">Branch, edit .tf</span><span class="lz-d">One PR, one job. Never edit main directly.</span></div>
<div class="lz-step"><span class="lz-k">2. Check</span><span class="lz-t">fmt, validate, plan</span><span class="lz-d">Commit first, then plan, so the plan matches one commit.</span></div>
<div class="lz-step"><span class="lz-k">3. PR</span><span class="lz-t">Attach the plan</span><span class="lz-d">Give the summary line and explain every destroyed resource.</span></div>
<div class="lz-step"><span class="lz-k">4. Review</span><span class="lz-t">Someone else reads both</span><span class="lz-d">Diff for intent, plan for effect.</span></div>
<div class="lz-step"><span class="lz-k">5. Apply</span><span class="lz-t">Apply exactly what was approved</span><span class="lz-d">One person, one run at a time.</span></div>
<div class="lz-step"><span class="lz-k">6. Confirm</span><span class="lz-t">Plan again: No changes</span><span class="lz-d">Merged does not mean in effect.</span></div>
</div>

<h3>Why every infrastructure change goes through a PR</h3>
<p>A PR gives you four things that clicking does not.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">A second pair of eyes</div><div class="lz-nsub">The author believes it is a small change. The reader is not blinded by that belief.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A recorded reason</div><div class="lz-nsub">Six months later you still know why that DNS record has no proxy.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">A way back</div><div class="lz-nsub">A revert (an inverse commit) restores the code. It does not restore deleted data.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">A place for machine checks</div><div class="lz-nsub">Formatting, syntax and security scans run on every PR.</div></div></div>
</div>
<p>An example of an operational command without enough guards: according to the AWS summary of the S3 us-east-1 disruption of February 2017, a team member ran a command to remove a small number of servers, entered one input incorrectly, and removed more servers than intended. AWS then changed the tool to remove capacity more slowly and to refuse to go below the minimum. The AWS fix is about guards in the tool. This lesson adds a rule of its own (not a conclusion of the AWS summary): <em>before acting, see what you are about to do</em>.</p>

<h3>The infrastructure repo: what to commit and what not</h3>
<p>The infrastructure repo holds the <em>description</em>, not the <em>bookkeeping</em> and not secrets. <strong>State</strong> (the file where Terraform records which real resource belongs to which block) contains readable values. So does a saved plan file.</p>
<table><thead><tr><th>File</th><th>Commit?</th><th>Why</th></tr></thead><tbody>
<tr><td><code>*.tf</code></td><td>Yes</td><td>The description, the thing to review.</td></tr>
<tr><td><code>.terraform.lock.hcl</code></td><td>Yes</td><td>Records the chosen provider (vendor plug-in) versions, so version changes get reviewed too. It tracks providers only, not modules (reusable configuration packages).</td></tr>
<tr><td><code>.terraform/</code></td><td>No</td><td>Working directory, <code>init</code> downloads it again.</td></tr>
<tr><td><code>*.tfstate*</code></td><td>No</td><td>Real IDs and secrets in clear text.</td></tr>
<tr><td><code>*.tfplan</code>, <code>plan.json</code></td><td>No</td><td>Contain variable values, sensitive ones included.</td></tr>
</tbody></table>
<pre><code class="language-text"># Terraform working directory (downloaded plugins, modules)
.terraform/

# State: real IDs and secrets in clear text
*.tfstate
*.tfstate.*

# Saved plans: also contain secrets in clear text
*.tfplan
plan.txt
plan.json

# Local variable values
*.auto.tfvars
secret.tfvars</code></pre>

<h3>Step by step: build the LabFlow repo</h3>
<p>Create a folder <code>labflow-infra</code> with two files: the <code>.gitignore</code> above and the <code>main.tf</code> below. <code>terraform_data</code> is a resource built into Terraform that only stores values in state. Here it <em>plays the role</em> of DNS records, a database volume and a database user; nothing real is created on any network.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "db_password" {
  type      = string
  sensitive = true
  default   = "chua-dat"
}

locals {
  region = "sin"
  records = {
    api = { target = "vps-1", proxied = true }
    www = { target = "vps-1", proxied = true }
    ssh = { target = "vps-1", proxied = false }
  }
}

resource "terraform_data" "dns" {
  for_each = local.records

  input = {
    name    = each.key
    target  = each.value.target
    proxied = each.value.proxied
  }
}

resource "terraform_data" "db_volume" {
  input            = { size_gb = 20 }
  triggers_replace = local.region
}

resource "terraform_data" "db_user" {
  input = var.db_password
}</code></pre>
<pre><code class="language-bash">mkdir -p ~/iac-lab/pr/labflow-infra ~/iac-lab/pr/tools
cd ~/iac-lab/pr/labflow-infra
<span class="tok-comment"># save main.tf and .gitignore here, then:</span>
git init -b main
terraform init
terraform apply -auto-approve
git add . &amp;&amp; git commit -m "infra: baseline"
git check-ignore -v terraform.tfstate pr.tfplan plan.json
git ls-files</code></pre>
<p>The last line of <code>apply</code>, then the two Git commands (on the authoring machine the repo also holds the <code>.github/</code> folder discussed below):</p>
<div class="out">Apply complete! Resources: 5 added, 0 changed, 0 destroyed.</div>
<div class="out">$ git check-ignore -v terraform.tfstate pr.tfplan plan.json
.gitignore:5:*.tfstate	terraform.tfstate
.gitignore:9:*.tfplan	pr.tfplan
.gitignore:11:plan.json	plan.json
$ git ls-files
.github/CODEOWNERS
.github/pull_request_template.md
.github/workflows/iac-check.yml
.gitignore
main.tf</div>
<p>There is no <code>.terraform.lock.hcl</code> because this lesson uses only the built-in resource and downloads no provider. A real project has that file and you commit it.</p>

<h3>Read a plan the way you read a diff</h3>
<p>A plan marks lines with symbols, like a diff. But a minus in a plan means a <em>real thing</em> disappears.</p>
<table><thead><tr><th>Symbol</th><th>Meaning</th><th>In plan JSON</th><th>What the reviewer does</th></tr></thead><tbody>
<tr><td><code>+</code></td><td>Create</td><td><code>["create"]</code></td><td>Does it cost money or open to the internet?</td></tr>
<tr><td><code>~</code></td><td>Update in place</td><td><code>["update"]</code></td><td>Read each attribute: old → new.</td></tr>
<tr><td><code>-/+</code></td><td>Destroy, then recreate</td><td><code>["delete","create"]</code></td><td>Stop. Where do the data and the ID go?</td></tr>
<tr><td><code>+/-</code></td><td>Create new, then destroy old</td><td><code>["create","delete"]</code></td><td>Still a replacement: old data is still gone.</td></tr>
<tr><td><code>-</code></td><td>Destroy</td><td><code>["delete"]</code></td><td>Stop. Is it intended?</td></tr>
<tr><td><code>&lt;=</code></td><td>Read data</td><td><code>["read"]</code></td><td>Usually harmless.</td></tr>
</tbody></table>
<p>A good reading order: (1) the last line <code>Plan: X to add, Y to change, Z to destroy</code>; (2) every <code>-/+</code> and <code>-</code> block with the heading line above it, and inside a <code>-/+</code> block the line marked <code># forces replacement</code>; (3) the <code>~</code> blocks; (4) compare with the PR description: is there a change <em>nobody mentioned</em>?</p>

<h3>PR A: matches the description, updates in place</h3>
<p>The PR says "turn off the proxy for the www record". Branch with <code>git switch -c pr-a-www-dns-only</code>, change one value, look at <code>git diff -U0</code>:</p>
<div class="out">@@ -15 +15 @@ locals {
-    www = { target = "vps-1", proxied = true }
+    www = { target = "vps-1", proxied = false }</div>
<p>Commit, then run <code>terraform plan</code>:</p>
<div class="out">  # terraform_data.dns["www"] will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "440a5a09-b0f1-b303-7f2e-916b5ca2eb53"
      ~ input  = {
            name    = "www"
          ~ proxied = true -&gt; false
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - name    = "www"
          - proxied = true
          - target  = "vps-1"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>One change, a <code>~</code>, exactly the <code>proxied</code> attribute. The <code>output</code> block shows <code>(known after apply)</code> because it is computed from <code>input</code>. Diff, plan and description agree.</p>

<h3>PR B: a one-line diff, a plan with a destroy</h3>
<p>Back to <code>main</code>, new branch. The PR says "move the region to Hong Kong". The diff is as small as it gets:</p>
<div class="out"> main.tf | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
@@ -12 +12 @@ locals {
-  region = "sin"
+  region = "hkg"</div>
<p>The plan says something else:</p>
<div class="out">  # terraform_data.db_volume must be replaced
-/+ resource "terraform_data" "db_volume" {
      ~ id               = "288bb0df-7cb8-13b8-01b1-42224cae211c" -&gt; (known after apply)
      ~ output           = {
          - size_gb = 20
        } -&gt; (known after apply)
      ~ triggers_replace = "sin" -&gt; "hkg"
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Only <em>one</em> resource is involved, yet the last line says <code>1 to add</code> and <code>1 to destroy</code>: each <code>-/+</code> is counted in both <code>add</code> and <code>destroy</code> (the old object is destroyed, a new one is added).</p>
<p><code>db_volume</code> plays the database disk. <code>triggers_replace</code> tells Terraform: if this value changes, replace the whole resource. Real providers also have attributes that force replacement this way (it may be a region or a name, depending on the provider). If this were a real disk, the data on the old one would go with it.</p>
<p><strong>Which attribute forces the replacement?</strong> With real providers, look inside the <code>-/+</code> block for the line ending in <code># forces replacement</code>; you saw that mark in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">lesson 1.2</a>. The PR B output above (<code>terraform_data</code>, Terraform 1.5.7) does <em>not</em> print it, so here you have to spot the changed <code>triggers_replace</code> line yourself.</p>
<p><strong>A guard in the code for resources that hold data:</strong> <code>lifecycle { prevent_destroy = true }</code> makes the plan fail with an error instead of destroying; it no longer works if the whole <code>resource</code> block is removed from the code, because the setting goes with it. See <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2</a>; <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a> will cover it in depth.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it is only a one-line PR, approve it quickly".</strong> Diff length does not measure risk. One line can replace a disk, while a rename of hundreds of lines can touch nothing. Without an attached plan, nothing has been reviewed.</p></div>

<h3>PR C: a rename in code, which Terraform reads as destroy and create</h3>
<p>Drop experiment B (<code>git restore main.tf</code>), go to <code>main</code>, make a new branch. The PR says "rename <code>api</code> to <code>backend</code> for clarity". After editing, run <code>terraform fmt</code> (it re-aligns), and the diff shows three lines, two of them whitespace only:</p>
<div class="out">@@ -14,3 +14,3 @@ locals {
-    api = { target = "vps-1", proxied = true }
-    www = { target = "vps-1", proxied = true }
-    ssh = { target = "vps-1", proxied = false }
+    backend = { target = "vps-1", proxied = true }
+    www     = { target = "vps-1", proxied = true }
+    ssh     = { target = "vps-1", proxied = false }</div>
<div class="out">  # terraform_data.dns["api"] will be destroyed
  # (because key ["api"] is not in for_each map)
  - resource "terraform_data" "dns" {
      - id     = "179a1d21-679b-aecb-aded-1e7a4b951248" -&gt; null
…
  # terraform_data.dns["backend"] will be created
  + resource "terraform_data" "dns" {
      + id     = (known after apply)
      + input  = {
          + name    = "backend"
          + proxied = true
          + target  = "vps-1"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Terraform identifies a resource by its <strong>address</strong> (for example <code>terraform_data.dns["api"]</code>). The key <code>api</code> is gone, so it destroys; the key <code>backend</code> is new, so it creates. If all you want is a rename <em>in code</em>, add a <code>moved.tf</code> file:</p>
<pre><code class="language-text">moved {
  from = terraform_data.dns["api"]
  to   = terraform_data.dns["backend"]
}</code></pre>
<div class="out">  # terraform_data.dns["backend"] will be updated in-place
  # (moved from terraform_data.dns["api"])
  ~ resource "terraform_data" "dns" {
        id     = "179a1d21-679b-aecb-aded-1e7a4b951248"
      ~ input  = {
          ~ name    = "api" -&gt; "backend"
            # (2 unchanged attributes hidden)
        }
      ~ output = {
          - name    = "api"
          - proxied = true
          - target  = "vps-1"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>The destroy is gone. One <code>~</code> remains because <code>name</code> comes from the key, so the real name changes too. The reviewer must ask: when a DNS record is renamed, who still calls the old name? The <code>moved</code> block is covered in depth in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4 — State surgery</a>.</p>

<h3>Let a machine count: the plan as JSON</h3>
<p>When a plan is hundreds of lines long, human eyes slip. <code>terraform show -json</code> turns a saved plan file into JSON where every resource has <code>change.actions</code>. Save this script as <code>~/iac-lab/pr/tools/plan-summary.mjs</code>:</p>
<pre><code class="language-javascript">// Reads the JSON of a saved plan and lists what a reviewer must look at.
// Usage: terraform show -json x.tfplan &gt; plan.json &amp;&amp; node plan-summary.mjs plan.json
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const count = { create: 0, update: 0, replace: 0, delete: 0 };
const lines = [];

for (const rc of plan.resource_changes ?? []) {
  const { actions } = rc.change;
  if (actions[0] === 'no-op' &amp;&amp; !rc.previous_address) continue;
  if (actions[0] === 'read') continue;
  // two actions = replacement, in either order
  const kind = actions.length === 2 ? 'replace' : actions[0];
  if (kind in count) count[kind] += 1;
  const mark = { create: '+', update: '~', replace: '-/+', delete: '-', 'no-op': '=' }[kind];
  const moved = rc.previous_address ? &#96; (moved from &#36;{rc.previous_address})&#96; : '';
  const why = rc.action_reason ? &#96; [&#36;{rc.action_reason}]&#96; : '';
  lines.push(&#96;&#36;{mark.padEnd(3)} &#36;{rc.address}&#36;{moved}&#36;{why}&#96;);
}

console.log(lines.join('&#92;n') || '(no resource changes)');
console.log(Object.entries(count).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' '));

const risky = count.delete + count.replace;
console.log(risky ? &#96;STOP: &#36;{risky} resource(s) will be destroyed&#96; : 'OK: nothing is destroyed');
process.exitCode = risky ? 2 : 0;</code></pre>
<p>The script looks at whatever <code>main.tf</code> says <em>now</em>. You already restored PR B, and your folder still holds PR C, so rebuild each of the three cases by hand, each with its own <code>-out</code> file name:</p>
<pre><code class="language-bash"><span class="tok-comment"># start from the committed code</span>
git restore main.tf; rm -f moved.tf

<span class="tok-comment"># case 1, PR B: in main.tf set region = "hkg", then:</span>
terraform plan -out=b.tfplan
terraform show -json b.tfplan &gt; plan.json
node ../tools/plan-summary.mjs plan.json

<span class="tok-comment"># case 2, PR C without moved</span>
git restore main.tf
<span class="tok-comment"># now rename key api to backend in main.tf, then:</span>
terraform fmt
terraform plan -out=c.tfplan
terraform show -json c.tfplan &gt; plan.json
node ../tools/plan-summary.mjs plan.json

<span class="tok-comment"># case 3, PR C with moved: keep that edit, create moved.tf (content above), then:</span>
terraform plan -out=d.tfplan
terraform show -json d.tfplan &gt; plan.json
node ../tools/plan-summary.mjs plan.json

<span class="tok-comment"># clean up</span>
git restore main.tf; rm moved.tf
git switch main</code></pre>
<p>The three summaries, in order: PR B, PR C without <code>moved</code>, PR C with <code>moved</code>:</p>
<div class="out">-/+ terraform_data.db_volume [replace_because_cannot_update]
create=0 update=0 replace=1 delete=0
STOP: 1 resource(s) will be destroyed</div>
<div class="out">-   terraform_data.dns["api"] [delete_because_each_key]
+   terraform_data.dns["backend"]
create=1 update=0 replace=0 delete=1
STOP: 1 resource(s) will be destroyed</div>
<div class="out">~   terraform_data.dns["backend"] (moved from terraform_data.dns["api"])
create=0 update=1 replace=0 delete=0
OK: nothing is destroyed</div>
<p>The part in square brackets is <code>action_reason</code>: the reason Terraform records in the JSON. The script exits with code 2 when something is destroyed, so a pipeline (a chain of automated steps) can use it to demand another approver. It does <em>not</em> know which deletion is dangerous, and it does not replace a reader. Full policies on plan JSON are in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">lesson 10.4</a>.</p>

<h3>Apply exactly what was approved</h3>
<p>You post a plan at 9, it is approved at 15. A bare <code>terraform apply</code> at that moment builds a <em>new</em> plan, which may differ from the approved one. The right way is to save the plan with <code>-out</code> and apply that very file.</p>
<pre><code class="language-bash">terraform plan -out=reviewed.tfplan   <span class="tok-comment"># the one sent for review</span>
terraform apply reviewed.tfplan       <span class="tok-comment"># runs at once, does NOT ask for yes</span></code></pre>
<p>An experiment on the authoring machine: save a plan while the code says <code>size_gb = 40</code>, then edit the code to <code>400</code>, then apply the saved file. Start on <code>main</code> with nothing uncommitted.</p>
<pre><code class="language-bash"><span class="tok-comment"># first set size_gb = 40 in main.tf</span>
terraform plan -out=reviewed.tfplan
<span class="tok-comment"># now set size_gb = 400 in main.tf</span>
terraform apply reviewed.tfplan
terraform plan</code></pre>
<div class="out">terraform_data.db_volume: Modifying... [id=288bb0df-7cb8-13b8-01b1-42224cae211c]
terraform_data.db_volume: Modifications complete after 0s [id=288bb0df-7cb8-13b8-01b1-42224cae211c]

Apply complete! Resources: 0 added, 1 changed, 0 destroyed.</div>
<p>The fake disk got 40, not 400. Plan again and the unapproved number is still waiting:</p>
<div class="out">  # terraform_data.db_volume will be updated in-place
  ~ resource "terraform_data" "db_volume" {
        id               = "288bb0df-7cb8-13b8-01b1-42224cae211c"
      ~ input            = {
          ~ size_gb = 40 -&gt; 400
        }
      ~ output           = {
          - size_gb = 40
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p><strong>Clean up before going on.</strong> Put the code back and make state match it again. A leftover, uncommitted <code>400</code> would later stop <code>pr-check.sh</code> at <code>Commit first</code>.</p>
<pre><code class="language-bash">git restore main.tf &amp;&amp; terraform apply -auto-approve</code></pre>
<p>And if someone else applied while you were waiting, and state changed? Terraform refuses the old plan file:</p>
<div class="out">Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.</div>
<p>This guard looks at <em>state</em>. A manual console edit does not touch state, so do not expect it to notice. And if two people each keep their own state on their laptops the guard is useless; you need shared, locked state, covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>.</p>
<p>Apply first or merge first? Both exist in practice. A team must pick one and write it down.</p>
<table><thead><tr><th>Way</th><th>You gain</th><th>You pay</th></tr></thead><tbody>
<tr><td>Apply before merging</td><td>A failed apply is fixed inside the PR; main never holds something that did not run.</td><td>Two open PRs easily step on each other.</td></tr>
<tr><td>Merge, then apply</td><td>Apply only from main, a single path.</td><td>You must plan again and compare; if apply fails, main is ahead of reality.</td></tr>
</tbody></table>
<p>A small team working by hand can use this rule: merge, note the commit hash (SHA), run plan <code>-out</code> at that exact commit, compare with the approved one, stop if it differs. cuongthai.com learned a lesson of the same kind: on 23/09/2026 its deploy script pushed <code>HEAD</code> <em>as of push time</em> instead of the deployed commit, so 26 undeployed commits reached GitHub. The fix was to pin the SHA at the very start.</p>

<h3>Plans and state hold secrets, even when the screen hides them</h3>
<p>The variable <code>db_password</code> has <code>sensitive = true</code>. Set a <em>fake</em> password through an environment variable:</p>
<pre><code class="language-bash">TF_VAR_db_password='gia-tri-GIA-de-thu-123' terraform plan -out=s.tfplan
terraform show -json s.tfplan | jq -c '.variables'
terraform apply s.tfplan
grep -n 'gia-tri-GIA' terraform.tfstate
terraform plan</code></pre>
<p>The first plan prints <code>input = (sensitive value)</code>, which looks reassuring. The plan file and the state file hide nothing:</p>
<div class="out">{"db_password":{"value":"gia-tri-GIA-de-thu-123"}}</div>
<div class="out">19:              "value": "gia-tri-GIA-de-thu-123",
23:              "value": "gia-tri-GIA-de-thu-123",</div>
<p>More surprising: the final <code>terraform plan</code> (variable no longer set) prints the old value straight to the <em>screen</em>, in the <code>output</code> attribute:</p>
<div class="out">  # terraform_data.db_user will be updated in-place
  ~ resource "terraform_data" "db_user" {
        id     = "86a76b56-b557-b838-0347-d16fa110e3a4"
      ~ input  = (sensitive value)
      ~ output = "gia-tri-GIA-de-thu-123" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p><strong>Clean up now</strong>, in a command <em>without</em> <code>TF_VAR_db_password</code>. Until you do, state holds the fake password while the code says <code>chua-dat</code> (the default, "not set"), so every later plan carries an extra <code>~ db_user</code> and your outputs will not match this lesson.</p>
<pre><code class="language-bash">terraform apply -auto-approve
rm s.tfplan</code></pre>
<p>This does not erase every copy: right after this apply, the backup file <code>terraform.tfstate.backup</code> still contains the old value. Harmless for a fake password; a real one that leaked must be rotated.</p>
<p>This is behaviour observed with <code>terraform_data</code> on Terraform 1.5.7; other providers and releases may differ. The rule: <strong>re-read the plan text before pasting it into a PR</strong>, treat a plan file like a password file, and limit who can see logs. State security is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>.</p>
<div class="callout danger"><p><strong>Pasted a secret into a PR?</strong> Deleting the comment is not enough: notification emails have gone out and someone may have copied it. Rotate (replace) that secret first, then clean up.</p></div>

<h3>No manual edits in the console</h3>
<p><strong>Drift</strong> is when the real thing differs from what code and state say. Picture someone repainting a wall without telling anyone. Terraform compares three things:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Code in Git</span><span class="lz-v">What you want.</span></div>
<div class="lz-layer"><span class="lz-k">State</span><span class="lz-v">What Terraform remembers it manages.</span></div>
<div class="lz-layer"><span class="lz-k">Real infrastructure</span><span class="lz-v">What is running. During plan, Terraform re-reads the objects listed in state.</span></div>
</div>
<p><code>terraform_data</code> has no outside object to edit by hand, so this part is a <strong>simulation</strong>. The script takes the lesson's real state and compares it with a JSON file playing "what is in the console": someone turned off the proxy on <code>www</code> and added a <code>debug</code> record.</p>
<pre><code class="language-javascript">// SIMULATION of what &#96;terraform plan&#96; does after someone edits the console.
// Rule (terraform plan docs): refresh = read the real objects that are in state,
// then compare the configuration with that refreshed picture.
import fs from 'node:fs';

const [stateFile, consoleFile, codeFile] = process.argv.slice(2);
const read = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));

// the real state of this lesson, from &#96;terraform show -json&#96;
const state = {};
for (const r of read(stateFile).values.root_module.resources) {
  if (r.name === 'dns') state[r.index] = r.values.input;
}
const real = read(consoleFile);
const code = codeFile ? read(codeFile) : state;

console.log('MÔ PHỎNG (không phải terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan');
let changes = 0;
for (const name of Object.keys(state).sort()) {
  if (!real[name]) {
    console.log(&#96;+   &#36;{name}: deleted by hand, will be created again&#96;);
    changes += 1;
    continue;
  }
  for (const key of ['target', 'proxied']) {
    if (real[name][key] !== code[name][key]) {
      console.log(&#96;~   &#36;{name}.&#36;{key}: &#36;{JSON.stringify(real[name][key])} -&gt; &#36;{JSON.stringify(code[name][key])}&#96;);
      changes += 1;
    }
  }
}
console.log(changes ? &#96;&#36;{changes} difference(s) the next apply will overwrite&#96; : 'No changes for managed records');
for (const name of Object.keys(real).filter((n) =&gt; !state[n])) {
  console.log(&#96;?   &#36;{name}: exists for real, not in state: a plan never mentions it&#96;);
}</code></pre>
<pre><code class="language-json">{
  "api": { "target": "vps-1", "proxied": true },
  "www": { "target": "vps-1", "proxied": false },
  "ssh": { "target": "vps-1", "proxied": false },
  "debug": { "target": "vps-1", "proxied": false }
}</code></pre>
<pre><code class="language-bash">terraform show -json &gt; ../state.json
node ../tools/drift-sim.mjs ../state.json ../tools/console.json</code></pre>
<div class="out">MÔ PHỎNG (không phải terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
~   www.proxied: false -&gt; true
1 difference(s) the next apply will overwrite
?   debug: exists for real, not in state: a plan never mentions it</div>
<p>The output header is Vietnamese for "simulation, not real terraform". The simulation keeps one rule: re-read the real objects listed in state, then compare with code (it assumes code matches state, i.e. the last plan was clean). It ignores how each provider reads attributes, computed attributes and <code>ignore_changes</code>. Results to remember (the second one comes from how real providers behave, the simulation does not show it):</p>
<ul>
<li>A manual edit to an attribute that <em>your code declares</em>: the next apply, maybe from an unrelated PR, overwrites it. A <code>~</code> line nobody can explain means stop and ask.</li>
<li>A manual edit to an attribute the code <em>does not declare</em> (optional, filled in by the provider) can stay, and the plan proposes nothing; the same goes for attributes listed in <code>ignore_changes</code> (a setting that tells Terraform to leave them alone). Terraform only pulls back what the configuration or the provider manages.</li>
<li>An object <em>created by hand</em>, not in state: the plan never mentions it. "No changes" does not mean the console holds nothing odd.</li>
</ul>
<p>Scheduled drift detection (<code>-refresh-only</code>, <code>-detailed-exitcode</code>) is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>; bringing hand-made objects under management is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>.</p>
<h4>When you must edit by hand during an incident</h4>
<p>"No manual edits" does not mean leaving the site down while waiting for review. Good teams have a <strong>break-glass</strong> procedure (like the emergency hammer on a bus):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tell</span><span class="lz-t">Announce it in the team channel</span><span class="lz-d">Who changes what and why; pause applies.</span></div>
<div class="lz-step"><span class="lz-k">Fix</span><span class="lz-t">Change as little as possible</span><span class="lz-d">Write down old and new values.</span></div>
<div class="lz-step"><span class="lz-k">Back to code</span><span class="lz-t">Open a PR right after</span><span class="lz-d">Keeping the fix: write it into code. Dropping it: apply restores declared attributes; revert the others by hand.</span></div>
<div class="lz-step"><span class="lz-k">Close</span><span class="lz-t">Clean plan</span><span class="lz-d">Wait for No changes, and check by hand the edited attributes that code does not declare.</span></div>
</div>

<h3>Package the workflow: PR template, owners, machine checks</h3>
<p>Rules kept in heads get forgotten. Put them in the repo. The PR template (<code>.github/pull_request_template.md</code>) asks exactly what a reviewer needs: what changes, which folder was planned, which commit, the summary line, a reason for each <code>-</code>, how to roll back.</p>
<pre><code class="language-text">## What changes, and why

## Plan
- Environment / folder:
- Commit used for the plan (git rev-parse --short HEAD):
- Summary line (Plan: X to add, Y to change, Z to destroy):
- Every "-" or "-/+" resource, with why it is safe:

## After apply
- [ ] A second &#96;terraform plan&#96; says "No changes"
- Rollback if it goes wrong:</code></pre>
<p><strong>CODEOWNERS</strong> (a file naming who is responsible for each path) combined with the protected-branch option "Require review from Code Owners" means a PR touching <code>*.tf</code> needs the infrastructure team's approval. The team name below is an example. Branch protection availability depends on your GitHub plan and repo type.</p>
<pre><code class="language-text"># Every Terraform file needs an approval from the infra owners
*.tf                  @labflow-org/infra
.terraform.lock.hcl   @labflow-org/infra
/.github/             @labflow-org/infra</code></pre>
<p>A minimal GitHub Actions workflow runs the checks that <em>need no cloud token (an access string)</em>:</p>
<pre><code class="language-yaml">name: iac-check
on:
  pull_request:
    paths: ["**.tf", ".terraform.lock.hcl"]
permissions:
  contents: read
jobs:
  static:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4.2.2
      - uses: hashicorp/setup-terraform@v3.1.2
        with:
          terraform_version: 1.5.7
      - run: terraform fmt -check -recursive -diff
      - run: terraform init -backend=false -input=false
      - run: terraform validate</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine cannot run GitHub Actions) — on your repo you should see:</strong> a PR changing a <code>.tf</code> file triggers the job <code>static</code>; a badly formatted file turns the <code>fmt</code> step red and prints a diff. <strong>Done when:</strong> after fixing the format the job is green. The file passed <code>actionlint</code>. Real projects should pin actions by SHA instead of a tag. Running <em>plan</em> in CI and approved apply are in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a>.</p></div>
<p>Without CI yet, a script stops you from skipping a step. Save it as <code>~/iac-lab/pr/tools/pr-check.sh</code> (on Windows use Git Bash or WSL):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run inside the Terraform folder before opening or updating a pull request.
set -euo pipefail
here="$(cd "$(dirname "$0")" &amp;&amp; pwd)"

if [ -n "$(git status --porcelain)" ]; then
  echo "Commit first: the plan must match one commit." &gt;&amp;2
  exit 1
fi

terraform fmt -check -recursive
terraform validate -no-color
terraform plan -no-color -input=false -out=pr.tfplan &gt;/dev/null
terraform show -no-color pr.tfplan &gt;plan.txt
terraform show -json pr.tfplan &gt;plan.json

echo "commit: $(git rev-parse --short HEAD)"
grep -E '^(Plan:|No changes)' plan.txt || true
node "$here/plan-summary.mjs" plan.json</code></pre>
<pre><code class="language-bash">git switch pr-a-www-dns-only
chmod +x ../tools/pr-check.sh
../tools/pr-check.sh</code></pre>
<p>Run on the branch of PR A, already committed:</p>
<div class="out">Success! The configuration is valid.

commit: 3f621d6
Plan: 0 to add, 1 to change, 0 to destroy.
~   terraform_data.dns["www"]
create=0 update=1 replace=0 delete=0
OK: nothing is destroyed</div>
<p>With uncommitted changes the script stops with <code>Commit first</code>: a plan must be traceable to exactly one commit.</p>

<h3>The attacker's view: opening a PR can be a way to run code</h3>
<p><code>plan</code> changes no infrastructure, but it is <em>not harmless</em>: it runs providers and reads data sources (read-only lookups) on the machine running the command. For example the <code>external</code> provider lets a data source call any program during plan. An attacker opens a PR adding such a block; if CI plans it automatically with a real token, their program can read the token.</p>
<ul>
<li>Do not run a plan with secrets for PRs from forks (outsiders' copies of the repo) or untrusted people.</li>
<li>The token used for plan only reads; the write token goes only to the approved apply step.</li>
<li>Review new providers, new modules and every change under <code>.github/</code> carefully.</li>
</ul>
<p>CI pipelines are real targets: according to the PyPI blog (11 December 2024), attackers took over a GitHub Actions workflow of the Ultralytics project and published malicious releases to PyPI. It was not a Terraform case, but the lesson carries over: whatever runs in CI with secrets must be reviewed like production code.</p>

<h3>cuongthai.com: what it does today, and when this is worth it</h3>
<div class="note-ct"><p>cuongthai.com runs on one VPS with Docker Compose, deploys with a script run by hand, and GitHub Actions only lints and type-checks the code and does not deploy. Something that happened: <code>deploy-nha.sh</code> had never deployed an nginx change, because the bind-mounted config file (mounted from the host into the container) lives outside the image. Edited in the repo, merged, and the server still ran the old file. That is why step 6, "confirm", exists: <em>merged</em> is not <em>in effect</em>.</p></div>
<p>Two races (03/07 and 06/07/2026), when deploys ran automatically on push, lead to a similar rule for apply: one path, one run at a time. What about plans for DNS and R2? With a single editor, a few records and rare changes, careful notes plus a script are still enough. Terraform plus PRs pays off when two or more people change infrastructure, when you need to rebuild or add environments, or when one wrong edit takes the site down. Working alone, still open a PR and read the plan: approving your own work is no control, but it is a pause in which you read.</p>

<h3>What if…</h3>
<ul>
<li><strong>The plan shows changes that are not yours?</strong> Drift, or someone merged without applying. Do not apply "to get it over with"; find the owner.</li>
<li><strong>Apply fails halfway?</strong> What was created stays in state (lesson 1.1). Fix the cause, plan again, get approval again.</li>
<li><strong>Does reverting the PR undo it?</strong> The code, yes. A deleted disk has to be restored from backup.</li>
<li><strong>A student group project where everyone edits?</strong> Only one person holds apply rights, and until state is shared safely nobody else applies.</li>
</ul>

<h3>How it is done at work</h3>
<p>In your first internship week you usually get read access to the infrastructure repo and one small change. Commonly:</p>
<ul>
<li>Every change goes through a PR, with the plan attached or posted by CI, and a reviewer.</li>
<li>Apply runs from CI with an approval step, not from laptops; state is remote, locked and readable by few.</li>
<li>The console is read-only for most; emergency write access is logged.</li>
<li>Tools depend on the client: GitHub says pull request, GitLab says merge request, and the runner may be Jenkins or Azure DevOps. Reading the plan stays the same.</li>
</ul>
<p>Before your first command, ask: "where is state, who applies, and do we apply before or after merging?"</p>

<h3>The interviewer will ask</h3>
<p><strong>1 (intern/fresher). "How do you review a Terraform PR?"</strong> Sample answer: read the description, the diff and the plan; check the summary line, inspect every <code>-</code> and <code>-/+</code>, look for changes nobody mentioned. <em>Follow-up:</em> "Why is the diff not enough?" Because the effect depends on state and the provider; one line can force a replacement. <em>Common mistake:</em> talking only about naming and formatting.</p>
<p><strong>2 (intern/fresher). "How does <code>~</code> differ from <code>-/+</code>?"</strong> Sample answer: <code>~</code> updates in place and keeps the resource; <code>-/+</code> destroys and recreates, the ID changes and data on it may be lost. <em>Follow-up:</em> "Why do some attributes force replacement?" The vendor API cannot change them on an existing object. <em>Common mistake:</em> assuming <code>+/-</code> (create first) loses no data.</p>
<p><strong>3 (1–2 years). "What is <code>plan -out</code> for?"</strong> Sample answer: to apply exactly the approved plan; if state has changed, Terraform reports it as stale. The file is sensitive and never committed. <em>Follow-up:</em> "Why is the stale check not enough?" It cannot see a console edit that leaves state alone, and it needs shared, locked state. <em>Common mistake:</em> saying the plan file is encrypted.</p>
<p><strong>4 (3+ years). "Someone edited the console during an incident. What next?"</strong> Sample answer: pause applies, record the change, plan to see the drift (and check by hand what the code does not declare), decide to keep or drop it, bring it into code through a PR, get a clean plan, then examine why a manual edit was needed. <em>Follow-up:</em> "Why not remove write access entirely?" The automated path can itself be broken; you need a controlled emergency exit. <em>Common mistake:</em> "apply right away to overwrite it", which can bring the incident back.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Work in a <em>new</em> folder, not the repo you experimented in: build <code>labflow-infra</code> as in "Step by step", writing <code>~/iac-lab/pr-practice/</code> wherever it says <code>~/iac-lab/pr/</code>. Save <code>plan-summary.mjs</code> and <code>pr-check.sh</code> into <code>../tools</code> and run <code>chmod +x ../tools/pr-check.sh</code>.</li>
<li>Branch <code>pr-a-www-dns-only</code>: set <code>proxied</code> of <code>www</code> to <code>false</code>, commit, run <code>../tools/pr-check.sh</code>.</li>
<li>Back to <code>main</code>, new branch: set <code>region</code> to <code>"hkg"</code>, commit, run the script again. <em>Do not apply.</em> Write a review comment rejecting this PR, naming the exact resource address. Write yours first, then compare with this sample: "<code>terraform_data.db_volume</code> gets <code>-/+</code> because <code>region</code> goes sin→hkg (<code>triggers_replace</code>); the data on the old disk will be lost; we need a backup and a data migration plan, or a separate PR; not approved."</li>
<li>Back to <code>main</code>, new branch: rename key <code>api</code> to <code>backend</code>, run <code>terraform fmt</code> and plan; add <code>moved.tf</code> and plan again.</li>
<li>Discard the experiment (<code>git restore main.tf</code>, <code>rm moved.tf</code>, <code>git switch main</code>), save <code>drift-sim.mjs</code> and <code>console.json</code> into <code>../tools</code> and run the simulation. Edit <code>console.json</code> to match the code and run again.</li>
</ol><p><strong>Done when:</strong> step 2 prints <code>OK: nothing is destroyed</code>; step 3 prints <code>STOP: 1 resource(s) will be destroyed</code>; step 4 goes from <code>Plan: 1 to add, 0 to change, 1 to destroy.</code> to <code>Plan: 0 to add, 1 to change, 0 to destroy.</code>; step 5, after the edit, prints <code>No changes for managed records</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pull request</span><span class="v">A proposal to merge a branch, where others read and approve.</span></div>
<div class="kv"><span class="k">Plan</span><span class="v">The list of things Terraform would do, not yet done.</span></div>
<div class="kv"><span class="k">Saved plan</span><span class="v">A file made with <code>-out</code>; applying it does exactly that.</span></div>
<div class="kv"><span class="k">Stale</span><span class="v">State changed after planning, so the plan file is refused.</span></div>
<div class="kv"><span class="k">Replacement</span><span class="v">Destroying the old object and making a new one instead of editing.</span></div>
<div class="kv"><span class="k">Drift</span><span class="v">The real object differs from what code and state say.</span></div>
<div class="kv"><span class="k">CODEOWNERS</span><span class="v">A file naming who must approve which paths.</span></div>
<div class="kv"><span class="k">Break-glass</span><span class="v">A recorded procedure for acting outside the normal path in an emergency.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An infrastructure PR needs both the diff (intent) and the plan (effect).</li>
<li>Read the summary line first, then every <code>-</code> and <code>-/+</code>; a small diff does not mean a small risk.</li>
<li>Apply the exact approved plan file; an old plan is refused once state has changed.</li>
<li>State and plan files hold secrets in clear text; re-read plan text before pasting it into a PR.</li>
<li>Manual edits to attributes your code declares get overwritten; undeclared attributes may stay with the plan proposing nothing; hand-made objects are invisible to the plan.</li>
<li>Merged is not finished: apply, then plan again until nothing changes.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">The -out and -detailed-exitcode options and the plan file warning.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/apply" target="_blank" rel="noopener">
  <span class="lc-ico">🔨</span>
  <span class="lc-body"><span class="lc-title">terraform apply</span><span class="lc-sub">How applying a saved plan behaves.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">JSON output format</span><span class="lc-sub">The plan JSON structure: actions and action_reason.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/files/dependency-lock" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Dependency lock file</span><span class="lc-sub">Why to commit .terraform.lock.hcl.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👤</span>
  <span class="lc-body"><span class="lc-title">About code owners</span><span class="lc-sub">Where CODEOWNERS lives and how to require review.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions secure use</span><span class="lc-sub">The danger of running untrusted code in CI.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS S3 us-east-1 summary (2017)</span><span class="lc-sub">AWS’s own summary of the disruption.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">PyPI: Ultralytics attack analysis</span><span class="lc-sub">A hijacked CI workflow leading to malicious packages.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Quy trình IaC</span>
<h2>Một thay đổi hạ tầng chỉ an toàn khi có người đọc bản plan trước, và đúng bản đó được áp dụng</h2>
<p class="lead">Mã hạ tầng nằm trong Git rồi, nhưng sửa nó theo trình tự nào? Bài này trả lời: pull request (PR, yêu cầu gộp thay đổi để người khác xem) cho hạ tầng gồm những gì, đọc plan (bản dự kiến việc công cụ sắp làm) ra sao, và vì sao không sửa tay trên console (trang quản trị bấm chuột của nhà cung cấp). Học xong bạn tự mở và review (soát) được một PR Terraform.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr">Git 6.1 — Giải phẫu một pull request</a>, <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 — Bảo vệ nhánh, CODEOWNERS</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản</a>: PR là nơi người khác đọc thay đổi trước khi gộp; nhánh chính được khoá; <code>plan</code> cho xem trước, <code>apply</code> mới làm thật. Bài này đi tiếp: review <em>tác động</em> của thay đổi, áp dụng đúng bản đã duyệt, và xử lý chuyện sửa tay.</p></div>
<p><strong>Cần có:</strong> Git, Node 22 trở lên, <code>jq</code> (công cụ đọc JSON), Terraform đã cài ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1 — Dựng lab</a>, và ý tưởng trạng thái mong muốn ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">bài 1.1</a>. Không cần tài khoản cloud. Máy soạn chạy Terraform 1.5.7 (bản cũ); bản mới in chữ có thể khác đôi chút.</p>

<h3>Bản dự toán trước khi đục tường</h3>
<p>Sửa nhà tử tế đi theo ba bước. Thợ đưa <em>bản dự toán</em>: đục tường nào, thay ống nào. Chủ nhà đọc và ký. Sau đó thợ mới đục, <em>đúng theo tờ đã ký</em>. Với hạ tầng, bản dự toán là plan, chữ ký là phê duyệt trên PR, còn đục tường là <code>apply</code>.</p>
<p>Review code ứng dụng, bạn đọc <strong>diff</strong> (phần chữ khác nhau giữa hai phiên bản). Với hạ tầng, diff chưa đủ: nó cho biết <em>chữ nào đổi</em>, không cho biết <em>vật thật nào bị xoá</em>. Vì thế PR hạ tầng luôn có hai thứ để đọc: diff và plan.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Nhánh</span><span class="lz-t">Tạo nhánh, sửa .tf</span><span class="lz-d">Một PR một việc. Không sửa thẳng trên main.</span></div>
<div class="lz-step"><span class="lz-k">2. Kiểm</span><span class="lz-t">fmt, validate, plan</span><span class="lz-d">Commit trước rồi mới plan, để plan ứng đúng một commit.</span></div>
<div class="lz-step"><span class="lz-k">3. PR</span><span class="lz-t">Đính kèm plan</span><span class="lz-d">Ghi dòng tổng kết và giải thích từng tài nguyên bị xoá.</span></div>
<div class="lz-step"><span class="lz-k">4. Review</span><span class="lz-t">Người khác đọc cả hai</span><span class="lz-d">Diff xem ý định, plan xem tác động.</span></div>
<div class="lz-step"><span class="lz-k">5. Apply</span><span class="lz-t">Áp dụng đúng bản đã duyệt</span><span class="lz-d">Một người, một lượt tại một thời điểm.</span></div>
<div class="lz-step"><span class="lz-k">6. Xác nhận</span><span class="lz-t">Plan lại: No changes</span><span class="lz-d">Đã gộp chưa có nghĩa là đã có hiệu lực.</span></div>
</div>

<h3>Vì sao mọi thay đổi hạ tầng đi qua PR</h3>
<p>PR cho bạn bốn thứ mà bấm tay không có.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mắt thứ hai</div><div class="lz-nsub">Người viết tin rằng mình chỉ đổi một chút. Người đọc không bị niềm tin đó che mắt.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lý do được ghi lại</div><div class="lz-nsub">Sáu tháng sau còn biết vì sao bản ghi DNS đó tắt proxy.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đường quay lui</div><div class="lz-nsub">Revert (tạo commit đảo ngược) trả lại mã. Dữ liệu đã bị xoá thì revert không trả lại được.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chỗ gắn máy kiểm</div><div class="lz-nsub">Định dạng, cú pháp, quét bảo mật chạy tự động trên từng PR.</div></div></div>
</div>
<p>Một ví dụ về lệnh vận hành thiếu chốt chặn: theo bản tóm tắt của AWS về sự cố S3 vùng us-east-1 tháng 2/2017, một nhân viên chạy lệnh gỡ một số ít máy chủ, nhập sai một tham số, và gỡ nhiều máy hơn dự định. AWS sau đó sửa công cụ để gỡ chậm hơn và chặn việc gỡ xuống dưới mức tối thiểu. Cách AWS sửa là thêm chốt chặn vào công cụ. Bài này rút thêm một quy tắc của riêng mình (không phải kết luận trong bản tóm tắt của AWS): <em>xem trước khi làm</em>, tức là thấy được mình sắp làm gì.</p>

<h3>Repo hạ tầng: commit gì, không commit gì</h3>
<p>Repo (kho mã) hạ tầng giữ <em>bản mô tả</em>, không giữ <em>sổ ghi chép</em> và không giữ bí mật. <strong>State</strong> (trạng thái: tệp Terraform ghi tài nguyên thật nào ứng với khối nào) chứa giá trị dạng đọc được. Tệp plan đã lưu cũng vậy.</p>
<table><thead><tr><th>Tệp</th><th>Commit?</th><th>Vì sao</th></tr></thead><tbody>
<tr><td><code>*.tf</code></td><td>Có</td><td>Bản mô tả, thứ cần review.</td></tr>
<tr><td><code>.terraform.lock.hcl</code></td><td>Có</td><td>Ghi phiên bản provider (bộ nối nhà cung cấp) đã chọn, để đổi phiên bản cũng được review. Nó chỉ theo dõi provider, không theo dõi module (gói cấu hình dùng lại).</td></tr>
<tr><td><code>.terraform/</code></td><td>Không</td><td>Thư mục làm việc, tải lại được bằng <code>init</code>.</td></tr>
<tr><td><code>*.tfstate*</code></td><td>Không</td><td>Có ID thật và bí mật dạng rõ.</td></tr>
<tr><td><code>*.tfplan</code>, <code>plan.json</code></td><td>Không</td><td>Chứa giá trị biến, kể cả biến nhạy cảm.</td></tr>
</tbody></table>
<pre><code class="language-text"># Thư mục làm việc của Terraform (plugin, module tải về)
.terraform/

# State: ID thật và bí mật dạng rõ
*.tfstate
*.tfstate.*

# Plan đã lưu: cũng chứa bí mật dạng rõ
*.tfplan
plan.txt
plan.json

# Giá trị biến để riêng trên máy
*.auto.tfvars
secret.tfvars</code></pre>

<h3>Chạy thử từng bước: dựng repo LabFlow</h3>
<p>Tạo thư mục <code>labflow-infra</code> và lưu hai tệp: <code>.gitignore</code> ở trên và <code>main.tf</code> dưới đây. <code>terraform_data</code> là tài nguyên có sẵn trong Terraform, chỉ lưu giá trị trong state. Ở đây nó <em>đóng vai</em> bản ghi DNS, ổ đĩa CSDL và người dùng CSDL; không có gì thật bị tạo trên mạng.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.7"
}

variable "db_password" {
  type      = string
  sensitive = true
  default   = "chua-dat"
}

locals {
  region = "sin"
  records = {
    api = { target = "vps-1", proxied = true }
    www = { target = "vps-1", proxied = true }
    ssh = { target = "vps-1", proxied = false }
  }
}

resource "terraform_data" "dns" {
  for_each = local.records

  input = {
    name    = each.key
    target  = each.value.target
    proxied = each.value.proxied
  }
}

resource "terraform_data" "db_volume" {
  input            = { size_gb = 20 }
  triggers_replace = local.region
}

resource "terraform_data" "db_user" {
  input = var.db_password
}</code></pre>
<pre><code class="language-bash">mkdir -p ~/iac-lab/pr/labflow-infra ~/iac-lab/pr/tools
cd ~/iac-lab/pr/labflow-infra
<span class="tok-comment"># lưu main.tf và .gitignore vào đây, rồi:</span>
git init -b main
terraform init
terraform apply -auto-approve
git add . &amp;&amp; git commit -m "infra: baseline"
git check-ignore -v terraform.tfstate pr.tfplan plan.json
git ls-files</code></pre>
<p>Dòng cuối của <code>apply</code>, rồi kết quả hai lệnh Git (trên máy soạn, repo còn có thêm thư mục <code>.github/</code> sẽ nói ở dưới):</p>
<div class="out">Apply complete! Resources: 5 added, 0 changed, 0 destroyed.</div>
<div class="out">$ git check-ignore -v terraform.tfstate pr.tfplan plan.json
.gitignore:5:*.tfstate	terraform.tfstate
.gitignore:9:*.tfplan	pr.tfplan
.gitignore:11:plan.json	plan.json
$ git ls-files
.github/CODEOWNERS
.github/pull_request_template.md
.github/workflows/iac-check.yml
.gitignore
main.tf</div>
<p>Không thấy <code>.terraform.lock.hcl</code> vì bài này chỉ dùng tài nguyên dựng sẵn, không tải provider nào. Dự án thật sẽ có tệp đó và bạn commit nó.</p>

<h3>Đọc plan như đọc diff</h3>
<p>Plan cũng dùng ký hiệu ở đầu dòng như diff. Nhưng dấu trừ trong plan nghĩa là một <em>vật thật</em> biến mất.</p>
<table><thead><tr><th>Ký hiệu</th><th>Nghĩa</th><th>Trong plan JSON</th><th>Người review làm gì</th></tr></thead><tbody>
<tr><td><code>+</code></td><td>Tạo mới</td><td><code>["create"]</code></td><td>Có tốn tiền, có mở ra internet không?</td></tr>
<tr><td><code>~</code></td><td>Sửa tại chỗ</td><td><code>["update"]</code></td><td>Đọc từng thuộc tính: giá trị cũ → mới.</td></tr>
<tr><td><code>-/+</code></td><td>Xoá rồi tạo lại</td><td><code>["delete","create"]</code></td><td>Dừng. Dữ liệu và ID đi đâu?</td></tr>
<tr><td><code>+/-</code></td><td>Tạo mới rồi xoá cũ</td><td><code>["create","delete"]</code></td><td>Vẫn là thay thế: dữ liệu cũ vẫn mất.</td></tr>
<tr><td><code>-</code></td><td>Xoá</td><td><code>["delete"]</code></td><td>Dừng. Có chủ đích không?</td></tr>
<tr><td><code>&lt;=</code></td><td>Đọc dữ liệu</td><td><code>["read"]</code></td><td>Thường vô hại.</td></tr>
</tbody></table>
<p>Trình tự đọc nên theo: (1) dòng cuối <code>Plan: X to add, Y to change, Z to destroy</code>; (2) mọi khối <code>-/+</code> và <code>-</code> cùng dòng tiêu đề ngay trên nó, và trong khối <code>-/+</code> thì dòng có chữ <code># forces replacement</code>; (3) các khối <code>~</code>; (4) so với mô tả PR: có thay đổi nào <em>không ai nhắc tới</em> không?</p>

<h3>PR A: đúng như mô tả, sửa tại chỗ</h3>
<p>PR ghi "tắt proxy cho bản ghi www". Tạo nhánh bằng <code>git switch -c pr-a-www-dns-only</code>, đổi một giá trị, xem <code>git diff -U0</code>:</p>
<div class="out">@@ -15 +15 @@ locals {
-    www = { target = "vps-1", proxied = true }
+    www = { target = "vps-1", proxied = false }</div>
<p>Commit, rồi chạy <code>terraform plan</code>:</p>
<div class="out">  # terraform_data.dns["www"] will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "440a5a09-b0f1-b303-7f2e-916b5ca2eb53"
      ~ input  = {
            name    = "www"
          ~ proxied = true -&gt; false
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - name    = "www"
          - proxied = true
          - target  = "vps-1"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Một thay đổi, dấu <code>~</code>, đúng thuộc tính <code>proxied</code>. Khối <code>output</code> hiện <code>(known after apply)</code> (chỉ biết sau khi áp dụng) vì nó được tính từ <code>input</code>. Diff, plan và mô tả khớp nhau.</p>

<h3>PR B: diff một dòng, plan có một lần xoá</h3>
<p>Trở về <code>main</code>, tạo nhánh khác. PR ghi "chuyển vùng sang Hong Kong". Diff nhỏ hết mức:</p>
<div class="out"> main.tf | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
@@ -12 +12 @@ locals {
-  region = "sin"
+  region = "hkg"</div>
<p>Nhưng plan nói khác:</p>
<div class="out">  # terraform_data.db_volume must be replaced
-/+ resource "terraform_data" "db_volume" {
      ~ id               = "288bb0df-7cb8-13b8-01b1-42224cae211c" -&gt; (known after apply)
      ~ output           = {
          - size_gb = 20
        } -&gt; (known after apply)
      ~ triggers_replace = "sin" -&gt; "hkg"
        # (1 unchanged attribute hidden)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Chỉ có <em>một</em> tài nguyên, mà dòng cuối ghi <code>1 to add</code> và <code>1 to destroy</code>: mỗi <code>-/+</code> được đếm vào cả <code>add</code> lẫn <code>destroy</code> (xoá vật cũ, thêm vật mới).</p>
<p><code>db_volume</code> đóng vai ổ đĩa của cơ sở dữ liệu. <code>triggers_replace</code> bảo Terraform: giá trị này đổi thì phải thay cả tài nguyên. Ở provider thật cũng có thuộc tính buộc thay mới như thế (ví dụ có thể là vùng hay tên, tuỳ provider). Nếu đây là ổ đĩa thật, dữ liệu nằm trên ổ cũ sẽ đi theo nó.</p>
<p><strong>Thuộc tính nào buộc thay mới?</strong> Với provider thật, trong khối <code>-/+</code>, tìm dòng có <code># forces replacement</code>; bạn đã thấy dấu này ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">bài 1.2</a>. Output PR B ở trên (<code>terraform_data</code>, Terraform 1.5.7) <em>không</em> in dấu đó, nên ở đây bạn phải tự nhìn ra dòng <code>triggers_replace</code> đã đổi.</p>
<p><strong>Chốt chặn trong mã cho tài nguyên chứa dữ liệu:</strong> <code>lifecycle { prevent_destroy = true }</code> làm plan báo lỗi thay vì xoá; nó không còn tác dụng nếu bạn xoá cả khối <code>resource</code> khỏi mã, vì dòng cài đặt đi theo luôn. Xem <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2</a>; <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a> sẽ học kỹ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "PR chỉ đổi một dòng, duyệt nhanh thôi".</strong> Độ dài diff không đo được rủi ro. Một dòng có thể thay cả ổ đĩa, còn một đợt đổi tên hàng trăm dòng có thể không động tới gì. Không có plan đính kèm thì chưa review.</p></div>

<h3>PR C: đổi tên trong mã, Terraform hiểu là xoá và tạo</h3>
<p>Bỏ thử nghiệm B (<code>git restore main.tf</code>), về <code>main</code>, tạo nhánh mới. PR ghi "đổi tên <code>api</code> thành <code>backend</code> cho dễ hiểu". Sửa xong, chạy <code>terraform fmt</code> (tự căn lề), diff hiện ba dòng, trong đó hai dòng chỉ đổi khoảng trắng:</p>
<div class="out">@@ -14,3 +14,3 @@ locals {
-    api = { target = "vps-1", proxied = true }
-    www = { target = "vps-1", proxied = true }
-    ssh = { target = "vps-1", proxied = false }
+    backend = { target = "vps-1", proxied = true }
+    www     = { target = "vps-1", proxied = true }
+    ssh     = { target = "vps-1", proxied = false }</div>
<div class="out">  # terraform_data.dns["api"] will be destroyed
  # (because key ["api"] is not in for_each map)
  - resource "terraform_data" "dns" {
      - id     = "179a1d21-679b-aecb-aded-1e7a4b951248" -&gt; null
…
  # terraform_data.dns["backend"] will be created
  + resource "terraform_data" "dns" {
      + id     = (known after apply)
      + input  = {
          + name    = "backend"
          + proxied = true
          + target  = "vps-1"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p>Terraform nhận diện tài nguyên bằng <strong>địa chỉ</strong> (ví dụ <code>terraform_data.dns["api"]</code>). Khoá <code>api</code> không còn thì nó xoá; khoá <code>backend</code> mới xuất hiện thì nó tạo. Nếu việc bạn muốn chỉ là đổi tên <em>trong mã</em>, thêm tệp <code>moved.tf</code>:</p>
<pre><code class="language-text">moved {
  from = terraform_data.dns["api"]
  to   = terraform_data.dns["backend"]
}</code></pre>
<div class="out">  # terraform_data.dns["backend"] will be updated in-place
  # (moved from terraform_data.dns["api"])
  ~ resource "terraform_data" "dns" {
        id     = "179a1d21-679b-aecb-aded-1e7a4b951248"
      ~ input  = {
          ~ name    = "api" -&gt; "backend"
            # (2 unchanged attributes hidden)
        }
      ~ output = {
          - name    = "api"
          - proxied = true
          - target  = "vps-1"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Hết xoá. Vẫn còn một <code>~</code> vì <code>name</code> lấy từ khoá, tức là tên thật cũng đổi. Người review phải hỏi: đổi tên bản ghi DNS thì ai còn đang gọi tên cũ? Khối <code>moved</code> học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4 — Phẫu thuật state</a>.</p>

<h3>Để máy đếm giúp: plan dạng JSON</h3>
<p>Plan dài hàng trăm dòng thì mắt người dễ trượt. <code>terraform show -json</code> đổi tệp plan đã lưu thành JSON, trong đó mỗi tài nguyên có <code>change.actions</code>. Lưu script sau thành <code>~/iac-lab/pr/tools/plan-summary.mjs</code>:</p>
<pre><code class="language-javascript">// Đọc JSON của plan đã lưu, liệt kê thứ người review phải xem.
// Cách dùng: terraform show -json x.tfplan &gt; plan.json &amp;&amp; node plan-summary.mjs plan.json
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const count = { create: 0, update: 0, replace: 0, delete: 0 };
const lines = [];

for (const rc of plan.resource_changes ?? []) {
  const { actions } = rc.change;
  if (actions[0] === 'no-op' &amp;&amp; !rc.previous_address) continue;
  if (actions[0] === 'read') continue;
  // hai hành động = thay thế, thứ tự nào cũng vậy
  const kind = actions.length === 2 ? 'replace' : actions[0];
  if (kind in count) count[kind] += 1;
  const mark = { create: '+', update: '~', replace: '-/+', delete: '-', 'no-op': '=' }[kind];
  const moved = rc.previous_address ? &#96; (moved from &#36;{rc.previous_address})&#96; : '';
  const why = rc.action_reason ? &#96; [&#36;{rc.action_reason}]&#96; : '';
  lines.push(&#96;&#36;{mark.padEnd(3)} &#36;{rc.address}&#36;{moved}&#36;{why}&#96;);
}

console.log(lines.join('&#92;n') || '(no resource changes)');
console.log(Object.entries(count).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' '));

const risky = count.delete + count.replace;
console.log(risky ? &#96;STOP: &#36;{risky} resource(s) will be destroyed&#96; : 'OK: nothing is destroyed');
process.exitCode = risky ? 2 : 0;</code></pre>
<p>Script đọc đúng thứ <code>main.tf</code> đang ghi <em>lúc này</em>. PR B bạn đã bỏ đi, còn thư mục đang giữ PR C, nên phải sửa lại tay cho từng trường hợp trong ba trường hợp, mỗi trường hợp một tên tệp <code>-out</code> riêng:</p>
<pre><code class="language-bash"><span class="tok-comment"># bắt đầu từ mã đã commit</span>
git restore main.tf; rm -f moved.tf

<span class="tok-comment"># trường hợp 1, PR B: trong main.tf đặt region = "hkg", rồi:</span>
terraform plan -out=b.tfplan
terraform show -json b.tfplan &gt; plan.json
node ../tools/plan-summary.mjs plan.json

<span class="tok-comment"># trường hợp 2, PR C chưa có moved</span>
git restore main.tf
<span class="tok-comment"># giờ đổi khoá api thành backend trong main.tf, rồi:</span>
terraform fmt
terraform plan -out=c.tfplan
terraform show -json c.tfplan &gt; plan.json
node ../tools/plan-summary.mjs plan.json

<span class="tok-comment"># trường hợp 3, PR C có moved: giữ bản sửa đó, tạo moved.tf (nội dung ở trên), rồi:</span>
terraform plan -out=d.tfplan
terraform show -json d.tfplan &gt; plan.json
node ../tools/plan-summary.mjs plan.json

<span class="tok-comment"># dọn dẹp</span>
git restore main.tf; rm moved.tf
git switch main</code></pre>
<p>Ba bản tóm tắt theo thứ tự: PR B, PR C chưa có <code>moved</code>, PR C có <code>moved</code>:</p>
<div class="out">-/+ terraform_data.db_volume [replace_because_cannot_update]
create=0 update=0 replace=1 delete=0
STOP: 1 resource(s) will be destroyed</div>
<div class="out">-   terraform_data.dns["api"] [delete_because_each_key]
+   terraform_data.dns["backend"]
create=1 update=0 replace=0 delete=1
STOP: 1 resource(s) will be destroyed</div>
<div class="out">~   terraform_data.dns["backend"] (moved from terraform_data.dns["api"])
create=0 update=1 replace=0 delete=0
OK: nothing is destroyed</div>
<p>Phần trong ngoặc vuông là <code>action_reason</code>: lý do Terraform ghi trong JSON. Script thoát mã 2 khi có tài nguyên bị huỷ, nên pipeline (chuỗi bước tự động) dùng nó để đòi thêm người duyệt được. Nó <em>không</em> biết xoá cái nào thì nguy hiểm, và không thay người đọc. Viết chính sách đầy đủ trên plan JSON để ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">bài 10.4</a>.</p>

<h3>Duyệt cái gì thì áp dụng đúng cái đó</h3>
<p>Bạn gửi plan lúc 9 giờ, được duyệt lúc 15 giờ. Nếu lúc đó chạy <code>terraform apply</code> trơn, Terraform lập một plan <em>mới</em>, có thể khác bản đã duyệt. Cách đúng là lưu plan ra tệp bằng <code>-out</code> rồi apply chính tệp đó.</p>
<pre><code class="language-bash">terraform plan -out=reviewed.tfplan   <span class="tok-comment"># bản đem đi duyệt</span>
terraform apply reviewed.tfplan       <span class="tok-comment"># chạy luôn, KHÔNG hỏi lại yes</span></code></pre>
<p>Thử nghiệm trên máy soạn: lưu plan khi mã ghi <code>size_gb = 40</code>, sau đó sửa mã thành <code>400</code>, rồi apply tệp đã lưu. Bắt đầu ở <code>main</code>, không còn thay đổi nào chưa commit.</p>
<pre><code class="language-bash"><span class="tok-comment"># trước hết đặt size_gb = 40 trong main.tf</span>
terraform plan -out=reviewed.tfplan
<span class="tok-comment"># giờ đặt size_gb = 400 trong main.tf</span>
terraform apply reviewed.tfplan
terraform plan</code></pre>
<div class="out">terraform_data.db_volume: Modifying... [id=288bb0df-7cb8-13b8-01b1-42224cae211c]
terraform_data.db_volume: Modifications complete after 0s [id=288bb0df-7cb8-13b8-01b1-42224cae211c]

Apply complete! Resources: 0 added, 1 changed, 0 destroyed.</div>
<p>Ổ đĩa giả nhận 40, không phải 400. Chạy plan lại thì con số chưa được duyệt vẫn đang chờ:</p>
<div class="out">  # terraform_data.db_volume will be updated in-place
  ~ resource "terraform_data" "db_volume" {
        id               = "288bb0df-7cb8-13b8-01b1-42224cae211c"
      ~ input            = {
          ~ size_gb = 40 -&gt; 400
        }
      ~ output           = {
          - size_gb = 40
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p><strong>Dọn trước khi đi tiếp.</strong> Trả mã về cũ rồi cho state khớp lại. Con số <code>400</code> còn sót, chưa commit, sẽ làm <code>pr-check.sh</code> ở phần sau dừng ở <code>Commit first</code>.</p>
<pre><code class="language-bash">git restore main.tf &amp;&amp; terraform apply -auto-approve</code></pre>
<p>Còn nếu trong lúc chờ, người khác đã apply và state đổi? Terraform từ chối tệp plan cũ:</p>
<div class="out">Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.</div>
<p>Chốt này nhìn vào <em>state</em>. Một cú sửa tay trên console không đụng state, nên đừng trông chờ nó phát hiện. Và khi hai người dùng hai bản state riêng trên laptop thì chốt này vô dụng; cần state chung có khoá, học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>.</p>
<p>Apply trước hay gộp trước? Cả hai đều gặp ngoài thực tế. Đội phải chọn một và ghi ra.</p>
<table><thead><tr><th>Cách</th><th>Được</th><th>Mất</th></tr></thead><tbody>
<tr><td>Apply trước khi gộp</td><td>Apply hỏng thì sửa ngay trong PR; main không chứa thứ chưa chạy được.</td><td>Hai PR mở cùng lúc dễ giẫm nhau.</td></tr>
<tr><td>Gộp rồi mới apply</td><td>Chỉ apply từ main, một đường duy nhất.</td><td>Phải plan lại và so; apply hỏng thì main đã đi trước thực tế.</td></tr>
</tbody></table>
<p>Đội nhỏ làm tay có thể theo quy tắc: gộp, ghi lại mã commit (SHA), plan <code>-out</code> tại đúng commit đó, so với bản đã duyệt, khác thì dừng. cuongthai.com đã học điều cùng loại: ngày 23/09/2026 script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub. Cách sửa là chốt SHA ngay lúc bắt đầu.</p>

<h3>Plan và state chứa bí mật, kể cả khi màn hình che</h3>
<p>Biến <code>db_password</code> có <code>sensitive = true</code>. Đặt một mật khẩu <em>giả</em> qua biến môi trường:</p>
<pre><code class="language-bash">TF_VAR_db_password='gia-tri-GIA-de-thu-123' terraform plan -out=s.tfplan
terraform show -json s.tfplan | jq -c '.variables'
terraform apply s.tfplan
grep -n 'gia-tri-GIA' terraform.tfstate
terraform plan</code></pre>
<p>Plan đầu in <code>input = (sensitive value)</code>, trông yên tâm. Nhưng tệp plan và tệp state thì không che:</p>
<div class="out">{"db_password":{"value":"gia-tri-GIA-de-thu-123"}}</div>
<div class="out">19:              "value": "gia-tri-GIA-de-thu-123",
23:              "value": "gia-tri-GIA-de-thu-123",</div>
<p>Bất ngờ hơn: lệnh <code>terraform plan</code> cuối (không đặt biến nữa) in thẳng giá trị cũ ra <em>màn hình</em>, ở thuộc tính <code>output</code>:</p>
<div class="out">  # terraform_data.db_user will be updated in-place
  ~ resource "terraform_data" "db_user" {
        id     = "86a76b56-b557-b838-0347-d16fa110e3a4"
      ~ input  = (sensitive value)
      ~ output = "gia-tri-GIA-de-thu-123" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p><strong>Dọn ngay</strong>, bằng lệnh <em>không</em> đặt <code>TF_VAR_db_password</code>. Chưa dọn thì state giữ mật khẩu giả còn mã là <code>chua-dat</code> (giá trị mặc định, "chưa đặt"), nên mọi plan sau đều có thêm <code>~ db_user</code> và output của bạn sẽ không giống bài.</p>
<pre><code class="language-bash">terraform apply -auto-approve
rm s.tfplan</code></pre>
<p>Làm vậy chưa xoá hết mọi bản sao: ngay sau lần apply này, tệp sao lưu <code>terraform.tfstate.backup</code> vẫn chứa giá trị cũ. Mật khẩu giả thì vô hại; mật khẩu thật đã lộ thì phải đổi.</p>
<p>Đây là hành vi quan sát được với <code>terraform_data</code> trên Terraform 1.5.7; provider và bản khác có thể khác. Quy tắc rút ra: <strong>đọc lại văn bản plan trước khi dán vào PR</strong>, coi tệp plan như tệp mật khẩu, và giới hạn người xem được log. Bảo mật state học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>.</p>
<div class="callout danger"><p><strong>Lỡ dán bí mật vào PR thì sao?</strong> Xoá bình luận là chưa đủ: email thông báo đã gửi, người khác có thể đã chép. Hãy đổi (xoay) bí mật đó ngay, rồi mới dọn dẹp.</p></div>

<h3>Không sửa tay trên console</h3>
<p><strong>Drift</strong> (lệch cấu hình) là khi vật thật khác với điều mã và state ghi. Liên tưởng: có người lén sơn lại tường mà không báo. Terraform so ba thứ:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã trong Git</span><span class="lz-v">Điều bạn muốn.</span></div>
<div class="lz-layer"><span class="lz-k">State</span><span class="lz-v">Điều Terraform nhớ là mình đang quản.</span></div>
<div class="lz-layer"><span class="lz-k">Hạ tầng thật</span><span class="lz-v">Điều đang chạy. Khi plan, Terraform đọc lại các vật có trong state.</span></div>
</div>
<p><code>terraform_data</code> không có vật thật bên ngoài để sửa tay, nên phần này dùng <strong>mô phỏng</strong>. Script lấy state thật của bài, so với một tệp JSON đóng vai "những gì đang có trên console": ai đó đã tắt proxy của <code>www</code> và thêm bản ghi <code>debug</code>.</p>
<pre><code class="language-javascript">// MÔ PHỎNG việc &#96;terraform plan&#96; làm sau khi có người sửa trên console.
// Quy tắc (tài liệu terraform plan): refresh = đọc vật thật có trong state,
// rồi so cấu hình với bức tranh vừa đọc lại.
import fs from 'node:fs';

const [stateFile, consoleFile, codeFile] = process.argv.slice(2);
const read = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));

// state thật của bài này, lấy từ &#96;terraform show -json&#96;
const state = {};
for (const r of read(stateFile).values.root_module.resources) {
  if (r.name === 'dns') state[r.index] = r.values.input;
}
const real = read(consoleFile);
const code = codeFile ? read(codeFile) : state;

console.log('MÔ PHỎNG (không phải terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan');
let changes = 0;
for (const name of Object.keys(state).sort()) {
  if (!real[name]) {
    console.log(&#96;+   &#36;{name}: deleted by hand, will be created again&#96;);
    changes += 1;
    continue;
  }
  for (const key of ['target', 'proxied']) {
    if (real[name][key] !== code[name][key]) {
      console.log(&#96;~   &#36;{name}.&#36;{key}: &#36;{JSON.stringify(real[name][key])} -&gt; &#36;{JSON.stringify(code[name][key])}&#96;);
      changes += 1;
    }
  }
}
console.log(changes ? &#96;&#36;{changes} difference(s) the next apply will overwrite&#96; : 'No changes for managed records');
for (const name of Object.keys(real).filter((n) =&gt; !state[n])) {
  console.log(&#96;?   &#36;{name}: exists for real, not in state: a plan never mentions it&#96;);
}</code></pre>
<pre><code class="language-json">{
  "api": { "target": "vps-1", "proxied": true },
  "www": { "target": "vps-1", "proxied": false },
  "ssh": { "target": "vps-1", "proxied": false },
  "debug": { "target": "vps-1", "proxied": false }
}</code></pre>
<pre><code class="language-bash">terraform show -json &gt; ../state.json
node ../tools/drift-sim.mjs ../state.json ../tools/console.json</code></pre>
<div class="out">MÔ PHỎNG (không phải terraform thật) — quy tắc theo developer.hashicorp.com/terraform/cli/commands/plan
~   www.proxied: false -&gt; true
1 difference(s) the next apply will overwrite
?   debug: exists for real, not in state: a plan never mentions it</div>
<p>Mô phỏng giữ một quy tắc: đọc lại vật thật có trong state rồi so với mã (nó giả định mã đang khớp state, tức plan vừa sạch). Nó bỏ qua cách từng provider đọc thuộc tính, thuộc tính tính toán và <code>ignore_changes</code>. Các kết quả cần nhớ (ý thứ hai là hành vi của provider thật, mô phỏng không thể hiện):</p>
<ul>
<li>Sửa tay trên thuộc tính mà <em>mã đang khai báo</em>: lần apply sau, có khi của một PR chẳng liên quan, sẽ ghi đè bản sửa đó. Thấy một dòng <code>~</code> không ai giải thích được trong plan thì dừng lại hỏi.</li>
<li>Sửa tay trên thuộc tính mà mã <em>không khai</em> (thuộc tính tuỳ chọn, provider tự tính) có thể ở lại mà plan không đề xuất gì; thuộc tính nằm trong <code>ignore_changes</code> (cài đặt bảo Terraform đừng đụng tới) cũng vậy. Terraform chỉ kéo lại thứ mà cấu hình hoặc provider đang quản.</li>
<li>Vật <em>tạo tay</em>, không có trong state: plan không hề nhắc. "No changes" không có nghĩa là trên console không có gì lạ.</li>
</ul>
<p>Cách phát hiện drift định kỳ (<code>-refresh-only</code>, <code>-detailed-exitcode</code>) học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>; đưa vật tạo tay vào quản lý ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>.</p>
<h4>Khi buộc phải sửa tay lúc sự cố</h4>
<p>"Không sửa tay" không có nghĩa là để web chết chờ review. Đội tốt có quy trình <strong>break-glass</strong> (đập kính khẩn cấp, như hộp búa thoát hiểm trên xe):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Báo</span><span class="lz-t">Nói trước trong kênh chung</span><span class="lz-d">Ai sửa gì, vì sao; tạm dừng apply.</span></div>
<div class="lz-step"><span class="lz-k">Sửa</span><span class="lz-t">Đổi ít nhất có thể</span><span class="lz-d">Ghi lại giá trị cũ và mới.</span></div>
<div class="lz-step"><span class="lz-k">Đưa về mã</span><span class="lz-t">Mở PR ngay sau đó</span><span class="lz-d">Giữ thì viết vào mã. Bỏ thì apply trả lại thuộc tính có khai; thuộc tính không khai phải sửa tay về.</span></div>
<div class="lz-step"><span class="lz-k">Chốt</span><span class="lz-t">Plan sạch</span><span class="lz-d">Chờ No changes, và tự kiểm các thuộc tính đã sửa mà mã không khai.</span></div>
</div>

<h3>Đóng gói quy trình: mẫu PR, chủ sở hữu, máy kiểm</h3>
<p>Quy tắc nằm trong đầu thì sẽ quên. Đặt chúng vào repo. Mẫu PR (<code>.github/pull_request_template.md</code>) hỏi đúng những điều người review cần: thay đổi gì, plan của thư mục nào, commit nào, dòng tổng kết, giải thích từng <code>-</code>, cách quay lui.</p>
<pre><code class="language-text">## What changes, and why

## Plan
- Environment / folder:
- Commit used for the plan (git rev-parse --short HEAD):
- Summary line (Plan: X to add, Y to change, Z to destroy):
- Every "-" or "-/+" resource, with why it is safe:

## After apply
- [ ] A second &#96;terraform plan&#96; says "No changes"
- Rollback if it goes wrong:</code></pre>
<p><strong>CODEOWNERS</strong> (tệp chỉ định người chịu trách nhiệm từng đường dẫn) kết hợp tuỳ chọn "Require review from Code Owners" của nhánh được bảo vệ thì PR đụng <code>*.tf</code> phải có nhóm hạ tầng duyệt. Tên nhóm dưới đây là ví dụ. Tính năng bảo vệ nhánh tuỳ gói GitHub và loại repo.</p>
<pre><code class="language-text"># Mọi tệp Terraform cần nhóm hạ tầng duyệt
*.tf                  @labflow-org/infra
.terraform.lock.hcl   @labflow-org/infra
/.github/             @labflow-org/infra</code></pre>
<p>Workflow (quy trình tự động của GitHub Actions) tối thiểu chạy các kiểm tra <em>không cần token (chuỗi cấp quyền) cloud</em>:</p>
<pre><code class="language-yaml">name: iac-check
on:
  pull_request:
    paths: ["**.tf", ".terraform.lock.hcl"]
permissions:
  contents: read
jobs:
  static:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4.2.2
      - uses: hashicorp/setup-terraform@v3.1.2
        with:
          terraform_version: 1.5.7
      - run: terraform fmt -check -recursive -diff
      - run: terraform init -backend=false -input=false
      - run: terraform validate</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không chạy được GitHub Actions) — trên repo của bạn, cần thấy:</strong> PR đổi tệp <code>.tf</code> kích hoạt job <code>static</code>; tệp lệch định dạng làm bước <code>fmt</code> đỏ và in diff. <strong>Đạt khi:</strong> sửa định dạng xong thì job xanh. Tệp này đã qua <code>actionlint</code>. Dự án thật nên ghim action theo SHA thay vì tag. Chạy <em>plan</em> trong CI và apply có duyệt học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a>.</p></div>
<p>Khi chưa có CI, một script giúp bạn không quên bước nào. Lưu thành <code>~/iac-lab/pr/tools/pr-check.sh</code> (Windows dùng Git Bash hoặc WSL):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trong thư mục Terraform trước khi mở hoặc cập nhật pull request.
set -euo pipefail
here="$(cd "$(dirname "$0")" &amp;&amp; pwd)"

if [ -n "$(git status --porcelain)" ]; then
  echo "Commit first: the plan must match one commit." &gt;&amp;2
  exit 1
fi

terraform fmt -check -recursive
terraform validate -no-color
terraform plan -no-color -input=false -out=pr.tfplan &gt;/dev/null
terraform show -no-color pr.tfplan &gt;plan.txt
terraform show -json pr.tfplan &gt;plan.json

echo "commit: $(git rev-parse --short HEAD)"
grep -E '^(Plan:|No changes)' plan.txt || true
node "$here/plan-summary.mjs" plan.json</code></pre>
<pre><code class="language-bash">git switch pr-a-www-dns-only
chmod +x ../tools/pr-check.sh
../tools/pr-check.sh</code></pre>
<p>Chạy trên nhánh của PR A, đã commit:</p>
<div class="out">Success! The configuration is valid.

commit: 3f621d6
Plan: 0 to add, 1 to change, 0 to destroy.
~   terraform_data.dns["www"]
create=0 update=1 replace=0 delete=0
OK: nothing is destroyed</div>
<p>Nếu còn thay đổi chưa commit, script dừng với câu <code>Commit first</code>: plan phải truy được về đúng một commit.</p>

<h3>Góc kẻ xấu: mở PR cũng là cách chạy mã</h3>
<p><code>plan</code> không sửa hạ tầng, nhưng <em>không vô hại</em>: nó chạy provider và đọc data source (nguồn dữ liệu chỉ đọc) trên máy đang chạy lệnh. Ví dụ provider <code>external</code> cho phép data source gọi một chương trình bất kỳ ngay lúc plan. Kẻ xấu mở PR thêm một khối như vậy, nếu CI tự plan với token thật, chương trình của chúng đọc được token.</p>
<ul>
<li>Không chạy plan có bí mật cho PR từ fork (bản sao repo của người ngoài) hay người chưa tin cậy.</li>
<li>Token dùng cho plan chỉ có quyền đọc; token ghi chỉ cấp cho bước apply đã duyệt.</li>
<li>Review kỹ provider mới, module mới và mọi thay đổi trong <code>.github/</code>.</li>
</ul>
<p>Pipeline CI là mục tiêu thật: theo blog của PyPI (11/12/2024), kẻ tấn công chiếm workflow GitHub Actions của dự án Ultralytics rồi phát hành các bản độc hại lên PyPI. Đó không phải vụ về Terraform, nhưng bài học áp được: thứ chạy trong CI kèm bí mật phải được review như mã chạy ở production.</p>

<h3>cuongthai.com: đang làm gì, và khi nào mới đáng</h3>
<div class="note-ct"><p>cuongthai.com chạy trên một VPS với Docker Compose, deploy bằng script chạy tay, GitHub Actions chỉ chạy lint/typecheck (soát lỗi và kiểu) cho code, không deploy. Một chuyện đã gặp: <code>deploy-nha.sh</code> chưa bao giờ deploy thay đổi nginx, vì tệp cấu hình được bind-mount (gắn từ máy chủ vào container) nằm ngoài ảnh. Sửa trong repo, gộp xong, mà máy chủ vẫn chạy bản cũ. Đó là lý do bước 6 "xác nhận" tồn tại: <em>đã gộp</em> khác <em>đã có hiệu lực</em>.</p></div>
<p>Hai lần đua nhau (03/07 và 06/07/2026) khi deploy tự chạy lúc push cũng dẫn tới quy tắc tương tự cho apply: một đường duy nhất, một lượt một lúc. Còn plan cho DNS và R2 thì sao? Nếu chỉ một người sửa, vài bản ghi, hiếm khi đổi, thì ghi chú cẩn thận kèm script vẫn đủ. Đáng đưa vào Terraform + PR khi có từ hai người sửa hạ tầng, khi cần dựng lại hay nhân thêm môi trường, hoặc khi một lần sửa sai đủ làm web chết. Một mình thì vẫn nên mở PR và đọc plan: bạn không "duyệt" được cho chính mình theo nghĩa kiểm soát, nhưng có một khoảng dừng để đọc.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Plan có thay đổi không phải của bạn?</strong> Có thể là drift, hoặc người trước gộp mà chưa apply. Đừng apply "cho xong"; tìm chủ của thay đổi.</li>
<li><strong>Apply hỏng giữa chừng?</strong> Phần đã tạo vẫn nằm trong state (bài 1.1). Sửa nguyên nhân, plan lại, duyệt lại.</li>
<li><strong>Revert PR có hoàn tác được không?</strong> Mã thì được. Ổ đĩa đã xoá thì phải phục hồi từ bản sao lưu.</li>
<li><strong>Đồ án SWP391, cả nhóm cùng sửa?</strong> Chỉ một người giữ quyền apply, và state chưa được chia sẻ an toàn thì đừng ai khác apply.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu OJT, bạn thường nhận quyền đọc repo hạ tầng và được giao một thay đổi nhỏ. Thường gặp:</p>
<ul>
<li>Mọi thay đổi qua PR, có plan đính kèm hoặc được CI đăng tự động, có người review.</li>
<li>Apply từ CI có bước duyệt, không từ laptop; state ở xa, có khoá, ít người đọc được.</li>
<li>Console chỉ đọc với đa số; quyền ghi khẩn cấp có ghi nhật ký.</li>
<li>Công cụ tuỳ khách hàng: GitHub gọi là pull request, GitLab gọi là merge request, nơi chạy có thể là Jenkins hay Azure DevOps. Quy trình đọc plan không đổi.</li>
</ul>
<p>Việc nên làm: hỏi "state ở đâu, ai apply, apply trước hay sau khi gộp" trước khi chạy lệnh đầu tiên.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Bạn review một PR Terraform thế nào?"</strong> Trả lời mẫu: đọc mô tả, đọc diff, đọc plan; xem dòng tổng kết, soi mọi <code>-</code> và <code>-/+</code>, tìm thay đổi không được nhắc tới. <em>Hỏi tiếp:</em> "Vì sao đọc diff không đủ?" Vì tác động phụ thuộc state và provider; một dòng có thể buộc thay tài nguyên. <em>Lỗi hay gặp:</em> chỉ nói chuyện đặt tên và định dạng.</p>
<p><strong>2 (intern/fresher). "<code>~</code> khác <code>-/+</code> thế nào?"</strong> Trả lời mẫu: <code>~</code> sửa tại chỗ, giữ tài nguyên; <code>-/+</code> xoá rồi tạo lại, ID đổi, dữ liệu trên đó có thể mất. <em>Hỏi tiếp:</em> "Vì sao có thuộc tính buộc thay?" API của nhà cung cấp không cho đổi thuộc tính đó trên vật đang tồn tại. <em>Lỗi hay gặp:</em> cho rằng <code>+/-</code> (tạo trước) thì không mất dữ liệu.</p>
<p><strong>3 (1–2 năm). "<code>plan -out</code> để làm gì?"</strong> Trả lời mẫu: để apply đúng bản đã duyệt; nếu state đã đổi thì Terraform báo plan cũ (stale). Tệp này nhạy cảm, không commit. <em>Hỏi tiếp:</em> "Vì sao stale chưa đủ an toàn?" Nó không thấy cú sửa tay không đụng state, và cần state dùng chung có khoá. <em>Lỗi hay gặp:</em> nói tệp plan được mã hoá.</p>
<p><strong>4 (3+ năm). "Lúc sự cố có người sửa tay trên console, sau đó bạn làm gì?"</strong> Trả lời mẫu: dừng apply, ghi lại thay đổi, plan để thấy drift (và tự kiểm thứ mã không khai), quyết giữ hay bỏ, đưa về mã qua PR, plan sạch, rồi xem lại vì sao phải sửa tay. <em>Hỏi tiếp:</em> "Vì sao không cấm hẳn quyền ghi?" Vì có lúc đường tự động hỏng; cần lối khẩn cấp có kiểm soát. <em>Lỗi hay gặp:</em> "chạy apply ngay để ghi đè", có thể làm sự cố quay lại.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm trong một thư mục <em>mới</em>, không dùng lại repo đã thử nghiệm: dựng <code>labflow-infra</code> như mục "Chạy thử từng bước", chỗ nào ghi <code>~/iac-lab/pr/</code> thì thay bằng <code>~/iac-lab/pr-practice/</code>. Lưu <code>plan-summary.mjs</code>, <code>pr-check.sh</code> vào <code>../tools</code> và chạy <code>chmod +x ../tools/pr-check.sh</code>.</li>
<li>Nhánh <code>pr-a-www-dns-only</code>: đổi <code>proxied</code> của <code>www</code> thành <code>false</code>, commit, chạy <code>../tools/pr-check.sh</code>.</li>
<li>Về <code>main</code>, nhánh mới: đổi <code>region</code> thành <code>"hkg"</code>, commit, chạy lại script. <em>Không apply.</em> Viết một đoạn review từ chối PR này, nêu đúng địa chỉ tài nguyên. Tự viết trước, rồi so với mẫu: "<code>terraform_data.db_volume</code> bị <code>-/+</code> do <code>region</code> sin→hkg (<code>triggers_replace</code>); dữ liệu trên ổ cũ sẽ mất; cần sao lưu và kế hoạch chuyển dữ liệu, hoặc tách PR; chưa duyệt."</li>
<li>Về <code>main</code>, nhánh mới: đổi khoá <code>api</code> thành <code>backend</code>, chạy <code>terraform fmt</code> và plan; thêm <code>moved.tf</code> rồi plan lại.</li>
<li>Bỏ thử nghiệm (<code>git restore main.tf</code>, <code>rm moved.tf</code>, <code>git switch main</code>), lưu <code>drift-sim.mjs</code>, <code>console.json</code> vào <code>../tools</code> và chạy mô phỏng. Sửa <code>console.json</code> cho khớp mã rồi chạy lại.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in <code>OK: nothing is destroyed</code>; bước 3 in <code>STOP: 1 resource(s) will be destroyed</code>; bước 4 từ <code>Plan: 1 to add, 0 to change, 1 to destroy.</code> thành <code>Plan: 0 to add, 1 to change, 0 to destroy.</code>; bước 5 sau khi sửa tệp in <code>No changes for managed records</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pull request (yêu cầu gộp)</span><span class="v">Đề nghị gộp một nhánh, nơi người khác đọc và duyệt.</span></div>
<div class="kv"><span class="k">Plan (bản dự kiến)</span><span class="v">Danh sách việc Terraform sẽ làm, chưa làm.</span></div>
<div class="kv"><span class="k">Saved plan (plan đã lưu)</span><span class="v">Tệp tạo bằng <code>-out</code>, apply được đúng nội dung đó.</span></div>
<div class="kv"><span class="k">Stale (đã cũ)</span><span class="v">State đổi sau khi lập plan nên tệp plan bị từ chối.</span></div>
<div class="kv"><span class="k">Replacement (thay thế)</span><span class="v">Xoá vật cũ và tạo vật mới thay vì sửa.</span></div>
<div class="kv"><span class="k">Drift (lệch cấu hình)</span><span class="v">Vật thật khác điều mã và state ghi.</span></div>
<div class="kv"><span class="k">CODEOWNERS (chủ sở hữu mã)</span><span class="v">Tệp chỉ ai phải duyệt đường dẫn nào.</span></div>
<div class="kv"><span class="k">Break-glass (đập kính khẩn cấp)</span><span class="v">Quy trình sửa ngoài đường chính khi khẩn, có ghi lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>PR hạ tầng phải có cả diff (ý định) và plan (tác động).</li>
<li>Đọc dòng tổng kết trước, rồi mọi <code>-</code> và <code>-/+</code>; diff nhỏ không có nghĩa là rủi ro nhỏ.</li>
<li>Apply đúng tệp plan đã duyệt; plan cũ bị từ chối khi state đã đổi.</li>
<li>State và tệp plan chứa bí mật dạng rõ; đọc lại văn bản plan trước khi dán vào PR.</li>
<li>Sửa tay trên thuộc tính mà mã đang khai báo sẽ bị ghi đè; thuộc tính không khai có thể ở lại mà plan không đề xuất gì; vật tạo tay thì plan không thấy.</li>
<li>Gộp xong chưa phải xong: apply rồi plan lại tới khi không còn thay đổi.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">Tuỳ chọn -out, -detailed-exitcode và cảnh báo về tệp plan.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/apply" target="_blank" rel="noopener">
  <span class="lc-ico">🔨</span>
  <span class="lc-body"><span class="lc-title">terraform apply</span><span class="lc-sub">Apply một plan đã lưu diễn ra thế nào.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">JSON output format</span><span class="lc-sub">Cấu trúc plan JSON: actions và action_reason.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/files/dependency-lock" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Dependency lock file</span><span class="lc-sub">Vì sao commit .terraform.lock.hcl.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">👤</span>
  <span class="lc-body"><span class="lc-title">About code owners</span><span class="lc-sub">Chỗ đặt CODEOWNERS và cách bắt buộc duyệt.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions secure use</span><span class="lc-sub">Chạy mã chưa tin cậy trong CI nguy hiểm ra sao.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS S3 us-east-1 summary (2017)</span><span class="lc-sub">Bản tóm tắt sự cố của chính AWS.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">PyPI: Ultralytics attack analysis</span><span class="lc-sub">Một workflow CI bị chiếm dẫn tới gói độc hại.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — Pulumi and CDK in one hour: infrastructure in a real programming language|||1.5 — Pulumi và CDK trong một giờ: hạ tầng bằng ngôn ngữ lập trình thật",
      slug: "iac-1-5-pulumi-cdk",
      type: "LESSON",
      isFreePreview: true,
      description: "Cùng một hạ tầng viết bằng HCL, Pulumi TypeScript và AWS CDK: vòng lặp, test, nơi giữ state, đổi tên không mất dữ liệu, và khi nào chọn công cụ nào.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · Pulumi and CDK</span>
<h2>A programming language changes how you write infrastructure, not your duty to keep each resource's identity intact</h2>
<p class="lead">You write TypeScript every day, so why not write infrastructure with it too? This lesson puts one piece of infrastructure side by side in HCL, Pulumi TypeScript and AWS CDK. Afterwards you can read all three, know where loops and tests live, who holds state, how to rename without losing data, and when to pick which tool.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-1-vi-sao">Cloud AWS 11.1</a>: Terraform and OpenTofu use HCL and keep their own state; CloudFormation and CDK target AWS and let AWS keep the books. State (the ledger of which resources are yours) and state locking are in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4</a>. This lesson does not repeat them; it focuses on <em>writing, naming and testing</em> in a real language.</p></div>
<p><strong>You need:</strong> Node 22.18 or newer (it runs <code>.ts</code> files directly) and Terraform installed in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1 — Lab setup</a>. The runnable parts need no Pulumi, no CDK and no cloud account. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">Lesson 1.3</a> showed a TypeScript program generating configuration; this lesson continues from there.</p>

<h3>Picture it: a form with blanks, and a sheet with formulas</h3>
<p>HCL is like a <strong>form with blanks</strong>: you write "I want three stores, this one keeps files for 90 days". Pulumi and CDK are like a <strong>spreadsheet with formulas</strong>: you write a program and the program <em>computes</em> the list of stores. All three end with a list of wanted resources. They differ in who reads that list and who keeps the books.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Pulumi</span><span class="v">An IaC tool: you write TypeScript, Python, Go and more; it has its own engine (the part that compares and then calls APIs) and its own state.</span></div>
<div class="kv"><span class="k">AWS CDK (Cloud Development Kit)</span><span class="v">A library: your program produces a description for CloudFormation.</span></div>
<div class="kv"><span class="k">CloudFormation</span><span class="v">The AWS service that takes a template (a YAML/JSON description), builds it and keeps the records.</span></div>
<div class="kv"><span class="k">Stack</span><span class="v">In Pulumi: a separate deployment (dev, prod) with its own state. In CloudFormation: a group of resources created, changed and deleted together.</span></div>
<div class="kv"><span class="k">Bucket</span><span class="v">Cloud file storage, such as AWS S3 or Cloudflare R2.</span></div>
</div>
<p><strong>The task</strong> used throughout: LabFlow (a lab-room booking project) needs three buckets. <code>uploads</code> holds user files, never expires them, and in prod must have <strong>versioning</strong> (old versions of a file are kept). <code>reports</code> deletes files after 90 days. <code>tmp</code> deletes them after 7 days.</p>

<h3>Two roads from a program to resources</h3>
<p><strong>Pulumi</strong>: the program runs, and every <code>new ...</code> <em>registers</em> a resource with the engine. The engine compares it with state, then asks a provider (the connector for one vendor) to call the API.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Your program</span><span class="lz-d">Runs like any Node program.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Resource registration</span><span class="lz-d">new aws.s3.Bucket(...) sends a request to the engine.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Engine compares with state</span><span class="lz-d">Decides: create, update, replace, delete, or leave alone.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Provider calls the API</span><span class="lz-d">The result is written back to state.</span></div>
</div>
<p><strong>CDK</strong>: the program runs to <strong>synth</strong> (synthesize: produce the template), then CloudFormation does the rest inside AWS.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Your program</span><span class="lz-d">Assembles constructs (building blocks) into a tree.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">cdk synth</span><span class="lz-d">Produces a CloudFormation template, by default in the cdk.out folder.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">cdk deploy</span><span class="lz-d">Sends the template to AWS, by default through a change set (a list of changes).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">CloudFormation</span><span class="lz-d">Creates resources and keeps the stack's state.</span></div>
</div>
<p>The AWS docs describe three construct levels. <strong>L1</strong> (names starting with <code>Cfn</code>, such as <code>CfnBucket</code>) maps one to one onto a CloudFormation resource. <strong>L2</strong> (such as <code>s3.Bucket</code>) has defaults and an intent-based API. <strong>L3</strong> (patterns) combines several resources for one use case.</p>

<h3>One infrastructure: the HCL version (you can really run it)</h3>
<p>Create the folder <code>~/iac-lab/pulumi-cdk/</code> and save <code>main.tf</code>. Here <code>terraform_data</code> (a built-in resource that touches no cloud) plays the bucket, so you can run it right away:</p>
<pre><code class="language-text">variable "env" {
  type    = string
  default = "dev"
}

locals {
  expire_days = {
    uploads = 0
    reports = 90
    tmp     = 7
  }

  buckets = {
    for name, days in local.expire_days : name =&gt; {
      bucket      = "labflow-&#36;{var.env}-&#36;{name}"
      versioned   = var.env == "prod" &amp;&amp; name == "uploads"
      expire_days = days
    }
  }
}

resource "terraform_data" "bucket" {
  for_each = local.buckets
  input    = each.value
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve</code></pre>
<p>Run on the authoring machine (macOS arm64, Terraform 1.5.7), trimmed:</p>
<div class="out">Plan: 3 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.</div>
<p>Change <code>tmp     = 7</code> to <code>tmp     = 3</code> and run <code>terraform plan</code>. The <code>~</code> sign means an in-place update:</p>
<div class="out">  # terraform_data.bucket["tmp"] will be updated in-place
  ~ resource "terraform_data" "bucket" {
        id     = "ba449634-54b0-bf73-1d91-ddf3a2398e3c"
      ~ input  = {
          ~ expire_days = 7 -&gt; 3
            # (2 unchanged attributes hidden)
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Put the <code>7</code> back before going on. On real AWS the HCL looks like the file below. <strong>Save it in a separate folder</strong>, for example <code>~/iac-lab/pulumi-cdk-aws/main.tf</code>. Do not put it next to the lab's <code>main.tf</code>: both declare <code>variable "env"</code> and <code>local.expire_days</code>, so Terraform reports duplicates, and overwriting the lab file loses the <code>terraform_data</code> version that later sections need. One bucket splits into three resource types: bucket, versioning, and lifecycle (rules such as deleting old files):</p>
<pre><code class="language-text">terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~&gt; 6.0"
    }
  }
}

variable "env" {
  type = string
}

variable "suffix" {
  type = string
}

locals {
  expire_days = { uploads = 0, reports = 90, tmp = 7 }
}

resource "aws_s3_bucket" "storage" {
  for_each = local.expire_days
  bucket   = "labflow-&#36;{var.env}-&#36;{each.key}-&#36;{var.suffix}"
}

resource "aws_s3_bucket_versioning" "uploads" {
  count  = var.env == "prod" ? 1 : 0
  bucket = aws_s3_bucket.storage["uploads"].id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "expiry" {
  for_each = { for name, days in local.expire_days : name =&gt; days if days &gt; 0 }
  bucket   = aws_s3_bucket.storage[each.key].id

  rule {
    id     = "expire"
    status = "Enabled"

    filter {}

    expiration {
      days = each.value
    }
  }
}</code></pre>
<p>Before planning, give the machine AWS credentials for a test account (for example with <code>aws configure</code> or <code>aws sso login</code>) and a region. Then, inside that separate folder:</p>
<pre><code class="language-bash">cd ~/iac-lab/pulumi-cdk-aws
export AWS_REGION=ap-southeast-1
terraform init
terraform plan -var env=dev -var suffix=your-unique-text</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no AWS provider downloaded and uses no cloud account) — on your machine you should see:</strong> <code>terraform plan</code> lists 3 buckets and 2 lifecycle configurations, and no versioning (only prod has it). This file has only passed <code>terraform fmt -check</code>, not <code>validate</code>. Done when: the plan holds exactly those resources. S3 bucket names must be unique worldwide, hence <code>suffix</code>.</p></div>

<h3>The Pulumi TypeScript version: loops and functions are plain JavaScript</h3>
<p>The "what we want" part goes into a pure function (same input, same output, no network). Save <code>plan.ts</code>; Pulumi, CDK and the demos all use it:</p>
<pre><code class="language-typescript">export type BucketSpec = { name: string; versioned: boolean; expireDays: number };

const expireDays: Record&lt;string, number&gt; = { uploads: 0, reports: 90, tmp: 7 };

export function storagePlan(env: string): BucketSpec[] {
  return Object.entries(expireDays).map(([name, days]) =&gt; ({
    name,
    versioned: env === 'prod' &amp;&amp; name === 'uploads',
    expireDays: days,
  }));
}</code></pre>
<p>And this is the Pulumi program. Save it as <code>index.ts</code>, next to <code>plan.ts</code>. No <code>for_each</code> or special syntax: just <code>map</code> and <code>if</code>. <code>pulumi.getStack()</code> tells you whether you are deploying dev or prod.</p>
<pre><code class="language-typescript">import * as pulumi from '@pulumi/pulumi';
import * as aws from '@pulumi/aws';
import { storagePlan } from './plan';

const env = pulumi.getStack();

export const buckets = storagePlan(env).map((spec) =&gt; {
  const bucket = new aws.s3.Bucket(spec.name, { tags: { env } }, { protect: env === 'prod' });

  if (spec.versioned) {
    new aws.s3.BucketVersioning(&#96;&#36;{spec.name}-versioning&#96;, {
      bucket: bucket.id,
      versioningConfiguration: { status: 'Enabled' },
    });
  }
  if (spec.expireDays &gt; 0) {
    new aws.s3.BucketLifecycleConfiguration(&#96;&#36;{spec.name}-expiry&#96;, {
      bucket: bucket.id,
      rules: [{ id: 'expire', status: 'Enabled', filter: {}, expiration: { days: spec.expireDays } }],
    });
  }
  return bucket;
});

export const uploadsUrl = pulumi.interpolate&#96;https://&#36;{buckets[0].bucketRegionalDomainName}&#96;;</code></pre>
<p>(Not run in this lesson: it needs the Pulumi CLI, the <code>@pulumi/pulumi</code> and <code>@pulumi/aws</code> packages and an AWS account. It passed a type check with the template's libraries, but no preview or deploy was run.) Note two things. <code>protect: true</code> tells the engine to <em>refuse</em> deleting that resource. And versioning is its own resource: in version 7 of the AWS provider, the <code>versioning</code> property directly on <code>Bucket</code> is marked deprecated.</p>

<h3>The CDK version: one class per stack</h3>
<p>Save <code>storage-stack.ts</code> (in a CDK project it lives in <code>lib/</code>, next to <code>plan.ts</code>):</p>
<pre><code class="language-typescript">import { Duration, RemovalPolicy, Stack } from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import type { Construct } from 'constructs';
import { storagePlan } from './plan';

export class StorageStack extends Stack {
  constructor(scope: Construct, id: string, env: string) {
    super(scope, id);

    for (const spec of storagePlan(env)) {
      new s3.Bucket(this, spec.name, {
        versioned: spec.versioned,
        lifecycleRules: spec.expireDays &gt; 0 ? [{ expiration: Duration.days(spec.expireDays) }] : [],
        removalPolicy: env === 'prod' ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
      });
    }
  }
}</code></pre>
<p>The class only <em>describes</em> a stack. The part that creates the two dev and prod stacks goes in a file under <code>bin/</code>, here <code>bin/labflow-cdk.ts</code>:</p>
<pre><code class="language-typescript">import { App } from 'aws-cdk-lib';
import { StorageStack } from '../lib/storage-stack';

const app = new App();
for (const env of ['dev', 'prod']) {
  new StorageStack(app, &#96;LabFlowStorage-&#36;{env}&#96;, env);
}</code></pre>
<p>(Not run in this lesson: it needs <code>aws-cdk-lib</code>, <code>constructs</code> and an AWS account. Only <code>synth</code> and the test further down were run, in a temporary project; nothing was deployed.) CDK is shorter because the L2 <code>s3.Bucket</code> gathers versioning and lifecycle in one place. <code>removalPolicy</code> decides whether a resource that leaves the stack is kept or deleted. For <code>s3.Bucket</code>, if you write nothing, the default is that the bucket is orphaned: it still exists but nothing manages it. S3 refuses to delete a bucket that still has files, so <code>DESTROY</code> only succeeds on an empty bucket.</p>
<table><thead><tr><th></th><th>HCL (Terraform)</th><th>Pulumi</th><th>CDK</th></tr></thead><tbody>
<tr><td>Looping</td><td><code>for_each</code>, <code>for</code> expressions</td><td><code>map</code>, <code>for</code></td><td><code>map</code>, <code>for</code></td></tr>
<tr><td>Reuse</td><td>Modules</td><td>Functions, classes, npm packages</td><td>Constructs, npm packages</td></tr>
<tr><td>Dev/prod</td><td>Variables, separate state</td><td>One state per stack</td><td>One stack per env</td></tr>
<tr><td>Cloud</td><td>Many vendors</td><td>Many vendors</td><td>AWS</td></tr>
<tr><td>Guard against deletion</td><td><code>prevent_destroy</code> (lesson 3.4)</td><td><code>protect</code></td><td><code>removalPolicy</code>: retain</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — one state for both dev and prod, only the variable changes.</strong> Try it in the folder where you applied dev: <code>terraform plan -var env=prod</code>. Terraform does not create prod next to dev; it wants to <em>turn dev into prod</em>:</p></div>
<div class="out">  # terraform_data.bucket["uploads"] will be updated in-place
  ~ resource "terraform_data" "bucket" {
        id     = "0b765369-1c72-862a-8da4-8a17d06a9542"
      ~ input  = {
          ~ bucket      = "labflow-dev-uploads" -&gt; "labflow-prod-uploads"
          ~ versioned   = false -&gt; true
            # (1 unchanged attribute hidden)
…
Plan: 0 to add, 3 to change, 0 to destroy.</div>
<p>With real buckets a name change means replacement (delete the old bucket, create a new one), far heavier than the <code>~</code> on this stand-in. Avoid it with one state per environment (Terraform: studied in depth in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">lesson 5.3</a>; Pulumi: <code>pulumi stack init prod</code>; CDK: two stacks with different IDs, as above).</p>

<h3>Values not known yet: Pulumi Outputs, CDK Tokens</h3>
<p>While your program runs, the bucket <em>does not exist yet</em>, so its domain name or ID is not there. Like ordering a cake: you hold a <strong>pickup slip</strong>, not the cake. Pulumi calls that slip an <code>Output</code>, CDK calls it a <strong>Token</strong> (placeholder). JavaScript has something similar you already know: a <code>Promise</code>. Save <code>later.mjs</code> (this is only an <em>analogy</em> with a Promise, not a real Output):</p>
<pre><code class="language-javascript">const bucketName = Promise.resolve('uploads-1a2b3c4');

console.log(&#96;wrong: https://&#36;{bucketName}.example.com&#96;);

const url = bucketName.then((name) =&gt; &#96;https://&#36;{name}.example.com&#96;);
console.log('right:', await url);</code></pre>
<div class="out">wrong: https://[object Promise].example.com
right: https://uploads-1a2b3c4.example.com</div>
<p>In Pulumi, do not glue an <code>Output</code> into an ordinary string: use <code>pulumi.interpolate</code> (as in the last line of <code>index.ts</code>), <code>apply</code> or <code>all</code>. In CDK, printing a token shows something like <code>&#36;{Token[TOKEN.21]}</code>; when passed into a property it becomes a reference in the template. Do not <code>if</code> on or slice a token: the real value is not there. <code>Token.isUnresolved</code> tells you whether a value is a token.</p>

<p><strong>These placeholders also carry the order of work.</strong> In <code>index.ts</code>, <code>BucketVersioning</code> receives <code>bucket: bucket.id</code>. Passing one resource's Output into another is how Pulumi learns that the second depends on the first: versioning is created after the bucket, and deleted before it. CDK tokens do the same, because they become references in the template that CloudFormation orders by. If you type the bucket name as a plain string instead, the value may be right but the link is gone: the tool may try to configure versioning before the bucket exists.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Create 1</span><span class="lz-t">Bucket uploads</span><span class="lz-d">Its id becomes known.</span></div>
<div class="lz-step"><span class="lz-k">Create 2</span><span class="lz-t">BucketVersioning</span><span class="lz-d">Needs bucket.id, so it waits for step 1. Deletion runs the other way round.</span></div>
</div>
<p>When a dependency exists but no value is passed between the two, Pulumi has the <code>dependsOn</code> option to state it by hand.</p>

<h3>A resource's identity card: renaming is a big deal</h3>
<p>A tool knows "this thing in code is that thing in the world" through an identifier. Like a national ID number: change it and the system sees two different people.</p>
<table><thead><tr><th>Tool</th><th>Identity is based on</th><th>Rename without losing it</th></tr></thead><tbody>
<tr><td>Terraform</td><td>Address: <code>terraform_data.bucket["tmp"]</code></td><td><code>moved</code> block</td></tr>
<tr><td>Pulumi</td><td>URN (full name with stack, project, type, logical name)</td><td><code>aliases</code> option</td></tr>
<tr><td>CDK / CloudFormation</td><td>Logical ID, built from the construct path + an 8-character hash</td><td>Keep the ID; <code>cdk refactor</code> (in preview, needs <code>--unstable=refactor</code>) can move a resource to a new ID</td></tr>
</tbody></table>
<p><strong>Terraform.</strong> Change the resource label from <code>"bucket"</code> to <code>"storage"</code> in <code>main.tf</code> (a code-only rename, nothing changes in the world) and plan:</p>
<div class="out">  # terraform_data.bucket["reports"] will be destroyed
  # (because terraform_data.bucket is not in configuration)
…
  # terraform_data.bucket["tmp"] will be destroyed
  # (because terraform_data.bucket is not in configuration)
…
  # terraform_data.bucket["uploads"] will be destroyed
  # (because terraform_data.bucket is not in configuration)
…
  # terraform_data.storage["reports"] will be created
…
  # terraform_data.storage["tmp"] will be created
…
  # terraform_data.storage["uploads"] will be created
…
Plan: 3 to add, 0 to change, 3 to destroy.</div>
<p>Three destroyed, three created. Now add the file <code>moved.tf</code> and plan again:</p>
<pre><code class="language-text">moved {
  from = terraform_data.bucket
  to   = terraform_data.storage
}</code></pre>
<div class="out">  # terraform_data.bucket["reports"] has moved to terraform_data.storage["reports"]
…
  # terraform_data.bucket["tmp"] has moved to terraform_data.storage["tmp"]
…
  # terraform_data.bucket["uploads"] has moved to terraform_data.storage["uploads"]
…
Plan: 0 to add, 0 to change, 0 to destroy.</div>
<p>Nothing is destroyed. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">Lesson 4.4</a> studies <code>moved</code> in depth.</p>

<p><strong>Pulumi.</strong> The authoring machine has no Pulumi, so here is a tiny engine that lets you <em>see</em> the rules. It keeps three of them from the docs: identity is the URN, changing a logical name means a different resource unless there is an alias, and <code>protect</code> blocks deletion. It ignores replacement, dependencies, providers and refresh. Physical names get a random suffix, like Pulumi's <strong>auto-naming</strong>. Save <code>mini-pulumi.ts</code> and a <code>package.json</code> containing <code>{ "type": "module" }</code>:</p>
<pre><code class="language-typescript">import { randomBytes } from 'node:crypto';
import { storagePlan } from './plan.ts';

type Opts = { aliases?: string[]; protect?: boolean };
type Saved = { physicalName: string; inputs: string; protect: boolean };
type State = Record&lt;string, Saved&gt;;
type Register = (name: string, inputs: object, opts?: Opts) =&gt; void;

const urn = (name: string) =&gt; &#96;urn:pulumi:prod::labflow::aws:s3/bucket:Bucket::&#36;{name}&#96;;

function up(title: string, state: State, program: (register: Register) =&gt; void): State {
  console.log(&#96;&#92;n# &#36;{title}&#96;);
  const next: State = {};
  const matched = new Set&lt;string&gt;();

  program((name, inputs, opts = {}) =&gt; {
    const oldKey = [name, ...(opts.aliases ?? [])].map(urn).find((key) =&gt; key in state);
    const old = oldKey ? state[oldKey] : undefined;
    if (oldKey) matched.add(oldKey);
    const text = JSON.stringify(inputs);
    const physicalName = old?.physicalName ?? &#96;&#36;{name}-&#36;{randomBytes(4).toString('hex').slice(0, 7)}&#96;;
    next[urn(name)] = { physicalName, inputs: text, protect: opts.protect ?? false };
    const op = !old ? '+ create' : old.inputs === text ? '  same  ' : '~ update';
    console.log(&#96;&#36;{op}  &#36;{name.padEnd(8)} -&gt; &#36;{physicalName}&#96;);
  });

  for (const [key, saved] of Object.entries(state)) {
    if (matched.has(key)) continue;
    if (saved.protect) {
      console.log(&#96;! refused: &#36;{saved.physicalName} is protected, nothing is changed&#96;);
      return state;
    }
    console.log(&#96;- delete  &#36;{saved.physicalName}&#96;);
  }
  return next;
}

type Change = { rename?: Record&lt;string, string&gt;; alias?: boolean; skip?: string; tmpDays?: number };

const program = (change: Change = {}) =&gt; (register: Register) =&gt; {
  for (const spec of storagePlan('prod')) {
    if (spec.name === change.skip) continue;
    const name = change.rename?.[spec.name] ?? spec.name;
    const days = spec.name === 'tmp' ? (change.tmpDays ?? spec.expireDays) : spec.expireDays;
    register(name, { versioned: spec.versioned, expireDays: days }, {
      aliases: change.alias &amp;&amp; name !== spec.name ? [spec.name] : [],
      protect: spec.name === 'uploads',
    });
  }
};

console.log('MÔ PHỎNG (không phải Pulumi thật) — quy tắc theo pulumi.com/docs: names, aliases, protect');
let state = up('first up', {}, program());
state = up('tmp now expires after 3 days', state, program({ tmpDays: 3 }));
up('preview: rename tmp -&gt; scratch', state, program({ tmpDays: 3, rename: { tmp: 'scratch' } }));
state = up('rename tmp -&gt; scratch, with an alias', state, program({ tmpDays: 3, rename: { tmp: 'scratch' }, alias: true }));
up('someone removes uploads from the code', state, program({ tmpDays: 3, rename: { tmp: 'scratch' }, alias: true, skip: 'uploads' }));</code></pre>
<pre><code class="language-bash">node mini-pulumi.ts</code></pre>
<div class="out">MÔ PHỎNG (không phải Pulumi thật) — quy tắc theo pulumi.com/docs: names, aliases, protect

# first up
+ create  uploads  -&gt; uploads-6be6bb9
+ create  reports  -&gt; reports-fd2c475
+ create  tmp      -&gt; tmp-1234978

# tmp now expires after 3 days
  same    uploads  -&gt; uploads-6be6bb9
  same    reports  -&gt; reports-fd2c475
~ update  tmp      -&gt; tmp-1234978

# preview: rename tmp -&gt; scratch
  same    uploads  -&gt; uploads-6be6bb9
  same    reports  -&gt; reports-fd2c475
+ create  scratch  -&gt; scratch-bd17c4c
- delete  tmp-1234978

# rename tmp -&gt; scratch, with an alias
  same    uploads  -&gt; uploads-6be6bb9
  same    reports  -&gt; reports-fd2c475
  same    scratch  -&gt; tmp-1234978

# someone removes uploads from the code
  same    reports  -&gt; reports-fd2c475
  same    scratch  -&gt; tmp-1234978
! refused: uploads-6be6bb9 is protected, nothing is changed</div>
<p>Your random suffixes will differ. Read the third block: renaming <code>tmp</code> to <code>scratch</code> is <em>create new and delete old</em>. The fourth block has an alias: the name in code changes, the real bucket stays. The last block: <code>protect</code> blocks. In real Pulumi an alias is written <code>{ aliases: [{ name: 'tmp' }] }</code>, and the companion resources whose names are built from <code>spec.name</code> (<code>tmp-expiry</code> becomes <code>scratch-expiry</code>) are renamed too, so each needs its own alias, such as <code>{ aliases: [{ name: 'tmp-expiry' }] }</code>.</p>

<p><strong>CDK.</strong> The second tiny program produces a CloudFormation-like template. It keeps the idea "logical ID = path + hash"; the hash here is <em>not</em> CDK's real algorithm, so IDs will not match <code>cdk synth</code>. Save <code>synth.ts</code> and <code>mini-cdk.ts</code>:</p>
<pre><code class="language-typescript">import { createHash } from 'node:crypto';
import { storagePlan } from './plan.ts';

export type CfnResource = {
  Type: string;
  Properties: Record&lt;string, unknown&gt;;
  DeletionPolicy: 'Retain' | 'Delete';
  UpdateReplacePolicy: 'Retain' | 'Delete';
};

export const logicalId = (path: string[]) =&gt;
  path.join('') + createHash('sha256').update(path.join('/')).digest('hex').slice(0, 8).toUpperCase();

export function synth(env: string, pathOf = (name: string) =&gt; [name]) {
  const Resources: Record&lt;string, CfnResource&gt; = {};
  for (const spec of storagePlan(env)) {
    const Properties: Record&lt;string, unknown&gt; = {};
    if (spec.versioned) Properties.VersioningConfiguration = { Status: 'Enabled' };
    if (spec.expireDays &gt; 0) {
      Properties.LifecycleConfiguration = {
        Rules: [{ ExpirationInDays: spec.expireDays, Status: 'Enabled' }],
      };
    }
    const policy = env === 'prod' ? 'Retain' : 'Delete';
    Resources[logicalId(pathOf(spec.name))] = {
      Type: 'AWS::S3::Bucket',
      Properties,
      DeletionPolicy: policy,
      UpdateReplacePolicy: policy,
    };
  }
  return { Resources };
}</code></pre>
<pre><code class="language-typescript">import { synth } from './synth.ts';

console.log('MÔ PHỎNG (không phải CDK thật) — ý theo docs.aws.amazon.com/cdk/v2/guide/identifiers.html');

const before = synth('dev');
const first = Object.entries(before.Resources)[2];
console.log(JSON.stringify({ [first[0]]: first[1] }, null, 2));

const after = synth('dev', (name) =&gt; (name === 'tmp' ? ['Scratch', name] : [name]));

console.log('&#92;n# diff: tmp moved inside a new construct called Scratch');
for (const [id, res] of Object.entries(before.Resources)) {
  if (!(id in after.Resources)) console.log(&#96;[-] &#36;{id}  (DeletionPolicy: &#36;{res.DeletionPolicy})&#96;);
}
for (const id of Object.keys(after.Resources)) {
  if (!(id in before.Resources)) console.log(&#96;[+] &#36;{id}&#96;);
}</code></pre>
<pre><code class="language-bash">node mini-cdk.ts</code></pre>
<div class="out">MÔ PHỎNG (không phải CDK thật) — ý theo docs.aws.amazon.com/cdk/v2/guide/identifiers.html
{
  "tmpCF10D3EB": {
    "Type": "AWS::S3::Bucket",
    "Properties": {
      "LifecycleConfiguration": {
        "Rules": [
          {
            "ExpirationInDays": 7,
            "Status": "Enabled"
          }
        ]
      }
    },
    "DeletionPolicy": "Delete",
    "UpdateReplacePolicy": "Delete"
  }
}

# diff: tmp moved inside a new construct called Scratch
[-] tmpCF10D3EB  (DeletionPolicy: Delete)
[+] Scratchtmp37167EA5</div>
<p>You did not rename the bucket; you only <em>wrapped it in a new construct</em> to tidy the code. The ID still changed, so CloudFormation sees one resource removed and one added. In dev (<code>Delete</code>) the old bucket is deleted if empty. In prod (<code>Retain</code>) it stays behind as an orphan while the application moves to a new, <em>empty</em> bucket. Before deploying, read <code>cdk diff</code> and look for removals or replacements.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it is only a code refactor, infrastructure does not change".</strong> With IaC in a programming language, renaming a variable is harmless, but changing a <em>resource name, construct ID or construct position</em> is not. An IDE-wide rename can easily touch those strings. Avoid it: a refactor PR must attach a preview/diff showing no deletions and no replacements.</p></div>
<p>CloudFormation has another kind of replacement: changing a property the docs mark <em>Update requires: Replacement</em>, such as <code>BucketName</code>. The <code>UpdateReplacePolicy</code> decides whether the old one is kept or deleted during the swap.</p>

<h3>Testing in a language you know, and what a weak test looks like</h3>
<p>Infrastructure is data produced by code, so <code>node:test</code> can test it. Save <code>storage.test.ts</code> in the lab folder. The line <code>damaged[1] = ...</code> deliberately fakes a bug: one prod bucket is set to <code>Delete</code>.</p>
<pre><code class="language-typescript">import test from 'node:test';
import assert from 'node:assert/strict';
import { storagePlan } from './plan.ts';
import { synth } from './synth.ts';

test('uploads are never expired', () =&gt; {
  const uploads = storagePlan('prod').find((b) =&gt; b.name === 'uploads');
  assert.equal(uploads?.expireDays, 0);
});

const damaged = Object.values(synth('prod').Resources);
damaged[1] = { ...damaged[1], DeletionPolicy: 'Delete' };

test('weak: SOME prod bucket is retained', () =&gt; {
  assert.ok(damaged.some((r) =&gt; r.DeletionPolicy === 'Retain'));
});

test('strong: EVERY prod bucket is retained', () =&gt; {
  assert.deepEqual(damaged.map((r) =&gt; r.DeletionPolicy), ['Retain', 'Retain', 'Retain']);
});</code></pre>
<pre><code class="language-bash">node --test storage.test.ts</code></pre>
<p>One run on the authoring machine (Node 26.8.1), trimmed:</p>
<div class="out">✔ uploads are never expired (0.435875ms)
✔ weak: SOME prod bucket is retained (0.091458ms)
✖ strong: EVERY prod bucket is retained (1.032375ms)
ℹ tests 3
ℹ suites 0
ℹ pass 2
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 106.653959
…
  + actual - expected
  
    [
      'Retain',
  +   'Delete',
      'Retain',
  -   'Retain'
    ]</div>
<p>The "weak" test is <em>green although the infrastructure is broken</em>: it only asks "is any bucket retained". The "strong" test asks about <em>every</em> bucket and catches it. Real libraries behave alike: CDK's <code>hasResourceProperties</code> passes when <em>a</em> matching resource exists (and, per the docs, matches properties only partially by default); to check <em>all</em> of them, take the list with <code>findResources</code> and walk through it. The real CDK version, saved next to <code>storage-stack.ts</code>:</p>
<pre><code class="language-typescript">import test from 'node:test';
import assert from 'node:assert/strict';
import { App } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { StorageStack } from './storage-stack';

test('prod keeps every bucket', () =&gt; {
  const template = Template.fromStack(new StorageStack(new App(), 'Test', 'prod'));

  template.resourceCountIs('AWS::S3::Bucket', 3);
  const buckets = Object.values(template.findResources('AWS::S3::Bucket'));
  assert.ok(buckets.every((b) =&gt; b.DeletionPolicy === 'Retain'));
});</code></pre>
<p>Pulumi tests without a cloud using <strong>mocks</strong> (stand-ins): <code>setMocks</code> answers instead of the provider. The program must be loaded <em>after</em> the mocks are set; save this test next to <code>index.ts</code>.</p>
<pre><code class="language-typescript">import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import * as pulumi from '@pulumi/pulumi';

pulumi.runtime.setMocks(
  {
    newResource: (args) =&gt; ({ id: &#96;&#36;{args.name}-id&#96;, state: args.inputs }),
    call: (args) =&gt; args.inputs,
  },
  'labflow',
  'prod',
  false,
);

let infra: typeof import('./index');
before(() =&gt; {
  infra = require('./index');
});

test('every bucket is tagged with its stack', (t, done) =&gt; {
  pulumi.all(infra.buckets.map((b) =&gt; b.tags)).apply((tags) =&gt; {
    assert.deepEqual(tags.map((x) =&gt; x?.env), ['prod', 'prod', 'prod']);
    done();
  });
});</code></pre>
<p>(Both tests passed in temporary projects holding the Pulumi and CDK packages, run with <code>npx tsx --test</code>, without any cloud. The Pulumi one uses <code>require</code> because the <code>aws-typescript</code> template is CommonJS. A project's own test runner may need different setup.) Such tests check the <em>intent in code</em>. They know nothing about the real cloud. Terraform has its own testing, covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">lesson 10.2</a>.</p>

<h3>Who keeps the books: Pulumi state, CloudFormation stacks</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Terraform / OpenTofu</span><span class="lz-v">A state file. You choose where it lives, locking, encryption, permissions.</span></div>
<div class="lz-layer"><span class="lz-k">Pulumi</span><span class="lz-v">A checkpoint (state snapshot) in a backend (storage place): Pulumi Cloud by default, or self-managed.</span></div>
<div class="lz-layer"><span class="lz-k">CDK / CloudFormation</span><span class="lz-v">No state file for you to keep. AWS holds the state of each stack.</span></div>
</div>
<p><strong>Pulumi.</strong> Self-managed (DIY) backends include AWS S3, Azure Blob, Google Cloud Storage, S3-compatible servers, PostgreSQL, or a folder on your machine. Per the docs, DIY backends have file-based locking on by default so two people do not write at once. Values declared as secrets are encrypted in state; the key is held by Pulumi Cloud (default), derived from a passphrase, or kept in a key service such as AWS KMS. A resource's physical ID is always plain text. And the engine does <em>not</em> re-read the cloud by itself: to compare with reality, run <code>pulumi refresh</code> or add <code>--refresh</code>.</p>
<p><strong>Try it on your own machine and a test account.</strong> You need AWS credentials already configured (<code>aws configure</code> or <code>aws sso login</code>) and the Pulumi CLI installed from the official page. Order matters: <em>log in to the backend first</em>, then create the project. <code>pulumi new</code> creates the stack itself, so there is no separate <code>pulumi stack init dev</code>; and without logging in locally first, your state may end up in Pulumi Cloud.</p>
<pre><code class="language-bash">pulumi login --local
mkdir -p ~/iac-lab/labflow-pulumi &amp;&amp; cd ~/iac-lab/labflow-pulumi
pulumi new aws-typescript --stack dev
pulumi config set aws:region ap-southeast-1</code></pre>
<p>Run <code>pulumi new</code> in an empty folder. If it asks for the region, enter <code>ap-southeast-1</code>; the last command sets it again to be sure. The template's <code>index.ts</code> only creates a sample bucket: <strong>replace its whole content</strong> with this lesson's <code>index.ts</code> and add <code>plan.ts</code> beside it. Skip this and you deploy the sample bucket, not the lesson's infrastructure. Then:</p>
<pre><code class="language-bash">pulumi preview
pulumi up
pulumi destroy</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Pulumi) — on your machine you should see:</strong> <code>login --local</code> keeps state under <code>~/.pulumi</code>; when <code>pulumi new</code> creates the stack, a self-managed backend uses a passphrase to encrypt secrets (do not lose it); <code>preview</code> lists changes without making any; <code>up</code> asks for confirmation first. Done when: after <code>destroy</code> the AWS console has no test bucket. Real resources may cost money on AWS.</p></div>
<p><strong>CDK.</strong> Before the first deploy into an account and region you usually have to <strong>bootstrap</strong> (set up the tooling): a stack named <code>CDKToolkit</code> with an S3 bucket for asset files, an ECR image repository and IAM roles.</p>
<p>The <code>cdk</code> commands only work inside a CDK project (a folder with <code>cdk.json</code>). In an empty folder, <code>synth</code>, <code>diff</code> and <code>deploy</code> all fail. Create the project first:</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/labflow-cdk &amp;&amp; cd ~/iac-lab/labflow-cdk
npx aws-cdk@latest init app --language typescript</code></pre>
<p>Then: (1) put <code>storage-stack.ts</code> and <code>plan.ts</code> in <code>lib/</code>; (2) replace the content of <code>bin/labflow-cdk.ts</code> with the <code>new App()</code> file above, which imports <code>StorageStack</code>; (3) configure AWS credentials and a region for a test account. Only then:</p>
<pre><code class="language-bash">npx cdk bootstrap
npx cdk synth LabFlowStorage-dev
npx cdk diff LabFlowStorage-dev
npx cdk deploy LabFlowStorage-dev
npx cdk destroy LabFlowStorage-dev</code></pre>
<div class="callout warn"><p><strong>Only <code>synth</code> was run while writing (CDK CLI 2.1149.0, temporary project); <code>bootstrap</code>, <code>diff</code>, <code>deploy</code> and <code>destroy</code> were not. On your machine you should see:</strong> <code>synth</code> prints a YAML template you can read; <code>diff</code> shows which resources are added, removed or replaced; <code>deploy</code> creates a stack visible in the CloudFormation console. Done when: you can point to 3 <code>AWS::S3::Bucket</code> resources in the template. The <code>CDKToolkit</code> stack is not removed by destroying your application.</p></div>
<p>CloudFormation <strong>rolls back</strong> (undoes) a failed update by itself. If the rollback also fails, the stack is stuck in <code>UPDATE_ROLLBACK_FAILED</code> and cannot be updated until you run "continue update rollback" (<code>aws cloudformation continue-update-rollback</code>). A template also has a limit of 500 resources, so large systems split into several stacks. A loop in CDK reaches that limit sooner than you expect.</p>

<h3>Cloudflare and cuongthai.com</h3>
<p>cuongthai.com's infrastructure is Cloudflare (DNS, R2) plus one VPS. CDK produces CloudFormation, so it is an AWS tool and does not fit this job. Pulumi does have a Cloudflare provider:</p>
<pre><code class="language-typescript">import * as pulumi from '@pulumi/pulumi';
import * as cloudflare from '@pulumi/cloudflare';

const config = new pulumi.Config();
const env = pulumi.getStack();

new cloudflare.R2Bucket('uploads', {
  accountId: config.require('accountId'),
  name: &#96;labflow-&#36;{env}-uploads&#96;,
  location: 'apac',
}, { protect: true });

new cloudflare.DnsRecord('lab', {
  zoneId: config.require('zoneId'),
  name: 'lab.example.com',
  type: 'A',
  content: '192.0.2.10',
  ttl: 1,
  proxied: true,
});</code></pre>
<p>(Not run in this lesson: it needs Pulumi, <code>@pulumi/cloudflare</code> and a Cloudflare token. <code>192.0.2.10</code> is an address reserved for documentation.) If you try it, use a narrowly scoped token on your test zone, passed through the <code>CLOUDFLARE_API_TOKEN</code> environment variable, never written in code.</p>
<p>Today deployment runs through the <code>deploy-nha.sh</code> script, and DNS and buckets are set up by hand. For one VPS, one person and a few records, that is still enough. Moving to IaC pays off when you need to rebuild or multiply environments. On 10 October 2026, running tests on a personal machine with real R2 keys left test junk in the production bucket. IaC makes a separate bucket per environment cheap to create; it does <em>not</em> stop code from holding the production key by mistake. That needs separate keys per environment and a sandbox for tests.</p>

<h3>When to pick Pulumi or CDK over Terraform</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What does the project use already?</div><div class="lz-nsub">Use that. Switching tools is a project of its own.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">AWS only, team writes TypeScript or Java?</div><div class="lz-nsub">CDK is worth considering: AWS keeps state, L2 saves typing.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Several vendors, complex logic, a team of developers?</div><div class="lz-nsub">Pulumi: a real language, many providers, familiar test tools.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mixed ops and dev team, client wants the mainstream choice?</div><div class="lz-nsub">Terraform/OpenTofu: HCL leaves fewer ways to be clever, newcomers can read it.</div></div></div>
</div>
<p>These are suggestions, not laws. This course continues with Terraform. What you learn (state, plan, identity, environments) applies to all three. To bring existing resources under management: Pulumi has <code>pulumi import</code> (it sets <code>protect</code> on imported resources by default), CDK has <code>cdk import</code>.</p>

<h3>What if…, and the attacker's view</h3>
<p><strong>What if</strong> someone edits a lifecycle rule by hand in the console today? That is drift (reality differs from code). Each tool detects it differently: <code>terraform plan</code> re-reads reality by default, Pulumi needs <code>--refresh</code>, CloudFormation has its own drift detection; see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>.</p>
<p><strong>What if</strong> your program creates resources from things that keep changing (current time, random numbers, an API call's result)? Then every preview gives a different plan. Keep infrastructure programs <em>deterministic</em> (same input, same result).</p>
<p><strong>Attacker's view:</strong> <code>pulumi preview</code> and <code>cdk synth</code> <em>run your program and every npm package it imports</em>, on a machine that holds cloud permissions. A malicious package gets the same permissions. Code in CI being tampered with to leak secrets has really happened (tj-actions/changed-files, CVE-2025-30066, March 2025; <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">Cloud AWS 1.6</a> teaches the lesson about CI permissions). Defences: commit the lock file (<code>package-lock.json</code>), install with <code>npm ci</code>, grant temporary and narrow permissions, and never run a preview holding secrets for a stranger's PR.</p>

<h3>How it is done at work</h3>
<p>In your first internship week you inherit a repository someone else wrote. Identify the tool first:</p>
<table><thead><tr><th>You see</th><th>Tool</th><th>Preview command (once you are granted access)</th></tr></thead><tbody>
<tr><td><code>*.tf</code></td><td>Terraform/OpenTofu</td><td><code>terraform plan</code> / <code>tofu plan</code></td></tr>
<tr><td><code>Pulumi.yaml</code>, <code>Pulumi.dev.yaml</code></td><td>Pulumi (the second file is the dev stack's configuration)</td><td><code>pulumi preview</code></td></tr>
<tr><td><code>cdk.json</code>, <code>cdk.out/</code></td><td>CDK</td><td><code>cdk diff</code></td></tr>
</tbody></table>
<ul>
<li>Every change goes through a PR with the preview/diff attached, so the reviewer reads the <em>list of resources</em>, not only the code diff (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">lesson 1.4</a>).</li>
<li>Apply from CI with an approver, not from a laptop. No hand edits in the console.</li>
<li>Separate state/stacks per environment; narrow read access to state; deletion guards on data.</li>
<li>Pin tool, provider and library versions; keep a runbook (step-by-step recovery notes) for stuck stacks or stuck state locks.</li>
<li>Check drift on a schedule and scan configuration in the pipeline (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">lesson 10.3</a> covers this).</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1 (intern/fresher). "How is Pulumi different from Terraform?"</strong> Model answer: Pulumi is written in programming languages, Terraform in HCL; both declare a desired state, keep state and offer a preview. <em>Follow-up:</em> "If you write TypeScript, is it still declarative?" Yes: the program describes the wanted resources and the engine decides what to do. <em>Common mistake:</em> saying "Pulumi is a script that calls APIs".</p>
<p><strong>2 (intern/fresher). "How are CDK and CloudFormation related?"</strong> Model answer: CDK synthesizes a CloudFormation template, and CloudFormation deploys it and holds the stack state. <em>Follow-up:</em> "Why learn CloudFormation if you use CDK?" Because deployment errors, rollback and replacement rules all happen at that layer. <em>Common mistake:</em> saying "CDK calls the S3 API directly".</p>
<p><strong>3 (1–2 years). "What happens if you rename a resource in code?"</strong> Model answer: its identity changes and the tool may delete the old one and create a new one; use <code>moved</code> (Terraform), <code>aliases</code> (Pulumi), keep the logical ID (CDK), and read the preview. <em>Follow-up:</em> "And for a database?" Add a deletion guard, a backup whose restore was tested, and do not merge while the plan still shows a replacement. <em>Common mistake:</em> "it is just a rename, nothing happens".</p>
<p><strong>4 (3+ years). "How do you test infrastructure written as code?"</strong> Model answer: unit tests with mocks or template assertions for mandatory rules; policies on the plan; deploy into a temporary environment and tear it down. <em>Follow-up:</em> "Why are unit tests not enough?" They know nothing about permissions, quotas, name clashes or real-world drift. <em>Common mistake:</em> only counting resources.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>~/iac-lab/pulumi-cdk/</code>, save <code>package.json</code>, <code>main.tf</code>, <code>plan.ts</code>; run <code>terraform init</code> and <code>apply -auto-approve</code>.</li>
<li>Change the label <code>"bucket"</code> to <code>"storage"</code> and run <code>plan</code>; add <code>moved.tf</code> and run <code>plan</code> again. Write one sentence explaining why the two summary lines differ.</li>
<li>Run <code>node mini-pulumi.ts</code>. Then, on the "with an alias" scenario line, change <code>alias: true</code> to <code>alias: false</code> and run it again.</li>
<li>Save <code>synth.ts</code> and <code>storage.test.ts</code>; run the test (one test is red). Delete the line <code>damaged[1] = ...</code> and run it again.</li>
<li>Write 3 lines for LabFlow: which tool you pick, where state lives, which resources need a deletion guard.</li>
</ol><p><strong>Done when:</strong> step 2 prints <code>Plan: 3 to add, 0 to change, 3 to destroy.</code> and then <code>Plan: 0 to add, 0 to change, 0 to destroy.</code>; in step 3 the "with an alias" block becomes one <code>+ create  scratch</code> line and one <code>- delete</code> line; step 4 ends with <code>pass 3</code>, <code>fail 0</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Synth</span><span class="v">Running a CDK program to produce a CloudFormation template.</span></div>
<div class="kv"><span class="k">Construct</span><span class="v">CDK's building unit, arranged in a tree.</span></div>
<div class="kv"><span class="k">URN</span><span class="v">How Pulumi recognises a resource in state.</span></div>
<div class="kv"><span class="k">Logical ID</span><span class="v">A resource's name inside a CloudFormation template.</span></div>
<div class="kv"><span class="k">Output / Token</span><span class="v">A placeholder for a value that exists only after creation.</span></div>
<div class="kv"><span class="k">Backend</span><span class="v">The service or folder holding Pulumi checkpoints, or Terraform's state file.</span></div>
<div class="kv"><span class="k">Mock</span><span class="v">A stand-in for the real cloud during unit tests.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Pulumi runs your program and compares with its own state; CDK produces a template that CloudFormation deploys.</li>
<li>A real language gives familiar loops, functions and tests, but you still read the preview/diff.</li>
<li>Unknown values (Output, Token) are not ordinary strings.</li>
<li>Renaming or moving a resource in code can become delete and create: use <code>moved</code>, <code>aliases</code>, or keep the logical ID.</li>
<li>A test must ask about "every resource" when the rule is mandatory.</li>
<li>Pick by project, team and vendor; with one VPS and one person, a clear script can still be enough.</li>
</ul>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/how-pulumi-works/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">How Pulumi works</span><span class="lc-sub">How the program, engine and providers work together.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/state-and-backends/" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Pulumi state and backends</span><span class="lc-sub">Where Pulumi can keep state.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/operations/stack-management/using-a-diy-backend/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Pulumi DIY backend</span><span class="lc-sub">Self-managed state: login commands and locking.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/resources/names/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Pulumi resource names</span><span class="lc-sub">Logical names, physical names, URNs and auto-naming.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/resources/options/aliases/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Pulumi aliases</span><span class="lc-sub">Rename without replacing.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/inputs-outputs/" target="_blank" rel="noopener">
  <span class="lc-ico">🎟️</span>
  <span class="lc-body"><span class="lc-title">Pulumi inputs and outputs</span><span class="lc-sub">Why an Output is not a plain string.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/testing/unit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Pulumi unit testing</span><span class="lc-sub">setMocks and testing without a cloud.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/constructs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">CDK constructs</span><span class="lc-sub">The L1, L2 and L3 levels.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/identifiers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">CDK identifiers</span><span class="lc-sub">Where logical IDs come from and why not to change them.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/tokens.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪙</span>
  <span class="lc-body"><span class="lc-title">CDK tokens</span><span class="lc-sub">Values known only at deploy time.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/testing.html" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">CDK testing</span><span class="lc-sub">Checking templates with the assertions module.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/bootstrapping.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">CDK bootstrapping</span><span class="lc-sub">What the CDKToolkit stack contains.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-update-behaviors.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">CloudFormation update behaviors</span><span class="lc-sub">When updates are in place and when they replace.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-continueupdaterollback.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏪</span>
  <span class="lc-body"><span class="lc-title">Continue update rollback</span><span class="lc-sub">Unsticking a stack in UPDATE_ROLLBACK_FAILED.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3</span><span class="lc-sub">The official advisory on tj-actions/changed-files.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · Pulumi và CDK</span>
<h2>Ngôn ngữ lập trình đổi cách bạn viết hạ tầng, không đổi việc bạn phải giữ đúng "chứng minh thư" của từng tài nguyên</h2>
<p class="lead">Bạn đã viết TypeScript hằng ngày: sao hạ tầng không viết luôn bằng nó? Bài này đặt cùng một hạ tầng cạnh nhau bằng HCL, Pulumi TypeScript và AWS CDK. Học xong bạn đọc được cả ba, biết vòng lặp và test viết ở đâu, ai giữ state, đổi tên thế nào để không mất dữ liệu, và khi nào nên chọn công cụ nào.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-1-vi-sao">Cloud AWS 11.1</a>: Terraform, OpenTofu viết bằng HCL và tự giữ state; CloudFormation và CDK dành cho AWS và để AWS giữ sổ. State (sổ ghi tài nguyên nào là của mình) và khoá state đã có ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">Cloud AWS 11.4</a>. Bài này không giảng lại, mà đi vào cách <em>viết, đặt tên và kiểm thử</em> bằng ngôn ngữ thật.</p></div>
<p><strong>Cần có:</strong> Node 22.18 trở lên (chạy thẳng tệp <code>.ts</code>) và Terraform đã cài ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1 — Dựng lab</a>. Phần chạy thật không cần cài Pulumi, CDK, và không cần tài khoản cloud. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">Bài 1.3</a> đã cho thấy chương trình TypeScript sinh ra cấu hình; bài này đi tiếp từ đó.</p>

<h3>Hình dung: tờ đơn điền ô, và công thức biết tự tính</h3>
<p>HCL giống <strong>tờ đơn có ô điền</strong>: bạn ghi "tôi muốn ba cái kho, kho này giữ 90 ngày". Pulumi và CDK giống <strong>bảng tính có công thức</strong>: bạn viết chương trình, chương trình <em>tính ra</em> danh sách kho. Cả ba đều kết thúc bằng một danh sách tài nguyên mong muốn. Khác nhau ở chỗ ai đọc danh sách đó và ai giữ sổ.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Pulumi</span><span class="v">Công cụ IaC: viết bằng TypeScript, Python, Go… và dùng bộ máy (engine: phần so sánh rồi gọi API) cùng state của riêng nó.</span></div>
<div class="kv"><span class="k">AWS CDK (Cloud Development Kit, bộ công cụ phát triển cloud)</span><span class="v">Thư viện: chương trình của bạn sinh ra một bản mô tả cho CloudFormation.</span></div>
<div class="kv"><span class="k">CloudFormation</span><span class="v">Dịch vụ của AWS nhận template (bản mô tả YAML/JSON) rồi tự dựng và tự giữ hồ sơ.</span></div>
<div class="kv"><span class="k">Stack (một cụm triển khai)</span><span class="v">Ở Pulumi: một bản triển khai riêng (dev, prod) có state riêng. Ở CloudFormation: một cụm tài nguyên tạo, sửa, xoá cùng nhau.</span></div>
<div class="kv"><span class="k">Bucket (thùng chứa tệp)</span><span class="v">Kho lưu tệp trên cloud, như S3 của AWS hay R2 của Cloudflare.</span></div>
</div>
<p><strong>Đề bài</strong> dùng suốt bài: LabFlow (đề tài đặt phòng lab) cần ba bucket. <code>uploads</code> giữ tệp người dùng, không bao giờ tự xoá, ở prod phải bật <strong>versioning</strong> (giữ lại các phiên bản cũ của tệp). <code>reports</code> tự xoá tệp sau 90 ngày. <code>tmp</code> tự xoá sau 7 ngày.</p>

<h3>Hai đường đi từ chương trình tới tài nguyên</h3>
<p><strong>Pulumi</strong>: chương trình chạy, mỗi lần gọi <code>new ...</code> là <em>đăng ký</em> một tài nguyên với engine. Engine so với state, rồi nhờ provider (bộ nối nhà cung cấp) gọi API.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chương trình của bạn</span><span class="lz-d">Chạy như chương trình Node bình thường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đăng ký tài nguyên</span><span class="lz-d">new aws.s3.Bucket(...) gửi yêu cầu cho engine.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Engine so với state</span><span class="lz-d">Quyết định: tạo, sửa, thay thế, xoá, hay giữ nguyên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Provider gọi API</span><span class="lz-d">Kết quả được ghi lại vào state.</span></div>
</div>
<p><strong>CDK</strong>: chương trình chạy để <strong>synth</strong> (tổng hợp: sinh ra template), rồi CloudFormation làm phần còn lại trên AWS.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chương trình của bạn</span><span class="lz-d">Ghép các construct (khối dựng sẵn) thành cây.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">cdk synth</span><span class="lz-d">Ra template CloudFormation, mặc định trong thư mục cdk.out.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">cdk deploy</span><span class="lz-d">Gửi template lên AWS, mặc định qua change set (bản liệt kê thay đổi).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">CloudFormation</span><span class="lz-d">Tạo tài nguyên, giữ trạng thái của stack.</span></div>
</div>
<p>CDK có ba tầng construct, theo tài liệu AWS. <strong>L1</strong> (tên bắt đầu bằng <code>Cfn</code>, như <code>CfnBucket</code>) ứng một-một với tài nguyên CloudFormation. <strong>L2</strong> (như <code>s3.Bucket</code>) có mặc định và API theo ý định. <strong>L3</strong> (pattern: mẫu ghép) gộp nhiều tài nguyên cho một nhu cầu.</p>

<h3>Cùng một hạ tầng: bản HCL (chạy thật được)</h3>
<p>Tạo thư mục <code>~/iac-lab/pulumi-cdk/</code>. Lưu <code>main.tf</code>. Ở đây <code>terraform_data</code> (tài nguyên dựng sẵn, không chạm cloud) đóng vai bucket, để bạn chạy được ngay:</p>
<pre><code class="language-text">variable "env" {
  type    = string
  default = "dev"
}

locals {
  expire_days = {
    uploads = 0
    reports = 90
    tmp     = 7
  }

  buckets = {
    for name, days in local.expire_days : name =&gt; {
      bucket      = "labflow-&#36;{var.env}-&#36;{name}"
      versioned   = var.env == "prod" &amp;&amp; name == "uploads"
      expire_days = days
    }
  }
}

resource "terraform_data" "bucket" {
  for_each = local.buckets
  input    = each.value
}</code></pre>
<pre><code class="language-bash">terraform init
terraform apply -auto-approve</code></pre>
<p>Chạy trên máy soạn (macOS arm64, Terraform 1.5.7), đã cắt bớt:</p>
<div class="out">Plan: 3 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.</div>
<p>Đổi <code>tmp     = 7</code> thành <code>tmp     = 3</code> rồi <code>terraform plan</code>. Dấu <code>~</code> nghĩa là sửa tại chỗ:</p>
<div class="out">  # terraform_data.bucket["tmp"] will be updated in-place
  ~ resource "terraform_data" "bucket" {
        id     = "ba449634-54b0-bf73-1d91-ddf3a2398e3c"
      ~ input  = {
          ~ expire_days = 7 -&gt; 3
            # (2 unchanged attributes hidden)
…
Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Sửa lại <code>7</code> trước khi đi tiếp. Trên AWS thật, bản HCL trông như tệp dưới đây. <strong>Lưu nó vào thư mục riêng</strong>, ví dụ <code>~/iac-lab/pulumi-cdk-aws/main.tf</code>. Đừng đặt cạnh <code>main.tf</code> đang lab: cả hai cùng khai <code>variable "env"</code> và <code>local.expire_days</code> nên Terraform báo trùng, còn ghi đè thì mất bản <code>terraform_data</code> mà các phần sau cần dùng. Một bucket tách thành ba loại resource: bucket, versioning, và lifecycle (quy tắc vòng đời, ví dụ tự xoá tệp):</p>
<pre><code class="language-text">terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~&gt; 6.0"
    }
  }
}

variable "env" {
  type = string
}

variable "suffix" {
  type = string
}

locals {
  expire_days = { uploads = 0, reports = 90, tmp = 7 }
}

resource "aws_s3_bucket" "storage" {
  for_each = local.expire_days
  bucket   = "labflow-&#36;{var.env}-&#36;{each.key}-&#36;{var.suffix}"
}

resource "aws_s3_bucket_versioning" "uploads" {
  count  = var.env == "prod" ? 1 : 0
  bucket = aws_s3_bucket.storage["uploads"].id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "expiry" {
  for_each = { for name, days in local.expire_days : name =&gt; days if days &gt; 0 }
  bucket   = aws_s3_bucket.storage[each.key].id

  rule {
    id     = "expire"
    status = "Enabled"

    filter {}

    expiration {
      days = each.value
    }
  }
}</code></pre>
<p>Trước khi plan, cấu hình credentials (thông tin đăng nhập) AWS của một tài khoản thử, ví dụ bằng <code>aws configure</code> hoặc <code>aws sso login</code>, và chọn region. Rồi chạy trong thư mục riêng đó:</p>
<pre><code class="language-bash">cd ~/iac-lab/pulumi-cdk-aws
export AWS_REGION=ap-southeast-1
terraform init
terraform plan -var env=dev -var suffix=your-unique-text</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải được provider AWS và không dùng tài khoản cloud) — trên máy bạn, cần thấy:</strong> <code>terraform plan</code> liệt kê 3 bucket và 2 cấu hình lifecycle, chưa có versioning (chỉ prod mới có). Tệp này mới qua <code>terraform fmt -check</code>, chưa <code>validate</code>. Đạt khi: số tài nguyên trong plan đúng như vậy. Tên bucket S3 phải là duy nhất trên toàn thế giới nên mới cần <code>suffix</code>.</p></div>

<h3>Bản Pulumi TypeScript: vòng lặp và hàm là của JavaScript</h3>
<p>Phần "muốn gì" tách ra một hàm thuần (pure function: cùng đầu vào thì cùng đầu ra, không đụng mạng). Lưu <code>plan.ts</code>; cả Pulumi, CDK và các demo đều dùng nó:</p>
<pre><code class="language-typescript">export type BucketSpec = { name: string; versioned: boolean; expireDays: number };

const expireDays: Record&lt;string, number&gt; = { uploads: 0, reports: 90, tmp: 7 };

export function storagePlan(env: string): BucketSpec[] {
  return Object.entries(expireDays).map(([name, days]) =&gt; ({
    name,
    versioned: env === 'prod' &amp;&amp; name === 'uploads',
    expireDays: days,
  }));
}</code></pre>
<p>Còn đây là chương trình Pulumi. Lưu <code>index.ts</code>, đặt cạnh <code>plan.ts</code>. Không có <code>for_each</code> hay cú pháp riêng: chỉ là <code>map</code> và <code>if</code>. <code>pulumi.getStack()</code> cho biết đang triển khai dev hay prod.</p>
<pre><code class="language-typescript">import * as pulumi from '@pulumi/pulumi';
import * as aws from '@pulumi/aws';
import { storagePlan } from './plan';

const env = pulumi.getStack();

export const buckets = storagePlan(env).map((spec) =&gt; {
  const bucket = new aws.s3.Bucket(spec.name, { tags: { env } }, { protect: env === 'prod' });

  if (spec.versioned) {
    new aws.s3.BucketVersioning(&#96;&#36;{spec.name}-versioning&#96;, {
      bucket: bucket.id,
      versioningConfiguration: { status: 'Enabled' },
    });
  }
  if (spec.expireDays &gt; 0) {
    new aws.s3.BucketLifecycleConfiguration(&#96;&#36;{spec.name}-expiry&#96;, {
      bucket: bucket.id,
      rules: [{ id: 'expire', status: 'Enabled', filter: {}, expiration: { days: spec.expireDays } }],
    });
  }
  return bucket;
});

export const uploadsUrl = pulumi.interpolate&#96;https://&#36;{buckets[0].bucketRegionalDomainName}&#96;;</code></pre>
<p>(Không chạy trong bài: cần Pulumi CLI, gói <code>@pulumi/pulumi</code>, <code>@pulumi/aws</code> và tài khoản AWS. Đã qua kiểm kiểu với thư viện của template, nhưng chưa chạy preview hay deploy.) Chú ý hai chỗ. <code>protect: true</code> bảo engine <em>từ chối</em> xoá tài nguyên đó. Và versioning là một resource riêng: ở provider AWS bản 7, thuộc tính <code>versioning</code> nằm ngay trên <code>Bucket</code> đã bị ghi là lỗi thời (deprecated).</p>

<h3>Bản CDK: một class cho một stack</h3>
<p>Lưu <code>storage-stack.ts</code> (trong dự án CDK, nó nằm ở <code>lib/</code>, cạnh <code>plan.ts</code>):</p>
<pre><code class="language-typescript">import { Duration, RemovalPolicy, Stack } from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import type { Construct } from 'constructs';
import { storagePlan } from './plan';

export class StorageStack extends Stack {
  constructor(scope: Construct, id: string, env: string) {
    super(scope, id);

    for (const spec of storagePlan(env)) {
      new s3.Bucket(this, spec.name, {
        versioned: spec.versioned,
        lifecycleRules: spec.expireDays &gt; 0 ? [{ expiration: Duration.days(spec.expireDays) }] : [],
        removalPolicy: env === 'prod' ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
      });
    }
  }
}</code></pre>
<p>Class chỉ <em>mô tả</em> một stack. Phần tạo ra hai stack dev và prod đặt trong tệp ở <code>bin/</code>, ở đây là <code>bin/labflow-cdk.ts</code>:</p>
<pre><code class="language-typescript">import { App } from 'aws-cdk-lib';
import { StorageStack } from '../lib/storage-stack';

const app = new App();
for (const env of ['dev', 'prod']) {
  new StorageStack(app, &#96;LabFlowStorage-&#36;{env}&#96;, env);
}</code></pre>
<p>(Không chạy trong bài: cần gói <code>aws-cdk-lib</code>, <code>constructs</code> và tài khoản AWS. Mới chạy <code>synth</code> và bài test ở phần dưới, trong một dự án tạm; chưa deploy gì.) CDK gọn hơn vì L2 <code>s3.Bucket</code> gộp versioning và lifecycle vào một chỗ. <code>removalPolicy</code> quyết định khi tài nguyên rời khỏi stack thì giữ hay xoá. Với <code>s3.Bucket</code>, nếu không ghi gì, mặc định là bucket được giữ lại (orphaned: "mồ côi", còn đó nhưng không ai quản). S3 không cho xoá bucket còn tệp, nên <code>DESTROY</code> chỉ thành công khi bucket rỗng.</p>
<table><thead><tr><th></th><th>HCL (Terraform)</th><th>Pulumi</th><th>CDK</th></tr></thead><tbody>
<tr><td>Lặp</td><td><code>for_each</code>, biểu thức <code>for</code></td><td><code>map</code>, <code>for</code></td><td><code>map</code>, <code>for</code></td></tr>
<tr><td>Tái sử dụng</td><td>Module</td><td>Hàm, class, gói npm</td><td>Construct, gói npm</td></tr>
<tr><td>Dev/prod</td><td>Biến, tách state</td><td>Mỗi stack một state</td><td>Mỗi env một stack</td></tr>
<tr><td>Cloud</td><td>Nhiều nhà cung cấp</td><td>Nhiều nhà cung cấp</td><td>AWS</td></tr>
<tr><td>Chống xoá nhầm</td><td><code>prevent_destroy</code> (bài 3.4)</td><td><code>protect</code></td><td><code>removalPolicy</code>: giữ lại</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng một state cho cả dev và prod, chỉ đổi biến.</strong> Thử ở thư mục vừa apply dev: <code>terraform plan -var env=prod</code>. Terraform không tạo prod bên cạnh dev; nó đòi <em>sửa dev thành prod</em>:</p></div>
<div class="out">  # terraform_data.bucket["uploads"] will be updated in-place
  ~ resource "terraform_data" "bucket" {
        id     = "0b765369-1c72-862a-8da4-8a17d06a9542"
      ~ input  = {
          ~ bucket      = "labflow-dev-uploads" -&gt; "labflow-prod-uploads"
          ~ versioned   = false -&gt; true
            # (1 unchanged attribute hidden)
…
Plan: 0 to add, 3 to change, 0 to destroy.</div>
<p>Với bucket thật, đổi tên là thay thế (xoá bucket cũ, tạo bucket mới), nặng hơn nhiều so với dấu <code>~</code> trên tài nguyên giả này. Cách tránh: mỗi môi trường một state (Terraform: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">bài 5.3</a> sẽ học kỹ; Pulumi: <code>pulumi stack init prod</code>; CDK: hai stack khác ID như đoạn trên).</p>

<h3>Giá trị chưa biết: Output của Pulumi, Token của CDK</h3>
<p>Khi chương trình chạy, bucket <em>chưa tồn tại</em>, nên tên miền hay ID của nó chưa có. Giống đặt bánh: bạn cầm <strong>phiếu hẹn</strong>, chưa cầm bánh. Pulumi gọi phiếu đó là <code>Output</code>, CDK gọi là <strong>Token</strong> (chỗ giữ). JavaScript có thứ tương tự bạn đã quen là <code>Promise</code>. Lưu <code>later.mjs</code> (đây chỉ là <em>liên tưởng</em> bằng Promise, không phải Output thật):</p>
<pre><code class="language-javascript">const bucketName = Promise.resolve('uploads-1a2b3c4');

console.log(&#96;wrong: https://&#36;{bucketName}.example.com&#96;);

const url = bucketName.then((name) =&gt; &#96;https://&#36;{name}.example.com&#96;);
console.log('right:', await url);</code></pre>
<div class="out">wrong: https://[object Promise].example.com
right: https://uploads-1a2b3c4.example.com</div>
<p>Với Pulumi, đừng ghép <code>Output</code> bằng chuỗi thường: dùng <code>pulumi.interpolate</code> (như dòng cuối <code>index.ts</code>), <code>apply</code> hoặc <code>all</code>. Với CDK, in một token ra sẽ thấy dạng <code>&#36;{Token[TOKEN.21]}</code>; khi đưa vào thuộc tính, nó thành tham chiếu trong template. Đừng <code>if</code> hay cắt chuỗi trên token: giá trị thật chưa có. <code>Token.isUnresolved</code> cho bạn kiểm một giá trị có phải token không.</p>

<p><strong>Chỗ giữ này còn mang theo thứ tự công việc.</strong> Trong <code>index.ts</code>, <code>BucketVersioning</code> nhận <code>bucket: bucket.id</code>. Truyền Output của tài nguyên này vào tài nguyên khác chính là cách Pulumi biết cái sau phụ thuộc cái trước: versioning được tạo sau bucket, và bị xoá trước bucket. Token của CDK cũng vậy, vì nó thành tham chiếu trong template và CloudFormation dựa vào đó để xếp thứ tự. Nếu gõ cứng tên bucket thành chuỗi thì giá trị có thể vẫn đúng nhưng mất quan hệ này: công cụ có thể cấu hình versioning khi bucket chưa tồn tại.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tạo 1</span><span class="lz-t">Bucket uploads</span><span class="lz-d">Tạo xong thì biết id.</span></div>
<div class="lz-step"><span class="lz-k">Tạo 2</span><span class="lz-t">BucketVersioning</span><span class="lz-d">Cần bucket.id nên phải chờ bước 1. Khi xoá thì đi theo chiều ngược lại.</span></div>
</div>
<p>Khi hai tài nguyên có phụ thuộc mà không truyền giá trị nào cho nhau, Pulumi có tuỳ chọn <code>dependsOn</code> để khai tay.</p>

<h3>Chứng minh thư của tài nguyên: đổi tên là chuyện lớn</h3>
<p>Công cụ nhận ra "cái này trong code là cái kia ngoài đời" bằng một định danh. Giống số căn cước: đổi số thì hệ thống coi là hai người.</p>
<table><thead><tr><th>Công cụ</th><th>Định danh dựa trên</th><th>Đổi tên mà không mất</th></tr></thead><tbody>
<tr><td>Terraform</td><td>Địa chỉ: <code>terraform_data.bucket["tmp"]</code></td><td>Block <code>moved</code></td></tr>
<tr><td>Pulumi</td><td>URN (tên đầy đủ gồm stack, project, loại, tên logic)</td><td>Tuỳ chọn <code>aliases</code></td></tr>
<tr><td>CDK / CloudFormation</td><td>Logical ID, sinh từ đường dẫn construct + 8 ký tự băm</td><td>Giữ nguyên ID; <code>cdk refactor</code> (đang preview, cần <code>--unstable=refactor</code>) có thể chuyển tài nguyên sang ID mới</td></tr>
</tbody></table>
<p><strong>Terraform.</strong> Đổi nhãn resource từ <code>"bucket"</code> thành <code>"storage"</code> trong <code>main.tf</code> (chỉ đổi tên trong code, không đổi gì ngoài đời) rồi plan:</p>
<div class="out">  # terraform_data.bucket["reports"] will be destroyed
  # (because terraform_data.bucket is not in configuration)
…
  # terraform_data.bucket["tmp"] will be destroyed
  # (because terraform_data.bucket is not in configuration)
…
  # terraform_data.bucket["uploads"] will be destroyed
  # (because terraform_data.bucket is not in configuration)
…
  # terraform_data.storage["reports"] will be created
…
  # terraform_data.storage["tmp"] will be created
…
  # terraform_data.storage["uploads"] will be created
…
Plan: 3 to add, 0 to change, 3 to destroy.</div>
<p>Ba cái bị xoá, ba cái được tạo. Giờ thêm tệp <code>moved.tf</code> rồi plan lại:</p>
<pre><code class="language-text">moved {
  from = terraform_data.bucket
  to   = terraform_data.storage
}</code></pre>
<div class="out">  # terraform_data.bucket["reports"] has moved to terraform_data.storage["reports"]
…
  # terraform_data.bucket["tmp"] has moved to terraform_data.storage["tmp"]
…
  # terraform_data.bucket["uploads"] has moved to terraform_data.storage["uploads"]
…
Plan: 0 to add, 0 to change, 0 to destroy.</div>
<p>Không xoá gì. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">Bài 4.4</a> sẽ học kỹ <code>moved</code>.</p>

<p><strong>Pulumi.</strong> Máy soạn không có Pulumi, nên đây là một engine tí hon để bạn <em>nhìn thấy</em> quy tắc. Nó giữ ba điều theo tài liệu: định danh là URN, đổi tên logic thì thành tài nguyên khác trừ khi có alias, và <code>protect</code> chặn xoá. Nó bỏ qua: thay thế (replacement), phụ thuộc, provider, refresh. Tên vật lý được thêm đuôi ngẫu nhiên, giống <strong>auto-naming</strong> (tự đặt tên) của Pulumi. Lưu <code>mini-pulumi.ts</code> và tệp <code>package.json</code> có nội dung <code>{ "type": "module" }</code>:</p>
<pre><code class="language-typescript">import { randomBytes } from 'node:crypto';
import { storagePlan } from './plan.ts';

type Opts = { aliases?: string[]; protect?: boolean };
type Saved = { physicalName: string; inputs: string; protect: boolean };
type State = Record&lt;string, Saved&gt;;
type Register = (name: string, inputs: object, opts?: Opts) =&gt; void;

const urn = (name: string) =&gt; &#96;urn:pulumi:prod::labflow::aws:s3/bucket:Bucket::&#36;{name}&#96;;

function up(title: string, state: State, program: (register: Register) =&gt; void): State {
  console.log(&#96;&#92;n# &#36;{title}&#96;);
  const next: State = {};
  const matched = new Set&lt;string&gt;();

  program((name, inputs, opts = {}) =&gt; {
    const oldKey = [name, ...(opts.aliases ?? [])].map(urn).find((key) =&gt; key in state);
    const old = oldKey ? state[oldKey] : undefined;
    if (oldKey) matched.add(oldKey);
    const text = JSON.stringify(inputs);
    const physicalName = old?.physicalName ?? &#96;&#36;{name}-&#36;{randomBytes(4).toString('hex').slice(0, 7)}&#96;;
    next[urn(name)] = { physicalName, inputs: text, protect: opts.protect ?? false };
    const op = !old ? '+ create' : old.inputs === text ? '  same  ' : '~ update';
    console.log(&#96;&#36;{op}  &#36;{name.padEnd(8)} -&gt; &#36;{physicalName}&#96;);
  });

  for (const [key, saved] of Object.entries(state)) {
    if (matched.has(key)) continue;
    if (saved.protect) {
      console.log(&#96;! refused: &#36;{saved.physicalName} is protected, nothing is changed&#96;);
      return state;
    }
    console.log(&#96;- delete  &#36;{saved.physicalName}&#96;);
  }
  return next;
}

type Change = { rename?: Record&lt;string, string&gt;; alias?: boolean; skip?: string; tmpDays?: number };

const program = (change: Change = {}) =&gt; (register: Register) =&gt; {
  for (const spec of storagePlan('prod')) {
    if (spec.name === change.skip) continue;
    const name = change.rename?.[spec.name] ?? spec.name;
    const days = spec.name === 'tmp' ? (change.tmpDays ?? spec.expireDays) : spec.expireDays;
    register(name, { versioned: spec.versioned, expireDays: days }, {
      aliases: change.alias &amp;&amp; name !== spec.name ? [spec.name] : [],
      protect: spec.name === 'uploads',
    });
  }
};

console.log('MÔ PHỎNG (không phải Pulumi thật) — quy tắc theo pulumi.com/docs: names, aliases, protect');
let state = up('first up', {}, program());
state = up('tmp now expires after 3 days', state, program({ tmpDays: 3 }));
up('preview: rename tmp -&gt; scratch', state, program({ tmpDays: 3, rename: { tmp: 'scratch' } }));
state = up('rename tmp -&gt; scratch, with an alias', state, program({ tmpDays: 3, rename: { tmp: 'scratch' }, alias: true }));
up('someone removes uploads from the code', state, program({ tmpDays: 3, rename: { tmp: 'scratch' }, alias: true, skip: 'uploads' }));</code></pre>
<pre><code class="language-bash">node mini-pulumi.ts</code></pre>
<div class="out">MÔ PHỎNG (không phải Pulumi thật) — quy tắc theo pulumi.com/docs: names, aliases, protect

# first up
+ create  uploads  -&gt; uploads-6be6bb9
+ create  reports  -&gt; reports-fd2c475
+ create  tmp      -&gt; tmp-1234978

# tmp now expires after 3 days
  same    uploads  -&gt; uploads-6be6bb9
  same    reports  -&gt; reports-fd2c475
~ update  tmp      -&gt; tmp-1234978

# preview: rename tmp -&gt; scratch
  same    uploads  -&gt; uploads-6be6bb9
  same    reports  -&gt; reports-fd2c475
+ create  scratch  -&gt; scratch-bd17c4c
- delete  tmp-1234978

# rename tmp -&gt; scratch, with an alias
  same    uploads  -&gt; uploads-6be6bb9
  same    reports  -&gt; reports-fd2c475
  same    scratch  -&gt; tmp-1234978

# someone removes uploads from the code
  same    reports  -&gt; reports-fd2c475
  same    scratch  -&gt; tmp-1234978
! refused: uploads-6be6bb9 is protected, nothing is changed</div>
<p>Đuôi ngẫu nhiên trên máy bạn sẽ khác. Đọc khối thứ ba: đổi tên <code>tmp</code> thành <code>scratch</code> là <em>tạo mới và xoá cũ</em>. Khối thứ tư có alias: tên trong code đổi, bucket thật giữ nguyên. Khối cuối: <code>protect</code> chặn. Ở Pulumi thật, alias viết là <code>{ aliases: [{ name: 'tmp' }] }</code>, và các tài nguyên đi kèm có tên ghép từ <code>spec.name</code> (<code>tmp-expiry</code> thành <code>scratch-expiry</code>) cũng đổi tên, nên mỗi cái cần alias riêng, ví dụ <code>{ aliases: [{ name: 'tmp-expiry' }] }</code>.</p>

<p><strong>CDK.</strong> Bản tí hon thứ hai sinh template giống CloudFormation. Nó giữ ý "logical ID = đường dẫn + mã băm"; cách tính mã băm ở đây <em>không phải</em> thuật toán thật của CDK, nên ID sẽ không trùng với <code>cdk synth</code>. Lưu <code>synth.ts</code> và <code>mini-cdk.ts</code>:</p>
<pre><code class="language-typescript">import { createHash } from 'node:crypto';
import { storagePlan } from './plan.ts';

export type CfnResource = {
  Type: string;
  Properties: Record&lt;string, unknown&gt;;
  DeletionPolicy: 'Retain' | 'Delete';
  UpdateReplacePolicy: 'Retain' | 'Delete';
};

export const logicalId = (path: string[]) =&gt;
  path.join('') + createHash('sha256').update(path.join('/')).digest('hex').slice(0, 8).toUpperCase();

export function synth(env: string, pathOf = (name: string) =&gt; [name]) {
  const Resources: Record&lt;string, CfnResource&gt; = {};
  for (const spec of storagePlan(env)) {
    const Properties: Record&lt;string, unknown&gt; = {};
    if (spec.versioned) Properties.VersioningConfiguration = { Status: 'Enabled' };
    if (spec.expireDays &gt; 0) {
      Properties.LifecycleConfiguration = {
        Rules: [{ ExpirationInDays: spec.expireDays, Status: 'Enabled' }],
      };
    }
    const policy = env === 'prod' ? 'Retain' : 'Delete';
    Resources[logicalId(pathOf(spec.name))] = {
      Type: 'AWS::S3::Bucket',
      Properties,
      DeletionPolicy: policy,
      UpdateReplacePolicy: policy,
    };
  }
  return { Resources };
}</code></pre>
<pre><code class="language-typescript">import { synth } from './synth.ts';

console.log('MÔ PHỎNG (không phải CDK thật) — ý theo docs.aws.amazon.com/cdk/v2/guide/identifiers.html');

const before = synth('dev');
const first = Object.entries(before.Resources)[2];
console.log(JSON.stringify({ [first[0]]: first[1] }, null, 2));

const after = synth('dev', (name) =&gt; (name === 'tmp' ? ['Scratch', name] : [name]));

console.log('&#92;n# diff: tmp moved inside a new construct called Scratch');
for (const [id, res] of Object.entries(before.Resources)) {
  if (!(id in after.Resources)) console.log(&#96;[-] &#36;{id}  (DeletionPolicy: &#36;{res.DeletionPolicy})&#96;);
}
for (const id of Object.keys(after.Resources)) {
  if (!(id in before.Resources)) console.log(&#96;[+] &#36;{id}&#96;);
}</code></pre>
<pre><code class="language-bash">node mini-cdk.ts</code></pre>
<div class="out">MÔ PHỎNG (không phải CDK thật) — ý theo docs.aws.amazon.com/cdk/v2/guide/identifiers.html
{
  "tmpCF10D3EB": {
    "Type": "AWS::S3::Bucket",
    "Properties": {
      "LifecycleConfiguration": {
        "Rules": [
          {
            "ExpirationInDays": 7,
            "Status": "Enabled"
          }
        ]
      }
    },
    "DeletionPolicy": "Delete",
    "UpdateReplacePolicy": "Delete"
  }
}

# diff: tmp moved inside a new construct called Scratch
[-] tmpCF10D3EB  (DeletionPolicy: Delete)
[+] Scratchtmp37167EA5</div>
<p>Bạn không đổi tên bucket, chỉ <em>bọc nó vào một construct mới</em> cho gọn code. ID vẫn đổi, nên CloudFormation thấy: bỏ một tài nguyên, thêm một tài nguyên. Ở dev (<code>Delete</code>) bucket cũ bị xoá nếu rỗng. Ở prod (<code>Retain</code>) nó ở lại mồ côi, còn ứng dụng chuyển sang bucket mới <em>trống</em>. Trước khi deploy, đọc <code>cdk diff</code> và tìm các dòng xoá hoặc thay thế.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "refactor code thôi, hạ tầng không đổi".</strong> Với IaC viết bằng ngôn ngữ lập trình, đổi tên biến thì vô hại, nhưng đổi <em>tên tài nguyên, ID construct, hay vị trí construct</em> thì không. IDE đổi tên hàng loạt rất dễ chạm vào chuỗi đó. Cách tránh: PR refactor phải kèm preview/diff cho thấy không có xoá, không có thay thế.</p></div>
<p>CloudFormation còn một kiểu thay thế khác: đổi thuộc tính mà tài liệu ghi <em>Update requires: Replacement</em>, ví dụ <code>BucketName</code>. Chính sách <code>UpdateReplacePolicy</code> quyết định bản cũ được giữ hay xoá trong lúc thay.</p>

<h3>Test bằng ngôn ngữ quen, và test yếu trông ra sao</h3>
<p>Hạ tầng là dữ liệu do code sinh ra, nên test được bằng <code>node:test</code>. Lưu <code>storage.test.ts</code> trong thư mục lab. Dòng <code>damaged[1] = ...</code> cố ý giả lập một lỗi: một bucket prod bị đặt <code>Delete</code>.</p>
<pre><code class="language-typescript">import test from 'node:test';
import assert from 'node:assert/strict';
import { storagePlan } from './plan.ts';
import { synth } from './synth.ts';

test('uploads are never expired', () =&gt; {
  const uploads = storagePlan('prod').find((b) =&gt; b.name === 'uploads');
  assert.equal(uploads?.expireDays, 0);
});

const damaged = Object.values(synth('prod').Resources);
damaged[1] = { ...damaged[1], DeletionPolicy: 'Delete' };

test('weak: SOME prod bucket is retained', () =&gt; {
  assert.ok(damaged.some((r) =&gt; r.DeletionPolicy === 'Retain'));
});

test('strong: EVERY prod bucket is retained', () =&gt; {
  assert.deepEqual(damaged.map((r) =&gt; r.DeletionPolicy), ['Retain', 'Retain', 'Retain']);
});</code></pre>
<pre><code class="language-bash">node --test storage.test.ts</code></pre>
<p>Một lần chạy trên máy soạn (Node 26.8.1), đã cắt bớt:</p>
<div class="out">✔ uploads are never expired (0.435875ms)
✔ weak: SOME prod bucket is retained (0.091458ms)
✖ strong: EVERY prod bucket is retained (1.032375ms)
ℹ tests 3
ℹ suites 0
ℹ pass 2
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 106.653959
…
  + actual - expected
  
    [
      'Retain',
  +   'Delete',
      'Retain',
  -   'Retain'
    ]</div>
<p>Test "weak" <em>xanh dù hạ tầng đã hỏng</em>: nó chỉ hỏi "có cái nào được giữ không". Test "strong" hỏi "<em>mọi</em> cái" nên bắt được. Thư viện thật cũng vậy: <code>hasResourceProperties</code> của CDK đạt khi <em>có</em> tài nguyên khớp (và theo tài liệu, mặc định chỉ so một phần thuộc tính); muốn kiểm <em>tất cả</em>, hãy lấy danh sách bằng <code>findResources</code> rồi duyệt. Bản CDK thật, lưu cạnh <code>storage-stack.ts</code>:</p>
<pre><code class="language-typescript">import test from 'node:test';
import assert from 'node:assert/strict';
import { App } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { StorageStack } from './storage-stack';

test('prod keeps every bucket', () =&gt; {
  const template = Template.fromStack(new StorageStack(new App(), 'Test', 'prod'));

  template.resourceCountIs('AWS::S3::Bucket', 3);
  const buckets = Object.values(template.findResources('AWS::S3::Bucket'));
  assert.ok(buckets.every((b) =&gt; b.DeletionPolicy === 'Retain'));
});</code></pre>
<p>Còn Pulumi cho test không cần cloud bằng <strong>mock</strong> (đồ giả thế chỗ): <code>setMocks</code> trả lời thay provider. Chương trình phải được nạp <em>sau</em> khi đặt mock; lưu tệp test này cạnh <code>index.ts</code>.</p>
<pre><code class="language-typescript">import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import * as pulumi from '@pulumi/pulumi';

pulumi.runtime.setMocks(
  {
    newResource: (args) =&gt; ({ id: &#96;&#36;{args.name}-id&#96;, state: args.inputs }),
    call: (args) =&gt; args.inputs,
  },
  'labflow',
  'prod',
  false,
);

let infra: typeof import('./index');
before(() =&gt; {
  infra = require('./index');
});

test('every bucket is tagged with its stack', (t, done) =&gt; {
  pulumi.all(infra.buckets.map((b) =&gt; b.tags)).apply((tags) =&gt; {
    assert.deepEqual(tags.map((x) =&gt; x?.env), ['prod', 'prod', 'prod']);
    done();
  });
});</code></pre>
<p>(Cả hai test đã đạt trong dự án tạm có gói Pulumi và CDK, chạy bằng <code>npx tsx --test</code>, không cần cloud. Bản Pulumi dùng <code>require</code> vì template <code>aws-typescript</code> là CommonJS. Bộ chạy test riêng của dự án có thể cần cấu hình khác.) Test kiểu này kiểm <em>ý định trong code</em>. Nó không biết cloud thật đang ra sao. Terraform cũng có test riêng, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">bài 10.2</a> sẽ học.</p>

<h3>Ai giữ sổ: state của Pulumi, stack của CloudFormation</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Terraform / OpenTofu</span><span class="lz-v">Tệp state. Bạn chọn chỗ cất, khoá, mã hoá, phân quyền.</span></div>
<div class="lz-layer"><span class="lz-k">Pulumi</span><span class="lz-v">Checkpoint (bản chụp state) trong backend (nơi cất): mặc định Pulumi Cloud, hoặc tự cất.</span></div>
<div class="lz-layer"><span class="lz-k">CDK / CloudFormation</span><span class="lz-v">Không có tệp state cho bạn giữ. AWS giữ trạng thái từng stack.</span></div>
</div>
<p><strong>Pulumi.</strong> Backend tự quản (DIY) gồm AWS S3, Azure Blob, Google Cloud Storage, máy chủ tương thích S3, PostgreSQL, hoặc thư mục máy bạn. Theo tài liệu, backend DIY mặc định có khoá kiểu tệp để hai người không ghi cùng lúc. Giá trị khai là secret được mã hoá trong state; khoá mã hoá do Pulumi Cloud giữ (mặc định), passphrase (câu mật khẩu), hoặc dịch vụ khoá như AWS KMS. ID vật lý của tài nguyên thì luôn ở dạng rõ. Và engine <em>không tự</em> đọc lại cloud: muốn đối chiếu thực tế, chạy <code>pulumi refresh</code> hoặc thêm cờ <code>--refresh</code>.</p>
<p><strong>Thử trên máy và tài khoản thử của bạn.</strong> Cần có sẵn credentials AWS (<code>aws configure</code> hoặc <code>aws sso login</code>) và Pulumi CLI cài theo trang chính thức. Thứ tự rất quan trọng: <em>đăng nhập backend trước</em>, rồi mới tạo dự án. <code>pulumi new</code> tự tạo stack nên không chạy thêm <code>pulumi stack init dev</code>; còn nếu không đăng nhập local trước, state có thể nằm trên Pulumi Cloud.</p>
<pre><code class="language-bash">pulumi login --local
mkdir -p ~/iac-lab/labflow-pulumi &amp;&amp; cd ~/iac-lab/labflow-pulumi
pulumi new aws-typescript --stack dev
pulumi config set aws:region ap-southeast-1</code></pre>
<p>Chạy <code>pulumi new</code> trong thư mục trống. Nếu được hỏi region, nhập <code>ap-southeast-1</code>; lệnh cuối đặt lại cho chắc. <code>index.ts</code> của template chỉ tạo một bucket mẫu: <strong>thay toàn bộ nội dung</strong> bằng <code>index.ts</code> của bài và thêm <code>plan.ts</code> bên cạnh. Bỏ bước này thì bạn deploy bucket mẫu chứ không phải hạ tầng của bài. Sau đó:</p>
<pre><code class="language-bash">pulumi preview
pulumi up
pulumi destroy</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Pulumi) — trên máy bạn, cần thấy:</strong> <code>login --local</code> cất state dưới <code>~/.pulumi</code>; khi <code>pulumi new</code> tạo stack, backend tự quản dùng passphrase để mã hoá secret (đừng làm mất); <code>preview</code> liệt kê thay đổi mà chưa làm gì; <code>up</code> hỏi xác nhận trước khi làm. Đạt khi: sau <code>destroy</code>, console AWS không còn bucket thử. AWS có thể tính phí cho tài nguyên thật.</p></div>
<p><strong>CDK.</strong> Trước lần deploy đầu vào một tài khoản và region, thường phải <strong>bootstrap</strong> (dựng đồ nghề): một stack tên <code>CDKToolkit</code> gồm bucket S3 chứa tệp kèm theo, kho ảnh ECR và các IAM role (vai trò quyền).</p>
<p>Các lệnh <code>cdk</code> chỉ chạy được trong một dự án CDK (thư mục có <code>cdk.json</code>). Ở thư mục trống, <code>synth</code>, <code>diff</code> và <code>deploy</code> đều lỗi. Tạo dự án trước:</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/labflow-cdk &amp;&amp; cd ~/iac-lab/labflow-cdk
npx aws-cdk@latest init app --language typescript</code></pre>
<p>Sau đó: (1) đặt <code>storage-stack.ts</code> và <code>plan.ts</code> vào <code>lib/</code>; (2) thay nội dung <code>bin/labflow-cdk.ts</code> bằng tệp có vòng <code>new App()</code> ở trên, tệp này import <code>StorageStack</code>; (3) cấu hình credentials AWS và region của tài khoản thử. Xong mới chạy:</p>
<pre><code class="language-bash">npx cdk bootstrap
npx cdk synth LabFlowStorage-dev
npx cdk diff LabFlowStorage-dev
npx cdk deploy LabFlowStorage-dev
npx cdk destroy LabFlowStorage-dev</code></pre>
<div class="callout warn"><p><strong>Khi soạn chỉ chạy <code>synth</code> (CDK CLI 2.1149.0, dự án tạm); <code>bootstrap</code>, <code>diff</code>, <code>deploy</code>, <code>destroy</code> chưa chạy. Trên máy bạn, cần thấy:</strong> <code>synth</code> in template YAML mà bạn đọc được; <code>diff</code> cho biết tài nguyên nào được thêm, xoá, thay thế; <code>deploy</code> tạo stack, xem được trong console CloudFormation. Đạt khi: bạn chỉ ra được 3 tài nguyên <code>AWS::S3::Bucket</code> trong template. Stack <code>CDKToolkit</code> không bị xoá theo <code>destroy</code> của ứng dụng.</p></div>
<p>CloudFormation tự <strong>rollback</strong> (hoàn tác) khi cập nhật lỗi. Nếu hoàn tác cũng lỗi, stack kẹt ở <code>UPDATE_ROLLBACK_FAILED</code>, không cập nhật tiếp được cho tới khi chạy "continue update rollback" (<code>aws cloudformation continue-update-rollback</code>). Một template cũng có trần 500 tài nguyên, nên hệ thống lớn phải tách stack. Một vòng lặp trong CDK chạm trần đó nhanh hơn bạn tưởng.</p>

<h3>Cloudflare và cuongthai.com</h3>
<p>Hạ tầng của cuongthai.com là Cloudflare (DNS, R2) cộng một VPS. CDK sinh ra CloudFormation nên là công cụ cho AWS, không hợp việc này. Pulumi thì có provider Cloudflare:</p>
<pre><code class="language-typescript">import * as pulumi from '@pulumi/pulumi';
import * as cloudflare from '@pulumi/cloudflare';

const config = new pulumi.Config();
const env = pulumi.getStack();

new cloudflare.R2Bucket('uploads', {
  accountId: config.require('accountId'),
  name: &#96;labflow-&#36;{env}-uploads&#96;,
  location: 'apac',
}, { protect: true });

new cloudflare.DnsRecord('lab', {
  zoneId: config.require('zoneId'),
  name: 'lab.example.com',
  type: 'A',
  content: '192.0.2.10',
  ttl: 1,
  proxied: true,
});</code></pre>
<p>(Không chạy trong bài: cần Pulumi, gói <code>@pulumi/cloudflare</code>, token Cloudflare. Địa chỉ <code>192.0.2.10</code> là địa chỉ dành cho tài liệu.) Nếu thử, dùng token phạm vi hẹp trên zone thử của bạn, đặt qua biến môi trường <code>CLOUDFLARE_API_TOKEN</code>, không viết vào code.</p>
<p>Hiện nay việc triển khai chạy bằng script <code>deploy-nha.sh</code>, DNS và bucket dựng tay. Với một VPS, một người, vài bản ghi, cách đó vẫn đủ. Đáng chuyển sang IaC khi cần dựng lại hoặc nhân môi trường. Ngày 10/10/2026, chạy test ở máy cá nhân bằng khoá R2 thật đã làm rác test nằm trên bucket production. IaC giúp tạo bucket riêng cho từng môi trường một cách rẻ công; nó <em>không</em> ngăn được code cầm nhầm khoá production. Chặn việc đó cần khoá riêng cho từng môi trường và hộp cát khi test.</p>

<h3>Khi nào chọn Pulumi hay CDK thay Terraform</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dự án đã dùng gì?</div><div class="lz-nsub">Dùng đúng cái đó. Đổi công cụ là một dự án riêng.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ AWS, đội viết TypeScript hoặc Java?</div><div class="lz-nsub">CDK đáng cân nhắc: AWS giữ trạng thái, L2 bớt viết.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nhiều nhà cung cấp, logic phức tạp, đội là lập trình viên?</div><div class="lz-nsub">Pulumi: ngôn ngữ thật, nhiều provider, test bằng công cụ quen.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đội lẫn vận hành và dev, khách muốn thứ phổ thông?</div><div class="lz-nsub">Terraform/OpenTofu: HCL ít đường làm bậy, người mới đọc được.</div></div></div>
</div>
<p>Đây là gợi ý, không phải luật. Khoá này đi tiếp bằng Terraform. Điều bạn học (state, plan, định danh, môi trường) dùng được cho cả ba. Muốn chuyển tài nguyên có sẵn vào quản lý: Pulumi có <code>pulumi import</code> (mặc định đặt <code>protect</code> cho thứ vừa nhập), CDK có <code>cdk import</code>.</p>

<h3>Nếu… thì sao, và góc kẻ xấu</h3>
<p><strong>Nếu</strong> hôm nay có người sửa lifecycle bằng tay trên console? Đó là drift (thực tế lệch code). Mỗi công cụ phát hiện một kiểu: <code>terraform plan</code> mặc định đọc lại thực tế, Pulumi cần <code>--refresh</code>, CloudFormation có tính năng dò drift riêng; xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>.</p>
<p><strong>Nếu</strong> chương trình sinh tài nguyên theo thứ đổi liên tục (giờ hiện tại, số ngẫu nhiên, kết quả gọi API) thì mỗi lần preview ra một kế hoạch khác. Giữ chương trình hạ tầng <em>tất định</em> (cùng đầu vào, cùng kết quả).</p>
<p><strong>Góc kẻ xấu:</strong> <code>pulumi preview</code> và <code>cdk synth</code> <em>chạy chương trình của bạn cùng mọi gói npm nó nhập</em>, trên máy đang có quyền cloud. Một gói độc có cùng quyền đó. Chuyện mã trong CI bị chèn để làm lộ bí mật đã xảy ra thật (tj-actions/changed-files, CVE-2025-30066, 03/2025; <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">Cloud AWS 1.6</a> có bài học về quyền cho CI). Cách phòng: commit tệp khoá phiên bản (<code>package-lock.json</code>), cài bằng <code>npm ci</code>, cấp quyền tạm và hẹp, không chạy preview có bí mật cho PR của người lạ.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu OJT, bạn nhận lại repo người khác viết. Nhận mặt công cụ trước:</p>
<table><thead><tr><th>Thấy tệp</th><th>Công cụ</th><th>Lệnh xem trước (khi được cấp quyền)</th></tr></thead><tbody>
<tr><td><code>*.tf</code></td><td>Terraform/OpenTofu</td><td><code>terraform plan</code> / <code>tofu plan</code></td></tr>
<tr><td><code>Pulumi.yaml</code>, <code>Pulumi.dev.yaml</code></td><td>Pulumi (tệp sau là cấu hình của stack dev)</td><td><code>pulumi preview</code></td></tr>
<tr><td><code>cdk.json</code>, <code>cdk.out/</code></td><td>CDK</td><td><code>cdk diff</code></td></tr>
</tbody></table>
<ul>
<li>Mọi thay đổi đi qua PR, đính kèm preview/diff để người review đọc <em>danh sách tài nguyên</em> chứ không chỉ diff code (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">bài 1.4</a>).</li>
<li>Apply từ CI có người duyệt, không từ laptop. Không sửa tay trên console.</li>
<li>Tách state/stack theo môi trường; quyền đọc state hẹp; bật chặn xoá cho dữ liệu.</li>
<li>Ghim phiên bản công cụ, provider, thư viện; có runbook (sổ tay xử lý) cho stack kẹt hay khoá state kẹt.</li>
<li>Kiểm drift định kỳ và quét cấu hình trong pipeline (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">bài 10.3</a> sẽ học).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Pulumi khác Terraform ở đâu?"</strong> Trả lời mẫu: Pulumi viết bằng ngôn ngữ lập trình, Terraform viết bằng HCL; cả hai khai báo trạng thái mong muốn, có state và xem trước. <em>Hỏi tiếp:</em> "Viết bằng TypeScript thì có còn khai báo không?" Có: chương trình mô tả tài nguyên muốn có, engine mới quyết định làm gì. <em>Lỗi hay gặp:</em> nói "Pulumi là viết script gọi API".</p>
<p><strong>2 (intern/fresher). "CDK và CloudFormation liên quan thế nào?"</strong> Trả lời mẫu: CDK synth ra template CloudFormation, CloudFormation mới triển khai và giữ trạng thái stack. <em>Hỏi tiếp:</em> "Vì sao phải biết CloudFormation khi đã dùng CDK?" Vì lỗi triển khai, rollback và quy tắc thay thế đều xảy ra ở tầng đó. <em>Lỗi hay gặp:</em> nói "CDK gọi thẳng API của S3".</p>
<p><strong>3 (1–2 năm). "Đổi tên một resource trong code thì chuyện gì xảy ra?"</strong> Trả lời mẫu: định danh đổi, công cụ có thể xoá cũ tạo mới; dùng <code>moved</code> (Terraform), <code>aliases</code> (Pulumi), giữ logical ID (CDK), và đọc preview. <em>Hỏi tiếp:</em> "Với cơ sở dữ liệu thì sao?" Thêm chặn xoá, sao lưu đã thử phục hồi, và không merge khi plan còn dòng thay thế. <em>Lỗi hay gặp:</em> "đổi tên thôi nên không sao".</p>
<p><strong>4 (3+ năm). "Bạn test hạ tầng viết bằng code ra sao?"</strong> Trả lời mẫu: unit test với mock hoặc assertion trên template cho quy tắc bắt buộc; policy trên plan; triển khai thử vào môi trường tạm rồi xoá. <em>Hỏi tiếp:</em> "Vì sao unit test chưa đủ?" Vì nó không biết quyền, hạn mức, tên trùng, hay drift ngoài thực tế. <em>Lỗi hay gặp:</em> chỉ đếm số tài nguyên.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>~/iac-lab/pulumi-cdk/</code>, lưu <code>package.json</code>, <code>main.tf</code>, <code>plan.ts</code>; chạy <code>terraform init</code> và <code>apply -auto-approve</code>.</li>
<li>Đổi nhãn <code>"bucket"</code> thành <code>"storage"</code>, chạy <code>plan</code>; thêm <code>moved.tf</code>, chạy <code>plan</code> lại. Ghi một câu giải thích hai dòng tổng kết khác nhau.</li>
<li>Chạy <code>node mini-pulumi.ts</code>. Sau đó ở dòng của kịch bản "with an alias" đổi <code>alias: true</code> thành <code>alias: false</code> và chạy lại.</li>
<li>Lưu <code>synth.ts</code>, <code>storage.test.ts</code>; chạy test (thấy 1 test đỏ). Xoá dòng <code>damaged[1] = ...</code> rồi chạy lại.</li>
<li>Viết 3 dòng cho LabFlow: bạn chọn công cụ nào, state nằm đâu, tài nguyên nào phải chặn xoá.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in <code>Plan: 3 to add, 0 to change, 3 to destroy.</code> rồi <code>Plan: 0 to add, 0 to change, 0 to destroy.</code>; bước 3 khối "with an alias" đổi thành một dòng <code>+ create  scratch</code> và một dòng <code>- delete</code>; bước 4 kết thúc với <code>pass 3</code>, <code>fail 0</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Synth (tổng hợp template)</span><span class="v">Chạy chương trình CDK để sinh template CloudFormation.</span></div>
<div class="kv"><span class="k">Construct (khối dựng)</span><span class="v">Đơn vị ghép trong CDK, xếp thành cây.</span></div>
<div class="kv"><span class="k">URN (tên định danh đầy đủ)</span><span class="v">Cách Pulumi nhận ra một tài nguyên trong state.</span></div>
<div class="kv"><span class="k">Logical ID (mã logic)</span><span class="v">Tên của tài nguyên trong template CloudFormation.</span></div>
<div class="kv"><span class="k">Output / Token (giá trị chưa biết)</span><span class="v">Chỗ giữ cho giá trị chỉ có sau khi tạo tài nguyên.</span></div>
<div class="kv"><span class="k">Backend (nơi cất state)</span><span class="v">Dịch vụ hoặc thư mục giữ checkpoint của Pulumi, hay tệp state của Terraform.</span></div>
<div class="kv"><span class="k">Mock (đồ giả để test)</span><span class="v">Thế chỗ cloud thật khi chạy unit test.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Pulumi chạy chương trình rồi tự so với state của nó; CDK sinh template để CloudFormation triển khai.</li>
<li>Ngôn ngữ thật cho vòng lặp, hàm, test quen thuộc, nhưng vẫn phải đọc preview/diff.</li>
<li>Giá trị chưa biết (Output, Token) không phải chuỗi thường.</li>
<li>Đổi tên hay dời tài nguyên trong code có thể thành xoá và tạo mới: dùng <code>moved</code>, <code>aliases</code>, hoặc giữ logical ID.</li>
<li>Test phải hỏi "mọi tài nguyên" khi quy tắc là bắt buộc.</li>
<li>Chọn công cụ theo dự án, đội và nhà cung cấp; với một VPS và một người, script rõ ràng vẫn có thể đủ.</li>
</ul>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/how-pulumi-works/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">How Pulumi works</span><span class="lc-sub">Chương trình, engine và provider phối hợp ra sao.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/state-and-backends/" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Pulumi state and backends</span><span class="lc-sub">Các nơi cất state của Pulumi.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/operations/stack-management/using-a-diy-backend/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Pulumi DIY backend</span><span class="lc-sub">Tự cất state: lệnh login, khoá state.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/resources/names/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Pulumi resource names</span><span class="lc-sub">Tên logic, tên vật lý, URN và tự đặt tên.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/resources/options/aliases/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Pulumi aliases</span><span class="lc-sub">Đổi tên mà không thay tài nguyên.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/inputs-outputs/" target="_blank" rel="noopener">
  <span class="lc-ico">🎟️</span>
  <span class="lc-body"><span class="lc-title">Pulumi inputs and outputs</span><span class="lc-sub">Vì sao Output không phải chuỗi thường.</span></span>
</a>
<a class="link-card" href="https://www.pulumi.com/docs/iac/concepts/testing/unit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Pulumi unit testing</span><span class="lc-sub">setMocks và test không cần cloud.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/constructs.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">CDK constructs</span><span class="lc-sub">Ba tầng L1, L2, L3.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/identifiers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">CDK identifiers</span><span class="lc-sub">Logical ID sinh từ đâu và vì sao đừng đổi.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/tokens.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪙</span>
  <span class="lc-body"><span class="lc-title">CDK tokens</span><span class="lc-sub">Giá trị chỉ biết lúc triển khai.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/testing.html" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">CDK testing</span><span class="lc-sub">Kiểm template bằng module assertions.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/cdk/v2/guide/bootstrapping.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">CDK bootstrapping</span><span class="lc-sub">Stack CDKToolkit gồm những gì.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-update-behaviors.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">CloudFormation update behaviors</span><span class="lc-sub">Khi nào sửa tại chỗ, khi nào thay thế.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-continueupdaterollback.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏪</span>
  <span class="lc-body"><span class="lc-title">Continue update rollback</span><span class="lc-sub">Gỡ stack kẹt ở UPDATE_ROLLBACK_FAILED.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3</span><span class="lc-sub">Cảnh báo chính thức về tj-actions/changed-files.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — 🧪 Lab 1: one owner per thing + project milestone 1|||1.6 — 🧪 Lab 1: mỗi thứ một chủ + 🛠 Mốc dự án 1",
      slug: "iac-1-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Viết script hội tụ, vẽ bản đồ cấp phát/cấu hình cho máy soát, đưa bốn thay đổi qua cổng kiểm plan Terraform, rồi làm Mốc 1 cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.6 · Chapter 1 lab + Project milestone 1</span>
<h2>Everything on a server needs exactly one owner, and every change of owner needs a plan you read</h2>
<p class="lead">In the previous lab you listed what is on the machine. This lab answers the next question: <em>who</em> looks after each thing, and what happens when you change it. You write a converging script, build a provisioning and configuration map that a program can check, then push four changes through Terraform as four pull requests.</p>

<h3>Context: "draw me who does what"</h3>
<p>This is an invented situation that continues <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-2-lab">lab 0.2</a>. The badminton-court booking server has been inventoried. Your mentor says: "We will move it into code. Before writing anything, split it for me: what Terraform creates, what Ansible adjusts, what stays manual. Then open a few practice PRs so we can look."</p>
<p>Everyday picture: renovating a house with several tradespeople. If the electrician and the painter both think a wall is theirs, one breaks what the other finished. If nobody owns the water pipe, it leaks until the floor floods. A work sheet saying <em>one responsible person per job</em> is the map you are about to write.</p>
<table><thead><tr><th>Learned</th><th>Used again in this lab</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">1.1 — Declarative, imperative</a></td><td>Desired state, idempotent (running again changes nothing more), convergence, drift</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">1.2 — Provisioning, configuration, images</a></td><td>One tool per layer, one owner per thing, handoffs, <code>~</code> versus <code>-/+</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">1.3 — The tool landscape</a></td><td>Choose by the job, use as few tools as possible, write down why</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">1.4 — Git workflow and plan review</a></td><td>A PR carries its plan, read every delete, apply the reviewed plan file</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-pulumi-cdk">1.5 — Pulumi and CDK</a></td><td>A rename in code can become delete and create; tests must ask about "every item"</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Part A</span><span class="lz-t">Converging script</span><span class="lz-d">Turn a list of steps into a description of results, with a preview mode.</span></div>
<div class="lz-step"><span class="lz-k">Part B</span><span class="lz-t">One-owner map</span><span class="lz-d">14 items, each with one layer, one owner, one "result that must hold".</span></div>
<div class="lz-step"><span class="lz-k">Part C</span><span class="lz-t">Four PRs</span><span class="lz-d">Update in place, replace the machine, rename, hand over ownership.</span></div>
<div class="lz-step"><span class="lz-k">Milestone 1</span><span class="lz-t">Your own topic</span><span class="lz-d">A real map plus a one-page tool decision.</span></div>
</div>

<h3>Task and requirements</h3>
<ol>
<li>Write <code>hoi-tu.sh plan|apply</code> to replace an imperative script. Run <code>apply</code> twice: the second run makes 0 changes. Edit one value by hand: <code>plan</code> points at exactly that one place.</li>
<li>Fix the draft map into <code>ban-do.yml</code> and write <code>kiem-ban-do.mjs</code> that catches all six kinds of mistakes: an item from the inventory is missing; an item is not in the inventory; not exactly one owner; the owner does not fit the layer; owner is a human or an outside party without a reason; the "desired result" is written as a step. With no errors, print the handoffs and the build order.</li>
<li>Make <code>ban-do.test.mjs</code> pass.</li>
<li><strong>PR 1:</strong> change the description of one DNS record. The plan shows only <code>~</code>.</li>
<li><strong>PR 2:</strong> change the machine image. Write the gate <code>cong-plan.mjs</code> that blocks any delete not approved by name.</li>
<li><strong>PR 3:</strong> rename the resource <code>record</code> to <code>dns</code> without deleting anything.</li>
<li><strong>PR 4:</strong> another team takes over the <code>dns-www</code> record. Remove it from Terraform <em>without</em> deleting the real object.</li>
</ol>
<p>Limits: no cloud account, no real server. <code>terraform_data</code> is a resource built into Terraform that only writes to state; it plays the "machine" and the "DNS records".</p>

<h3>Setup</h3>
<p>You need Node 22 or newer, bash, and the Terraform installed in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>. On Windows use WSL or Git Bash.</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/lab-1/sh ~/iac-lab/lab-1/map ~/iac-lab/lab-1/tf
cd ~/iac-lab/lab-1
npm init -y
npm install js-yaml@4
git init -b main
printf '%s&#92;n' node_modules/ .terraform/ '*.tfstate*' tfplan plan.json may/ &gt; .gitignore</code></pre>
<p>The last line matters: state, the <code>tfplan</code> file and <code>plan.json</code> can hold secrets in readable form, so they are never committed.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine installs no npm packages) — on your machine you should see:</strong> the folder <code>node_modules/js-yaml</code> appears. <strong>Done when:</strong> <code>git status</code> does not list <code>node_modules/</code>.</p></div>

<h3>Starter A: a script that only knows steps</h3>
<p>Save as <code>sh/khoi-dau.sh</code>, then <code>chmod +x khoi-dau.sh</code>. The "server" is a folder <code>may/</code> on your computer.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Imperative starter: a list of steps. Run it twice and see.
set -euo pipefail
echo "client_max_body_size 10m;" &gt;&gt;may/sancau.conf
mkdir may/cron.d
echo "0 2 * * * deploy /opt/sancau/backup.sh" &gt;may/cron.d/pg-backup
rm may/default.conf
echo "done"</code></pre>
<p>In <code>sh/</code>, create an "old machine" with a leftover file, then run the script twice:</p>
<div class="out">$ mkdir -p may &amp;&amp; echo old &gt; may/default.conf
$ ./khoi-dau.sh
done
$ ./khoi-dau.sh
mkdir: may/cron.d: File exists
[exit 1]
$ cat may/sancau.conf
client_max_body_size 10m;
client_max_body_size 10m;</div>
<p>The second run dies at <code>mkdir</code>, but the configuration line has already been appended again. The machine is now in a state nobody planned for (the error wording is from macOS; Linux words it slightly differently). The <code>[exit 1]</code> line is added by the demo runner so you can see the exit code (the number a program returns; 0 means success); the outputs below do the same.</p>
<p><strong>Your job:</strong> write <code>sh/hoi-tu.sh</code> and, inside <code>sh/</code>, run <code>chmod +x hoi-tu.sh</code> (without it, <code>./hoi-tu.sh plan</code> answers <code>Permission denied</code>: a new file has no right to be executed). The script states three things that must hold: <code>may/sancau.conf</code> contains exactly <code>client_max_body_size 10m;</code>; <code>may/cron.d/pg-backup</code> contains exactly one schedule line; <code>may/default.conf</code> does <em>not</em> exist. <code>plan</code> only reports, changes nothing, and exits with code 2 when there is work to do (like <code>terraform plan -detailed-exitcode</code>).</p>

<h3>Starter B: a draft map and a checker that is too weak</h3>
<p>Five words first. <strong>Provision</strong>: create resources. <strong>Bootstrap</strong>: things done once when a new machine first boots, usually with cloud-init. <strong>Configure</strong>: adjust the inside of a machine. <strong>Deploy</strong>: put the application there. <strong>Data</strong>: what code cannot recreate.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">data</span><span class="lz-v">Owner: a script or a human. Needs backups and a restore test; no tool can "recreate" it.</span></div>
<div class="lz-layer"><span class="lz-k">deploy</span><span class="lz-v">Owner: compose or a script. Changes most often.</span></div>
<div class="lz-layer"><span class="lz-k">configure</span><span class="lz-v">Owner: ansible, or a human (with a reason).</span></div>
<div class="lz-layer"><span class="lz-k">bootstrap</span><span class="lz-v">Owner: cloud-init.</span></div>
<div class="lz-layer"><span class="lz-k">provision</span><span class="lz-v">Owner: terraform, or external (outside this repo, with a reason).</span></div>
</div>
<p>There is also an <strong>image</strong> layer (pre-built disk images, owned by packer). The sample server builds no image, so no item belongs there. The "which owner for which layer" table above is a convention of this lab so a program can check it, not a rule of the tools.</p>
<p>The inventory, adapted from Milestone 0 for this lab: some fields are dropped, <code>dns-www</code> and <code>deploy-user</code> are added (14 items; the sheet checked in lab 0.2 had 12), and the items inside the machine now depend on <code>deploy-user</code>. Save as <code>map/kiem-ke.yml</code>:</p>
<pre><code class="language-yaml"># Adapted from Milestone 0 for this lab (fictional badminton-court server): some fields dropped,
# dns-www and deploy-user added, items inside the machine now depend on deploy-user.
items:
  - { id: vm, what: Ubuntu server }
  - { id: dns-api, what: A record api, depends_on: [vm] }
  - { id: dns-www, what: A record www, depends_on: [vm] }
  - { id: deploy-user, what: first login user and SSH key, depends_on: [vm] }
  - { id: ssh-login, what: key-only SSH, depends_on: [deploy-user] }
  - { id: firewall, what: ufw rules, depends_on: [deploy-user] }
  - { id: pkg-nginx, what: nginx package, depends_on: [deploy-user] }
  - { id: pkg-docker, what: docker and compose, depends_on: [deploy-user] }
  - { id: tls-cert, what: TLS certificate and key, depends_on: [deploy-user] }
  - { id: db-password, what: password in .env, depends_on: [deploy-user] }
  - { id: nginx-site, what: reverse proxy file, depends_on: [pkg-nginx, tls-cert] }
  - { id: compose, what: api + postgres + redis, depends_on: [pkg-docker, db-password] }
  - { id: pg-data, what: booking data, restore_tested: never, depends_on: [compose] }
  - { id: backup-cron, what: nightly pg_dump, depends_on: [pg-data] }</code></pre>
<p>The draft map, saved as <code>map/ban-do-nhap.yml</code>. Each item has a <code>layer</code>, an <code>owner</code>, a <code>desired</code> result, and <code>why</code> when needed:</p>
<pre><code class="language-yaml"># First draft of the map. It has six kinds of mistakes.
items:
  - { id: vm, layer: provision, owner: terraform, desired: one Ubuntu server exists }
  - { id: dns-api, layer: provision, owner: terraform, desired: api points to the server }
  - { id: dns-www, layer: provision, owner: terraform, desired: www points to the server }
  - { id: deploy-user, layer: bootstrap, owner: cloud-init, desired: user deploy exists with one SSH key }
  - { id: ssh-login, layer: configure, owner: human, desired: password login is off }
  - { id: pkg-nginx, layer: configure, owner: ansible, desired: run apt install nginx }
  - { id: pkg-docker, layer: configure, owner: ansible, desired: docker and compose are present }
  - { id: tls-cert, layer: configure, owner: ansible, desired: certificate and key are in /etc/ssl/sancau }
  - { id: db-password, layer: configure, owner: human, why: value must not enter Git, desired: .env holds the password }
  - { id: nginx-site, layer: configure, owner: [ansible, script], desired: nginx proxies to the API }
  - { id: compose, layer: deploy, owner: compose, desired: three containers are running }
  - { id: pg-data, layer: data, owner: terraform, desired: booking data survives a rebuild }
  - { id: backup-cron, layer: configure, owner: ansible, desired: a nightly dump job exists }
  - { id: monitoring, layer: configure, owner: ansible, desired: alerts reach the team }</code></pre>
<p>The starter checker, saved as <code>map/kiem-khoi-dau.mjs</code>:</p>
<pre><code class="language-javascript">// Starter checker. It only asks "is there an owner?": far too weak.
import fs from 'node:fs';
import yaml from 'js-yaml';

const file = process.argv[2] ?? 'ban-do.yml';
const { items } = yaml.load(fs.readFileSync(file, 'utf8'));
const missing = items.filter((item) =&gt; !item.owner);
console.log(&#96;&#36;{items.length} items, &#36;{missing.length} without owner&#96;);</code></pre>
<div class="out">$ node kiem-khoi-dau.mjs ban-do-nhap.yml
14 items, 0 without owner</div>
<p>It says "fine" about a map with several mistakes. A checker that only asks "is the box filled in" cannot catch a wrong answer.</p>
<p>Three rules that must hold for <em>every</em> item, saved as <code>map/ban-do.test.mjs</code>:</p>
<pre><code class="language-javascript">// Rules that must hold for EVERY item, not just for one example.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import yaml from 'js-yaml';

const { items } = yaml.load(fs.readFileSync(process.env.MAP ?? 'ban-do.yml', 'utf8'));

test('every item has exactly one owner', () =&gt; {
  const bad = items.filter((i) =&gt; typeof i.owner !== 'string').map((i) =&gt; i.id);
  assert.deepEqual(bad, []);
});

test('no data item belongs to a tool that can delete and recreate it', () =&gt; {
  const bad = items.filter((i) =&gt; i.layer === 'data' &amp;&amp; ['terraform', 'packer'].includes(i.owner));
  assert.deepEqual(bad.map((i) =&gt; i.id), []);
});

test('no id appears twice', () =&gt; {
  assert.equal(new Set(items.map((i) =&gt; i.id)).size, items.length);
});</code></pre>
<p>On the draft, two tests fail (stack traces cut; timings are from one run on the authoring machine):</p>
<div class="out">$ MAP=ban-do-nhap.yml node --test ban-do.test.mjs
✖ every item has exactly one owner (1.322416ms)
✖ no data item belongs to a tool that can delete and recreate it (0.188792ms)
✔ no id appears twice (0.118958ms)
ℹ tests 3
ℹ suites 0
ℹ pass 1
ℹ fail 2
…</div>

<h3>Starter C: Terraform reads that same map</h3>
<p>Save as <code>tf/main.tf</code>. The map is not only for reading: Terraform uses <code>yamldecode</code> (a function that parses YAML) and takes exactly the items with <code>owner: terraform</code>. It reads <code>map/ban-do.yml</code> itself, the file you finish in part B. There is no second copy: <code>path.module</code> is the folder holding <code>main.tf</code> (<code>tf/</code>), so <code>../map/ban-do.yml</code> means "go up one level, then into <code>map/</code>".</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "ubuntu-24.04-v1"
}

locals {
  items = yamldecode(file("&#36;{path.module}/../map/ban-do.yml")).items

  # Only what the map gives to Terraform. "vm" has its own resource below.
  records = {
    for item in local.items : item.id =&gt; item
    if item.owner == "terraform" &amp;&amp; item.id != "vm"
  }
}

# Practice stand-in for a server: a new image means a new machine.
resource "terraform_data" "server" {
  triggers_replace = var.image
  input            = var.image
}

# Practice stand-in for DNS records pointing at that server.
resource "terraform_data" "record" {
  for_each = local.records

  input = {
    desired   = each.value.desired
    server_id = terraform_data.server.id
  }
}

output "not_for_terraform" {
  value = sort([for item in local.items : item.id if item.owner != "terraform"])
}</code></pre>
<p><code>locals</code> are values computed inside the configuration. The <code>for … if</code> expression filters a list. <code>for_each</code> creates one resource per element. <code>triggers_replace</code> means: if this value changes, delete and create again. The output <code>not_for_terraform</code> lists what some other owner must handle: the remaining work.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Source</span><span class="lz-t">map/ban-do.yml</span><span class="lz-d">The single place that records who does what. The checker and Terraform read this same file.</span></div>
<div class="lz-step"><span class="lz-k">Filter</span><span class="lz-t">owner == terraform</span><span class="lz-d">Only Terraform's share reaches <code>for_each</code>.</span></div>
<div class="lz-step"><span class="lz-k">Preview</span><span class="lz-t">plan -out=tfplan</span><span class="lz-d">Compare code with state, save the plan.</span></div>
<div class="lz-step"><span class="lz-k">Gate</span><span class="lz-t">cong-plan.mjs</span><span class="lz-d">Read the plan JSON, block unapproved deletes.</span></div>
<div class="lz-step"><span class="lz-k">Act</span><span class="lz-t">apply tfplan</span><span class="lz-d">Exactly the plan you saw.</span></div>
</div>

<h3>Part A — what you should get</h3>
<p>In <code>sh/</code>, clean <code>may/</code>, recreate the old machine, and run your script (<code>chmod +x hoi-tu.sh</code> first, if you have not). This is the output of the reference solution:</p>
<div class="out">$ rm -rf may &amp;&amp; mkdir -p may &amp;&amp; echo old &gt; may/default.conf
$ ./hoi-tu.sh plan
change  may/sancau.conf
change  may/cron.d/pg-backup
remove  may/default.conf
plan: 3 change(s)
[exit 2]
$ ./hoi-tu.sh apply
change  may/sancau.conf
change  may/cron.d/pg-backup
remove  may/default.conf
apply: 3 change(s)
$ ./hoi-tu.sh apply
ok      may/sancau.conf
ok      may/cron.d/pg-backup
ok      may/default.conf (absent)
apply: 0 change(s)
$ ./hoi-tu.sh plan
ok      may/sancau.conf
ok      may/cron.d/pg-backup
ok      may/default.conf (absent)
plan: 0 change(s)</div>
<p>Now play the colleague who makes a "temporary fix" at midnight: change a value and add a new file.</p>
<div class="out">$ echo "client_max_body_size 500m;" &gt; may/sancau.conf
$ echo "return 200;" &gt; may/tam.conf
$ ./hoi-tu.sh plan
change  may/sancau.conf
ok      may/cron.d/pg-backup
ok      may/default.conf (absent)
plan: 1 change(s)
[exit 2]
$ ./hoi-tu.sh apply
change  may/sancau.conf
ok      may/cron.d/pg-backup
ok      may/default.conf (absent)
apply: 1 change(s)
$ ls may
cron.d
sancau.conf
tam.conf</div>
<p>The value 500m is pulled back to 10m. But <code>tam.conf</code> stays: the script was never told about it, so it has no idea what it is. To make it disappear you must declare another <code>ensure_absent</code>. Ansible behaves the same way (<code>state: absent</code>), because it keeps no state ledger.</p>

<h3>Part B — what you should get</h3>
<p>Your checker, run on the draft, must find six errors (line order may differ):</p>
<div class="out">$ node kiem-ban-do.mjs ban-do-nhap.yml
ERROR firewall: in the sheet, not in the map
ERROR ssh-login: owner human needs "why"
ERROR pkg-nginx: "desired" must describe a result, got "run apt install nginx"
ERROR nginx-site: needs exactly one owner
ERROR pg-data: layer data cannot be owned by terraform
ERROR monitoring: in the map, not in the sheet
RISK  pg-data: restore never tested
14 items, 6 errors
[exit 1]</div>
<p><code>RISK</code> does not fail the checker: the sheet honestly says a restore was never tested. That is work to do, not a typo.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy to a VPS 10.4 — the only proof is a restore</a>: having a backup file is not enough, you must be able to restore from it. This lab does one thing only: it never lets a <code>data</code> row go to a tool that can delete and recreate it.</p></div>
<p>With the map fixed, the checker also prints the handoffs and the build order:</p>
<div class="out">$ node kiem-ban-do.mjs ban-do.yml
RISK  pg-data: restore never tested
14 items, 0 errors
--- handoffs
terraform -&gt; cloud-init: deploy-user
cloud-init -&gt; ansible: ssh-login, firewall, pkg-nginx, pkg-docker, tls-cert
cloud-init -&gt; human: db-password
ansible -&gt; compose: compose
human -&gt; compose: compose
compose -&gt; script: pg-data
script -&gt; ansible: backup-cron
--- build order
1: vm(terraform)
2: dns-api(terraform) dns-www(terraform) deploy-user(cloud-init)
3: ssh-login(ansible) firewall(ansible) pkg-nginx(ansible) pkg-docker(ansible) tls-cert(ansible) db-password(human)
4: nginx-site(ansible) compose(compose)
5: pg-data(script)
6: backup-cron(ansible)</div>
<p>The <code>handoffs</code> section (the item on the right needs something the owner on the left produces) is where things break most. <code>terraform -&gt; cloud-init</code>: Terraform must pass user data to the new machine. <code>cloud-init -&gt; ansible</code>: Ansible can only get in once the user and SSH key exist. <code>script -&gt; ansible</code>: a backup schedule only makes sense once there is data. Each line there is a sentence your README needs: "what does one side output, and where does the other read it".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Machine (terraform)</div><div class="lz-nsub">Needs nothing.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DNS (terraform) and first user (cloud-init)</div><div class="lz-nsub">Need the machine to exist.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">SSH, firewall, packages, certificate (ansible); password (human)</div><div class="lz-nsub">Need a working login.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">nginx config (ansible) and containers (compose)</div><div class="lz-nsub">Need packages and secrets.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Data (script)</div><div class="lz-nsub">Restored from backup into the running database.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Backup schedule (ansible)</div><div class="lz-nsub">Switched on last.</div></div></div>
</div>
<p>This order comes from <code>depends_on</code>. It knows nothing about safety advice, such as pointing real DNS at the new machine only <em>after</em> it has been tested. And the tests must pass:</p>
<div class="out">$ node --test ban-do.test.mjs
✔ every item has exactly one owner (0.689209ms)
✔ no data item belongs to a tool that can delete and recreate it (0.084833ms)
✔ no id appears twice (0.114625ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.604083</div>

<h3>Before PR 1: one branch, one note, one merge per PR</h3>
<p>You have no Git server in this lab, so a "pull request" here is: a <strong>branch</strong> (a separate line of work), one <strong>commit</strong> (a saved snapshot) carrying a three-line note, and a <strong>merge</strong> back into <code>main</code>. The history is what gets graded. First commit the starter code (Setup, parts A and B, <code>tf/main.tf</code>), so that each PR shows only its own change. If Git asks who you are, set <code>git config user.name</code> and <code>git config user.email</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Branch</span><span class="lz-d"><code>git switch -c pr-N</code>, before editing anything.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Do the PR</span><span class="lz-d">Edit, plan, gate, and apply if that PR says so.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Commit</span><span class="lz-d">What changed, what the plan said, how to roll back.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Merge</span><span class="lz-d">Back to <code>main</code> with <code>--no-ff</code>, so every PR stays visible.</span></div>
</div>
<pre><code class="language-bash"># once, before PR 1 (in ~/iac-lab/lab-1)
git add -A
git status --short      # must NOT list state, tfplan, plan.json or node_modules
git commit -m "starter code, parts A and B"

# the pattern for every PR, shown for PR 1
git switch -c pr-1
# ... edit, plan, gate, apply (see PR 1 below) ...
git add map/ban-do.yml
git commit -m "PR 1: say the api record is proxied" -m "Changed: desired of dns-api in map/ban-do.yml
Plan: 0 to add, 1 to change, 0 to destroy
Rollback: git revert this commit, plan, apply"
git switch main
git merge --no-ff pr-1 -m "Merge PR 1"</code></pre>
<p>The first <code>-m</code> is the title; the second holds the three lines (the quote stays open across lines). Here you apply on the branch and merge afterwards, one of the two orders discussed in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">lesson 1.4</a>. <code>--no-ff</code> forces a merge commit even when Git could simply move <code>main</code> forward.</p>
<table><thead><tr><th>PR</th><th>What to <code>git add</code></th><th>Applied?</th></tr></thead><tbody>
<tr><td>1</td><td><code>map/ban-do.yml</code></td><td>Yes</td></tr>
<tr><td>2</td><td><code>map/cong-plan.mjs</code> (the image is not changed in any file)</td><td>No</td></tr>
<tr><td>3</td><td><code>tf/main.tf tf/moved.tf</code></td><td>Yes</td></tr>
<tr><td>4</td><td><code>map/ban-do.yml</code></td><td><code>state rm</code>, then apply the output</td></tr>
</tbody></table>

<h3>PR 1 — one comma makes the plan say "nothing changed"</h3>
<p>Nothing to copy: Terraform reads <code>map/ban-do.yml</code>. Still on <code>main</code>, create the practice infrastructure inside <code>tf/</code>:</p>
<pre><code class="language-bash">terraform init
terraform apply          # read the plan, then type yes: 3 to add
terraform plan -detailed-exitcode ; echo $?</code></pre>
<div class="out">Plan: 3 to add, 0 to change, 0 to destroy.
…
No changes. Your infrastructure matches the configuration.</div>
<p>Now the first PR: <code>git switch -c pr-1</code>, then in <code>map/ban-do.yml</code> change the <code>desired</code> of <code>dns-api</code> to <code>api points to the server, proxied</code> (typed as is, no quotes), then plan from <code>tf/</code>:</p>
<pre><code class="language-bash">terraform plan -out=tfplan</code></pre>
<div class="out">No changes. Your infrastructure matches the configuration.</div>
<p>You edited the file and Terraform says nothing changed. Go to <code>map/</code> and ask the checker about that very file:</p>
<div class="out">$ node kiem-ban-do.mjs ban-do.yml
ERROR dns-api: unknown field "proxied"
RISK  pg-data: restore never tested
14 items, 1 errors
[exit 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a comma in one-line YAML.</strong> In the <code>{ key: value, … }</code> style, a comma separates fields. <code>desired: api points to the server, proxied</code> becomes two fields: <code>desired</code> keeps the old text, plus an empty field named <code>proxied</code>. The file is still valid, Terraform still runs, and "No changes" looks like good news. Avoid it: quote strings, make the checker reject unknown fields, and distrust every empty plan after a deliberate edit.</p></div>
<p>Change it to <code>desired: "api points to the server, proxied"</code> and plan again:</p>
<div class="out">  # terraform_data.record["dns-api"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "43e99f71-91e7-e008-c468-11cfcf464253"
      ~ input  = {
          ~ desired   = "api points to the server" -&gt; "api points to the server, proxied"
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - desired   = "api points to the server"
          - server_id = "76e80f24-c011-f1a4-2916-3b877174dc9c"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>The <code>~</code> sign: updated in place, the <code>id</code> stays. With the saved plan file, export JSON, pass it through the gate (written in PR 2; skip that line until you have it), then apply exactly that file:</p>
<pre><code class="language-bash">terraform show -json tfplan &gt; plan.json
node ../map/cong-plan.mjs plan.json
terraform apply tfplan</code></pre>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../map/cong-plan.mjs plan.json
pass  update        terraform_data.record["dns-api"]
GATE OK
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.</div>
<p>Close PR 1 with the commit and merge from the block above. Run the <code>git</code> commands from the lab folder (<code>cd ..</code>), because their paths start with <code>map/</code> and <code>tf/</code>.</p>

<h3>PR 2 — a new image: the gate must stop</h3>
<p><code>git switch -c pr-2</code>. Try a new image without editing any Terraform file, using <code>-var</code>:</p>
<pre><code class="language-bash">terraform plan -out=tfplan -var image=ubuntu-24.04-v2</code></pre>
<div class="out">  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "76e80f24-c011-f1a4-2916-3b877174dc9c" -&gt; (known after apply)
      ~ input            = "ubuntu-24.04-v1" -&gt; "ubuntu-24.04-v2"
      ~ output           = "ubuntu-24.04-v1" -&gt; (known after apply)
      ~ triggers_replace = "ubuntu-24.04-v1" -&gt; "ubuntu-24.04-v2"
    }

Plan: 1 to add, 2 to change, 1 to destroy.</div>
<p>The machine is <code>-/+</code>. Both DNS records change too (<code>~</code>) because they point at the machine's <code>id</code> (cut from the excerpt above; the gate output below shows it). One line changed, three resources touched. <strong>Your job:</strong> write <code>cong-plan.mjs</code> that reads <code>resource_changes</code> from the JSON, prints each change, and exits with code 2 if there is a <code>delete</code> whose address is not in the environment variable <code>ALLOW_DELETE</code>.</p>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../map/cong-plan.mjs plan.json
pass  update        terraform_data.record["dns-api"]
pass  update        terraform_data.record["dns-www"]
STOP  delete+create terraform_data.server
BLOCKED: 1 delete(s) need approval
[exit 2]</div>
<p>Once the reviewer agrees, approve <em>by name</em>:</p>
<div class="out">$ ALLOW_DELETE=terraform_data.server node ../map/cong-plan.mjs plan.json
pass  update        terraform_data.record["dns-api"]
pass  update        terraform_data.record["dns-www"]
pass  delete+create terraform_data.server
GATE OK</div>
<p>Do not apply this plan; we only practise reading it. With a real machine you must answer before approving: where does the data on the old disk go, and what do users see while the old machine is gone and the new one is not ready.</p>
<p><strong>What PR 2 records</strong> when no Terraform file changed and nothing was applied: the commit holds the new gate, and the note says exactly that. "Rollback: nothing was applied" is a complete answer. If you had already committed the gate earlier, use <code>git commit --allow-empty</code> (a commit with a note but no file change) with the same three lines.</p>
<div class="out">$ git add map/cong-plan.mjs
$ git commit -m "PR 2: add the plan gate" -m "Changed: new map/cong-plan.mjs; image NOT changed (tried with -var only)
Plan: with image v2, 1 to add, 2 to change, 1 to destroy; gate BLOCKED
Rollback: git revert this commit; nothing was applied"
[pr-2 ea5914e] PR 2: add the plan gate
 1 file changed, 17 insertions(+)
 create mode 100644 map/cong-plan.mjs
$ git switch main
Switched to branch 'main'
$ git merge --no-ff pr-2 -m "Merge PR 2"
Merge made by the 'ort' strategy.
 map/cong-plan.mjs | 17 +++++++++++++++++
 1 file changed, 17 insertions(+)
 create mode 100644 map/cong-plan.mjs</div>
<p>A real case of a command removing more than intended: according to AWS's official summary of the S3 us-east-1 event in February 2017, one input to a command was entered incorrectly and a larger set of servers was removed than intended. AWS then changed the tool to remove capacity more slowly and to block removals that would take a subsystem below its minimum. The lesson for your gate: put the safety catch in the tool, do not rely only on careful typing.</p>

<h3>PR 3 — rename without deleting</h3>
<p><code>git switch -c pr-3</code>. In <code>tf/main.tf</code>, change <code>resource "terraform_data" "record"</code> to <code>"dns"</code>. It is only a clearer name. Plan and run the gate:</p>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../map/cong-plan.mjs plan.json
pass  create        terraform_data.dns["dns-api"]
pass  create        terraform_data.dns["dns-www"]
STOP  delete        terraform_data.record["dns-api"]
STOP  delete        terraform_data.record["dns-www"]
BLOCKED: 2 delete(s) need approval
[exit 2]</div>
<p>To Terraform the address is the resource's identity card. An old address gone from the code means "delete"; a new address means "create". <strong>Your job:</strong> add a <code>moved</code> block in <code>tf/moved.tf</code> saying "these two are the same".</p>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../map/cong-plan.mjs plan.json
pass  no-op         terraform_data.dns["dns-api"] (moved from terraform_data.record["dns-api"])
pass  no-op         terraform_data.dns["dns-www"] (moved from terraform_data.record["dns-www"])
GATE OK
$ terraform apply tfplan

Apply complete! Resources: 0 added, 0 changed, 0 destroyed.</div>
<p><code>0 added, 0 changed, 0 destroyed</code>: only the addresses in state changed. <code>moved</code> lives in code, so it goes through a PR like any change. More in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</p>
<p>Commit and merge. Think about the third line here: once applied, a plain <code>git revert</code> removes <code>moved.tf</code> and brings back the old name, which Terraform reads as delete and create.</p>
<div class="out">$ git add tf/main.tf tf/moved.tf
$ git commit -m "PR 3: rename record to dns" -m "Changed: resource name in tf/main.tf, new tf/moved.tf
Plan: 0 to add, 0 to change, 0 to destroy (2 moved)
Rollback: rename back AND flip moved.tf; a plain revert would delete and create"</div>

<h3>PR 4 — handing over: "forget" is not "delete"</h3>
<p><code>git switch -c pr-4</code>. The platform team takes over <code>dns-www</code>. The map must tell the truth, so you edit that item in <code>map/ban-do.yml</code> to <code>owner: external, why: platform team manages it now</code>. Plan:</p>
<div class="out">  # terraform_data.dns["dns-www"] will be destroyed
  # (because key ["dns-www"] is not in for_each map)
  - resource "terraform_data" "dns" {
      - id     = "b1217be9-0a46-73bb-6f5c-9e4b48325b36" -&gt; null
      - input  = {
          - desired   = "www points to the server"
          - server_id = "76e80f24-c011-f1a4-2916-3b877174dc9c"
        } -&gt; null
      - output = {
          - desired   = "www points to the server"
          - server_id = "76e80f24-c011-f1a4-2916-3b877174dc9c"
        } -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../map/cong-plan.mjs plan.json
STOP  delete        terraform_data.dns["dns-www"]
BLOCKED: 1 delete(s) need approval
[exit 2]</div>
<p>This is where many newcomers break production. You only meant "this is no longer my job". Terraform reads: "I manage this, it is no longer in the description, so delete it". With a real DNS record, deleting means the website loses its name.</p>
<table><thead><tr><th>You want</th><th>How</th><th>Real object</th></tr></thead><tbody>
<tr><td>Get rid of the resource</td><td>Remove it from code, apply</td><td>Deleted</td></tr>
<tr><td>Only stop managing it (single instances allowed, available in 1.5.7)</td><td><code>terraform state rm</code> (drop from the ledger)</td><td>Untouched</td></tr>
<tr><td>Stop managing a whole resource block, with review (Terraform ≥ 1.7)</td><td>A <code>removed</code> block with <code>destroy = false</code></td><td>Untouched</td></tr>
</tbody></table>
<p><code>state rm</code> edits state directly, without a plan. In a real team: tell everyone, back up state first, and do it at the moment the code change is merged.</p>
<pre><code class="language-bash">terraform state rm 'terraform_data.dns["dns-www"]'
terraform state list</code></pre>
<div class="out">$ terraform state rm 'terraform_data.dns["dns-www"]'
Removed terraform_data.dns["dns-www"]
Successfully removed 1 resource instance(s).
$ terraform state list
terraform_data.dns["dns-api"]
terraform_data.server</div>
<p>This plan has no delete line any more, but it still exits with code 2 because the output <code>not_for_terraform</code> gained a name. Apply to record the output, then plan again to get a clean result:</p>
<div class="out">You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.
[exit 2]
…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
…
$ terraform plan -detailed-exitcode
…
No changes. Your infrastructure matches the configuration.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I ran <code>state rm</code>, done".</strong> State only forgets; the code decides. If a colleague applies from an old branch (code still says <code>owner: terraform</code>), Terraform sees code asking for something the ledger does not have, and proposes to <em>create another one</em>:</p></div>
<div class="out">  # terraform_data.dns["dns-www"] will be created
…
Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>With a real service, "create another" may fail on a duplicate name, or produce a second copy. Both are bad. Merge the code change immediately and never apply from a stale branch.</p>
<p>Commit and merge PR 4. Its <code>Rollback</code> line is longer than the earlier ones, because <code>git revert</code> alone does not get the record back (the procedure is just below). Then check the whole history; <code>git log</code> without <code>--oneline</code> shows each three-line note. Your commit codes will differ.</p>
<div class="out">$ git commit -m "PR 4: hand dns-www to the platform team" -m "Changed: dns-www is now owner external in map/ban-do.yml
Plan: 1 to destroy before state rm; after it, only an output change
Rollback: agree with the platform team, revert the code (no apply yet), import the record, plan must show no create/destroy"
…
$ git log --oneline --graph
*   c28bc43 Merge PR 4
|&#92;  
| * d9c94d1 PR 4: hand dns-www to the platform team
|/  
*   3d53a62 Merge PR 3
|&#92;  
| * 3b521be PR 3: rename record to dns
|/  
*   04031f5 Merge PR 2
|&#92;  
| * ea5914e PR 2: add the plan gate
|/  
*   a3777b4 Merge PR 1
|&#92;  
| * e4fa253 PR 1: say the api record is proxied
|/  
* e16b579 starter code, parts A and B</div>
<h4>Rolling back PR 4: code first, then import, apply last</h4>
<p>Reverting the code makes Terraform <em>ask for</em> the record again, and import (taking over an existing object) writes the real record into state. The target must exist in code before you can import into it:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Agree on the owner</span><span class="lz-d">The platform team agrees to stop managing this record.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Branch + revert</span><span class="lz-d">Create a branch and revert the PR 4 commit. Do NOT apply yet: right now the plan would create a second record.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Import</span><span class="lz-d">Bring the existing record into state by its ID.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Read the plan</span><span class="lz-d">It must show no create and no destroy for that record. If it does, stop.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Apply, then merge</span><span class="lz-d">Apply only if the plan still has changes (outputs, or an update you have read and accepted), then merge.</span></div>
</div>
<p>Why not import first? While the code still says <code>owner: external</code>, <code>dns-www</code> is not in <code>for_each</code>. An <code>import</code> block (in code, since 1.5) has no target in the configuration, so it fails. And if the <code>terraform import</code> command does get the record into state, the next plan/apply proposes to delete that very real record. Tried on this lab with 1.5.7, the command printed "Import successful!" but <code>terraform state list</code> did not show <code>dns-www</code>, so do not trust the success line on its own.</p>
<p>Get the ID <em>before</em> you need it: in the lab it is in the <code>Creation complete ... [id=...]</code> line of the first apply (the one for <code>record["dns-www"]</code>, the name before PR 3; renaming keeps the ID); replace <code>&lt;id&gt;</code> with that value. With real DNS, use the resource address and the ID format your provider's documentation gives.</p>
<pre><code class="language-bash">git switch -c undo-pr-4
git revert --no-edit HEAD^2   # HEAD is "Merge PR 4"; HEAD^2 is the PR 4 commit
cd tf
terraform import 'terraform_data.dns["dns-www"]' &lt;id&gt;
terraform plan</code></pre>
<p>To try it yourself, work on a copy of the whole lab folder (state included), so the Practice section later is not thrown off. A rehearsal on such a copy:</p>
<div class="out">$ terraform import 'terraform_data.dns["dns-www"]' b1217be9-0a46-73bb-6f5c-9e4b48325b36
terraform_data.dns["dns-www"]: Importing from ID "b1217be9-0a46-73bb-6f5c-9e4b48325b36"...
terraform_data.dns["dns-www"]: Import prepared!
  Prepared terraform_data for import
terraform_data.dns["dns-www"]: Refreshing state... [id=b1217be9-0a46-73bb-6f5c-9e4b48325b36]

Import successful!
…
  # terraform_data.dns["dns-www"] will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "b1217be9-0a46-73bb-6f5c-9e4b48325b36"
      + input  = {
          + desired   = "www points to the server"
          + server_id = "76e80f24-c011-f1a4-2916-3b877174dc9c"
        }
      + output = (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>No create, no destroy. There is still <code>1 to change</code> because importing a <code>terraform_data</code> only takes the ID, with no <code>input</code> yet; apply records it in state. With real DNS, an update line may modify the live record: compare each attribute, fix the code to match reality if needed, and only then apply.</p>

<h3>Hints — read one level at a time</h3>
<p>Try on your own for at least 30 minutes. Read level 1 only if stuck, then go further.</p>
<h4>Level 1 — how to think</h4>
<ul>
<li>Each line of <code>hoi-tu.sh</code> answers two questions in order: "is it already right?" and only then "am I in apply mode?".</li>
<li>Compare the map with the inventory in both directions.</li>
<li>The plan gate does not need to know what a resource is. It only needs the action and the address.</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li>Bash: one function for "this file must have this content", one for "this file must not exist", one counter.</li>
<li>Node: an <code>ALLOWED</code> table from layer to owners; <code>typeof owner !== 'string'</code> catches two owners.</li>
<li>Plan JSON: each element of <code>resource_changes</code> has <code>address</code> and <code>change.actions</code>; a replacement is the two actions <code>delete</code> and <code>create</code>. A moved element also has <code>previous_address</code>.</li>
</ul>
<h4>Level 3 — close to the answer</h4>
<ul>
<li>Skip condition: <code>[[ -f "$1" &amp;&amp; "$(cat "$1")" == "$2" ]]</code>.</li>
<li>Build order: loop; each round takes the items whose <code>depends_on</code> are all in the "done" set; a round that takes nothing means a dependency cycle.</li>
<li><code>moved { from = terraform_data.record  to = terraform_data.dns }</code>, one argument per line.</li>
</ul>

<h3>Rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead><tbody>
<tr><td><code>hoi-tu.sh</code> is idempotent, <code>plan</code> changes nothing, exit codes are right</td><td>Run as in part A; <code>shellcheck</code> if available</td><td>2</td></tr>
<tr><td>The checker catches all six kinds of mistakes</td><td>Run on <code>ban-do-nhap.yml</code></td><td>2</td></tr>
<tr><td>The map is right: 0 errors, tests pass, two handoffs explained</td><td>Run and ask aloud</td><td>2</td></tr>
<tr><td>The gate blocks <code>-/+</code> and <code>-</code>, and passes only named addresses</td><td>PR 2</td><td>1</td></tr>
<tr><td>Rename with 0 destroy</td><td>PR 3</td><td>1</td></tr>
<tr><td>Handover without deletion; can explain the stale-branch risk</td><td>PR 4</td><td>1</td></tr>
<tr><td>Each PR has a three-line note: what changed, what the plan said, how to roll back</td><td><code>git log --graph</code>: four PR commits, each merged, each with the three lines</td><td>1</td></tr>
</tbody></table>
<p>8 points or more passes. Committing a state file, a plan file or a secret value means redoing that part, whatever the total.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Make the checker catch duplicate <code>id</code> values and a <code>depends_on</code> pointing at an item that does not exist.</li>
<li>Make the gate warn when a resource whose name starts with <code>dns</code> is <code>update</code>d: an in-place change can also break a service.</li>
<li>If you have Terraform ≥ 1.7: try a <code>removed</code> block on a copy of the folder. The documentation shows <code>from</code> as the address of a whole resource block, and you must delete the <code>resource "terraform_data" "dns"</code> block from the code.</li>
</ul>
<pre><code class="language-hcl">removed {
  from = terraform_data.dns

  lifecycle {
    destroy = false
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has Terraform 1.5.7, which has no <code>removed</code> block) — on your machine you should see:</strong> the plan says the records will stop being managed without being destroyed; the snippet above only passed <code>terraform fmt -check</code>. <strong>Done when:</strong> after apply, <code>terraform state list</code> has no <code>terraform_data.dns</code> line.</p></div>

<h3>🛠 Project milestone 1: the provisioning/configuration map for your topic</h3>
<p>Reopen the <code>kiem-ke.yml</code> from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-2-lab">Milestone 0</a>. Every item in it gets one line in <code>ban-do.yml</code>.</p>
<table><thead><tr><th>Topic</th><th>Hardest decision</th></tr></thead><tbody>
<tr><td>LabFlow (default)</td><td>IoT data and PostgreSQL are <code>data</code>; who puts the AI assistant key on the machine</td></tr>
<tr><td>SWP391 team project web</td><td>The domain is registered to one teammate: <code>external</code>, with the reason and how to reach them</td></tr>
<tr><td>Blog / portfolio</td><td>Image bucket and DNS are <code>provision</code>; the images inside are <code>data</code></td></tr>
<tr><td>Node.js API with dev and prod</td><td>What is identical in both environments, what differs only by value</td></tr>
<tr><td>Spring Boot service behind nginx</td><td>The JDK: baked into the container image or installed on the machine — one owner only</td></tr>
<tr><td>Home lab</td><td>What creates the virtual machines; which part Ansible can redo</td></tr>
<tr><td>Your own</td><td>At least one item per layer you use, and say which layer you do not use</td></tr>
</tbody></table>
<p>Submit in the <code>moc-1/</code> folder of your project repo. It has the same <code>map/</code> and <code>tf/</code> layout as the lab, so <code>main.tf</code> still finds <code>../map/ban-do.yml</code>:</p>
<table><thead><tr><th>File in <code>moc-1/</code></th><th>Where it comes from</th></tr></thead><tbody>
<tr><td><code>map/kiem-ke.yml</code></td><td>Copy of your Milestone 0 sheet. The checker reads it from the folder you are standing in</td></tr>
<tr><td><code>map/ban-do.yml</code></td><td>You write it: every inventory item</td></tr>
<tr><td><code>map/kiem-ban-do.mjs</code>, <code>map/ban-do.test.mjs</code>, <code>map/cong-plan.mjs</code></td><td>Copy from the lab</td></tr>
<tr><td><code>tf/main.tf</code></td><td>Copy from the lab, as it is after PR 3 (<code>moved.tf</code> is not needed: there is no old state here)</td></tr>
<tr><td><code>package.json</code> with <code>js-yaml</code></td><td><code>npm install js-yaml@4</code>; commit <code>package-lock.json</code> too</td></tr>
<tr><td><code>QUYET-DINH.md</code></td><td>Decision record, one page: the tool for each layer; one tool you considered and rejected, with why; what you keep manual on purpose; when to revisit</td></tr>
</tbody></table>
<p>From the root of your project repo:</p>
<pre><code class="language-bash"># lab files are in ~/iac-lab/lab-1, your Milestone 0 sheet in moc-0/
mkdir -p moc-1/map moc-1/tf
cp moc-0/kiem-ke.yml moc-1/map/
cp ~/iac-lab/lab-1/map/{kiem-ban-do.mjs,ban-do.test.mjs,cong-plan.mjs} moc-1/map/
cp ~/iac-lab/lab-1/tf/main.tf moc-1/tf/
cd moc-1
npm init -y
npm install js-yaml@4
printf '%s&#92;n' node_modules/ .terraform/ '*.tfstate*' tfplan plan.json &gt; .gitignore</code></pre>
<div class="callout warn"><p><strong><code>main.tf</code> assumes the machine has the id <code>vm</code>.</strong> The line <code>if item.owner == "terraform" &amp;&amp; item.id != "vm"</code> keeps the machine out of the DNS records. If your topic uses another id (say <code>server</code>), change <code>"vm"</code> in that line, or the machine is counted a second time as a record.</p></div>
<p>Then open one pull request changing one item, with the plan of <code>tf/main.tf</code> and the gate result in its description. First run <code>terraform init</code> and <code>terraform apply</code> in <code>moc-1/tf/</code> and commit, so there is something to compare with. Then branch, change the <code>desired</code> of an item owned by <code>terraform</code> other than the machine, and plan. If you have no such item, change another one and explain why the plan shows no resource change.</p>
<div class="callout ok"><p><strong>🎯 Done when:</strong> in <code>moc-1/map/</code>, <code>node kiem-ban-do.mjs ban-do.yml</code> exits 0 and <code>node --test ban-do.test.mjs</code> passes; every <code>human</code> or <code>external</code> item has a <code>why</code>; no secret value anywhere in Git history. Then tag <code>moc-1</code>. Milestone 2 writes the first Terraform configuration for exactly the <code>terraform</code> share of this map.</p></div>

<h3>How it is done at work</h3>
<ul>
<li>This map usually lives in an architecture document or the infrastructure repo's README, sometimes as a RACI table (who does it, who is accountable, who is consulted, who is informed). Same idea: one owner per thing.</li>
<li>On an outsourcing project (building software for a client), the client often keeps part of it: the cloud account, DNS, certificates. Record those as <code>external</code> with a contact; do not casually pull them into your team's state.</li>
<li>Every change goes through a PR with its plan; apply runs from CI with an approver; state is remote, locked, encrypted and readable by few. Chapters 4 and 11 cover this.</li>
<li>First week as an intern: you may be asked to read someone else's Terraform/Ansible repo and answer "who looks after this". Ask: where is the state, which commands may I run, in which environment.</li>
<li>The attacker's view: the map shows open ports and where secrets live, so keep it in a private repo. A PR that edits <code>cong-plan.mjs</code> or presets <code>ALLOW_DELETE</code> in a pipeline disables the gate, so the gate's files need an owning reviewer too (CODEOWNERS, see <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4</a>).</li>
</ul>

<h3>What about cuongthai.com, and when you do not need this yet</h3>
<p>cuongthai.com is one VPS running Docker Compose, deployed by a script. Applying the map to it: DNS and R2 at Cloudflare are <code>provision</code> (done by hand today); Docker and SSH settings on the VPS are <code>configure</code>; pulling images and swapping containers is <code>deploy</code>; PostgreSQL is <code>data</code>; the <code>.env</code> file is a secret placed by a human. Two things that already happened show where an "owner" column pays off: the deploy script never shipped nginx changes because the file sat outside the image (a job with no owner), and an SSH file <code>70-…</code> lost to <code>50-cloud-init</code> (two places setting the same thing).</p>
<p>For one person and one machine, a one-page map and a clear script can be enough for a long time. Terraform earns its place when DNS records and buckets are so many that you no longer remember why they exist; Ansible earns its place when you must build a second machine. Do not write a plan gate for infrastructure you have not written.</p>

<h3>What interviewers will ask</h3>
<p><strong>1. (Intern/fresher) "How is Terraform different from Ansible?"</strong> Sample answer: "Terraform mainly creates resources through APIs and keeps state; Ansible mainly adjusts the inside of machines over SSH from a task list. I choose by layer." Follow-up: "Why does a package stay installed after you delete its task from the playbook?" — Ansible keeps no ledger of what it created. Common mistake: claiming neither tool can ever do the other's job.</p>
<p><strong>2. (Intern → 1 year) "The plan shows 1 to destroy. What do you do?"</strong> Sample answer: "Stop, check which address and the reason Terraform prints under it, compare with the PR description. If unclear, do not apply." Follow-up: "What can cause it?" — removed from code, a <code>for_each</code> key removed, a rename, an attribute that forces replacement. Common mistake: "it will just be recreated" without asking where the data goes.</p>
<p><strong>3. (1–2 years) "How do you move a resource into another team's state without downtime?"</strong> Sample answer: "Agree on a time, back up state, drop it on our side (<code>state rm</code> or <code>removed</code> with <code>destroy = false</code>), they import it (take over an existing object), then both plans must be clean." Follow-up: "Why not let both manage it for a while?" — two owners overwrite each other. Common mistake: removing it from code and applying.</p>
<p><strong>4. (3+ years) "How do you put safety catches on apply?"</strong> Sample answer: "Layers: plan review, automated checks on the plan JSON, <code>prevent_destroy</code> on anything holding data, narrow permissions for the account that applies, backups whose restore was tested." Follow-up: "What does a plan gate miss?" — harmful in-place updates, provisioners running commands, changes outside Terraform. Common mistake: trusting one scanner to be enough.</p>

<h3>✅ Reference solution (read after you finish)</h3>
<h4>hoi-tu.sh</h4>
<pre><code class="language-bash">#!/usr/bin/env bash
# Converge a practice folder "may/" to a desired state. Usage: ./hoi-tu.sh plan|apply
set -euo pipefail
mode="&#36;{1:?usage: ./hoi-tu.sh plan|apply}"
case "$mode" in plan | apply) ;; *) echo "unknown mode: $mode" &gt;&amp;2 &amp;&amp; exit 1 ;; esac
changes=0

ensure_file() { # path, wanted content
  if [[ -f "$1" &amp;&amp; "$(cat "$1")" == "$2" ]]; then
    echo "ok      $1"
    return
  fi
  changes=$((changes + 1))
  echo "change  $1"
  if [[ "$mode" == apply ]]; then
    mkdir -p "$(dirname "$1")"
    printf '%s&#92;n' "$2" &gt;"$1"
  fi
}

ensure_absent() { # path
  if [[ ! -e "$1" ]]; then
    echo "ok      $1 (absent)"
    return
  fi
  changes=$((changes + 1))
  echo "remove  $1"
  if [[ "$mode" == apply ]]; then rm -f "$1"; fi
}

ensure_file may/sancau.conf "client_max_body_size 10m;"
ensure_file may/cron.d/pg-backup "0 2 * * * deploy /opt/sancau/backup.sh"
ensure_absent may/default.conf

echo "$mode: $changes change(s)"
# Like terraform plan -detailed-exitcode: 2 means "there is something to do".
if [[ "$mode" == plan &amp;&amp; "$changes" -gt 0 ]]; then exit 2; fi</code></pre>
<p>Limits: <code>$(cat …)</code> drops trailing blank lines, so the script cannot see that difference; it does not check file permissions or ownership.</p>
<h4>kiem-ban-do.mjs</h4>
<pre><code class="language-javascript">// Reference checker: coverage, one owner, layer fits owner, desired state, build order.
import fs from 'node:fs';
import yaml from 'js-yaml';

const load = (file) =&gt; yaml.load(fs.readFileSync(file, 'utf8')).items;
const sheet = load('kiem-ke.yml');
const map = load(process.argv[2] ?? 'ban-do.yml');

// Which owners may take which layer.
const ALLOWED = {
  provision: ['terraform', 'external'],
  bootstrap: ['cloud-init'],
  configure: ['ansible', 'human'],
  image: ['packer'],
  deploy: ['compose', 'script'],
  data: ['script', 'human'],
};
const FIELDS = ['id', 'layer', 'owner', 'desired', 'why'];
// A desired state describes a result. These first words describe a step.
const STEP = /^(run|install|create|add|edit|copy|restart|open|set|apt)&#92;b/i;

const errors = [];
const byId = new Map(map.map((item) =&gt; [item.id, item]));
for (const { id } of sheet) if (!byId.has(id)) errors.push(&#96;&#36;{id}: in the sheet, not in the map&#96;);

for (const item of map) {
  const { id, layer, owner, desired = '', why } = item;
  if (!sheet.some((row) =&gt; row.id === id)) errors.push(&#96;&#36;{id}: in the map, not in the sheet&#96;);
  for (const key of Object.keys(item)) {
    if (!FIELDS.includes(key)) errors.push(&#96;&#36;{id}: unknown field "&#36;{key}"&#96;);
  }
  if (typeof owner !== 'string') errors.push(&#96;&#36;{id}: needs exactly one owner&#96;);
  else if (!ALLOWED[layer]?.includes(owner)) errors.push(&#96;&#36;{id}: layer &#36;{layer} cannot be owned by &#36;{owner}&#96;);
  if (['human', 'external'].includes(owner) &amp;&amp; !why) errors.push(&#96;&#36;{id}: owner &#36;{owner} needs "why"&#96;);
  if (!desired || STEP.test(desired)) errors.push(&#96;&#36;{id}: "desired" must describe a result, got "&#36;{desired}"&#96;);
}

for (const e of errors) console.log(&#96;ERROR &#36;{e}&#96;);
for (const row of sheet) {
  if (row.restore_tested === 'never') console.log(&#96;RISK  &#36;{row.id}: restore never tested&#96;);
}
console.log(&#96;&#36;{map.length} items, &#36;{errors.length} errors&#96;);

if (errors.length === 0) {
  // Handoffs: a dependency that crosses from one owner to another.
  const handoffs = new Map();
  for (const row of sheet) {
    for (const dep of row.depends_on ?? []) {
      const [from, to] = [byId.get(dep).owner, byId.get(row.id).owner];
      if (from !== to) handoffs.set(&#96;&#36;{from} -&gt; &#36;{to}&#96;, [...(handoffs.get(&#96;&#36;{from} -&gt; &#36;{to}&#96;) ?? []), row.id]);
    }
  }
  console.log('--- handoffs');
  for (const [pair, ids] of handoffs) console.log(&#96;&#36;{pair}: &#36;{ids.join(', ')}&#96;);

  // Build order: each wave only needs the waves before it.
  console.log('--- build order');
  const done = new Set();
  for (let wave = 1; done.size &lt; sheet.length; wave += 1) {
    const ready = sheet.filter((r) =&gt; !done.has(r.id) &amp;&amp; (r.depends_on ?? []).every((d) =&gt; done.has(d)));
    if (ready.length === 0) throw new Error('dependency cycle');
    console.log(&#96;&#36;{wave}: &#36;{ready.map((r) =&gt; &#96;&#36;{r.id}(&#36;{byId.get(r.id).owner})&#96;).join(' ')}&#96;);
    for (const r of ready) done.add(r.id);
  }
}
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>Limits: the "result, not step" rule only looks at the first word, from a list of English verbs. "The script runs apt" still passes. A program catches the usual mistakes; a reviewer must still read. Duplicate <code>id</code> values are caught by the test, not by the checker.</p>
<h4>ban-do.yml</h4>
<pre><code class="language-yaml"># Reference map: one owner per item, "desired" describes a result.
items:
  - { id: vm, layer: provision, owner: terraform, desired: one Ubuntu server exists }
  - { id: dns-api, layer: provision, owner: terraform, desired: api points to the server }
  - { id: dns-www, layer: provision, owner: terraform, desired: www points to the server }
  - { id: deploy-user, layer: bootstrap, owner: cloud-init, desired: user deploy exists with one SSH key }
  - { id: ssh-login, layer: configure, owner: ansible, desired: password login is off }
  - { id: firewall, layer: configure, owner: ansible, desired: only ports 22 80 443 are open }
  - { id: pkg-nginx, layer: configure, owner: ansible, desired: nginx is present }
  - { id: pkg-docker, layer: configure, owner: ansible, desired: docker and compose are present }
  - { id: tls-cert, layer: configure, owner: ansible, desired: certificate and key are in /etc/ssl/sancau }
  - { id: db-password, layer: configure, owner: human, why: value must not enter Git, desired: .env holds the password }
  - { id: nginx-site, layer: configure, owner: ansible, desired: nginx proxies to the API }
  - { id: compose, layer: deploy, owner: compose, desired: three containers are running }
  - { id: pg-data, layer: data, owner: script, desired: booking data survives a rebuild }
  - { id: backup-cron, layer: configure, owner: ansible, desired: a nightly dump job exists }</code></pre>
<h4>cong-plan.mjs and moved.tf</h4>
<pre><code class="language-javascript">// Plan gate: reads "terraform show -json &lt;plan&gt;" and stops on any delete not approved by name.
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2] ?? 'plan.json', 'utf8'));
const approved = (process.env.ALLOW_DELETE ?? '').split(',').filter(Boolean);
let blocked = 0;

for (const { address, change, previous_address: before } of plan.resource_changes ?? []) {
  const actions = change.actions.join('+');
  if (actions === 'no-op' &amp;&amp; !before) continue;
  const stop = change.actions.includes('delete') &amp;&amp; !approved.includes(address);
  if (stop) blocked += 1;
  const moved = before ? &#96; (moved from &#36;{before})&#96; : '';
  console.log(&#96;&#36;{stop ? 'STOP' : 'pass'}  &#36;{actions.padEnd(13)} &#36;{address}&#36;{moved}&#96;);
}
console.log(blocked ? &#96;BLOCKED: &#36;{blocked} delete(s) need approval&#96; : 'GATE OK');
process.exitCode = blocked ? 2 : 0;</code></pre>
<pre><code class="language-hcl">moved {
  from = terraform_data.record
  to   = terraform_data.dns
}</code></pre>
<p>The syntax of these files was checked on the authoring machine:</p>
<div class="out">$ terraform fmt -check -diff &amp;&amp; echo "fmt: ok"
fmt: ok
$ terraform validate
Success! The configuration is valid.

$ shellcheck khoi-dau.sh hoi-tu.sh &amp;&amp; echo "shellcheck: ok"</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do this after PR 4. Append to <code>map/kiem-ke.yml</code>: <code>- { id: dns-mail, what: MX record, depends_on: [vm] }</code>, indented two spaces like the lines above.</li>
<li>Append to <code>map/ban-do.yml</code>: <code>- { id: dns-mail, layer: provision, owner: terraform, desired: mail records exist }</code>. In <code>map/</code> run <code>node kiem-ban-do.mjs ban-do.yml</code>.</li>
<li>In <code>tf/</code>: plan to a file, export JSON, pass the gate, apply.</li>
<li>Delete the line you added from <code>map/ban-do.yml</code> and plan again. Read Terraform's reason, let the gate block it, then approve by name with <code>ALLOW_DELETE='terraform_data.dns["dns-mail"]'</code> and apply. Finally delete the line from step 1.</li>
</ol>
<p><strong>Done when:</strong> step 2 prints <code>15 items, 0 errors</code>; in step 4 the gate prints <code>BLOCKED</code> first and <code>GATE OK</code> after; <code>terraform plan -detailed-exitcode</code> exits 0.</p></div>
<p>The gate part of step 4 on the authoring machine:</p>
<div class="out">STOP  delete        terraform_data.dns["dns-mail"]
BLOCKED: 1 delete(s) need approval
[exit 2]
$ ALLOW_DELETE='terraform_data.dns["dns-mail"]' node ../map/cong-plan.mjs plan.json
pass  delete        terraform_data.dns["dns-mail"]
GATE OK</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Ownership</span><span class="v">The single tool or person allowed to change a thing.</span></div>
<div class="kv"><span class="k">Desired state</span><span class="v">A sentence describing the result that must hold, not the steps.</span></div>
<div class="kv"><span class="k">Handoff</span><span class="v">Where one owner's output is another owner's input.</span></div>
<div class="kv"><span class="k">Plan gate</span><span class="v">A program that reads the plan and blocks unapproved dangerous changes.</span></div>
<div class="kv"><span class="k">moved block</span><span class="v">Tells Terraform that an old and a new address are the same resource.</span></div>
<div class="kv"><span class="k">state rm</span><span class="v">Terraform forgets a resource without deleting it.</span></div>
<div class="kv"><span class="k">Decision record</span><span class="v">One page: what was chosen, why, and when to revisit.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An inventory answers "what is there"; a map answers "who looks after it", one owner per item.</li>
<li>Write the result that must hold, offer a preview, and make re-runs change nothing more.</li>
<li>An empty plan after a deliberate edit is something to investigate, not good news.</li>
<li>Rename with <code>moved</code>; stop managing with <code>state rm</code> or <code>removed</code>; removing from code means real deletion.</li>
<li>A plan gate stops deletes; it does not replace a person reading the plan.</li>
<li>One VPS and one person: a one-page map is worth doing now, tools can wait until it hurts.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">The -out and -detailed-exitcode options and what the exit codes mean.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">JSON output format</span><span class="lc-sub">The resource_changes, actions and previous_address structure the gate reads.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/state/rm" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">terraform state rm</span><span class="lc-sub">Dropping from state without destroying, and what the next plan does.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/block/removed" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">removed block</span><span class="lc-sub">Stop managing through code, reviewable in a pull request.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/functions/yamldecode" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">yamldecode</span><span class="lc-sub">The function that lets Terraform read the YAML map.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS: S3 us-east-1, 02/2017</span><span class="lc-sub">The official summary of a mistyped input and the safeguards added afterwards.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.6 · Lab chương 1 + Mốc dự án 1</span>
<h2>Mỗi thứ trên server phải có đúng một chủ, và mỗi lần đổi chủ phải đọc plan</h2>
<p class="lead">Ở lab trước bạn đã kiểm kê "trên máy có gì". Lab này trả lời câu tiếp theo: <em>ai</em> lo từng thứ, và đổi nó thì chuyện gì xảy ra. Bạn viết một script hội tụ, vẽ bản đồ cấp phát và cấu hình cho máy kiểm, rồi đưa bốn thay đổi qua Terraform như bốn pull request.</p>

<h3>Bối cảnh: "em vẽ giúp ai làm gì"</h3>
<p>Đây là tình huống giả định, nối tiếp <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-2-lab">lab 0.2</a>. Server đặt sân cầu lông đã được kiểm kê. Người hướng dẫn nói: "Mình sẽ đưa nó vào code. Trước khi viết, em chia giúp: cái nào Terraform tạo, cái nào Ansible chỉnh, cái nào vẫn làm tay. Rồi mở thử vài PR cho anh chị xem."</p>
<p>Liên tưởng đời thường: sửa nhà có nhiều thợ. Nếu thợ điện và thợ sơn cùng nghĩ bức tường là của mình, người này làm xong người kia đục ra. Nếu không ai nhận cái ống nước, nó rò tới khi ngập. Tờ phân công ghi <em>mỗi việc một người chịu trách nhiệm</em> chính là bản đồ bạn sắp viết.</p>
<table><thead><tr><th>Đã học</th><th>Dùng lại trong lab</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">1.1 — Khai báo, mệnh lệnh</a></td><td>Trạng thái mong muốn, idempotent (chạy lại không đổi thêm), hội tụ (kéo về đích), drift (trôi lệch)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">1.2 — Cấp phát, cấu hình, image</a></td><td>Mỗi tầng một công cụ, mỗi thứ một chủ, chỗ bàn giao, <code>~</code> khác <code>-/+</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">1.3 — Toàn cảnh công cụ</a></td><td>Chọn công cụ theo việc, ít công cụ nhất, ghi lý do</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">1.4 — Quy trình Git và review plan</a></td><td>PR có plan đính kèm, đọc mọi dòng xoá, apply đúng tệp plan đã duyệt</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-pulumi-cdk">1.5 — Pulumi và CDK</a></td><td>Đổi tên trong code có thể thành xoá và tạo mới; test phải hỏi "mọi mục"</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phần A</span><span class="lz-t">Script hội tụ</span><span class="lz-d">Biến danh sách bước thành mô tả kết quả, có chế độ xem trước.</span></div>
<div class="lz-step"><span class="lz-k">Phần B</span><span class="lz-t">Bản đồ một chủ</span><span class="lz-d">14 mục, mỗi mục một tầng, một chủ, một câu "kết quả phải có".</span></div>
<div class="lz-step"><span class="lz-k">Phần C</span><span class="lz-t">Bốn PR</span><span class="lz-d">Sửa tại chỗ, thay máy, đổi tên, bàn giao chủ.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 1</span><span class="lz-t">Đề tài của bạn</span><span class="lz-d">Bản đồ thật + một trang quyết định chọn công cụ.</span></div>
</div>

<h3>Đề bài và yêu cầu</h3>
<ol>
<li>Viết <code>hoi-tu.sh plan|apply</code> thay cho script mệnh lệnh. Chạy <code>apply</code> hai lần: lần hai 0 thay đổi. Sửa tay một giá trị: <code>plan</code> chỉ ra đúng một chỗ.</li>
<li>Sửa bản đồ nháp thành <code>ban-do.yml</code> và viết <code>kiem-ban-do.mjs</code> bắt đủ sáu loại lỗi: thiếu mục so với bảng kiểm kê; thừa mục; không đúng một chủ; chủ không hợp tầng; chủ là người hoặc bên ngoài mà không có lý do; "kết quả mong muốn" viết thành một bước làm. Không còn lỗi thì in chỗ bàn giao và thứ tự dựng.</li>
<li>Cho <code>ban-do.test.mjs</code> chạy xanh.</li>
<li><strong>PR 1:</strong> đổi mô tả một bản ghi DNS. Plan chỉ có <code>~</code>.</li>
<li><strong>PR 2:</strong> đổi image của máy. Viết cổng <code>cong-plan.mjs</code> chặn mọi lệnh xoá chưa được duyệt đích danh.</li>
<li><strong>PR 3:</strong> đổi tên resource <code>record</code> thành <code>dns</code> mà không xoá gì.</li>
<li><strong>PR 4:</strong> bản ghi <code>dns-www</code> chuyển cho đội khác quản. Gỡ nó khỏi Terraform mà <em>không</em> xoá vật thật.</li>
</ol>
<p>Giới hạn: không cần tài khoản cloud, không đụng server thật. <code>terraform_data</code> là tài nguyên có sẵn của Terraform, chỉ ghi vào state, đóng vai "máy" và "bản ghi DNS".</p>

<h3>Chuẩn bị</h3>
<p>Cần Node 22 trở lên, bash, và Terraform đã cài ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>. Trên Windows dùng WSL hoặc Git Bash.</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/lab-1/sh ~/iac-lab/lab-1/map ~/iac-lab/lab-1/tf
cd ~/iac-lab/lab-1
npm init -y
npm install js-yaml@4
git init -b main
printf '%s&#92;n' node_modules/ .terraform/ '*.tfstate*' tfplan plan.json may/ &gt; .gitignore</code></pre>
<p>Dòng cuối quan trọng: state, tệp <code>tfplan</code> và <code>plan.json</code> có thể chứa bí mật ở dạng đọc được, nên không commit.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không cài gói npm) — trên máy bạn, cần thấy:</strong> thư mục <code>node_modules/js-yaml</code> xuất hiện. <strong>Đạt khi:</strong> <code>git status</code> không liệt kê <code>node_modules/</code>.</p></div>

<h3>Mã khởi đầu A: một script chỉ biết làm theo bước</h3>
<p>Lưu vào <code>sh/khoi-dau.sh</code> rồi <code>chmod +x khoi-dau.sh</code>. "Server" là thư mục <code>may/</code> trên máy bạn.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bản mệnh lệnh: một danh sách bước. Chạy hai lần xem.
set -euo pipefail
echo "client_max_body_size 10m;" &gt;&gt;may/sancau.conf
mkdir may/cron.d
echo "0 2 * * * deploy /opt/sancau/backup.sh" &gt;may/cron.d/pg-backup
rm may/default.conf
echo "done"</code></pre>
<p>Trong <code>sh/</code>, tạo một "máy cũ" có tệp thừa rồi chạy script hai lần:</p>
<div class="out">$ mkdir -p may &amp;&amp; echo old &gt; may/default.conf
$ ./khoi-dau.sh
done
$ ./khoi-dau.sh
mkdir: may/cron.d: File exists
[exit 1]
$ cat may/sancau.conf
client_max_body_size 10m;
client_max_body_size 10m;</div>
<p>Lần hai chết ở <code>mkdir</code>, nhưng dòng cấu hình đã kịp bị ghi thêm lần nữa. Máy giờ ở tình trạng không ai tính tới (câu báo lỗi là của macOS; Linux viết hơi khác). Dòng <code>[exit 1]</code> do trình chạy demo in thêm để bạn thấy mã thoát (exit code — con số chương trình trả về, 0 là thành công); các output bên dưới cũng vậy.</p>
<p><strong>Việc của bạn:</strong> viết <code>sh/hoi-tu.sh</code> rồi, đứng trong <code>sh/</code>, chạy <code>chmod +x hoi-tu.sh</code> (thiếu bước này, <code>./hoi-tu.sh plan</code> sẽ báo <code>Permission denied</code>: tệp mới tạo chưa có quyền chạy). Script mô tả ba điều phải đúng: <code>may/sancau.conf</code> có đúng dòng <code>client_max_body_size 10m;</code>; <code>may/cron.d/pg-backup</code> có đúng một dòng lịch; <code>may/default.conf</code> <em>không</em> tồn tại. <code>plan</code> chỉ báo, không sửa, và thoát mã 2 khi có việc phải làm (giống <code>terraform plan -detailed-exitcode</code>).</p>

<h3>Mã khởi đầu B: bản đồ nháp và bộ soát quá yếu</h3>
<p>Năm từ cần biết trước. <strong>Provision</strong> (cấp phát): tạo ra tài nguyên. <strong>Bootstrap</strong> (khởi tạo lần đầu): việc làm một lần khi máy mới bật, thường bằng cloud-init. <strong>Configure</strong> (cấu hình): chỉnh bên trong máy. <strong>Deploy</strong> (triển khai): đưa ứng dụng lên. <strong>Data</strong> (dữ liệu): thứ không tạo lại được từ code.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">data</span><span class="lz-v">Chủ: script hoặc người. Cần sao lưu và phục hồi thử, không công cụ nào "tạo lại" được.</span></div>
<div class="lz-layer"><span class="lz-k">deploy</span><span class="lz-v">Chủ: compose hoặc script. Đổi thường xuyên nhất.</span></div>
<div class="lz-layer"><span class="lz-k">configure</span><span class="lz-v">Chủ: ansible, hoặc người (kèm lý do).</span></div>
<div class="lz-layer"><span class="lz-k">bootstrap</span><span class="lz-v">Chủ: cloud-init.</span></div>
<div class="lz-layer"><span class="lz-k">provision</span><span class="lz-v">Chủ: terraform, hoặc external (bên ngoài repo này, kèm lý do).</span></div>
</div>
<p>Còn một tầng <strong>image</strong> (đóng sẵn bản đĩa, chủ là packer). Server mẫu chưa đóng image nào, nên không mục nào thuộc tầng đó. Bảng "tầng nào chủ nào" ở trên là quy ước của lab để máy kiểm được, không phải luật của công cụ.</p>
<p>Bảng kiểm kê, chỉnh từ Mốc 0 cho lab: bỏ bớt trường, thêm <code>dns-www</code> và <code>deploy-user</code> (thành 14 mục; bảng đã kiểm ở lab 0.2 có 12), các mục bên trong máy nay phụ thuộc <code>deploy-user</code>. Lưu <code>map/kiem-ke.yml</code>:</p>
<pre><code class="language-yaml"># Chỉnh từ Mốc 0 cho lab (server đặt sân cầu lông, bịa): bỏ bớt trường,
# thêm dns-www và deploy-user, các mục bên trong máy nay phụ thuộc deploy-user.
items:
  - { id: vm, what: Ubuntu server }
  - { id: dns-api, what: A record api, depends_on: [vm] }
  - { id: dns-www, what: A record www, depends_on: [vm] }
  - { id: deploy-user, what: first login user and SSH key, depends_on: [vm] }
  - { id: ssh-login, what: key-only SSH, depends_on: [deploy-user] }
  - { id: firewall, what: ufw rules, depends_on: [deploy-user] }
  - { id: pkg-nginx, what: nginx package, depends_on: [deploy-user] }
  - { id: pkg-docker, what: docker and compose, depends_on: [deploy-user] }
  - { id: tls-cert, what: TLS certificate and key, depends_on: [deploy-user] }
  - { id: db-password, what: password in .env, depends_on: [deploy-user] }
  - { id: nginx-site, what: reverse proxy file, depends_on: [pkg-nginx, tls-cert] }
  - { id: compose, what: api + postgres + redis, depends_on: [pkg-docker, db-password] }
  - { id: pg-data, what: booking data, restore_tested: never, depends_on: [compose] }
  - { id: backup-cron, what: nightly pg_dump, depends_on: [pg-data] }</code></pre>
<p>Bản đồ nháp, lưu <code>map/ban-do-nhap.yml</code>. Mỗi mục có <code>layer</code> (tầng), <code>owner</code> (chủ), <code>desired</code> (kết quả phải có), và <code>why</code> khi cần:</p>
<pre><code class="language-yaml"># Bản đồ nháp. Có sáu loại lỗi.
items:
  - { id: vm, layer: provision, owner: terraform, desired: one Ubuntu server exists }
  - { id: dns-api, layer: provision, owner: terraform, desired: api points to the server }
  - { id: dns-www, layer: provision, owner: terraform, desired: www points to the server }
  - { id: deploy-user, layer: bootstrap, owner: cloud-init, desired: user deploy exists with one SSH key }
  - { id: ssh-login, layer: configure, owner: human, desired: password login is off }
  - { id: pkg-nginx, layer: configure, owner: ansible, desired: run apt install nginx }
  - { id: pkg-docker, layer: configure, owner: ansible, desired: docker and compose are present }
  - { id: tls-cert, layer: configure, owner: ansible, desired: certificate and key are in /etc/ssl/sancau }
  - { id: db-password, layer: configure, owner: human, why: value must not enter Git, desired: .env holds the password }
  - { id: nginx-site, layer: configure, owner: [ansible, script], desired: nginx proxies to the API }
  - { id: compose, layer: deploy, owner: compose, desired: three containers are running }
  - { id: pg-data, layer: data, owner: terraform, desired: booking data survives a rebuild }
  - { id: backup-cron, layer: configure, owner: ansible, desired: a nightly dump job exists }
  - { id: monitoring, layer: configure, owner: ansible, desired: alerts reach the team }</code></pre>
<p>Bộ soát khởi đầu, lưu <code>map/kiem-khoi-dau.mjs</code>:</p>
<pre><code class="language-javascript">// Bộ soát khởi đầu. Chỉ hỏi "có chủ chưa?": quá yếu.
import fs from 'node:fs';
import yaml from 'js-yaml';

const file = process.argv[2] ?? 'ban-do.yml';
const { items } = yaml.load(fs.readFileSync(file, 'utf8'));
const missing = items.filter((item) =&gt; !item.owner);
console.log(&#96;&#36;{items.length} items, &#36;{missing.length} without owner&#96;);</code></pre>
<div class="out">$ node kiem-khoi-dau.mjs ban-do-nhap.yml
14 items, 0 without owner</div>
<p>Nó nói "ổn" trên một bản đồ sai nhiều chỗ. Một cái máy kiểm chỉ hỏi "có điền chưa" thì không bắt được điền sai.</p>
<p>Ba luật phải đúng với <em>mọi</em> mục, lưu <code>map/ban-do.test.mjs</code>:</p>
<pre><code class="language-javascript">// Luật phải đúng với MỌI mục, không chỉ một ví dụ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import yaml from 'js-yaml';

const { items } = yaml.load(fs.readFileSync(process.env.MAP ?? 'ban-do.yml', 'utf8'));

test('every item has exactly one owner', () =&gt; {
  const bad = items.filter((i) =&gt; typeof i.owner !== 'string').map((i) =&gt; i.id);
  assert.deepEqual(bad, []);
});

test('no data item belongs to a tool that can delete and recreate it', () =&gt; {
  const bad = items.filter((i) =&gt; i.layer === 'data' &amp;&amp; ['terraform', 'packer'].includes(i.owner));
  assert.deepEqual(bad.map((i) =&gt; i.id), []);
});

test('no id appears twice', () =&gt; {
  assert.equal(new Set(items.map((i) =&gt; i.id)).size, items.length);
});</code></pre>
<p>Chạy trên bản nháp, hai test đỏ (đã cắt phần stack; thời gian là một lần chạy trên máy soạn):</p>
<div class="out">$ MAP=ban-do-nhap.yml node --test ban-do.test.mjs
✖ every item has exactly one owner (1.322416ms)
✖ no data item belongs to a tool that can delete and recreate it (0.188792ms)
✔ no id appears twice (0.118958ms)
ℹ tests 3
ℹ suites 0
ℹ pass 1
ℹ fail 2
…</div>

<h3>Mã khởi đầu C: Terraform đọc chính bản đồ đó</h3>
<p>Lưu <code>tf/main.tf</code>. Bản đồ không chỉ để đọc: Terraform dùng <code>yamldecode</code> (hàm đọc YAML) lấy đúng những mục có <code>owner: terraform</code>. Nó đọc chính tệp <code>map/ban-do.yml</code> bạn làm xong ở phần B. Không có bản chép thứ hai: <code>path.module</code> là thư mục chứa <code>main.tf</code> (<code>tf/</code>), nên <code>../map/ban-do.yml</code> nghĩa là "lùi ra một cấp rồi vào <code>map/</code>".</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "image" {
  type    = string
  default = "ubuntu-24.04-v1"
}

locals {
  items = yamldecode(file("&#36;{path.module}/../map/ban-do.yml")).items

  # Chỉ phần bản đồ giao cho Terraform. "vm" có resource riêng bên dưới.
  records = {
    for item in local.items : item.id =&gt; item
    if item.owner == "terraform" &amp;&amp; item.id != "vm"
  }
}

# Đóng vai máy chủ để tập: image mới nghĩa là máy mới.
resource "terraform_data" "server" {
  triggers_replace = var.image
  input            = var.image
}

# Đóng vai các bản ghi DNS trỏ vào máy đó.
resource "terraform_data" "record" {
  for_each = local.records

  input = {
    desired   = each.value.desired
    server_id = terraform_data.server.id
  }
}

output "not_for_terraform" {
  value = sort([for item in local.items : item.id if item.owner != "terraform"])
}</code></pre>
<p><code>locals</code> là biến tính sẵn bên trong cấu hình. Biểu thức <code>for … if</code> lọc danh sách. <code>for_each</code> tạo một tài nguyên cho mỗi phần tử. <code>triggers_replace</code> nghĩa là: giá trị này đổi thì xoá và tạo mới. Output <code>not_for_terraform</code> liệt kê những thứ phải có chủ khác lo — danh sách việc còn lại.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nguồn</span><span class="lz-t">map/ban-do.yml</span><span class="lz-d">Một nơi duy nhất ghi ai lo gì. Bộ soát và Terraform đọc cùng tệp này.</span></div>
<div class="lz-step"><span class="lz-k">Lọc</span><span class="lz-t">owner == terraform</span><span class="lz-d">Chỉ phần của Terraform vào <code>for_each</code>.</span></div>
<div class="lz-step"><span class="lz-k">Xem trước</span><span class="lz-t">plan -out=tfplan</span><span class="lz-d">So mã với state, lưu bản kế hoạch.</span></div>
<div class="lz-step"><span class="lz-k">Cổng</span><span class="lz-t">cong-plan.mjs</span><span class="lz-d">Đọc JSON của plan, chặn lệnh xoá chưa duyệt.</span></div>
<div class="lz-step"><span class="lz-k">Làm</span><span class="lz-t">apply tfplan</span><span class="lz-d">Đúng bản đã xem.</span></div>
</div>

<h3>Phần A — kết quả phải đạt</h3>
<p>Đứng trong <code>sh/</code>, dọn <code>may/</code>, tạo lại máy cũ, rồi chạy script của bạn (nhớ <code>chmod +x hoi-tu.sh</code> trước, nếu chưa). Đây là output của lời giải tham khảo:</p>
<div class="out">$ rm -rf may &amp;&amp; mkdir -p may &amp;&amp; echo old &gt; may/default.conf
$ ./hoi-tu.sh plan
change  may/sancau.conf
change  may/cron.d/pg-backup
remove  may/default.conf
plan: 3 change(s)
[exit 2]
$ ./hoi-tu.sh apply
change  may/sancau.conf
change  may/cron.d/pg-backup
remove  may/default.conf
apply: 3 change(s)
$ ./hoi-tu.sh apply
ok      may/sancau.conf
ok      may/cron.d/pg-backup
ok      may/default.conf (absent)
apply: 0 change(s)
$ ./hoi-tu.sh plan
ok      may/sancau.conf
ok      may/cron.d/pg-backup
ok      may/default.conf (absent)
plan: 0 change(s)</div>
<p>Giờ đóng vai người "sửa tạm" lúc nửa đêm: đổi giá trị, và thêm một tệp mới.</p>
<div class="out">$ echo "client_max_body_size 500m;" &gt; may/sancau.conf
$ echo "return 200;" &gt; may/tam.conf
$ ./hoi-tu.sh plan
change  may/sancau.conf
ok      may/cron.d/pg-backup
ok      may/default.conf (absent)
plan: 1 change(s)
[exit 2]
$ ./hoi-tu.sh apply
change  may/sancau.conf
ok      may/cron.d/pg-backup
ok      may/default.conf (absent)
apply: 1 change(s)
$ ls may
cron.d
sancau.conf
tam.conf</div>
<p>Giá trị 500m bị kéo về 10m. Còn <code>tam.conf</code> vẫn nằm đó: script không được kể về nó nên không biết nó là gì. Muốn nó biến mất phải khai báo thêm <code>ensure_absent</code>. Ansible cũng vậy (<code>state: absent</code>), vì không có sổ state.</p>

<h3>Phần B — kết quả phải đạt</h3>
<p>Bộ soát của bạn chạy trên bản nháp phải tìm ra sáu lỗi (thứ tự dòng có thể khác):</p>
<div class="out">$ node kiem-ban-do.mjs ban-do-nhap.yml
ERROR firewall: in the sheet, not in the map
ERROR ssh-login: owner human needs "why"
ERROR pkg-nginx: "desired" must describe a result, got "run apt install nginx"
ERROR nginx-site: needs exactly one owner
ERROR pg-data: layer data cannot be owned by terraform
ERROR monitoring: in the map, not in the sheet
RISK  pg-data: restore never tested
14 items, 6 errors
[exit 1]</div>
<p><code>RISK</code> không làm bộ soát fail: bảng nói thật là chưa phục hồi thử bao giờ. Đó là việc phải làm, không phải lỗi chính tả.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy lên VPS 10.4 — Bằng chứng duy nhất là một cú phục hồi</a>: có tệp sao lưu chưa đủ, phải phục hồi được từ nó. Lab này chỉ làm một việc: không cho dòng <code>data</code> được giao cho công cụ có thể xoá và tạo lại.</p></div>
<p>Sửa xong bản đồ, bộ soát in thêm chỗ bàn giao và thứ tự dựng:</p>
<div class="out">$ node kiem-ban-do.mjs ban-do.yml
RISK  pg-data: restore never tested
14 items, 0 errors
--- handoffs
terraform -&gt; cloud-init: deploy-user
cloud-init -&gt; ansible: ssh-login, firewall, pkg-nginx, pkg-docker, tls-cert
cloud-init -&gt; human: db-password
ansible -&gt; compose: compose
human -&gt; compose: compose
compose -&gt; script: pg-data
script -&gt; ansible: backup-cron
--- build order
1: vm(terraform)
2: dns-api(terraform) dns-www(terraform) deploy-user(cloud-init)
3: ssh-login(ansible) firewall(ansible) pkg-nginx(ansible) pkg-docker(ansible) tls-cert(ansible) db-password(human)
4: nginx-site(ansible) compose(compose)
5: pg-data(script)
6: backup-cron(ansible)</div>
<p>Phần <code>handoffs</code> (bàn giao: mục bên phải cần một thứ do chủ bên trái làm) là nơi hay vỡ nhất. <code>terraform -&gt; cloud-init</code>: Terraform phải đưa được user data cho máy mới. <code>cloud-init -&gt; ansible</code>: Ansible chỉ vào được khi user và khoá SSH đã có. <code>script -&gt; ansible</code>: lịch sao lưu chỉ có nghĩa khi đã có dữ liệu. Mỗi dòng ở đó là một câu cần viết trong README: "đầu ra của bên này là gì, bên kia đọc nó ở đâu".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Máy (terraform)</div><div class="lz-nsub">Không cần mục nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DNS (terraform) và user đầu tiên (cloud-init)</div><div class="lz-nsub">Cần máy đã tồn tại.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">SSH, tường lửa, gói, chứng chỉ (ansible); mật khẩu (người)</div><div class="lz-nsub">Cần đăng nhập được.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cấu hình nginx (ansible) và các container (compose)</div><div class="lz-nsub">Cần gói và bí mật.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Dữ liệu (script)</div><div class="lz-nsub">Phục hồi từ bản sao lưu vào cơ sở dữ liệu đang chạy.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Lịch sao lưu (ansible)</div><div class="lz-nsub">Bật cuối cùng.</div></div></div>
</div>
<p>Thứ tự này suy ra từ <code>depends_on</code>. Nó không biết các lời khuyên an toàn, ví dụ chỉ trỏ DNS thật sang máy mới <em>sau khi</em> đã thử xong. Và test phải xanh:</p>
<div class="out">$ node --test ban-do.test.mjs
✔ every item has exactly one owner (0.689209ms)
✔ no data item belongs to a tool that can delete and recreate it (0.084833ms)
✔ no id appears twice (0.114625ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.604083</div>

<h3>Trước PR 1: mỗi PR một nhánh, một ghi chú, một lần gộp</h3>
<p>Lab này không có máy chủ Git, nên "pull request" ở đây là: một <strong>nhánh</strong> (branch — đường làm việc riêng), một <strong>commit</strong> (bản chụp được lưu lại) mang ghi chú ba dòng, rồi một lần <strong>merge</strong> (gộp) về <code>main</code>. Rubric chấm đúng phần lịch sử này. Trước hết commit mã khởi đầu (phần Chuẩn bị, phần A và B, <code>tf/main.tf</code>), để mỗi PR chỉ hiện thay đổi của riêng nó. Nếu Git hỏi bạn là ai, đặt <code>git config user.name</code> và <code>git config user.email</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Tạo nhánh</span><span class="lz-d"><code>git switch -c pr-N</code>, trước khi sửa bất cứ gì.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Làm PR</span><span class="lz-d">Sửa, plan, qua cổng, và apply nếu PR đó yêu cầu.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Commit</span><span class="lz-d">Đổi gì, plan nói gì, quay lui ra sao.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Gộp</span><span class="lz-d">Về <code>main</code> bằng <code>--no-ff</code>, để PR nào cũng còn nhìn thấy.</span></div>
</div>
<pre><code class="language-bash"># làm một lần, trước PR 1 (trong ~/iac-lab/lab-1)
git add -A
git status --short      # KHÔNG được có state, tfplan, plan.json hay node_modules
git commit -m "starter code, parts A and B"

# mẫu cho mọi PR, viết cho PR 1
git switch -c pr-1
# ... sửa, plan, qua cổng, apply (xem PR 1 bên dưới) ...
git add map/ban-do.yml
git commit -m "PR 1: say the api record is proxied" -m "Changed: desired of dns-api in map/ban-do.yml
Plan: 0 to add, 1 to change, 0 to destroy
Rollback: git revert this commit, plan, apply"
git switch main
git merge --no-ff pr-1 -m "Merge PR 1"</code></pre>
<p><code>-m</code> đầu là tiêu đề; <code>-m</code> thứ hai chứa ba dòng (dấu ngoặc kép để mở qua nhiều dòng): <code>Changed</code> là đổi gì, <code>Plan</code> là plan nói gì, <code>Rollback</code> là quay lui ra sao. Ở đây bạn apply trên nhánh rồi mới gộp, một trong hai thứ tự đã bàn ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">bài 1.4</a>. <code>--no-ff</code> buộc tạo commit gộp kể cả khi Git chỉ cần đẩy <code>main</code> tiến lên.</p>
<table><thead><tr><th>PR</th><th><code>git add</code> gì</th><th>Có apply?</th></tr></thead><tbody>
<tr><td>1</td><td><code>map/ban-do.yml</code></td><td>Có</td></tr>
<tr><td>2</td><td><code>map/cong-plan.mjs</code> (không tệp nào đổi image)</td><td>Không</td></tr>
<tr><td>3</td><td><code>tf/main.tf tf/moved.tf</code></td><td>Có</td></tr>
<tr><td>4</td><td><code>map/ban-do.yml</code></td><td><code>state rm</code>, rồi apply phần output</td></tr>
</tbody></table>

<h3>PR 1 — một dấu phẩy làm plan "không đổi gì"</h3>
<p>Không phải chép gì: Terraform đọc thẳng <code>map/ban-do.yml</code>. Vẫn đứng ở <code>main</code>, dựng hạ tầng tập trong <code>tf/</code>:</p>
<pre><code class="language-bash">terraform init
terraform apply          # đọc plan, rồi gõ yes: 3 to add
terraform plan -detailed-exitcode ; echo $?</code></pre>
<div class="out">Plan: 3 to add, 0 to change, 0 to destroy.
…
No changes. Your infrastructure matches the configuration.</div>
<p>Giờ làm PR đầu tiên: <code>git switch -c pr-1</code>, rồi trong <code>map/ban-do.yml</code> sửa <code>desired</code> của <code>dns-api</code> thành <code>api points to the server, proxied</code> (gõ thẳng, không ngoặc kép), rồi plan từ <code>tf/</code>:</p>
<pre><code class="language-bash">terraform plan -out=tfplan</code></pre>
<div class="out">No changes. Your infrastructure matches the configuration.</div>
<p>Bạn vừa sửa tệp mà Terraform bảo không đổi gì. Sang <code>map/</code>, hỏi bộ soát về chính tệp vừa sửa:</p>
<div class="out">$ node kiem-ban-do.mjs ban-do.yml
ERROR dns-api: unknown field "proxied"
RISK  pg-data: restore never tested
14 items, 1 errors
[exit 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dấu phẩy trong YAML một dòng.</strong> Trong kiểu viết <code>{ khoá: giá trị, … }</code>, dấu phẩy ngăn các trường. <code>desired: api points to the server, proxied</code> thành hai trường: <code>desired</code> giữ nguyên chữ cũ, và một trường rỗng tên <code>proxied</code>. Tệp vẫn hợp lệ, Terraform vẫn chạy, và "No changes" trông như tin vui. Cách tránh: bọc chuỗi trong ngoặc kép, cho máy soát từ chối trường lạ, và nghi ngờ mọi plan trống sau khi bạn cố ý sửa.</p></div>
<p>Sửa thành <code>desired: "api points to the server, proxied"</code> rồi plan lại:</p>
<div class="out">  # terraform_data.record["dns-api"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "43e99f71-91e7-e008-c468-11cfcf464253"
      ~ input  = {
          ~ desired   = "api points to the server" -&gt; "api points to the server, proxied"
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - desired   = "api points to the server"
          - server_id = "76e80f24-c011-f1a4-2916-3b877174dc9c"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Dấu <code>~</code>: sửa tại chỗ, <code>id</code> giữ nguyên. Với tệp plan vừa lưu, xuất JSON và cho qua cổng (viết ở PR 2; chưa có thì tạm bỏ dòng này), rồi apply đúng tệp đó:</p>
<pre><code class="language-bash">terraform show -json tfplan &gt; plan.json
node ../map/cong-plan.mjs plan.json
terraform apply tfplan</code></pre>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../map/cong-plan.mjs plan.json
pass  update        terraform_data.record["dns-api"]
GATE OK
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.</div>
<p>Đóng PR 1 bằng commit và merge như khối mẫu ở trên. Chạy lệnh <code>git</code> từ thư mục lab (<code>cd ..</code>), vì đường dẫn bắt đầu bằng <code>map/</code> và <code>tf/</code>.</p>

<h3>PR 2 — đổi image: cổng phải dừng lại</h3>
<p><code>git switch -c pr-2</code>. Thử image mới mà không sửa tệp Terraform nào, bằng <code>-var</code>:</p>
<pre><code class="language-bash">terraform plan -out=tfplan -var image=ubuntu-24.04-v2</code></pre>
<div class="out">  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "76e80f24-c011-f1a4-2916-3b877174dc9c" -&gt; (known after apply)
      ~ input            = "ubuntu-24.04-v1" -&gt; "ubuntu-24.04-v2"
      ~ output           = "ubuntu-24.04-v1" -&gt; (known after apply)
      ~ triggers_replace = "ubuntu-24.04-v1" -&gt; "ubuntu-24.04-v2"
    }

Plan: 1 to add, 2 to change, 1 to destroy.</div>
<p>Máy là <code>-/+</code>. Hai bản ghi DNS cũng đổi (<code>~</code>) vì chúng trỏ vào <code>id</code> của máy (đoạn trích trên đã cắt phần đó; output của cổng bên dưới cho thấy). Một dòng đổi, ba tài nguyên bị đụng. <strong>Việc của bạn:</strong> viết <code>cong-plan.mjs</code> đọc <code>resource_changes</code> trong JSON, in mỗi thay đổi, thoát mã 2 nếu có <code>delete</code> mà địa chỉ không nằm trong biến môi trường <code>ALLOW_DELETE</code>.</p>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../map/cong-plan.mjs plan.json
pass  update        terraform_data.record["dns-api"]
pass  update        terraform_data.record["dns-www"]
STOP  delete+create terraform_data.server
BLOCKED: 1 delete(s) need approval
[exit 2]</div>
<p>Khi người review đã đồng ý, duyệt <em>đích danh</em>:</p>
<div class="out">$ ALLOW_DELETE=terraform_data.server node ../map/cong-plan.mjs plan.json
pass  update        terraform_data.record["dns-api"]
pass  update        terraform_data.record["dns-www"]
pass  delete+create terraform_data.server
GATE OK</div>
<p>Đừng apply plan này; ta chỉ tập đọc nó. Với máy thật, trước khi duyệt phải trả lời được: dữ liệu trên đĩa máy cũ đi đâu, và người dùng thấy gì trong lúc máy cũ đã xoá mà máy mới chưa xong.</p>
<p><strong>PR 2 ghi gì</strong> khi không sửa tệp Terraform và không apply: commit chứa cái cổng vừa viết, và ghi chú nói đúng như vậy. "Quay lui: chưa apply gì cả" là một câu trả lời đầy đủ. Nếu bạn đã commit cổng từ trước, dùng <code>git commit --allow-empty</code> (commit có ghi chú mà không đổi tệp nào) với ba dòng đó.</p>
<div class="out">$ git add map/cong-plan.mjs
$ git commit -m "PR 2: add the plan gate" -m "Changed: new map/cong-plan.mjs; image NOT changed (tried with -var only)
Plan: with image v2, 1 to add, 2 to change, 1 to destroy; gate BLOCKED
Rollback: git revert this commit; nothing was applied"
[pr-2 ea5914e] PR 2: add the plan gate
 1 file changed, 17 insertions(+)
 create mode 100644 map/cong-plan.mjs
$ git switch main
Switched to branch 'main'
$ git merge --no-ff pr-2 -m "Merge PR 2"
Merge made by the 'ort' strategy.
 map/cong-plan.mjs | 17 +++++++++++++++++
 1 file changed, 17 insertions(+)
 create mode 100644 map/cong-plan.mjs</div>
<p>Chuyện thật về một lệnh xoá nhiều hơn ý định: theo bản tóm tắt chính thức của AWS về sự cố S3 vùng us-east-1 tháng 2/2017, một tham số đầu vào của lệnh bị gõ sai, và số máy chủ bị gỡ lớn hơn dự định. Sau đó AWS sửa công cụ để gỡ chậm hơn và chặn việc gỡ xuống dưới mức tối thiểu của một hệ con. Bài học cho cổng của bạn: chốt an toàn nên nằm trong công cụ, đừng chỉ trông vào người gõ cẩn thận.</p>

<h3>PR 3 — đổi tên mà không xoá</h3>
<p><code>git switch -c pr-3</code>. Trong <code>tf/main.tf</code>, đổi <code>resource "terraform_data" "record"</code> thành <code>"dns"</code>. Chỉ là cái tên cho dễ đọc. Plan rồi cho qua cổng:</p>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../map/cong-plan.mjs plan.json
pass  create        terraform_data.dns["dns-api"]
pass  create        terraform_data.dns["dns-www"]
STOP  delete        terraform_data.record["dns-api"]
STOP  delete        terraform_data.record["dns-www"]
BLOCKED: 2 delete(s) need approval
[exit 2]</div>
<p>Với Terraform, địa chỉ là chứng minh thư của tài nguyên. Địa chỉ cũ biến mất khỏi mã nghĩa là "xoá"; địa chỉ mới xuất hiện nghĩa là "tạo". <strong>Việc của bạn:</strong> thêm khối <code>moved</code> vào <code>tf/moved.tf</code> để nói "hai cái này là một".</p>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../map/cong-plan.mjs plan.json
pass  no-op         terraform_data.dns["dns-api"] (moved from terraform_data.record["dns-api"])
pass  no-op         terraform_data.dns["dns-www"] (moved from terraform_data.record["dns-www"])
GATE OK
$ terraform apply tfplan

Apply complete! Resources: 0 added, 0 changed, 0 destroyed.</div>
<p><code>0 added, 0 changed, 0 destroyed</code>: chỉ sổ state đổi địa chỉ. <code>moved</code> nằm trong mã nên đi qua PR như mọi thay đổi. Học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</p>
<p>Commit rồi merge. Nghĩ kỹ dòng thứ ba: đã apply rồi, <code>git revert</code> trơn sẽ bỏ <code>moved.tf</code> và trả lại tên cũ, mà Terraform hiểu là xoá và tạo mới.</p>
<div class="out">$ git add tf/main.tf tf/moved.tf
$ git commit -m "PR 3: rename record to dns" -m "Changed: resource name in tf/main.tf, new tf/moved.tf
Plan: 0 to add, 0 to change, 0 to destroy (2 moved)
Rollback: rename back AND flip moved.tf; a plain revert would delete and create"</div>

<h3>PR 4 — bàn giao chủ: "quên" khác "xoá"</h3>
<p><code>git switch -c pr-4</code>. Đội nền tảng nhận quản <code>dns-www</code>. Bản đồ phải nói thật, nên bạn sửa mục đó trong <code>map/ban-do.yml</code> thành <code>owner: external, why: platform team manages it now</code>. Plan:</p>
<div class="out">  # terraform_data.dns["dns-www"] will be destroyed
  # (because key ["dns-www"] is not in for_each map)
  - resource "terraform_data" "dns" {
      - id     = "b1217be9-0a46-73bb-6f5c-9e4b48325b36" -&gt; null
      - input  = {
          - desired   = "www points to the server"
          - server_id = "76e80f24-c011-f1a4-2916-3b877174dc9c"
        } -&gt; null
      - output = {
          - desired   = "www points to the server"
          - server_id = "76e80f24-c011-f1a4-2916-3b877174dc9c"
        } -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.</div>
<div class="out">$ terraform show -json tfplan &gt; plan.json
$ node ../map/cong-plan.mjs plan.json
STOP  delete        terraform_data.dns["dns-www"]
BLOCKED: 1 delete(s) need approval
[exit 2]</div>
<p>Đây là chỗ nhiều người mới làm sập thật. Bạn chỉ muốn nói "không phải việc của tôi nữa". Terraform hiểu: "thứ này tôi quản, nay không còn trong mô tả, vậy xoá". Với bản ghi DNS thật, xoá là website mất tên.</p>
<table><thead><tr><th>Bạn muốn</th><th>Cách làm</th><th>Vật thật</th></tr></thead><tbody>
<tr><td>Bỏ hẳn tài nguyên</td><td>Xoá khỏi mã, apply</td><td>Bị xoá</td></tr>
<tr><td>Chỉ thôi quản (từng phần tử được, có ở 1.5.7)</td><td><code>terraform state rm</code> (gỡ khỏi sổ)</td><td>Còn nguyên</td></tr>
<tr><td>Thôi quản cả một khối resource, có review (Terraform ≥ 1.7)</td><td>Khối <code>removed</code> với <code>destroy = false</code></td><td>Còn nguyên</td></tr>
</tbody></table>
<p><code>state rm</code> sửa thẳng state, không đi qua plan. Ở đội thật: báo cả đội, sao lưu state trước, và làm đúng lúc gộp thay đổi mã.</p>
<pre><code class="language-bash">terraform state rm 'terraform_data.dns["dns-www"]'
terraform state list</code></pre>
<div class="out">$ terraform state rm 'terraform_data.dns["dns-www"]'
Removed terraform_data.dns["dns-www"]
Successfully removed 1 resource instance(s).
$ terraform state list
terraform_data.dns["dns-api"]
terraform_data.server</div>
<p>Plan lần này không còn dòng xoá nào, nhưng vẫn thoát mã 2 vì output <code>not_for_terraform</code> có thêm một tên. Apply để ghi output, rồi plan lại mới sạch:</p>
<div class="out">You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.
[exit 2]
…
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
…
$ terraform plan -detailed-exitcode
…
No changes. Your infrastructure matches the configuration.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đã <code>state rm</code> là xong.</strong> State chỉ quên; mã mới là thứ quyết định. Nếu một đồng nghiệp apply từ nhánh cũ (mã vẫn ghi <code>owner: terraform</code>), Terraform thấy mã đòi một thứ mà sổ không có, và đề xuất <em>tạo thêm một cái nữa</em>:</p></div>
<div class="out">  # terraform_data.dns["dns-www"] will be created
…
Plan: 1 to add, 0 to change, 0 to destroy.</div>
<p>Với dịch vụ thật, "tạo thêm" có thể báo lỗi trùng tên, hoặc sinh ra bản thứ hai. Cả hai đều tệ. Gộp thay đổi mã ngay, và đừng apply từ nhánh chưa cập nhật.</p>
<p>Commit rồi merge PR 4. Dòng <code>Rollback</code> của nó dài hơn các PR trước, vì <code>git revert</code> một mình không lấy lại được bản ghi (cách làm ở ngay dưới). Sau đó xem lại cả lịch sử; <code>git log</code> không có <code>--oneline</code> sẽ hiện đủ ba dòng của từng PR. Mã commit trên máy bạn sẽ khác.</p>
<div class="out">$ git commit -m "PR 4: hand dns-www to the platform team" -m "Changed: dns-www is now owner external in map/ban-do.yml
Plan: 1 to destroy before state rm; after it, only an output change
Rollback: agree with the platform team, revert the code (no apply yet), import the record, plan must show no create/destroy"
…
$ git log --oneline --graph
*   c28bc43 Merge PR 4
|&#92;  
| * d9c94d1 PR 4: hand dns-www to the platform team
|/  
*   3d53a62 Merge PR 3
|&#92;  
| * 3b521be PR 3: rename record to dns
|/  
*   04031f5 Merge PR 2
|&#92;  
| * ea5914e PR 2: add the plan gate
|/  
*   a3777b4 Merge PR 1
|&#92;  
| * e4fa253 PR 1: say the api record is proxied
|/  
* e16b579 starter code, parts A and B</div>
<h4>Quay lui PR 4: mã trước, import sau, apply cuối</h4>
<p>Revert mã làm Terraform <em>đòi lại</em> bản ghi, còn import (nhận quản một thứ có sẵn) ghi bản ghi thật vào state. Phải có đích trong mã rồi mới import được:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thống nhất chủ</span><span class="lz-d">Đội nền tảng đồng ý thôi quản bản ghi này.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhánh + revert</span><span class="lz-d">Tạo nhánh, revert commit PR 4. CHƯA apply: lúc này plan đòi tạo thêm một bản ghi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Import</span><span class="lz-d">Đưa bản ghi có sẵn vào state bằng ID của nó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đọc plan</span><span class="lz-d">Không được có create hay destroy cho bản ghi đó. Có thì dừng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Apply rồi merge</span><span class="lz-d">Chỉ apply nếu plan còn thay đổi (output, hoặc update bạn đã đọc và chấp nhận), rồi merge.</span></div>
</div>
<p>Vì sao không import trước? Khi mã còn ghi <code>owner: external</code>, <code>dns-www</code> không có trong <code>for_each</code>. Khối <code>import</code> (trong mã, từ 1.5) không có đích trong cấu hình nên báo lỗi. Còn nếu lệnh <code>terraform import</code> đưa được bản ghi vào state, plan/apply kế tiếp sẽ đề xuất xoá chính bản ghi thật đó. Thử trên lab này với 1.5.7, lệnh in "Import successful!" nhưng <code>terraform state list</code> không có <code>dns-www</code>, nên đừng tin riêng dòng báo thành công.</p>
<p>Lấy ID <em>trước khi</em> cần đến nó: với lab, ID nằm trong dòng <code>Creation complete ... [id=...]</code> của lần apply đầu (dòng của <code>record["dns-www"]</code>, tên trước PR 3; đổi tên không đổi ID); thay <code>&lt;id&gt;</code> bằng giá trị đó. Với DNS thật, dùng địa chỉ resource và định dạng ID mà tài liệu provider quy định.</p>
<pre><code class="language-bash">git switch -c undo-pr-4
git revert --no-edit HEAD^2   # HEAD đang là "Merge PR 4"; HEAD^2 là commit của PR 4
cd tf
terraform import 'terraform_data.dns["dns-www"]' &lt;id&gt;
terraform plan</code></pre>
<p>Muốn tự thử thì làm trên một bản sao của cả thư mục lab (gồm cả state), để phần Thực hành phía sau không bị lệch. Kết quả diễn tập trên bản sao:</p>
<div class="out">$ terraform import 'terraform_data.dns["dns-www"]' b1217be9-0a46-73bb-6f5c-9e4b48325b36
terraform_data.dns["dns-www"]: Importing from ID "b1217be9-0a46-73bb-6f5c-9e4b48325b36"...
terraform_data.dns["dns-www"]: Import prepared!
  Prepared terraform_data for import
terraform_data.dns["dns-www"]: Refreshing state... [id=b1217be9-0a46-73bb-6f5c-9e4b48325b36]

Import successful!
…
  # terraform_data.dns["dns-www"] will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "b1217be9-0a46-73bb-6f5c-9e4b48325b36"
      + input  = {
          + desired   = "www points to the server"
          + server_id = "76e80f24-c011-f1a4-2916-3b877174dc9c"
        }
      + output = (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Không có create, không có destroy. Còn <code>1 to change</code> vì <code>terraform_data</code> khi import chỉ nhận ID, chưa có <code>input</code>; apply sẽ ghi nó vào state. Với DNS thật, một dòng update có thể sửa bản ghi đang chạy: so từng thuộc tính, sửa mã cho khớp thực tế nếu cần, rồi mới apply.</p>

<h3>Gợi ý — đọc từng bậc một</h3>
<p>Tự làm ít nhất 30 phút. Kẹt mới đọc bậc 1, vẫn kẹt mới đọc tiếp.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>Mỗi dòng trong <code>hoi-tu.sh</code> trả lời hai câu theo thứ tự: "đã đúng chưa?" rồi mới "đang ở chế độ apply không?".</li>
<li>Đối chiếu bản đồ với bảng kiểm kê theo cả hai chiều.</li>
<li>Cổng plan không cần hiểu tài nguyên là gì. Nó chỉ cần biết hành động nào và địa chỉ nào.</li>
</ul>
<h4>Bậc 2 — công cụ</h4>
<ul>
<li>Bash: một hàm cho "tệp phải có nội dung này", một hàm cho "tệp không được tồn tại", một biến đếm.</li>
<li>Node: một bảng <code>ALLOWED</code> tầng → danh sách chủ; <code>typeof owner !== 'string'</code> bắt trường hợp hai chủ.</li>
<li>JSON của plan: mỗi phần tử <code>resource_changes</code> có <code>address</code> và <code>change.actions</code>; thay thế là hai hành động <code>delete</code> và <code>create</code>. Phần tử đã <code>moved</code> có thêm <code>previous_address</code>.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>Điều kiện bỏ qua: <code>[[ -f "$1" &amp;&amp; "$(cat "$1")" == "$2" ]]</code>.</li>
<li>Thứ tự dựng: lặp, mỗi vòng lấy các mục có mọi <code>depends_on</code> đã nằm trong tập "xong"; một vòng không lấy được gì nghĩa là phụ thuộc vòng tròn.</li>
<li><code>moved { from = terraform_data.record  to = terraform_data.dns }</code>, mỗi đối số một dòng.</li>
</ul>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody>
<tr><td><code>hoi-tu.sh</code> idempotent, <code>plan</code> không sửa gì, mã thoát đúng</td><td>Chạy như phần A; <code>shellcheck</code> nếu có</td><td>2</td></tr>
<tr><td>Bộ soát bắt đủ sáu loại lỗi</td><td>Chạy trên <code>ban-do-nhap.yml</code></td><td>2</td></tr>
<tr><td>Bản đồ đúng: 0 lỗi, test xanh, giải thích được hai chỗ bàn giao</td><td>Chạy + hỏi miệng</td><td>2</td></tr>
<tr><td>Cổng chặn <code>-/+</code> và <code>-</code>, chỉ cho qua địa chỉ được nêu tên</td><td>PR 2</td><td>1</td></tr>
<tr><td>Đổi tên với 0 destroy</td><td>PR 3</td><td>1</td></tr>
<tr><td>Bàn giao mà không xoá; nói được rủi ro của nhánh cũ</td><td>PR 4</td><td>1</td></tr>
<tr><td>Mỗi PR có ghi chú ba dòng: đổi gì, plan nói gì, quay lui ra sao</td><td><code>git log --graph</code>: bốn commit PR, đều đã gộp, mỗi cái đủ ba dòng</td><td>1</td></tr>
</tbody></table>
<p>Từ 8 điểm là đạt. Commit tệp state, tệp plan hoặc giá trị bí mật thì làm lại phần đó, bất kể tổng điểm.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Cho bộ soát bắt <code>id</code> trùng và <code>depends_on</code> trỏ tới mục không tồn tại.</li>
<li>Cho cổng cảnh báo khi một tài nguyên có tên bắt đầu bằng <code>dns</code> bị <code>update</code>: sửa tại chỗ cũng có thể làm mất dịch vụ.</li>
<li>Nếu bạn có Terraform ≥ 1.7: thử khối <code>removed</code> trên một bản sao của thư mục. Tài liệu minh hoạ <code>from</code> là địa chỉ cả khối resource, và bạn phải xoá khối <code>resource "terraform_data" "dns"</code> khỏi mã.</li>
</ul>
<pre><code class="language-hcl">removed {
  from = terraform_data.dns

  lifecycle {
    destroy = false
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn là Terraform 1.5.7, chưa có khối <code>removed</code>) — trên máy bạn, cần thấy:</strong> plan nói các bản ghi sẽ thôi được quản mà không bị huỷ; đoạn trên mới qua <code>terraform fmt -check</code>. <strong>Đạt khi:</strong> sau apply, <code>terraform state list</code> không còn dòng <code>terraform_data.dns</code>.</p></div>

<h3>🛠 Mốc dự án 1: bản đồ cấp phát/cấu hình cho đề tài của bạn</h3>
<p>Mở lại <code>kiem-ke.yml</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-2-lab">Mốc 0</a>. Mỗi mục trong đó nhận một dòng trong <code>ban-do.yml</code>.</p>
<table><thead><tr><th>Đề tài</th><th>Câu khó nhất phải quyết</th></tr></thead><tbody>
<tr><td>LabFlow (đề mặc định)</td><td>Dữ liệu IoT và PostgreSQL ở tầng <code>data</code>; khoá trợ lý AI do ai đặt lên máy</td></tr>
<tr><td>Web đồ án nhóm SWP391</td><td>Tên miền đứng tên một bạn: <code>external</code>, ghi lý do và cách liên hệ</td></tr>
<tr><td>Blog / portfolio</td><td>Bucket ảnh và DNS là <code>provision</code>; ảnh bên trong bucket là <code>data</code></td></tr>
<tr><td>API Node.js có dev và prod</td><td>Thứ nào giống nhau hai môi trường, thứ nào chỉ khác giá trị</td></tr>
<tr><td>Dịch vụ Spring Boot sau nginx</td><td>Bản JDK: đóng vào ảnh container hay cài lên máy — chỉ một chủ</td></tr>
<tr><td>Phòng lab tại nhà</td><td>Máy ảo tạo bằng gì; phần nào Ansible làm lại được</td></tr>
<tr><td>Tự chọn</td><td>Ít nhất một mục cho mỗi tầng bạn dùng, và nói rõ tầng không dùng</td></tr>
</tbody></table>
<p>Nộp trong thư mục <code>moc-1/</code> của repo dự án. Nó giữ đúng bố cục <code>map/</code> và <code>tf/</code> như lab, nên <code>main.tf</code> vẫn tìm thấy <code>../map/ban-do.yml</code>:</p>
<table><thead><tr><th>Tệp trong <code>moc-1/</code></th><th>Lấy từ đâu</th></tr></thead><tbody>
<tr><td><code>map/kiem-ke.yml</code></td><td>Chép bảng kiểm kê Mốc 0 của bạn. Bộ soát đọc tệp này từ thư mục đang đứng</td></tr>
<tr><td><code>map/ban-do.yml</code></td><td>Bạn tự viết: phủ mọi mục của bảng kiểm kê</td></tr>
<tr><td><code>map/kiem-ban-do.mjs</code>, <code>map/ban-do.test.mjs</code>, <code>map/cong-plan.mjs</code></td><td>Chép từ lab</td></tr>
<tr><td><code>tf/main.tf</code></td><td>Chép từ lab, bản sau PR 3 (không cần <code>moved.tf</code>: ở đây không có state cũ)</td></tr>
<tr><td><code>package.json</code> có <code>js-yaml</code></td><td><code>npm install js-yaml@4</code>; commit cả <code>package-lock.json</code></td></tr>
<tr><td><code>QUYET-DINH.md</code></td><td>Bản ghi quyết định, một trang: công cụ cho từng tầng; một công cụ đã cân nhắc mà không chọn và vì sao; thứ cố ý để làm tay; khi nào xem lại</td></tr>
</tbody></table>
<p>Đứng ở gốc repo dự án:</p>
<pre><code class="language-bash"># tệp lab ở ~/iac-lab/lab-1, bảng Mốc 0 của bạn ở moc-0/
mkdir -p moc-1/map moc-1/tf
cp moc-0/kiem-ke.yml moc-1/map/
cp ~/iac-lab/lab-1/map/{kiem-ban-do.mjs,ban-do.test.mjs,cong-plan.mjs} moc-1/map/
cp ~/iac-lab/lab-1/tf/main.tf moc-1/tf/
cd moc-1
npm init -y
npm install js-yaml@4
printf '%s&#92;n' node_modules/ .terraform/ '*.tfstate*' tfplan plan.json &gt; .gitignore</code></pre>
<div class="callout warn"><p><strong><code>main.tf</code> giả định máy có id <code>vm</code>.</strong> Dòng <code>if item.owner == "terraform" &amp;&amp; item.id != "vm"</code> loại cái máy ra khỏi danh sách bản ghi DNS. Đề tài của bạn đặt id khác (ví dụ <code>server</code>) thì phải sửa <code>"vm"</code> ở dòng lọc đó, không thì cái máy bị tính thêm lần nữa như một bản ghi.</p></div>
<p>Sau đó mở một pull request đổi một mục, mô tả có đoạn plan của <code>tf/main.tf</code> và kết quả cổng. Trước hết chạy <code>terraform init</code> và <code>terraform apply</code> trong <code>moc-1/tf/</code> rồi commit, để có cái mà so. Rồi tạo nhánh, sửa <code>desired</code> của một mục có chủ <code>terraform</code> (không phải cái máy), và plan. Không có mục nào như vậy thì sửa mục khác và giải thích vì sao plan không đổi tài nguyên nào.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi:</strong> trong <code>moc-1/map/</code>, <code>node kiem-ban-do.mjs ban-do.yml</code> thoát mã 0 và <code>node --test ban-do.test.mjs</code> xanh; mọi mục <code>human</code> hoặc <code>external</code> có <code>why</code>; không giá trị bí mật nào trong lịch sử Git. Xong thì gắn tag <code>moc-1</code>. Mốc 2 sẽ viết cấu hình Terraform đầu tiên cho đúng phần <code>terraform</code> trong bản đồ này.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Bản đồ này thường nằm trong tài liệu kiến trúc hay README của repo hạ tầng, có khi là bảng RACI (ai làm, ai chịu trách nhiệm, ai được hỏi, ai được báo). Cùng ý: mỗi thứ một chủ.</li>
<li>Ở dự án outsourcing (làm phần mềm cho khách), khách thường tự quản một phần: tài khoản cloud, DNS, chứng chỉ. Ghi chúng là <code>external</code> kèm người liên hệ, đừng "tiện tay" đưa vào state của đội mình.</li>
<li>Mọi thay đổi qua PR có plan đính kèm; apply từ CI có người duyệt; state ở xa, có khoá và mã hoá, ít người đọc được. Học ở chương 4 và 11.</li>
<li>Tuần đầu của intern: được giao đọc một repo Terraform/Ansible của người khác và trả lời "cái này do ai lo". Hãy hỏi: state ở đâu, lệnh nào em được chạy, môi trường nào.</li>
<li>Góc kẻ xấu: bản đồ cho biết máy mở cổng nào, bí mật nằm đâu — giữ trong repo riêng tư. Một PR sửa <code>cong-plan.mjs</code> hoặc đặt sẵn <code>ALLOW_DELETE</code> trong pipeline là cách vô hiệu cổng, nên tệp của cổng cũng phải có người sở hữu review (CODEOWNERS, xem <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4</a>).</li>
</ul>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<p>cuongthai.com là một VPS chạy Docker Compose, deploy bằng script. Áp bản đồ vào nó: DNS và R2 ở Cloudflare là <code>provision</code> (hiện làm tay); Docker và thiết lập SSH trên VPS là <code>configure</code>; kéo ảnh và tráo container là <code>deploy</code>; PostgreSQL là <code>data</code>; tệp <code>.env</code> là bí mật do người đặt. Hai chuyện đã xảy ra cho thấy cột "chủ" đáng giá ở đâu: script deploy từng không bao giờ đưa thay đổi nginx lên vì tệp nằm ngoài ảnh (việc không có chủ), và tệp SSH <code>70-…</code> thua <code>50-cloud-init</code> (hai nơi cùng đặt một thiết lập).</p>
<p>Với một người và một máy, bản đồ một trang và script rõ ràng có thể đủ lâu dài. Đáng đưa Terraform vào khi bản ghi DNS và bucket nhiều tới mức bạn không còn nhớ vì sao chúng tồn tại; đáng đưa Ansible vào khi phải dựng máy thứ hai. Đừng viết cổng plan cho một hạ tầng bạn chưa viết.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Terraform khác Ansible thế nào?"</strong> Trả lời mẫu: "Terraform chủ yếu tạo tài nguyên qua API và giữ state; Ansible chủ yếu chỉnh bên trong máy qua SSH theo danh sách task. Em chọn theo tầng." Đào sâu: "Vì sao bỏ một task khỏi playbook mà gói vẫn còn trên máy?" — Ansible không giữ sổ những gì nó từng tạo. Lỗi hay gặp: nói hai công cụ hoàn toàn không làm được việc của nhau.</p>
<p><strong>2. (Intern → 1 năm) "Plan hiện 1 to destroy, em làm gì?"</strong> Trả lời mẫu: "Dừng, xem địa chỉ nào và lý do Terraform ghi ngay dưới tên nó, so với mô tả PR. Chưa rõ thì không apply." Đào sâu: "Những nguyên nhân nào?" — bỏ khỏi mã, bỏ khoá <code>for_each</code>, đổi tên, đổi thuộc tính buộc thay mới. Lỗi hay gặp: "chắc nó tạo lại thôi" mà không hỏi dữ liệu đi đâu.</p>
<p><strong>3. (1–2 năm) "Chuyển một tài nguyên sang state của đội khác mà không gián đoạn?"</strong> Trả lời mẫu: "Thống nhất thời điểm, sao lưu state, gỡ khỏi state bên này (<code>state rm</code> hoặc <code>removed</code> với <code>destroy = false</code>), bên kia import (nhận quản thứ có sẵn), rồi cả hai chạy plan phải sạch." Đào sâu: "Vì sao không để cả hai cùng quản một lúc?" — hai chủ sẽ ghi đè nhau. Lỗi hay gặp: xoá khỏi mã rồi apply.</p>
<p><strong>4. (3 năm trở lên) "Đặt chốt an toàn cho apply thế nào?"</strong> Trả lời mẫu: "Nhiều lớp: review plan, kiểm tự động trên JSON của plan, <code>prevent_destroy</code> cho thứ giữ dữ liệu, quyền hẹp cho tài khoản chạy apply, sao lưu đã phục hồi thử." Đào sâu: "Cổng đọc plan bỏ sót gì?" — sửa tại chỗ gây hại, provisioner chạy lệnh, thay đổi ngoài Terraform. Lỗi hay gặp: tin một công cụ quét là đủ.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>hoi-tu.sh</h4>
<pre><code class="language-bash">#!/usr/bin/env bash
# Đưa thư mục tập "may/" về trạng thái mong muốn. Dùng: ./hoi-tu.sh plan|apply
set -euo pipefail
mode="&#36;{1:?usage: ./hoi-tu.sh plan|apply}"
case "$mode" in plan | apply) ;; *) echo "unknown mode: $mode" &gt;&amp;2 &amp;&amp; exit 1 ;; esac
changes=0

ensure_file() { # đường dẫn, nội dung mong muốn
  if [[ -f "$1" &amp;&amp; "$(cat "$1")" == "$2" ]]; then
    echo "ok      $1"
    return
  fi
  changes=$((changes + 1))
  echo "change  $1"
  if [[ "$mode" == apply ]]; then
    mkdir -p "$(dirname "$1")"
    printf '%s&#92;n' "$2" &gt;"$1"
  fi
}

ensure_absent() { # đường dẫn
  if [[ ! -e "$1" ]]; then
    echo "ok      $1 (absent)"
    return
  fi
  changes=$((changes + 1))
  echo "remove  $1"
  if [[ "$mode" == apply ]]; then rm -f "$1"; fi
}

ensure_file may/sancau.conf "client_max_body_size 10m;"
ensure_file may/cron.d/pg-backup "0 2 * * * deploy /opt/sancau/backup.sh"
ensure_absent may/default.conf

echo "$mode: $changes change(s)"
# Giống terraform plan -detailed-exitcode: 2 nghĩa là "còn việc phải làm".
if [[ "$mode" == plan &amp;&amp; "$changes" -gt 0 ]]; then exit 2; fi</code></pre>
<p>Giới hạn: <code>$(cat …)</code> bỏ các dòng trống cuối tệp nên script không thấy khác biệt đó; nó không kiểm quyền và chủ sở hữu tệp.</p>
<h4>kiem-ban-do.mjs</h4>
<pre><code class="language-javascript">// Bộ soát tham khảo: độ phủ, một chủ, chủ hợp tầng, kết quả mong muốn, thứ tự dựng.
import fs from 'node:fs';
import yaml from 'js-yaml';

const load = (file) =&gt; yaml.load(fs.readFileSync(file, 'utf8')).items;
const sheet = load('kiem-ke.yml');
const map = load(process.argv[2] ?? 'ban-do.yml');

// Tầng nào được giao cho chủ nào.
const ALLOWED = {
  provision: ['terraform', 'external'],
  bootstrap: ['cloud-init'],
  configure: ['ansible', 'human'],
  image: ['packer'],
  deploy: ['compose', 'script'],
  data: ['script', 'human'],
};
const FIELDS = ['id', 'layer', 'owner', 'desired', 'why'];
// Trạng thái mong muốn tả kết quả. Các chữ đầu này là tả một bước làm.
const STEP = /^(run|install|create|add|edit|copy|restart|open|set|apt)&#92;b/i;

const errors = [];
const byId = new Map(map.map((item) =&gt; [item.id, item]));
for (const { id } of sheet) if (!byId.has(id)) errors.push(&#96;&#36;{id}: in the sheet, not in the map&#96;);

for (const item of map) {
  const { id, layer, owner, desired = '', why } = item;
  if (!sheet.some((row) =&gt; row.id === id)) errors.push(&#96;&#36;{id}: in the map, not in the sheet&#96;);
  for (const key of Object.keys(item)) {
    if (!FIELDS.includes(key)) errors.push(&#96;&#36;{id}: unknown field "&#36;{key}"&#96;);
  }
  if (typeof owner !== 'string') errors.push(&#96;&#36;{id}: needs exactly one owner&#96;);
  else if (!ALLOWED[layer]?.includes(owner)) errors.push(&#96;&#36;{id}: layer &#36;{layer} cannot be owned by &#36;{owner}&#96;);
  if (['human', 'external'].includes(owner) &amp;&amp; !why) errors.push(&#96;&#36;{id}: owner &#36;{owner} needs "why"&#96;);
  if (!desired || STEP.test(desired)) errors.push(&#96;&#36;{id}: "desired" must describe a result, got "&#36;{desired}"&#96;);
}

for (const e of errors) console.log(&#96;ERROR &#36;{e}&#96;);
for (const row of sheet) {
  if (row.restore_tested === 'never') console.log(&#96;RISK  &#36;{row.id}: restore never tested&#96;);
}
console.log(&#96;&#36;{map.length} items, &#36;{errors.length} errors&#96;);

if (errors.length === 0) {
  // Bàn giao: phụ thuộc đi từ chủ này sang chủ khác.
  const handoffs = new Map();
  for (const row of sheet) {
    for (const dep of row.depends_on ?? []) {
      const [from, to] = [byId.get(dep).owner, byId.get(row.id).owner];
      if (from !== to) handoffs.set(&#96;&#36;{from} -&gt; &#36;{to}&#96;, [...(handoffs.get(&#96;&#36;{from} -&gt; &#36;{to}&#96;) ?? []), row.id]);
    }
  }
  console.log('--- handoffs');
  for (const [pair, ids] of handoffs) console.log(&#96;&#36;{pair}: &#36;{ids.join(', ')}&#96;);

  // Thứ tự dựng: mỗi đợt chỉ cần các đợt trước.
  console.log('--- build order');
  const done = new Set();
  for (let wave = 1; done.size &lt; sheet.length; wave += 1) {
    const ready = sheet.filter((r) =&gt; !done.has(r.id) &amp;&amp; (r.depends_on ?? []).every((d) =&gt; done.has(d)));
    if (ready.length === 0) throw new Error('dependency cycle');
    console.log(&#96;&#36;{wave}: &#36;{ready.map((r) =&gt; &#96;&#36;{r.id}(&#36;{byId.get(r.id).owner})&#96;).join(' ')}&#96;);
    for (const r of ready) done.add(r.id);
  }
}
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>Giới hạn: luật "kết quả, không phải bước" chỉ nhìn chữ đầu, theo một danh sách từ tiếng Anh. "The script runs apt" vẫn lọt. Máy bắt lỗi hay gặp; người review vẫn phải đọc. <code>id</code> trùng do test bắt, không phải bộ soát.</p>
<h4>ban-do.yml</h4>
<pre><code class="language-yaml"># Bản đồ tham khảo: mỗi mục một chủ, "desired" tả kết quả.
items:
  - { id: vm, layer: provision, owner: terraform, desired: one Ubuntu server exists }
  - { id: dns-api, layer: provision, owner: terraform, desired: api points to the server }
  - { id: dns-www, layer: provision, owner: terraform, desired: www points to the server }
  - { id: deploy-user, layer: bootstrap, owner: cloud-init, desired: user deploy exists with one SSH key }
  - { id: ssh-login, layer: configure, owner: ansible, desired: password login is off }
  - { id: firewall, layer: configure, owner: ansible, desired: only ports 22 80 443 are open }
  - { id: pkg-nginx, layer: configure, owner: ansible, desired: nginx is present }
  - { id: pkg-docker, layer: configure, owner: ansible, desired: docker and compose are present }
  - { id: tls-cert, layer: configure, owner: ansible, desired: certificate and key are in /etc/ssl/sancau }
  - { id: db-password, layer: configure, owner: human, why: value must not enter Git, desired: .env holds the password }
  - { id: nginx-site, layer: configure, owner: ansible, desired: nginx proxies to the API }
  - { id: compose, layer: deploy, owner: compose, desired: three containers are running }
  - { id: pg-data, layer: data, owner: script, desired: booking data survives a rebuild }
  - { id: backup-cron, layer: configure, owner: ansible, desired: a nightly dump job exists }</code></pre>
<h4>cong-plan.mjs và moved.tf</h4>
<pre><code class="language-javascript">// Cổng plan: đọc "terraform show -json &lt;plan&gt;", dừng ở mọi lệnh xoá chưa được duyệt đích danh.
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync(process.argv[2] ?? 'plan.json', 'utf8'));
const approved = (process.env.ALLOW_DELETE ?? '').split(',').filter(Boolean);
let blocked = 0;

for (const { address, change, previous_address: before } of plan.resource_changes ?? []) {
  const actions = change.actions.join('+');
  if (actions === 'no-op' &amp;&amp; !before) continue;
  const stop = change.actions.includes('delete') &amp;&amp; !approved.includes(address);
  if (stop) blocked += 1;
  const moved = before ? &#96; (moved from &#36;{before})&#96; : '';
  console.log(&#96;&#36;{stop ? 'STOP' : 'pass'}  &#36;{actions.padEnd(13)} &#36;{address}&#36;{moved}&#96;);
}
console.log(blocked ? &#96;BLOCKED: &#36;{blocked} delete(s) need approval&#96; : 'GATE OK');
process.exitCode = blocked ? 2 : 0;</code></pre>
<pre><code class="language-hcl">moved {
  from = terraform_data.record
  to   = terraform_data.dns
}</code></pre>
<p>Cú pháp các tệp trên đã được kiểm trên máy soạn:</p>
<div class="out">$ terraform fmt -check -diff &amp;&amp; echo "fmt: ok"
fmt: ok
$ terraform validate
Success! The configuration is valid.

$ shellcheck khoi-dau.sh hoi-tu.sh &amp;&amp; echo "shellcheck: ok"</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm sau PR 4. Thêm vào cuối <code>map/kiem-ke.yml</code>: <code>- { id: dns-mail, what: MX record, depends_on: [vm] }</code>, thụt lề hai dấu cách như các dòng trên.</li>
<li>Thêm vào cuối <code>map/ban-do.yml</code>: <code>- { id: dns-mail, layer: provision, owner: terraform, desired: mail records exist }</code>. Trong <code>map/</code> chạy <code>node kiem-ban-do.mjs ban-do.yml</code>.</li>
<li>Trong <code>tf/</code>: plan ra tệp, xuất JSON, qua cổng, apply.</li>
<li>Xoá dòng vừa thêm khỏi <code>map/ban-do.yml</code>, plan lại. Đọc lý do Terraform ghi, để cổng chặn, rồi duyệt đích danh bằng <code>ALLOW_DELETE='terraform_data.dns["dns-mail"]'</code> và apply. Xong thì xoá dòng ở bước 1.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 in <code>15 items, 0 errors</code>; bước 4 cổng in <code>BLOCKED</code> trước, <code>GATE OK</code> sau; <code>terraform plan -detailed-exitcode</code> thoát mã 0.</p></div>
<p>Kết quả phần cổng của bước 4 trên máy soạn:</p>
<div class="out">STOP  delete        terraform_data.dns["dns-mail"]
BLOCKED: 1 delete(s) need approval
[exit 2]
$ ALLOW_DELETE='terraform_data.dns["dns-mail"]' node ../map/cong-plan.mjs plan.json
pass  delete        terraform_data.dns["dns-mail"]
GATE OK</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Ownership (quyền làm chủ)</span><span class="v">Một công cụ hay người duy nhất được thay đổi một thứ.</span></div>
<div class="kv"><span class="k">Desired state (trạng thái mong muốn)</span><span class="v">Câu tả kết quả phải có, không phải các bước.</span></div>
<div class="kv"><span class="k">Handoff (bàn giao)</span><span class="v">Chỗ đầu ra của chủ này là đầu vào của chủ kia.</span></div>
<div class="kv"><span class="k">Plan gate (cổng kiểm plan)</span><span class="v">Chương trình đọc plan và chặn thay đổi nguy hiểm chưa được duyệt.</span></div>
<div class="kv"><span class="k">moved block (khối dời địa chỉ)</span><span class="v">Báo Terraform rằng địa chỉ cũ và mới là cùng một tài nguyên.</span></div>
<div class="kv"><span class="k">state rm (gỡ khỏi sổ)</span><span class="v">Terraform quên một tài nguyên mà không xoá nó.</span></div>
<div class="kv"><span class="k">Decision record (bản ghi quyết định)</span><span class="v">Một trang ghi đã chọn gì, vì sao, khi nào xem lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kiểm kê trả lời "có gì"; bản đồ trả lời "ai lo", mỗi mục đúng một chủ.</li>
<li>Viết kết quả phải có, có chế độ xem trước, chạy lại không đổi thêm.</li>
<li>Plan trống sau khi bạn cố ý sửa là dấu hiệu phải điều tra, không phải tin mừng.</li>
<li>Đổi tên dùng <code>moved</code>; bỏ quản dùng <code>state rm</code> hoặc <code>removed</code>; xoá khỏi mã nghĩa là xoá thật.</li>
<li>Cổng kiểm plan chặn được lệnh xoá, không thay được người đọc plan.</li>
<li>Một VPS và một người: một trang bản đồ đáng làm ngay, công cụ thì thêm khi đã đau.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">terraform plan</span><span class="lc-sub">Tuỳ chọn -out, -detailed-exitcode và ý nghĩa mã thoát.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/json-format" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">JSON output format</span><span class="lc-sub">Cấu trúc resource_changes, actions và previous_address mà cổng plan đọc.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/state/rm" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">terraform state rm</span><span class="lc-sub">Gỡ khỏi state mà không xoá vật thật, và điều xảy ra ở lần plan sau.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/block/removed" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">removed block</span><span class="lc-sub">Cách thôi quản bằng mã, đi được qua pull request.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/functions/yamldecode" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">yamldecode</span><span class="lc-sub">Hàm cho Terraform đọc chính bản đồ YAML.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS: S3 us-east-1, 02/2017</span><span class="lc-sub">Bản tóm tắt chính thức về một tham số gõ sai và các chốt được thêm sau đó.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.7 — Chapter 1 quiz|||1.7 — Kiểm tra chương 1 (8 câu)",
      slug: "iac-1-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống của chương 1: script chỉ kiểm tồn tại, apply đứt giữa chừng, hai chủ, máy chứa dữ liệu, đổi cloud, sửa tay, đổi ID trong CDK và bàn giao tài nguyên.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Quiz</span>
<h2>Check that you can predict what the next run will do, before you run it</h2>
<p class="lead">Eight situations from Chapter 1, in lesson order. You have 12 minutes. For each one, say to yourself what the tool will do and why, then pick. Read every explanation afterwards, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: questions 1–2 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">1.1 Declarative vs imperative</a>, question 3 and question 4 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">1.2 Provisioning, configuration, images</a>, question 5 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">1.3 The landscape</a>, question 6 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">1.4 IaC workflow</a>, question 7 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-pulumi-cdk">1.5 Pulumi and CDK</a>, question 8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-lab">1.6 Lab 1</a>.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why a script that runs twice without errors can still leave a wrong value on the server.</li>
<li>I can explain what happens on the next run after an apply stopped half way.</li>
<li>I can split work between provisioning (creating resources), configuration management (setting up the inside of a machine) and image building, with one owner per thing.</li>
<li>I can say what really carries over when a team changes cloud provider, and what has to be rewritten.</li>
<li>I can review a plan, and say what it does with a manual edit and with an object created by hand.</li>
<li>I can explain why renaming or moving a resource in code may create a new object, and how to stop managing an object without deleting it.</li>
</ul>
<h3>The thread of Chapter 1</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1.1</span><span class="lz-t">Describe the result</span><span class="lz-d">The tool compares desired state (what you want) with what exists, and does the difference.</span></div>
<div class="lz-step"><span class="lz-k">1.2</span><span class="lz-t">Give each thing one owner</span><span class="lz-d">Create, configure and build images are different jobs. Data decides what may be replaced.</span></div>
<div class="lz-step"><span class="lz-k">1.3</span><span class="lz-t">Choose by the job</span><span class="lz-d">What it does, how you write it, what ties you in, which licence.</span></div>
<div class="lz-step"><span class="lz-k">1.4</span><span class="lz-t">Review the effect</span><span class="lz-d">A pull request needs the diff and the plan. Apply what was approved.</span></div>
<div class="lz-step"><span class="lz-k">1.5–1.6</span><span class="lz-t">Protect identity</span><span class="lz-d">The tool recognises a resource by its address or ID. Read the plan before any rename or handover.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I only tidied the code".</strong> Removing a key, renaming a block or wrapping a construct (a building block in CDK) can look like housekeeping. The tool may read it as "delete this, create that". Ask one question of every change: is the identity of each resource still the same? Then confirm the answer in the plan or diff.</p></div>
<div class="callout warn"><p><strong>In a real project.</strong> In your first week you are more likely to read someone else's repository than to write one, so ask where the state is, who may apply, and who owns each thing. cuongthai.com (one VPS, Docker Compose, a deploy script) can stay as it is for now; the same questions still apply to its script, its DNS records and its R2 bucket.</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — plan</span><span class="lc-sub">How a plan reads real objects, compares them with the configuration and proposes changes.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">Why Terraform keeps a record that maps your code to real objects.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>Xem bạn có đoán được lần chạy tới sẽ làm gì, trước khi bấm chạy</h2>
<p class="lead">Tám tình huống của Chương 1, xếp theo thứ tự bài. Bạn có 12 phút. Với mỗi câu, tự nói xem công cụ sẽ làm gì và vì sao, rồi mới chọn. Làm xong đọc hết phần giải thích, kể cả câu đã đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1–2 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">1.1 Khai báo vs mệnh lệnh</a>, câu 3 và câu 4 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-2-cap-phat-cau-hinh">1.2 Cấp phát, cấu hình, image</a>, câu 5 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-3-chon">1.3 Toàn cảnh công cụ</a>, câu 6 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-4-git">1.4 Quy trình IaC</a>, câu 7 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-pulumi-cdk">1.5 Pulumi và CDK</a>, câu 8 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-5-lab">1.6 Lab 1</a>.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao một script chạy hai lần không lỗi vẫn có thể để lại giá trị sai trên server (máy chủ).</li>
<li>Tôi giải thích được lần chạy sau sẽ làm gì khi apply (bước làm thật) bị đứt giữa chừng.</li>
<li>Tôi chia được việc giữa provisioning (cấp phát: tạo tài nguyên), configuration management (quản lý cấu hình: chỉnh bên trong máy) và dựng image (đóng sẵn khuôn máy), mỗi thứ một chủ.</li>
<li>Tôi nói được khi đổi nhà cung cấp cloud thì cái gì mang theo được, cái gì phải viết lại.</li>
<li>Tôi review (soát) được một plan (bản dự kiến thay đổi), và nói được plan xử lý ra sao với một lần sửa tay và với một vật tạo tay.</li>
<li>Tôi giải thích được vì sao đổi tên hay dời tài nguyên trong code có thể sinh ra vật mới, và cách thôi quản một vật mà không xoá nó.</li>
</ul>
<h3>Mạch của Chương 1</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1.1</span><span class="lz-t">Mô tả kết quả</span><span class="lz-d">Công cụ so desired state (trạng thái mong muốn) với thứ đang có, rồi làm phần chênh.</span></div>
<div class="lz-step"><span class="lz-k">1.2</span><span class="lz-t">Mỗi thứ một chủ</span><span class="lz-d">Tạo máy, cấu hình máy, đóng image là ba việc khác nhau. Dữ liệu quyết định máy nào được thay.</span></div>
<div class="lz-step"><span class="lz-k">1.3</span><span class="lz-t">Chọn theo việc</span><span class="lz-d">Nó làm gì, viết bằng gì, buộc bạn vào đâu, giấy phép gì.</span></div>
<div class="lz-step"><span class="lz-k">1.4</span><span class="lz-t">Review tác động</span><span class="lz-d">PR (pull request: yêu cầu gộp mã) cần cả diff (phần chữ đổi) lẫn plan. Duyệt bản nào, apply bản đó.</span></div>
<div class="lz-step"><span class="lz-k">1.5–1.6</span><span class="lz-t">Giữ danh tính</span><span class="lz-d">Công cụ nhận ra tài nguyên bằng địa chỉ hoặc ID. Đổi tên hay bàn giao thì đọc plan trước.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "em chỉ dọn code cho gọn".</strong> Bỏ một khoá, đổi tên một khối, hay bọc một construct (khối dựng của CDK) trông như việc dọn dẹp. Công cụ có thể hiểu là "xoá cái này, tạo cái kia". Thay đổi nào cũng hỏi một câu: danh tính của từng tài nguyên còn giữ nguyên không? Rồi kiểm câu trả lời bằng plan hoặc diff.</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Tuần đầu bạn dễ phải đọc repo (kho mã) của người khác hơn là tự viết, nên hãy hỏi: state (sổ ghi công cụ đang quản gì) ở đâu, ai được apply, mỗi thứ do ai làm chủ. cuongthai.com (một VPS, Docker Compose, một script deploy) trước mắt có thể giữ nguyên; các câu hỏi đó vẫn áp cho script, bản ghi DNS và bucket R2 (kho chứa tệp) của nó.</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform CLI — plan</span><span class="lc-sub">Plan đọc vật thật, so với cấu hình rồi đề xuất thay đổi như thế nào.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — State</span><span class="lc-sub">Vì sao Terraform giữ một cuốn sổ nối mã của bạn với vật thật.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A script wants MAX_CONN=100. Its logic is: if grep finds a line starting with \"MAX_CONN=\" in db.env, print \"ok\"; otherwise append \"MAX_CONN=100\" and print \"changed\". During an incident someone set the line to MAX_CONN=900. You run the script. What happens?|||Một script muốn MAX_CONN=100. Logic của nó: nếu grep tìm thấy dòng bắt đầu bằng \"MAX_CONN=\" trong db.env thì in \"ok\"; không thì nối thêm \"MAX_CONN=100\" và in \"changed\". Lúc chữa sự cố, có người sửa dòng đó thành MAX_CONN=900. Bạn chạy script. Chuyện gì xảy ra?",
            "options": [
              "It prints \"changed\" and rewrites the line to 100, because the file differs|||In \"changed\" rồi viết lại dòng thành 100, vì tệp đã khác ý muốn",
              "It prints \"ok\" and the value stays 900, because only the key is checked|||In \"ok\" và giá trị vẫn là 900, vì nó chỉ kiểm có khoá hay không",
              "It prints \"changed\" and appends a second line, so the file holds 900 and 100|||In \"changed\" và nối thêm dòng thứ hai, tệp có cả 900 lẫn 100",
              "It exits with an error, because the key already exists with another value|||Thoát với lỗi, vì khoá đã tồn tại nhưng mang một giá trị khác"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The guard asks \"is there a MAX_CONN line?\", not \"is the value 100?\". Running it again is harmless, yet the server stays wrong: that is drift (reality differing from what you wrote). The tempting answer, rewriting to 100, needs a script that compares the value and replaces the line. A guard that only checks existence never converges (moves back to the target).|||Câu kiểm chỉ hỏi \"có dòng MAX_CONN chưa?\", không hỏi \"giá trị có phải 100 không?\". Chạy lại thì không hại gì, nhưng server vẫn sai: đó là drift (trôi lệch, thực tế khác điều bạn viết). Phương án hấp dẫn \"viết lại thành 100\" chỉ đúng khi script so giá trị rồi thay dòng. Kiểm sự tồn tại thôi thì không bao giờ hội tụ (kéo về đúng đích)."
          },
          {
            "question": "terraform_data.service uses for_each over cache, queue and mailer, with a local-exec provisioner. apply creates cache and queue, then fails inside the mailer provisioner. You fix the cause and run \"terraform plan\". What does it propose?|||terraform_data.service dùng for_each trên cache, queue và mailer, kèm provisioner local-exec (lệnh chạy lúc tạo). apply tạo xong cache và queue, rồi hỏng trong provisioner của mailer. Bạn sửa nguyên nhân và chạy \"terraform plan\". Nó đề xuất gì?",
            "options": [
              "Create all three again, because a failed apply is rolled back as a whole|||Tạo lại cả ba, vì một lần apply hỏng sẽ được hoàn tác toàn bộ",
              "No changes, because all three addresses are already recorded in the state|||Không thay đổi gì, vì cả ba địa chỉ đều đã được ghi trong state",
              "Update mailer in place, so only the failed command is run a second time|||Sửa mailer tại chỗ, nên chỉ lệnh bị hỏng được chạy thêm lần nữa",
              "Replace only mailer, which is marked tainted: 1 to add, 1 to destroy|||Chỉ thay mailer, vì nó bị đánh dấu tainted: 1 thêm, 1 xoá"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Terraform does not roll back. cache and queue stay. mailer is in the state too, but tainted (marked as not created cleanly), so the plan shows -/+ for it alone. \"No changes\" is tempting because \"terraform state list\" does show all three addresses; being listed does not mean healthy.|||Terraform không tự quay lui (rollback). cache và queue được giữ. mailer cũng có trong state nhưng bị tainted (đánh dấu tạo không trọn), nên plan ghi -/+ cho riêng nó. \"Không thay đổi gì\" dễ chọn vì \"terraform state list\" đúng là liệt kê cả ba địa chỉ; có tên trong sổ chưa phải là lành lặn."
          },
          {
            "question": "Terraform declares the api DNS record with proxied = true. A scheduled Ansible playbook sets the same record to proxied = false. Both run every night, both report a change every night, and the final value depends on which ran last. What is the fix?|||Terraform khai bản ghi DNS api với proxied = true (đi qua lớp trung gian của Cloudflare). Một playbook Ansible (danh sách việc) chạy theo lịch lại đặt chính bản ghi đó thành proxied = false. Đêm nào cả hai cũng chạy, đêm nào cũng báo có thay đổi, giá trị cuối tuỳ ai chạy sau. Sửa thế nào?",
            "options": [
              "Decide which tool owns the record, and remove it from the other one|||Chốt một công cụ làm chủ bản ghi, và bỏ nó khỏi công cụ còn lại",
              "Order the pipeline so the playbook always runs after Terraform has finished|||Xếp pipeline để playbook luôn chạy sau khi Terraform đã chạy xong",
              "Run each tool twice in a row each night until both of them report no change|||Mỗi đêm chạy mỗi công cụ hai lượt cho tới khi cả hai hết báo đổi",
              "Also declare the record in cloud-init, so it is set before either tool runs|||Khai thêm bản ghi trong cloud-init, để nó được đặt trước cả hai công cụ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "One thing, one owner. Each tool sees the other one’s value as a deviation and overwrites it, so neither ever converges. Ordering the pipeline looks like a fix because the value becomes predictable, but the two descriptions still disagree and any single run of one tool flips it again.|||Mỗi thứ đúng một chủ. Công cụ nào cũng coi giá trị của bên kia là sai lệch và ghi đè, nên không bên nào hội tụ. Xếp thứ tự pipeline (chuỗi bước tự động) trông như đã sửa vì giá trị đoán trước được, nhưng hai bản mô tả vẫn mâu thuẫn, và chỉ cần một công cụ chạy lẻ là giá trị lật lại."
          },
          {
            "question": "One VPS runs the web containers and PostgreSQL, with the database files on that machine’s own disk. A teammate proposes immutable updates: build a new machine image with Packer and replace the VPS on every release. What must happen first?|||Một VPS chạy các container web và PostgreSQL, tệp cơ sở dữ liệu nằm trên chính đĩa của máy đó. Một bạn đề xuất cập nhật kiểu immutable (bất biến: không sửa, chỉ thay): đúc image máy mới bằng Packer rồi thay VPS mỗi lần phát hành. Việc gì phải làm trước?",
            "options": [
              "Bake the current database files into each image, so the new machine has them|||Đúc luôn tệp cơ sở dữ liệu hiện tại vào image, để máy mới có sẵn",
              "Nothing special: if data is lost, rolling back to the old image brings it back|||Không cần gì: mất dữ liệu thì quay về image cũ là lấy lại được",
              "Move the data off the replaceable machine, and prove a restore works|||Đưa dữ liệu ra khỏi máy sẽ bị thay, và chứng minh phục hồi được",
              "Set create_before_destroy, which copies the old disk onto the new machine|||Đặt create_before_destroy, vì nó chép đĩa máy cũ sang máy mới"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Replacing a machine removes whatever lives only on its disk. Data must live on a separate volume or service, with a tested restore, before the machine becomes disposable. Rolling back an image restores programs and settings, not the rows written since. create_before_destroy only changes the order of creating and destroying; it copies no data.|||Thay máy là mất mọi thứ chỉ nằm trên đĩa của nó. Dữ liệu phải ở ổ đĩa hoặc dịch vụ riêng, đã thử phục hồi, thì máy mới được coi là bỏ đi được. Quay về image cũ chỉ lấy lại chương trình và cấu hình, không lấy lại các dòng dữ liệu ghi sau đó. create_before_destroy chỉ đổi thứ tự tạo và xoá, không chép dữ liệu nào."
          },
          {
            "question": "A client will move DNS from AWS Route 53 to Cloudflare. The records are written as aws_route53_record in Terraform. The project manager says: \"Terraform is multi-cloud, so we only change the provider block.\" What is the accurate answer?|||Khách sắp chuyển DNS từ AWS Route 53 sang Cloudflare. Các bản ghi đang viết bằng aws_route53_record trong Terraform. Quản lý dự án nói: \"Terraform đa cloud, nên mình chỉ đổi khối provider là xong.\" Trả lời thế nào cho đúng?",
            "options": [
              "Agreed: resource arguments are shared, so the same blocks work with both vendors|||Đúng: đối số tài nguyên dùng chung, nên các khối cũ chạy được ở cả hai hãng",
              "Almost: \"terraform init\" translates the old blocks after the provider is swapped|||Gần đúng: đổi provider xong thì \"terraform init\" tự dịch các khối cũ sang",
              "Add a moved block from each Route 53 address to a Cloudflare address, nothing else|||Chỉ cần thêm khối moved từ mỗi địa chỉ Route 53 sang địa chỉ Cloudflare",
              "The resource blocks must be rewritten, and the cutover planned|||Phải viết lại các khối resource và lên kế hoạch chuyển bản ghi"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The language, the workflow (pull request, plan, state) and your skill carry over. Resource types and arguments belong to one provider: for example content and proxied on Cloudflare, a records list on Route 53. A moved block is for giving a managed object a new address in the code; it does not create records at another vendor.|||Thứ mang theo được là ngôn ngữ, quy trình (pull request, plan, state) và tay nghề. Loại tài nguyên và đối số thì thuộc riêng từng provider (bộ nối nhà cung cấp): ví dụ Cloudflare dùng content và proxied, Route 53 dùng danh sách records. Khối moved dùng để đổi địa chỉ trong mã của một vật đang được quản; nó không tạo bản ghi ở hãng khác."
          },
          {
            "question": "The code declares proxied = true for record www. During an incident someone turned that proxy off in the console, and also added a record \"debug\" by hand. Next day your pull request changes only the api record. What should you expect from the plan?|||Mã khai proxied = true cho bản ghi www. Lúc sự cố, có người tắt proxy đó trên console (trang quản trị web), và còn thêm tay một bản ghi \"debug\". Hôm sau, pull request của bạn chỉ đổi bản ghi api. Bạn nên chờ đợi gì ở plan?",
            "options": [
              "Only the api change; both console edits are kept, because your diff never names them|||Chỉ thay đổi của api; hai sửa tay được giữ, vì diff của bạn không nhắc tới",
              "The api change plus turning the www proxy back on; \"debug\" is not mentioned|||Thay đổi của api và bật lại proxy cho www; \"debug\" không hề được nhắc",
              "The api change, turning the www proxy back on, and destroying the \"debug\" record|||Thay đổi của api, bật lại proxy cho www, và xoá luôn bản ghi \"debug\"",
              "An error \"Saved plan is stale\", because the console no longer matches the code|||Lỗi \"Saved plan is stale\", vì console không còn khớp với mã nữa"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "plan reads back the objects recorded in the state. www is managed and the code sets proxied, so the plan proposes undoing the manual edit, even though your pull request never touched www. Before anyone applies, stop and ask why the www proxy was turned off during the incident; applying turns it back on. \"debug\" is not in the state, so a plan says nothing about it. \"Stale\" concerns a saved plan file whose state changed.|||plan đọc lại các vật đã ghi trong state. www đang được quản và mã có đặt proxied, nên plan đề xuất đảo lại lần sửa tay, dù PR của bạn không đụng www. Trước khi ai apply, hãy dừng lại hỏi vì sao proxy của www bị tắt lúc sự cố: apply là bật nó lại. \"debug\" không có trong state nên plan không nói gì về nó. Còn \"stale\" (đã cũ) là chuyện của tệp plan đã lưu khi state đổi."
          },
          {
            "question": "A CDK production stack has a bucket \"uploads\" with removalPolicy RETAIN and no fixed bucketName; the app gets the bucket name from the stack. A refactor PR only wraps the bucket inside a new construct called Storage. What happens if it is deployed as it is?|||Một stack (cụm triển khai) CDK production có bucket \"uploads\" đặt removalPolicy RETAIN (giữ lại), không đặt cứng bucketName; ứng dụng lấy tên bucket từ stack. Một PR refactor (sắp xếp lại code) chỉ bọc bucket vào một construct mới tên Storage. Nếu deploy nguyên như vậy thì sao?",
            "options": [
              "A new empty bucket is created and used; the old one stays, unmanaged|||Một bucket mới trống được tạo và dùng; bucket cũ ở lại, không ai quản",
              "Nothing changes in AWS, because no property of the bucket itself was edited|||AWS không đổi gì, vì không thuộc tính nào của bucket bị sửa cả",
              "The old bucket and every file in it are deleted, then a new one takes its name|||Bucket cũ cùng mọi tệp bị xoá, rồi bucket mới lấy lại đúng tên đó",
              "CloudFormation notices the move and copies the files into the new bucket|||CloudFormation nhận ra việc dời chỗ và chép tệp sang bucket mới"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The logical ID (the resource’s name inside the template) comes from the construct path, so wrapping it changes the ID. CloudFormation sees one resource removed and another added. RETAIN keeps the old bucket and its files, but the app now points at an empty one: users see their files \"disappear\". Read \"cdk diff\" and keep the ID unchanged before deploying.|||Logical ID (mã định danh trong template, tức bản mô tả) sinh từ đường dẫn construct, nên bọc thêm một lớp là ID đổi. CloudFormation thấy bỏ một tài nguyên, thêm một tài nguyên. RETAIN giữ bucket cũ cùng tệp, nhưng ứng dụng đã trỏ sang bucket trống: người dùng thấy tệp của mình \"biến mất\". Đọc \"cdk diff\" và giữ nguyên ID trước khi deploy."
          },
          {
            "question": "Another team takes over the object terraform_data.record[\"docs\"], created by your for_each over \"shop\" and \"docs\". You are on Terraform 1.5.7. The object must not be destroyed or created again by your configuration. What do you do?|||Đội khác nhận quản vật terraform_data.record[\"docs\"], do for_each của bạn trên \"shop\" và \"docs\" tạo ra. Bạn đang dùng Terraform 1.5.7. Cấu hình của bạn không được xoá, cũng không được tạo lại vật đó. Bạn làm gì?",
            "options": [
              "Delete the \"docs\" key and apply; Terraform just forgets keys that leave the map|||Xoá khoá \"docs\" rồi apply; khoá rời khỏi map thì Terraform chỉ quên nó đi",
              "Add prevent_destroy = true, then delete the \"docs\" key and apply as usual|||Thêm prevent_destroy = true, rồi xoá khoá \"docs\" và apply như thường",
              "Back up state, remove the key, \"state rm\" that address, then read the plan|||Sao lưu state, bỏ khoá, \"state rm\" đúng địa chỉ đó, rồi đọc plan",
              "Run \"terraform state rm\" on that address and leave the code exactly as it is|||Chạy \"terraform state rm\" cho địa chỉ đó và giữ mã y nguyên như cũ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Forgetting needs both sides: the state (state rm) and the code (remove the key); the plan then shows no changes. Deleting the key alone plans \"1 to destroy\". With prevent_destroy the plan stops with an error. state rm alone, the most tempting, leaves code asking for an object the state no longer has: \"1 to add\". Tell the team, so nobody applies from an old branch.|||Muốn \"quên\" phải sửa cả hai phía: state (state rm: gỡ khỏi sổ) và mã (bỏ khoá); sau đó plan báo không thay đổi. Chỉ bỏ khoá thì plan ghi \"1 to destroy\". Thêm prevent_destroy thì plan dừng với lỗi. Chỉ state rm, phương án dễ chọn nhất, để mã đòi một vật mà sổ không còn: \"1 to add\". Nhớ báo cả đội để không ai apply từ nhánh cũ."
          }
        ]
      },
    },
  ],
};
