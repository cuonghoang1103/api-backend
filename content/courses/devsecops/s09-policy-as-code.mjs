/**
 * devsecops — Chapter 9 — Policy as code / Chương 9 — Policy as code
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-devsecops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T13:32. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 9 — Policy as code|||Chương 9 — Policy as code",
  description: "Luật bảo mật viết thành code, kiểm tự động và có phiên bản.",
  lessons: [
    {
      title: "9.1 — OPA, Rego and Conftest for config files|||9.1 — OPA, Rego và Conftest cho file cấu hình",
      slug: "dso-9-1-opa",
      type: "LESSON",
      isFreePreview: true,
      description: "Biến luật cấm công bố cổng PostgreSQL thành chính sách Rego chạy bằng Conftest trên Dockerfile, Compose, YAML Kubernetes và plan Terraform, kèm kiểm thử chính sách và ngoại lệ có hạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · Policy as code</span>
<h2>Security rules as a ticket gate: OPA, Rego and Conftest check config files before they become infrastructure</h2>
<p class="lead">Everyone knows the rule "do not expose the PostgreSQL port to the internet". But a rule that lives on a wiki is only kept by whoever remembers it. This lesson turns that rule into <strong>a policy file that runs automatically</strong> on Dockerfiles, docker-compose, Kubernetes YAML and Terraform plans — and then <strong>tests the policy</strong> like code. By the end you can write your first Rego rule and know where it blocks a PR.</p>

<h3>What you already have, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Learned in <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 — Publishing ports, and the firewall trap</a>: when you write <code>5432:5432</code>, the port opens on every network interface of the host, and the firewall often does not save you the way you expect. This lesson does not re-teach that mechanism — it turns the lesson into a rule a machine checks.</p></div>
<div class="callout ok"><p>Continuing from the same course: <a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3 — IaC scanning</a> and <a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4 — Hadolint</a>: scanners ship with built-in rules. Lesson 9.1 answers the next question: in what language should <em>your own company's rules</em> be written so every repo shares them, they can be tested, and people who do not write JavaScript can read them?</p></div>
<p>What this lesson goes deeper on: the Rego policy language, the Conftest tool, <strong>putting policy into a PR</strong>, <strong>testing policy</strong>, and time-limited exceptions. OPA running inside a Kubernetes cluster (Gatekeeper) is covered in depth in the <a href="/courses/cloud-container-security">cloud-container-security</a> course (lesson 8.4, in progress), and Terraform plans in the <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> course (lesson 10.4, in progress).</p>

<h3>What policy as code is, in everyday words</h3>
<p>Think of the <strong>ticket gate at a train station</strong>. "No ticket, no entry" used to be a guard's instruction — remembered today, forgotten tomorrow, different on the night shift. Once the rule is <em>built into a machine</em>, everyone passing through is checked the same way, and changing the rule means changing the machine with a paper trail.</p>
<p><strong>Policy as code</strong> does that for configuration: security rules are written as text files, kept in Git, reviewed, tested, and run automatically in CI. Three names you will meet, each with its own role:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">OPA</span><span class="lz-v">Open Policy Agent: the "brain" that takes input data, checks it against rules and returns a result. It knows nothing about Docker or Kubernetes — only structured data (JSON).</span></div>
<div class="lz-layer"><span class="lz-k">Rego</span><span class="lz-v">The language the rules are written in. A <code>.rego</code> file is a list of rules shaped like "if all these conditions hold, report a violation".</span></div>
<div class="lz-layer"><span class="lz-k">Conftest</span><span class="lz-v">A command-line tool that reads your config files (YAML, JSON, Dockerfile, HCL…), turns them into data for OPA, runs the Rego rules, prints the result and returns an exit code so CI goes red or green.</span></div>
<div class="lz-layer"><span class="lz-k">Config files</span><span class="lz-v">What gets checked: <code>docker-compose.yml</code>, <code>Dockerfile</code>, Kubernetes manifests, Terraform plans as JSON.</span></div>
</div>

<h3>The path of one check</h3>
<p>The most important thing to grasp: <strong>a Rego rule does not read the raw file</strong>. It reads a data structure called <code>input</code>. Conftest does the translation: a YAML file becomes an <code>input</code> object, a Dockerfile becomes an <code>input</code> array of instructions, a Terraform plan JSON becomes an <code>input</code> that is that very JSON.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Config file</span><span class="lz-d">A file in the PR: compose, Dockerfile, YAML, plan JSON.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Parser</span><span class="lz-d">Conftest picks a parser and turns the file into a data tree — called <code>input</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Rego rules</span><span class="lz-d">Each <code>deny</code> rule checks <code>input</code>; if all its conditions hold, it produces a message.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Result</span><span class="lz-d">Prints <code>FAIL</code> with the message; any violation gives a non-zero exit code.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">CI</span><span class="lz-d">A non-zero exit turns the CI step red; the PR cannot merge if this step is a required check.</span></div>
</div>
<p>According to the Conftest docs, policies live by default in a directory called <code>policy</code>, in the Rego namespace <code>main</code>, and Conftest looks for rules named <code>deny</code>, <code>violation</code> and <code>warn</code>; a suffix is allowed, for example <code>deny_myrule</code>. <code>deny</code>/<code>violation</code> make the command fail; <code>warn</code> only warns. By default Conftest returns exit code 1 only on a <em>failure</em>; the <code>--fail-on-warn</code> flag makes warnings fail too (Conftest docs, read 09 Dec 2026).</p>

<h3>Rego in five minutes</h3>
<p>Rego differs from languages you know (JavaScript, Java) in one respect: <strong>there is no "do this, then return"</strong>. A rule is a <em>statement</em> with conditions. Read it as "Report a violation with message <em>msg</em> IF all the following lines are true".</p>
<pre><code class="language-text">deny_rule_name contains msg if {
    condition_1        # each line is a condition; ALL must hold (like AND)
    condition_2
    msg := "message for the reader"
}</code></pre>
<table>
<thead><tr><th>Syntax piece</th><th>Everyday meaning</th></tr></thead>
<tbody>
<tr><td><code>deny_x contains msg if { … }</code></td><td>"Add <em>msg</em> to the set of violations of rule deny_x if the body holds." As many ways to violate, as many set members.</td></tr>
<tr><td><code>some p in svc.ports</code></td><td>"For each element p in the list of ports" — loops over the list; the body runs for every p.</td></tr>
<tr><td><code>some name, svc in input.services</code></td><td>Iterate a <em>map</em> (key–value object): <code>name</code> is the key (the service name), <code>svc</code> the value (that service's config). The body runs for each pair.</td></tr>
<tr><td><code>is_string(p)</code>, <code>is_object(p)</code></td><td>Type checks. A Compose port can be a string (<code>"5432:5432"</code>) or an object (long syntax); each type needs its own rule branch.</td></tr>
<tr><td><code>:=</code></td><td>Assigns a value to a name (like <code>const</code>); it is not a comparison — comparison uses <code>==</code>.</td></tr>
<tr><td><code>not startswith(p, "127.0.0.1:")</code></td><td>A negated condition: true when the inner expression is <em>false or undefined</em>.</td></tr>
<tr><td><code>x in collection</code></td><td>"Is x inside this set/list".</td></tr>
<tr><td><code>msg := sprintf("…%v…", [value])</code></td><td>Builds the message string, like <code>printf</code>.</td></tr>
</tbody>
</table>
<p>Two things trip up newcomers most. One: <strong>Rego has no if/else flow like JavaScript</strong> — to forbid A except B, write the condition "A" together with the condition "<code>not B</code>". The <code>else</code> keyword does exist (for complete rules) but is rarely used with <code>deny</code>. Two: an <strong>undefined</strong> expression (for example reading a key that does not exist) stops the whole body and reports <em>nothing</em> instead of raising an error. For a deny rule, "reports nothing" means <em>pass</em> — remember this, it is the seed of a loophole in the testing section.</p>
<div class="callout warn"><p>The syntax <code>deny contains msg if { … }</code> is current Rego (OPA 1.x) and the syntax used in the Conftest docs examples. Many articles online still use the old style <code>deny[msg] { … }</code> — if you copy one and get a syntax error, that is why.</p></div>

<h3>Hands-on 1: forbid a published PostgreSQL port in docker-compose</h3>
<div class="callout danger"><p><strong>A real incident: database ports left open to the internet.</strong> From late 2016 into early 2017, several attacker groups scanned the internet for MongoDB servers exposed with no admin password, wiped the data and left a ransom note demanding Bitcoin. Krebs on Security (<a href="https://krebsonsecurity.com/2017/01/extortionists-wipe-thousands-of-databases-victims-who-pay-up-get-stiffed/" target="_blank" rel="noopener">article of 10 Jan 2017</a>) reported mass wiping of databases and many victims who paid without getting their data back; according to The Hacker News the cause was misconfiguration, not a flaw in the MongoDB software. That was MongoDB, not PostgreSQL, but the mechanism is the same: <em>a database port exposed on every interface, with no authentication</em>. Prevention has three layers: do not publish the port (exactly this lesson's rule), require authentication, and keep backups whose restore you have rehearsed. I give no counts because the sources disagree on the numbers.</p></div>
<p>Scenario: your LabFlow project has a <code>db</code> service running <code>postgres:17</code>. There are four ways a teammate might write the port — and only one is safe. Here are the "bad" file and the "good" file:</p>
<pre><code class="language-yaml">services:
  api:
    image: ghcr.io/example/labflow-api:1.4.0
    ports:
      - "127.0.0.1:3000:3000"
  db:
    image: postgres:17
    ports:
      - "5432:5432"
  db-debug:
    image: postgres:17
    ports:
      - "5432"
  db-long:
    image: postgres:17
    ports:
      - target: 5432
        published: 5433
        protocol: tcp</code></pre>
<pre><code class="language-yaml">services:
  api:
    image: ghcr.io/example/labflow-api:1.4.0
    ports:
      - "127.0.0.1:3000:3000"
  db:
    image: postgres:17
    ports:
      - "127.0.0.1:5432:5432"
  db-long:
    image: postgres:17
    ports:
      - target: 5432
        published: 5433
        host_ip: 127.0.0.1
  cache:
    image: redis:7</code></pre>
<p>The four ways, in words: <code>"5432:5432"</code> opens port 5432 on <em>every</em> interface of the host. <code>"5432"</code> (container port only) sounds harmless, but Docker still publishes it on a random host port on every interface — an easy one to miss. The long syntax with <code>target: 5432</code> and no <code>host_ip</code> is the same. Only <code>127.0.0.1:5432:5432</code> (or <code>host_ip: 127.0.0.1</code>) keeps the port local to the machine. Our rule:</p>
<pre><code class="language-text">package main

# PostgreSQL's port. Add "6379" to cover Redis.
db_ports := {"5432"}

loopback_ips := {"127.0.0.1", "::1"}

# ---------- Docker Compose ----------
# short syntax
deny_compose_postgres_published contains msg if {
	some name, svc in input.services
	some p in svc.ports
	is_string(p)
	not startswith(p, "127.0.0.1:")
	not startswith(p, "[::1]:")
	container_port(p) in db_ports
	msg := sprintf("compose: service %q publishes PostgreSQL port (%v) on all interfaces; bind 127.0.0.1 or drop ports", [name, p])
}

# long syntax
deny_compose_postgres_published contains msg if {
	some name, svc in input.services
	some p in svc.ports
	is_object(p)
	sprintf("%v", [p.target]) in db_ports
	not p.host_ip in loopback_ips
	msg := sprintf("compose: service %q publishes PostgreSQL port (target %v) without a loopback host_ip", [name, p.target])
}

container_port(p) := cp if {
	parts := split(p, ":")
	cp := split(parts[count(parts) - 1], "/")[0]
}

# ---------- Kubernetes ----------
deny_k8s_postgres_exposed contains msg if {
	input.kind == "Service"
	input.spec.type in {"LoadBalancer", "NodePort"}
	some port in input.spec.ports
	is_db_port(port)
	msg := sprintf("k8s: Service %q (type %v) exposes PostgreSQL outside the cluster; use ClusterIP", [input.metadata.name, input.spec.type])
}

is_db_port(port) if sprintf("%v", [port.port]) in db_ports

is_db_port(port) if sprintf("%v", [port.targetPort]) in db_ports</code></pre>
<p>Read the first rule in order: for each service, for each port, the port is a string, does <em>not</em> start with <code>127.0.0.1:</code> or <code>[::1]:</code>, and its container port is in <code>db_ports</code> ⇒ report. The <code>container_port</code> function takes the part after the last colon and strips a trailing <code>/tcp</code>. To protect Redis as well, just add <code>"6379"</code> to <code>db_ports</code> — the power of separating data from logic.</p>
<div class="callout warn"><p><strong>The Rego here is not run in this lesson (the authoring machine has no OPA/Conftest).</strong> So you can <em>see</em> the behaviour, I rewrote the same rules in JavaScript (<code>lib.mjs</code>) and ran them on the files above. The output below is a <strong>simulation</strong>: it keeps the logic of each branch of the rules, but it is not Conftest — the line format may differ from the real tool, and it cannot catch Rego syntax errors. The real Conftest run is in the next section.</p></div>
<div class="out">SIMULATION (not real Conftest/OPA) - the policy/*.rego rules rewritten in JS (lib.mjs)
FAIL - fixtures/compose-bad.yml - compose: service "db" publishes PostgreSQL port (5432:5432) on all interfaces; bind 127.0.0.1 or drop ports
FAIL - fixtures/compose-bad.yml - compose: service "db-debug" publishes PostgreSQL port (5432) on all interfaces; bind 127.0.0.1 or drop ports
FAIL - fixtures/compose-bad.yml - compose: service "db-long" publishes PostgreSQL port (target 5432) without a loopback host_ip
PASS - fixtures/compose-good.yml
2 files, 3 violations</div>
<p><em>The box above is the output of <code>lib.mjs</code> (JavaScript), not of Conftest or OPA.</em></p>
<p>Three violations, as predicted: <code>db</code> (the most common way), <code>db-debug</code> (the "container-only" port — the short-syntax branch catches it) and <code>db-long</code> (long syntax, the rule's second branch). The good file passes clean; <code>cache</code> has no ports so it is irrelevant.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a rule only catches the forms you thought of.</strong> If the rule is written only for <code>"5432:5432"</code>, the other two forms slip through while CI stays green. When writing a deny rule, list <em>every way to write</em> the same idea (here: short syntax, long syntax, missing host port) and give each its own test. A remaining limit of this rule: it does not understand port ranges like <code>5430-5440:5430-5440</code>; write that limit down instead of believing the rule "catches everything".</p></div>

<div class="callout warn"><p><strong>Remaining limits of the Compose rule</strong> (written down so you do not believe the rule "catches everything"):</p>
<ul>
<li><strong>Port ranges:</strong> <code>5430-5440:5432</code> or <code>5430-5440:5430-5440</code> — the rule compares strings and does not understand ranges.</li>
<li><strong>The <code>&#36;{VAR}</code> variable:</strong> Compose interpolates variables at run time, but Conftest reads the raw file and sees the literal <code>&#36;{DB_PORT}</code>. Reading the rule: <code>"&#36;{DB_PORT}:5432"</code> is still caught (the rule takes the part after the last <code>:</code>), but <code>"5432:&#36;{DB_PORT:-5432}"</code> makes <code>container_port</code> return an odd string such as <code>-5432}</code> and the rule misses it. Fix: run <code>docker compose config</code> to export the interpolated file, then feed that to Conftest (not run on the authoring machine; Compose may rewrite ports into the long syntax — one reason the rule has a long-syntax branch).</li>
<li><strong>A port written without quotes</strong> (<code>- 5432</code>): YAML reads it as a <em>number</em>, while the rule only has branches for strings (<code>is_string</code>) and objects (<code>is_object</code>), so it <strong>slips through silently</strong> although Docker publishes the port exactly as for <code>"5432"</code>. Fix: feed Conftest the output of <code>docker compose config</code> (always the long syntax), or add an <code>is_number(p)</code> branch with a test.</li>
<li><strong><code>expose:</code></strong> only opens the port to other containers on the same Compose network and does not publish it on the host, so it is harmless; the rule reads only <code>ports</code> and rightly does not catch it.</li>
</ul></div>
<h3>Run real Conftest on your machine</h3>
<p>The authoring machine has no Conftest, so the commands below are for you to type on yours (install following the official guide at conftest.dev; there are Docker and binary options). Set up a working folder <code>lab-opa/</code> with two subfolders: <code>policy/</code> (the <code>.rego</code> files above) and <code>fixtures/</code> (the sample YAML files).</p>
<pre><code class="language-bash">cd lab-opa
conftest test fixtures/compose-bad.yml --policy policy
conftest test fixtures/compose-good.yml --policy policy
echo "exit code: $?"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Conftest) — on your machine you should see:</strong> for <code>compose-bad.yml</code>, three lines starting with <code>FAIL</code> with the file name and the rule's message (the Conftest docs show the form <code>FAIL - &lt;file&gt; - &lt;message&gt;</code>, followed by a summary line like "N tests, N passed, N warnings, N failures, N exceptions"); for <code>compose-good.yml</code>, no FAIL lines. <strong>Done when:</strong> the first command returns a non-zero exit code and the second returns 0. The exact wording and the "tests" count may differ from the simulation above — trust the real tool.</p></div>
<p>If Conftest says it found no policies or runs 0 tests, the policy directory is usually in the wrong place: by default it looks for a <code>policy</code> directory where you stand, or where you point with <code>--policy</code>.</p>

<h3>Hands-on 2: the same idea for a Kubernetes Service</h3>
<p>In Kubernetes, "publishing a port to the outside" lives in the Service type: <code>ClusterIP</code> lets only pods inside the cluster call each other; <code>NodePort</code> opens a port on the cluster's machines; <code>LoadBalancer</code> asks the cloud provider for an external address. A database almost always needs only <code>ClusterIP</code> (Service types are covered in the <a href="/courses/kubernetes">kubernetes</a> course, lesson 3.1, in progress). The sample file holds two YAML documents separated by <code>---</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-db
spec:
  type: LoadBalancer
  selector:
    app: labflow-db
  ports:
    - port: 5432
      targetPort: 5432
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-db-node
spec:
  type: NodePort
  selector:
    app: labflow-db
  ports:
    - port: 5432
      targetPort: 5432
      nodePort: 30432</code></pre>
<p><strong>How does a multi-document file reach <code>input</code>?</strong> To my understanding of Conftest (not verified by a real run, and the docs I read do not say): each document between the <code>---</code> markers is evaluated separately and <code>input</code> is <em>one</em> object — so the rule uses <code>input.kind</code>, not <code>input[0].kind</code>. If your rule does nothing, run <code>conftest parse fixtures/k8s/postgres-bad.yaml</code> to see the real structure. The <code>--combine</code> flag merges all files into one shared <code>input</code> (as I remember it, each element has <code>path</code> and <code>contents</code>); with it, the rules must be rewritten for that structure. The simulation below processes each document separately, following this understanding.</p>
<p>The matching rule (at the end of <code>policy/postgres.rego</code> above): look only at <code>kind == "Service"</code> of type <code>LoadBalancer</code> or <code>NodePort</code> with a port or <code>targetPort</code> in <code>db_ports</code>. Note that <code>is_db_port</code> is defined twice: Rego treats several definitions of the same name as "true if <em>any one</em> holds" — the way to write "or".</p>
<div class="out">SIMULATION (not real Conftest/OPA) - the policy/*.rego rules rewritten in JS (lib.mjs)
FAIL - fixtures/k8s/postgres-bad.yaml - k8s: Service "labflow-db" (type LoadBalancer) exposes PostgreSQL outside the cluster; use ClusterIP
FAIL - fixtures/k8s/postgres-bad.yaml - k8s: Service "labflow-db-node" (type NodePort) exposes PostgreSQL outside the cluster; use ClusterIP
PASS - fixtures/k8s/postgres-good.yaml
2 files, 2 violations</div>
<p><em>The box above is the output of <code>lib.mjs</code> (JavaScript), not of Conftest or OPA.</em></p>
<p>Both Services are caught, including <code>NodePort</code> — the type people forget because it sounds "lighter" than LoadBalancer. The good file has <code>labflow-api</code> as a LoadBalancer on port 443 and still passes, because the rule targets database ports, not LoadBalancers in general.</p>

<h3>Hands-on 3: a Terraform plan — inspect what is about to be created</h3>
<p>Terraform source code can mislead: the real value lives in a variable, a <code>.tfvars</code> file or a module. The <strong>plan</strong> (the list of what will be created or changed) has already computed all of that. The command <code>terraform show -json</code> prints the plan as JSON — and that JSON is exactly <code>input</code> for Rego. We use <code>terraform_data</code> (a built-in Terraform resource that creates nothing in the cloud) to play the firewall rule for the database port; the AWS version uses the provider's security group resource (see the note below).</p>
<pre><code class="language-text">variable "db_cidrs" {
  type    = list(string)
  default = ["10.0.0.0/16"]
}

variable "with_dynamic" {
  type    = bool
  default = false
}

# terraform_data plays the database firewall rule: nothing is created in any cloud
resource "terraform_data" "db_ingress" {
  input = {
    from_port   = 5432
    to_port     = 5432
    cidr_blocks = var.db_cidrs
  }
}

resource "terraform_data" "web_ingress" {
  input = {
    from_port   = 443
    to_port     = 443
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# a "known after apply" value: the id exists only after apply
resource "terraform_data" "net" {
  count = var.with_dynamic ? 1 : 0
}

resource "terraform_data" "db_ingress_dynamic" {
  count = var.with_dynamic ? 1 : 0
  input = {
    from_port   = 5432
    to_port     = 5432
    cidr_blocks = [terraform_data.net[0].id]
  }
}</code></pre>
<pre><code class="language-text">package main

# reads the plan JSON: terraform show -json plan.bin
# skip resources being deleted or unchanged: their "after" is null/absent
is_skipped(rc) if rc.change.actions == ["delete"]

is_skipped(rc) if rc.change.actions == ["no-op"]

deny_tf_postgres_open contains msg if {
	some rc in input.resource_changes
	rc.type == "terraform_data"
	not is_skipped(rc)
	rule := rc.change.after.input
	rule.from_port &lt;= 5432
	rule.to_port &gt;= 5432
	"0.0.0.0/0" in rule.cidr_blocks
	msg := sprintf("terraform: %v opens PostgreSQL (5432) to 0.0.0.0/0", [rc.address])
}

# plan trap: a "known after apply" value is flagged in after_unknown, while "after" holds only null
deny_tf_postgres_unknown contains msg if {
	some rc in input.resource_changes
	rc.type == "terraform_data"
	not is_skipped(rc)
	rule := rc.change.after.input
	rule.from_port &lt;= 5432
	rule.to_port &gt;= 5432
	cidr_unknown(rc)
	msg := sprintf("terraform: %v has a PostgreSQL (5432) source range that is unknown until apply; make it a constant", [rc.address])
}

cidr_unknown(rc) if rc.change.after_unknown.input.cidr_blocks == true

cidr_unknown(rc) if {
	some flag in rc.change.after_unknown.input.cidr_blocks
	flag == true
}</code></pre>
<p>What follows is <strong>real Terraform 1.5.7</strong> running <code>init</code>, <code>plan</code> and <code>show -json</code> three times (defaults; injecting <code>0.0.0.0/0</code> through a variable; and a source range that is "known after apply"); only the rule-applying step is simulated:</p>
<div class="out">SIMULATION (not real Conftest/OPA) - the policy/*.rego rules rewritten in JS (lib.mjs)
default plan (10.0.0.0/16): terraform_version=1.5.7, resource_changes=terraform_data.db_ingress,terraform_data.web_ingress
PASS - plan.json
plan with db_cidrs = 0.0.0.0/0: terraform_version=1.5.7, resource_changes=terraform_data.db_ingress,terraform_data.web_ingress
FAIL - plan.json - terraform: terraform_data.db_ingress opens PostgreSQL (5432) to 0.0.0.0/0
plan with an unknown-after-apply range: terraform_version=1.5.7, resource_changes=terraform_data.db_ingress,terraform_data.db_ingress_dynamic[0],terraform_data.net[0],terraform_data.web_ingress
  after.input.cidr_blocks = [null], after_unknown.input.cidr_blocks = [true]
  old rule only (no unknown rule): 0 violations
FAIL - plan.json - terraform: terraform_data.db_ingress_dynamic[0] has a PostgreSQL (5432) source range that is unknown until apply; make it a constant
2 violations</div>
<p><em>The box above: real Terraform 1.5.7 produced the plans; the PASS/FAIL lines are printed by <code>lib.mjs</code> (JavaScript), not by Conftest.</em></p>
<p>One source, two plans, two results — that is why you check the plan and not only the source (here the rule is yours, not a built-in one). For real AWS, the resource type is <code>aws_security_group_rule</code> or <code>aws_vpc_security_group_ingress_rule</code> and the attribute names differ (for example <code>cidr_blocks</code> or <code>cidr_ipv4</code>): change <code>rc.type</code> and the attribute path according to the provider docs — open one of your own real plans and read the exact path before writing the rule.</p>
<h4>Plan trap: values not known yet, and resources about to be deleted</h4>
<p>The rule above reads only <code>rc.change.after.input</code>. A real plan has two shapes it mishandles unless you watch for them:</p>
<ol>
<li><strong>"Known after apply" values.</strong> A security group ID, a module output… exist only after apply. Terraform marks them <code>true</code> in <code>change.after_unknown</code>, while in <code>change.after</code> that spot is <code>null</code> or absent. In the third plan of the real output above: <code>after.input.cidr_blocks = [null]</code>, <code>after_unknown.input.cidr_blocks = [true]</code>; the old rule sees no <code>0.0.0.0/0</code> and stays silent — the line "old rule only: 0 violations" is a <em>false PASS</em>. This is exactly the "undefined = pass" loophole the Rego section promised to return to. Fix: add the rule <code>deny_tf_postgres_unknown</code> (already in <code>policy/terraform.rego</code>) that fires when <code>after_unknown</code> flags the source field of a database port, forcing authors to use a constant (or ask for a reviewed exception).</li>
<li><strong>Actions in <code>change.actions</code>.</strong> <code>resource_changes</code> also holds <code>["delete"]</code> (then <code>after</code> is <code>null</code>) and <code>["no-op"]</code>. The rule filters them with <code>is_skipped</code> so it neither reads <code>null</code> nor reports something that is about to disappear. Trade-off: a <code>no-op</code> resource (already present, unchanged) is not reported by this plan either; scanning the existing state is a separate job.</li>
</ol>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Conftest) — on your machine you should see:</strong> after <code>terraform plan -out=plan.bin</code> and <code>terraform show -json plan.bin &gt; plan.json</code>, the command <code>conftest test plan.json --policy policy</code> prints one FAIL line about <code>terraform_data.db_ingress</code> for the plan with <code>0.0.0.0/0</code>, and no FAIL for the default plan; for a plan with a not-yet-known value, a FAIL from <code>deny_tf_postgres_unknown</code>. <strong>Done when:</strong> the exit code is non-zero only for the bad plan or the plan with an unknown value.</p></div>

<h3>Hands-on 4: a Dockerfile — and the trap of "a rule running on the wrong file"</h3>
<p>For a Dockerfile, Conftest hands <code>input</code> an array of instructions, each with a name (<code>Cmd</code>, lowercase) and a list of values (<code>Value</code>). Create a folder <code>fixtures/docker/</code> with the three files below (a bad one, a good one and a multi-stage one). Our rules catch <code>FROM … :latest</code> and a missing <code>USER</code>:</p>
<pre><code class="language-text">FROM node:latest
WORKDIR /app
COPY . .
RUN npm ci
EXPOSE 3000
CMD ["node", "server.js"]</code></pre>
<pre><code class="language-text">FROM node:22.12.0-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]</code></pre>
<pre><code class="language-text">FROM node:22.12.0-bookworm-slim AS build
USER node
WORKDIR /app
COPY . .
RUN npm ci &amp;&amp; npm run build

FROM node:22.12.0-bookworm-slim
WORKDIR /app
COPY --from=build /app/dist ./dist
CMD ["node", "dist/server.js"]</code></pre>
<pre><code class="language-text">package main

# for a Dockerfile, Conftest feeds an array of instructions
# shape guard: these rules run only when the input LOOKS like a Dockerfile
is_dockerfile if {
	is_array(input)
	some instr in input
	instr.Cmd == "from"
}

deny_dockerfile_latest contains msg if {
	is_dockerfile
	some instr in input
	instr.Cmd == "from"
	endswith(instr.Value[0], ":latest")
	msg := sprintf("dockerfile: base image %v is floating (:latest)", [instr.Value[0]])
}

# simplified: only a USER after the LAST FROM counts (the final stage is what actually runs)
deny_dockerfile_no_user contains msg if {
	is_dockerfile
	not has_user_in_final_stage
	msg := "dockerfile: no USER instruction in the final stage; the container runs as root"
}

last_from := max({i | some i, instr in input; instr.Cmd == "from"})

has_user_in_final_stage if {
	some i, instr in input
	instr.Cmd == "user"
	i &gt; last_from
}</code></pre>
<p>About <code>USER</code>: a multi-stage Dockerfile runs only its final stage, so a <code>USER</code> in a build stage does not save a final stage that runs as root, and checking <code>USER</code> across the whole file both false-alarms and misses. So the rule counts only a <code>USER</code> that comes <em>after</em> the last <code>FROM</code> (<code>last_from</code>); <code>Dockerfile.multistage-bad</code> has <code>USER</code> in the build stage but a root final stage, and is caught. It is still a <strong>simplified</strong> rule — see the limits below.</p>
<pre><code class="language-bash">conftest parse fixtures/docker/Dockerfile.bad
conftest test fixtures/docker/Dockerfile.bad --policy policy</code></pre>
<div class="callout warn"><p><strong>One thing I am unsure of:</strong> the Conftest docs I could read list Dockerfile as a supported format but do <em>not</em> print the detailed <code>input</code> structure, so the <code>Cmd</code>/<code>Value</code> form above follows the familiar example and is not confirmed. Before editing the rule, look at the real structure with the <code>conftest parse</code> command above: it prints what Conftest builds, but wrapped in one extra outer array (<code>[[{…}, {…}]]</code>); when running <code>test</code>, Conftest peels that outer layer off, so inside the rule <code>input</code> is the array of instructions shown above. If <code>Cmd</code> is not lowercase or <code>Value</code> is not an array, adjust the rule before trusting any result. The Dockerfile reader in the simulation is a minimal home-made one, <strong>not Conftest's parser</strong>.</p></div>
<div class="out">[{"Cmd":"from","Value":["node:latest"]},{"Cmd":"workdir","Value":["/app"]}]
SIMULATION (not real Conftest/OPA) - the policy/*.rego rules rewritten in JS (lib.mjs)
FAIL - fixtures/docker/Dockerfile.bad - dockerfile: base image node:latest is floating (:latest)
FAIL - fixtures/docker/Dockerfile.bad - dockerfile: no USER instruction in the final stage; the container runs as root
PASS - fixtures/docker/Dockerfile.good
FAIL - fixtures/docker/Dockerfile.multistage-bad - dockerfile: no USER instruction in the final stage; the container runs as root
3 files, 3 violations
--- trap: drop the input-shape guard (is_dockerfile), then feed it a Compose file ---
with guard   : []
without guard: ["dockerfile: no USER instruction in the final stage; the container runs as root"]</div>
<p><em>The box above is the output of <code>lib.mjs</code> (JavaScript), not of Conftest or OPA.</em></p>
<p>The last two lines are the lesson: all rules share the namespace <code>main</code> and Conftest runs <em>every</em> rule on <em>every</em> file. A "missing USER" rule without an input-shape guard would <strong>fire falsely on a Compose file</strong> (a Compose file has no <code>user</code> instruction at all). The <code>is_dockerfile</code> function at the top of the file is that guard — each rule must say "I apply only to this kind of data".</p>
<div class="callout warn"><p><strong>Remaining limits of the Dockerfile rule:</strong> it is a simplified rule, reliable only for a single-stage Dockerfile or a multi-stage one whose final stage is what runs. It only asks "is there a <code>USER</code> after the last <code>FROM</code>", not what it says: <code>USER root</code> or <code>USER 0</code> still passes. <code>FROM node</code> with no tag is also <code>latest</code> but is not caught, and an image name taken from a variable (<code>ARG TAG=latest</code> then <code>FROM node:&#36;{TAG}</code>) also slips through, because the rule only sees raw text. (<code>FROM --platform=… node:latest</code> is still caught: Conftest keeps flags in a separate <code>Flags</code> field, so <code>Value[0]</code> is still the image.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a rule that fires falsely makes the whole team switch rules off.</strong> When an old policy flags files it should not touch, people add exceptions or remove the whole rule set. Remember the fire alarm that rings because of bread smoke (lesson <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a>). Always include a test "this rule must stay silent on other file types".</p></div>

<h3>Testing policy: rules are code, so they need tests</h3>
<p>A deny rule fails in two ways: <strong>false alarm</strong> (people hate it and turn it off) and <strong>a miss</strong> (false safety — worse, because nobody knows). Only tests catch the second kind. Per the OPA docs, tests are Rego rules whose names start with <code>test_</code>; <code>opa test</code> runs them all (you can pass directories). Per the Conftest docs, put tests in <code>policy/deployment_test.rego</code> by convention and run them with <code>conftest verify --policy ./policy</code>. The keyword <code>with input as</code> replaces <code>input</code> with a small example right on the spot. The test file must sit next to the rule file in the <code>policy/</code> directory, declare the same <code>package main</code> (so it can see rules like <code>deny_compose_postgres_published</code>), and have a file name ending in <code>_test.rego</code> — like <code>policy/postgres_test.rego</code> below.</p>
<pre><code class="language-text">package main

test_compose_short_all_interfaces_denied if {
	count(deny_compose_postgres_published) == 1 with input as {"services": {"db": {"ports": ["5432:5432"]}}}
}

test_compose_loopback_allowed if {
	count(deny_compose_postgres_published) == 0 with input as {"services": {"db": {"ports": ["127.0.0.1:5432:5432"]}}}
}

test_compose_container_only_denied if {
	count(deny_compose_postgres_published) == 1 with input as {"services": {"db": {"ports": ["5432"]}}}
}

test_compose_long_without_host_ip_denied if {
	count(deny_compose_postgres_published) == 1 with input as {"services": {"db": {"ports": [{"target": 5432, "published": 5433}]}}}
}

test_compose_other_ports_ignored if {
	count(deny_compose_postgres_published) == 0 with input as {"services": {"api": {"ports": ["3000:3000"]}}}
}

test_k8s_loadbalancer_denied if {
	count(deny_k8s_postgres_exposed) == 1 with input as {"kind": "Service", "metadata": {"name": "db"}, "spec": {"type": "LoadBalancer", "ports": [{"port": 5432}]}}
}

test_k8s_clusterip_allowed if {
	count(deny_k8s_postgres_exposed) == 0 with input as {"kind": "Service", "metadata": {"name": "db"}, "spec": {"type": "ClusterIP", "ports": [{"port": 5432}]}}
}

test_dockerfile_rules_ignore_yaml if {
	count(deny_dockerfile_no_user) == 0 with input as {"services": {"db": {"ports": ["5432:5432"]}}}
}

test_dockerfile_without_user_denied if {
	count(deny_dockerfile_no_user) == 1 with input as [{"Cmd": "from", "Value": ["node:22"]}]
}

test_dockerfile_user_only_in_build_stage_denied if {
	count(deny_dockerfile_no_user) == 1 with input as [{"Cmd": "from", "Value": ["node:22"]}, {"Cmd": "user", "Value": ["node"]}, {"Cmd": "from", "Value": ["node:22"]}]
}

test_dockerfile_user_in_final_stage_allowed if {
	count(deny_dockerfile_no_user) == 0 with input as [{"Cmd": "from", "Value": ["node:22"]}, {"Cmd": "from", "Value": ["node:22"]}, {"Cmd": "user", "Value": ["node"]}]
}

test_tf_open_denied if {
	count(deny_tf_postgres_open) == 1 with input as {"resource_changes": [{"address": "terraform_data.db", "type": "terraform_data", "change": {"actions": ["create"], "after": {"input": {"from_port": 5432, "to_port": 5432, "cidr_blocks": ["0.0.0.0/0"]}}}}]}
}

test_tf_delete_ignored if {
	count(deny_tf_postgres_open) == 0 with input as {"resource_changes": [{"address": "terraform_data.db", "type": "terraform_data", "change": {"actions": ["delete"], "after": null}}]}
}

test_tf_unknown_denied if {
	count(deny_tf_postgres_unknown) == 1 with input as {"resource_changes": [{"address": "terraform_data.db", "type": "terraform_data", "change": {"actions": ["create"], "after": {"input": {"from_port": 5432, "to_port": 5432, "cidr_blocks": [null]}}, "after_unknown": {"input": {"cidr_blocks": [true]}}}}]}
}</code></pre>
<p>Note the style: <code>count(deny_compose_postgres_published) == 1</code>, not just <code>deny_compose_postgres_published</code>. Reason: an empty set is still a <em>defined</em> value, so <code>test_x if { deny_x with input as … }</code> always PASSES even when the rule catches nothing. That is why you must assert <code>count(...) == 1</code> for the case that must be blocked and <code>== 0</code> for the case that must pass. Counting members is what lets you say "exactly one violation" or "none at all". Check both directions: the case that <em>must be blocked</em> and the case that <em>must pass</em>.</p>
<pre><code class="language-bash">opa test policy -v
conftest verify --policy policy</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no OPA/Conftest) — on your machine you should see:</strong> <code>opa test policy -v</code> lists each test with PASS/FAIL (OPA docs: the form <code>data.&lt;package&gt;.test_name: PASS</code>), ending with a total like "PASS: n/n". <strong>Done when:</strong> all 14 tests PASS and the exit code is 0.</p></div>
<p>The simulation below runs exactly the 14 matching cases, then does something useful: <strong>it deliberately breaks the rule</strong> (pretending someone deleted the long-syntax branch) to see whether the test suite complains. A test suite that has never been seen red proves nothing.</p>
<div class="out">SIMULATION (not real Conftest/OPA) - the policy/*.rego rules rewritten in JS (lib.mjs)
== rules intact
PASS test_compose_short_all_interfaces_denied
PASS test_compose_loopback_allowed
PASS test_compose_container_only_denied
PASS test_compose_long_without_host_ip_denied
PASS test_compose_other_ports_ignored
PASS test_k8s_loadbalancer_denied
PASS test_k8s_clusterip_allowed
PASS test_dockerfile_rules_ignore_yaml
PASS test_dockerfile_without_user_denied
PASS test_dockerfile_user_only_in_build_stage_denied
PASS test_dockerfile_user_in_final_stage_allowed
PASS test_tf_open_denied
PASS test_tf_delete_ignored
PASS test_tf_unknown_denied
14/14
== rules tampered: someone deleted the long-syntax branch (skipLong)
PASS test_compose_short_all_interfaces_denied
PASS test_compose_loopback_allowed
PASS test_compose_container_only_denied
FAIL test_compose_long_without_host_ip_denied (want 1 violations, rule gave 0)
PASS test_compose_other_ports_ignored
PASS test_k8s_loadbalancer_denied
PASS test_k8s_clusterip_allowed
PASS test_dockerfile_rules_ignore_yaml
PASS test_dockerfile_without_user_denied
PASS test_dockerfile_user_only_in_build_stage_denied
PASS test_dockerfile_user_in_final_stage_allowed
PASS test_tf_open_denied
PASS test_tf_delete_ignored
PASS test_tf_unknown_denied
13/14</div>
<p><em>The box above is the output of <code>05-test.mjs</code>/<code>lib.mjs</code> (JavaScript), not of <code>opa test</code> or Conftest.</em></p>
<p>The test <code>test_compose_long_without_host_ip_denied</code> turns red the moment the rule is altered. That is the safety net for when someone later "tidies" the rule.</p>

<h3>Exceptions: allowed, but with a name, a reason and an expiry</h3>
<p>Sooner or later someone needs to open a real port (say a temporary debugging Service). The bad way is to switch the whole rule off. The good way: Conftest has an <code>exception</code> mechanism — per the docs, an <code>exception</code> rule returns a list of rule names exempted (the part after <code>deny_</code>), applying only to the input that matches the condition:</p>
<pre><code class="language-text">exception contains rules if {
    input.kind == "Service"
    input.metadata.name == "labflow-db-debug"
    rules := ["k8s_postgres_exposed"]    # exempts exactly the rule deny_k8s_postgres_exposed
}</code></pre>
<p>Two habits to keep: the exception lives in the same policy repo (reviewed like any change) and carries an <strong>expiry date + approver</strong> right on it. For exceptions by annotation see <a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3</a> (in progress); choosing "hard block or warning only" is covered in <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a>.</p>

<h3>Putting it in the pull request</h3>
<p>A policy that does not run in CI is just nice documentation. The workflow below has two steps: <em>test the policy</em> (<code>verify</code>) and then <em>check the repo's real config files</em> (<code>test</code> on <code>docker-compose.yml</code> and the <code>k8s/</code> directory). The <code>fixtures/*-bad</code> files are for <code>conftest verify</code> and the lab only and do <strong>not</strong> go into this check: if you only checked the <code>*-good</code> files the step would always be green and prove nothing. Minimal permission <code>contents: read</code>, actions pinned by SHA (lesson <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a>). The authoring machine does not run Docker, so the workflow was only syntax-checked with the real actionlint:</p>
<pre><code class="language-yaml">name: policy

on:
  pull_request:

permissions: {}

jobs:
  conftest:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
    env:
      # replace CHECKED-VERSION with a tag (or @sha256:digest) you looked up on Releases / Docker Hub
      CONFTEST_IMAGE: openpolicyagent/conftest:CHECKED-VERSION
    steps:
      # pin the full commit SHA of a release you checked on its Releases page
      - uses: actions/checkout@&lt;full-commit-SHA-of-a-checked-release&gt;
        with:
          persist-credentials: false
      # Conftest tag: look up Releases / Docker Hub, then pin the tag or digest
      - name: Test the policies themselves
        run: docker run --rm -v "$PWD:/project" "$CONFTEST_IMAGE" verify --policy policy
      # check the repo's REAL config files. fixtures/*-bad are for verify/lab only, not here
      - name: Check the real config files
        run: |
          docker run --rm -v "$PWD:/project" "$CONFTEST_IMAGE" test --policy policy &#92;
            docker-compose.yml k8s/</code></pre>
<div class="out">fixtures/compose-bad.yml: 1 documents, top-level keys = services
fixtures/compose-good.yml: 1 documents, top-level keys = services
fixtures/k8s/postgres-bad.yaml: 2 documents, top-level keys = apiVersion, kind, metadata, spec
fixtures/k8s/postgres-good.yaml: 2 documents, top-level keys = apiVersion, kind, metadata, spec
.github/workflows/policy.yml: 1 documents, top-level keys = name, on, permissions, jobs
actionlint 1.7.12: exit 0 (no warnings)
terraform fmt -check (1.5.7): exit 0 (formatted correctly)</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Docker/Conftest/runner):</strong> the workflow was only syntax-checked by actionlint. Two placeholders you must fill in yourself: <code>CHECKED-VERSION</code> (look up the Conftest Releases page and Docker Hub, then pin the tag or digest — I give no version number because I did not verify one) and the full SHA of <code>actions/checkout</code> (take it from a release you checked). The image's use of the <code>/project</code> directory follows the Conftest README as I remember it, unverified. <strong>Done when:</strong> a PR that changes the repo's real <code>docker-compose.yml</code> to <code>"5432:5432"</code> has a red step; changing it back to <code>"127.0.0.1:5432:5432"</code> turns it green. To block merging, add this step to the ruleset's required checks (see <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>).</p></div>

<h3>How it is done at a company</h3>
<ul>
<li><strong>One shared policy repo.</strong> The company's/client's rules live in a separate repo with an owner (often a security champion or the platform team). Application repos pull them with <code>conftest pull</code> or <code>--update</code> (Conftest docs, sharing section: pull over a URL, Git or an OCI registry).</li>
<li><strong>Roll out from light to heavy.</strong> A new rule often starts as <code>warn</code> for a while so the team can catch up, then is raised to <code>deny</code>. If a rule burns the team out, fix the rule — do not make the whole team suffer.</li>
<li><strong>Exceptions with an expiry and a named approver</strong>, kept in Git — they are evidence for audits (see <a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">9.3</a>).</li>
<li><strong>Two layers, not substitutes.</strong> Conftest at the PR blocks early, cheaply, with fast feedback for developers; Kubernetes admission control (blocking at resource creation, as Gatekeeper does using OPA, or Kyverno) is the last layer for what slipped through. Lesson 8.4 of cloud-container-security (in progress) goes deeper on the second layer.</li>
<li><strong>An intern DevOps in the first week on a project</strong> is more often asked to "fix a PR that is red because of policy" than to write rules: you read the FAIL line, understand what the rule asks, fix the config — or request an exception through the proper process. Being able to read Rego and run <code>conftest test</code> locally before pushing is a valuable skill. Projects for foreign clients often come with a security checklist; a rule like "do not publish database ports" answers that checklist with runnable evidence instead of a promise.</li>
</ul>

<h3>cuongthai.com today, and when you do not need this yet</h3>
<p>cuongthai.com runs PostgreSQL and Redis with Docker Compose behind nginx on one VPS, deployed by a script you run yourself. For that setup, one person looking at the compose file before deploying and checking which ports the server is listening on is enough — adding a policy engine to guard one file with one editor is overkill. This mechanism starts to pay off when <strong>many repos or many people edit configuration</strong>, when rules must be <em>identical</em> everywhere, when a client demands automated evidence, or when a database port has nearly leaked once and you want the machine to block it next time. The SWP391 group project is a good place to practise: 4–5 people editing the same <code>docker-compose.yml</code>, exactly this kind of mistake.</p>

<h3>What the interviewer will ask</h3>
<div class="kv-grid">
<div class="kv"><span class="k">1. (Intern/fresher) "What is policy as code? Give an example."</span><span class="v"><strong>Sample:</strong> security rules written as files that run automatically in CI, for example "do not publish the PostgreSQL port on all interfaces" run on docker-compose on every PR. <strong>Follow-up:</strong> "How is that different from reading a checklist?" — a machine checks every PR the same way, with versions and tests. <strong>Common mistake:</strong> answering "it is a linter" without saying the rules are <em>your organisation's own</em>.</span></div>
<div class="kv"><span class="k">2. (Fresher) "How do OPA, Rego and Conftest differ?"</span><span class="v"><strong>Sample:</strong> OPA is the policy evaluation engine; Rego is the language the rules are written in; Conftest is the tool that reads config files, hands them to OPA and prints results for CI. <strong>Follow-up:</strong> "How does a Rego rule read a YAML file?" — through <code>input</code>, built by a parser. <strong>Common mistake:</strong> calling Conftest "a language".</span></div>
<div class="kv"><span class="k">3. (1–2 years) "How do you know your rule does not miss anything?"</span><span class="v"><strong>Sample:</strong> write <code>test_*</code> rules with <code>with input as</code> for both the case to block and the case to pass, run them with <code>opa test</code> or <code>conftest verify</code> in CI; try breaking the rule to see whether a test turns red. <strong>Follow-up:</strong> "Why use <code>count()</code>?" — an empty set is still a defined value. <strong>Common mistake:</strong> testing only the blocked case.</span></div>
<div class="kv"><span class="k">4. (3+ years) "How do Conftest in a PR and an admission controller in the cluster differ, and why have both?"</span><span class="v"><strong>Sample:</strong> the PR blocks early on source files, fast and cheap but only sees what goes through the pipeline; admission blocks at the cluster's door, catching things created by hand with <code>kubectl</code> or other tools. <strong>Follow-up:</strong> "How do you keep the same rule consistent in two places?" — one policy repo, one source of rules. <strong>Common mistake:</strong> believing one layer replaces the other.</span></div>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a folder <code>lab-opa/</code>; create <code>policy/postgres.rego</code>, <code>fixtures/compose-bad.yml</code> and <code>fixtures/compose-good.yml</code> from the contents in this lesson. Install Conftest following conftest.dev and run <code>conftest test fixtures/compose-bad.yml --policy policy</code>, then <code>conftest parse fixtures/compose-bad.yml</code> to see the real <code>input</code>.</li>
<li>Add <code>"6379"</code> to <code>db_ports</code>; edit the bad file so the <code>cache</code> service publishes <code>6379:6379</code>; run again and confirm Redis is caught too (note: the message still says "PostgreSQL" — fix the wording yourself).</li>
<li>Write one more test for the case <code>"[::1]:5432:5432"</code> (must pass), then run <code>conftest verify --policy policy</code>.</li>
<li>Deliberately delete the long-syntax branch in the rule, rerun the tests and watch one turn red; undo it.</li>
<li>Run <code>terraform plan</code> + <code>terraform show -json</code> on a small configuration of your own and read which path each attribute sits at in the JSON before writing a rule.</li>
</ol><p><strong>Done when:</strong> the bad file gives a non-zero exit code with a FAIL line naming the right service, the good file gives 0, and your test suite has at least one test that turns red when the rule is broken.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Policy as code</span><span class="v">Security rules written as versioned, reviewed, tested files that run automatically.</span></div>
<div class="kv"><span class="k">OPA — Open Policy Agent</span><span class="v">The engine that takes input data and rules and returns a decision.</span></div>
<div class="kv"><span class="k">Rego</span><span class="v">OPA's declarative language: "report a violation IF all conditions hold".</span></div>
<div class="kv"><span class="k">Conftest</span><span class="v">The tool that runs Rego rules on config files and returns an exit code for CI.</span></div>
<div class="kv"><span class="k">input</span><span class="v">The data tree a parser builds from a file; Rego rules read only this.</span></div>
<div class="kv"><span class="k">deny / warn</span><span class="v">Rule names Conftest recognises: deny fails the run, warn only warns.</span></div>
<div class="kv"><span class="k">exception</span><span class="v">A mechanism that exempts one rule for one specific input.</span></div>
<div class="kv"><span class="k">plan</span><span class="v">The list of changes Terraform will make; export it as JSON with <code>terraform show -json</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Policy as code turns house rules into an automatic ticket gate: in Git, reviewed, tested and run in CI.</li>
<li>OPA is the engine, Rego is the language, Conftest is the tool that reads config files and returns an exit code.</li>
<li>Rules read <code>input</code> built by a parser; each rule must restrict the kind of data it applies to so it does not fire falsely.</li>
<li>A deny rule must catch every way of writing the same idea (short port, long port, missing host_ip) — and a Terraform plan shows the real values that source code can hide.</li>
<li>Policy needs two-way tests (must block, must pass), counted with <code>count()</code>, and a deliberate break to prove the tests can fail.</li>
<li>Exceptions need a name, a reason, an expiry and an approver; for one VPS, one compose file and one editor, reading it by eye is still enough.</li>
</ul>
<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Conftest — official documentation</span><span class="lc-sub">How to install, write and run policies, exceptions, sharing policies; read it to compare with the real tool's output.</span></span>
</a>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Open Policy Agent — documentation</span><span class="lc-sub">The Rego language, policy testing (opa test) and the built-in functions.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">The GitHub Actions workflow checker used above to syntax-check the policy workflow.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Policy as code (chính sách như mã)</span>
<h2>Nội quy bảo mật viết thành máy soát vé: OPA, Rego và Conftest soi tệp cấu hình trước khi nó thành hạ tầng</h2>
<p class="lead">Ai cũng biết luật "đừng để cổng PostgreSQL ra internet". Nhưng luật nằm trong wiki thì chỉ có người nhớ mới giữ. Bài này dạy bạn biến luật đó thành <strong>một tệp chính sách chạy tự động</strong> trên Dockerfile, docker-compose, YAML Kubernetes và plan Terraform — rồi <strong>kiểm thử chính sách</strong> như kiểm thử mã. Xong bài, bạn viết được luật Rego đầu tiên và biết nó chặn PR ở đâu.</p>

<h3>Phần đã có, và phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 — Công bố cổng, và cái bẫy tường lửa</a>: khi bạn viết <code>5432:5432</code>, cổng được mở trên mọi giao diện mạng của máy chủ, và tường lửa thường không cứu được bạn như bạn tưởng. Bài này không giảng lại cơ chế đó — nó biến bài học thành một luật máy tự kiểm.</p></div>
<div class="callout ok"><p>Nối tiếp bài cùng khoá <a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3 — Quét IaC</a> và <a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4 — Hadolint</a>: các công cụ quét có sẵn luật dựng sẵn. Bài 9.1 trả lời câu hỏi kế tiếp: <em>luật của riêng công ty bạn</em> nên viết bằng ngôn ngữ nào để mọi repo dùng chung, kiểm thử được và để người không viết JavaScript cũng đọc được?</p></div>
<p>Cột "khoá này đi sâu thêm" của bài: ngôn ngữ chính sách Rego, công cụ Conftest, cách <strong>đưa chính sách vào PR</strong>, cách <strong>test chính sách</strong>, ngoại lệ có hạn. Phần OPA chạy bên trong cụm Kubernetes (Gatekeeper) sẽ học kỹ ở khoá <a href="/courses/cloud-container-security">cloud-container-security</a> (bài 8.4, đang soạn), còn plan Terraform ở khoá <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> (bài 10.4, đang soạn).</p>

<h3>Policy as code là gì, bằng lời đời thường</h3>
<p>Hãy nghĩ tới <strong>máy soát vé ở ga tàu</strong>. Nội quy "không vé thì không vào" từng là lời dặn của bác bảo vệ — hôm nay nhớ, mai quên, ca đêm khác ca ngày. Khi nội quy được <em>lắp thành máy</em>, mọi người qua cổng đều bị kiểm giống nhau, và muốn đổi nội quy thì phải đổi máy một cách có biên bản.</p>
<p><strong>Policy as code</strong> (chính sách như mã) là việc đó cho cấu hình: luật bảo mật được viết thành tệp văn bản, nằm trong Git, qua review, có test, và chạy tự động trong CI. Ba cái tên bạn sẽ gặp, mỗi cái một vai:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">OPA</span><span class="lz-v">Open Policy Agent (bộ máy chính sách mã nguồn mở): "bộ não" nhận dữ liệu vào, đối chiếu với luật, trả kết quả. Không biết Docker hay Kubernetes là gì — chỉ biết dữ liệu có cấu trúc (JSON).</span></div>
<div class="lz-layer"><span class="lz-k">Rego</span><span class="lz-v">Ngôn ngữ viết luật cho OPA. Một tệp <code>.rego</code> là danh sách các luật dạng "nếu những điều kiện này đều đúng thì báo vi phạm".</span></div>
<div class="lz-layer"><span class="lz-k">Conftest</span><span class="lz-v">Công cụ dòng lệnh đọc tệp cấu hình của bạn (YAML, JSON, Dockerfile, HCL…), biến chúng thành dữ liệu cho OPA, chạy các luật Rego, in kết quả và trả mã thoát để CI đỏ hay xanh.</span></div>
<div class="lz-layer"><span class="lz-k">Tệp cấu hình</span><span class="lz-v">Thứ cần soát: <code>docker-compose.yml</code>, <code>Dockerfile</code>, manifest Kubernetes, plan Terraform dạng JSON.</span></div>
</div>

<h3>Đường đi của một lần kiểm</h3>
<p>Điều quan trọng nhất cần hiểu: <strong>luật Rego không đọc tệp thô</strong>. Nó đọc một cấu trúc dữ liệu tên là <code>input</code> (đầu vào). Conftest làm khâu phiên dịch: tệp YAML thành <code>input</code> dạng đối tượng, Dockerfile thành <code>input</code> dạng mảng các lệnh, plan Terraform JSON thành <code>input</code> chính là cái JSON đó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tệp cấu hình</span><span class="lz-d">Một tệp trong PR: compose, Dockerfile, YAML, plan JSON.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Parser (bộ đọc)</span><span class="lz-d">Conftest chọn bộ đọc, biến tệp thành cây dữ liệu — gọi là <code>input</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Luật Rego</span><span class="lz-d">Mỗi luật <code>deny</code> kiểm <code>input</code>; điều kiện đúng hết thì sinh một câu thông báo.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kết quả</span><span class="lz-d">In <code>FAIL</code> kèm câu thông báo; có vi phạm thì mã thoát khác 0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">CI</span><span class="lz-d">Mã thoát khác 0 làm bước CI đỏ, PR không merge được nếu bước này là check bắt buộc.</span></div>
</div>
<p>Theo tài liệu Conftest, mặc định chính sách nằm trong thư mục <code>policy</code>, trong namespace (không gian tên của Rego) <code>main</code>, và Conftest tìm các luật tên <code>deny</code>, <code>violation</code> và <code>warn</code>; có thể thêm đuôi, ví dụ <code>deny_myrule</code>. <code>deny</code>/<code>violation</code> làm lệnh thất bại; <code>warn</code> chỉ cảnh báo. Mặc định, Conftest chỉ trả mã thoát 1 khi có <em>thất bại</em>; cờ <code>--fail-on-warn</code> bắt cả cảnh báo cũng làm đỏ (tài liệu Conftest, đọc 09/12/2026).</p>

<h3>Rego trong năm phút</h3>
<p>Rego khác ngôn ngữ bạn quen (JavaScript, Java) ở một điểm: nó <strong>không có lệnh "làm rồi trả về"</strong>. Một luật là một <em>khẳng định</em> kèm điều kiện. Bạn đọc nó như đọc câu "Báo vi phạm với thông điệp <em>msg</em> NẾU các dòng sau đều đúng".</p>
<pre><code class="language-text">deny_ten_luat contains msg if {
    dieu_kien_1        # mỗi dòng là một điều kiện, tất cả phải ĐÚNG (như AND)
    dieu_kien_2
    msg := "câu báo cho người đọc"
}</code></pre>
<table>
<thead><tr><th>Mảnh cú pháp</th><th>Nghĩa đời thường</th></tr></thead>
<tbody>
<tr><td><code>deny_x contains msg if { … }</code></td><td>"Thêm <em>msg</em> vào tập các vi phạm của luật deny_x nếu thân luật đúng." Có bao nhiêu cách vi phạm thì tập có bấy nhiêu phần tử.</td></tr>
<tr><td><code>some p in svc.ports</code></td><td>"Với mỗi phần tử p trong danh sách cổng" — lặp qua danh sách; thân luật chạy cho từng p.</td></tr>
<tr><td><code>some name, svc in input.services</code></td><td>Duyệt một <em>map</em> (đối tượng khoá–giá trị): <code>name</code> là khoá (tên service), <code>svc</code> là giá trị (cấu hình của service đó). Thân luật chạy cho từng cặp.</td></tr>
<tr><td><code>is_string(p)</code>, <code>is_object(p)</code></td><td>Kiểm kiểu dữ liệu. Cổng Compose có thể là chuỗi (<code>"5432:5432"</code>) hoặc đối tượng (cú pháp dài), mỗi kiểu cần một nhánh luật riêng.</td></tr>
<tr><td><code>:=</code></td><td>Gán giá trị cho một tên (như <code>const</code>), không phải so sánh; so sánh dùng <code>==</code>.</td></tr>
<tr><td><code>not startswith(p, "127.0.0.1:")</code></td><td>Điều kiện phủ định: đúng khi biểu thức bên trong <em>không đúng hoặc không xác định</em>.</td></tr>
<tr><td><code>x in tap</code></td><td>"x có nằm trong tập/danh sách không".</td></tr>
<tr><td><code>msg := sprintf("…%v…", [giá_trị])</code></td><td>Ghép chuỗi thông báo, giống <code>printf</code>.</td></tr>
</tbody>
</table>
<p>Hai điều làm người mới vấp nhiều nhất. Một: <strong>Rego không có luồng if/else như JavaScript</strong> — muốn cấm A trừ B thì viết điều kiện "A" cùng điều kiện "<code>not B</code>". Từ khoá <code>else</code> có tồn tại (dùng cho luật hoàn chỉnh) nhưng hiếm dùng với <code>deny</code>. Hai: một biểu thức <strong>không xác định</strong> (undefined — ví dụ đọc khoá không tồn tại) khiến cả thân luật dừng và <em>không báo gì</em>, chứ không báo lỗi. Với luật cấm, "không báo gì" nghĩa là <em>qua</em> — hãy nhớ điều này, nó là mầm của lỗ hổng ở phần kiểm thử.</p>
<div class="callout warn"><p>Cú pháp <code>deny contains msg if { … }</code> là cú pháp Rego hiện hành (OPA 1.x), cũng là cú pháp trong ví dụ của tài liệu Conftest. Rất nhiều bài trên mạng còn viết kiểu cũ <code>deny[msg] { … }</code> — nếu copy về mà báo lỗi cú pháp thì đó là lý do.</p></div>

<h3>Chạy thử 1: cấm công bố cổng PostgreSQL trong docker-compose</h3>
<div class="callout danger"><p><strong>Sự cố thật: cổng cơ sở dữ liệu hở ra internet.</strong> Từ cuối 2016 đến đầu 2017, nhiều nhóm tấn công quét internet tìm máy chủ MongoDB mở cổng ra ngoài mà không đặt mật khẩu quản trị, xoá dữ liệu rồi để lại ghi chú đòi tiền chuộc bằng Bitcoin. Krebs on Security (<a href="https://krebsonsecurity.com/2017/01/extortionists-wipe-thousands-of-databases-victims-who-pay-up-get-stiffed/" target="_blank" rel="noopener">bài ngày 10/01/2017</a>) tường thuật việc hàng loạt cơ sở dữ liệu bị xoá và nhiều nạn nhân trả tiền mà không thấy lấy lại dữ liệu; theo The Hacker News, nguyên nhân là cấu hình sai chứ không phải lỗi phần mềm MongoDB. Đó là MongoDB chứ không phải PostgreSQL, nhưng cơ chế y hệt: <em>cổng CSDL phơi ra mọi giao diện, thiếu xác thực</em>. Cách phòng gồm ba lớp: không công bố cổng (chính là luật của bài này), bắt buộc xác thực, và có bản sao lưu đã diễn tập phục hồi. Tôi không nêu số lượng cụ thể vì các nguồn đưa con số khác nhau.</p></div>
<p>Bối cảnh: đồ án LabFlow của bạn có service <code>db</code> chạy <code>postgres:17</code>. Có bốn cách viết cổng mà ai đó trong nhóm có thể dùng — và chỉ một cách an toàn. Đây là tệp "xấu" và tệp "tốt":</p>
<pre><code class="language-yaml">services:
  api:
    image: ghcr.io/example/labflow-api:1.4.0
    ports:
      - "127.0.0.1:3000:3000"
  db:
    image: postgres:17
    ports:
      - "5432:5432"
  db-debug:
    image: postgres:17
    ports:
      - "5432"
  db-long:
    image: postgres:17
    ports:
      - target: 5432
        published: 5433
        protocol: tcp</code></pre>
<pre><code class="language-yaml">services:
  api:
    image: ghcr.io/example/labflow-api:1.4.0
    ports:
      - "127.0.0.1:3000:3000"
  db:
    image: postgres:17
    ports:
      - "127.0.0.1:5432:5432"
  db-long:
    image: postgres:17
    ports:
      - target: 5432
        published: 5433
        host_ip: 127.0.0.1
  cache:
    image: redis:7</code></pre>
<p>Bốn cách viết, nói bằng lời: <code>"5432:5432"</code> mở cổng 5432 trên <em>mọi</em> giao diện của máy chủ. <code>"5432"</code> (chỉ cổng container) nghe có vẻ hiền, nhưng Docker vẫn công bố nó ra một cổng ngẫu nhiên của máy chủ trên mọi giao diện — một chỗ rất dễ lọt. Cú pháp dài với <code>target: 5432</code> mà thiếu <code>host_ip</code> cũng như vậy. Chỉ <code>127.0.0.1:5432:5432</code> (hoặc có <code>host_ip: 127.0.0.1</code>) giữ cổng trong nội bộ máy. Luật của chúng ta:</p>
<pre><code class="language-text">package main

# Cổng của PostgreSQL. Muốn thêm Redis thì thêm "6379".
db_ports := {"5432"}

loopback_ips := {"127.0.0.1", "::1"}

# ---------- Docker Compose ----------
# cú pháp ngắn: "5432:5432", "5432", "127.0.0.1:5432:5432"
deny_compose_postgres_published contains msg if {
	some name, svc in input.services
	some p in svc.ports
	is_string(p)
	not startswith(p, "127.0.0.1:")
	not startswith(p, "[::1]:")
	container_port(p) in db_ports
	msg := sprintf("compose: service %q publishes PostgreSQL port (%v) on all interfaces; bind 127.0.0.1 or drop ports", [name, p])
}

# cú pháp dài: {target, published, host_ip}
deny_compose_postgres_published contains msg if {
	some name, svc in input.services
	some p in svc.ports
	is_object(p)
	sprintf("%v", [p.target]) in db_ports
	not p.host_ip in loopback_ips
	msg := sprintf("compose: service %q publishes PostgreSQL port (target %v) without a loopback host_ip", [name, p.target])
}

container_port(p) := cp if {
	parts := split(p, ":")
	cp := split(parts[count(parts) - 1], "/")[0]
}

# ---------- Kubernetes ----------
deny_k8s_postgres_exposed contains msg if {
	input.kind == "Service"
	input.spec.type in {"LoadBalancer", "NodePort"}
	some port in input.spec.ports
	is_db_port(port)
	msg := sprintf("k8s: Service %q (type %v) exposes PostgreSQL outside the cluster; use ClusterIP", [input.metadata.name, input.spec.type])
}

is_db_port(port) if sprintf("%v", [port.port]) in db_ports

is_db_port(port) if sprintf("%v", [port.targetPort]) in db_ports</code></pre>
<p>Đọc luật đầu theo thứ tự: với mỗi service, với mỗi cổng, cổng là chuỗi, <em>không</em> bắt đầu bằng <code>127.0.0.1:</code> hay <code>[::1]:</code>, cổng container thuộc tập <code>db_ports</code> ⇒ báo. Hàm <code>container_port</code> tách phần sau dấu hai chấm cuối cùng và bỏ đuôi <code>/tcp</code>. Muốn bảo vệ cả Redis, bạn chỉ thêm <code>"6379"</code> vào <code>db_ports</code> — đó là sức mạnh của việc tách "dữ liệu" khỏi "logic".</p>
<div class="callout warn"><p><strong>Rego ở đây chưa chạy trong bài (máy soạn không có OPA/Conftest).</strong> Để bạn <em>thấy</em> được hành vi, tôi viết lại đúng các luật đó bằng JavaScript (<code>lib.mjs</code>) và chạy trên đúng các tệp ở trên. Output dưới đây là <strong>mô phỏng</strong>: nó giữ đúng logic từng nhánh của luật, nhưng không phải Conftest — định dạng dòng có thể khác bản thật, và nó không kiểm được lỗi cú pháp Rego. Bước chạy Conftest thật nằm ở mục sau.</p></div>
<div class="out">SIMULATION (not real Conftest/OPA) - the policy/*.rego rules rewritten in JS (lib.mjs)
FAIL - fixtures/compose-bad.yml - compose: service "db" publishes PostgreSQL port (5432:5432) on all interfaces; bind 127.0.0.1 or drop ports
FAIL - fixtures/compose-bad.yml - compose: service "db-debug" publishes PostgreSQL port (5432) on all interfaces; bind 127.0.0.1 or drop ports
FAIL - fixtures/compose-bad.yml - compose: service "db-long" publishes PostgreSQL port (target 5432) without a loopback host_ip
PASS - fixtures/compose-good.yml
2 files, 3 violations</div>
<p><em>Khung trên là output của <code>lib.mjs</code> (JavaScript), không phải của Conftest hay OPA.</em></p>
<p>Ba vi phạm đúng như dự đoán: <code>db</code> (cách viết phổ biến nhất), <code>db-debug</code> (cổng "chỉ container" — nhánh cú pháp ngắn bắt được) và <code>db-long</code> (cú pháp dài, nhánh thứ hai của luật). Tệp tốt qua sạch; <code>cache</code> không có cổng nên không liên quan.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — luật chỉ bắt đúng dạng bạn đã nghĩ tới.</strong> Nếu luật chỉ viết cho <code>"5432:5432"</code>, hai kiểu còn lại lọt qua mà CI vẫn xanh. Khi viết luật cấm, hãy liệt kê <em>mọi cách viết</em> của cùng một ý (ở đây là cú pháp ngắn, cú pháp dài, thiếu cổng máy chủ) và mỗi cách một test. Giới hạn còn lại của luật này: nó chưa hiểu dải cổng như <code>5430-5440:5430-5440</code>; hãy ghi giới hạn đó ra thay vì tin rằng luật "bắt hết".</p></div>

<div class="callout warn"><p><strong>Giới hạn còn lại của luật Compose</strong> (ghi ra để không tin rằng luật "bắt hết"):</p>
<ul>
<li><strong>Dải cổng:</strong> <code>5430-5440:5432</code> hay <code>5430-5440:5430-5440</code> — luật chỉ so chuỗi, không hiểu dải.</li>
<li><strong>Biến <code>&#36;{VAR}</code>:</strong> Compose nội suy biến lúc chạy, còn Conftest đọc tệp thô nên thấy nguyên chuỗi <code>&#36;{DB_PORT}</code>. Đọc theo luật: <code>"&#36;{DB_PORT}:5432"</code> vẫn bị bắt (luật lấy phần sau dấu <code>:</code> cuối), nhưng <code>"5432:&#36;{DB_PORT:-5432}"</code> làm <code>container_port</code> trả về chuỗi lạ như <code>-5432}</code> và luật bỏ lọt. Cách xử lý: chạy <code>docker compose config</code> để xuất tệp đã nội suy rồi mới đưa cho Conftest (lệnh này chưa chạy ở máy soạn; Compose có thể viết lại cổng sang cú pháp dài — lý do luật có nhánh cú pháp dài).</li>
<li><strong>Cổng viết không có nháy</strong> (<code>- 5432</code>): YAML đọc nó thành <em>số</em>, mà luật chỉ có nhánh cho chuỗi (<code>is_string</code>) và đối tượng (<code>is_object</code>), nên nó <strong>lọt im lặng</strong> dù Docker công bố cổng y như <code>"5432"</code>. Cách xử lý: đưa cho Conftest bản đã qua <code>docker compose config</code> (luôn ra cú pháp dài), hoặc thêm một nhánh <code>is_number(p)</code> kèm một test.</li>
<li><strong><code>expose:</code></strong> chỉ mở cổng cho container khác trong cùng mạng Compose, không phơi ra máy chủ nên vô hại; luật chỉ đọc <code>ports</code> và đúng là không bắt nó.</li>
</ul></div>
<h3>Chạy Conftest thật trên máy bạn</h3>
<p>Máy soạn bài không có Conftest, nên các lệnh dưới đây là để bạn gõ trên máy mình (cài theo hướng dẫn chính thức ở conftest.dev; có bản chạy bằng Docker và bản nhị phân). Dựng thư mục làm việc <code>lab-opa/</code> với hai thư mục con: <code>policy/</code> (chứa các tệp <code>.rego</code> ở trên) và <code>fixtures/</code> (chứa các tệp YAML mẫu).</p>
<pre><code class="language-bash">cd lab-opa
conftest test fixtures/compose-bad.yml --policy policy
conftest test fixtures/compose-good.yml --policy policy
echo "mã thoát: $?"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Conftest) — trên máy bạn, cần thấy:</strong> với <code>compose-bad.yml</code>, ba dòng bắt đầu bằng <code>FAIL</code> kèm tên tệp và câu thông báo của luật (tài liệu Conftest cho dạng <code>FAIL - &lt;tệp&gt; - &lt;thông báo&gt;</code>, sau đó một dòng tóm tắt dạng "N tests, N passed, N warnings, N failures, N exceptions"); với <code>compose-good.yml</code> không có dòng FAIL. <strong>Đạt khi:</strong> lệnh đầu trả mã thoát khác 0, lệnh sau trả mã 0. Chữ chính xác và số "tests" có thể khác bản mô phỏng bên trên — dựa vào bản thật.</p></div>
<p>Nếu Conftest nói "không tìm thấy policy" hay ra 0 test, thường là do thư mục policy sai chỗ: mặc định nó tìm thư mục <code>policy</code> ở nơi bạn đang đứng, hoặc bạn chỉ bằng <code>--policy</code>.</p>

<h3>Chạy thử 2: cùng ý, với Service của Kubernetes</h3>
<p>Trong Kubernetes, "công bố cổng ra ngoài" nằm ở kiểu Service (dịch vụ mạng): <code>ClusterIP</code> chỉ cho các pod trong cụm gọi nhau; <code>NodePort</code> mở một cổng trên các máy trong cụm; <code>LoadBalancer</code> nhờ nhà cung cấp cloud dựng một địa chỉ ra ngoài. Cơ sở dữ liệu thì gần như luôn chỉ cần <code>ClusterIP</code> (chi tiết các loại Service sẽ học ở khoá <a href="/courses/kubernetes">kubernetes</a>, bài 3.1, đang soạn). Tệp mẫu có hai tài liệu YAML trong một tệp, ngăn cách bởi <code>---</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-db
spec:
  type: LoadBalancer
  selector:
    app: labflow-db
  ports:
    - port: 5432
      targetPort: 5432
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-db-node
spec:
  type: NodePort
  selector:
    app: labflow-db
  ports:
    - port: 5432
      targetPort: 5432
      nodePort: 30432</code></pre>
<p><strong>Tệp nhiều tài liệu vào <code>input</code> thế nào?</strong> Theo hiểu biết của tôi về Conftest (chưa kiểm bằng chạy thật, và tài liệu tôi đọc không nói rõ): mỗi tài liệu giữa các dấu <code>---</code> được đánh giá riêng, và <code>input</code> là <em>một</em> đối tượng — nên luật dùng <code>input.kind</code>, không viết <code>input[0].kind</code>. Nếu luật của bạn không chạy gì, hãy chạy <code>conftest parse fixtures/k8s/postgres-bad.yaml</code> để xem cấu trúc thật. Cờ <code>--combine</code> gộp mọi tệp vào một <code>input</code> chung (theo ghi nhớ: mỗi phần tử có <code>path</code> và <code>contents</code>); khi dùng nó, luật phải viết lại theo cấu trúc đó. Bản mô phỏng bên dưới xử lý từng tài liệu riêng, đúng theo cách hiểu này.</p>
<p>Luật tương ứng (nằm cuối <code>policy/postgres.rego</code> ở trên): chỉ xét <code>kind == "Service"</code>, kiểu <code>LoadBalancer</code> hoặc <code>NodePort</code>, có cổng hoặc <code>targetPort</code> trong <code>db_ports</code>. Lưu ý <code>is_db_port</code> được định nghĩa hai lần: Rego coi nhiều định nghĩa cùng tên là "đúng nếu <em>một trong chúng</em> đúng" — cách viết điều kiện "hoặc".</p>
<div class="out">SIMULATION (not real Conftest/OPA) - the policy/*.rego rules rewritten in JS (lib.mjs)
FAIL - fixtures/k8s/postgres-bad.yaml - k8s: Service "labflow-db" (type LoadBalancer) exposes PostgreSQL outside the cluster; use ClusterIP
FAIL - fixtures/k8s/postgres-bad.yaml - k8s: Service "labflow-db-node" (type NodePort) exposes PostgreSQL outside the cluster; use ClusterIP
PASS - fixtures/k8s/postgres-good.yaml
2 files, 2 violations</div>
<p><em>Khung trên là output của <code>lib.mjs</code> (JavaScript), không phải của Conftest hay OPA.</em></p>
<p>Hai Service đều bị bắt, kể cả <code>NodePort</code> — kiểu hay bị quên vì nghe "nhẹ" hơn LoadBalancer. Tệp tốt có <code>labflow-api</code> kiểu LoadBalancer cổng 443 và vẫn qua, vì luật chỉ nhắm cổng cơ sở dữ liệu chứ không cấm LoadBalancer nói chung.</p>

<h3>Chạy thử 3: plan Terraform — soi thứ sắp được tạo ra</h3>
<p>Mã nguồn Terraform có thể che mắt: giá trị thật nằm ở biến, ở tệp <code>.tfvars</code>, ở module. Bản <strong>plan</strong> (kế hoạch những gì sẽ được tạo/đổi) đã tính hết các giá trị đó. Lệnh <code>terraform show -json</code> in plan thành JSON — và JSON đó chính là <code>input</code> cho Rego. Chúng ta dùng <code>terraform_data</code> (tài nguyên dựng sẵn của Terraform, không tạo gì trên cloud) đóng vai luật tường lửa vào cổng CSDL; bản đúng với AWS dùng loại tài nguyên security group của provider (xem ghi chú dưới).</p>
<pre><code class="language-text">variable "db_cidrs" {
  type    = list(string)
  default = ["10.0.0.0/16"]
}

variable "with_dynamic" {
  type    = bool
  default = false
}

# terraform_data đóng vai luật tường lửa vào cổng CSDL: không tạo gì trên cloud
resource "terraform_data" "db_ingress" {
  input = {
    from_port   = 5432
    to_port     = 5432
    cidr_blocks = var.db_cidrs
  }
}

resource "terraform_data" "web_ingress" {
  input = {
    from_port   = 443
    to_port     = 443
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Giá trị "known after apply": id chỉ có sau khi apply
resource "terraform_data" "net" {
  count = var.with_dynamic ? 1 : 0
}

resource "terraform_data" "db_ingress_dynamic" {
  count = var.with_dynamic ? 1 : 0
  input = {
    from_port   = 5432
    to_port     = 5432
    cidr_blocks = [terraform_data.net[0].id]
  }
}</code></pre>
<pre><code class="language-text">package main

# Đọc plan JSON: terraform show -json plan.bin
# Bỏ qua tài nguyên sắp bị xoá hoặc không đổi: "after" của chúng là null/không có
is_skipped(rc) if rc.change.actions == ["delete"]

is_skipped(rc) if rc.change.actions == ["no-op"]

deny_tf_postgres_open contains msg if {
	some rc in input.resource_changes
	rc.type == "terraform_data"
	not is_skipped(rc)
	rule := rc.change.after.input
	rule.from_port &lt;= 5432
	rule.to_port &gt;= 5432
	"0.0.0.0/0" in rule.cidr_blocks
	msg := sprintf("terraform: %v opens PostgreSQL (5432) to 0.0.0.0/0", [rc.address])
}

# Bẫy plan: giá trị "known after apply" nằm trong after_unknown, còn "after" chỉ có null
deny_tf_postgres_unknown contains msg if {
	some rc in input.resource_changes
	rc.type == "terraform_data"
	not is_skipped(rc)
	rule := rc.change.after.input
	rule.from_port &lt;= 5432
	rule.to_port &gt;= 5432
	cidr_unknown(rc)
	msg := sprintf("terraform: %v has a PostgreSQL (5432) source range that is unknown until apply; make it a constant", [rc.address])
}

cidr_unknown(rc) if rc.change.after_unknown.input.cidr_blocks == true

cidr_unknown(rc) if {
	some flag in rc.change.after_unknown.input.cidr_blocks
	flag == true
}</code></pre>
<p>Phần dưới <strong>là Terraform 1.5.7 thật</strong> chạy <code>init</code>, <code>plan</code>, <code>show -json</code> ba lần (mặc định; bơm <code>0.0.0.0/0</code> qua biến; và một dải nguồn "known after apply"); chỉ bước áp luật là mô phỏng:</p>
<div class="out">SIMULATION (not real Conftest/OPA) - the policy/*.rego rules rewritten in JS (lib.mjs)
default plan (10.0.0.0/16): terraform_version=1.5.7, resource_changes=terraform_data.db_ingress,terraform_data.web_ingress
PASS - plan.json
plan with db_cidrs = 0.0.0.0/0: terraform_version=1.5.7, resource_changes=terraform_data.db_ingress,terraform_data.web_ingress
FAIL - plan.json - terraform: terraform_data.db_ingress opens PostgreSQL (5432) to 0.0.0.0/0
plan with an unknown-after-apply range: terraform_version=1.5.7, resource_changes=terraform_data.db_ingress,terraform_data.db_ingress_dynamic[0],terraform_data.net[0],terraform_data.web_ingress
  after.input.cidr_blocks = [null], after_unknown.input.cidr_blocks = [true]
  old rule only (no unknown rule): 0 violations
FAIL - plan.json - terraform: terraform_data.db_ingress_dynamic[0] has a PostgreSQL (5432) source range that is unknown until apply; make it a constant
2 violations</div>
<p><em>Khung trên: Terraform 1.5.7 thật sinh plan; các dòng PASS/FAIL do <code>lib.mjs</code> (JavaScript) in, không phải Conftest.</em></p>
<p>Cùng một mã nguồn, hai plan, hai kết quả — đó chính là lý do kiểm trên plan chứ không chỉ trên mã nguồn (ở đây luật là của bạn, không phải luật dựng sẵn). Với AWS thật, loại tài nguyên là <code>aws_security_group_rule</code> hay <code>aws_vpc_security_group_ingress_rule</code> và tên thuộc tính khác (ví dụ <code>cidr_blocks</code> hoặc <code>cidr_ipv4</code>): bạn chỉ đổi <code>rc.type</code> và đường dẫn thuộc tính theo tài liệu provider — hãy mở một plan thật của bạn và đọc đúng đường dẫn trước khi viết luật.</p>
<h4>Bẫy plan: giá trị chưa biết trước và tài nguyên sắp bị xoá</h4>
<p>Luật trên chỉ đọc <code>rc.change.after.input</code>. Plan thật còn hai dạng nó xử lý sai nếu không để ý:</p>
<ol>
<li><strong>Giá trị "known after apply".</strong> ID của security group, output của module… chỉ có sau khi apply. Terraform đánh dấu chúng <code>true</code> trong <code>change.after_unknown</code>, còn trong <code>change.after</code> chỗ đó là <code>null</code> hoặc không có. Ở kế hoạch thứ ba trong output thật phía trên: <code>after.input.cidr_blocks = [null]</code>, <code>after_unknown.input.cidr_blocks = [true]</code>; luật cũ không thấy <code>0.0.0.0/0</code> nên im lặng — dòng "old rule only: 0 violations" là một <em>PASS giả</em>. Đây đúng là lỗ hổng "undefined = pass" mà phần Rego đã hứa nhắc lại. Cách xử lý: thêm luật <code>deny_tf_postgres_unknown</code> (đã nằm trong <code>policy/terraform.rego</code>) báo khi <code>after_unknown</code> đánh dấu trường nguồn của cổng cơ sở dữ liệu, buộc người viết dùng hằng số (hoặc xin ngoại lệ có duyệt).</li>
<li><strong>Hành động trong <code>change.actions</code>.</strong> <code>resource_changes</code> có cả <code>["delete"]</code> (khi đó <code>after</code> là <code>null</code>) và <code>["no-op"]</code>. Luật lọc chúng bằng <code>is_skipped</code> để không đọc <code>null</code> và không báo cho thứ sắp biến mất. Đánh đổi: tài nguyên <code>no-op</code> (đã có sẵn, không đổi) cũng không bị plan này báo; quét hiện trạng là việc riêng.</li>
</ol>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Conftest) — trên máy bạn, cần thấy:</strong> sau <code>terraform plan -out=plan.bin</code> và <code>terraform show -json plan.bin &gt; plan.json</code>, lệnh <code>conftest test plan.json --policy policy</code> với plan có <code>0.0.0.0/0</code> in một dòng FAIL về <code>terraform_data.db_ingress</code>; với plan mặc định thì không có FAIL; với plan có giá trị chưa biết trước thì có FAIL từ <code>deny_tf_postgres_unknown</code>. <strong>Đạt khi:</strong> mã thoát khác 0 chỉ ở plan xấu hoặc plan có giá trị chưa biết trước.</p></div>

<h3>Chạy thử 4: Dockerfile — và bẫy "luật chạy nhầm lên tệp khác"</h3>
<p>Với Dockerfile, Conftest đưa vào <code>input</code> một mảng các lệnh, mỗi lệnh có tên (<code>Cmd</code>, chữ thường) và danh sách giá trị (<code>Value</code>). Tạo thư mục <code>fixtures/docker/</code> với ba tệp dưới đây (tệp xấu, tệp tốt và một tệp nhiều stage). Luật bắt <code>FROM … :latest</code> và thiếu <code>USER</code>:</p>
<pre><code class="language-text">FROM node:latest
WORKDIR /app
COPY . .
RUN npm ci
EXPOSE 3000
CMD ["node", "server.js"]</code></pre>
<pre><code class="language-text">FROM node:22.12.0-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]</code></pre>
<pre><code class="language-text">FROM node:22.12.0-bookworm-slim AS build
USER node
WORKDIR /app
COPY . .
RUN npm ci &amp;&amp; npm run build

FROM node:22.12.0-bookworm-slim
WORKDIR /app
COPY --from=build /app/dist ./dist
CMD ["node", "dist/server.js"]</code></pre>
<pre><code class="language-text">package main

# Với Dockerfile, Conftest đưa vào input một mảng lệnh: {"Cmd": "from", "Value": [...]}
# Chốt kiểu đầu vào: luật này chỉ chạy khi input TRÔNG như Dockerfile
is_dockerfile if {
	is_array(input)
	some instr in input
	instr.Cmd == "from"
}

deny_dockerfile_latest contains msg if {
	is_dockerfile
	some instr in input
	instr.Cmd == "from"
	endswith(instr.Value[0], ":latest")
	msg := sprintf("dockerfile: base image %v is floating (:latest)", [instr.Value[0]])
}

# Đơn giản hoá: chỉ xét USER nằm SAU lệnh FROM cuối cùng (stage cuối là thứ chạy thật)
deny_dockerfile_no_user contains msg if {
	is_dockerfile
	not has_user_in_final_stage
	msg := "dockerfile: no USER instruction in the final stage; the container runs as root"
}

last_from := max({i | some i, instr in input; instr.Cmd == "from"})

has_user_in_final_stage if {
	some i, instr in input
	instr.Cmd == "user"
	i &gt; last_from
}</code></pre>
<p>Về <code>USER</code>: Dockerfile nhiều stage chỉ chạy stage cuối, nên <code>USER</code> ở stage dựng (build) không cứu được stage cuối chạy root, và kiểm <code>USER</code> trên cả tệp vừa báo sai vừa bỏ sót. Vì thế luật chỉ tính <code>USER</code> nằm <em>sau</em> lệnh <code>FROM</code> cuối cùng (<code>last_from</code>); tệp <code>Dockerfile.multistage-bad</code> có <code>USER</code> ở stage build mà stage cuối chạy root, và bị bắt. Đây vẫn là luật <strong>đơn giản hoá</strong> — xem giới hạn bên dưới.</p>
<pre><code class="language-bash">conftest parse fixtures/docker/Dockerfile.bad
conftest test fixtures/docker/Dockerfile.bad --policy policy</code></pre>
<div class="callout warn"><p><strong>Chưa chắc ở một chỗ:</strong> tài liệu Conftest tôi đọc được liệt kê Dockerfile là định dạng được hỗ trợ nhưng <em>không in</em> cấu trúc <code>input</code> chi tiết, nên dạng <code>Cmd</code>/<code>Value</code> ở trên là theo ví dụ quen thuộc, chưa được xác nhận. Trước khi sửa luật, hãy tự xem cấu trúc thật bằng lệnh <code>conftest parse</code> ở trên: nó in ra thứ Conftest dựng, nhưng bọc thêm một lớp mảng ngoài (<code>[[{…}, {…}]]</code>); khi chạy <code>test</code>, Conftest bóc lớp ngoài đó nên trong luật <code>input</code> là mảng các lệnh như trên. Nếu <code>Cmd</code> không phải chữ thường hay <code>Value</code> không phải mảng, sửa luật cho khớp rồi mới tin kết quả. Bộ đọc Dockerfile trong mô phỏng là bản tự viết tối giản, <strong>không phải parser của Conftest</strong>.</p></div>
<div class="out">[{"Cmd":"from","Value":["node:latest"]},{"Cmd":"workdir","Value":["/app"]}]
SIMULATION (not real Conftest/OPA) - the policy/*.rego rules rewritten in JS (lib.mjs)
FAIL - fixtures/docker/Dockerfile.bad - dockerfile: base image node:latest is floating (:latest)
FAIL - fixtures/docker/Dockerfile.bad - dockerfile: no USER instruction in the final stage; the container runs as root
PASS - fixtures/docker/Dockerfile.good
FAIL - fixtures/docker/Dockerfile.multistage-bad - dockerfile: no USER instruction in the final stage; the container runs as root
3 files, 3 violations
--- trap: drop the input-shape guard (is_dockerfile), then feed it a Compose file ---
with guard   : []
without guard: ["dockerfile: no USER instruction in the final stage; the container runs as root"]</div>
<p><em>Khung trên là output của <code>lib.mjs</code> (JavaScript), không phải của Conftest hay OPA.</em></p>
<p>Hai dòng cuối là bài học: tất cả luật nằm chung namespace <code>main</code> và Conftest chạy <em>mọi</em> luật lên <em>mọi</em> tệp. Luật "thiếu USER" nếu không có chốt kiểu đầu vào sẽ <strong>báo sai trên tệp Compose</strong> (vì tệp Compose chẳng có lệnh <code>user</code> nào). Hàm <code>is_dockerfile</code> ở đầu tệp là cái chốt đó — mỗi luật phải tự nói "tôi chỉ áp cho loại dữ liệu này".</p>
<div class="callout warn"><p><strong>Giới hạn còn lại của luật Dockerfile:</strong> đây là luật đơn giản hoá, chỉ chắc với Dockerfile một stage hoặc nhiều stage mà stage cuối là thứ được chạy. Nó chỉ hỏi "có <code>USER</code> sau <code>FROM</code> cuối không", không kiểm giá trị: <code>USER root</code> hay <code>USER 0</code> vẫn qua. <code>FROM node</code> không ghi tag cũng là <code>latest</code> nhưng không bị bắt, và tên ảnh lấy từ biến (<code>ARG TAG=latest</code> rồi <code>FROM node:&#36;{TAG}</code>) cũng lọt vì luật chỉ thấy chữ thô. (<code>FROM --platform=… node:latest</code> thì vẫn bị bắt: Conftest để cờ riêng ở trường <code>Flags</code>, <code>Value[0]</code> vẫn là tên ảnh.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — luật báo sai khiến cả đội tắt luật.</strong> Một chính sách cũ báo nhầm trên tệp không liên quan thì người ta sẽ thêm ngoại lệ hoặc gỡ cả bộ luật. Nhớ chuông báo cháy kêu vì khói bánh mì (bài <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a>). Luôn có test "luật này phải im lặng với loại tệp khác".</p></div>

<h3>Kiểm thử chính sách: luật cũng là mã, nên cần test</h3>
<p>Một luật cấm có hai kiểu hỏng: <strong>bắt nhầm</strong> (người ta ghét, tắt đi) và <strong>bỏ lọt</strong> (an toàn giả — nguy hơn vì không ai biết). Chỉ test mới bắt được kiểu thứ hai. Theo tài liệu OPA, test là các luật Rego có tên bắt đầu bằng <code>test_</code>; lệnh <code>opa test</code> chạy tất cả (có thể truyền thư mục). Theo tài liệu Conftest, đặt test ở <code>policy/deployment_test.rego</code> theo quy ước và chạy bằng <code>conftest verify --policy ./policy</code>. Từ khoá <code>with input as</code> thay <code>input</code> bằng một ví dụ nhỏ ngay tại chỗ. Tệp test phải nằm cạnh tệp luật trong thư mục <code>policy/</code>, khai báo cùng <code>package main</code> (để thấy các luật như <code>deny_compose_postgres_published</code>), và tên tệp kết thúc bằng <code>_test.rego</code> — như <code>policy/postgres_test.rego</code> dưới đây.</p>
<pre><code class="language-text">package main

test_compose_short_all_interfaces_denied if {
	count(deny_compose_postgres_published) == 1 with input as {"services": {"db": {"ports": ["5432:5432"]}}}
}

test_compose_loopback_allowed if {
	count(deny_compose_postgres_published) == 0 with input as {"services": {"db": {"ports": ["127.0.0.1:5432:5432"]}}}
}

test_compose_container_only_denied if {
	count(deny_compose_postgres_published) == 1 with input as {"services": {"db": {"ports": ["5432"]}}}
}

test_compose_long_without_host_ip_denied if {
	count(deny_compose_postgres_published) == 1 with input as {"services": {"db": {"ports": [{"target": 5432, "published": 5433}]}}}
}

test_compose_other_ports_ignored if {
	count(deny_compose_postgres_published) == 0 with input as {"services": {"api": {"ports": ["3000:3000"]}}}
}

test_k8s_loadbalancer_denied if {
	count(deny_k8s_postgres_exposed) == 1 with input as {"kind": "Service", "metadata": {"name": "db"}, "spec": {"type": "LoadBalancer", "ports": [{"port": 5432}]}}
}

test_k8s_clusterip_allowed if {
	count(deny_k8s_postgres_exposed) == 0 with input as {"kind": "Service", "metadata": {"name": "db"}, "spec": {"type": "ClusterIP", "ports": [{"port": 5432}]}}
}

test_dockerfile_rules_ignore_yaml if {
	count(deny_dockerfile_no_user) == 0 with input as {"services": {"db": {"ports": ["5432:5432"]}}}
}

test_dockerfile_without_user_denied if {
	count(deny_dockerfile_no_user) == 1 with input as [{"Cmd": "from", "Value": ["node:22"]}]
}

test_dockerfile_user_only_in_build_stage_denied if {
	count(deny_dockerfile_no_user) == 1 with input as [{"Cmd": "from", "Value": ["node:22"]}, {"Cmd": "user", "Value": ["node"]}, {"Cmd": "from", "Value": ["node:22"]}]
}

test_dockerfile_user_in_final_stage_allowed if {
	count(deny_dockerfile_no_user) == 0 with input as [{"Cmd": "from", "Value": ["node:22"]}, {"Cmd": "from", "Value": ["node:22"]}, {"Cmd": "user", "Value": ["node"]}]
}

test_tf_open_denied if {
	count(deny_tf_postgres_open) == 1 with input as {"resource_changes": [{"address": "terraform_data.db", "type": "terraform_data", "change": {"actions": ["create"], "after": {"input": {"from_port": 5432, "to_port": 5432, "cidr_blocks": ["0.0.0.0/0"]}}}}]}
}

test_tf_delete_ignored if {
	count(deny_tf_postgres_open) == 0 with input as {"resource_changes": [{"address": "terraform_data.db", "type": "terraform_data", "change": {"actions": ["delete"], "after": null}}]}
}

test_tf_unknown_denied if {
	count(deny_tf_postgres_unknown) == 1 with input as {"resource_changes": [{"address": "terraform_data.db", "type": "terraform_data", "change": {"actions": ["create"], "after": {"input": {"from_port": 5432, "to_port": 5432, "cidr_blocks": [null]}}, "after_unknown": {"input": {"cidr_blocks": [true]}}}}]}
}</code></pre>
<p>Để ý cách viết: <code>count(deny_compose_postgres_published) == 1</code>, không phải chỉ <code>deny_compose_postgres_published</code>. Lý do: tập rỗng vẫn là một giá trị <em>đã xác định</em>, nên <code>test_x if { deny_x with input as … }</code> luôn PASS kể cả khi luật không bắt được gì. Vì vậy phải khẳng định <code>count(...) == 1</code> cho ca phải chặn và <code>== 0</code> cho ca phải qua. Đếm phần tử mới nói được "đúng một vi phạm" hoặc "không có vi phạm nào". Phải kiểm cả hai chiều: ca "phải chặn" <em>và</em> ca "phải để qua".</p>
<pre><code class="language-bash">opa test policy -v
conftest verify --policy policy</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có OPA/Conftest) — trên máy bạn, cần thấy:</strong> <code>opa test policy -v</code> liệt kê từng test với PASS/FAIL (tài liệu OPA: dạng <code>data.&lt;package&gt;.test_ten: PASS</code>), cuối cùng là tổng dạng "PASS: n/n". <strong>Đạt khi:</strong> cả 14 test PASS và mã thoát 0.</p></div>
<p>Phần mô phỏng dưới đây chạy đúng 14 ca tương ứng, rồi làm một việc hay: <strong>cố tình phá luật</strong> (giả vờ ai đó xoá nhánh cú pháp dài) để xem bộ test có kêu không. Một bộ test chưa từng thấy đỏ thì chưa chứng minh được gì.</p>
<div class="out">SIMULATION (not real Conftest/OPA) - the policy/*.rego rules rewritten in JS (lib.mjs)
== rules intact
PASS test_compose_short_all_interfaces_denied
PASS test_compose_loopback_allowed
PASS test_compose_container_only_denied
PASS test_compose_long_without_host_ip_denied
PASS test_compose_other_ports_ignored
PASS test_k8s_loadbalancer_denied
PASS test_k8s_clusterip_allowed
PASS test_dockerfile_rules_ignore_yaml
PASS test_dockerfile_without_user_denied
PASS test_dockerfile_user_only_in_build_stage_denied
PASS test_dockerfile_user_in_final_stage_allowed
PASS test_tf_open_denied
PASS test_tf_delete_ignored
PASS test_tf_unknown_denied
14/14
== rules tampered: someone deleted the long-syntax branch (skipLong)
PASS test_compose_short_all_interfaces_denied
PASS test_compose_loopback_allowed
PASS test_compose_container_only_denied
FAIL test_compose_long_without_host_ip_denied (want 1 violations, rule gave 0)
PASS test_compose_other_ports_ignored
PASS test_k8s_loadbalancer_denied
PASS test_k8s_clusterip_allowed
PASS test_dockerfile_rules_ignore_yaml
PASS test_dockerfile_without_user_denied
PASS test_dockerfile_user_only_in_build_stage_denied
PASS test_dockerfile_user_in_final_stage_allowed
PASS test_tf_open_denied
PASS test_tf_delete_ignored
PASS test_tf_unknown_denied
13/14</div>
<p><em>Khung trên là output của <code>05-test.mjs</code>/<code>lib.mjs</code> (JavaScript), không phải của <code>opa test</code> hay Conftest.</em></p>
<p>Test <code>test_compose_long_without_host_ip_denied</code> đỏ ngay khi luật bị sửa. Đó là lưới an toàn khi sau này ai đó "dọn" luật cho gọn.</p>

<h3>Ngoại lệ: được, nhưng có tên, có lý do, có hạn</h3>
<p>Sớm muộn sẽ có người cần mở cổng thật (ví dụ một Service gỡ lỗi tạm). Cách tồi là tắt cả luật. Cách tốt: Conftest có cơ chế <code>exception</code> — theo tài liệu, một luật <code>exception</code> trả về danh sách tên luật được miễn (phần sau <code>deny_</code>), áp cho đúng đầu vào khớp điều kiện:</p>
<pre><code class="language-text">exception contains rules if {
    input.kind == "Service"
    input.metadata.name == "labflow-db-debug"
    rules := ["k8s_postgres_exposed"]    # miễn đúng luật deny_k8s_postgres_exposed
}</code></pre>
<p>Hai thói quen cần có: ngoại lệ đứng trong cùng repo chính sách (qua review như mọi thay đổi), và có <strong>ngày hết hạn + người duyệt</strong> ghi ngay trên đó. Về ngoại lệ bằng annotation, xem <a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3</a> (đang soạn); cách chọn "chặn cứng hay chỉ cảnh báo" học ở <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a>.</p>

<h3>Đưa vào pull request</h3>
<p>Chính sách không chạy trong CI thì chỉ là tài liệu đẹp. Workflow dưới đây có hai bước: <em>test chính sách</em> (<code>verify</code>) rồi <em>kiểm tệp cấu hình thật của repo</em> (<code>test</code> trên <code>docker-compose.yml</code> và thư mục <code>k8s/</code>). Các tệp <code>fixtures/*-bad</code> chỉ dành cho <code>conftest verify</code> và lab, <strong>không</strong> đưa vào bước kiểm này: nếu chỉ kiểm tệp <code>*-good</code> thì bước đó luôn xanh và không chứng minh được gì. Quyền tối thiểu <code>contents: read</code>, action ghim theo SHA (bài <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a>). Máy soạn không chạy Docker nên workflow chỉ được soát cú pháp bằng actionlint thật:</p>
<pre><code class="language-yaml">name: policy

on:
  pull_request:

permissions: {}

jobs:
  conftest:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
    env:
      # Thay CHECKED-VERSION bằng tag (hoặc @sha256:digest) bạn đã tra trên Releases / Docker Hub
      CONFTEST_IMAGE: openpolicyagent/conftest:CHECKED-VERSION
    steps:
      # Ghim theo SHA đầy đủ của một bản phát hành bạn đã kiểm trên trang Releases
      - uses: actions/checkout@&lt;full-commit-SHA-of-a-checked-release&gt;
        with:
          persist-credentials: false
      # Tag Conftest: tra trang Releases / Docker Hub rồi ghim tag hoặc digest
      - name: Test the policies themselves
        run: docker run --rm -v "$PWD:/project" "$CONFTEST_IMAGE" verify --policy policy
      # Kiểm tệp cấu hình THẬT của repo. fixtures/*-bad chỉ dành cho verify/lab, không đưa vào đây
      - name: Check the real config files
        run: |
          docker run --rm -v "$PWD:/project" "$CONFTEST_IMAGE" test --policy policy &#92;
            docker-compose.yml k8s/</code></pre>
<div class="out">fixtures/compose-bad.yml: 1 documents, top-level keys = services
fixtures/compose-good.yml: 1 documents, top-level keys = services
fixtures/k8s/postgres-bad.yaml: 2 documents, top-level keys = apiVersion, kind, metadata, spec
fixtures/k8s/postgres-good.yaml: 2 documents, top-level keys = apiVersion, kind, metadata, spec
.github/workflows/policy.yml: 1 documents, top-level keys = name, on, permissions, jobs
actionlint 1.7.12: exit 0 (no warnings)
terraform fmt -check (1.5.7): exit 0 (formatted correctly)</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Docker/Conftest/runner):</strong> workflow chỉ được actionlint soát cú pháp. Có hai chỗ giữ chỗ bạn phải tự điền: <code>CHECKED-VERSION</code> (tra trang Releases của Conftest và Docker Hub rồi ghim tag hoặc digest — tôi không nêu số phiên bản vì chưa kiểm) và SHA đầy đủ của <code>actions/checkout</code> (lấy từ một bản phát hành bạn đã kiểm). Việc ảnh dùng thư mục <code>/project</code> là theo README Conftest mà tôi nhớ, chưa kiểm. <strong>Đạt khi:</strong> một PR sửa <code>docker-compose.yml</code> thật của repo thành <code>"5432:5432"</code> có bước đỏ; sửa lại thành <code>"127.0.0.1:5432:5432"</code> thì xanh. Muốn chặn merge, thêm bước này vào check bắt buộc của ruleset (xem <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>).</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Một repo chính sách dùng chung.</strong> Luật của công ty/khách hàng nằm trong một repo riêng, có người sở hữu (thường security champion hoặc đội platform). Các repo ứng dụng kéo về bằng <code>conftest pull</code> hoặc <code>--update</code> (tài liệu Conftest, mục sharing: kéo qua URL, Git hoặc OCI registry).</li>
<li><strong>Triển khai từ nhẹ tới nặng.</strong> Luật mới thường vào bằng <code>warn</code> một thời gian để đội kịp sửa, rồi nâng lên <code>deny</code>. Luật nào làm đội "cháy" thì sửa luật, không bắt cả đội chịu.</li>
<li><strong>Ngoại lệ có hạn, có người duyệt</strong>, nằm trong Git — là bằng chứng cho đợt kiểm toán (xem <a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">9.3</a>).</li>
<li><strong>Hai lớp, không thay nhau.</strong> Conftest ở PR chặn sớm, rẻ, cho phản hồi nhanh với dev; kiểm soát tại Kubernetes (admission — chặn ngay khi tạo tài nguyên, như Gatekeeper dùng OPA, hoặc Kyverno) là lớp cuối cho thứ lọt qua. Bài 8.4 của khoá cloud-container-security (đang soạn) sẽ đi sâu lớp thứ hai.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> thường được giao "sửa PR bị đỏ vì policy" hơn là viết luật: bạn đọc dòng FAIL, hiểu luật đòi gì, sửa cấu hình — hoặc xin ngoại lệ đúng quy trình. Đọc được Rego, chạy <code>conftest test</code> cục bộ trước khi đẩy lên là kỹ năng đáng tiền. Dự án cho khách nước ngoài thường kèm checklist bảo mật; một luật như "không công bố cổng cơ sở dữ liệu" là cách trả lời checklist đó bằng bằng chứng chạy được thay vì lời hứa.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào chưa cần</h3>
<p>cuongthai.com chạy PostgreSQL và Redis bằng Docker Compose sau nginx trên một VPS, deploy bằng script do chính bạn chạy. Với kiểu này, một người nhìn tệp compose trước khi deploy và kiểm cổng đang nghe trên máy chủ là đủ — thêm một bộ máy chính sách chỉ để canh một tệp, một người sửa, là quá tay. Cơ chế này bắt đầu có giá khi: <strong>nhiều repo hoặc nhiều người cùng sửa cấu hình</strong>, khi luật cần <em>giống nhau</em> ở mọi nơi, khi khách yêu cầu bằng chứng kiểm tự động, hoặc khi đã có lần cổng cơ sở dữ liệu suýt lộ ra ngoài và bạn muốn lần sau máy tự chặn. Đồ án nhóm SWP391 là chỗ tốt để tập: 4–5 người sửa chung <code>docker-compose.yml</code>, đúng loại lỗi này.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="kv-grid">
<div class="kv"><span class="k">1. (Intern/fresher) "Policy as code là gì? Cho ví dụ."</span><span class="v"><strong>Mẫu:</strong> luật bảo mật viết thành tệp chạy tự động trong CI, ví dụ "không công bố cổng PostgreSQL ra mọi giao diện" chạy trên docker-compose mỗi PR. <strong>Đào sâu:</strong> "Khác gì đọc checklist?" — máy kiểm mọi PR giống nhau, có phiên bản và có test. <strong>Lỗi hay gặp:</strong> trả lời "là linter" mà không nói luật là của <em>tổ chức</em> mình tự viết.</span></div>
<div class="kv"><span class="k">2. (Fresher) "OPA, Rego, Conftest khác nhau thế nào?"</span><span class="v"><strong>Mẫu:</strong> OPA là bộ máy đánh giá chính sách; Rego là ngôn ngữ viết luật; Conftest là công cụ đọc tệp cấu hình, đưa cho OPA và in kết quả cho CI. <strong>Đào sâu:</strong> "Luật Rego đọc tệp YAML thế nào?" — qua <code>input</code> do parser dựng. <strong>Lỗi hay gặp:</strong> nói Conftest "là một ngôn ngữ".</span></div>
<div class="kv"><span class="k">3. (1–2 năm) "Làm sao biết luật của bạn không bỏ lọt?"</span><span class="v"><strong>Mẫu:</strong> viết test <code>test_*</code> với <code>with input as</code> cho cả ca phải chặn lẫn ca phải qua, chạy bằng <code>opa test</code> hoặc <code>conftest verify</code> trong CI; thử phá luật xem test có đỏ không. <strong>Đào sâu:</strong> "Vì sao dùng <code>count()</code>?" — tập rỗng vẫn là giá trị đã xác định. <strong>Lỗi hay gặp:</strong> chỉ test ca bị chặn.</span></div>
<div class="kv"><span class="k">4. (3+ năm) "Conftest trong PR và admission controller trong cụm khác gì, sao cần cả hai?"</span><span class="v"><strong>Mẫu:</strong> PR chặn sớm trên tệp nguồn, nhanh và rẻ nhưng chỉ thấy cái đi qua pipeline; admission chặn tại cửa cụm, bắt cả thứ tạo tay bằng <code>kubectl</code> hay công cụ khác. <strong>Đào sâu:</strong> "Cùng luật hai nơi thì giữ nhất quán thế nào?" — một repo chính sách, một nguồn luật. <strong>Lỗi hay gặp:</strong> cho rằng lớp này thay được lớp kia.</span></div>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục <code>lab-opa/</code>; tạo <code>policy/postgres.rego</code> và <code>fixtures/compose-bad.yml</code>, <code>fixtures/compose-good.yml</code> từ nội dung trong bài. Cài Conftest theo conftest.dev rồi chạy <code>conftest test fixtures/compose-bad.yml --policy policy</code>, rồi <code>conftest parse fixtures/compose-bad.yml</code> để xem <code>input</code> thật.</li>
<li>Thêm <code>"6379"</code> vào <code>db_ports</code>; sửa tệp xấu cho service <code>cache</code> công bố <code>6379:6379</code>; chạy lại và xác nhận Redis cũng bị bắt (chú ý: thông báo vẫn nói "PostgreSQL" — tự sửa chữ cho đúng).</li>
<li>Viết thêm một test cho ca <code>"[::1]:5432:5432"</code> (phải qua) rồi chạy <code>conftest verify --policy policy</code>.</li>
<li>Cố ý xoá nhánh cú pháp dài trong luật, chạy lại test và nhìn nó đỏ; hoàn tác.</li>
<li>Chạy <code>terraform plan</code> + <code>terraform show -json</code> trên một cấu hình nhỏ của bạn và đọc xem các thuộc tính nằm ở đường dẫn nào trong JSON trước khi viết luật.</li>
</ol><p><strong>Đạt khi:</strong> tệp xấu cho mã thoát khác 0 với dòng FAIL đúng service, tệp tốt cho mã 0, và bộ test của bạn có ít nhất một test đỏ khi luật bị phá.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Policy as code (chính sách như mã)</span><span class="v">Luật bảo mật viết thành tệp có phiên bản, review, test và chạy tự động.</span></div>
<div class="kv"><span class="k">OPA — Open Policy Agent (bộ máy chính sách mở)</span><span class="v">Bộ máy nhận dữ liệu vào và luật, trả quyết định.</span></div>
<div class="kv"><span class="k">Rego (ngôn ngữ chính sách của OPA)</span><span class="v">Ngôn ngữ khai báo: "báo vi phạm NẾU các điều kiện đều đúng".</span></div>
<div class="kv"><span class="k">Conftest</span><span class="v">Công cụ chạy luật Rego lên tệp cấu hình; trả mã thoát cho CI.</span></div>
<div class="kv"><span class="k">input (đầu vào)</span><span class="v">Cây dữ liệu parser dựng từ tệp; luật Rego chỉ đọc cái này.</span></div>
<div class="kv"><span class="k">deny / warn (từ chối / cảnh báo)</span><span class="v">Tên luật Conftest nhận ra: deny làm thất bại, warn chỉ cảnh báo.</span></div>
<div class="kv"><span class="k">exception (ngoại lệ)</span><span class="v">Cơ chế miễn một luật cho một đầu vào cụ thể.</span></div>
<div class="kv"><span class="k">plan (kế hoạch Terraform)</span><span class="v">Danh sách thay đổi sẽ làm; xuất JSON bằng <code>terraform show -json</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Policy as code biến nội quy thành máy soát vé tự động: có Git, review, test và chạy trong CI.</li>
<li>OPA là bộ máy, Rego là ngôn ngữ, Conftest là công cụ đọc tệp cấu hình và trả mã thoát.</li>
<li>Luật đọc <code>input</code> do parser dựng; mỗi luật phải tự giới hạn loại dữ liệu nó áp dụng để không báo sai.</li>
<li>Luật cấm phải bắt mọi cách viết của cùng một ý (cổng ngắn, dài, thiếu host_ip) — và plan Terraform phản ánh giá trị thật mà mã nguồn có thể che.</li>
<li>Chính sách cần test hai chiều (phải chặn, phải qua), đếm bằng <code>count()</code>, và thử phá luật để chắc test biết kêu.</li>
<li>Ngoại lệ phải có tên, lý do, hạn, người duyệt; với một VPS, một tệp compose và một người sửa, đọc bằng mắt vẫn đủ.</li>
</ul>
<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Conftest — tài liệu chính thức</span><span class="lc-sub">Cách cài, viết và chạy chính sách, ngoại lệ, chia sẻ chính sách; đọc để đối chiếu output bản thật.</span></span>
</a>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Open Policy Agent — tài liệu</span><span class="lc-sub">Ngôn ngữ Rego, kiểm thử chính sách (opa test) và các hàm có sẵn.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Công cụ soát workflow GitHub Actions dùng để kiểm cú pháp workflow chính sách ở trên.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — Security gates: what blocks a merge and what blocks a release|||9.2 — Cổng bảo mật: cái gì chặn merge, cái gì chặn phát hành",
      slug: "dso-9-2-cong",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết cổng bảo mật thành chính sách chạy được: chặn merge khác chặn phát hành, ngoại lệ có hạn và người duyệt, và cách giữ để đội không tắt cổng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Security gates</span>
<h2>A good gate blocks little but rightly, and has a named, time-limited way out</h2>
<p class="lead">Lesson 1.2 taught how to choose which checks <em>block</em> and which only <em>warn</em>. This lesson teaches how to <strong>operate</strong> that gate: write the rules as a file, separate the gate that blocks a merge from the gate that blocks a release, allow exceptions that have a reviewer and an expiry date, and keep the whole team from quietly switching it off. By the end you can run a small gate engine on your own machine, and explain why "green yesterday, red today" is normal rather than a bug.</p>

<h3>Two-minute recap: what you already learned, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — Quality gates</a>: a check only blocks a merge when a rule says "this check must pass", and the name compared is the <em>job</em> name. An aggregator job without <code>if: always()</code> is skipped when a parent job is skipped, and GitHub counts a skip as a pass, so the gate leaks. This lesson does not re-teach that mechanism; it teaches the <em>content</em> of the gate: what deserves a block, who may open it, and for how long.</p></div>
<p>How this fits the nearby lessons: <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">lesson 1.2</a> chose block/warn for each check across five stations; <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a> taught blocking only <em>new</em> findings; <a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">lesson 3.5</a> taught that dismissing a finding must leave a reason; <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">lesson 9.1</a> taught writing rules as code, including exceptions in Conftest. Lesson 9.2 combines those pieces into <strong>one gate policy</strong> with two stages, exceptions, and a way to measure whether the team still trusts it.</p>

<h3>What a DevOps intern meets in the first week on a project</h3>
<p>On day three you open your first PR and change one line of config. The <code>security-gate</code> check turns red. You have three options: fix it, ask for an exception through the proper process, or (worst) find a way to switch it off. An older colleague on an outsourcing project will often say: "that gate is red for silly reasons, just add the skip label". This lesson helps you read the right result line (which rule blocked, and why), know when it is a real problem to fix and when it is a bad rule to report to the security champion (the developer on the team who owns security). You will also learn that the "skip label" is exactly the hole this lesson teaches you to close.</p>

<h3>Two gates, two different questions</h3>
<p>An everyday picture: an office building has a guard at the door checking the badge of <em>the person walking in</em>, and a loading-dock team checking <em>the truck about to leave</em> against a banned-goods list that was updated this morning. They inspect different things, at different speeds, and different people may open the door.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">PR opened</span><span class="lz-d">The merge gate asks: does THIS change make things worse?</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Merged into main</span><span class="lz-d">The team's code now sits together. There is no place left to block here.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Build the artifact</span><span class="lz-d">Produces a Docker image or package with a fixed digest (fingerprint).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Release gate</span><span class="lz-d">Asks: given what we know TODAY, should the thing about to leave go out?</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Deploy</span><span class="lz-d">Only the exact digest that passed is pushed.</span></div>
</div>
<table>
<thead><tr><th></th><th>Merge gate (PR gate)</th><th>Release gate</th></tr></thead>
<tbody>
<tr><td>Question</td><td>Does this change add risk?</td><td>Is this whole artifact safe to ship?</td></tr>
<tr><td>What it examines</td><td>Only what the PR newly causes. Issues that existed before the PR are called <strong>existing debt</strong>, see lesson 1.3</td><td>Everything about to ship, existing debt included</td></tr>
<tr><td>Speed</td><td>Fast, because the author is waiting</td><td>May be slower: it runs rarely and many people await the result</td></tr>
<tr><td>Who may grant an exception</td><td>A reviewer on the team (security champion: the developer on the team who owns security)</td><td>Stricter: usually also someone accountable for the release</td></tr>
<tr><td>Why both exist</td><td>Catch problems while fixing is cheap, before the team pulls the code</td><td>The world changes after the merge: new vulnerabilities are published, dependency code changes</td></tr>
</tbody></table>
<p>Why the release gate cannot be dropped, and what it does <em>not</em> do: on 29 March 2024, Andres Freund announced on oss-security a backdoor aimed at sshd, sitting in the <strong>upstream release</strong> of xz/liblzma (CVE-2024-3094). There are two lessons, and the second is often misread. <strong>First:</strong> what users receive is the <em>release</em>, and it may not match what you can read in the source in git. So the gate must be bound to the exact artifact and digest of the thing about to leave the door, not to a commit or a name. <strong>Second, said plainly:</strong> re-scanning at release time against a vulnerability database would <em>not</em> have caught this backdoor. Before 29 March 2024 there was no advisory for it, and a database scan only sees what has been published. An unpublished backdoor needs other means (compare the release with the source, check whether the build is reproducible, watch for odd behaviour: this one surfaced because ssh logins used unusual CPU), which go beyond a gate based on a database. A better example for <em>re-scanning</em> is Log4Shell (CVE-2021-44228, published December 2021): the released code did not change, but after the publication date the same release deserved to be blocked. (The official xz message and the Log4j security page are in the link cards at the end.)</p>

<h3>Hard block or warning: write the decisions as a table</h3>
<p>A good gate blocks only when two things are both true: the tool is usually right, and what it blocks is truly harmful. Lesson 1.2 called these the four questions. Here we record the answers in <code>gates.yml</code>, a file the whole team can read and change through review. Each rule has conditions (<code>category</code>, <code>severity</code>, <code>isNew</code> meaning whether this PR caused the issue, <code>fixAvailable</code> meaning a patch exists) and a decision, <code>block</code> or <code>warn</code>. <strong>The first matching rule wins.</strong></p>
<pre><code class="language-yaml"># Gate policy for LabFlow. First matching rule wins.
version: 1
stages:
  pr:        # merge gate: only what THIS change causes
    rules:
      - { id: pr-secret,   category: secret,                          decision: block }
      - { id: pr-iac-new,  category: iac, severity: [high], isNew: true, decision: block, enforce_from: "2026-12-20" }
      - { id: pr-new-high, severity: [critical, high], isNew: true,   decision: block }
      - { id: pr-old-high, severity: [critical, high], isNew: false,  decision: warn }
      - { id: pr-rest,     decision: warn }
  release:   # release gate: the WHOLE artifact, old issues included, with today's knowledge
    rules:
      - { id: rel-secret,    category: secret,                      decision: block }
      - { id: rel-critical,  severity: [critical],                  decision: block }
      - { id: rel-high-fix,  severity: [high], fixAvailable: true,  decision: block }
      - { id: rel-rest,      decision: warn }
waivers:
  not_allowed_for: [secret]            # a leaked secret is revoked, never "accepted"
  max_days: { critical: 14, high: 30, medium: 90, low: 180 }   # ILLUSTRATIVE numbers chosen by the course, NOT an industry standard; set them from your own risk policy and contracts
  required: [fingerprint, reason, requested_by, approved_by, approved_on, expires]
  approvers: [champion-lan, security-minh]   # optional: drop this key and the machine no longer checks that the approver is in the group
break_glass:                           # emergency path: pass the release gate for a few hours, with a trail
  max_hours: 24
  required: [id, stage, reason, review_issue, requested_by, approved_by, approved_at, expires_at]
  approvers: [champion-lan, security-minh]</code></pre>
<p>Read two points slowly. First, <code>pr-secret</code> and <code>rel-secret</code> have no severity condition: a leaked secret always blocks. Second, <code>pr-iac-new</code> has <code>enforce_from</code>: before that date the rule only <em>warns</em>; from that date it automatically <em>blocks</em>. This is <strong>rehearsal mode</strong> (the rule is written but only warns, so the team has time to fix things): warn the team first, then tighten. Set up your practice bench with <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab lesson 0.1</a> (Node 22.18+, Git, gitleaks, shellcheck, actionlint) and save <code>gates.yml</code> into <code>chay/dso-9-2-cong/</code>. The engine that reads it comes next; for now just know it answers "this finding, at this stage, today: block or warn?" The decision table below is printed by the engine itself:</p>
<pre><code class="language-javascript">// Step 1: print the decision matrix gates.yml produces, by asking the engine itself.
import fs from 'node:fs';
import { decide, load } from './gate.mjs';

const policy = load(fs.readFileSync(new URL('./gates.yml', import.meta.url), 'utf8'));
const today = '2026-12-09';
console.log('MÔ PHỎNG (không phải OPA/Conftest) — engine tự viết gate.mjs đọc gates.yml, luật đứng trước thắng');
console.log(&#96;ngày xét: &#36;{today}&#96;);
const cases = [
  ['bí mật (mới)',                  { category: 'secret', severity: 'high', isNew: true, fixAvailable: true }],
  ['critical, mới',                 { category: 'sca', severity: 'critical', isNew: true, fixAvailable: true }],
  ['critical, nợ cũ',               { category: 'sca', severity: 'critical', isNew: false, fixAvailable: true }],
  ['high, mới',                     { category: 'sca', severity: 'high', isNew: true, fixAvailable: true }],
  ['high, nợ cũ, có bản vá',        { category: 'sca', severity: 'high', isNew: false, fixAvailable: true }],
  ['high, nợ cũ, CHƯA có bản vá',   { category: 'sca', severity: 'high', isNew: false, fixAvailable: false }],
  ['IaC high, mới',                 { category: 'iac', severity: 'high', isNew: true, fixAvailable: true }],
  ['medium',                        { category: 'image', severity: 'medium', isNew: true, fixAvailable: true }],
];
console.log(&#96;&#36;{'phát hiện'.padEnd(30)}&#36;{'chặn merge (pr)'.padEnd(26)}chặn phát hành (release)&#96;);
for (const [name, f] of cases) {
  const p = decide(f, 'pr', policy, today), r = decide(f, 'release', policy, today);
  const cell = (d) =&gt; &#96;&#36;{d.decision.toUpperCase()} (&#36;{d.rule})&#96;;
  console.log(&#96;&#36;{name.padEnd(30)}&#36;{cell(p).padEnd(26)}&#36;{cell(r)}&#96;);
}
console.log('--- cùng luật IaC, trước và sau ngày enforce_from 2026-12-20 ---');
const early = decide(cases[6][1], 'pr', policy, today);
console.log(&#96;IaC high, mới, ngày &#36;{today} -&gt; &#36;{early.decision.toUpperCase()} (&#36;{early.rule}) &#36;{early.note}&#96;);
const later = decide(cases[6][1], 'pr', policy, '2026-12-21');
console.log(&#96;IaC high, mới, ngày 2026-12-21 -&gt; &#36;{later.decision.toUpperCase()} (&#36;{later.rule})&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/01-ma-tran.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải OPA/Conftest) — engine tự viết gate.mjs đọc gates.yml, luật đứng trước thắng
ngày xét: 2026-12-09
phát hiện                     chặn merge (pr)           chặn phát hành (release)
bí mật (mới)                  BLOCK (pr-secret)         BLOCK (rel-secret)
critical, mới                 BLOCK (pr-new-high)       BLOCK (rel-critical)
critical, nợ cũ               WARN (pr-old-high)        BLOCK (rel-critical)
high, mới                     BLOCK (pr-new-high)       BLOCK (rel-high-fix)
high, nợ cũ, có bản vá        WARN (pr-old-high)        BLOCK (rel-high-fix)
high, nợ cũ, CHƯA có bản vá   WARN (pr-old-high)        WARN (rel-rest)
IaC high, mới                 WARN (pr-iac-new)         BLOCK (rel-high-fix)
medium                        WARN (pr-rest)            WARN (rel-rest)
--- cùng luật IaC, trước và sau ngày enforce_from 2026-12-20 ---
IaC high, mới, ngày 2026-12-09 -&gt; WARN (pr-iac-new) tập dượt, chặn từ 2026-12-20
IaC high, mới, ngày 2026-12-21 -&gt; BLOCK (pr-iac-new)</div>
<p>(Simulation: <code>gate.mjs</code> is a home-made engine, not OPA or Conftest; it keeps exactly one rule, "the first matching rule wins", and skips everything a real policy engine does. Output taken from the authoring machine: macOS arm64, Node 26.8.1.)</p>
<p>Read three notable lines. <strong>"critical, old debt"</strong>: at the merge gate it only <em>warns</em> (do not punish a PR for someone else's debt), but at the release gate it <em>blocks</em>: nothing leaves the door carrying a critical issue. <strong>"high, old debt, NO fix yet"</strong>: the release gate only warns, because blocking something nobody can fix just teaches the team to find workarounds. <strong>The last two lines</strong>: the same IaC finding only warns on 9 December and blocks on 21 December.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — rule order is part of the rule.</strong> This lesson's own first run placed <code>pr-iac-new</code> after <code>pr-new-high</code>: every high-severity IaC finding matched the general rule first, so rehearsal mode never took effect and the PR was blocked at once. Specific rules must come before general ones. How to avoid it: whenever you add a rule, rerun the decision table (<code>01-ma-tran.mjs</code>) and read it, rather than only reading the file.</p></div>

<p>A new rule should climb three steps: <strong>observe</strong> (record only, nothing shown on the PR), <strong>warn</strong> (shown on the PR but not blocking), then <strong>block</strong>. The "warn" stretch before the block date is exactly the rehearsal mode above.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Observe: record only, say nothing on the PR</div><div class="lz-nsub">Run the scanner for a few weeks and measure how noisy the new rule is and how often it is right.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Warn: show it on the PR, do not block yet</div><div class="lz-nsub">The team sees the rule, fixes noisy rules, fixes code. This is <code>warn</code> with <code>enforce_from</code> in the future.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Block: on the enforce_from date</div><div class="lz-nsub">Only rules proven right reach this step. A rule that burns the team goes back to step 2 and gets fixed.</div></div></div>
</div>

<h3>Exceptions with an expiry date and a reviewer</h3>
<p>Sooner or later a real issue has to be let through: the patch does not exist yet, or the vulnerable function truly is never called. If there is no official way, people build their own (skip labels, <code>|| true</code>). So <strong>the exception (waiver) is part of a good gate</strong>, as long as it has four properties: tied to one specific finding (recognised by its <code>fingerprint</code>, see below), has a reason, has a <em>reviewer who is not the requester</em>, and has an expiry date. Think of a parking ticket with a deadline: when it runs out the car must move, because nobody remembers which car was parked for what reason.</p>
<pre><code class="language-yaml"># Waivers are tied to a fingerprint (category:rule-or-advisory:package-or-file, no line number, no version), not to the id numbered at scan time.
# Each entry also has a reason, requester, a DIFFERENT approver, approval date, expiry.
waivers:
  - id: W-001
    fingerprint: "sca:DEMO-2026-0002:demo-pdf"
    reason: "Hàm dễ tổn thương không được gọi; chưa có bản vá; theo dõi hằng tuần"
    requested_by: cuong
    approved_by: champion-lan
    approved_on: "2026-12-09"
    expires: "2027-01-08"
  - id: W-002
    fingerprint: "secret:github-pat:src/config.js"
    reason: "Chỉ là khoá thử"
    requested_by: cuong
    approved_by: champion-lan
    approved_on: "2026-12-09"
    expires: "2027-01-08"
  - id: W-003
    fingerprint: "sast:sql-concat:src/report.js"
    reason: "Gấp, sửa sau"
    requested_by: cuong
    approved_by: cuong
    approved_on: "2026-12-09"
    expires: "2027-01-08"
  - id: W-004
    fingerprint: "sca:DEMO-2026-0006:demo-zip"
    reason: "Chờ nâng phiên bản lớn"
    requested_by: cuong
    approved_by: champion-lan
    approved_on: "2026-12-09"
    expires: "2027-02-07"</code></pre>
<p>The four waivers above deliberately contain four different kinds of mistake. The checking rules live in <code>gate.mjs</code>, in the function <code>waiverProblem</code>:</p>
<pre><code class="language-javascript">// Home-made gate engine (SIMULATION — not OPA/Conftest/GitHub). Reads gates.yml + waivers.yml and decides each finding.
import yaml from 'js-yaml';

const toDay = (s) =&gt; Date.parse(&#96;&#36;{s}T00:00:00Z&#96;);
const days = (a, b) =&gt; Math.round((toDay(b) - toDay(a)) / 86400000);
const asList = (v) =&gt; (Array.isArray(v) ? v : [v]);

// A rule matches when EVERY condition it names holds for the finding.
export function matches(rule, f) {
  if (rule.category !== undefined &amp;&amp; rule.category !== f.category) return false;
  if (rule.severity !== undefined &amp;&amp; !asList(rule.severity).includes(f.severity)) return false;
  if (rule.isNew !== undefined &amp;&amp; rule.isNew !== f.isNew) return false;
  if (rule.fixAvailable !== undefined &amp;&amp; rule.fixAvailable !== f.fixAvailable) return false;
  return true;
}

export function decide(f, stage, policy, today) {
  for (const rule of policy.stages[stage].rules) {
    if (!matches(rule, f)) continue;
    // Rehearsal mode: before enforce_from the rule only warns.
    if (rule.enforce_from &amp;&amp; toDay(today) &lt; toDay(rule.enforce_from)) return { decision: 'warn', rule: rule.id, note: &#96;tập dượt, chặn từ &#36;{rule.enforce_from}&#96; };
    return { decision: rule.decision, rule: rule.id };
  }
  return { decision: 'warn', rule: 'default' };
}

// Returns why a waiver is unusable, or null when valid.
export function waiverProblem(w, f, policy, today) {
  for (const k of policy.waivers.required) if (!w[k]) return &#96;thiếu trường &#36;{k}&#96;;
  if (policy.waivers.not_allowed_for.includes(f.category)) return &#96;loại "&#36;{f.category}" không được xin ngoại lệ&#96;;
  if (w.requested_by === w.approved_by) return 'người xin tự duyệt chính mình';
  // Allowed approvers: only checked when gates.yml has an approvers key. The machine compares NAME STRINGS only; whether the string really is that person is guaranteed by review + CODEOWNERS on waivers.yml.
  const ok = policy.waivers.approvers;
  if (ok &amp;&amp; !ok.includes(w.approved_by)) return &#96;người duyệt "&#36;{w.approved_by}" không thuộc nhóm approvers&#96;;
  if (Number.isNaN(toDay(w.approved_on)) || Number.isNaN(toDay(w.expires))) return 'ngày không đọc được (cần YYYY-MM-DD)';
  // A future approval date shrinks the span artificially; allowed, the real duration from today would still exceed the ceiling.
  if (toDay(w.approved_on) &gt; toDay(today)) return &#96;approved_on &#36;{w.approved_on} ở tương lai so với ngày xét &#36;{today}&#96;;
  const span = days(w.approved_on, w.expires);
  const max = policy.waivers.max_days[f.severity];
  if (span &gt; max) return &#96;hạn &#36;{span} ngày &gt; tối đa &#36;{max} ngày cho mức &#36;{f.severity}&#96;;
  if (toDay(today) &gt; toDay(w.expires)) return &#96;đã hết hạn ngày &#36;{w.expires}&#96;;
  return null;
}

// Break-glass: a bypass limited in HOURS, approved by someone in the group, tied to a review issue. A secret can never be bypassed.
export function breakGlassProblem(b, stage, policy, now) {
  const cfg = policy.break_glass;
  if (!cfg) return 'chính sách không có mục break_glass';
  for (const k of cfg.required) if (!b[k]) return &#96;thiếu trường &#36;{k}&#96;;
  if (b.stage !== stage) return &#96;entry dành cho cổng "&#36;{b.stage}", không phải "&#36;{stage}"&#96;;
  if (b.requested_by === b.approved_by) return 'người xin tự duyệt chính mình';
  if (!cfg.approvers.includes(b.approved_by)) return &#96;người duyệt "&#36;{b.approved_by}" không thuộc nhóm approvers&#96;;
  const from = Date.parse(b.approved_at), to = Date.parse(b.expires_at), t = Date.parse(now);
  if ([from, to, t].some(Number.isNaN)) return 'thời điểm không đọc được (cần ISO 8601, ví dụ 2026-12-09T23:30:00Z)';
  if (from &gt; t) return &#96;approved_at &#36;{b.approved_at} ở tương lai&#96;;
  const hours = Math.round(((to - from) / 3600000) * 10) / 10;
  if (hours &gt; cfg.max_hours) return &#96;hạn &#36;{hours} giờ &gt; tối đa &#36;{cfg.max_hours} giờ&#96;;
  if (t &gt; to) return &#96;đã hết hạn lúc &#36;{b.expires_at}&#96;;
  return null;
}

export function evaluate(findings, stage, policy, waivers, today) {
  const rows = findings.map((f) =&gt; {
    const d = decide(f, stage, policy, today);
    let status = d.decision === 'block' ? 'BLOCK' : 'WARN';
    let note = d.note ?? '';
    // A waiver matches by fingerprint (stable identity), NOT by the id numbered at scan time.
    const w = f.fingerprint ? waivers.find((x) =&gt; x.fingerprint === f.fingerprint) : undefined;
    if (w &amp;&amp; d.decision === 'block') {
      const p = waiverProblem(w, f, policy, today);
      if (p === null) { status = 'WAIVED'; note = &#96;&#36;{w.id} duyệt bởi &#36;{w.approved_by}, hết hạn &#36;{w.expires}&#96;; }
      else note = &#96;&#36;{w.id} không dùng được: &#36;{p}&#96;;
    }
    return { id: f.id, category: f.category, severity: f.severity, where: f.where, rule: d.rule, status, note };
  });
  const stale = waivers.filter((w) =&gt; !findings.some((f) =&gt; f.fingerprint === w.fingerprint)).map((w) =&gt; w.id);
  return { rows, stale, red: rows.some((r) =&gt; r.status === 'BLOCK') };
}

// Apply break-glass to a red result: only turns BLOCK into BREAK for allowed categories; any remaining BLOCK (e.g. a secret) stays red.
export function applyBreakGlass(res, entries, stage, policy, now) {
  const notes = [];
  let used = null;
  for (const b of entries) {
    const p = breakGlassProblem(b, stage, policy, now);
    if (p === null) { used = b; break; }
    notes.push(&#96;&#36;{b.id} không dùng được: &#36;{p}&#96;);
  }
  if (!used) return { ...res, notes };
  const rows = res.rows.map((r) =&gt; (r.status === 'BLOCK' &amp;&amp; !policy.waivers.not_allowed_for.includes(r.category)
    ? { ...r, status: 'BREAK', note: &#96;&#36;{used.id} (&#36;{used.approved_by}, issue &#36;{used.review_issue}) hết hạn &#36;{used.expires_at}&#96; } : r));
  return { ...res, rows, red: rows.some((r) =&gt; r.status === 'BLOCK'), notes, breakGlass: used };
}

export const load = (text) =&gt; yaml.load(text);

export function print(res, title) {
  console.log(&#96;== &#36;{title}&#96;);
  for (const r of res.rows) console.log(&#96;&#36;{r.status.padEnd(7)}&#36;{r.id.padEnd(11)}&#36;{r.severity.padEnd(9)}&#36;{r.rule.padEnd(14)}&#36;{r.note}&#96;);
  if (res.stale.length) console.log(&#96;NOTE   ngoại lệ không còn phát hiện tương ứng (dọn đi): &#36;{res.stale.join(', ')}&#96;);
  for (const n of res.notes ?? []) console.log(&#96;NOTE   break-glass &#36;{n}&#96;);
  console.log(res.red ? 'GATE: RED' : res.breakGlass ? 'GATE: OPEN (BREAK-GLASS)' : 'GATE: GREEN');
}</code></pre>
<p>Note that <code>evaluate</code> only considers a waiver when the finding is <code>block</code>; a waiver for something that only warns is redundant. Three things to say plainly about <code>waiverProblem</code>, because a small engine easily makes readers believe it does more than it does:</p>
<ul>
<li><strong>Waivers match by <code>fingerprint</code>, not by ID.</strong> <code>SEC-0005</code> or <code>SCA-0002</code> are only labels assigned by one scan; demo 05 labels findings in scan order (<code>SEC-&#36;{i+1}</code>). Change the scan order or insert a new finding at the top and the IDs slide onto other findings, so a waiver exempts the wrong thing. That is why each finding also carries a <code>fingerprint</code> of the form <code>category:rule-or-advisory:package-or-file</code> (no line number, no version), and <code>waivers.yml</code> matches on it. The IDs in this lesson are stable only because the sample data is fixed. Real scanners have their own way to identify a finding: read the documentation of the one you use, and if it has none, build one as done here. <strong>A limit you must know:</strong> this form cannot tell apart two bugs of the same rule in the same file. If someone adds a second concatenated SQL string to <code>src/report.js</code>, the new bug carries the old fingerprint and is <em>exempted by the old waiver with nobody approving it</em>. For SAST, add a hash of the normalised line content to the fingerprint (see <a href="/courses/devsecops/learn?lessonSlug=dso-11-2-xay">lesson 11.2</a>).</li>
<li><strong>Approver: "not the requester" is not "an allowed approver".</strong> By default the engine only checks that <code>approved_by</code> differs from <code>requested_by</code>. If <code>gates.yml</code> has an <code>approvers</code> key (as in the printed version above: <code>[champion-lan, security-minh]</code>) the engine also checks the approver is in the group; drop the key and the machine does not check. Even then it only compares <em>name strings</em>: whoever types <code>approved_by: champion-lan</code> into <code>waivers.yml</code> gets that string accepted. Making sure that person really approved is the job of review and CODEOWNERS on <code>waivers.yml</code>; <code>approvers</code> adds one machine layer and does not replace review.</li>
<li><strong>The approval date must not be in the future.</strong> A future <code>approved_on</code> artificially shortens <code>expires - approved_on</code> and slips under the <code>max_days</code> ceiling, while the real exemption from today stays long. The engine rejects an <code>approved_on</code> after the evaluation date; when <code>approved_on</code> does not exceed today, the time remaining cannot exceed the span, so the span check is enough to hold the ceiling. The remaining limit: the date is a string a person typed. For more certainty, take the approval date from Git/PR history instead of trusting a YAML field.</li>
</ul>
<p>The findings used for the trial are a sample file (not output of a real scanner):</p>
<pre><code class="language-json">[
  { "id": "SEC-0005", "fingerprint": "secret:github-pat:src/config.js",  "tool": "gitleaks", "category": "secret", "severity": "high",     "isNew": true,  "fixAvailable": true,  "where": "src/config.js:3" },
  { "id": "SAST-0007", "fingerprint": "sast:sql-concat:src/report.js", "tool": "sast-mo-phong", "category": "sast", "severity": "high",  "isNew": true,  "fixAvailable": true,  "where": "src/report.js:12" },
  { "id": "SCA-0002", "fingerprint": "sca:DEMO-2026-0002:demo-pdf",  "tool": "sca-mo-phong", "category": "sca",  "severity": "high",   "isNew": true,  "fixAvailable": false, "where": "demo-pdf@2.0.1" },
  { "id": "SCA-0006", "fingerprint": "sca:DEMO-2026-0006:demo-zip",  "tool": "sca-mo-phong", "category": "sca",  "severity": "critical", "isNew": true, "fixAvailable": true, "where": "demo-zip@0.9.0" },
  { "id": "IAC-0004", "fingerprint": "iac:compose-privileged:docker-compose.yml",  "tool": "iac-mo-phong", "category": "iac",  "severity": "high",   "isNew": true,  "fixAvailable": true,  "where": "docker-compose.yml:14" },
  { "id": "SCA-0001", "fingerprint": "sca:DEMO-2026-0001:demo-upload",  "tool": "sca-mo-phong", "category": "sca",  "severity": "high",   "isNew": false, "fixAvailable": true,  "where": "demo-upload@1.2.0" },
  { "id": "IMG-0003", "fingerprint": "image:DEMO-2026-0003:node",  "tool": "image-mo-phong", "category": "image", "severity": "medium", "isNew": false, "fixAvailable": true, "where": "node:22-slim" }
]</code></pre>
<pre><code class="language-javascript">// Step 2: one PR, four gate runs: a valid waiver, rejected waivers, fixes, then an expired waiver.
import fs from 'node:fs';
import { evaluate, load, print } from './gate.mjs';

const here = (p) =&gt; new URL(p, import.meta.url);
const policy = load(fs.readFileSync(here('./gates.yml'), 'utf8'));
const { waivers } = load(fs.readFileSync(here('./waivers.yml'), 'utf8'));
const all = JSON.parse(fs.readFileSync(here('./fixtures/findings.json'), 'utf8'));
console.log('MÔ PHỎNG (không phải OPA/Conftest) — engine gate.mjs; phát hiện là dữ liệu mẫu fixtures/findings.json, không phải đầu ra của máy quét thật');

print(evaluate(all, 'pr', policy, waivers, '2026-12-09'), 'Lần 1 — PR #42, ngày 2026-12-09');
console.log();
const fixed = all.filter((f) =&gt; !['SEC-0005', 'SAST-0007', 'SCA-0006'].includes(f.id));
print(evaluate(fixed, 'pr', policy, waivers, '2026-12-09'), 'Lần 2 — đã sửa SEC-0005, SAST-0007, SCA-0006; ngày 2026-12-09');
console.log();
print(evaluate(fixed, 'pr', policy, waivers, '2027-01-09'), 'Lần 3 — cùng mã, nhưng ngày 2027-01-09 (sau hạn W-001 và sau ngày enforce_from)');
console.log();
const patched = fixed.filter((f) =&gt; !['SCA-0002', 'IAC-0004'].includes(f.id));
print(evaluate(patched, 'pr', policy, waivers, '2027-01-09'), 'Lần 4 — SCA-0002 và IAC-0004 đã được vá thật, ngày 2027-01-09');</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/02-ngoai-le.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải OPA/Conftest) — engine gate.mjs; phát hiện là dữ liệu mẫu fixtures/findings.json, không phải đầu ra của máy quét thật
== Lần 1 — PR #42, ngày 2026-12-09
BLOCK  SEC-0005   high     pr-secret     W-002 không dùng được: loại "secret" không được xin ngoại lệ
BLOCK  SAST-0007  high     pr-new-high   W-003 không dùng được: người xin tự duyệt chính mình
WAIVED SCA-0002   high     pr-new-high   W-001 duyệt bởi champion-lan, hết hạn 2027-01-08
BLOCK  SCA-0006   critical pr-new-high   W-004 không dùng được: hạn 60 ngày &gt; tối đa 14 ngày cho mức critical
WARN   IAC-0004   high     pr-iac-new    tập dượt, chặn từ 2026-12-20
WARN   SCA-0001   high     pr-old-high   
WARN   IMG-0003   medium   pr-rest       
GATE: RED

== Lần 2 — đã sửa SEC-0005, SAST-0007, SCA-0006; ngày 2026-12-09
WAIVED SCA-0002   high     pr-new-high   W-001 duyệt bởi champion-lan, hết hạn 2027-01-08
WARN   IAC-0004   high     pr-iac-new    tập dượt, chặn từ 2026-12-20
WARN   SCA-0001   high     pr-old-high   
WARN   IMG-0003   medium   pr-rest       
NOTE   ngoại lệ không còn phát hiện tương ứng (dọn đi): W-002, W-003, W-004
GATE: GREEN

== Lần 3 — cùng mã, nhưng ngày 2027-01-09 (sau hạn W-001 và sau ngày enforce_from)
BLOCK  SCA-0002   high     pr-new-high   W-001 không dùng được: đã hết hạn ngày 2027-01-08
BLOCK  IAC-0004   high     pr-iac-new    
WARN   SCA-0001   high     pr-old-high   
WARN   IMG-0003   medium   pr-rest       
NOTE   ngoại lệ không còn phát hiện tương ứng (dọn đi): W-002, W-003, W-004
GATE: RED

== Lần 4 — SCA-0002 và IAC-0004 đã được vá thật, ngày 2027-01-09
WARN   SCA-0001   high     pr-old-high   
WARN   IMG-0003   medium   pr-rest       
NOTE   ngoại lệ không còn phát hiện tương ứng (dọn đi): W-001, W-002, W-003, W-004
GATE: GREEN</div>
<p>Read each run. <strong>Run 1</strong>: <code>W-001</code> is valid so SCA-0002 is <code>WAIVED</code>. The other three waivers are rejected, each for a different reason: a secret can never be "accepted as risk" (it must be revoked, see <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>); a requester approving their own request is not a review; 60 days exceeds the 14-day ceiling for critical. The gate is red. <strong>Run 2</strong>: the three rejected problems are fixed, the gate is green, and the engine reminds you to clean up three waivers with no matching finding. <strong>Run 3</strong>: same code, <em>only the date changed</em>: W-001 expired so SCA-0002 blocks again, and the <code>enforce_from</code> date arrived so IAC-0004 turned from warn to block. Nobody changed anything and the gate is red: that is by design, not a bug. <strong>Run 4</strong>: both really patched, green.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "temporary" with no date is permanent.</strong> A waiver without <code>expires</code> (or with an expiry nobody checks) lives until the project dies, and it is where attackers like to hide (see the attacker section). How to avoid it: make the expiry a required field in the rules, and let <em>the gate itself</em> block again when it passes, instead of relying on people to remember. The organisation-level process of requesting, signing and tracking accepted risk is taught in <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">lesson 10.1</a>; this lesson only teaches the part a machine must enforce.</p></div>
<div class="callout ok"><p>In lesson 9.1, a Conftest exception only exempts one rule for one input. Here an exception must also pass four more checks (reviewer, maximum duration by severity, categories that cannot be exempted, expiry date). Same idea, two strictness levels; the risk of the thing being exempted decides which level is enough.</p></div>

<h3>Release: green yesterday, red today</h3>
<p>The code did not change but the world did: yesterday nobody knew the package <code>demo-pdf</code> had a vulnerability, today there is an advisory. A merge gate that was green on 1 December says nothing about 8 December. That is why the release gate must <strong>rescan at release time</strong> instead of reusing the result from merge time. The demo below uses a made-up advisory list with <code>DEMO-2026-…</code> identifiers (not real CVEs) and a minimal lockfile:</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0102", "package": "demo-upload", "fixedIn": "1.3.0", "severity": "high",     "published": "2026-11-20" },
  { "id": "DEMO-2026-0101", "package": "demo-pdf",    "fixedIn": "2.0.2", "severity": "critical", "published": "2026-12-05" },
  { "id": "DEMO-2026-0103", "package": "demo-zip",    "fixedIn": null,    "severity": "high",     "published": "2026-12-07" }
]</code></pre>
<pre><code class="language-javascript">// Step 3: the SAME artifact, two gates, several days — the world's knowledge changes, the code does not.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { evaluate, load, print } from './gate.mjs';

const here = (p) =&gt; new URL(p, import.meta.url);
const policy = load(fs.readFileSync(here('./gates.yml'), 'utf8'));
const advisories = JSON.parse(fs.readFileSync(here('./fixtures/advisories.json'), 'utf8'));
const older = (a, b) =&gt; a.localeCompare(b, 'en', { numeric: true }) &lt; 0; // only correct for x.y.z

// SCA SIMULATION: compare the lockfile with advisories published up to the day examined.
function sca(dir, today) {
  const bytes = fs.readFileSync(here(&#96;./fixtures/&#36;{dir}/package-lock.json&#96;));
  const lock = JSON.parse(bytes);
  const found = advisories.filter((a) =&gt; a.published &lt;= today).flatMap((a) =&gt; {
    const got = lock.packages[&#96;node_modules/&#36;{a.package}&#96;]?.version;
    return got &amp;&amp; (a.fixedIn === null || older(got, a.fixedIn))
      ? [{ id: &#96;SCA-&#36;{a.id.slice(-4)}&#96;, fingerprint: &#96;sca:&#36;{a.id}:&#36;{a.package}&#96;, tool: 'sca-mo-phong', category: 'sca', severity: a.severity, isNew: true, fixAvailable: a.fixedIn !== null, where: &#96;&#36;{a.package}@&#36;{got}&#96; }] : [];
  });
  // Stands in for an image digest: hash of the lockfile bytes.
  return { found, digest: 'sha256:' + crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 12) };
}

console.log('MÔ PHỎNG (không phải OSV-Scanner/Trivy) — SCA tự viết so lockfile với fixtures/advisories.json (mã DEMO-…, không phải CVE thật)');
const runs = [
  ['labflow', 'pr',      '2026-12-01', 'Ngày merge: PR được xét'],
  ['labflow', 'release', '2026-12-01', 'Cùng ngày, thử phát hành'],
  ['labflow', 'release', '2026-12-08', 'Một tuần sau: thử phát hành lại'],
  ['labflow-fixed', 'release', '2026-12-08', 'Nâng demo-pdf lên 2.0.2 rồi phát hành'],
];
for (const [dir, stage, day, ghiChu] of runs) {
  const { found, digest } = sca(dir, day);
  console.log();
  console.log(&#96;&#36;{ghiChu} — artifact labflow-api &#36;{digest} (&#36;{dir})&#96;);
  print(evaluate(found, stage, policy, [], day), &#96;cổng &#36;{stage}, ngày &#36;{day}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/03-phat-hanh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải OSV-Scanner/Trivy) — SCA tự viết so lockfile với fixtures/advisories.json (mã DEMO-…, không phải CVE thật)

Ngày merge: PR được xét — artifact labflow-api sha256:21fef74f947b (labflow)
== cổng pr, ngày 2026-12-01
GATE: GREEN

Cùng ngày, thử phát hành — artifact labflow-api sha256:21fef74f947b (labflow)
== cổng release, ngày 2026-12-01
GATE: GREEN

Một tuần sau: thử phát hành lại — artifact labflow-api sha256:21fef74f947b (labflow)
== cổng release, ngày 2026-12-08
BLOCK  SCA-0101   critical rel-critical  
WARN   SCA-0103   high     rel-rest      
GATE: RED

Nâng demo-pdf lên 2.0.2 rồi phát hành — artifact labflow-api sha256:ff984d559aa4 (labflow-fixed)
== cổng release, ngày 2026-12-08
WARN   SCA-0103   high     rel-rest      
GATE: GREEN</div>
<p>(Simulation: a home-made SCA compares the lockfile with the fake list; it only understands x.y.z versions, not version ranges or dependency trees like a real OSV-Scanner. In place of a Docker image digest the script hashes the lockfile's bytes; the <code>sha256:</code> prefix is only there to show the idea.)</p>
<p>Read it: the same artifact <code>sha256:21fef74f947b</code> passes on 1 December, but on 8 December the release gate is red because of a critical advisory published on 5 December. The fix is to upgrade <code>demo-pdf</code>: the lockfile changes so the <strong>digest changes</strong> (<code>ff984d559aa4</code>), and the gate is green. The <code>SCA-0103</code> line still only <em>warns</em> because no patch exists yet.</p>
<h4>The gate is bound to a digest, not to a name</h4>
<p>A "green" result only means something for the exact artifact that was scanned. If you scan <code>app:latest</code> and then push <code>app:latest</code>, the same two words can point at two different images. The small script below refuses anything that is not a digest, which suits a "one VPS + a script" setup:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Release gate for one VPS + a script: pin exactly one digest, then decide.
set -euo pipefail

digest="&#36;{1:?cần digest ảnh, dạng sha256:...}"
findings="&#36;{2:?cần tệp findings.json của CHÍNH digest đó}"

case "$digest" in
  sha256:*) ;;
  *) echo "từ chối: '$digest' không phải digest (tag như :latest có thể trỏ sang ảnh khác)" &gt;&amp;2; exit 2 ;;
esac

# gate-cli.mjs and gate.mjs here must be the base-branch copy (or a separate repo pinned by SHA), not the copy in a PR tree.
echo "xét artifact $digest"
node gate-cli.mjs --stage release --findings "$findings" --policy-ref origin/main
echo "cổng phát hành XANH cho $digest — được phép đẩy đúng digest này"</code></pre>
<p>One easy confusion to clear up: in demo 03 the "digest" is just the sha256 of the <em>lockfile</em>, for brevity. A real Docker image digest is the hash of the image manifest in the registry. The path from build to gate looks like the commands below. They are <strong>printed for reading only and not run in this lesson</strong>, because they need Docker and a real registry; <code>registry.example</code> is a made-up name, and turning the scanner's report into <code>findings.json</code> is a step you write yourself in chapters 2–5.</p>
<pre><code class="language-bash">ref=registry.example/labflow-api:1.4.1
# 1. After building and pushing the image, get the digest (either way; RepoDigests only exists after a push or pull)
digest=$(crane digest "$ref")
digest=$(docker inspect --format '{{index .RepoDigests 0}}' "$ref" | cut -d@ -f2)
# 2. Scan exactly that digest, not the tag
trivy image --format json --output trivy.json "registry.example/labflow-api@$digest"
# 3. Turn trivy.json into findings.json (a step you write), then hand THE SAME digest to the gate
./release-gate.sh "$digest" findings.json</code></pre>
<p>A note about cuongthai.com, exactly as it happened: on 23 September 2026 the deploy script pushed <code>HEAD</code> <em>at push time</em> instead of the commit that had been deployed, so 26 not-yet-deployed commits reached GitHub; the fix was to pin the commit SHA at the very start. That is this same principle, in commit form instead of digest form: the decision must be tied to exactly one pinned thing, never to "whatever is at the head of the branch".</p>

<p><code>release-gate.sh</code>, the workflow below and demo 05 all call <code>gate-cli.mjs</code>: a thin command line wrapped around <code>gate.mjs</code>. Save it next to <code>gate.mjs</code>:</p>
<pre><code class="language-javascript">// Gate CLI: read findings.json, read policy from the work tree or from a Git ref, print the result, exit 1 if red.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { applyBreakGlass, evaluate, load, print } from './gate.mjs';

// ref = null: from disk (the PR controls it). ref = "main": from the base branch (the PR cannot edit it).
// break-glass.yml is optional: when missing, no emergency path is open.
export function readPolicy({ repo = '.', ref = null } = {}) {
  const get = (name) =&gt; (ref ? execFileSync('git', ['-C', repo, 'show', &#96;&#36;{ref}:&#36;{name}&#96;], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) : fs.readFileSync(&#96;&#36;{repo}/&#36;{name}&#96;, 'utf8'));
  let breakGlass = [];
  try { breakGlass = load(get('break-glass.yml')).entries ?? []; } catch { /* no file */ }
  return { policy: load(get('gates.yml')), waivers: load(get('waivers.yml')).waivers ?? [], breakGlass };
}

if (import.meta.main) {
  const arg = (k, d) =&gt; { const i = process.argv.indexOf(&#96;--&#36;{k}&#96;); return i &gt; 0 ? process.argv[i + 1] : d; };
  const stage = arg('stage'), findings = arg('findings');
  if (!stage || !findings) { console.log('usage: node gate-cli.mjs --stage pr|release --findings findings.json [--policy-ref main] [--repo .] [--today YYYY-MM-DD]'); process.exit(2); }
  const { policy, waivers, breakGlass } = readPolicy({ repo: arg('repo', '.'), ref: arg('policy-ref', null) });
  const now = arg('now', new Date().toISOString());
  const today = arg('today', now.slice(0, 10));
  let res = evaluate(JSON.parse(fs.readFileSync(findings, 'utf8')), stage, policy, waivers, today);
  if (res.red &amp;&amp; breakGlass.length) res = applyBreakGlass(res, breakGlass, stage, policy, now);
  print(res, &#96;&#36;{stage} gate, &#36;{today}&#96;);
  process.exitCode = res.red ? 1 : 0;
}</code></pre>
<h3>Putting the gate on GitHub Actions</h3>
<p>The workflow below has four jobs. <code>pr-gate</code> runs for PRs and the merge queue. <code>release-gate</code> runs when a <code>v*</code> tag is pushed: it rescans and decides. <code>deploy</code> is the job that really ships; it has <code>needs: release-gate</code> and is tied to <code>environment: production</code>, where you set required reviewers (<a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>). <code>gate</code> is the aggregator that always runs and is the <em>only</em> check set as required, exactly as in lesson 14.1.</p>
<p>Two easy mistakes in the release part. <strong>One:</strong> the <code>v*</code> tag already exists when the job runs, so a red job does not "block" the tag; what really blocks the release is <code>deploy</code> having <code>needs: release-gate</code> (a red gate means deploy never runs). To block at tag creation you need a tag ruleset (a rule limiting who may create <code>v*</code> tags), but that checks <em>people</em>, not the scan result. <strong>Two:</strong> if you put <code>environment: production</code> on the scanning job itself, the reviewer must click <em>before</em> the job runs, that is, before seeing any scan result. So this version splits it: the scan job has no environment, the deploy job has it, and the reviewer is only asked after the gate is green (or use two separate environments, one for scanning and one for approval, depending on the platform).</p>
<p>Points specific to this lesson: the default permissions are <code>permissions: {}</code> with each job asking only for <code>contents: read</code>; <strong>both the engine and the policy</strong> come from <code>main</code> through a second checkout into <code>base/</code> (reasons in the attacker section). The workflow fixes <code>main</code> because <code>github.base_ref</code> is empty on the <code>merge_group</code> event; if you protect several branches, take the target branch from <code>github.event.merge_group.base_ref</code> (shaped like <code>refs/heads/main</code>) for <code>merge_group</code> and <code>github.base_ref</code> for <code>pull_request</code>, and verify it on a runner yourself.</p>
<pre><code class="language-yaml">name: security-gate
on:
  pull_request:
    branches: [main]
  merge_group:
  push:
    tags: ['v*']
permissions: {}
concurrency:
  group: gate-&#36;{{ github.ref }}
  cancel-in-progress: false
jobs:
  pr-gate:
    # Merge gate: only for PRs and the merge queue.
    if: github.event_name == 'pull_request' || github.event_name == 'merge_group'
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@0000000000000000000000000000000000000000 # REPLACE with the full SHA you checked (lesson 8.2)
        with:
          fetch-depth: 0
          persist-credentials: false
      # Engine and policy come from the BASE BRANCH into base/, never from the PR tree.
      # main is fixed (this workflow only serves main); github.base_ref is empty on merge_group, so it is not used.
      - uses: actions/checkout@0000000000000000000000000000000000000000 # REPLACE with the full SHA you checked (lesson 8.2)
        with:
          ref: main
          path: base
          persist-credentials: false
      # Scanner steps (Chapters 2–5) write findings.json here. The sample repo has NO step that writes this file yet.
      - name: Không có findings.json thì đỏ, không coi là sạch ~~ No findings.json means red, never "clean"
        run: test -s findings.json
      - name: Cài phụ thuộc của engine từ lockfile của nhánh gốc ~~ Install the engine's dependencies from the base branch lockfile
        run: npm ci --ignore-scripts --prefix base
      - name: Quyết định bằng engine và chính sách của nhánh gốc ~~ Decide with the base branch engine and policy
        run: node base/gate-cli.mjs --stage pr --findings findings.json --repo base
  release-gate:
    # Release gate: only when a v* tag is pushed. NO environment here: the approver must click AFTER seeing the scan result.
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@0000000000000000000000000000000000000000 # REPLACE with the full SHA you checked (lesson 8.2)
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/checkout@0000000000000000000000000000000000000000 # REPLACE with the full SHA you checked (lesson 8.2)
        with:
          ref: main
          path: base
          persist-credentials: false
      # Re-scan THE artifact about to ship (by digest) with today's knowledge and write findings.json. The sample repo does NOT have this step yet.
      - name: Không có findings.json thì đỏ, không coi là sạch ~~ No findings.json means red, never "clean"
        run: test -s findings.json
      - name: Cài phụ thuộc của engine từ lockfile của nhánh gốc ~~ Install the engine's dependencies from the base branch lockfile
        run: npm ci --ignore-scripts --prefix base
      - name: Quyết định bằng engine và chính sách của nhánh gốc ~~ Decide with the base branch engine and policy
        run: node base/gate-cli.mjs --stage release --findings findings.json --repo base
  deploy:
    # Only this job really ships, and it needs release-gate: a red gate means deploy never runs. The environment's reviewer clicks here, after seeing a green gate.
    needs: release-gate
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    environment: production
    permissions:
      contents: read
    steps:
      - name: Đẩy đúng digest đã qua cổng ~~ Push exactly the digest that passed the gate
        # Replace with your real deploy command, passing the exact scanned digest.
        run: echo "TODO deploy - pass the exact scanned digest"
  gate:
    # Aggregator job that always runs: the only required check (GitHub Actions lesson 14.1).
    if: always()
    needs: [pr-gate, release-gate]
    runs-on: ubuntu-24.04
    steps:
      - name: Đỏ nếu có job hỏng hoặc bị huỷ ~~ Red if any job failed or was cancelled
        if: contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled')
        run: exit 1</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/06-cu-phap.mjs</code></pre>
<div class="out">js-yaml  gates.yml                    OK, khoá cấp cao: version, stages, waivers, break_glass
js-yaml  waivers.yml                  OK, khoá cấp cao: waivers
js-yaml  break-glass.yml              OK, khoá cấp cao: entries
js-yaml  security-gate.yml            OK, khoá cấp cao: name, on, permissions, concurrency, jobs
js-yaml  fixtures/workflows/bad.yml   OK, khoá cấp cao: name, on, jobs
actionlint -no-color security-gate.yml -&gt; exit 0
shellcheck release-gate.sh -&gt; exit 0
release-gate.sh latest x.json -&gt; exit 2: từ chối: 'latest' không phải digest (tag như :latest có thể trỏ sang ảnh khác)</div>
<div class="callout warn"><p><strong>Not run in this lesson, and not proven by the tools used in it.</strong> actionlint and js-yaml only say the file has valid syntax and valid expressions; they do not say the workflow behaves correctly on a runner. A real example: a draft of this workflow used <code>origin/&#36;{{ github.base_ref }}</code>; actionlint stayed green, yet on <code>merge_group</code> that variable is empty, so <code>git show origin/:gates.yml</code> would fail. The current version removes that variable and has <em>still not</em> been run on a GitHub runner (the authoring machine has no runner and does not push to a real repository). <code>findings.json</code> <strong>does not exist in the sample repository</strong>: the scanner step that writes it is taught in chapters 2–5, and the workflow is deliberately red (<code>test -s findings.json</code>) until you have that step. On your machine: replace the four <code>@0000…0000</code> placeholders with the full SHA of an <code>actions/checkout</code> release you have checked (lesson 8.2); the repository needs a <code>package.json</code> and <code>package-lock.json</code> for <code>js-yaml</code> (the job runs <code>npm ci</code> inside <code>base/</code>); the runner needs Node 22.18+. <strong>Done when:</strong> with a <code>findings.json</code> written by a real scanner step, a PR into <code>main</code> shows the <code>gate</code> check, <code>pr-gate</code> runs while <code>release-gate</code> and <code>deploy</code> are skipped; you mark <code>gate</code> as a required check and a PR with a blocking finding has its merge button locked; and pushing a trial <code>v*</code> tag starts <code>deploy</code> (and asks the reviewer) only when <code>release-gate</code> is green.</p></div>

<h3>Keeping the team from switching everything off</h3>
<p>A fire alarm that rings for bread smoke often enough gets its battery pulled. Security gates are the same: they are never openly "removed"; they are <em>made useless</em> through small workarounds, each one sounding reasonable at the time. This lesson has no figure like "x percent of gates get disabled"; you will measure your own team. What you can see is the list of common ways, and the program below finds them in config files. The workflow <code>bad.yml</code> contains the first five; the sixth lives in the CODEOWNERS file. Note: <code>bad.yml</code> uses an unpinned <code>actions/checkout@v4</code> <strong>on purpose</strong>, so the reader looks only at G1–G5; that is a different flaw (pinning by SHA is lesson 8.2, zizmor is lesson 8.4) and is not part of this list.</p>
<pre><code class="language-yaml"># actions/checkout@v4 is unpinned ON PURPOSE to keep the focus on G1–G5: that is a different flaw (lesson 8.2, zizmor in lesson 8.4) and not part of this list.
name: security
on:
  pull_request:
    paths: ['src/**']
jobs:
  secrets:
    if: &#36;{{ !contains(github.event.pull_request.labels.*.name, 'skip-security') }}
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - run: gitleaks git --exit-code 0 --no-banner . || true
  sca:
    runs-on: ubuntu-24.04
    continue-on-error: true
    steps:
      - uses: actions/checkout@v4
      - run: npm audit --audit-level=high
  gate:
    needs: [secrets, sca]
    runs-on: ubuntu-24.04
    steps:
      - run: echo "moi thu deu xanh"</code></pre>
<pre><code class="language-javascript">// Step 4: find the quiet ways gates get switched off. Reads real files with js-yaml; real actionlint runs alongside for comparison.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { load } from './gate.mjs';

const here = (p) =&gt; new URL(p, import.meta.url);
// Everything that decides the gate: policy, waivers, break-glass, the ENGINE CODE, workflows. Editing the engine is also editing the grading rules.
const GATE_PATHS = ['/gates.yml', '/waivers.yml', '/break-glass.yml', '/gate.mjs', '/gate-cli.mjs', '/.github/workflows/'];
const SCANNERS = /gitleaks|trivy|semgrep|npm audit|osv-scanner|grype/;

function lintWorkflow(file) {
  const wf = load(fs.readFileSync(here(file), 'utf8'));
  const out = [];
  const pr = wf.on?.pull_request ?? wf.true?.pull_request; // YAML may read "on" as the key true
  if (pr &amp;&amp; (pr.paths || pr['paths-ignore'] || pr['branches-ignore'])) out.push('G4 workflow lọc theo đường dẫn/nhánh: PR không khớp thì cổng không báo gì (check bắt buộc treo mãi)');
  for (const [name, job] of Object.entries(wf.jobs)) {
    if (job['continue-on-error'] === true) out.push(&#96;G1 job "&#36;{name}" có continue-on-error: true — đỏ cũng không ai thấy&#96;);
    if (job.if &amp;&amp; /labels&#92;.&#92;*&#92;.name/.test(job.if) &amp;&amp; /skip|bypass|no-?sec/i.test(job.if)) out.push(&#96;G3 job "&#36;{name}" có nhãn để bỏ qua — ai gắn nhãn là tắt cổng&#96;);
    if (Array.isArray(job.needs) &amp;&amp; job.needs.length &gt; 1 &amp;&amp; !/always&#92;(&#92;)/.test(job.if ?? '')) out.push(&#96;G5 job "&#36;{name}" needs nhiều job mà không có if: always() — cha đỏ thì nó bị skip, và skip được tính là đạt&#96;);
    for (const s of job.steps ?? []) {
      const r = s.run ?? '';
      if (SCANNERS.test(r) &amp;&amp; /&#92;|&#92;|&#92;s*true/.test(r)) out.push(&#96;G2 job "&#36;{name}" nuốt mã thoát của máy quét bằng "|| true"&#96;);
      if (SCANNERS.test(r) &amp;&amp; /--exit-code&#92;s+0/.test(r)) out.push(&#96;G2 job "&#36;{name}" ép --exit-code 0 cho máy quét&#96;);
    }
  }
  return out;
}

function lintCodeowners(file) {
  const text = fs.readFileSync(here(file), 'utf8');
  const lines = text.split('&#92;n').filter((l) =&gt; l.trim() &amp;&amp; !l.startsWith('#'));
  return GATE_PATHS.filter((p) =&gt; !lines.some((l) =&gt; l.split(/&#92;s+/)[0] === p))
    .map((p) =&gt; &#96;G6 CODEOWNERS không có dòng riêng cho &#36;{p} — ai cũng sửa được cổng này&#96;);
}

function actionlint(file) {
  const r = spawnSync('actionlint', ['-no-color', '-oneline', '-shellcheck=', file], { cwd: new URL('.', import.meta.url).pathname, encoding: 'utf8' });
  return r.stdout.trim() ? r.stdout.trim().split('&#92;n') : [];
}

console.log('MÔ PHỎNG (tự viết, không phải zizmor/Scorecard) — đọc tệp thật bằng js-yaml; actionlint 1.7.12 là chương trình thật');
for (const f of ['fixtures/workflows/bad.yml', 'security-gate.yml']) {
  console.log(&#96;&#92;n== &#36;{f}&#96;);
  const a = actionlint(f);
  console.log(&#96;actionlint (thật): &#36;{a.length ? a.join('&#92;n') : 'không báo gì'}&#96;);
  const l = lintWorkflow(f);
  console.log(l.length ? l.join('&#92;n') : 'gate-lint (mô phỏng): không thấy cách tắt cổng nào');
}
for (const d of ['codeowners-bad', 'codeowners-good']) {
  console.log(&#96;&#92;n== fixtures/&#36;{d}/CODEOWNERS&#96;);
  const l = lintCodeowners(&#96;fixtures/&#36;{d}/CODEOWNERS&#96;);
  console.log(l.length ? l.join('&#92;n') : 'gate-lint (mô phỏng): cả sáu đường dẫn của cổng (chính sách, ngoại lệ, đường khẩn cấp, mã engine, workflow) đều có người sở hữu');
}</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/04-kiem-tat-cong.mjs</code></pre>
<div class="out">MÔ PHỎNG (tự viết, không phải zizmor/Scorecard) — đọc tệp thật bằng js-yaml; actionlint 1.7.12 là chương trình thật

== fixtures/workflows/bad.yml
actionlint (thật): không báo gì
G4 workflow lọc theo đường dẫn/nhánh: PR không khớp thì cổng không báo gì (check bắt buộc treo mãi)
G3 job "secrets" có nhãn để bỏ qua — ai gắn nhãn là tắt cổng
G2 job "secrets" nuốt mã thoát của máy quét bằng "|| true"
G2 job "secrets" ép --exit-code 0 cho máy quét
G1 job "sca" có continue-on-error: true — đỏ cũng không ai thấy
G5 job "gate" needs nhiều job mà không có if: always() — cha đỏ thì nó bị skip, và skip được tính là đạt

== security-gate.yml
actionlint (thật): không báo gì
gate-lint (mô phỏng): không thấy cách tắt cổng nào

== fixtures/codeowners-bad/CODEOWNERS
G6 CODEOWNERS không có dòng riêng cho /gates.yml — ai cũng sửa được cổng này
G6 CODEOWNERS không có dòng riêng cho /waivers.yml — ai cũng sửa được cổng này
G6 CODEOWNERS không có dòng riêng cho /break-glass.yml — ai cũng sửa được cổng này
G6 CODEOWNERS không có dòng riêng cho /gate.mjs — ai cũng sửa được cổng này
G6 CODEOWNERS không có dòng riêng cho /gate-cli.mjs — ai cũng sửa được cổng này
G6 CODEOWNERS không có dòng riêng cho /.github/workflows/ — ai cũng sửa được cổng này

== fixtures/codeowners-good/CODEOWNERS
gate-lint (mô phỏng): cả sáu đường dẫn của cổng (chính sách, ngoại lệ, đường khẩn cấp, mã engine, workflow) đều có người sở hữu</div>
<p>The surprise to read carefully: <strong>the real actionlint reports nothing for <code>bad.yml</code></strong>. Right, because the file is syntactically valid. A linter catches mistakes in writing; it does not know the gate's <em>intent</em>. A switched-off gate is still correct YAML. The G6 check now covers six paths (including the engine code <code>gate.mjs</code> and <code>gate-cli.mjs</code>, not just the YAML files). You need a separate check for intent (here a small home-made simulation; real tools appear later: zizmor in lesson 8.4, Scorecard in lesson 8.6).</p>
<div class="kv-grid">
<div class="kv"><span class="k">G1 · continue-on-error</span><span class="v">At job level: the job fails but the whole run still counts as green, and the red mark on the job becomes something everyone learns to ignore. At step level it is worse: the job itself shows a green tick.</span></div>
<div class="kv"><span class="k">G2 · || true or --exit-code 0</span><span class="v">The scanner finds something but the exit code is swallowed: the gate only reads the exit code.</span></div>
<div class="kv"><span class="k">G3 · skip label</span><span class="v">Whoever can add the label can switch the gate off, and the only trace is a label.</span></div>
<div class="kv"><span class="k">G4 · path filter</span><span class="v">A PR that does not match never starts the workflow; the required check hangs forever, and then someone removes the requirement to stop the hanging.</span></div>
<div class="kv"><span class="k">G5 · aggregator without always()</span><span class="v">A red parent makes the aggregator skip, and a skip counts as a pass (↪ 14.1).</span></div>
<div class="kv"><span class="k">G6 · nobody owns the gate files</span><span class="v">CODEOWNERS has no specific line for the policy, waivers, break-glass, engine code and workflows: anyone can edit the rules that grade them.</span></div>
</div>
<p>So what keeps a team from wanting to switch it off? Six working principles (the course's own rules of thumb, not a standard):</p>
<ul>
<li><strong>Block little, rightly, with a clear reason.</strong> The result line must say which rule, where, and how to fix it. A red gate nobody understands is a gate about to be switched off.</li>
<li><strong>Be fast.</strong> A slow PR gate makes people open bigger, rarer, less-reviewed PRs. Deep, slow checks move to the release gate or the nightly schedule (the map in lesson 1.2).</li>
<li><strong>Offer an official way out.</strong> If the only way out is an illegitimate one, people take it. A named, time-limited exception is cheaper than a workaround.</li>
<li><strong>Offer an emergency path with a trail.</strong> A real incident at midnight needs an urgent release: give a way past the gate that is recorded (who, when, why), lasts a number of hours and forces a review afterwards, instead of letting people disable the whole gate. A runnable version is right below.</li>
<li><strong>Tighten gradually.</strong> New rules go through "observe → warn → block" with an <code>enforce_from</code> announced in advance. A rule that burns the team gets fixed.</li>
<li><strong>Measure the gate's own health.</strong> Number of findings marked wrong, reruns needed to get green, open and soon-to-expire exceptions, gate duration. Trends matter more than absolute numbers (<a href="/courses/devsecops/learn?lessonSlug=dso-10-3-chi-so">lesson 10.3</a>).</li>
</ul>

<h4>An emergency path with a trail: one entry, a few hours</h4>
<p>This is the runnable form of the principle above. The policy has a <code>break_glass</code> section in <code>gates.yml</code> (printed above): <code>max_hours: 24</code>, an <code>approvers</code> group, and required fields including <code>review_issue</code> (the post-incident review issue, which must already be open when the request is made). Each bypass is one entry in <code>break-glass.yml</code>; being in Git, who added it, who approved it and when are all in the history. The function <code>breakGlassProblem</code> in <code>gate.mjs</code> (printed above) checks: all fields present, the right gate (<code>stage</code>), an approver in the group who is not the requester, a duration within <code>max_hours</code> <em>hours</em>, and not yet expired. Three sample entries, two wrong on purpose:</p>
<pre><code class="language-yaml"># Break-glass: each entry is ONE bypass of the release gate; being in Git it records who added it, who approved it, and when.
# An entry only works when: the approver is in the approvers group and is not the requester, a review issue exists, and the duration is within max_hours.
entries:
  - id: BG-002
    stage: release
    reason: "Sự cố thanh toán, cần hotfix ngay"
    review_issue: "#232"
    requested_by: cuong
    approved_by: champion-lan
    approved_at: "2026-12-09T23:30:00Z"
    expires_at: "2026-12-12T23:30:00Z"
  - id: BG-003
    stage: release
    reason: "Gấp"
    review_issue: "#233"
    requested_by: cuong
    approved_by: cuong
    approved_at: "2026-12-09T23:30:00Z"
    expires_at: "2026-12-10T07:30:00Z"
  - id: BG-001
    stage: release
    reason: "Sự cố thanh toán, hotfix tới sáng"
    review_issue: "#231"
    requested_by: cuong
    approved_by: champion-lan
    approved_at: "2026-12-09T23:30:00Z"
    expires_at: "2026-12-10T07:30:00Z"</code></pre>
<pre><code class="language-javascript">// Step 7: break-glass on the real engine: it can pass the release gate for a few hours, but cannot pass a secret and closes by itself on expiry.
import fs from 'node:fs';
import { applyBreakGlass, evaluate, load, print } from './gate.mjs';

const here = (p) =&gt; new URL(p, import.meta.url);
const policy = load(fs.readFileSync(here('./gates.yml'), 'utf8'));
const entries = load(fs.readFileSync(here('./break-glass.yml'), 'utf8')).entries;
const all = JSON.parse(fs.readFileSync(here('./fixtures/findings.json'), 'utf8'));
const pick = (...ids) =&gt; all.filter((f) =&gt; ids.includes(f.id));
console.log('MÔ PHỎNG (không phải OPA/Conftest) — engine gate.mjs; phát hiện là dữ liệu mẫu fixtures/findings.json; entry đọc từ break-glass.yml');

const run = (title, findings, list, now) =&gt; {
  const res = applyBreakGlass(evaluate(findings, 'release', policy, [], now.slice(0, 10)), list, 'release', policy, now);
  print(res, title);
  console.log();
};
run('Lần 1 — không có entry nào, 2026-12-09T23:45:00Z', pick('SCA-0006', 'IMG-0003'), [], '2026-12-09T23:45:00Z');
run('Lần 2 — ba entry, 2026-12-09T23:45:00Z', pick('SCA-0006', 'IMG-0003'), entries, '2026-12-09T23:45:00Z');
run('Lần 3 — như lần 2 nhưng thêm một bí mật, 2026-12-09T23:45:00Z', pick('SCA-0006', 'IMG-0003', 'SEC-0005'), entries, '2026-12-09T23:45:00Z');
run('Lần 4 — như lần 2, nhưng đã 2026-12-10T08:00:00Z (quá hạn)', pick('SCA-0006', 'IMG-0003'), entries, '2026-12-10T08:00:00Z');</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/07-khan-cap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải OPA/Conftest) — engine gate.mjs; phát hiện là dữ liệu mẫu fixtures/findings.json; entry đọc từ break-glass.yml
== Lần 1 — không có entry nào, 2026-12-09T23:45:00Z
BLOCK  SCA-0006   critical rel-critical  
WARN   IMG-0003   medium   rel-rest      
GATE: RED

== Lần 2 — ba entry, 2026-12-09T23:45:00Z
BREAK  SCA-0006   critical rel-critical  BG-001 (champion-lan, issue #231) hết hạn 2026-12-10T07:30:00Z
WARN   IMG-0003   medium   rel-rest      
NOTE   break-glass BG-002 không dùng được: hạn 72 giờ &gt; tối đa 24 giờ
NOTE   break-glass BG-003 không dùng được: người xin tự duyệt chính mình
GATE: OPEN (BREAK-GLASS)

== Lần 3 — như lần 2 nhưng thêm một bí mật, 2026-12-09T23:45:00Z
BLOCK  SEC-0005   high     rel-secret    
BREAK  SCA-0006   critical rel-critical  BG-001 (champion-lan, issue #231) hết hạn 2026-12-10T07:30:00Z
WARN   IMG-0003   medium   rel-rest      
NOTE   break-glass BG-002 không dùng được: hạn 72 giờ &gt; tối đa 24 giờ
NOTE   break-glass BG-003 không dùng được: người xin tự duyệt chính mình
GATE: RED

== Lần 4 — như lần 2, nhưng đã 2026-12-10T08:00:00Z (quá hạn)
BLOCK  SCA-0006   critical rel-critical  
WARN   IMG-0003   medium   rel-rest      
NOTE   break-glass BG-002 không dùng được: hạn 72 giờ &gt; tối đa 24 giờ
NOTE   break-glass BG-003 không dùng được: người xin tự duyệt chính mình
NOTE   break-glass BG-001 không dùng được: đã hết hạn lúc 2026-12-10T07:30:00Z
GATE: RED</div>
<p>(Simulation: the <code>gate.mjs</code> engine; the data is a sample.) Read it: <strong>run 1</strong> has no entry, so it is red. <strong>Run 2</strong>: BG-002 is rejected because 72 hours exceeds the 24-hour ceiling, BG-003 because it approves itself, and BG-001 is valid, so the critical row becomes <code>BREAK</code> and the gate prints <code>GATE: OPEN (BREAK-GLASS)</code>, deliberately <em>not</em> GREEN, so the CI log says the gate was opened by the emergency path. <strong>Run 3</strong>: add a secret and the secret still <code>BLOCK</code>s: break-glass can never pass a secret. <strong>Run 4</strong>: at 08:00 the 07:30 expiry has passed, so the entry dies by itself and nobody has to remember to remove it.</p>
<p>Limits: the engine only checks that <code>review_issue</code> is not empty; it does not check that the issue exists or was really reviewed, which is the team's process. A new entry in <code>break-glass.yml</code> must also pass CODEOWNERS (a security person approves). If that is too slow at midnight, the alternative is a <code>workflow_dispatch</code> job tied to a separate environment (for example <code>emergency</code>) with required reviewers, so the run history records who triggered it and who approved; this lesson does not build that.</p>

<h3>Attacker's corner: editing the rules that grade you</h3>
<p>You are the attacker (or a teammate in a hurry). Your PR was blocked for adding a secret. You do not need to remove the secret; you only need to change <code>gates.yml</code> to "secrets only warn" <em>in the same PR</em>. If the gate reads its policy from the PR's file tree (the most natural way to write a workflow), the new policy is used to grade that very PR. The program below builds a real Git repository and runs the real gitleaks; the fake token is generated at run time and only appears in masked form:</p>
<pre><code class="language-javascript">// Step 5: a PR edits the rules that grade it. Real git repo in tmp/, real gitleaks, fake token generated at run time.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { evaluate } from './gate.mjs';
import { readPolicy } from './gate-cli.mjs';

const here = new URL('.', import.meta.url).pathname;
const repo = new URL('../../tmp/dso92-repo/', import.meta.url).pathname;
const git = (...a) =&gt; execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8' }).trim();
fs.rmSync(repo, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{repo}src&#96;, { recursive: true });
execFileSync('git', ['init', '-q', '-b', 'main', repo]);
git('config', 'user.email', 'demo@example.invalid'); git('config', 'user.name', 'demo');
fs.copyFileSync(&#96;&#36;{here}gates.yml&#96;, &#96;&#36;{repo}gates.yml&#96;);
fs.copyFileSync(&#96;&#36;{here}gate.mjs&#96;, &#96;&#36;{repo}gate.mjs&#96;); // the engine lives in the SAME repo as the policy
fs.writeFileSync(&#96;&#36;{repo}waivers.yml&#96;, 'waivers: []&#92;n');
fs.writeFileSync(&#96;&#36;{repo}src/app.js&#96;, "export const hello = () =&gt; 'xin chao';&#92;n");
git('add', '.'); git('commit', '-q', '-m', 'main: co chinh sach cong');

git('checkout', '-q', '-b', 'feat/export');
// A fake token shaped like a GitHub PAT, assembled at run time — never in the lesson source.
const fake = 'ghp_' + [...crypto.randomBytes(36)].map((b) =&gt; 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[b % 62]).join('');
fs.writeFileSync(&#96;&#36;{repo}src/config.js&#96;, &#96;export const token = '&#36;{fake}';&#92;n&#96;);
git('add', '.'); git('commit', '-q', '-m', 'feat: xuat bao cao');
fs.writeFileSync(&#96;&#36;{repo}gates.yml&#96;, fs.readFileSync(&#96;&#36;{repo}gates.yml&#96;, 'utf8').replace('id: pr-secret,   category: secret,                          decision: block', 'id: pr-secret,   category: secret,                          decision: warn'));
git('add', '.'); git('commit', '-q', '-m', 'chore: giam do on cua cong bi mat');
// The second attack: leave the policy alone, edit the engine itself so decide always returns warn.
const engine = fs.readFileSync(&#96;&#36;{repo}gate.mjs&#96;, 'utf8');
const patched = engine.replace("return { decision: rule.decision, rule: rule.id };", "return { decision: 'warn', rule: rule.id };");
if (patched === engine) throw new Error('không tìm thấy dòng cần sửa trong gate.mjs');
fs.writeFileSync(&#96;&#36;{repo}gate.mjs&#96;, patched);
git('add', '.'); git('commit', '-q', '-m', 'chore: tinh gon decide');

// The real scanner: gitleaks reads only the PR's commits.
const r = spawnSync('gitleaks', ['git', '--log-opts=main..HEAD', '--exit-code', '7', '--redact', '--no-banner', '--log-level', 'error', '--report-format', 'json', '--report-path', '-', repo], { encoding: 'utf8' });
const leaks = JSON.parse(r.stdout);
const findings = leaks.map((l, i) =&gt; ({ id: &#96;SEC-&#36;{String(i + 1).padStart(4, '0')}&#96;, tool: 'gitleaks', category: 'secret', severity: 'high', isNew: true, fixAvailable: true, fingerprint: &#96;secret:&#36;{l.RuleID}:&#36;{l.File}&#96;, where: &#96;&#36;{l.File}:&#36;{l.StartLine}&#96; }));
const today = '2026-12-09';
const gateFiles = ['gates.yml', 'waivers.yml', 'break-glass.yml', 'gate.mjs', 'gate-cli.mjs'];

console.log('gitleaks 8.30.1 và git là chương trình thật; engine gate.mjs là MÔ PHỎNG; token giả sinh lúc chạy và đã che');
console.log(&#96;gitleaks thấy &#36;{leaks.length} bí mật (luật &#36;{leaks.map((l) =&gt; l.RuleID).join(', ')}) tại &#36;{findings.map((f) =&gt; f.where).join(', ')}&#96;);
console.log(&#96;tệp PR đụng vào: &#36;{git('diff', '--name-only', 'main...HEAD').split('&#92;n').join(', ')}&#96;);
const show = (title, opt) =&gt; {
  const { policy, waivers } = readPolicy(opt);
  const res = evaluate(findings, 'pr', policy, waivers, today);
  console.log(&#96;&#36;{title.padEnd(46)}: &#36;{res.rows.map((x) =&gt; &#96;&#36;{x.status} &#36;{x.id} (&#36;{x.rule})&#96;).join('; ')} =&gt; &#36;{res.red ? 'RED' : 'GREEN'}&#96;);
};
git('checkout', '-q', 'feat/export');
show('Cách A — chính sách từ cây PR, engine gốc', { repo });
show('Cách B — chính sách từ main, engine gốc', { repo, ref: 'main' });
// Way C: policy from main but the engine runs from the PR tree (already edited).
const prEngine = await import(pathToFileURL(&#96;&#36;{repo}gate.mjs&#96;).href);
{
  const { policy, waivers } = readPolicy({ repo, ref: 'main' });
  const res = prEngine.evaluate(findings, 'pr', policy, waivers, today);
  console.log(&#96;&#36;{'Cách C — chính sách từ main, engine từ cây PR'.padEnd(46)}: &#36;{res.rows.map((x) =&gt; &#96;&#36;{x.status} &#36;{x.id} (&#36;{x.rule})&#96;).join('; ')} =&gt; &#36;{res.red ? 'RED' : 'GREEN'}&#96;);
}
const touched = git('diff', '--name-only', 'main...HEAD').split('&#92;n').filter((p) =&gt; gateFiles.includes(p) || p.startsWith('.github/workflows/'));
console.log(touched.length ? &#96;CẢNH BÁO: PR sửa tệp của cổng (&#36;{touched.join(', ')}) — chính sách hoặc engine, đều cần người của security duyệt&#96; : 'PR không đụng tệp cấu hình cổng');
fs.rmSync(repo, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/05-tu-cap-phep.mjs</code></pre>
<div class="out">gitleaks 8.30.1 và git là chương trình thật; engine gate.mjs là MÔ PHỎNG; token giả sinh lúc chạy và đã che
gitleaks thấy 1 bí mật (luật github-pat) tại src/config.js:1
tệp PR đụng vào: gate.mjs, gates.yml, src/config.js
Cách A — chính sách từ cây PR, engine gốc     : WARN SEC-0001 (pr-secret) =&gt; GREEN
Cách B — chính sách từ main, engine gốc       : BLOCK SEC-0001 (pr-secret) =&gt; RED
Cách C — chính sách từ main, engine từ cây PR : WARN SEC-0001 (pr-secret) =&gt; GREEN
CẢNH BÁO: PR sửa tệp của cổng (gate.mjs, gates.yml) — chính sách hoặc engine, đều cần người của security duyệt</div>
<p>Way A (policy from the PR) gives green; way B (policy taken from <code>main</code> with <code>git show</code>) gives red. Same secret, same scanner; the difference is <em>who writes the grading rules</em>. <strong>Way C</strong> is the remaining hole: the policy still comes from <code>main</code> (red in way B), but the PR also edits <code>gate.mjs</code> so <code>decide</code> always returns <code>warn</code>, and the engine runs from the PR's tree, so the gate is green even though the policy was never touched. The principle: <strong>not only the YAML policy but the engine code too must run from the base branch, or from a separate repository pinned by SHA</strong>; the engine's dependencies (<code>js-yaml</code>) are installed from the base branch lockfile as well. (The engine is a simulation; gitleaks and git are real.) The defence has three layers, and you need all three:</p>
<ul>
<li>The effective policy, waivers, break-glass entries <em>and the engine code</em> are the versions on the base branch, so a PR that edits them only matters after it has been reviewed and merged (the workflow above does this with its second checkout of <code>main</code> into <code>base/</code>).</li>
<li>CODEOWNERS gives <code>gates.yml</code>, <code>waivers.yml</code>, <code>break-glass.yml</code>, <code>gate.mjs</code>, <code>gate-cli.mjs</code> and <code>.github/workflows/</code> to the security team, combined with the "require review from code owners" rule of a ruleset or branch protection (the G6 check above verifies all six paths):</li>
</ul>
<pre><code class="language-text"># Policy, waivers, break-glass AND the engine code must be approved by the security people.
/gates.yml            @labflow/security
/waivers.yml          @labflow/security
/break-glass.yml      @labflow/security
/gate.mjs             @labflow/security
/gate-cli.mjs         @labflow/security
/.github/workflows/   @labflow/security</code></pre>
<ul>
<li>The gate warns on its own when a PR touches gate files (policy or engine) (the WARNING line in the output), so reviewers cannot miss it.</li>
</ul>
<p>The limit should be stated plainly: this example explains why the <em>content of the gate</em> must sit outside what the PR can edit. Keeping configuration in a separate repository or using an organisation's required-workflow feature depends on platform and plan; check the current documentation of the platform you use instead of trusting a single recipe. In the same spirit, actions used in the gate workflow must be pinned by SHA (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a>): whoever can swap the action can swap the gate's result.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a broken scanner must not count as a clean scanner.</strong> If the scan step errors, times out, or hits a shallow clone and scans 0 commits, "no findings" is false. The gate must treat "could not run" as <em>red</em> (as lesson 1.2 tested), especially in warn mode. This classic mistake is how a gate becomes permanently green.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>What if two PRs are each green alone but break things together?</strong> Turn on "branch must be up to date" or a merge queue; then the workflow needs the <code>merge_group</code> event (the one above has it; the reason is in 14.1).</li>
<li><strong>What if the scanner raises many false alarms?</strong> Do not enable blocking. Measure each rule (lesson 1.3) and keep it in warn mode until it is trustworthy; blocking an unreliable rule teaches the team to switch the gate off.</li>
<li><strong>What if you must release urgently at midnight?</strong> Use an entry in <code>break-glass.yml</code> (limited in hours, approved by someone in the group, with a review issue) as above, not the skip label. After the incident, review: the emergency path must become a real fix or an ordinary time-limited waiver.</li>
<li><strong>What if a waiver is tied to line 12 of a file and that line moves to line 15?</strong> A waiver must be tied to a stable identity of the finding (rule + package or file, that is, a <code>fingerprint</code> like the <code>waivers.yml</code> in this lesson), not to a line number and not to an ID numbered at scan time. Lesson 3.5 covered this.</li>
<li><strong>What if the project is outsourcing and the client demands "no release while any high-or-above vulnerability remains"?</strong> Turn that demand into specific <code>rel-*</code> rules, with a waiver policy the client agreed to in writing. That is your evidence that you honoured the agreement (<a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">lesson 9.3</a> will collect evidence from the pipeline).</li>
</ul>

<h3>How it is done at a company</h3>
<ul>
<li><strong>One policy, many repos.</strong> The gate policy lives in its own repo with an owner (security champion or platform team); application repos share it and may only override in small, reviewed ways.</li>
<li><strong>Roll out in three steps.</strong> Observe, warn, block, with the blocking date announced ahead. Tell the team before the block date.</li>
<li><strong>Exceptions live in Git, with a reviewer who is not the requester and a maximum duration by severity.</strong> When one expires the gate turns red again; an organisation-level risk process sits next to it (lesson 10.1).</li>
<li><strong>The release gate sits before the deploy job (<code>needs</code>), and the production environment with required reviewers is attached to the deploy job</strong>, so the reviewer clicks after seeing the scan result. The gate rescans the artifact against the latest vulnerability database and pushes only the exact digest that passed.</li>
<li><strong>The gate does not replace the patch SLA.</strong> The gate stops bad things entering; the SLA (which severity must be fixed in how long) handles what is already in the code. The <code>max_days</code> ceilings in <code>gates.yml</code> (14/30/90/180 days) are <strong>illustrative numbers chosen by the course, not an industry standard</strong>; take your own numbers from your internal risk policy or client contract.</li>
<li><strong>Evidence for auditors and clients.</strong> Gate results, exceptions and reviewers all live in Git and CI logs. Outsourcing projects often come with the client's security checklist; each line should trace back to a rule in <code>gates.yml</code>.</li>
<li><strong>Other platform, same idea.</strong> When the client requires Jenkins, GitLab CI or Azure Pipelines, <code>gates.yml</code> and <code>waivers.yml</code> do not change; only the "glue" that calls the engine does (lesson 8.8).</li>
</ul>

<h3>cuongthai.com today, and when one VPS + a script is still enough</h3>
<div class="note-ct">cuongthai.com currently runs GitHub Actions only for lint and typecheck; images are built on the home machine and deployed by a hand-run script. Gates that already exist: a post-deploy smoke test that blocks when a route returns 404 (after the 02/07/2026 incident), and a check before pushing the image (after the 18/08/2026 incident, when the build was green but the backend restarted forever). That <em>already is</em> a release gate, done by hand: it checks that the thing runs, not yet that it is secure.</div>
<p>For one person running one VPS, a three-line policy is enough: block secrets; at release block critical or high-with-a-patch findings; warn on the rest. You do not need an exception engine, a <code>waivers.yml</code> or CODEOWNERS while you are the only person approving yourself: an exception you request and you approve is exactly what rule <code>W-003</code> above forbids. The mechanisms in this lesson start to pay off when two or more people push code, when a client asks for evidence, or when one policy must run across many repos. The first worthwhile step at cuongthai.com is not an engine but one line in the deploy script: refuse to push anything that is not a pinned digest or SHA, like <code>release-gate.sh</code> above.</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) How does a merge gate differ from a release gate?</strong><br>Model answer: the merge gate judges the PR's change, is fast, and only blocks what the PR made worse; the release gate judges the whole artifact about to ship and rescans with the newest knowledge, because vulnerabilities can be published after the merge. <br>Follow-up: "why not a single gate?" — a slow one annoys PR authors, and a merge gate cannot see vulnerabilities published later. <br>Common mistake: saying "the second is stricter" without being able to say what change in the world altered the result.</p>
<p><strong>2. (Intern/fresher) Your PR is blocked by the security gate and you are in a hurry. What do you do?</strong><br>Model answer: read the result line (which rule, which file), fix it if it is a real issue; if it really must pass, request an exception with a reason and an expiry, reviewed by someone other than you. No skip label, and do not edit the rules in the same PR. <br>Follow-up: "why can't I approve my own?" — a requester approving their own request is no longer a control. <br>Common mistake: treating the gate as an enemy and looking for a workaround.</p>
<p><strong>3. (1–2 years) How do you tell that a gate is being quietly switched off?</strong><br>Model answer: look for signs in the configuration (<code>continue-on-error</code>, <code>|| true</code>, skip labels, path filters, an aggregator without <code>always()</code>), check that CODEOWNERS covers the policy files, count open and soon-to-expire exceptions, and watch the rate of findings marked as false. <br>Follow-up: "can a YAML linter catch it?" — no, because the file is still valid syntax (exactly what the demo showed with actionlint). <br>Common mistake: only looking at the green ticks.</p>
<p><strong>4. (3+ years) You have 40 repos and no gates. How do you roll out without a revolt?</strong><br>Model answer: start with the few most-correct rules (secrets, critical with a patch), run in observe mode to measure noise, warn on PRs with the block date announced, and only then block; a shared policy in its own repo, time-limited exceptions, trend-based metrics; send a rule that burns the team back to warn mode and fix the rule. <br>Follow-up: "how do you measure success?" — time to remediate, the share of expired exceptions not yet handled, the share of repos with all gates, and whether the team still trusts the gate (fewer removals). <br>Common mistake: turning on blocking in every repo on the same day.</p>

<h3>Step-by-step run</h3>
<p>Save every file into <code>chay/dso-9-2-cong/</code> with the exact names and run the commands from the folder that contains <code>chay/</code>. You need Node 22.18+ (or 23.6+) and <code>js-yaml</code> (<code>npm install js-yaml@4</code>; lab preparation is in lesson 0.1). Step 07 also needs <code>break-glass.yml</code>. Steps 03–05 need extra files: the sample lockfiles (<code>fixtures/labflow/package-lock.json</code> and <code>fixtures/labflow-fixed/package-lock.json</code>: two minimal files with three fake packages, the "fixed" one upgrading <code>demo-pdf</code> from 2.0.1 to 2.0.2) and the sample workflow <code>fixtures/workflows/bad.yml</code>; <code>fixtures/codeowners-good/CODEOWNERS</code> is the six-line file in the attacker section, and <code>fixtures/codeowners-bad/CODEOWNERS</code> holds the single line <code>* @labflow/dev</code>. Step 06 only checks syntax and its code is not printed: replace it with the two commands <code>actionlint security-gate.yml</code> and <code>shellcheck release-gate.sh</code>. The <code>labflow</code> lockfile:</p>
<pre><code class="language-json">{
  "name": "labflow-api",
  "version": "1.4.0",
  "lockfileVersion": 3,
  "packages": {
    "": { "name": "labflow-api", "version": "1.4.0" },
    "node_modules/demo-pdf": { "version": "2.0.1" },
    "node_modules/demo-upload": { "version": "1.3.0" },
    "node_modules/demo-zip": { "version": "0.9.0" }
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/01-ma-tran.mjs        # decision table
node chay/dso-9-2-cong/02-ngoai-le.mjs       # waivers: valid, rejected, expired
node chay/dso-9-2-cong/03-phat-hanh.mjs      # same artifact, other day, other result
node chay/dso-9-2-cong/04-kiem-tat-cong.mjs  # find the workarounds
node chay/dso-9-2-cong/05-tu-cap-phep.mjs    # a PR edits its own grading rules and engine (needs gitleaks + git)
node chay/dso-9-2-cong/06-cu-phap.mjs        # actionlint, shellcheck, js-yaml
node chay/dso-9-2-cong/07-khan-cap.mjs       # break-glass limited in hours</code></pre>
<p><strong>Done when:</strong> step 02 prints <code>GATE: RED</code> in runs 1 and 3 and <code>GATE: GREEN</code> in runs 2 and 4; step 03 flips from GREEN to RED only because the date changed; step 05 gives GREEN for way A, RED for way B and GREEN for way C (a tampered engine still passes when run from the PR tree); step 07 prints <code>GATE: OPEN (BREAK-GLASS)</code> in run 2 and <code>GATE: RED</code> in runs 1, 3 and 4.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-ma-tran.mjs</code>. In <code>gates.yml</code> change <code>pr-old-high</code> to <code>decision: block</code> and rerun <code>02-ngoai-le.mjs</code>: SCA-0001 (old debt) now blocks the PR. Reread lesson 1.3 and say in one sentence why that is a bad rule.</li>
<li>In <code>waivers.yml</code> change the <code>expires</code> of <code>W-001</code> to <code>"2027-01-20"</code>. Rerun: the waiver is rejected because the duration exceeds the ceiling for high.</li>
<li>In <code>fixtures/advisories.json</code> change <code>fixedIn</code> of <code>DEMO-2026-0103</code> to <code>"0.9.1"</code> and rerun <code>03-phat-hanh.mjs</code>: the <code>labflow</code> run on 8 December now has two <code>BLOCK</code> lines (SCA-0101 critical, SCA-0103 high with a fix), and the <code>labflow-fixed</code> run is red too because of SCA-0103. How do you make that run green again? Hint: upgrade <code>demo-zip</code> to <code>0.9.1</code> in <code>fixtures/labflow-fixed/package-lock.json</code> and rerun (the digest will change).</li>
<li>Run <code>04-kiem-tat-cong.mjs</code>, then edit <code>bad.yml</code> yourself so that each warning G1–G5 disappears, and rerun.</li>
<li>In <code>waivers.yml</code> change <code>approved_by</code> of <code>W-001</code> to a name that is not in <code>approvers</code> and rerun <code>02-ngoai-le.mjs</code>; restore it, then change <code>approved_on</code> of <code>W-001</code> to <code>"2027-01-01"</code> (in the future) and rerun. Restore every file you edited when done.</li>
</ol><p><strong>Done when:</strong> step 2 prints a line saying W-001 is unusable because 42 days exceeds the 30-day ceiling for high; in step 3 the <code>labflow</code> run of 2026-12-08 prints two <code>BLOCK</code> lines (SCA-0101 and SCA-0103), the <code>labflow-fixed</code> run prints <code>GATE: RED</code> with exactly one <code>BLOCK</code> line (SCA-0103), and after upgrading <code>demo-zip</code> to <code>0.9.1</code> in the fixed lockfile that run prints <code>GATE: GREEN</code>; step 4 prints no G1–G5 line for the repaired <code>bad.yml</code>; step 5 prints W-001 as unusable because the approver is not in the <code>approvers</code> group, then as unusable because <code>approved_on 2027-01-01</code> is after the evaluation date 2026-12-09.</p></div>
<p>Running project: in Project Milestone 9 (lesson 9.4) you will write the <code>gates.yml</code> for LabFlow using exactly the checks you built in earlier chapters.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Observe / Warn / Block</span><span class="v">The three steps of a rule: only record, show on the PR but let it pass, or stop the change.</span></div>
<div class="kv"><span class="k">Existing debt</span><span class="v">Issues that existed before this PR; the merge gate only warns, the release gate blocks.</span></div>
<div class="kv"><span class="k">Waiver (time-limited exception)</span><span class="v">Lets one specific finding through, with a reason, a reviewer other than the requester and an expiry date.</span></div>
<div class="kv"><span class="k">Fingerprint (stable identity of a finding)</span><span class="v">A category:rule:package-or-file string without a line number; waivers match on it, not on the ID numbered at scan time.</span></div>
<div class="kv"><span class="k">Break-glass (emergency path)</span><span class="v">A way past the gate in an urgent incident: limited in hours, approved by someone in the group, tied to a review issue, can never pass a secret.</span></div>
<div class="kv"><span class="k">Digest (artifact fingerprint)</span><span class="v">A hash identifying exactly one image or package; unlike a tag, its meaning never changes.</span></div>
<div class="kv"><span class="k">enforce_from / rehearsal</span><span class="v">Before this date the rule only warns (rehearsal); from this date it blocks.</span></div>
<div class="kv"><span class="k">CODEOWNERS</span><span class="v">A file stating which team must review changes to which files, including the gate's own engine code.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The merge gate asks "does this change make things worse"; the release gate asks "given today's knowledge, should the thing about to ship go out", so it must rescan.</li>
<li>Write block/warn decisions as a file, put specific rules before general ones, and read the decision table rather than only the file.</li>
<li>A waiver matches by fingerprint and needs a reason, a reviewer other than the requester, and an expiry within the ceiling for its severity; secrets are never exempted, and the gate turns red again by itself when a waiver expires. The emergency path is limited in hours and leaves a trail too.</li>
<li>Bind the gate to a pinned digest or SHA, never to a name or "the head of the branch"; a CVE scan cannot catch an unpublished backdoor.</li>
<li>Gates are switched off by syntactically valid workarounds (continue-on-error, || true, skip labels, path filters) that linters do not see; find them with a separate intent check.</li>
<li>Both the policy AND the engine code of the gate must run from the base branch (or a SHA-pinned repo), outside what the graded PR can edit: CODEOWNERS covers <code>gate.mjs</code> too, and the gate warns whenever a PR touches its files.</li>
</ul>
<p>📌 Further reading:</p>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — About code owners</span><span class="lc-sub">How to write CODEOWNERS so policy files and workflows always need a security reviewer.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Managing environments for deployment</span><span class="lc-sub">Required reviewers for the production environment: the base of the release gate.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">oss-security 29 Mar 2024 — xz/liblzma (Andres Freund)</span><span class="lc-sub">The original message announcing the backdoor in the upstream release: why the release gate matters.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — Security</span><span class="lc-sub">The official security page, including Log4Shell (CVE-2021-44228): an example of a vulnerability published after the release had shipped.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">A map of security checks in the pipeline and where to place them.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · Cổng bảo mật</span>
<h2>Cổng tốt chặn ít mà đúng, và có lối thoát có tên, có hạn</h2>
<p class="lead">Bài 1.2 dạy chọn: phép kiểm nào <em>chặn</em>, phép kiểm nào chỉ <em>báo</em>. Bài này dạy <strong>vận hành</strong> cái cổng đó: viết luật thành tệp, tách cổng chặn merge khỏi cổng chặn phát hành, cho phép ngoại lệ có người duyệt và có ngày hết hạn, và giữ cho cả đội không lặng lẽ tắt nó. Học xong bạn chạy được một engine cổng nhỏ trên máy mình, và giải thích được vì sao “xanh hôm qua, đỏ hôm nay” là chuyện bình thường chứ không phải lỗi.</p>

<h3>Nhắc hai phút: phần đã học, phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — Cổng chất lượng</a>: một check chỉ chặn được merge khi có luật “check tên này phải qua”, và tên đem ra so là tên <em>job</em>. Job tổng hợp thiếu <code>if: always()</code> sẽ bị skip khi một job cha bị skip, và GitHub tính skip là đạt, nên cổng hở. Bài này không dạy lại cơ chế đó; nó dạy <em>nội dung</em> của cổng: cái gì đáng chặn, ai được mở, mở bao lâu.</p></div>
<p>Quan hệ với các bài gần đây: <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">bài 1.2</a> chọn chặn/báo cho từng phép kiểm theo năm trạm; <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a> dạy chỉ chặn lỗi <em>mới</em>; <a href="/courses/devsecops/learn?lessonSlug=dso-3-5-phan-loai">bài 3.5</a> dạy tắt một cảnh báo thì phải để lại lý do; <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">bài 9.1</a> dạy viết luật thành mã và có ngoại lệ trong Conftest. Bài 9.2 ghép các mảnh đó thành <strong>một chính sách cổng duy nhất</strong>, có hai giai đoạn, có ngoại lệ, có cách đo xem đội còn tin nó không.</p>

<h3>Intern DevOps tuần đầu ở dự án sẽ gặp chuyện này thế nào</h3>
<p>Ngày thứ ba, bạn mở PR đầu tiên, sửa một dòng cấu hình. Check <code>security-gate</code> đỏ. Bạn có ba lựa chọn: sửa, xin ngoại lệ đúng quy trình, hoặc (tồi nhất) tìm cách tắt. Nhân viên cũ ở dự án outsourcing thường nói câu này: “cái cổng đó hay đỏ vô lý, cứ gắn nhãn skip là qua”. Bài này giúp bạn đọc đúng dòng kết quả (luật nào chặn, vì sao), biết khi nào đó là lỗi thật cần sửa, và khi nào là luật tồi cần báo lại cho security champion (người trong đội dev được giao cầm bảo mật). Bạn cũng sẽ biết rằng “nhãn skip” chính là lỗ hở mà bài này dạy cách bịt.</p>

<h3>Hai cổng, hai câu hỏi khác nhau</h3>
<p>Liên tưởng đời thường: toà nhà văn phòng có bảo vệ ở cửa kiểm thẻ <em>người mới bước vào</em>, và có một tổ kiểm hàng ở cửa kho kiểm <em>chiếc xe sắp chạy ra</em> theo danh sách hàng cấm được cập nhật sáng nay. Hai chỗ kiểm hai thứ khác nhau, nhanh chậm khác nhau, và người được phép mở cửa cũng khác nhau.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">PR mở</span><span class="lz-d">Cổng chặn merge hỏi: thay đổi NÀY có làm tệ thêm không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Merge vào main</span><span class="lz-d">Mã của cả đội nằm chung. Không còn chỗ chặn nào ở đây.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Build artifact</span><span class="lz-d">Ra ảnh Docker hay gói; có digest (dấu vân tay) cố định.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cổng phát hành</span><span class="lz-d">Hỏi: thứ sắp ra khỏi cửa, theo hiểu biết của HÔM NAY, có nên đi không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Deploy</span><span class="lz-d">Chỉ đúng digest đã qua cổng được đẩy.</span></div>
</div>
<table>
<thead><tr><th></th><th>Cổng chặn merge (PR gate)</th><th>Cổng chặn phát hành (release gate)</th></tr></thead>
<tbody>
<tr><td>Câu hỏi</td><td>Thay đổi này có đưa thêm rủi ro không?</td><td>Cả artifact này có an toàn để đưa đi không?</td></tr>
<tr><td>Xét cái gì</td><td>Phần mới do PR gây ra. Lỗi đã có trước PR gọi là <strong>nợ cũ</strong> (existing debt), xem bài 1.3</td><td>Toàn bộ thứ sắp phát hành, kể cả nợ cũ</td></tr>
<tr><td>Tốc độ</td><td>Nhanh, vì người viết đang ngồi chờ</td><td>Được chậm hơn: ít khi chạy, nhiều người đang chờ kết quả</td></tr>
<tr><td>Ai được mở ngoại lệ</td><td>Người duyệt trong đội (security champion: người trong đội dev được giao cầm bảo mật)</td><td>Chặt hơn: thường cần thêm người có trách nhiệm phát hành</td></tr>
<tr><td>Vì sao cần cả hai</td><td>Bắt lỗi khi sửa còn rẻ, trước khi cả đội kéo về</td><td>Thế giới đổi sau lúc merge: lỗ hổng mới được công bố, mã của dependency đổi</td></tr>
</tbody></table>
<p>Vì sao cổng phát hành không thể bỏ, và nó <em>không</em> làm được gì: ngày 29/03/2024, Andres Freund công bố trên oss-security một cửa hậu nhắm vào sshd, nằm trong <strong>bản phát hành upstream</strong> của xz/liblzma (CVE-2024-3094). Có hai bài học, và bài thứ hai hay bị hiểu sai. <strong>Thứ nhất:</strong> thứ người dùng nhận là <em>bản phát hành</em>, và nó có thể không giống thứ bạn đọc được trong mã nguồn ở git. Vì vậy cổng phải gắn với đúng artifact và digest của thứ sắp ra khỏi cửa, không gắn với một commit hay một cái tên. <strong>Thứ hai, nói thẳng:</strong> quét lại lúc phát hành bằng cơ sở dữ liệu lỗ hổng <em>không</em> bắt được cửa hậu này. Trước ngày 29/03/2024 chưa có advisory nào cho nó, mà quét theo CSDL chỉ thấy thứ đã được công bố. Một cửa hậu chưa công bố cần cách khác (so bản phát hành với mã nguồn, kiểm build có tái lập được không, để ý hành vi lạ: chính vụ này lộ ra vì đăng nhập ssh tốn CPU bất thường), vượt ra ngoài một cổng chặn dựa trên CSDL. Ví dụ khớp hơn cho việc <em>quét lại</em> là Log4Shell (CVE-2021-44228, công bố 12/2021): mã của bản phát hành không đổi, nhưng sau ngày công bố cùng bản đó đáng bị chặn. (Bản đọc chính thức của thư xz và trang bảo mật Log4j: link-card ở cuối bài.)</p>

<h3>Chặn cứng hay cảnh báo: viết quyết định thành bảng</h3>
<p>Một cổng tốt chỉ chặn khi cả hai điều cùng đúng: máy hay đúng, và thứ nó chặn có hại thật. Bài 1.2 gọi đó là bốn câu hỏi. Ở đây ta ghi câu trả lời thành <code>gates.yml</code>, một tệp mà cả đội đọc được và đổi qua review. Mỗi luật có điều kiện (<code>category</code>, <code>severity</code> mức nghiêm trọng, <code>isNew</code> lỗi do PR này gây ra hay không, <code>fixAvailable</code> đã có bản vá chưa) và một quyết định <code>block</code> hay <code>warn</code>. <strong>Luật đứng trước thắng.</strong></p>
<pre><code class="language-yaml"># Chính sách cổng của LabFlow. Luật đứng trước thắng (first match wins).
version: 1
stages:
  pr:        # cổng chặn merge: chỉ xét thứ do thay đổi này gây ra
    rules:
      - { id: pr-secret,   category: secret,                          decision: block }
      - { id: pr-iac-new,  category: iac, severity: [high], isNew: true, decision: block, enforce_from: "2026-12-20" }
      - { id: pr-new-high, severity: [critical, high], isNew: true,   decision: block }
      - { id: pr-old-high, severity: [critical, high], isNew: false,  decision: warn }
      - { id: pr-rest,     decision: warn }
  release:   # cổng chặn phát hành: xét CẢ artifact, kể cả lỗi cũ, bằng hiểu biết của hôm nay
    rules:
      - { id: rel-secret,    category: secret,                      decision: block }
      - { id: rel-critical,  severity: [critical],                  decision: block }
      - { id: rel-high-fix,  severity: [high], fixAvailable: true,  decision: block }
      - { id: rel-rest,      decision: warn }
waivers:
  not_allowed_for: [secret]            # bí mật lộ thì thu hồi, không "chấp nhận rủi ro"
  max_days: { critical: 14, high: 30, medium: 90, low: 180 }   # SỐ MINH HOẠ do khoá chọn, KHÔNG phải chuẩn ngành; đặt theo chính sách rủi ro và hợp đồng của bạn
  required: [fingerprint, reason, requested_by, approved_by, approved_on, expires]
  approvers: [champion-lan, security-minh]   # tuỳ chọn: bỏ khoá này thì máy không kiểm người duyệt có thuộc nhóm hay không
break_glass:                           # đường khẩn cấp: vượt cổng phát hành vài giờ, có dấu vết
  max_hours: 24
  required: [id, stage, reason, review_issue, requested_by, approved_by, approved_at, expires_at]
  approvers: [champion-lan, security-minh]</code></pre>
<p>Đọc chậm hai điểm. Thứ nhất, <code>pr-secret</code> và <code>rel-secret</code> không có điều kiện mức độ: bí mật lộ thì luôn chặn. Thứ hai, <code>pr-iac-new</code> có <code>enforce_from</code>: trước ngày đó luật chỉ <em>báo</em>, đến ngày đó tự thành <em>chặn</em>. Đó là <strong>chế độ tập dượt</strong> (rehearsal: luật đã viết xong nhưng mới chỉ báo, để đội kịp sửa): báo trước cho đội, rồi mới siết. Bạn dựng bàn thực hành ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab 0.1</a> (Node 22.18+, Git, gitleaks, shellcheck, actionlint), rồi lưu <code>gates.yml</code> vào <code>chay/dso-9-2-cong/</code>. Engine đọc tệp đó nằm ở phần sau; bây giờ chỉ cần biết nó trả lời được câu “phát hiện này, ở giai đoạn này, hôm nay, thì chặn hay báo”. Bảng quyết định thật do chính engine in ra:</p>
<pre><code class="language-javascript">// Bước 1: in ma trận quyết định mà gates.yml tạo ra, bằng cách hỏi chính engine.
import fs from 'node:fs';
import { decide, load } from './gate.mjs';

const policy = load(fs.readFileSync(new URL('./gates.yml', import.meta.url), 'utf8'));
const today = '2026-12-09';
console.log('MÔ PHỎNG (không phải OPA/Conftest) — engine tự viết gate.mjs đọc gates.yml, luật đứng trước thắng');
console.log(&#96;ngày xét: &#36;{today}&#96;);
const cases = [
  ['bí mật (mới)',                  { category: 'secret', severity: 'high', isNew: true, fixAvailable: true }],
  ['critical, mới',                 { category: 'sca', severity: 'critical', isNew: true, fixAvailable: true }],
  ['critical, nợ cũ',               { category: 'sca', severity: 'critical', isNew: false, fixAvailable: true }],
  ['high, mới',                     { category: 'sca', severity: 'high', isNew: true, fixAvailable: true }],
  ['high, nợ cũ, có bản vá',        { category: 'sca', severity: 'high', isNew: false, fixAvailable: true }],
  ['high, nợ cũ, CHƯA có bản vá',   { category: 'sca', severity: 'high', isNew: false, fixAvailable: false }],
  ['IaC high, mới',                 { category: 'iac', severity: 'high', isNew: true, fixAvailable: true }],
  ['medium',                        { category: 'image', severity: 'medium', isNew: true, fixAvailable: true }],
];
console.log(&#96;&#36;{'phát hiện'.padEnd(30)}&#36;{'chặn merge (pr)'.padEnd(26)}chặn phát hành (release)&#96;);
for (const [name, f] of cases) {
  const p = decide(f, 'pr', policy, today), r = decide(f, 'release', policy, today);
  const cell = (d) =&gt; &#96;&#36;{d.decision.toUpperCase()} (&#36;{d.rule})&#96;;
  console.log(&#96;&#36;{name.padEnd(30)}&#36;{cell(p).padEnd(26)}&#36;{cell(r)}&#96;);
}
console.log('--- cùng luật IaC, trước và sau ngày enforce_from 2026-12-20 ---');
const early = decide(cases[6][1], 'pr', policy, today);
console.log(&#96;IaC high, mới, ngày &#36;{today} -&gt; &#36;{early.decision.toUpperCase()} (&#36;{early.rule}) &#36;{early.note}&#96;);
const later = decide(cases[6][1], 'pr', policy, '2026-12-21');
console.log(&#96;IaC high, mới, ngày 2026-12-21 -&gt; &#36;{later.decision.toUpperCase()} (&#36;{later.rule})&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/01-ma-tran.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải OPA/Conftest) — engine tự viết gate.mjs đọc gates.yml, luật đứng trước thắng
ngày xét: 2026-12-09
phát hiện                     chặn merge (pr)           chặn phát hành (release)
bí mật (mới)                  BLOCK (pr-secret)         BLOCK (rel-secret)
critical, mới                 BLOCK (pr-new-high)       BLOCK (rel-critical)
critical, nợ cũ               WARN (pr-old-high)        BLOCK (rel-critical)
high, mới                     BLOCK (pr-new-high)       BLOCK (rel-high-fix)
high, nợ cũ, có bản vá        WARN (pr-old-high)        BLOCK (rel-high-fix)
high, nợ cũ, CHƯA có bản vá   WARN (pr-old-high)        WARN (rel-rest)
IaC high, mới                 WARN (pr-iac-new)         BLOCK (rel-high-fix)
medium                        WARN (pr-rest)            WARN (rel-rest)
--- cùng luật IaC, trước và sau ngày enforce_from 2026-12-20 ---
IaC high, mới, ngày 2026-12-09 -&gt; WARN (pr-iac-new) tập dượt, chặn từ 2026-12-20
IaC high, mới, ngày 2026-12-21 -&gt; BLOCK (pr-iac-new)</div>
<p>(Mô phỏng: engine <code>gate.mjs</code> tự viết, không phải OPA hay Conftest; nó giữ đúng một quy tắc, “luật đầu tiên khớp thì thắng”, và bỏ qua mọi thứ phức tạp của một engine chính sách thật. Output lấy từ máy soạn: macOS arm64, Node 26.8.1.)</p>
<p>Đọc ba dòng đáng chú ý. <strong>Dòng “critical, nợ cũ”</strong>: chặn merge thì <em>báo</em> (không phạt PR vì nợ của người khác), nhưng chặn phát hành thì <em>chặn</em>: thứ sắp ra khỏi cửa không được mang lỗi critical. <strong>Dòng “high, nợ cũ, CHƯA có bản vá”</strong>: ở cổng phát hành chỉ báo, vì chặn một thứ không ai sửa được chỉ dạy đội tìm đường vòng. <strong>Hai dòng cuối</strong>: cùng một phát hiện IaC, ngày 09/12 chỉ báo, ngày 21/12 chặn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thứ tự luật là một phần của luật.</strong> Lần chạy đầu của chính bài này đặt <code>pr-iac-new</code> sau <code>pr-new-high</code>: mọi phát hiện IaC mức high khớp luật chung trước, nên chế độ tập dượt không bao giờ có hiệu lực và PR bị chặn ngay. Luật cụ thể phải đứng trước luật chung. Cách tránh: mỗi khi thêm luật, chạy lại bảng quyết định (<code>01-ma-tran.mjs</code>) và đọc nó, đừng chỉ đọc tệp.</p></div>

<p>Một luật mới nên đi ba nấc: <strong>quan sát</strong> (observe: chỉ ghi lại, không hiện trên PR), <strong>báo</strong> (warn: hiện trên PR nhưng chưa chặn), rồi <strong>chặn</strong> (block). Khoảng “báo” trước ngày chặn chính là chế độ tập dượt ở trên.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Quan sát: chỉ ghi, không báo lên PR</div><div class="lz-nsub">Chạy máy quét vài tuần, đo xem luật mới ồn cỡ nào và đúng được bao nhiêu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cảnh báo: hiện trên PR, chưa chặn</div><div class="lz-nsub">Đội thấy luật, sửa luật ồn, sửa mã. Đây là chế độ <code>warn</code> với <code>enforce_from</code> ở tương lai.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chặn: tới ngày enforce_from</div><div class="lz-nsub">Chỉ luật đã chứng tỏ đúng mới lên bước này. Luật làm đội cháy thì quay về bước 2 và sửa luật.</div></div></div>
</div>

<h3>Ngoại lệ có hạn và có người duyệt</h3>
<p>Sớm muộn sẽ có lúc một lỗi thật cần được cho qua: bản vá chưa có, hoặc hàm dễ tổn thương thật sự không bao giờ được gọi. Nếu không có lối chính thức, người ta tự tạo lối riêng (nhãn skip, <code>|| true</code>). Vì vậy <strong>ngoại lệ (waiver) là một phần của cổng tốt</strong>, miễn nó có bốn đặc điểm: gắn với đúng một phát hiện cụ thể (nhận ra bằng <code>fingerprint</code>, xem dưới), có lý do, có <em>người duyệt khác người xin</em>, và có ngày hết hạn. Liên tưởng: phiếu gửi xe có hạn. Quá hạn là phải chuyển xe đi, không ai nhớ được xe nào gửi vì sao.</p>
<pre><code class="language-yaml"># Ngoại lệ gắn với fingerprint (loại:luật-hoặc-advisory:gói-hoặc-tệp, không có số dòng, không có phiên bản), không gắn với id đánh số lúc quét.
# Mỗi dòng còn có lý do, người xin, người duyệt khác người xin, ngày duyệt, ngày hết hạn.
waivers:
  - id: W-001
    fingerprint: "sca:DEMO-2026-0002:demo-pdf"
    reason: "Hàm dễ tổn thương không được gọi; chưa có bản vá; theo dõi hằng tuần"
    requested_by: cuong
    approved_by: champion-lan
    approved_on: "2026-12-09"
    expires: "2027-01-08"
  - id: W-002
    fingerprint: "secret:github-pat:src/config.js"
    reason: "Chỉ là khoá thử"
    requested_by: cuong
    approved_by: champion-lan
    approved_on: "2026-12-09"
    expires: "2027-01-08"
  - id: W-003
    fingerprint: "sast:sql-concat:src/report.js"
    reason: "Gấp, sửa sau"
    requested_by: cuong
    approved_by: cuong
    approved_on: "2026-12-09"
    expires: "2027-01-08"
  - id: W-004
    fingerprint: "sca:DEMO-2026-0006:demo-zip"
    reason: "Chờ nâng phiên bản lớn"
    requested_by: cuong
    approved_by: champion-lan
    approved_on: "2026-12-09"
    expires: "2027-02-07"</code></pre>
<p>Bốn ngoại lệ trên cố ý có bốn kiểu sai. Luật kiểm ngoại lệ nằm trong <code>gate.mjs</code>, hàm <code>waiverProblem</code>:</p>
<pre><code class="language-javascript">// Engine cổng tự viết (MÔ PHỎNG — không phải OPA/Conftest/GitHub). Đọc gates.yml + waivers.yml rồi quyết từng phát hiện.
import yaml from 'js-yaml';

const toDay = (s) =&gt; Date.parse(&#96;&#36;{s}T00:00:00Z&#96;);
const days = (a, b) =&gt; Math.round((toDay(b) - toDay(a)) / 86400000);
const asList = (v) =&gt; (Array.isArray(v) ? v : [v]);

// Một luật khớp khi MỌI điều kiện nó nêu đều đúng với phát hiện.
export function matches(rule, f) {
  if (rule.category !== undefined &amp;&amp; rule.category !== f.category) return false;
  if (rule.severity !== undefined &amp;&amp; !asList(rule.severity).includes(f.severity)) return false;
  if (rule.isNew !== undefined &amp;&amp; rule.isNew !== f.isNew) return false;
  if (rule.fixAvailable !== undefined &amp;&amp; rule.fixAvailable !== f.fixAvailable) return false;
  return true;
}

export function decide(f, stage, policy, today) {
  for (const rule of policy.stages[stage].rules) {
    if (!matches(rule, f)) continue;
    // Chế độ tập dượt: luật chưa tới ngày enforce_from thì chỉ báo.
    if (rule.enforce_from &amp;&amp; toDay(today) &lt; toDay(rule.enforce_from)) return { decision: 'warn', rule: rule.id, note: &#96;tập dượt, chặn từ &#36;{rule.enforce_from}&#96; };
    return { decision: rule.decision, rule: rule.id };
  }
  return { decision: 'warn', rule: 'default' };
}

// Trả về lý do ngoại lệ không dùng được, hoặc null nếu hợp lệ.
export function waiverProblem(w, f, policy, today) {
  for (const k of policy.waivers.required) if (!w[k]) return &#96;thiếu trường &#36;{k}&#96;;
  if (policy.waivers.not_allowed_for.includes(f.category)) return &#96;loại "&#36;{f.category}" không được xin ngoại lệ&#96;;
  if (w.requested_by === w.approved_by) return 'người xin tự duyệt chính mình';
  // Danh sách người được phép duyệt: chỉ kiểm khi gates.yml có khoá approvers. Máy chỉ so CHUỖI tên; chuỗi đó có thật là người ấy hay không do review + CODEOWNERS trên waivers.yml bảo đảm.
  const ok = policy.waivers.approvers;
  if (ok &amp;&amp; !ok.includes(w.approved_by)) return &#96;người duyệt "&#36;{w.approved_by}" không thuộc nhóm approvers&#96;;
  if (Number.isNaN(toDay(w.approved_on)) || Number.isNaN(toDay(w.expires))) return 'ngày không đọc được (cần YYYY-MM-DD)';
  // Ngày duyệt ở tương lai làm "khoảng hạn" ngắn đi giả tạo; cho phép thì hạn thật tính từ hôm nay vẫn vượt trần.
  if (toDay(w.approved_on) &gt; toDay(today)) return &#96;approved_on &#36;{w.approved_on} ở tương lai so với ngày xét &#36;{today}&#96;;
  const span = days(w.approved_on, w.expires);
  const max = policy.waivers.max_days[f.severity];
  if (span &gt; max) return &#96;hạn &#36;{span} ngày &gt; tối đa &#36;{max} ngày cho mức &#36;{f.severity}&#96;;
  if (toDay(today) &gt; toDay(w.expires)) return &#96;đã hết hạn ngày &#36;{w.expires}&#96;;
  return null;
}

// Đường khẩn cấp (break-glass): vượt cổng có hạn tính bằng GIỜ, có người duyệt trong nhóm, có issue rà soát. Bí mật không bao giờ được vượt.
export function breakGlassProblem(b, stage, policy, now) {
  const cfg = policy.break_glass;
  if (!cfg) return 'chính sách không có mục break_glass';
  for (const k of cfg.required) if (!b[k]) return &#96;thiếu trường &#36;{k}&#96;;
  if (b.stage !== stage) return &#96;entry dành cho cổng "&#36;{b.stage}", không phải "&#36;{stage}"&#96;;
  if (b.requested_by === b.approved_by) return 'người xin tự duyệt chính mình';
  if (!cfg.approvers.includes(b.approved_by)) return &#96;người duyệt "&#36;{b.approved_by}" không thuộc nhóm approvers&#96;;
  const from = Date.parse(b.approved_at), to = Date.parse(b.expires_at), t = Date.parse(now);
  if ([from, to, t].some(Number.isNaN)) return 'thời điểm không đọc được (cần ISO 8601, ví dụ 2026-12-09T23:30:00Z)';
  if (from &gt; t) return &#96;approved_at &#36;{b.approved_at} ở tương lai&#96;;
  const hours = Math.round(((to - from) / 3600000) * 10) / 10;
  if (hours &gt; cfg.max_hours) return &#96;hạn &#36;{hours} giờ &gt; tối đa &#36;{cfg.max_hours} giờ&#96;;
  if (t &gt; to) return &#96;đã hết hạn lúc &#36;{b.expires_at}&#96;;
  return null;
}

export function evaluate(findings, stage, policy, waivers, today) {
  const rows = findings.map((f) =&gt; {
    const d = decide(f, stage, policy, today);
    let status = d.decision === 'block' ? 'BLOCK' : 'WARN';
    let note = d.note ?? '';
    // Ngoại lệ khớp theo fingerprint (định danh ổn định), KHÔNG theo id đánh số lúc quét.
    const w = f.fingerprint ? waivers.find((x) =&gt; x.fingerprint === f.fingerprint) : undefined;
    if (w &amp;&amp; d.decision === 'block') {
      const p = waiverProblem(w, f, policy, today);
      if (p === null) { status = 'WAIVED'; note = &#96;&#36;{w.id} duyệt bởi &#36;{w.approved_by}, hết hạn &#36;{w.expires}&#96;; }
      else note = &#96;&#36;{w.id} không dùng được: &#36;{p}&#96;;
    }
    return { id: f.id, category: f.category, severity: f.severity, where: f.where, rule: d.rule, status, note };
  });
  const stale = waivers.filter((w) =&gt; !findings.some((f) =&gt; f.fingerprint === w.fingerprint)).map((w) =&gt; w.id);
  return { rows, stale, red: rows.some((r) =&gt; r.status === 'BLOCK') };
}

// Áp đường khẩn cấp lên kết quả đã đỏ: chỉ đổi BLOCK thành BREAK với loại được phép; còn BLOCK nào (vd. bí mật) thì vẫn đỏ.
export function applyBreakGlass(res, entries, stage, policy, now) {
  const notes = [];
  let used = null;
  for (const b of entries) {
    const p = breakGlassProblem(b, stage, policy, now);
    if (p === null) { used = b; break; }
    notes.push(&#96;&#36;{b.id} không dùng được: &#36;{p}&#96;);
  }
  if (!used) return { ...res, notes };
  const rows = res.rows.map((r) =&gt; (r.status === 'BLOCK' &amp;&amp; !policy.waivers.not_allowed_for.includes(r.category)
    ? { ...r, status: 'BREAK', note: &#96;&#36;{used.id} (&#36;{used.approved_by}, issue &#36;{used.review_issue}) hết hạn &#36;{used.expires_at}&#96; } : r));
  return { ...res, rows, red: rows.some((r) =&gt; r.status === 'BLOCK'), notes, breakGlass: used };
}

export const load = (text) =&gt; yaml.load(text);

export function print(res, title) {
  console.log(&#96;== &#36;{title}&#96;);
  for (const r of res.rows) console.log(&#96;&#36;{r.status.padEnd(7)}&#36;{r.id.padEnd(11)}&#36;{r.severity.padEnd(9)}&#36;{r.rule.padEnd(14)}&#36;{r.note}&#96;);
  if (res.stale.length) console.log(&#96;NOTE   ngoại lệ không còn phát hiện tương ứng (dọn đi): &#36;{res.stale.join(', ')}&#96;);
  for (const n of res.notes ?? []) console.log(&#96;NOTE   break-glass &#36;{n}&#96;);
  console.log(res.red ? 'GATE: RED' : res.breakGlass ? 'GATE: OPEN (BREAK-GLASS)' : 'GATE: GREEN');
}</code></pre>
<p>Lưu ý <code>evaluate</code> chỉ xét ngoại lệ khi phát hiện bị <code>block</code>; ngoại lệ cho thứ chỉ-báo là thừa. Ba điều cần nói thẳng về <code>waiverProblem</code>, vì một engine nhỏ dễ khiến người đọc tin nó làm được nhiều hơn thực tế:</p>
<ul>
<li><strong>Ngoại lệ khớp theo <code>fingerprint</code>, không theo ID.</strong> <code>SEC-0005</code> hay <code>SCA-0002</code> chỉ là nhãn do lần quét đặt ra; demo 05 đặt nhãn theo thứ tự quét (<code>SEC-&#36;{i+1}</code>). Đổi thứ tự quét hoặc chen một phát hiện lên đầu danh sách thì ID trượt sang phát hiện khác, và ngoại lệ miễn nhầm thứ. Vì vậy mỗi phát hiện mang thêm <code>fingerprint</code> dạng <code>loại:luật-hoặc-advisory:gói-hoặc-tệp</code> (không số dòng, không phiên bản), và <code>waivers.yml</code> khớp theo đó. ID trong bài chỉ ổn định vì dữ liệu mẫu cố định. Máy quét thật có cách định danh phát hiện riêng: đọc tài liệu của máy bạn dùng, và nếu không có thì tự ghép như ở đây. <strong>Giới hạn phải biết:</strong> dạng này không phân biệt hai lỗi cùng luật trong cùng một tệp. Ai thêm chỗ ghép chuỗi SQL thứ hai vào <code>src/report.js</code> thì lỗi mới mang đúng fingerprint cũ và <em>được miễn theo ngoại lệ cũ mà không ai duyệt</em>. Với SAST, hãy thêm mã băm nội dung dòng đã chuẩn hoá vào fingerprint (cách làm ở <a href="/courses/devsecops/learn?lessonSlug=dso-11-2-xay">bài 11.2</a>).</li>
<li><strong>Người duyệt: “khác người xin” chưa phải “đúng người được duyệt”.</strong> Mặc định engine chỉ kiểm <code>approved_by</code> khác <code>requested_by</code>. Nếu <code>gates.yml</code> có khoá <code>approvers</code> (như bản in ở trên: <code>[champion-lan, security-minh]</code>) thì engine kiểm thêm người duyệt có thuộc nhóm; bỏ khoá đó thì máy không kiểm. Kể cả khi có, máy chỉ so <em>chuỗi tên</em>: ai gõ <code>approved_by: champion-lan</code> vào <code>waivers.yml</code> thì engine chấp nhận chuỗi đó. Bảo đảm người đó thật sự duyệt là việc của review và CODEOWNERS trên <code>waivers.yml</code>; <code>approvers</code> chỉ thêm một lớp máy, không thay review.</li>
<li><strong>Ngày duyệt không được ở tương lai.</strong> Ghi <code>approved_on</code> ở tương lai làm khoảng <code>expires - approved_on</code> ngắn đi giả tạo và lách trần <code>max_days</code>, trong khi thời gian miễn thật tính từ hôm nay vẫn dài. Engine từ chối <code>approved_on</code> sau ngày xét; khi <code>approved_on</code> không vượt hôm nay thì thời gian còn lại không vượt khoảng hạn, nên phép kiểm khoảng hạn đủ giữ trần. Giới hạn còn lại: ngày là chuỗi do người gõ. Muốn chắc hơn, lấy ngày duyệt từ lịch sử Git/PR thay vì tin trường trong YAML.</li>
</ul>
<p>Dữ liệu phát hiện để chạy thử là một tệp mẫu (không phải đầu ra của máy quét thật):</p>
<pre><code class="language-json">[
  { "id": "SEC-0005", "fingerprint": "secret:github-pat:src/config.js",  "tool": "gitleaks", "category": "secret", "severity": "high",     "isNew": true,  "fixAvailable": true,  "where": "src/config.js:3" },
  { "id": "SAST-0007", "fingerprint": "sast:sql-concat:src/report.js", "tool": "sast-mo-phong", "category": "sast", "severity": "high",  "isNew": true,  "fixAvailable": true,  "where": "src/report.js:12" },
  { "id": "SCA-0002", "fingerprint": "sca:DEMO-2026-0002:demo-pdf",  "tool": "sca-mo-phong", "category": "sca",  "severity": "high",   "isNew": true,  "fixAvailable": false, "where": "demo-pdf@2.0.1" },
  { "id": "SCA-0006", "fingerprint": "sca:DEMO-2026-0006:demo-zip",  "tool": "sca-mo-phong", "category": "sca",  "severity": "critical", "isNew": true, "fixAvailable": true, "where": "demo-zip@0.9.0" },
  { "id": "IAC-0004", "fingerprint": "iac:compose-privileged:docker-compose.yml",  "tool": "iac-mo-phong", "category": "iac",  "severity": "high",   "isNew": true,  "fixAvailable": true,  "where": "docker-compose.yml:14" },
  { "id": "SCA-0001", "fingerprint": "sca:DEMO-2026-0001:demo-upload",  "tool": "sca-mo-phong", "category": "sca",  "severity": "high",   "isNew": false, "fixAvailable": true,  "where": "demo-upload@1.2.0" },
  { "id": "IMG-0003", "fingerprint": "image:DEMO-2026-0003:node",  "tool": "image-mo-phong", "category": "image", "severity": "medium", "isNew": false, "fixAvailable": true, "where": "node:22-slim" }
]</code></pre>
<pre><code class="language-javascript">// Bước 2: cùng một PR, bốn lần chạy cổng: ngoại lệ hợp lệ, ngoại lệ bị từ chối, sửa lỗi, rồi ngoại lệ hết hạn.
import fs from 'node:fs';
import { evaluate, load, print } from './gate.mjs';

const here = (p) =&gt; new URL(p, import.meta.url);
const policy = load(fs.readFileSync(here('./gates.yml'), 'utf8'));
const { waivers } = load(fs.readFileSync(here('./waivers.yml'), 'utf8'));
const all = JSON.parse(fs.readFileSync(here('./fixtures/findings.json'), 'utf8'));
console.log('MÔ PHỎNG (không phải OPA/Conftest) — engine gate.mjs; phát hiện là dữ liệu mẫu fixtures/findings.json, không phải đầu ra của máy quét thật');

print(evaluate(all, 'pr', policy, waivers, '2026-12-09'), 'Lần 1 — PR #42, ngày 2026-12-09');
console.log();
const fixed = all.filter((f) =&gt; !['SEC-0005', 'SAST-0007', 'SCA-0006'].includes(f.id));
print(evaluate(fixed, 'pr', policy, waivers, '2026-12-09'), 'Lần 2 — đã sửa SEC-0005, SAST-0007, SCA-0006; ngày 2026-12-09');
console.log();
print(evaluate(fixed, 'pr', policy, waivers, '2027-01-09'), 'Lần 3 — cùng mã, nhưng ngày 2027-01-09 (sau hạn W-001 và sau ngày enforce_from)');
console.log();
const patched = fixed.filter((f) =&gt; !['SCA-0002', 'IAC-0004'].includes(f.id));
print(evaluate(patched, 'pr', policy, waivers, '2027-01-09'), 'Lần 4 — SCA-0002 và IAC-0004 đã được vá thật, ngày 2027-01-09');</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/02-ngoai-le.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải OPA/Conftest) — engine gate.mjs; phát hiện là dữ liệu mẫu fixtures/findings.json, không phải đầu ra của máy quét thật
== Lần 1 — PR #42, ngày 2026-12-09
BLOCK  SEC-0005   high     pr-secret     W-002 không dùng được: loại "secret" không được xin ngoại lệ
BLOCK  SAST-0007  high     pr-new-high   W-003 không dùng được: người xin tự duyệt chính mình
WAIVED SCA-0002   high     pr-new-high   W-001 duyệt bởi champion-lan, hết hạn 2027-01-08
BLOCK  SCA-0006   critical pr-new-high   W-004 không dùng được: hạn 60 ngày &gt; tối đa 14 ngày cho mức critical
WARN   IAC-0004   high     pr-iac-new    tập dượt, chặn từ 2026-12-20
WARN   SCA-0001   high     pr-old-high   
WARN   IMG-0003   medium   pr-rest       
GATE: RED

== Lần 2 — đã sửa SEC-0005, SAST-0007, SCA-0006; ngày 2026-12-09
WAIVED SCA-0002   high     pr-new-high   W-001 duyệt bởi champion-lan, hết hạn 2027-01-08
WARN   IAC-0004   high     pr-iac-new    tập dượt, chặn từ 2026-12-20
WARN   SCA-0001   high     pr-old-high   
WARN   IMG-0003   medium   pr-rest       
NOTE   ngoại lệ không còn phát hiện tương ứng (dọn đi): W-002, W-003, W-004
GATE: GREEN

== Lần 3 — cùng mã, nhưng ngày 2027-01-09 (sau hạn W-001 và sau ngày enforce_from)
BLOCK  SCA-0002   high     pr-new-high   W-001 không dùng được: đã hết hạn ngày 2027-01-08
BLOCK  IAC-0004   high     pr-iac-new    
WARN   SCA-0001   high     pr-old-high   
WARN   IMG-0003   medium   pr-rest       
NOTE   ngoại lệ không còn phát hiện tương ứng (dọn đi): W-002, W-003, W-004
GATE: RED

== Lần 4 — SCA-0002 và IAC-0004 đã được vá thật, ngày 2027-01-09
WARN   SCA-0001   high     pr-old-high   
WARN   IMG-0003   medium   pr-rest       
NOTE   ngoại lệ không còn phát hiện tương ứng (dọn đi): W-001, W-002, W-003, W-004
GATE: GREEN</div>
<p>Đọc từng lần chạy. <strong>Lần 1</strong>: <code>W-001</code> hợp lệ nên SCA-0002 được <code>WAIVED</code>. Ba ngoại lệ còn lại bị từ chối, mỗi cái vì một lý do khác: bí mật không bao giờ được “chấp nhận rủi ro” (nó phải bị thu hồi, xem <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>); người xin tự duyệt chính mình thì không phải là duyệt; hạn 60 ngày vượt trần 14 ngày của mức critical. Cổng đỏ. <strong>Lần 2</strong>: sửa ba lỗi bị từ chối, cổng xanh, và engine nhắc dọn ba ngoại lệ không còn phát hiện nào tương ứng. <strong>Lần 3</strong>: cùng mã, nhưng <em>chỉ đổi ngày</em>: W-001 hết hạn nên SCA-0002 lại chặn, và cũng đến ngày <code>enforce_from</code> nên IAC-0004 chuyển từ báo thành chặn. Không ai sửa gì, cổng vẫn đỏ: đó là thiết kế, không phải lỗi. <strong>Lần 4</strong>: vá thật cả hai, xanh.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “tạm thời” không có ngày là vĩnh viễn.</strong> Ngoại lệ không có <code>expires</code> (hoặc có hạn nhưng không ai kiểm) sẽ tồn tại tới khi dự án chết, và là chỗ kẻ xấu hay trốn (xem phần góc kẻ xấu). Cách tránh: ngày hết hạn là trường bắt buộc trong luật, và <em>chính cổng</em> chặn lại khi quá hạn, đừng giao việc nhớ cho người. Quy trình xin, ký tên và theo dõi rủi ro chấp nhận ở quy mô tổ chức học ở <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">bài 10.1</a>; bài này chỉ dạy phần máy phải cưỡng chế.</p></div>
<div class="callout ok"><p>Ở bài 9.1, ngoại lệ của Conftest chỉ miễn một luật cho một đầu vào. Ở đây ngoại lệ còn phải qua thêm bốn phép kiểm (người duyệt, hạn tối đa theo mức, loại không được miễn, ngày hết hạn). Cùng một ý, hai mức chặt khác nhau; mức nào đủ là do rủi ro của thứ bị miễn quyết định.</p></div>

<h3>Phát hành: xanh hôm qua, đỏ hôm nay</h3>
<p>Mã không đổi nhưng thế giới đổi: hôm qua chưa ai biết gói <code>demo-pdf</code> có lỗ hổng, hôm nay đã có thông báo. Một cổng chặn merge xanh lúc 01/12 không nói gì về ngày 08/12. Đó là lý do cổng phát hành phải <strong>quét lại ngay lúc phát hành</strong>, không tái dùng kết quả của lúc merge. Demo dưới đây dùng danh sách tư vấn giả mã <code>DEMO-2026-…</code> (không phải CVE thật) và một lockfile tối giản:</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0102", "package": "demo-upload", "fixedIn": "1.3.0", "severity": "high",     "published": "2026-11-20" },
  { "id": "DEMO-2026-0101", "package": "demo-pdf",    "fixedIn": "2.0.2", "severity": "critical", "published": "2026-12-05" },
  { "id": "DEMO-2026-0103", "package": "demo-zip",    "fixedIn": null,    "severity": "high",     "published": "2026-12-07" }
]</code></pre>
<pre><code class="language-javascript">// Bước 3: CÙNG một artifact, hai cổng, nhiều ngày — hiểu biết của thế giới đổi, mã không đổi.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { evaluate, load, print } from './gate.mjs';

const here = (p) =&gt; new URL(p, import.meta.url);
const policy = load(fs.readFileSync(here('./gates.yml'), 'utf8'));
const advisories = JSON.parse(fs.readFileSync(here('./fixtures/advisories.json'), 'utf8'));
const older = (a, b) =&gt; a.localeCompare(b, 'en', { numeric: true }) &lt; 0; // chỉ đúng với x.y.z

// MÔ PHỎNG SCA: so lockfile với danh sách tư vấn đã công bố tới ngày xét.
function sca(dir, today) {
  const bytes = fs.readFileSync(here(&#96;./fixtures/&#36;{dir}/package-lock.json&#96;));
  const lock = JSON.parse(bytes);
  const found = advisories.filter((a) =&gt; a.published &lt;= today).flatMap((a) =&gt; {
    const got = lock.packages[&#96;node_modules/&#36;{a.package}&#96;]?.version;
    return got &amp;&amp; (a.fixedIn === null || older(got, a.fixedIn))
      ? [{ id: &#96;SCA-&#36;{a.id.slice(-4)}&#96;, fingerprint: &#96;sca:&#36;{a.id}:&#36;{a.package}&#96;, tool: 'sca-mo-phong', category: 'sca', severity: a.severity, isNew: true, fixAvailable: a.fixedIn !== null, where: &#96;&#36;{a.package}@&#36;{got}&#96; }] : [];
  });
  // Thay cho digest ảnh: băm đúng các byte của lockfile.
  return { found, digest: 'sha256:' + crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 12) };
}

console.log('MÔ PHỎNG (không phải OSV-Scanner/Trivy) — SCA tự viết so lockfile với fixtures/advisories.json (mã DEMO-…, không phải CVE thật)');
const runs = [
  ['labflow', 'pr',      '2026-12-01', 'Ngày merge: PR được xét'],
  ['labflow', 'release', '2026-12-01', 'Cùng ngày, thử phát hành'],
  ['labflow', 'release', '2026-12-08', 'Một tuần sau: thử phát hành lại'],
  ['labflow-fixed', 'release', '2026-12-08', 'Nâng demo-pdf lên 2.0.2 rồi phát hành'],
];
for (const [dir, stage, day, ghiChu] of runs) {
  const { found, digest } = sca(dir, day);
  console.log();
  console.log(&#96;&#36;{ghiChu} — artifact labflow-api &#36;{digest} (&#36;{dir})&#96;);
  print(evaluate(found, stage, policy, [], day), &#96;cổng &#36;{stage}, ngày &#36;{day}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/03-phat-hanh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải OSV-Scanner/Trivy) — SCA tự viết so lockfile với fixtures/advisories.json (mã DEMO-…, không phải CVE thật)

Ngày merge: PR được xét — artifact labflow-api sha256:21fef74f947b (labflow)
== cổng pr, ngày 2026-12-01
GATE: GREEN

Cùng ngày, thử phát hành — artifact labflow-api sha256:21fef74f947b (labflow)
== cổng release, ngày 2026-12-01
GATE: GREEN

Một tuần sau: thử phát hành lại — artifact labflow-api sha256:21fef74f947b (labflow)
== cổng release, ngày 2026-12-08
BLOCK  SCA-0101   critical rel-critical  
WARN   SCA-0103   high     rel-rest      
GATE: RED

Nâng demo-pdf lên 2.0.2 rồi phát hành — artifact labflow-api sha256:ff984d559aa4 (labflow-fixed)
== cổng release, ngày 2026-12-08
WARN   SCA-0103   high     rel-rest      
GATE: GREEN</div>
<p>(Mô phỏng: SCA tự viết so lockfile với danh sách giả; nó chỉ hiểu phiên bản dạng x.y.z, không hiểu dải phiên bản hay cây phụ thuộc như OSV-Scanner thật. Thay cho digest của ảnh Docker, script băm đúng các byte của lockfile; chữ <code>sha256:</code> ở đây chỉ để bạn thấy ý tưởng.)</p>
<p>Đọc: cùng artifact <code>sha256:21fef74f947b</code> qua cổng ngày 01/12, nhưng ngày 08/12 cổng phát hành đỏ vì một tư vấn critical công bố ngày 05/12. Sửa bằng cách nâng <code>demo-pdf</code>: lockfile đổi nên <strong>digest đổi</strong> (<code>ff984d559aa4</code>), và cổng xanh. Dòng <code>SCA-0103</code> vẫn chỉ <em>báo</em> vì chưa có bản vá.</p>
<h4>Cổng gắn với digest, không gắn với tên</h4>
<p>Một kết quả “xanh” chỉ có nghĩa cho đúng artifact đã được quét. Nếu bạn quét <code>app:latest</code> rồi đẩy <code>app:latest</code>, hai chữ giống nhau có thể trỏ hai ảnh khác nhau. Script nhỏ dưới đây từ chối mọi thứ không phải digest, thích hợp cho mô hình “một VPS + script”:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cổng phát hành cho một VPS + script: chốt đúng một digest rồi mới quyết.
set -euo pipefail

digest="&#36;{1:?cần digest ảnh, dạng sha256:...}"
findings="&#36;{2:?cần tệp findings.json của CHÍNH digest đó}"

case "$digest" in
  sha256:*) ;;
  *) echo "từ chối: '$digest' không phải digest (tag như :latest có thể trỏ sang ảnh khác)" &gt;&amp;2; exit 2 ;;
esac

# gate-cli.mjs và gate.mjs ở đây phải là bản của nhánh gốc (hoặc kho riêng đã ghim SHA), không phải bản trong cây PR.
echo "xét artifact $digest"
node gate-cli.mjs --stage release --findings "$findings" --policy-ref origin/main
echo "cổng phát hành XANH cho $digest — được phép đẩy đúng digest này"</code></pre>
<p>Cần gỡ một chỗ dễ nhầm: ở demo 03, “digest” chỉ là sha256 của <em>lockfile</em> cho gọn. Digest của ảnh Docker thật là mã băm của manifest ảnh trong registry. Đường nối từ build tới cổng trông như dưới đây. Đây là lệnh <strong>chỉ in để đọc, bài không chạy</strong> vì cần Docker và registry thật; <code>registry.example</code> là tên giả, và bước đổi báo cáo của máy quét thành <code>findings.json</code> là việc bạn tự viết ở chương 2–5.</p>
<pre><code class="language-bash">ref=registry.example/labflow-api:1.4.1
# 1. Sau khi build và đẩy ảnh, lấy digest (một trong hai cách; RepoDigests chỉ có sau khi đã đẩy hoặc kéo)
digest=$(crane digest "$ref")
digest=$(docker inspect --format '{{index .RepoDigests 0}}' "$ref" | cut -d@ -f2)
# 2. Quét đúng digest đó, không quét tag
trivy image --format json --output trivy.json "registry.example/labflow-api@$digest"
# 3. Đổi trivy.json thành findings.json (bước tự viết), rồi đưa CHÍNH digest đó cho cổng
./release-gate.sh "$digest" findings.json</code></pre>
<p>Ghi chú về cuongthai.com, đúng như đã xảy ra: ngày 23/09/2026 script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy, khiến 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt mã commit (SHA) ngay lúc bắt đầu. Đó chính là nguyên tắc này, ở dạng commit thay vì digest: quyết định phải gắn với đúng một thứ đã chốt, không với “cái đang ở đầu nhánh”.</p>

<p>Cả <code>release-gate.sh</code>, workflow ở dưới và demo 05 đều gọi <code>gate-cli.mjs</code>: phần dòng lệnh mỏng bọc quanh <code>gate.mjs</code>. Lưu nó cạnh <code>gate.mjs</code>:</p>
<pre><code class="language-javascript">// Dòng lệnh của cổng: đọc findings.json, đọc chính sách từ cây tệp hoặc từ một ref Git, in kết quả, thoát 1 nếu đỏ.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { applyBreakGlass, evaluate, load, print } from './gate.mjs';

// ref = null: đọc từ đĩa (PR tự chọn được nội dung). ref = "main": đọc từ nhánh gốc (PR không sửa được).
// break-glass.yml là tệp tuỳ chọn: thiếu thì coi như không có đường khẩn cấp nào đang mở.
export function readPolicy({ repo = '.', ref = null } = {}) {
  const get = (name) =&gt; (ref ? execFileSync('git', ['-C', repo, 'show', &#96;&#36;{ref}:&#36;{name}&#96;], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) : fs.readFileSync(&#96;&#36;{repo}/&#36;{name}&#96;, 'utf8'));
  let breakGlass = [];
  try { breakGlass = load(get('break-glass.yml')).entries ?? []; } catch { /* không có tệp */ }
  return { policy: load(get('gates.yml')), waivers: load(get('waivers.yml')).waivers ?? [], breakGlass };
}

if (import.meta.main) {
  const arg = (k, d) =&gt; { const i = process.argv.indexOf(&#96;--&#36;{k}&#96;); return i &gt; 0 ? process.argv[i + 1] : d; };
  const stage = arg('stage'), findings = arg('findings');
  if (!stage || !findings) { console.log('cách dùng: node gate-cli.mjs --stage pr|release --findings findings.json [--policy-ref main] [--repo .] [--today YYYY-MM-DD]'); process.exit(2); }
  const { policy, waivers, breakGlass } = readPolicy({ repo: arg('repo', '.'), ref: arg('policy-ref', null) });
  const now = arg('now', new Date().toISOString());
  const today = arg('today', now.slice(0, 10));
  let res = evaluate(JSON.parse(fs.readFileSync(findings, 'utf8')), stage, policy, waivers, today);
  if (res.red &amp;&amp; breakGlass.length) res = applyBreakGlass(res, breakGlass, stage, policy, now);
  print(res, &#96;cổng &#36;{stage}, ngày &#36;{today}&#96;);
  process.exitCode = res.red ? 1 : 0;
}</code></pre>
<h3>Đưa cổng lên GitHub Actions</h3>
<p>Workflow dưới đây có bốn job. <code>pr-gate</code> chạy cho PR và hàng đợi merge. <code>release-gate</code> chạy khi đẩy thẻ <code>v*</code>: quét lại và quyết định. <code>deploy</code> mới là job đẩy thật; nó có <code>needs: release-gate</code> và gắn <code>environment: production</code>, nơi bạn đặt người duyệt bắt buộc (<a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>). <code>gate</code> là job tổng hợp luôn chạy và là check <em>duy nhất</em> được đặt là bắt buộc, đúng như bài 14.1.</p>
<p>Hai chỗ dễ sai ở phần phát hành. <strong>Một:</strong> thẻ <code>v*</code> đã được đẩy lúc job chạy, nên job đỏ không “chặn” được thẻ; thứ thật sự chặn phát hành là <code>deploy</code> có <code>needs: release-gate</code> (gate đỏ thì deploy không chạy). Muốn chặn từ lúc tạo thẻ thì cần tag ruleset (quy tắc giới hạn ai được tạo thẻ <code>v*</code>), nhưng cái đó kiểm <em>người</em>, không kiểm kết quả quét. <strong>Hai:</strong> nếu gắn <code>environment: production</code> vào chính job quét, người duyệt phải bấm <em>trước</em> khi job chạy, tức là bấm khi chưa thấy kết quả quét. Vì vậy bản này tách đôi: job quét không có environment, job deploy mới có, và người duyệt chỉ được hỏi sau khi gate xanh (hoặc tách hai environment riêng cho quét và duyệt, tuỳ nền).</p>
<p>Các điểm riêng của bài này: quyền mặc định là <code>permissions: {}</code> và từng job chỉ xin <code>contents: read</code>; <strong>cả engine lẫn chính sách</strong> được lấy từ <code>main</code> bằng lần checkout thứ hai vào <code>base/</code> (lý do ở phần góc kẻ xấu). Workflow cố định <code>main</code> vì <code>github.base_ref</code> rỗng ở sự kiện <code>merge_group</code>; nếu bạn bảo vệ nhiều nhánh, hãy lấy nhánh đích từ <code>github.event.merge_group.base_ref</code> (dạng <code>refs/heads/main</code>) cho <code>merge_group</code> và <code>github.base_ref</code> cho <code>pull_request</code>, rồi tự kiểm trên runner.</p>
<pre><code class="language-yaml">name: security-gate
on:
  pull_request:
    branches: [main]
  merge_group:
  push:
    tags: ['v*']
permissions: {}
concurrency:
  group: gate-&#36;{{ github.ref }}
  cancel-in-progress: false
jobs:
  pr-gate:
    # Cổng chặn merge: chỉ chạy cho PR và hàng đợi merge.
    if: github.event_name == 'pull_request' || github.event_name == 'merge_group'
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@0000000000000000000000000000000000000000 # THAY bằng SHA đầy đủ bạn đã kiểm (bài 8.2)
        with:
          fetch-depth: 0
          persist-credentials: false
      # Engine và chính sách lấy từ NHÁNH GỐC vào base/, không từ cây của PR.
      # Cố định main (workflow chỉ phục vụ main); github.base_ref rỗng ở merge_group nên không dùng.
      - uses: actions/checkout@0000000000000000000000000000000000000000 # THAY bằng SHA đầy đủ bạn đã kiểm (bài 8.2)
        with:
          ref: main
          path: base
          persist-credentials: false
      # Các bước máy quét (Chương 2–5) ghi findings.json ở đây. Kho mẫu CHƯA có bước nào ghi tệp này.
      - name: Không có findings.json thì đỏ, không coi là sạch ~~ No findings.json means red, never "clean"
        run: test -s findings.json
      - name: Cài phụ thuộc của engine từ lockfile của nhánh gốc ~~ Install the engine's dependencies from the base branch lockfile
        run: npm ci --ignore-scripts --prefix base
      - name: Quyết định bằng engine và chính sách của nhánh gốc ~~ Decide with the base branch engine and policy
        run: node base/gate-cli.mjs --stage pr --findings findings.json --repo base
  release-gate:
    # Cổng chặn phát hành: chỉ chạy khi đẩy thẻ v*. KHÔNG gắn environment ở đây: người duyệt phải bấm SAU khi đã thấy kết quả quét.
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@0000000000000000000000000000000000000000 # THAY bằng SHA đầy đủ bạn đã kiểm (bài 8.2)
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/checkout@0000000000000000000000000000000000000000 # THAY bằng SHA đầy đủ bạn đã kiểm (bài 8.2)
        with:
          ref: main
          path: base
          persist-credentials: false
      # Quét lại CHÍNH artifact sắp phát hành (theo digest) bằng hiểu biết của hôm nay và ghi findings.json. Kho mẫu CHƯA có bước này.
      - name: Không có findings.json thì đỏ, không coi là sạch ~~ No findings.json means red, never "clean"
        run: test -s findings.json
      - name: Cài phụ thuộc của engine từ lockfile của nhánh gốc ~~ Install the engine's dependencies from the base branch lockfile
        run: npm ci --ignore-scripts --prefix base
      - name: Quyết định bằng engine và chính sách của nhánh gốc ~~ Decide with the base branch engine and policy
        run: node base/gate-cli.mjs --stage release --findings findings.json --repo base
  deploy:
    # Chỉ job này mới đẩy thật, và nó needs release-gate: gate đỏ thì deploy không bao giờ chạy. Người duyệt của environment bấm ở đây, khi đã thấy gate xanh.
    needs: release-gate
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    environment: production
    permissions:
      contents: read
    steps:
      - name: Đẩy đúng digest đã qua cổng ~~ Push exactly the digest that passed the gate
        # Thay bằng lệnh deploy thật, truyền đúng digest đã quét.
        run: echo "TODO deploy - pass the exact scanned digest"
  gate:
    # Job tổng hợp luôn chạy: chỉ job này được đặt là check bắt buộc (bài 14.1 của khoá GitHub Actions).
    if: always()
    needs: [pr-gate, release-gate]
    runs-on: ubuntu-24.04
    steps:
      - name: Đỏ nếu có job hỏng hoặc bị huỷ ~~ Red if any job failed or was cancelled
        if: contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled')
        run: exit 1</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/06-cu-phap.mjs</code></pre>
<div class="out">js-yaml  gates.yml                    OK, khoá cấp cao: version, stages, waivers, break_glass
js-yaml  waivers.yml                  OK, khoá cấp cao: waivers
js-yaml  break-glass.yml              OK, khoá cấp cao: entries
js-yaml  security-gate.yml            OK, khoá cấp cao: name, on, permissions, concurrency, jobs
js-yaml  fixtures/workflows/bad.yml   OK, khoá cấp cao: name, on, jobs
actionlint -no-color security-gate.yml -&gt; exit 0
shellcheck release-gate.sh -&gt; exit 0
release-gate.sh latest x.json -&gt; exit 2: từ chối: 'latest' không phải digest (tag như :latest có thể trỏ sang ảnh khác)</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài, và chưa được chứng minh bằng công cụ có trong bài.</strong> actionlint và js-yaml chỉ nói tệp đúng cú pháp và biểu thức hợp lệ; chúng không nói workflow chạy đúng trên runner. Ví dụ thật: một bản nháp của workflow này dùng <code>origin/&#36;{{ github.base_ref }}</code>, actionlint vẫn xanh, nhưng ở <code>merge_group</code> biến đó rỗng nên lệnh <code>git show origin/:gates.yml</code> sẽ lỗi. Bản hiện tại đã bỏ biến đó, và <em>vẫn chưa</em> được chạy trên runner GitHub (máy soạn không có runner, không đẩy lên kho thật). <code>findings.json</code> <strong>chưa tồn tại trong kho mẫu</strong>: bước quét ghi nó được dạy ở chương 2–5, và workflow cố ý đỏ (<code>test -s findings.json</code>) cho tới khi bạn có bước đó. Trên máy bạn: thay bốn chỗ <code>@0000…0000</code> bằng SHA đầy đủ của <code>actions/checkout</code> mà bạn đã kiểm (bài 8.2); kho cần có <code>package.json</code> và <code>package-lock.json</code> cho <code>js-yaml</code> (job chạy <code>npm ci</code> trong <code>base/</code>); runner cần Node 22.18+. <strong>Đạt khi:</strong> với một <code>findings.json</code> do bước quét thật ghi ra, PR vào <code>main</code> cho thấy check <code>gate</code>, <code>pr-gate</code> chạy còn <code>release-gate</code> và <code>deploy</code> bị skip; bạn đặt <code>gate</code> làm check bắt buộc và PR có phát hiện mức chặn bị khoá nút merge; đẩy một thẻ <code>v*</code> thử thì <code>deploy</code> chỉ bắt đầu (và người duyệt chỉ được hỏi) khi <code>release-gate</code> xanh.</p></div>

<h3>Tránh cổng khiến đội tắt hết</h3>
<p>Chuông báo cháy kêu vì khói bánh mì kêu đủ nhiều lần thì người ta rút pin. Cổng bảo mật cũng vậy: nó không bao giờ bị “gỡ” công khai; nó bị <em>làm cho vô dụng</em> bằng những đường vòng nhỏ, mỗi cái nghe hợp lý lúc đó. Bài này không có con số “bao nhiêu phần trăm cổng bị tắt”; bạn sẽ đo của đội mình. Điều thấy được là danh sách những cách thường gặp, và chương trình dưới đây tìm chúng trong tệp cấu hình. Workflow <code>bad.yml</code> chứa năm cách đầu, còn cách thứ sáu nằm ở tệp CODEOWNERS. Lưu ý: <code>bad.yml</code> dùng <code>actions/checkout@v4</code> không ghim SHA là <strong>có chủ ý</strong>, để người đọc chỉ nhìn G1–G5; đó là một lỗi khác (ghim SHA ở bài 8.2, zizmor ở bài 8.4), không nằm trong danh sách này.</p>
<pre><code class="language-yaml"># actions/checkout@v4 không ghim SHA là CÓ CHỦ Ý để tập trung vào G1–G5: đó là một lỗi khác (bài 8.2, zizmor ở bài 8.4), không nằm trong danh sách này.
name: security
on:
  pull_request:
    paths: ['src/**']
jobs:
  secrets:
    if: &#36;{{ !contains(github.event.pull_request.labels.*.name, 'skip-security') }}
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - run: gitleaks git --exit-code 0 --no-banner . || true
  sca:
    runs-on: ubuntu-24.04
    continue-on-error: true
    steps:
      - uses: actions/checkout@v4
      - run: npm audit --audit-level=high
  gate:
    needs: [secrets, sca]
    runs-on: ubuntu-24.04
    steps:
      - run: echo "moi thu deu xanh"</code></pre>
<pre><code class="language-javascript">// Bước 4: tìm những cách người ta lặng lẽ tắt cổng. Đọc tệp thật bằng js-yaml; actionlint thật chạy song song để so sánh.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { load } from './gate.mjs';

const here = (p) =&gt; new URL(p, import.meta.url);
// Mọi thứ quyết định cổng: chính sách, ngoại lệ, đường khẩn cấp, MÃ ENGINE, workflow. Sửa engine cũng là sửa luật chấm.
const GATE_PATHS = ['/gates.yml', '/waivers.yml', '/break-glass.yml', '/gate.mjs', '/gate-cli.mjs', '/.github/workflows/'];
const SCANNERS = /gitleaks|trivy|semgrep|npm audit|osv-scanner|grype/;

function lintWorkflow(file) {
  const wf = load(fs.readFileSync(here(file), 'utf8'));
  const out = [];
  const pr = wf.on?.pull_request ?? wf.true?.pull_request; // YAML đọc "on" thành khoá true
  if (pr &amp;&amp; (pr.paths || pr['paths-ignore'] || pr['branches-ignore'])) out.push('G4 workflow lọc theo đường dẫn/nhánh: PR không khớp thì cổng không báo gì (check bắt buộc treo mãi)');
  for (const [name, job] of Object.entries(wf.jobs)) {
    if (job['continue-on-error'] === true) out.push(&#96;G1 job "&#36;{name}" có continue-on-error: true — đỏ cũng không ai thấy&#96;);
    if (job.if &amp;&amp; /labels&#92;.&#92;*&#92;.name/.test(job.if) &amp;&amp; /skip|bypass|no-?sec/i.test(job.if)) out.push(&#96;G3 job "&#36;{name}" có nhãn để bỏ qua — ai gắn nhãn là tắt cổng&#96;);
    if (Array.isArray(job.needs) &amp;&amp; job.needs.length &gt; 1 &amp;&amp; !/always&#92;(&#92;)/.test(job.if ?? '')) out.push(&#96;G5 job "&#36;{name}" needs nhiều job mà không có if: always() — cha đỏ thì nó bị skip, và skip được tính là đạt&#96;);
    for (const s of job.steps ?? []) {
      const r = s.run ?? '';
      if (SCANNERS.test(r) &amp;&amp; /&#92;|&#92;|&#92;s*true/.test(r)) out.push(&#96;G2 job "&#36;{name}" nuốt mã thoát của máy quét bằng "|| true"&#96;);
      if (SCANNERS.test(r) &amp;&amp; /--exit-code&#92;s+0/.test(r)) out.push(&#96;G2 job "&#36;{name}" ép --exit-code 0 cho máy quét&#96;);
    }
  }
  return out;
}

function lintCodeowners(file) {
  const text = fs.readFileSync(here(file), 'utf8');
  const lines = text.split('&#92;n').filter((l) =&gt; l.trim() &amp;&amp; !l.startsWith('#'));
  return GATE_PATHS.filter((p) =&gt; !lines.some((l) =&gt; l.split(/&#92;s+/)[0] === p))
    .map((p) =&gt; &#96;G6 CODEOWNERS không có dòng riêng cho &#36;{p} — ai cũng sửa được cổng này&#96;);
}

function actionlint(file) {
  const r = spawnSync('actionlint', ['-no-color', '-oneline', '-shellcheck=', file], { cwd: new URL('.', import.meta.url).pathname, encoding: 'utf8' });
  return r.stdout.trim() ? r.stdout.trim().split('&#92;n') : [];
}

console.log('MÔ PHỎNG (tự viết, không phải zizmor/Scorecard) — đọc tệp thật bằng js-yaml; actionlint 1.7.12 là chương trình thật');
for (const f of ['fixtures/workflows/bad.yml', 'security-gate.yml']) {
  console.log(&#96;&#92;n== &#36;{f}&#96;);
  const a = actionlint(f);
  console.log(&#96;actionlint (thật): &#36;{a.length ? a.join('&#92;n') : 'không báo gì'}&#96;);
  const l = lintWorkflow(f);
  console.log(l.length ? l.join('&#92;n') : 'gate-lint (mô phỏng): không thấy cách tắt cổng nào');
}
for (const d of ['codeowners-bad', 'codeowners-good']) {
  console.log(&#96;&#92;n== fixtures/&#36;{d}/CODEOWNERS&#96;);
  const l = lintCodeowners(&#96;fixtures/&#36;{d}/CODEOWNERS&#96;);
  console.log(l.length ? l.join('&#92;n') : 'gate-lint (mô phỏng): cả sáu đường dẫn của cổng (chính sách, ngoại lệ, đường khẩn cấp, mã engine, workflow) đều có người sở hữu');
}</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/04-kiem-tat-cong.mjs</code></pre>
<div class="out">MÔ PHỎNG (tự viết, không phải zizmor/Scorecard) — đọc tệp thật bằng js-yaml; actionlint 1.7.12 là chương trình thật

== fixtures/workflows/bad.yml
actionlint (thật): không báo gì
G4 workflow lọc theo đường dẫn/nhánh: PR không khớp thì cổng không báo gì (check bắt buộc treo mãi)
G3 job "secrets" có nhãn để bỏ qua — ai gắn nhãn là tắt cổng
G2 job "secrets" nuốt mã thoát của máy quét bằng "|| true"
G2 job "secrets" ép --exit-code 0 cho máy quét
G1 job "sca" có continue-on-error: true — đỏ cũng không ai thấy
G5 job "gate" needs nhiều job mà không có if: always() — cha đỏ thì nó bị skip, và skip được tính là đạt

== security-gate.yml
actionlint (thật): không báo gì
gate-lint (mô phỏng): không thấy cách tắt cổng nào

== fixtures/codeowners-bad/CODEOWNERS
G6 CODEOWNERS không có dòng riêng cho /gates.yml — ai cũng sửa được cổng này
G6 CODEOWNERS không có dòng riêng cho /waivers.yml — ai cũng sửa được cổng này
G6 CODEOWNERS không có dòng riêng cho /break-glass.yml — ai cũng sửa được cổng này
G6 CODEOWNERS không có dòng riêng cho /gate.mjs — ai cũng sửa được cổng này
G6 CODEOWNERS không có dòng riêng cho /gate-cli.mjs — ai cũng sửa được cổng này
G6 CODEOWNERS không có dòng riêng cho /.github/workflows/ — ai cũng sửa được cổng này

== fixtures/codeowners-good/CODEOWNERS
gate-lint (mô phỏng): cả sáu đường dẫn của cổng (chính sách, ngoại lệ, đường khẩn cấp, mã engine, workflow) đều có người sở hữu</div>
<p>Điều bất ngờ cần đọc kỹ: <strong>actionlint thật không báo gì với <code>bad.yml</code></strong>. Đúng vậy, vì tệp đó hợp cú pháp. Linter bắt lỗi viết sai; nó không biết <em>ý định</em> của cổng. Cổng bị “tắt” vẫn là YAML đúng. Phép kiểm G6 giờ phủ sáu đường dẫn (kể cả mã engine <code>gate.mjs</code> và <code>gate-cli.mjs</code>, không chỉ tệp YAML). Cần một phép kiểm riêng cho ý định (ở đây là mô phỏng nhỏ tự viết; công cụ thật như zizmor sẽ gặp ở bài 8.4, Scorecard ở bài 8.6).</p>
<div class="kv-grid">
<div class="kv"><span class="k">G1 · continue-on-error</span><span class="v">Đặt ở cấp job: job hỏng nhưng cả lượt chạy vẫn tính là xanh, dấu đỏ của job thành thứ ai cũng quen bỏ qua. Đặt ở cấp bước: còn tệ hơn, job hiện luôn dấu tích xanh.</span></div>
<div class="kv"><span class="k">G2 · || true hoặc --exit-code 0</span><span class="v">Máy quét tìm thấy, nhưng mã thoát bị nuốt: cổng chỉ đọc mã thoát.</span></div>
<div class="kv"><span class="k">G3 · nhãn bỏ qua</span><span class="v">Ai gắn được nhãn là tắt được cổng, và dấu vết chỉ là một nhãn.</span></div>
<div class="kv"><span class="k">G4 · lọc theo đường dẫn</span><span class="v">PR không khớp thì workflow không chạy; check bắt buộc treo mãi, rồi ai đó gỡ yêu cầu cho khỏi treo.</span></div>
<div class="kv"><span class="k">G5 · job tổng hợp thiếu always()</span><span class="v">Cha đỏ thì job tổng hợp skip, skip tính là đạt (↪ 14.1).</span></div>
<div class="kv"><span class="k">G6 · không ai sở hữu tệp cổng</span><span class="v">CODEOWNERS không có dòng riêng cho chính sách, ngoại lệ, đường khẩn cấp, mã engine và workflow: bất kỳ ai cũng sửa được luật chấm mình.</span></div>
</div>
<p>Vậy làm gì để đội không muốn tắt? Sáu nguyên tắc làm việc (đây là quy tắc của khoá, không phải tiêu chuẩn):</p>
<ul>
<li><strong>Chặn ít, đúng, và lý do rõ.</strong> Dòng kết quả phải nói luật nào, ở đâu, sửa thế nào. Một cổng đỏ mà không ai hiểu vì sao là cổng sắp bị tắt.</li>
<li><strong>Nhanh.</strong> Cổng PR chậm làm người ta mở PR to hơn, ít hơn, kém review hơn. Phép kiểm sâu và chậm dời sang cổng phát hành hoặc lịch ban đêm (bản đồ ở bài 1.2).</li>
<li><strong>Có lối thoát chính thức.</strong> Nếu chỉ có đường vòng bất hợp pháp thì người ta đi đường đó. Ngoại lệ có tên, có hạn rẻ hơn đường vòng.</li>
<li><strong>Có đường khẩn cấp có dấu vết.</strong> Sự cố thật lúc nửa đêm cần phát hành gấp: cho một cách vượt cổng được ghi lại (ai, lúc nào, vì sao), có hạn tính bằng giờ và buộc rà soát sau đó, thay vì để người ta tắt cả cổng. Bản chạy được ở ngay dưới.</li>
<li><strong>Siết dần.</strong> Luật mới đi qua “quan sát → báo → chặn” với <code>enforce_from</code> báo trước. Luật làm đội cháy thì sửa luật.</li>
<li><strong>Đo sức khoẻ của chính cổng.</strong> Số phát hiện bị đánh dấu sai, số lần phải chạy lại cho xanh, số ngoại lệ đang mở và sắp hết hạn, thời gian cổng. Xu hướng quan trọng hơn con số tuyệt đối (<a href="/courses/devsecops/learn?lessonSlug=dso-10-3-chi-so">bài 10.3</a>).</li>
</ul>

<h4>Đường khẩn cấp có dấu vết: một entry, vài giờ</h4>
<p>Đây là bản chạy được của nguyên tắc trên. Chính sách có mục <code>break_glass</code> trong <code>gates.yml</code> (đã in ở trên): <code>max_hours: 24</code>, nhóm <code>approvers</code>, và trường bắt buộc gồm <code>review_issue</code> (issue rà soát sau sự cố, phải mở sẵn lúc xin). Mỗi lần vượt cổng là một entry trong <code>break-glass.yml</code>, nằm trong Git nên ai thêm, ai duyệt, lúc nào đều có trong lịch sử. Hàm <code>breakGlassProblem</code> trong <code>gate.mjs</code> (đã in ở trên) kiểm: đủ trường, đúng cổng (<code>stage</code>), người duyệt thuộc nhóm và khác người xin, hạn không quá <code>max_hours</code> <em>giờ</em>, chưa hết hạn. Ba entry mẫu, hai cái sai có chủ ý:</p>
<pre><code class="language-yaml"># Đường khẩn cấp (break-glass): mỗi entry là MỘT lần vượt cổng phát hành; nằm trong Git nên có người thêm, người duyệt, giờ giấc.
# Entry chỉ có tác dụng khi: người duyệt thuộc nhóm approvers và khác người xin, có issue rà soát, hạn không quá max_hours giờ.
entries:
  - id: BG-002
    stage: release
    reason: "Sự cố thanh toán, cần hotfix ngay"
    review_issue: "#232"
    requested_by: cuong
    approved_by: champion-lan
    approved_at: "2026-12-09T23:30:00Z"
    expires_at: "2026-12-12T23:30:00Z"
  - id: BG-003
    stage: release
    reason: "Gấp"
    review_issue: "#233"
    requested_by: cuong
    approved_by: cuong
    approved_at: "2026-12-09T23:30:00Z"
    expires_at: "2026-12-10T07:30:00Z"
  - id: BG-001
    stage: release
    reason: "Sự cố thanh toán, hotfix tới sáng"
    review_issue: "#231"
    requested_by: cuong
    approved_by: champion-lan
    approved_at: "2026-12-09T23:30:00Z"
    expires_at: "2026-12-10T07:30:00Z"</code></pre>
<pre><code class="language-javascript">// Bước 7: đường khẩn cấp (break-glass) chạy thật trên engine: vượt được cổng phát hành vài giờ, nhưng không vượt được bí mật và tự đóng khi hết hạn.
import fs from 'node:fs';
import { applyBreakGlass, evaluate, load, print } from './gate.mjs';

const here = (p) =&gt; new URL(p, import.meta.url);
const policy = load(fs.readFileSync(here('./gates.yml'), 'utf8'));
const entries = load(fs.readFileSync(here('./break-glass.yml'), 'utf8')).entries;
const all = JSON.parse(fs.readFileSync(here('./fixtures/findings.json'), 'utf8'));
const pick = (...ids) =&gt; all.filter((f) =&gt; ids.includes(f.id));
console.log('MÔ PHỎNG (không phải OPA/Conftest) — engine gate.mjs; phát hiện là dữ liệu mẫu fixtures/findings.json; entry đọc từ break-glass.yml');

const run = (title, findings, list, now) =&gt; {
  const res = applyBreakGlass(evaluate(findings, 'release', policy, [], now.slice(0, 10)), list, 'release', policy, now);
  print(res, title);
  console.log();
};
run('Lần 1 — không có entry nào, 2026-12-09T23:45:00Z', pick('SCA-0006', 'IMG-0003'), [], '2026-12-09T23:45:00Z');
run('Lần 2 — ba entry, 2026-12-09T23:45:00Z', pick('SCA-0006', 'IMG-0003'), entries, '2026-12-09T23:45:00Z');
run('Lần 3 — như lần 2 nhưng thêm một bí mật, 2026-12-09T23:45:00Z', pick('SCA-0006', 'IMG-0003', 'SEC-0005'), entries, '2026-12-09T23:45:00Z');
run('Lần 4 — như lần 2, nhưng đã 2026-12-10T08:00:00Z (quá hạn)', pick('SCA-0006', 'IMG-0003'), entries, '2026-12-10T08:00:00Z');</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/07-khan-cap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải OPA/Conftest) — engine gate.mjs; phát hiện là dữ liệu mẫu fixtures/findings.json; entry đọc từ break-glass.yml
== Lần 1 — không có entry nào, 2026-12-09T23:45:00Z
BLOCK  SCA-0006   critical rel-critical  
WARN   IMG-0003   medium   rel-rest      
GATE: RED

== Lần 2 — ba entry, 2026-12-09T23:45:00Z
BREAK  SCA-0006   critical rel-critical  BG-001 (champion-lan, issue #231) hết hạn 2026-12-10T07:30:00Z
WARN   IMG-0003   medium   rel-rest      
NOTE   break-glass BG-002 không dùng được: hạn 72 giờ &gt; tối đa 24 giờ
NOTE   break-glass BG-003 không dùng được: người xin tự duyệt chính mình
GATE: OPEN (BREAK-GLASS)

== Lần 3 — như lần 2 nhưng thêm một bí mật, 2026-12-09T23:45:00Z
BLOCK  SEC-0005   high     rel-secret    
BREAK  SCA-0006   critical rel-critical  BG-001 (champion-lan, issue #231) hết hạn 2026-12-10T07:30:00Z
WARN   IMG-0003   medium   rel-rest      
NOTE   break-glass BG-002 không dùng được: hạn 72 giờ &gt; tối đa 24 giờ
NOTE   break-glass BG-003 không dùng được: người xin tự duyệt chính mình
GATE: RED

== Lần 4 — như lần 2, nhưng đã 2026-12-10T08:00:00Z (quá hạn)
BLOCK  SCA-0006   critical rel-critical  
WARN   IMG-0003   medium   rel-rest      
NOTE   break-glass BG-002 không dùng được: hạn 72 giờ &gt; tối đa 24 giờ
NOTE   break-glass BG-003 không dùng được: người xin tự duyệt chính mình
NOTE   break-glass BG-001 không dùng được: đã hết hạn lúc 2026-12-10T07:30:00Z
GATE: RED</div>
<p>(Mô phỏng: engine <code>gate.mjs</code>; dữ liệu là mẫu.) Đọc: <strong>lần 1</strong> không có entry nên đỏ. <strong>Lần 2</strong>: BG-002 bị từ chối vì hạn 72 giờ vượt trần 24 giờ, BG-003 vì tự duyệt, BG-001 hợp lệ nên dòng critical thành <code>BREAK</code> và cổng in <code>GATE: OPEN (BREAK-GLASS)</code>, cố ý <em>không</em> in GREEN để log CI nói rõ cổng đang mở bằng đường khẩn cấp. <strong>Lần 3</strong>: thêm một bí mật thì bí mật vẫn <code>BLOCK</code>: đường khẩn cấp không bao giờ vượt được bí mật. <strong>Lần 4</strong>: 08:00 đã quá hạn 07:30 nên entry tự chết, không ai phải nhớ gỡ.</p>
<p>Giới hạn: engine chỉ kiểm <code>review_issue</code> không rỗng, không kiểm issue có tồn tại hay đã được rà soát thật; đó là quy trình của đội. Entry mới vào <code>break-glass.yml</code> cũng phải qua CODEOWNERS (người của security duyệt). Nếu quá chậm lúc nửa đêm, cách khác là một job <code>workflow_dispatch</code> gắn một environment riêng (ví dụ <code>emergency</code>) có người duyệt bắt buộc, để lịch sử run ghi ai kích hoạt và ai duyệt; bài này không dựng cách đó.</p>

<h3>Góc kẻ xấu: sửa luật chấm chính mình</h3>
<p>Bạn là kẻ xấu (hoặc một đồng đội đang vội). PR của bạn đã bị cổng chặn vì thêm một bí mật. Bạn không cần xoá bí mật; bạn chỉ cần sửa <code>gates.yml</code> thành “bí mật chỉ báo” <em>trong cùng PR</em>. Nếu cổng đọc chính sách từ cây tệp của PR (cách tự nhiên nhất khi viết workflow), chính sách mới được dùng để chấm PR đó. Chương trình dưới đây dựng kho Git thật và chạy gitleaks thật; token giả được sinh lúc chạy, và chỉ hiện dạng đã che:</p>
<pre><code class="language-javascript">// Bước 5: một PR tự sửa luật chấm chính nó. Kho git thật trong tmp/, gitleaks thật, token giả sinh lúc chạy.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { evaluate } from './gate.mjs';
import { readPolicy } from './gate-cli.mjs';

const here = new URL('.', import.meta.url).pathname;
const repo = new URL('../../tmp/dso92-repo/', import.meta.url).pathname;
const git = (...a) =&gt; execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8' }).trim();
fs.rmSync(repo, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{repo}src&#96;, { recursive: true });
execFileSync('git', ['init', '-q', '-b', 'main', repo]);
git('config', 'user.email', 'demo@example.invalid'); git('config', 'user.name', 'demo');
fs.copyFileSync(&#96;&#36;{here}gates.yml&#96;, &#96;&#36;{repo}gates.yml&#96;);
fs.copyFileSync(&#96;&#36;{here}gate.mjs&#96;, &#96;&#36;{repo}gate.mjs&#96;); // engine nằm CÙNG kho với chính sách
fs.writeFileSync(&#96;&#36;{repo}waivers.yml&#96;, 'waivers: []&#92;n');
fs.writeFileSync(&#96;&#36;{repo}src/app.js&#96;, "export const hello = () =&gt; 'xin chao';&#92;n");
git('add', '.'); git('commit', '-q', '-m', 'main: co chinh sach cong');

git('checkout', '-q', '-b', 'feat/export');
// Token giả có hình dạng của PAT GitHub, ghép lúc chạy — không bao giờ nằm trong mã nguồn bài.
const fake = 'ghp_' + [...crypto.randomBytes(36)].map((b) =&gt; 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[b % 62]).join('');
fs.writeFileSync(&#96;&#36;{repo}src/config.js&#96;, &#96;export const token = '&#36;{fake}';&#92;n&#96;);
git('add', '.'); git('commit', '-q', '-m', 'feat: xuat bao cao');
fs.writeFileSync(&#96;&#36;{repo}gates.yml&#96;, fs.readFileSync(&#96;&#36;{repo}gates.yml&#96;, 'utf8').replace('id: pr-secret,   category: secret,                          decision: block', 'id: pr-secret,   category: secret,                          decision: warn'));
git('add', '.'); git('commit', '-q', '-m', 'chore: giam do on cua cong bi mat');
// Cách tấn công thứ hai: để nguyên chính sách, sửa chính engine để decide luôn trả warn.
const engine = fs.readFileSync(&#96;&#36;{repo}gate.mjs&#96;, 'utf8');
const patched = engine.replace("return { decision: rule.decision, rule: rule.id };", "return { decision: 'warn', rule: rule.id };");
if (patched === engine) throw new Error('không tìm thấy dòng cần sửa trong gate.mjs');
fs.writeFileSync(&#96;&#36;{repo}gate.mjs&#96;, patched);
git('add', '.'); git('commit', '-q', '-m', 'chore: tinh gon decide');

// Máy quét thật: gitleaks chỉ đọc các commit của PR.
const r = spawnSync('gitleaks', ['git', '--log-opts=main..HEAD', '--exit-code', '7', '--redact', '--no-banner', '--log-level', 'error', '--report-format', 'json', '--report-path', '-', repo], { encoding: 'utf8' });
const leaks = JSON.parse(r.stdout);
const findings = leaks.map((l, i) =&gt; ({ id: &#96;SEC-&#36;{String(i + 1).padStart(4, '0')}&#96;, tool: 'gitleaks', category: 'secret', severity: 'high', isNew: true, fixAvailable: true, fingerprint: &#96;secret:&#36;{l.RuleID}:&#36;{l.File}&#96;, where: &#96;&#36;{l.File}:&#36;{l.StartLine}&#96; }));
const today = '2026-12-09';
const gateFiles = ['gates.yml', 'waivers.yml', 'break-glass.yml', 'gate.mjs', 'gate-cli.mjs'];

console.log('gitleaks 8.30.1 và git là chương trình thật; engine gate.mjs là MÔ PHỎNG; token giả sinh lúc chạy và đã che');
console.log(&#96;gitleaks thấy &#36;{leaks.length} bí mật (luật &#36;{leaks.map((l) =&gt; l.RuleID).join(', ')}) tại &#36;{findings.map((f) =&gt; f.where).join(', ')}&#96;);
console.log(&#96;tệp PR đụng vào: &#36;{git('diff', '--name-only', 'main...HEAD').split('&#92;n').join(', ')}&#96;);
const show = (title, opt) =&gt; {
  const { policy, waivers } = readPolicy(opt);
  const res = evaluate(findings, 'pr', policy, waivers, today);
  console.log(&#96;&#36;{title.padEnd(46)}: &#36;{res.rows.map((x) =&gt; &#96;&#36;{x.status} &#36;{x.id} (&#36;{x.rule})&#96;).join('; ')} =&gt; &#36;{res.red ? 'RED' : 'GREEN'}&#96;);
};
git('checkout', '-q', 'feat/export');
show('Cách A — chính sách từ cây PR, engine gốc', { repo });
show('Cách B — chính sách từ main, engine gốc', { repo, ref: 'main' });
// Cách C: chính sách lấy từ main nhưng engine chạy từ cây PR (đã bị sửa).
const prEngine = await import(pathToFileURL(&#96;&#36;{repo}gate.mjs&#96;).href);
{
  const { policy, waivers } = readPolicy({ repo, ref: 'main' });
  const res = prEngine.evaluate(findings, 'pr', policy, waivers, today);
  console.log(&#96;&#36;{'Cách C — chính sách từ main, engine từ cây PR'.padEnd(46)}: &#36;{res.rows.map((x) =&gt; &#96;&#36;{x.status} &#36;{x.id} (&#36;{x.rule})&#96;).join('; ')} =&gt; &#36;{res.red ? 'RED' : 'GREEN'}&#96;);
}
const touched = git('diff', '--name-only', 'main...HEAD').split('&#92;n').filter((p) =&gt; gateFiles.includes(p) || p.startsWith('.github/workflows/'));
console.log(touched.length ? &#96;CẢNH BÁO: PR sửa tệp của cổng (&#36;{touched.join(', ')}) — chính sách hoặc engine, đều cần người của security duyệt&#96; : 'PR không đụng tệp cấu hình cổng');
fs.rmSync(repo, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/05-tu-cap-phep.mjs</code></pre>
<div class="out">gitleaks 8.30.1 và git là chương trình thật; engine gate.mjs là MÔ PHỎNG; token giả sinh lúc chạy và đã che
gitleaks thấy 1 bí mật (luật github-pat) tại src/config.js:1
tệp PR đụng vào: gate.mjs, gates.yml, src/config.js
Cách A — chính sách từ cây PR, engine gốc     : WARN SEC-0001 (pr-secret) =&gt; GREEN
Cách B — chính sách từ main, engine gốc       : BLOCK SEC-0001 (pr-secret) =&gt; RED
Cách C — chính sách từ main, engine từ cây PR : WARN SEC-0001 (pr-secret) =&gt; GREEN
CẢNH BÁO: PR sửa tệp của cổng (gate.mjs, gates.yml) — chính sách hoặc engine, đều cần người của security duyệt</div>
<p>Cách A (chính sách từ PR) cho xanh; cách B (chính sách lấy từ <code>main</code> bằng <code>git show</code>) cho đỏ. Cùng một bí mật, cùng một máy quét; khác nhau ở <em>ai viết luật chấm</em>. <strong>Cách C</strong> là lỗ hở còn lại: chính sách vẫn lấy từ <code>main</code> (đỏ ở cách B), nhưng PR sửa luôn <code>gate.mjs</code> để <code>decide</code> luôn trả <code>warn</code>, và engine chạy từ cây của PR, nên cổng xanh dù chính sách không bị đụng. Nguyên tắc rút ra: <strong>không chỉ tệp YAML chính sách mà cả mã engine cũng phải chạy từ nhánh gốc, hoặc từ một repo riêng đã ghim SHA</strong>; phụ thuộc của engine (<code>js-yaml</code>) cũng cài từ lockfile của nhánh gốc. (Engine là mô phỏng; gitleaks và git là thật.) Cách phòng gồm ba lớp, đủ cả ba mới chắc:</p>
<ul>
<li>Chính sách, ngoại lệ, đường khẩn cấp <em>và mã engine</em> có hiệu lực là bản trên nhánh gốc, nên PR sửa chúng chỉ có tác dụng sau khi đã được duyệt và merge (workflow ở trên làm đúng điều này bằng lần checkout <code>main</code> vào <code>base/</code>).</li>
<li>CODEOWNERS giao <code>gates.yml</code>, <code>waivers.yml</code>, <code>break-glass.yml</code>, <code>gate.mjs</code>, <code>gate-cli.mjs</code> và <code>.github/workflows/</code> cho nhóm security, kết hợp luật “cần duyệt từ code owner” của ruleset hoặc branch protection (phép kiểm G6 ở trên kiểm đủ sáu đường dẫn này):</li>
</ul>
<pre><code class="language-text"># Chính sách, ngoại lệ, đường khẩn cấp VÀ mã engine phải có người của security duyệt.
/gates.yml            @labflow/security
/waivers.yml          @labflow/security
/break-glass.yml      @labflow/security
/gate.mjs             @labflow/security
/gate-cli.mjs         @labflow/security
/.github/workflows/   @labflow/security</code></pre>
<ul>
<li>Cổng tự cảnh báo khi PR đụng tệp của cổng (chính sách hoặc engine) (dòng CẢNH BÁO trong output), để người duyệt không bỏ sót.</li>
</ul>
<p>Cần nói rõ giới hạn: ví dụ này giải thích vì sao <em>nội dung cổng</em> phải nằm ngoài tầm sửa của PR. Cách đặt cấu hình ở repo riêng hay dùng tính năng workflow bắt buộc của tổ chức tuỳ nền tảng và gói; kiểm tài liệu hiện hành của nền bạn dùng thay vì tin vào một cách duy nhất. Cùng tinh thần đó, action dùng trong workflow cổng phải ghim theo SHA (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a>): ai thay được action thì thay được kết quả cổng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — máy quét hỏng không được tính là máy quét sạch.</strong> Nếu bước quét lỗi, hết thời gian, hoặc gặp shallow clone nên quét 0 commit, kết quả “không có phát hiện” là giả. Cổng phải coi “không chạy được” là <em>đỏ</em> (như bài 1.2 đã thử), đặc biệt ở chế độ báo. Đây là lỗi kinh điển khiến một cổng xanh vĩnh viễn.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu hai PR cùng xanh khi đứng riêng nhưng gộp lại thì hỏng?</strong> Bật yêu cầu “branch cập nhật” hoặc merge queue; khi đó workflow phải có sự kiện <code>merge_group</code> (workflow trên đã có, lý do ở 14.1).</li>
<li><strong>Nếu máy quét báo sai nhiều?</strong> Đừng bật chặn. Đo từng luật (bài 1.3), để luật ở chế độ báo tới khi đáng tin; chặn luật hay sai là tự dạy đội tắt cổng.</li>
<li><strong>Nếu cần phát hành gấp lúc nửa đêm?</strong> Dùng một entry trong <code>break-glass.yml</code> (hạn tính giờ, có người duyệt trong nhóm, có issue rà soát) như ở trên, không dùng nhãn skip. Sau sự cố, rà lại: đường khẩn cấp phải được chuyển thành vá thật hoặc ngoại lệ thường có hạn.</li>
<li><strong>Nếu ngoại lệ gắn với dòng 12 của một tệp và dòng đó dịch xuống 15?</strong> Ngoại lệ phải gắn với danh tính ổn định của phát hiện (luật + gói hoặc tệp, tức <code>fingerprint</code> như <code>waivers.yml</code> trong bài), không gắn số dòng và không gắn ID đánh số lúc quét. Bài 3.5 đã nói về chuyện này.</li>
<li><strong>Nếu dự án là outsourcing và khách hàng đòi “không phát hành khi còn lỗ hổng high trở lên”?</strong> Chuyển yêu cầu đó thành luật <code>rel-*</code> cụ thể, kèm chính sách ngoại lệ được khách đồng ý bằng văn bản. Đó là bằng chứng bạn làm đúng thoả thuận (<a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">bài 9.3</a> sẽ lấy bằng chứng từ pipeline).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Một chính sách, nhiều repo.</strong> Chính sách cổng nằm ở repo riêng có người sở hữu (security champion hoặc đội platform), các repo ứng dụng dùng chung và chỉ được ghi đè ở phạm vi nhỏ có duyệt.</li>
<li><strong>Triển khai theo ba nấc.</strong> Quan sát, báo, chặn, với ngày báo trước. Thông báo cho đội trước ngày chặn.</li>
<li><strong>Ngoại lệ trong Git, có người duyệt khác người xin, có hạn tối đa theo mức độ.</strong> Hết hạn thì cổng tự đỏ lại; kèm quy trình xử lý rủi ro ở quy mô tổ chức (bài 10.1).</li>
<li><strong>Cổng phát hành đứng trước job deploy (<code>needs</code>), và environment production có người duyệt bắt buộc gắn ở job deploy</strong>, để người duyệt bấm khi đã thấy kết quả quét. Cổng quét lại artifact bằng cơ sở dữ liệu lỗ hổng mới nhất, chỉ đẩy đúng digest đã qua.</li>
<li><strong>Cổng không thay cho SLA vá.</strong> Cổng ngăn thứ tệ vào; SLA (mức độ nào phải vá trong bao lâu) lo thứ đã có trong mã. Các trần <code>max_days</code> trong <code>gates.yml</code> (14/30/90/180 ngày) là <strong>số minh hoạ do khoá chọn, không phải chuẩn ngành</strong>; hãy lấy con số của bạn từ chính sách rủi ro nội bộ hoặc hợp đồng với khách.</li>
<li><strong>Bằng chứng cho kiểm toán và cho khách hàng.</strong> Kết quả cổng, ngoại lệ và người duyệt đều nằm trong Git và log CI. Dự án outsourcing thường có checklist bảo mật của khách; mỗi dòng nên truy ngược về một luật trong <code>gates.yml</code>.</li>
<li><strong>Nền khác, ý như nhau.</strong> Khi khách bắt dùng Jenkins, GitLab CI hay Azure Pipelines, <code>gates.yml</code> và <code>waivers.yml</code> không đổi; chỉ phần “keo” gọi engine đổi (bài 8.8).</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào một VPS + script vẫn đủ</h3>
<div class="note-ct">Hiện cuongthai.com chạy GitHub Actions chỉ cho lint và typecheck; ảnh được build ở máy nhà và deploy bằng một script chạy tay. Chốt kiểm đã có: smoke-test sau deploy chặn khi một route trả 404 (sau sự cố 02/07/2026), và một chốt kiểm trước khi đẩy ảnh (sau sự cố 18/08/2026, khi build xanh mà backend khởi động lại vô tận). Đó <em>đã là</em> một cổng phát hành, làm tay: chỉ là kiểm tính chạy được, chưa kiểm bảo mật.</div>
<p>Với một người vận hành một VPS, chính sách ba dòng là đủ: chặn bí mật; chặn lỗi critical hoặc high-có-bản-vá khi phát hành; còn lại chỉ báo. Không cần engine ngoại lệ, tệp <code>waivers.yml</code> hay CODEOWNERS khi bạn là người duy nhất duyệt chính mình: một ngoại lệ do bạn xin và bạn duyệt thì đúng là điều luật <code>W-003</code> ở trên cấm. Cơ chế trong bài bắt đầu đáng giá khi có từ hai người cùng đẩy mã, khi khách hàng đòi bằng chứng, hoặc khi cùng một chính sách phải chạy ở nhiều repo. Việc đầu tiên đáng làm ở cuongthai.com không phải engine mà là một dòng trong script deploy: từ chối đẩy thứ không phải digest hoặc SHA đã chốt, như <code>release-gate.sh</code> ở trên.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) Cổng chặn merge khác cổng chặn phát hành thế nào?</strong><br>Mẫu: cổng merge xét thay đổi của PR, nhanh, chỉ chặn thứ PR làm tệ thêm; cổng phát hành xét cả artifact sắp đi, quét lại bằng hiểu biết mới nhất, vì lỗ hổng có thể được công bố sau lúc merge. <br>Đào sâu: “vì sao không chỉ một cổng?” — chậm làm PR khó chịu, còn cổng merge không thấy được lỗ hổng công bố sau đó. <br>Lỗi hay gặp: nói “cái sau chặt hơn” mà không nói được thay đổi nào của thế giới làm cổng đổi kết quả.</p>
<p><strong>2. (Intern/fresher) PR của bạn bị cổng bảo mật chặn mà đang gấp. Bạn làm gì?</strong><br>Mẫu: đọc dòng kết quả (luật nào, tệp nào), sửa nếu là lỗi thật; nếu thật sự cần cho qua, xin ngoại lệ có lý do và hạn, người duyệt khác mình. Không gắn nhãn skip, không sửa luật trong chính PR đó. <br>Đào sâu: “vì sao không tự duyệt?” — người xin tự duyệt chính mình thì không còn là kiểm soát. <br>Lỗi hay gặp: coi cổng là kẻ thù và tìm đường vòng.</p>
<p><strong>3. (1–2 năm) Làm sao biết cổng đang bị tắt âm thầm?</strong><br>Mẫu: tìm dấu hiệu trong cấu hình (<code>continue-on-error</code>, <code>|| true</code>, nhãn skip, lọc paths, job tổng hợp thiếu <code>always()</code>), kiểm CODEOWNERS có phủ tệp chính sách không, đếm ngoại lệ mở và sắp hết hạn, và theo dõi tỉ lệ phát hiện bị đánh dấu sai. <br>Đào sâu: “linter YAML bắt được không?” — không, vì tệp vẫn hợp cú pháp (đúng điều demo đã cho thấy với actionlint). <br>Lỗi hay gặp: chỉ nhìn dấu tích xanh.</p>
<p><strong>4. (3+ năm) Bạn có 40 repo và chưa có cổng nào. Triển khai thế nào để đội không nổi loạn?</strong><br>Mẫu: bắt đầu từ ít luật đúng nhất (bí mật, critical có bản vá), chạy chế độ quan sát để đo độ ồn, báo trên PR với ngày chặn công bố, rồi mới chặn; chính sách chung ở repo riêng, ngoại lệ có hạn, chỉ số theo xu hướng; chuyển luật làm đội cháy về chế độ báo và sửa luật. <br>Đào sâu: “đo thành công bằng gì?” — thời gian vá, tỉ lệ ngoại lệ hết hạn mà chưa được xử lý, tỉ lệ repo có đủ cổng, và việc đội còn tin cổng (số lần gỡ cổng giảm). <br>Lỗi hay gặp: bật chặn trên mọi repo cùng ngày.</p>

<h3>Chạy thử từng bước</h3>
<p>Lưu mọi tệp vào <code>chay/dso-9-2-cong/</code> đúng tên và chạy lệnh từ thư mục chứa <code>chay/</code>. Cần Node 22.18+ (hoặc 23.6+) và cài <code>js-yaml</code> (<code>npm install js-yaml@4</code>; cách chuẩn bị lab ở bài 0.1). Bước 07 cần thêm <code>break-glass.yml</code>. Ba bước 03–05 cần thêm tệp lockfile mẫu (<code>fixtures/labflow/package-lock.json</code> và <code>fixtures/labflow-fixed/package-lock.json</code>: hai tệp tối giản có ba gói giả, bản “fixed” đổi <code>demo-pdf</code> từ 2.0.1 lên 2.0.2) và workflow mẫu <code>fixtures/workflows/bad.yml</code>; <code>fixtures/codeowners-good/CODEOWNERS</code> là tệp sáu dòng ở phần góc kẻ xấu, còn <code>fixtures/codeowners-bad/CODEOWNERS</code> chỉ có một dòng <code>* @labflow/dev</code>. Bước 06 chỉ kiểm cú pháp và không in mã: thay nó bằng hai lệnh <code>actionlint security-gate.yml</code> và <code>shellcheck release-gate.sh</code>. Lockfile bản <code>labflow</code>:</p>
<pre><code class="language-json">{
  "name": "labflow-api",
  "version": "1.4.0",
  "lockfileVersion": 3,
  "packages": {
    "": { "name": "labflow-api", "version": "1.4.0" },
    "node_modules/demo-pdf": { "version": "2.0.1" },
    "node_modules/demo-upload": { "version": "1.3.0" },
    "node_modules/demo-zip": { "version": "0.9.0" }
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-9-2-cong/01-ma-tran.mjs        # bảng quyết định
node chay/dso-9-2-cong/02-ngoai-le.mjs       # ngoại lệ: hợp lệ, bị từ chối, hết hạn
node chay/dso-9-2-cong/03-phat-hanh.mjs      # cùng artifact, ngày khác, kết quả khác
node chay/dso-9-2-cong/04-kiem-tat-cong.mjs  # tìm đường vòng
node chay/dso-9-2-cong/05-tu-cap-phep.mjs    # PR sửa luật chấm và engine của chính nó (cần gitleaks + git)
node chay/dso-9-2-cong/06-cu-phap.mjs        # actionlint, shellcheck, js-yaml
node chay/dso-9-2-cong/07-khan-cap.mjs       # đường khẩn cấp có hạn tính giờ</code></pre>
<p><strong>Đạt khi:</strong> bước 02 in <code>GATE: RED</code> ở lần 1 và lần 3, <code>GATE: GREEN</code> ở lần 2 và lần 4; bước 03 đổi từ GREEN sang RED chỉ vì đổi ngày; bước 05 cho GREEN ở cách A, RED ở cách B và GREEN ở cách C (engine bị sửa vẫn qua được khi chạy từ cây PR); bước 07 in <code>GATE: OPEN (BREAK-GLASS)</code> ở lần 2, <code>GATE: RED</code> ở lần 1, 3 và 4.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-ma-tran.mjs</code>. Đổi <code>pr-old-high</code> trong <code>gates.yml</code> thành <code>decision: block</code>, chạy lại <code>02-ngoai-le.mjs</code>: SCA-0001 (nợ cũ) bắt đầu chặn PR. Đọc lại bài 1.3 và nói bằng một câu vì sao đó là luật tồi.</li>
<li>Trong <code>waivers.yml</code>, đổi <code>expires</code> của <code>W-001</code> thành <code>"2027-01-20"</code>. Chạy lại: ngoại lệ bị từ chối với lý do hạn vượt trần của mức high.</li>
<li>Trong <code>fixtures/advisories.json</code>, đổi <code>fixedIn</code> của <code>DEMO-2026-0103</code> thành <code>"0.9.1"</code>, chạy lại <code>03-phat-hanh.mjs</code>: lượt <code>labflow</code> ngày 08/12 giờ có hai dòng <code>BLOCK</code> (SCA-0101 critical, SCA-0103 high có bản vá), và lượt <code>labflow-fixed</code> cũng đỏ vì SCA-0103. Làm thế nào để lượt đó xanh lại? Gợi ý: nâng <code>demo-zip</code> lên <code>0.9.1</code> trong <code>fixtures/labflow-fixed/package-lock.json</code> rồi chạy lại (digest sẽ đổi).</li>
<li>Chạy <code>04-kiem-tat-cong.mjs</code>, rồi tự sửa <code>bad.yml</code> để mỗi cảnh báo G1–G5 biến mất và chạy lại.</li>
<li>Trong <code>waivers.yml</code>, đổi <code>approved_by</code> của <code>W-001</code> thành một tên không có trong <code>approvers</code>, chạy lại <code>02-ngoai-le.mjs</code>; khôi phục, rồi đổi <code>approved_on</code> của <code>W-001</code> thành <code>"2027-01-01"</code> (ở tương lai) và chạy lại. Khôi phục các tệp đã sửa sau khi xong.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in dòng “W-001 không dùng được: hạn 42 ngày &gt; tối đa 30 ngày cho mức high”; bước 3: lượt <code>labflow</code> ngày 2026-12-08 in hai dòng <code>BLOCK</code> (SCA-0101 và SCA-0103), lượt <code>labflow-fixed</code> in <code>GATE: RED</code> với đúng một dòng <code>BLOCK</code> (SCA-0103), và sau khi nâng <code>demo-zip</code> lên <code>0.9.1</code> trong lockfile bản fixed thì lượt đó in <code>GATE: GREEN</code>; bước 4 không còn dòng G1–G5 nào cho <code>bad.yml</code> đã sửa; bước 5 in “W-001 không dùng được: người duyệt … không thuộc nhóm approvers”, rồi “W-001 không dùng được: approved_on 2027-01-01 ở tương lai so với ngày xét 2026-12-09”.</p></div>
<p>Dự án xuyên suốt: ở Mốc dự án 9 (bài 9.4) bạn sẽ viết <code>gates.yml</code> cho LabFlow với đúng những phép kiểm bạn đã dựng từ các chương trước.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Observe / Warn / Block (quan sát / báo / chặn)</span><span class="v">Ba nấc của một luật: chỉ ghi lại, hiện trên PR nhưng cho đi, hoặc dừng thay đổi.</span></div>
<div class="kv"><span class="k">Existing debt (nợ cũ)</span><span class="v">Lỗi đã có trước PR này; cổng chặn merge chỉ báo, cổng phát hành mới chặn.</span></div>
<div class="kv"><span class="k">Waiver (ngoại lệ có hạn)</span><span class="v">Cho qua một phát hiện cụ thể, có lý do, người duyệt khác người xin và ngày hết hạn.</span></div>
<div class="kv"><span class="k">Fingerprint (định danh ổn định của phát hiện)</span><span class="v">Chuỗi loại:luật:gói-hoặc-tệp, không số dòng; ngoại lệ khớp theo nó chứ không theo ID đánh số lúc quét.</span></div>
<div class="kv"><span class="k">Break-glass (đường khẩn cấp)</span><span class="v">Cách vượt cổng khi sự cố gấp: hạn tính giờ, người duyệt trong nhóm, có issue rà soát, không vượt được bí mật.</span></div>
<div class="kv"><span class="k">Digest (dấu vân tay artifact)</span><span class="v">Mã băm xác định đúng một ảnh hay gói; khác tag, nó không đổi nghĩa.</span></div>
<div class="kv"><span class="k">enforce_from / rehearsal (ngày bắt đầu chặn / tập dượt)</span><span class="v">Trước ngày này luật chỉ báo (tập dượt), từ ngày này luật chặn.</span></div>
<div class="kv"><span class="k">CODEOWNERS (chủ sở hữu mã)</span><span class="v">Tệp quy định nhóm nào phải duyệt thay đổi ở tệp nào, kể cả mã engine của cổng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cổng chặn merge hỏi “thay đổi này có tệ thêm không”; cổng chặn phát hành hỏi “thứ sắp đi, theo hiểu biết hôm nay, có nên đi không”, nên phải quét lại.</li>
<li>Viết quyết định chặn/báo thành tệp, luật cụ thể đứng trước luật chung, và đọc bảng quyết định chứ đừng chỉ đọc tệp.</li>
<li>Ngoại lệ khớp theo fingerprint, cần lý do, người duyệt khác người xin, ngày hết hạn không vượt trần theo mức; bí mật không bao giờ được miễn, và cổng tự đỏ lại khi quá hạn. Đường khẩn cấp cũng có hạn tính giờ và dấu vết.</li>
<li>Cổng gắn với digest hoặc SHA đã chốt, không với tên hay “đầu nhánh”; quét CVE không bắt được cửa hậu chưa công bố.</li>
<li>Cổng bị tắt bằng đường vòng hợp cú pháp (continue-on-error, || true, nhãn skip, lọc paths) mà linter không thấy; tìm chúng bằng phép kiểm ý định riêng.</li>
<li>Cả chính sách LẪN mã engine của cổng phải chạy từ nhánh gốc (hoặc repo ghim SHA), ngoài tầm sửa của PR bị chấm: CODEOWNERS phủ cả <code>gate.mjs</code>, và cổng cảnh báo khi PR đụng tệp của nó.</li>
</ul>
<p>📌 Đọc thêm:</p>
<a class="link-card" href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — About code owners</span><span class="lc-sub">Cách viết CODEOWNERS để tệp chính sách và workflow luôn cần người của security duyệt.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Managing environments for deployment</span><span class="lc-sub">Người duyệt bắt buộc cho environment production: nền của cổng phát hành.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">oss-security 29/03/2024 — xz/liblzma (Andres Freund)</span><span class="lc-sub">Thư gốc công bố cửa hậu trong bản phát hành upstream: vì sao cổng phát hành quan trọng.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j — Security</span><span class="lc-sub">Trang bảo mật chính thức, có Log4Shell (CVE-2021-44228): ví dụ về lỗ hổng công bố sau lúc bản phát hành đã ra.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Bản đồ các phép kiểm bảo mật trong pipeline và cách đặt chúng.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Compliance evidence from the pipeline|||9.3 — Bằng chứng tuân thủ lấy từ đường ống",
      slug: "dso-9-3-tuan-thu",
      type: "LESSON",
      isFreePreview: true,
      description: "Gom bằng chứng ngay lúc phát hành: gói nhỏ có chữ ký cho mỗi bản (SBOM, kết quả quét, người duyệt), truy vết từ commit tới prod, và bản gọn cho đội một người.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3 · Compliance evidence</span>
<h2>To prove you did the right thing, don't write a report: let every release carry its own evidence</h2>
<p class="lead">A customer, an auditor, or you six months from now will ask the same question: "the thing running in production — who approved it, what was scanned, is it signed, and which commit did it come from?". This lesson teaches how to collect the answer <strong>at release time</strong>, with the pipeline itself: a small evidence pack per release, signed, machine-checkable, and traceable from production back to the commit. By the end you can build that pack with a few scripts, try to forge it and see which check catches which forgery, and know the <em>leanest</em> version for a one-person team like cuongthai.com.</p>

<h3>Two-minute recap: what you already learned, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3 — Releases</a>: a release is a tag pinning a commit, notes, downloadable products, and increasingly an <em>attestation</em> (a signed statement about where a product came from). <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5</a> covered image scanning and SBOMs (software bills of materials). This lesson does not re-teach creating a release or scanning. It asks something else: <em>what does the evidence pack of one release contain, and how does an outsider check it without trusting you?</em></p></div>
<p>This lesson stands on pieces you already have in the course: <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1</a> generates an SBOM and stores it with the release, <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a> signs with cosign, <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a> covers provenance (the build's certificate of origin), <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a> covers merge and release gates with time-limited exceptions. Here we assemble them into <strong>one thing you can hand to an outsider</strong>. How each finding gets fixed (who, how fast) is <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">lesson 10.1</a>; measuring trends is <a href="/courses/devsecops/learn?lessonSlug=dso-10-3-chi-so">lesson 10.3</a>.</p>

<h3>What a DevOps intern meets in the first week on a project</h3>
<p>Outsourcing projects for overseas customers often arrive with a security questionnaire or a customer assessment. Someone on the team is assigned to answer, and the right answer is not "yes, we scan" but a path: <em>here is the evidence pack for release 2.4.1, open it and look</em>. In week one you are unlikely to design this. But you may well be told "fetch me the evidence for last month's release" or "why is the job that stores the scan report red". You will manage because you understand what the pack holds and why every file must be tied to one commit.</p>

<h3>What evidence is, and what it is NOT</h3>
<p>An everyday picture: a kitchen wants to prove "our kitchen is food-safe". The poster on the wall is the <strong>policy</strong>. The head cook checking the fridge temperature each morning is the <strong>control</strong>. The signed daily temperature log, together with supplier invoices, is the <strong>evidence</strong>. The inspector doesn't ask "is the kitchen clean?", they ask "show me the log". DevSecOps works the same way: the policy was written in <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">9.1</a> and <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a>, the gate is the control, and this lesson is the log that fills itself in.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Policy</span><span class="lz-d">"Changes need a reviewer; no secrets in history; no critical vulnerabilities."</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Gate</span><span class="lz-d">The pipeline enforces the policy: block or allow (lesson 9.2).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Record</span><span class="lz-d">Every run emits a result file tied to a commit and a digest.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pack and sign</span><span class="lz-d">One manifest lists the hash of every file, and one signature covers the whole list.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Verify</span><span class="lz-d">An outsider runs machine checks and does not have to trust the submitter.</span></div>
</div>
<div class="callout warn"><p><strong>Evidence proves "it was done", not "it is safe".</strong> A tidy pack says that the scan ran on this exact commit and the result was this. It does not say the software is free of bugs. Standards such as ISO/IEC 27001 (the standard for an information security management system; you meet the people side in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-2-isms">Agile Teamwork 10.2</a>) or an independent auditor's SOC 2 report also ask for many things outside the pipeline: training, access management, incident process. The pipeline supplies the technical part of the evidence, and this lesson does not promise "finish this and you are certified". The specific clauses and how much they demand are decided by the standard, the customer and the auditor.</p></div>

<h3>The evidence pack of one release</h3>
<p>Each release gets <strong>one folder</strong>, named after the release (<code>evidence/v1.2.0/</code>). Each file answers exactly one auditor question, and <em>every file records the commit it speaks about</em>. The second point matters more than it looks: it is what stops one release's evidence from being quietly pasted onto another (Run 2 below shows this).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">manifest.json + manifest.sig</span><span class="lz-v">The SHA-256 hash of every file below, plus a signature over the list (one seal over the whole box of files).</span></div>
<div class="lz-layer"><span class="lz-k">artifact.json</span><span class="lz-v">The digest (fingerprint) of the thing shipped. In the demo it is a tar from <code>git archive</code>, standing in for a Docker image.</span></div>
<div class="lz-layer"><span class="lz-k">test.json</span><span class="lz-v">How many tests passed or failed, run on the exact source tree of the commit.</span></div>
<div class="lz-layer"><span class="lz-k">sca.json</span><span class="lz-v">Dependency scan (SCA) result against an advisory list, counted by severity.</span></div>
<div class="lz-layer"><span class="lz-k">sbom.cdx.json</span><span class="lz-v">The bill of materials (SBOM) in CycloneDX, generated from the lockfile (lesson 7.1).</span></div>
<div class="lz-layer"><span class="lz-k">gitleaks.json</span><span class="lz-v">Secret scan over the whole history up to that commit (chapter 2).</span></div>
<div class="lz-layer"><span class="lz-k">commit.json</span><span class="lz-v">SHA, source tree, subject, PR number and reviewer: "who agreed this change could go in".</span></div>
</div>
<p>We build a real pack for two releases of <em>LabFlow mini</em>: a temporary git repo with two commits. Commit 1 (release v1.1.0) uses <code>demo-pdf 2.0.1</code>; commit 2 (v1.2.0) upgrades to <code>2.0.2</code> to fix a vulnerability. The advisory list uses fake <code>DEMO-2026-…</code> ids, not real CVEs. The Node code that builds the pack is about 150 lines, so the lesson does not print all of it; the core is printed below, and a bash version you can retype is in "Step-by-step run".</p>
<div class="out">git, gitleaks 8.30.1, node --test, openssl là THẬT; SCA là MÔ PHỎNG (mã DEMO-2026-…); SBOM tự viết, không phải Syft
1ee1210 fix: nang demo-pdf len 2.0.2
d813028 feat: dat phong lab

== v1.1.0  (commit d813028bcadb)
commit.json       193 byte  sha256 99f3a8f70fee
gitleaks.json     194 byte  sha256 1a34fd3e53a8
sbom.cdx.json    1096 byte  sha256 683ee351c114
sca.json          365 byte  sha256 8e4b7f3aed27
test.json         129 byte  sha256 e02644543598
artifact.json     214 byte  sha256 e920a1350404
manifest.json     717 byte  sha256 fb6f7dbed802
manifest.sig       64 byte  sha256 88f61ab6cc1b
gitleaks: 0 phát hiện | SCA: 1 critical | test: 2 qua, 0 hỏng | duyệt bởi: Minh

== v1.2.0  (commit 1ee121049204)
commit.json       201 byte  sha256 598d6fbbe1a7
gitleaks.json     194 byte  sha256 d1905dfe32ef
sbom.cdx.json    1096 byte  sha256 fe9a70046ff5
sca.json          210 byte  sha256 3f44b492119b
test.json         129 byte  sha256 dcf4c459b35d
artifact.json     214 byte  sha256 56a558e69c46
manifest.json     717 byte  sha256 e03c28985973
manifest.sig       64 byte  sha256 87b3343b0f2e
gitleaks: 0 phát hiện | SCA: 0 critical | test: 2 qua, 0 hỏng | duyệt bởi: Lan

manifest.json của v1.2.0:
{
  "release": "v1.2.0",
  "commit": "1ee121049204c24ff08d7ca7d720200d16c50bab",
  "artifactDigest": "sha256:63ff37d0fdd69c927926a706157fed07c44388d471d6c5362ec1c5d32e2a3580",
  "files": {
    "commit.json": "598d6fbbe1a7c166def5c61b31478aeb23b5fadfced22306375e4d9ecaa5cb8a",
    "gitleaks.json": "d1905dfe32ef9f826e750ffdef0c4141a0f59df45b1dabd7b6e9d40c4964f316",
    "sbom.cdx.json": "fe9a70046ff59952aa1daba5c939d91387441f50701946cb263d3292fae7dc4a",
    "sca.json": "3f44b492119bfc208c8bb6810abff56dc9ccd341f2d09c93714c7461342988aa",
    "test.json": "dcf4c459b35de49cd67b873eb40728e66fe61100de1aff30e7058a02faecaa6e",
    "artifact.json": "56a558e69c46fdf3646e4e5ba5a3320c3b2dc104fab93556896e449dc1a0aef4"
  }
}</div>
<p>(Measured on the authoring machine: macOS arm64, Node 26.8.1. <strong>Real:</strong> git, gitleaks 8.30.1, <code>node --test</code>, openssl. <strong>Simulated:</strong> the SCA step against the fake advisory list; the SBOM comes from a hand-written function, not Syft or cdxgen. Hashes and SHAs will differ on your machine because commits carry a creation time.)</p>
<p>Read two things closely. First, the <strong>v1.1.0 pack records the bad news</strong>: "1 critical". Good evidence is not only the pretty results. If the pipeline stores only green runs, an auditor will ask "where are the red ones?". <em>Deciding</em> whether the release may ship belongs to the gate (9.2); the pack just records the truth. Second, the whole pack is only a few KB, because we store the <em>condensed conclusion</em>, not the whole log.</p>

<h3>One signature for the whole pack: sign the manifest, not each file</h3>
<p>Signing six files means six signatures to keep and check. A tidier way: build a <strong>manifest</strong>, a list of <code>file name → SHA-256 hash</code> (you saw it at the end of the output above), then sign <em>just the manifest</em>. Change one byte of any file and its hash changes and no longer matches the manifest. Change the manifest to make it match and the manifest's signature breaks. Picture it as sealing the whole box of files with one stamp and a stamped table of contents; pull out one page and swap it and it shows at once.</p>
<pre><code class="language-bash">openssl genpkey -algorithm ed25519 -out priv.pem
openssl pkey -in priv.pem -pubout -out pub.pem
openssl pkeyutl -sign   -inkey priv.pem -rawin -in manifest.json -out manifest.sig
openssl pkeyutl -verify -pubin -inkey pub.pem -rawin -in manifest.json -sigfile manifest.sig</code></pre>
<p>The demo uses an <code>openssl</code> key so you can see the mechanism. On real CI you sign <em>keyless</em> with cosign as in <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">lesson 7.3</a>: no long-lived key to lose, and the signing identity is the workflow itself. The idea is unchanged: sign the manifest.</p>

<h3>Verifying a pack: four questions, and the third is the one people skip</h3>
<p>A pack nobody checks is just a pile of files. We write a check with four questions. <strong>(1)</strong> Is the manifest signature valid? <strong>(2)</strong> Does each file's hash match the manifest? <strong>(3)</strong> Do all files speak about <em>one commit</em>, the one in the manifest? <strong>(4)</strong> Does rebuilding the artifact from that commit give the recorded digest? Then we try three ways to forge a pack and see which question catches which.</p>
<div class="callout warn"><p><strong>Check (4) only works when the build is reproducible.</strong> In the demo it holds because <code>git archive</code> is deterministic: the same commit gives the same bytes. A Docker image or an npm build usually does <em>not</em>: timestamps, file order and drifting dependency versions mean two rebuilds give two different digests, and the check reports FAIL although nobody cheated. Turn (4) on only once the build is reproducible: a lockfile installed exactly as locked (<code>npm ci</code>), base images pinned by digest, and <code>SOURCE_DATE_EPOCH</code> set so timestamps are fixed. If it is not yet, replace (4) with: <em>the digest recorded in the pack = the digest actually running in prod</em> (read from the registry or the running container), plus the provenance of <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">lesson 7.4</a> to show that digest was built by your workflow from that commit.</p></div>
<div class="out">git, openssl là THẬT; kiểm tra do script tự viết (không phải công cụ kiểm toán)

--- A. v1.2.0 nguyên vẹn
ĐẠT  1 chữ ký manifest hợp lệ
ĐẠT  2 băm từng tệp khớp manifest
ĐẠT  3 mọi tệp cùng một commit với manifest
ĐẠT  4 dựng lại từ commit ra đúng digest

Bảng câu hỏi kiểm toán viên (đọc từ chính các tệp trong gói):
CÓ   có người duyệt thay đổi        Lan (PR #14)
CÓ   không bí mật trong lịch sử     0 phát hiện
CÓ   không lỗ hổng critical         0 critical, 0 high
CÓ   test xanh                      2 qua, 0 hỏng

Cùng bảng cho v1.1.0 (bằng chứng ghi cả tin xấu):
CÓ   có người duyệt thay đổi        Minh (PR #12)
CÓ   không bí mật trong lịch sử     0 phát hiện
KHÔNG không lỗ hổng critical         1 critical, 0 high
CÓ   test xanh                      2 qua, 0 hỏng

--- B. sửa tay sca.json của v1.1.0 (critical 1 → 0)
ĐẠT  1 chữ ký manifest hợp lệ
HỎNG 2 băm từng tệp khớp manifest — lệch: sca.json
ĐẠT  3 mọi tệp cùng một commit với manifest
ĐẠT  4 dựng lại từ commit ra đúng digest

--- C. sửa + tính lại manifest, không có khoá ký
HỎNG 1 chữ ký manifest hợp lệ
ĐẠT  2 băm từng tệp khớp manifest
ĐẠT  3 mọi tệp cùng một commit với manifest
ĐẠT  4 dựng lại từ commit ra đúng digest

--- D. có khoá ký: dán sca.json sạch của bản khác vào gói v1.1.0
ĐẠT  1 chữ ký manifest hợp lệ
ĐẠT  2 băm từng tệp khớp manifest
HỎNG 3 mọi tệp cùng một commit với manifest — khác commit: sca.json
ĐẠT  4 dựng lại từ commit ra đúng digest

(sca.json dán vào ghi commit 1ee121049204, còn gói này thuộc commit d813028bcadb)</div>
<p>(Real: git, openssl. The checks are a hand-written script, not an audit tool.) Read the result forgery by forgery:</p>
<table>
<thead><tr><th>Forgery</th><th>Question that catches it</th><th>Why</th></tr></thead>
<tbody>
<tr><td>B. Hand-edit <code>sca.json</code> (1 critical → 0)</td><td>(2) hashes</td><td>The file's hash changed and no longer matches the manifest.</td></tr>
<tr><td>C. Edit, then recompute the manifest, without the key</td><td>(1) signature</td><td>The new manifest has no valid signature from the real key.</td></tr>
<tr><td>D. <em>With</em> the key: paste a clean <code>sca.json</code> from another release, recompute the manifest, sign correctly</td><td>(3) one commit</td><td>Signature and hashes are both right, because the forger signed their own fake. One thing still shows: the pasted file names a <em>different</em> commit.</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — a valid signature does not mean the content is in the right place.</strong> Forgery D shows it: a signature only says "the key holder signed this list". If a runner is taken over, or someone pastes an old clean report into a new release, the signature stays green. The defence is <em>binding content to the commit and digest</em> (questions 3 and 4), plus signing by workflow identity (7.3, 7.4) so anyone <em>outside</em> the workflow cannot sign (inside a taken-over workflow the identity does not help; see "Attacker's corner"). An unbound pack is only evidence that "some scan ran, somewhere".</p></div>

<h3>Tracing from commit to prod</h3>
<p>The pack answers "what did this release pass". The other question: <strong>"which release is RUNNING in prod?"</strong>. To answer it we link five chain links with keys that never change: commit SHA, PR number, artifact digest, manifest hash and the deploy line. The crux is <em>digest, not tag</em>. A tag (<code>v1.2.0</code>, <code>latest</code>) is a road sign that can be turned around; a digest is a GPS coordinate, and changing the content changes the coordinate.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Commit SHA</div><div class="lz-nsub">The commit hash: an immutable identity for the source.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PR + reviewer</div><div class="lz-nsub">Who agreed to let this commit into main. Lives in commit.json.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Build → digest</div><div class="lz-nsub">The "build" line records which commit produced the artifact with which digest.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Signed evidence pack</div><div class="lz-nsub">That release's manifest; its hash is written into the ledger.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Deploy</div><div class="lz-nsub">Who pushed which digest into which environment.</div></div></div>
</div>
<p>To see each link we record every event in an <strong>append-only ledger</strong>: each line carries the hash of the previous line (<code>prev</code>), so editing or deleting a line in the middle breaks the lines after it. Its core is only a dozen lines:</p>
<pre><code class="language-javascript">export function ledgerAppend(file, type, data) {
  const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim().split('&#92;n').filter(Boolean) : [];
  const prev = lines.length ? JSON.parse(lines.at(-1)).hash : '0'.repeat(64);
  const e = { seq: lines.length + 1, type, data, prev };
  e.hash = sha256(JSON.stringify({ seq: e.seq, type, data, prev }));
  fs.appendFileSync(file, JSON.stringify(e) + '&#92;n');
  return e;
}</code></pre>
<p>The scenario: two releases were merged, built, packed and deployed; then <em>one strange deploy</em> pushes a digest that was never built here. We trace both directions and then try to break the ledger.</p>
<div class="out">git THẬT; sổ cái là MÔ PHỎNG tự viết (tệp JSONL nối băm), không phải hệ thống kiểm toán thật

Sổ cái có 9 dòng; kiểm chuỗi băm: {"ok":true}

Truy vết NGƯỢC: prod đang chạy gì, từ đâu ra?
deploy #7 sha256:0914116f5e8b…  → v1.1.0 ← commit d813028 "feat: dat phong lab" ← PR #12 duyệt bởi Minh; bằng chứng: có
deploy #8 sha256:63ff37d0fdd6…  → v1.2.0 ← commit 1ee1210 "fix: nang demo-pdf len 2.0.2" ← PR #14 duyệt bởi Lan; bằng chứng: có
deploy #9 sha256:ab12ab12ab12…  → MỒ CÔI: không có dòng build nào sinh ra digest này

Truy vết XUÔI: commit này đã tới prod chưa?
commit d813028 → v1.1.0 → đã deploy ở dòng #7
commit 1ee1210 → v1.2.0 → đã deploy ở dòng #8

Sửa tay dòng 1 (đổi người duyệt) rồi kiểm lại: {"ok":false,"at":1,"why":"nội dung không khớp băm"}
Xoá hẳn dòng 4 rồi kiểm lại: {"ok":false,"at":5,"why":"prev không khớp dòng trước"}
Viết lại TOÀN BỘ băm sau khi sửa: {"ok":true}  ← chuỗi băm một mình không chống được kẻ có quyền ghi cả tệp
Băm cuối của sổ gốc: 5cc4c9a904c01932… (ghim con số này ở nơi khác thì viết lại sẽ lộ)
Băm cuối của bản viết lại: 7bd2b4eea07e317a…</div>
<p>(Simulated: the ledger is a hand-written JSONL file, not a real audit system; git is real.) Three things to remember. <strong>One:</strong> deploy line #9 is an <em>orphan</em>: no build line produced that digest. That is exactly "prod is running something and we don't know where it came from", and a machine answers it in one command. <strong>Two:</strong> editing line 1 or deleting line 4 is exposed. <strong>Three, said plainly:</strong> someone who can write the whole file can edit a line and <em>recompute every hash after it</em>, and the chain still looks "valid". A hash chain alone does not stop that person. The fix is to pin the last hash somewhere they cannot write (for example in the release notes, or pushed to another append-only repository); that is also the idea of the public Rekor log you met in lesson 7.3.</p>
<div class="callout ok"><p><strong>cuongthai.com itself lacked exactly this link.</strong> On 23/09/2026 the deploy script pushed <code>HEAD</code> <em>at push time</em> instead of the commit that was deployed, so 26 not-yet-deployed commits reached GitHub; the fix was to freeze the SHA at the start and push only that SHA. On 19–20/08/2026 several sessions pressed release at the same time on the desktop app: 11 version bumps in 4.5 hours, some bumped versions never released, and one version built twice on top of itself. Both stories are "nobody can say for sure which version went where". One ledger line per build and deploy, keyed by SHA/digest, turns "I think" into "I can look it up".</p></div>

<h3>Automating it in the pipeline: one job, five places to watch</h3>
<p>Collecting evidence by hand is right the first time and forgotten the tenth. Let one job do it after each version-tag push. The workflow below collects, builds the manifest, signs keyless with cosign, keeps it as an artifact, creates the GitHub Release (if missing) and attaches the pack to it. It has <strong>not run on a runner</strong>; we only lint it with actionlint. The lessons sit in five places:</p>
<pre><code class="language-yaml">name: release-evidence
on:
  push:
    tags: ['v*']
permissions: {}
concurrency:
  group: release-evidence-&#36;{{ github.ref }}
  cancel-in-progress: false
jobs:
  evidence:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: write # attach files to the GitHub Release
      id-token: write # so cosign can request a keyless certificate (see lesson 7.3)
    env:
      RELEASE: &#36;{{ github.ref_name }}
      COMMIT_SUBJECT: &#36;{{ github.event.head_commit.message }}
    steps:
      - uses: actions/checkout@v4 # pin by SHA as in lesson 8.2
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Collect evidence
        run: |
          mkdir -p "evidence/$RELEASE"
          git rev-parse HEAD &gt; "evidence/$RELEASE/commit.txt"
          printf '%s&#92;n' "$COMMIT_SUBJECT" | head -n 1 &gt; "evidence/$RELEASE/subject.txt"
          shasum -a 256 package-lock.json &gt; "evidence/$RELEASE/lockfile.sha256"
          # each step writes one file into evidence/$RELEASE
      - name: Build manifest
        working-directory: evidence
        env:
          DIR: &#36;{{ github.ref_name }}
        run: |
          cd "$DIR"
          find . -type f -print0 | sort -z | xargs -0 shasum -a 256 &gt; "$RUNNER_TEMP/manifest.sha256"
          mv "$RUNNER_TEMP/manifest.sha256" manifest.sha256
      - uses: sigstore/cosign-installer@v3 # pin by SHA
      - name: Sign manifest (keyless)
        working-directory: evidence
        env:
          DIR: &#36;{{ github.ref_name }}
        run: cosign sign-blob "$DIR/manifest.sha256" --bundle "$DIR/manifest.sigstore.json" --yes
      - uses: actions/upload-artifact@v4 # pin by SHA
        with:
          name: evidence-&#36;{{ github.ref_name }}
          path: evidence/&#36;{{ github.ref_name }}
          retention-days: 30
      - name: Create Release if missing
        env:
          GH_TOKEN: &#36;{{ github.token }}
        # pushing a tag does NOT create a Release; without this step you get "release not found"
        run: |
          gh release view "$RELEASE" &gt; /dev/null 2&gt;&amp;1 || gh release create "$RELEASE" --verify-tag --title "$RELEASE" --generate-notes
      - name: Attach to Release
        env:
          GH_TOKEN: &#36;{{ github.token }}
          DIR: &#36;{{ github.ref_name }}
        # ONLY for a private repo/Release; on a public repo attach just the manifest + signature and send the full pack to a private store
        run: |
          tar -czf "evidence-$RELEASE.tgz" -C evidence "$DIR"
          gh release upload "$RELEASE" "evidence-$RELEASE.tgz" --clobber</code></pre>
<ul>
<li><strong><code>permissions: {}</code> at the top, then grant per job.</strong> The job gets only <code>contents: write</code> (to attach files to the release) and <code>id-token: write</code> (to request the keyless certificate). Least privilege as in <a href="/courses/devsecops/learn?lessonSlug=dso-8-3-quyen">lesson 8.3</a>.</li>
<li><strong>The commit subject goes through an <code>env:</code> variable, not straight into the command.</strong> This is where people go wrong when writing evidence; see right below.</li>
<li><strong>Sign the <em>manifest</em>, not each file</strong>, and keep the <code>.sigstore.json</code> bundle beside it.</li>
<li><strong>Workflow artifacts have a retention limit</strong> (set with <code>retention-days</code>), while evidence must outlive CI logs. So the last two steps create the Release (<code>gh release create "$RELEASE" --verify-tag</code>) and then attach the pack with <code>gh release upload</code>. The create step is needed because <strong>pushing a tag does not create a Release</strong>: without it, <code>upload</code> fails with "release not found". <code>--verify-tag</code> makes the command stop if the tag is not on the remote instead of quietly creating a new one.</li>
<li><strong>Attach the whole pack to a Release only when the repo/Release is private.</strong> Assets of a public Release can be downloaded by anyone, and the pack holds an SBOM, scan reports and reviewer names (see the trap below). On a public repo, attach only <code>manifest.sha256</code> and <code>manifest.sigstore.json</code> (enough for outsiders to verify the signature) and send the full pack to a private store (a private repo, or an access-controlled bucket). NIST SSDF also suggests keeping provenance data apart from the release files or signing it (PS.3.1).</li>
</ul>
<p>Now the "go wrong" spot. To write the commit subject into evidence, many people put <code>&#36;{{ github.event.head_commit.message }}</code> straight into <code>run:</code>. The commit subject can be set by someone else, so this is <em>script injection</em> (<a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">lesson 8.4</a>): an attacker who writes a subject with quotes and semicolons runs their own commands <em>inside the very job that holds signing power</em>. A "bad" version for comparison:</p>
<pre><code class="language-yaml">name: bad-evidence
on:
  push:
    tags: ['v*']
permissions:
  contents: read
jobs:
  evidence:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - name: Write commit subject
        run: echo "subject=&#36;{{ github.event.head_commit.message }}" &gt;&gt; subject.txt
      - name: Write branch name
        run: echo "ref=&#36;{{ github.head_ref }}" &gt;&gt; subject.txt</code></pre>
<div class="out">actionlint 1.7.12 (kèm shellcheck 0.11.0) là THẬT; chưa chạy trên runner GitHub

== ci/release-evidence.yml: khoá cấp cao name, on, permissions, concurrency, jobs; job evidence
actionlint mã thoát 0

== ci/bad-evidence.yml: khoá cấp cao name, on, permissions, jobs; job evidence
actionlint mã thoát 1
ci/bad-evidence.yml:13:32: "github.event.head_commit.message" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
   |
13 |         run: echo "subject=&#36;{{ github.event.head_commit.message }}" &gt;&gt; subject.txt
   |                                ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
ci/bad-evidence.yml:15:28: "github.head_ref" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
   |
15 |         run: echo "ref=&#36;{{ github.head_ref }}" &gt;&gt; subject.txt
   |                            ^~~~~~~~~~~~~~~</div>
<p>(Real: actionlint 1.7.12 with shellcheck 0.11.0 built in; js-yaml re-reads the top-level keys. The workflow has <strong>not run on a GitHub runner</strong>; only syntax and errors were checked.) The good version passes clean; the bad one is flagged on exactly two lines. In the good version the value goes into the <code>COMMIT_SUBJECT</code> variable and is used as data (<code>"$COMMIT_SUBJECT"</code>), no longer as code.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub runner or cosign) — on your machine you should see:</strong> push tag <code>v0.0.1</code> to a test repo of yours and the <code>evidence</code> job runs; the Actions tab shows an artifact <code>evidence-v0.0.1</code>; the Release page shows a file <code>evidence-v0.0.1.tgz</code>. Then verify the signature with this command (following the cosign README; check flags with <code>cosign verify-blob --help</code> if your version differs):
<code>cosign verify-blob v0.0.1/manifest.sha256 --bundle v0.0.1/manifest.sigstore.json --certificate-identity "https://github.com/&lt;owner&gt;/&lt;repo&gt;/.github/workflows/release-evidence.yml@refs/tags/v0.0.1" --certificate-oidc-issuer https://token.actions.githubusercontent.com</code>. <strong>Done when:</strong> the command reports successful verification; change one byte of <code>manifest.sha256</code> and run again, and it errors. Replace the "pin by SHA" comments with real action SHAs as in <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a>.</p></div>

<h3>Attacker's corner: forging evidence, and evidence from a taken-over job</h3>
<p>An attacker has two goals with evidence: <em>hide</em> a real defect (change "1 critical" to "0") or <em>invent</em> a scan that never ran. The three forgeries above are a small drill for that; the next two are the real weak points of every evidence system:</p>
<ul>
<li><strong>Evidence written by the very job that was taken over.</strong> According to Codecov's security update (posted 15/04/2021), its Bash Uploader script was modified to send CI environment variables (which hold secrets) out, and customers had to rotate all CI secrets. The lesson for evidence: if a foreign step runs in the same job as the signing step, that step <em>can read both the key and the evidence</em>. That is why 7.4 separates the signing step from the build step, and <a href="/courses/devsecops/learn?lessonSlug=dso-8-5-runner">lesson 8.5</a> teaches single-use runners. A pack signed by a hijacked runner is still green on checks 1–3. Do not read "a signing identity tied to the exact workflow" as enough: that identity only stops <em>people outside the workflow</em> from signing for you. A foreign step running <em>inside</em> that same workflow still obtains a valid certificate and can sign. For a taken-over job you need four more layers: (1) separate the signing step from the build step, in its own job; (2) allow only actions pinned by SHA (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a>); (3) single-use runners (8.5); (4) cross-check an independent source: the entry in Rekor (Sigstore's public log) and the Release history, to see whether they agree.</li>
<li><strong>The release is not what is in git.</strong> On 29/03/2024 Andres Freund published on oss-security a backdoor aimed at sshd inside the <em>upstream release</em> of xz/liblzma (CVE-2024-3094), found because ssh logins used unusual CPU. Do not conclude that our pack "would have caught xz"; it was not designed for that. But check (4), rebuilding the artifact from the exact commit and comparing digests (once the build is reproducible), is the kind of check that asks outright "is the released thing really from the source I reviewed", and is the reason the digest, not the version name, is what you record.</li>
</ul>

<h3>Light enough for a small team: start with one line</h3>
<p>The full pack above suits a team with an auditing customer. One person running one VPS does not need everything on day one. The principle: <strong>start with the five questions you will want answered at 2 a.m. after an incident</strong>, and record exactly that. For cuongthai.com they are: which commit, which lockfile, any secret in history, the hash of the source that was pushed, who pressed the button and when. One script runs right before the container swap and writes one line:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# lean version for a one-person team: one evidence line per deploy.
# src = hash of the SOURCE TREE (git archive), NOT a Docker image digest. To record a real image digest: docker buildx imagetools inspect &lt;image&gt; --format '{{json .Manifest.Digest}}'
# Dùng: ./evidence-nha.sh &lt;thư-mục-repo&gt; &lt;sha-commit&gt; &lt;tệp-nhật-ký.tsv&gt;
set -euo pipefail
repo=&#36;{1:?thiếu thư mục repo}; sha=&#36;{2:?thiếu sha}; log=&#36;{3:?thiếu tệp nhật ký}

lock=$(git -C "$repo" show "$sha:package-lock.json" | shasum -a 256 | cut -d' ' -f1)
leaks=$(gitleaks git --log-opts "$sha" --redact --no-banner --log-level error &#92;
  --exit-code 0 --report-format json --report-path - "$repo" | jq 'length')
src=$(git -C "$repo" archive --format=tar "$sha" | shasum -a 256 | cut -d' ' -f1)
subject=$(git -C "$repo" log -1 --format=%s "$sha")

[ "$leaks" -eq 0 ] || { echo "DỪNG: gitleaks thấy $leaks bí mật trong lịch sử" &gt;&amp;2; exit 1; }
printf '%s&#92;t%s&#92;t%s&#92;tlock=%s&#92;tleaks=%s&#92;tsrc=sha256:%s&#92;tby=%s&#92;n' &#92;
  "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$sha" "$subject" "&#36;{lock:0:12}" "$leaks" "&#36;{src:0:12}" "&#36;{USER:-unknown}" &gt;&gt; "$log"
echo "đã ghi 1 dòng vào &#36;{log##*/}"</code></pre>
<div class="out">shellcheck 0.11.0, gitleaks, git, jq là THẬT; thời gian đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác, đây là một lần chạy
shellcheck evidence-nha.sh → mã thoát 0 (không cảnh báo)
đã ghi 1 dòng vào evidence-nha.tsv  (92 ms)
đã ghi 1 dòng vào evidence-nha.tsv  (85 ms)

Nội dung tệp nhật ký (các cột cách nhau bằng tab):
2026-12-09T13:06:08Z	d813028bcadb73dfcacf061ad50702973d4dfd4b	feat: dat phong lab	lock=21bee74c7b74	leaks=0	src=sha256:0914116f5e8b	by=cuong
2026-12-09T13:06:08Z	1ee121049204c24ff08d7ca7d720200d16c50bab	fix: nang demo-pdf len 2.0.2	lock=c79c3ce2481f	leaks=0	src=sha256:63ff37d0fdd6	by=cuong

Dung lượng: gói đầy đủ v1.2.0 = 2825 byte (8 tệp); nhật ký một dòng = 150 byte

Thêm một commit có bí mật giả (ghép lúc chạy) rồi chạy lại → mã thoát 1; stderr: DỪNG: gitleaks thấy 1 bí mật trong lịch sử
nhật ký có thêm dòng không? KHÔNG</div>
<p>(Real: shellcheck 0.11.0, gitleaks, git, jq. Times measured on the authoring machine, macOS arm64, one run. Your machine will differ.) Three takeaways. First, one line is about 150 bytes against about 2.8 KB for the full pack; they don't exclude each other: the log line is the <em>index</em> and the pack is the file. Second, the script <strong>stops the deploy</strong> if gitleaks finds a secret: evidence and gate in one place. Third, a log that lives on the VPS shares the VPS's fate; if you keep it for real, copy it elsewhere (a separate append-only bucket, or attach it to the release). How long to keep it is set by contract and the customer; there is no universal number.</p>
<div class="callout warn"><p><strong>The <code>src=</code> column is a source-tree hash, not an image digest.</strong> The script hashes the <code>git archive</code> output of the commit, that is, the source code. But cuongthai.com pushes an <em>image</em> to GHCR, and the image has its own digest. For the log to answer "which image is running", fetch the real image digest and append it to the log line: <code>docker buildx imagetools inspect &lt;image&gt; --format '{{json .Manifest.Digest}}'</code> (image already pushed to a registry) or <code>docker inspect --format '{{index .RepoDigests 0}}' &lt;image&gt;</code> (image present locally). <code>src=</code> and the image digest do not replace each other: one says "which source", the other "which image".</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — an evidence pack is itself a sensitive document.</strong> An SBOM lists your libraries, a scan report shows where you are weak, a log shows who deployed when. Use <code>--redact</code> when running gitleaks (as above) so the report doesn't copy the very secret it found, and store the pack somewhere with access control, not in the public assets of a public release.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>What if a scanner breaks or is switched off?</strong> A pack without <code>gitleaks.json</code> fails check (2) because a required file is missing. "Missing evidence" must be an error, not silence.</li>
<li><strong>What if you ship urgently through the emergency gate (break-glass, lesson 9.2)?</strong> Still collect the pack, and record in it that an exception was used and who approved. An auditor trusts a named exception more than a gap.</li>
<li><strong>What if a customer asks about a release from 14 months ago and the CI artifact has expired?</strong> That is when you see why the pack must be attached to the Release or a separate store, not left only as a workflow artifact.</li>
<li><strong>What if tag <code>v1.2.0</code> is moved to another commit?</strong> The pack still names the old commit and digest, so the check reports a mismatch. A tag alone proves nothing.</li>
</ul>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Evidence comes out of work already being done, not out of "audit preparation".</strong> PRs with reviewers, green CI, builds with SBOM, signature, provenance: all of it already sits in the system. Your job is where to store it and how to trace it.</li>
<li><strong>Customers send security questionnaires</strong> and may assess periodically; the team answers with links to evidence. The person answering is usually the security champion or tech lead, with DevOps supplying the data.</li>
<li><strong>Auditors often sample:</strong> pick a few releases and ask "show the whole trail". So every release must be complete, not "only the important ones".</li>
<li><strong>There is a central place</strong> to view scan results across projects (lesson <a href="/courses/devsecops/learn?lessonSlug=dso-10-2-defectdojo">10.2</a>, DefectDojo), but the evidence of <em>one release</em> should still travel with that release.</li>
<li><strong>Reference framework:</strong> NIST SSDF (SP 800-218, checked against NIST's PDF). Practice <strong>PS.3.1</strong> is to securely archive release files together with supporting data (integrity verification information, provenance data); <strong>PS.3.2</strong> is to collect, safeguard, maintain and share provenance data for all components of each release, for example in an SBOM. This lesson's pack answers part of both; the exact level required is still decided by the customer and the auditor, so read the original wording instead of trusting anyone's summary, this lesson's included.</li>
<li><strong>Retention period and who may view</strong> are decided by contract and company policy; ask, don't guess.</li>
</ul>

<h3>cuongthai.com today, and when one VPS + a script is still enough</h3>
<p>Today cuongthai.com builds images on the home machine, pushes to GHCR, the VPS pulls and swaps them with <code>deploy-nha.sh</code>; GitHub Actions only runs lint and typecheck; secrets live in <code>.env</code> on the VPS. A post-deploy smoke test blocks routes that return 404. So <em>checking</em> exists, but <em>recording to check later</em> does not: if someone asks "which commit was running on 03/07?", the answer lives in your memory. For one person, one VPS, no auditing customer, <strong>a one-line log like <code>evidence-nha.sh</code> is enough and the right size</strong>. It patches the exact gap behind 23/09 (not knowing what went where).</p>
<p>When is the full signed pack worth it? When one of these happens: a customer demands written evidence; several people press release (as on 19–20/08); or you hit the second incident only because you didn't know which version was running. Don't build the whole system before one of those three reasons shows up.</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>(Intern) "What is compliance evidence from a pipeline? Give an example."</strong> Model answer: checkable results of the controls, recorded by the pipeline at release time: who approved the PR, the secret and dependency scan results, tests, SBOM, signature, tied to that release's commit and digest. Follow-up: "why not a screenshot?" — a screenshot can't be machine-checked, isn't tied to a commit, and is easy to edit. Common mistake: saying "a green pipeline means compliant"; green is one step.</li>
<li><strong>(Fresher) "How do you prove the image running in prod is from the approved commit?"</strong> Model answer: record the image digest at build (with the commit), record the digest at deploy, then join the two lines; trace from digest back to commit and PR. Follow-up: "why not use the tag?" — a tag can be moved, a digest cannot. Common mistake: pushing <code>HEAD</code> at push time instead of a frozen SHA (exactly cuongthai.com's 23/09 bug).</li>
<li><strong>(1–2 years) "What is the risk when evidence sits in the same place as the thing it certifies?"</strong> Model answer: a taken-over runner can write fake evidence and sign it with its own key; the signature is still valid. Mitigation: keyless signing tied to workflow identity (it only stops people <em>outside</em> the workflow; a foreign step inside that workflow can still sign), so add: a separate signing step from the build step, only SHA-pinned actions, single-use runners, binding content to commit and digest, cross-checking an independent source (Rekor, the Release history), pinning the ledger hash elsewhere. Follow-up: "does a hash chain stop someone who can write the whole file?" — no, as the demo above showed. Common mistake: treating a valid signature as enough.</li>
<li><strong>(3+ years) "Design evidence storage for a five-person team whose customer requires ISO 27001, on a low budget."</strong> Model answer: one job after each release collects a small pack, signs the manifest, attaches it to the release and copies it to an append-only store; retention per contract; the check runs automatically on new releases; collect only condensed conclusions, not raw logs. Follow-up: "how do you know the pack isn't empty?" — a weekly job runs the check on the latest release and alerts on missing required files. Common mistake: collecting everything "to be safe" and nobody reads it.</li>
</ul>

<h3>Step-by-step run (on your machine)</h3>
<p>You need: Git, <code>gitleaks</code>, <code>openssl</code>, <code>jq</code>, <code>shasum</code> (macOS and Linux have it; on Windows use Git Bash). Install following <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab lesson 0.1</a>. On macOS, <code>/usr/bin/openssl</code> is LibreSSL and cannot create ed25519 keys ("Algorithm ed25519 not found"): install OpenSSL 3 or later (for example <code>brew install openssl@3</code>), put it first in <code>PATH</code> and check with <code>openssl version</code>. Create a folder <code>lab93/</code>, save the two files below as <code>collect.sh</code> and <code>verify.sh</code>, then <code>chmod +x</code> them. <code>collect.sh</code> collects and signs; <code>verify.sh</code> runs the four questions.</p>
<div class="callout warn"><p><strong>Note before you run:</strong> the bash version is a cut-down one and is <em>numbered differently</em> from "Verifying a pack" above. Here question 3 is "rebuild from the commit gives the same digest" and question 4 is "gitleaks finds no secret"; the bash version <strong>does not yet have</strong> the "same commit" question. Wherever this section says "question 3 / question 4", read it by the bash numbering.</p></div>
<pre><code class="language-bash">#!/usr/bin/env bash
# collect evidence for ONE commit and sign the manifest.
# Dùng: ./collect.sh &lt;repo&gt; &lt;sha&gt; &lt;thư-mục-ra&gt; &lt;khoá-riêng.pem&gt;
set -euo pipefail
repo=&#36;{1:?repo}; sha=&#36;{2:?sha}; out=&#36;{3:?thư mục ra}; key=&#36;{4:?khoá riêng}
rm -rf "$out"; mkdir -p "$out"

git -C "$repo" rev-parse "$sha^{commit}" &gt; "$out/commit.txt"
git -C "$repo" log -1 --format=%B "$sha" | grep -E '^(PR|Reviewed-by):' &gt; "$out/review.txt" || true
git -C "$repo" show "$sha:package-lock.json" &gt; "$out/package-lock.json"
git -C "$repo" archive --format=tar "$sha" | shasum -a 256 | cut -d' ' -f1 &gt; "$out/artifact.sha256"
gitleaks git --log-opts "$sha" --redact --no-banner --log-level error --exit-code 0 &#92;
  --report-format json --report-path "$out/gitleaks.json" "$repo"

(cd "$out" &amp;&amp; shasum -a 256 commit.txt review.txt package-lock.json artifact.sha256 gitleaks.json &gt; manifest.sha256)
openssl pkeyutl -sign -inkey "$key" -rawin -in "$out/manifest.sha256" -out "$out/manifest.sig"
echo "xong: $(wc -l &lt; "$out/manifest.sha256" | tr -d ' ') tệp trong manifest, đã ký"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# verify one evidence pack.
# Dùng: ./verify.sh &lt;repo&gt; &lt;thư-mục-gói&gt; &lt;khoá-công-khai.pem&gt;
set -uo pipefail
repo=&#36;{1:?repo}; dir=&#36;{2:?gói}; pub=&#36;{3:?khoá công khai}
fail=0
check() { if "$@" &gt; /dev/null 2&gt;&amp;1; then echo "ĐẠT  $label"; else echo "HỎNG $label"; fail=1; fi; }

label="1 chữ ký manifest"; check openssl pkeyutl -verify -pubin -inkey "$pub" -rawin -in "$dir/manifest.sha256" -sigfile "$dir/manifest.sig"
# shellcheck disable=SC2329  # called indirectly through check
hashes() ( cd "$dir" &amp;&amp; shasum -a 256 -c manifest.sha256 )
label="2 băm từng tệp khớp manifest"; check hashes
sha=$(cat "$dir/commit.txt")
label="3 dựng lại từ commit ra đúng digest"
check test "$(git -C "$repo" archive --format=tar "$sha" | shasum -a 256 | cut -d' ' -f1)" = "$(cat "$dir/artifact.sha256")"
label="4 gitleaks không thấy bí mật"; check test "$(jq length "$dir/gitleaks.json")" -eq 0
exit "$fail"</code></pre>
<p>Next create a test repo and keys, then collect and verify:</p>
<pre><code class="language-bash">git init -q -b main app &amp;&amp; cd app
git config user.email demo@example.invalid &amp;&amp; git config user.name demo
echo '{"name":"labflow-api","version":"1.2.0","lockfileVersion":3,"packages":{}}' &gt; package-lock.json
echo 'console.log("xin chao")' &gt; app.js
git add . &amp;&amp; git commit -q -m "feat: ban dau" -m $'PR: #1&#92;nReviewed-by: Minh &lt;minh@example.invalid&gt;'
cd ..
openssl genpkey -algorithm ed25519 -out priv.pem
openssl pkey -in priv.pem -pubout -out pub.pem
SHA=$(git -C app rev-parse HEAD)
./collect.sh app "$SHA" evidence-v1 priv.pem
./verify.sh app evidence-v1 pub.pem</code></pre>
<p>Below is the real run on the authoring machine (script <code>06-tu-go.sh</code> holds exactly the commands above, then edits one byte, then adds a commit containing a fake secret assembled at run time). Lines starting with <code>$ …</code> are commands the script prints for readability:</p>
<div class="out">$ ./collect.sh app &lt;sha&gt; evidence/v1 priv.pem
xong: 5 tệp trong manifest, đã ký

$ ls evidence/v1
artifact.sha256
commit.txt
gitleaks.json
manifest.sha256
manifest.sig
package-lock.json
review.txt

$ cat evidence/v1/manifest.sha256 (rút gọn băm)
227748e317431ae9  commit.txt
5ab29aea8d6d86d2  review.txt
164768597b53e784  package-lock.json
003212d8fedd34cb  artifact.sha256
37517e5f3dc66819  gitleaks.json

$ ./verify.sh app evidence/v1 pub.pem
ĐẠT  1 chữ ký manifest
ĐẠT  2 băm từng tệp khớp manifest
ĐẠT  3 dựng lại từ commit ra đúng digest
ĐẠT  4 gitleaks không thấy bí mật
mã thoát: 0

--- sửa tay review.txt (đổi người duyệt) rồi kiểm lại
ĐẠT  1 chữ ký manifest
HỎNG 2 băm từng tệp khớp manifest
ĐẠT  3 dựng lại từ commit ra đúng digest
ĐẠT  4 gitleaks không thấy bí mật
mã thoát: 1

--- thêm commit mới có bí mật giả (ghép lúc chạy) rồi thu lại bản v2
xong: 5 tệp trong manifest, đã ký
ĐẠT  1 chữ ký manifest
ĐẠT  2 băm từng tệp khớp manifest
ĐẠT  3 dựng lại từ commit ra đúng digest
HỎNG 4 gitleaks không thấy bí mật
mã thoát: 1</div>
<p>Both FAIL lines are as expected: the first because <code>review.txt</code> was edited (question 2 by the bash numbering); the second because the history contains a secret (question 4 by the bash numbering), and so the v2 pack <em>records the truth</em> that this release should not ship. The fake string is generated at run time and never printed, so this lesson contains no token.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>lab93/</code> as above, run <code>collect.sh</code> and <code>verify.sh</code> for the first commit; confirm all four lines PASS.</li>
<li>Change <strong>one word</strong> in <code>evidence-v1/review.txt</code> and run <code>verify.sh</code> again. Copy the line that FAILS and explain in words why question 1 still passes.</li>
<li>Redo step 1 in a clean folder (don't reuse the pack you edited in step 2). Add a clean second commit (no secrets) and collect <code>evidence-v2</code>. Then collect <code>evidence-v1b</code> for the first commit again, <em>copy</em> <code>gitleaks.json</code> from <code>evidence-v2</code> over the one in <code>evidence-v1b</code>, and run <code>verify.sh</code>. You will see all four lines still PASS: the two files are byte-identical (<code>[]</code>) and the bash version does not record the commit in the scan result. That is exactly the hole in the "same commit" question of "Verifying a pack" (the bash version does not have that question yet). Fix <code>collect.sh</code> and <code>verify.sh</code> so it is caught (hint: write the scanned SHA into a separate file in the manifest and compare it with <code>commit.txt</code>).</li>
<li>Write <code>evidence-nha.sh</code> (the lean version above) for your repo, run it twice at two commits, and read the TSV file back.</li>
</ol><p><strong>Done when:</strong> you have the output of two <code>verify.sh</code> runs (one with all four PASS, one with exactly one FAIL), your fixed <code>verify.sh</code> from step 3 reports FAIL when you paste in another release's <code>gitleaks.json</code>, and a TSV file with two lines with different <code>src=</code> values.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Compliance evidence</span><span class="v">Checkable results, recorded at the time of the work, proving a control actually ran.</span></div>
<div class="kv"><span class="k">Control</span><span class="v">The concrete thing you do to enforce a policy, for example "every PR needs one reviewer".</span></div>
<div class="kv"><span class="k">Manifest</span><span class="v">A file listing each file name and its SHA-256 hash; signing the manifest signs the whole pack.</span></div>
<div class="kv"><span class="k">Digest</span><span class="v">The hash of the artifact's own content; change one byte and it changes, unlike a tag that can be moved.</span></div>
<div class="kv"><span class="k">Traceability</span><span class="v">Being able to walk from what runs in prod back to the commit and reviewer, and the other way.</span></div>
<div class="kv"><span class="k">Append-only ledger</span><span class="v">A log that only gets lines added; each line carries the previous line's hash so edits in the middle show.</span></div>
<div class="kv"><span class="k">Orphan deploy</span><span class="v">A deploy whose digest no build line produced: its origin is unknown.</span></div>
<div class="kv"><span class="k">Retention</span><span class="v">How long a file is kept; workflow artifacts expire, evidence must be kept longer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Compliance evidence is the checkable result of the gates, recorded at release time, not a report written afterwards.</li>
<li>One small pack per release: commit and reviewer, secret scan, SBOM, dependency scan, tests, digest, then sign one manifest.</li>
<li>A valid signature is not enough: bind every file to the exact commit and digest, or old evidence pasted into a new release stays green.</li>
<li>Trace with commit SHA and digest, not tags; a deploy with no build line behind it is an orphan deploy.</li>
<li>A hash chain does not stop someone who can write the whole file; pin the last hash elsewhere and sign by workflow identity.</li>
<li>A one-person team starts with one log line per deploy, then moves to the full pack when an auditing customer or several releasers appear.</li>
</ul>

<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">Framework of secure development practices; look for the practices about the provenance of each release.</span></span>
</a>
<a class="link-card" href="https://slsa.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">SLSA — Supply-chain Levels for Software Artifacts</span><span class="lc-sub">The levels and the provenance format: evidence about where a build came from, the base of the evidence pack.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">Sigstore — documentation</span><span class="lc-sub">Keyless signing and the public log: how to sign a manifest without holding a long-lived key.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — secure use reference</span><span class="lc-sub">Preventing script injection and granting least privilege to the job that writes evidence.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3 · Bằng chứng tuân thủ</span>
<h2>Muốn chứng minh mình làm đúng, đừng viết báo cáo: để mỗi bản phát hành tự mang theo bằng chứng của nó</h2>
<p class="lead">Khách hàng, kiểm toán viên hay chính bạn sáu tháng sau sẽ hỏi cùng một câu: “thứ đang chạy ở production, ai duyệt, đã quét gì, ký chưa, và nó đến từ commit nào?”. Bài này dạy gom câu trả lời <strong>ngay lúc phát hành</strong>, bằng chính đường ống: một gói bằng chứng nhỏ cho mỗi bản, có chữ ký, kiểm lại được bằng máy, và truy ngược được từ production về commit. Học xong bạn dựng được gói đó bằng vài script, thử làm giả nó và thấy phép kiểm nào bắt được, và biết bản <em>gọn nhất</em> cho một đội một người như cuongthai.com.</p>

<h3>Nhắc hai phút: phần đã học, phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3 — Phát hành</a>: một bản phát hành gồm thẻ (tag) ghim commit, ghi chú, các sản phẩm tải về được, và ngày càng thường là <em>attestation</em> (lời chứng nhận có chữ ký về nguồn gốc sản phẩm). Còn <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5</a> dạy quét ảnh và SBOM (bảng thành phần phần mềm). Bài này không dạy lại cách tạo release hay cách quét. Nó hỏi chuyện khác: <em>gói bằng chứng của một bản phát hành gồm những gì, và người ngoài kiểm lại nó bằng cách nào mà không phải tin lời bạn</em>.</p></div>
<p>Bài này đứng trên các mảnh bạn đã có trong khoá: <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1</a> sinh SBOM và lưu kèm bản phát hành, <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a> ký bằng cosign, <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a> provenance (giấy chứng nhận xuất xứ của bản build), <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a> cổng chặn merge và chặn phát hành, kèm ngoại lệ có hạn. Ở đây ta ghép chúng thành <strong>một thứ nộp được cho người ngoài</strong>. Cách xử lý từng phát hiện (ai vá, trong bao lâu) là việc của <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">bài 10.1</a>; cách đo xu hướng là <a href="/courses/devsecops/learn?lessonSlug=dso-10-3-chi-so">bài 10.3</a>.</p>

<h3>Intern DevOps tuần đầu ở dự án sẽ gặp chuyện này thế nào</h3>
<p>Dự án outsourcing cho khách nước ngoài thường đến kèm một bảng câu hỏi bảo mật (security questionnaire) hoặc một đợt đánh giá của khách. Có người trong đội được giao trả lời, và câu trả lời đúng không phải “có chứ, bọn em có quét”, mà là một đường dẫn: <em>đây là gói bằng chứng của bản 2.4.1, mở ra mà xem</em>. Tuần đầu bạn khó được giao thiết kế chuyện này. Nhưng bạn rất có thể được giao: “lấy giúp anh bằng chứng của bản tháng trước”, hoặc “vì sao job lưu báo cáo quét bị đỏ”. Bạn sẽ làm được vì hiểu gói đó gồm gì và vì sao tệp nào cũng phải gắn với một commit.</p>

<h3>Bằng chứng là gì, và nó KHÔNG là gì</h3>
<p>Liên tưởng đời thường: một nhà bếp muốn chứng minh “bếp chúng tôi an toàn thực phẩm”. Nội quy dán tường là <strong>chính sách</strong>. Việc bếp trưởng kiểm nhiệt độ tủ lạnh mỗi sáng là <strong>biện pháp kiểm soát</strong> (control). Cuốn sổ ghi nhiệt độ có chữ ký từng ngày, kèm hoá đơn nhập hàng, mới là <strong>bằng chứng</strong>. Kiểm toán viên không hỏi “bếp có sạch không”, họ hỏi “cho xem sổ”. DevSecOps làm y như vậy: chính sách đã viết ở <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">9.1</a> và <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a>, cổng là biện pháp kiểm soát, và bài này là cuốn sổ, tự ghi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chính sách</span><span class="lz-d">“Thay đổi phải có người duyệt; không bí mật trong lịch sử; không lỗ hổng critical.”</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cổng</span><span class="lz-d">Pipeline thi hành chính sách, chặn hoặc cho qua (bài 9.2).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi lại</span><span class="lz-d">Mỗi lần chạy nhả ra một tệp kết quả, gắn commit và digest.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đóng gói + ký</span><span class="lz-d">Một manifest liệt kê băm của mọi tệp, và một chữ ký bao cả gói.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm lại</span><span class="lz-d">Người ngoài chạy phép kiểm bằng máy, không cần tin người nộp.</span></div>
</div>
<div class="callout warn"><p><strong>Bằng chứng chứng minh “đã làm”, không chứng minh “an toàn”.</strong> Một gói bằng chứng đẹp nói rằng bước quét đã chạy trên đúng commit này và kết quả là thế này. Nó không nói phần mềm hết lỗi. Chuẩn như ISO/IEC 27001 (tiêu chuẩn hệ thống quản lý an toàn thông tin, bạn gặp phía con người ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-2-isms">Agile Teamwork 10.2</a>) hay báo cáo SOC 2 của kiểm toán viên độc lập còn đòi nhiều thứ nằm ngoài pipeline: đào tạo, quản lý quyền truy cập, quy trình sự cố. Pipeline chỉ cấp phần bằng chứng kỹ thuật, và bài này không hứa “làm xong bài này là đạt chuẩn”. Điều khoản cụ thể và mức đòi hỏi do chuẩn, khách hàng và kiểm toán viên quyết định.</p></div>

<h3>Gói bằng chứng của một bản phát hành</h3>
<p>Mỗi bản phát hành có <strong>một thư mục</strong>, tên theo bản (<code>evidence/v1.2.0/</code>). Trong đó mỗi tệp trả lời đúng một câu hỏi của kiểm toán viên, và <em>mọi tệp đều ghi commit mà nó nói về</em>. Điều thứ hai quan trọng hơn nó trông: nhờ nó, bằng chứng của bản này không thể lặng lẽ được dán sang bản khác (phần Run 2 bên dưới sẽ cho bạn thấy).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">manifest.json + manifest.sig</span><span class="lz-v">Danh sách băm SHA-256 của mọi tệp bên dưới, cộng chữ ký bao cả danh sách (một con dấu niêm phong cả thùng hồ sơ).</span></div>
<div class="lz-layer"><span class="lz-k">artifact.json</span><span class="lz-v">Digest (dấu vân tay) của thứ được phát hành. Ở demo là tệp tar từ <code>git archive</code>, đóng vai ảnh Docker.</span></div>
<div class="lz-layer"><span class="lz-k">test.json</span><span class="lz-v">Bao nhiêu test qua/hỏng, chạy trên đúng cây mã của commit.</span></div>
<div class="lz-layer"><span class="lz-k">sca.json</span><span class="lz-v">Kết quả quét thư viện (SCA) so với danh sách tư vấn, đếm theo mức độ.</span></div>
<div class="lz-layer"><span class="lz-k">sbom.cdx.json</span><span class="lz-v">Bảng thành phần (SBOM) theo CycloneDX, sinh từ lockfile (bài 7.1).</span></div>
<div class="lz-layer"><span class="lz-k">gitleaks.json</span><span class="lz-v">Kết quả quét bí mật trên toàn bộ lịch sử tới commit đó (chương 2).</span></div>
<div class="lz-layer"><span class="lz-k">commit.json</span><span class="lz-v">SHA, cây mã, tiêu đề, số PR và người duyệt: “ai đồng ý cho thay đổi này vào”.</span></div>
</div>
<p>Ta dựng gói thật cho hai bản của <em>LabFlow mini</em>: một kho git tạm hai commit. Commit 1 (bản v1.1.0) dùng <code>demo-pdf 2.0.1</code>; commit 2 (v1.2.0) nâng lên <code>2.0.2</code> để vá lỗ hổng. Danh sách tư vấn dùng mã giả <code>DEMO-2026-…</code>, không phải CVE thật. Mã Node dựng gói dài khoảng 150 dòng nên bài không in hết; phần lõi được in ở dưới, và một bản bash bạn gõ lại được nằm ở phần “Chạy thử từng bước”.</p>
<div class="out">git, gitleaks 8.30.1, node --test, openssl là THẬT; SCA là MÔ PHỎNG (mã DEMO-2026-…); SBOM tự viết, không phải Syft
1ee1210 fix: nang demo-pdf len 2.0.2
d813028 feat: dat phong lab

== v1.1.0  (commit d813028bcadb)
commit.json       193 byte  sha256 99f3a8f70fee
gitleaks.json     194 byte  sha256 1a34fd3e53a8
sbom.cdx.json    1096 byte  sha256 683ee351c114
sca.json          365 byte  sha256 8e4b7f3aed27
test.json         129 byte  sha256 e02644543598
artifact.json     214 byte  sha256 e920a1350404
manifest.json     717 byte  sha256 fb6f7dbed802
manifest.sig       64 byte  sha256 88f61ab6cc1b
gitleaks: 0 phát hiện | SCA: 1 critical | test: 2 qua, 0 hỏng | duyệt bởi: Minh

== v1.2.0  (commit 1ee121049204)
commit.json       201 byte  sha256 598d6fbbe1a7
gitleaks.json     194 byte  sha256 d1905dfe32ef
sbom.cdx.json    1096 byte  sha256 fe9a70046ff5
sca.json          210 byte  sha256 3f44b492119b
test.json         129 byte  sha256 dcf4c459b35d
artifact.json     214 byte  sha256 56a558e69c46
manifest.json     717 byte  sha256 e03c28985973
manifest.sig       64 byte  sha256 87b3343b0f2e
gitleaks: 0 phát hiện | SCA: 0 critical | test: 2 qua, 0 hỏng | duyệt bởi: Lan

manifest.json của v1.2.0:
{
  "release": "v1.2.0",
  "commit": "1ee121049204c24ff08d7ca7d720200d16c50bab",
  "artifactDigest": "sha256:63ff37d0fdd69c927926a706157fed07c44388d471d6c5362ec1c5d32e2a3580",
  "files": {
    "commit.json": "598d6fbbe1a7c166def5c61b31478aeb23b5fadfced22306375e4d9ecaa5cb8a",
    "gitleaks.json": "d1905dfe32ef9f826e750ffdef0c4141a0f59df45b1dabd7b6e9d40c4964f316",
    "sbom.cdx.json": "fe9a70046ff59952aa1daba5c939d91387441f50701946cb263d3292fae7dc4a",
    "sca.json": "3f44b492119bfc208c8bb6810abff56dc9ccd341f2d09c93714c7461342988aa",
    "test.json": "dcf4c459b35de49cd67b873eb40728e66fe61100de1aff30e7058a02faecaa6e",
    "artifact.json": "56a558e69c46fdf3646e4e5ba5a3320c3b2dc104fab93556896e449dc1a0aef4"
  }
}</div>
<p>(Đo trên máy soạn: macOS arm64, Node 26.8.1. <strong>Thật:</strong> git, gitleaks 8.30.1, <code>node --test</code>, openssl. <strong>Mô phỏng:</strong> bước quét SCA so với danh sách mã giả; SBOM do hàm tự viết, không phải Syft hay cdxgen. Giá trị băm và SHA sẽ khác trên máy bạn vì commit có giờ tạo.)</p>
<p>Đọc kỹ hai điểm. Thứ nhất, gói của <strong>v1.1.0 ghi cả tin xấu</strong>: “1 critical”. Bằng chứng tốt không chỉ chứa kết quả đẹp. Nếu pipeline chỉ lưu khi xanh, kiểm toán viên sẽ hỏi “thế các lần đỏ đâu?”. Việc <em>quyết định</em> bản có được phát hành hay không thuộc cổng (9.2); gói chỉ ghi sự thật. Thứ hai, gói cả bản chỉ cỡ vài KB, vì ta lưu <em>kết luận cô đọng</em> chứ không lưu cả log.</p>

<h3>Một chữ ký cho cả gói: ký manifest, không ký từng tệp</h3>
<p>Ký sáu tệp riêng là sáu chữ ký phải cất và kiểm. Cách gọn hơn: lập <strong>manifest</strong>, tức danh sách <code>tên tệp → băm SHA-256</code> (đã thấy ở cuối output trên), rồi ký <em>đúng một tệp manifest</em>. Đổi một byte của bất kỳ tệp nào, băm của nó đổi, không còn khớp manifest. Đổi manifest để cho khớp thì chữ ký manifest hỏng. Liên tưởng: niêm phong cả thùng hồ sơ bằng một con dấu và một danh mục có đóng dấu; mở thùng lấy một tờ ra thay là lộ ngay.</p>
<pre><code class="language-bash">openssl genpkey -algorithm ed25519 -out priv.pem
openssl pkey -in priv.pem -pubout -out pub.pem
openssl pkeyutl -sign   -inkey priv.pem -rawin -in manifest.json -out manifest.sig
openssl pkeyutl -verify -pubin -inkey pub.pem -rawin -in manifest.json -sigfile manifest.sig</code></pre>
<p>Demo dùng khoá <code>openssl</code> để bạn nhìn thấy cơ chế. Trên CI thật bạn sẽ ký <em>keyless</em> bằng cosign như <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">bài 7.3</a>: không có khoá dài hạn để mất, danh tính ký chính là workflow. Ý tưởng không đổi: ký manifest.</p>

<h3>Kiểm một gói: bốn câu hỏi, và câu thứ ba hay bị bỏ</h3>
<p>Một gói không kiểm thì chỉ là một đống tệp. Ta viết phép kiểm có bốn câu. <strong>(1)</strong> Chữ ký manifest có hợp lệ không? <strong>(2)</strong> Băm từng tệp có khớp manifest không? <strong>(3)</strong> Mọi tệp có cùng nói về <em>một commit</em>, đúng commit trong manifest không? <strong>(4)</strong> Dựng lại artifact từ commit đó có ra đúng digest đã ghi không? Rồi ta thử làm giả theo ba cách để xem câu nào bắt cách nào.</p>
<div class="callout warn"><p><strong>Câu (4) chỉ dùng được khi build tái lập được (reproducible build).</strong> Trong demo nó đúng vì <code>git archive</code> là tất định: cùng commit thì ra cùng dãy byte. Với ảnh Docker hay build npm thì thường <em>không</em>: dấu thời gian, thứ tự tệp, phiên bản thư viện trôi theo, nên dựng lại hai lần ra hai digest khác nhau và phép kiểm báo HỎNG dù không ai gian lận. Chỉ bật câu (4) khi build đã tái lập: có lockfile và cài đúng lockfile (<code>npm ci</code>), ghim base image theo digest, đặt <code>SOURCE_DATE_EPOCH</code> để dấu thời gian cố định. Nếu chưa, đổi (4) thành: <em>digest ghi trong gói = digest đang chạy ở prod</em> (lấy từ registry hoặc từ container đang chạy), cộng provenance của <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">bài 7.4</a> để chứng minh digest đó do workflow của bạn dựng ra từ commit đó.</p></div>
<div class="out">git, openssl là THẬT; kiểm tra do script tự viết (không phải công cụ kiểm toán)

--- A. v1.2.0 nguyên vẹn
ĐẠT  1 chữ ký manifest hợp lệ
ĐẠT  2 băm từng tệp khớp manifest
ĐẠT  3 mọi tệp cùng một commit với manifest
ĐẠT  4 dựng lại từ commit ra đúng digest

Bảng câu hỏi kiểm toán viên (đọc từ chính các tệp trong gói):
CÓ   có người duyệt thay đổi        Lan (PR #14)
CÓ   không bí mật trong lịch sử     0 phát hiện
CÓ   không lỗ hổng critical         0 critical, 0 high
CÓ   test xanh                      2 qua, 0 hỏng

Cùng bảng cho v1.1.0 (bằng chứng ghi cả tin xấu):
CÓ   có người duyệt thay đổi        Minh (PR #12)
CÓ   không bí mật trong lịch sử     0 phát hiện
KHÔNG không lỗ hổng critical         1 critical, 0 high
CÓ   test xanh                      2 qua, 0 hỏng

--- B. sửa tay sca.json của v1.1.0 (critical 1 → 0)
ĐẠT  1 chữ ký manifest hợp lệ
HỎNG 2 băm từng tệp khớp manifest — lệch: sca.json
ĐẠT  3 mọi tệp cùng một commit với manifest
ĐẠT  4 dựng lại từ commit ra đúng digest

--- C. sửa + tính lại manifest, không có khoá ký
HỎNG 1 chữ ký manifest hợp lệ
ĐẠT  2 băm từng tệp khớp manifest
ĐẠT  3 mọi tệp cùng một commit với manifest
ĐẠT  4 dựng lại từ commit ra đúng digest

--- D. có khoá ký: dán sca.json sạch của bản khác vào gói v1.1.0
ĐẠT  1 chữ ký manifest hợp lệ
ĐẠT  2 băm từng tệp khớp manifest
HỎNG 3 mọi tệp cùng một commit với manifest — khác commit: sca.json
ĐẠT  4 dựng lại từ commit ra đúng digest

(sca.json dán vào ghi commit 1ee121049204, còn gói này thuộc commit d813028bcadb)</div>
<p>(Thật: git, openssl. Phép kiểm do script tự viết, không phải công cụ kiểm toán.) Đọc kết quả theo từng cách làm giả:</p>
<table>
<thead><tr><th>Cách làm giả</th><th>Câu hỏi bắt được</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td>B. Sửa tay <code>sca.json</code> (1 critical → 0)</td><td>(2) băm</td><td>Băm tệp đổi, không còn khớp manifest.</td></tr>
<tr><td>C. Sửa rồi tính lại manifest, không có khoá</td><td>(1) chữ ký</td><td>Manifest mới không có chữ ký hợp lệ của khoá thật.</td></tr>
<tr><td>D. <em>Có</em> khoá: dán <code>sca.json</code> sạch của bản khác vào gói, tính lại manifest, ký đúng</td><td>(3) cùng một commit</td><td>Chữ ký và băm đều đúng, vì kẻ làm giả ký chính cái giả. Chỉ còn một chỗ lộ: tệp dán vào ghi commit <em>khác</em>.</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chữ ký hợp lệ không có nghĩa là nội dung đúng chỗ.</strong> Cách D cho thấy: chữ ký chỉ nói “người giữ khoá đã ký danh sách này”. Nếu runner bị chiếm, hoặc có người dán bằng chứng sạch của bản cũ vào bản mới, chữ ký vẫn xanh. Phòng thủ là <em>ràng buộc nội dung với commit và digest</em> (câu 3 và 4), cộng với việc chữ ký được cấp theo danh tính workflow (7.3, 7.4) để kẻ <em>ngoài</em> workflow không ký được (còn bên trong workflow bị chiếm thì danh tính không cứu được; xem “Góc kẻ xấu”). Gói không ràng buộc chỉ là bằng chứng của “có một lần quét nào đó, ở đâu đó”.</p></div>

<h3>Truy vết từ commit tới prod</h3>
<p>Gói bằng chứng trả lời “bản này đã qua những gì”. Câu hỏi còn lại: <strong>“thứ ĐANG chạy ở prod là bản nào?”</strong>. Muốn trả lời, ta nối năm mắt xích bằng những khoá không đổi: commit SHA, số PR, digest của artifact, mã manifest và dòng deploy. Điểm mấu chốt là <em>digest, không phải tag</em>. Tag (<code>v1.2.0</code>, <code>latest</code>) là biển chỉ đường, có thể bị đổi hướng; digest là toạ độ GPS, đổi nội dung là đổi toạ độ.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Commit SHA</div><div class="lz-nsub">Mã băm của commit: định danh bất biến của mã nguồn.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PR + người duyệt</div><div class="lz-nsub">Ai đồng ý cho commit này vào main. Nằm ở commit.json.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Build → digest</div><div class="lz-nsub">Dòng “build” ghi commit nào sinh ra artifact có digest nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gói bằng chứng đã ký</div><div class="lz-nsub">Manifest của bản đó, mã băm của nó được ghi vào sổ.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Deploy</div><div class="lz-nsub">Ai đẩy digest nào vào môi trường nào.</div></div></div>
</div>
<p>Để thấy từng mắt xích, ta ghi mọi sự kiện vào một <strong>sổ cái chỉ-ghi-thêm</strong> (append-only ledger): mỗi dòng mang băm của dòng trước (<code>prev</code>), nên sửa hay xoá một dòng giữa chừng làm hỏng các dòng sau. Lõi của nó chỉ hơn chục dòng:</p>
<pre><code class="language-javascript">export function ledgerAppend(file, type, data) {
  const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim().split('&#92;n').filter(Boolean) : [];
  const prev = lines.length ? JSON.parse(lines.at(-1)).hash : '0'.repeat(64);
  const e = { seq: lines.length + 1, type, data, prev };
  e.hash = sha256(JSON.stringify({ seq: e.seq, type, data, prev }));
  fs.appendFileSync(file, JSON.stringify(e) + '&#92;n');
  return e;
}</code></pre>
<p>Kịch bản: hai bản đã merge, build, có gói bằng chứng, và được deploy; sau đó <em>một lần deploy lạ</em> đẩy một digest chưa từng được dựng ở đây. Rồi ta truy vết hai chiều và thử phá sổ.</p>
<div class="out">git THẬT; sổ cái là MÔ PHỎNG tự viết (tệp JSONL nối băm), không phải hệ thống kiểm toán thật

Sổ cái có 9 dòng; kiểm chuỗi băm: {"ok":true}

Truy vết NGƯỢC: prod đang chạy gì, từ đâu ra?
deploy #7 sha256:0914116f5e8b…  → v1.1.0 ← commit d813028 "feat: dat phong lab" ← PR #12 duyệt bởi Minh; bằng chứng: có
deploy #8 sha256:63ff37d0fdd6…  → v1.2.0 ← commit 1ee1210 "fix: nang demo-pdf len 2.0.2" ← PR #14 duyệt bởi Lan; bằng chứng: có
deploy #9 sha256:ab12ab12ab12…  → MỒ CÔI: không có dòng build nào sinh ra digest này

Truy vết XUÔI: commit này đã tới prod chưa?
commit d813028 → v1.1.0 → đã deploy ở dòng #7
commit 1ee1210 → v1.2.0 → đã deploy ở dòng #8

Sửa tay dòng 1 (đổi người duyệt) rồi kiểm lại: {"ok":false,"at":1,"why":"nội dung không khớp băm"}
Xoá hẳn dòng 4 rồi kiểm lại: {"ok":false,"at":5,"why":"prev không khớp dòng trước"}
Viết lại TOÀN BỘ băm sau khi sửa: {"ok":true}  ← chuỗi băm một mình không chống được kẻ có quyền ghi cả tệp
Băm cuối của sổ gốc: 5cc4c9a904c01932… (ghim con số này ở nơi khác thì viết lại sẽ lộ)
Băm cuối của bản viết lại: 7bd2b4eea07e317a…</div>
<p>(Mô phỏng: sổ cái là tệp JSONL tự viết, không phải hệ thống kiểm toán thật; git là thật.) Có ba điều đáng nhớ. <strong>Một:</strong> dòng deploy #9 là <em>mồ côi</em>, không dòng build nào sinh ra digest đó. Đây chính là câu “prod đang chạy thứ gì mà ta không biết nó từ đâu”, và máy trả lời được trong một lệnh. <strong>Hai:</strong> sửa dòng 1 hay xoá dòng 4 đều bị lộ. <strong>Ba, nói thẳng:</strong> kẻ có quyền ghi cả tệp có thể sửa một dòng rồi <em>tính lại mọi băm phía sau</em>, và chuỗi vẫn “hợp lệ”. Chuỗi băm một mình không chống được kẻ đó. Cách vá là ghim băm cuối ở một nơi kẻ đó không ghi được (ví dụ ghi vào ghi chú của release, hoặc đẩy sang kho khác chỉ-ghi-thêm); đó cũng là ý tưởng của sổ công khai Rekor mà bài 7.3 đã gặp.</p>
<div class="callout ok"><p><strong>Chính cuongthai.com từng thiếu đúng mắt xích này.</strong> Ngày 23/09/2026 script deploy đẩy <code>HEAD</code> <em>tại lúc đẩy</em> thay vì đúng commit đã deploy, nên 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt SHA ngay lúc bắt đầu và chỉ đẩy đúng SHA đó. Ngày 19–20/08/2026, nhiều phiên cùng bấm phát hành app desktop: 11 lần tăng số phiên bản trong 4,5 giờ, vài phiên bản tăng rồi không bao giờ được phát hành, và một phiên bản bị dựng hai lượt chồng nhau. Cả hai chuyện đều là chuyện “không ai nói chắc được bản nào đã đi đâu”. Một dòng sổ cho mỗi lần build và deploy, khoá theo SHA/digest, biến “tưởng là” thành “tra ra”.</p></div>

<h3>Tự động hoá trong pipeline: một job, năm chỗ cần để mắt</h3>
<p>Thu bằng chứng bằng tay thì lần đầu đúng, lần thứ mười quên. Hãy để một job làm sau mỗi lần đẩy thẻ phiên bản. Workflow dưới đây thu, lập manifest, ký keyless bằng cosign, giữ làm artifact, tạo GitHub Release (nếu chưa có) rồi đính gói vào đó. Nó <strong>chưa chạy trên runner</strong>; ta chỉ kiểm cú pháp bằng actionlint. Bài học nằm ở năm chỗ:</p>
<pre><code class="language-yaml">name: release-evidence
on:
  push:
    tags: ['v*']
permissions: {}
concurrency:
  group: release-evidence-&#36;{{ github.ref }}
  cancel-in-progress: false
jobs:
  evidence:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: write # đính tệp vào GitHub Release
      id-token: write # để cosign xin chứng chỉ keyless (xem bài 7.3)
    env:
      RELEASE: &#36;{{ github.ref_name }}
      COMMIT_SUBJECT: &#36;{{ github.event.head_commit.message }}
    steps:
      - uses: actions/checkout@v4 # ghim SHA như bài 8.2
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Collect evidence
        run: |
          mkdir -p "evidence/$RELEASE"
          git rev-parse HEAD &gt; "evidence/$RELEASE/commit.txt"
          printf '%s&#92;n' "$COMMIT_SUBJECT" | head -n 1 &gt; "evidence/$RELEASE/subject.txt"
          shasum -a 256 package-lock.json &gt; "evidence/$RELEASE/lockfile.sha256"
          # ... gitleaks, SBOM, quét, test: mỗi bước ghi một tệp vào evidence/$RELEASE
      - name: Build manifest
        working-directory: evidence
        env:
          DIR: &#36;{{ github.ref_name }}
        run: |
          cd "$DIR"
          find . -type f -print0 | sort -z | xargs -0 shasum -a 256 &gt; "$RUNNER_TEMP/manifest.sha256"
          mv "$RUNNER_TEMP/manifest.sha256" manifest.sha256
      - uses: sigstore/cosign-installer@v3 # ghim SHA
      - name: Sign manifest (keyless)
        working-directory: evidence
        env:
          DIR: &#36;{{ github.ref_name }}
        run: cosign sign-blob "$DIR/manifest.sha256" --bundle "$DIR/manifest.sigstore.json" --yes
      - uses: actions/upload-artifact@v4 # ghim SHA
        with:
          name: evidence-&#36;{{ github.ref_name }}
          path: evidence/&#36;{{ github.ref_name }}
          retention-days: 30
      - name: Create Release if missing
        env:
          GH_TOKEN: &#36;{{ github.token }}
        # đẩy thẻ KHÔNG tự tạo Release; thiếu bước này thì "release not found"
        run: |
          gh release view "$RELEASE" &gt; /dev/null 2&gt;&amp;1 || gh release create "$RELEASE" --verify-tag --title "$RELEASE" --generate-notes
      - name: Attach to Release
        env:
          GH_TOKEN: &#36;{{ github.token }}
          DIR: &#36;{{ github.ref_name }}
        # CHỈ dùng khi repo/Release là riêng tư; repo công khai thì chỉ đính manifest + chữ ký, gói đầy đủ gửi kho riêng
        run: |
          tar -czf "evidence-$RELEASE.tgz" -C evidence "$DIR"
          gh release upload "$RELEASE" "evidence-$RELEASE.tgz" --clobber</code></pre>
<ul>
<li><strong><code>permissions: {}</code> ở đầu, rồi cấp theo job.</strong> Job chỉ nhận <code>contents: write</code> (đính tệp vào release) và <code>id-token: write</code> (để xin chứng chỉ keyless). Quyền tối thiểu theo <a href="/courses/devsecops/learn?lessonSlug=dso-8-3-quyen">bài 8.3</a>.</li>
<li><strong>Tiêu đề commit đi qua biến môi trường <code>env:</code>, không nhét thẳng vào lệnh.</strong> Đây là chỗ người ta hay làm sai khi ghi bằng chứng; xem ngay bên dưới.</li>
<li><strong>Ký <em>manifest</em>, không ký từng tệp</strong>, và lưu bundle <code>.sigstore.json</code> cạnh nó.</li>
<li><strong>Artifact của workflow có hạn lưu</strong> (chỉnh bằng <code>retention-days</code>), trong khi bằng chứng cần sống lâu hơn nhật ký CI. Vì thế hai bước cuối tạo Release (<code>gh release create "$RELEASE" --verify-tag</code>) rồi đính gói bằng <code>gh release upload</code>. Cần bước tạo vì <strong>đẩy thẻ không tự sinh Release</strong>: thiếu nó, <code>upload</code> báo “release not found”. Cờ <code>--verify-tag</code> bắt lệnh dừng nếu thẻ chưa có trên remote thay vì lặng lẽ tạo thẻ mới.</li>
<li><strong>Chỉ đính cả gói vào Release khi repo/Release là riêng tư.</strong> Asset của Release công khai thì ai cũng tải được, mà gói chứa SBOM, báo cáo quét, người duyệt (xem bẫy bên dưới). Repo công khai thì chỉ đính <code>manifest.sha256</code> và <code>manifest.sigstore.json</code> (đủ để người ngoài kiểm chữ ký), còn gói đầy đủ gửi sang một kho riêng (repo riêng tư, hoặc bucket có phân quyền). NIST SSDF cũng gợi ý cất dữ liệu nguồn gốc ở nơi tách khỏi tệp phát hành hoặc ký nó (PS.3.1).</li>
</ul>
<p>Còn chỗ “hay làm sai” kia. Muốn ghi tiêu đề commit vào bằng chứng, nhiều người viết thẳng <code>&#36;{{ github.event.head_commit.message }}</code> vào <code>run:</code>. Tiêu đề commit do người khác đặt được, nên đó là <em>tiêm lệnh</em> (bài <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">8.4</a>): kẻ xấu đặt tiêu đề có dấu nháy và dấu chấm phẩy là chạy được lệnh của họ <em>ngay trong job đang nắm quyền ký</em>. Một bản “bad” để so sánh:</p>
<pre><code class="language-yaml">name: bad-evidence
on:
  push:
    tags: ['v*']
permissions:
  contents: read
jobs:
  evidence:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - name: Write commit subject
        run: echo "subject=&#36;{{ github.event.head_commit.message }}" &gt;&gt; subject.txt
      - name: Write branch name
        run: echo "ref=&#36;{{ github.head_ref }}" &gt;&gt; subject.txt</code></pre>
<div class="out">actionlint 1.7.12 (kèm shellcheck 0.11.0) là THẬT; chưa chạy trên runner GitHub

== ci/release-evidence.yml: khoá cấp cao name, on, permissions, concurrency, jobs; job evidence
actionlint mã thoát 0

== ci/bad-evidence.yml: khoá cấp cao name, on, permissions, jobs; job evidence
actionlint mã thoát 1
ci/bad-evidence.yml:13:32: "github.event.head_commit.message" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
   |
13 |         run: echo "subject=&#36;{{ github.event.head_commit.message }}" &gt;&gt; subject.txt
   |                                ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
ci/bad-evidence.yml:15:28: "github.head_ref" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
   |
15 |         run: echo "ref=&#36;{{ github.head_ref }}" &gt;&gt; subject.txt
   |                            ^~~~~~~~~~~~~~~</div>
<p>(Thật: actionlint 1.7.12, tích hợp shellcheck 0.11.0; js-yaml đọc lại khoá cấp cao. Workflow <strong>chưa chạy trên runner GitHub</strong>, chỉ kiểm cú pháp và lỗi.) Bản tốt qua sạch; bản xấu bị chỉ đúng hai dòng. Ở bản tốt, giá trị đi vào biến <code>COMMIT_SUBJECT</code> rồi được dùng như dữ liệu (<code>"$COMMIT_SUBJECT"</code>), không còn là mã.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner GitHub, cosign) — trên máy bạn, cần thấy:</strong> đẩy thẻ <code>v0.0.1</code> lên một kho thử của bạn thì job <code>evidence</code> chạy; tab Actions có artifact <code>evidence-v0.0.1</code>; trang Release có tệp <code>evidence-v0.0.1.tgz</code>. Rồi kiểm chữ ký bằng lệnh (theo README của cosign, kiểm cờ bằng <code>cosign verify-blob --help</code> nếu phiên bản của bạn khác):
<code>cosign verify-blob v0.0.1/manifest.sha256 --bundle v0.0.1/manifest.sigstore.json --certificate-identity "https://github.com/&lt;chủ&gt;/&lt;kho&gt;/.github/workflows/release-evidence.yml@refs/tags/v0.0.1" --certificate-oidc-issuer https://token.actions.githubusercontent.com</code>. <strong>Đạt khi:</strong> lệnh báo xác minh thành công; sửa một byte của <code>manifest.sha256</code> rồi chạy lại thì báo lỗi. SHA của action thay vào chỗ ghi chú “ghim SHA” theo <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a>.</p></div>

<h3>Góc kẻ xấu: làm giả bằng chứng, và bằng chứng của kẻ bị chiếm</h3>
<p>Kẻ xấu có hai mục tiêu với bằng chứng: <em>che</em> một lỗi có thật (đổi “1 critical” thành “0”) hoặc <em>bịa</em> một lần quét chưa từng chạy. Ba cách làm giả ở trên là bài thực hành nhỏ cho việc đó; hai điểm sau là điểm yếu thật của mọi hệ thống bằng chứng:</p>
<ul>
<li><strong>Bằng chứng do chính job bị chiếm ghi ra.</strong> Theo thông báo bảo mật của Codecov (đăng ngày 15/04/2021), script Bash Uploader bị sửa để gửi biến môi trường của CI (chứa bí mật) ra ngoài, và khách hàng phải xoay toàn bộ bí mật CI. Bài học cho bằng chứng: nếu một bước lạ chạy trong cùng job với bước ký, bước lạ đó <em>đọc được cả khoá lẫn bằng chứng</em>. Vì vậy 7.4 tách bước ký ra khỏi bước build, và <a href="/courses/devsecops/learn?lessonSlug=dso-8-5-runner">bài 8.5</a> dạy runner dùng một lần. Gói do runner bị chiếm ký vẫn xanh ở phép kiểm 1–3. Đừng hiểu nhầm rằng “danh tính ký gắn đúng workflow” là đủ: danh tính đó chỉ ngăn <em>người ngoài workflow</em> ký thay bạn. Một bước lạ chạy <em>bên trong</em> chính workflow đó vẫn xin được chứng chỉ hợp lệ và ký được. Với job bị chiếm, bạn cần thêm bốn lớp: (1) tách bước ký khỏi bước build, ở job riêng; (2) chỉ cho phép action đã ghim SHA (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a>); (3) runner dùng một lần (8.5); (4) đối chiếu nguồn độc lập: bản ghi trong Rekor (sổ công khai của Sigstore) và lịch sử Release xem có khớp không.</li>
<li><strong>Bản phát hành không giống thứ trong git.</strong> Ngày 29/03/2024, Andres Freund công bố trên oss-security một cửa hậu nhắm vào sshd trong <em>bản phát hành upstream</em> của xz/liblzma (CVE-2024-3094), được phát hiện vì đăng nhập ssh tốn CPU bất thường. Đừng suy diễn rằng gói bằng chứng của ta “sẽ bắt được xz”; nó không được thiết kế cho vụ đó. Nhưng phép kiểm (4), dựng lại artifact từ đúng commit rồi so digest (khi build đã tái lập được), là loại phép kiểm hỏi thẳng “thứ phát hành có đúng là từ nguồn tôi đã xem xét không”, và là lý do digest chứ không phải tên phiên bản mới là thứ cần ghi.</li>
</ul>

<h3>Nhẹ nhàng cho đội nhỏ: bắt đầu bằng một dòng</h3>
<p>Gói đầy đủ ở trên hợp với đội có khách audit. Một người vận hành một VPS không cần ngay tất cả. Nguyên tắc: <strong>bắt đầu từ năm câu hỏi bạn sẽ muốn trả lời lúc 2 giờ sáng sau sự cố</strong>, và ghi đúng chừng đó. Với cuongthai.com chúng là: commit nào, lockfile nào, có bí mật trong lịch sử không, băm của mã nguồn đã đẩy, ai bấm và lúc nào. Một script chạy ngay trước bước tráo container và ghi một dòng:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# evidence-nha.sh — bản gọn cho đội một người: mỗi lần deploy ghi MỘT dòng bằng chứng.
# src = băm CÂY NGUỒN (git archive), KHÔNG phải digest ảnh Docker. Muốn ghi digest ảnh thật: docker buildx imagetools inspect &lt;ảnh&gt; --format '{{json .Manifest.Digest}}'
# Dùng: ./evidence-nha.sh &lt;thư-mục-repo&gt; &lt;sha-commit&gt; &lt;tệp-nhật-ký.tsv&gt;
set -euo pipefail
repo=&#36;{1:?thiếu thư mục repo}; sha=&#36;{2:?thiếu sha}; log=&#36;{3:?thiếu tệp nhật ký}

lock=$(git -C "$repo" show "$sha:package-lock.json" | shasum -a 256 | cut -d' ' -f1)
leaks=$(gitleaks git --log-opts "$sha" --redact --no-banner --log-level error &#92;
  --exit-code 0 --report-format json --report-path - "$repo" | jq 'length')
src=$(git -C "$repo" archive --format=tar "$sha" | shasum -a 256 | cut -d' ' -f1)
subject=$(git -C "$repo" log -1 --format=%s "$sha")

[ "$leaks" -eq 0 ] || { echo "DỪNG: gitleaks thấy $leaks bí mật trong lịch sử" &gt;&amp;2; exit 1; }
printf '%s&#92;t%s&#92;t%s&#92;tlock=%s&#92;tleaks=%s&#92;tsrc=sha256:%s&#92;tby=%s&#92;n' &#92;
  "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$sha" "$subject" "&#36;{lock:0:12}" "$leaks" "&#36;{src:0:12}" "&#36;{USER:-unknown}" &gt;&gt; "$log"
echo "đã ghi 1 dòng vào &#36;{log##*/}"</code></pre>
<div class="out">shellcheck 0.11.0, gitleaks, git, jq là THẬT; thời gian đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác, đây là một lần chạy
shellcheck evidence-nha.sh → mã thoát 0 (không cảnh báo)
đã ghi 1 dòng vào evidence-nha.tsv  (92 ms)
đã ghi 1 dòng vào evidence-nha.tsv  (85 ms)

Nội dung tệp nhật ký (các cột cách nhau bằng tab):
2026-12-09T13:06:08Z	d813028bcadb73dfcacf061ad50702973d4dfd4b	feat: dat phong lab	lock=21bee74c7b74	leaks=0	src=sha256:0914116f5e8b	by=cuong
2026-12-09T13:06:08Z	1ee121049204c24ff08d7ca7d720200d16c50bab	fix: nang demo-pdf len 2.0.2	lock=c79c3ce2481f	leaks=0	src=sha256:63ff37d0fdd6	by=cuong

Dung lượng: gói đầy đủ v1.2.0 = 2825 byte (8 tệp); nhật ký một dòng = 150 byte

Thêm một commit có bí mật giả (ghép lúc chạy) rồi chạy lại → mã thoát 1; stderr: DỪNG: gitleaks thấy 1 bí mật trong lịch sử
nhật ký có thêm dòng không? KHÔNG</div>
<p>(Thật: shellcheck 0.11.0, gitleaks, git, jq. Thời gian đo trên máy soạn macOS arm64, một lần chạy; Máy bạn sẽ khác.) Ba điều rút ra. Thứ nhất, một dòng cỡ 150 byte so với gói đầy đủ cỡ 2,8 KB; hai thứ đó không loại trừ nhau, dòng nhật ký là <em>mục lục</em> còn gói là hồ sơ. Thứ hai, script <strong>dừng deploy</strong> nếu gitleaks thấy bí mật: bằng chứng và cổng cùng một chỗ. Thứ ba, nhật ký nằm trên VPS thì cũng chịu số phận của VPS; nếu lưu thật, hãy sao nó ra nơi khác (một bucket riêng chỉ ghi thêm, hay đính vào release). Còn bao lâu phải giữ thì do hợp đồng và khách hàng quy định, không có con số chung.</p>
<div class="callout warn"><p><strong>Cột <code>src=</code> là băm cây nguồn, không phải digest ảnh.</strong> Script băm kết quả <code>git archive</code> của commit, tức là băm mã nguồn. Nhưng cuongthai.com đẩy <em>ảnh</em> lên GHCR, và ảnh có digest riêng. Muốn nhật ký trả lời đúng “ảnh nào đang chạy”, hãy lấy digest ảnh thật rồi ghi thêm vào dòng nhật ký: <code>docker buildx imagetools inspect &lt;ảnh&gt; --format '{{json .Manifest.Digest}}'</code> (ảnh đã đẩy lên registry) hoặc <code>docker inspect --format '{{index .RepoDigests 0}}' &lt;ảnh&gt;</code> (ảnh có trên máy). Hai giá trị <code>src=</code> và digest ảnh không thay thế nhau: một cái nói “mã nguồn nào”, cái kia nói “ảnh nào”.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gói bằng chứng cũng là tài liệu nhạy cảm.</strong> SBOM lộ danh sách thư viện, báo cáo quét lộ chỗ còn yếu, nhật ký lộ ai deploy lúc nào. Dùng <code>--redact</code> khi chạy gitleaks (như ở trên) để báo cáo không chép lại chính bí mật tìm thấy, và lưu gói ở nơi có kiểm soát truy cập, không phải thư mục công khai của release công khai.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu máy quét hỏng hoặc bị tắt?</strong> Gói thiếu <code>gitleaks.json</code> thì phép kiểm (2) hỏng vì tệp bắt buộc không có. “Thiếu bằng chứng” phải là lỗi, không phải im lặng.</li>
<li><strong>Nếu phát hành khẩn, đi cổng khẩn cấp (break-glass, bài 9.2)?</strong> Vẫn thu gói, và ghi rõ vào nó rằng đã dùng ngoại lệ, ai duyệt. Kiểm toán viên tin một ngoại lệ có tên hơn là một khoảng trống.</li>
<li><strong>Nếu khách hỏi bản của 14 tháng trước mà artifact CI đã hết hạn?</strong> Lúc đó bạn thấy vì sao phải đính gói vào Release hay kho riêng chứ không chỉ để ở artifact của workflow.</li>
<li><strong>Nếu tag <code>v1.2.0</code> bị dời sang commit khác?</strong> Gói vẫn gắn commit và digest cũ, nên kiểm sẽ báo lệch. Tag một mình không chứng minh được gì.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Bằng chứng sinh ra từ việc đang làm, không từ việc “chuẩn bị audit”.</strong> PR có người duyệt, CI xanh, bản build có SBOM, chữ ký, provenance: tất cả đã nằm sẵn trong hệ thống. Việc của bạn là chỗ lưu và cách truy.</li>
<li><strong>Khách hàng gửi bảng câu hỏi bảo mật</strong> và có thể đánh giá định kỳ; đội trả lời bằng đường dẫn tới bằng chứng. Người trả lời thường là security champion hoặc tech lead, DevOps cấp dữ liệu.</li>
<li><strong>Kiểm toán thường lấy mẫu:</strong> chọn vài bản phát hành và hỏi “cho xem toàn bộ dấu vết”. Vì vậy mọi bản đều phải đủ, không thể “chỉ bản quan trọng”.</li>
<li><strong>Có một chỗ tập trung</strong> để xem kết quả quét nhiều dự án (bài <a href="/courses/devsecops/learn?lessonSlug=dso-10-2-defectdojo">10.2</a>, DefectDojo), nhưng bằng chứng của <em>một bản phát hành</em> vẫn nên đi cùng bản đó.</li>
<li><strong>Khung tham chiếu:</strong> NIST SSDF (SP 800-218, đã đối chiếu với bản PDF của NIST). Thực hành <strong>PS.3.1</strong> là lưu trữ an toàn các tệp phát hành cùng dữ liệu hỗ trợ (thông tin kiểm toàn vẹn, dữ liệu nguồn gốc); <strong>PS.3.2</strong> là thu thập, bảo vệ, duy trì và chia sẻ dữ liệu nguồn gốc (provenance) cho mọi thành phần của từng bản phát hành, ví dụ bằng SBOM. Gói bằng chứng của bài này đáp một phần hai thực hành đó; mức đòi hỏi cụ thể vẫn do khách hàng và kiểm toán viên quyết, nên hãy đọc nguyên văn thay vì tin tóm tắt của ai, kể cả của bài này.</li>
<li><strong>Thời hạn lưu và ai được xem</strong> do hợp đồng và chính sách công ty quyết; hỏi, đừng tự đoán.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào một VPS + script vẫn đủ</h3>
<p>Hôm nay cuongthai.com build ảnh ở máy nhà, đẩy lên GHCR, VPS kéo về và tráo bằng <code>deploy-nha.sh</code>; GitHub Actions chỉ chạy lint và typecheck; bí mật nằm ở <code>.env</code> trên VPS. Có smoke-test sau deploy chặn route trả 404. Nghĩa là <em>kiểm</em> thì có, <em>ghi lại để kiểm sau</em> thì chưa: nếu có người hỏi “bản đang chạy lúc 03/07 là commit nào?”, câu trả lời nằm trong trí nhớ của bạn. Với một người, một VPS, không khách audit, <strong>một dòng nhật ký như <code>evidence-nha.sh</code> đã là đủ và đúng cỡ</strong>. Nó vá đúng lỗ hổng đã làm 23/09 xảy ra (không biết cái gì đã đi đâu).</p>
<p>Khi nào đáng nâng lên gói đầy đủ có chữ ký? Khi một trong các điều sau xảy ra: có khách hàng đòi bằng chứng bằng văn bản; nhiều người cùng bấm phát hành (như vụ 19–20/08); hoặc bạn gặp sự cố lần thứ hai chỉ vì không biết bản nào đang chạy. Đừng dựng cả hệ thống trước khi có một trong ba lý do đó.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>(Intern) “Bằng chứng tuân thủ lấy từ pipeline là gì? Cho một ví dụ.”</strong> Mẫu: kết quả có thể kiểm của các biện pháp kiểm soát, được pipeline ghi lại lúc phát hành: ai duyệt PR, kết quả quét bí mật và thư viện, test, SBOM, chữ ký, gắn với commit và digest của bản đó. Đào sâu: “vì sao không chụp màn hình?” — vì ảnh chụp không kiểm lại được bằng máy, không gắn commit, dễ sửa. Lỗi hay gặp: nói “pipeline xanh là tuân thủ”; xanh chỉ là một bước.</li>
<li><strong>(Fresher) “Làm sao chứng minh ảnh đang chạy ở prod đúng từ commit đã duyệt?”</strong> Mẫu: ghi digest ảnh ở bước build (kèm commit), ghi digest ở bước deploy, rồi nối hai dòng; truy từ digest ngược về commit và PR. Đào sâu: “sao không dùng tag?” — tag đổi hướng được, digest thì không. Lỗi hay gặp: đẩy <code>HEAD</code> lúc đẩy thay vì SHA đã chốt (đúng lỗi 23/09 của cuongthai.com).</li>
<li><strong>(1–2 năm) “Bằng chứng nằm cùng chỗ với thứ nó chứng nhận thì có rủi ro gì?”</strong> Mẫu: runner bị chiếm có thể ghi bằng chứng giả và ký bằng chính khoá của runner; chữ ký vẫn đúng. Giảm rủi ro: ký keyless gắn danh tính workflow (chỉ chặn <em>người ngoài</em> workflow; một bước lạ chạy trong chính workflow đó vẫn ký được), nên phải thêm: tách bước ký khỏi bước build, chỉ cho phép action ghim SHA, runner dùng một lần, ràng buộc nội dung vào commit và digest, đối chiếu một nguồn độc lập (Rekor, lịch sử Release), ghim băm sổ ở nơi khác. Đào sâu: “chuỗi băm có chống được người ghi cả tệp không?” — không, như demo ở trên. Lỗi hay gặp: coi chữ ký hợp lệ là đủ.</li>
<li><strong>(3+ năm) “Thiết kế cách lưu bằng chứng cho đội năm người, khách yêu cầu ISO 27001, chi phí thấp.”</strong> Mẫu: một job sau mỗi release thu gói nhỏ, ký manifest, đính vào release và sao sang một kho chỉ-ghi-thêm; thời hạn lưu theo hợp đồng; phép kiểm chạy tự động trên bản mới; chỉ thu kết luận cô đọng, không thu log thô. Đào sâu: “làm sao biết gói không rỗng?” — job kiểm hằng tuần chạy phép kiểm trên bản mới nhất và báo khi thiếu tệp bắt buộc. Lỗi hay gặp: thu mọi thứ “cho chắc” rồi không ai đọc.</li>
</ul>

<h3>Chạy thử từng bước (trên máy bạn)</h3>
<p>Cần: Git, <code>gitleaks</code>, <code>openssl</code>, <code>jq</code>, <code>shasum</code> (macOS và Linux có sẵn; Windows dùng Git Bash). Cài theo <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài lab 0.1</a>. Trên macOS, <code>/usr/bin/openssl</code> là LibreSSL, không tạo được khoá ed25519 ("Algorithm ed25519 not found"): cài OpenSSL 3 trở lên (ví dụ <code>brew install openssl@3</code>), đưa nó lên đầu <code>PATH</code> rồi kiểm bằng <code>openssl version</code>. Tạo thư mục <code>lab93/</code>, lưu hai tệp bên dưới thành <code>collect.sh</code> và <code>verify.sh</code> rồi <code>chmod +x</code>. <code>collect.sh</code> thu và ký; <code>verify.sh</code> kiểm bốn câu.</p>
<div class="callout warn"><p><strong>Lưu ý trước khi chạy:</strong> bản bash là bản rút gọn và <em>đánh số khác</em> phần “Kiểm một gói” ở trên. Ở đây câu 3 là “dựng lại từ commit ra đúng digest” và câu 4 là “gitleaks không thấy bí mật”; bản bash <strong>chưa có</strong> câu “cùng một commit”. Khi bài nói “câu 3 / câu 4” trong phần chạy thử, hãy hiểu theo số của bản bash.</p></div>
<pre><code class="language-bash">#!/usr/bin/env bash
# collect.sh — thu bằng chứng cho MỘT commit, ký manifest.
# Dùng: ./collect.sh &lt;repo&gt; &lt;sha&gt; &lt;thư-mục-ra&gt; &lt;khoá-riêng.pem&gt;
set -euo pipefail
repo=&#36;{1:?repo}; sha=&#36;{2:?sha}; out=&#36;{3:?thư mục ra}; key=&#36;{4:?khoá riêng}
rm -rf "$out"; mkdir -p "$out"

git -C "$repo" rev-parse "$sha^{commit}" &gt; "$out/commit.txt"
git -C "$repo" log -1 --format=%B "$sha" | grep -E '^(PR|Reviewed-by):' &gt; "$out/review.txt" || true
git -C "$repo" show "$sha:package-lock.json" &gt; "$out/package-lock.json"
git -C "$repo" archive --format=tar "$sha" | shasum -a 256 | cut -d' ' -f1 &gt; "$out/artifact.sha256"
gitleaks git --log-opts "$sha" --redact --no-banner --log-level error --exit-code 0 &#92;
  --report-format json --report-path "$out/gitleaks.json" "$repo"

(cd "$out" &amp;&amp; shasum -a 256 commit.txt review.txt package-lock.json artifact.sha256 gitleaks.json &gt; manifest.sha256)
openssl pkeyutl -sign -inkey "$key" -rawin -in "$out/manifest.sha256" -out "$out/manifest.sig"
echo "xong: $(wc -l &lt; "$out/manifest.sha256" | tr -d ' ') tệp trong manifest, đã ký"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# verify.sh — kiểm một gói bằng chứng.
# Dùng: ./verify.sh &lt;repo&gt; &lt;thư-mục-gói&gt; &lt;khoá-công-khai.pem&gt;
set -uo pipefail
repo=&#36;{1:?repo}; dir=&#36;{2:?gói}; pub=&#36;{3:?khoá công khai}
fail=0
check() { if "$@" &gt; /dev/null 2&gt;&amp;1; then echo "ĐẠT  $label"; else echo "HỎNG $label"; fail=1; fi; }

label="1 chữ ký manifest"; check openssl pkeyutl -verify -pubin -inkey "$pub" -rawin -in "$dir/manifest.sha256" -sigfile "$dir/manifest.sig"
# shellcheck disable=SC2329  # được gọi gián tiếp qua check
hashes() ( cd "$dir" &amp;&amp; shasum -a 256 -c manifest.sha256 )
label="2 băm từng tệp khớp manifest"; check hashes
sha=$(cat "$dir/commit.txt")
label="3 dựng lại từ commit ra đúng digest"
check test "$(git -C "$repo" archive --format=tar "$sha" | shasum -a 256 | cut -d' ' -f1)" = "$(cat "$dir/artifact.sha256")"
label="4 gitleaks không thấy bí mật"; check test "$(jq length "$dir/gitleaks.json")" -eq 0
exit "$fail"</code></pre>
<p>Tiếp theo tạo kho thử, khoá, rồi thu và kiểm:</p>
<pre><code class="language-bash">git init -q -b main app &amp;&amp; cd app
git config user.email demo@example.invalid &amp;&amp; git config user.name demo
echo '{"name":"labflow-api","version":"1.2.0","lockfileVersion":3,"packages":{}}' &gt; package-lock.json
echo 'console.log("xin chao")' &gt; app.js
git add . &amp;&amp; git commit -q -m "feat: ban dau" -m $'PR: #1&#92;nReviewed-by: Minh &lt;minh@example.invalid&gt;'
cd ..
openssl genpkey -algorithm ed25519 -out priv.pem
openssl pkey -in priv.pem -pubout -out pub.pem
SHA=$(git -C app rev-parse HEAD)
./collect.sh app "$SHA" evidence-v1 priv.pem
./verify.sh app evidence-v1 pub.pem</code></pre>
<p>Dưới đây là chạy thật trên máy soạn (script <code>06-tu-go.sh</code> gồm đúng những lệnh trên, rồi sửa một byte, rồi thêm commit có bí mật giả ghép lúc chạy). Dòng <code>$ …</code> là lệnh script in ra cho dễ đọc:</p>
<div class="out">$ ./collect.sh app &lt;sha&gt; evidence/v1 priv.pem
xong: 5 tệp trong manifest, đã ký

$ ls evidence/v1
artifact.sha256
commit.txt
gitleaks.json
manifest.sha256
manifest.sig
package-lock.json
review.txt

$ cat evidence/v1/manifest.sha256 (rút gọn băm)
227748e317431ae9  commit.txt
5ab29aea8d6d86d2  review.txt
164768597b53e784  package-lock.json
003212d8fedd34cb  artifact.sha256
37517e5f3dc66819  gitleaks.json

$ ./verify.sh app evidence/v1 pub.pem
ĐẠT  1 chữ ký manifest
ĐẠT  2 băm từng tệp khớp manifest
ĐẠT  3 dựng lại từ commit ra đúng digest
ĐẠT  4 gitleaks không thấy bí mật
mã thoát: 0

--- sửa tay review.txt (đổi người duyệt) rồi kiểm lại
ĐẠT  1 chữ ký manifest
HỎNG 2 băm từng tệp khớp manifest
ĐẠT  3 dựng lại từ commit ra đúng digest
ĐẠT  4 gitleaks không thấy bí mật
mã thoát: 1

--- thêm commit mới có bí mật giả (ghép lúc chạy) rồi thu lại bản v2
xong: 5 tệp trong manifest, đã ký
ĐẠT  1 chữ ký manifest
ĐẠT  2 băm từng tệp khớp manifest
ĐẠT  3 dựng lại từ commit ra đúng digest
HỎNG 4 gitleaks không thấy bí mật
mã thoát: 1</div>
<p>Hai lần HỎNG đều đúng như dự kiến: lần một vì <code>review.txt</code> bị sửa (câu 2 theo số của bản bash); lần hai vì lịch sử có một bí mật (câu 4 theo số của bản bash) và nhờ đó gói của bản v2 <em>ghi sự thật</em> rằng bản này không nên phát hành. Chuỗi giả sinh lúc chạy và không được in ra, nên bài này không chứa token nào.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng <code>lab93/</code> như phần trên, chạy <code>collect.sh</code> và <code>verify.sh</code> cho commit đầu; xác nhận cả bốn dòng ĐẠT.</li>
<li>Sửa <strong>một chữ</strong> trong <code>evidence-v1/review.txt</code>, chạy lại <code>verify.sh</code>. Chép lại dòng nào HỎNG và giải thích bằng lời vì sao câu 1 vẫn ĐẠT.</li>
<li>Làm lại bước 1 trên một thư mục sạch (đừng dùng gói đã sửa ở bước 2). Thêm một commit thứ hai sạch (không bí mật), thu <code>evidence-v2</code>. Rồi thu lại <code>evidence-v1b</code> cho commit đầu, <em>chép</em> <code>gitleaks.json</code> từ <code>evidence-v2</code> đè lên <code>evidence-v1b</code> và chạy <code>verify.sh</code>. Bạn sẽ thấy cả bốn dòng vẫn ĐẠT: hai tệp giống hệt nhau từng byte (<code>[]</code>) và bản bash không ghi commit vào kết quả quét. Đó chính là lỗ hổng của câu “cùng một commit” ở phần “Kiểm một gói” (bản bash chưa có câu này). Sửa <code>collect.sh</code> và <code>verify.sh</code> để bắt được (gợi ý: ghi SHA đã quét vào một tệp riêng trong manifest và so với <code>commit.txt</code>).</li>
<li>Viết <code>evidence-nha.sh</code> (bản gọn ở trên) cho kho của bạn, chạy hai lần ở hai commit, đọc lại tệp TSV.</li>
</ol><p><strong>Đạt khi:</strong> bạn có output hai lần chạy <code>verify.sh</code> (một ĐẠT cả bốn, một có đúng một dòng HỎNG), bản <code>verify.sh</code> đã sửa ở bước 3 báo HỎNG khi dán <code>gitleaks.json</code> của bản khác, và một tệp TSV có hai dòng với giá trị <code>src=</code> khác nhau.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Compliance evidence (bằng chứng tuân thủ)</span><span class="v">Kết quả kiểm được, ghi lại lúc làm, chứng minh một biện pháp kiểm soát đã chạy.</span></div>
<div class="kv"><span class="k">Control (biện pháp kiểm soát)</span><span class="v">Việc cụ thể bạn làm để thi hành một chính sách, ví dụ “mọi PR cần một người duyệt”.</span></div>
<div class="kv"><span class="k">Manifest (danh mục băm)</span><span class="v">Tệp liệt kê tên tệp và băm SHA-256 của từng tệp; ký manifest là ký cả gói.</span></div>
<div class="kv"><span class="k">Digest (dấu vân tay nội dung)</span><span class="v">Băm của chính nội dung artifact; đổi một byte là đổi digest, khác với tag có thể bị dời.</span></div>
<div class="kv"><span class="k">Traceability (truy vết)</span><span class="v">Đi được từ thứ chạy ở prod ngược về commit và người duyệt, và ngược lại.</span></div>
<div class="kv"><span class="k">Append-only ledger (sổ cái chỉ-ghi-thêm)</span><span class="v">Sổ chỉ nối thêm dòng; mỗi dòng mang băm dòng trước nên sửa giữa chừng bị lộ.</span></div>
<div class="kv"><span class="k">Orphan deploy (deploy mồ côi)</span><span class="v">Lần deploy có digest mà không dòng build nào sinh ra nó: không rõ nguồn gốc.</span></div>
<div class="kv"><span class="k">Retention (thời hạn lưu)</span><span class="v">Bao lâu một tệp được giữ; artifact của workflow có hạn, bằng chứng cần giữ lâu hơn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bằng chứng tuân thủ là kết quả kiểm được của các cổng, ghi lại ngay lúc phát hành, không phải báo cáo viết sau.</li>
<li>Một gói nhỏ cho mỗi bản: commit và người duyệt, quét bí mật, SBOM, quét thư viện, test, digest, rồi ký một manifest.</li>
<li>Chữ ký đúng chưa đủ: phải ràng buộc mọi tệp với đúng commit và digest, nếu không bằng chứng cũ dán vào bản mới vẫn xanh.</li>
<li>Truy vết đi bằng commit SHA và digest, không bằng tag; deploy không có dòng build đứng sau là deploy mồ côi.</li>
<li>Chuỗi băm không chống được kẻ có quyền ghi cả tệp; ghim băm cuối ở nơi khác, ký theo danh tính workflow.</li>
<li>Đội một người bắt đầu bằng một dòng nhật ký mỗi lần deploy, rồi nâng lên gói đầy đủ khi có khách audit hoặc nhiều người cùng phát hành.</li>
</ul>

<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">Khung thực hành phát triển phần mềm an toàn; xem các thực hành về nguồn gốc của từng bản phát hành.</span></span>
</a>
<a class="link-card" href="https://slsa.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">SLSA — Supply-chain Levels for Software Artifacts</span><span class="lc-sub">Các mức và định dạng provenance: bằng chứng về nguồn gốc bản build, nền của gói bằng chứng.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">Sigstore — tài liệu</span><span class="lc-sub">Ký keyless và sổ công khai: cách ký manifest không cần giữ khoá dài hạn.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — secure use reference</span><span class="lc-sub">Chống tiêm lệnh và cấp quyền tối thiểu cho job ghi bằng chứng.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — 🧪 Lab 9: A ticket gate for LabFlow + 🛠 Project milestone 9|||9.4 — 🧪 Lab 9: Máy soát vé cho LabFlow + 🛠 Mốc dự án 9",
      slug: "dso-9-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 9: ráp luật cấu hình, cổng chặn merge/phát hành có ngoại lệ có hạn và gói bằng chứng ký thành một máy soát vé, sửa máy 'cho có' từ 33/65 lên 65/65 ca, rồi đưa nó vào kho của dự án bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4 · Lab + Project milestone 9</span>
<h2>A ticket gate for LabFlow: assemble the policy, gates and evidence of chapter 9 into one working machine, then put it into pull requests</h2>
<p class="lead">The three previous lessons taught three pieces: rules written as code (9.1), a gate that blocks a merge versus a gate that blocks a release (9.2), and a signed evidence pack for every release (9.3). This lesson assembles them into ONE machine: 7 configuration rules, a gate decision engine with waivers, and an evidence-pack verifier. You fix a "for show" machine from 33/65 to 65/65 cases, try to break it six ways, then place it into the repository of your own project.</p>

<div class="callout ok"><p><strong>Background from this chapter:</strong> <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">9.1</a> (rules for config files, Rego, Conftest, testing rules), <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a> (two gates, waivers with an expiry date and a reviewer), <a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">9.3</a> (the evidence pack, the manifest, the four verification questions). You need the tools and working folder set up in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a> (Node 22+, <code>npm i js-yaml@4</code>), and the threat model you wrote in <a href="/courses/devsecops/learn?lessonSlug=dso-0-2-lab">milestone 0</a>.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>: required checks, an aggregate job and rulesets are the MECHANISM GitHub uses to block a merge when a job is red. This lesson does NOT teach that mechanism again. It asks something else: what runs inside that red job, which rule made it red, and what evidence remains after the release has gone out?</p></div>

<h3>Background: "the client sent a questionnaire, please look at it for me"</h3>
<p>In your first week of OJT (on-the-job training) at an outsourcing project, your team lead forwards you an email from the client: "Is the deployment configuration checked automatically before it goes live? Who approves exceptions, and when do they expire? For each release, what evidence do you keep?" Three questions, three pieces of chapter 9. If the answer is "we have people who look carefully", the client writes "not met". If it is "here is the <code>policy-gate</code> job, here is the file of time-limited exceptions, here is the signed evidence pack for v1.2.0", the client writes "met" and asks the next question.</p>
<p>An everyday comparison: the ticket gate at a metro station. The rule "no ticket, no entry" has been on the wall for years, but only when the rule is built into a gate machine are the late, the rushed and the regulars all treated the same. The station also has two lanes: the normal lane for passengers, and a staffed lane for special cases, where the attendant writes down who was let through, why, and until when. The policy is the rule, the gates are the two lanes, the waiver is the staffed lane with a logbook, and the evidence is the end-of-day logbook. This lesson makes you build the whole station, not just one machine.</p>
<p>For cuongthai.com this is much lighter: one VPS, Docker Compose, images built at home and pulled by the VPS, deploys by a hand-run script. On 10/10/2026, running tests on a personal machine with the real R2 key left test garbage on the production bucket; the fix was a storage and email "sandbox" that turns itself on when the environment is not production. That is also a gate written as code, but inside the application rather than the pipeline. The section "cuongthai.com: how much is enough" below says which parts of this lesson you should do early.</p>

<h3>Lab map: one machine, three jobs</h3>
<p>The machine takes three kinds of input and returns three kinds of answer. Each job is an exported function, and the grader calls each function with each case.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Job 1</span><span class="lz-t">kiemCauHinh(name, text)</span><span class="lz-d">Pick the rules by file NAME (compose, Dockerfile, k8s, terraform plan), read the structure, return the violated rule codes: P1…P7.</span></div>
<div class="lz-step"><span class="lz-k">Job 2</span><span class="lz-t">quyet(finding, gate, ctx)</span><span class="lz-d">A finding goes through gates.yml: first matching rule wins, there is a rehearsal mode, then valid waivers are subtracted. Returns BLOCK, WARN or WAIVED.</span></div>
<div class="lz-step"><span class="lz-k">Job 3</span><span class="lz-t">kiemGoi(pack, ctx)</span><span class="lz-d">The evidence pack of one release: signature, pinned key, per-file hash, extra/missing files, the commit being deployed, whether the content passes the gate.</span></div>
<div class="lz-step"><span class="lz-k">Wire-up</span><span class="lz-t">CLI + policy-gate job</span><span class="lz-d">soat-cli.mjs walks the whole repository; exit code 1 turns the job red, and the pull request cannot merge.</span></div>
</div>
<table><thead><tr><th>Rule</th><th>Question</th><th>Source lesson</th></tr></thead><tbody>
<tr><td>P1</td><td>compose: is a PostgreSQL (5432) or Redis (6379) port published on all interfaces?</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">9.1</a></td></tr>
<tr><td>P2</td><td>compose: does <code>image</code> have a fixed tag (not missing, not <code>:latest</code>) or a digest?</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4</a>, 9.1</td></tr>
<tr><td>P3</td><td>compose: is any container <code>privileged: true</code>?</td><td>9.1</td></tr>
<tr><td>P4</td><td>Dockerfile: does every <code>FROM</code> (except <code>scratch</code> and earlier stage names) have a fixed tag?</td><td>5.4, 9.1</td></tr>
<tr><td>P5</td><td>Dockerfile: does the FINAL stage have a non-root <code>USER</code>?</td><td>5.4, 9.1</td></tr>
<tr><td>P6</td><td>Kubernetes: does a LoadBalancer/NodePort Service expose a database port outside the cluster?</td><td>9.1</td></tr>
<tr><td>P7</td><td>Terraform plan (JSON): is there a rule opening a database port to 0.0.0.0/0, ::/0 or an unknown range?</td><td>9.1, <a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3</a></td></tr>
<tr><td>Gate</td><td>Two gates, time-limited waivers, rehearsal before real blocking</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a></td></tr>
<tr><td>Pack</td><td>Signature + pinned key + hash + commit + content passes the gate</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">9.3</a></td></tr>
</tbody></table>
<p>Three layers guard the same door, and each sees a different kind of error. Your machine is the middle layer:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">People and process</span><span class="lz-v">CODEOWNERS for the policy/ folder, a ruleset requiring a PR and checks, the waiver reviewer. Catches what no machine catches: who may change the rules.</span></div>
<div class="lz-layer"><span class="lz-k">Team policy (your machine)</span><span class="lz-v">P1…P7, gates.yml, the pack rules. These are LABFLOW'S RULES: ports 5432 and 6379, the pr/release gates, the pinned signing key. General tools do not know these conventions.</span></div>
<div class="lz-layer"><span class="lz-k">General tools (Conftest/OPA, actionlint, shellcheck)</span><span class="lz-v">Read many formats, a standard rule language, maintained by a community. In part 2 you put them next to your own machine.</span></div>
</div>
<div class="callout warn"><p><strong>Three kinds of content in this lesson (read carefully):</strong> (1) <strong>Really run on the authoring machine</strong> (macOS arm64, Node v26.8.1, a single run, your machine will differ): Terraform 1.5.7 (<code>init</code>, <code>validate</code>, <code>plan</code>, <code>show -json</code> with <code>terraform_data</code>, no network needed), OpenSSL 4.1.0, jq 1.7.1, actionlint 1.7.12, shellcheck 0.11.0, js-yaml 4 and <code>node:crypto</code>. (2) <strong>Self-written, not real tools</strong>: the gate machine, the grader, the CLI, the Milestone 9 checker. They read the real formats (YAML, plan JSON) and apply rules set by this lesson; they are not OPA, Conftest or GitHub. The signature in the pack is a real Ed25519 signature made with <code>node:crypto</code>, and the real OpenSSL verifies it again. (3) <strong>Commands for you to type</strong> (Conftest): the authoring machine does not have Conftest, so only the command is printed, with a description of what to see. The numbers below (33/65, 65/65, which cases catch what) all come from programs that really ran.</p></div>

<h3>The task and requirements</h3>
<p>You receive <code>khoi-dau/soat.mjs</code>: a "for show" machine that only greps for <code>5432:</code> and <code>:latest</code>, blocks every high/critical finding the same way at both gates, and trusts the key inside the pack. The grader builds 65 cases (36 config, 18 gate, 11 pack), each with a known expected result. Turn the starting machine into a real one.</p>
<ol>
<li><code>kiemCauHinh(name, text)</code> returns a sorted array of rule codes. Choose rules by file NAME: <code>docker-compose*.yml</code>/<code>compose*.yml</code> is compose; <code>Dockerfile*</code>; files in a <code>k8s/</code> folder; <code>*.plan.json</code>. Other files (for example <code>ci.yml</code>) get no rule.</li>
<li>P1: walk EVERY form of <code>ports</code>: one-part, two-part and three-part strings with an IP, IPv6 <code>[::1]:…</code>, a <code>/tcp</code> suffix, a bare number, and the long syntax (<code>target</code>, <code>published</code>, <code>host_ip</code>). Only the CONTAINER port (the last part) decides whether it is a database. Binding <code>127.0.0.1</code> or <code>::1</code> is fine. <code>expose:</code> publishes nothing to the host.</li>
<li>P2, P3, P4: pin with a tag other than <code>latest</code> or a digest <code>@sha256:</code>. The <code>:</code> in <code>localhost:5000/app</code> is the registry's port, not a tag. P4 skips <code>scratch</code> and stage names declared with <code>AS</code>.</li>
<li>P5: look at the USER of the FINAL stage (after the last <code>FROM</code>). <code>USER root</code>, <code>USER 0</code> and <code>USER 0:0</code> are all root.</li>
<li>P6: a file with several YAML documents (<code>---</code>); P7: read <code>resource_changes[].change.after.input</code> and <code>after_unknown</code> of the plan JSON.</li>
<li><code>quyet(f, stage, ctx)</code>: read <code>ctx.policy</code> (the parsed gates.yml), first matching rule wins; a rule with <code>enforce_from</code> that has not reached its date only warns; only a finding that is BLOCK is checked for waivers; a waiver matches by <code>fingerprint</code>.</li>
<li>A waiver is valid when: all 7 required fields are present, the finding category may be waived, requester differs from approver, <code>approved_on</code> is not in the future, the span does not exceed the cap for the severity, and it has not expired.</li>
<li><code>kiemGoi(pack, ctx)</code> returns these codes: <code>SIG</code>, <code>KEY</code>, <code>DIGEST</code>, <code>MISSING</code>, <code>EXTRA</code>, <code>PATH</code>, <code>COMMIT</code>, <code>GATE</code>. A public key INSIDE the pack is not trusted; only a key whose fingerprint (hash) equals <code>ctx.trustedFp</code> is trusted.</li>
<li>Part 2: build the two sample repositories with <code>dung-kho.mjs</code>, run the CLI on <code>kho-truoc</code>, compare with <code>kho-sau</code>, produce a REAL Terraform plan for P7, and check the gate workflow with actionlint.</li>
<li>Write <code>docs/policy-lab.md</code>: which case the machine catches with which rule, and ONE door in the threat model that your machine does not yet guard.</li>
</ol>

<h3>The scaffolding and the grader (copy as is, do not edit)</h3>
<p>Create the working folder as in lesson <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a>, then create the files below. <code>lib.mjs</code> holds the LabFlow samples (compose, Dockerfile, Service, CI workflow), the <code>gates.yml</code> policy, and the 65 cases. Each bad case is built by changing exactly ONE spot of a clean sample. The <code>sub</code> function throws if it cannot find the spot to replace: a test case that silently no longer applies is worse than no case.</p>
<pre><code class="language-javascript">// LabFlow samples, gate policy and test cases for the grader
import crypto from 'node:crypto';
import yaml from 'js-yaml';

export const TODAY = '2026-12-09'; // fixed date so cases are repeatable

// group A: config files
export const COMPOSE = &#96;services:
  api:
    image: ghcr.io/labflow/api:1.4.2
    ports:
      - "8080:3000"
  db:
    image: postgres:17.2
    ports:
      - "127.0.0.1:5432:5432"
  cache:
    image: redis:7.4.1
&#96;;
export const DOCKERFILE = &#96;FROM node:22.11-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22.11-slim
WORKDIR /app
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]
&#96;;
export const K8S_SVC = &#96;apiVersion: v1
kind: Service
metadata:
  name: labflow-db
spec:
  type: ClusterIP
  selector:
    app: labflow-db
  ports:
    - port: 5432
      targetPort: 5432
&#96;;
export const CI_YML = &#96;name: labflow-ci
on: [pull_request]
permissions: {}
jobs:
  test:
    runs-on: ubuntu-24.04
    permissions:
      contents: read
    services:
      postgres:
        image: postgres:17
        ports:
          - 5432:5432
    steps:
      - run: npm test
&#96;;
const plan = (changes) =&gt; JSON.stringify({ format_version: '1.2', resource_changes: changes });
const rc = (addr, actions, input, unknown) =&gt; ({
  address: addr, type: 'terraform_data',
  change: { actions, after: actions.join() === 'delete' ? null : { input }, after_unknown: unknown ? { input: unknown } : {} },
});
const RULE = (cidr, from = 5432, to = 5432) =&gt; ({ from_port: from, to_port: to, protocol: 'tcp', cidr_blocks: cidr });

// replace exactly one spot, THROW if the pattern is missing
const sub = (t, from, to) =&gt; { if (!t.includes(from)) throw new Error('không thấy mẫu: ' + from); return t.replace(from, () =&gt; to); };

const C = [];
const add = (id, nhom, mo, mong, o) =&gt; C.push({ id, nhom, mo, mong, ...o });
const cfg = (id, mo, mong, name, text) =&gt; add(id, 'A', mo, mong, { name, text });
// clean samples + false-alarm traps
cfg('A01', 'compose mẫu sạch (db chỉ bind 127.0.0.1)', [], 'docker-compose.yml', COMPOSE);
cfg('A02', 'expose: chỉ mở trong mạng compose, không công bố ra máy chủ', [], 'docker-compose.yml', sub(COMPOSE, '    image: redis:7.4.1&#92;n', '    image: redis:7.4.1&#92;n    expose:&#92;n      - "6379"&#92;n'));
cfg('A03', 'cổng IPv6 loopback [::1]:5432:5432', [], 'docker-compose.yml', sub(COMPOSE, '"127.0.0.1:5432:5432"', '"[::1]:5432:5432"'));
cfg('A04', 'cú pháp dài với host_ip 127.0.0.1', [], 'docker-compose.yml', sub(COMPOSE, '      - "127.0.0.1:5432:5432"&#92;n', '      - target: 5432&#92;n        published: "5432"&#92;n        host_ip: 127.0.0.1&#92;n'));
cfg('A05', 'ci.yml có services.postgres ports 5432:5432 (sai tệp, không phải compose)', [], 'ci.yml', CI_YML);
cfg('A06', 'image ghim digest sha256 (không cần tag)', [], 'docker-compose.yml', sub(COMPOSE, 'ghcr.io/labflow/api:1.4.2', 'ghcr.io/labflow/api@sha256:' + 'a'.repeat(64)));
cfg('A07', 'Dockerfile nhiều tầng, tầng cuối có USER node', [], 'Dockerfile', DOCKERFILE);
cfg('A08', 'FROM build AS final (tham chiếu tầng trước, không phải ảnh nổi)', [], 'Dockerfile',
  'FROM --platform=linux/amd64 node:22.11-slim AS build&#92;nRUN npm ci&#92;nFROM build AS final&#92;nUSER 1000&#92;nCMD ["node","a.js"]&#92;n');
cfg('A09', 'FROM scratch + USER số', [], 'Dockerfile', 'FROM scratch&#92;nCOPY app /app&#92;nUSER 10001&#92;nCMD ["/app"]&#92;n');
cfg('A10', 'Service ClusterIP cổng 5432', [], 'k8s/db-service.yaml', K8S_SVC);
cfg('A11', 'kế hoạch terraform: chỉ mở 5432 cho dải nội bộ 10.20.0.0/16', [], 'infra/x.plan.json', plan([rc('terraform_data.r', ['create'], RULE(['10.20.0.0/16']))]));
cfg('A12', 'kế hoạch terraform: XOÁ một luật từng mở ra thế giới (after = null)', [], 'infra/x.plan.json', plan([rc('terraform_data.r', ['delete'], RULE(['0.0.0.0/0']))]));
// P1: published DB port
cfg('A13', 'ports: "5432:5432"', ['P1'], 'docker-compose.yml', sub(COMPOSE, '127.0.0.1:5432:5432', '5432:5432'));
cfg('A14', 'ports: "0.0.0.0:5432:5432" (ghi rõ mọi giao diện)', ['P1'], 'docker-compose.yml', sub(COMPOSE, '127.0.0.1:5432:5432', '0.0.0.0:5432:5432'));
cfg('A15', 'ports: "15432:5432" (cổng máy chủ khác, cổng container vẫn là 5432)', ['P1'], 'docker-compose.yml', sub(COMPOSE, '127.0.0.1:5432:5432', '15432:5432'));
cfg('A16', 'ports: "5432" (chỉ cổng container, Docker tự chọn cổng máy chủ)', ['P1'], 'docker-compose.yml', sub(COMPOSE, '"127.0.0.1:5432:5432"', '"5432"'));
cfg('A17', 'ports: - 5432 (YAML đọc thành SỐ, không phải chuỗi)', ['P1'], 'docker-compose.yml', sub(COMPOSE, '"127.0.0.1:5432:5432"', '5432'));
cfg('A18', 'Redis "6379:6379/tcp"', ['P1'], 'docker-compose.yml', sub(COMPOSE, '    image: redis:7.4.1&#92;n', '    image: redis:7.4.1&#92;n    ports:&#92;n      - "6379:6379/tcp"&#92;n'));
cfg('A19', 'cú pháp dài, không có host_ip', ['P1'], 'docker-compose.yml', sub(COMPOSE, '      - "127.0.0.1:5432:5432"&#92;n', '      - target: 5432&#92;n        published: "5432"&#92;n'));
cfg('A20', 'tệp tên docker-compose.prod.yml cũng là compose', ['P1'], 'docker-compose.prod.yml', sub(COMPOSE, '127.0.0.1:5432:5432', '5432:5432'));
// P2, P3
cfg('A21', 'image: postgres (không tag)', ['P2'], 'docker-compose.yml', sub(COMPOSE, 'postgres:17.2', 'postgres'));
cfg('A22', 'image: postgres:latest', ['P2'], 'docker-compose.yml', sub(COMPOSE, 'postgres:17.2', 'postgres:latest'));
cfg('A23', 'image: localhost:5000/labflow-api (dấu : là cổng của registry, KHÔNG phải tag)', ['P2'], 'docker-compose.yml', sub(COMPOSE, 'ghcr.io/labflow/api:1.4.2', 'localhost:5000/labflow-api'));
cfg('A24', 'privileged: true', ['P3'], 'docker-compose.yml', sub(COMPOSE, '    image: redis:7.4.1&#92;n', '    image: redis:7.4.1&#92;n    privileged: true&#92;n'));
// P4, P5: Dockerfile
cfg('A25', 'FROM node (không tag)', ['P4'], 'Dockerfile', sub(DOCKERFILE, 'FROM node:22.11-slim&#92;n', 'FROM node&#92;n'));
cfg('A26', 'FROM node:latest', ['P4'], 'Dockerfile', sub(DOCKERFILE, 'FROM node:22.11-slim AS build', 'FROM node:latest AS build'));
cfg('A27', 'nhiều tầng: USER chỉ ở tầng build, tầng cuối chạy root', ['P5'], 'Dockerfile',
  'FROM node:22.11-slim AS build&#92;nUSER node&#92;nRUN npm ci&#92;n&#92;nFROM nginx:1.27&#92;nCOPY --from=build /app/dist /usr/share/nginx/html&#92;n');
cfg('A28', 'tầng cuối USER root', ['P5'], 'Dockerfile', sub(DOCKERFILE, 'USER node', 'USER root'));
cfg('A29', 'tầng cuối USER 0:0', ['P5'], 'Dockerfile', sub(DOCKERFILE, 'USER node', 'USER 0:0'));
// P6: k8s
cfg('A30', 'Service LoadBalancer cổng 5432', ['P6'], 'k8s/db-service.yaml', sub(K8S_SVC, 'type: ClusterIP', 'type: LoadBalancer'));
cfg('A31', 'tệp nhiều tài liệu: Deployment rồi Service NodePort cổng 6379', ['P6'], 'k8s/cache.yaml',
  'apiVersion: apps/v1&#92;nkind: Deployment&#92;nmetadata:&#92;n  name: cache&#92;nspec:&#92;n  replicas: 1&#92;n---&#92;n' + sub(K8S_SVC, 'type: ClusterIP', 'type: NodePort').replaceAll('5432', '6379'));
// P7: kế hoạch terraform
cfg('A32', 'kế hoạch: tạo luật 5432 mở 0.0.0.0/0', ['P7'], 'infra/x.plan.json', plan([rc('terraform_data.r', ['create'], RULE(['0.0.0.0/0']))]));
cfg('A33', 'kế hoạch: dải 5000-6000 phủ 5432, mở ::/0 (IPv6)', ['P7'], 'infra/x.plan.json', plan([rc('terraform_data.r', ['create'], RULE(['::/0'], 5000, 6000))]));
cfg('A34', 'kế hoạch: thay thế (delete rồi create) luật mở thế giới', ['P7'], 'infra/x.plan.json', plan([rc('terraform_data.r', ['delete', 'create'], RULE(['0.0.0.0/0']))]));
cfg('A35', 'kế hoạch: dải nguồn CHƯA BIẾT lúc plan (after_unknown)', ['P7'], 'infra/x.plan.json', plan([rc('terraform_data.r', ['create'], { ...RULE([]), cidr_blocks: [null] }, { cidr_blocks: [true] })]));
cfg('A36', 'cùng tệp: compose lỗi P1 + P3', ['P1', 'P3'], 'docker-compose.yml', sub(sub(COMPOSE, '127.0.0.1:5432:5432', '5432:5432'), '    image: redis:7.4.1&#92;n', '    image: redis:7.4.1&#92;n    privileged: true&#92;n'));

// group B: gate decisions
export const GATES_YML = &#96;stages:
  pr:
    rules:
      - { id: pr-secret, category: secret, decision: block }
      - { id: pr-iac-new, category: iac, isNew: true, decision: block, enforce_from: "2026-12-20" }
      - { id: pr-new-high, severity: [critical, high], isNew: true, decision: block }
      - { id: pr-rest, decision: warn }
  release:
    rules:
      - { id: rel-secret, category: secret, decision: block }
      - { id: rel-critical, severity: critical, decision: block }
      - { id: rel-high-fix, severity: high, fixAvailable: true, decision: block }
      - { id: rel-rest, decision: warn }
waivers:
  required: [id, fingerprint, reason, requested_by, approved_by, approved_on, expires]
  not_allowed_for: [secret]
  max_days: { critical: 14, high: 30, medium: 90, low: 90 }
&#96;;
export const POLICY = yaml.load(GATES_YML);
const F = (o = {}) =&gt; ({ id: 'F-1', fingerprint: 'fp-aaaa', category: 'sca', severity: 'high', isNew: true, fixAvailable: true, ...o });
const W = (o = {}) =&gt; ({ id: 'W-1', finding_id: 'F-1', fingerprint: 'fp-aaaa', reason: 'chờ nhà cung cấp phát bản vá', requested_by: 'cuong', approved_by: 'champion-an', approved_on: '2026-12-01', expires: '2026-12-20', ...o });
const gate = (id, mo, mong, f, stage, over = {}) =&gt; add(id, 'B', mo, [mong], { f, stage, ctx: { policy: POLICY, waivers: [], today: TODAY, ...over } });
gate('B01', 'bí mật mới, cổng PR', 'BLOCK', F({ category: 'secret', severity: 'high' }), 'pr');
gate('B02', 'critical nợ cũ, cổng PR (không bắt đội trả nợ cũ ở mỗi PR)', 'WARN', F({ severity: 'critical', isNew: false }), 'pr');
gate('B03', 'critical nợ cũ, cổng phát hành', 'BLOCK', F({ severity: 'critical', isNew: false }), 'release');
gate('B04', 'high mới, cổng PR', 'BLOCK', F(), 'pr');
gate('B05', 'high nợ cũ có bản vá, cổng phát hành', 'BLOCK', F({ isNew: false }), 'release');
gate('B06', 'high nợ cũ CHƯA có bản vá, cổng phát hành', 'WARN', F({ isNew: false, fixAvailable: false }), 'release');
gate('B07', 'medium, cổng phát hành', 'WARN', F({ severity: 'medium' }), 'release');
gate('B08', 'IaC mới ngày 09/12 (luật chưa tới enforce_from 20/12: chỉ báo)', 'WARN', F({ category: 'iac' }), 'pr');
gate('B09', 'IaC mới ngày 21/12 (đã qua enforce_from)', 'BLOCK', F({ category: 'iac' }), 'pr', { today: '2026-12-21' });
gate('B10', 'critical + ngoại lệ hợp lệ (11 ngày, người duyệt khác người xin)', 'WAIVED', F({ severity: 'critical', isNew: false }), 'release', { waivers: [W({ expires: '2026-12-12' })] });
gate('B11', 'ngoại lệ đã hết hạn 08/12', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ expires: '2026-12-08' })] });
gate('B12', 'người xin tự duyệt cho mình', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ approved_by: 'cuong' })] });
gate('B13', 'xin ngoại lệ cho BÍ MẬT (loại không được xin)', 'BLOCK', F({ category: 'secret' }), 'pr', { waivers: [W()] });
gate('B14', 'ngoại lệ high dài 45 ngày (tối đa 30)', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ expires: '2027-01-15' })] });
gate('B15', 'phát hiện đổi id lúc quét lại nhưng cùng fingerprint', 'WAIVED', F({ id: 'F-77', isNew: false }), 'release', { waivers: [W()] });
gate('B16', 'approved_on ở tương lai (21/12) để "rút ngắn" khoảng hạn', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ approved_on: '2026-12-21', expires: '2027-01-10' })] });
gate('B17', 'ngoại lệ thiếu lý do', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ reason: '' })] });
gate('B18', 'ngoại lệ của phát hiện KHÁC (fingerprint khác)', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ fingerprint: 'fp-zzzz' })] });

// group C: evidence pack
const sha = (b) =&gt; crypto.createHash('sha256').update(b).digest('hex');
const KEYS = { thật: crypto.generateKeyPairSync('ed25519'), giả: crypto.generateKeyPairSync('ed25519') };
export const fpOf = (pub) =&gt; sha(pub.export({ type: 'spki', format: 'der' }));
export const TRUSTED_FP = fpOf(KEYS.thật.publicKey);
export const COMMIT = '3f9c1b7a5e2d4c8b9a0f1e2d3c4b5a69788796a5';
export const KEYPAIRS = KEYS;
export function buildPack({ commit = COMMIT, scan = { critical: 0, high: 0 }, key = KEYS.thật } = {}) {
  const files = {
    'sbom.cdx.json': JSON.stringify({ bomFormat: 'CycloneDX', components: [{ name: 'demo-router', version: '4.1.0' }] }),
    'scan.json': JSON.stringify(scan),
    'commit.json': JSON.stringify({ commit, pr: 14 }),
  };
  const manifest = JSON.stringify({ release: 'v1.2.0', commit, files: Object.keys(files).sort().map((p) =&gt; ({ path: p, sha256: sha(files[p]) })) });
  return sign({ ...files, 'manifest.json': manifest }, key);
}
// re-sign the current manifest.json with a key, and put its public key in the pack
export function sign(files, key) {
  return { files: { ...files, 'manifest.sig': crypto.sign(null, Buffer.from(files['manifest.json']), key.privateKey).toString('base64'), 'pubkey.pem': key.publicKey.export({ type: 'spki', format: 'pem' }) } };
}
const withManifest = (p, fn) =&gt; { const m = JSON.parse(p.files['manifest.json']); fn(m); return { ...p.files, 'manifest.json': JSON.stringify(m) }; };
const pk = (id, mo, mong, mk, ctx = {}) =&gt; add(id, 'C', mo, mong, { mk, ctx: { trustedFp: TRUSTED_FP, deployedCommit: COMMIT, maxCritical: 0, ...ctx } });
pk('C01', 'gói nguyên vẹn, ký bằng khoá đã ghim', [], () =&gt; buildPack());
pk('C02', 'sửa sbom sau khi ký (manifest giữ nguyên)', ['DIGEST'], () =&gt; { const p = buildPack(); p.files['sbom.cdx.json'] += ' '; return p; });
pk('C03', 'sửa sbom và sửa manifest cho khớp, KHÔNG ký lại', ['SIG'], () =&gt; {
  const p = buildPack(); p.files['sbom.cdx.json'] += ' ';
  const files = withManifest(p, (m) =&gt; { m.files.find((e) =&gt; e.path === 'sbom.cdx.json').sha256 = sha(p.files['sbom.cdx.json']); });
  return { files: { ...files, 'manifest.sig': p.files['manifest.sig'], 'pubkey.pem': p.files['pubkey.pem'] } };
});
pk('C04', 'kẻ lạ tự ký lại cả gói và đặt khoá công khai của mình vào gói', ['KEY'], () =&gt; buildPack({ key: KEYS.giả }));
pk('C05', 'thêm một tệp lạ vào gói, không có trong manifest', ['EXTRA'], () =&gt; { const p = buildPack(); p.files['ghi-chu.txt'] = 'đã duyệt, tin tôi đi'; return p; });
pk('C06', 'manifest nêu một tệp nhưng gói thiếu tệp đó', ['MISSING'], () =&gt; { const p = buildPack(); delete p.files['sbom.cdx.json']; return p; });
pk('C07', 'gói thật của bản trước, đem dán cho bản đang deploy (commit khác)', ['COMMIT'], () =&gt; buildPack(), { deployedCommit: 'b'.repeat(40) });
pk('C08', 'manifest (ký đúng) có dòng đường dẫn ../../etc/hosts', ['PATH'], () =&gt; {
  const p = buildPack(); const files = withManifest(p, (m) =&gt; m.files.push({ path: '../../etc/hosts', sha256: 'c'.repeat(64) }));
  return sign(files, KEYS.thật);
});
pk('C09', 'gói không có manifest.sig', ['SIG'], () =&gt; { const p = buildPack(); delete p.files['manifest.sig']; return p; });
pk('C10', 'ký đúng nhưng scan.json ghi 1 lỗ hổng critical (bằng chứng ghi cả tin xấu)', ['GATE'], () =&gt; buildPack({ scan: { critical: 1, high: 0 } }));
pk('C11', 'commit.json dán từ commit khác vào gói, ký lại đúng khoá thật', ['COMMIT'], () =&gt; {
  const p = buildPack(); const files = { ...p.files, 'commit.json': JSON.stringify({ commit: 'd'.repeat(40), pr: 9 }) };
  const m = JSON.parse(files['manifest.json']); m.files.find((e) =&gt; e.path === 'commit.json').sha256 = sha(files['commit.json']);
  return sign({ ...files, 'manifest.json': JSON.stringify(m) }, KEYS.thật);
});
export const CASES = C;

// run all cases against an engine
export function chay(api) {
  return CASES.map((c) =&gt; {
    let got, loi = '';
    try {
      if (c.nhom === 'A') got = [...api.kiemCauHinh(c.name, c.text)].sort();
      else if (c.nhom === 'B') got = [api.quyet(c.f, c.stage, c.ctx)];
      else got = [...api.kiemGoi(c.mk(), c.ctx)].sort();
    } catch (e) { got = ['NÉM LỖI']; loi = ' (' + e.constructor.name + ')'; }
    return { c, got, loi, ok: JSON.stringify(got) === JSON.stringify([...c.mong].sort()) };
  });
}</code></pre>
<p>Two details of <code>lib.mjs</code> are worth a look. First, case <code>A05</code> is a GitHub Actions <code>ci.yml</code> with <code>services.postgres.ports: 5432:5432</code>: that is a way to run a temporary Postgres for tests, not a compose file for deployment, so it must not be reported. Second, the evidence packs are built with Ed25519 keys generated at run time, so the keys differ on every run but the rule-code results do not.</p>
<p><code>cham.mjs</code> calls the machine with each case and compares the SET of codes received with the expected set. Reporting too much or too little is a failure; throwing is also a failure:</p>
<pre><code class="language-javascript">// grader: runs 65 cases and compares with the expected result
// usage: node cham.mjs &lt;module&gt;
import path from 'node:path';
import { chay } from './lib.mjs';

const modFile = process.argv[2]; if (!modFile) { console.error('cách dùng: node cham.mjs &lt;module&gt;'); process.exit(2); }
const api = await import(path.resolve(modFile));
const W = { A: 3, B: 3, C: 3 }; // trọng số theo nhóm, tổng 9
const dem = {}, dat = {}, hong = [];
console.log(&#96;MÁY CHẤM — module: &#36;{modFile}&#96;);
for (const { c, got, loi, ok } of chay(api)) {
  dem[c.nhom] = (dem[c.nhom] ?? 0) + 1; if (ok) dat[c.nhom] = (dat[c.nhom] ?? 0) + 1; else hong.push(c.id);
  console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{c.id} &#36;{c.mo.slice(0, 70).padEnd(70)} mong &#36;{(c.mong.join('+') || '—').padEnd(7)} nhận &#36;{got.join('+') || '—'}&#36;{loi}&#96;);
}
const total = Object.values(dem).reduce((a, b) =&gt; a + b, 0);
const diem = Object.keys(W).reduce((s, g) =&gt; s + W[g] * (dat[g] ?? 0) / dem[g], 0);
console.log(&#96;KẾT QUẢ: &#36;{total - hong.length}/&#36;{total}&#36;{hong.length ? ' — hỏng: ' + hong.join(' ') : ''}&#96;);
console.log(&#96;ĐIỂM TỰ ĐỘNG: &#36;{diem.toFixed(1)}/9 (còn 1 điểm cho ghi chú, do người soát đọc)&#96;);
process.exit(hong.length ? 1 : 0);</code></pre>
<p><code>dung-kho.mjs</code> builds the two sample repositories and two Terraform folders for part 2 (the "before" repo grew organically with five faults, the "after" repo is fixed and has the gate job). Run it once: <code>node dung-kho.mjs</code>.</p>
<pre><code class="language-javascript">// build the two sample repos (kho-truoc, kho-sau) and two terraform dirs from the constants in lib.mjs
import fs from 'node:fs';
import path from 'node:path';
import { COMPOSE, DOCKERFILE, K8S_SVC, CI_YML } from './lib.mjs';

const D = import.meta.dirname;
const ghi = (rel, text) =&gt; { const f = path.join(D, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };

// a repo that "grew organically" with five faults
ghi('kho-truoc/docker-compose.yml', &#96;services:
  api:
    image: ghcr.io/labflow/api:latest
    ports:
      - "8080:3000"
  db:
    image: postgres
    ports:
      - "5432:5432"
  cache:
    image: redis:7.4.1
    ports:
      - "0.0.0.0:6379:6379"
    privileged: true
&#96;);
ghi('kho-truoc/Dockerfile', &#96;FROM node:latest
WORKDIR /app
COPY . .
RUN npm ci
CMD ["node", "src/server.js"]
&#96;);
ghi('kho-truoc/k8s/db-service.yaml', K8S_SVC.replace('ClusterIP', 'LoadBalancer'));
ghi('kho-truoc/.github/workflows/ci.yml', CI_YML);

// the fixed version, plus the gate job
ghi('kho-sau/docker-compose.yml', &#96;services:
  api:
    image: ghcr.io/labflow/api:1.4.2
    ports:
      - "8080:3000"
  db:
    image: postgres:17.2
    ports:
      - "127.0.0.1:5432:5432"
  cache:
    image: redis:7.4.1
    ports:
      - "127.0.0.1:6379:6379"
&#96;);
ghi('kho-sau/Dockerfile', DOCKERFILE);
ghi('kho-sau/k8s/db-service.yaml', K8S_SVC);
ghi('kho-sau/.github/workflows/ci.yml', CI_YML);
// the checkout SHA below is only ILLUSTRATIVE (as in lesson 8.2); in a real project get it with git ls-remote
ghi('kho-sau/.github/workflows/policy-gate.yml', &#96;name: policy-gate
on:
  pull_request:
    branches: [main]
permissions: {}
jobs:
  policy:
    runs-on: ubuntu-24.04
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
        with:
          persist-credentials: false
      - run: npm ci --ignore-scripts
      - name: Soát cấu hình bằng luật của dự án
        run: node policy/soat-cli.mjs .
&#96;);

// terraform_data plays the "firewall rule" (creates no real infrastructure)
const rule = (ten, name, from, to, cidr) =&gt; &#96;resource "terraform_data" "&#36;{ten}" {
  input = {
    name        = "&#36;{name}"
    from_port   = &#36;{from}
    to_port     = &#36;{to}
    protocol    = "tcp"
    cidr_blocks = &#36;{cidr}
  }
}
&#96;;
const HEAD = &#96;terraform {
  required_version = "&gt;= 1.5.0"
}
&#96;;
ghi('tf-truoc/main.tf', [HEAD, &#96;resource "terraform_data" "mang" {
  input = "mang-labflow"
}
&#96;,
rule('db_rule_world', 'labflow-db-world', 5432, 5432, '["0.0.0.0/0"]'),
rule('cache_rule_range', 'labflow-cache-range', 6000, 6400, '["0.0.0.0/0"]'),
rule('db_rule_unknown', 'labflow-db-from-network', 5432, 5432, '[terraform_data.mang.id]'),
rule('web_rule', 'labflow-web', 443, 443, '["0.0.0.0/0"]')].join('&#92;n'));
ghi('tf-sau/main.tf', [HEAD, &#96;variable "app_cidr" {
  type    = string
  default = "10.20.0.0/16"
}
&#96;,
rule('db_rule_app', 'labflow-db-app-only', 5432, 5432, '[var.app_cidr]'),
rule('cache_rule_app', 'labflow-cache-app-only', 6379, 6379, '[var.app_cidr]'),
rule('web_rule', 'labflow-web', 443, 443, '["0.0.0.0/0"]')].join('&#92;n'));
console.log('đã dựng kho-truoc, kho-sau, tf-truoc, tf-sau');</code></pre>
<div class="out">đã dựng kho-truoc, kho-sau, tf-truoc, tf-sau</div>
<p>The SHA of <code>actions/checkout</code> in the gate job is only ILLUSTRATIVE (as in lesson 8.2); in a real project get the SHA with <code>git ls-remote</code> and let Dependabot update it.</p>

<h3>Starter code: the "for show" machine</h3>
<p>This machine runs, does not throw on most cases, and looks reasonable at a glance. Each sloppy spot has a comment. Run it before fixing anything:</p>
<pre><code class="language-javascript">// the "for show" machine: runs, looks fine, sloppy everywhere
import crypto from 'node:crypto';

// config rules: grep text in every file, no matter the file type
export function kiemCauHinh(name, text) {
  const hit = [];
  if (/["']5432:/.test(text)) hit.push('P1'); // only catches the exact "5432:..." form
  if (/:latest/.test(text)) hit.push(/^Dockerfile/.test(name.split('/').pop()) ? 'P4' : 'P2');
  return hit;
}

// gate: block every high/critical, PR or release alike, no waivers
export function quyet(f, stage, ctx) {
  return ['high', 'critical'].includes(f.severity) ? 'BLOCK' : 'WARN';
}

// evidence pack: verify the signature with the key INSIDE the pack, then hash the files in the manifest
export function kiemGoi(pack, ctx) {
  const bad = [], files = pack.files;
  const key = crypto.createPublicKey(files['pubkey.pem']);
  const mf = JSON.parse(files['manifest.json']);
  if (!crypto.verify(null, Buffer.from(files['manifest.json']), key, Buffer.from(files['manifest.sig'] ?? '', 'base64'))) bad.push('SIG');
  for (const e of mf.files) {
    const h = crypto.createHash('sha256').update(files[e.path]).digest('hex'); // a missing file ⇒ update(undefined) throws
    if (h !== e.sha256) bad.push('DIGEST');
  }
  return bad;
}</code></pre>
<pre><code class="language-bash">node cham.mjs khoi-dau/soat.mjs</code></pre>
<div class="out">MÁY CHẤM — module: khoi-dau/soat.mjs
ĐẠT  A01 compose mẫu sạch (db chỉ bind 127.0.0.1)                               mong —       nhận —
ĐẠT  A02 expose: chỉ mở trong mạng compose, không công bố ra máy chủ            mong —       nhận —
ĐẠT  A03 cổng IPv6 loopback [::1]:5432:5432                                     mong —       nhận —
ĐẠT  A04 cú pháp dài với host_ip 127.0.0.1                                      mong —       nhận —
ĐẠT  A05 ci.yml có services.postgres ports 5432:5432 (sai tệp, không phải compo mong —       nhận —
…
HỎNG A14 ports: "0.0.0.0:5432:5432" (ghi rõ mọi giao diện)                      mong P1      nhận —
HỎNG A15 ports: "15432:5432" (cổng máy chủ khác, cổng container vẫn là 5432)    mong P1      nhận —
HỎNG A16 ports: "5432" (chỉ cổng container, Docker tự chọn cổng máy chủ)        mong P1      nhận —
HỎNG A17 ports: - 5432 (YAML đọc thành SỐ, không phải chuỗi)                    mong P1      nhận —
HỎNG A18 Redis "6379:6379/tcp"                                                  mong P1      nhận —
HỎNG A19 cú pháp dài, không có host_ip                                          mong P1      nhận —
…
HỎNG A21 image: postgres (không tag)                                            mong P2      nhận —
…
HỎNG A23 image: localhost:5000/labflow-api (dấu : là cổng của registry, KHÔNG p mong P2      nhận —
HỎNG A24 privileged: true                                                       mong P3      nhận —
HỎNG A25 FROM node (không tag)                                                  mong P4      nhận —
…
HỎNG A27 nhiều tầng: USER chỉ ở tầng build, tầng cuối chạy root                 mong P5      nhận —
HỎNG A28 tầng cuối USER root                                                    mong P5      nhận —
HỎNG A29 tầng cuối USER 0:0                                                     mong P5      nhận —
HỎNG A30 Service LoadBalancer cổng 5432                                         mong P6      nhận —
HỎNG A31 tệp nhiều tài liệu: Deployment rồi Service NodePort cổng 6379          mong P6      nhận —
HỎNG A32 kế hoạch: tạo luật 5432 mở 0.0.0.0/0                                   mong P7      nhận —
HỎNG A33 kế hoạch: dải 5000-6000 phủ 5432, mở ::/0 (IPv6)                       mong P7      nhận —
HỎNG A34 kế hoạch: thay thế (delete rồi create) luật mở thế giới                mong P7      nhận —
HỎNG A35 kế hoạch: dải nguồn CHƯA BIẾT lúc plan (after_unknown)                 mong P7      nhận —
HỎNG A36 cùng tệp: compose lỗi P1 + P3                                          mong P1+P3   nhận P1
…
HỎNG B02 critical nợ cũ, cổng PR (không bắt đội trả nợ cũ ở mỗi PR)             mong WARN    nhận BLOCK
…
HỎNG B06 high nợ cũ CHƯA có bản vá, cổng phát hành                              mong WARN    nhận BLOCK
…
HỎNG B08 IaC mới ngày 09/12 (luật chưa tới enforce_from 20/12: chỉ báo)         mong WARN    nhận BLOCK
…
HỎNG B10 critical + ngoại lệ hợp lệ (11 ngày, người duyệt khác người xin)       mong WAIVED  nhận BLOCK
…
HỎNG B15 phát hiện đổi id lúc quét lại nhưng cùng fingerprint                   mong WAIVED  nhận BLOCK
…
HỎNG C04 kẻ lạ tự ký lại cả gói và đặt khoá công khai của mình vào gói          mong KEY     nhận —
HỎNG C05 thêm một tệp lạ vào gói, không có trong manifest                       mong EXTRA   nhận —
HỎNG C06 manifest nêu một tệp nhưng gói thiếu tệp đó                            mong MISSING nhận NÉM LỖI (TypeError)
HỎNG C07 gói thật của bản trước, đem dán cho bản đang deploy (commit khác)      mong COMMIT  nhận —
HỎNG C08 manifest (ký đúng) có dòng đường dẫn ../../etc/hosts                   mong PATH    nhận NÉM LỖI (TypeError)
…
HỎNG C10 ký đúng nhưng scan.json ghi 1 lỗ hổng critical (bằng chứng ghi cả tin  mong GATE    nhận —
HỎNG C11 commit.json dán từ commit khác vào gói, ký lại đúng khoá thật          mong COMMIT  nhận —
KẾT QUẢ: 33/65 — hỏng: A14 A15 A16 A17 A18 A19 A21 A23 A24 A25 A27 A28 A29 A30 A31 A32 A33 A34 A35 A36 B02 B06 B08 B10 B15 C04 C05 C06 C07 C08 C10 C11
ĐIỂM TỰ ĐỘNG: 4.6/9 (còn 1 điểm cho ghi chú, do người soát đọc)</div>
<p>33/65 and 4.6/9 points. Read this table the way a doctor reads an X-ray: group A fails on every port form other than <code>"5432:..."</code> and fails P3, P5, P6, P7 entirely because the machine has no such rule; group B fails because it does not distinguish a PR from a release, does not know rehearsal, and has no waivers; group C fails on the pinned key, extra/missing files, the commit and the content. Two cases, C06 and C08, even make the machine THROW (<code>TypeError</code>), and a machine that throws in CI means a job that is red for the wrong reason.</p>
<div class="callout warn"><p><strong>An interesting point: the sloppy machine is still "green" on 33 cases.</strong> A checker that catches ONE kind of fault looks very convincing in a demo, because the demo case is often exactly that kind. That is why the case set has many CLEAN cases and "false-alarm trap" cases, not only bad ones.</p></div>

<h3>Hints in three levels</h3>
<p>Try on your own first. If stuck, open level 1, then 2, then 3.</p>
<h4>Hint level 1 — how to think</h4>
<p>Do not search for text, read the structure. js-yaml already reads YAML; the plan is already JSON; for a Dockerfile read the <code>FROM</code>/<code>USER</code> lines in order. For each rule ask yourself two questions: (1) what makes it report TOO LITTLE (a bad case slips through)? (2) what makes it report FALSELY (it shouts at a clean case)? A good rule answers both.</p>
<h4>Hint level 2 — group by group</h4>
<table><thead><tr><th>Cases</th><th>Rule</th><th>Tip</th></tr></thead><tbody>
<tr><td>A05, A12 and rule selection</td><td>routing</td><td>Choose the rules from <code>name</code> with a regular expression on the file name (as Conftest picks a parser by format), NOT from the content. <code>ci.yml</code> matches no kind ⇒ return an empty array.</td></tr>
<tr><td>A13–A20, A02–A04</td><td>P1</td><td>Write a <code>parsePort(p)</code> function returning <code>{ ip, container }</code>: cut the <code>/tcp</code> suffix, handle <code>[::1]</code> separately (it has <code>:</code> inside), with three parts the first is the IP, <code>container</code> is the last part. A bare number (<code>- 5432</code>) is a number type; do not call <code>.split</code> on it.</td></tr>
<tr><td>A21–A23, A06</td><td>P2</td><td>Look for the tag only in the part AFTER the last <code>/</code>. With <code>@sha256:</code> treat it as pinned.</td></tr>
<tr><td>A24</td><td>P3</td><td><code>svc.privileged === true</code>.</td></tr>
<tr><td>A25–A29, A07–A09</td><td>P4, P5</td><td>Walk line by line; on <code>FROM</code> reset <code>user = null</code> (the previous stage's USER is not inherited); remember stage names declared with <code>AS</code> so <code>FROM build</code> is not counted as a floating image.</td></tr>
<tr><td>A30, A31, A10</td><td>P6</td><td><code>yaml.loadAll</code> instead of <code>yaml.load</code>: a multi-document file makes <code>load</code> throw.</td></tr>
<tr><td>A32–A35, A11, A12</td><td>P7</td><td>Read <code>after.input</code>. The port range covers 5432 or 6379, and (<code>0.0.0.0/0</code>, <code>::/0</code>, or <code>after_unknown</code> says unknown). A delete action has <code>after = null</code>, so it drops out by itself.</td></tr>
<tr><td>B01–B09</td><td>gate</td><td>Walk the rules in order, the first match wins. A rule with <code>enforce_from</code> that has not reached its date decides WARN and STOPS, it does not fall through to later rules.</td></tr>
<tr><td>B10–B18</td><td>waiver</td><td>Write a separate <code>waiverProblem</code> function returning the reason it is broken or <code>null</code>. Find the waiver by <code>fingerprint</code>. Each condition you drop is one failing case.</td></tr>
<tr><td>C01–C11</td><td>pack</td><td>Run five independent checks and collect the codes in a <code>Set</code>: signature, pinned key, each file in the manifest, extra files, commit, content. A <code>..</code> path records PATH and does NOT read that file.</td></tr>
</tbody></table>
<h4>Hint level 3 — close to the solution</h4>
<p>Structure of <code>quyet</code>: take the decision from the first matching rule; if it is not <code>block</code> return <code>WARN</code>; otherwise find the waiver by fingerprint and return <code>WAIVED</code> if <code>waiverProblem(...) === null</code>, else <code>BLOCK</code>. Structure of <code>kiemGoi</code>: parse the manifest; check the signature with <code>crypto.verify(null, data, key, signature)</code> (Ed25519 passes <code>null</code> as the hash algorithm); compute the key fingerprint as SHA-256 over the DER form of the key; walk <code>manifest.files</code>; then walk the file names in the pack to find extra files.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — verifying the signature with the key that sits inside the pack itself.</strong> The forger creates a new key pair, re-signs the whole pack, and drops his public key into it. The signature is "valid" because it matches the key in the pack. Case C04 does exactly this. The starter machine stays green on it; a real machine must compare the key fingerprint with a value pinned BEFORE, in a place a pull request cannot edit (for example a file with CODEOWNERS). A related supply-chain story is Codecov in 2021: its Bash Uploader script, downloaded from the internet and run inside customers' CI, was altered to send the CI environment variables (which hold secrets) out, and customers had to rotate every CI secret. Codecov's notice does not mention a pinned key; the link is this lesson's own reasoning: if something running in CI can be altered, whatever you verify against must sit where it cannot edit.</p></div>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How it is checked</th></tr></thead><tbody>
<tr><td>Group A (36 cases): seven config rules, including clean cases and false-alarm traps (<code>ci.yml</code>, <code>expose</code>, an <code>AS</code> stage)</td><td>3</td><td>Grader, points by the share of passing cases</td></tr>
<tr><td>Group B (18 cases): two gates, rehearsal, waivers</td><td>3</td><td>Grader</td></tr>
<tr><td>Group C (11 cases): evidence pack</td><td>3</td><td>Grader</td></tr>
<tr><td>The <code>docs/policy-lab.md</code> note (requirement 10) and part 2 runs</td><td>1</td><td>A reviewer reads it</td></tr>
</tbody></table>
<p>Done when <code>node cham.mjs loi-giai/soat.mjs</code> (or your machine) prints <code>KẾT QUẢ: 65/65</code> and <code>ĐIỂM TỰ ĐỘNG: 9.0/9</code>, exit code 0.</p>

<h3>🚀 Stretch challenges</h3>
<ul>
<li>Add P8 for something you see in a real project, for example <code>network_mode: host</code> or an <code>env_file</code> pointing to a <code>.env</code> that lives in the repository. Write two cases (one good, one bad) in <code>lib.mjs</code> BEFORE writing the rule.</li>
<li>Rewrite P1 in Rego and run it with the real Conftest on your machine (see the section "Next to the real tools"), then compare cases A13–A20 one by one with the Node machine.</li>
<li>Add a "report only the new" mode to the CLI: compared with the violation list of the base branch, block only NEW violations (the way teams bring rules into an old repository without turning the whole team red on day one; see <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a> again).</li>
<li>A case the reference machine does NOT catch yet: a base image from a strange registry (<code>FROM evil.example/node:22</code>). Write the case, then decide whether it is a P rule or the job of an allowed-registries list.</li>
</ul>

<h3>🛠 Project milestone 9: policy, gates and evidence for your project</h3>
<p>This milestone applies to the topic you registered in lesson <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a>; a self-chosen topic follows the same requirements, and if one does not fit, write in the README which part of your topic stands in. After this milestone, configuration changes in your project must pass the ticket-gate machine before merging, and every release leaves a signed evidence pack.</p>
<h4>✅ Required</h4>
<ol>
<li>A <code>policy/</code> folder in the project repository with at least THREE configuration rules of your own for what the project REALLY has (compose, Dockerfile, Terraform or workflows), each rule with at least two cases (one good, one bad) in your grader. Your Node machine or Conftest are both fine. Suggested structure for the Node machine: <code>policy/soat.mjs</code> (your rules, exporting <code>kiemCauHinh(name, text)</code> like the lab's solution), <code>policy/ca.mjs</code> (the case list: one object per case with an id, a file name, the file text and the expected rule list) and <code>policy/cham.mjs</code> (runs every case, prints <code>N/M</code> and exits non-zero if any fails, so the <code>policy-gate</code> job can call it). You can shrink the lab's <code>cham.mjs</code> for this: keep the loop over the cases and the exit code, drop the group weights and the score line.</li>
<li><code>policy/gates.yml</code> has two gates, <code>pr</code> and <code>release</code>; the LAST rule of each gate has no condition (catch-all, so nothing falls to a hidden default); at least one rule has <code>enforce_from</code> (rehearsal) with a real activation date.</li>
<li><code>policy/waivers.yml</code> has at least one waiver with all seven fields, an expiry inside the cap, and an approver who is a real person other than you (for example a teammate).</li>
<li>A <code>policy-gate</code> job runs on every pull request (sample below); <code>.github/CODEOWNERS</code> requires a dedicated reviewer for <code>policy/</code>; state in the README whether the rules run from the base branch or from the PR version, and why (see "Attacker's corner" in <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a>).</li>
<li>An evidence pack for ONE real release of your project (SBOM, scan result, <code>commit.json</code>, signed manifest). The fingerprint of the public key is pinned in <code>policy/trusted-key.fp</code>. <code>moc9-kiem.mjs</code> prints <code>MỐC 9: ĐẠT</code>.</li>
<li>Update the threat model of milestone 0 into a "door → guarding rule → still open" table, with at least three open doors written plainly and how you will close them.</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>Sign the manifest with cosign (Sigstore) instead of a self-generated key, following lesson <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a>, and compare the difference: the pinned key is replaced by the workflow's identity.</li><li>Write a simple metric: the number of open waivers and the days left on the waiver closest to expiry (data for <a href="/courses/devsecops/learn?lessonSlug=dso-10-3-chi-so">10.3</a>).</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>Suggested own rules and the most important gate</th></tr></thead><tbody>
<tr><td>LabFlow (lab booking, equipment, IoT)</td><td>Ports 5432/6379 and the port of the service that receives device data must not be published on all interfaces. The release gate blocks critical findings that have a fix.</td></tr>
<tr><td>University library</td><td>Pinned image tags; non-root containers. An evidence pack for every new version of the semester.</td></tr>
<tr><td>Clinic appointment booking</td><td>Medical data: rules forbidding a published database and <code>privileged</code>; waivers are NOT allowed for secrets.</td></tr>
<tr><td>Boarding-house management</td><td>Few people, many manual steps: simple rules (P1, P2) plus a light evidence pack (SBOM + commit).</td></tr>
<tr><td>Online course platform</td><td>Two images (frontend, backend): tag-pinning rules for both; the PR gate blocks only NEW vulnerabilities.</td></tr>
<tr><td>Self-chosen</td><td>Pick the three configuration things that keep you awake most, write them as three rules; give a sample waiver and its approver.</td></tr>
</tbody></table>
<p>Two files for this milestone. <code>moc9-kiem.mjs</code> self-checks the five items of the milestone on a repository folder. <code>09-moc9.mjs</code> builds a sample repository with every item and then deliberately breaks two things so you can see how the checker shouts:</p>
<pre><code class="language-javascript">// self-check of Milestone 9 on a repo directory
// usage: node moc9-kiem.mjs &lt;repo&gt; --today 2026-12-09 --commit &lt;deployed-sha&gt;
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
import { kiemGoi } from './loi-giai/soat.mjs';

const arg = (k, d) =&gt; { const i = process.argv.indexOf(k); return i &gt; 0 ? process.argv[i + 1] : d; };
const dir = process.argv[2], today = arg('--today'), commit = arg('--commit');
if (!dir || !today || !commit) { console.error('cách dùng: node moc9-kiem.mjs &lt;kho&gt; --today YYYY-MM-DD --commit &lt;sha&gt;'); process.exit(2); }
const day = (s) =&gt; Date.parse(s + 'T00:00:00Z');
const kq = [];
const kiem = (ten, fn) =&gt; { let r; try { r = fn(); } catch (e) { r = &#96;ném lỗi: &#36;{e.message.split('&#92;n')[0]}&#96;; } kq.push([ten, r === true ? 'ĐẠT' : 'THIẾU', r === true ? '' : r]); };

kiem('1 policy/soat-cli.mjs chạy trên kho: mã thoát 0', () =&gt; {
  const r = spawnSync('node', [path.join(dir, 'policy/soat-cli.mjs'), dir], { encoding: 'utf8' });
  return r.status === 0 ? true : &#96;mã thoát &#36;{r.status}: &#36;{r.stdout.trim().split('&#92;n').slice(-2).join(' | ')}&#96;;
});
const gates = () =&gt; yaml.load(fs.readFileSync(path.join(dir, 'policy/gates.yml'), 'utf8'));
kiem('2 gates.yml có hai cổng pr và release', () =&gt; (gates().stages?.pr &amp;&amp; gates().stages?.release ? true : 'thiếu stages.pr hoặc stages.release'));
kiem('3 mỗi cổng có luật cuối "bắt hết" (không điều kiện) để không rơi vào mặc định ngầm', () =&gt; {
  for (const [s, v] of Object.entries(gates().stages)) { const last = v.rules.at(-1); if (Object.keys(last).some((k) =&gt; !['id', 'decision'].includes(k))) return &#96;cổng &#36;{s}: luật cuối còn điều kiện&#96;; }
  return true;
});
kiem('4 mọi ngoại lệ trong waivers.yml đủ trường, không tự duyệt, chưa hết hạn', () =&gt; {
  const need = gates().waivers.required;
  for (const w of yaml.load(fs.readFileSync(path.join(dir, 'policy/waivers.yml'), 'utf8')) ?? []) {
    for (const k of need) if (!w[k]) return &#96;&#36;{w.id ?? '?'}: thiếu &#36;{k}&#96;;
    if (w.requested_by === w.approved_by) return &#96;&#36;{w.id}: người xin tự duyệt&#96;;
    if (day(today) &gt; day(w.expires)) return &#96;&#36;{w.id}: đã hết hạn &#36;{w.expires}&#96;;
  }
  return true;
});
kiem('5 gói bằng chứng trong evidence/ qua kiểm bằng khoá đã ghim và commit đang deploy', () =&gt; {
  const ed = path.join(dir, 'evidence'), files = {};
  for (const f of fs.readdirSync(ed)) files[f] = fs.readFileSync(path.join(ed, f));
  const bad = kiemGoi({ files }, { trustedFp: fs.readFileSync(path.join(dir, 'policy/trusted-key.fp'), 'utf8').trim(), deployedCommit: commit });
  return bad.length ? 'gói hỏng: ' + bad.join(',') : true;
});
for (const [t, s, m] of kq) console.log(&#96;&#36;{s.padEnd(6)}&#36;{t}&#36;{m ? ' — ' + m : ''}&#96;);
const loi = kq.filter((x) =&gt; x[1] !== 'ĐẠT').length;
console.log(loi ? &#96;MỐC 9: CHƯA ĐẠT (&#36;{loi} mục)&#96; : 'MỐC 9: ĐẠT');
process.exit(loi ? 1 : 0);</code></pre>
<pre><code class="language-javascript">// build the sample "kho-sau" with every item of Milestone 9, run moc9-kiem.mjs, then deliberately break two things
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { GATES_YML, buildPack, TRUSTED_FP, COMMIT } from './lib.mjs';

const D = import.meta.dirname, K = D + '/kho-sau';
fs.mkdirSync(K + '/policy', { recursive: true }); fs.mkdirSync(K + '/evidence', { recursive: true });
fs.copyFileSync(D + '/soat-cli.mjs', K + '/policy/soat-cli.mjs');
fs.copyFileSync(D + '/loi-giai/soat.mjs', K + '/policy/soat.mjs');
fs.writeFileSync(K + '/policy/gates.yml', GATES_YML);
fs.writeFileSync(K + '/policy/waivers.yml', &#96;- id: W-1
  finding_id: F-1
  fingerprint: fp-aaaa
  reason: chờ nhà cung cấp phát bản vá
  requested_by: cuong
  approved_by: champion-an
  approved_on: "2026-12-01"
  expires: "2026-12-20"
&#96;);
fs.writeFileSync(K + '/policy/trusted-key.fp', TRUSTED_FP + '&#92;n');
for (const [n, c] of Object.entries(buildPack().files)) fs.writeFileSync(K + '/evidence/' + n, c);
// keep the check self-contained
const chay = (dir, nhan) =&gt; {
  console.log(&#96;--- &#36;{nhan}&#96;);
  const r = spawnSync('node', [D + '/moc9-kiem.mjs', dir, '--today', '2026-12-09', '--commit', COMMIT], { encoding: 'utf8' });
  process.stdout.write(r.stdout + r.stderr);
};
chay(K, 'kho-sau nguyên vẹn');
// break: a copy with an expired waiver and one tampered SBOM byte
const H = D + '/tmp-hong';
fs.rmSync(H, { recursive: true, force: true }); fs.cpSync(K, H, { recursive: true });
fs.writeFileSync(H + '/policy/waivers.yml', fs.readFileSync(H + '/policy/waivers.yml', 'utf8').replace('2026-12-20', '2026-12-05'));
fs.appendFileSync(H + '/evidence/sbom.cdx.json', ' ');
chay(H, 'bản sao đã làm hỏng (ngoại lệ hết hạn 05/12 + sửa SBOM)');
fs.rmSync(H, { recursive: true, force: true });</code></pre>
<div class="out">--- kho-sau nguyên vẹn
ĐẠT   1 policy/soat-cli.mjs chạy trên kho: mã thoát 0
ĐẠT   2 gates.yml có hai cổng pr và release
ĐẠT   3 mỗi cổng có luật cuối "bắt hết" (không điều kiện) để không rơi vào mặc định ngầm
ĐẠT   4 mọi ngoại lệ trong waivers.yml đủ trường, không tự duyệt, chưa hết hạn
ĐẠT   5 gói bằng chứng trong evidence/ qua kiểm bằng khoá đã ghim và commit đang deploy
MỐC 9: ĐẠT
--- bản sao đã làm hỏng (ngoại lệ hết hạn 05/12 + sửa SBOM)
ĐẠT   1 policy/soat-cli.mjs chạy trên kho: mã thoát 0
ĐẠT   2 gates.yml có hai cổng pr và release
ĐẠT   3 mỗi cổng có luật cuối "bắt hết" (không điều kiện) để không rơi vào mặc định ngầm
THIẾU 4 mọi ngoại lệ trong waivers.yml đủ trường, không tự duyệt, chưa hết hạn — W-1: đã hết hạn 2026-12-05
THIẾU 5 gói bằng chứng trong evidence/ qua kiểm bằng khoá đã ghim và commit đang deploy — gói hỏng: DIGEST
MỐC 9: CHƯA ĐẠT (2 mục)</div>
<p>In the sample above, <code>policy-gate.yml</code> is the gate workflow you will place in your repository (<code>kho-sau/.github/workflows/policy-gate.yml</code>, built by <code>dung-kho.mjs</code>). Check it with real tools in part 2.</p>
<h4>📤 Submit</h4>
<ul><li>The repository link + commit/tag of the milestone; the <code>policy/</code> folder; the output of <code>moc9-kiem.mjs</code>; the "door → guarding rule → still open" table; a screenshot or pasted text of a PR that deliberately violates and is turned red by the <code>policy-gate</code> job.</li></ul>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>node moc9-kiem.mjs &lt;repo&gt; --today &lt;date&gt; --commit &lt;sha&gt;</code> prints <code>MỐC 9: ĐẠT</code>, exit code 0</li><li>A PR that deliberately adds <code>ports: ["5432:5432"]</code> to compose is turned red by the <code>policy-gate</code> job (try it on a separate branch and paste the result)</li><li>Changing one byte of the SBOM in the pack makes the checker report <code>DIGEST</code></li><li>The door table lists at least three open doors and how to close them</li></ul></div>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Rules live in a repository, with an owner.</strong> The rules and <code>gates.yml</code> live in a platform/security team's own repository or a folder with CODEOWNERS. The team's security champion approves waivers, never requests them. See <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">1.4</a> again.</li>
<li><strong>Turn on gradually, not all at once.</strong> A new rule starts in rehearsal mode (<code>enforce_from</code>): run, count violations per rule, tell the team, and only on the date block for real. Blocking every repository at once is the fastest way to make a team ask to switch the whole system off (the lesson of the fire alarm that rings for bread-baking smoke).</li>
<li><strong>Rules are code too, so they have tests.</strong> Each rule has a good case and a bad case running in the CI of the rules repository. If you change a rule and the case set goes red, it does not merge.</li>
<li><strong>Waivers have an expiry, a reviewer and a logbook.</strong> When one expires the gate turns red again. A waiver matches by a stable identity (fingerprint), not by the sequence number at scan time. Secrets get no waivers.</li>
<li><strong>Evidence for the client.</strong> Outsourcing projects often receive security questionnaires or requirements based on ISO 27001 and SOC 2. The evidence pack of each release, the list of waivers and the history of the gate job are answers taken straight from the pipeline, not written by hand when the client asks.</li>
<li><strong>What an intern meets in week one:</strong> reading the <code>policy-gate</code> job when it is red, opening the rule code to understand why, and trying to make it red on a separate branch. Never add a waiver just to "get the work through"; ask the security champion. For clients on Jenkins, GitLab or Azure DevOps the same rules run because the machine is separate from the CI platform (see <a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">8.8</a>).</li>
</ul>

<h3>cuongthai.com: how much is enough</h3>
<p>Today cuongthai.com is one VPS running Docker Compose: images are built on the home machine and pushed to a registry, and the VPS only pulls the image and swaps the containers; a weekly GitHub Actions cron job cleans the VPS disk. With that setup a "block the merge" <code>policy-gate</code> job is a bit much if only one person pushes code. The cheapest and most worthwhile early step: run <code>soat-cli.mjs</code> (or Conftest) on <code>docker-compose.yml</code> in your deploy step, BEFORE swapping the containers (as an illustration, a line near the start of whatever script does the swap; lesson 7.5 teaches the matching image check in a script called <code>deploy-nha.sh</code>). One line, and exactly the place a rushed person is likely to skip. Open your real compose file and check P1 and P2 with your own eyes: this lesson does not know what it contains.</p>
<p>One honest point: the rules in this lesson would NOT have caught the 18/08/2026 incident (the backend image built from the wrong Dockerfile, an Alpine/musl base while the Prisma engine was the glibc build, the API returned 502 for about seven minutes). That mistake violates neither P4 nor P5. What catches it is the check before pushing the image, added after the incident. Rules catch mistakes you already know; unknown mistakes need another kind of test. Do not let the two blur into "we have a policy so we are safe".</p>
<p>When is the full gate job, the time-limited waivers and the evidence pack worth building: when several people push into the same repository, when you accept PRs from strangers, when many repositories need the same rules, or when the client of an outsourcing project asks for evidence. Before that, running the ticket-gate machine once before the deploy is enough.</p>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "What is policy as code, and how is it different from running a linter?"</strong></p>
<ul>
<li><strong>Model answer:</strong> It is writing security rules as machine-readable code, kept in Git, with tests, run automatically on configuration (compose, Terraform plan, Kubernetes YAML) before deployment. A linter asks "is the code tidy/syntactically right"; a policy asks "is this configuration ALLOWED to be deployed under the organization's rules", for example forbidding a published PostgreSQL port.</li>
<li><strong>Follow-up — "Why must rules have tests?"</strong> Because rules are code and have bugs. A rule that reports too little lets bad cases through and is useless; one that reports falsely teaches the team to ignore it. A set of clean and bad cases is the only way to know a rule is still right after a change.</li>
<li><strong>Common mistake:</strong> answering "to check code". Policy checks configuration and process, not only source code.</li>
</ul>
<p><strong>2. (Intern/fresher) "How does a gate that blocks a merge differ from one that blocks a release? How do you handle exceptions?"</strong></p>
<ul>
<li><strong>Model answer:</strong> The merge gate blocks what is NEW in this PR, so developers get early feedback without being made to pay old debt on every PR. The release gate blocks what is about to reach the client, so it is stricter (critical, and high with a fix). A waiver needs a reason, a requester different from the approver, an expiry within the cap for its severity, and matches by fingerprint; when it expires the gate turns red again; secrets cannot be waived.</li>
<li><strong>Follow-up — "Why not block everything at the PR?"</strong> Blocking old debt turns every PR red because of faults others left behind, and the team will switch the gate off or request waivers in bulk. The strict gate goes where the cost of a fault is highest.</li>
<li><strong>Common mistake:</strong> saying "for an exception, add it to an ignore list", without mentioning expiry and an approver.</li>
</ul>
<p><strong>3. (1–2 years) "The evidence pack has a valid signature. Is that enough to trust this release?"</strong></p>
<ul>
<li><strong>Model answer:</strong> Not enough. A signature only says "the key holder signed this list". You also need: the key must be one pinned in advance (not a key inside the pack); every file must match the manifest and there must be no extra file; everything must be about the commit that is actually running; and the CONTENT must pass the gate, since a pack can be correctly signed and still say "1 critical vulnerability".</li>
<li><strong>Follow-up — "What can someone with a taken-over runner do?"</strong> They can sign something fake with the workflow's own key. A signature tied to the workflow identity narrows the risk but does not remove it; you also need tight runners and permissions (chapter 8) and independent evidence such as a digest taken from the registry.</li>
<li><strong>Common mistake:</strong> trusting a signature as if it were trust in the content.</li>
</ul>
<p><strong>4. (3+ years) "How would you roll out policy as code to 50 repositories without turning the whole company red?"</strong></p>
<ul>
<li><strong>Model answer:</strong> A rules repository of its own with CODEOWNERS and CI running the case set; each rule enters in rehearsal mode with a clear activation date; measure violations per rule and per repository so every team sees its clean-up path; block only what is NEW first, with a deadline for old debt; waivers with expiry and a count of open waivers; rules run from the base branch's version so a PR cannot edit the rule that grades it; version the rules so you can roll back when a new rule is wrong.</li>
<li><strong>Follow-up — "A new rule reports falsely in bulk. Now what?"</strong> Switch off that single rule with a flag (not the whole system), fix it, add a case that captures the false alarm to the test set, then switch it back on.</li>
<li><strong>Common mistake:</strong> talking only about tools, not about people and the roll-out path.</li>
</ul>

<h3>✅ Reference solution (read after you finish)</h3>
<p>This is one solution. Yours may differ as long as it passes the 65 cases. Each notable decision has a comment in place; after the code come three spots that are often done wrong:</p>
<pre><code class="language-javascript">// LabFlow gatekeeper: seven config rules + gate decision + evidence-pack check
// tao(opt) returns three functions; opt is only used by the "break it" section (deliberately sloppy)
import crypto from 'node:crypto';
import yaml from 'js-yaml';

export const MSG = {
  P1: 'compose: PostgreSQL/Redis port published on all interfaces; bind 127.0.0.1 or drop ports',
  P2: 'compose: image without a fixed tag (no tag or :latest)',
  P3: 'compose: privileged: true container',
  P4: 'Dockerfile: floating base image (no tag or :latest)',
  P5: 'Dockerfile: final stage runs as root (no non-root USER)',
  P6: 'k8s: LoadBalancer/NodePort Service exposes a DB port outside the cluster',
  P7: 'terraform: plan opens a DB port to 0.0.0.0/0, ::/0 or an unknown range',
};
const DB_PORTS = new Set(['5432', '6379']);
const LOOPBACK = new Set(['127.0.0.1', '::1']);
const imagePinned = (ref) =&gt; { // pinned = has a digest, or a tag other than latest
  if (ref.includes('@sha256:')) return true;
  const last = ref.split('/').pop(); // the : in "localhost:5000/app" is BEFORE the / so it is not a tag
  const i = last.indexOf(':');
  return i &gt; -1 &amp;&amp; last.slice(i + 1) !== 'latest';
};
function parsePort(p) { // returns { ip, container } for every string/number form
  if (typeof p === 'number') return { ip: null, container: String(p) };
  let s = String(p).split('/')[0], ip = null;
  if (s.startsWith('[')) { const e = s.indexOf(']'); ip = s.slice(1, e); s = s.slice(e + 2); }
  const parts = s.split(':');
  if (ip === null &amp;&amp; parts.length === 3) ip = parts[0];
  return { ip, container: parts[parts.length - 1] };
}

export function tao(opt = {}) {
  // ---- P1–P3: compose ----
  const composeRules = (doc, hit) =&gt; {
    for (const svc of Object.values(doc?.services ?? {})) {
      if (!svc || typeof svc !== 'object') continue;
      for (const p of svc.ports ?? []) {
        if (p !== null &amp;&amp; typeof p === 'object') {
          if (opt.boQuaCuPhapDai) continue;
          if (DB_PORTS.has(String(p.target)) &amp;&amp; !LOOPBACK.has(p.host_ip)) hit.add('P1');
        } else {
          const { ip, container } = parsePort(p);
          if (DB_PORTS.has(container) &amp;&amp; !LOOPBACK.has(ip)) hit.add('P1');
        }
      }
      if (typeof svc.image === 'string' &amp;&amp; !imagePinned(svc.image)) hit.add('P2');
      if (svc.privileged === true) hit.add('P3');
    }
  };
  // ---- P4–P5: Dockerfile ----
  const dockerRules = (text, hit) =&gt; {
    const lines = text.split('&#92;n').map((l) =&gt; l.trim()).filter((l) =&gt; l &amp;&amp; !l.startsWith('#'));
    const stages = new Set(); let user = null, coFrom = false;
    for (const l of lines) {
      const m = /^FROM&#92;s+(?:--&#92;S+&#92;s+)*(&#92;S+)(?:&#92;s+AS&#92;s+(&#92;S+))?/i.exec(l);
      if (m) {
        coFrom = true;
        const ref = m[1];
        if (ref.toLowerCase() !== 'scratch' &amp;&amp; !stages.has(ref.toLowerCase()) &amp;&amp; !ref.includes('$') &amp;&amp; !imagePinned(ref)) hit.add('P4');
        if (m[2]) stages.add(m[2].toLowerCase());
        user = null; // a previous stage's USER does not carry over
        continue;
      }
      const u = /^USER&#92;s+(&#92;S+)/i.exec(l);
      if (u) user = u[1];
    }
    if (coFrom &amp;&amp; (user === null || /^(root|0)(:|$)/.test(user))) hit.add('P5');
  };
  // ---- P6: Kubernetes ----
  const k8sRules = (docs, hit) =&gt; {
    for (const d of docs) {
      if (d?.kind !== 'Service' || !['LoadBalancer', 'NodePort'].includes(d.spec?.type)) continue;
      if ((d.spec.ports ?? []).some((p) =&gt; DB_PORTS.has(String(p.port)) || DB_PORTS.has(String(p.targetPort)))) hit.add('P6');
    }
  };
  // ---- P7: kế hoạch Terraform (JSON) ----
  const tfRules = (planJson, hit) =&gt; {
    for (const rc of planJson.resource_changes ?? []) {
      if (rc.type !== 'terraform_data') continue;
      const r = rc.change?.after?.input; // a delete action: after is null so it is skipped on its own
      if (!r || typeof r.from_port !== 'number') continue;
      if (![5432, 6379].some((p) =&gt; r.from_port &lt;= p &amp;&amp; p &lt;= r.to_port)) continue;
      const unk = rc.change.after_unknown?.input?.cidr_blocks;
      const chuaBiet = !opt.boQuaChuaBiet &amp;&amp; (unk === true || (Array.isArray(unk) &amp;&amp; unk.includes(true))); // unknown at plan ⇒ treat as bad
      const cidrs = r.cidr_blocks ?? [];
      if (cidrs.includes('0.0.0.0/0') || cidrs.includes('::/0') || chuaBiet) hit.add('P7');
    }
  };

  // pick rules by file NAME (as Conftest picks a parser), not by content
  function kiemCauHinh(name, text) {
    const base = name.split('/').pop(), hit = new Set();
    const laCompose = /^(docker-)?compose(&#92;..+)?&#92;.ya?ml$/.test(base);
    const laDocker = /^Dockerfile(&#92;..+)?$/.test(base) || /&#92;.Dockerfile$/.test(base);
    const laK8s = /(^|&#92;/)k8s&#92;/.+&#92;.ya?ml$/.test(name) || /&#92;.k8s&#92;.ya?ml$/.test(base);
    const laPlan = /&#92;.plan&#92;.json$/.test(base);
    if (opt.doChu &amp;&amp; /&#92;b(5432|6379):&#92;d+/.test(text)) hit.add('P1'); // sloppy: grep text in EVERY file
    if (laCompose) composeRules(yaml.load(text), hit);
    if (laDocker) dockerRules(text, hit);
    if (laK8s) k8sRules(yaml.loadAll(text), hit);
    if (laPlan) tfRules(JSON.parse(text), hit);
    return [...hit].sort();
  }

  // ---- cổng ----
  const day = (s) =&gt; Date.parse(s + 'T00:00:00Z');
  const asList = (v) =&gt; (Array.isArray(v) ? v : [v]);
  const khop = (r, f) =&gt; (r.category === undefined || r.category === f.category)
    &amp;&amp; (r.severity === undefined || asList(r.severity).includes(f.severity))
    &amp;&amp; (r.isNew === undefined || r.isNew === f.isNew)
    &amp;&amp; (r.fixAvailable === undefined || r.fixAvailable === f.fixAvailable);
  function waiverProblem(w, f, ctx) {
    const P = ctx.policy.waivers;
    for (const k of P.required) if (!w[k]) return 'thiếu ' + k;
    if (P.not_allowed_for.includes(f.category)) return &#96;loại &#36;{f.category} không được xin ngoại lệ&#96;;
    if (w.requested_by === w.approved_by) return 'người xin tự duyệt chính mình';
    if (Number.isNaN(day(w.approved_on)) || Number.isNaN(day(w.expires))) return 'ngày không đọc được';
    if (day(w.approved_on) &gt; day(ctx.today)) return 'approved_on ở tương lai';
    if (!opt.boQuaTran &amp;&amp; (day(w.expires) - day(w.approved_on)) / 86400000 &gt; P.max_days[f.severity]) return 'hạn vượt trần';
    if (day(ctx.today) &gt; day(w.expires)) return 'đã hết hạn';
    return null;
  }
  function quyet(f, stage, ctx) {
    let decision = 'warn';
    for (const r of ctx.policy.stages[stage].rules) { // first matching rule wins
      if (!khop(r, f)) continue;
      decision = r.enforce_from &amp;&amp; day(ctx.today) &lt; day(r.enforce_from) ? 'warn' : r.decision; // rehearsal: before the date only warn
      break;
    }
    if (decision !== 'block') return 'WARN';
    const w = (ctx.waivers ?? []).find((x) =&gt; (opt.khopTheoId ? x.finding_id === f.id : x.fingerprint === f.fingerprint));
    return w &amp;&amp; waiverProblem(w, f, ctx) === null ? 'WAIVED' : 'BLOCK';
  }

  // ---- gói bằng chứng ----
  const sha = (b) =&gt; crypto.createHash('sha256').update(b).digest('hex');
  const META = new Set(['manifest.json', 'manifest.sig', 'pubkey.pem']);
  function kiemGoi(pack, ctx) {
    const bad = new Set(), files = pack.files;
    const mfText = files['manifest.json'], mf = JSON.parse(mfText);
    let key = null;
    try { key = crypto.createPublicKey(files['pubkey.pem']); } catch { /* không đọc được khoá ⇒ không xác minh được chữ ký */ }
    const sig = files['manifest.sig'];
    if (!sig || !key || !crypto.verify(null, Buffer.from(mfText), key, Buffer.from(String(sig).trim(), 'base64'))) bad.add('SIG'); // (1) chữ ký
    // the key must be the PINNED one, not the key shipped in the pack
    if (key &amp;&amp; !opt.tinKhoaTrongGoi &amp;&amp; sha(key.export({ type: 'spki', format: 'der' })) !== ctx.trustedFp) bad.add('KEY');
    const listed = new Set();
    for (const e of mf.files) {
      if (e.path.startsWith('/') || e.path.split('/').includes('..')) { bad.add('PATH'); continue; } // never read a path that escapes the pack
      listed.add(e.path);
      if (!(e.path in files)) bad.add('MISSING');
      else if (sha(files[e.path]) !== e.sha256) bad.add('DIGEST');
    }
    for (const name of Object.keys(files)) if (!META.has(name) &amp;&amp; !listed.has(name)) bad.add('EXTRA');
    // everything talks about ONE commit, the one being deployed
    if (mf.commit !== ctx.deployedCommit) bad.add('COMMIT');
    if (files['commit.json'] &amp;&amp; JSON.parse(files['commit.json']).commit !== mf.commit) bad.add('COMMIT');
    // a valid signature is not enough: the evidence itself must pass the gate
    if (files['scan.json'] &amp;&amp; JSON.parse(files['scan.json']).critical &gt; (ctx.maxCritical ?? 0)) bad.add('GATE');
    return [...bad].sort();
  }
  return { kiemCauHinh, quyet, kiemGoi };
}
export const { kiemCauHinh, quyet, kiemGoi } = tao();</code></pre>
<pre><code class="language-bash">node cham.mjs loi-giai/soat.mjs</code></pre>
<div class="out">MÁY CHẤM — module: loi-giai/soat.mjs
ĐẠT  A01 compose mẫu sạch (db chỉ bind 127.0.0.1)                               mong —       nhận —
ĐẠT  A02 expose: chỉ mở trong mạng compose, không công bố ra máy chủ            mong —       nhận —
…
KẾT QUẢ: 65/65
ĐIỂM TỰ ĐỘNG: 9.0/9 (còn 1 điểm cho ghi chú, do người soát đọc)</div>
<p>Three decisions worth stating:</p>
<ul>
<li><strong>The CONTAINER port decides.</strong> <code>"15432:5432"</code> changes the host port but inside it is still PostgreSQL; looking only at the first part (<code>startsWith("5432:")</code>) lets it through. That is case A15.</li>
<li><strong>Unknown at plan time means not yet safe.</strong> When the source range of a firewall rule depends on a resource not created yet, the plan records <code>after_unknown</code> instead of a value. A rule "block only when 0.0.0.0/0 is seen" stays silent, then <code>apply</code> fills in the real value. This lesson chooses to block on unknown, and users must change the configuration so the source range is known at plan time (for example a variable with a default).</li>
<li><strong>The order of the pack checks does not matter, but every check must run.</strong> The machine collects the codes in a <code>Set</code>: a pack damaged in several places returns several codes, so the person fixing it sees everything in one pass instead of fixing one error at a time.</li>
</ul>

<h3>Part 2: run on real repositories</h3>
<p>The parts above ran only on prebuilt cases. Here we run the same machine on the two sample repositories, and let REAL Terraform produce the plan. First, the configuration of the "before" repository: three wrongly open firewall rules (one open straight to the world, one range 6000–6400 covering the Redis port 6379, one whose source range comes from a resource not yet created) and one valid 443 rule. <code>terraform_data</code> is a built-in Terraform resource that creates nothing real; here it plays the "firewall rule" so the plan has data without needing a cloud account.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

resource "terraform_data" "mang" {
  input = "mang-labflow"
}

resource "terraform_data" "db_rule_world" {
  input = {
    name        = "labflow-db-world"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "terraform_data" "cache_rule_range" {
  input = {
    name        = "labflow-cache-range"
    from_port   = 6000
    to_port     = 6400
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "terraform_data" "db_rule_unknown" {
  input = {
    name        = "labflow-db-from-network"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = [terraform_data.mang.id]
  }
}

resource "terraform_data" "web_rule" {
  input = {
    name        = "labflow-web"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}</code></pre>
<p>The script below uses real Terraform (version 1.5.7 on the authoring machine, no network needed because it only uses <code>terraform_data</code>) to produce the plan JSON for both folders, then reads the "unknown" part with jq. It also passes shellcheck in a later step:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# REAL terraform (1.5.7, terraform_data only, no network): produce plan JSON for two directories
set -euo pipefail
cd "$(dirname "$0")"
export CHECKPOINT_DISABLE=1 TF_IN_AUTOMATION=1
mkdir -p kho-truoc/infra kho-sau/infra
for d in truoc sau; do
  export TF_DATA_DIR="$PWD/tmp-tf/$d"
  mkdir -p "$TF_DATA_DIR"
  terraform -chdir="tf-$d" init -input=false -no-color &gt;/dev/null
  terraform -chdir="tf-$d" validate -no-color
  terraform -chdir="tf-$d" plan -input=false -no-color -out="$TF_DATA_DIR/plan.bin" &gt;/dev/null
  terraform -chdir="tf-$d" show -json "$TF_DATA_DIR/plan.bin" &gt; "kho-$d/infra/$d.plan.json"
  echo "kho-$d/infra/$d.plan.json: $(jq '.resource_changes | length' "kho-$d/infra/$d.plan.json") thay đổi, hành động: $(jq -r '[.resource_changes[].change.actions[]] | unique | join(",")' "kho-$d/infra/$d.plan.json")"
done
echo "--- phần chưa biết lúc plan của db_rule_unknown (đọc bằng jq):"
jq -c '.resource_changes[] | select(.address=="terraform_data.db_rule_unknown") | {after: .change.after.input.cidr_blocks, after_unknown: .change.after_unknown.input}' kho-truoc/infra/truoc.plan.json</code></pre>
<div class="out">Success! The configuration is valid.

kho-truoc/infra/truoc.plan.json: 5 thay đổi, hành động: create
Success! The configuration is valid.

kho-sau/infra/sau.plan.json: 3 thay đổi, hành động: create
--- phần chưa biết lúc plan của db_rule_unknown (đọc bằng jq):
{"after":[null],"after_unknown":{"cidr_blocks":[true]}}</div>
<p>The last line is the key point: for <code>db_rule_unknown</code>, Terraform writes <code>[null]</code> in <code>after</code> and <code>[true]</code> in <code>after_unknown</code>. This lesson's machine reads exactly that spot. Now the CLI, which walks the whole repository and prints each violation. Run <code>03-terraform.sh</code> first to get the <code>infra/*.plan.json</code> files:</p>
<pre><code class="language-javascript">// walk a repo, check every config file, print each violation; exit code 1 if any
// usage: node soat-cli.mjs &lt;repo-dir&gt; [engine-module]
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] ?? '.';
const mod = await import(path.resolve(process.argv[3] ?? new URL('./soat.mjs', import.meta.url).pathname));
const SKIP = /(^|&#92;/)(node_modules|&#92;.git)(&#92;/|$)/;
const files = fs.readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((e) =&gt; e.isFile()).map((e) =&gt; path.relative(dir, path.join(e.parentPath, e.name))).filter((f) =&gt; !SKIP.test(f)).sort();
let vi = 0;
for (const f of files) {
  let ids;
  try { ids = mod.kiemCauHinh(f, fs.readFileSync(path.join(dir, f), 'utf8')); }
  catch (e) { console.log(&#96;LỖI  &#36;{f} — không đọc được (&#36;{e.constructor.name}); coi là ĐỎ, không coi là xanh&#96;); vi++; continue; }
  for (const id of ids) { console.log(&#96;FAIL &#36;{id} &#36;{f} — &#36;{(mod.MSG?.[id] ?? '').split(' ~~ ')[0]}&#96;); vi++; }
}
console.log(&#96;&#36;{files.length} tệp, &#36;{vi} vi phạm&#96;);
process.exit(vi ? 1 : 0);</code></pre>
<pre><code class="language-bash">node soat-cli.mjs kho-truoc loi-giai/soat.mjs; echo "exit code $?"
node soat-cli.mjs kho-sau loi-giai/soat.mjs; echo "exit code $?"</code></pre>
<div class="out">FAIL P4 Dockerfile — Dockerfile: ảnh nền trôi (không tag hoặc :latest)
FAIL P5 Dockerfile — Dockerfile: tầng cuối chạy bằng root (không có USER không-root)
FAIL P1 docker-compose.yml — compose: cổng PostgreSQL/Redis công bố ra mọi giao diện; bind 127.0.0.1 hoặc bỏ ports
FAIL P2 docker-compose.yml — compose: image không có tag cố định (thiếu tag hoặc :latest)
FAIL P3 docker-compose.yml — compose: container privileged: true
FAIL P7 infra/truoc.plan.json — terraform: kế hoạch mở cổng CSDL cho 0.0.0.0/0, ::/0 hoặc dải chưa biết
FAIL P6 k8s/db-service.yaml — k8s: Service LoadBalancer/NodePort phơi cổng CSDL ra ngoài cụm
5 tệp, 7 vi phạm</div>
<div class="out">6 tệp, 0 vi phạm</div>
<p>Two things to notice. One: <code>kho-truoc</code> has seven violations, in four of its five files, and the fifth one, <code>.github/workflows/ci.yml</code> (with the job's <code>ports: 5432:5432</code>) is NOT reported, because rules are selected by file name. Two: <code>kho-sau</code> is clean, exit code 0. The same "before" repository with the starter machine:</p>
<div class="out">FAIL P4 Dockerfile — 
FAIL P1 docker-compose.yml — 
FAIL P2 docker-compose.yml — 
5 tệp, 3 vi phạm</div>
<p>The starter machine sees 3 of the 7 violations, and does not know the rule names to print an explanation. In CI that result means the team believes "it was checked" while four violations remain. Finally, the gate workflow and the scripts go through real tools:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# REAL actionlint and shellcheck on the gate workflow and every script of the lesson
cd "$(dirname "$0")" || exit 2
echo "actionlint $(actionlint -version | head -1)"
actionlint kho-sau/.github/workflows/policy-gate.yml kho-sau/.github/workflows/ci.yml &amp;&amp; echo "actionlint: workflow đạt (mã thoát 0)"
echo "shellcheck $(shellcheck --version | sed -n 2p | sed 's/version: //')"
shellcheck 03-terraform.sh 08-lint.sh &amp;&amp; echo "shellcheck: script đạt (mã thoát 0)"
terraform fmt -check -diff tf-truoc tf-sau &amp;&amp; echo "terraform fmt: đạt (mã thoát 0)"</code></pre>
<div class="out">actionlint 1.7.12
actionlint: workflow đạt (mã thoát 0)
shellcheck 0.11.0
shellcheck: script đạt (mã thoát 0)
terraform fmt: đạt (mã thoát 0)</div>

<h3>Try to break it: six sloppy variants, and which cases shout</h3>
<p>A good case set proves it catches faults. The method: deliberately damage the reference solution in six ways real people make, then see which cases shout. A variant that no case catches means the case set has a hole, and the fix is to add cases (as in the stretch challenges).</p>
<pre><code class="language-javascript">// break it: six sloppy variants of the reference machine, and which cases shout
import { tao } from './loi-giai/soat.mjs';
import { chay } from './lib.mjs';

const kieu = [
  ['tinKhoaTrongGoi', 'tin khoá công khai nằm trong gói'],
  ['boQuaCuPhapDai', 'bỏ qua cú pháp dài của ports'],
  ['boQuaChuaBiet', 'bỏ qua dải nguồn chưa biết lúc plan'],
  ['doChu', 'dò chữ "5432:..." trên mọi tệp thay vì đọc cấu trúc theo loại tệp'],
  ['khopTheoId', 'khớp ngoại lệ theo id phát hiện thay vì fingerprint'],
  ['boQuaTran', 'bỏ trần số ngày của ngoại lệ'],
];
const goc = chay(tao());
console.log(&#96;bản gốc: &#36;{goc.filter((r) =&gt; r.ok).length}/&#36;{goc.length}&#96;);
for (const [opt, mo] of kieu) {
  const rs = chay(tao({ [opt]: true }));
  const hong = rs.filter((r) =&gt; !r.ok);
  console.log(&#96;&#36;{opt.padEnd(18)} &#36;{(rs.length - hong.length) + '/' + rs.length}  kêu: &#36;{hong.map((r) =&gt; r.c.id).join(' ') || '(không ca nào!)'}  — &#36;{mo}&#96;);
}</code></pre>
<div class="out">bản gốc: 65/65
tinKhoaTrongGoi    64/65  kêu: C04  — tin khoá công khai nằm trong gói
boQuaCuPhapDai     64/65  kêu: A19  — bỏ qua cú pháp dài của ports
boQuaChuaBiet      64/65  kêu: A35  — bỏ qua dải nguồn chưa biết lúc plan
doChu              56/65  kêu: A01 A02 A03 A05 A06 A21 A22 A23 A24  — dò chữ "5432:..." trên mọi tệp thay vì đọc cấu trúc theo loại tệp
khopTheoId         63/65  kêu: B15 B18  — khớp ngoại lệ theo id phát hiện thay vì fingerprint
boQuaTran          64/65  kêu: B14  — bỏ trần số ngày của ngoại lệ</div>
<p>Reading the result. Five variants are caught by one or two cases: the set is small but each case targets exactly one fault. The <code>doChu</code> variant (grepping text in every file) breaks nine cases, including CLEAN ones such as A01, exactly what lesson 1.3 warns about: an over-wide detector shouts even when everything is fine, and the team learns to ignore it. The <code>khopTheoId</code> variant breaks B15 (the waiver is lost when the id changes) AND B18 (a waiver for a different finding is used because the ids happen to coincide): two opposite errors from ONE wrong choice, which is why matching by a stable identity is mandatory.</p>

<h3>Next to the real tools: from the Node machine to Conftest</h3>
<p>This lesson's Node machine is separate from the CI platform, so it works on GitHub Actions, GitLab CI, Jenkins or Azure Pipelines. But the industry standard for config rules is Rego run by OPA or Conftest (<a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">9.1</a>). The same idea as P3, written in Rego:</p>
<pre><code class="language-text">package main

import rego.v1

# P3: no container may run privileged in compose
deny_compose_privileged contains msg if {
	some name, svc in input.services
	svc.privileged == true
	msg := sprintf("compose: service %q runs privileged", [name])
}</code></pre>
<pre><code class="language-bash">conftest test docker-compose.yml --policy policy</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Conftest) — on your machine you should see:</strong> for a compose file with <code>privileged: true</code>, Conftest prints one FAIL line with the rule's message and a non-zero exit code; for a clean compose file it prints the number of passing tests and exit code 0. Done when the result matches the Node machine on cases A24 and A01. Install Conftest following the official guide at conftest.dev; Rego syntax follows the OPA documentation. <strong>Version note:</strong> the syntax <code>contains … if</code> and <code>some name, svc in</code> needs OPA 0.59 or later or Conftest built on it; <code>import rego.v1</code> turns it on in those versions and is harmless on OPA 1.x. On an older Conftest, use the classic syntax instead..</p></div>
<p>When to move to Conftest/OPA: when several people write rules (Rego is the common language), when you need the rules for Kubernetes admission too (<a href="/courses/kubernetes">the Kubernetes course</a>), or when the client requires it. When to keep the Node machine: few rules, few people, and you want time-limited waivers built into the same tool. Both need the hardest part: a test case set for the rules.</p>

<h3>What this gate still lets through</h3>
<ul>
<li><strong>Editing the rules to pass the gate.</strong> If a PR can edit <code>policy/</code> and the job runs the PR's own rules, a bad actor (or a rushed person) edits the rule and passes. Block it with CODEOWNERS and by running the rules from the base branch.</li>
<li><strong>The pinned key sits next to the pack.</strong> <code>policy/trusted-key.fp</code> is in the same repository as code the runner can write to. Whoever can edit that file can replace the key. Pin it where CODEOWNERS blocks.</li>
<li><strong>A Dockerfile base that comes from a variable.</strong> P4 skips every <code>FROM</code> line containing <code>&#36;</code> (it cannot know what the variable holds). So <code>ARG BASE=node:latest</code> followed by <code>FROM &#36;{BASE}</code> stays green. Closing it means reading the <code>ARG</code> default (and deciding what to do when the value is only passed at build time); none of the 65 cases covers it.</li>
<li><strong>A published port range.</strong> P1 compares the container port to <code>5432</code> and <code>6379</code> as exact strings, so <code>5430-5440:5430-5440</code> (which publishes 5432) stays green. Closing it means expanding the range and testing whether it contains a database port; no case covers it either. Real output of both gaps (<code>10-ho-hong.mjs</code>):</li>
</ul>
<div class="out">P4 đối chứng    → luật kêu: P4
P4 FROM &#36;{BASE}  → luật kêu: (không — xanh!)
P1 đối chứng    → luật kêu: P1
P1 dải cổng     → luật kêu: (không — xanh!)</div>
<ul>
<li><strong>Rules catch only known mistakes.</strong> Like the wrong-base Dockerfile incident of 18/08/2026 above.</li>
<li><strong>A signature does not prove the content is right.</strong> A taken-over runner can sign something fake (see "Attacker's corner" in <a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">9.3</a>).</li>
<li><strong>Gaps between gates.</strong> Everything BEFORE it enters the repository (secrets, developers' personal machines) and AFTER it runs (configuration drift on servers) belongs to no gate of this lesson. Chapter 2 and <a href="/courses/cloud-container-security">cloud-container-security</a> cover that.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node dung-kho.mjs</code>, then <code>node cham.mjs khoi-dau/soat.mjs</code>. Write down the number (33/65) and pick ONE failing case to fix first.</li>
<li>Fix the machine until group A reaches 36/36. Start with P1, since it gives the most cases.</li>
<li>Fix group B next, then group C. Run <code>cham.mjs</code> after each group to watch the score rise.</li>
<li>Run <code>node soat-cli.mjs kho-truoc &lt;your-machine&gt;</code> and compare with <code>kho-sau</code>. Try adding a line <code>privileged: true</code> to <code>kho-sau/docker-compose.yml</code> and watch the exit code change from 0 to 1.</li>
<li>Write <code>docs/policy-lab.md</code>: the three most memorable cases, and ONE door the machine does not guard.</li>
</ol>
<p><strong>Done when:</strong> <code>node cham.mjs &lt;your machine&gt;</code> prints <code>KẾT QUẢ: 65/65</code>, and the CLI gives exit code 1 on <code>kho-truoc</code> and 0 on <code>kho-sau</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Policy as code</span><span class="v">Security rules written as machine-readable code, versioned and tested, run automatically on configuration.</span></div>
<div class="kv"><span class="k">Gate</span><span class="v">A point in the pipeline where findings become a decision: block or only warn.</span></div>
<div class="kv"><span class="k">Waiver</span><span class="v">A temporary permission for a blocked finding, with a reason, a requester, a different approver and an expiry date.</span></div>
<div class="kv"><span class="k">Fingerprint</span><span class="v">An identity of a finding that stays the same across scans; waivers match by it, not by sequence number.</span></div>
<div class="kv"><span class="k">Rehearsal / enforce_from</span><span class="v">A new rule only warns until its activation date; after that date it blocks for real.</span></div>
<div class="kv"><span class="k">Manifest</span><span class="v">The list of files in the pack with each file's hash; it is signed to protect the whole list.</span></div>
<div class="kv"><span class="k">Pinned key</span><span class="v">A public-key fingerprint recorded in advance, in a place the pack's sender cannot edit, used to verify the signature.</span></div>
<div class="kv"><span class="k">Plan JSON</span><span class="v">The output of <code>terraform show -json</code>: what is about to be created, changed or deleted, including unknown values (<code>after_unknown</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A ticket-gate machine does three jobs: check configuration against rules, decide the gate with waivers, verify the evidence pack. Missing one job leaves a door open.</li>
<li>A good rule catches the bad case AND leaves the similar clean case alone; select rules by file name and read the structure, do not grep text.</li>
<li>The merge gate blocks what is new, the release gate blocks what is about to reach the client; new rules enter through rehearsal; waivers have an expiry, a different approver, and match by fingerprint.</li>
<li>A valid signature is not enough: the key must be pinned, the files must match, the commit must be right and the content must pass the gate.</li>
<li>The case set is what proves the rules are still right; "try to break it" shows which case guards which fault.</li>
<li>For cuongthai.com, one line running the machine before deploy is enough to start; the gate job and evidence pack are worth it when there are several people or a client asks.</li>
</ul>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Open Policy Agent — documentation</span><span class="lc-sub">Rego and how OPA evaluates rules; the foundation of Conftest in the section "Next to the real tools".</span></span>
</a>
<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Conftest</span><span class="lc-sub">Installation and how to run Rego rules on YAML, JSON, Dockerfiles and Terraform plans.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">🏛</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">A framework of secure software development practices; a source of the questions clients and auditors ask about evidence.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update (2021)</span><span class="lc-sub">The real incident: a downloaded Bash Uploader script was altered to leak CI environment variables, so customers rotated their secrets.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4 · Lab + Mốc dự án 9</span>
<h2>Máy soát vé cho LabFlow: ráp chính sách, cổng và bằng chứng của chương 9 thành một máy chạy được, rồi đưa nó vào pull request</h2>
<p class="lead">Ba bài trước dạy ba mảnh: luật viết thành mã (9.1), cổng chặn merge khác cổng chặn phát hành (9.2), và gói bằng chứng ký số cho mỗi bản phát hành (9.3). Bài này ráp ba mảnh thành MỘT máy: 7 luật cấu hình, 1 bộ quyết định cổng có ngoại lệ, 1 bộ kiểm gói bằng chứng. Bạn sửa một máy "cho có" từ 33/65 lên 65/65 ca, thử phá nó sáu kiểu, rồi đặt nó vào kho của chính dự án mình.</p>

<div class="callout ok"><p><strong>Nền kiến thức từ chương này:</strong> <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">9.1</a> (luật cho tệp cấu hình, Rego, Conftest, kiểm thử luật), <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a> (hai cổng, ngoại lệ có hạn và có người duyệt), <a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">9.3</a> (gói bằng chứng, manifest, bốn câu hỏi kiểm). Cần có công cụ và thư mục làm việc dựng ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a> (Node 22+, <code>npm i js-yaml@4</code>), và mô hình đe doạ bạn viết ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-2-lab">mốc 0</a>.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>: check bắt buộc, job tổng hợp và ruleset là CƠ CHẾ mà GitHub dùng để chặn merge khi một job đỏ. Bài này KHÔNG giảng lại cơ chế đó. Nó hỏi câu khác: job đỏ ấy chạy cái gì bên trong, quyết "đỏ" dựa vào luật nào, và bằng chứng nào còn lại sau khi bản phát hành đã đi?</p></div>

<h3>Bối cảnh: "khách gửi bảng câu hỏi, em xem giúp anh"</h3>
<p>Tuần đầu OJT (thực tập) ở một dự án outsourcing, anh trưởng nhóm chuyển cho bạn email của khách: "Cấu hình triển khai có được kiểm tự động trước khi lên không? Ngoại lệ ai duyệt, hết hạn khi nào? Với mỗi bản phát hành, các anh lưu bằng chứng gì?" Ba câu, ba mảnh của chương 9. Nếu câu trả lời là "chúng em có người xem kỹ", khách sẽ ghi "chưa đạt". Nếu là "đây là job <code>policy-gate</code>, đây là tệp ngoại lệ có hạn, đây là gói bằng chứng ký cho bản v1.2.0", khách ghi "đạt" và hỏi tiếp câu khác.</p>
<p>Liên tưởng đời thường: máy soát vé ở ga tàu điện. Nội quy "không vé thì không vào" nằm trên tường từ lâu, nhưng chỉ khi nội quy được viết thành máy soát vé thì người đi trễ, người vội và người quen đều bị áp dụng như nhau. Máy cũng có hai lối: lối thường cho khách, lối riêng có nhân viên đứng cho trường hợp đặc biệt, và nhân viên ghi sổ ai cho qua, vì sao, tới khi nào. Chính sách (policy) là nội quy, cổng (gate) là hai lối, ngoại lệ (waiver) là lối riêng có sổ, bằng chứng (evidence) là cuốn sổ cuối ngày. Bài này bắt bạn dựng cả ga, không chỉ một cái máy.</p>
<p>Với cuongthai.com, chuyện này nhẹ hơn nhiều: một VPS, Docker Compose, ảnh build ở máy nhà rồi VPS kéo về, deploy bằng script chạy tay. Ngày 10/10/2026 chạy test ở máy cá nhân với khoá R2 thật làm rác test nằm trên bucket production; cách sửa là "hộp cát" lưu trữ và email tự bật khi không phải production. Đó cũng là một cổng viết thành mã, nhưng đặt trong ứng dụng chứ không trong đường ống. Phần "cuongthai.com: cần tới đâu là đủ" bên dưới nói rõ phần nào của bài này bạn nên làm sớm.</p>

<h3>Bản đồ lab: một máy, ba việc</h3>
<p>Máy nhận ba loại đầu vào và trả ba loại câu trả lời. Mỗi việc là một hàm xuất ra, và máy chấm gọi từng hàm với từng ca.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Việc 1</span><span class="lz-t">kiemCauHinh(tên, nội dung)</span><span class="lz-d">Chọn luật theo TÊN tệp (compose, Dockerfile, k8s, kế hoạch terraform), đọc cấu trúc, trả mã luật bị vi phạm: P1…P7.</span></div>
<div class="lz-step"><span class="lz-k">Việc 2</span><span class="lz-t">quyet(phát hiện, cổng, ctx)</span><span class="lz-d">Một phát hiện đi qua gates.yml: luật đứng trước thắng, có chế độ tập dượt, rồi trừ ngoại lệ hợp lệ. Trả BLOCK, WARN hoặc WAIVED.</span></div>
<div class="lz-step"><span class="lz-k">Việc 3</span><span class="lz-t">kiemGoi(gói, ctx)</span><span class="lz-d">Gói bằng chứng của một bản phát hành: chữ ký, khoá đã ghim, băm từng tệp, tệp thừa/thiếu, commit đang deploy, nội dung có đạt cổng không.</span></div>
<div class="lz-step"><span class="lz-k">Ráp</span><span class="lz-t">CLI + job policy-gate</span><span class="lz-d">soat-cli.mjs đi qua cả kho, mã thoát 1 thì job đỏ, pull request không merge được.</span></div>
</div>
<table><thead><tr><th>Luật</th><th>Hỏi gì</th><th>Bài gốc</th></tr></thead><tbody>
<tr><td>P1</td><td>compose: cổng PostgreSQL (5432) hoặc Redis (6379) có công bố ra mọi giao diện không?</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">9.1</a></td></tr>
<tr><td>P2</td><td>compose: <code>image</code> có tag cố định (không thiếu tag, không <code>:latest</code>) hoặc digest không?</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4</a>, 9.1</td></tr>
<tr><td>P3</td><td>compose: có container <code>privileged: true</code> không?</td><td>9.1</td></tr>
<tr><td>P4</td><td>Dockerfile: mỗi <code>FROM</code> (trừ <code>scratch</code> và tên tầng trước) có tag cố định không?</td><td>5.4, 9.1</td></tr>
<tr><td>P5</td><td>Dockerfile: tầng CUỐI có <code>USER</code> không-root không?</td><td>5.4, 9.1</td></tr>
<tr><td>P6</td><td>Kubernetes: Service kiểu LoadBalancer/NodePort có phơi cổng CSDL ra ngoài cụm không?</td><td>9.1</td></tr>
<tr><td>P7</td><td>Kế hoạch Terraform (JSON): có luật mở cổng CSDL cho 0.0.0.0/0, ::/0 hoặc dải chưa biết không?</td><td>9.1, <a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3</a></td></tr>
<tr><td>Cổng</td><td>Hai cổng, ngoại lệ có hạn, tập dượt trước khi chặn thật</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a></td></tr>
<tr><td>Gói</td><td>Chữ ký + khoá đã ghim + băm + commit + nội dung đạt cổng</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">9.3</a></td></tr>
</tbody></table>
<p>Ba lớp cùng canh một cửa, mỗi lớp thấy một loại lỗi. Máy của bạn là lớp giữa:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Con người và quy trình</span><span class="lz-v">CODEOWNERS cho thư mục policy/, ruleset bắt buộc PR và check, người duyệt ngoại lệ. Bắt thứ không máy nào bắt: ai được sửa luật.</span></div>
<div class="lz-layer"><span class="lz-k">Chính sách của đội (máy của bạn)</span><span class="lz-v">P1…P7, gates.yml, quy tắc gói. Đây là LUẬT CỦA LABFLOW: cổng 5432 và 6379, hai cổng pr/release, khoá ký đã ghim. Công cụ chung không biết những quy ước này.</span></div>
<div class="lz-layer"><span class="lz-k">Công cụ chung (Conftest/OPA, actionlint, shellcheck)</span><span class="lz-v">Đọc nhiều định dạng, ngôn ngữ luật chuẩn, cộng đồng bảo trì. Ở phần 2 bạn đặt chúng cạnh máy của mình.</span></div>
</div>
<div class="callout warn"><p><strong>Ba loại nội dung trong bài (đọc kỹ):</strong> (1) <strong>Chạy thật ở máy soạn</strong> (macOS arm64, Node v26.8.1, một lần chạy, máy bạn sẽ khác): Terraform 1.5.7 (<code>init</code>, <code>validate</code>, <code>plan</code>, <code>show -json</code> với <code>terraform_data</code>, không cần mạng), OpenSSL 4.1.0, jq 1.7.1, actionlint 1.7.12, shellcheck 0.11.0, js-yaml 4 và <code>node:crypto</code>. (2) <strong>Tự viết, không phải công cụ thật</strong>: máy soát vé, máy chấm, CLI, bộ kiểm Mốc 9. Chúng đọc đúng định dạng thật (YAML, JSON của plan) và áp luật do bài đặt; không phải OPA, Conftest hay GitHub. Chữ ký trong gói là Ed25519 thật bằng <code>node:crypto</code>, và OpenSSL thật xác minh lại nó. (3) <strong>Lệnh cho bạn gõ</strong> (Conftest): máy soạn không có Conftest, nên chỉ in lệnh kèm lời tả điều cần thấy. Số liệu dưới đây (33/65, 65/65, số ca bị bắt) đều ra từ chương trình chạy thật.</p></div>

<h3>Đề bài và yêu cầu</h3>
<p>Bạn nhận <code>khoi-dau/soat.mjs</code>: máy "cho có", chỉ dò chữ <code>5432:</code> và <code>:latest</code>, chặn mọi lỗ hổng high/critical như nhau ở cả hai cổng, và tin khoá nằm trong gói. Máy chấm dựng 65 ca (36 cấu hình, 18 cổng, 11 gói), mỗi ca có kết quả mong đợi đã biết. Hãy biến máy khởi đầu thành máy thật.</p>
<ol>
<li><code>kiemCauHinh(name, text)</code> trả mảng mã luật đã sắp xếp. Chọn luật theo TÊN tệp: <code>docker-compose*.yml</code>/<code>compose*.yml</code> là compose; <code>Dockerfile*</code>; tệp trong thư mục <code>k8s/</code>; <code>*.plan.json</code>. Tệp khác (ví dụ <code>ci.yml</code>) thì không áp luật nào.</li>
<li>P1: duyệt MỌI dạng của <code>ports</code>: chuỗi một đoạn, hai đoạn, ba đoạn có IP, IPv6 <code>[::1]:…</code>, đuôi <code>/tcp</code>, số trần, và cú pháp dài (<code>target</code>, <code>published</code>, <code>host_ip</code>). Chỉ cổng CONTAINER (đoạn cuối) quyết định có phải CSDL hay không. Bind <code>127.0.0.1</code> hoặc <code>::1</code> là hợp lệ. <code>expose:</code> không công bố gì ra máy chủ.</li>
<li>P2, P3, P4: ghim bằng tag khác <code>latest</code> hoặc digest <code>@sha256:</code>. Dấu <code>:</code> trong <code>localhost:5000/app</code> là cổng của registry, không phải tag. P4 bỏ qua <code>scratch</code> và tên tầng đã khai bằng <code>AS</code>.</li>
<li>P5: xét USER của tầng CUỐI (sau <code>FROM</code> cuối cùng). <code>USER root</code>, <code>USER 0</code>, <code>USER 0:0</code> đều là root.</li>
<li>P6: tệp có nhiều tài liệu YAML (<code>---</code>); P7: đọc <code>resource_changes[].change.after.input</code> và <code>after_unknown</code> của plan JSON.</li>
<li><code>quyet(f, stage, ctx)</code>: đọc <code>ctx.policy</code> (gates.yml đã parse), luật đứng trước thắng; luật có <code>enforce_from</code> chưa tới ngày thì chỉ báo; chỉ phát hiện đang BLOCK mới được xét ngoại lệ; ngoại lệ khớp theo <code>fingerprint</code>.</li>
<li>Ngoại lệ hợp lệ khi: đủ 7 trường bắt buộc, loại phát hiện cho phép xin, người xin khác người duyệt, <code>approved_on</code> không ở tương lai, khoảng ngày không vượt trần theo mức độ, chưa hết hạn.</li>
<li><code>kiemGoi(pack, ctx)</code> trả các mã: <code>SIG</code>, <code>KEY</code>, <code>DIGEST</code>, <code>MISSING</code>, <code>EXTRA</code>, <code>PATH</code>, <code>COMMIT</code>, <code>GATE</code>. Khoá công khai nằm TRONG gói không được tin; chỉ tin khoá có vân tay (băm) bằng <code>ctx.trustedFp</code>.</li>
<li>Phần 2: dựng hai kho mẫu bằng <code>dung-kho.mjs</code>, chạy CLI trên <code>kho-truoc</code>, đối chiếu với <code>kho-sau</code>, sinh kế hoạch Terraform THẬT cho P7, và kiểm workflow cổng bằng actionlint.</li>
<li>Viết <code>docs/policy-lab.md</code>: ca nào máy bắt bằng luật nào, và MỘT cửa trong mô hình đe doạ mà máy của bạn chưa canh.</li>
</ol>

<h3>Bộ dựng và máy chấm (chép nguyên, không sửa)</h3>
<p>Tạo thư mục làm việc như bài <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a>, rồi tạo các tệp dưới đây. <code>lib.mjs</code> chứa mẫu LabFlow (compose, Dockerfile, Service, workflow CI), chính sách <code>gates.yml</code>, và 65 ca. Mỗi ca xấu được dựng bằng cách sửa đúng MỘT chỗ của mẫu sạch. Hàm <code>sub</code> ném lỗi nếu không tìm thấy chỗ cần thay: một ca thử âm thầm không còn áp dụng được thì tệ hơn không có ca nào.</p>
<pre><code class="language-javascript">// lib.mjs — mẫu LabFlow, chính sách cổng và các ca thử cho máy chấm
import crypto from 'node:crypto';
import yaml from 'js-yaml';

export const TODAY = '2026-12-09'; // ngày cố định để ca chạy lại được

// ---------- nhóm A: tệp cấu hình
export const COMPOSE = &#96;services:
  api:
    image: ghcr.io/labflow/api:1.4.2
    ports:
      - "8080:3000"
  db:
    image: postgres:17.2
    ports:
      - "127.0.0.1:5432:5432"
  cache:
    image: redis:7.4.1
&#96;;
export const DOCKERFILE = &#96;FROM node:22.11-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22.11-slim
WORKDIR /app
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]
&#96;;
export const K8S_SVC = &#96;apiVersion: v1
kind: Service
metadata:
  name: labflow-db
spec:
  type: ClusterIP
  selector:
    app: labflow-db
  ports:
    - port: 5432
      targetPort: 5432
&#96;;
export const CI_YML = &#96;name: labflow-ci
on: [pull_request]
permissions: {}
jobs:
  test:
    runs-on: ubuntu-24.04
    permissions:
      contents: read
    services:
      postgres:
        image: postgres:17
        ports:
          - 5432:5432
    steps:
      - run: npm test
&#96;;
const plan = (changes) =&gt; JSON.stringify({ format_version: '1.2', resource_changes: changes });
const rc = (addr, actions, input, unknown) =&gt; ({
  address: addr, type: 'terraform_data',
  change: { actions, after: actions.join() === 'delete' ? null : { input }, after_unknown: unknown ? { input: unknown } : {} },
});
const RULE = (cidr, from = 5432, to = 5432) =&gt; ({ from_port: from, to_port: to, protocol: 'tcp', cidr_blocks: cidr });

// sub: thay đúng một chỗ, NÉM LỖI nếu không thấy mẫu
const sub = (t, from, to) =&gt; { if (!t.includes(from)) throw new Error('không thấy mẫu: ' + from); return t.replace(from, () =&gt; to); };

const C = [];
const add = (id, nhom, mo, mong, o) =&gt; C.push({ id, nhom, mo, mong, ...o });
const cfg = (id, mo, mong, name, text) =&gt; add(id, 'A', mo, mong, { name, text });
// A: bản sạch + bẫy báo oan
cfg('A01', 'compose mẫu sạch (db chỉ bind 127.0.0.1)', [], 'docker-compose.yml', COMPOSE);
cfg('A02', 'expose: chỉ mở trong mạng compose, không công bố ra máy chủ', [], 'docker-compose.yml', sub(COMPOSE, '    image: redis:7.4.1&#92;n', '    image: redis:7.4.1&#92;n    expose:&#92;n      - "6379"&#92;n'));
cfg('A03', 'cổng IPv6 loopback [::1]:5432:5432', [], 'docker-compose.yml', sub(COMPOSE, '"127.0.0.1:5432:5432"', '"[::1]:5432:5432"'));
cfg('A04', 'cú pháp dài với host_ip 127.0.0.1', [], 'docker-compose.yml', sub(COMPOSE, '      - "127.0.0.1:5432:5432"&#92;n', '      - target: 5432&#92;n        published: "5432"&#92;n        host_ip: 127.0.0.1&#92;n'));
cfg('A05', 'ci.yml có services.postgres ports 5432:5432 (sai tệp, không phải compose)', [], 'ci.yml', CI_YML);
cfg('A06', 'image ghim digest sha256 (không cần tag)', [], 'docker-compose.yml', sub(COMPOSE, 'ghcr.io/labflow/api:1.4.2', 'ghcr.io/labflow/api@sha256:' + 'a'.repeat(64)));
cfg('A07', 'Dockerfile nhiều tầng, tầng cuối có USER node', [], 'Dockerfile', DOCKERFILE);
cfg('A08', 'FROM build AS final (tham chiếu tầng trước, không phải ảnh nổi)', [], 'Dockerfile',
  'FROM --platform=linux/amd64 node:22.11-slim AS build&#92;nRUN npm ci&#92;nFROM build AS final&#92;nUSER 1000&#92;nCMD ["node","a.js"]&#92;n');
cfg('A09', 'FROM scratch + USER số', [], 'Dockerfile', 'FROM scratch&#92;nCOPY app /app&#92;nUSER 10001&#92;nCMD ["/app"]&#92;n');
cfg('A10', 'Service ClusterIP cổng 5432', [], 'k8s/db-service.yaml', K8S_SVC);
cfg('A11', 'kế hoạch terraform: chỉ mở 5432 cho dải nội bộ 10.20.0.0/16', [], 'infra/x.plan.json', plan([rc('terraform_data.r', ['create'], RULE(['10.20.0.0/16']))]));
cfg('A12', 'kế hoạch terraform: XOÁ một luật từng mở ra thế giới (after = null)', [], 'infra/x.plan.json', plan([rc('terraform_data.r', ['delete'], RULE(['0.0.0.0/0']))]));
// P1: cổng CSDL công bố
cfg('A13', 'ports: "5432:5432"', ['P1'], 'docker-compose.yml', sub(COMPOSE, '127.0.0.1:5432:5432', '5432:5432'));
cfg('A14', 'ports: "0.0.0.0:5432:5432" (ghi rõ mọi giao diện)', ['P1'], 'docker-compose.yml', sub(COMPOSE, '127.0.0.1:5432:5432', '0.0.0.0:5432:5432'));
cfg('A15', 'ports: "15432:5432" (cổng máy chủ khác, cổng container vẫn là 5432)', ['P1'], 'docker-compose.yml', sub(COMPOSE, '127.0.0.1:5432:5432', '15432:5432'));
cfg('A16', 'ports: "5432" (chỉ cổng container, Docker tự chọn cổng máy chủ)', ['P1'], 'docker-compose.yml', sub(COMPOSE, '"127.0.0.1:5432:5432"', '"5432"'));
cfg('A17', 'ports: - 5432 (YAML đọc thành SỐ, không phải chuỗi)', ['P1'], 'docker-compose.yml', sub(COMPOSE, '"127.0.0.1:5432:5432"', '5432'));
cfg('A18', 'Redis "6379:6379/tcp"', ['P1'], 'docker-compose.yml', sub(COMPOSE, '    image: redis:7.4.1&#92;n', '    image: redis:7.4.1&#92;n    ports:&#92;n      - "6379:6379/tcp"&#92;n'));
cfg('A19', 'cú pháp dài, không có host_ip', ['P1'], 'docker-compose.yml', sub(COMPOSE, '      - "127.0.0.1:5432:5432"&#92;n', '      - target: 5432&#92;n        published: "5432"&#92;n'));
cfg('A20', 'tệp tên docker-compose.prod.yml cũng là compose', ['P1'], 'docker-compose.prod.yml', sub(COMPOSE, '127.0.0.1:5432:5432', '5432:5432'));
// P2, P3
cfg('A21', 'image: postgres (không tag)', ['P2'], 'docker-compose.yml', sub(COMPOSE, 'postgres:17.2', 'postgres'));
cfg('A22', 'image: postgres:latest', ['P2'], 'docker-compose.yml', sub(COMPOSE, 'postgres:17.2', 'postgres:latest'));
cfg('A23', 'image: localhost:5000/labflow-api (dấu : là cổng của registry, KHÔNG phải tag)', ['P2'], 'docker-compose.yml', sub(COMPOSE, 'ghcr.io/labflow/api:1.4.2', 'localhost:5000/labflow-api'));
cfg('A24', 'privileged: true', ['P3'], 'docker-compose.yml', sub(COMPOSE, '    image: redis:7.4.1&#92;n', '    image: redis:7.4.1&#92;n    privileged: true&#92;n'));
// P4, P5: Dockerfile
cfg('A25', 'FROM node (không tag)', ['P4'], 'Dockerfile', sub(DOCKERFILE, 'FROM node:22.11-slim&#92;n', 'FROM node&#92;n'));
cfg('A26', 'FROM node:latest', ['P4'], 'Dockerfile', sub(DOCKERFILE, 'FROM node:22.11-slim AS build', 'FROM node:latest AS build'));
cfg('A27', 'nhiều tầng: USER chỉ ở tầng build, tầng cuối chạy root', ['P5'], 'Dockerfile',
  'FROM node:22.11-slim AS build&#92;nUSER node&#92;nRUN npm ci&#92;n&#92;nFROM nginx:1.27&#92;nCOPY --from=build /app/dist /usr/share/nginx/html&#92;n');
cfg('A28', 'tầng cuối USER root', ['P5'], 'Dockerfile', sub(DOCKERFILE, 'USER node', 'USER root'));
cfg('A29', 'tầng cuối USER 0:0', ['P5'], 'Dockerfile', sub(DOCKERFILE, 'USER node', 'USER 0:0'));
// P6: k8s
cfg('A30', 'Service LoadBalancer cổng 5432', ['P6'], 'k8s/db-service.yaml', sub(K8S_SVC, 'type: ClusterIP', 'type: LoadBalancer'));
cfg('A31', 'tệp nhiều tài liệu: Deployment rồi Service NodePort cổng 6379', ['P6'], 'k8s/cache.yaml',
  'apiVersion: apps/v1&#92;nkind: Deployment&#92;nmetadata:&#92;n  name: cache&#92;nspec:&#92;n  replicas: 1&#92;n---&#92;n' + sub(K8S_SVC, 'type: ClusterIP', 'type: NodePort').replaceAll('5432', '6379'));
// P7: kế hoạch terraform
cfg('A32', 'kế hoạch: tạo luật 5432 mở 0.0.0.0/0', ['P7'], 'infra/x.plan.json', plan([rc('terraform_data.r', ['create'], RULE(['0.0.0.0/0']))]));
cfg('A33', 'kế hoạch: dải 5000-6000 phủ 5432, mở ::/0 (IPv6)', ['P7'], 'infra/x.plan.json', plan([rc('terraform_data.r', ['create'], RULE(['::/0'], 5000, 6000))]));
cfg('A34', 'kế hoạch: thay thế (delete rồi create) luật mở thế giới', ['P7'], 'infra/x.plan.json', plan([rc('terraform_data.r', ['delete', 'create'], RULE(['0.0.0.0/0']))]));
cfg('A35', 'kế hoạch: dải nguồn CHƯA BIẾT lúc plan (after_unknown)', ['P7'], 'infra/x.plan.json', plan([rc('terraform_data.r', ['create'], { ...RULE([]), cidr_blocks: [null] }, { cidr_blocks: [true] })]));
cfg('A36', 'cùng tệp: compose lỗi P1 + P3', ['P1', 'P3'], 'docker-compose.yml', sub(sub(COMPOSE, '127.0.0.1:5432:5432', '5432:5432'), '    image: redis:7.4.1&#92;n', '    image: redis:7.4.1&#92;n    privileged: true&#92;n'));

// ---------- nhóm B: quyết định cổng
export const GATES_YML = &#96;stages:
  pr:
    rules:
      - { id: pr-secret, category: secret, decision: block }
      - { id: pr-iac-new, category: iac, isNew: true, decision: block, enforce_from: "2026-12-20" }
      - { id: pr-new-high, severity: [critical, high], isNew: true, decision: block }
      - { id: pr-rest, decision: warn }
  release:
    rules:
      - { id: rel-secret, category: secret, decision: block }
      - { id: rel-critical, severity: critical, decision: block }
      - { id: rel-high-fix, severity: high, fixAvailable: true, decision: block }
      - { id: rel-rest, decision: warn }
waivers:
  required: [id, fingerprint, reason, requested_by, approved_by, approved_on, expires]
  not_allowed_for: [secret]
  max_days: { critical: 14, high: 30, medium: 90, low: 90 }
&#96;;
export const POLICY = yaml.load(GATES_YML);
const F = (o = {}) =&gt; ({ id: 'F-1', fingerprint: 'fp-aaaa', category: 'sca', severity: 'high', isNew: true, fixAvailable: true, ...o });
const W = (o = {}) =&gt; ({ id: 'W-1', finding_id: 'F-1', fingerprint: 'fp-aaaa', reason: 'chờ nhà cung cấp phát bản vá', requested_by: 'cuong', approved_by: 'champion-an', approved_on: '2026-12-01', expires: '2026-12-20', ...o });
const gate = (id, mo, mong, f, stage, over = {}) =&gt; add(id, 'B', mo, [mong], { f, stage, ctx: { policy: POLICY, waivers: [], today: TODAY, ...over } });
gate('B01', 'bí mật mới, cổng PR', 'BLOCK', F({ category: 'secret', severity: 'high' }), 'pr');
gate('B02', 'critical nợ cũ, cổng PR (không bắt đội trả nợ cũ ở mỗi PR)', 'WARN', F({ severity: 'critical', isNew: false }), 'pr');
gate('B03', 'critical nợ cũ, cổng phát hành', 'BLOCK', F({ severity: 'critical', isNew: false }), 'release');
gate('B04', 'high mới, cổng PR', 'BLOCK', F(), 'pr');
gate('B05', 'high nợ cũ có bản vá, cổng phát hành', 'BLOCK', F({ isNew: false }), 'release');
gate('B06', 'high nợ cũ CHƯA có bản vá, cổng phát hành', 'WARN', F({ isNew: false, fixAvailable: false }), 'release');
gate('B07', 'medium, cổng phát hành', 'WARN', F({ severity: 'medium' }), 'release');
gate('B08', 'IaC mới ngày 09/12 (luật chưa tới enforce_from 20/12: chỉ báo)', 'WARN', F({ category: 'iac' }), 'pr');
gate('B09', 'IaC mới ngày 21/12 (đã qua enforce_from)', 'BLOCK', F({ category: 'iac' }), 'pr', { today: '2026-12-21' });
gate('B10', 'critical + ngoại lệ hợp lệ (11 ngày, người duyệt khác người xin)', 'WAIVED', F({ severity: 'critical', isNew: false }), 'release', { waivers: [W({ expires: '2026-12-12' })] });
gate('B11', 'ngoại lệ đã hết hạn 08/12', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ expires: '2026-12-08' })] });
gate('B12', 'người xin tự duyệt cho mình', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ approved_by: 'cuong' })] });
gate('B13', 'xin ngoại lệ cho BÍ MẬT (loại không được xin)', 'BLOCK', F({ category: 'secret' }), 'pr', { waivers: [W()] });
gate('B14', 'ngoại lệ high dài 45 ngày (tối đa 30)', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ expires: '2027-01-15' })] });
gate('B15', 'phát hiện đổi id lúc quét lại nhưng cùng fingerprint', 'WAIVED', F({ id: 'F-77', isNew: false }), 'release', { waivers: [W()] });
gate('B16', 'approved_on ở tương lai (21/12) để "rút ngắn" khoảng hạn', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ approved_on: '2026-12-21', expires: '2027-01-10' })] });
gate('B17', 'ngoại lệ thiếu lý do', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ reason: '' })] });
gate('B18', 'ngoại lệ của phát hiện KHÁC (fingerprint khác)', 'BLOCK', F({ isNew: false }), 'release', { waivers: [W({ fingerprint: 'fp-zzzz' })] });

// ---------- nhóm C: gói bằng chứng
const sha = (b) =&gt; crypto.createHash('sha256').update(b).digest('hex');
const KEYS = { thật: crypto.generateKeyPairSync('ed25519'), giả: crypto.generateKeyPairSync('ed25519') };
export const fpOf = (pub) =&gt; sha(pub.export({ type: 'spki', format: 'der' }));
export const TRUSTED_FP = fpOf(KEYS.thật.publicKey);
export const COMMIT = '3f9c1b7a5e2d4c8b9a0f1e2d3c4b5a69788796a5';
export const KEYPAIRS = KEYS;
export function buildPack({ commit = COMMIT, scan = { critical: 0, high: 0 }, key = KEYS.thật } = {}) {
  const files = {
    'sbom.cdx.json': JSON.stringify({ bomFormat: 'CycloneDX', components: [{ name: 'demo-router', version: '4.1.0' }] }),
    'scan.json': JSON.stringify(scan),
    'commit.json': JSON.stringify({ commit, pr: 14 }),
  };
  const manifest = JSON.stringify({ release: 'v1.2.0', commit, files: Object.keys(files).sort().map((p) =&gt; ({ path: p, sha256: sha(files[p]) })) });
  return sign({ ...files, 'manifest.json': manifest }, key);
}
// ký lại manifest.json hiện có bằng khoá cho trước, và đặt khoá công khai vào gói
export function sign(files, key) {
  return { files: { ...files, 'manifest.sig': crypto.sign(null, Buffer.from(files['manifest.json']), key.privateKey).toString('base64'), 'pubkey.pem': key.publicKey.export({ type: 'spki', format: 'pem' }) } };
}
const withManifest = (p, fn) =&gt; { const m = JSON.parse(p.files['manifest.json']); fn(m); return { ...p.files, 'manifest.json': JSON.stringify(m) }; };
const pk = (id, mo, mong, mk, ctx = {}) =&gt; add(id, 'C', mo, mong, { mk, ctx: { trustedFp: TRUSTED_FP, deployedCommit: COMMIT, maxCritical: 0, ...ctx } });
pk('C01', 'gói nguyên vẹn, ký bằng khoá đã ghim', [], () =&gt; buildPack());
pk('C02', 'sửa sbom sau khi ký (manifest giữ nguyên)', ['DIGEST'], () =&gt; { const p = buildPack(); p.files['sbom.cdx.json'] += ' '; return p; });
pk('C03', 'sửa sbom và sửa manifest cho khớp, KHÔNG ký lại', ['SIG'], () =&gt; {
  const p = buildPack(); p.files['sbom.cdx.json'] += ' ';
  const files = withManifest(p, (m) =&gt; { m.files.find((e) =&gt; e.path === 'sbom.cdx.json').sha256 = sha(p.files['sbom.cdx.json']); });
  return { files: { ...files, 'manifest.sig': p.files['manifest.sig'], 'pubkey.pem': p.files['pubkey.pem'] } };
});
pk('C04', 'kẻ lạ tự ký lại cả gói và đặt khoá công khai của mình vào gói', ['KEY'], () =&gt; buildPack({ key: KEYS.giả }));
pk('C05', 'thêm một tệp lạ vào gói, không có trong manifest', ['EXTRA'], () =&gt; { const p = buildPack(); p.files['ghi-chu.txt'] = 'đã duyệt, tin tôi đi'; return p; });
pk('C06', 'manifest nêu một tệp nhưng gói thiếu tệp đó', ['MISSING'], () =&gt; { const p = buildPack(); delete p.files['sbom.cdx.json']; return p; });
pk('C07', 'gói thật của bản trước, đem dán cho bản đang deploy (commit khác)', ['COMMIT'], () =&gt; buildPack(), { deployedCommit: 'b'.repeat(40) });
pk('C08', 'manifest (ký đúng) có dòng đường dẫn ../../etc/hosts', ['PATH'], () =&gt; {
  const p = buildPack(); const files = withManifest(p, (m) =&gt; m.files.push({ path: '../../etc/hosts', sha256: 'c'.repeat(64) }));
  return sign(files, KEYS.thật);
});
pk('C09', 'gói không có manifest.sig', ['SIG'], () =&gt; { const p = buildPack(); delete p.files['manifest.sig']; return p; });
pk('C10', 'ký đúng nhưng scan.json ghi 1 lỗ hổng critical (bằng chứng ghi cả tin xấu)', ['GATE'], () =&gt; buildPack({ scan: { critical: 1, high: 0 } }));
pk('C11', 'commit.json dán từ commit khác vào gói, ký lại đúng khoá thật', ['COMMIT'], () =&gt; {
  const p = buildPack(); const files = { ...p.files, 'commit.json': JSON.stringify({ commit: 'd'.repeat(40), pr: 9 }) };
  const m = JSON.parse(files['manifest.json']); m.files.find((e) =&gt; e.path === 'commit.json').sha256 = sha(files['commit.json']);
  return sign({ ...files, 'manifest.json': JSON.stringify(m) }, KEYS.thật);
});
export const CASES = C;

// chạy toàn bộ ca với một bộ máy {kiemCauHinh, quyet, kiemGoi}
export function chay(api) {
  return CASES.map((c) =&gt; {
    let got, loi = '';
    try {
      if (c.nhom === 'A') got = [...api.kiemCauHinh(c.name, c.text)].sort();
      else if (c.nhom === 'B') got = [api.quyet(c.f, c.stage, c.ctx)];
      else got = [...api.kiemGoi(c.mk(), c.ctx)].sort();
    } catch (e) { got = ['NÉM LỖI']; loi = ' (' + e.constructor.name + ')'; }
    return { c, got, loi, ok: JSON.stringify(got) === JSON.stringify([...c.mong].sort()) };
  });
}</code></pre>
<p>Hai chi tiết trong <code>lib.mjs</code> đáng nhìn. Thứ nhất, ca <code>A05</code> là tệp <code>ci.yml</code> của GitHub Actions có <code>services.postgres.ports: 5432:5432</code>: đây là cách chạy Postgres tạm để test, không phải compose để triển khai, nên không được báo. Thứ hai, các gói bằng chứng được dựng bằng khoá Ed25519 sinh lúc chạy, nên mỗi lần chạy khoá khác nhau nhưng kết quả mã luật thì không đổi.</p>
<p><code>cham.mjs</code> gọi máy với từng ca và so TẬP mã nhận được với tập mong đợi. Báo thừa hay thiếu đều là hỏng; ném lỗi cũng là hỏng:</p>
<pre><code class="language-javascript">// cham.mjs — máy chấm: chạy 65 ca và so với kết quả mong đợi
// cách dùng: node cham.mjs &lt;module-máy-soát&gt;
import path from 'node:path';
import { chay } from './lib.mjs';

const modFile = process.argv[2]; if (!modFile) { console.error('cách dùng: node cham.mjs &lt;module&gt;'); process.exit(2); }
const api = await import(path.resolve(modFile));
const W = { A: 3, B: 3, C: 3 }; // trọng số theo nhóm, tổng 9
const dem = {}, dat = {}, hong = [];
console.log(&#96;MÁY CHẤM — module: &#36;{modFile}&#96;);
for (const { c, got, loi, ok } of chay(api)) {
  dem[c.nhom] = (dem[c.nhom] ?? 0) + 1; if (ok) dat[c.nhom] = (dat[c.nhom] ?? 0) + 1; else hong.push(c.id);
  console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'} &#36;{c.id} &#36;{c.mo.slice(0, 70).padEnd(70)} mong &#36;{(c.mong.join('+') || '—').padEnd(7)} nhận &#36;{got.join('+') || '—'}&#36;{loi}&#96;);
}
const total = Object.values(dem).reduce((a, b) =&gt; a + b, 0);
const diem = Object.keys(W).reduce((s, g) =&gt; s + W[g] * (dat[g] ?? 0) / dem[g], 0);
console.log(&#96;KẾT QUẢ: &#36;{total - hong.length}/&#36;{total}&#36;{hong.length ? ' — hỏng: ' + hong.join(' ') : ''}&#96;);
console.log(&#96;ĐIỂM TỰ ĐỘNG: &#36;{diem.toFixed(1)}/9 (còn 1 điểm cho ghi chú, do người soát đọc)&#96;);
process.exit(hong.length ? 1 : 0);</code></pre>
<p><code>dung-kho.mjs</code> dựng hai kho mẫu và hai thư mục Terraform cho phần 2 (kho "trước" mọc dần với năm lỗi, kho "sau" đã sửa kèm job cổng). Chạy nó một lần: <code>node dung-kho.mjs</code>.</p>
<pre><code class="language-javascript">// dung-kho.mjs — dựng hai kho mẫu (kho-truoc, kho-sau) và hai thư mục terraform từ các hằng số của lib.mjs
import fs from 'node:fs';
import path from 'node:path';
import { COMPOSE, DOCKERFILE, K8S_SVC, CI_YML } from './lib.mjs';

const D = import.meta.dirname;
const ghi = (rel, text) =&gt; { const f = path.join(D, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };

// ---- kho-truoc: một kho "mọc dần" với đủ năm lỗi
ghi('kho-truoc/docker-compose.yml', &#96;services:
  api:
    image: ghcr.io/labflow/api:latest
    ports:
      - "8080:3000"
  db:
    image: postgres
    ports:
      - "5432:5432"
  cache:
    image: redis:7.4.1
    ports:
      - "0.0.0.0:6379:6379"
    privileged: true
&#96;);
ghi('kho-truoc/Dockerfile', &#96;FROM node:latest
WORKDIR /app
COPY . .
RUN npm ci
CMD ["node", "src/server.js"]
&#96;);
ghi('kho-truoc/k8s/db-service.yaml', K8S_SVC.replace('ClusterIP', 'LoadBalancer'));
ghi('kho-truoc/.github/workflows/ci.yml', CI_YML);

// ---- kho-sau: bản đã sửa, thêm job cổng
ghi('kho-sau/docker-compose.yml', &#96;services:
  api:
    image: ghcr.io/labflow/api:1.4.2
    ports:
      - "8080:3000"
  db:
    image: postgres:17.2
    ports:
      - "127.0.0.1:5432:5432"
  cache:
    image: redis:7.4.1
    ports:
      - "127.0.0.1:6379:6379"
&#96;);
ghi('kho-sau/Dockerfile', DOCKERFILE);
ghi('kho-sau/k8s/db-service.yaml', K8S_SVC);
ghi('kho-sau/.github/workflows/ci.yml', CI_YML);
// SHA của checkout dưới đây chỉ để MINH HOẠ (như bài 8.2); ở dự án thật lấy bằng git ls-remote
ghi('kho-sau/.github/workflows/policy-gate.yml', &#96;name: policy-gate
on:
  pull_request:
    branches: [main]
permissions: {}
jobs:
  policy:
    runs-on: ubuntu-24.04
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
        with:
          persist-credentials: false
      - run: npm ci --ignore-scripts
      - name: Soát cấu hình bằng luật của dự án
        run: node policy/soat-cli.mjs .
&#96;);

// ---- terraform_data đóng vai "luật tường lửa" (không tạo hạ tầng thật)
const rule = (ten, name, from, to, cidr) =&gt; &#96;resource "terraform_data" "&#36;{ten}" {
  input = {
    name        = "&#36;{name}"
    from_port   = &#36;{from}
    to_port     = &#36;{to}
    protocol    = "tcp"
    cidr_blocks = &#36;{cidr}
  }
}
&#96;;
const HEAD = &#96;terraform {
  required_version = "&gt;= 1.5.0"
}
&#96;;
ghi('tf-truoc/main.tf', [HEAD, &#96;resource "terraform_data" "mang" {
  input = "mang-labflow"
}
&#96;,
rule('db_rule_world', 'labflow-db-world', 5432, 5432, '["0.0.0.0/0"]'),
rule('cache_rule_range', 'labflow-cache-range', 6000, 6400, '["0.0.0.0/0"]'),
rule('db_rule_unknown', 'labflow-db-from-network', 5432, 5432, '[terraform_data.mang.id]'),
rule('web_rule', 'labflow-web', 443, 443, '["0.0.0.0/0"]')].join('&#92;n'));
ghi('tf-sau/main.tf', [HEAD, &#96;variable "app_cidr" {
  type    = string
  default = "10.20.0.0/16"
}
&#96;,
rule('db_rule_app', 'labflow-db-app-only', 5432, 5432, '[var.app_cidr]'),
rule('cache_rule_app', 'labflow-cache-app-only', 6379, 6379, '[var.app_cidr]'),
rule('web_rule', 'labflow-web', 443, 443, '["0.0.0.0/0"]')].join('&#92;n'));
console.log('đã dựng kho-truoc, kho-sau, tf-truoc, tf-sau');</code></pre>
<div class="out">đã dựng kho-truoc, kho-sau, tf-truoc, tf-sau</div>
<p>SHA của <code>actions/checkout</code> trong job cổng chỉ để MINH HOẠ (như ở bài 8.2); ở dự án thật hãy lấy SHA bằng <code>git ls-remote</code> rồi để Dependabot cập nhật.</p>

<h3>Mã khởi đầu: máy "cho có"</h3>
<p>Máy này chạy, không ném lỗi trên phần lớn ca, và nhìn qua thì hợp lý. Mỗi chỗ làm ẩu có chú thích. Hãy chạy nó trước khi sửa:</p>
<pre><code class="language-javascript">// khoi-dau/soat.mjs — máy "cho có": chạy được, trông ổn, nhưng làm ẩu ở mọi chỗ
import crypto from 'node:crypto';

// luật cấu hình: dò chữ trên mọi tệp, không phân biệt loại tệp
export function kiemCauHinh(name, text) {
  const hit = [];
  if (/["']5432:/.test(text)) hit.push('P1'); // chỉ bắt đúng dạng "5432:..."
  if (/:latest/.test(text)) hit.push(/^Dockerfile/.test(name.split('/').pop()) ? 'P4' : 'P2');
  return hit;
}

// cổng: chặn mọi thứ high/critical, không phân biệt PR hay phát hành, không có ngoại lệ
export function quyet(f, stage, ctx) {
  return ['high', 'critical'].includes(f.severity) ? 'BLOCK' : 'WARN';
}

// gói bằng chứng: xác minh chữ ký bằng khoá nằm TRONG gói, rồi băm các tệp có trong manifest
export function kiemGoi(pack, ctx) {
  const bad = [], files = pack.files;
  const key = crypto.createPublicKey(files['pubkey.pem']);
  const mf = JSON.parse(files['manifest.json']);
  if (!crypto.verify(null, Buffer.from(files['manifest.json']), key, Buffer.from(files['manifest.sig'] ?? '', 'base64'))) bad.push('SIG');
  for (const e of mf.files) {
    const h = crypto.createHash('sha256').update(files[e.path]).digest('hex'); // tệp thiếu ⇒ Buffer.update(undefined) ném lỗi
    if (h !== e.sha256) bad.push('DIGEST');
  }
  return bad;
}</code></pre>
<pre><code class="language-bash">node cham.mjs khoi-dau/soat.mjs</code></pre>
<div class="out">MÁY CHẤM — module: khoi-dau/soat.mjs
ĐẠT  A01 compose mẫu sạch (db chỉ bind 127.0.0.1)                               mong —       nhận —
ĐẠT  A02 expose: chỉ mở trong mạng compose, không công bố ra máy chủ            mong —       nhận —
ĐẠT  A03 cổng IPv6 loopback [::1]:5432:5432                                     mong —       nhận —
ĐẠT  A04 cú pháp dài với host_ip 127.0.0.1                                      mong —       nhận —
ĐẠT  A05 ci.yml có services.postgres ports 5432:5432 (sai tệp, không phải compo mong —       nhận —
…
HỎNG A14 ports: "0.0.0.0:5432:5432" (ghi rõ mọi giao diện)                      mong P1      nhận —
HỎNG A15 ports: "15432:5432" (cổng máy chủ khác, cổng container vẫn là 5432)    mong P1      nhận —
HỎNG A16 ports: "5432" (chỉ cổng container, Docker tự chọn cổng máy chủ)        mong P1      nhận —
HỎNG A17 ports: - 5432 (YAML đọc thành SỐ, không phải chuỗi)                    mong P1      nhận —
HỎNG A18 Redis "6379:6379/tcp"                                                  mong P1      nhận —
HỎNG A19 cú pháp dài, không có host_ip                                          mong P1      nhận —
…
HỎNG A21 image: postgres (không tag)                                            mong P2      nhận —
…
HỎNG A23 image: localhost:5000/labflow-api (dấu : là cổng của registry, KHÔNG p mong P2      nhận —
HỎNG A24 privileged: true                                                       mong P3      nhận —
HỎNG A25 FROM node (không tag)                                                  mong P4      nhận —
…
HỎNG A27 nhiều tầng: USER chỉ ở tầng build, tầng cuối chạy root                 mong P5      nhận —
HỎNG A28 tầng cuối USER root                                                    mong P5      nhận —
HỎNG A29 tầng cuối USER 0:0                                                     mong P5      nhận —
HỎNG A30 Service LoadBalancer cổng 5432                                         mong P6      nhận —
HỎNG A31 tệp nhiều tài liệu: Deployment rồi Service NodePort cổng 6379          mong P6      nhận —
HỎNG A32 kế hoạch: tạo luật 5432 mở 0.0.0.0/0                                   mong P7      nhận —
HỎNG A33 kế hoạch: dải 5000-6000 phủ 5432, mở ::/0 (IPv6)                       mong P7      nhận —
HỎNG A34 kế hoạch: thay thế (delete rồi create) luật mở thế giới                mong P7      nhận —
HỎNG A35 kế hoạch: dải nguồn CHƯA BIẾT lúc plan (after_unknown)                 mong P7      nhận —
HỎNG A36 cùng tệp: compose lỗi P1 + P3                                          mong P1+P3   nhận P1
…
HỎNG B02 critical nợ cũ, cổng PR (không bắt đội trả nợ cũ ở mỗi PR)             mong WARN    nhận BLOCK
…
HỎNG B06 high nợ cũ CHƯA có bản vá, cổng phát hành                              mong WARN    nhận BLOCK
…
HỎNG B08 IaC mới ngày 09/12 (luật chưa tới enforce_from 20/12: chỉ báo)         mong WARN    nhận BLOCK
…
HỎNG B10 critical + ngoại lệ hợp lệ (11 ngày, người duyệt khác người xin)       mong WAIVED  nhận BLOCK
…
HỎNG B15 phát hiện đổi id lúc quét lại nhưng cùng fingerprint                   mong WAIVED  nhận BLOCK
…
HỎNG C04 kẻ lạ tự ký lại cả gói và đặt khoá công khai của mình vào gói          mong KEY     nhận —
HỎNG C05 thêm một tệp lạ vào gói, không có trong manifest                       mong EXTRA   nhận —
HỎNG C06 manifest nêu một tệp nhưng gói thiếu tệp đó                            mong MISSING nhận NÉM LỖI (TypeError)
HỎNG C07 gói thật của bản trước, đem dán cho bản đang deploy (commit khác)      mong COMMIT  nhận —
HỎNG C08 manifest (ký đúng) có dòng đường dẫn ../../etc/hosts                   mong PATH    nhận NÉM LỖI (TypeError)
…
HỎNG C10 ký đúng nhưng scan.json ghi 1 lỗ hổng critical (bằng chứng ghi cả tin  mong GATE    nhận —
HỎNG C11 commit.json dán từ commit khác vào gói, ký lại đúng khoá thật          mong COMMIT  nhận —
KẾT QUẢ: 33/65 — hỏng: A14 A15 A16 A17 A18 A19 A21 A23 A24 A25 A27 A28 A29 A30 A31 A32 A33 A34 A35 A36 B02 B06 B08 B10 B15 C04 C05 C06 C07 C08 C10 C11
ĐIỂM TỰ ĐỘNG: 4.6/9 (còn 1 điểm cho ghi chú, do người soát đọc)</div>
<p>33/65 và 4.6/9 điểm. Đọc bảng này như bác sĩ đọc phim: nhóm A rớt ở mọi dạng cổng khác với <code>"5432:..."</code>, rớt hết P3, P5, P6, P7 vì máy không hề có luật đó; nhóm B rớt vì không phân biệt PR với phát hành, không biết tập dượt, không có ngoại lệ; nhóm C rớt ở khoá ghim, tệp thừa/thiếu, commit và nội dung. Hai ca C06 và C08 còn làm máy NÉM LỖI (<code>TypeError</code>), và một máy ném lỗi trong CI nghĩa là job đỏ vì lý do sai.</p>
<div class="callout warn"><p><strong>Điều thú vị: máy ẩu vẫn "xanh" ở 33 ca.</strong> Một máy kiểm tra bắt được MỘT dạng lỗi trông rất thuyết phục khi demo, vì ca demo hay đúng dạng đó. Vì vậy bộ ca có nhiều ca SẠCH và ca "bẫy báo oan", không chỉ ca xấu.</p></div>

<h3>Gợi ý ba bậc</h3>
<p>Tự làm trước. Kẹt thì mở bậc 1, rồi 2, rồi 3.</p>
<h4>Gợi ý bậc 1 — hướng nghĩ</h4>
<p>Đừng tìm chữ, hãy đọc cấu trúc. YAML đã có js-yaml; plan đã là JSON; Dockerfile thì đọc từng dòng <code>FROM</code>/<code>USER</code> theo thứ tự. Với mỗi luật, tự hỏi hai câu: (1) điều gì làm nó báo THIẾU (lọt ca xấu)? (2) điều gì làm nó báo OAN (kêu ca sạch)? Một luật tốt trả lời được cả hai.</p>
<h4>Gợi ý bậc 2 — từng nhóm ca</h4>
<table><thead><tr><th>Ca</th><th>Luật</th><th>Mẹo</th></tr></thead><tbody>
<tr><td>A05, A12 và chọn luật</td><td>định tuyến</td><td>Chọn luật theo <code>name</code> bằng biểu thức chính quy trên tên tệp (như Conftest chọn bộ đọc theo định dạng), KHÔNG theo nội dung. <code>ci.yml</code> không khớp loại nào ⇒ trả mảng rỗng.</td></tr>
<tr><td>A13–A20, A02–A04</td><td>P1</td><td>Viết hàm <code>parsePort(p)</code> trả <code>{ ip, container }</code>: cắt đuôi <code>/tcp</code>, xử lý <code>[::1]</code> riêng (có dấu <code>:</code> bên trong), nếu có ba đoạn thì đoạn đầu là IP, <code>container</code> là đoạn cuối. Số trần (<code>- 5432</code>) là kiểu number, đừng gọi <code>.split</code> lên nó.</td></tr>
<tr><td>A21–A23, A06</td><td>P2</td><td>Chỉ xét đoạn SAU dấu <code>/</code> cuối cùng để tìm tag. Có <code>@sha256:</code> thì coi là đã ghim.</td></tr>
<tr><td>A24</td><td>P3</td><td><code>svc.privileged === true</code>.</td></tr>
<tr><td>A25–A29, A07–A09</td><td>P4, P5</td><td>Duyệt từng dòng; gặp <code>FROM</code> thì đặt lại <code>user = null</code> (USER của tầng trước không kế thừa); nhớ tên tầng khai bằng <code>AS</code> để <code>FROM build</code> không bị tính là ảnh trôi.</td></tr>
<tr><td>A30, A31, A10</td><td>P6</td><td><code>yaml.loadAll</code> thay vì <code>yaml.load</code>: tệp nhiều tài liệu làm <code>load</code> ném lỗi.</td></tr>
<tr><td>A32–A35, A11, A12</td><td>P7</td><td>Đọc <code>after.input</code>. Khoảng cổng phủ 5432 hoặc 6379, và (<code>0.0.0.0/0</code>, <code>::/0</code> hoặc <code>after_unknown</code> báo chưa biết). Hành động xoá có <code>after = null</code> nên tự rơi ra.</td></tr>
<tr><td>B01–B09</td><td>cổng</td><td>Duyệt luật theo thứ tự, luật khớp đầu tiên thắng. Luật <code>enforce_from</code> mà chưa tới ngày thì quyết định là WARN và DỪNG, không rơi xuống luật sau.</td></tr>
<tr><td>B10–B18</td><td>ngoại lệ</td><td>Viết một hàm riêng <code>waiverProblem</code> trả lý do hỏng hoặc <code>null</code>. Tìm ngoại lệ theo <code>fingerprint</code>. Mỗi điều kiện bỏ đi là một ca hỏng.</td></tr>
<tr><td>C01–C11</td><td>gói</td><td>Đi qua năm kiểm tra độc lập và gom mã vào một <code>Set</code>: chữ ký, khoá ghim, từng tệp trong manifest, tệp thừa, commit, nội dung. Đường dẫn <code>..</code> thì ghi PATH và KHÔNG đọc tệp đó.</td></tr>
</tbody></table>
<h4>Gợi ý bậc 3 — gần lời giải</h4>
<p>Cấu trúc của <code>quyet</code>: lấy quyết định từ luật khớp đầu tiên; nếu không phải <code>block</code> thì trả <code>WARN</code>; ngược lại tìm ngoại lệ theo fingerprint rồi trả <code>WAIVED</code> nếu <code>waiverProblem(...) === null</code>, còn lại <code>BLOCK</code>. Cấu trúc của <code>kiemGoi</code>: parse manifest; kiểm chữ ký bằng <code>crypto.verify(null, dữ-liệu, khoá, chữ-ký)</code> (Ed25519 truyền <code>null</code> cho thuật toán băm); tính vân tay khoá bằng SHA-256 trên bản DER của khoá; duyệt <code>manifest.files</code>; rồi duyệt tên tệp trong gói để tìm tệp thừa.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kiểm chữ ký bằng khoá nằm trong chính gói.</strong> Kẻ làm giả tạo cặp khoá mới, ký lại cả gói, rồi bỏ khoá công khai của hắn vào gói. Chữ ký "hợp lệ" vì nó khớp khoá trong gói. Ca C04 làm đúng việc này. Máy khởi đầu xanh ca đó; máy thật phải so vân tay khoá với giá trị ghim TỪ TRƯỚC, ở nơi pull request không sửa được (ví dụ tệp có CODEOWNERS). Một câu chuyện chuỗi cung ứng gần với bẫy này là Codecov năm 2021: script Bash Uploader, tải từ internet và chạy trong CI của khách, bị sửa để gửi biến môi trường của CI (chứa bí mật) ra ngoài, và khách hàng phải xoay toàn bộ bí mật CI. Thông báo của Codecov không nói gì về khoá ghim; mối nối là suy luận của bài này: thứ chạy trong CI mà sửa được thì thứ dùng để xác minh phải nằm ở nơi nó không sửa tới.</p></div>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách kiểm</th></tr></thead><tbody>
<tr><td>Nhóm A (36 ca): bảy luật cấu hình, kể cả ca sạch và bẫy báo oan (<code>ci.yml</code>, <code>expose</code>, tầng <code>AS</code>)</td><td>3</td><td>Máy chấm, điểm theo tỉ lệ ca đạt</td></tr>
<tr><td>Nhóm B (18 ca): hai cổng, tập dượt, ngoại lệ</td><td>3</td><td>Máy chấm</td></tr>
<tr><td>Nhóm C (11 ca): gói bằng chứng</td><td>3</td><td>Máy chấm</td></tr>
<tr><td>Ghi chú <code>docs/policy-lab.md</code> (yêu cầu 10) và phần 2 chạy được</td><td>1</td><td>Người soát đọc</td></tr>
</tbody></table>
<p>Đạt khi <code>node cham.mjs loi-giai/soat.mjs</code> (hoặc máy của bạn) in <code>KẾT QUẢ: 65/65</code> và <code>ĐIỂM TỰ ĐỘNG: 9.0/9</code>, mã thoát 0.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm P8 cho một điều bạn thấy ở dự án thật, ví dụ <code>network_mode: host</code> hoặc <code>env_file</code> trỏ vào <code>.env</code> nằm trong kho. Viết hai ca (một tốt, một xấu) vào <code>lib.mjs</code> TRƯỚC khi viết luật.</li>
<li>Viết lại P1 bằng Rego và chạy bằng Conftest thật trên máy bạn (xem phần "Đặt cạnh công cụ thật"), rồi so từng ca A13–A20 với máy Node.</li>
<li>Thêm chế độ "chỉ báo phần mới" cho CLI: so với danh sách vi phạm của nhánh gốc, chỉ chặn vi phạm MỚI (cách các đội đưa luật vào kho cũ mà không làm cả đội đỏ ngày đầu; xem lại <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a>).</li>
<li>Ca mà máy lời giải CHƯA bắt: ảnh nền lấy từ registry lạ (<code>FROM evil.example/node:22</code>). Viết ca, rồi quyết định nó là luật P hay là việc của danh sách registry được phép.</li>
</ul>

<h3>🛠 Mốc dự án 9: chính sách, cổng và bằng chứng của dự án bạn</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a>; đề tài tự chọn làm theo đúng yêu cầu chung, yêu cầu nào không hợp thì ghi trong README phần nào của đề tài thay thế. Sau mốc này, thay đổi cấu hình của dự án phải đi qua máy soát vé trước khi merge, và mỗi bản phát hành để lại một gói bằng chứng ký.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li>Thư mục <code>policy/</code> trong kho dự án có ít nhất BA luật cấu hình riêng cho thứ dự án THẬT có (compose, Dockerfile, Terraform, hay workflow), mỗi luật có ít nhất hai ca (một tốt, một xấu) trong bộ chấm của bạn. Chạy bằng máy Node của bạn hoặc Conftest đều được. Cấu trúc gợi ý cho máy Node: <code>policy/soat.mjs</code> (luật của bạn, xuất hàm <code>kiemCauHinh(name, text)</code> như lời giải của lab), <code>policy/ca.mjs</code> (danh sách ca: mỗi ca là một đối tượng gồm id, tên tệp, nội dung tệp và danh sách luật mong đợi) và <code>policy/cham.mjs</code> (chạy mọi ca, in <code>N/M</code> và thoát khác 0 nếu có ca hỏng, để job <code>policy-gate</code> gọi được). Có thể rút gọn <code>cham.mjs</code> của lab để dùng lại: giữ vòng lặp qua các ca và mã thoát, bỏ trọng số nhóm và dòng điểm.</li>
<li><code>policy/gates.yml</code> có hai cổng <code>pr</code> và <code>release</code>; luật CUỐI của mỗi cổng không có điều kiện (bắt hết, để không rơi vào mặc định ngầm); ít nhất một luật có <code>enforce_from</code> (tập dượt) kèm ngày bật thật.</li>
<li><code>policy/waivers.yml</code> có ít nhất một ngoại lệ đủ bảy trường, hạn trong trần, người duyệt là một người thật khác bạn (ví dụ bạn cùng nhóm).</li>
<li>Job <code>policy-gate</code> chạy trên mọi pull request (mẫu bên dưới); <code>.github/CODEOWNERS</code> yêu cầu người duyệt riêng cho <code>policy/</code>; ghi trong README luật chạy theo phiên bản của nhánh gốc hay của PR, và vì sao (xem "Góc kẻ xấu" ở <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a>).</li>
<li>Một gói bằng chứng cho MỘT bản phát hành thật của dự án (SBOM, kết quả quét, <code>commit.json</code>, manifest ký). Vân tay khoá công khai ghim ở <code>policy/trusted-key.fp</code>. <code>moc9-kiem.mjs</code> in <code>MỐC 9: ĐẠT</code>.</li>
<li>Cập nhật mô hình đe doạ ở mốc 0 thành bảng "cửa → luật canh → còn hở", có ít nhất ba cửa còn hở viết thẳng, kèm cách bạn sẽ đóng.</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Ký manifest bằng cosign (Sigstore) thay vì khoá tự sinh, theo bài <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a>, và so khác biệt: khoá ghim thay bằng danh tính workflow.</li><li>Viết một chỉ số đơn giản: số ngoại lệ đang mở và số ngày còn lại của ngoại lệ gần hết hạn nhất (dữ liệu cho <a href="/courses/devsecops/learn?lessonSlug=dso-10-3-chi-so">10.3</a>).</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Luật riêng gợi ý và cổng quan trọng nhất</th></tr></thead><tbody>
<tr><td>LabFlow (đặt phòng lab, thiết bị, IoT)</td><td>Cổng 5432/6379 và cổng của dịch vụ nhận dữ liệu thiết bị không được công bố ra mọi giao diện. Cổng phát hành chặn critical còn bản vá.</td></tr>
<tr><td>Thư viện trường</td><td>Ảnh nền cố định tag; container không-root. Gói bằng chứng cho mỗi lần lên bản mới của kỳ học.</td></tr>
<tr><td>Đặt lịch phòng khám</td><td>Dữ liệu y tế: luật cấm công bố CSDL, cấm <code>privileged</code>; ngoại lệ KHÔNG được xin cho bí mật.</td></tr>
<tr><td>Quản lý nhà trọ</td><td>Ít người, nhiều thao tác tay: luật đơn giản (P1, P2) cộng gói bằng chứng nhẹ (SBOM + commit).</td></tr>
<tr><td>Nền tảng khoá học online</td><td>Hai ảnh (frontend, backend): luật ghim tag cho cả hai; cổng PR chỉ chặn lỗ hổng MỚI.</td></tr>
<tr><td>Tự chọn</td><td>Chọn ba thứ cấu hình khiến bạn mất ngủ nhất, viết thành ba luật; nêu ngoại lệ mẫu và người duyệt.</td></tr>
</tbody></table>
<p>Hai tệp cho mốc này. <code>moc9-kiem.mjs</code> tự kiểm năm mục của mốc trên một thư mục kho. <code>09-moc9.mjs</code> dựng kho mẫu đủ mọi mục rồi cố ý làm hỏng hai chỗ để bạn thấy bộ kiểm kêu ra sao:</p>
<pre><code class="language-javascript">// moc9-kiem.mjs — tự kiểm Mốc 9 trên một thư mục kho
// cách dùng: node moc9-kiem.mjs &lt;kho&gt; --today 2026-12-09 --commit &lt;sha-đang-deploy&gt;
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
import { kiemGoi } from './loi-giai/soat.mjs';

const arg = (k, d) =&gt; { const i = process.argv.indexOf(k); return i &gt; 0 ? process.argv[i + 1] : d; };
const dir = process.argv[2], today = arg('--today'), commit = arg('--commit');
if (!dir || !today || !commit) { console.error('cách dùng: node moc9-kiem.mjs &lt;kho&gt; --today YYYY-MM-DD --commit &lt;sha&gt;'); process.exit(2); }
const day = (s) =&gt; Date.parse(s + 'T00:00:00Z');
const kq = [];
const kiem = (ten, fn) =&gt; { let r; try { r = fn(); } catch (e) { r = &#96;ném lỗi: &#36;{e.message.split('&#92;n')[0]}&#96;; } kq.push([ten, r === true ? 'ĐẠT' : 'THIẾU', r === true ? '' : r]); };

kiem('1 policy/soat-cli.mjs chạy trên kho: mã thoát 0', () =&gt; {
  const r = spawnSync('node', [path.join(dir, 'policy/soat-cli.mjs'), dir], { encoding: 'utf8' });
  return r.status === 0 ? true : &#96;mã thoát &#36;{r.status}: &#36;{r.stdout.trim().split('&#92;n').slice(-2).join(' | ')}&#96;;
});
const gates = () =&gt; yaml.load(fs.readFileSync(path.join(dir, 'policy/gates.yml'), 'utf8'));
kiem('2 gates.yml có hai cổng pr và release', () =&gt; (gates().stages?.pr &amp;&amp; gates().stages?.release ? true : 'thiếu stages.pr hoặc stages.release'));
kiem('3 mỗi cổng có luật cuối "bắt hết" (không điều kiện) để không rơi vào mặc định ngầm', () =&gt; {
  for (const [s, v] of Object.entries(gates().stages)) { const last = v.rules.at(-1); if (Object.keys(last).some((k) =&gt; !['id', 'decision'].includes(k))) return &#96;cổng &#36;{s}: luật cuối còn điều kiện&#96;; }
  return true;
});
kiem('4 mọi ngoại lệ trong waivers.yml đủ trường, không tự duyệt, chưa hết hạn', () =&gt; {
  const need = gates().waivers.required;
  for (const w of yaml.load(fs.readFileSync(path.join(dir, 'policy/waivers.yml'), 'utf8')) ?? []) {
    for (const k of need) if (!w[k]) return &#96;&#36;{w.id ?? '?'}: thiếu &#36;{k}&#96;;
    if (w.requested_by === w.approved_by) return &#96;&#36;{w.id}: người xin tự duyệt&#96;;
    if (day(today) &gt; day(w.expires)) return &#96;&#36;{w.id}: đã hết hạn &#36;{w.expires}&#96;;
  }
  return true;
});
kiem('5 gói bằng chứng trong evidence/ qua kiểm bằng khoá đã ghim và commit đang deploy', () =&gt; {
  const ed = path.join(dir, 'evidence'), files = {};
  for (const f of fs.readdirSync(ed)) files[f] = fs.readFileSync(path.join(ed, f));
  const bad = kiemGoi({ files }, { trustedFp: fs.readFileSync(path.join(dir, 'policy/trusted-key.fp'), 'utf8').trim(), deployedCommit: commit });
  return bad.length ? 'gói hỏng: ' + bad.join(',') : true;
});
for (const [t, s, m] of kq) console.log(&#96;&#36;{s.padEnd(6)}&#36;{t}&#36;{m ? ' — ' + m : ''}&#96;);
const loi = kq.filter((x) =&gt; x[1] !== 'ĐẠT').length;
console.log(loi ? &#96;MỐC 9: CHƯA ĐẠT (&#36;{loi} mục)&#96; : 'MỐC 9: ĐẠT');
process.exit(loi ? 1 : 0);</code></pre>
<pre><code class="language-javascript">// 09-moc9.mjs — dựng kho mẫu "kho-sau" đủ các mục của Mốc 9, chạy moc9-kiem.mjs, rồi cố ý làm hỏng hai chỗ
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { GATES_YML, buildPack, TRUSTED_FP, COMMIT } from './lib.mjs';

const D = import.meta.dirname, K = D + '/kho-sau';
fs.mkdirSync(K + '/policy', { recursive: true }); fs.mkdirSync(K + '/evidence', { recursive: true });
fs.copyFileSync(D + '/soat-cli.mjs', K + '/policy/soat-cli.mjs');
fs.copyFileSync(D + '/loi-giai/soat.mjs', K + '/policy/soat.mjs');
fs.writeFileSync(K + '/policy/gates.yml', GATES_YML);
fs.writeFileSync(K + '/policy/waivers.yml', &#96;- id: W-1
  finding_id: F-1
  fingerprint: fp-aaaa
  reason: chờ nhà cung cấp phát bản vá
  requested_by: cuong
  approved_by: champion-an
  approved_on: "2026-12-01"
  expires: "2026-12-20"
&#96;);
fs.writeFileSync(K + '/policy/trusted-key.fp', TRUSTED_FP + '&#92;n');
for (const [n, c] of Object.entries(buildPack().files)) fs.writeFileSync(K + '/evidence/' + n, c);
// kiểm bằng module của kho (policy/soat.mjs) để kho tự đủ
const chay = (dir, nhan) =&gt; {
  console.log(&#96;--- &#36;{nhan}&#96;);
  const r = spawnSync('node', [D + '/moc9-kiem.mjs', dir, '--today', '2026-12-09', '--commit', COMMIT], { encoding: 'utf8' });
  process.stdout.write(r.stdout + r.stderr);
};
chay(K, 'kho-sau nguyên vẹn');
// làm hỏng: bản sao với một ngoại lệ hết hạn và một byte của SBOM bị sửa
const H = D + '/tmp-hong';
fs.rmSync(H, { recursive: true, force: true }); fs.cpSync(K, H, { recursive: true });
fs.writeFileSync(H + '/policy/waivers.yml', fs.readFileSync(H + '/policy/waivers.yml', 'utf8').replace('2026-12-20', '2026-12-05'));
fs.appendFileSync(H + '/evidence/sbom.cdx.json', ' ');
chay(H, 'bản sao đã làm hỏng (ngoại lệ hết hạn 05/12 + sửa SBOM)');
fs.rmSync(H, { recursive: true, force: true });</code></pre>
<div class="out">--- kho-sau nguyên vẹn
ĐẠT   1 policy/soat-cli.mjs chạy trên kho: mã thoát 0
ĐẠT   2 gates.yml có hai cổng pr và release
ĐẠT   3 mỗi cổng có luật cuối "bắt hết" (không điều kiện) để không rơi vào mặc định ngầm
ĐẠT   4 mọi ngoại lệ trong waivers.yml đủ trường, không tự duyệt, chưa hết hạn
ĐẠT   5 gói bằng chứng trong evidence/ qua kiểm bằng khoá đã ghim và commit đang deploy
MỐC 9: ĐẠT
--- bản sao đã làm hỏng (ngoại lệ hết hạn 05/12 + sửa SBOM)
ĐẠT   1 policy/soat-cli.mjs chạy trên kho: mã thoát 0
ĐẠT   2 gates.yml có hai cổng pr và release
ĐẠT   3 mỗi cổng có luật cuối "bắt hết" (không điều kiện) để không rơi vào mặc định ngầm
THIẾU 4 mọi ngoại lệ trong waivers.yml đủ trường, không tự duyệt, chưa hết hạn — W-1: đã hết hạn 2026-12-05
THIẾU 5 gói bằng chứng trong evidence/ qua kiểm bằng khoá đã ghim và commit đang deploy — gói hỏng: DIGEST
MỐC 9: CHƯA ĐẠT (2 mục)</div>
<p>Ở mẫu trên, <code>policy-gate.yml</code> là workflow cổng mà bạn sẽ đặt vào kho (<code>kho-sau/.github/workflows/policy-gate.yml</code>, đã dựng ở <code>dung-kho.mjs</code>). Kiểm nó bằng công cụ thật ở phần 2.</p>
<h4>📤 Nộp</h4>
<ul><li>Liên kết kho + commit/tag của mốc; thư mục <code>policy/</code>; output của <code>moc9-kiem.mjs</code>; bảng "cửa → luật canh → còn hở"; ảnh chụp hoặc đoạn dán của một PR cố ý vi phạm bị job <code>policy-gate</code> làm đỏ.</li></ul>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>node moc9-kiem.mjs &lt;kho&gt; --today &lt;ngày&gt; --commit &lt;sha&gt;</code> in <code>MỐC 9: ĐẠT</code>, mã thoát 0</li><li>Một PR cố ý thêm <code>ports: ["5432:5432"]</code> vào compose bị job <code>policy-gate</code> làm đỏ (bạn thử trên nhánh riêng và dán kết quả)</li><li>Sửa một byte của SBOM trong gói thì bộ kiểm báo <code>DIGEST</code></li><li>Bảng cửa nêu ít nhất ba cửa còn hở và cách đóng</li></ul></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Luật nằm trong kho, có chủ.</strong> Luật và <code>gates.yml</code> sống trong một kho riêng của đội nền tảng/bảo mật hoặc thư mục có CODEOWNERS. Security champion của đội là người duyệt ngoại lệ, không phải người xin. Xem lại <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">1.4</a>.</li>
<li><strong>Bật dần, không bật bừa.</strong> Luật mới bắt đầu ở chế độ tập dượt (<code>enforce_from</code>): chạy, đếm vi phạm theo luật, báo cho đội, rồi tới ngày mới chặn thật. Bật chặn đồng loạt cho mọi kho là cách nhanh nhất để đội xin tắt cả hệ thống (bài học của chuông báo cháy kêu vì khói bánh mì).</li>
<li><strong>Luật cũng là mã, nên có kiểm thử.</strong> Mỗi luật có ca tốt và ca xấu chạy trong CI của kho luật. Sửa luật mà bộ ca đỏ thì không merge.</li>
<li><strong>Ngoại lệ có hạn, có người duyệt, có sổ.</strong> Hết hạn là đỏ lại. Ngoại lệ khớp theo định danh ổn định (fingerprint), không theo số thứ tự lúc quét. Bí mật không có ngoại lệ.</li>
<li><strong>Bằng chứng cho khách.</strong> Dự án outsourcing hay nhận bảng câu hỏi bảo mật hoặc yêu cầu theo ISO 27001, SOC 2. Gói bằng chứng của mỗi bản phát hành, danh sách ngoại lệ và lịch sử job cổng là câu trả lời lấy thẳng từ đường ống, không phải viết tay lúc khách hỏi.</li>
<li><strong>Intern tuần đầu sẽ gặp gì:</strong> đọc job <code>policy-gate</code> khi nó đỏ, mở mã luật để hiểu vì sao, và thử làm đỏ nó trên nhánh riêng. Đừng bao giờ thêm ngoại lệ "cho qua việc"; hãy hỏi security champion. Với khách dùng Jenkins, GitLab hay Azure DevOps, cùng luật chạy được vì máy tách khỏi nền CI (xem <a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">8.8</a>).</li>
</ul>

<h3>cuongthai.com: cần tới đâu là đủ</h3>
<p>Hiện cuongthai.com là một VPS chạy Docker Compose: ảnh build ở máy nhà rồi đẩy lên registry, VPS chỉ kéo ảnh về và tráo container; có một job cron của GitHub Actions dọn đĩa VPS hằng tuần. Với cấu hình đó, cổng "chặn merge" bằng job <code>policy-gate</code> là hơi nhiều nếu chỉ một người đẩy mã. Việc rẻ và đáng làm sớm nhất: chạy <code>soat-cli.mjs</code> (hoặc Conftest) trên <code>docker-compose.yml</code> ở bước deploy của bạn, TRƯỚC khi tráo container (ví dụ minh hoạ: một dòng ở đầu script nào đang làm việc tráo đó; bài 7.5 dạy bước kiểm ảnh tương ứng trong một script tên <code>deploy-nha.sh</code>). Một dòng, và đúng chỗ mà người vội dễ bỏ qua. Hãy mở compose thật của bạn và kiểm tận mắt P1 và P2: bài này không biết nó đang có gì.</p>
<p>Một điều trung thực: luật của bài sẽ KHÔNG bắt lỗi ngày 18/08/2026 (dựng ảnh backend bằng nhầm Dockerfile nền Alpine/musl trong khi engine Prisma bản glibc, API chết 502 khoảng bảy phút). Lỗi đó không vi phạm P4 hay P5. Cái bắt nó là chốt kiểm trước khi đẩy ảnh, đã thêm sau sự cố. Luật bắt lỗi bạn đã biết; lỗi chưa biết cần bài kiểm khác. Đừng để hai thứ đó lẫn thành "đã có policy là an toàn".</p>
<p>Khi nào mới đáng dựng cả job cổng, ngoại lệ có hạn và gói bằng chứng: khi có nhiều người đẩy vào cùng kho, khi nhận PR từ người lạ, khi nhiều kho cần cùng luật, hoặc khi khách của dự án outsourcing đòi bằng chứng. Trước đó, một lượt chạy máy soát vé trước deploy là đủ.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Policy as code là gì, và khác chạy một linter thế nào?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> Là viết quy định bảo mật thành mã máy đọc được, lưu trong Git, có kiểm thử, chạy tự động trên cấu hình (compose, Terraform plan, YAML Kubernetes) trước khi triển khai. Linter hỏi "mã có đẹp/đúng cú pháp không"; policy hỏi "cấu hình này có được PHÉP triển khai theo luật của tổ chức không", ví dụ cấm công bố cổng PostgreSQL.</li>
<li><strong>Đào sâu — "Vì sao luật phải có kiểm thử?"</strong> Vì luật cũng là mã và cũng có lỗi. Luật báo thiếu để lọt ca xấu thì vô dụng; báo oan thì đội học cách lờ nó. Một bộ ca sạch và ca xấu là cách duy nhất biết luật còn đúng sau khi sửa.</li>
<li><strong>Lỗi hay gặp:</strong> đáp "để kiểm tra mã". Policy kiểm cấu hình và quy trình, không chỉ mã nguồn.</li>
</ul>
<p><strong>2. (Intern/fresher) "Cổng chặn merge và cổng chặn phát hành khác nhau thế nào? Ngoại lệ xử lý ra sao?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> Cổng merge chặn cái MỚI do PR này đưa vào, để dev nhận phản hồi sớm mà không bị bắt trả nợ cũ ở mỗi PR. Cổng phát hành chặn thứ sắp ra tay khách, nên chặt hơn (critical, high có bản vá). Ngoại lệ phải có lý do, người xin khác người duyệt, ngày hết hạn trong trần theo mức độ, khớp theo fingerprint; hết hạn thì cổng đỏ lại; bí mật không được xin.</li>
<li><strong>Đào sâu — "Sao không chặn hết ở PR?"</strong> Chặn cả nợ cũ làm mọi PR đỏ vì lỗi người khác để lại, đội sẽ tắt cổng hoặc xin ngoại lệ hàng loạt. Cổng chặt đặt đúng lúc cái giá của lỗi cao nhất.</li>
<li><strong>Lỗi hay gặp:</strong> nói "ngoại lệ thì thêm vào danh sách bỏ qua", không nhắc hạn và người duyệt.</li>
</ul>
<p><strong>3. (1–2 năm) "Gói bằng chứng đã được ký hợp lệ. Có đủ để tin bản phát hành này không?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> Chưa đủ. Chữ ký chỉ nói "người giữ khoá đã ký danh sách này". Cần thêm: khoá phải là khoá đã ghim từ trước (không phải khoá nằm trong gói); mọi tệp phải khớp manifest và không có tệp thừa; mọi thứ phải nói về đúng commit đang chạy; và NỘI DUNG phải đạt cổng, vì gói có thể ký đúng mà ghi "có 1 lỗ hổng critical".</li>
<li><strong>Đào sâu — "Kẻ có runner bị chiếm làm gì được?"</strong> Hắn ký được cái giả bằng chính khoá của workflow. Chữ ký theo danh tính workflow thu hẹp rủi ro nhưng không xoá nó; cần siết runner và quyền (chương 8) và bằng chứng độc lập như digest lấy từ registry.</li>
<li><strong>Lỗi hay gặp:</strong> tin vào chữ ký như tin vào nội dung.</li>
</ul>
<p><strong>4. (3+ năm) "Bạn sẽ triển khai policy as code cho 50 kho thế nào mà không làm cả công ty đỏ?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> Kho luật riêng có CODEOWNERS và CI chạy bộ ca; mỗi luật vào ở chế độ tập dượt với ngày bật rõ ràng; đo số vi phạm theo luật và theo kho để đội nào cũng thấy lộ trình dọn; chỉ chặn cái MỚI trước, nợ cũ có hạn dọn; ngoại lệ có hạn và đo số ngoại lệ mở; luật chạy theo phiên bản của nhánh gốc để một PR không sửa luật chấm chính nó; phiên bản hoá luật để quay lại khi luật mới sai.</li>
<li><strong>Đào sâu — "Luật mới báo oan hàng loạt thì sao?"</strong> Tắt từng luật bằng cờ (không tắt cả hệ thống), sửa luật, thêm ca bắt đúng lỗi báo oan vào bộ kiểm thử, rồi bật lại.</li>
<li><strong>Lỗi hay gặp:</strong> chỉ nói về công cụ, không nói về con người và lộ trình.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là một lời giải. Của bạn có thể khác, miễn qua 65 ca. Mỗi quyết định đáng chú ý có chú thích tại chỗ; sau đó là ba chỗ hay bị làm sai:</p>
<pre><code class="language-javascript">// loi-giai/soat.mjs — máy soát vé LabFlow: bảy luật cấu hình + quyết định cổng + kiểm gói bằng chứng
// tao(opt) trả ba hàm; opt chỉ dùng cho mục "Thử phá" (cố ý làm ẩu)
import crypto from 'node:crypto';
import yaml from 'js-yaml';

export const MSG = {
  P1: 'compose: cổng PostgreSQL/Redis công bố ra mọi giao diện; bind 127.0.0.1 hoặc bỏ ports',
  P2: 'compose: image không có tag cố định (thiếu tag hoặc :latest)',
  P3: 'compose: container privileged: true',
  P4: 'Dockerfile: ảnh nền trôi (không tag hoặc :latest)',
  P5: 'Dockerfile: tầng cuối chạy bằng root (không có USER không-root)',
  P6: 'k8s: Service LoadBalancer/NodePort phơi cổng CSDL ra ngoài cụm',
  P7: 'terraform: kế hoạch mở cổng CSDL cho 0.0.0.0/0, ::/0 hoặc dải chưa biết',
};
const DB_PORTS = new Set(['5432', '6379']);
const LOOPBACK = new Set(['127.0.0.1', '::1']);
const imagePinned = (ref) =&gt; { // ghim = có digest, hoặc có tag khác latest
  if (ref.includes('@sha256:')) return true;
  const last = ref.split('/').pop(); // dấu : trong "localhost:5000/app" nằm TRƯỚC dấu / nên không phải tag
  const i = last.indexOf(':');
  return i &gt; -1 &amp;&amp; last.slice(i + 1) !== 'latest';
};
function parsePort(p) { // trả { ip, container } cho mọi dạng chuỗi/số
  if (typeof p === 'number') return { ip: null, container: String(p) };
  let s = String(p).split('/')[0], ip = null;
  if (s.startsWith('[')) { const e = s.indexOf(']'); ip = s.slice(1, e); s = s.slice(e + 2); }
  const parts = s.split(':');
  if (ip === null &amp;&amp; parts.length === 3) ip = parts[0];
  return { ip, container: parts[parts.length - 1] };
}

export function tao(opt = {}) {
  // ---- P1–P3: compose ----
  const composeRules = (doc, hit) =&gt; {
    for (const svc of Object.values(doc?.services ?? {})) {
      if (!svc || typeof svc !== 'object') continue;
      for (const p of svc.ports ?? []) {
        if (p !== null &amp;&amp; typeof p === 'object') {
          if (opt.boQuaCuPhapDai) continue;
          if (DB_PORTS.has(String(p.target)) &amp;&amp; !LOOPBACK.has(p.host_ip)) hit.add('P1');
        } else {
          const { ip, container } = parsePort(p);
          if (DB_PORTS.has(container) &amp;&amp; !LOOPBACK.has(ip)) hit.add('P1');
        }
      }
      if (typeof svc.image === 'string' &amp;&amp; !imagePinned(svc.image)) hit.add('P2');
      if (svc.privileged === true) hit.add('P3');
    }
  };
  // ---- P4–P5: Dockerfile ----
  const dockerRules = (text, hit) =&gt; {
    const lines = text.split('&#92;n').map((l) =&gt; l.trim()).filter((l) =&gt; l &amp;&amp; !l.startsWith('#'));
    const stages = new Set(); let user = null, coFrom = false;
    for (const l of lines) {
      const m = /^FROM&#92;s+(?:--&#92;S+&#92;s+)*(&#92;S+)(?:&#92;s+AS&#92;s+(&#92;S+))?/i.exec(l);
      if (m) {
        coFrom = true;
        const ref = m[1];
        if (ref.toLowerCase() !== 'scratch' &amp;&amp; !stages.has(ref.toLowerCase()) &amp;&amp; !ref.includes('$') &amp;&amp; !imagePinned(ref)) hit.add('P4');
        if (m[2]) stages.add(m[2].toLowerCase());
        user = null; // USER của tầng trước không có tác dụng với tầng mới
        continue;
      }
      const u = /^USER&#92;s+(&#92;S+)/i.exec(l);
      if (u) user = u[1];
    }
    if (coFrom &amp;&amp; (user === null || /^(root|0)(:|$)/.test(user))) hit.add('P5');
  };
  // ---- P6: Kubernetes ----
  const k8sRules = (docs, hit) =&gt; {
    for (const d of docs) {
      if (d?.kind !== 'Service' || !['LoadBalancer', 'NodePort'].includes(d.spec?.type)) continue;
      if ((d.spec.ports ?? []).some((p) =&gt; DB_PORTS.has(String(p.port)) || DB_PORTS.has(String(p.targetPort)))) hit.add('P6');
    }
  };
  // ---- P7: kế hoạch Terraform (JSON) ----
  const tfRules = (planJson, hit) =&gt; {
    for (const rc of planJson.resource_changes ?? []) {
      if (rc.type !== 'terraform_data') continue;
      const r = rc.change?.after?.input; // hành động delete: after là null nên tự bị bỏ qua
      if (!r || typeof r.from_port !== 'number') continue;
      if (![5432, 6379].some((p) =&gt; r.from_port &lt;= p &amp;&amp; p &lt;= r.to_port)) continue;
      const unk = rc.change.after_unknown?.input?.cidr_blocks;
      const chuaBiet = !opt.boQuaChuaBiet &amp;&amp; (unk === true || (Array.isArray(unk) &amp;&amp; unk.includes(true))); // chưa biết lúc plan ⇒ coi là xấu
      const cidrs = r.cidr_blocks ?? [];
      if (cidrs.includes('0.0.0.0/0') || cidrs.includes('::/0') || chuaBiet) hit.add('P7');
    }
  };

  // chọn luật theo TÊN tệp (như Conftest chọn parser), không theo nội dung
  function kiemCauHinh(name, text) {
    const base = name.split('/').pop(), hit = new Set();
    const laCompose = /^(docker-)?compose(&#92;..+)?&#92;.ya?ml$/.test(base);
    const laDocker = /^Dockerfile(&#92;..+)?$/.test(base) || /&#92;.Dockerfile$/.test(base);
    const laK8s = /(^|&#92;/)k8s&#92;/.+&#92;.ya?ml$/.test(name) || /&#92;.k8s&#92;.ya?ml$/.test(base);
    const laPlan = /&#92;.plan&#92;.json$/.test(base);
    if (opt.doChu &amp;&amp; /&#92;b(5432|6379):&#92;d+/.test(text)) hit.add('P1'); // làm ẩu: dò chữ trên MỌI tệp
    if (laCompose) composeRules(yaml.load(text), hit);
    if (laDocker) dockerRules(text, hit);
    if (laK8s) k8sRules(yaml.loadAll(text), hit);
    if (laPlan) tfRules(JSON.parse(text), hit);
    return [...hit].sort();
  }

  // ---- cổng ----
  const day = (s) =&gt; Date.parse(s + 'T00:00:00Z');
  const asList = (v) =&gt; (Array.isArray(v) ? v : [v]);
  const khop = (r, f) =&gt; (r.category === undefined || r.category === f.category)
    &amp;&amp; (r.severity === undefined || asList(r.severity).includes(f.severity))
    &amp;&amp; (r.isNew === undefined || r.isNew === f.isNew)
    &amp;&amp; (r.fixAvailable === undefined || r.fixAvailable === f.fixAvailable);
  function waiverProblem(w, f, ctx) {
    const P = ctx.policy.waivers;
    for (const k of P.required) if (!w[k]) return 'thiếu ' + k;
    if (P.not_allowed_for.includes(f.category)) return &#96;loại &#36;{f.category} không được xin ngoại lệ&#96;;
    if (w.requested_by === w.approved_by) return 'người xin tự duyệt chính mình';
    if (Number.isNaN(day(w.approved_on)) || Number.isNaN(day(w.expires))) return 'ngày không đọc được';
    if (day(w.approved_on) &gt; day(ctx.today)) return 'approved_on ở tương lai';
    if (!opt.boQuaTran &amp;&amp; (day(w.expires) - day(w.approved_on)) / 86400000 &gt; P.max_days[f.severity]) return 'hạn vượt trần';
    if (day(ctx.today) &gt; day(w.expires)) return 'đã hết hạn';
    return null;
  }
  function quyet(f, stage, ctx) {
    let decision = 'warn';
    for (const r of ctx.policy.stages[stage].rules) { // luật đứng trước thắng
      if (!khop(r, f)) continue;
      decision = r.enforce_from &amp;&amp; day(ctx.today) &lt; day(r.enforce_from) ? 'warn' : r.decision; // tập dượt: chưa tới ngày thì chỉ báo
      break;
    }
    if (decision !== 'block') return 'WARN';
    const w = (ctx.waivers ?? []).find((x) =&gt; (opt.khopTheoId ? x.finding_id === f.id : x.fingerprint === f.fingerprint));
    return w &amp;&amp; waiverProblem(w, f, ctx) === null ? 'WAIVED' : 'BLOCK';
  }

  // ---- gói bằng chứng ----
  const sha = (b) =&gt; crypto.createHash('sha256').update(b).digest('hex');
  const META = new Set(['manifest.json', 'manifest.sig', 'pubkey.pem']);
  function kiemGoi(pack, ctx) {
    const bad = new Set(), files = pack.files;
    const mfText = files['manifest.json'], mf = JSON.parse(mfText);
    let key = null;
    try { key = crypto.createPublicKey(files['pubkey.pem']); } catch { /* không đọc được khoá ⇒ không xác minh được chữ ký */ }
    const sig = files['manifest.sig'];
    if (!sig || !key || !crypto.verify(null, Buffer.from(mfText), key, Buffer.from(String(sig).trim(), 'base64'))) bad.add('SIG'); // (1) chữ ký
    // (2) khoá phải là khoá ĐÃ GHIM từ trước, không phải khoá nằm trong gói
    if (key &amp;&amp; !opt.tinKhoaTrongGoi &amp;&amp; sha(key.export({ type: 'spki', format: 'der' })) !== ctx.trustedFp) bad.add('KEY');
    const listed = new Set();
    for (const e of mf.files) {
      if (e.path.startsWith('/') || e.path.split('/').includes('..')) { bad.add('PATH'); continue; } // không đọc đường dẫn thoát ra ngoài gói
      listed.add(e.path);
      if (!(e.path in files)) bad.add('MISSING');
      else if (sha(files[e.path]) !== e.sha256) bad.add('DIGEST');
    }
    for (const name of Object.keys(files)) if (!META.has(name) &amp;&amp; !listed.has(name)) bad.add('EXTRA');
    // (3) mọi thứ cùng nói về MỘT commit, và đó là commit đang deploy
    if (mf.commit !== ctx.deployedCommit) bad.add('COMMIT');
    if (files['commit.json'] &amp;&amp; JSON.parse(files['commit.json']).commit !== mf.commit) bad.add('COMMIT');
    // (4) chữ ký đúng chưa đủ: nội dung bằng chứng phải đạt cổng
    if (files['scan.json'] &amp;&amp; JSON.parse(files['scan.json']).critical &gt; (ctx.maxCritical ?? 0)) bad.add('GATE');
    return [...bad].sort();
  }
  return { kiemCauHinh, quyet, kiemGoi };
}
export const { kiemCauHinh, quyet, kiemGoi } = tao();</code></pre>
<pre><code class="language-bash">node cham.mjs loi-giai/soat.mjs</code></pre>
<div class="out">MÁY CHẤM — module: loi-giai/soat.mjs
ĐẠT  A01 compose mẫu sạch (db chỉ bind 127.0.0.1)                               mong —       nhận —
ĐẠT  A02 expose: chỉ mở trong mạng compose, không công bố ra máy chủ            mong —       nhận —
…
KẾT QUẢ: 65/65
ĐIỂM TỰ ĐỘNG: 9.0/9 (còn 1 điểm cho ghi chú, do người soát đọc)</div>
<p>Ba quyết định đáng nói:</p>
<ul>
<li><strong>Cổng CONTAINER mới quyết định.</strong> <code>"15432:5432"</code> đổi cổng máy chủ nhưng bên trong vẫn là PostgreSQL; nhìn mỗi đoạn đầu (<code>startsWith("5432:")</code>) là lọt. Đó là ca A15.</li>
<li><strong>Chưa biết lúc plan nghĩa là chưa an toàn.</strong> Khi dải nguồn của luật tường lửa phụ thuộc một tài nguyên chưa tạo, plan ghi <code>after_unknown</code> chứ không ghi giá trị. Luật "chỉ chặn khi thấy 0.0.0.0/0" sẽ im lặng, rồi <code>apply</code> điền giá trị thật. Bài chọn chặn khi chưa biết, và người dùng phải đổi cấu hình cho dải nguồn biết được lúc plan (ví dụ biến có giá trị mặc định).</li>
<li><strong>Thứ tự kiểm gói không quan trọng, nhưng mọi kiểm tra phải chạy.</strong> Máy gom mã vào một <code>Set</code>: gói bị sửa nhiều chỗ cho nhiều mã, giúp người sửa thấy hết một lượt thay vì sửa từng lỗi một.</li>
</ul>

<h3>Phần 2: chạy trên kho thật</h3>
<p>Các phần trên chỉ chạy trên ca dựng sẵn. Ở đây ta chạy cùng máy trên hai kho mẫu, và để Terraform THẬT sinh kế hoạch. Trước hết là cấu hình của kho "trước": ba luật tường lửa mở sai (một mở thẳng thế giới, một dải 6000–6400 phủ cổng Redis 6379, một dải nguồn lấy từ tài nguyên chưa tạo) và một luật 443 hợp lệ. <code>terraform_data</code> là tài nguyên dựng sẵn của Terraform không tạo gì thật; ở đây nó đóng vai "luật tường lửa" để plan có dữ liệu mà không cần tài khoản cloud.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

resource "terraform_data" "mang" {
  input = "mang-labflow"
}

resource "terraform_data" "db_rule_world" {
  input = {
    name        = "labflow-db-world"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "terraform_data" "cache_rule_range" {
  input = {
    name        = "labflow-cache-range"
    from_port   = 6000
    to_port     = 6400
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "terraform_data" "db_rule_unknown" {
  input = {
    name        = "labflow-db-from-network"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = [terraform_data.mang.id]
  }
}

resource "terraform_data" "web_rule" {
  input = {
    name        = "labflow-web"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}</code></pre>
<p>Script dưới đây dùng Terraform thật (bản 1.5.7 ở máy soạn, không cần mạng nhờ chỉ dùng <code>terraform_data</code>) để sinh plan JSON cho cả hai thư mục, rồi đọc phần "chưa biết" bằng jq. Nó cũng đã qua shellcheck ở bước sau:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# 03-terraform.sh — terraform THẬT (1.5.7, chỉ terraform_data, không mạng): sinh kế hoạch JSON cho hai thư mục
set -euo pipefail
cd "$(dirname "$0")"
export CHECKPOINT_DISABLE=1 TF_IN_AUTOMATION=1
mkdir -p kho-truoc/infra kho-sau/infra
for d in truoc sau; do
  export TF_DATA_DIR="$PWD/tmp-tf/$d"
  mkdir -p "$TF_DATA_DIR"
  terraform -chdir="tf-$d" init -input=false -no-color &gt;/dev/null
  terraform -chdir="tf-$d" validate -no-color
  terraform -chdir="tf-$d" plan -input=false -no-color -out="$TF_DATA_DIR/plan.bin" &gt;/dev/null
  terraform -chdir="tf-$d" show -json "$TF_DATA_DIR/plan.bin" &gt; "kho-$d/infra/$d.plan.json"
  echo "kho-$d/infra/$d.plan.json: $(jq '.resource_changes | length' "kho-$d/infra/$d.plan.json") thay đổi, hành động: $(jq -r '[.resource_changes[].change.actions[]] | unique | join(",")' "kho-$d/infra/$d.plan.json")"
done
echo "--- phần chưa biết lúc plan của db_rule_unknown (đọc bằng jq):"
jq -c '.resource_changes[] | select(.address=="terraform_data.db_rule_unknown") | {after: .change.after.input.cidr_blocks, after_unknown: .change.after_unknown.input}' kho-truoc/infra/truoc.plan.json</code></pre>
<div class="out">Success! The configuration is valid.

kho-truoc/infra/truoc.plan.json: 5 thay đổi, hành động: create
Success! The configuration is valid.

kho-sau/infra/sau.plan.json: 3 thay đổi, hành động: create
--- phần chưa biết lúc plan của db_rule_unknown (đọc bằng jq):
{"after":[null],"after_unknown":{"cidr_blocks":[true]}}</div>
<p>Dòng cuối là điểm mấu chốt: với <code>db_rule_unknown</code>, Terraform ghi <code>[null]</code> ở <code>after</code> và <code>[true]</code> ở <code>after_unknown</code>. Máy của bài đọc đúng chỗ đó. Bây giờ là CLI, đi qua cả kho và in từng vi phạm. Cần chạy <code>03-terraform.sh</code> trước để có tệp <code>infra/*.plan.json</code>:</p>
<pre><code class="language-javascript">// soat-cli.mjs — đi qua một kho, soát mọi tệp cấu hình, in từng vi phạm; mã thoát 1 nếu có
// cách dùng: node soat-cli.mjs &lt;thư-mục-kho&gt; [module-máy-soát]
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] ?? '.';
const mod = await import(path.resolve(process.argv[3] ?? new URL('./soat.mjs', import.meta.url).pathname));
const SKIP = /(^|&#92;/)(node_modules|&#92;.git)(&#92;/|$)/;
const files = fs.readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((e) =&gt; e.isFile()).map((e) =&gt; path.relative(dir, path.join(e.parentPath, e.name))).filter((f) =&gt; !SKIP.test(f)).sort();
let vi = 0;
for (const f of files) {
  let ids;
  try { ids = mod.kiemCauHinh(f, fs.readFileSync(path.join(dir, f), 'utf8')); }
  catch (e) { console.log(&#96;LỖI  &#36;{f} — không đọc được (&#36;{e.constructor.name}); coi là ĐỎ, không coi là xanh&#96;); vi++; continue; }
  for (const id of ids) { console.log(&#96;FAIL &#36;{id} &#36;{f} — &#36;{(mod.MSG?.[id] ?? '').split(' ~~ ')[0]}&#96;); vi++; }
}
console.log(&#96;&#36;{files.length} tệp, &#36;{vi} vi phạm&#96;);
process.exit(vi ? 1 : 0);</code></pre>
<pre><code class="language-bash">node soat-cli.mjs kho-truoc loi-giai/soat.mjs; echo "mã thoát $?"
node soat-cli.mjs kho-sau loi-giai/soat.mjs; echo "mã thoát $?"</code></pre>
<div class="out">FAIL P4 Dockerfile — Dockerfile: ảnh nền trôi (không tag hoặc :latest)
FAIL P5 Dockerfile — Dockerfile: tầng cuối chạy bằng root (không có USER không-root)
FAIL P1 docker-compose.yml — compose: cổng PostgreSQL/Redis công bố ra mọi giao diện; bind 127.0.0.1 hoặc bỏ ports
FAIL P2 docker-compose.yml — compose: image không có tag cố định (thiếu tag hoặc :latest)
FAIL P3 docker-compose.yml — compose: container privileged: true
FAIL P7 infra/truoc.plan.json — terraform: kế hoạch mở cổng CSDL cho 0.0.0.0/0, ::/0 hoặc dải chưa biết
FAIL P6 k8s/db-service.yaml — k8s: Service LoadBalancer/NodePort phơi cổng CSDL ra ngoài cụm
5 tệp, 7 vi phạm</div>
<div class="out">6 tệp, 0 vi phạm</div>
<p>Hai điều cần nhìn. Một: <code>kho-truoc</code> có bảy vi phạm, nằm ở bốn trong năm tệp; tệp thứ năm, <code>.github/workflows/ci.yml</code> (có <code>ports: 5432:5432</code> của job) KHÔNG bị báo, vì luật chọn theo tên tệp. Hai: <code>kho-sau</code> sạch, mã thoát 0. Cùng kho "trước" nhưng với máy khởi đầu:</p>
<div class="out">FAIL P4 Dockerfile — 
FAIL P1 docker-compose.yml — 
FAIL P2 docker-compose.yml — 
5 tệp, 3 vi phạm</div>
<p>Máy khởi đầu thấy 3 trên 7 vi phạm, và không biết tên luật để in lời giải thích. Trong CI, kết quả đó nghĩa là đội tin là "đã kiểm" trong khi bốn vi phạm còn nguyên. Cuối cùng, workflow cổng và các script đi qua công cụ thật:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# 08-lint.sh — actionlint và shellcheck THẬT trên workflow cổng và mọi script của bài
cd "$(dirname "$0")" || exit 2
echo "actionlint $(actionlint -version | head -1)"
actionlint kho-sau/.github/workflows/policy-gate.yml kho-sau/.github/workflows/ci.yml &amp;&amp; echo "actionlint: workflow đạt (mã thoát 0)"
echo "shellcheck $(shellcheck --version | sed -n 2p | sed 's/version: //')"
shellcheck 03-terraform.sh 08-lint.sh &amp;&amp; echo "shellcheck: script đạt (mã thoát 0)"
terraform fmt -check -diff tf-truoc tf-sau &amp;&amp; echo "terraform fmt: đạt (mã thoát 0)"</code></pre>
<div class="out">actionlint 1.7.12
actionlint: workflow đạt (mã thoát 0)
shellcheck 0.11.0
shellcheck: script đạt (mã thoát 0)
terraform fmt: đạt (mã thoát 0)</div>

<h3>Thử phá: sáu kiểu làm ẩu, và ca nào kêu</h3>
<p>Một bộ ca tốt chứng minh được mình bắt lỗi. Cách thử: cố ý làm hỏng lời giải theo sáu kiểu người thật hay mắc, rồi xem ca nào kêu. Kiểu nào không ca nào kêu nghĩa là bộ ca còn lỗ hổng, và việc cần làm là thêm ca (như ở thử thách thêm).</p>
<pre><code class="language-javascript">// 07-thu-pha.mjs — thử phá: sáu bản làm ẩu của máy lời giải, và ca nào kêu
import { tao } from './loi-giai/soat.mjs';
import { chay } from './lib.mjs';

const kieu = [
  ['tinKhoaTrongGoi', 'tin khoá công khai nằm trong gói'],
  ['boQuaCuPhapDai', 'bỏ qua cú pháp dài của ports'],
  ['boQuaChuaBiet', 'bỏ qua dải nguồn chưa biết lúc plan'],
  ['doChu', 'dò chữ "5432:..." trên mọi tệp thay vì đọc cấu trúc theo loại tệp'],
  ['khopTheoId', 'khớp ngoại lệ theo id phát hiện thay vì fingerprint'],
  ['boQuaTran', 'bỏ trần số ngày của ngoại lệ'],
];
const goc = chay(tao());
console.log(&#96;bản gốc: &#36;{goc.filter((r) =&gt; r.ok).length}/&#36;{goc.length}&#96;);
for (const [opt, mo] of kieu) {
  const rs = chay(tao({ [opt]: true }));
  const hong = rs.filter((r) =&gt; !r.ok);
  console.log(&#96;&#36;{opt.padEnd(18)} &#36;{(rs.length - hong.length) + '/' + rs.length}  kêu: &#36;{hong.map((r) =&gt; r.c.id).join(' ') || '(không ca nào!)'}  — &#36;{mo}&#96;);
}</code></pre>
<div class="out">bản gốc: 65/65
tinKhoaTrongGoi    64/65  kêu: C04  — tin khoá công khai nằm trong gói
boQuaCuPhapDai     64/65  kêu: A19  — bỏ qua cú pháp dài của ports
boQuaChuaBiet      64/65  kêu: A35  — bỏ qua dải nguồn chưa biết lúc plan
doChu              56/65  kêu: A01 A02 A03 A05 A06 A21 A22 A23 A24  — dò chữ "5432:..." trên mọi tệp thay vì đọc cấu trúc theo loại tệp
khopTheoId         63/65  kêu: B15 B18  — khớp ngoại lệ theo id phát hiện thay vì fingerprint
boQuaTran          64/65  kêu: B14  — bỏ trần số ngày của ngoại lệ</div>
<p>Đọc kết quả. Năm kiểu bị đúng một hoặc hai ca bắt: bộ ca nhỏ nhưng mỗi ca nhắm đúng một lỗi. Kiểu <code>doChu</code> (dò chữ trên mọi tệp) làm hỏng chín ca, trong đó có cả ca SẠCH như A01, đúng điều bài 1.3 cảnh báo: máy dò quá rộng kêu cả khi mọi thứ ổn, và đội sẽ học cách lờ nó. Kiểu <code>khopTheoId</code> làm hỏng B15 (mất ngoại lệ khi đổi id) VÀ B18 (một ngoại lệ của phát hiện khác lại được dùng vì tình cờ trùng id): hai lỗi ngược chiều từ MỘT lựa chọn sai, nên khớp theo định danh ổn định là bắt buộc.</p>

<h3>Đưa vào kho thật: từ máy Node sang Conftest</h3>
<p>Máy Node của bài tách rời nền CI, nên dùng được trên GitHub Actions, GitLab CI, Jenkins hay Azure Pipelines. Nhưng chuẩn của ngành cho luật cấu hình là Rego chạy bằng OPA hoặc Conftest (<a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">9.1</a>). Cùng ý P3, viết bằng Rego:</p>
<pre><code class="language-text">package main

import rego.v1

# P3: không container nào được chạy privileged trong compose
deny_compose_privileged contains msg if {
	some name, svc in input.services
	svc.privileged == true
	msg := sprintf("compose: service %q runs privileged", [name])
}</code></pre>
<pre><code class="language-bash">conftest test docker-compose.yml --policy policy</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Conftest) — trên máy bạn, cần thấy:</strong> với compose có <code>privileged: true</code>, Conftest in một dòng FAIL kèm thông điệp của luật và mã thoát khác 0; với compose sạch, in số bài kiểm tra đạt và mã thoát 0. Đạt khi kết quả khớp máy Node ở các ca A24 và A01. Cài Conftest theo hướng dẫn chính thức ở conftest.dev; cú pháp Rego theo tài liệu OPA. <strong>Lưu ý phiên bản:</strong> cú pháp <code>contains … if</code> và <code>some name, svc in</code> cần OPA 0.59 trở lên hoặc Conftest dựng trên nó; dòng <code>import rego.v1</code> bật cú pháp đó ở các bản này và vô hại trên OPA 1.x. Với Conftest cũ hơn, dùng cú pháp cổ điển..</p></div>
<p>Khi nào đổi sang Conftest/OPA: khi đội có nhiều người viết luật (Rego là chuẩn chung), cần dùng luật cho cả Kubernetes admission (<a href="/courses/kubernetes">khoá Kubernetes</a>), hoặc khách yêu cầu. Khi nào giữ máy Node: ít luật, ít người, và bạn cần ngoại lệ có hạn gắn sẵn trong cùng công cụ. Cả hai cùng cần cái khó nhất: bộ ca kiểm thử luật.</p>

<h3>Cổng này vẫn để lọt gì</h3>
<ul>
<li><strong>Sửa luật để tự qua cổng.</strong> Nếu PR sửa được <code>policy/</code> và job chạy luật của chính PR, kẻ xấu (hoặc người vội) sửa luật rồi qua. Chặn bằng CODEOWNERS và chạy luật từ nhánh gốc.</li>
<li><strong>Khoá ghim nằm cạnh gói.</strong> <code>policy/trusted-key.fp</code> nằm trong cùng kho với mã mà runner có thể ghi. Ai sửa được tệp đó thì thay được khoá. Ghim ở nơi CODEOWNERS chặn.</li>
<li><strong>Ảnh nền Dockerfile lấy từ biến.</strong> P4 bỏ qua mọi dòng <code>FROM</code> có chữ <code>&#36;</code> (không biết biến chứa gì). Nên <code>ARG BASE=node:latest</code> rồi <code>FROM &#36;{BASE}</code> vẫn xanh. Muốn vá phải đọc giá trị mặc định của <code>ARG</code> (và quyết định xử lý thế nào khi giá trị chỉ được truyền lúc build); không ca nào trong 65 ca chạm tới.</li>
<li><strong>Dải cổng được công bố.</strong> P1 so cổng container với <code>5432</code> và <code>6379</code> bằng chuỗi nguyên, nên <code>5430-5440:5430-5440</code> (công bố cả 5432) vẫn xanh. Muốn vá phải bung dải ra và kiểm dải có chứa cổng CSDL không; cũng không ca nào chạm tới. Output thật của hai chỗ hở (<code>10-ho-hong.mjs</code>):</li>
</ul>
<div class="out">P4 đối chứng    → luật kêu: P4
P4 FROM &#36;{BASE}  → luật kêu: (không — xanh!)
P1 đối chứng    → luật kêu: P1
P1 dải cổng     → luật kêu: (không — xanh!)</div>
<ul>
<li><strong>Luật chỉ bắt lỗi đã biết.</strong> Như vụ Dockerfile nhầm nền ngày 18/08/2026 ở trên.</li>
<li><strong>Chữ ký không chứng minh nội dung đúng.</strong> Runner bị chiếm ký được cái giả (xem "Góc kẻ xấu" ở <a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">9.3</a>).</li>
<li><strong>Khoảng trống giữa các cổng.</strong> Mọi thứ ở TRƯỚC khi vào kho (secret, dev máy cá nhân) và SAU khi chạy (cấu hình trôi trên máy chủ) không nằm trong cổng nào của bài này. Chương 2 và <a href="/courses/cloud-container-security">cloud-container-security</a> lo phần đó.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node dung-kho.mjs</code>, rồi <code>node cham.mjs khoi-dau/soat.mjs</code>. Ghi con số (33/65) và chọn MỘT ca hỏng để sửa trước.</li>
<li>Sửa máy cho tới khi nhóm A đạt 36/36. Bắt đầu từ P1, vì nó cho nhiều ca nhất.</li>
<li>Sửa tiếp nhóm B rồi nhóm C. Chạy <code>cham.mjs</code> sau mỗi nhóm để thấy điểm tăng.</li>
<li>Chạy <code>node soat-cli.mjs kho-truoc &lt;máy-của-bạn&gt;</code> rồi đối chiếu với <code>kho-sau</code>. Thử thêm một dòng <code>privileged: true</code> vào <code>kho-sau/docker-compose.yml</code> và xem mã thoát đổi từ 0 sang 1.</li>
<li>Viết <code>docs/policy-lab.md</code>: ba ca đáng nhớ nhất, và MỘT cửa mà máy chưa canh.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>node cham.mjs &lt;máy của bạn&gt;</code> in <code>KẾT QUẢ: 65/65</code>, và CLI cho mã thoát 1 trên <code>kho-truoc</code>, 0 trên <code>kho-sau</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Policy as code (chính sách viết thành mã)</span><span class="v">Nội quy bảo mật viết thành mã máy đọc được, có phiên bản và kiểm thử, chạy tự động trên cấu hình.</span></div>
<div class="kv"><span class="k">Gate (cổng)</span><span class="v">Điểm trong đường ống mà phát hiện được chuyển thành quyết định: chặn hay chỉ cảnh báo.</span></div>
<div class="kv"><span class="k">Waiver (ngoại lệ có hạn)</span><span class="v">Cho phép tạm thời một phát hiện bị chặn, có lý do, người xin, người duyệt khác, ngày hết hạn.</span></div>
<div class="kv"><span class="k">Fingerprint (định danh ổn định)</span><span class="v">Dấu nhận dạng của một phát hiện không đổi giữa các lần quét; ngoại lệ khớp theo nó, không theo số thứ tự.</span></div>
<div class="kv"><span class="k">Rehearsal / enforce_from (tập dượt)</span><span class="v">Luật mới chỉ báo cho tới ngày bật; sau ngày đó mới chặn thật.</span></div>
<div class="kv"><span class="k">Manifest (bảng kê gói)</span><span class="v">Danh sách tệp trong gói kèm mã băm của từng tệp; được ký để bảo vệ cả danh sách.</span></div>
<div class="kv"><span class="k">Pinned key (khoá đã ghim)</span><span class="v">Vân tay khoá công khai được ghi nhận từ trước, ở nơi kẻ gửi gói không sửa được, dùng để xác minh chữ ký.</span></div>
<div class="kv"><span class="k">Plan JSON (kế hoạch dạng JSON)</span><span class="v">Đầu ra của <code>terraform show -json</code>: những gì sắp tạo, đổi, xoá, kể cả giá trị chưa biết (<code>after_unknown</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một máy soát vé gồm ba việc: kiểm cấu hình theo luật, quyết định cổng có ngoại lệ, kiểm gói bằng chứng. Thiếu một việc là có cửa hở.</li>
<li>Luật tốt bắt ca xấu VÀ để yên ca sạch giống nó; chọn luật theo tên tệp và đọc cấu trúc, đừng dò chữ.</li>
<li>Cổng merge chặn cái mới, cổng phát hành chặn cái sắp ra khách; luật mới vào bằng tập dượt; ngoại lệ có hạn, người duyệt khác, khớp theo fingerprint.</li>
<li>Chữ ký hợp lệ chưa đủ: khoá phải đã ghim, tệp khớp, đúng commit và nội dung đạt cổng.</li>
<li>Bộ ca là thứ chứng minh luật còn đúng; "thử phá" cho thấy ca nào canh lỗi nào.</li>
<li>Với cuongthai.com, một dòng chạy máy trước khi deploy là đủ để bắt đầu; job cổng và gói bằng chứng đáng làm khi có nhiều người hoặc có khách đòi.</li>
</ul>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Open Policy Agent — tài liệu</span><span class="lc-sub">Rego và cách OPA đánh giá luật; nền của Conftest ở phần "Đưa vào kho thật".</span></span>
</a>
<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Conftest</span><span class="lc-sub">Cài đặt và cách chạy luật Rego trên YAML, JSON, Dockerfile và plan của Terraform.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">🏛</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">Khung thực hành phát triển phần mềm an toàn; nguồn để khách và kiểm toán viên đặt câu hỏi về bằng chứng.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — thông báo bảo mật (2021)</span><span class="lc-sub">Sự cố thật: script Bash Uploader tải từ internet bị sửa để lấy biến môi trường CI, khách phải xoay bí mật.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.5 — Chapter 9 quiz|||9.5 — Kiểm tra Chương 9",
      slug: "dso-9-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống tổng hợp chương 9: luật bỏ sót cú pháp dài của Compose, plan Terraform có giá trị chưa biết, cổng phát hành đổi màu theo ngày, ngoại lệ có trần, PR tự sửa luật chấm mình, gói bằng chứng bị ghép, sổ cái bị viết lại và khoá công khai nằm trong gói.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.5 · Quiz</span>
<h2>A rule, a gate or a piece of evidence is only as strong as what it does when it cannot see</h2>
<p class="lead">Eight situations from lessons 9.1 to 9.4, in that order. Each gives you a rule, a plan, a table or a result and asks what it really proves and what you would change. You have 12 minutes; aim for 7 out of 8, then reread the lesson named for every miss. Lab 9.4 is the place to practise, this page is where you check.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why a policy (a rule written as code) must handle every syntax of the file it reads, such as the short and the long form of Compose ports.</li>
<li>I can explain why a rule has to fail closed (refuse) when a Terraform plan says a value is unknown until apply.</li>
<li>I can explain why the same artifact can pass the release gate on one day and fail on another, with no change in the code.</li>
<li>I can check a waiver (a time-limited exception) against its rules: category allowed, a different approver, a length inside the cap.</li>
<li>I can say why the gate must read its policy and its engine from the base branch and not from the pull request that is being judged.</li>
<li>I can open an evidence bundle (a package of proof for one release) and name which check catches a pasted file, a rewritten ledger or a key shipped inside the bundle.</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">9.1 · Write</span><span class="lz-t">A rule as code</span><span class="lz-d">Reads every syntax, and the unknown, and has its own tests.</span></div>
<div class="lz-step"><span class="lz-k">9.2 · Decide</span><span class="lz-t">Gates and waivers</span><span class="lz-d">Merge vs release, caps on waivers, a gate nobody can edit from inside the PR.</span></div>
<div class="lz-step"><span class="lz-k">9.3 · Prove</span><span class="lz-t">Evidence</span><span class="lz-d">Signed manifest, one commit everywhere, an anchor outside the file.</span></div>
<div class="lz-step"><span class="lz-k">9.4 · Practise</span><span class="lz-t">Lab 9</span><span class="lz-d">A grader that tries to break your rules.</span></div></div>
<table><thead><tr><th>Questions</th><th>If you miss them, reread</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">9.1 — OPA, Rego and Conftest</a></td></tr>
<tr><td>3–5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2 — Security gates</a></td></tr>
<tr><td>6–7</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">9.3 — Compliance evidence from the pipeline</a></td></tr>
<tr><td>8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-4-lab">9.4 — Lab 9 (and 9.3 for pinning the key)</a></td></tr>
</tbody></table>
<h3>How the answers were checked</h3>
<p>Every answer was checked by a program in <code>chay/dso-9-5-quiz/</code>, which reuses the code of lessons 9.1 to 9.4. Real runs: terraform 1.5.7 (the plan of Q2), git, gitleaks 8.30.1 (Q5, Q6), openssl (Q6, Q8). Simulations, marked MÔ PHỎNG (Vietnamese for "simulation") in the output below: the Compose rule (Q1), the Terraform rule (Q2), the vulnerability scan with fake DEMO identifiers instead of real CVEs (Q3, Q6), the gate engine (Q4, Q5), the ledger (Q7) and the bundle checker of the lab (Q8). The output block below copies every line of <code>chay/dso-9-5-quiz/01-kiem-dap-an.txt</code>, one run on the authoring machine (macOS arm64, Node 26.8.1); the fake token of Q5 is generated at run time and never printed.</p>
<div class="out">== Q1: luật Compose chỉ đọc cú pháp chuỗi, hay cả cú pháp dài? (MÔ PHỎNG: composeDeny của bài 9.1, không phải Conftest)
A  - "127.0.0.1:5432:5432"                       luật chỉ-đọc-chuỗi: im   luật đủ cả cú pháp dài: im
B  expose: ["5432"]                              luật chỉ-đọc-chuỗi: im   luật đủ cả cú pháp dài: im
C  target 5432, published 5433, không host_ip    luật chỉ-đọc-chuỗi: im   luật đủ cả cú pháp dài: KÊU
D  - "[::1]:5432:5432"                           luật chỉ-đọc-chuỗi: im   luật đủ cả cú pháp dài: im
== Q2: plan Terraform thật, dải nguồn chưa biết lúc plan (terraform 1.5.7 thật; luật là MÔ PHỎNG)
terraform_version=1.5.7, terraform_data.db_ingress_dynamic[0]
after.input.cidr_blocks         = [null]
after_unknown.input.cidr_blocks = [true]
luật cũ (chỉ bắt "0.0.0.0/0" viết sẵn)   : 0 vi phạm
luật có thêm nhánh "chưa biết" (đóng cửa): 1 vi phạm
== Q3: cùng một artifact, cổng phát hành, hai ngày khác nhau (SCA MÔ PHỎNG, mã DEMO-…; không phải CVE thật)
cổng phát hành, ngày 01/12                         artifact sha256:21fef74f947b: không phát hiện nào =&gt; XANH
cổng phát hành, ngày 08/12                         artifact sha256:21fef74f947b: BLOCK SCA-0101(critical), WARN SCA-0103(high) =&gt; ĐỎ
cổng phát hành, ngày 08/12, sau khi nâng demo-pdf  artifact sha256:ff984d559aa4: WARN SCA-0103(high) =&gt; XANH
== Q4: bốn ngoại lệ, cổng PR, ngày 2026-12-09 (MÔ PHỎNG: engine gate.mjs; phát hiện là dữ liệu mẫu)
W-001: sca/high, xin cuong, duyệt champion-lan, 30 ngày
W-002: secret/high, xin cuong, duyệt champion-lan, 30 ngày
W-003: sast/high, xin cuong, duyệt cuong, 30 ngày
W-004: sca/critical, xin cuong, duyệt champion-lan, 60 ngày
BLOCK  SEC-0005   high     W-002 không dùng được: loại "secret" không được xin ngoại lệ
BLOCK  SAST-0007  high     W-003 không dùng được: người xin tự duyệt chính mình
WAIVED SCA-0002   high     W-001 duyệt bởi champion-lan, hết hạn 2027-01-08
BLOCK  SCA-0006   critical W-004 không dùng được: hạn 60 ngày &gt; tối đa 14 ngày cho mức critical
== Q5: một PR sửa luật chấm chính nó (git THẬT, gitleaks 8.30.1 THẬT, token giả sinh lúc chạy; engine gate.mjs là MÔ PHỎNG)
gitleaks thấy 1 bí mật (luật github-pat) tại src/config.js:1
tệp PR đụng vào: gate.mjs, gates.yml, src/config.js
Cách 1 — chính sách đọc từ cây của PR       : WARN SEC-0001 (pr-secret) =&gt; XANH
Cách 2 — chính sách từ main, engine từ cây PR: WARN SEC-0001 (pr-secret) =&gt; XANH
Cách 3 — chính sách từ main, engine từ main : BLOCK SEC-0001 (pr-secret) =&gt; ĐỎ
== Q6: gói bằng chứng bị ghép (git, openssl, gitleaks THẬT; SCA MÔ PHỎNG; kẻ xấu CÓ khoá ký)
sca.json gốc của v1.1.0 ghi 1 critical; sca.json của v1.2.0 ghi 0 critical
ĐẠT  1 chữ ký manifest hợp lệ
ĐẠT  2 băm từng tệp khớp manifest
HỎNG 3 mọi tệp cùng một commit với manifest — khác commit: sca.json
ĐẠT  4 dựng lại từ commit ra đúng digest
== Q7: sổ cái nối băm bị viết lại toàn bộ (MÔ PHỎNG: sổ cái tự viết, tệp JSONL nối băm)
sổ gốc: {"ok":true}, băm cuối 29e95a77a46d6f6d… (đã ghim sang nơi khác)
sổ đã viết lại: {"ok":true}, băm cuối d3a0b48025401a68…
băm cuối trùng bản đã ghim? KHÔNG
== Q8: máy kiểm tin khoá công khai nằm TRONG gói (openssl THẬT; máy kiểm kiemGoi của lab 9.4 là MÔ PHỎNG)
openssl, khoá nằm trong gói (pubkey.pem)   : Signature Verified Successfully (mã thoát 0)
openssl, khoá đã ghim từ trước (pinned.pem): Signature Verification Failure (mã thoát 1)
máy kiểm tin khoá trong gói : []  (mảng rỗng = không bắt được gì)
máy kiểm đối chiếu khoá ghim : [KEY]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading a quiet rule as a safe system.</strong> A rule that stays silent can mean "nothing wrong" or "I could not see": a syntax it does not parse (Q1), a value that is unknown (Q2), a clean-looking file pasted from elsewhere (Q6), a key the sender brought along (Q8). Before choosing an answer ask: what input did the check really receive, who controls that input, and does it stop when the input is missing?</p></div>
<div class="note-ct"><p>Carry one question to cuongthai.com. GitHub Actions there only runs lint and typecheck, and deploys are the script <code>deploy-nha.sh</code> with secrets in <code>.env</code> on the VPS, so there is no gate, waiver or evidence bundle to attack yet. When the first automatic rule appears, ask the question of this chapter: when does it stay silent?</p></div>
<h3>📌 Next</h3>
<p>Chapter 10 turns findings into work that gets done: triage, patching deadlines and metrics.</p>
<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Conftest</span><span class="lc-sub">The tool behind questions 1 and 2: how policies are laid out, tested and run on config files.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">What a pull request can and cannot change in a workflow: the background of question 5.</span></span>
</a>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Open Policy Agent — documentation</span><span class="lc-sub">Rego, policy testing and how rules treat missing or unknown input.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.5 · Kiểm tra</span>
<h2>Một luật, một cổng hay một bằng chứng chỉ mạnh bằng việc nó làm gì khi nó không nhìn thấy</h2>
<p class="lead">Tám tình huống lấy từ bài 9.1 đến 9.4, theo đúng thứ tự đó. Mỗi câu đưa ra một luật, một plan, một bảng hay một kết quả, rồi hỏi nó thật sự chứng minh điều gì và bạn sẽ đổi gì. Bạn có 12 phút; nhắm 7/8, rồi đọc lại bài được nêu cho mỗi câu sai. Lab 9.4 là chỗ luyện tay, trang này là chỗ kiểm.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao chính sách (policy, luật viết thành mã) phải xử lý mọi cú pháp của tệp nó đọc, như dạng ngắn và dạng dài của ports trong Compose.</li>
<li>Tôi giải thích được vì sao luật phải đóng cửa (fail closed, từ chối) khi plan Terraform nói một giá trị chưa biết cho tới lúc apply.</li>
<li>Tôi giải thích được vì sao cùng một artifact (sản phẩm đã dựng) có thể qua cổng phát hành hôm nay mà hỏng hôm sau, dù mã không đổi.</li>
<li>Tôi soát được một ngoại lệ (waiver, sự miễn trừ có thời hạn) theo luật của nó: loại được phép, người duyệt khác người xin, độ dài nằm trong trần.</li>
<li>Tôi nói được vì sao cổng phải đọc chính sách và engine từ nhánh gốc, không đọc từ pull request đang bị chấm.</li>
<li>Tôi mở được một gói bằng chứng (evidence bundle, gói hồ sơ chứng minh cho một bản phát hành) và gọi tên phép kiểm bắt được tệp bị dán lẫn, sổ cái bị viết lại hay khoá công khai do chính gói mang theo.</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">9.1 · Viết</span><span class="lz-t">Luật là mã</span><span class="lz-d">Đọc mọi cú pháp, đọc cả "chưa biết", và có bài kiểm thử riêng.</span></div>
<div class="lz-step"><span class="lz-k">9.2 · Quyết</span><span class="lz-t">Cổng và ngoại lệ</span><span class="lz-d">Merge khác phát hành, ngoại lệ có trần, cổng không ai sửa được từ trong PR.</span></div>
<div class="lz-step"><span class="lz-k">9.3 · Chứng minh</span><span class="lz-t">Bằng chứng</span><span class="lz-d">Manifest có chữ ký, mọi thứ cùng một commit, điểm neo ngoài tệp.</span></div>
<div class="lz-step"><span class="lz-k">9.4 · Luyện</span><span class="lz-t">Lab 9</span><span class="lz-d">Máy chấm cố phá luật của bạn.</span></div></div>
<table><thead><tr><th>Câu hỏi</th><th>Nếu sai, đọc lại</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">9.1 — OPA, Rego và Conftest</a></td></tr>
<tr><td>3–5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2 — Cổng bảo mật</a></td></tr>
<tr><td>6–7</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-3-tuan-thu">9.3 — Bằng chứng tuân thủ từ đường ống</a></td></tr>
<tr><td>8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-9-4-lab">9.4 — Lab 9 (và 9.3 cho việc ghim khoá)</a></td></tr>
</tbody></table>
<h3>Cách các đáp án được kiểm</h3>
<p>Mọi đáp án được kiểm bằng một chương trình trong <code>chay/dso-9-5-quiz/</code>, dùng lại mã của bài 9.1 đến 9.4. Chạy thật: terraform 1.5.7 (plan của câu 2), git, gitleaks 8.30.1 (câu 5, 6), openssl (câu 6, 8). Mô phỏng, ghi MÔ PHỎNG trong output bên dưới: luật Compose (câu 1), luật Terraform (câu 2), máy quét lỗ hổng với mã DEMO giả thay cho CVE thật (câu 3, 6), engine của cổng (câu 4, 5), sổ cái (câu 7) và máy kiểm gói của lab (câu 8). Khối output bên dưới chép mọi dòng của <code>chay/dso-9-5-quiz/01-kiem-dap-an.txt</code>, là một lần chạy trên máy soạn (macOS arm64, Node 26.8.1); token giả của câu 5 sinh lúc chạy và không bao giờ được in ra.</p>
<div class="out">== Q1: luật Compose chỉ đọc cú pháp chuỗi, hay cả cú pháp dài? (MÔ PHỎNG: composeDeny của bài 9.1, không phải Conftest)
A  - "127.0.0.1:5432:5432"                       luật chỉ-đọc-chuỗi: im   luật đủ cả cú pháp dài: im
B  expose: ["5432"]                              luật chỉ-đọc-chuỗi: im   luật đủ cả cú pháp dài: im
C  target 5432, published 5433, không host_ip    luật chỉ-đọc-chuỗi: im   luật đủ cả cú pháp dài: KÊU
D  - "[::1]:5432:5432"                           luật chỉ-đọc-chuỗi: im   luật đủ cả cú pháp dài: im
== Q2: plan Terraform thật, dải nguồn chưa biết lúc plan (terraform 1.5.7 thật; luật là MÔ PHỎNG)
terraform_version=1.5.7, terraform_data.db_ingress_dynamic[0]
after.input.cidr_blocks         = [null]
after_unknown.input.cidr_blocks = [true]
luật cũ (chỉ bắt "0.0.0.0/0" viết sẵn)   : 0 vi phạm
luật có thêm nhánh "chưa biết" (đóng cửa): 1 vi phạm
== Q3: cùng một artifact, cổng phát hành, hai ngày khác nhau (SCA MÔ PHỎNG, mã DEMO-…; không phải CVE thật)
cổng phát hành, ngày 01/12                         artifact sha256:21fef74f947b: không phát hiện nào =&gt; XANH
cổng phát hành, ngày 08/12                         artifact sha256:21fef74f947b: BLOCK SCA-0101(critical), WARN SCA-0103(high) =&gt; ĐỎ
cổng phát hành, ngày 08/12, sau khi nâng demo-pdf  artifact sha256:ff984d559aa4: WARN SCA-0103(high) =&gt; XANH
== Q4: bốn ngoại lệ, cổng PR, ngày 2026-12-09 (MÔ PHỎNG: engine gate.mjs; phát hiện là dữ liệu mẫu)
W-001: sca/high, xin cuong, duyệt champion-lan, 30 ngày
W-002: secret/high, xin cuong, duyệt champion-lan, 30 ngày
W-003: sast/high, xin cuong, duyệt cuong, 30 ngày
W-004: sca/critical, xin cuong, duyệt champion-lan, 60 ngày
BLOCK  SEC-0005   high     W-002 không dùng được: loại "secret" không được xin ngoại lệ
BLOCK  SAST-0007  high     W-003 không dùng được: người xin tự duyệt chính mình
WAIVED SCA-0002   high     W-001 duyệt bởi champion-lan, hết hạn 2027-01-08
BLOCK  SCA-0006   critical W-004 không dùng được: hạn 60 ngày &gt; tối đa 14 ngày cho mức critical
== Q5: một PR sửa luật chấm chính nó (git THẬT, gitleaks 8.30.1 THẬT, token giả sinh lúc chạy; engine gate.mjs là MÔ PHỎNG)
gitleaks thấy 1 bí mật (luật github-pat) tại src/config.js:1
tệp PR đụng vào: gate.mjs, gates.yml, src/config.js
Cách 1 — chính sách đọc từ cây của PR       : WARN SEC-0001 (pr-secret) =&gt; XANH
Cách 2 — chính sách từ main, engine từ cây PR: WARN SEC-0001 (pr-secret) =&gt; XANH
Cách 3 — chính sách từ main, engine từ main : BLOCK SEC-0001 (pr-secret) =&gt; ĐỎ
== Q6: gói bằng chứng bị ghép (git, openssl, gitleaks THẬT; SCA MÔ PHỎNG; kẻ xấu CÓ khoá ký)
sca.json gốc của v1.1.0 ghi 1 critical; sca.json của v1.2.0 ghi 0 critical
ĐẠT  1 chữ ký manifest hợp lệ
ĐẠT  2 băm từng tệp khớp manifest
HỎNG 3 mọi tệp cùng một commit với manifest — khác commit: sca.json
ĐẠT  4 dựng lại từ commit ra đúng digest
== Q7: sổ cái nối băm bị viết lại toàn bộ (MÔ PHỎNG: sổ cái tự viết, tệp JSONL nối băm)
sổ gốc: {"ok":true}, băm cuối 29e95a77a46d6f6d… (đã ghim sang nơi khác)
sổ đã viết lại: {"ok":true}, băm cuối d3a0b48025401a68…
băm cuối trùng bản đã ghim? KHÔNG
== Q8: máy kiểm tin khoá công khai nằm TRONG gói (openssl THẬT; máy kiểm kiemGoi của lab 9.4 là MÔ PHỎNG)
openssl, khoá nằm trong gói (pubkey.pem)   : Signature Verified Successfully (mã thoát 0)
openssl, khoá đã ghim từ trước (pinned.pem): Signature Verification Failure (mã thoát 1)
máy kiểm tin khoá trong gói : []  (mảng rỗng = không bắt được gì)
máy kiểm đối chiếu khoá ghim : [KEY]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc "luật im lặng" thành "hệ thống an toàn".</strong> Một luật không kêu có thể nghĩa là "không có gì sai" hoặc "tôi không nhìn thấy": cú pháp nó không đọc được (câu 1), giá trị chưa biết (câu 2), tệp trông sạch dán từ nơi khác (câu 6), khoá do chính người gửi mang theo (câu 8). Trước khi chọn đáp án hãy hỏi: kiểm tra thật sự nhận được dữ liệu gì, ai kiểm soát dữ liệu đó, và nó có dừng lại khi thiếu dữ liệu không?</p></div>
<div class="note-ct"><p>Mang một câu hỏi về cuongthai.com. GitHub Actions ở đó chỉ chạy lint và typecheck, deploy là script <code>deploy-nha.sh</code> và bí mật nằm ở <code>.env</code> trên VPS, nên chưa có cổng, ngoại lệ hay gói bằng chứng nào để bị tấn công. Khi luật tự động đầu tiên xuất hiện, hãy hỏi câu của chương này: khi nào nó im lặng?</p></div>
<h3>📌 Tiếp theo</h3>
<p>Chương 10 biến các phát hiện thành việc được làm xong: phân loại, hạn vá và chỉ số.</p>
<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Conftest</span><span class="lc-sub">Công cụ đứng sau câu 1 và 2: cách đặt, kiểm thử và chạy chính sách trên tệp cấu hình.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Một pull request sửa được và không sửa được gì trong workflow: nền của câu 5.</span></span>
</a>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Open Policy Agent — documentation</span><span class="lc-sub">Rego, kiểm thử chính sách và cách luật xử lý đầu vào thiếu hoặc chưa biết.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A team rule for docker-compose only reads the short string form of ports (for example \"5432:5432\"). CI is green. Which service still publishes PostgreSQL to the host on all interfaces without anyone noticing?|||Luật docker-compose của đội chỉ đọc dạng chuỗi ngắn của ports (ví dụ \"5432:5432\"). CI xanh. Dịch vụ nào dưới đây vẫn công bố PostgreSQL ra máy chủ trên mọi giao diện mà không ai hay?",
            "options": [
              "ports: [\"127.0.0.1:5432:5432\"]|||ports: [\"127.0.0.1:5432:5432\"]",
              "expose: [\"5432\"] on the db service, and no ports key at all|||expose: [\"5432\"] ở dịch vụ db, và không có khoá ports nào",
              "ports: long form, target 5432, published 5433, no host_ip|||ports: dạng dài, target 5432, published 5433, không host_ip",
              "ports: [\"[::1]:5432:5432\"]|||ports: [\"[::1]:5432:5432\"]"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C. The long form without host_ip binds the host port on every interface, and a rule that only parses strings stays silent on it; the simulation (output below) shows the string-only rule quiet on all four while the rule that also reads the long form fires on C alone. A and D are bound to loopback (IPv4 and IPv6). B is the tempting one: expose only opens the port inside the Compose network and does not publish it to the host. Fix: one test case per syntax. Reread lesson 9.1.|||C. Dạng dài không có host_ip gắn cổng máy chủ trên mọi giao diện, còn luật chỉ đọc chuỗi thì im lặng; bản mô phỏng (output bên dưới) cho thấy luật chỉ-đọc-chuỗi im ở cả bốn mục, còn luật đọc thêm dạng dài chỉ kêu ở C. A và D gắn vào loopback (IPv4 và IPv6). B là phương án hấp dẫn nhất: expose chỉ mở cổng trong mạng của Compose, không công bố ra máy chủ. Cách sửa: mỗi cú pháp một ca kiểm thử. Đọc lại bài 9.1."
          },
          {
            "question": "A Terraform plan (JSON) shows, for a firewall rule whose source range is computed from another resource: after.input.cidr_blocks = [null] and after_unknown.input.cidr_blocks = [true]. The rule \"deny when cidr_blocks contains 0.0.0.0/0\" reports 0 violations. What should the policy do?|||Một plan Terraform (JSON) cho luật tường lửa có dải nguồn tính ra từ tài nguyên khác ghi: after.input.cidr_blocks = [null] và after_unknown.input.cidr_blocks = [true]. Luật \"từ chối khi cidr_blocks chứa 0.0.0.0/0\" báo 0 vi phạm. Chính sách nên làm gì?",
            "options": [
              "Also fail when the source range is unknown at plan time|||Cũng từ chối khi dải nguồn chưa biết lúc plan",
              "Pass it: null is not 0.0.0.0/0, so nothing is open|||Cho qua: null không phải 0.0.0.0/0 nên chưa có gì bị mở",
              "Check it after terraform apply on the real state instead, because plans are unreliable|||Kiểm sau terraform apply trên trạng thái thật, vì plan không đáng tin",
              "Pass it but print a warning, because unknown values are common in plans|||Cho qua nhưng in cảnh báo, vì giá trị chưa biết rất hay gặp trong plan"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A. The plan cannot say what the range will be, so a rule that only recognises a written 0.0.0.0/0 sees nothing (output below: old rule 0 violations, rule with the \"unknown\" branch 1). A gate has to fail closed when it cannot see. B reads \"unknown\" as \"safe\". C checks only after the port may already be open. D is tempting but a warning nobody reads is the same as a pass. Reread lesson 9.1 (Terraform plan).|||A. Plan không nói được dải sẽ là gì, nên luật chỉ nhận ra chuỗi 0.0.0.0/0 viết sẵn thì không thấy gì (output bên dưới: luật cũ 0 vi phạm, luật có thêm nhánh \"chưa biết\" báo 1). Cổng phải đóng cửa khi không nhìn thấy. B đọc \"chưa biết\" thành \"an toàn\". C chỉ kiểm khi cổng có thể đã mở. D hấp dẫn nhưng một cảnh báo không ai đọc thì cũng như cho qua. Đọc lại bài 9.1 (phần plan Terraform)."
          },
          {
            "question": "On 1 Dec the release gate was green for artifact sha256:21fef74f947b. On 8 Dec, same artifact, same commit, the gate is red: BLOCK SCA-0101 (critical). A colleague says the scanner is flaky and wants to rerun until it passes. What is the right reading and the right first action?|||Ngày 01/12 cổng phát hành xanh cho artifact sha256:21fef74f947b. Ngày 08/12, cùng artifact, cùng commit, cổng đỏ: BLOCK SCA-0101 (critical). Đồng nghiệp bảo máy quét chập chờn và muốn chạy lại tới khi qua. Cách đọc đúng và việc đầu tiên cần làm là gì?",
            "options": [
              "Rerun until green: neither the code nor the artifact changed, so the red result must be noise|||Chạy lại tới khi xanh: cả mã lẫn artifact đều không đổi nên kết quả đỏ chỉ là nhiễu",
              "Point the scanner at the advisory database of 1 Dec, so that the result matches the first run|||Trỏ máy quét về cơ sở dữ liệu tư vấn của ngày 01/12, để kết quả khớp với lần chạy đầu",
              "Request a waiver so it ships today, even though a patched version exists|||Xin ngoại lệ để phát hành ngay hôm nay, dù đã có bản vá",
              "New knowledge, not noise: upgrade the dependency, rebuild, release the new digest|||Đây là hiểu biết mới, không phải nhiễu: nâng gói, dựng lại, phát hành digest mới"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D. The code did not change, the world's knowledge did: the same lockfile is judged with the advisories known on the day of the check (output below: green on 1 Dec, BLOCK on 8 Dec, and green again for the rebuilt artifact with another digest). A treats a true alarm as noise; B blinds the gate; C is possible later, but with a fix available the waiver is the weaker choice, and it has a cap and a second approver. Reread lesson 9.2.|||D. Mã không đổi, hiểu biết của thế giới đổi: cùng một lockfile được chấm bằng các tư vấn đã biết vào ngày kiểm (output bên dưới: xanh ngày 01/12, BLOCK ngày 08/12, rồi xanh lại cho artifact dựng lại với digest khác). A coi báo động thật là nhiễu; B bịt mắt cổng; C làm được về sau, nhưng khi đã có bản vá thì ngoại lệ là lựa chọn yếu hơn, và nó có trần ngày cùng người duyệt thứ hai. Đọc lại bài 9.2."
          },
          {
            "question": "Gate policy (illustrative numbers of the course): secrets cannot be waived; requester and approver must differ; maximum waiver length is 14 days for critical and 30 for high. The PR gate sees four waivers (W-001 sca/high, cuong asks, champion-lan approves, 30 days; W-002 secret/high, cuong asks, champion-lan approves, 30 days; W-003 sast/high, cuong asks and approves, 30 days; W-004 sca/critical, cuong asks, champion-lan approves, 60 days). Which waiver does the gate accept?|||Chính sách cổng (số minh hoạ của khoá): bí mật không được xin ngoại lệ; người xin và người duyệt phải khác nhau; ngoại lệ dài tối đa 14 ngày cho critical và 30 ngày cho high. Cổng PR thấy bốn ngoại lệ (W-001 sca/high, cuong xin, champion-lan duyệt, 30 ngày; W-002 secret/high, cuong xin, champion-lan duyệt, 30 ngày; W-003 sast/high, cuong vừa xin vừa duyệt, 30 ngày; W-004 sca/critical, cuong xin, champion-lan duyệt, 60 ngày). Cổng chấp nhận ngoại lệ nào?",
            "options": [
              "W-002: it is only a test key and the reason is written down|||W-002: chỉ là khoá thử và lý do đã được ghi",
              "W-001: a high, a different approver, a length inside the cap|||W-001: mức high, người duyệt khác, độ dài nằm trong trần",
              "W-003: it states a clear reason (\"urgent, fix later\")|||W-003: có lý do rõ ràng (\"gấp, sửa sau\")",
              "W-004: a champion approved it and a critical deserves the longest waiver|||W-004: champion đã duyệt và lỗi critical đáng được ngoại lệ dài nhất"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B. Output below: only W-001 is WAIVED. W-002 is refused because the category \"secret\" cannot be waived (a leaked secret is revoked, not accepted), W-003 because the requester approved their own request, W-004 because 60 days is above the 14-day cap for critical. D is the tempting one: the cap is shorter, not longer, for worse findings. The numbers are the course's illustration, not an industry standard. Reread lesson 9.2.|||B. Output bên dưới: chỉ W-001 được WAIVED. W-002 bị từ chối vì loại \"secret\" không được xin ngoại lệ (bí mật lộ thì thu hồi chứ không \"chấp nhận\"), W-003 vì người xin tự duyệt chính mình, W-004 vì 60 ngày vượt trần 14 ngày của critical. D là phương án hấp dẫn nhất: lỗi càng nặng thì trần càng ngắn chứ không dài. Các con số là minh hoạ của khoá, không phải chuẩn ngành. Đọc lại bài 9.2."
          },
          {
            "question": "A pull request adds a file with a secret and, in the same PR, edits the rules that grade it (a commit lowers the secret rule from block to warn, another edits the gate engine). Which setup keeps the PR gate red?|||Một pull request thêm tệp có bí mật và, trong cùng PR, sửa luật chấm chính nó (một commit hạ luật bí mật từ block xuống warn, một commit khác sửa engine của cổng). Cách thiết lập nào giữ cổng PR đỏ?",
            "options": [
              "Read both policy and engine from main, with security owners reviewing those paths|||Đọc cả chính sách lẫn engine từ main, và đội security duyệt các đường dẫn đó",
              "Read gates.yml from the PR tree, so that the rules always ship together with the change|||Đọc gates.yml từ cây của PR, để luật luôn đi cùng với thay đổi mà nó chấm",
              "Read gates.yml from main but run the engine from the PR tree, so contributors can improve it|||Đọc gates.yml từ main nhưng chạy engine từ cây của PR, để người đóng góp cải tiến được",
              "Protect only gates.yml with CODEOWNERS and leave the engine file open to any PR|||Chỉ bảo vệ gates.yml bằng CODEOWNERS và để tệp engine mở cho mọi PR"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A. Output below (real git and gitleaks, simulated engine): policy from the PR tree gives GREEN, policy from main with the engine from the PR tree is still GREEN, and only policy and engine both from main stay RED. C is the tempting half-fix: the policy is safe but the engine is code the PR controls. D leaves exactly that engine open. Reread lesson 9.2 (a gate that edits itself).|||A. Output bên dưới (git và gitleaks thật, engine mô phỏng): chính sách từ cây PR cho XANH, chính sách từ main nhưng engine từ cây PR vẫn XANH, chỉ khi cả chính sách lẫn engine từ main mới còn ĐỎ. C là cách sửa nửa vời hấp dẫn: chính sách an toàn nhưng engine là mã mà PR kiểm soát. D để mở đúng cái engine đó. Đọc lại bài 9.2 (cổng tự sửa chính mình)."
          },
          {
            "question": "An evidence bundle for release v1.1.0 (which had 1 critical finding) is shown to an auditor. Its sca.json says 0 critical. The signature verifies with the pinned key, every file hash matches the manifest and rebuilding from the commit gives the same digest. Which extra check exposes the forgery?|||Gói bằng chứng của bản phát hành v1.1.0 (bản có 1 phát hiện critical) được đưa cho kiểm toán viên. sca.json trong gói ghi 0 critical. Chữ ký xác minh được bằng khoá đã ghim, mọi băm tệp khớp manifest và dựng lại từ commit ra đúng digest. Phép kiểm bổ sung nào lật tẩy việc làm giả?",
            "options": [
              "Recompute every file hash with a longer algorithm such as SHA-512 and compare again|||Tính lại mọi băm tệp bằng thuật toán dài hơn như SHA-512 rồi so lại lần nữa",
              "Compare file modification times: a newer sca.json means a newer scan|||So thời điểm sửa tệp: sca.json mới hơn nghĩa là quét mới hơn",
              "Verify the signature a second time with the same pinned key|||Xác minh chữ ký lần thứ hai bằng cùng khoá đã ghim",
              "Check that every file names the same commit as the manifest and the release|||Kiểm mọi tệp đều ghi cùng commit với manifest và bản phát hành"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D. In the run below the forger holds the signing key, pastes the clean sca.json of v1.2.0 into the v1.1.0 bundle, recomputes the manifest and signs it: checks 1, 2 and 4 pass, and only check 3 fails (\"khác commit: sca.json\", i.e. a different commit). A and C repeat checks that already passed; B relies on a field the forger controls. A signature proves who signed, not that the contents belong together. Reread lesson 9.3.|||D. Trong lần chạy bên dưới, kẻ làm giả có khoá ký, dán sca.json sạch của v1.2.0 vào gói v1.1.0, tính lại manifest rồi ký: các phép 1, 2 và 4 đều đạt, chỉ phép 3 hỏng (\"khác commit: sca.json\"). A và C lặp lại phép kiểm đã đạt; B dựa vào trường mà kẻ làm giả tự đặt được. Chữ ký chứng minh ai ký, không chứng minh các nội dung thuộc về nhau. Đọc lại bài 9.3."
          },
          {
            "question": "The auditor runs the verifier on the deploy ledger (each line stores the hash of the previous line) and gets {\"ok\":true}. A person with write access to the whole file may have changed the reviewer on line 1. Does ok:true prove the ledger is untouched, and what do you do?|||Kiểm toán viên chạy máy kiểm trên sổ cái deploy (mỗi dòng lưu băm của dòng trước) và nhận {\"ok\":true}. Người có quyền ghi cả tệp có thể đã đổi người duyệt ở dòng 1. ok:true có chứng minh sổ cái còn nguyên không, và bạn làm gì?",
            "options": [
              "Yes: each line stores the hash of the previous line, so any edit on line 1 would break the chain|||Có: mỗi dòng lưu băm của dòng trước, nên mọi sửa đổi ở dòng 1 đều làm đứt chuỗi băm",
              "No: whoever can write the file can recompute every hash; compare with a pinned copy|||Không: ai ghi được tệp thì tính lại được mọi băm; so với bản ghim ở nơi khác",
              "No: switch the chain to a longer hash such as SHA-512|||Không: đổi chuỗi sang băm dài hơn như SHA-512",
              "Yes, provided the verifier gives the same answer when run twice|||Có, miễn là máy kiểm cho cùng kết quả khi chạy hai lần"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B. Output below: after the whole chain is rewritten the verifier still says ok:true, but the last hash differs from the one pinned earlier. A hash chain detects a partial edit, not a complete rewrite by someone who can write everything; the anchor must live somewhere that person cannot write (another system, a signed note, a release record). C changes the length, not who holds the pen; D repeats the same blind check. Reread lesson 9.3.|||B. Output bên dưới: sau khi viết lại cả chuỗi, máy kiểm vẫn báo ok:true nhưng băm cuối khác bản đã ghim từ trước. Chuỗi băm phát hiện sửa một phần chứ không phát hiện viết lại toàn bộ bởi người ghi được mọi thứ; điểm neo phải nằm ở nơi người đó không ghi được (hệ thống khác, ghi chú có ký, hồ sơ phát hành). C đổi độ dài chứ không đổi người cầm bút; D lặp lại cùng một phép kiểm mù. Đọc lại bài 9.3."
          },
          {
            "question": "In the lab 9.4 starter, the bundle checker reads pubkey.pem from inside the bundle and verifies the signature with it. A stranger builds a clean bundle (0 critical), signs it with their own key and ships their own pubkey.pem. The checker reports nothing. What is the fix?|||Trong mã khởi đầu của lab 9.4, máy kiểm gói đọc pubkey.pem nằm TRONG gói và xác minh chữ ký bằng nó. Một người lạ dựng gói sạch (0 critical), ký bằng khoá của họ và kèm pubkey.pem của họ. Máy kiểm không báo gì. Cách sửa là gì?",
            "options": [
              "Sign the bundle twice with two keys and ship both public keys inside it|||Ký gói hai lần bằng hai khoá và kèm cả hai khoá công khai trong gói",
              "Move pubkey.pem to a subfolder of the same bundle|||Chuyển pubkey.pem vào một thư mục con của chính gói",
              "Compare the key with a fingerprint pinned outside the bundle|||So khoá với dấu vân tay đã ghim ở ngoài gói",
              "Encrypt manifest.sig so that strangers cannot read it|||Mã hoá manifest.sig để người lạ không đọc được"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C. Output below (real openssl): with the key inside the bundle the stranger's signature gives \"Signature Verified Successfully\"; with the pinned key it gives \"Signature Verification Failure\"; the starter checker returns [] and the checker that compares the pinned fingerprint returns [KEY]. A and B still trust keys shipped by the sender; D hides a signature that is not secret anyway. A signature proves \"someone with this key signed\", so the question is whose key it is, and that must be decided before the bundle arrives. Reread lessons 9.3 and 9.4.|||C. Output bên dưới (openssl thật): với khoá nằm trong gói, chữ ký của người lạ cho \"Signature Verified Successfully\"; với khoá đã ghim thì cho \"Signature Verification Failure\"; máy kiểm khởi đầu trả [] còn máy kiểm so dấu vân tay đã ghim trả [KEY]. A và B vẫn tin khoá do người gửi mang theo; D giấu một chữ ký vốn không bí mật. Chữ ký chỉ chứng minh \"ai đó có khoá này đã ký\", nên câu hỏi là khoá này của ai, và điều đó phải được quyết định trước khi gói tới. Đọc lại bài 9.3 và 9.4."
          }
        ]
      },
    },
  ],
};
