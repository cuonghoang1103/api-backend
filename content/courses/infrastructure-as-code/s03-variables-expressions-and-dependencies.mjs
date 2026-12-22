/**
 * infrastructure-as-code — Chapter 3 — Variables, expressions and dependencies / Chương 3 — Biến, biểu thức và phụ thuộc
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T13:03. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 3 — Variables, expressions and dependencies|||Chương 3 — Biến, biểu thức và phụ thuộc",
  description: "Viết cấu hình linh hoạt mà vẫn đọc được.",
  lessons: [
    {
      title: "3.1 — Input variables, validation, sensitive values and tfvars|||3.1 — Biến đầu vào, kiểm tra hợp lệ, giá trị nhạy cảm và tfvars",
      slug: "iac-3-1-bien",
      type: "LESSON",
      isFreePreview: true,
      description: "Khai biến có kiểu và luật kiểm, hiểu thứ tự ưu tiên giá trị, biết sensitive không phải mã hoá, và tách tfvars theo môi trường mà không áp nhầm lên state khác.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · Input variables</span>
<h2>A good variable rejects bad values by itself, while sensitive only masks the screen and stores nothing safely</h2>
<p class="lead">One configuration has to build both dev and prod, and a typo must be stopped before infrastructure changes. After this lesson you can declare variables with types and rules, know which value wins when several places set it, point to every place a password ends up, and split values per environment without shooting yourself in the foot.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3 — Variables, outputs and modules</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4 — State</a>: a <code>variable</code> is a parameter, each environment gets a <code>.tfvars</code> file (a file of variable values), <code>validation</code> blocks bad values with your own message, and <code>sensitive</code> hides nothing in state. This lesson does not repeat that AWS example. It goes deep on precedence, the limits of rules, the ways secrets leak, and the trap when switching environments. You can follow it without the AWS course.</p></div>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a> and the types from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">lesson 2.2</a>. No cloud account. All output comes from Terraform <strong>1.5.7</strong> (an old release) on the authoring machine; newer releases differ in a few points, and the lesson says where.</p>

<h3>A variable is an order slip: some boxes are mandatory, some are pre-filled</h3>
<p>Picture a food stall with an order slip. The "dish" box must be filled in. Leave "spiciness" empty and you get medium. Write "500 portions" and the cashier asks again before the kitchen starts. The recipe stays the same; only the slip changes.</p>
<p>Terraform <strong>input variables</strong> are the boxes on that slip. You declare them with a <code>variable</code> block and read them as <code>var.name</code>.</p>
<table>
<thead><tr><th>Argument</th><th>Meaning</th><th>On the slip</th></tr></thead>
<tbody>
<tr><td><code>type</code></td><td>Type of the value. Wrong and not convertible means stop.</td><td>Numbers-only box</td></tr>
<tr><td><code>default</code></td><td>Used when nobody fills it in. <strong>No default means the variable is required.</strong></td><td>"Medium" pre-printed</td></tr>
<tr><td><code>description</code></td><td>Explains the variable to whoever uses the configuration.</td><td>Small print under the box</td></tr>
<tr><td><code>validation</code></td><td>Your own rule, with an error message.</td><td>The cashier asking again</td></tr>
<tr><td><code>sensitive</code></td><td>Masks the value in most screen output.</td><td>Covering the keypad while typing a PIN</td></tr>
<tr><td><code>nullable</code></td><td>Whether <code>null</code> (no value) may be assigned. Allowed by default.</td><td>Whether the box may be struck out</td></tr>
</tbody>
</table>
<p>Newer releases also have <code>ephemeral</code> (the value lives only while Terraform runs), available since Terraform 1.10. The section on <code>sensitive</code> below comes back to it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Collect the value</span><span class="lz-d">From default, environment variable, tfvars file or command line.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Convert the type</span><span class="lz-d">The text "abc" in a number box stops here.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">validation</span><span class="lz-d">Right type but wrong meaning (port 99999) is blocked.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">precondition, check</span><span class="lz-d">Rules that need several variables at once.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">apply</span><span class="lz-d">Only now does infrastructure change.</span></div>
</div>

<h3>Step by step: a LabFlow configuration that takes values from outside</h3>
<p>Create <code>iac-lab/bien</code> with the five files below. <code>terraform_data</code> is a built-in resource that only records values in state (the ledger of what Terraform manages), so it costs nothing and needs no network.</p>
<pre><code class="language-bash">cd iac-lab
mkdir -p bien
cd bien</code></pre>
<p>File <code>variables.tf</code>:</p>
<pre><code class="language-text">variable "environment" {
  description = "Which environment this run builds: dev or prod"
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "The environment must be &#92;"dev&#92;" or &#92;"prod&#92;"."
  }
}

variable "replicas" {
  description = "How many API containers"
  type        = number
  default     = 1

  validation {
    condition     = var.replicas &gt;= 1 &amp;&amp; var.replicas &lt;= 5 &amp;&amp; floor(var.replicas) == var.replicas
    error_message = "The replicas value must be a whole number from 1 to 5."
  }
}

variable "services" {
  description = "Public services, keyed by subdomain"
  type = map(object({
    port      = number
    memory_mb = optional(number, 256)
  }))
  default = {
    web = { port = 3000 }
    api = { port = 4000, memory_mb = 512 }
  }

  validation {
    condition     = alltrue([for s in values(var.services) : s.port &gt;= 1 &amp;&amp; s.port &lt;= 65535])
    error_message = "Every port must be between 1 and 65535."
  }

  validation {
    condition     = alltrue([for name in keys(var.services) : can(regex("^[a-z][a-z0-9-]*$", name))])
    error_message = "Service names may use only lowercase letters, digits and hyphens."
  }
}

variable "backup_bucket" {
  description = "Bucket that receives database backups"
  type        = string
}

variable "db_password" {
  description = "Password of the application database user"
  type        = string
  sensitive   = true
  nullable    = false

  validation {
    condition     = length(var.db_password) &gt;= 16
    error_message = "The database password needs at least 16 characters."
  }
}</code></pre>
<p>File <code>main.tf</code> (the <code>precondition</code> and <code>check</code> blocks are explained later):</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

resource "terraform_data" "service" {
  for_each = var.services

  input = {
    name      = "labflow-&#36;{var.environment}-&#36;{each.key}"
    port      = each.value.port
    memory_mb = each.value.memory_mb
    replicas  = each.key == "api" ? var.replicas : 1
  }
}

resource "terraform_data" "backup" {
  input = var.backup_bucket

  lifecycle {
    precondition {
      condition     = endswith(var.backup_bucket, "-&#36;{var.environment}")
      error_message = "Bucket &#36;{var.backup_bucket} does not belong to environment &#36;{var.environment}."
    }
  }
}

resource "terraform_data" "db_user" {
  input = {
    user     = "labflow_app"
    password = var.db_password
  }
}

check "prod_has_two_api" {
  assert {
    condition     = var.environment != "prod" || var.replicas &gt;= 2
    error_message = "Production runs a single API container."
  }
}</code></pre>
<p>File <code>outputs.tf</code>:</p>
<pre><code class="language-text">output "service_names" {
  value = [for s in terraform_data.service : s.output.name]
}

output "database_url" {
  value     = "postgresql://labflow_app:&#36;{var.db_password}@db:5432/labflow"
  sensitive = true
}</code></pre>
<p>File <code>dev.tfvars</code>:</p>
<pre><code class="language-text">environment   = "dev"
backup_bucket = "labflow-backup-dev"</code></pre>
<p>File <code>prod.tfvars</code>:</p>
<pre><code class="language-text">environment   = "prod"
replicas      = 2
backup_bucket = "labflow-backup-prod"

services = {
  web = { port = 3000, memory_mb = 512 }
  api = { port = 4000, memory_mb = 1024 }
}</code></pre>
<p>Three variables have no <code>default</code>: <code>environment</code>, <code>backup_bucket</code>, <code>db_password</code>. Run without giving any value:</p>
<pre><code class="language-bash">terraform init
terraform plan -input=false</code></pre>
<div class="out">$ terraform plan -input=false

Error: No value for required variable

  on variables.tf line 1:
   1: variable "environment" {

The root module input variable "environment" is not set, and has no default
value. Use a -var or -var-file command line argument to provide a value for
this variable.
…
[exit 1]</div>
<p><code>-input=false</code> means "do not ask me". Without it, in an interactive run, Terraform stops and prompts for each missing variable. Nobody can answer in CI (automated runs), so always keep <code>-input=false</code> there.</p>
<p>Giving or withholding a <code>default</code> is a safety decision. A default of 1 for <code>replicas</code> (number of API containers) is reasonable. <code>environment</code> <em>deliberately</em> has none: nobody should build "some environment" by accident.</p>
<p><strong><code>null</code> and <code>nullable</code>.</strong> What happens when you assign <code>null</code>? A small experiment: <code>a</code> and <code>b</code> both default to <code>"x"</code>, only <code>b</code> has <code>nullable = false</code>, and <code>n.tfvars</code> assigns <code>null</code> to both.</p>
<div class="out">$ terraform plan -var-file=n.tfvars

Changes to Outputs:
  + a = "a is null"
  + b = "x"
…</div>
<p><code>a</code> really receives <code>null</code>, wiping out the default. <code>b</code> refuses <code>null</code> and falls back to the default. When later code always needs a real value, set <code>nullable = false</code>.</p>

<h3>Set in several places: who wins?</h3>
<p>A variable can be set in six kinds of places. An upper layer overrides the ones below:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">strongest</span><span class="lz-v"><code>-var</code> and <code>-var-file</code> on the command line; the later one beats the earlier one.</span></div>
<div class="lz-layer"><span class="lz-k">auto-loaded</span><span class="lz-v"><code>*.auto.tfvars</code> and <code>*.auto.tfvars.json</code>, in lexical order of file names.</span></div>
<div class="lz-layer"><span class="lz-k">auto-loaded</span><span class="lz-v"><code>terraform.tfvars.json</code></span></div>
<div class="lz-layer"><span class="lz-k">auto-loaded</span><span class="lz-v"><code>terraform.tfvars</code></span></div>
<div class="lz-layer"><span class="lz-k">environment</span><span class="lz-v">Environment variable <code>TF_VAR_name</code>.</span></div>
<div class="lz-layer"><span class="lz-k">weakest</span><span class="lz-v"><code>default</code> in the <code>variable</code> block.</span></div>
</div>
<p>A file with any other name (such as <code>dev.tfvars</code>) is <strong>not</strong> loaded automatically; you must pass it with <code>-var-file</code>. Do not trust memory, measure. One variable <code>tier</code>, adding one source at a time, then asking <code>terraform console</code> (a place to try expressions). The command below is one such question; the table after it was recorded by the lesson script from nine real questions, each adding one source:</p>
<pre><code class="language-bash">echo 'var.tier' | TF_VAR_tier=from-env terraform console</code></pre>
<div class="out">1. default only                              =&gt; "from-default"
2. + TF_VAR_tier                             =&gt; "from-env"
3. + terraform.tfvars                        =&gt; "from-terraform.tfvars"
4. + terraform.tfvars.json                   =&gt; "from-terraform.tfvars.json"
5. + a.auto.tfvars                           =&gt; "from-a.auto.tfvars"
6. + b.auto.tfvars                           =&gt; "from-b.auto.tfvars"
7. + -var-file=x.tfvars                      =&gt; "from-var-file"
8. -var-file=x.tfvars then -var              =&gt; "from-var"
9. -var then -var-file=x.tfvars              =&gt; "from-var-file"</div>
<p>Lines 8 and 9 show that <code>-var</code> and <code>-var-file</code> are equals: the later one wins. Also, a map or object is <em>replaced as a whole</em>, never merged. When <code>prod.tfvars</code> writes <code>services</code>, the whole default map is gone.</p>
<p><strong>What if the variable name is misspelled?</strong> Declare <code>region</code> but give a value to <code>regoin</code>, three ways:</p>
<div class="out">$ terraform plan -var-file=x.tfvars

Changes to Outputs:
  + region = "sgp"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.

Warning: Value for undeclared variable

The root module does not declare a variable named "regoin" but a value was
found in file "x.tfvars". If you meant to use this value, add a "variable"
…</div>
<div class="out">$ terraform plan -var regoin=hkg

Error: Value for undeclared variable

A variable named "regoin" was assigned on the command line, but the root
module does not declare a variable of that name. To use this value, add a
"variable" block to the configuration.
[exit 1]</div>
<div class="out">$ TF_VAR_regoin=hkg terraform plan

Changes to Outputs:
  + region = "sgp"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.
[exit 0]</div>
<table>
<thead><tr><th>How the value arrives</th><th>Wrong name gives</th><th>Value used</th></tr></thead>
<tbody>
<tr><td>tfvars file</td><td>A warning, still runs (exit code 0)</td><td>default <code>sgp</code></td></tr>
<tr><td><code>-var</code></td><td>An error, stops</td><td>nothing runs</td></tr>
<tr><td><code>TF_VAR_</code></td><td><strong>Total silence</strong></td><td>default <code>sgp</code></td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — assuming a variable is set because "there was no error".</strong> In CI, values often travel through <code>TF_VAR_</code>. One wrong letter and Terraform quietly uses the <code>default</code>. Avoid it: give important variables <em>no default</em> (missing becomes an immediate error), and read the actual number in the plan. Names are case-sensitive: <code>TF_VAR_Region</code> is not <code>TF_VAR_region</code> on Linux and macOS.</p></div>

<h3>validation: the cashier asks again before the kitchen starts</h3>
<p>A <strong>validation</strong> block sits inside <code>variable</code> and has a <code>condition</code> (an expression that must be <code>true</code>) and an <code>error_message</code> (printed when it is <code>false</code>). A variable may have several. Three common tools:</p>
<ul>
<li><code>contains(["dev", "prod"], var.environment)</code>: only values on an allow list.</li>
<li><code>can(regex("^[a-z][a-z0-9-]*$", name))</code>: <code>regex</code> (a text pattern) errors when it does not match, and <code>can</code> turns that error into <code>false</code>.</li>
<li><code>alltrue([for s in values(var.services) : s.port &lt;= 65535])</code>: every element must pass, like JavaScript's <code>every</code>.</li>
</ul>
<p>First, <code>validate</code> never sees the values you are going to pass:</p>
<div class="out">$ terraform validate
Success! The configuration is valid.
[exit 0]</div>
<p>Values are checked only by <code>plan</code> or <code>apply</code>. Set a <em>fake</em> lab password, then mistype the environment name:</p>
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-Passw0rd-123456
terraform plan -var-file=dev.tfvars -var environment=production</code></pre>
<div class="out">$ TF_VAR_db_password=lab-only-Passw0rd-123456 terraform plan -var-file=dev.tfvars -var environment=production

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create
…
Terraform planned the following actions, but then encountered a problem:
…
Error: Invalid value for variable

  on variables.tf line 1:
   1: variable "environment" {
    ├────────────────
    │ var.environment is "production"

The environment must be "dev" or "prod".

This was checked by the validation rule at variables.tf:5,3-13.
[exit 1]</div>
<p>Notice "planned the following actions, but then encountered a problem": the plan printed above it is <em>incomplete</em>, never approve from it. The command ends with exit code 1 and nothing is created. Now make three mistakes at once:</p>
<pre><code class="language-bash">terraform plan -var-file=dev.tfvars -var replicas=2.5 -var 'services={Web={port=99999}}'</code></pre>
<div class="out">…
Error: Invalid value for variable

  on variables.tf line 11:
  11: variable "replicas" {
    ├────────────────
    │ var.replicas is 2.5

The replicas value must be a whole number from 1 to 5.

This was checked by the validation rule at variables.tf:16,3-13.

Error: Invalid value for variable

  on variables.tf line 22:
  22: variable "services" {
    ├────────────────
    │ var.services is map of object with 1 element

Every port must be between 1 and 65535.

This was checked by the validation rule at variables.tf:33,3-13.

Error: Invalid value for variable

  on variables.tf line 22:
  22: variable "services" {
    ├────────────────
    │ var.services is map of object with 1 element

Service names may use only lowercase letters, digits and hyphens.

This was checked by the validation rule at variables.tf:38,3-13.
[exit 1]</div>
<p>All three rules report in one run. Port 99999, which slipped past type checking in lesson 2.2, is now blocked. Write <code>error_message</code> for a teammate at 11 p.m.: say <em>what a valid value looks like</em>, not just "invalid value".</p>
<p><strong>Rules for a value that may be <code>null</code>.</strong> "Empty is fine, otherwise longer than 5" looks natural with <code>||</code> (or):</p>
<div class="out">…
Error: Invalid function argument

  on main.tf line 6, in variable "alert_email":
   6:     condition     = var.alert_email == null || length(var.alert_email) &gt; 5
    ├────────────────
    │ while calling length(value)
    │ var.alert_email is null

Invalid value for "value" parameter: argument must not be null.
[exit 1]</div>
<p>On 1.5.7, <code>||</code> evaluates <em>both sides</em> even when the first is already true, so <code>length(null)</code> blows up. The 1.12.0 changelog records that logical operators can now short-circuit (stop early). The form that also works on old releases is the conditional operator:</p>
<pre><code class="language-text">condition = var.alert_email == null ? true : length(var.alert_email) &gt; 5</code></pre>
<div class="out">$ terraform plan

No changes. Your infrastructure matches the configuration.
…</div>

<h3>Rules that need two variables: precondition and check</h3>
<p>You want: "the backup bucket must belong to this environment". That rule touches two variables. Try writing it in <code>validation</code> (in a scratch folder that also has an <code>environment</code> variable defaulting to <code>"dev"</code>):</p>
<pre><code class="language-text">variable "backup_bucket" {
  type    = string
  default = "labflow-backup-prod"

  validation {
    condition     = endswith(var.backup_bucket, "-&#36;{var.environment}")
    error_message = "Wrong bucket."
  }
}</code></pre>
<pre><code class="language-bash">terraform init
terraform validate</code></pre>
<div class="out">$ terraform validate

Error: Invalid reference in variable validation

  on main.tf line 11, in variable "backup_bucket":
  11:     condition     = endswith(var.backup_bucket, "-&#36;{var.environment}")

The condition for variable "backup_bucket" can only refer to the variable
itself, using var.backup_bucket.
[exit 1]</div>
<p>Before Terraform 1.9, a <code>condition</code> could mention only its own variable. Since 1.9.0 (per the changelog) it may reference other variables. A client project may still pin an old release, so learn the way that works from 1.5: a <strong>precondition</strong> inside a resource's <code>lifecycle</code> block. It is already in <code>main.tf</code>. Deliberately take the dev values but point at the prod bucket:</p>
<pre><code class="language-bash">terraform plan -var-file=dev.tfvars -var backup_bucket=labflow-backup-prod</code></pre>
<div class="out">…
Error: Resource precondition failed

  on main.tf line 21, in resource "terraform_data" "backup":
  21:       condition     = endswith(var.backup_bucket, "-&#36;{var.environment}")
    ├────────────────
    │ var.backup_bucket is "labflow-backup-prod"
    │ var.environment is "dev"

Bucket labflow-backup-prod does not belong to environment dev.
[exit 1]</div>
<p>This is the most expensive kind of mistake: every value is "valid" on its own and wrong only in combination. A <code>check</code> block, by contrast, only <em>reminds</em>. Run prod with one container:</p>
<pre><code class="language-bash">terraform plan -var-file=prod.tfvars -var replicas=1</code></pre>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.
…
Warning: Check block assertion failed

  on main.tf line 36, in check "prod_has_two_api":
  36:     condition     = var.environment != "prod" || var.replicas &gt;= 2
    ├────────────────
    │ var.environment is "prod"
    │ var.replicas is 1

Production runs a single API container.
[exit 0]</div>
<p>Only a <code>Warning</code>, exit code still 0, so CI stays green. Choose by severity:</p>
<table>
<thead><tr><th>Tool</th><th>Where it lives</th><th>Checks</th><th>When it fails</th></tr></thead>
<tbody>
<tr><td><code>validation</code></td><td>inside <code>variable</code></td><td>One input value</td><td>Blocks</td></tr>
<tr><td><code>precondition</code></td><td>in the <code>lifecycle</code> of a resource or data source; or in an output</td><td>Relations between values</td><td>Blocks</td></tr>
<tr><td><code>check</code></td><td>its own block (since 1.5)</td><td>A "should have"</td><td>Warns only</td></tr>
</tbody>
</table>
<p>More on <code>lifecycle</code> in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>.</p>

<h3>sensitive = true masks the screen, it does not encrypt</h3>
<p>Think of covering the keypad while typing your PIN. The person behind you cannot see it, but the bank still stores it, and whoever opens the bank's records has it. <strong>Encryption</strong> turns data into something unreadable without a key. <code>sensitive</code> does not do that.</p>
<p>First, what it <em>does</em> do. Values derived from a sensitive variable are also marked sensitive, and Terraform makes you confirm before exporting them. Create a scratch folder <code>iac-lab/bien-leak</code> with a variable <code>token</code> (<code>sensitive = true</code>, defaulting to the fake string <code>fake-token-value</code>) and an output <code>header</code> built from it. Three experiments, each followed by <code>terraform plan</code> (run <code>terraform init</code> the first time):</p>
<pre><code class="language-text"># main.tf, experiment 1: output without sensitive
variable "token" {
  type      = string
  sensitive = true
  default   = "fake-token-value"
}

output "header" {
  value = "Bearer &#36;{var.token}"
}

# experiment 2: replace the whole file with this
variable "tokens" {
  type      = map(string)
  sensitive = true
  default   = { ci = "fake-token-value" }
}

resource "terraform_data" "t" {
  for_each = var.tokens
}

# experiment 3: the file of experiment 1, with the output changed to
output "header" {
  value = "Bearer &#36;{nonsensitive(var.token)}"
}</code></pre>
<div class="out">$ terraform plan

Error: Output refers to sensitive values

  on main.tf line 7:
   7: output "header" {

To reduce the risk of accidentally exporting sensitive data that was intended
to be only internal, Terraform requires that any root module output
containing sensitive data be explicitly marked as sensitive, to confirm your
intent.

If you do intend to export this data, annotate the output value as sensitive
by adding the following argument:
    sensitive = true
[exit 1]</div>
<p>Using a sensitive map in <code>for_each</code> is also refused, because map keys become resource names and get printed everywhere:</p>
<div class="out">…
Error: Invalid for_each argument

  on main.tf line 8, in resource "terraform_data" "t":
   8:   for_each = var.tokens
    ├────────────────
    │ var.tokens has a sensitive value

Sensitive values, or values derived from sensitive values, cannot be used as
for_each arguments. If used, the sensitive value could be exposed as a
resource instance key.
…</div>
<p>And this is how the mask comes off. The <code>nonsensitive()</code> function says "my responsibility, print it":</p>
<div class="out">$ terraform plan

Changes to Outputs:
  + header = "Bearer fake-token-value"
…</div>
<p><code>terraform console</code> masks too, even after transforming the value. Run it only while <code>main.tf</code> is the experiment 3 version, because the variable <code>token</code> must exist; version 2 only has <code>tokens</code>, so typing <code>var.token</code> there reports an undeclared variable. Type each expression after the <code>&gt;</code> prompt and leave with <code>exit</code>:</p>
<div class="out">$ terraform console
&gt; var.token
(sensitive value)
&gt; upper(var.token)
(sensitive value)</div>
<p>When you see <code>nonsensitive(</code> in a pull request (a request to merge code), stop and ask why.</p>

<h3>Where the password actually lives</h3>
<p>Back in <code>iac-lab/bien</code>, apply dev and go hunting for the fake password:</p>
<pre><code class="language-bash">terraform apply -var-file=dev.tfvars     # read the plan, type yes
terraform output
terraform output -raw database_url</code></pre>
<div class="out">…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

database_url = &lt;sensitive&gt;
service_names = [
  "labflow-dev-api",
  "labflow-dev-web",
]
[exit 0]</div>
<div class="out">$ terraform output -raw database_url
postgresql://labflow_app:lab-only-Passw0rd-123456@db:5432/labflow
[exit 0]</div>
<p>Plain <code>output</code> masks. Ask for it <strong>by name</strong> with <code>-raw</code> or <code>-json</code> and it prints in clear: that is by design, so scripts can read it. Now open the state file directly:</p>
<pre><code class="language-bash">grep lab-only-Passw0rd-123456 terraform.tfstate</code></pre>
<div class="out">$ grep lab-only-Passw0rd-123456 terraform.tfstate
      "value": "postgresql://labflow_app:lab-only-Passw0rd-123456@db:5432/labflow",
                "password": "lab-only-Passw0rd-123456",
                "password": "lab-only-Passw0rd-123456",</div>
<p>Three lines of clear text. Then the <strong>plan file</strong> (a plan saved to apply later). You need the <code>jq</code> tool to filter JSON:</p>
<pre><code class="language-bash">terraform plan -var-file=dev.tfvars -out=dev.tfplan
terraform show -json dev.tfplan | jq '.variables.db_password'</code></pre>
<div class="out">$ terraform show -json dev.tfplan | jq '.variables.db_password'
{
  "value": "lab-only-Passw0rd-123456"
}</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Where you type it</div><div class="lz-nsub">Shell history (with -var), tfvars files, environment variables.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Screen and CI log</div><div class="lz-nsub">Mostly masked. Not everywhere (see the next section).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">State file</div><div class="lz-nsub">Clear text. Whoever reads state has the password.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Plan file and plan JSON</div><div class="lz-nsub">Clear text. Do not attach it as a CI artifact (a stored job file) that anyone can download.</div></div></div>
</div>
<p>So where is the real protection? In <em>who can read state and plans</em>: remote state with narrow permissions and encryption at rest (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>). Terraform 1.10 and later has <code>ephemeral = true</code>: according to the documentation such a value is omitted from state and plan files. The price is that it can be used only in certain places, for example the write-only arguments (Terraform 1.11 and later) of providers that support them. The block below is not run in this lesson, because the authoring machine has 1.5.7:</p>
<pre><code class="language-text">variable "api_token" {
  type      = string
  sensitive = true
  ephemeral = true # Terraform 1.10+
}</code></pre>

<h3>Two holes in the mask on 1.5.7</h3>
<p>While producing this lesson, the authoring machine hit two cases where a sensitive value was <strong>still printed on screen</strong>. First: a failing <code>validation</code> rule on a sensitive variable. A password that is too short:</p>
<pre><code class="language-bash">TF_VAR_db_password=abc123 terraform plan -var-file=dev.tfvars</code></pre>
<div class="out">…
Error: Invalid value for variable

  on variables.tf line 49:
  49: variable "db_password" {
    ├────────────────
    │ var.db_password is "abc123"

The database password needs at least 16 characters.

This was checked by the validation rule at variables.tf:55,3-13.
[exit 1]</div>
<p>Second: change the password and plan. The <code>input</code> part is masked, but the <code>output</code> attribute of <code>terraform_data</code> prints the <em>old</em> password in full:</p>
<pre><code class="language-bash">TF_VAR_db_password=lab-only-Rotated-987654 terraform plan -var-file=dev.tfvars</code></pre>
<div class="out">…
  # terraform_data.db_user will be updated in-place
  ~ resource "terraform_data" "db_user" {
        id     = "2006ccac-5dbb-baa8-d9cf-308af5c34316"
      ~ input  = {
          ~ password = (sensitive value)
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - password = "lab-only-Passw0rd-123456"
          - user     = "labflow_app"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p><code>terraform state show terraform_data.db_user</code> on the authoring machine also prints <code>password</code> in clear under <code>output</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating <code>sensitive = true</code> as enough to make CI logs safe.</strong> The two outputs above show otherwise, measured on Terraform 1.5.7. I did not test newer releases, so do not conclude either way about them. Avoid it: test <em>your</em> version with fake values; treat plan logs as internal data; do not put secrets into <code>terraform_data</code> outside a lab; put strength rules for real secrets where the secret is generated (a password manager), or accept the risk knowingly.</p></div>

<h3>Which way to feed in a secret</h3>
<table>
<thead><tr><th>Way</th><th>Where it can leak</th><th>Use when</th></tr></thead>
<tbody>
<tr><td><code>-var db_password=…</code></td><td>Shell history, process list</td><td>Avoid for secrets</td></tr>
<tr><td>A <code>*.secret.tfvars</code> file</td><td>Sits on disk; committing it exposes it</td><td>Labs, once <code>.gitignore</code> blocks it</td></tr>
<tr><td><code>TF_VAR_db_password</code></td><td>Child processes in the same session can read it</td><td>CI, filled from the CI secret store</td></tr>
<tr><td>Secret manager</td><td>Still lands in state if assigned to a normal resource</td><td>Real projects</td></tr>
</tbody>
</table>
<p>Typing it without leaving it in shell history (bash or zsh): run the command, paste the value, press Enter. Nothing shows on screen.</p>
<pre><code class="language-bash">read -rs TF_VAR_db_password
export TF_VAR_db_password
terraform plan -var-file=dev.tfvars
unset TF_VAR_db_password</code></pre>
<p>The <code>.gitignore</code> part for secret tfvars, and how to <em>ask git</em> whether a file is really ignored:</p>
<pre><code class="language-text">*.tfstate
*.tfstate.*
*.tfplan
.terraform/
secret*.tfvars
*.secret.tfvars</code></pre>
<div class="out">$ git check-ignore -v prod.secret.tfvars terraform.tfstate prod.tfvars
.gitignore:6:*.secret.tfvars	prod.secret.tfvars
.gitignore:1:*.tfstate	terraform.tfstate
[exit 0]</div>
<p>The first two files are listed with the rule that blocks them. <code>prod.tfvars</code> is absent, meaning git <em>will</em> take it. That is intended, as long as it holds no secret. What if it does? A secret scanner such as <strong>gitleaks</strong> helps, with limits. In a separate scratch folder (gitleaks must be installed), create a <code>prod.tfvars</code> holding a <em>fake</em> GitHub token (generated at run time) and a weak password <code>labflow2026</code>:</p>
<pre><code class="language-bash">gitleaks dir . --redact -v</code></pre>
<div class="out">$ gitleaks dir . --redact -v
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.884184
File:        prod.tfvars
Line:        2
…
7:00PM WRN leaks found: 1
[exit 1]</div>
<p>It catches the token because tokens have a recognisable shape. The password <code>labflow2026</code> on line 3 <strong>slips through</strong>. A scanner is a safety net, not a licence to write secrets into tfvars. If a secret was committed, <em>rotate it first</em>, clean history afterwards.</p>

<h3>tfvars per environment: change the slip, and change the ledger too</h3>
<p>One code base, one value file per environment:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">*.tf</span><span class="lz-v">Shared code: types, rules, resources. Committed.</span></div>
<div class="lz-layer"><span class="lz-k">dev.tfvars</span><span class="lz-v">Non-secret dev values. Committed.</span></div>
<div class="lz-layer"><span class="lz-k">prod.tfvars</span><span class="lz-v">Non-secret prod values. Committed, reviewed carefully.</span></div>
<div class="lz-layer"><span class="lz-k">TF_VAR_…</span><span class="lz-v">Secrets. Not in the repository.</span></div>
<div class="lz-layer"><span class="lz-k">state</span><span class="lz-v">A separate state per environment. Never shared.</span></div>
</div>
<p>Never put prod values in <code>terraform.tfvars</code> or <code>*.auto.tfvars</code>: they load automatically, and the person running never typed the word "prod". The last layer of the diagram is where many people fall. We just applied dev. Now "just have a look" at prod (set the fake password again, since we ran <code>unset</code> above):</p>
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-Passw0rd-123456
terraform plan -var-file=prod.tfvars</code></pre>
<div class="out">…
  # terraform_data.service["api"] will be updated in-place
  ~ resource "terraform_data" "service" {
        id     = "375d722b-bcde-9959-c9b6-55e7a09a2392"
      ~ input  = {
          ~ memory_mb = 512 -&gt; 1024
          ~ name      = "labflow-dev-api" -&gt; "labflow-prod-api"
          ~ replicas  = 1 -&gt; 2
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - memory_mb = 512
          - name      = "labflow-dev-api"
          - port      = 4000
          - replicas  = 1
        } -&gt; (known after apply)
…
Plan: 0 to add, 3 to change, 0 to destroy.
…</div>
<p><code>0 to add, 3 to change</code>. Terraform does <em>not</em> intend to build prod next to dev. It intends to <strong>turn dev into prod</strong>, because state says these three resources belong to this configuration, and the desired values just changed. A <code>.tfvars</code> file changes the slip, not the ledger. With real resources, some changes such as a rename can mean destroy and recreate.</p>
<p>Give prod its own state (here with the local backend's <code>-state</code> flag, only to show the idea):</p>
<pre><code class="language-bash">terraform plan -var-file=prod.tfvars -state=prod.tfstate
terraform plan -var-file=dev.tfvars</code></pre>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.
…</div>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…</div>
<p>Now prod is "4 to add" and dev is unchanged. Do not use <code>-state</code> in a real project: forget it once and you are back in the trap above. Sturdier layouts (one directory and one backend per environment) come in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">lesson 5.3</a>. Clean up the lab:</p>
<pre><code class="language-bash">terraform destroy -var-file=dev.tfvars
rm -f dev.tfplan terraform.tfstate.backup</code></pre>

<h3>The same idea with Cloudflare DNS records</h3>
<p>Folder <code>iac-lab/bien-cloudflare</code>. Run the <code>preflight.sh</code> from lesson 0.1 first, and use only your test zone. There are three <code>validation</code> rules: <code>zone_id</code> has the right shape, <code>zone_name</code> is not the production domain, and every address is a valid IPv4 (<code>cidrnetmask</code> accepts only IPv4, <code>can</code> turns its error into <code>false</code>). On top of them, one <code>precondition</code> compares <code>zone_id</code> with <code>zone_name</code>.</p>
<p>Why a fourth check? Where a record is created is decided by <code>zone_id</code>, while the rule on <code>zone_name</code> only compares a string. Example: you paste the production <code>zone_id</code> by mistake but still type <code>zone_name = "example.com"</code>. All three <code>validation</code> rules pass. The <code>data</code> block (read-only, creates nothing) asks Cloudflare for the real name of the zone with that ID, and the <code>precondition</code> compares that name with <code>zone_name</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">The real barrier: the token</span><span class="lz-v">The token has rights on the test zone only. However wrong the configuration is, Cloudflare refuses to touch another zone.</span></div>
<div class="lz-layer"><span class="lz-k">precondition</span><span class="lz-v">Catches a <code>zone_id</code> and a <code>zone_name</code> that belong to different zones.</span></div>
<div class="lz-layer"><span class="lz-k">validation on zone_name</span><span class="lz-v">Only stops someone typing the production name. It knows nothing about <code>zone_id</code>.</span></div>
</div>
<p>The <code>precondition</code> does not replace the narrow token either: if <code>zone_id</code> and <code>zone_name</code> both point at some other zone that is not banned by name, the two values still match. The token must be able to read the zone (Zone Read) as well as edit DNS, both granted on the test zone only.</p>
<p>File <code>main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

# The token comes from the CLOUDFLARE_API_TOKEN environment variable,
# so it never becomes a Terraform variable.
provider "cloudflare" {}

variable "zone_id" {
  description = "ID of the TEST zone"
  type        = string

  validation {
    condition     = can(regex("^[0-9a-f]{32}$", var.zone_id))
    error_message = "The zone_id must be 32 hexadecimal characters."
  }
}

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The zone_name must not be the production domain."
  }
}

variable "records" {
  description = "A records, keyed by subdomain"
  type = map(object({
    ipv4    = string
    proxied = optional(bool, true)
  }))

  validation {
    condition     = alltrue([for r in values(var.records) : can(cidrnetmask("&#36;{r.ipv4}/32"))])
    error_message = "Every ipv4 value must be a valid IPv4 address."
  }
}

# Ask Cloudflare which zone this zone_id really is.
data "cloudflare_zone" "lab" {
  zone_id = var.zone_id
}

resource "cloudflare_dns_record" "a" {
  for_each = var.records

  zone_id = var.zone_id
  name    = "&#36;{each.key}.&#36;{var.zone_name}"
  type    = "A"
  content = each.value.ipv4
  ttl     = 1
  proxied = each.value.proxied

  lifecycle {
    precondition {
      condition     = data.cloudflare_zone.lab.name == var.zone_name
      error_message = "The zone_id belongs to a different zone than zone_name."
    }
  }
}</code></pre>
<p>File <code>dev.tfvars</code>:</p>
<pre><code class="language-text"># Not secret: safe to commit. zone_id is passed with TF_VAR_zone_id.
zone_name = "example.com"

records = {
  dev-web = { ipv4 = "203.0.113.10" }
  dev-ssh = { ipv4 = "203.0.113.10", proxied = false }
}</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN="..."   # narrowly scoped token, TEST zone only
export TF_VAR_zone_id="..."
terraform init
terraform plan -var-file=dev.tfvars -var zone_name="$LAB_ZONE"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine downloads no Cloudflare provider and has no account; the files only pass <code>terraform fmt -check</code>; the three <code>validation</code> rules were tried separately without the provider, while the <code>data</code> block and the <code>precondition</code> have not been run, only checked against the provider 5.30.0 documentation) — on your machine you should see:</strong> a plan that adds two <code>cloudflare_dns_record</code> resources. Change one address to <code>300.1.1.1</code> and the plan stops with "Every ipv4 value must be a valid IPv4 address." <strong>Done when</strong> both are true. No apply needed.</p></div>
<p>The provider reads the token from the environment itself, as in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">lesson 2.3</a>: what never passes through a Terraform variable has no way into the <code>variables</code> section of a plan file.</p>

<h3>The attacker's view: CI environment variables are the prize</h3>
<p>In 2021 Codecov disclosed that its Bash Uploader script had been altered to send CI environment variables elsewhere; customers had to rotate all their CI secrets. <code>TF_VAR_db_password</code> is just another environment variable. <code>sensitive</code> does not help here, because the attacker reads the environment directly, not Terraform's output.</p>
<ul>
<li>Give secrets only to the step that runs <code>plan</code>/<code>apply</code>, not to the whole pipeline.</li>
<li>Do not run scripts downloaded from the internet in a job that holds secrets.</li>
<li>Prefer short-lived credentials (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a>).</li>
<li>Treat a pull request from a stranger as untrusted code: never plan it with prod secrets.</li>
</ul>

<h3>What about cuongthai.com</h3>
<div class="note-ct"><p>Today the secrets live in an <code>.env</code> file on the VPS and deployment is a script run by hand. With one VPS and one environment that is still enough; there is no need for Terraform variables for things that never change. But on 10/10/2026, tests run on a personal machine with the <em>real</em> R2 keys left junk in the production bucket (98 files cleaned by hand), and the fix was a storage "sandbox" outside production. The lesson is of the same family: <em>each environment's values must travel with that environment, and a machine must be able to check it</em>. When you create dev and prod buckets with Terraform, a <code>precondition</code> like the one in the bucket example stops a mismatched name. It does <strong>not</strong> stop an application from reading the wrong key out of <code>.env</code>.</p></div>
<p>Variables and tfvars are worth it when there are two or more environments, other people run the configuration, or the same value repeats in several places. A value that never changes belongs in <code>locals</code>: every variable is one more thing someone can fill in wrongly.</p>

<h3>How teams do it at work</h3>
<ul>
<li>In week one an intern often gets a task like "change the instance size on staging": open <code>staging.tfvars</code> (or the environment folder), edit one line, open a pull request with the plan.</li>
<li>Non-secret values live in the repository so they can be reviewed. Secrets come from the CI secret store or a secret manager.</li>
<li>Module variables have a <code>description</code>, a precise <code>type</code>, and <code>validation</code> for whatever has caused an incident before.</li>
<li>The pipeline fixes the pair "value file + backend" per environment; the person running does not mix them.</li>
<li>Inheriting code in an outsourcing project: look for <code>*.auto.tfvars</code>, <code>TF_VAR_</code> in the CI settings and <code>required_version</code> before running anything.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1 (intern/fresher). "What does <code>sensitive = true</code> do?"</strong><br>Sample answer: it masks the value in plan/apply output; state and plan files still hold it in clear. Follow-up: "Then what protects it?" — permissions and encryption where state is stored, ephemeral values on newer releases. Common mistake: saying "it encrypts the password".</p>
<p><strong>2 (intern/fresher). "The same variable is set in <code>terraform.tfvars</code>, <code>TF_VAR_</code> and <code>-var</code>. Which wins?"</strong><br>Sample answer: <code>-var</code>, then <code>terraform.tfvars</code>, then the environment variable. Follow-up: "Why does your CI's TF_VAR_ have no effect?" — a tfvars file in the repository overrides it. Common mistake: assuming environment variables beat files, as in many Node.js apps.</p>
<p><strong>3 (1–2 years). "How do <code>validation</code>, <code>precondition</code> and <code>check</code> differ?"</strong><br>Sample answer: checks one input; checks a condition around a resource and blocks; checks and only warns. Follow-up: "Why not use check to block?" — the exit code stays 0. Common mistake: thinking <code>terraform validate</code> runs the rules against prod values.</p>
<p><strong>4 (3+ years). "How do you organise values for several environments, and what is the biggest risk?"</strong><br>Sample answer: shared code, values split per environment, separate state and permissions, the pipeline does the pairing. Risk: applying one environment's values to another's state. Follow-up: "Do workspaces solve it?" — they separate state, but it is easy to stand in the wrong one, and they usually share a backend and permissions. Common mistake: only saying "one tfvars per environment".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>iac-lab/bien</code> as above. Run <code>unset TF_VAR_db_password</code> (after following the lesson it may still be set in your shell), then run <code>terraform plan -input=false</code> and count the variables reported missing.</li>
<li>Add a rule for <code>services</code> in <code>variables.tf</code>: every <code>memory_mb</code> between 128 and 2048. Then try a bad value, with both the fake password and <code>dev.tfvars</code>:
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-Passw0rd-123456
terraform plan -var-file=dev.tfvars -var 'services={api={port=4000,memory_mb=64}}'</code></pre></li>
<li>Keep the <code>TF_VAR_db_password</code> from step 2, drop the trial <code>-var</code>, apply with <code>dev.tfvars</code>, then plan with <code>prod.tfvars</code>. Explain in words why you get <code>to change</code> and not <code>to add</code>.</li>
<li>Find the fake password with <code>grep</code> in <code>terraform.tfstate</code>, then destroy.</li>
</ol>
<p><strong>Done when:</strong> step 1 reports exactly 3 variables; step 2 stops with the error message you wrote; step 3 shows <code>Plan: 0 to add, 3 to change, 0 to destroy.</code>; step 4 finds the fake password in clear text.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">input variable</span><span class="v">A value handed into the configuration from outside, read as var.name.</span></div>
<div class="kv"><span class="k">tfvars file</span><span class="v">A file assigning values to variables; only some names load automatically.</span></div>
<div class="kv"><span class="k">validation</span><span class="v">A rule on a variable that blocks the plan when it fails.</span></div>
<div class="kv"><span class="k">precondition</span><span class="v">Something that must hold before Terraform processes a resource.</span></div>
<div class="kv"><span class="k">sensitive</span><span class="v">Masked on screen, not encrypted where it is stored.</span></div>
<div class="kv"><span class="k">ephemeral</span><span class="v">Since 1.10, a value that is not written to state or plan files.</span></div>
<div class="kv"><span class="k">nullable</span><span class="v">When false, assigning null falls back to the default.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>No <code>default</code> means required; dangerous variables should be required.</li>
<li>The command line beats auto-loaded files, files beat <code>TF_VAR_</code>, and a misspelled <code>TF_VAR_</code> name is silent.</li>
<li><code>validation</code> blocks one bad value, <code>precondition</code> blocks a bad combination, <code>check</code> only reminds.</li>
<li><code>sensitive</code> is not encryption: state and plan files keep clear text, and on 1.5.7 some places still print it.</li>
<li>Switching <code>.tfvars</code> while keeping the same state modifies the old environment; it does not build a new one.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/values/variables" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Input variables</span><span class="lc-sub">Declaring variables, assigning values and the official precedence order.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/validate" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Terraform — Validate your configuration</span><span class="lc-sub">validation, precondition, postcondition and check side by side.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/manage-sensitive-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Terraform — Manage sensitive data</span><span class="lc-sub">sensitive, ephemeral and what still goes into state.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">The official notice about the script altered to collect CI environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · Biến đầu vào</span>
<h2>Một biến tốt tự chặn giá trị sai, còn sensitive chỉ che màn hình chứ không cất giữ bí mật</h2>
<p class="lead">Cùng một cấu hình phải dựng được cả dev lẫn prod, và người gõ nhầm phải bị chặn trước khi hạ tầng đổi. Học xong bài này bạn khai được biến có kiểu và luật kiểm, biết giá trị nào thắng khi đặt ở nhiều nơi, chỉ ra được mật khẩu đang nằm ở đâu, và tách giá trị theo môi trường mà không tự bắn vào chân.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3 — Biến, output và module</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">11.4 — State</a>: <code>variable</code> là tham số, mỗi môi trường một tệp <code>.tfvars</code> (tệp chứa giá trị biến), <code>validation</code> chặn giá trị sai bằng thông báo của bạn, và <code>sensitive</code> không giấu gì trong state. Bài này không lặp lại ví dụ AWS đó. Nó đi sâu vào thứ tự ưu tiên, giới hạn của luật kiểm, các đường rò bí mật và cái bẫy khi đổi môi trường. Chưa học khoá AWS vẫn theo được.</p></div>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> dựng ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a> và kiểu dữ liệu ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-2-hcl">bài 2.2</a>. Không cần tài khoản cloud. Mọi output chạy bằng Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn; bản mới hơn khác ở vài điểm, bài sẽ nói rõ từng chỗ.</p>

<h3>Biến là tờ phiếu gọi món: ô nào bắt buộc, ô nào có sẵn</h3>
<p>Hình dung quán cơm có tờ phiếu gọi món. Ô "món" bắt buộc điền. Ô "độ cay" bỏ trống thì quán làm cay vừa. Ghi "500 phần" thì người thu ngân hỏi lại trước khi bếp nấu. Công thức nấu không đổi, chỉ tờ phiếu đổi.</p>
<p><strong>Input variable</strong> (biến đầu vào) của Terraform là các ô trên phiếu đó. Bạn khai bằng block <code>variable</code>, và đọc bằng <code>var.tên</code>.</p>
<table>
<thead><tr><th>Argument</th><th>Nghĩa</th><th>Liên tưởng trên phiếu</th></tr></thead>
<tbody>
<tr><td><code>type</code></td><td>Kiểu của giá trị. Sai kiểu và không đổi được thì dừng.</td><td>Ô chỉ nhận số</td></tr>
<tr><td><code>default</code></td><td>Giá trị khi không ai điền. <strong>Không có default thì biến là bắt buộc.</strong></td><td>"Cay vừa" in sẵn</td></tr>
<tr><td><code>description</code></td><td>Câu giải thích cho người dùng cấu hình.</td><td>Chữ nhỏ dưới ô</td></tr>
<tr><td><code>validation</code></td><td>Luật riêng của bạn, kèm thông báo lỗi.</td><td>Người thu ngân hỏi lại</td></tr>
<tr><td><code>sensitive</code></td><td>Che giá trị trong phần lớn output trên màn hình.</td><td>Che tay khi bấm mã PIN</td></tr>
<tr><td><code>nullable</code></td><td>Có cho gán <code>null</code> (không có giá trị) hay không. Mặc định là có.</td><td>Được gạch bỏ ô hay không</td></tr>
</tbody>
</table>
<p>Bản mới còn có <code>ephemeral</code> (giá trị chỉ sống trong lúc chạy), có từ Terraform 1.10. Mục về <code>sensitive</code> bên dưới nói tới nó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Lấy giá trị</span><span class="lz-d">Từ default, biến môi trường, tệp tfvars hoặc dòng lệnh.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ép kiểu</span><span class="lz-d">Chữ "abc" vào ô số thì dừng ở đây.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">validation</span><span class="lz-d">Đúng kiểu nhưng sai nghĩa (cổng 99999) bị chặn.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">precondition, check</span><span class="lz-d">Luật cần nhiều biến cùng lúc.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">apply</span><span class="lz-d">Chỉ tới đây hạ tầng mới đổi.</span></div>
</div>

<h3>Chạy thử từng bước: một cấu hình LabFlow nhận giá trị từ ngoài</h3>
<p>Tạo thư mục <code>iac-lab/bien</code> với năm tệp dưới đây. <code>terraform_data</code> là tài nguyên dựng sẵn, chỉ ghi giá trị vào state (sổ ghi những gì Terraform đang quản), nên không tốn tiền và không cần mạng.</p>
<pre><code class="language-bash">cd iac-lab
mkdir -p bien
cd bien</code></pre>
<p>Tệp <code>variables.tf</code>:</p>
<pre><code class="language-text">variable "environment" {
  description = "Which environment this run builds: dev or prod"
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "The environment must be &#92;"dev&#92;" or &#92;"prod&#92;"."
  }
}

variable "replicas" {
  description = "How many API containers"
  type        = number
  default     = 1

  validation {
    condition     = var.replicas &gt;= 1 &amp;&amp; var.replicas &lt;= 5 &amp;&amp; floor(var.replicas) == var.replicas
    error_message = "The replicas value must be a whole number from 1 to 5."
  }
}

variable "services" {
  description = "Public services, keyed by subdomain"
  type = map(object({
    port      = number
    memory_mb = optional(number, 256)
  }))
  default = {
    web = { port = 3000 }
    api = { port = 4000, memory_mb = 512 }
  }

  validation {
    condition     = alltrue([for s in values(var.services) : s.port &gt;= 1 &amp;&amp; s.port &lt;= 65535])
    error_message = "Every port must be between 1 and 65535."
  }

  validation {
    condition     = alltrue([for name in keys(var.services) : can(regex("^[a-z][a-z0-9-]*$", name))])
    error_message = "Service names may use only lowercase letters, digits and hyphens."
  }
}

variable "backup_bucket" {
  description = "Bucket that receives database backups"
  type        = string
}

variable "db_password" {
  description = "Password of the application database user"
  type        = string
  sensitive   = true
  nullable    = false

  validation {
    condition     = length(var.db_password) &gt;= 16
    error_message = "The database password needs at least 16 characters."
  }
}</code></pre>
<p>Tệp <code>main.tf</code> (hai khối <code>precondition</code> và <code>check</code> sẽ giải thích ở mục sau):</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"
}

resource "terraform_data" "service" {
  for_each = var.services

  input = {
    name      = "labflow-&#36;{var.environment}-&#36;{each.key}"
    port      = each.value.port
    memory_mb = each.value.memory_mb
    replicas  = each.key == "api" ? var.replicas : 1
  }
}

resource "terraform_data" "backup" {
  input = var.backup_bucket

  lifecycle {
    precondition {
      condition     = endswith(var.backup_bucket, "-&#36;{var.environment}")
      error_message = "Bucket &#36;{var.backup_bucket} does not belong to environment &#36;{var.environment}."
    }
  }
}

resource "terraform_data" "db_user" {
  input = {
    user     = "labflow_app"
    password = var.db_password
  }
}

check "prod_has_two_api" {
  assert {
    condition     = var.environment != "prod" || var.replicas &gt;= 2
    error_message = "Production runs a single API container."
  }
}</code></pre>
<p>Tệp <code>outputs.tf</code>:</p>
<pre><code class="language-text">output "service_names" {
  value = [for s in terraform_data.service : s.output.name]
}

output "database_url" {
  value     = "postgresql://labflow_app:&#36;{var.db_password}@db:5432/labflow"
  sensitive = true
}</code></pre>
<p>Tệp <code>dev.tfvars</code>:</p>
<pre><code class="language-text">environment   = "dev"
backup_bucket = "labflow-backup-dev"</code></pre>
<p>Tệp <code>prod.tfvars</code>:</p>
<pre><code class="language-text">environment   = "prod"
replicas      = 2
backup_bucket = "labflow-backup-prod"

services = {
  web = { port = 3000, memory_mb = 512 }
  api = { port = 4000, memory_mb = 1024 }
}</code></pre>
<p>Ba biến không có <code>default</code>: <code>environment</code>, <code>backup_bucket</code>, <code>db_password</code>. Chạy mà không đưa giá trị nào:</p>
<pre><code class="language-bash">terraform init
terraform plan -input=false</code></pre>
<div class="out">$ terraform plan -input=false

Error: No value for required variable

  on variables.tf line 1:
   1: variable "environment" {

The root module input variable "environment" is not set, and has no default
value. Use a -var or -var-file command line argument to provide a value for
this variable.
…
[exit 1]</div>
<p><code>-input=false</code> nghĩa là "đừng hỏi tôi". Bỏ cờ này và chạy tay, Terraform sẽ dừng lại hỏi từng biến thiếu. Trong CI (máy chạy tự động) không ai trả lời được, nên luôn để <code>-input=false</code>.</p>
<p>Chọn có hay không có <code>default</code> là một quyết định an toàn. <code>replicas</code> (số container API) mặc định 1 là hợp lý. <code>environment</code> thì <em>cố ý</em> không có mặc định: không ai được vô tình dựng "một môi trường nào đó".</p>
<p><strong><code>null</code> và <code>nullable</code>.</strong> Gán <code>null</code> cho một biến thì chuyện gì xảy ra? Thí nghiệm nhỏ: <code>a</code> và <code>b</code> cùng mặc định <code>"x"</code>, riêng <code>b</code> có <code>nullable = false</code>, và tệp <code>n.tfvars</code> gán <code>null</code> cho cả hai.</p>
<div class="out">$ terraform plan -var-file=n.tfvars

Changes to Outputs:
  + a = "a is null"
  + b = "x"
…</div>
<p><code>a</code> nhận đúng <code>null</code>, đè mất mặc định. <code>b</code> không cho <code>null</code> nên quay về mặc định. Với biến mà mã phía sau luôn cần một giá trị thật, đặt <code>nullable = false</code>.</p>

<h3>Đặt ở nhiều nơi thì ai thắng?</h3>
<p>Một biến có thể được đặt ở sáu loại chỗ. Tầng trên đè tầng dưới:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">mạnh nhất</span><span class="lz-v"><code>-var</code> và <code>-var-file</code> trên dòng lệnh, cái viết sau thắng cái viết trước.</span></div>
<div class="lz-layer"><span class="lz-k">tự nạp</span><span class="lz-v"><code>*.auto.tfvars</code> và <code>*.auto.tfvars.json</code>, theo thứ tự chữ cái của tên tệp.</span></div>
<div class="lz-layer"><span class="lz-k">tự nạp</span><span class="lz-v"><code>terraform.tfvars.json</code></span></div>
<div class="lz-layer"><span class="lz-k">tự nạp</span><span class="lz-v"><code>terraform.tfvars</code></span></div>
<div class="lz-layer"><span class="lz-k">môi trường</span><span class="lz-v">Biến môi trường <code>TF_VAR_tên</code>.</span></div>
<div class="lz-layer"><span class="lz-k">yếu nhất</span><span class="lz-v"><code>default</code> trong block <code>variable</code>.</span></div>
</div>
<p>Tệp tên khác (như <code>dev.tfvars</code>) <strong>không</strong> tự nạp; phải chỉ bằng <code>-var-file</code>. Đừng tin trí nhớ, hãy đo. Một biến <code>tier</code>, thêm dần từng nguồn, rồi hỏi bằng <code>terraform console</code> (chỗ gõ thử biểu thức). Lệnh dưới là một lần hỏi; bảng sau nó do script của bài ghi lại từ chín lần hỏi thật, mỗi lần thêm một nguồn:</p>
<pre><code class="language-bash">echo 'var.tier' | TF_VAR_tier=from-env terraform console</code></pre>
<div class="out">1. default only                              =&gt; "from-default"
2. + TF_VAR_tier                             =&gt; "from-env"
3. + terraform.tfvars                        =&gt; "from-terraform.tfvars"
4. + terraform.tfvars.json                   =&gt; "from-terraform.tfvars.json"
5. + a.auto.tfvars                           =&gt; "from-a.auto.tfvars"
6. + b.auto.tfvars                           =&gt; "from-b.auto.tfvars"
7. + -var-file=x.tfvars                      =&gt; "from-var-file"
8. -var-file=x.tfvars then -var              =&gt; "from-var"
9. -var then -var-file=x.tfvars              =&gt; "from-var-file"</div>
<p>Dòng 8 và 9 cho thấy <code>-var</code> và <code>-var-file</code> ngang hàng: cái đứng sau thắng. Một điều nữa: map hay object được <em>thay nguyên khối</em>, không trộn. <code>prod.tfvars</code> viết <code>services</code> thì toàn bộ map mặc định bị thay.</p>
<p><strong>Nếu gõ sai tên biến thì sao?</strong> Khai <code>region</code> nhưng đưa giá trị cho <code>regoin</code>, qua ba đường:</p>
<div class="out">$ terraform plan -var-file=x.tfvars

Changes to Outputs:
  + region = "sgp"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.

Warning: Value for undeclared variable

The root module does not declare a variable named "regoin" but a value was
found in file "x.tfvars". If you meant to use this value, add a "variable"
…</div>
<div class="out">$ terraform plan -var regoin=hkg

Error: Value for undeclared variable

A variable named "regoin" was assigned on the command line, but the root
module does not declare a variable of that name. To use this value, add a
"variable" block to the configuration.
[exit 1]</div>
<div class="out">$ TF_VAR_regoin=hkg terraform plan

Changes to Outputs:
  + region = "sgp"

You can apply this plan to save these new output values to the Terraform
state, without changing any real infrastructure.
[exit 0]</div>
<table>
<thead><tr><th>Đường đưa giá trị</th><th>Tên sai thì</th><th>Giá trị dùng</th></tr></thead>
<tbody>
<tr><td>Tệp tfvars</td><td>Cảnh báo, vẫn chạy (mã thoát 0)</td><td>mặc định <code>sgp</code></td></tr>
<tr><td><code>-var</code></td><td>Lỗi, dừng</td><td>không chạy</td></tr>
<tr><td><code>TF_VAR_</code></td><td><strong>Im lặng hoàn toàn</strong></td><td>mặc định <code>sgp</code></td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng đã đặt biến vì "không thấy lỗi gì".</strong> Trong CI, giá trị hay đi qua <code>TF_VAR_</code>. Gõ sai một chữ là Terraform lặng lẽ dùng <code>default</code>. Cách tránh: biến quan trọng thì <em>không đặt default</em> (thiếu là lỗi ngay), và đọc đúng con số trong plan. Tên biến phân biệt hoa thường: <code>TF_VAR_Region</code> không phải <code>TF_VAR_region</code> trên Linux và macOS.</p></div>

<h3>validation: người thu ngân hỏi lại trước khi bếp nấu</h3>
<p><strong>validation</strong> (kiểm tra hợp lệ) là block nằm trong <code>variable</code>, gồm <code>condition</code> (biểu thức phải ra <code>true</code>) và <code>error_message</code> (câu in ra khi nó ra <code>false</code>). Một biến được có nhiều block. Ba công cụ hay dùng:</p>
<ul>
<li><code>contains(["dev", "prod"], var.environment)</code>: chỉ nhận giá trị trong danh sách cho phép.</li>
<li><code>can(regex("^[a-z][a-z0-9-]*$", name))</code>: <code>regex</code> (biểu thức chính quy, mẫu chuỗi) báo lỗi khi không khớp, <code>can</code> đổi lỗi đó thành <code>false</code>.</li>
<li><code>alltrue([for s in values(var.services) : s.port &lt;= 65535])</code>: mọi phần tử phải đạt, giống <code>every</code> của JavaScript.</li>
</ul>
<p>Trước hết, <code>validate</code> không thấy giá trị bạn sẽ truyền:</p>
<div class="out">$ terraform validate
Success! The configuration is valid.
[exit 0]</div>
<p>Giá trị chỉ bị kiểm khi <code>plan</code> hoặc <code>apply</code>. Đặt mật khẩu <em>giả</em> cho lab, rồi gõ nhầm tên môi trường:</p>
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-Passw0rd-123456
terraform plan -var-file=dev.tfvars -var environment=production</code></pre>
<div class="out">$ TF_VAR_db_password=lab-only-Passw0rd-123456 terraform plan -var-file=dev.tfvars -var environment=production

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create
…
Terraform planned the following actions, but then encountered a problem:
…
Error: Invalid value for variable

  on variables.tf line 1:
   1: variable "environment" {
    ├────────────────
    │ var.environment is "production"

The environment must be "dev" or "prod".

This was checked by the validation rule at variables.tf:5,3-13.
[exit 1]</div>
<p>Để ý câu "planned the following actions, but then encountered a problem": phần plan in phía trên là <em>dở dang</em>, không dùng để duyệt. Lệnh kết thúc bằng mã thoát 1 và không tài nguyên nào được tạo. Bây giờ phạm ba lỗi cùng lúc:</p>
<pre><code class="language-bash">terraform plan -var-file=dev.tfvars -var replicas=2.5 -var 'services={Web={port=99999}}'</code></pre>
<div class="out">…
Error: Invalid value for variable

  on variables.tf line 11:
  11: variable "replicas" {
    ├────────────────
    │ var.replicas is 2.5

The replicas value must be a whole number from 1 to 5.

This was checked by the validation rule at variables.tf:16,3-13.

Error: Invalid value for variable

  on variables.tf line 22:
  22: variable "services" {
    ├────────────────
    │ var.services is map of object with 1 element

Every port must be between 1 and 65535.

This was checked by the validation rule at variables.tf:33,3-13.

Error: Invalid value for variable

  on variables.tf line 22:
  22: variable "services" {
    ├────────────────
    │ var.services is map of object with 1 element

Service names may use only lowercase letters, digits and hyphens.

This was checked by the validation rule at variables.tf:38,3-13.
[exit 1]</div>
<p>Cả ba luật báo trong một lần chạy. Cổng 99999 lọt qua kiểm kiểu ở bài 2.2 giờ đã bị chặn. Viết <code>error_message</code> như viết cho đồng nghiệp lúc 11 giờ đêm: nói <em>giá trị hợp lệ là gì</em>, đừng chỉ "invalid value".</p>
<p><strong>Luật cho giá trị có thể là <code>null</code>.</strong> Viết "bỏ trống thì thôi, có điền thì phải dài hơn 5" bằng <code>||</code> (hoặc) trông rất tự nhiên:</p>
<div class="out">…
Error: Invalid function argument

  on main.tf line 6, in variable "alert_email":
   6:     condition     = var.alert_email == null || length(var.alert_email) &gt; 5
    ├────────────────
    │ while calling length(value)
    │ var.alert_email is null

Invalid value for "value" parameter: argument must not be null.
[exit 1]</div>
<p>Trên 1.5.7, <code>||</code> tính <em>cả hai vế</em> dù vế đầu đã đúng, nên <code>length(null)</code> nổ. Changelog 1.12.0 ghi toán tử logic đã biết dừng sớm (short-circuit). Cách viết chạy được trên cả bản cũ là toán tử ba ngôi:</p>
<pre><code class="language-text">condition = var.alert_email == null ? true : length(var.alert_email) &gt; 5</code></pre>
<div class="out">$ terraform plan

No changes. Your infrastructure matches the configuration.
…</div>

<h3>Luật cần hai biến: precondition và check</h3>
<p>Bạn muốn: "bucket sao lưu phải thuộc đúng môi trường". Luật này đụng hai biến. Thử viết nó trong <code>validation</code> (ở một thư mục thử có thêm biến <code>environment</code> mặc định <code>"dev"</code>):</p>
<pre><code class="language-text">variable "backup_bucket" {
  type    = string
  default = "labflow-backup-prod"

  validation {
    condition     = endswith(var.backup_bucket, "-&#36;{var.environment}")
    error_message = "Wrong bucket."
  }
}</code></pre>
<pre><code class="language-bash">terraform init
terraform validate</code></pre>
<div class="out">$ terraform validate

Error: Invalid reference in variable validation

  on main.tf line 11, in variable "backup_bucket":
  11:     condition     = endswith(var.backup_bucket, "-&#36;{var.environment}")

The condition for variable "backup_bucket" can only refer to the variable
itself, using var.backup_bucket.
[exit 1]</div>
<p>Trước Terraform 1.9, <code>condition</code> chỉ được nhắc tới chính biến đó. Từ 1.9.0 (theo changelog), nó được tham chiếu biến khác. Vì dự án khách hàng có thể đang ghim bản cũ, hãy biết cách chạy được từ 1.5: <strong>precondition</strong> (điều kiện tiên quyết) trong block <code>lifecycle</code> của tài nguyên. Trong <code>main.tf</code> đã có sẵn. Cố ý lấy cấu hình dev nhưng trỏ vào bucket prod:</p>
<pre><code class="language-bash">terraform plan -var-file=dev.tfvars -var backup_bucket=labflow-backup-prod</code></pre>
<div class="out">…
Error: Resource precondition failed

  on main.tf line 21, in resource "terraform_data" "backup":
  21:       condition     = endswith(var.backup_bucket, "-&#36;{var.environment}")
    ├────────────────
    │ var.backup_bucket is "labflow-backup-prod"
    │ var.environment is "dev"

Bucket labflow-backup-prod does not belong to environment dev.
[exit 1]</div>
<p>Đây là loại lỗi đắt nhất: giá trị nào cũng "hợp lệ" khi đứng một mình, chỉ sai khi ghép lại. Còn khối <code>check</code> thì chỉ <em>nhắc</em>. Thử chạy prod với một container:</p>
<pre><code class="language-bash">terraform plan -var-file=prod.tfvars -var replicas=1</code></pre>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.
…
Warning: Check block assertion failed

  on main.tf line 36, in check "prod_has_two_api":
  36:     condition     = var.environment != "prod" || var.replicas &gt;= 2
    ├────────────────
    │ var.environment is "prod"
    │ var.replicas is 1

Production runs a single API container.
[exit 0]</div>
<p>Chỉ là <code>Warning</code>, mã thoát vẫn 0, nên CI vẫn xanh. Chọn theo mức nghiêm trọng:</p>
<table>
<thead><tr><th>Công cụ</th><th>Đặt ở đâu</th><th>Kiểm gì</th><th>Sai thì</th></tr></thead>
<tbody>
<tr><td><code>validation</code></td><td>trong <code>variable</code></td><td>Một giá trị đầu vào</td><td>Chặn</td></tr>
<tr><td><code>precondition</code></td><td>trong <code>lifecycle</code> của resource, data; hoặc trong output</td><td>Quan hệ giữa nhiều giá trị</td><td>Chặn</td></tr>
<tr><td><code>check</code></td><td>block riêng (từ 1.5)</td><td>Điều "nên có"</td><td>Chỉ cảnh báo</td></tr>
</tbody>
</table>
<p>Chi tiết về <code>lifecycle</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>.</p>

<h3>sensitive = true là che màn hình, không phải mã hoá</h3>
<p>Liên tưởng: che tay khi bấm mã PIN. Người đứng sau không nhìn thấy, nhưng ngân hàng vẫn lưu mã đó, và ai mở được sổ của ngân hàng thì vẫn có. <strong>Mã hoá</strong> (encryption) thì biến dữ liệu thành thứ không đọc được nếu thiếu khoá. <code>sensitive</code> không làm việc đó.</p>
<p>Trước tiên, cái nó <em>làm được</em>. Giá trị suy ra từ biến nhạy cảm cũng mang dấu nhạy cảm, và Terraform bắt bạn xác nhận khi định xuất nó ra. Tạo thư mục thử <code>iac-lab/bien-leak</code> với biến <code>token</code> (<code>sensitive = true</code>, mặc định là chuỗi giả <code>fake-token-value</code>) và output <code>header</code> ghép từ nó. Ba thử nghiệm, mỗi lần chạy <code>terraform plan</code> (lần đầu thêm <code>terraform init</code>):</p>
<pre><code class="language-text"># main.tf, thử nghiệm 1: output quên sensitive
variable "token" {
  type      = string
  sensitive = true
  default   = "fake-token-value"
}

output "header" {
  value = "Bearer &#36;{var.token}"
}

# thử nghiệm 2: thay cả tệp bằng đoạn này
variable "tokens" {
  type      = map(string)
  sensitive = true
  default   = { ci = "fake-token-value" }
}

resource "terraform_data" "t" {
  for_each = var.tokens
}

# thử nghiệm 3: tệp của thử nghiệm 1, đổi output thành
output "header" {
  value = "Bearer &#36;{nonsensitive(var.token)}"
}</code></pre>
<div class="out">$ terraform plan

Error: Output refers to sensitive values

  on main.tf line 7:
   7: output "header" {

To reduce the risk of accidentally exporting sensitive data that was intended
to be only internal, Terraform requires that any root module output
containing sensitive data be explicitly marked as sensitive, to confirm your
intent.

If you do intend to export this data, annotate the output value as sensitive
by adding the following argument:
    sensitive = true
[exit 1]</div>
<p>Dùng một map nhạy cảm làm <code>for_each</code> cũng bị từ chối, vì khoá của map sẽ thành tên tài nguyên, in ra khắp nơi:</p>
<div class="out">…
Error: Invalid for_each argument

  on main.tf line 8, in resource "terraform_data" "t":
   8:   for_each = var.tokens
    ├────────────────
    │ var.tokens has a sensitive value

Sensitive values, or values derived from sensitive values, cannot be used as
for_each arguments. If used, the sensitive value could be exposed as a
resource instance key.
…</div>
<p>Và đây là cách gỡ lớp che. Hàm <code>nonsensitive()</code> nói "tôi chịu trách nhiệm, in ra đi":</p>
<div class="out">$ terraform plan

Changes to Outputs:
  + header = "Bearer fake-token-value"
…</div>
<p><code>terraform console</code> cũng che, kể cả sau khi biến đổi giá trị. Chỉ chạy nó khi <code>main.tf</code> đang là bản thử nghiệm 3, vì cần có biến <code>token</code>; bản 2 chỉ có <code>tokens</code> nên gõ <code>var.token</code> sẽ báo biến chưa khai. Gõ từng biểu thức sau dấu <code>&gt;</code>, thoát bằng <code>exit</code>:</p>
<div class="out">$ terraform console
&gt; var.token
(sensitive value)
&gt; upper(var.token)
(sensitive value)</div>
<p>Thấy <code>nonsensitive(</code> trong một pull request (đề nghị gộp mã) thì dừng lại hỏi vì sao.</p>

<h3>Mật khẩu thật ra đang nằm ở đâu</h3>
<p>Quay lại <code>iac-lab/bien</code>, apply dev rồi đi tìm mật khẩu giả:</p>
<pre><code class="language-bash">terraform apply -var-file=dev.tfvars     # đọc plan, gõ yes
terraform output
terraform output -raw database_url</code></pre>
<div class="out">…
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

database_url = &lt;sensitive&gt;
service_names = [
  "labflow-dev-api",
  "labflow-dev-web",
]
[exit 0]</div>
<div class="out">$ terraform output -raw database_url
postgresql://labflow_app:lab-only-Passw0rd-123456@db:5432/labflow
[exit 0]</div>
<p><code>output</code> không tham số thì che. Gọi <strong>đích danh</strong> bằng <code>-raw</code> hay <code>-json</code> thì in rõ: đây là thiết kế, để script đọc được. Giờ mở thẳng tệp state:</p>
<pre><code class="language-bash">grep lab-only-Passw0rd-123456 terraform.tfstate</code></pre>
<div class="out">$ grep lab-only-Passw0rd-123456 terraform.tfstate
      "value": "postgresql://labflow_app:lab-only-Passw0rd-123456@db:5432/labflow",
                "password": "lab-only-Passw0rd-123456",
                "password": "lab-only-Passw0rd-123456",</div>
<p>Ba dòng chữ rõ. Rồi tới <strong>tệp plan</strong> (plan lưu ra tệp để apply sau). Cần công cụ <code>jq</code> để lọc JSON:</p>
<pre><code class="language-bash">terraform plan -var-file=dev.tfvars -out=dev.tfplan
terraform show -json dev.tfplan | jq '.variables.db_password'</code></pre>
<div class="out">$ terraform show -json dev.tfplan | jq '.variables.db_password'
{
  "value": "lab-only-Passw0rd-123456"
}</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chỗ bạn nhập</div><div class="lz-nsub">Lịch sử lệnh của shell (nếu dùng -var), tệp tfvars, biến môi trường.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Màn hình và log CI</div><div class="lz-nsub">Phần lớn được che. Không phải mọi chỗ (xem mục dưới).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tệp state</div><div class="lz-nsub">Chữ rõ. Ai đọc được state là có mật khẩu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tệp plan và plan JSON</div><div class="lz-nsub">Chữ rõ. Đừng đính làm artifact (tệp CI lưu lại) cho mọi người tải.</div></div></div>
</div>
<p>Vậy bảo vệ thật nằm ở đâu? Ở <em>ai đọc được state và plan</em>: state từ xa có phân quyền hẹp và mã hoá khi lưu (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>). Terraform 1.10 trở lên có <code>ephemeral = true</code>: theo tài liệu, giá trị đó không được ghi vào state và plan. Đổi lại, nó chỉ dùng được ở những chỗ nhất định, ví dụ đối số write-only (chỉ ghi, từ Terraform 1.11) của provider có hỗ trợ. Đoạn dưới không chạy trong bài, vì máy soạn là 1.5.7:</p>
<pre><code class="language-text">variable "api_token" {
  type      = string
  sensitive = true
  ephemeral = true # Terraform 1.10+
}</code></pre>

<h3>Hai chỗ lớp che bị thủng trên 1.5.7</h3>
<p>Khi chạy bài này, máy soạn gặp hai trường hợp giá trị nhạy cảm <strong>vẫn in ra màn hình</strong>. Thứ nhất: luật <code>validation</code> của một biến nhạy cảm bị sai. Mật khẩu quá ngắn:</p>
<pre><code class="language-bash">TF_VAR_db_password=abc123 terraform plan -var-file=dev.tfvars</code></pre>
<div class="out">…
Error: Invalid value for variable

  on variables.tf line 49:
  49: variable "db_password" {
    ├────────────────
    │ var.db_password is "abc123"

The database password needs at least 16 characters.

This was checked by the validation rule at variables.tf:55,3-13.
[exit 1]</div>
<p>Thứ hai: đổi mật khẩu rồi plan. Phần <code>input</code> được che, nhưng thuộc tính <code>output</code> của <code>terraform_data</code> in nguyên mật khẩu <em>cũ</em>:</p>
<pre><code class="language-bash">TF_VAR_db_password=lab-only-Rotated-987654 terraform plan -var-file=dev.tfvars</code></pre>
<div class="out">…
  # terraform_data.db_user will be updated in-place
  ~ resource "terraform_data" "db_user" {
        id     = "2006ccac-5dbb-baa8-d9cf-308af5c34316"
      ~ input  = {
          ~ password = (sensitive value)
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - password = "lab-only-Passw0rd-123456"
          - user     = "labflow_app"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p><code>terraform state show terraform_data.db_user</code> trên máy soạn cũng in <code>password</code> rõ ở phần <code>output</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi <code>sensitive = true</code> là đủ để log CI an toàn.</strong> Hai output trên là bằng chứng ngược lại, đo trên Terraform 1.5.7. Mình không kiểm trên bản mới, nên đừng suy ra bản mới còn hay hết. Cách tránh: thử bản <em>bạn đang dùng</em> bằng giá trị giả; coi log của plan là dữ liệu nội bộ; đừng nhét bí mật vào <code>terraform_data</code> ngoài lab; luật kiểm cho bí mật thật nên đặt ở nơi sinh ra bí mật (trình quản lý mật khẩu), hoặc chấp nhận rủi ro một cách có ý thức.</p></div>

<h3>Đưa bí mật vào bằng đường nào</h3>
<table>
<thead><tr><th>Đường</th><th>Rò ở đâu</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td><code>-var db_password=…</code></td><td>Lịch sử shell, danh sách tiến trình</td><td>Tránh với bí mật</td></tr>
<tr><td>Tệp <code>*.secret.tfvars</code></td><td>Nằm trên đĩa; lỡ commit là lộ</td><td>Lab, nếu đã chặn bằng <code>.gitignore</code></td></tr>
<tr><td><code>TF_VAR_db_password</code></td><td>Tiến trình con trong cùng phiên đọc được</td><td>CI, lấy từ kho bí mật của CI</td></tr>
<tr><td>Trình quản lý bí mật</td><td>Vẫn vào state nếu gán vào tài nguyên thường</td><td>Dự án thật</td></tr>
</tbody>
</table>
<p>Nhập mà không để lại trong lịch sử lệnh (bash hoặc zsh): gõ lệnh, dán giá trị, Enter. Màn hình không hiện gì.</p>
<pre><code class="language-bash">read -rs TF_VAR_db_password
export TF_VAR_db_password
terraform plan -var-file=dev.tfvars
unset TF_VAR_db_password</code></pre>
<p>Phần <code>.gitignore</code> cho tfvars bí mật, và cách <em>hỏi git</em> xem tệp có bị chặn thật không:</p>
<pre><code class="language-text">*.tfstate
*.tfstate.*
*.tfplan
.terraform/
secret*.tfvars
*.secret.tfvars</code></pre>
<div class="out">$ git check-ignore -v prod.secret.tfvars terraform.tfstate prod.tfvars
.gitignore:6:*.secret.tfvars	prod.secret.tfvars
.gitignore:1:*.tfstate	terraform.tfstate
[exit 0]</div>
<p>Hai tệp đầu được kèm dòng luật đã chặn nó. <code>prod.tfvars</code> vắng mặt, tức là git <em>sẽ</em> nhận nó. Đúng ý, miễn trong đó không có bí mật. Lỡ có thì sao? Một máy quét bí mật như <strong>gitleaks</strong> có giúp, nhưng có giới hạn. Trong một thư mục thử riêng (máy cần cài gitleaks), tạo một <code>prod.tfvars</code> chứa một token GitHub <em>giả</em> (sinh lúc chạy) và một mật khẩu yếu <code>labflow2026</code>:</p>
<pre><code class="language-bash">gitleaks dir . --redact -v</code></pre>
<div class="out">$ gitleaks dir . --redact -v
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.884184
File:        prod.tfvars
Line:        2
…
7:00PM WRN leaks found: 1
[exit 1]</div>
<p>Nó bắt token vì token có hình dạng nhận ra được. Mật khẩu <code>labflow2026</code> ở dòng 3 <strong>lọt</strong>. Máy quét là lưới đỡ, không phải giấy phép để viết bí mật vào tfvars. Bí mật đã lỡ commit thì <em>đổi bí mật đó trước</em>, xoá khỏi lịch sử sau.</p>

<h3>tfvars theo môi trường: đổi tờ phiếu, phải đổi cả cuốn sổ</h3>
<p>Một mã, mỗi môi trường một tệp giá trị:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">*.tf</span><span class="lz-v">Mã chung: kiểu, luật, tài nguyên. Commit.</span></div>
<div class="lz-layer"><span class="lz-k">dev.tfvars</span><span class="lz-v">Giá trị dev không bí mật. Commit.</span></div>
<div class="lz-layer"><span class="lz-k">prod.tfvars</span><span class="lz-v">Giá trị prod không bí mật. Commit, review kỹ.</span></div>
<div class="lz-layer"><span class="lz-k">TF_VAR_…</span><span class="lz-v">Bí mật. Không nằm trong repo.</span></div>
<div class="lz-layer"><span class="lz-k">state</span><span class="lz-v">Mỗi môi trường một state riêng. Không bao giờ dùng chung.</span></div>
</div>
<p>Đừng đặt giá trị prod trong <code>terraform.tfvars</code> hay <code>*.auto.tfvars</code>: chúng tự nạp, người chạy không hề gõ chữ "prod". Còn dòng cuối của sơ đồ là chỗ nhiều người ngã. Ta vừa apply dev. Giờ "chỉ xem thử" prod (đặt lại mật khẩu giả, vì ở trên đã <code>unset</code>):</p>
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-Passw0rd-123456
terraform plan -var-file=prod.tfvars</code></pre>
<div class="out">…
  # terraform_data.service["api"] will be updated in-place
  ~ resource "terraform_data" "service" {
        id     = "375d722b-bcde-9959-c9b6-55e7a09a2392"
      ~ input  = {
          ~ memory_mb = 512 -&gt; 1024
          ~ name      = "labflow-dev-api" -&gt; "labflow-prod-api"
          ~ replicas  = 1 -&gt; 2
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - memory_mb = 512
          - name      = "labflow-dev-api"
          - port      = 4000
          - replicas  = 1
        } -&gt; (known after apply)
…
Plan: 0 to add, 3 to change, 0 to destroy.
…</div>
<p><code>0 to add, 3 to change</code>. Terraform <em>không</em> định dựng prod bên cạnh dev. Nó định <strong>biến dev thành prod</strong>, vì state bảo ba tài nguyên này là của cấu hình, còn giá trị mong muốn vừa đổi. <code>.tfvars</code> chỉ đổi tờ phiếu, không đổi cuốn sổ. Với tài nguyên thật, một số thay đổi như đổi tên có thể là xoá rồi tạo lại.</p>
<p>Cho prod một state riêng (ở đây dùng cờ <code>-state</code> của backend cục bộ, chỉ để thấy ý tưởng):</p>
<pre><code class="language-bash">terraform plan -var-file=prod.tfvars -state=prod.tfstate
terraform plan -var-file=dev.tfvars</code></pre>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.
…</div>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…</div>
<p>Giờ prod là "4 to add" và dev không đổi. Đừng dùng cờ <code>-state</code> ở dự án thật: quên gõ một lần là quay về đúng cái bẫy trên. Cách bền hơn (mỗi môi trường một thư mục và một backend) học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">bài 5.3</a>. Dọn lab:</p>
<pre><code class="language-bash">terraform destroy -var-file=dev.tfvars
rm -f dev.tfplan terraform.tfstate.backup</code></pre>

<h3>Cùng ý đó với bản ghi DNS Cloudflare</h3>
<p>Thư mục <code>iac-lab/bien-cloudflare</code>. Chạy <code>preflight.sh</code> của bài 0.1 trước, và chỉ dùng zone thử. Có ba luật <code>validation</code>: <code>zone_id</code> đúng dạng, <code>zone_name</code> không phải tên miền production, và mọi địa chỉ là IPv4 hợp lệ (<code>cidrnetmask</code> chỉ nhận IPv4, <code>can</code> đổi lỗi thành <code>false</code>). Thêm một <code>precondition</code> đối chiếu <code>zone_id</code> với <code>zone_name</code>.</p>
<p>Vì sao cần cái thứ tư? Nơi bản ghi được tạo do <code>zone_id</code> quyết định, còn luật trên <code>zone_name</code> chỉ so một chuỗi chữ. Ví dụ: bạn dán nhầm <code>zone_id</code> của production nhưng vẫn gõ <code>zone_name = "example.com"</code>. Cả ba luật <code>validation</code> đều qua. Khối <code>data</code> (chỉ đọc, không tạo gì) hỏi Cloudflare tên thật của zone mang ID đó, rồi <code>precondition</code> so tên ấy với <code>zone_name</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp chặn thật: token</span><span class="lz-v">Token chỉ có quyền trên zone thử. Dù cấu hình sai thế nào, Cloudflare cũng từ chối đụng vào zone khác.</span></div>
<div class="lz-layer"><span class="lz-k">precondition</span><span class="lz-v">Bắt <code>zone_id</code> và <code>zone_name</code> thuộc hai zone khác nhau.</span></div>
<div class="lz-layer"><span class="lz-k">validation trên zone_name</span><span class="lz-v">Chỉ chặn việc gõ nhầm tên production. Không biết gì về <code>zone_id</code>.</span></div>
</div>
<p><code>precondition</code> cũng không thay được token hẹp: nếu cả <code>zone_id</code> lẫn <code>zone_name</code> cùng trỏ vào một zone khác không bị cấm theo tên, hai giá trị vẫn khớp nhau. Token cần đọc được zone (quyền Zone Read) bên cạnh quyền sửa DNS, và cả hai chỉ cấp cho zone thử.</p>
<p>Tệp <code>main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

# Token lấy từ biến môi trường CLOUDFLARE_API_TOKEN,
# nên nó không bao giờ trở thành biến Terraform.
provider "cloudflare" {}

variable "zone_id" {
  description = "ID of the TEST zone"
  type        = string

  validation {
    condition     = can(regex("^[0-9a-f]{32}$", var.zone_id))
    error_message = "The zone_id must be 32 hexadecimal characters."
  }
}

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The zone_name must not be the production domain."
  }
}

variable "records" {
  description = "A records, keyed by subdomain"
  type = map(object({
    ipv4    = string
    proxied = optional(bool, true)
  }))

  validation {
    condition     = alltrue([for r in values(var.records) : can(cidrnetmask("&#36;{r.ipv4}/32"))])
    error_message = "Every ipv4 value must be a valid IPv4 address."
  }
}

# Hỏi Cloudflare: zone_id này thật ra là zone nào.
data "cloudflare_zone" "lab" {
  zone_id = var.zone_id
}

resource "cloudflare_dns_record" "a" {
  for_each = var.records

  zone_id = var.zone_id
  name    = "&#36;{each.key}.&#36;{var.zone_name}"
  type    = "A"
  content = each.value.ipv4
  ttl     = 1
  proxied = each.value.proxied

  lifecycle {
    precondition {
      condition     = data.cloudflare_zone.lab.name == var.zone_name
      error_message = "The zone_id belongs to a different zone than zone_name."
    }
  }
}</code></pre>
<p>Tệp <code>dev.tfvars</code>:</p>
<pre><code class="language-text"># Không bí mật: commit được. zone_id truyền bằng TF_VAR_zone_id.
zone_name = "example.com"

records = {
  dev-web = { ipv4 = "203.0.113.10" }
  dev-ssh = { ipv4 = "203.0.113.10", proxied = false }
}</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN="..."   # token phạm vi hẹp, chỉ zone THỬ
export TF_VAR_zone_id="..."
terraform init
terraform plan -var-file=dev.tfvars -var zone_name="$LAB_ZONE"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider Cloudflare và không có tài khoản; tệp chỉ qua <code>terraform fmt -check</code>; ba luật <code>validation</code> được thử riêng không kèm provider, còn khối <code>data</code> và <code>precondition</code> chưa chạy, mới đối chiếu với tài liệu provider 5.30.0) — trên máy bạn, cần thấy:</strong> plan định thêm hai <code>cloudflare_dns_record</code>. Đổi một địa chỉ thành <code>300.1.1.1</code> thì plan dừng với câu "Every ipv4 value must be a valid IPv4 address." <strong>Đạt khi</strong> cả hai điều trên đúng. Không cần apply.</p></div>
<p>Token để provider tự đọc từ biến môi trường, như đã học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">bài 2.3</a>: thứ không đi qua biến Terraform thì không có đường nào vào <code>variables</code> của tệp plan.</p>

<h3>Góc kẻ xấu: biến môi trường của CI là món hàng</h3>
<p>Năm 2021, Codecov công bố rằng script Bash Uploader của họ đã bị sửa để gửi biến môi trường của CI ra ngoài; khách hàng phải đổi toàn bộ bí mật CI. <code>TF_VAR_db_password</code> cũng chỉ là một biến môi trường. <code>sensitive</code> không giúp gì ở đây, vì kẻ tấn công đọc thẳng môi trường, không đọc output của Terraform.</p>
<ul>
<li>Chỉ cấp bí mật cho đúng bước chạy <code>plan</code>/<code>apply</code>, không cho cả pipeline.</li>
<li>Không chạy script tải từ internet trong job có bí mật.</li>
<li>Ưu tiên thông tin xác thực ngắn hạn (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a>).</li>
<li>Coi pull request từ người lạ là mã không tin được: đừng chạy plan của nó với bí mật prod.</li>
</ul>

<h3>Với cuongthai.com thì sao</h3>
<div class="note-ct"><p>Hiện bí mật nằm trong tệp <code>.env</code> trên VPS, triển khai bằng script chạy tay. Với một VPS, một môi trường, cách đó vẫn đủ; chưa cần biến Terraform cho những thứ không đổi. Nhưng ngày 10/10/2026, chạy test ở máy cá nhân với khoá R2 <em>thật</em> đã để rác trên bucket production (phải dọn tay 98 tệp), và cách sửa là "hộp cát" lưu trữ khi không phải production. Bài học cùng họ: <em>giá trị của môi trường nào phải đi với môi trường đó, và máy phải kiểm được</em>. Khi bạn dùng Terraform tạo bucket cho dev và prod, một <code>precondition</code> như ở ví dụ bucket chặn được việc ghép nhầm tên. Nó <strong>không</strong> chặn được ứng dụng đọc nhầm khoá trong <code>.env</code>.</p></div>
<p>Đáng tách biến và tfvars khi: có từ hai môi trường, hoặc người khác cũng chạy cấu hình, hoặc cùng một giá trị lặp ở nhiều chỗ. Giá trị không bao giờ đổi thì để trong <code>locals</code> cho gọn: mỗi biến là thêm một thứ người ta có thể điền sai.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Tuần đầu, intern thường được giao việc kiểu "đổi cỡ máy ở staging": mở <code>staging.tfvars</code> (hoặc thư mục môi trường), sửa một dòng, mở pull request kèm plan.</li>
<li>Giá trị không bí mật nằm trong repo để review được. Bí mật lấy từ kho bí mật của CI hoặc trình quản lý bí mật.</li>
<li>Biến của module có <code>description</code>, <code>type</code> cụ thể, và <code>validation</code> cho những gì từng gây sự cố.</li>
<li>Pipeline cố định cặp "tệp giá trị + backend" theo môi trường, người chạy không tự ghép.</li>
<li>Nhận lại mã của người khác ở dự án outsourcing: tìm <code>*.auto.tfvars</code>, <code>TF_VAR_</code> trong cấu hình CI và <code>required_version</code> trước khi chạy gì.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "<code>sensitive = true</code> làm gì?"</strong><br>Trả lời mẫu: che giá trị trong output của plan/apply; state và tệp plan vẫn giữ chữ rõ. Đào sâu: "Vậy bảo vệ bằng gì?" — phân quyền và mã hoá nơi lưu state, giá trị ephemeral ở bản mới. Lỗi hay gặp: nói "nó mã hoá mật khẩu".</p>
<p><strong>2 (intern/fresher). "Đặt cùng một biến ở <code>terraform.tfvars</code>, <code>TF_VAR_</code> và <code>-var</code> thì cái nào thắng?"</strong><br>Trả lời mẫu: <code>-var</code>, rồi tới <code>terraform.tfvars</code>, rồi biến môi trường. Đào sâu: "Vì sao CI của bạn đặt TF_VAR_ mà không ăn?" — có tệp tfvars trong repo đè lên. Lỗi hay gặp: tưởng biến môi trường mạnh hơn tệp, như quen ở nhiều ứng dụng Node.js.</p>
<p><strong>3 (1–2 năm). "<code>validation</code>, <code>precondition</code>, <code>check</code> khác nhau thế nào?"</strong><br>Trả lời mẫu: kiểm một đầu vào; kiểm điều kiện quanh một tài nguyên và chặn; kiểm và chỉ cảnh báo. Đào sâu: "Vì sao đội bạn không dùng check để chặn?" — vì mã thoát vẫn 0. Lỗi hay gặp: nghĩ <code>terraform validate</code> chạy luật với giá trị prod.</p>
<p><strong>4 (3+ năm). "Bạn tổ chức giá trị cho nhiều môi trường thế nào, và rủi ro lớn nhất là gì?"</strong><br>Trả lời mẫu: mã chung, giá trị tách theo môi trường, state và quyền tách riêng, pipeline ghép sẵn. Rủi ro: áp giá trị môi trường này lên state môi trường kia. Đào sâu: "Workspace có giải quyết không?" — tách state, nhưng dễ đứng nhầm workspace và thường dùng chung backend, quyền. Lỗi hay gặp: chỉ nói "mỗi môi trường một tfvars".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng <code>iac-lab/bien</code> như trên. Chạy <code>unset TF_VAR_db_password</code> (làm theo bài xong thì biến này có thể còn trong shell), rồi chạy <code>terraform plan -input=false</code> và đếm số biến bị báo thiếu.</li>
<li>Thêm vào <code>variables.tf</code> một luật cho <code>services</code>: mọi <code>memory_mb</code> từ 128 tới 2048. Rồi thử một giá trị sai, đủ cả mật khẩu giả và <code>dev.tfvars</code>:
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-Passw0rd-123456
terraform plan -var-file=dev.tfvars -var 'services={api={port=4000,memory_mb=64}}'</code></pre></li>
<li>Giữ <code>TF_VAR_db_password</code> của bước 2, bỏ <code>-var</code> thử, apply với <code>dev.tfvars</code>, rồi plan với <code>prod.tfvars</code>. Giải thích bằng lời vì sao ra <code>to change</code> chứ không phải <code>to add</code>.</li>
<li>Tìm mật khẩu giả bằng <code>grep</code> trong <code>terraform.tfstate</code>, sau đó destroy.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 báo đúng 3 biến; bước 2 dừng với câu lỗi bạn tự viết; bước 3 thấy <code>Plan: 0 to add, 3 to change, 0 to destroy.</code>; bước 4 tìm thấy mật khẩu giả dạng chữ rõ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">input variable (biến đầu vào)</span><span class="v">Giá trị người ngoài đưa vào cấu hình, đọc bằng var.tên.</span></div>
<div class="kv"><span class="k">tfvars (tệp giá trị biến)</span><span class="v">Tệp gán giá trị cho biến; chỉ vài tên được tự nạp.</span></div>
<div class="kv"><span class="k">validation (kiểm tra hợp lệ)</span><span class="v">Luật gắn vào biến, sai thì chặn plan.</span></div>
<div class="kv"><span class="k">precondition (điều kiện tiên quyết)</span><span class="v">Điều phải đúng trước khi Terraform xử lý tài nguyên.</span></div>
<div class="kv"><span class="k">sensitive (nhạy cảm)</span><span class="v">Che trên màn hình, không mã hoá nơi lưu.</span></div>
<div class="kv"><span class="k">ephemeral (tạm thời)</span><span class="v">Từ 1.10, giá trị không ghi vào state và plan.</span></div>
<div class="kv"><span class="k">nullable (cho phép null)</span><span class="v">false thì gán null sẽ quay về default.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Không có <code>default</code> nghĩa là bắt buộc; biến nguy hiểm thì nên bắt buộc.</li>
<li>Dòng lệnh thắng tệp tự nạp, tệp thắng <code>TF_VAR_</code>, và tên <code>TF_VAR_</code> gõ sai thì im lặng.</li>
<li><code>validation</code> chặn một giá trị sai, <code>precondition</code> chặn tổ hợp sai, <code>check</code> chỉ nhắc.</li>
<li><code>sensitive</code> không mã hoá: state và tệp plan giữ chữ rõ, và trên 1.5.7 có chỗ vẫn in ra màn hình.</li>
<li>Đổi <code>.tfvars</code> mà giữ state là sửa môi trường cũ, không phải dựng môi trường mới.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/values/variables" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — Input variables</span><span class="lc-sub">Cách khai biến, gán giá trị và thứ tự ưu tiên chính thức.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/validate" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Terraform — Validate your configuration</span><span class="lc-sub">validation, precondition, postcondition và check đặt cạnh nhau.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/manage-sensitive-data" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Terraform — Manage sensitive data</span><span class="lc-sub">sensitive, ephemeral và thứ gì vẫn vào state.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">Thông báo chính thức về script bị sửa để lấy biến môi trường CI.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — count, for_each, dynamic blocks and conditionals|||3.2 — count, for_each, dynamic block và điều kiện",
      slug: "iac-3-2-vong-lap",
      type: "LESSON",
      isFreePreview: true,
      description: "Lặp bằng count và for_each mà không xoá nhầm, chuyển đổi bằng moved, tạo nhiều bản ghi DNS từ một map, dynamic block và toán tử ba ngôi, chạy thật bằng Terraform.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · Loops and conditions</span>
<h2>Terraform recognises each instance by its address, so choosing how to loop is choosing what gets destroyed when the list changes</h2>
<p class="lead">Writing one block that yields ten DNS records is easy. The hard part is removing one line: does Terraform delete exactly that instance, or also shuffle the ones after it? After this lesson you can loop with <code>count</code> and <code>for_each</code>, switch from one to the other without destroying anything, write conditions, and use <code>dynamic</code> where it belongs.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3 — Variables, outputs and modules</a>: with <code>count</code> the identity of an instance is its <em>position</em>; with <code>for_each</code> it is its <em>key</em>; and <code>count = var.enabled ? 1 : 0</code> is a 0/1 switch. This lesson does not repeat the queue example used there. It goes further: the rules keys must obey, safe migration, <code>for</code> expressions and <code>dynamic</code>. You can follow it without the AWS course.</p></div>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, how to read <code>+ ~ - -/+</code> from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">lesson 2.4</a>, and typed variables from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">lesson 3.1</a>. No cloud account is required. All output was produced with Terraform <strong>1.5.7</strong> (an old release) on the authoring machine; your IDs will differ.</p>

<h3>A queue ticket versus a national ID number</h3>
<p>At a service desk you hold ticket 2. Person 1 leaves, the desk renumbers, and you become number 1. A ticket only says <em>where you stand</em>. A national ID is different: whoever comes or goes, your number stays.</p>
<p><code>count</code> (how many instances) hands out queue tickets. <code>for_each</code> (one per element) issues ID numbers. Both are <strong>meta-arguments</strong> (special arguments understood by Terraform itself and usable on any resource), and one block may use only one of them.</p>
<table>
<thead><tr><th></th><th><code>count</code></th><th><code>for_each</code></th></tr></thead>
<tbody>
<tr><td>Accepts</td><td>A whole number</td><td>A map, or a set (no duplicates, no order) of strings</td></tr>
<tr><td>Inside the block</td><td><code>count.index</code> (0, 1, 2…)</td><td><code>each.key</code>, <code>each.value</code></td></tr>
<tr><td>Instance address</td><td><code>terraform_data.record[1]</code></td><td><code>terraform_data.record["api"]</code></td></tr>
<tr><td>Good for</td><td>0/1 switches, identical copies</td><td>Named things: records, buckets, machines</td></tr>
</tbody>
</table>
<p>A <strong>resource address</strong> is the name Terraform writes into state (its ledger of managed things) to tie a line of code to a real object. Keep the address stable and you keep the object.</p>

<h3>Run 1: removing a middle element under count</h3>
<p>Create <code>iac-lab/dem/main.tf</code>. <code>terraform_data</code> is a built-in resource that only writes to state. <code>triggers_replace</code> forces a replacement when its value changes, standing in for a field a vendor will not let you edit in place.</p>
<pre><code class="language-text">variable "names" {
  type    = list(string)
  default = ["web", "api", "ssh"]
}

resource "terraform_data" "record" {
  count = length(var.names)

  input = "&#36;{var.names[count.index]}.example.com"

  # Stands for a field that cannot be changed in place.
  triggers_replace = var.names[count.index]
}</code></pre>
<pre><code class="language-bash">cd iac-lab/dem
terraform init
terraform apply          # read the plan, type yes
terraform state list</code></pre>
<div class="out">$ terraform state list
terraform_data.record[0]
terraform_data.record[1]
terraform_data.record[2]
[exit 0]</div>
<p>Now remove <code>api</code>, the middle element. You expect the plan to delete one thing:</p>
<pre><code class="language-bash">terraform plan -var 'names=["web","ssh"]'</code></pre>
<div class="out">…
Terraform will perform the following actions:

  # terraform_data.record[1] must be replaced
-/+ resource "terraform_data" "record" {
      ~ id               = "3b482c70-a88f-14c9-776c-3efad8e48790" -&gt; (known after apply)
      ~ input            = "api.example.com" -&gt; "ssh.example.com"
      ~ output           = "api.example.com" -&gt; (known after apply)
      ~ triggers_replace = "api" -&gt; "ssh"
    }

  # terraform_data.record[2] will be destroyed
  # (because index [2] is out of range for count)
  - resource "terraform_data" "record" {
      - id               = "c1e88e01-9e93-f416-3424-c96334af7525" -&gt; null
      - input            = "ssh.example.com" -&gt; null
      - output           = "ssh.example.com" -&gt; null
      - triggers_replace = "ssh" -&gt; null
    }

Plan: 1 to add, 0 to change, 2 to destroy.
…</div>
<p>Read carefully: <code>record[1]</code> (currently api) is <em>replaced</em> with ssh, and <code>record[2]</code> (the real, running ssh) is <em>destroyed</em>. You only wanted api gone, yet ssh is torn down and rebuilt too.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Before</span><span class="lz-t">[0] web · [1] api · [2] ssh</span><span class="lz-d">State remembers three positions.</span></div>
<div class="lz-step"><span class="lz-k">New code</span><span class="lz-t">[0] web · [1] ssh</span><span class="lz-d">ssh slides up to position 1.</span></div>
<div class="lz-step"><span class="lz-k">Compare by position</span><span class="lz-t">[1]: api becomes ssh</span><span class="lz-d">Terraform thinks instance 1 was edited.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">[2] is surplus</span><span class="lz-d">Position 2 left the code, so it is destroyed.</span></div>
</div>
<p>For a real object whose field cannot be edited in place, the gap between "destroy" and "create" is time when it does not exist. For a DNS record that means the name may fail to resolve meanwhile. An in-place field is not much better: the plan shows <code>~</code> on objects you never meant to touch.</p>

<h3>for_each: the rules for keys</h3>
<p><code>for_each</code> does not accept a list. Pass a <code>list(string)</code> straight in:</p>
<div class="out">…
Error: Invalid for_each argument

  on main.tf line 7, in resource "terraform_data" "record":
   7:   for_each = var.names
    ├────────────────
    │ var.names is list of string with 2 elements

The given "for_each" argument value is unsuitable: the "for_each" argument
must be a map, or set of strings, and you have provided a value of type list
of string.
…</div>
<p>A list is ordered and may repeat, while keys must be unique. Convert with <code>toset()</code>. Remember two consequences, measured with <code>terraform console</code> (a place to try expressions):</p>
<div class="out">$ terraform console
&gt; toset(["web", "api", "web"])
toset([
  "api",
  "web",
])
&gt; [for k, v in { web = 1, api = 2 } : k]
[
  "api",
  "web",
]</div>
<p>First result: the duplicate <code>web</code> is <strong>silently dropped</strong> and the original order is gone. Second: iterating a map follows the keys alphabetically, not the order you wrote them.</p>
<p>One more thing to remember: a set has no key–value pairs, so when <code>for_each</code> receives a set, <strong><code>each.key</code> and <code>each.value</code> are the same thing</strong>, the element itself. With <code>toset(["web", "api"])</code>, instance <code>["web"]</code> has <code>each.key = "web"</code> and <code>each.value = "web"</code>. With a map they differ: the key, and the value after the <code>=</code>.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Keys are unique strings</span><span class="v">A map or a set of strings.</span></div>
<div class="kv"><span class="k">Keys must be known at plan time</span><span class="v">Not taken from an ID that only exists after apply.</span></div>
<div class="kv"><span class="k">Keys must not be sensitive</span><span class="v">Keys are printed everywhere, as seen in lesson 3.1.</span></div>
<div class="kv"><span class="k">No values that change per run</span><span class="v">The docs forbid keys built from uuid, bcrypt, timestamp.</span></div>
</div>

<h3>From count to for_each without destroying anything</h3>
<p>On real projects you often inherit code that uses <code>count</code>. Keep working inside <code>iac-lab/dem</code>, because the state for the three instances lives there. Change <code>iac-lab/dem/main.tf</code> to the following (the variable is now a <code>set(string)</code>, so <code>each.key</code> is the name itself):</p>
<pre><code class="language-text">variable "names" {
  type    = set(string)
  default = ["web", "api", "ssh"]
}

resource "terraform_data" "record" {
  for_each = var.names

  input            = "&#36;{each.key}.example.com"
  triggers_replace = each.key
}</code></pre>
<p>Save it, then only <em>plan</em>, do not apply:</p>
<pre><code class="language-bash">cd iac-lab/dem      # from the folder that holds iac-lab; skip this line if you are already in dem
terraform plan</code></pre>
<div class="out">…
  # terraform_data.record[0] will be destroyed
  # (because resource does not use count)
…
Plan: 3 to add, 0 to change, 3 to destroy.
…</div>
<p>Three destroyed, three created. To Terraform, <code>record[0]</code> and <code>record["web"]</code> are unrelated addresses. You have to tell it with a <code>moved</code> block (this address has moved). Create <code>iac-lab/dem/moved.tf</code>:</p>
<pre><code class="language-text">moved {
  from = terraform_data.record[0]
  to   = terraform_data.record["web"]
}

moved {
  from = terraform_data.record[1]
  to   = terraform_data.record["api"]
}

moved {
  from = terraform_data.record[2]
  to   = terraform_data.record["ssh"]
}</code></pre>
<p>Plan again (still inside <code>iac-lab/dem</code>):</p>
<pre><code class="language-bash">terraform plan</code></pre>
<div class="out">…
Terraform will perform the following actions:

  # terraform_data.record[1] has moved to terraform_data.record["api"]
    resource "terraform_data" "record" {
        id               = "3b482c70-a88f-14c9-776c-3efad8e48790"
        # (3 unchanged attributes hidden)
    }

  # terraform_data.record[2] has moved to terraform_data.record["ssh"]
    resource "terraform_data" "record" {
        id               = "c1e88e01-9e93-f416-3424-c96334af7525"
        # (3 unchanged attributes hidden)
    }

  # terraform_data.record[0] has moved to terraform_data.record["web"]
    resource "terraform_data" "record" {
        id               = "a780c091-aa00-952a-0cc1-195ce5bdd184"
        # (3 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.
…</div>
<p><code>0 to add, 0 to change, 0 to destroy</code>: only the ledger is renamed, real objects are untouched. Apply, then repeat the earlier removal:</p>
<pre><code class="language-bash">terraform apply          # read the plan, type yes
terraform plan -var 'names=["web","ssh"]'</code></pre>
<div class="out">…
Terraform will perform the following actions:

  # terraform_data.record["api"] will be destroyed
  # (because key ["api"] is not in for_each map)
  - resource "terraform_data" "record" {
      - id               = "3b482c70-a88f-14c9-776c-3efad8e48790" -&gt; null
      - input            = "api.example.com" -&gt; null
      - output           = "api.example.com" -&gt; null
      - triggers_replace = "api" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
…</div>
<p>Only <code>api</code> is destroyed. <code>moved</code> and other state edits are covered in depth in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing moved blocks from memory of the order.</strong> You must know what <code>[1]</code> really is. Pair <code>[1]</code> with <code>["ssh"]</code> by mistake and state now lies, so the plan will want to edit or replace those objects to "match the code". If the differing field can be edited in place, the plan has <em>no</em> add or destroy at all, only <code>~</code>. In a separate run with a <code>terraform_data</code> that has no <code>triggers_replace</code>, cross-pairing <code>[1]</code> and <code>[2]</code> gave the summary <code>0 to add, 2 to change, 0 to destroy</code>: two real objects about to swap contents. Instead: run <code>terraform state list</code> and <code>terraform state show</code> for each address first. When a pull request only changes addresses, merge only if the plan says exactly <code>0 to add, 0 to change, 0 to destroy</code>; a <code>~</code> also means stop.</p></div>

<h3>One map, many DNS records</h3>
<p>Now something closer to real work. Data lives in a map, logic in one block. The key is an id <em>you choose and never change</em> (<code>web_a</code>), separate from the host name and IP address, which may change.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">var.records</div><div class="lz-nsub">A map of five entries: data anyone can edit.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">local.active</div><div class="lz-nsub">A for expression filters out enabled = false.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.record</div><div class="lz-nsub">for_each: one instance per key.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.monitor and outputs</div><div class="lz-nsub">Loop again over step 3 with the same keys.</div></div></div>
</div>
<p>The folder <code>iac-lab/dns</code> has three files. <code>variables.tf</code>:</p>
<pre><code class="language-text">variable "zone_name" {
  type    = string
  default = "example.com"
}

variable "server_ip" {
  type    = string
  default = "203.0.113.10"
}

variable "maintenance" {
  type    = bool
  default = false
}

variable "records" {
  description = "DNS records, keyed by a stable id that never changes"
  type = map(object({
    name    = string
    type    = string
    content = optional(string)
    proxied = optional(bool, false)
    enabled = optional(bool, true)
  }))
  default = {
    web_a     = { name = "web", type = "A", proxied = true }
    api_a     = { name = "api", type = "A", proxied = true }
    ssh_a     = { name = "ssh", type = "A" }
    www_cname = { name = "www", type = "CNAME", content = "web.example.com", proxied = true }
    grafana_a = { name = "grafana", type = "A", enabled = false }
  }
}</code></pre>
<p><code>main.tf</code>:</p>
<pre><code class="language-text">locals {
  active = { for key, r in var.records : key =&gt; r if r.enabled }
}

resource "terraform_data" "record" {
  for_each = local.active

  input = {
    fqdn    = "&#36;{each.value.name}.&#36;{var.zone_name}"
    type    = each.value.type
    content = each.value.content != null ? each.value.content : var.server_ip
    proxied = each.value.proxied
    ttl     = each.value.proxied ? 1 : 300
  }
}

# One monitor per record: loop over the resource above, same keys.
resource "terraform_data" "monitor" {
  for_each = terraform_data.record

  input = "watch &#36;{each.value.output.fqdn}"
}

# An on/off switch: zero or one instance.
resource "terraform_data" "maintenance" {
  count = var.maintenance ? 1 : 0

  input = "maintenance page"
}</code></pre>
<p><code>outputs.tf</code>:</p>
<pre><code class="language-text">output "names" {
  value = { for key, r in terraform_data.record : key =&gt; r.output.fqdn }
}

output "maintenance" {
  value = one(terraform_data.maintenance[*].output)
}</code></pre>
<p>The unfamiliar parts:</p>
<ul>
<li><code>{ for key, r in var.records : key =&gt; r if r.enabled }</code>: a <strong>for expression</strong> (build a new collection from an old one). Like <code>Object.entries().filter()</code> in JavaScript: keep the key, drop disabled entries.</li>
<li><code>each.key</code> is <code>web_a</code>, <code>each.value</code> is that entry's object.</li>
<li><code>for_each = terraform_data.record</code>: a resource that uses <code>for_each</code> is a map of instances, so you can pass it straight to another <code>for_each</code>. (A resource that uses <code>count</code> is a list and cannot be passed in that way.) Keys carry over and the two stay paired.</li>
<li><code>optional(bool, true)</code>: the field may be omitted, and then takes the value after the comma.</li>
</ul>
<pre><code class="language-bash">cd ../dns
terraform init
terraform apply
terraform state list</code></pre>
<div class="out">…
Plan: 8 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 8 added, 0 changed, 0 destroyed.

Outputs:

names = {
  "api_a" = "api.example.com"
  "ssh_a" = "ssh.example.com"
  "web_a" = "web.example.com"
  "www_cname" = "www.example.com"
}
[exit 0]</div>
<div class="out">$ terraform state list
terraform_data.monitor["api_a"]
terraform_data.monitor["ssh_a"]
terraform_data.monitor["web_a"]
terraform_data.monitor["www_cname"]
terraform_data.record["api_a"]
terraform_data.record["ssh_a"]
terraform_data.record["web_a"]
terraform_data.record["www_cname"]
[exit 0]</div>
<p>Eight instances: four records (grafana is off) and four monitors. Show one by address. In bash/zsh wrap it in single quotes, otherwise the shell mangles <code>[ ]</code> and the quotes:</p>
<pre><code class="language-bash">terraform state show 'terraform_data.record["ssh_a"]'</code></pre>
<div class="out">$ terraform state show 'terraform_data.record["ssh_a"]'
# terraform_data.record["ssh_a"]:
resource "terraform_data" "record" {
    id     = "1dfb2681-8b76-4351-3a7c-0b91a7312d99"
    input  = {
        content = "203.0.113.10"
        fqdn    = "ssh.example.com"
        proxied = false
        ttl     = 300
        type    = "A"
    }
    output = {
        content = "203.0.113.10"
        fqdn    = "ssh.example.com"
        proxied = false
        ttl     = 300
        type    = "A"
    }
}
[exit 0]</div>

<h3>Add, edit, remove, rename: four plans to recognise</h3>
<p>Each case below changes one thing in the map and runs <code>plan</code> (the lesson script feeds the edited map through a <code>-var-file</code>; editing <code>default</code> works too).</p>
<p><strong>Enable grafana</strong> (remove <code>enabled = false</code>). The summary says 2: one record (shown) and its monitor (trimmed):</p>
<div class="out">…
  # terraform_data.record["grafana_a"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content = "203.0.113.10"
          + fqdn    = "grafana.example.com"
          + proxied = false
          + ttl     = 300
          + type    = "A"
        }
      + output = (known after apply)
    }

Plan: 2 to add, 0 to change, 0 to destroy.
…</div>
<p><strong>Turn off the proxy for api</strong> (remove <code>proxied = true</code>). "2 to change" is this record plus its monitor, because the monitor reads the record's <code>output</code>, which is only known again after apply:</p>
<div class="out">…
  # terraform_data.record["api_a"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "f7b328f7-376f-7f5c-ce55-bbdedbc48833"
      ~ input  = {
          ~ proxied = true -&gt; false
          ~ ttl     = 1 -&gt; 300
            # (3 unchanged attributes hidden)
        }
      ~ output = {
          - content = "203.0.113.10"
          - fqdn    = "api.example.com"
          - proxied = true
          - ttl     = 1
          - type    = "A"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 2 to change, 0 to destroy.
…</div>
<p><code>~</code> means edited in place. <code>ttl</code> (how long other machines may cache the DNS answer) changed with it because of the conditional. In Cloudflare, <code>ttl = 1</code> means automatic.</p>
<p><strong>Remove the api_a entry:</strong></p>
<div class="out">…
  # terraform_data.monitor["api_a"] will be destroyed
  # (because key ["api_a"] is not in for_each map)
…
  # terraform_data.record["api_a"] will be destroyed
  # (because key ["api_a"] is not in for_each map)
…
Plan: 0 to add, 0 to change, 2 to destroy.
…</div>
<p><strong>Rename the key</strong> <code>ssh_a</code> to <code>ssh_admin</code>, values unchanged:</p>
<div class="out">…
  # terraform_data.record["ssh_a"] will be destroyed
  # (because key ["ssh_a"] is not in for_each map)
…
  # terraform_data.record["ssh_admin"] will be created
…
Plan: 2 to add, 0 to change, 2 to destroy.
…</div>
<table>
<thead><tr><th>You change</th><th>Plan</th><th>Why</th></tr></thead>
<tbody>
<tr><td>Add a key</td><td><code>+</code></td><td>New address</td></tr>
<tr><td>Edit a value</td><td><code>~</code> (or <code>-/+</code> if that field cannot change in place)</td><td>Same address</td></tr>
<tr><td>Drop a key, or a filter excludes it</td><td><code>-</code></td><td>Address disappears</td></tr>
<tr><td>Rename a key</td><td><code>-</code> and <code>+</code></td><td>Needs <code>moved</code></td></tr>
</tbody>
</table>
<p>Note row three: <code>enabled = false</code> is not "pause". It <strong>destroys</strong> the record.</p>

<h3>The ternary operator: pick one of two</h3>
<p>A <strong>conditional expression</strong> is written exactly as in JavaScript: <code>condition ? if_true : if_false</code>. HCL has no separate <code>if</code> statement. In the lab it does three jobs: choose <code>ttl</code>, fill <code>content</code> when omitted, and switch a whole resource on or off:</p>
<pre><code class="language-bash">terraform plan -var maintenance=true</code></pre>
<div class="out">…
  # terraform_data.maintenance[0] will be created
  + resource "terraform_data" "maintenance" {
      + id     = (known after apply)
      + input  = "maintenance page"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
…</div>
<p>A resource with <code>count</code> is always a list, even with one instance or none. Reading <code>[0]</code> while the switch is off fails (tried separately with an output <code>terraform_data.page[0].id</code>):</p>
<div class="out">…
Error: Invalid index

  on main.tf line 11, in output "page_id":
  11:   value = terraform_data.page[0].id
    ├────────────────
    │ terraform_data.page is empty tuple

The given key does not identify an element in this collection value: the
collection has no elements.
…</div>
<p>The safe form is <code>one(terraform_data.maintenance[*].output)</code>: <code>[*]</code> collects a list, and <code>one</code> returns its single element, or <code>null</code> (no value) if the list is empty.</p>
<p>Both branches should have the same type. If not, Terraform tries to convert them to a common one, sometimes surprisingly:</p>
<div class="out">…
&gt; true ? 12 : "hello"
"12"
&gt; false ? 12 : "hello"
"hello"
&gt; true ? ["a"] : "b"

Error: Inconsistent conditional result types

  on &lt;console-input&gt; line 1:
  (source code not available)

The true and false result expressions must have consistent types. The 'true'
value is tuple, but the 'false' value is string.
…</div>
<p>The number <code>12</code> became the string <code>"12"</code> because the other branch is text. And with three or four choices, do not nest ternaries. Use a lookup map:</p>
<div class="out">…
&gt; { dev = 300, prod = 3600 }["prod"]
3600
&gt; lookup({ dev = 300, prod = 3600 }, "qa", 60)
60</div>
<p><code>lookup(map, key, default)</code> returns the default when the key is missing. Convenient, but a misspelt environment name silently gets <code>60</code>. If a mistake should stop the run, use <code>map["key"]</code>.</p>

<h3>Keys must be known before apply</h3>
<p>A plan is an estimate: Terraform must be able to count <em>how many instances there will be and what they are called</em>. Using the ID of a machine that does not exist yet as a key makes that impossible:</p>
<pre><code class="language-text">resource "terraform_data" "server" {
  input = "vps-1"
}

resource "terraform_data" "dns" {
  for_each = toset([terraform_data.server.id])

  input = each.key
}</code></pre>
<div class="out">…
Error: Invalid for_each argument

  on main.tf line 6, in resource "terraform_data" "dns":
   6:   for_each = toset([terraform_data.server.id])
    ├────────────────
    │ terraform_data.server.id is a string, known only after apply

The "for_each" set includes values derived from resource attributes that
cannot be determined until apply, and so Terraform cannot determine the full
set of keys that will identify the instances of this resource.

When working with unknown values in for_each, it's better to use a map value
where the keys are defined statically in your configuration and where only
the values contain apply-time results.
…</div>
<p>The message shows the way out: <strong>keys written in your code, values allowed to be unknown</strong>.</p>
<pre><code class="language-text">resource "terraform_data" "dns" {
  for_each = { vps1 = terraform_data.server.id }

  input = each.value
}</code></pre>
<div class="out">…
  # terraform_data.dns["vps1"] will be created
  + resource "terraform_data" "dns" {
      + id     = (known after apply)
      + input  = (known after apply)
…
Plan: 2 to add, 0 to change, 0 to destroy.
…</div>
<p>The same applies to <code>count</code>:</p>
<div class="out">…
Error: Invalid count argument

  on main.tf line 6, in resource "terraform_data" "dns":
   6:   count = length(terraform_data.server.id)

The "count" value depends on resource attributes that cannot be determined
until apply, so Terraform cannot predict how many instances will be created.
To work around this, use the -target argument to first apply only the
resources that the count depends on.
…</div>
<p>Both messages mention <code>-target</code> (apply only part). That is an emergency workaround, not a daily process: make the keys static so CI finishes in one run.</p>

<h3>for expressions: filter, group, flatten</h3>
<p>Real data is rarely already the right shape. Take two MX records (mail receivers) both named <code>mail</code>. Create <code>iac-lab/bieu-thuc/main.tf</code>:</p>
<pre><code class="language-text">locals {
  mx = [
    { name = "mail", server = "mx1.example.com" },
    { name = "mail", server = "mx2.example.com" },
  ]
}</code></pre>
<p><code>local.mx</code> is a list of two objects. In <code>for r in local.mx</code>, <code>r</code> is each object in turn, so <code>r.name</code> is <code>"mail"</code> and <code>r.server</code> is the mail server's name. Run <code>terraform console</code> in that folder and type the two expressions below. Using <code>r.name</code> as the key makes the two entries collide:</p>
<div class="out">$ terraform console
&gt; { for r in local.mx : r.name =&gt; r.server }

Error: Duplicate object key

  on &lt;console-input&gt; line 1:
  (source code not available)

Two different items produced the key "mail" in this 'for' expression. If
duplicates are expected, use the ellipsis (...) after the value expression to
enable grouping by key.
&gt; { for r in local.mx : r.name =&gt; r.server... }
{
  "mail" = [
    "mx1.example.com",
    "mx2.example.com",
  ]
}</div>
<p>Add <code>...</code> to group values with the same key into a list. If you need one resource per MX, do the opposite: build a key that is unique enough, such as name plus server.</p>
<p>Two-level data (each site has several subdomains) needs <code>flatten</code> and then a new map. To type along, add the line <code>sites = { labflow = ["web", "api"], shop = ["web"] }</code> inside the <code>locals</code> block above and reopen the console:</p>
<div class="out">$ terraform console
&gt; flatten([for site, subs in local.sites : [for s in subs : "&#36;{site}/&#36;{s}"]])
[
  "labflow/web",
  "labflow/api",
  "shop/web",
]
&gt; { for x in flatten([for site, subs in local.sites : [for s in subs : { site = site, sub = s }]]) : "&#36;{x.site}/&#36;{x.sub}" =&gt; x.sub }
{
  "labflow/api" = "api"
  "labflow/web" = "web"
  "shop/web" = "web"
}</div>
<p>The second result can go straight into <code>for_each</code>: the <code>site/sub</code> key is unique and readable.</p>

<h3>dynamic: generating repeated blocks inside one resource</h3>
<p><code>for_each</code> multiplies whole resources. But some resources contain many similar <strong>nested blocks</strong> (inner blocks written without <code>=</code>), for example a firewall with several <code>rule</code> blocks. A <strong>dynamic block</strong> generates them from a collection. Picture a warranty slip: one sheet (the resource) with several lines (blocks), as many as the items bought.</p>
<p>An example with the firewall of the VPS vendor Hetzner (provider <code>hcloud</code>, met in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">lesson 2.3</a>). File <code>firewall.tf</code>:</p>
<pre><code class="language-text">variable "inbound_rules" {
  type = map(object({
    port       = string
    source_ips = optional(list(string), ["0.0.0.0/0", "::/0"])
  }))
}

resource "hcloud_firewall" "web" {
  name = "labflow-lab-web"

  dynamic "rule" {
    for_each = var.inbound_rules

    content {
      description = rule.key
      direction   = "in"
      protocol    = "tcp"
      port        = rule.value.port
      source_ips  = rule.value.source_ips
    }
  }
}</code></pre>
<ul>
<li><code>dynamic "rule"</code>: the quoted name is the type of nested block to generate.</li>
<li><code>for_each</code>: one block per element.</li>
<li><code>content</code>: the body of each block.</li>
<li><code>rule.key</code>, <code>rule.value</code>: <strong>not</strong> <code>each</code>. The loop variable takes the block's name; declare <code>iterator</code> to rename it.</li>
</ul>
<p>The authoring machine cannot download the <code>hcloud</code> provider. So you can still see the expansion, script <code>02-sim.mjs</code> reads <code>var.inbound_rules</code> through a real <code>terraform console</code> and expands it in Node (its first line says in Vietnamese: SIMULATION, not the real hcloud provider):</p>
<div class="out">MÔ PHỎNG (không phải provider hcloud thật) — quy tắc theo developer.hashicorp.com/terraform/language/expressions/dynamic-blocks
rule {
  description = "http"
  direction   = "in"
  protocol    = "tcp"
  port        = "80"
  source_ips  = ["0.0.0.0/0","::/0"]
}
rule {
  description = "https"
  direction   = "in"
  protocol    = "tcp"
  port        = "443"
  source_ips  = ["0.0.0.0/0","::/0"]
}
rule {
  description = "ssh"
  direction   = "in"
  protocol    = "tcp"
  port        = "22"
  source_ips  = ["198.51.100.7/32"]
}</div>
<p>The simulation keeps two things: one block per element, and a map walked in key order. It <strong>skips</strong> provider type checks, API calls and how a real plan displays this. (<code>firewall.tf</code> has only passed <code>terraform fmt -check</code>.)</p>
<p><code>dynamic</code> can only generate blocks <em>the resource already defines</em>, and never meta blocks such as <code>lifecycle</code> or <code>provisioner</code>. A real run: try two dynamic blocks on <code>terraform_data</code>: <code>rule</code> (<code>terraform_data</code> has no such block) and <code>lifecycle</code> (a meta block). The code in <code>main.tf</code> of a scratch folder:</p>
<pre><code class="language-text">resource "terraform_data" "t" {
  dynamic "rule" {
    for_each = ["80"]
    content {
      port = rule.value
    }
  }

  dynamic "lifecycle" {
    for_each = ["x"]
    content {}
  }
}</code></pre>
<p>Run <code>terraform init</code>, then <code>terraform validate</code>. Both are rejected with the same kind of message:</p>
<div class="out">$ terraform validate

Error: Unsupported block type

  on main.tf line 2, in resource "terraform_data" "t":
   2:   dynamic "rule" {

Blocks of type "rule" are not expected here.

Error: Unsupported block type

  on main.tf line 9, in resource "terraform_data" "t":
   9:   dynamic "lifecycle" {

Blocks of type "lifecycle" are not expected here.
[exit 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing "many rules" and reaching for dynamic.</strong> Many things that look like blocks are <strong>arguments</strong> (they have <code>=</code>). In <code>cloudflare_ruleset</code> of provider 5.30.0, <code>rules = [ {…}, {…} ]</code> is a list-typed attribute: build it with a <code>for</code> expression, not <code>dynamic</code>. Avoid this by opening the provider docs for your exact version and checking whether the example has <code>=</code>. The Terraform docs also warn that overusing <code>dynamic</code> makes configuration hard to read; write blocks out literally where you can.</p></div>

<h3>List-typed style: for produces one argument</h3>
<p>The folder <code>iac-lab/luat</code> imitates the list-attribute style with <code>terraform_data</code>, so its plan is real:</p>
<pre><code class="language-text">variable "inbound_rules" {
  description = "Inbound firewall rules, keyed by purpose"
  type = map(object({
    port       = string
    source_ips = optional(list(string), ["0.0.0.0/0", "::/0"])
  }))
  default = {
    http  = { port = "80" }
    https = { port = "443" }
    ssh   = { port = "22", source_ips = ["198.51.100.7/32"] }
  }

  validation {
    condition = alltrue([
      for r in values(var.inbound_rules) :
      contains(["80", "443"], r.port) || !(contains(r.source_ips, "0.0.0.0/0") || contains(r.source_ips, "::/0"))
    ])
    error_message = "Only ports 80 and 443 may be open to the whole internet."
  }
}

locals {
  rule_list = [
    for name, r in var.inbound_rules : {
      description = name
      port        = r.port
      source_ips  = r.source_ips
    }
  ]
}

# The list-attribute style: one argument that holds every rule.
resource "terraform_data" "firewall" {
  input = local.rule_list
}</code></pre>
<p>Apply, then add a rule <code>metrics = { port = "9100", source_ips = ["198.51.100.7/32"] }</code> to the map and plan:</p>
<div class="out">…
  # terraform_data.firewall will be updated in-place
  ~ resource "terraform_data" "firewall" {
        id     = "62a5c945-93ca-897a-b12d-063520cc1303"
      ~ input  = [
            # (1 unchanged element hidden)
            {
                description = "https"
                port        = "443"
                source_ips  = [
                    "0.0.0.0/0",
                    "::/0",
                ]
            },
          + {
              + description = "metrics"
              + port        = "9100"
              + source_ips  = [
                  + "198.51.100.7/32",
                ]
            },
            {
                description = "ssh"
                port        = "22"
                source_ips  = [
                    "198.51.100.7/32",
                ]
            },
        ]
      ~ output = [
…
Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p>Two things to notice. One: only <em>one</em> resource gets <code>~</code>; the summary line has no separate "one rule added". Two: <code>metrics</code> lands between <code>https</code> and <code>ssh</code> because a map is ordered alphabetically. Where <strong>rule order matters</strong> (such as web firewall rules evaluated in turn), give keys numeric prefixes (<code>10-allow-health</code>, <code>20-block-bots</code>) so you decide the order, not the names.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Several separate objects</span><span class="lz-v">for_each on the resource. Each has its own address and can be imported or removed alone.</span></div>
<div class="lz-layer"><span class="lz-k">One object, many nested blocks</span><span class="lz-v">dynamic. Only when data truly decides the number of blocks.</span></div>
<div class="lz-layer"><span class="lz-k">One object, one list argument</span><span class="lz-v">A for expression.</span></div>
<div class="lz-layer"><span class="lz-k">Exists or not</span><span class="lz-v">count = condition ? 1 : 0.</span></div>
<div class="lz-layer"><span class="lz-k">Only one value differs</span><span class="lz-v">A ternary inside the argument.</span></div>
</div>

<h3>The attacker's view: one line of data opens a door</h3>
<p>When rules come from a map, exposing PostgreSQL to the whole internet takes one line in a values file: <code>db = { port = "5432" }</code>. Because <code>source_ips</code> defaults to everywhere, the line looks harmless in a pull request. Attackers scan ports all day, and a hurried reviewer can miss it.</p>
<p>The <code>validation</code> block above is an <strong>allowlist</strong> (it names only what is permitted): only 80 and 443 may be open to everyone.</p>
<div class="out">…
Error: Invalid value for variable

  on main.tf line 1:
   1: variable "inbound_rules" {
    ├────────────────
    │ var.inbound_rules is map of object with 4 elements

Only ports 80 and 443 may be open to the whole internet.

This was checked by the validation rule at main.tf:13,3-13.
…</div>
<p>Try <code>port = "any"</code> next (hcloud syntax for "all ports"): still blocked. A denylist ("not 5432") would let <code>"any"</code> or a port range through, because that string does not equal <code>"5432"</code>.</p>
<div class="out">…
Error: Invalid value for variable

  on main.tf line 1:
   1: variable "inbound_rules" {
    ├────────────────
    │ var.inbound_rules is map of object with 4 elements

Only ports 80 and 443 may be open to the whole internet.

This was checked by the validation rule at main.tf:13,3-13.
…</div>
<p>State the limit plainly: the rule only catches the exact strings <code>0.0.0.0/0</code> and <code>::/0</code>. The two ranges <code>0.0.0.0/1</code> and <code>128.0.0.0/1</code> also add up to the whole internet and would pass. Configuration scanning and policy come in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">lesson 10.3</a>.</p>
<p>Note that <code>firewall.tf</code> above does <em>not</em> yet have this <code>validation</code> block. Before real use, copy it onto its <code>inbound_rules</code> variable.</p>
<p>A related lesson from the S3 disruption in us-east-1 on 28 February 2017: according to AWS's summary, one input to a command that removes servers was entered incorrectly and more servers were removed than intended. AWS says it changed the tool to remove capacity more slowly and to refuse going below the minimum. That was not Terraform. The idea carries over: <em>an input that controls many objects needs a guard</em>. With loops the guards are validation, a human reading the <code>to destroy</code> count, and <code>prevent_destroy</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>).</p>

<h3>The same idea with real Cloudflare DNS</h3>
<p>Folder <code>iac-lab/lap-cloud</code>, continuing <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">lesson 2.5</a>. Three code files, <code>versions.tf</code>, <code>dns.tf</code>, <code>firewall.tf</code> (printed above), and one values file.</p>
<p><code>versions.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "~&gt; 1.71"
    }
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "hcloud" {}     # HCLOUD_TOKEN
provider "cloudflare" {} # CLOUDFLARE_API_TOKEN</code></pre>
<p><code>dns.tf</code>:</p>
<pre><code class="language-text">variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = optional(bool, false)
  }))
}

resource "cloudflare_dns_record" "this" {
  for_each = var.records

  zone_id = var.zone_id
  name    = "&#36;{each.value.name}.&#36;{var.zone_name}"
  type    = each.value.type
  content = each.value.content
  proxied = each.value.proxied
  ttl     = each.value.proxied ? 1 : 300
}</code></pre>
<p><code>lab.tfvars</code> (the addresses are from documentation ranges and point at no machine):</p>
<pre><code class="language-text">zone_name = "example.com"

records = {
  web_a = { name = "web", type = "A", content = "203.0.113.10", proxied = true }
  ssh_a = { name = "ssh", type = "A", content = "203.0.113.10" }
}

inbound_rules = {
  http  = { port = "80" }
  https = { port = "443" }
  ssh   = { port = "22", source_ips = ["198.51.100.7/32"] }
}</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN="..."   # token limited to the TEST zone
export HCLOUD_TOKEN="..."           # token of a TEST Hetzner project
export TF_VAR_zone_id="..."
export LAB_ZONE="ten-mien-thu-cua-ban"   # replace with the domain of your TEST zone
terraform init
terraform plan -var-file=lab.tfvars -var zone_name="$LAB_ZONE"</code></pre>
<p>Do not skip the <code>export LAB_ZONE</code> line. <code>-var</code> on the command line overrides <code>zone_name</code> from <code>lab.tfvars</code>; if <code>LAB_ZONE</code> is unset, Terraform receives an empty string, and an empty string still passes <code>validation</code> because it differs from <code>cuongthai.com</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Cloudflare or hcloud provider and no account; the files only passed <code>terraform fmt -check</code>) — on your machine you should see:</strong> a plan to add two <code>cloudflare_dns_record.this["…"]</code> and one <code>hcloud_firewall.web</code> with three <code>rule</code> blocks. If you do not use Hetzner, delete <code>firewall.tf</code>, the <code>hcloud</code> parts of <code>versions.tf</code> and the <code>inbound_rules</code> value. <strong>Done when:</strong> the record addresses in the plan carry the keys <code>web_a</code> and <code>ssh_a</code>. No apply needed.</p></div>
<p>If the zone already holds hand-made records, do not apply configuration with the same names: Terraform does not know the old records are its own. Import them (bring existing objects into state) first, covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">lesson 6.1</a>.</p>

<h3>What about cuongthai.com</h3>
<div class="note-ct"><p>cuongthai.com runs behind Cloudflare on one VPS and is deployed by a script run by hand. A few DNS records that rarely change are fine to edit in the dashboard. <code>for_each</code> pays off when there are many records of the same shape, when dev and prod need identical sets, or when every DNS change should go through a pull request with a plan. <code>dynamic</code> is hardly needed for one machine: three firewall rules written out are easier to read.</p></div>

<h3>How it is done at work</h3>
<ul>
<li>A typical first-week intern task: "add a DNS record" or "add a firewall rule". You add <em>one entry</em> to a map, open a pull request and paste the plan. The plan must match your expectation: adding an entry and seeing <code>to destroy</code> means stop and ask.</li>
<li>The key convention is written down: stable, containing nothing that changes often (IPs, sequence numbers).</li>
<li>A pull request that turns <code>count</code> into <code>for_each</code> does only that, includes <code>moved</code>, and its plan must say exactly <code>0 to add, 0 to change, 0 to destroy</code>. A <code>~</code> also means stop: a <code>moved</code> block may be paired wrongly.</li>
<li>Inheriting code on an outsourcing project: search for <code>count = length(</code> first. That is where removing a middle line causes churn.</li>
<li>Shared modules are where <code>dynamic</code> is usually needed; for a single project's configuration prefer literal blocks.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1 (intern/fresher). "How does <code>count</code> differ from <code>for_each</code>?"</strong><br>Sample answer: count numbers instances by position, for_each identifies them by a map or set key; removing a middle element under count shifts the later ones. Follow-up: "When do you still use count?" — a 0/1 switch or identical copies. Common mistake: "for_each is faster".</p>
<p><strong>2 (intern/fresher). "Why would you get <code>Invalid for_each argument</code>?"</strong><br>Sample answer: a list instead of a map/set, keys known only after apply, or a sensitive value. Follow-up: "How do you fix unknown keys?" — static keys, unknown parts in the values. Common mistake: only knowing <code>-target</code>.</p>
<p><strong>3 (1–2 years). "Migrate 30 production records from count to for_each."</strong><br>Sample answer: back up state, match each index to its real object, write 30 <code>moved</code> blocks, require exactly <code>0 to add, 0 to change, 0 to destroy</code> (stop on a <code>~</code> too), mix in no value changes. Follow-up: "Why moved rather than <code>state mv</code>?" — moved lives in Git, gets reviewed, and every state using the code receives it. Common mistake: destroy and recreate "because DNS is quick".</p>
<p><strong>4 (3+ years). "When do you reject a <code>dynamic</code> block in review?"</strong><br>Sample answer: when the number of blocks is fixed, when nesting hides the result, or when the data can widen access with no guard. Follow-up: "How do you check the expansion?" — read the plan, test, run policy on plan JSON. Common mistake: ranking DRY (no repetition) above readability.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>iac-lab/dns</code> (the three files above), run <code>terraform init</code> then <code>apply</code>.</li>
<li>In <code>variables.tf</code>, delete <code>, enabled = false</code> on <code>grafana_a</code>. Plan, guess the count before reading, then apply.</li>
<li>Rename the key <code>ssh_a</code> to <code>ssh_admin</code> and plan. Then create <code>moved.tf</code> as below, plan again and apply.
<pre><code class="language-text">moved {
  from = terraform_data.record["ssh_a"]
  to   = terraform_data.record["ssh_admin"]
}

moved {
  from = terraform_data.monitor["ssh_a"]
  to   = terraform_data.monitor["ssh_admin"]
}</code></pre></li>
<li>Run <code>terraform plan -var maintenance=true</code> (look only).</li>
<li>Build <code>iac-lab/luat</code>, run <code>init</code>, then try to open the database port. Afterwards return to <code>dns</code> and run <code>terraform destroy</code>.
<pre><code class="language-bash">terraform plan -var 'inbound_rules={db={port="5432"}}'</code></pre></li>
</ol>
<p><strong>Done when:</strong> step 2 shows <code>Plan: 2 to add</code>; step 3 shows <code>2 to add, 0 to change, 2 to destroy</code> before <code>moved</code> and <code>0 to add, 0 to change, 0 to destroy</code> after; step 4 shows <code>1 to add</code>; step 5 stops with <code>Only ports 80 and 443 may be open to the whole internet.</code></p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">meta-argument</span><span class="v">An argument Terraform itself handles: count, for_each, lifecycle…</span></div>
<div class="kv"><span class="k">resource address</span><span class="v">The name in state, including index or key.</span></div>
<div class="kv"><span class="k">for expression</span><span class="v">Builds a new list or map, optionally filtered with if.</span></div>
<div class="kv"><span class="k">conditional expression</span><span class="v">condition ? true_value : false_value.</span></div>
<div class="kv"><span class="k">nested block</span><span class="v">A block inside a resource, written without =.</span></div>
<div class="kv"><span class="k">dynamic block</span><span class="v">Generates many nested blocks from a collection.</span></div>
<div class="kv"><span class="k">flatten</span><span class="v">Merges nested lists into one level.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>count</code> identifies by position, <code>for_each</code> by key; use <code>for_each</code> for named things.</li>
<li>Keys must be unique strings, stable, not sensitive and known at plan time.</li>
<li>Changing the loop style or a key name changes the address: write <code>moved</code>; merge an address-only pull request only when the plan says <code>0 to add, 0 to change, 0 to destroy</code>.</li>
<li>A ternary picks a value; <code>count = … ? 1 : 0</code> toggles a resource; <code>one()</code> reads it safely.</li>
<li><code>dynamic</code> is only for nested blocks that really repeat with data; for list arguments use <code>for</code>.</li>
<li>Data that controls many objects needs guards: allowlist validation and reading the plan summary.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/for_each" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — for_each</span><span class="lc-sub">Accepted types, limits on keys and chaining resources.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/count" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Terraform — count</span><span class="lc-sub">When count fits better than for_each.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/dynamic-blocks" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform — Dynamic blocks</span><span class="lc-sub">iterator and content syntax, and the advice not to overuse it.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/conditionals" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Terraform — Conditional expressions</span><span class="lc-sub">The type rules for the two branches.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">AWS — Summary of the Amazon S3 disruption (02/2017)</span><span class="lc-sub">The official summary: one wrong input and the guards added afterwards.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · Vòng lặp và điều kiện</span>
<h2>Terraform nhận ra từng bản bằng địa chỉ của nó, nên chọn cách lặp chính là chọn cái gì sẽ bị xoá khi danh sách đổi</h2>
<p class="lead">Viết một khối, ra mười bản ghi DNS thì dễ. Khó là khi bạn bớt một dòng: Terraform xoá đúng bản đó, hay xáo luôn các bản đứng sau? Học xong bài này bạn lặp được bằng <code>count</code> và <code>for_each</code>, đổi từ cái này sang cái kia mà không xoá gì, viết điều kiện, và sinh khối lặp bằng <code>dynamic</code> đúng chỗ.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3 — Biến, output và module</a>: với <code>count</code>, danh tính của mỗi bản là <em>vị trí</em>; với <code>for_each</code> là <em>khoá</em>; và <code>count = var.bật ? 1 : 0</code> là công tắc 0/1. Bài này không lặp lại ví dụ hàng đợi ở đó. Nó đi tiếp: các luật khoá phải tuân theo, cách chuyển đổi an toàn, biểu thức <code>for</code>, và <code>dynamic</code>. Chưa học khoá AWS vẫn theo được.</p></div>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, cách đọc dấu <code>+ ~ - -/+</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">bài 2.4</a>, và biến có kiểu ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">bài 3.1</a>. Không cần tài khoản cloud. Mọi output chạy bằng Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn; ID trên máy bạn sẽ khác.</p>

<h3>Số thứ tự xếp hàng và số căn cước</h3>
<p>Ở quầy, bạn cầm phiếu số 2. Người số 1 bỏ về, quầy đánh số lại, bạn thành số 1. Số phiếu chỉ nói <em>bạn đứng thứ mấy</em>. Số căn cước thì khác: ai đi ai đến, số của bạn không đổi.</p>
<p><code>count</code> (đếm số bản) phát phiếu xếp hàng. <code>for_each</code> (với mỗi phần tử) cấp căn cước. Cả hai đều là <strong>meta-argument</strong> (đối số đặc biệt do Terraform hiểu, resource nào cũng dùng được), và một khối chỉ được dùng một trong hai.</p>
<table>
<thead><tr><th></th><th><code>count</code></th><th><code>for_each</code></th></tr></thead>
<tbody>
<tr><td>Nhận gì</td><td>Một số nguyên</td><td>Một map, hoặc set (tập hợp không trùng, không thứ tự) các chuỗi</td></tr>
<tr><td>Trong khối dùng</td><td><code>count.index</code> (0, 1, 2…)</td><td><code>each.key</code>, <code>each.value</code></td></tr>
<tr><td>Địa chỉ từng bản</td><td><code>terraform_data.record[1]</code></td><td><code>terraform_data.record["api"]</code></td></tr>
<tr><td>Hợp với</td><td>Bật/tắt 0/1, các bản giống hệt nhau</td><td>Thứ có tên: bản ghi, bucket, máy</td></tr>
</tbody>
</table>
<p><strong>Địa chỉ</strong> (resource address) là tên Terraform ghi trong state (sổ ghi những gì nó quản) để nối một dòng code với một vật thật. Giữ địa chỉ ổn định là giữ được vật.</p>

<h3>Chạy thử 1: bỏ phần tử ở giữa khi dùng count</h3>
<p>Tạo <code>iac-lab/dem/main.tf</code>. <code>terraform_data</code> là tài nguyên dựng sẵn, chỉ ghi vào state. <code>triggers_replace</code> khiến nó bị thay mới khi giá trị đó đổi, để giả lập một trường mà nhà cung cấp không cho sửa tại chỗ.</p>
<pre><code class="language-text">variable "names" {
  type    = list(string)
  default = ["web", "api", "ssh"]
}

resource "terraform_data" "record" {
  count = length(var.names)

  input = "&#36;{var.names[count.index]}.example.com"

  # Đại diện cho một trường không sửa tại chỗ được.
  triggers_replace = var.names[count.index]
}</code></pre>
<pre><code class="language-bash">cd iac-lab/dem
terraform init
terraform apply          # đọc plan, gõ yes
terraform state list</code></pre>
<div class="out">$ terraform state list
terraform_data.record[0]
terraform_data.record[1]
terraform_data.record[2]
[exit 0]</div>
<p>Giờ bỏ <code>api</code>, phần tử đứng giữa. Bạn nghĩ plan sẽ xoá một thứ:</p>
<pre><code class="language-bash">terraform plan -var 'names=["web","ssh"]'</code></pre>
<div class="out">…
Terraform will perform the following actions:

  # terraform_data.record[1] must be replaced
-/+ resource "terraform_data" "record" {
      ~ id               = "3b482c70-a88f-14c9-776c-3efad8e48790" -&gt; (known after apply)
      ~ input            = "api.example.com" -&gt; "ssh.example.com"
      ~ output           = "api.example.com" -&gt; (known after apply)
      ~ triggers_replace = "api" -&gt; "ssh"
    }

  # terraform_data.record[2] will be destroyed
  # (because index [2] is out of range for count)
  - resource "terraform_data" "record" {
      - id               = "c1e88e01-9e93-f416-3424-c96334af7525" -&gt; null
      - input            = "ssh.example.com" -&gt; null
      - output           = "ssh.example.com" -&gt; null
      - triggers_replace = "ssh" -&gt; null
    }

Plan: 1 to add, 0 to change, 2 to destroy.
…</div>
<p>Đọc kỹ: <code>record[1]</code> (đang là api) bị <em>thay</em> thành ssh, còn <code>record[2]</code> (ssh thật đang chạy) bị <em>xoá</em>. Bạn chỉ muốn bỏ api, nhưng ssh cũng bị phá rồi dựng lại.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trước</span><span class="lz-t">[0] web · [1] api · [2] ssh</span><span class="lz-d">State nhớ ba vị trí.</span></div>
<div class="lz-step"><span class="lz-k">Code mới</span><span class="lz-t">[0] web · [1] ssh</span><span class="lz-d">ssh dồn lên vị trí 1.</span></div>
<div class="lz-step"><span class="lz-k">So theo vị trí</span><span class="lz-t">[1]: api thành ssh</span><span class="lz-d">Terraform tưởng bản số 1 bị sửa.</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">[2] thừa</span><span class="lz-d">Vị trí 2 không còn trong code nên bị xoá.</span></div>
</div>
<p>Với vật thật mà trường đó không sửa tại chỗ được, khoảng giữa "xoá" và "tạo lại" là lúc nó không tồn tại. Nếu đó là một bản ghi DNS thì tên miền có thể không phân giải được trong lúc ấy. Trường sửa tại chỗ được cũng chẳng khá hơn: plan sẽ <code>~</code> những vật bạn không định đụng.</p>

<h3>for_each: luật cho khoá</h3>
<p><code>for_each</code> không nhận list. Đưa thẳng một <code>list(string)</code> vào:</p>
<div class="out">…
Error: Invalid for_each argument

  on main.tf line 7, in resource "terraform_data" "record":
   7:   for_each = var.names
    ├────────────────
    │ var.names is list of string with 2 elements

The given "for_each" argument value is unsuitable: the "for_each" argument
must be a map, or set of strings, and you have provided a value of type list
of string.
…</div>
<p>Vì list có thứ tự và cho phép trùng, còn khoá thì phải duy nhất. Đổi bằng <code>toset()</code>. Nhớ hai hệ quả, đo bằng <code>terraform console</code> (chỗ gõ thử biểu thức):</p>
<div class="out">$ terraform console
&gt; toset(["web", "api", "web"])
toset([
  "api",
  "web",
])
&gt; [for k, v in { web = 1, api = 2 } : k]
[
  "api",
  "web",
]</div>
<p>Dòng đầu: phần tử <code>web</code> trùng bị <strong>lặng lẽ bỏ</strong> và thứ tự gốc mất. Dòng sau: duyệt một map thì khoá đi theo thứ tự chữ cái, không theo thứ tự bạn viết.</p>
<p>Thêm một điều cần nhớ: set không có cặp khoá–giá trị, nên khi <code>for_each</code> nhận một set thì <strong><code>each.key</code> và <code>each.value</code> là một</strong>, đều là chính phần tử đó. Với <code>toset(["web", "api"])</code>, bản <code>["web"]</code> có <code>each.key = "web"</code> và <code>each.value = "web"</code>. Với map thì hai cái khác nhau: khoá và giá trị đứng sau dấu <code>=</code>.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Khoá phải là chuỗi, duy nhất</span><span class="v">Map hoặc set of string.</span></div>
<div class="kv"><span class="k">Khoá phải biết ngay lúc plan</span><span class="v">Không lấy từ ID mà phải apply mới có.</span></div>
<div class="kv"><span class="k">Khoá không được nhạy cảm</span><span class="v">Khoá in ra khắp nơi, đã thấy ở bài 3.1.</span></div>
<div class="kv"><span class="k">Không dùng hàm đổi mỗi lần chạy</span><span class="v">Tài liệu cấm khoá dựa trên uuid, bcrypt, timestamp.</span></div>
</div>

<h3>Từ count sang for_each mà không xoá gì</h3>
<p>Ở dự án thật, bạn hay nhận lại mã đã dùng <code>count</code>. Bạn làm tiếp ngay trong <code>iac-lab/dem</code>, vì state của ba bản đang nằm ở đó. Sửa <code>iac-lab/dem/main.tf</code> thành nội dung sau (biến giờ là <code>set(string)</code>, nên <code>each.key</code> chính là tên):</p>
<pre><code class="language-text">variable "names" {
  type    = set(string)
  default = ["web", "api", "ssh"]
}

resource "terraform_data" "record" {
  for_each = var.names

  input            = "&#36;{each.key}.example.com"
  triggers_replace = each.key
}</code></pre>
<p>Lưu lại, rồi chỉ <em>plan</em>, đừng apply:</p>
<pre><code class="language-bash">cd iac-lab/dem      # đứng ở thư mục chứa iac-lab; đang ở trong dem rồi thì bỏ qua dòng này
terraform plan</code></pre>
<div class="out">…
  # terraform_data.record[0] will be destroyed
  # (because resource does not use count)
…
Plan: 3 to add, 0 to change, 3 to destroy.
…</div>
<p>Xoá ba, tạo ba. Với Terraform, <code>record[0]</code> và <code>record["web"]</code> là hai địa chỉ không liên quan. Bạn phải nói cho nó biết bằng khối <code>moved</code> (đã chuyển địa chỉ). Tạo <code>iac-lab/dem/moved.tf</code>:</p>
<pre><code class="language-text">moved {
  from = terraform_data.record[0]
  to   = terraform_data.record["web"]
}

moved {
  from = terraform_data.record[1]
  to   = terraform_data.record["api"]
}

moved {
  from = terraform_data.record[2]
  to   = terraform_data.record["ssh"]
}</code></pre>
<p>Plan lại (vẫn ở trong <code>iac-lab/dem</code>):</p>
<pre><code class="language-bash">terraform plan</code></pre>
<div class="out">…
Terraform will perform the following actions:

  # terraform_data.record[1] has moved to terraform_data.record["api"]
    resource "terraform_data" "record" {
        id               = "3b482c70-a88f-14c9-776c-3efad8e48790"
        # (3 unchanged attributes hidden)
    }

  # terraform_data.record[2] has moved to terraform_data.record["ssh"]
    resource "terraform_data" "record" {
        id               = "c1e88e01-9e93-f416-3424-c96334af7525"
        # (3 unchanged attributes hidden)
    }

  # terraform_data.record[0] has moved to terraform_data.record["web"]
    resource "terraform_data" "record" {
        id               = "a780c091-aa00-952a-0cc1-195ce5bdd184"
        # (3 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.
…</div>
<p><code>0 to add, 0 to change, 0 to destroy</code>: chỉ cuốn sổ đổi tên, vật thật không bị đụng. Apply, rồi thử lại đúng việc lúc nãy:</p>
<pre><code class="language-bash">terraform apply          # đọc plan, gõ yes
terraform plan -var 'names=["web","ssh"]'</code></pre>
<div class="out">…
Terraform will perform the following actions:

  # terraform_data.record["api"] will be destroyed
  # (because key ["api"] is not in for_each map)
  - resource "terraform_data" "record" {
      - id               = "3b482c70-a88f-14c9-776c-3efad8e48790" -&gt; null
      - input            = "api.example.com" -&gt; null
      - output           = "api.example.com" -&gt; null
      - triggers_replace = "api" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
…</div>
<p>Chỉ <code>api</code> bị xoá. Khối <code>moved</code> và các cách sửa state khác học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết moved theo trí nhớ về thứ tự.</strong> Phải biết <code>[1]</code> đang thật sự là cái gì. Ghép nhầm <code>[1]</code> với <code>["ssh"]</code> thì state nói dối, và plan sẽ đòi sửa hoặc thay mới các vật đó cho "đúng code". Nếu trường khác nhau sửa tại chỗ được, plan <em>không</em> có add hay destroy nào, chỉ có <code>~</code>. Thử riêng với một <code>terraform_data</code> không có <code>triggers_replace</code>, ghép chéo <code>[1]</code> và <code>[2]</code>, dòng tổng là <code>0 to add, 2 to change, 0 to destroy</code>: hai vật thật sắp bị đổi nội dung cho nhau. Cách làm: chạy <code>terraform state list</code> và <code>terraform state show</code> cho từng địa chỉ trước khi viết. Khi pull request chỉ đổi địa chỉ, chỉ merge khi plan ra đúng <code>0 to add, 0 to change, 0 to destroy</code>; thấy <code>~</code> cũng phải dừng.</p></div>

<h3>Một map ra nhiều bản ghi DNS</h3>
<p>Giờ làm bài thật hơn. Dữ liệu nằm trong một map, logic nằm ở một khối. Khoá là một mã <em>bạn đặt và không đổi</em> (<code>web_a</code>), tách khỏi tên miền và địa chỉ IP vốn có thể đổi.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">var.records</div><div class="lz-nsub">Map năm mục: dữ liệu, ai cũng sửa được.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">local.active</div><div class="lz-nsub">Biểu thức for lọc bỏ mục enabled = false.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.record</div><div class="lz-nsub">for_each: mỗi khoá một bản.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">terraform_data.monitor và output</div><div class="lz-nsub">Lặp tiếp trên bước 3, giữ nguyên khoá.</div></div></div>
</div>
<p>Thư mục <code>iac-lab/dns</code> có ba tệp. <code>variables.tf</code>:</p>
<pre><code class="language-text">variable "zone_name" {
  type    = string
  default = "example.com"
}

variable "server_ip" {
  type    = string
  default = "203.0.113.10"
}

variable "maintenance" {
  type    = bool
  default = false
}

variable "records" {
  description = "DNS records, keyed by a stable id that never changes"
  type = map(object({
    name    = string
    type    = string
    content = optional(string)
    proxied = optional(bool, false)
    enabled = optional(bool, true)
  }))
  default = {
    web_a     = { name = "web", type = "A", proxied = true }
    api_a     = { name = "api", type = "A", proxied = true }
    ssh_a     = { name = "ssh", type = "A" }
    www_cname = { name = "www", type = "CNAME", content = "web.example.com", proxied = true }
    grafana_a = { name = "grafana", type = "A", enabled = false }
  }
}</code></pre>
<p><code>main.tf</code>:</p>
<pre><code class="language-text">locals {
  active = { for key, r in var.records : key =&gt; r if r.enabled }
}

resource "terraform_data" "record" {
  for_each = local.active

  input = {
    fqdn    = "&#36;{each.value.name}.&#36;{var.zone_name}"
    type    = each.value.type
    content = each.value.content != null ? each.value.content : var.server_ip
    proxied = each.value.proxied
    ttl     = each.value.proxied ? 1 : 300
  }
}

# Mỗi bản ghi một bộ giám sát: lặp trên tài nguyên phía trên, cùng khoá.
resource "terraform_data" "monitor" {
  for_each = terraform_data.record

  input = "watch &#36;{each.value.output.fqdn}"
}

# Công tắc bật/tắt: không hoặc một bản.
resource "terraform_data" "maintenance" {
  count = var.maintenance ? 1 : 0

  input = "maintenance page"
}</code></pre>
<p><code>outputs.tf</code>:</p>
<pre><code class="language-text">output "names" {
  value = { for key, r in terraform_data.record : key =&gt; r.output.fqdn }
}

output "maintenance" {
  value = one(terraform_data.maintenance[*].output)
}</code></pre>
<p>Đọc từng chỗ lạ:</p>
<ul>
<li><code>{ for key, r in var.records : key =&gt; r if r.enabled }</code>: <strong>biểu thức for</strong> (dựng một tập mới từ một tập cũ). Giống <code>Object.entries().filter()</code> trong JavaScript: giữ khoá, bỏ mục tắt.</li>
<li><code>each.key</code> là <code>web_a</code>, <code>each.value</code> là object của mục đó.</li>
<li><code>for_each = terraform_data.record</code>: tài nguyên dùng <code>for_each</code> là một map các bản, nên đưa thẳng vào <code>for_each</code> khác được. (Tài nguyên dùng <code>count</code> là một danh sách, không đưa thẳng vào như vậy được.) Khoá giữ nguyên, hai bên luôn đi đôi.</li>
<li><code>optional(bool, true)</code>: trường được bỏ trống, khi đó lấy giá trị sau dấu phẩy.</li>
</ul>
<pre><code class="language-bash">cd ../dns
terraform init
terraform apply
terraform state list</code></pre>
<div class="out">…
Plan: 8 to add, 0 to change, 0 to destroy.
…
Apply complete! Resources: 8 added, 0 changed, 0 destroyed.

Outputs:

names = {
  "api_a" = "api.example.com"
  "ssh_a" = "ssh.example.com"
  "web_a" = "web.example.com"
  "www_cname" = "www.example.com"
}
[exit 0]</div>
<div class="out">$ terraform state list
terraform_data.monitor["api_a"]
terraform_data.monitor["ssh_a"]
terraform_data.monitor["web_a"]
terraform_data.monitor["www_cname"]
terraform_data.record["api_a"]
terraform_data.record["ssh_a"]
terraform_data.record["web_a"]
terraform_data.record["www_cname"]
[exit 0]</div>
<p>Tám bản: bốn bản ghi (grafana đang tắt) và bốn monitor. Xem một bản theo địa chỉ. Trong bash/zsh phải bọc nháy đơn, nếu không shell hiểu nhầm <code>[ ]</code> và dấu nháy:</p>
<pre><code class="language-bash">terraform state show 'terraform_data.record["ssh_a"]'</code></pre>
<div class="out">$ terraform state show 'terraform_data.record["ssh_a"]'
# terraform_data.record["ssh_a"]:
resource "terraform_data" "record" {
    id     = "1dfb2681-8b76-4351-3a7c-0b91a7312d99"
    input  = {
        content = "203.0.113.10"
        fqdn    = "ssh.example.com"
        proxied = false
        ttl     = 300
        type    = "A"
    }
    output = {
        content = "203.0.113.10"
        fqdn    = "ssh.example.com"
        proxied = false
        ttl     = 300
        type    = "A"
    }
}
[exit 0]</div>

<h3>Thêm, sửa, xoá, đổi khoá: bốn plan để thuộc mặt</h3>
<p>Mỗi lần dưới đây chỉ đổi một chỗ trong map rồi <code>plan</code> (script của bài đưa map đã đổi qua tệp <code>-var-file</code>; bạn sửa thẳng <code>default</code> cũng được).</p>
<p><strong>Bật grafana</strong> (bỏ <code>enabled = false</code>). Dòng tổng ghi 2: một bản ghi (in dưới đây) và một monitor đi kèm (đã cắt bớt):</p>
<div class="out">…
  # terraform_data.record["grafana_a"] will be created
  + resource "terraform_data" "record" {
      + id     = (known after apply)
      + input  = {
          + content = "203.0.113.10"
          + fqdn    = "grafana.example.com"
          + proxied = false
          + ttl     = 300
          + type    = "A"
        }
      + output = (known after apply)
    }

Plan: 2 to add, 0 to change, 0 to destroy.
…</div>
<p><strong>Tắt proxy của api</strong> (bỏ <code>proxied = true</code>). "2 to change" gồm bản ghi này và monitor của nó, vì monitor đọc từ <code>output</code> của bản ghi, mà <code>output</code> phải apply xong mới biết lại:</p>
<div class="out">…
  # terraform_data.record["api_a"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "f7b328f7-376f-7f5c-ce55-bbdedbc48833"
      ~ input  = {
          ~ proxied = true -&gt; false
          ~ ttl     = 1 -&gt; 300
            # (3 unchanged attributes hidden)
        }
      ~ output = {
          - content = "203.0.113.10"
          - fqdn    = "api.example.com"
          - proxied = true
          - ttl     = 1
          - type    = "A"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 2 to change, 0 to destroy.
…</div>
<p>Dấu <code>~</code>: sửa tại chỗ. <code>ttl</code> (thời gian máy khác được nhớ câu trả lời DNS) đổi theo vì biểu thức điều kiện. Trong Cloudflare, <code>ttl = 1</code> nghĩa là tự động.</p>
<p><strong>Xoá mục api_a:</strong></p>
<div class="out">…
  # terraform_data.monitor["api_a"] will be destroyed
  # (because key ["api_a"] is not in for_each map)
…
  # terraform_data.record["api_a"] will be destroyed
  # (because key ["api_a"] is not in for_each map)
…
Plan: 0 to add, 0 to change, 2 to destroy.
…</div>
<p><strong>Đổi khoá</strong> <code>ssh_a</code> thành <code>ssh_admin</code>, giá trị y nguyên:</p>
<div class="out">…
  # terraform_data.record["ssh_a"] will be destroyed
  # (because key ["ssh_a"] is not in for_each map)
…
  # terraform_data.record["ssh_admin"] will be created
…
Plan: 2 to add, 0 to change, 2 to destroy.
…</div>
<table>
<thead><tr><th>Bạn đổi</th><th>Plan</th><th>Lý do</th></tr></thead>
<tbody>
<tr><td>Thêm khoá</td><td><code>+</code></td><td>Địa chỉ mới</td></tr>
<tr><td>Sửa giá trị</td><td><code>~</code> (hoặc <code>-/+</code> nếu trường đó không sửa tại chỗ được)</td><td>Cùng địa chỉ</td></tr>
<tr><td>Bỏ khoá, hoặc bộ lọc loại nó</td><td><code>-</code></td><td>Địa chỉ biến mất</td></tr>
<tr><td>Đổi tên khoá</td><td><code>-</code> và <code>+</code></td><td>Cần <code>moved</code></td></tr>
</tbody>
</table>
<p>Để ý dòng ba: <code>enabled = false</code> không phải "tạm ngưng". Nó <strong>xoá</strong> bản ghi.</p>

<h3>Toán tử ba ngôi: chọn một trong hai</h3>
<p><strong>Conditional expression</strong> (biểu thức điều kiện, toán tử ba ngôi) viết y như JavaScript: <code>điều_kiện ? nếu_đúng : nếu_sai</code>. HCL không có câu lệnh <code>if</code> riêng. Trong lab nó làm ba việc: chọn <code>ttl</code>, điền <code>content</code> khi bỏ trống, và bật/tắt cả một tài nguyên:</p>
<pre><code class="language-bash">terraform plan -var maintenance=true</code></pre>
<div class="out">…
  # terraform_data.maintenance[0] will be created
  + resource "terraform_data" "maintenance" {
      + id     = (known after apply)
      + input  = "maintenance page"
      + output = (known after apply)
    }

Plan: 1 to add, 0 to change, 0 to destroy.
…</div>
<p>Tài nguyên có <code>count</code> luôn là một danh sách, kể cả khi chỉ có một bản hay không có bản nào. Gọi <code>[0]</code> lúc công tắc đang tắt thì hỏng (thử riêng với một output <code>terraform_data.page[0].id</code>):</p>
<div class="out">…
Error: Invalid index

  on main.tf line 11, in output "page_id":
  11:   value = terraform_data.page[0].id
    ├────────────────
    │ terraform_data.page is empty tuple

The given key does not identify an element in this collection value: the
collection has no elements.
…</div>
<p>Cách viết an toàn là <code>one(terraform_data.maintenance[*].output)</code>: <code>[*]</code> gom thành danh sách, <code>one</code> trả phần tử duy nhất, hoặc <code>null</code> (không có giá trị) nếu danh sách rỗng.</p>
<p>Hai nhánh nên cùng kiểu. Nếu khác, Terraform cố ép về một kiểu chung, đôi khi bạn không ngờ:</p>
<div class="out">…
&gt; true ? 12 : "hello"
"12"
&gt; false ? 12 : "hello"
"hello"
&gt; true ? ["a"] : "b"

Error: Inconsistent conditional result types

  on &lt;console-input&gt; line 1:
  (source code not available)

The true and false result expressions must have consistent types. The 'true'
value is tuple, but the 'false' value is string.
…</div>
<p>Số <code>12</code> thành chuỗi <code>"12"</code> vì nhánh kia là chữ. Còn khi có ba bốn lựa chọn, đừng lồng ba ngôi vào nhau. Dùng một map tra cứu:</p>
<div class="out">…
&gt; { dev = 300, prod = 3600 }["prod"]
3600
&gt; lookup({ dev = 300, prod = 3600 }, "qa", 60)
60</div>
<p><code>lookup(map, khoá, mặc_định)</code> trả giá trị mặc định khi thiếu khoá. Tiện, nhưng gõ sai tên môi trường cũng im lặng nhận <code>60</code>. Muốn sai là dừng ngay thì dùng dạng <code>map["khoá"]</code>.</p>

<h3>Khoá phải biết trước khi apply</h3>
<p>Plan là bảng dự toán: Terraform phải đếm được <em>sẽ có mấy bản, tên gì</em>. Lấy ID của một máy chưa tạo làm khoá thì không đếm được:</p>
<pre><code class="language-text">resource "terraform_data" "server" {
  input = "vps-1"
}

resource "terraform_data" "dns" {
  for_each = toset([terraform_data.server.id])

  input = each.key
}</code></pre>
<div class="out">…
Error: Invalid for_each argument

  on main.tf line 6, in resource "terraform_data" "dns":
   6:   for_each = toset([terraform_data.server.id])
    ├────────────────
    │ terraform_data.server.id is a string, known only after apply

The "for_each" set includes values derived from resource attributes that
cannot be determined until apply, and so Terraform cannot determine the full
set of keys that will identify the instances of this resource.

When working with unknown values in for_each, it's better to use a map value
where the keys are defined statically in your configuration and where only
the values contain apply-time results.
…</div>
<p>Thông báo đã chỉ lối: <strong>khoá viết cứng trong code, giá trị thì được phép chưa biết</strong>.</p>
<pre><code class="language-text">resource "terraform_data" "dns" {
  for_each = { vps1 = terraform_data.server.id }

  input = each.value
}</code></pre>
<div class="out">…
  # terraform_data.dns["vps1"] will be created
  + resource "terraform_data" "dns" {
      + id     = (known after apply)
      + input  = (known after apply)
…
Plan: 2 to add, 0 to change, 0 to destroy.
…</div>
<p><code>count</code> cũng vậy:</p>
<div class="out">…
Error: Invalid count argument

  on main.tf line 6, in resource "terraform_data" "dns":
   6:   count = length(terraform_data.server.id)

The "count" value depends on resource attributes that cannot be determined
until apply, so Terraform cannot predict how many instances will be created.
To work around this, use the -target argument to first apply only the
resources that the count depends on.
…</div>
<p>Hai thông báo đều nhắc <code>-target</code> (chỉ apply một phần). Đó là cách gỡ tạm, không phải quy trình hằng ngày: sửa cho khoá tĩnh thì CI mới chạy một lượt là xong.</p>

<h3>Biểu thức for: lọc, gộp, làm phẳng</h3>
<p>Dữ liệu thật hiếm khi đã đúng hình. Ví dụ hai bản ghi MX (máy nhận thư) cùng tên <code>mail</code>. Tạo <code>iac-lab/bieu-thuc/main.tf</code>:</p>
<pre><code class="language-text">locals {
  mx = [
    { name = "mail", server = "mx1.example.com" },
    { name = "mail", server = "mx2.example.com" },
  ]
}</code></pre>
<p><code>local.mx</code> là một list gồm hai object. Trong biểu thức <code>for r in local.mx</code>, <code>r</code> lần lượt là từng object, nên <code>r.name</code> là <code>"mail"</code> và <code>r.server</code> là tên máy nhận thư. Chạy <code>terraform console</code> trong thư mục đó rồi gõ hai biểu thức dưới đây. Lấy <code>r.name</code> làm khoá thì hai mục đụng nhau:</p>
<div class="out">$ terraform console
&gt; { for r in local.mx : r.name =&gt; r.server }

Error: Duplicate object key

  on &lt;console-input&gt; line 1:
  (source code not available)

Two different items produced the key "mail" in this 'for' expression. If
duplicates are expected, use the ellipsis (...) after the value expression to
enable grouping by key.
&gt; { for r in local.mx : r.name =&gt; r.server... }
{
  "mail" = [
    "mx1.example.com",
    "mx2.example.com",
  ]
}</div>
<p>Thêm <code>...</code> để gộp các giá trị cùng khoá thành list. Nếu cần mỗi MX một tài nguyên thì ngược lại: ghép khoá cho đủ duy nhất, ví dụ tên cộng máy chủ.</p>
<p>Dữ liệu lồng hai tầng (mỗi site có nhiều subdomain) thì cần <code>flatten</code> (làm phẳng) rồi dựng lại map. Muốn gõ theo, thêm dòng <code>sites = { labflow = ["web", "api"], shop = ["web"] }</code> vào trong khối <code>locals</code> ở trên rồi mở lại console:</p>
<div class="out">$ terraform console
&gt; flatten([for site, subs in local.sites : [for s in subs : "&#36;{site}/&#36;{s}"]])
[
  "labflow/web",
  "labflow/api",
  "shop/web",
]
&gt; { for x in flatten([for site, subs in local.sites : [for s in subs : { site = site, sub = s }]]) : "&#36;{x.site}/&#36;{x.sub}" =&gt; x.sub }
{
  "labflow/api" = "api"
  "labflow/web" = "web"
  "shop/web" = "web"
}</div>
<p>Kết quả thứ hai đưa thẳng vào <code>for_each</code> được: khoá <code>site/sub</code> duy nhất và đọc là hiểu.</p>

<h3>dynamic: sinh khối lặp bên trong một tài nguyên</h3>
<p><code>for_each</code> nhân cả tài nguyên. Nhưng có tài nguyên chứa nhiều <strong>nested block</strong> (khối con, viết không có dấu <code>=</code>) giống nhau, ví dụ tường lửa với nhiều khối <code>rule</code>. <strong>dynamic block</strong> (khối động) sinh các khối con đó từ một tập dữ liệu. Liên tưởng: in phiếu bảo hành, một tờ giấy (tài nguyên) có nhiều dòng (khối), số dòng theo số món đã mua.</p>
<p>Ví dụ với tường lửa của nhà cung cấp VPS Hetzner (<strong>provider</strong>, tức bộ cắm cho từng nhà cung cấp, tên <code>hcloud</code>, đã gặp ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-3-provider">bài 2.3</a>). Tệp <code>firewall.tf</code>:</p>
<pre><code class="language-text">variable "inbound_rules" {
  type = map(object({
    port       = string
    source_ips = optional(list(string), ["0.0.0.0/0", "::/0"])
  }))
}

resource "hcloud_firewall" "web" {
  name = "labflow-lab-web"

  dynamic "rule" {
    for_each = var.inbound_rules

    content {
      description = rule.key
      direction   = "in"
      protocol    = "tcp"
      port        = rule.value.port
      source_ips  = rule.value.source_ips
    }
  }
}</code></pre>
<ul>
<li><code>dynamic "rule"</code>: tên trong nháy là loại khối con cần sinh.</li>
<li><code>for_each</code>: mỗi phần tử ra một khối.</li>
<li><code>content</code>: thân của mỗi khối.</li>
<li><code>rule.key</code>, <code>rule.value</code>: <strong>không phải</strong> <code>each</code>. Biến lặp mang tên của khối; muốn đổi tên thì khai <code>iterator</code>.</li>
</ul>
<p>Máy soạn không tải được provider <code>hcloud</code>. Để bạn thấy việc "bung ra", script <code>02-sim.mjs</code> lấy giá trị <code>var.inbound_rules</code> bằng <code>terraform console</code> thật, rồi tự bung bằng Node:</p>
<div class="out">MÔ PHỎNG (không phải provider hcloud thật) — quy tắc theo developer.hashicorp.com/terraform/language/expressions/dynamic-blocks
rule {
  description = "http"
  direction   = "in"
  protocol    = "tcp"
  port        = "80"
  source_ips  = ["0.0.0.0/0","::/0"]
}
rule {
  description = "https"
  direction   = "in"
  protocol    = "tcp"
  port        = "443"
  source_ips  = ["0.0.0.0/0","::/0"]
}
rule {
  description = "ssh"
  direction   = "in"
  protocol    = "tcp"
  port        = "22"
  source_ips  = ["198.51.100.7/32"]
}</div>
<p>Mô phỏng này giữ hai điều: mỗi phần tử một khối, và map được duyệt theo thứ tự khoá. Nó <strong>bỏ qua</strong> việc provider kiểm kiểu, gọi API, và cách hiện trong plan thật. (Tệp <code>firewall.tf</code> chỉ qua <code>terraform fmt -check</code>.)</p>
<p><code>dynamic</code> chỉ sinh được khối <em>mà tài nguyên có sẵn</em>, và không sinh được khối meta như <code>lifecycle</code> hay <code>provisioner</code>. Chạy thật: thử hai khối động trên <code>terraform_data</code>: <code>rule</code> (<code>terraform_data</code> không có khối này) và <code>lifecycle</code> (khối meta). Mã trong <code>main.tf</code> của một thư mục thử:</p>
<pre><code class="language-text">resource "terraform_data" "t" {
  dynamic "rule" {
    for_each = ["80"]
    content {
      port = rule.value
    }
  }

  dynamic "lifecycle" {
    for_each = ["x"]
    content {}
  }
}</code></pre>
<p>Chạy <code>terraform init</code> rồi <code>terraform validate</code>. Cả hai bị từ chối với cùng một kiểu thông báo:</p>
<div class="out">$ terraform validate

Error: Unsupported block type

  on main.tf line 2, in resource "terraform_data" "t":
   2:   dynamic "rule" {

Blocks of type "rule" are not expected here.

Error: Unsupported block type

  on main.tf line 9, in resource "terraform_data" "t":
   9:   dynamic "lifecycle" {

Blocks of type "lifecycle" are not expected here.
[exit 1]</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy "nhiều luật" là viết dynamic.</strong> Nhiều thứ trông như khối nhưng là <strong>đối số</strong> (có dấu <code>=</code>). Ví dụ <code>cloudflare_ruleset</code> của provider 5.30.0: <code>rules = [ {…}, {…} ]</code> là một thuộc tính kiểu danh sách, viết bằng biểu thức <code>for</code>, không dùng <code>dynamic</code>. Cách tránh: mở tài liệu provider đúng phiên bản và nhìn ví dụ có <code>=</code> hay không. Tài liệu Terraform cũng khuyên: lạm dụng <code>dynamic</code> làm cấu hình khó đọc; viết khối ra thẳng khi còn viết được.</p></div>

<h3>Kiểu danh sách: for sinh ra một đối số</h3>
<p>Thư mục <code>iac-lab/luat</code> mô phỏng kiểu thuộc tính danh sách bằng <code>terraform_data</code>, nên plan là thật:</p>
<pre><code class="language-text">variable "inbound_rules" {
  description = "Inbound firewall rules, keyed by purpose"
  type = map(object({
    port       = string
    source_ips = optional(list(string), ["0.0.0.0/0", "::/0"])
  }))
  default = {
    http  = { port = "80" }
    https = { port = "443" }
    ssh   = { port = "22", source_ips = ["198.51.100.7/32"] }
  }

  validation {
    condition = alltrue([
      for r in values(var.inbound_rules) :
      contains(["80", "443"], r.port) || !(contains(r.source_ips, "0.0.0.0/0") || contains(r.source_ips, "::/0"))
    ])
    error_message = "Only ports 80 and 443 may be open to the whole internet."
  }
}

locals {
  rule_list = [
    for name, r in var.inbound_rules : {
      description = name
      port        = r.port
      source_ips  = r.source_ips
    }
  ]
}

# Kiểu thuộc tính danh sách: một đối số chứa mọi luật.
resource "terraform_data" "firewall" {
  input = local.rule_list
}</code></pre>
<p>Apply, rồi thêm một luật <code>metrics = { port = "9100", source_ips = ["198.51.100.7/32"] }</code> vào map và plan:</p>
<div class="out">…
  # terraform_data.firewall will be updated in-place
  ~ resource "terraform_data" "firewall" {
        id     = "62a5c945-93ca-897a-b12d-063520cc1303"
      ~ input  = [
            # (1 unchanged element hidden)
            {
                description = "https"
                port        = "443"
                source_ips  = [
                    "0.0.0.0/0",
                    "::/0",
                ]
            },
          + {
              + description = "metrics"
              + port        = "9100"
              + source_ips  = [
                  + "198.51.100.7/32",
                ]
            },
            {
                description = "ssh"
                port        = "22"
                source_ips  = [
                    "198.51.100.7/32",
                ]
            },
        ]
      ~ output = [
…
Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p>Hai điều cần thấy. Một: chỉ có <em>một</em> tài nguyên bị <code>~</code>, không có "thêm một luật" riêng lẻ trong dòng tổng. Hai: <code>metrics</code> chen vào giữa <code>https</code> và <code>ssh</code> vì map xếp theo chữ cái. Với hệ thống mà <strong>thứ tự luật có ý nghĩa</strong> (như luật tường lửa web xét lần lượt), hãy đặt khoá có tiền tố số (<code>10-allow-health</code>, <code>20-block-bots</code>) để thứ tự do bạn quyết, không do tên.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cần nhiều vật riêng</span><span class="lz-v">for_each trên resource. Mỗi vật một địa chỉ, import và xoá riêng được.</span></div>
<div class="lz-layer"><span class="lz-k">Một vật, nhiều khối con</span><span class="lz-v">dynamic. Chỉ khi số khối thật sự do dữ liệu quyết.</span></div>
<div class="lz-layer"><span class="lz-k">Một vật, một đối số list</span><span class="lz-v">Biểu thức for.</span></div>
<div class="lz-layer"><span class="lz-k">Có hoặc không</span><span class="lz-v">count = điều_kiện ? 1 : 0.</span></div>
<div class="lz-layer"><span class="lz-k">Chỉ khác một giá trị</span><span class="lz-v">Toán tử ba ngôi trong đối số.</span></div>
</div>

<h3>Góc kẻ xấu: một dòng dữ liệu mở một cánh cửa</h3>
<p>Khi luật sinh từ map, mở cổng PostgreSQL ra cả internet chỉ cần một dòng trong tệp giá trị: <code>db = { port = "5432" }</code>. Vì <code>source_ips</code> mặc định là mọi nơi, dòng đó trông vô hại trong pull request (đề nghị gộp mã). Kẻ xấu quét cổng cả ngày, và người review vội dễ bỏ qua.</p>
<p>Khối <code>validation</code> ở trên viết theo kiểu <strong>allowlist</strong> (chỉ liệt kê cái được phép): chỉ 80 và 443 được mở cho mọi nơi.</p>
<div class="out">…
Error: Invalid value for variable

  on main.tf line 1:
   1: variable "inbound_rules" {
    ├────────────────
    │ var.inbound_rules is map of object with 4 elements

Only ports 80 and 443 may be open to the whole internet.

This was checked by the validation rule at main.tf:13,3-13.
…</div>
<p>Thử tiếp <code>port = "any"</code> (cú pháp "mọi cổng" của hcloud): luật vẫn chặn. Nếu viết kiểu danh sách cấm ("không được 5432"), <code>"any"</code> hoặc một dải cổng sẽ lọt, vì chuỗi đó không bằng <code>"5432"</code>.</p>
<div class="out">…
Error: Invalid value for variable

  on main.tf line 1:
   1: variable "inbound_rules" {
    ├────────────────
    │ var.inbound_rules is map of object with 4 elements

Only ports 80 and 443 may be open to the whole internet.

This was checked by the validation rule at main.tf:13,3-13.
…</div>
<p>Giới hạn phải nói rõ: luật chỉ bắt đúng hai chuỗi <code>0.0.0.0/0</code> và <code>::/0</code>. Hai dải <code>0.0.0.0/1</code> và <code>128.0.0.0/1</code> ghép lại cũng là cả internet mà vẫn lọt. Quét cấu hình và policy học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">bài 10.3</a>.</p>
<p>Lưu ý <code>firewall.tf</code> ở trên <em>chưa</em> có khối <code>validation</code> này. Trước khi dùng thật, chép khối đó sang biến <code>inbound_rules</code> của nó.</p>
<p>Một bài học cùng họ từ sự cố S3 vùng us-east-1 ngày 28/02/2017: theo bản tóm tắt của AWS, một tham số của lệnh gỡ máy chủ bị nhập sai, và nhiều máy bị gỡ hơn dự định. AWS cho biết đã sửa công cụ để gỡ chậm hơn và chặn việc gỡ xuống dưới mức tối thiểu. Đó không phải Terraform. Nhưng ý thì giống: <em>một đầu vào điều khiển nhiều vật thì cần chốt chặn</em>. Với vòng lặp, chốt đó là validation, là dòng tổng <code>to destroy</code> được người đọc, và là <code>prevent_destroy</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>).</p>

<h3>Cùng ý đó với Cloudflare DNS thật</h3>
<p>Thư mục <code>iac-lab/lap-cloud</code>, nối tiếp <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">bài 2.5</a>. Ba tệp mã <code>versions.tf</code>, <code>dns.tf</code>, <code>firewall.tf</code> (đã in ở trên) và một tệp giá trị.</p>
<p><code>versions.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "~&gt; 1.71"
    }
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "hcloud" {}     # HCLOUD_TOKEN
provider "cloudflare" {} # CLOUDFLARE_API_TOKEN</code></pre>
<p><code>dns.tf</code>:</p>
<pre><code class="language-text">variable "zone_id" {
  type = string
}

variable "zone_name" {
  type = string

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at the production zone."
  }
}

variable "records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    proxied = optional(bool, false)
  }))
}

resource "cloudflare_dns_record" "this" {
  for_each = var.records

  zone_id = var.zone_id
  name    = "&#36;{each.value.name}.&#36;{var.zone_name}"
  type    = each.value.type
  content = each.value.content
  proxied = each.value.proxied
  ttl     = each.value.proxied ? 1 : 300
}</code></pre>
<p><code>lab.tfvars</code> (địa chỉ thuộc dải dành cho tài liệu, không trỏ tới máy nào):</p>
<pre><code class="language-text">zone_name = "example.com"

records = {
  web_a = { name = "web", type = "A", content = "203.0.113.10", proxied = true }
  ssh_a = { name = "ssh", type = "A", content = "203.0.113.10" }
}

inbound_rules = {
  http  = { port = "80" }
  https = { port = "443" }
  ssh   = { port = "22", source_ips = ["198.51.100.7/32"] }
}</code></pre>
<pre><code class="language-bash">export CLOUDFLARE_API_TOKEN="..."   # token chỉ có quyền trên zone THỬ
export HCLOUD_TOKEN="..."           # token của dự án Hetzner THỬ
export TF_VAR_zone_id="..."
export LAB_ZONE="ten-mien-thu-cua-ban"   # thay bằng tên miền của zone THỬ
terraform init
terraform plan -var-file=lab.tfvars -var zone_name="$LAB_ZONE"</code></pre>
<p>Đừng bỏ dòng <code>export LAB_ZONE</code>. <code>-var</code> trên dòng lệnh đè giá trị <code>zone_name</code> trong <code>lab.tfvars</code>; nếu <code>LAB_ZONE</code> chưa đặt, Terraform nhận chuỗi rỗng, và chuỗi rỗng vẫn qua <code>validation</code> vì nó khác <code>cuongthai.com</code>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải được provider Cloudflare, hcloud và không có tài khoản; các tệp chỉ qua <code>terraform fmt -check</code>) — trên máy bạn, cần thấy:</strong> plan định thêm hai <code>cloudflare_dns_record.this["…"]</code> và một <code>hcloud_firewall.web</code> có ba khối <code>rule</code>. Không dùng Hetzner thì xoá <code>firewall.tf</code>, phần <code>hcloud</code> trong <code>versions.tf</code> và biến <code>inbound_rules</code> trong tệp giá trị. <strong>Đạt khi:</strong> địa chỉ các bản ghi trong plan mang đúng khoá <code>web_a</code>, <code>ssh_a</code>. Không cần apply.</p></div>
<p>Zone đang có sẵn bản ghi tạo tay thì đừng apply cấu hình trùng tên: Terraform không biết bản ghi cũ là của nó. Phải import (đưa vật có sẵn vào state) trước, học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-1-import">bài 6.1</a>.</p>

<h3>Với cuongthai.com thì sao</h3>
<div class="note-ct"><p>cuongthai.com chạy sau Cloudflare trên một VPS, triển khai bằng script chạy tay. Vài bản ghi DNS ít khi đổi thì sửa trên dashboard (trang quản trị) vẫn đủ. <code>for_each</code> đáng dùng khi: nhiều bản ghi cùng khuôn, cần bộ y hệt cho dev và prod, hoặc muốn mỗi thay đổi DNS đi qua pull request có plan. <code>dynamic</code> thì với một máy gần như chưa cần: ba luật tường lửa viết thẳng ra dễ đọc hơn.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Việc intern hay được giao tuần đầu: "thêm một bản ghi DNS" hoặc "thêm một luật tường lửa". Bạn thêm <em>một mục</em> vào map, mở pull request, dán plan. Plan phải đúng số bạn mong: thêm một mục mà thấy <code>to destroy</code> thì dừng lại hỏi.</li>
<li>Quy ước khoá được ghi ra: ổn định, không chứa thứ hay đổi (IP, số thứ tự).</li>
<li>Pull request đổi <code>count</code> sang <code>for_each</code> chỉ làm đúng việc đó, kèm <code>moved</code>, và plan phải ra đúng <code>0 to add, 0 to change, 0 to destroy</code>. Có <code>~</code> cũng dừng lại: có thể một khối <code>moved</code> đã ghép nhầm.</li>
<li>Nhận mã người khác ở dự án outsourcing (làm thuê cho khách): tìm <code>count = length(</code> trước tiên. Đó là chỗ bỏ một dòng ở giữa sẽ gây xáo trộn.</li>
<li>Module (gói cấu hình để nhiều nơi dùng lại) dùng chung mới hay cần <code>dynamic</code>; cấu hình của một dự án thì ưu tiên viết thẳng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "<code>count</code> khác <code>for_each</code> thế nào?"</strong><br>Trả lời mẫu: count đánh số theo vị trí, for_each định danh theo khoá của map hoặc set; bỏ phần tử giữa thì count xáo các bản sau. Đào sâu: "Vậy khi nào vẫn dùng count?" — công tắc 0/1 hoặc các bản giống hệt. Lỗi hay gặp: nói "for_each nhanh hơn".</p>
<p><strong>2 (intern/fresher). "Vì sao gặp lỗi <code>Invalid for_each argument</code>?"</strong><br>Trả lời mẫu: đưa list thay vì map/set, khoá chỉ biết sau apply, hoặc giá trị nhạy cảm. Đào sâu: "Sửa trường hợp khoá chưa biết ra sao?" — khoá tĩnh, để phần chưa biết ở giá trị. Lỗi hay gặp: chỉ biết chạy <code>-target</code>.</p>
<p><strong>3 (1–2 năm). "Chuyển 30 bản ghi đang dùng count sang for_each trên production?"</strong><br>Trả lời mẫu: sao lưu state, đối chiếu từng chỉ số với vật thật, viết 30 khối <code>moved</code>, plan phải đúng <code>0 to add, 0 to change, 0 to destroy</code> (thấy <code>~</code> cũng dừng), không gộp sửa giá trị. Đào sâu: "Vì sao dùng moved thay vì <code>state mv</code>?" — moved nằm trong Git, được review, và mọi state dùng mã đó đều nhận được. Lỗi hay gặp: xoá đi tạo lại "vì DNS nhanh mà".</p>
<p><strong>4 (3+ năm). "Khi nào bạn từ chối một <code>dynamic</code> block trong review?"</strong><br>Trả lời mẫu: khi số khối cố định, khi lồng nhiều tầng khiến không ai biết kết quả, khi dữ liệu có thể mở quyền mà không có luật chặn. Đào sâu: "Kiểm kết quả bung ra thế nào?" — đọc plan, test, policy trên plan JSON. Lỗi hay gặp: coi DRY (không lặp) quan trọng hơn đọc được.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng <code>iac-lab/dns</code> (ba tệp ở trên), <code>terraform init</code> rồi <code>apply</code>.</li>
<li>Trong <code>variables.tf</code>, xoá <code>, enabled = false</code> ở <code>grafana_a</code>. Plan, đoán số trước khi đọc, rồi apply.</li>
<li>Đổi khoá <code>ssh_a</code> thành <code>ssh_admin</code>, plan. Sau đó tạo <code>moved.tf</code> như dưới, plan lại, apply.
<pre><code class="language-text">moved {
  from = terraform_data.record["ssh_a"]
  to   = terraform_data.record["ssh_admin"]
}

moved {
  from = terraform_data.monitor["ssh_a"]
  to   = terraform_data.monitor["ssh_admin"]
}</code></pre></li>
<li>Chạy <code>terraform plan -var maintenance=true</code> (chỉ xem).</li>
<li>Dựng <code>iac-lab/luat</code>, <code>init</code>, rồi thử mở cổng database. Xong thì quay lại <code>dns</code> và <code>terraform destroy</code>.
<pre><code class="language-bash">terraform plan -var 'inbound_rules={db={port="5432"}}'</code></pre></li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 thấy <code>Plan: 2 to add</code>; bước 3 thấy <code>2 to add, 0 to change, 2 to destroy</code> trước khi có <code>moved</code> và <code>0 to add, 0 to change, 0 to destroy</code> sau đó; bước 4 thấy <code>1 to add</code>; bước 5 dừng với câu <code>Only ports 80 and 443 may be open to the whole internet.</code></p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">meta-argument (đối số đặc biệt)</span><span class="v">Đối số do Terraform xử lý: count, for_each, lifecycle…</span></div>
<div class="kv"><span class="k">resource address (địa chỉ tài nguyên)</span><span class="v">Tên trong state, gồm cả chỉ số hoặc khoá.</span></div>
<div class="kv"><span class="k">for expression (biểu thức for)</span><span class="v">Dựng list hoặc map mới, có thể lọc bằng if.</span></div>
<div class="kv"><span class="k">conditional expression (biểu thức điều kiện)</span><span class="v">điều_kiện ? đúng : sai.</span></div>
<div class="kv"><span class="k">nested block (khối con)</span><span class="v">Khối nằm trong resource, viết không có dấu =.</span></div>
<div class="kv"><span class="k">dynamic block (khối động)</span><span class="v">Sinh nhiều khối con từ một tập dữ liệu.</span></div>
<div class="kv"><span class="k">flatten (làm phẳng)</span><span class="v">Gộp danh sách lồng nhau thành một tầng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>count</code> nhận diện theo vị trí, <code>for_each</code> theo khoá; thứ có tên thì dùng <code>for_each</code>.</li>
<li>Khoá phải là chuỗi duy nhất, ổn định, không nhạy cảm và biết được lúc plan.</li>
<li>Đổi cách lặp hay đổi tên khoá là đổi địa chỉ: viết <code>moved</code>; pull request chỉ đổi địa chỉ thì chỉ merge khi plan ra <code>0 to add, 0 to change, 0 to destroy</code>.</li>
<li>Ba ngôi chọn giá trị; <code>count = … ? 1 : 0</code> bật tắt tài nguyên; <code>one()</code> đọc nó an toàn.</li>
<li><code>dynamic</code> chỉ cho khối con thật sự lặp theo dữ liệu; đối số list thì dùng <code>for</code>.</li>
<li>Dữ liệu điều khiển nhiều vật cần chốt chặn: validation kiểu allowlist và đọc dòng tổng của plan.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/for_each" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — for_each</span><span class="lc-sub">Kiểu được nhận, giới hạn của khoá và cách nối chuỗi tài nguyên.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/count" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Terraform — count</span><span class="lc-sub">Khi nào count phù hợp hơn for_each.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/dynamic-blocks" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Terraform — Dynamic blocks</span><span class="lc-sub">Cú pháp iterator, content và lời khuyên đừng lạm dụng.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/expressions/conditionals" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Terraform — Conditional expressions</span><span class="lc-sub">Luật về kiểu của hai nhánh.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">AWS — Summary of the Amazon S3 disruption (02/2017)</span><span class="lc-sub">Bản tóm tắt chính thức: một đầu vào sai và các chốt chặn được thêm.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — Dependencies: implicit references, depends_on and the resource graph|||3.3 — Phụ thuộc: tham chiếu ngầm, depends_on và đồ thị tài nguyên",
      slug: "iac-3-3-phu-thuoc",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc đồ thị tài nguyên bằng terraform graph, tìm phụ thuộc ẩn, thấy depends_on làm thay mới thừa, gỡ vòng phụ thuộc và đo song song hoá bằng Terraform chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · Dependencies and the resource graph</span>
<h2>Terraform does not work in the order you wrote things, it works in the order your references draw</h2>
<p class="lead">Why is the block written first created later? When must you add <code>depends_on</code> yourself, and what does an unnecessary one cost? After this lesson you can read <code>terraform graph</code>, find hidden dependencies, untangle a cycle error, and explain why more parallelism is not always faster.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform basics</a>: every reference between two resources is a dependency edge; unrelated work runs in parallel (at most 10 by default); destroy goes in reverse. This lesson does not rebuild the queue example used there. It goes into the hard part: dependencies Terraform cannot see, the price of <code>depends_on</code>, cycles and the limits of parallelism. You can follow it without the AWS course.</p></div>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, how to read <code>+ ~ - -/+</code> from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">lesson 2.4</a>, and <code>for_each</code> from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">lesson 3.2</a>. No cloud account is required. All output was produced with Terraform <strong>1.5.7</strong> (an old release) on the authoring machine; your IDs will differ. A few experiments call shell commands (<code>sleep</code>, <code>cat</code>): run them on macOS, Linux or WSL2 (Linux inside Windows), not in cmd or PowerShell.</p>

<h3>Building a house: foundations first, walls second</h3>
<p>A builder gets ten jobs scribbled in random order: roof, foundations, walls, wiring. Nobody roofs first just because it is on line one. The builder looks at <em>which job needs which</em>. Two jobs that do not need each other, such as painting the gate and paving the yard, go to two crews at once.</p>
<p>Terraform does exactly this. It builds a <strong>resource graph</strong>: each resource is a <strong>node</strong>, each "A needs B" relation is an <strong>edge</strong> (an arrow between two nodes). The graph must be a <strong>DAG</strong> (directed acyclic graph): following the arrows never brings you back to where you started.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read every .tf file</span><span class="lz-d">Merged together. Line order and file names do not decide execution order.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find references</span><span class="lz-d">A block that mentions another gets an edge. Your depends_on entries are added.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Check for cycles</span><span class="lz-d">A cycle stops everything with an error.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Walk the graph</span><span class="lz-d">A node runs once everything it needs is done, several at a time.</span></div>
</div>

<h3>Run 1: implicit references</h3>
<p>An <strong>implicit dependency</strong> is one Terraform infers when a block uses another block's value, such as <code>terraform_data.server.output</code>. You declare nothing extra. <code>terraform_data</code> is a built-in resource that only writes to state (the record of what Terraform manages). Here it plays a server, a DNS record, a bucket (file store) and an app. Standing in the folder that <em>contains</em> <code>iac-lab</code>, make the lab folder, then create the file <code>iac-lab/do-thi/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p iac-lab/do-thi        # run from the folder that contains iac-lab</code></pre>
<pre><code class="language-text">variable "domain" {
  type    = string
  default = "labflow.example"
}

# Written first, but it needs the server: Terraform creates it later.
resource "terraform_data" "dns" {
  input = "api.&#36;{var.domain} -&gt; &#36;{terraform_data.server.output}"
}

resource "terraform_data" "server" {
  input = "vps-1"
}

resource "terraform_data" "bucket" {
  input = "labflow-media"
}

resource "terraform_data" "app" {
  input = {
    host   = terraform_data.server.output
    bucket = terraform_data.bucket.output
  }
}

output "url" {
  value = "https://api.&#36;{var.domain}"

  depends_on = [terraform_data.dns]
}</code></pre>
<div class="callout warn"><p><strong>Where are you standing?</strong> After the commands below you are inside <code>iac-lab/do-thi</code>. Later sections move with <code>cd ../name</code>, meaning "step back to <code>iac-lab</code>, then enter the folder next door". If you opened a new terminal or are somewhere else, <code>cd</code> back to <code>iac-lab/do-thi</code> first.</p></div>
<p>The <code>dns</code> block is written <em>before</em> the <code>server</code> block. Run:</p>
<pre><code class="language-bash">cd iac-lab/do-thi
terraform init
terraform apply          # read the plan, type yes</code></pre>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + url = "https://api.labflow.example"
terraform_data.server: Creating...
terraform_data.bucket: Creating...
terraform_data.server: Creation complete after 0s [id=66bb128b-dd4d-76fb-925c-4cad20fdce30]
terraform_data.bucket: Creation complete after 0s [id=f1a2a0c1-d8bc-5714-17ed-8b3b571c4a4e]
terraform_data.dns: Creating...
terraform_data.app: Creating...
terraform_data.dns: Creation complete after 0s [id=90b7aa6d-1dc2-ef68-2fe1-3e29afcba177]
terraform_data.app: Creation complete after 0s [id=fc7d4557-05c6-e651-2bb3-e4afc2a71b8d]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
…</div>
<p>Read the order: <code>bucket</code> and <code>server</code> start together because they need nobody. Only when they finish do <code>dns</code> and <code>app</code> start. In the plan, the <code>input</code> of <code>dns</code> is still <code>(known after apply)</code> because it waits for a value from the server.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">server · bucket</div><div class="lz-nsub">Need nobody. Run first, together.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">dns needs server</div><div class="lz-nsub">Its input interpolates terraform_data.server.output.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">app needs server and bucket</div><div class="lz-nsub">Two references, two edges.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">output url</div><div class="lz-nsub">Has depends_on = [terraform_data.dns]: do not hand out the URL before the record is ready.</div></div></div>
</div>
<p>The <code>output</code> block at the end is a real hidden dependency: the URL string is built from <code>var.domain</code> only and never mentions the DNS record. Yet the URL is useless without the record, so we write that down with <code>depends_on</code>.</p>

<h3>terraform graph: look at the graph</h3>
<p><code>terraform graph</code> prints the graph in <strong>DOT</strong> (the text format for graphs used by the Graphviz tool). The full text is noisy, so below only the edge lines are kept, provider lines (the plugin that talks to a platform) are dropped, and <code>[root]</code> and <code>(expand)</code> are cut off:</p>
<pre><code class="language-bash">terraform graph | grep -- ' -&gt; '</code></pre>
<div class="out"># terraform graph, edges only (provider lines, [root] and (expand) removed)
"output.url" -&gt; "terraform_data.dns"
"root" -&gt; "output.url"
"terraform_data.app" -&gt; "terraform_data.bucket"
"terraform_data.app" -&gt; "terraform_data.server"
"terraform_data.dns" -&gt; "terraform_data.server"
"terraform_data.dns" -&gt; "var.domain"</div>
<p>Read <code>"A" -&gt; "B"</code> as <strong>"A needs B"</strong>, so B is done first. The arrow points <em>against</em> time, which beginners often get backwards. Two more things:</p>
<ul>
<li>Variables are nodes too (<code>var.domain</code>). <code>output.url</code> uses that variable as well, but has no edge of its own: an edge already implied through another path is left out.</li>
<li><code>root</code> is the node that ties the whole configuration together; ignore it.</li>
</ul>
<p>To see it as a picture, install Graphviz and run:</p>
<pre><code class="language-bash">terraform graph | dot -Tsvg &gt; graph.svg     # open graph.svg in a browser</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (no image file was produced) — on your machine you should see:</strong> a <code>graph.svg</code> file with boxes named after resources and arrows between them. <strong>Done when:</strong> you can point at the arrow from <code>app</code> to <code>server</code>.</p></div>
<div class="callout warn"><p><strong>Version difference.</strong> Newer Terraform (since 1.7, as <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">lesson 2.1</a> noted) draws by default only a simplified graph of resources and data sources. Add <code>-type=plan</code> for the detailed one. The output here is from 1.5.7.</p></div>

<h3>State remembers the graph too: destroy goes backwards</h3>
<p>After apply, state records what each resource needed. Look with <code>jq</code> (a JSON reading tool). Read only; never hand-edit the state file:</p>
<pre><code class="language-bash">jq -c '.resources[] | {name, needs: (.instances[0].dependencies // [])}' terraform.tfstate</code></pre>
<div class="out">$ jq -c '.resources[] | {name, needs: (.instances[0].dependencies // [])}' terraform.tfstate
{"name":"app","needs":["terraform_data.bucket","terraform_data.server"]}
{"name":"bucket","needs":[]}
{"name":"dns","needs":["terraform_data.server"]}
{"name":"server","needs":[]}</div>
<p>So even after you delete a block from the code, Terraform still knows in which order to remove things. Run <code>terraform destroy</code> and read the end:</p>
<div class="out">…
terraform_data.dns: Destroying... [id=90b7aa6d-1dc2-ef68-2fe1-3e29afcba177]
terraform_data.dns: Destruction complete after 0s
terraform_data.app: Destroying... [id=fc7d4557-05c6-e651-2bb3-e4afc2a71b8d]
terraform_data.app: Destruction complete after 0s
terraform_data.server: Destroying... [id=66bb128b-dd4d-76fb-925c-4cad20fdce30]
terraform_data.bucket: Destroying... [id=f1a2a0c1-d8bc-5714-17ed-8b3b571c4a4e]
terraform_data.server: Destruction complete after 0s
terraform_data.bucket: Destruction complete after 0s

Destroy complete! Resources: 4 destroyed.
…</div>
<p><code>dns</code> and <code>app</code> go first, <code>server</code> and <code>bucket</code> after. Exactly the reverse of creation, like taking the roof off before breaking the foundations.</p>
<p>The graph also explains <code>-target</code> (act on one resource only, met in lesson 2.4): Terraform drags in everything that resource needs.</p>
<pre><code class="language-bash">terraform plan -target=terraform_data.app</code></pre>
<div class="out">…
Plan: 3 to add, 0 to change, 0 to destroy.

Warning: Resource targeting is in effect
…</div>
<p>You chose one and the plan has three. <code>dns</code> is left out because <code>app</code> does not need it. The final warning is a reminder: <code>-target</code> is for rescue situations, not a daily habit.</p>

<h3>Run 2: typing a value by hand cuts the edge</h3>
<p>Now suppose someone, "to be quick", replaces <code>&#36;{terraform_data.server.output}</code> in the <code>dns</code> block with the text <code>vps-1</code>. The value is identical. Run <code>terraform graph</code> again:</p>
<div class="out"># terraform graph, edges only (provider lines, [root] and (expand) removed)
"output.url" -&gt; "terraform_data.dns"
"root" -&gt; "output.url"
"terraform_data.app" -&gt; "terraform_data.bucket"
"terraform_data.app" -&gt; "terraform_data.server"
"terraform_data.dns" -&gt; "var.domain"</div>
<p>The edge <code>"terraform_data.dns" -&gt; "terraform_data.server"</code> is gone. Apply from an empty state:</p>
<div class="out">…
terraform_data.server: Creating...
terraform_data.dns: Creating...
terraform_data.bucket: Creating...
terraform_data.server: Creation complete after 0s [id=99a58c32-4c6a-3290-6916-5befb9ab0b23]
terraform_data.bucket: Creation complete after 0s [id=2ce015cd-553d-d4d4-a344-59de9a9f7821]
terraform_data.dns: Creation complete after 0s [id=191dfd19-856a-474f-c1f0-62e399a4e08b]
terraform_data.app: Creating...
terraform_data.app: Creation complete after 0s [id=09dc4c1f-b27a-3b40-7cb8-f3983f4ade79]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
…</div>
<p><code>dns</code> starts at the same moment as <code>server</code>, without waiting for it. On real infrastructure that can be a domain pointing at a machine that does not exist yet. Once you have seen it, put the reference back.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying a value instead of referring to it.</strong> The plan stays green and the value is right, but Terraform no longer knows the two are related. Creation order becomes luck, and when the server changes the record does not follow. Avoid it: whenever a value comes from a resource you manage, refer to it (<code>type.name.attribute</code>). In review, when you see a hand-typed ID or resource name, ask "where does this come from?".</p></div>

<h3>When you really need depends_on</h3>
<p>A <strong>hidden dependency</strong> is when B only works if A has finished, yet B uses none of A's values. Terraform cannot guess it. The experiment uses the <code>local-exec</code> <strong>provisioner</strong>: a command run on the applying machine when a resource is created. The docs treat provisioners as a last resort; we borrow one to create "work that takes time". Create <code>iac-lab/an/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p ../an        # make the folder first, then create the file in it</code></pre>
<pre><code class="language-text"># The script writes the configuration file the app needs.
resource "terraform_data" "write_config" {
  provisioner "local-exec" {
    command = "sleep 2 &amp;&amp; echo 'PORT=3000' &gt; app.env"
  }
}

# The app reads that file. Nothing here mentions write_config.
resource "terraform_data" "start_app" {
  provisioner "local-exec" {
    command = "cat app.env"
  }
}</code></pre>
<pre><code class="language-bash">cd ../an &amp;&amp; terraform init &amp;&amp; terraform apply</code></pre>
<div class="out">…
terraform_data.start_app: Creating...
terraform_data.write_config: Provisioning with 'local-exec'...
terraform_data.start_app: Provisioning with 'local-exec'...
terraform_data.start_app (local-exec): Executing: ["/bin/sh" "-c" "cat app.env"]
terraform_data.write_config (local-exec): Executing: ["/bin/sh" "-c" "sleep 2 &amp;&amp; echo 'PORT=3000' &gt; app.env"]
terraform_data.start_app (local-exec): cat: app.env: No such file or directory
terraform_data.write_config: Creation complete after 2s [id=87b00eaa-1375-b880-df4e-4a6ea409393a]

Error: local-exec provisioner error

  with terraform_data.start_app,
  on main.tf line 10, in resource "terraform_data" "start_app":
  10:   provisioner "local-exec" {

Error running command 'cat app.env': exit status 1. Output: cat: app.env: No
such file or directory
[exit 1]</div>
<p>Both blocks start together. <code>start_app</code> reads the file while the other command is still in <code>sleep 2</code>. Now comes the dangerous part: run <code>terraform apply</code> once more, changing nothing.</p>
<div class="out">…
  # terraform_data.start_app is tainted, so must be replaced
-/+ resource "terraform_data" "start_app" {
      ~ id = "e925fe06-66c1-fe22-5302-d73c6b24e8c5" -&gt; (known after apply)
    }

Plan: 1 to add, 0 to change, 1 to destroy.
terraform_data.start_app: Destroying... [id=e925fe06-66c1-fe22-5302-d73c6b24e8c5]
terraform_data.start_app: Destruction complete after 0s
terraform_data.start_app: Creating...
terraform_data.start_app: Provisioning with 'local-exec'...
terraform_data.start_app (local-exec): Executing: ["/bin/sh" "-c" "cat app.env"]
terraform_data.start_app (local-exec): PORT=3000
terraform_data.start_app: Creation complete after 0s [id=1993042a-4475-1054-5bd4-ed2557afe5c6]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
…</div>
<p>Green! The failed resource was marked <em>tainted</em> (broken, redo it), the second run redid only that one, and by now the file exists. The bug was not fixed, it hid. A brand-new machine, or the day you rebuild after a disaster, hits the same error again.</p>
<p>Fix it by writing the need down. <code>depends_on</code> takes a list of references to resources or modules (reusable configuration packages) in the same place, not arbitrary expressions:</p>
<pre><code class="language-text"># The script writes the configuration file the app needs.
resource "terraform_data" "write_config" {
  provisioner "local-exec" {
    command = "sleep 2 &amp;&amp; echo 'PORT=3000' &gt; app.env"
  }
}

# The app reads that file. Now the hidden need is written down.
resource "terraform_data" "start_app" {
  depends_on = [terraform_data.write_config]

  provisioner "local-exec" {
    command = "cat app.env"
  }
}</code></pre>
<pre><code class="language-bash">terraform destroy
rm app.env                # pretend this is a new machine
# edit main.tf as above, then:
terraform apply</code></pre>
<div class="out">…
terraform_data.write_config: Creating...
terraform_data.write_config: Provisioning with 'local-exec'...
terraform_data.write_config (local-exec): Executing: ["/bin/sh" "-c" "sleep 2 &amp;&amp; echo 'PORT=3000' &gt; app.env"]
terraform_data.write_config: Creation complete after 2s [id=eb628471-a41a-2083-7c8b-8e30c966d5eb]
terraform_data.start_app: Creating...
terraform_data.start_app: Provisioning with 'local-exec'...
terraform_data.start_app (local-exec): Executing: ["/bin/sh" "-c" "cat app.env"]
terraform_data.start_app (local-exec): PORT=3000
terraform_data.start_app: Creation complete after 0s [id=ce6cc3f6-5e81-cb05-9c3f-b70661cc07e7]

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
…</div>
<p>This time <code>start_app</code> begins only after <code>write_config</code> reports completion. In real life the common hidden dependency is permissions: on AWS, for example, a virtual machine refers to a <em>role</em>, but the program inside also needs the <em>permission policy</em> attached to that role, which the machine never names. On a VPS: "DNS should only point here after the web server is installed".</p>
<table>
<thead><tr><th>Syntax</th><th>What it says</th><th>When A changes, B</th></tr></thead>
<tbody>
<tr><td>Reference <code>A.output</code></td><td>B needs a value from A</td><td>Changes if that value changes</td></tr>
<tr><td><code>depends_on = [A]</code></td><td>B only has to come after A</td><td>Is not redone</td></tr>
<tr><td><code>replace_triggered_by = [A]</code></td><td>If A changes, B must be renewed</td><td>Is replaced, whether A is only edited in place (<code>~</code>) or replaced (<code>-/+</code>)</td></tr>
</tbody>
</table>

<h3>Which edges a replacement travels along</h3>
<p><code>replace_triggered_by</code> lives in the <code>lifecycle</code> block (the other rules come in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>). It accepts only resource addresses (a whole resource or one of its attributes), not variables.</p>
<p><strong>A wide reference and a narrow one behave differently.</strong> With <code>[terraform_data.server]</code>, any planned change to <code>server</code>, <em>an in-place edit or a replacement</em>, replaces the resource that declares the line. To be narrower, refer to one attribute, for example <code>[terraform_data.server.id]</code>: only a change of <code>id</code> triggers it. Tried on 1.5.7 with a <code>server</code> where only <code>input</code> changes (edited in place, same <code>id</code>):</p>
<table>
<thead><tr><th>replace_triggered_by</th><th>server</th><th>Dependent resource</th><th>Plan line</th></tr></thead>
<tbody>
<tr><td><code>[terraform_data.server]</code></td><td>edited in place</td><td>replaced</td><td><code>1 to add, 1 to change, 1 to destroy</code></td></tr>
<tr><td><code>[terraform_data.server.id]</code></td><td>edited in place</td><td>left alone</td><td><code>0 to add, 1 to change, 0 to destroy</code></td></tr>
</tbody>
</table>
<p>Put the three kinds of edge side by side in <code>iac-lab/thay/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p ../thay        # make the folder first, then create the file in it</code></pre>
<pre><code class="language-text">variable "image" {
  type    = string
  default = "ubuntu-24.04"
}

resource "terraform_data" "server" {
  input            = var.image
  triggers_replace = var.image
}

# Refers to the id, so a new server changes this value.
resource "terraform_data" "dns" {
  input = "points to &#36;{terraform_data.server.id}"
}

# No value to copy, yet it must be redone for every new server.
resource "terraform_data" "bootstrap" {
  input = "install docker"

  lifecycle {
    replace_triggered_by = [terraform_data.server]
  }
}

# Only ordered after the server. Replacing the server does not touch it.
resource "terraform_data" "monitor" {
  input = "ping every minute"

  depends_on = [terraform_data.server]
}</code></pre>
<pre><code class="language-bash">cd ../thay &amp;&amp; terraform init &amp;&amp; terraform apply
terraform plan -var image=ubuntu-26.04</code></pre>
<div class="out">…
  # terraform_data.bootstrap will be replaced due to changes in replace_triggered_by
-/+ resource "terraform_data" "bootstrap" {
      ~ id     = "1662e18b-bf7f-405b-9604-fde8c5cab47c" -&gt; (known after apply)
      ~ output = "install docker" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

  # terraform_data.dns will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "e74a3296-6348-780f-470f-b91a59b115f6"
      ~ input  = "points to d8c2b294-08ac-4a2a-f55a-882a9b500c3b" -&gt; (known after apply)
      ~ output = "points to d8c2b294-08ac-4a2a-f55a-882a9b500c3b" -&gt; (known after apply)
    }

  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "d8c2b294-08ac-4a2a-f55a-882a9b500c3b" -&gt; (known after apply)
      ~ input            = "ubuntu-24.04" -&gt; "ubuntu-26.04"
      ~ output           = "ubuntu-24.04" -&gt; (known after apply)
      ~ triggers_replace = "ubuntu-24.04" -&gt; "ubuntu-26.04"
    }

Plan: 2 to add, 1 to change, 2 to destroy.
…</div>
<p>A new image (the operating system install) replaces <code>server</code>. <code>dns</code> is edited in place (<code>~</code>) because it interpolates the new <code>id</code>. <code>bootstrap</code> is replaced because of <code>replace_triggered_by</code>. <code>monitor</code> has only <code>depends_on</code>, so it <em>does not appear</em> in the plan. Now apply that same change to see the order (keep the <code>-var</code>; a bare <code>terraform apply</code> would say "No changes"):</p>
<pre><code class="language-bash">terraform apply -var image=ubuntu-26.04    # read the plan, type yes</code></pre>
<div class="out">…
terraform_data.bootstrap: Destroying... [id=1662e18b-bf7f-405b-9604-fde8c5cab47c]
terraform_data.bootstrap: Destruction complete after 0s
terraform_data.server: Destroying... [id=d8c2b294-08ac-4a2a-f55a-882a9b500c3b]
terraform_data.server: Destruction complete after 0s
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=93816f4d-d271-2a3a-2c4e-e3afd8f1aae6]
terraform_data.bootstrap: Creating...
terraform_data.dns: Modifying... [id=e74a3296-6348-780f-470f-b91a59b115f6]
terraform_data.bootstrap: Creation complete after 0s [id=91979d58-d60a-6acd-bbfa-b0b5c8853088]
terraform_data.dns: Modifications complete after 0s [id=e74a3296-6348-780f-470f-b91a59b115f6]

Apply complete! Resources: 2 added, 1 changed, 2 destroyed.
…</div>
<p>On the way down the dependent goes first (<code>bootstrap</code>, then <code>server</code>); on the way up it is the reverse. Between destroying the old server and updating <code>dns</code>, the record still points at something that is gone. Narrowing that gap is <code>create_before_destroy</code> in lesson 3.4.</p>

<h3>The price of depends_on: a "conservative" plan</h3>
<p>The Terraform documentation advises using <code>depends_on</code> only as a last resort, because it can make plans replace more than necessary. The reason: a reference says "I need <em>this value</em>". <code>depends_on</code> only says "I need <em>that thing</em>", so when that thing is about to change, Terraform cannot tell what behind it stays true. It is worst on a whole module.</p>
<p>Build <code>iac-lab/bao-thu</code> from three files in three places. Make the folders first:</p>
<pre><code class="language-bash">mkdir -p ../bao-thu/shared ../bao-thu/modules/dns</code></pre>
<p>First <code>shared/main.tf</code> (that is, <code>iac-lab/bao-thu/shared/main.tf</code>):</p>
<pre><code class="language-text"># Pretend this state belongs to another team: it publishes the zone name.
output "zone" {
  value = "labflow.example"
}</code></pre>
<p>Then <code>main.tf</code>:</p>
<pre><code class="language-text">variable "size" {
  type    = string
  default = "small"
}

resource "terraform_data" "server" {
  input = var.size
}

module "dns" {
  source = "./modules/dns"

  depends_on = [terraform_data.server]
}</code></pre>
<p>And <code>modules/dns/main.tf</code>. A <code>data</code> block (data source) only reads and creates nothing; <code>terraform_remote_state</code> reads outputs from another state:</p>
<pre><code class="language-text">data "terraform_remote_state" "shared" {
  backend = "local"

  config = {
    path = "&#36;{path.root}/shared/terraform.tfstate"
  }
}

# A new zone means a new record (it cannot be edited in place).
resource "terraform_data" "record" {
  input            = "api.&#36;{data.terraform_remote_state.shared.outputs.zone}"
  triggers_replace = data.terraform_remote_state.shared.outputs.zone
}</code></pre>
<pre><code class="language-bash">cd ../bao-thu/shared &amp;&amp; terraform init &amp;&amp; terraform apply
cd .. &amp;&amp; terraform init &amp;&amp; terraform apply
terraform plan -var size=large          # only the server size changes</code></pre>
<div class="out">…
  # terraform_data.server will be updated in-place
  ~ resource "terraform_data" "server" {
        id     = "c4cb1198-0043-93fa-70ad-2070c462be71"
      ~ input  = "small" -&gt; "large"
      ~ output = "small" -&gt; (known after apply)
    }

  # module.dns.data.terraform_remote_state.shared will be read during apply
  # (depends on a resource or a module with changes pending)
 &lt;= data "terraform_remote_state" "shared" {
      + backend = "local"
      + config  = {
          + path = "./shared/terraform.tfstate"
        }
      + outputs = (known after apply)
    }

  # module.dns.terraform_data.record must be replaced
-/+ resource "terraform_data" "record" {
      ~ id               = "b14a5f26-597d-eac5-b004-6d1bc01d45e5" -&gt; (known after apply)
      ~ input            = "api.labflow.example" -&gt; (known after apply)
      ~ output           = "api.labflow.example" -&gt; (known after apply)
      ~ triggers_replace = "labflow.example" -&gt; (known after apply) # forces replacement
    }

Plan: 1 to add, 1 to change, 1 to destroy.
…</div>
<p>You only changed the server size. Yet the plan wants to <strong>destroy and recreate the DNS record</strong>. The chain of reasoning:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">server is about to change</span><span class="lz-d">input: small becomes large.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">The whole module depends on server</span><span class="lz-d">So the data source inside is deferred until apply.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">zone becomes unknown</span><span class="lz-d">outputs = (known after apply).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">A field that cannot change in place</span><span class="lz-d">Not knowing whether it changes, Terraform plans a replacement.</span></div>
</div>
<p>What does a real apply (<code>terraform apply -var size=large</code>) do, when the zone name turns out to be unchanged?</p>
<div class="out">…
module.dns.terraform_data.record: Destroying... [id=b14a5f26-597d-eac5-b004-6d1bc01d45e5]
module.dns.terraform_data.record: Destruction complete after 0s
terraform_data.server: Modifying... [id=c4cb1198-0043-93fa-70ad-2070c462be71]
terraform_data.server: Modifications complete after 0s [id=c4cb1198-0043-93fa-70ad-2070c462be71]
module.dns.data.terraform_remote_state.shared: Reading...
module.dns.data.terraform_remote_state.shared: Read complete after 0s
module.dns.terraform_data.record: Creating...
module.dns.terraform_data.record: Creation complete after 0s [id=106cbde7-3165-c1e8-621f-52c3eaa68c6a]

Apply complete! Resources: 1 added, 1 changed, 1 destroyed.
…</div>
<p>The record <strong>really is destroyed and recreated</strong>, with a new ID. It is even destroyed before the server update finishes. Now delete the <code>depends_on</code> line in <code>main.tf</code>, put the server back to <code>small</code>, and plan the same change again:</p>
<pre><code class="language-bash"># after deleting the depends_on line
terraform apply                         # no -var: back to small
terraform plan -var size=large</code></pre>
<div class="out">…
  # terraform_data.server will be updated in-place
  ~ resource "terraform_data" "server" {
        id     = "c4cb1198-0043-93fa-70ad-2070c462be71"
      ~ input  = "small" -&gt; "large"
      ~ output = "small" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p>The data source is read at plan time, and a single <code>~</code> line for the server remains. Same change; the difference is one lost record.</p>
<div class="callout danger"><p><strong>Do not sprinkle depends_on "to be safe".</strong> If you truly need it, put it on the specific resource that needs it (not the whole module) and write a comment saying <em>why</em>. Whoever inherits the code cannot guess a hidden need.</p></div>

<h3>Dependency cycles</h3>
<p>You need a job to get a loan, and a loan to buy the motorbike you need for the job: there is no place to start. In Terraform, A refers to B and B refers to A. Create <code>iac-lab/vong/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p ../vong        # make the folder first, then create the file in it</code></pre>
<pre><code class="language-text"># The firewall wants the server address...
resource "terraform_data" "firewall" {
  input = "allow ssh to &#36;{terraform_data.server.output}"
}

# ...and the server wants the firewall id.
resource "terraform_data" "server" {
  input = "vps-1 behind &#36;{terraform_data.firewall.id}"
}</code></pre>
<pre><code class="language-bash">cd ../vong &amp;&amp; terraform init &amp;&amp; terraform validate</code></pre>
<div class="out">$ terraform validate

Error: Cycle: terraform_data.server, terraform_data.firewall
[exit 1]</div>
<p><code>validate</code> catches it at once, with no plan and nothing touched. The message lists the nodes in the cycle. <code>terraform graph</code> has a <code>-draw-cycles</code> flag that colours cycles, but on 1.5.7, with this example, it only prints the error again:</p>
<div class="out">$ terraform graph -draw-cycles
╷
│ Error: Cycle: terraform_data.server (expand), terraform_data.firewall (expand)
│ 
│ 
╵
[exit 1]</div>
<p>So the practical way to read the error: open each resource named, find where it mentions the next one (including through <code>locals</code> or <code>depends_on</code>), and draw it on paper. Then ask: <strong>which edge is not needed at creation time?</strong> Here the firewall does not need the server address to <em>exist</em>; only <em>one of its rules</em> does. Split that rule into its own resource. Create <code>iac-lab/vong-sua/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p ../vong-sua        # make the folder first, then create the file in it</code></pre>
<pre><code class="language-text"># Step 1: the firewall exists on its own.
resource "terraform_data" "firewall" {
  input = "web-firewall"
}

# Step 2: the server needs only the firewall.
resource "terraform_data" "server" {
  input = "vps-1 behind &#36;{terraform_data.firewall.id}"
}

# Step 3: the rule that needs the server lives in its own resource.
resource "terraform_data" "ssh_rule" {
  input = "allow ssh to &#36;{terraform_data.server.output}"

  triggers_replace = [terraform_data.firewall.id, terraform_data.server.id]
}</code></pre>
<pre><code class="language-bash">cd ../vong-sua &amp;&amp; terraform init &amp;&amp; terraform apply</code></pre>
<div class="out">…
terraform_data.firewall: Creating...
terraform_data.firewall: Creation complete after 0s [id=2e71f7b2-ed15-c798-8bb9-1e56aeb20599]
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=d359fb0e-6a67-6c10-8667-98baa91f37a7]
terraform_data.ssh_rule: Creating...
terraform_data.ssh_rule: Creation complete after 0s [id=e1e57a53-78a9-ea05-688a-44a3d69eb381]

Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
…</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">The cycle</span><span class="lz-v">firewall needs server, server needs firewall: no starting point.</span></div>
<div class="lz-layer"><span class="lz-k">Created first</span><span class="lz-v">an empty firewall that needs nobody.</span></div>
<div class="lz-layer"><span class="lz-k">Created next</span><span class="lz-v">the server, referring to the firewall id.</span></div>
<div class="lz-layer"><span class="lz-k">Created last</span><span class="lz-v">ssh_rule joins the two; nothing needs it back.</span></div>
</div>
<p>This pattern is real: two AWS <em>security groups</em> (sets of firewall rules) that allow each other are written with rules as separate resources instead of inside the group block. Two other ways out: replace one reference with a value you choose in advance (a variable or local shared by both), or merge the two if they are really one thing. Adding <code>depends_on</code> never breaks a cycle, because it only adds edges.</p>

<h3>Parallelism and the critical path</h3>
<p>While walking the graph Terraform processes several nodes at once, at most <strong>10</strong> by default. <code>-parallelism=n</code> changes the limit. Measure it with four independent jobs, each sleeping 3 seconds. Create <code>iac-lab/song-song/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p ../song-song        # make the folder first, then create the file in it</code></pre>
<pre><code class="language-text">variable "seconds" {
  type    = number
  default = 3
}

resource "terraform_data" "job" {
  count = 4

  provisioner "local-exec" {
    command = "sleep &#36;{var.seconds}"
  }
}</code></pre>
<pre><code class="language-bash">cd ../song-song &amp;&amp; terraform init
time terraform apply -auto-approve -parallelism=1    # use -auto-approve in labs only
terraform destroy -auto-approve
time terraform apply -auto-approve -parallelism=2
terraform destroy -auto-approve
time terraform apply -auto-approve -parallelism=10</code></pre>
<div class="out">4 independent jobs, each "sleep 3" - one run on the authoring machine (macOS arm64)
-parallelism=1   exit 0  12.2 s
-parallelism=2   exit 0  6.1 s
-parallelism=10  exit 0  3.1 s</div>
<p>This is a single run on the authoring machine (macOS arm64), timed by a Node script around the apply command; yours will differ. Roughly 4 × 3, 2 × 3 and 1 × 3 seconds, plus a little start-up time.</p>
<p>Real graphs have forced ordering, though. The <strong>critical path</strong> is the dependency chain that takes the most time; no number of workers shortens it. The simulation below walks an assumed LabFlow graph (lab booking, the course's sample project). Save it as <code>mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// Walk a dependency graph the way the Terraform docs describe it:
// a node starts as soon as all its dependencies are done, at most N at once.
// https://developer.hashicorp.com/terraform/internals/graph
// Durations (seconds) are assumptions made up for the lesson, not measurements.
const graph = {
  vps: { secs: 60, needs: [] },
  bucket: { secs: 5, needs: [] },
  firewall: { secs: 10, needs: ['vps'] },
  dns: { secs: 5, needs: ['vps'] },
  cors: { secs: 3, needs: ['bucket'] },
  bootstrap: { secs: 120, needs: ['firewall'] },
};

function walk(limit) {
  const done = new Set();
  const running = [];
  const log = [];
  let now = 0;
  while (done.size &lt; Object.keys(graph).length) {
    for (const [name, node] of Object.entries(graph)) {
      const started = done.has(name) || running.some((r) =&gt; r.name === name);
      if (!started &amp;&amp; running.length &lt; limit &amp;&amp; node.needs.every((n) =&gt; done.has(n))) {
        running.push({ name, end: now + node.secs });
        log.push(&#96;&#36;{name}@&#36;{now}&#96;);
      }
    }
    running.sort((a, b) =&gt; a.end - b.end);
    const first = running.shift();
    now = first.end;
    done.add(first.name);
  }
  return { total: now, log };
}

console.log('MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/internals/graph');
for (const limit of [1, 2, 10]) {
  const { total, log } = walk(limit);
  console.log(&#96;parallelism=&#36;{String(limit).padEnd(2)} total=&#36;{total}s  starts: &#36;{log.join(' ')}&#96;);
}
const longest = (name) =&gt; {
  const paths = graph[name].needs.map(longest);
  const best = paths.sort((a, b) =&gt; b.secs - a.secs)[0] ?? { secs: 0, path: [] };
  return { secs: best.secs + graph[name].secs, path: [...best.path, name] };
};
const critical = Object.keys(graph).map(longest).sort((a, b) =&gt; b.secs - a.secs)[0];
console.log(&#96;critical path: &#36;{critical.path.join(' -&gt; ')} = &#36;{critical.secs}s&#96;);</code></pre>
<pre><code class="language-bash">node mo-phong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/internals/graph
parallelism=1  total=203s  starts: vps@0 bucket@60 firewall@65 dns@75 cors@80 bootstrap@83
parallelism=2  total=190s  starts: vps@0 bucket@0 cors@5 firewall@60 dns@60 bootstrap@70
parallelism=10 total=190s  starts: vps@0 bucket@0 cors@5 firewall@60 dns@60 bootstrap@70
critical path: vps -&gt; firewall -&gt; bootstrap = 190s</div>
<p>The first line says: SIMULATION (not real Terraform), rule from the linked page. It keeps exactly one rule: a node starts when everything it needs is done, at most N at once. It ignores providers, errors, retries and API latency. The reading: going from 1 to 2 helps (203 down to 190 seconds), going from 2 to 10 changes nothing, because <code>vps → firewall → bootstrap</code> already takes 190 seconds. To go faster you must shorten that chain (for instance with a prebuilt image, to be studied in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">lesson 9.2</a>).</p>
<p>A very high <code>-parallelism</code> can also hit the provider's <strong>rate limit</strong> (a cap on API calls per period). Lowering it to <code>1</code> helps you read logs while debugging, If a configuration "only works with <code>-parallelism=1</code>", suspect a missing edge, but read the error to rule out a rate limit or a conflict from an API that cannot handle concurrent operations. <code>-parallelism=1</code> does not guarantee an order either: it only runs one thing at a time, and you do not control which of two unconnected nodes goes first.</p>

<h3>What it looks like on real Cloudflare</h3>
<p>The same idea with the Cloudflare provider (pinned to 5.30.0 as in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">lesson 2.5</a>). File <code>versions.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN</code></pre>
<p>File <code>main.tf</code>:</p>
<pre><code class="language-text">variable "zone_name" {
  type = string
}

variable "server_ip" {
  type = string
}

data "cloudflare_zone" "lab" {
  filter = {
    name = var.zone_name
  }
}

# Edge 1: zone_id comes from the data source.
resource "cloudflare_dns_record" "api" {
  zone_id = data.cloudflare_zone.lab.id
  name    = "api.&#36;{var.zone_name}"
  type    = "A"
  content = var.server_ip
  ttl     = 1
  proxied = true
}

resource "cloudflare_r2_bucket" "media" {
  account_id = data.cloudflare_zone.lab.account.id
  name       = "labflow-lab-media"
}

# Edge 2: bucket_name is a reference, not a retyped string.
resource "cloudflare_r2_bucket_cors" "media" {
  account_id  = data.cloudflare_zone.lab.account.id
  bucket_name = cloudflare_r2_bucket.media.name

  rules = [{
    allowed = {
      origins = ["https://app.&#36;{var.zone_name}"]
      methods = ["GET"]
    }
  }]
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine downloads no providers and does not call Cloudflare) — on your machine you should see:</strong> after <code>terraform init</code>, <code>terraform graph</code> shows edges from the record and the bucket to the zone data source, and from CORS (rules for cross-origin browser calls) to the bucket. This lesson only checked <code>terraform fmt -check</code>. Use a narrowly scoped token and a test zone, read the plan before applying, destroy afterwards. <strong>Done when:</strong> the plan creates exactly 3 resources and changes or destroys nothing.</p></div>

<h3>A real incident and the attacker's view</h3>
<p><strong>Amazon S3, us-east-1, 28 February 2017.</strong> According to AWS's official summary, one input to a command was entered incorrectly and more servers were removed than intended. They included servers of the <em>index</em> subsystem (object location information) and the <em>placement</em> subsystem (allocating new storage); placement needs a working index. Both had to be restarted, which took longer than expected. AWS's service status dashboard also could not be updated for a while because its admin console depended on S3 itself. This was not a Terraform incident. Lesson: a dependency nobody drew shows up only when everything is already down. The tool that reports your outages must not depend on the thing it reports on.</p>
<p><strong>The attacker's view.</strong> <code>local-exec</code> runs shell commands on the applying machine, often a CI runner (the machine running your pipeline) holding cloud tokens. A pull request that "adds a cleanup provisioner" can send that token elsewhere. Defence: review every provisioner like code running with admin rights; never apply unreviewed branches; give CI tokens only the rights needed (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a> will cover this).</p>

<h3>cuongthai.com: when it pays off and when not yet</h3>
<p>Today cuongthai.com's deploy order lives in a manually run script with a fixed sequence, so the dependency graph lives in the script author's head. There is a real lesson: on 3 July 2026 two automatic deploys raced and the feed returned error 500 because the database schema lagged behind the new Docker image.</p>
<ul>
<li>Terraform's graph orders things <em>inside one apply</em>, among what Terraform manages.</li>
<li>It does <em>not</em> stop two people applying at once. That needs state locking (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a> will cover it).</li>
<li>Nor does it know "migrate the database schema before starting the new image" if that step lives outside Terraform.</li>
<li>One VPS with Compose and a script is still enough for deploying the application. Terraform pays off when many cloud resources hang together (DNS, bucket, CORS, machine, firewall) and you want to rebuild them.</li>
</ul>
<p>Docker Compose's <code>depends_on</code> has the same name but another job: it orders container start-up, taught in <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a>. Terraform's <code>depends_on</code> orders creating, changing and destroying resources, and only waits for the provider to report the operation done; it does not check that the application inside is ready.</p>

<h3>How it is done at work</h3>
<p>In your first week on an outsourcing project (built for a client) you will often inherit someone else's Terraform. Typical tasks:</p>
<ul>
<li>Before editing, run <code>terraform graph</code> or search the repo for the resource name to learn who refers to it. That is its <strong>blast radius</strong> (what gets affected).</li>
<li>In review, read any new <code>depends_on</code> and ask why. Teams often require a comment next to it.</li>
<li>With the plan attached to the pull request: seeing <code>(depends on a resource or a module with changes pending)</code> next to a replacement, stop and look for an over-broad <code>depends_on</code>.</li>
<li>An apply fails halfway: do not rerun until green and forget. Record the error and find the missing edge.</li>
<li>No <code>-target</code> in the everyday pipeline.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1 (intern/fresher). "How does Terraform know what to create first?"</strong><br>Sample answer: it builds a graph from references and depends_on; a node runs when ready, destroy goes in reverse. Follow-up: "Does reordering blocks in a file matter?" No, order comes from edges. Common mistake: "top to bottom, like bash".</p>
<p><strong>2 (intern/fresher). "When do you use depends_on?"</strong><br>Sample answer: only for hidden dependencies, when there is no value to refer to. Follow-up: "Why not add it everywhere to be safe?" Plans get more conservative, may replace needlessly, and cycles become easy. Common mistake: adding depends_on next to an existing reference.</p>
<p><strong>3 (1–2 years). "The first apply fails, the second is green. Conclusion?"</strong><br>Sample answer: suspect a missing dependency or a service not ready yet; read the log for what overlapped, add the edge in the right place, then destroy and rebuild from zero in a test environment to prove it. Follow-up: "Why was the second run green?" What was already created stayed; only the failed part ran again. Common mistake: "network glitch, just rerun".</p>
<p><strong>4 (3+ years). "Apply takes 40 minutes; how do you speed it up?"</strong> (the number is an assumption of the question)<br>Sample answer: find the slow resources in logs, find the critical path, remove unnecessary edges, split state by layer, move installation into an image. Follow-up: "Why not raise -parallelism?" It cannot shorten the critical path and may hit rate limits. Common mistake: knowing only the flag.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p>If you already followed along, reset first: <code>terraform destroy</code> in <code>do-thi</code> and <code>an</code> (also remove <code>app.env</code> and the <code>depends_on</code> line); in <code>thay</code> run <code>terraform apply</code> with no <code>-var</code>; in <code>bao-thu</code>, <strong>put the line <code>depends_on = [terraform_data.server]</code> back</strong> into the <code>module "dns"</code> block of <code>main.tf</code>, and only then run <code>terraform apply</code> with no <code>-var</code>.</p><ol>
<li>In <code>iac-lab/do-thi</code>: apply, run <code>terraform graph</code>. Hard-code <code>vps-1</code> in the <code>dns</code> block, run graph again, find the missing edge. Put it back.</li>
<li>In <code>iac-lab/an</code>: apply (fails), apply again (green) and write one sentence explaining why. Destroy, <code>rm app.env</code>, add <code>depends_on</code>, apply.</li>
<li>In <code>iac-lab/vong</code>: <code>terraform validate</code>. Break the cycle yourself before opening <code>vong-sua</code>.</li>
<li>In <code>iac-lab/thay</code>: apply, then <code>terraform plan -var image=ubuntu-26.04</code>. Predict which resource will <em>not</em> appear.</li>
<li>In <code>iac-lab/bao-thu</code>: while the <code>depends_on</code> line is <em>still there</em>, run <code>terraform plan -var size=large</code>. Then delete the line and run the same plan again.</li>
</ol>
<p><strong>Done when:</strong> in step 2 the apply after the fix shows <code>2 added</code> on the first try; in step 3 <code>validate</code> succeeds; in step 4 you see <code>Plan: 2 to add, 1 to change, 2 to destroy</code> and no <code>monitor</code>; in step 5 you see <code>1 to add, 1 to change, 1 to destroy</code> versus <code>0 to add, 1 to change, 0 to destroy</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">resource graph</span><span class="v">Nodes and edges Terraform uses to order work.</span></div>
<div class="kv"><span class="k">implicit dependency</span><span class="v">Inferred from a reference.</span></div>
<div class="kv"><span class="k">explicit dependency</span><span class="v">Written by you with depends_on.</span></div>
<div class="kv"><span class="k">hidden dependency</span><span class="v">A real need with no reference.</span></div>
<div class="kv"><span class="k">cycle</span><span class="v">A needs B and B needs A, directly or through others.</span></div>
<div class="kv"><span class="k">parallelism</span><span class="v">Maximum operations running at once.</span></div>
<div class="kv"><span class="k">critical path</span><span class="v">The longest dependency chain measured in time.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Order comes from the graph, not from line order or file names; <code>A -&gt; B</code> means A needs B.</li>
<li>Prefer references; hand-typing a value cuts the edge.</li>
<li><code>depends_on</code> is for hidden dependencies only, with a comment; on a module it can force needless replacements.</li>
<li>A green second run does not prove the configuration is right; a rebuild from zero does.</li>
<li>Break a cycle by removing or splitting an edge, not by adding one.</li>
<li>Parallelism helps independent work only; the critical path sets the minimum time.</li>
</ul>
<p>Next lesson: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4 — lifecycle rules</a>.</p>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/depends_on" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — depends_on</span><span class="lc-sub">When to use it and why it is a last resort.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/graph" target="_blank" rel="noopener">
  <span class="lc-ico">🕸️</span>
  <span class="lc-body"><span class="lc-title">Terraform — graph command</span><span class="lc-sub">The -type, -plan and -draw-cycles flags in the current release.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/graph" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Terraform — Resource Graph</span><span class="lc-sub">How the graph is built and walked.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/data-sources" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Terraform — Data sources</span><span class="lc-sub">When a read is deferred until apply.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Terraform — lifecycle</span><span class="lc-sub">replace_triggered_by and the rules of the next lesson.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">AWS — Summary of the Amazon S3 disruption (02/2017)</span><span class="lc-sub">The official summary: dependencies between subsystems and the recovery.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · Phụ thuộc và đồ thị tài nguyên</span>
<h2>Terraform không làm theo thứ tự bạn viết, nó làm theo thứ tự mà các tham chiếu vẽ ra</h2>
<p class="lead">Vì sao khối viết trước lại được tạo sau? Khi nào phải tự ghi <code>depends_on</code>, và ghi thừa thì mất gì? Học xong bài này bạn đọc được <code>terraform graph</code>, tìm ra phụ thuộc ẩn, gỡ được lỗi vòng phụ thuộc, và biết vì sao tăng số việc chạy song song không phải lúc nào cũng nhanh hơn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản trên AWS</a>: mỗi tham chiếu giữa hai tài nguyên là một cạnh phụ thuộc; việc không dính nhau chạy song song (mặc định tối đa 10); destroy đi ngược lại. Bài này không dựng lại ví dụ hàng đợi ở đó. Nó đi vào chỗ khó: phụ thuộc mà Terraform không nhìn thấy, cái giá của <code>depends_on</code>, vòng phụ thuộc và giới hạn của song song. Chưa học khoá AWS vẫn theo được.</p></div>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, cách đọc dấu <code>+ ~ - -/+</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">bài 2.4</a>, và <code>for_each</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">bài 3.2</a>. Không cần tài khoản cloud. Mọi output chạy bằng Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn; ID trên máy bạn sẽ khác. Vài thí nghiệm gọi lệnh shell (<code>sleep</code>, <code>cat</code>): chạy trên macOS, Linux hoặc WSL2 (Linux bên trong Windows), đừng chạy bằng cmd hay PowerShell.</p>

<h3>Xây nhà: móng trước, tường sau</h3>
<p>Thợ nhận mười việc ghi lộn xộn trên giấy: lợp mái, đào móng, xây tường, kéo điện. Không ai lợp mái trước chỉ vì nó nằm dòng đầu. Thợ nhìn xem <em>việc nào cần việc nào</em>. Hai việc không cần nhau, như sơn cổng và lát sân, thì hai tốp làm cùng lúc.</p>
<p>Terraform làm đúng như vậy. Nó dựng một <strong>resource graph</strong> (đồ thị tài nguyên): mỗi tài nguyên là một <strong>node</strong> (nút), mỗi quan hệ "A cần B" là một <strong>edge</strong> (cạnh, mũi tên nối hai nút). Đồ thị phải là <strong>DAG</strong> (directed acyclic graph, đồ thị có hướng và không có vòng): đi theo mũi tên thì không bao giờ quay lại chỗ cũ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc mọi tệp .tf</span><span class="lz-d">Gộp lại. Thứ tự dòng và tên tệp không quyết định thứ tự chạy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm tham chiếu</span><span class="lz-d">Khối nào nhắc tới khối nào thì vẽ một cạnh. Cộng thêm các depends_on bạn ghi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm vòng</span><span class="lz-d">Có vòng thì dừng ngay, báo lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đi trên đồ thị</span><span class="lz-d">Nút nào mọi thứ nó cần đã xong thì chạy, nhiều nút cùng lúc.</span></div>
</div>

<h3>Chạy thử 1: tham chiếu ngầm</h3>
<p><strong>Implicit dependency</strong> (phụ thuộc ngầm) là phụ thuộc Terraform tự suy ra khi một khối dùng giá trị của khối khác, như <code>terraform_data.server.output</code>. Bạn không khai báo gì thêm. <code>terraform_data</code> là tài nguyên dựng sẵn, chỉ ghi vào state (sổ ghi những gì Terraform đang quản). Ở đây nó đóng vai server, bản ghi DNS, bucket (kho chứa tệp) và app. Đứng ở thư mục <em>chứa</em> <code>iac-lab</code>, tạo thư mục lab rồi tạo tệp <code>iac-lab/do-thi/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p iac-lab/do-thi        # chạy từ thư mục chứa iac-lab</code></pre>
<pre><code class="language-text">variable "domain" {
  type    = string
  default = "labflow.example"
}

# Viết trước, nhưng cần server: Terraform tạo nó sau.
resource "terraform_data" "dns" {
  input = "api.&#36;{var.domain} -&gt; &#36;{terraform_data.server.output}"
}

resource "terraform_data" "server" {
  input = "vps-1"
}

resource "terraform_data" "bucket" {
  input = "labflow-media"
}

resource "terraform_data" "app" {
  input = {
    host   = terraform_data.server.output
    bucket = terraform_data.bucket.output
  }
}

output "url" {
  value = "https://api.&#36;{var.domain}"

  depends_on = [terraform_data.dns]
}</code></pre>
<div class="callout warn"><p><strong>Bạn đang đứng ở đâu?</strong> Sau khối lệnh dưới đây bạn ở trong <code>iac-lab/do-thi</code>. Các phần sau chuyển thư mục bằng <code>cd ../tên</code>, nghĩa là "lùi ra <code>iac-lab</code> rồi vào thư mục bên cạnh". Nếu bạn mở terminal mới hay đang đứng chỗ khác, hãy <code>cd</code> về <code>iac-lab/do-thi</code> trước.</p></div>
<p>Khối <code>dns</code> được viết <em>trước</em> khối <code>server</code>. Chạy:</p>
<pre><code class="language-bash">cd iac-lab/do-thi
terraform init
terraform apply          # đọc plan, gõ yes</code></pre>
<div class="out">…
Plan: 4 to add, 0 to change, 0 to destroy.

Changes to Outputs:
  + url = "https://api.labflow.example"
terraform_data.server: Creating...
terraform_data.bucket: Creating...
terraform_data.server: Creation complete after 0s [id=66bb128b-dd4d-76fb-925c-4cad20fdce30]
terraform_data.bucket: Creation complete after 0s [id=f1a2a0c1-d8bc-5714-17ed-8b3b571c4a4e]
terraform_data.dns: Creating...
terraform_data.app: Creating...
terraform_data.dns: Creation complete after 0s [id=90b7aa6d-1dc2-ef68-2fe1-3e29afcba177]
terraform_data.app: Creation complete after 0s [id=fc7d4557-05c6-e651-2bb3-e4afc2a71b8d]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
…</div>
<p>Đọc thứ tự: <code>bucket</code> và <code>server</code> bắt đầu cùng lúc vì không cần ai. Chỉ khi chúng xong, <code>dns</code> và <code>app</code> mới bắt đầu. Trong plan, <code>input</code> của <code>dns</code> còn là <code>(known after apply)</code> (apply xong mới biết) vì nó chờ giá trị từ server.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">server · bucket</div><div class="lz-nsub">Không cần ai. Chạy trước, cùng lúc.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">dns cần server</div><div class="lz-nsub">Vì input của nó chèn terraform_data.server.output.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">app cần server và bucket</div><div class="lz-nsub">Hai tham chiếu, hai cạnh.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">output url</div><div class="lz-nsub">Có depends_on = [terraform_data.dns]: đừng đưa URL ra trước khi bản ghi sẵn sàng.</div></div></div>
</div>
<p>Khối <code>output</code> ở cuối là một phụ thuộc ẩn thật: chuỗi URL chỉ ghép từ <code>var.domain</code>, không nhắc gì tới bản ghi DNS. Nhưng URL đó vô dụng nếu bản ghi chưa có, nên ta ghi ra bằng <code>depends_on</code>.</p>

<h3>terraform graph: xem đồ thị bằng mắt</h3>
<p><code>terraform graph</code> in đồ thị bằng ngôn ngữ <strong>DOT</strong> (định dạng chữ mô tả đồ thị của công cụ Graphviz). Bản đầy đủ khá rối, nên dưới đây chỉ giữ các dòng cạnh, bỏ dòng của provider (plugin nói chuyện với từng nền tảng) và cắt chữ <code>[root]</code>, <code>(expand)</code> cho dễ đọc:</p>
<pre><code class="language-bash">terraform graph | grep -- ' -&gt; '</code></pre>
<div class="out"># terraform graph, edges only (provider lines, [root] and (expand) removed)
"output.url" -&gt; "terraform_data.dns"
"root" -&gt; "output.url"
"terraform_data.app" -&gt; "terraform_data.bucket"
"terraform_data.app" -&gt; "terraform_data.server"
"terraform_data.dns" -&gt; "terraform_data.server"
"terraform_data.dns" -&gt; "var.domain"</div>
<p>Đọc <code>"A" -&gt; "B"</code> là <strong>"A cần B"</strong>, tức B làm trước. Mũi tên <em>ngược</em> với chiều thời gian, đây là chỗ người mới hay đọc sai. Hai điều nữa:</p>
<ul>
<li>Biến cũng là nút (<code>var.domain</code>). <code>output.url</code> cũng dùng biến đó, nhưng không có cạnh riêng: cạnh nào đã suy ra được qua đường khác thì Terraform lược đi.</li>
<li><code>root</code> là nút gốc gom cả cấu hình lại, bạn bỏ qua được.</li>
</ul>
<p>Muốn xem thành hình thì cài Graphviz rồi chạy:</p>
<pre><code class="language-bash">terraform graph | dot -Tsvg &gt; graph.svg     # mở graph.svg bằng trình duyệt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (bài không dựng tệp ảnh) — trên máy bạn, cần thấy:</strong> tệp <code>graph.svg</code> có các hộp mang tên tài nguyên và mũi tên giữa chúng. <strong>Đạt khi:</strong> bạn chỉ ra được mũi tên từ <code>app</code> tới <code>server</code>.</p></div>
<div class="callout warn"><p><strong>Khác phiên bản.</strong> Bản Terraform mới (như bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-1-neu-da-hoc-aws">2.1</a> đã nói, từ 1.7) mặc định chỉ vẽ đồ thị rút gọn giữa resource và data source. Muốn đồ thị chi tiết thì thêm <code>-type=plan</code>. Output trong bài là của 1.5.7.</p></div>

<h3>State cũng nhớ đồ thị: destroy đi ngược</h3>
<p>Sau apply, state ghi lại mỗi tài nguyên đã cần ai. Xem bằng <code>jq</code> (công cụ đọc JSON). Chỉ đọc, đừng sửa tay tệp state:</p>
<pre><code class="language-bash">jq -c '.resources[] | {name, needs: (.instances[0].dependencies // [])}' terraform.tfstate</code></pre>
<div class="out">$ jq -c '.resources[] | {name, needs: (.instances[0].dependencies // [])}' terraform.tfstate
{"name":"app","needs":["terraform_data.bucket","terraform_data.server"]}
{"name":"bucket","needs":[]}
{"name":"dns","needs":["terraform_data.server"]}
{"name":"server","needs":[]}</div>
<p>Nhờ vậy, kể cả khi bạn đã xoá khối khỏi code, Terraform vẫn biết phải gỡ theo thứ tự nào. Chạy <code>terraform destroy</code> và đọc phần cuối:</p>
<div class="out">…
terraform_data.dns: Destroying... [id=90b7aa6d-1dc2-ef68-2fe1-3e29afcba177]
terraform_data.dns: Destruction complete after 0s
terraform_data.app: Destroying... [id=fc7d4557-05c6-e651-2bb3-e4afc2a71b8d]
terraform_data.app: Destruction complete after 0s
terraform_data.server: Destroying... [id=66bb128b-dd4d-76fb-925c-4cad20fdce30]
terraform_data.bucket: Destroying... [id=f1a2a0c1-d8bc-5714-17ed-8b3b571c4a4e]
terraform_data.server: Destruction complete after 0s
terraform_data.bucket: Destruction complete after 0s

Destroy complete! Resources: 4 destroyed.
…</div>
<p><code>dns</code> và <code>app</code> bị xoá trước, <code>server</code> và <code>bucket</code> sau. Ngược đúng chiều lúc tạo, giống dỡ nhà thì tháo mái trước khi đập móng.</p>
<p>Đồ thị cũng giải thích <code>-target</code> (chỉ làm một tài nguyên, đã gặp ở bài 2.4): Terraform kéo theo mọi thứ tài nguyên đó cần.</p>
<pre><code class="language-bash">terraform plan -target=terraform_data.app</code></pre>
<div class="out">…
Plan: 3 to add, 0 to change, 0 to destroy.

Warning: Resource targeting is in effect
…</div>
<p>Bạn chọn một mà plan ra ba. <code>dns</code> bị bỏ vì <code>app</code> không cần nó. Cảnh báo cuối cùng là lời nhắc: <code>-target</code> dành cho lúc cứu hộ, không phải thói quen hằng ngày.</p>

<h3>Chạy thử 2: gõ cứng giá trị là cắt mất cạnh</h3>
<p>Bây giờ giả sử một người "cho nhanh" thay <code>&#36;{terraform_data.server.output}</code> trong khối <code>dns</code> bằng chữ <code>vps-1</code>. Giá trị y hệt. Chạy lại <code>terraform graph</code>:</p>
<div class="out"># terraform graph, edges only (provider lines, [root] and (expand) removed)
"output.url" -&gt; "terraform_data.dns"
"root" -&gt; "output.url"
"terraform_data.app" -&gt; "terraform_data.bucket"
"terraform_data.app" -&gt; "terraform_data.server"
"terraform_data.dns" -&gt; "var.domain"</div>
<p>Cạnh <code>"terraform_data.dns" -&gt; "terraform_data.server"</code> đã biến mất. Apply từ state rỗng:</p>
<div class="out">…
terraform_data.server: Creating...
terraform_data.dns: Creating...
terraform_data.bucket: Creating...
terraform_data.server: Creation complete after 0s [id=99a58c32-4c6a-3290-6916-5befb9ab0b23]
terraform_data.bucket: Creation complete after 0s [id=2ce015cd-553d-d4d4-a344-59de9a9f7821]
terraform_data.dns: Creation complete after 0s [id=191dfd19-856a-474f-c1f0-62e399a4e08b]
terraform_data.app: Creating...
terraform_data.app: Creation complete after 0s [id=09dc4c1f-b27a-3b40-7cb8-f3983f4ade79]

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
…</div>
<p><code>dns</code> bắt đầu cùng lúc với <code>server</code>, không chờ nó xong. Với hạ tầng thật, đó có thể là tên miền trỏ tới một máy chưa tồn tại. Xem xong, trả lại tham chiếu như cũ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép giá trị thay vì tham chiếu.</strong> Plan vẫn xanh, giá trị vẫn đúng, nhưng Terraform không còn biết hai thứ liên quan. Thứ tự tạo thành may rủi, và khi server đổi thì bản ghi không đổi theo. Cách tránh: hễ giá trị đến từ một tài nguyên bạn đang quản thì tham chiếu nó (<code>loại.tên.thuộc_tính</code>). Khi review, thấy ID hay tên tài nguyên được gõ tay hãy hỏi "cái này lấy từ đâu?".</p></div>

<h3>Khi nào mới cần depends_on</h3>
<p><strong>Hidden dependency</strong> (phụ thuộc ẩn) là khi B chỉ chạy đúng nếu A đã xong, nhưng B không dùng giá trị nào của A. Terraform không đoán được. Thí nghiệm dùng <strong>provisioner</strong> <code>local-exec</code>: một lệnh chạy trên máy đang apply khi tài nguyên được tạo. Tài liệu coi provisioner là giải pháp cuối cùng; ở đây ta mượn nó để tạo ra "việc mất thời gian". Tạo <code>iac-lab/an/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p ../an        # tạo thư mục trước, rồi tạo tệp trong đó</code></pre>
<pre><code class="language-text"># Lệnh này ghi tệp cấu hình mà app cần.
resource "terraform_data" "write_config" {
  provisioner "local-exec" {
    command = "sleep 2 &amp;&amp; echo 'PORT=3000' &gt; app.env"
  }
}

# App đọc tệp đó. Không chỗ nào ở đây nhắc tới write_config.
resource "terraform_data" "start_app" {
  provisioner "local-exec" {
    command = "cat app.env"
  }
}</code></pre>
<pre><code class="language-bash">cd ../an &amp;&amp; terraform init &amp;&amp; terraform apply</code></pre>
<div class="out">…
terraform_data.start_app: Creating...
terraform_data.write_config: Provisioning with 'local-exec'...
terraform_data.start_app: Provisioning with 'local-exec'...
terraform_data.start_app (local-exec): Executing: ["/bin/sh" "-c" "cat app.env"]
terraform_data.write_config (local-exec): Executing: ["/bin/sh" "-c" "sleep 2 &amp;&amp; echo 'PORT=3000' &gt; app.env"]
terraform_data.start_app (local-exec): cat: app.env: No such file or directory
terraform_data.write_config: Creation complete after 2s [id=87b00eaa-1375-b880-df4e-4a6ea409393a]

Error: local-exec provisioner error

  with terraform_data.start_app,
  on main.tf line 10, in resource "terraform_data" "start_app":
  10:   provisioner "local-exec" {

Error running command 'cat app.env': exit status 1. Output: cat: app.env: No
such file or directory
[exit 1]</div>
<p>Hai khối khởi động cùng lúc. <code>start_app</code> đọc tệp khi lệnh kia còn đang <code>sleep 2</code>. Giờ mới tới đoạn nguy hiểm: chạy <code>terraform apply</code> thêm một lần, không sửa gì.</p>
<div class="out">…
  # terraform_data.start_app is tainted, so must be replaced
-/+ resource "terraform_data" "start_app" {
      ~ id = "e925fe06-66c1-fe22-5302-d73c6b24e8c5" -&gt; (known after apply)
    }

Plan: 1 to add, 0 to change, 1 to destroy.
terraform_data.start_app: Destroying... [id=e925fe06-66c1-fe22-5302-d73c6b24e8c5]
terraform_data.start_app: Destruction complete after 0s
terraform_data.start_app: Creating...
terraform_data.start_app: Provisioning with 'local-exec'...
terraform_data.start_app (local-exec): Executing: ["/bin/sh" "-c" "cat app.env"]
terraform_data.start_app (local-exec): PORT=3000
terraform_data.start_app: Creation complete after 0s [id=1993042a-4475-1054-5bd4-ed2557afe5c6]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
…</div>
<p>Xanh! Tài nguyên lỗi bị đánh dấu <em>tainted</em> (hỏng, phải làm lại), lần hai chỉ làm lại nó, và lúc này tệp đã có sẵn. Lỗi không được sửa, nó chỉ trốn đi. Máy mới tinh, hoặc ngày dựng lại sau thảm hoạ, sẽ gặp lại đúng lỗi đó.</p>
<p>Sửa bằng cách ghi nhu cầu ra. <code>depends_on</code> nhận một danh sách tham chiếu tới resource hoặc module (gói cấu hình dùng lại) trong cùng chỗ, không nhận biểu thức tuỳ ý:</p>
<pre><code class="language-text"># Lệnh này ghi tệp cấu hình mà app cần.
resource "terraform_data" "write_config" {
  provisioner "local-exec" {
    command = "sleep 2 &amp;&amp; echo 'PORT=3000' &gt; app.env"
  }
}

# App đọc tệp đó. Nhu cầu ẩn giờ đã được ghi ra.
resource "terraform_data" "start_app" {
  depends_on = [terraform_data.write_config]

  provisioner "local-exec" {
    command = "cat app.env"
  }
}</code></pre>
<pre><code class="language-bash">terraform destroy
rm app.env                # giả làm máy mới
# sửa main.tf như trên, rồi:
terraform apply</code></pre>
<div class="out">…
terraform_data.write_config: Creating...
terraform_data.write_config: Provisioning with 'local-exec'...
terraform_data.write_config (local-exec): Executing: ["/bin/sh" "-c" "sleep 2 &amp;&amp; echo 'PORT=3000' &gt; app.env"]
terraform_data.write_config: Creation complete after 2s [id=eb628471-a41a-2083-7c8b-8e30c966d5eb]
terraform_data.start_app: Creating...
terraform_data.start_app: Provisioning with 'local-exec'...
terraform_data.start_app (local-exec): Executing: ["/bin/sh" "-c" "cat app.env"]
terraform_data.start_app (local-exec): PORT=3000
terraform_data.start_app: Creation complete after 0s [id=ce6cc3f6-5e81-cb05-9c3f-b70661cc07e7]

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
…</div>
<p>Lần này <code>start_app</code> chỉ bắt đầu sau khi <code>write_config</code> báo xong. Ngoài đời, kiểu phụ thuộc ẩn hay gặp là quyền: ví dụ trên AWS, máy ảo tham chiếu tới <em>role</em> (vai trò) nhưng chương trình trong máy còn cần <em>chính sách quyền</em> gắn vào role đó, thứ mà máy không nhắc tên. Ở VPS: "DNS chỉ nên trỏ vào sau khi máy cài xong web".</p>
<table>
<thead><tr><th>Cách viết</th><th>Nói điều gì</th><th>Khi A thay đổi thì B</th></tr></thead>
<tbody>
<tr><td>Tham chiếu <code>A.output</code></td><td>B cần giá trị của A</td><td>Đổi theo nếu giá trị đó đổi</td></tr>
<tr><td><code>depends_on = [A]</code></td><td>B chỉ cần xếp sau A</td><td>Không tự làm lại</td></tr>
<tr><td><code>replace_triggered_by = [A]</code></td><td>A có thay đổi thì B phải làm mới</td><td>Bị thay mới, dù A chỉ được sửa tại chỗ (<code>~</code>) hay bị thay mới (<code>-/+</code>)</td></tr>
</tbody>
</table>

<h3>Thay mới lan theo cạnh nào</h3>
<p><code>replace_triggered_by</code> nằm trong khối <code>lifecycle</code> (quy tắc vòng đời, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a> học các quy tắc còn lại). Nó chỉ nhận địa chỉ tài nguyên (cả tài nguyên hoặc một thuộc tính của nó), không nhận biến.</p>
<p><strong>Tham chiếu rộng hay hẹp cho kết quả khác nhau.</strong> Viết <code>[terraform_data.server]</code> thì chỉ cần <code>server</code> có thay đổi trong plan, <em>sửa tại chỗ hoặc thay mới</em>, là tài nguyên khai báo dòng đó bị thay. Muốn hẹp hơn, tham chiếu một thuộc tính, ví dụ <code>[terraform_data.server.id]</code>: chỉ khi <code>id</code> đổi mới kích hoạt. Thử trên 1.5.7 với một <code>server</code> chỉ đổi <code>input</code> (sửa tại chỗ, <code>id</code> giữ nguyên):</p>
<table>
<thead><tr><th>replace_triggered_by</th><th>server</th><th>Tài nguyên phụ thuộc</th><th>Dòng Plan</th></tr></thead>
<tbody>
<tr><td><code>[terraform_data.server]</code></td><td>sửa tại chỗ</td><td>bị thay mới</td><td><code>1 to add, 1 to change, 1 to destroy</code></td></tr>
<tr><td><code>[terraform_data.server.id]</code></td><td>sửa tại chỗ</td><td>giữ nguyên</td><td><code>0 to add, 1 to change, 0 to destroy</code></td></tr>
</tbody>
</table>
<p>Đặt ba kiểu cạnh cạnh nhau trong <code>iac-lab/thay/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p ../thay        # tạo thư mục trước, rồi tạo tệp trong đó</code></pre>
<pre><code class="language-text">variable "image" {
  type    = string
  default = "ubuntu-24.04"
}

resource "terraform_data" "server" {
  input            = var.image
  triggers_replace = var.image
}

# Tham chiếu id, nên server mới làm giá trị này đổi.
resource "terraform_data" "dns" {
  input = "points to &#36;{terraform_data.server.id}"
}

# Không cần lấy giá trị nào, nhưng server mới là phải làm lại.
resource "terraform_data" "bootstrap" {
  input = "install docker"

  lifecycle {
    replace_triggered_by = [terraform_data.server]
  }
}

# Chỉ xếp sau server. Thay server không đụng tới nó.
resource "terraform_data" "monitor" {
  input = "ping every minute"

  depends_on = [terraform_data.server]
}</code></pre>
<pre><code class="language-bash">cd ../thay &amp;&amp; terraform init &amp;&amp; terraform apply
terraform plan -var image=ubuntu-26.04</code></pre>
<div class="out">…
  # terraform_data.bootstrap will be replaced due to changes in replace_triggered_by
-/+ resource "terraform_data" "bootstrap" {
      ~ id     = "1662e18b-bf7f-405b-9604-fde8c5cab47c" -&gt; (known after apply)
      ~ output = "install docker" -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }

  # terraform_data.dns will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "e74a3296-6348-780f-470f-b91a59b115f6"
      ~ input  = "points to d8c2b294-08ac-4a2a-f55a-882a9b500c3b" -&gt; (known after apply)
      ~ output = "points to d8c2b294-08ac-4a2a-f55a-882a9b500c3b" -&gt; (known after apply)
    }

  # terraform_data.server must be replaced
-/+ resource "terraform_data" "server" {
      ~ id               = "d8c2b294-08ac-4a2a-f55a-882a9b500c3b" -&gt; (known after apply)
      ~ input            = "ubuntu-24.04" -&gt; "ubuntu-26.04"
      ~ output           = "ubuntu-24.04" -&gt; (known after apply)
      ~ triggers_replace = "ubuntu-24.04" -&gt; "ubuntu-26.04"
    }

Plan: 2 to add, 1 to change, 2 to destroy.
…</div>
<p>Đổi image (bản cài hệ điều hành) làm <code>server</code> bị thay. <code>dns</code> được sửa tại chỗ (<code>~</code>) vì nó chèn <code>id</code> mới. <code>bootstrap</code> bị thay vì <code>replace_triggered_by</code>. <code>monitor</code> chỉ có <code>depends_on</code> nên <em>không xuất hiện</em> trong plan. Giờ apply đúng thay đổi đó (phải kèm <code>-var</code>, gõ <code>terraform apply</code> trơn sẽ ra "No changes") để xem thứ tự:</p>
<pre><code class="language-bash">terraform apply -var image=ubuntu-26.04    # đọc plan, gõ yes</code></pre>
<div class="out">…
terraform_data.bootstrap: Destroying... [id=1662e18b-bf7f-405b-9604-fde8c5cab47c]
terraform_data.bootstrap: Destruction complete after 0s
terraform_data.server: Destroying... [id=d8c2b294-08ac-4a2a-f55a-882a9b500c3b]
terraform_data.server: Destruction complete after 0s
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=93816f4d-d271-2a3a-2c4e-e3afd8f1aae6]
terraform_data.bootstrap: Creating...
terraform_data.dns: Modifying... [id=e74a3296-6348-780f-470f-b91a59b115f6]
terraform_data.bootstrap: Creation complete after 0s [id=91979d58-d60a-6acd-bbfa-b0b5c8853088]
terraform_data.dns: Modifications complete after 0s [id=e74a3296-6348-780f-470f-b91a59b115f6]

Apply complete! Resources: 2 added, 1 changed, 2 destroyed.
…</div>
<p>Xoá thì bên phụ thuộc đi trước (<code>bootstrap</code> rồi <code>server</code>), tạo thì ngược lại. Giữa lúc server cũ bị xoá và <code>dns</code> được sửa, bản ghi vẫn trỏ vào chỗ không còn nữa. Cách thu hẹp khoảng đó là <code>create_before_destroy</code> ở bài 3.4.</p>

<h3>Cái giá của depends_on: plan "bảo thủ"</h3>
<p>Tài liệu Terraform khuyên chỉ dùng <code>depends_on</code> như phương án cuối cùng, vì nó có thể khiến plan thay nhiều thứ hơn cần thiết. Lý do: tham chiếu nói rõ "tôi cần <em>giá trị này</em>". Còn <code>depends_on</code> chỉ nói "tôi cần <em>cái đó</em>", nên khi cái đó sắp đổi, Terraform không biết điều gì phía sau còn đúng. Nặng nhất là đặt lên cả module.</p>
<p>Dựng <code>iac-lab/bao-thu</code> gồm ba tệp, nằm ở ba chỗ. Tạo sẵn các thư mục:</p>
<pre><code class="language-bash">mkdir -p ../bao-thu/shared ../bao-thu/modules/dns</code></pre>
<p>Đầu tiên <code>shared/main.tf</code> (tức <code>iac-lab/bao-thu/shared/main.tf</code>):</p>
<pre><code class="language-text"># Coi như state này của đội khác: nó công bố tên zone.
output "zone" {
  value = "labflow.example"
}</code></pre>
<p>Tiếp theo <code>main.tf</code>:</p>
<pre><code class="language-text">variable "size" {
  type    = string
  default = "small"
}

resource "terraform_data" "server" {
  input = var.size
}

module "dns" {
  source = "./modules/dns"

  depends_on = [terraform_data.server]
}</code></pre>
<p>Và <code>modules/dns/main.tf</code>. <code>data</code> (data source, nguồn dữ liệu) là khối chỉ đọc, không tạo gì; <code>terraform_remote_state</code> đọc output từ state khác:</p>
<pre><code class="language-text">data "terraform_remote_state" "shared" {
  backend = "local"

  config = {
    path = "&#36;{path.root}/shared/terraform.tfstate"
  }
}

# Zone mới thì bản ghi mới (không sửa tại chỗ được).
resource "terraform_data" "record" {
  input            = "api.&#36;{data.terraform_remote_state.shared.outputs.zone}"
  triggers_replace = data.terraform_remote_state.shared.outputs.zone
}</code></pre>
<pre><code class="language-bash">cd ../bao-thu/shared &amp;&amp; terraform init &amp;&amp; terraform apply
cd .. &amp;&amp; terraform init &amp;&amp; terraform apply
terraform plan -var size=large          # chỉ đổi cỡ server</code></pre>
<div class="out">…
  # terraform_data.server will be updated in-place
  ~ resource "terraform_data" "server" {
        id     = "c4cb1198-0043-93fa-70ad-2070c462be71"
      ~ input  = "small" -&gt; "large"
      ~ output = "small" -&gt; (known after apply)
    }

  # module.dns.data.terraform_remote_state.shared will be read during apply
  # (depends on a resource or a module with changes pending)
 &lt;= data "terraform_remote_state" "shared" {
      + backend = "local"
      + config  = {
          + path = "./shared/terraform.tfstate"
        }
      + outputs = (known after apply)
    }

  # module.dns.terraform_data.record must be replaced
-/+ resource "terraform_data" "record" {
      ~ id               = "b14a5f26-597d-eac5-b004-6d1bc01d45e5" -&gt; (known after apply)
      ~ input            = "api.labflow.example" -&gt; (known after apply)
      ~ output           = "api.labflow.example" -&gt; (known after apply)
      ~ triggers_replace = "labflow.example" -&gt; (known after apply) # forces replacement
    }

Plan: 1 to add, 1 to change, 1 to destroy.
…</div>
<p>Bạn chỉ đổi cỡ server. Thế mà plan muốn <strong>xoá và tạo lại bản ghi DNS</strong>. Chuỗi suy luận:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">server sắp đổi</span><span class="lz-d">input: small thành large.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Cả module phụ thuộc server</span><span class="lz-d">Nên data source bên trong bị hoãn đọc tới lúc apply.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">zone thành "chưa biết"</span><span class="lz-d">outputs = (known after apply).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Trường không sửa tại chỗ được</span><span class="lz-d">Chưa biết nó có đổi không, Terraform lên kế hoạch thay mới.</span></div>
</div>
<p>Apply thật (<code>terraform apply -var size=large</code>) thì sao, khi tên zone rốt cuộc vẫn y nguyên?</p>
<div class="out">…
module.dns.terraform_data.record: Destroying... [id=b14a5f26-597d-eac5-b004-6d1bc01d45e5]
module.dns.terraform_data.record: Destruction complete after 0s
terraform_data.server: Modifying... [id=c4cb1198-0043-93fa-70ad-2070c462be71]
terraform_data.server: Modifications complete after 0s [id=c4cb1198-0043-93fa-70ad-2070c462be71]
module.dns.data.terraform_remote_state.shared: Reading...
module.dns.data.terraform_remote_state.shared: Read complete after 0s
module.dns.terraform_data.record: Creating...
module.dns.terraform_data.record: Creation complete after 0s [id=106cbde7-3165-c1e8-621f-52c3eaa68c6a]

Apply complete! Resources: 1 added, 1 changed, 1 destroyed.
…</div>
<p>Bản ghi <strong>bị xoá thật rồi tạo lại</strong>, nó nhận ID mới. Nó còn bị xoá trước cả khi server sửa xong. Giờ xoá dòng <code>depends_on</code> trong <code>main.tf</code>, đưa server về <code>small</code> rồi plan lại cùng thay đổi:</p>
<pre><code class="language-bash"># sau khi đã xoá dòng depends_on
terraform apply                         # không có -var: về lại small
terraform plan -var size=large</code></pre>
<div class="out">…
  # terraform_data.server will be updated in-place
  ~ resource "terraform_data" "server" {
        id     = "c4cb1198-0043-93fa-70ad-2070c462be71"
      ~ input  = "small" -&gt; "large"
      ~ output = "small" -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p>Data source được đọc ngay lúc plan, và chỉ còn đúng một dòng <code>~</code> cho server. Cùng một thay đổi, hơn kém nhau một lần mất bản ghi.</p>
<div class="callout danger"><p><strong>Đừng rải depends_on "cho chắc".</strong> Nếu thật sự cần, đặt nó ở resource cụ thể cần nó (không phải cả module), và viết một dòng comment nói <em>vì sao</em>. Người nhận mã sau bạn không thể đoán được nhu cầu ẩn.</p></div>

<h3>Vòng phụ thuộc (cycle)</h3>
<p>Muốn vay tiền phải có việc làm, muốn đi làm phải vay tiền mua xe: không bắt đầu được từ đâu. Trong Terraform, đó là A tham chiếu B và B tham chiếu A. Tạo <code>iac-lab/vong/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p ../vong        # tạo thư mục trước, rồi tạo tệp trong đó</code></pre>
<pre><code class="language-text"># Tường lửa cần địa chỉ của server...
resource "terraform_data" "firewall" {
  input = "allow ssh to &#36;{terraform_data.server.output}"
}

# ...còn server lại cần id của tường lửa.
resource "terraform_data" "server" {
  input = "vps-1 behind &#36;{terraform_data.firewall.id}"
}</code></pre>
<pre><code class="language-bash">cd ../vong &amp;&amp; terraform init &amp;&amp; terraform validate</code></pre>
<div class="out">$ terraform validate

Error: Cycle: terraform_data.server, terraform_data.firewall
[exit 1]</div>
<p><code>validate</code> bắt được ngay, chưa cần plan, chưa đụng gì. Thông báo liệt kê các nút nằm trong vòng. Lệnh <code>terraform graph</code> có cờ <code>-draw-cycles</code> để tô màu vòng, nhưng trên 1.5.7, với ví dụ này, nó chỉ in lại lỗi:</p>
<div class="out">$ terraform graph -draw-cycles
╷
│ Error: Cycle: terraform_data.server (expand), terraform_data.firewall (expand)
│ 
│ 
╵
[exit 1]</div>
<p>Vậy cách đọc lỗi thực tế: mở từng tài nguyên có tên trong thông báo, tìm chỗ nó nhắc tới tài nguyên kế tiếp (kể cả qua <code>locals</code> hay <code>depends_on</code>), vẽ ra giấy. Rồi hỏi: <strong>cạnh nào không cần thiết lúc tạo?</strong> Ở đây tường lửa không cần địa chỉ server để <em>tồn tại</em>, chỉ <em>một luật</em> của nó cần. Tách luật đó thành tài nguyên riêng. Tạo <code>iac-lab/vong-sua/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p ../vong-sua        # tạo thư mục trước, rồi tạo tệp trong đó</code></pre>
<pre><code class="language-text"># Bước 1: tường lửa đứng một mình.
resource "terraform_data" "firewall" {
  input = "web-firewall"
}

# Bước 2: server chỉ cần tường lửa.
resource "terraform_data" "server" {
  input = "vps-1 behind &#36;{terraform_data.firewall.id}"
}

# Bước 3: luật cần server nằm ở tài nguyên riêng.
resource "terraform_data" "ssh_rule" {
  input = "allow ssh to &#36;{terraform_data.server.output}"

  triggers_replace = [terraform_data.firewall.id, terraform_data.server.id]
}</code></pre>
<pre><code class="language-bash">cd ../vong-sua &amp;&amp; terraform init &amp;&amp; terraform apply</code></pre>
<div class="out">…
terraform_data.firewall: Creating...
terraform_data.firewall: Creation complete after 0s [id=2e71f7b2-ed15-c798-8bb9-1e56aeb20599]
terraform_data.server: Creating...
terraform_data.server: Creation complete after 0s [id=d359fb0e-6a67-6c10-8667-98baa91f37a7]
terraform_data.ssh_rule: Creating...
terraform_data.ssh_rule: Creation complete after 0s [id=e1e57a53-78a9-ea05-688a-44a3d69eb381]

Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
…</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Vòng</span><span class="lz-v">firewall cần server, server cần firewall: không có điểm bắt đầu.</span></div>
<div class="lz-layer"><span class="lz-k">Tạo trước</span><span class="lz-v">firewall rỗng, không cần ai.</span></div>
<div class="lz-layer"><span class="lz-k">Tạo giữa</span><span class="lz-v">server, tham chiếu id của firewall.</span></div>
<div class="lz-layer"><span class="lz-k">Tạo sau</span><span class="lz-v">ssh_rule, nối hai bên, không ai cần ngược lại nó.</span></div>
</div>
<p>Mẫu này gặp thật: hai <em>security group</em> (nhóm luật tường lửa của AWS) cho phép lẫn nhau thì viết luật thành resource riêng thay vì nhét trong khối nhóm. Hai cách khác: thay một tham chiếu bằng giá trị bạn biết trước và tự đặt (một biến hay local dùng chung cho cả hai), hoặc gộp hai thứ nếu thật ra chúng là một. Thêm <code>depends_on</code> không bao giờ phá được vòng, vì nó chỉ thêm cạnh.</p>

<h3>Song song hoá và đường găng</h3>
<p>Khi đi trên đồ thị, Terraform xử lý nhiều nút cùng lúc, mặc định tối đa <strong>10</strong>. Cờ <code>-parallelism=n</code> đổi giới hạn đó. Đo thử với bốn việc độc lập, mỗi việc ngủ 3 giây. Tạo <code>iac-lab/song-song/main.tf</code>:</p>
<pre><code class="language-bash">mkdir -p ../song-song        # tạo thư mục trước, rồi tạo tệp trong đó</code></pre>
<pre><code class="language-text">variable "seconds" {
  type    = number
  default = 3
}

resource "terraform_data" "job" {
  count = 4

  provisioner "local-exec" {
    command = "sleep &#36;{var.seconds}"
  }
}</code></pre>
<pre><code class="language-bash">cd ../song-song &amp;&amp; terraform init
time terraform apply -auto-approve -parallelism=1    # chỉ dùng -auto-approve trong lab
terraform destroy -auto-approve
time terraform apply -auto-approve -parallelism=2
terraform destroy -auto-approve
time terraform apply -auto-approve -parallelism=10</code></pre>
<div class="out">4 independent jobs, each "sleep 3" - one run on the authoring machine (macOS arm64)
-parallelism=1   exit 0  12.2 s
-parallelism=2   exit 0  6.1 s
-parallelism=10  exit 0  3.1 s</div>
<p>Đây là một lần chạy trên máy soạn (macOS arm64), đo bằng đồng hồ của script Node quanh lệnh apply; máy bạn sẽ khác. Xấp xỉ 4 × 3, 2 × 3 và 1 × 3 giây, cộng chút thời gian khởi động.</p>
<p>Nhưng đồ thị thật có thứ tự bắt buộc. <strong>Critical path</strong> (đường găng) là chuỗi phụ thuộc tốn thời gian nhất; không đủ thợ nào làm nó ngắn lại. Mô phỏng sau đi trên một đồ thị LabFlow giả định (đặt phòng lab, đồ án mẫu của khoá). Lưu thành <code>mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// Đi trên đồ thị phụ thuộc đúng như tài liệu Terraform mô tả:
// một nút bắt đầu khi mọi thứ nó cần đã xong, cùng lúc tối đa N nút.
// https://developer.hashicorp.com/terraform/internals/graph
// Thời lượng (giây) là giả định đặt ra cho bài, không phải số đo.
const graph = {
  vps: { secs: 60, needs: [] },
  bucket: { secs: 5, needs: [] },
  firewall: { secs: 10, needs: ['vps'] },
  dns: { secs: 5, needs: ['vps'] },
  cors: { secs: 3, needs: ['bucket'] },
  bootstrap: { secs: 120, needs: ['firewall'] },
};

function walk(limit) {
  const done = new Set();
  const running = [];
  const log = [];
  let now = 0;
  while (done.size &lt; Object.keys(graph).length) {
    for (const [name, node] of Object.entries(graph)) {
      const started = done.has(name) || running.some((r) =&gt; r.name === name);
      if (!started &amp;&amp; running.length &lt; limit &amp;&amp; node.needs.every((n) =&gt; done.has(n))) {
        running.push({ name, end: now + node.secs });
        log.push(&#96;&#36;{name}@&#36;{now}&#96;);
      }
    }
    running.sort((a, b) =&gt; a.end - b.end);
    const first = running.shift();
    now = first.end;
    done.add(first.name);
  }
  return { total: now, log };
}

console.log('MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/internals/graph');
for (const limit of [1, 2, 10]) {
  const { total, log } = walk(limit);
  console.log(&#96;parallelism=&#36;{String(limit).padEnd(2)} total=&#36;{total}s  starts: &#36;{log.join(' ')}&#96;);
}
const longest = (name) =&gt; {
  const paths = graph[name].needs.map(longest);
  const best = paths.sort((a, b) =&gt; b.secs - a.secs)[0] ?? { secs: 0, path: [] };
  return { secs: best.secs + graph[name].secs, path: [...best.path, name] };
};
const critical = Object.keys(graph).map(longest).sort((a, b) =&gt; b.secs - a.secs)[0];
console.log(&#96;critical path: &#36;{critical.path.join(' -&gt; ')} = &#36;{critical.secs}s&#96;);</code></pre>
<pre><code class="language-bash">node mo-phong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/internals/graph
parallelism=1  total=203s  starts: vps@0 bucket@60 firewall@65 dns@75 cors@80 bootstrap@83
parallelism=2  total=190s  starts: vps@0 bucket@0 cors@5 firewall@60 dns@60 bootstrap@70
parallelism=10 total=190s  starts: vps@0 bucket@0 cors@5 firewall@60 dns@60 bootstrap@70
critical path: vps -&gt; firewall -&gt; bootstrap = 190s</div>
<p>Mô phỏng giữ đúng một quy tắc: nút chạy khi mọi thứ nó cần đã xong, tối đa N nút. Nó bỏ qua provider, lỗi, thử lại và thời gian gọi API. Kết luận đọc được: từ 1 lên 2 thì nhanh hơn (203 còn 190 giây), từ 2 lên 10 không đổi gì, vì <code>vps → firewall → bootstrap</code> đã là 190 giây. Muốn nhanh hơn phải rút ngắn chính chuỗi đó (ví dụ dựng sẵn image, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-2-packer">bài 9.2</a> sẽ học).</p>
<p>Tăng <code>-parallelism</code> thật cao còn có thể đụng <strong>rate limit</strong> (giới hạn số lời gọi API trong một khoảng thời gian) của nhà cung cấp. Hạ xuống <code>1</code> giúp đọc log khi gỡ lỗi. Nếu cấu hình "chỉ chạy được với <code>-parallelism=1</code>", hãy nghi thiếu một cạnh, nhưng đọc lỗi để loại trừ rate limit hoặc xung đột do phía API không chịu được các thao tác đồng thời. <code>-parallelism=1</code> cũng không bảo đảm thứ tự: nó chỉ cho chạy từng việc một, việc nào đi trước giữa hai nút không nối nhau thì bạn không điều khiển được.</p>

<h3>Trên Cloudflare thật trông ra sao</h3>
<p>Cùng ý tưởng với provider Cloudflare (ghim 5.30.0 như bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">2.5</a>). Tệp <code>versions.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN</code></pre>
<p>Tệp <code>main.tf</code>:</p>
<pre><code class="language-text">variable "zone_name" {
  type = string
}

variable "server_ip" {
  type = string
}

data "cloudflare_zone" "lab" {
  filter = {
    name = var.zone_name
  }
}

# Cạnh 1: zone_id lấy từ data source.
resource "cloudflare_dns_record" "api" {
  zone_id = data.cloudflare_zone.lab.id
  name    = "api.&#36;{var.zone_name}"
  type    = "A"
  content = var.server_ip
  ttl     = 1
  proxied = true
}

resource "cloudflare_r2_bucket" "media" {
  account_id = data.cloudflare_zone.lab.account.id
  name       = "labflow-lab-media"
}

# Cạnh 2: bucket_name là tham chiếu, không gõ lại chuỗi.
resource "cloudflare_r2_bucket_cors" "media" {
  account_id  = data.cloudflare_zone.lab.account.id
  bucket_name = cloudflare_r2_bucket.media.name

  rules = [{
    allowed = {
      origins = ["https://app.&#36;{var.zone_name}"]
      methods = ["GET"]
    }
  }]
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider và không gọi Cloudflare) — trên máy bạn, cần thấy:</strong> sau <code>terraform init</code>, <code>terraform graph</code> có cạnh từ bản ghi và bucket tới data source zone, và từ CORS (luật cho trình duyệt gọi chéo nguồn) tới bucket. Bài chỉ kiểm <code>terraform fmt -check</code>. Dùng token phạm vi hẹp và zone thử, đọc plan trước khi apply, xong thì destroy. <strong>Đạt khi:</strong> plan ra đúng 3 tài nguyên sẽ tạo và không có gì bị sửa hay xoá.</p></div>

<h3>Sự cố thật và góc kẻ xấu</h3>
<p><strong>Amazon S3, vùng us-east-1, 28/02/2017.</strong> Theo bản tóm tắt chính thức của AWS, một đầu vào của lệnh bị gõ sai nên nhiều máy chủ bị gỡ hơn dự định. Trong đó có máy của hệ <em>index</em> (giữ thông tin vị trí đối tượng) và hệ <em>placement</em> (cấp chỗ lưu mới); placement cần index chạy đúng thì mới chạy được. Cả hai phải khởi động lại, lâu hơn dự kiến. Bảng trạng thái dịch vụ của AWS cũng không cập nhật được một thời gian vì trang quản trị của nó phụ thuộc chính S3. Đây không phải sự cố Terraform. Bài học cho chủ đề này: phụ thuộc không được vẽ ra thì chỉ lộ khi mọi thứ đã sập. Công cụ báo sự cố của bạn đừng phụ thuộc vào thứ nó cần báo.</p>
<p><strong>Góc kẻ xấu.</strong> <code>local-exec</code> chạy lệnh shell trên máy apply, thường là runner CI (máy chạy pipeline) đang giữ token cloud. Một pull request "thêm provisioner dọn dẹp" có thể gửi token đó đi nơi khác. Cách phòng: review mọi provisioner như review mã chạy bằng quyền quản trị; không apply mã từ nhánh chưa duyệt; token trong CI chỉ đủ quyền (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a> sẽ học).</p>

<h3>cuongthai.com: khi nào đáng, khi nào chưa</h3>
<p>Hiện thứ tự deploy của cuongthai.com nằm trong một script chạy tay với trình tự cố định, tức đồ thị phụ thuộc nằm trong đầu người viết script. Từng có bài học thật: ngày 03/07/2026 hai quy trình deploy tự chạy đua nhau làm feed trả lỗi 500 vì schema (cấu trúc bảng) cơ sở dữ liệu đi sau ảnh Docker mới.</p>
<ul>
<li>Đồ thị Terraform giúp thứ tự <em>bên trong một lần apply</em>, giữa những thứ Terraform quản.</li>
<li>Nó <em>không</em> ngăn hai người apply cùng lúc. Việc đó cần khoá state (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a> sẽ học).</li>
<li>Nó cũng không biết "phải migrate (đổi cấu trúc cơ sở dữ liệu) trước khi chạy ảnh mới" nếu việc đó nằm ngoài Terraform.</li>
<li>Một VPS với Compose và một script vẫn đủ cho khâu deploy ứng dụng. Terraform đáng dùng khi có nhiều tài nguyên cloud nối nhau (DNS, bucket, CORS, máy, tường lửa) và bạn muốn dựng lại được.</li>
</ul>
<p><code>depends_on</code> của Docker Compose trùng tên nhưng khác việc: nó sắp thứ tự khởi động container, học ở <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a>. <code>depends_on</code> của Terraform sắp thứ tự tạo, sửa, xoá tài nguyên, và chỉ chờ provider báo xong thao tác, không tự kiểm ứng dụng bên trong đã sẵn sàng chưa.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu ở một dự án outsourcing (làm thuê cho khách), bạn thường nhận Terraform người khác viết. Việc hay gặp:</p>
<ul>
<li>Trước khi sửa, chạy <code>terraform graph</code> hoặc tìm tên tài nguyên trong repo để biết ai đang tham chiếu nó. Đó là <strong>blast radius</strong> (phạm vi bị ảnh hưởng).</li>
<li>Trong review, đọc dòng <code>depends_on</code> mới và hỏi lý do. Đội hay yêu cầu comment đi kèm.</li>
<li>Plan đính vào pull request: thấy <code>(depends on a resource or a module with changes pending)</code> cạnh một lệnh thay mới thì dừng lại, xem có <code>depends_on</code> nào quá rộng.</li>
<li>Apply lỗi giữa chừng: không bấm chạy lại cho tới khi xanh rồi quên. Ghi lại lỗi, tìm cạnh còn thiếu.</li>
<li>Không dùng <code>-target</code> trong pipeline thường ngày.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Terraform biết tạo cái gì trước bằng cách nào?"</strong><br>Trả lời mẫu: dựng đồ thị từ các tham chiếu và depends_on; nút nào đủ điều kiện thì chạy, destroy đi ngược. Đào sâu: "Đổi thứ tự khối trong tệp có đổi gì không?" Không, vì thứ tự đến từ cạnh. Lỗi hay gặp: "chạy từ trên xuống như bash".</p>
<p><strong>2 (intern/fresher). "Khi nào dùng depends_on?"</strong><br>Trả lời mẫu: chỉ cho phụ thuộc ẩn, khi không có giá trị nào để tham chiếu. Đào sâu: "Vì sao không ghi hết cho chắc?" Plan bảo thủ hơn, có thể thay mới thừa, và dễ tạo vòng. Lỗi hay gặp: thêm depends_on dù đã tham chiếu.</p>
<p><strong>3 (1–2 năm). "Apply lần đầu lỗi, lần hai xanh. Bạn kết luận gì?"</strong><br>Trả lời mẫu: nghi thiếu phụ thuộc hoặc dịch vụ chưa kịp sẵn sàng; đọc log xem hai thứ nào chạy chồng, thêm cạnh đúng chỗ, rồi destroy và dựng lại từ số 0 trên môi trường thử để chứng minh. Đào sâu: "Vì sao lần hai xanh?" Phần đã tạo còn đó, chỉ phần lỗi chạy lại. Lỗi hay gặp: "do mạng, chạy lại là được".</p>
<p><strong>4 (3+ năm). "Apply mất 40 phút, bạn tối ưu thế nào?"</strong> (con số trong câu hỏi là giả định)<br>Trả lời mẫu: đo từ log xem tài nguyên nào lâu, tìm đường găng, bỏ cạnh thừa, tách state theo tầng, chuyển việc cài đặt vào image. Đào sâu: "Sao không tăng -parallelism?" Nó không rút được đường găng và có thể đụng rate limit. Lỗi hay gặp: chỉ biết tăng cờ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p>Đã chạy theo bài rồi thì dọn trước: <code>terraform destroy</code> trong <code>do-thi</code> và <code>an</code> (xoá cả <code>app.env</code>, bỏ dòng <code>depends_on</code>); trong <code>thay</code> chạy <code>terraform apply</code> không kèm <code>-var</code>; trong <code>bao-thu</code>, <strong>trả lại dòng <code>depends_on = [terraform_data.server]</code></strong> vào khối <code>module "dns"</code> của <code>main.tf</code> rồi mới <code>terraform apply</code> không kèm <code>-var</code>.</p><ol>
<li>Trong <code>iac-lab/do-thi</code>: apply, chạy <code>terraform graph</code>. Sửa khối <code>dns</code> thành gõ cứng <code>vps-1</code>, chạy graph lại, tìm cạnh đã mất. Trả lại như cũ.</li>
<li>Trong <code>iac-lab/an</code>: apply (lỗi), apply lần nữa (xanh) và tự viết một câu giải thích. Destroy, <code>rm app.env</code>, thêm <code>depends_on</code>, apply.</li>
<li>Trong <code>iac-lab/vong</code>: <code>terraform validate</code>. Tự sửa vòng trước khi mở <code>vong-sua</code>.</li>
<li>Trong <code>iac-lab/thay</code>: apply rồi <code>terraform plan -var image=ubuntu-26.04</code>. Đoán trước tài nguyên nào <em>không</em> xuất hiện.</li>
<li>Trong <code>iac-lab/bao-thu</code>: khi dòng <code>depends_on</code> <em>còn đó</em>, chạy <code>terraform plan -var size=large</code>. Sau đó xoá dòng ấy và chạy lại đúng lệnh plan đó.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 apply sau khi sửa ra <code>2 added</code> ngay lần đầu; bước 3 <code>validate</code> thành công; bước 4 thấy <code>Plan: 2 to add, 1 to change, 2 to destroy</code> và không có <code>monitor</code>; bước 5 thấy <code>1 to add, 1 to change, 1 to destroy</code> so với <code>0 to add, 1 to change, 0 to destroy</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">resource graph (đồ thị tài nguyên)</span><span class="v">Các nút và cạnh Terraform dùng để xếp thứ tự.</span></div>
<div class="kv"><span class="k">implicit dependency (phụ thuộc ngầm)</span><span class="v">Suy ra từ tham chiếu.</span></div>
<div class="kv"><span class="k">explicit dependency (phụ thuộc tường minh)</span><span class="v">Bạn ghi bằng depends_on.</span></div>
<div class="kv"><span class="k">hidden dependency (phụ thuộc ẩn)</span><span class="v">Cần nhau nhưng không có tham chiếu nào.</span></div>
<div class="kv"><span class="k">cycle (vòng phụ thuộc)</span><span class="v">A cần B và B cần A, trực tiếp hay qua nhiều nút.</span></div>
<div class="kv"><span class="k">parallelism (mức song song)</span><span class="v">Số thao tác tối đa chạy cùng lúc.</span></div>
<div class="kv"><span class="k">critical path (đường găng)</span><span class="v">Chuỗi phụ thuộc dài nhất tính theo thời gian.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thứ tự đến từ đồ thị, không từ thứ tự dòng hay tên tệp; <code>A -&gt; B</code> nghĩa là A cần B.</li>
<li>Ưu tiên tham chiếu; gõ cứng giá trị là cắt mất cạnh.</li>
<li><code>depends_on</code> chỉ cho phụ thuộc ẩn, kèm comment; đặt lên module có thể gây thay mới thừa.</li>
<li>Lần hai xanh không chứng minh cấu hình đúng; dựng từ số 0 mới chứng minh.</li>
<li>Gỡ vòng bằng cách bỏ hoặc tách một cạnh, không phải thêm cạnh.</li>
<li>Song song chỉ giúp việc độc lập; đường găng quyết định thời gian tối thiểu.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4 — Quy tắc lifecycle</a>.</p>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/depends_on" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — depends_on</span><span class="lc-sub">Khi nào dùng và vì sao nó là phương án cuối.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/graph" target="_blank" rel="noopener">
  <span class="lc-ico">🕸️</span>
  <span class="lc-body"><span class="lc-title">Terraform — lệnh graph</span><span class="lc-sub">Các cờ -type, -plan, -draw-cycles ở bản hiện hành.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/internals/graph" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Terraform — Resource Graph</span><span class="lc-sub">Đồ thị được dựng và đi qua như thế nào.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/data-sources" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Terraform — Data sources</span><span class="lc-sub">Khi nào việc đọc bị hoãn tới lúc apply.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Terraform — lifecycle</span><span class="lc-sub">replace_triggered_by và các quy tắc của bài sau.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">AWS — Summary of the Amazon S3 disruption (02/2017)</span><span class="lc-sub">Bản tóm tắt chính thức: phụ thuộc giữa các hệ con và cách phục hồi.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — lifecycle rules: prevent_destroy, create_before_destroy, ignore_changes|||3.4 — Quy tắc lifecycle: prevent_destroy, create_before_destroy, ignore_changes",
      slug: "iac-3-4-lifecycle",
      type: "LESSON",
      isFreePreview: true,
      description: "Chặn xoá nhầm dữ liệu, thay mới theo thứ tự an toàn, bỏ qua trường do hệ khác sửa — và tự tay thấy từng chỗ hở của ba quy tắc lifecycle.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · lifecycle rules</span>
<h2>Three lines in a lifecycle block change how Terraform destroys and updates, and each one has a gap</h2>
<p class="lead">How do you stop a careless pull request from deleting the database? How do you replace a server without users seeing errors? How do you stop Terraform "fixing" something another system changes on purpose? After this lesson you can use <code>prevent_destroy</code>, <code>create_before_destroy</code> and <code>ignore_changes</code>, you will have seen with your own hands what each one does <em>not</em> cover, and you will know when to leave them out.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform basics</a>: replacing a database or bucket loses data; <code>prevent_destroy</code> makes the plan fail, <code>create_before_destroy</code> lets two copies overlap for a while.</p></div>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">Lesson 2.4</a> taught you to read <code>-/+</code> and <code>+/-</code> and showed that deleting the whole block deletes the catch. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">Lesson 3.3</a> used <code>replace_triggered_by</code>. This lesson goes inside the other three rules.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a> and Terraform. No cloud account: we use <code>terraform_data</code> (a built-in resource that only stores values in state, standing in for servers, disks and DNS records). All output was produced with Terraform <strong>1.5.7</strong> (an old release) on the authoring machine; your IDs will differ. Parts that call shell commands (<code>mkdir</code>, <code>rmdir</code>) need macOS, Linux or WSL2 (Linux inside Windows).</p>

<h3>Three sticky notes on the furniture</h3>
<p>You hire people to rearrange your house and hand them a description of how it should end up. On a few items you add sticky notes. The filing cabinet: "<em>never throw away</em>". The bed: "<em>set up the new one before carrying out the old one</em>". The air conditioner: "<em>someone else sets the temperature, do not turn it back</em>". The <code>lifecycle</code> block is where those notes go: it sits inside a <code>resource</code> block and changes how Terraform treats that one resource.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">prevent_destroy (block deletion)</div><div class="lz-nsub">Any plan that would destroy this resource fails and stops.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">create_before_destroy (new first, old after)</div><div class="lz-nsub">When a replacement is needed, build the new object before removing the old one.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ignore_changes (do not react)</div><div class="lz-nsub">When planning an update, act as if the listed attributes did not differ.</div></div></div>
</div>
<p>None of the three <strong>creates any infrastructure</strong>. They only change how Terraform plans and in which order it works.</p>

<h3>prevent_destroy: a plan that would destroy stops</h3>
<p>Create the folder <code>~/iac-lab/lifecycle/chan</code> and save this file as <code>main.tf</code>:</p>
<pre><code class="language-text">variable "pg_major" {
  type    = string
  default = "16"
}

# Stands in for the PostgreSQL data disk: replacing it means losing data.
resource "terraform_data" "db" {
  input            = "pgdata"
  triggers_replace = var.pg_major

  lifecycle {
    prevent_destroy = true
  }
}

# Stands in for a DNS record: cheap to recreate, no guard.
resource "terraform_data" "dns" {
  input = "api.example.com"
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/lifecycle/chan
terraform init &amp;&amp; terraform apply -auto-approve
terraform plan -var pg_major=17      <span class="tok-comment"># ask to "upgrade PostgreSQL" by replacing the disk</span></code></pre>
<p><code>triggers_replace</code> means "if this value changes, replace the whole resource". Changing <code>16</code> to <code>17</code> asks to destroy the old disk:</p>
<div class="out">…
Planning failed. Terraform encountered an error while generating this plan.

Error: Instance cannot be destroyed

  on main.tf line 7:
   7: resource "terraform_data" "db" {

Resource terraform_data.db has lifecycle.prevent_destroy set, but the plan
calls for this resource to be destroyed. To avoid this error and continue
with the plan, either disable lifecycle.prevent_destroy or reduce the scope
of the plan using the -target flag.
[exit 1]</div>
<p>Now run <code>terraform destroy</code>. Guess first: <code>dns</code> has no catch, will it be removed?</p>
<pre><code class="language-bash">terraform destroy -auto-approve
terraform state list</code></pre>
<div class="out">…
Terraform planned the following actions, but then encountered a problem:

  # terraform_data.dns will be destroyed
  - resource "terraform_data" "dns" {
      - id     = "20c1e56b-7e23-3b7f-15f4-21b2cb80c70a" -&gt; null
      - input  = "api.example.com" -&gt; null
      - output = "api.example.com" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
…
Error: Instance cannot be destroyed

  on main.tf line 7:
   7: resource "terraform_data" "db" {

Resource terraform_data.db has lifecycle.prevent_destroy set, but the plan
calls for this resource to be destroyed. To avoid this error and continue
with the plan, either disable lifecycle.prevent_destroy or reduce the scope
of the plan using the -target flag.
[exit 1]</div>
<div class="out">$ terraform state list
terraform_data.db
terraform_data.dns
[exit 0]</div>
<p>The plan does say <code>dns will be destroyed</code>, yet <strong>nothing was destroyed</strong>: one error fails the whole run, and <code>state list</code> still shows both. In practice, a single resource with <code>prevent_destroy</code> is enough to stop <code>terraform destroy</code> for the whole folder. For a test environment you build and tear down every day, that is a nuisance.</p>

<h3>The catch lives in code, not in the ledger</h3>
<p>Does state (the ledger of which resources are yours) remember the catch? Count how often <code>prevent_destroy</code> appears in it:</p>
<div class="out">$ grep -c prevent_destroy terraform.tfstate
0</div>
<p>Zero. Terraform reads the catch from <strong>the code present when it plans</strong>. Lose the line and the catch is gone; nothing else remembers it. Lesson 2.4 showed deleting the whole <code>resource</code> block. Real projects have a quieter route: the resource sits inside a <strong>module</strong> (a packaged, reusable group of configuration, covered in chapter 5).</p>
<p>Create <code>~/iac-lab/lifecycle/module</code> with two files. The file <code>modules/data/main.tf</code>:</p>
<pre><code class="language-text">resource "terraform_data" "db" {
  input = "pgdata"

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>And the outer <code>main.tf</code>, which calls that module:</p>
<pre><code class="language-text">module "data" {
  source = "./modules/data"
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/lifecycle/module
terraform init &amp;&amp; terraform apply -auto-approve
terraform plan -destroy                       <span class="tok-comment"># blocked</span>
echo '# module "data" was removed' &gt; main.tf   <span class="tok-comment"># remove the module call</span>
terraform plan</code></pre>
<div class="out">…
Error: Instance cannot be destroyed

  on modules/data/main.tf line 1:
   1: resource "terraform_data" "db" {

Resource module.data.terraform_data.db has lifecycle.prevent_destroy set, but
the plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
…</div>
<div class="out">…
Terraform will perform the following actions:

  # module.data.terraform_data.db will be destroyed
  # (because terraform_data.db is not in configuration)
  - resource "terraform_data" "db" {
      - id     = "088ac01d-7d00-486d-4265-1e0e0794bcf6" -&gt; null
      - input  = "pgdata" -&gt; null
      - output = "pgdata" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
…</div>
<p>The file <code>modules/data/main.tf</code> is untouched and still says <code>prevent_destroy = true</code>. But nobody calls the module any more, so for Terraform the resource is "not in configuration" and it proposes to destroy it, <strong>with exit code 0 and no red warning at all</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the platform team's module has prevent_destroy, so I am safe".</strong> Deleting the <code>module</code> block, or removing a module call by mistake while tidying up, walks around the catch. A catch inside a module blocks replacement, not the removal of the whole module. (If the module uses <code>for_each</code> and only <em>one</em> key disappears while the <code>module</code> block stays, a test on 1.5.7 was still blocked.) Defence: read the <code>Plan: … to destroy</code> line and every <code>not in configuration</code> line; let a machine reject plans that destroy data (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">lesson 10.4</a>).</p></div>

<h3>You cannot switch the catch with a variable</h3>
<p>The natural reflex: "deletable in dev, blocked in prod", so write <code>prevent_destroy = var.protect</code>. Save this file in an empty folder and run <code>terraform init</code>:</p>
<pre><code class="language-text">variable "protect" {
  type    = bool
  default = true
}

resource "terraform_data" "db" {
  input = "pgdata"

  lifecycle {
    prevent_destroy = var.protect
  }
}</code></pre>
<div class="out">…
Error: Variables not allowed

  on main.tf line 10, in resource "terraform_data" "db":
  10:     prevent_destroy = var.protect

Variables may not be used here.
…</div>
<p>The Terraform documentation explains: <code>lifecycle</code> settings are processed too early for expressions to be evaluated, so <strong>only literal values</strong> are accepted. Teams that need different catches per environment usually keep production data resources in their own configuration.</p>
<p><strong>What if you really do want to delete it?</strong> Do not edit state and do not dodge with <code>-target</code>. Leave a trail:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Back up and test the restore</span><span class="lz-d">Have a copy of the data that you have actually opened.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">PR that only lifts the catch</span><span class="lz-d">Change <code>prevent_destroy</code>, state the reason, get a second person.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">PR that removes the resource</span><span class="lz-d">The attached plan destroys exactly what you meant.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Approved apply</span><span class="lz-d">Check the application afterwards.</span></div>
</div>
<p>If you only want Terraform to <em>stop managing</em> something while keeping the real object, that is <code>state rm</code> or the <code>removed</code> block (needs Terraform 1.7 or later; the authoring machine has 1.5.7), covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">lesson 4.4</a>.</p>

<h3>create_before_destroy: the order flips, and the name must differ</h3>
<p>By default, when something cannot be edited in place, Terraform destroys and then creates. Let us watch that order, with a very real constraint: <strong>many providers do not allow two things with the same name</strong>. A folder named <code>registry</code> plays the provider: <code>mkdir</code> "registers a name" and fails the second time. A <code>provisioner</code> is a block that runs a command at creation or destruction; we use it only for the experiment, not as a way to configure machines.</p>
<pre><code class="language-text">variable "release" {
  type    = string
  default = "v1"
}

# The folder "registry" plays the cloud provider: a name can exist only once.
resource "terraform_data" "web" {
  input            = "labflow-web"
  triggers_replace = var.release

  provisioner "local-exec" {
    command = "mkdir registry/&#36;{self.input}"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "rmdir registry/&#36;{self.input}"
  }
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/lifecycle/ten        <span class="tok-comment"># save the file above as main.tf here</span>
mkdir registry
terraform init &amp;&amp; terraform apply -auto-approve
terraform apply -auto-approve -var release=v2</code></pre>
<div class="out">…
-/+ destroy and then create replacement
…
terraform_data.web: Destroying... [id=79c4efb7-f699-3257-c56e-6da043cf6e69]
terraform_data.web: Provisioning with 'local-exec'...
terraform_data.web (local-exec): Executing: ["/bin/sh" "-c" "rmdir registry/labflow-web"]
terraform_data.web: Destruction complete after 0s
terraform_data.web: Creating...
terraform_data.web: Provisioning with 'local-exec'...
terraform_data.web (local-exec): Executing: ["/bin/sh" "-c" "mkdir registry/labflow-web"]
terraform_data.web: Creation complete after 0s [id=f5c18427-7364-8e31-05c4-39d518778d5f]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
…</div>
<p>Read top to bottom: <code>rmdir</code> releases the name, then <code>mkdir</code> takes it again. It works, but between those two lines <strong>no copy is alive</strong>. Now add this inside the <code>resource</code> block (just below <code>triggers_replace</code>):</p>
<pre><code class="language-text">  lifecycle {
    create_before_destroy = true
  }</code></pre>
<pre><code class="language-bash">terraform apply -auto-approve -var release=v3</code></pre>
<div class="out">…
+/- create replacement and then destroy
…
terraform_data.web: Creating...
terraform_data.web: Provisioning with 'local-exec'...
terraform_data.web (local-exec): Executing: ["/bin/sh" "-c" "mkdir registry/labflow-web"]
terraform_data.web (local-exec): mkdir: registry/labflow-web: File exists
…
Error: local-exec provisioner error

  with terraform_data.web,
  on main.tf line 15, in resource "terraform_data" "web":
  15:   provisioner "local-exec" {

Error running command 'mkdir registry/labflow-web': exit status 1. Output:
mkdir: registry/labflow-web: File exists
[exit 1]</div>
<p>The symbol is now <code>+/-</code>, and precisely because the new one comes first it collides with the old name. This is why the documentation says the rule is <em>opt-in</em>: Terraform does not know which resource types allow two copies at once. Look at the scene after the failure:</p>
<pre><code class="language-bash">terraform plan -var release=v3</code></pre>
<div class="out">…
  # terraform_data.web is tainted, so must be replaced
…
  # terraform_data.web (deposed object 7450198a) will be destroyed
  # (left over from a partially-failed replacement of this instance)
…
Plan: 1 to add, 0 to change, 2 to destroy.
…</div>
<div class="kv-grid">
<div class="kv"><span class="k">tainted</span><span class="v">The half-made new object; it will be replaced next time.</span></div>
<div class="kv"><span class="k">deposed</span><span class="v">The old object, still in state, waiting to be destroyed once a good new one exists.</span></div>
</div>
<p>The fix is a name that <strong>changes with the release</strong>. Edit only the <code>input</code> line:</p>
<pre><code class="language-text">  input            = "labflow-web-&#36;{var.release}"</code></pre>
<pre><code class="language-bash">terraform apply -auto-approve -var release=v3
ls registry</code></pre>
<div class="out">…
  # terraform_data.web is tainted, so must be replaced
+/- resource "terraform_data" "web" {
      ~ id               = "7aa77afa-7806-b64c-19f9-9ac39b7d62df" -&gt; (known after apply)
…
  # terraform_data.web (deposed object 7450198a) will be destroyed
  # (left over from a partially-failed replacement of this instance)
…
Plan: 1 to add, 0 to change, 2 to destroy.
terraform_data.web: Creating...
terraform_data.web: Provisioning with 'local-exec'...
terraform_data.web (local-exec): Executing: ["/bin/sh" "-c" "mkdir registry/labflow-web-v3"]
terraform_data.web: Creation complete after 0s [id=9831b4a4-404d-a7ad-12f5-c7489b6cd795]
terraform_data.web (deposed object 7846afd8): Destroying... [id=7aa77afa-7806-b64c-19f9-9ac39b7d62df]
terraform_data.web (deposed object 7450198a): Destroying... [id=f5c18427-7364-8e31-05c4-39d518778d5f]
terraform_data.web: Destruction complete after 0s

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
…</div>
<div class="out">$ ls registry
labflow-web
labflow-web-v3</div>
<p>There are <strong>two <code>Destroying...</code> lines</strong> because two objects are being thrown away, not one:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">The failed apply</span><span class="lz-t">The v2 object became deposed</span><span class="lz-d">It was moved aside so v3 could be created. Creating v3 failed, so the half-made v3 object was marked tainted.</span></div>
<div class="lz-step"><span class="lz-k">This apply, when creating the replacement</span><span class="lz-t">The tainted object becomes deposed too</span><span class="lz-d">It hands the <code>current</code> slot to the new object and gets a new deposed code.</span></div>
<div class="lz-step"><span class="lz-k">After creation succeeds</span><span class="lz-t">Both deposed objects are destroyed</span><span class="lz-d">One <code>Destroying...</code> line each.</span></div>
</div>
<p>How to tell them apart: the line with the code you already saw in the plan (<code>deposed object …</code>) is the v2 object. The line with a <strong>code that never appeared before</strong> has an <code>id=</code> equal to the <code>id</code> of the <code>is tainted</code> object in the plan: that is the half-made object, just moved to deposed. The plan says <code>2 to destroy</code>, but the summary line in this run counts only <code>1 destroyed</code>. Do not rely on that final number; read the plan and the <code>Destroying...</code> lines, then check with <code>terraform state list</code> or look at the real objects.</p>
<p>The new object is created and the other two leave state. But look at <code>registry</code>: <code>labflow-web</code> is <strong>still there</strong>; <code>rmdir</code> never ran. The documentation states it: with <code>create_before_destroy</code>, destroy-time provisioners <strong>do not run</strong>. If you relied on one to "drain the server from the load balancer before deletion", that step silently disappears.</p>

<h3>The rule spreads to what the resource depends on</h3>
<p>Folder <code>lan</code>: <code>web</code> has <code>create_before_destroy</code> and uses <code>cert</code> (a certificate); <code>cert</code> declares nothing. The <code>postcondition</code> block (a check made <em>after</em> creation) plays the health check.</p>
<pre><code class="language-text">variable "image" {
  type    = string
  default = "web:1"
}

# No lifecycle block here at all.
resource "terraform_data" "cert" {
  input            = var.image
  triggers_replace = var.image
}

resource "terraform_data" "web" {
  input            = "&#36;{var.image} cert=&#36;{terraform_data.cert.id}"
  triggers_replace = terraform_data.cert.id

  lifecycle {
    create_before_destroy = true

    # Stands in for a health check on the new object.
    postcondition {
      condition     = !strcontains(self.output, "broken")
      error_message = "The new web is not healthy."
    }
  }
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/lifecycle/lan
terraform init &amp;&amp; terraform apply -auto-approve
terraform apply -auto-approve -var image=web:2
jq -c '.resources[] | {name, cbd: .instances[0].create_before_destroy}' terraform.tfstate</code></pre>
<div class="out">…
+/- create replacement and then destroy
…
  # terraform_data.cert must be replaced
+/- resource "terraform_data" "cert" {
…
terraform_data.cert: Creating...
terraform_data.cert: Creation complete after 0s [id=dce0b492-db41-41f5-6e45-58fc6b60ac2f]
terraform_data.web: Creating...
terraform_data.web: Creation complete after 0s [id=fd78adf1-ce6e-d7b2-a154-1043105e6ec5]
terraform_data.web (deposed object 12164f26): Destroying... [id=340fa4bb-5221-89cf-2fd2-e3ff8224763a]
terraform_data.web: Destruction complete after 0s
terraform_data.cert (deposed object fc7cdf67): Destroying... [id=0184263a-a0a0-9b66-2be9-e9edf11eeab5]
terraform_data.cert: Destruction complete after 0s

Apply complete! Resources: 2 added, 0 changed, 2 destroyed.
…</div>
<div class="out">$ jq -c '.resources[] | {name, cbd: .instances[0].create_before_destroy}' terraform.tfstate
{"name":"cert","cbd":true}
{"name":"web","cbd":true}</div>
<p><code>cert</code> became <code>+/-</code> too, although no line says so. It has to: if the old <code>web</code> is still alive while the old <code>cert</code> is destroyed first, it breaks. Terraform turns the rule on for everything <code>web</code> depends on, you cannot switch it off for one of them, and unlike <code>prevent_destroy</code> this rule <strong>is recorded in state</strong>. Watch the order: create <code>cert</code> → create <code>web</code> → destroy old <code>web</code> → destroy old <code>cert</code>.</p>
<p>(No <code>jq</code> on your machine? Open <code>terraform.tfstate</code> in an editor, <em>read only</em>, and search for <code>create_before_destroy</code>.)</p>

<h3>New-first is not yet zero downtime</h3>
<p>Now make the new version "sick":</p>
<pre><code class="language-bash">terraform apply -auto-approve -var image=web:broken
jq -r '.resources[] | .name as $n | .instances[] | [$n, (if .deposed then "deposed" else "current" end), .attributes.input.value[0:10]] | @tsv' terraform.tfstate</code></pre>
<div class="out">…
terraform_data.web: Creating...
terraform_data.web: Creation complete after 0s [id=2cd657f0-4d9f-38ed-de06-49dfec095a79]
…
Error: Resource postcondition failed

  on main.tf line 21, in resource "terraform_data" "web":
  21:       condition     = !strcontains(self.output, "broken")
    ├────────────────
    │ self.output is "web:broken cert=f0946963-c18f-a40e-b970-c8c5e056d7a0"

The new web is not healthy.
[exit 1]</div>
<div class="out">…
cert	current	web:broken
cert	deposed	web:2
web	current	web:broken
web	deposed	web:2 cert</div>
<p>The check failed, so Terraform stopped and <strong>did not destroy the old objects</strong>: <code>web:2</code> is still there as deposed. Note, though, that the <code>current</code> object in state is the <em>sick</em> one. To get past it, supply a good value and apply again; Terraform builds a new object and only then cleans up both the sick and the old ones:</p>
<pre><code class="language-bash">terraform apply -auto-approve -var image=web:3</code></pre>
<div class="out">…
  # terraform_data.web (deposed object aab026a9) will be destroyed
  # (left over from a partially-failed replacement of this instance)
…
Plan: 2 to add, 0 to change, 4 to destroy.
…</div>
<p>Terraform also has no idea which copy the <em>traffic</em> (users' requests) is flowing to. The Node program below starts two real servers and a proxy on <code>127.0.0.1</code> and sends one request after every step. It keeps the destroy/create order of both modes, while "switch the proxy" and "wait until healthy" are assumptions; it ignores in-flight connections, DNS and caches. Save it as <code>trao.mjs</code> and run <code>node trao.mjs</code> (ports 20300–20302 must be free):</p>
<pre><code class="language-javascript">// Replace a server behind a proxy in three different orders and send one request after every step.
import http from 'node:http';

const listen = (port, handler) =&gt; new Promise((resolve) =&gt; {
  const s = http.createServer(handler);
  s.listen(port, '127.0.0.1', () =&gt; resolve(s));
});
const stop = (s) =&gt; new Promise((resolve) =&gt; { s.closeAllConnections(); s.close(() =&gt; resolve()); });
const get = async (port) =&gt; {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{port}/&#96;, { headers: { connection: 'close' } });
  return &#96;&#36;{r.status} &#36;{await r.text()}&#96;;
};

async function scenario(title, steps) {
  const app = { v1: { port: 20301, ready: true }, v2: { port: 20302, ready: false } };
  let target = 'v1';
  const start = (v) =&gt; listen(app[v].port, (req, res) =&gt; {
    res.statusCode = app[v].ready ? 200 : 503;
    res.end(app[v].ready ? v : &#96;&#36;{v} starting&#96;);
  });
  const servers = { v1: await start('v1') };
  const proxy = await listen(20300, async (req, res) =&gt; {
    try {
      const r = await fetch(&#96;http://127.0.0.1:&#36;{app[target].port}/&#96;, { headers: { connection: 'close' } });
      res.statusCode = r.status;
      res.end(await r.text());
    } catch {
      res.statusCode = 502;
      res.end('nobody is listening');
    }
  });
  console.log(&#96;&#92;n&#36;{title}&#96;);
  let failed = 0;
  try {
    for (const step of steps) {
      const [verb, v] = step.split(' ');
      if (verb === 'destroy') { await stop(servers[v]); delete servers[v]; }
      if (verb === 'create') servers[v] = await start(v);
      if (verb === 'ready') app[v].ready = true;
      if (verb === 'switch') target = v;
      const answer = await get(20300);
      if (!answer.startsWith('200')) failed += 1;
      console.log(&#96;  &#36;{step.padEnd(12)} -&gt; &#36;{answer}&#96;);
    }
  } finally {
    for (const s of Object.values(servers)) await stop(s);
    await stop(proxy);
  }
  console.log(&#96;  failed requests: &#36;{failed}/&#36;{steps.length}&#96;);
}

const guard = setTimeout(() =&gt; process.exit(1), 10000);
console.log('MÔ PHỎNG (không phải Terraform thật) — thứ tự xoá/tạo theo developer.hashicorp.com/terraform/language/meta-arguments/lifecycle');
await scenario('A. default: destroy, then create', ['destroy v1', 'create v2', 'ready v2', 'switch v2']);
await scenario('B. create first, switch at once', ['create v2', 'switch v2', 'destroy v1', 'ready v2']);
await scenario('C. create first, wait for health, switch', ['create v2', 'ready v2', 'switch v2', 'destroy v1']);
clearTimeout(guard);</code></pre>
<div class="out">MÔ PHỎNG (không phải Terraform thật) — thứ tự xoá/tạo theo developer.hashicorp.com/terraform/language/meta-arguments/lifecycle

A. default: destroy, then create
  destroy v1   -&gt; 502 nobody is listening
  create v2    -&gt; 502 nobody is listening
  ready v2     -&gt; 502 nobody is listening
  switch v2    -&gt; 200 v2
  failed requests: 3/4

B. create first, switch at once
  create v2    -&gt; 200 v1
  switch v2    -&gt; 503 v2 starting
  destroy v1   -&gt; 503 v2 starting
  ready v2     -&gt; 200 v2
  failed requests: 2/4

C. create first, wait for health, switch
  create v2    -&gt; 200 v1
  ready v2     -&gt; 200 v1
  switch v2    -&gt; 200 v2
  destroy v1   -&gt; 200 v2
  failed requests: 0/4</div>
<p>The first output line is Vietnamese for "simulation, not real Terraform". Only scenario C loses no request. B shows that creating first but switching early still fails. These are four requests per scenario, each standing for a stretch of time, not a load measurement.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">create_before_destroy</span><span class="lz-v">Only handles the order of create and destroy</span></div>
<div class="lz-layer"><span class="lz-k">Non-colliding names</span><span class="lz-v">A name per release, or a random suffix</span></div>
<div class="lz-layer"><span class="lz-k">Health check</span><span class="lz-v">The new copy must answer correctly before it receives users</span></div>
<div class="lz-layer"><span class="lz-k">Something that redirects</span><span class="lz-v">A load balancer, proxy or DNS record pointing at the new copy</span></div>
<div class="lz-layer"><span class="lz-k">Data</span><span class="lz-v">A machine that keeps data on its own disk cannot simply be "replaced side by side"</span></div>
</div>
<p>For swapping containers on one VPS without dropping requests, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy to a VPS 13.4</a>. Replacing machines instead of patching them is the topic of <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">lesson 9.3</a>.</p>

<h3>ignore_changes: someone else sets this attribute</h3>
<p>Real examples: an autoscaler changes the number of copies, a billing tool adds tags, a script updates the IP address in a DNS record. Code says one thing, reality another, and every apply Terraform pulls it back. Folder <code>boqua</code>:</p>
<pre><code class="language-text">variable "image" {
  type    = string
  default = "web:1"
}

variable "replicas" {
  type    = string
  default = "2"
}

resource "terraform_data" "web" {
  input = tomap({
    image    = var.image
    replicas = var.replicas
  })

  lifecycle {
    ignore_changes = [input["replicas"]]
  }
}</code></pre>
<p>Before running it, tell two data types apart, because the <code>ignore_changes</code> syntax depends on them. A <strong>map</strong> is a set of key–value pairs <em>of the same type</em>, accessed with <code>["key"]</code>. An <strong>object</strong> has <em>fixed</em> attributes (each may have its own type), accessed with <code>.name</code>. Terraform reads a bare <code>{ … }</code> as an object; the <code>tomap()</code> function turns that object into a map. In the file above <code>input</code> is a map, so we write <code>input["replicas"]</code>.</p>
<div class="kv-grid">
<div class="kv"><span class="k">map</span><span class="v">Code: <code>input = tomap({ replicas = "2" })</code>. To ignore one key: <code>input["replicas"]</code>.</span></div>
<div class="kv"><span class="k">object</span><span class="v">Code: <code>input = { replicas = "2" }</code>. To ignore one attribute: <code>input.replicas</code>.</span></div>
</div>
<pre><code class="language-bash">cd ~/iac-lab/lifecycle/boqua
terraform init &amp;&amp; terraform apply -auto-approve
terraform plan -var replicas=9
terraform plan -var replicas=9 -var image=web:2</code></pre>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…</div>
<div class="out">…
  # terraform_data.web will be updated in-place
  ~ resource "terraform_data" "web" {
        id     = "0f53ad74-8a08-461f-4b2d-ca84d9357be1"
      ~ input  = {
          ~ image    = "web:1" -&gt; "web:2"
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - image    = "web:1"
          - replicas = "2"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p>As intended: <code>replicas</code> is ignored, <code>image</code> is still updated. But look at the first command again: there <strong>we changed the code</strong> (through <code>-var</code>), nothing was touched outside, and Terraform stayed silent. <code>ignore_changes</code> does not only ignore outside changes, it ignores <strong>the changes you write too</strong>. According to the documentation, the value in code is used when <em>creating</em> and ignored when <em>updating</em>.</p>
<p>So when the resource is <em>replaced</em> (that is, created again), the value in code comes back:</p>
<pre><code class="language-bash">terraform plan -var replicas=9 -replace=terraform_data.web</code></pre>
<div class="out">…
  # terraform_data.web will be replaced, as requested
-/+ resource "terraform_data" "web" {
      ~ id     = "0f53ad74-8a08-461f-4b2d-ca84d9357be1" -&gt; (known after apply)
      ~ input  = {
          ~ replicas = "2" -&gt; "9"
            # (1 unchanged attribute hidden)
…</div>
<p><code>replicas</code> goes from <code>"2"</code> to the code's <code>"9"</code>. In real life: an autoscaler is running 12 copies, the machine is replaced, and the number falls back to something you wrote long ago. (Observed on 1.5.7 with <code>terraform_data</code>.)</p>

<h3>Ignoring more than you meant</h3>
<p>Change the line to <code>ignore_changes = all</code>, then change <code>image</code>:</p>
<div class="out">$ terraform plan -var image=web:2
terraform_data.web: Refreshing state... [id=0f53ad74-8a08-461f-4b2d-ca84d9357be1]

No changes. Your infrastructure matches the configuration.
…</div>
<p><code>all</code> means Terraform will only create and destroy, never propose an update again. The security patch you write into the code never reaches the machine, and the plan stays green.</p>
<p>There is another way to over-ignore by accident: <strong>using the wrong syntax</strong>. Same file, but without <code>tomap( )</code>, so <code>input</code> is now an object, while keeping the map spelling <code>ignore_changes = [input["replicas"]]</code>:</p>
<pre><code class="language-text">variable "image" {
  type    = string
  default = "web:1"
}

variable "replicas" {
  type    = string
  default = "2"
}

resource "terraform_data" "web" {
  input = {
    image    = var.image
    replicas = var.replicas
  }

  lifecycle {
    ignore_changes = [input["replicas"]]
  }
}</code></pre>
<p>Apply it in a new folder, then change only <code>image</code>:</p>
<div class="out">$ terraform plan -var image=web:2
terraform_data.web: Refreshing state... [id=f922297c-007a-b1ec-dac8-e411e768019d]

No changes. Your infrastructure matches the configuration.
…</div>
<p>We only asked to ignore <code>replicas</code>, yet a change to <code>image</code> is ignored too, and no error tells you. The fix: an object attribute is written with a dot. In that same folder, change exactly one line:</p>
<pre><code class="language-text">    ignore_changes = [input.replicas]</code></pre>
<p>Then plan twice, changing one thing each time. Change <code>image</code> (it should be noticed):</p>
<div class="out">$ terraform plan -var image=web:2
…
  # terraform_data.web will be updated in-place
  ~ resource "terraform_data" "web" {
        id     = "f922297c-007a-b1ec-dac8-e411e768019d"
      ~ input  = {
          ~ image    = "web:1" -&gt; "web:2"
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - image    = "web:1"
          - replicas = "2"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p>Change <code>replicas</code> (it should be ignored):</p>
<div class="out">$ terraform plan -var replicas=9
terraform_data.web: Refreshing state... [id=f922297c-007a-b1ec-dac8-e411e768019d]

No changes. Your infrastructure matches the configuration.
…</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing input["replicas"] for an object.</strong> A map key is written <code>input["replicas"]</code>, an object attribute is written <code>input.replicas</code>. In ordinary expressions Terraform lets you read an object either way, so it is easy to assume the same here; but on 1.5.7, with the dynamically typed <code>input</code> of <code>terraform_data</code>, the bracket spelling made the whole of <code>input</code> ignored. Do not conclude that every resource fails in exactly this way. The defence that works everywhere: after writing <code>ignore_changes</code>, <strong>try a plan</strong> twice, once changing something that must not be ignored (you should see a change) and once changing the very thing you meant to ignore (you should get <code>No changes</code>).</p></div>

<h3>And when someone edits the real thing?</h3>
<p><code>terraform_data</code> has no "real object" that someone could edit behind your back, so this part is a simulation. The data: code says one address, in reality a script changed the address, and someone also edited the TTL by hand (how long other machines may cache the DNS answer). Save <code>plan.json</code> and <code>bo-qua.mjs</code> in the same folder:</p>
<pre><code class="language-json">{
  "resource": "dns.home",
  "ignore_changes": ["content"],
  "code":  { "content": "203.0.113.10", "ttl": 300, "proxied": false },
  "state": { "content": "203.0.113.10", "ttl": 300, "proxied": false },
  "real":  { "content": "203.0.113.77", "ttl": 60,  "proxied": false }
}</code></pre>
<pre><code class="language-javascript">// The update rule of ignore_changes, applied to the data in plan.json.
import fs from 'node:fs';

const d = JSON.parse(fs.readFileSync(new URL('./plan.json', import.meta.url), 'utf8'));

function plan(ignored) {
  console.log(&#96;&#92;nignore_changes = [&#36;{ignored.join(', ')}]&#96;);
  let changes = 0;
  for (const key of Object.keys(d.code)) {
    const seen = d.real[key]; // refresh: read what really exists
    const wanted = ignored.includes(key) ? seen : d.code[key];
    if (seen !== wanted) {
      changes += 1;
      console.log(&#96;  ~ &#36;{key}: &#36;{seen} -&gt; &#36;{wanted}&#96;);
    } else if (seen !== d.code[key]) {
      console.log(&#96;  . &#36;{key}: stays &#36;{seen} (code says &#36;{d.code[key]}, ignored)&#96;);
    }
  }
  console.log(&#96;  proposed changes: &#36;{changes}&#96;);
}

console.log('MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/language/meta-arguments/lifecycle');
console.log(&#96;resource: &#36;{d.resource}&#96;);
plan([]);
plan(d.ignore_changes);</code></pre>
<div class="out">MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/language/meta-arguments/lifecycle
resource: dns.home

ignore_changes = []
  ~ content: 203.0.113.77 -&gt; 203.0.113.10
  ~ ttl: 60 -&gt; 300
  proposed changes: 2

ignore_changes = [content]
  . content: stays 203.0.113.77 (code says 203.0.113.10, ignored)
  ~ ttl: 60 -&gt; 300
  proposed changes: 1</div>
<p>The simulation keeps exactly one rule: read reality, compare with code, and propose nothing for listed attributes. It ignores how a provider reads data, computed values and writing state. Note that <code>ttl</code> is still pulled back: with a narrow list, drift (reality differing from code) elsewhere still shows. Drift detection is covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>.</p>

<h3>Writing it for real infrastructure: R2, DNS, a server</h3>
<p>This is how the three rules look with real providers (versions pinned as in the file). Save both files in a separate folder.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN
provider "hcloud" {}     # HCLOUD_TOKEN</code></pre>
<pre><code class="language-text">variable "account_id" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "home_ip" {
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

# Holds uploaded files: losing it is not acceptable.
resource "cloudflare_r2_bucket" "media" {
  account_id    = var.account_id
  name          = "labflow-lab-media"
  force_destroy = false

  lifecycle {
    prevent_destroy = true
  }
}

# Assume a script at home rewrites the address when the ISP changes it.
resource "cloudflare_dns_record" "home" {
  zone_id = var.zone_id
  name    = "home"
  type    = "A"
  content = var.home_ip # used only when the record is created
  ttl     = 300
  proxied = false

  lifecycle {
    ignore_changes = [content]
  }
}

resource "hcloud_server" "db" {
  name        = "labflow-lab-db"
  server_type = var.server_type
  location    = var.location
  image       = "ubuntu-24.04"
  ssh_keys    = [var.ssh_key_name]

  # Provider-side lock: stops console/API deletes, not Terraform itself.
  delete_protection  = true
  rebuild_protection = true

  lifecycle {
    prevent_destroy = true
    ignore_changes  = [ssh_keys]
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no downloaded providers and uses no cloud account) — on your machine you should see:</strong> the two files only passed <code>terraform fmt -check</code>. Use a narrowly scoped token on a test zone and run <code>terraform plan</code> first; the <code>hcloud</code> server costs real money, so you may stop at the plan. <strong>Done when:</strong> the first plan shows only <code>+</code>; after applying (if you choose to), edit the <code>home</code> record's address in the Cloudflare dashboard and plan again with no proposal to change <code>content</code>; <code>plan -destroy</code> stops with <code>Instance cannot be destroyed</code>. To clean up: remove <code>prevent_destroy</code>, and only then destroy; according to the documentation, the <code>hcloud</code> provider lifts <code>delete_protection</code> itself when it is the one deleting.</p></div>
<ul>
<li><strong>R2 bucket:</strong> <code>force_destroy = false</code> is the default in provider 5.30.0: destroying a non-empty bucket fails. Setting <code>true</code> allows every object (file) to be deleted before the bucket, permanently. The condition: the documentation says this setting is <strong>read from state</strong>, so you must set it to <code>true</code> and <strong>apply first</strong>, and only then destroy; editing the code and destroying right away has no effect yet.</li>
<li><strong>DNS record:</strong> only <code>content</code> is ignored. <code>ttl</code> and <code>proxied</code> stay under code control.</li>
<li><strong>Server:</strong> the <code>hcloud</code> provider documentation says changing <code>ssh_keys</code> after creation asks to destroy and recreate the server, and suggests exactly <code>ignore_changes = [ssh_keys]</code>. Adding or removing keys later is a configuration tool's job (Ansible, chapter 7). <code>delete_protection</code> is a lock <em>on the provider side</em>: it stops someone deleting from the console or the API. It <strong>does not stop Terraform</strong>: the provider documentation says the provider lifts the lock when Terraform deletes. So you want both: <code>prevent_destroy</code> for the Terraform path, <code>delete_protection</code> for paths outside Terraform.</li>
<li><strong>Server name:</strong> the documentation says <code>name</code> must be unique within a project, so using <code>create_before_destroy</code> requires a name that changes per release.</li>
</ul>

<h3>Use them sparingly</h3>
<table>
<thead><tr><th>Rule</th><th>Good for</th><th>Avoid when</th><th>Does not cover</th></tr></thead>
<tbody>
<tr><td><code>prevent_destroy</code></td><td>Databases, data disks, user buckets, the state bucket</td><td>Temporary environments you tear down often</td><td>Removed block or module; manual deletion in a console; deleting the data inside</td></tr>
<tr><td><code>create_before_destroy</code></td><td>Things holding no data that allow two copies</td><td>A name or address must be unique and you cannot vary it</td><td>Health checks, moving traffic</td></tr>
<tr><td><code>ignore_changes</code></td><td>A few specific attributes with another owner, who is named</td><td>Silencing a "strange" plan you do not understand yet</td><td>Someone setting that attribute to a dangerous value</td></tr>
</tbody>
</table>
<p>One habit that keeps discipline: every <code>lifecycle</code> line carries a comment answering "why" and "who owns it". One command finds them all in a repository:</p>
<pre><code class="language-bash">grep -rnE 'prevent_destroy|create_before_destroy|ignore_changes' --include='*.tf' .</code></pre>
<p>On newer Terraform (the 1.17 documentation), <code>lifecycle</code> has further options such as <code>destroy</code> and <code>action_trigger</code>. The authoring machine does not have them, so they are not taught here; if you meet them, read the documentation for your version.</p>

<h3>The attacker's view, and what no catch can hold</h3>
<p><strong>What if someone who can open pull requests wants to do damage?</strong> To remove the catch they need no cloud permission at all: drop the <code>prevent_destroy</code> line and also change whatever causes the deletion, buried in a long PR. Once it is merged, the pipeline (the automated steps that run plan and apply) does the deleting with its own permissions.</p>
<p><strong>A different case: someone who can already edit the firewall in the console</strong> (the provider's admin web page). If they get <code>ignore_changes = all</code> into the firewall rule in code, they can use it to hide manual changes: they open a port in the console, and from then on the plan does not propose closing it. The <code>lifecycle</code> line gives them no extra cloud permission; it only hides what they do.</p>
<p>Defence against both: require owner approval for data and network folders (CODEOWNERS), inspect every <code>lifecycle</code> line in diffs, give narrow permissions to the apply token and to console users alike, and have a machine check the plan before apply.</p>
<p>In the GitLab.com incident of 31 January 2017, primary database data was removed by mistake while handling another problem, and several backup mechanisms did not work as expected (official postmortem at the end). A catch in Terraform code does not stand on that path: a command typed on a server never goes through a plan. The last layer is always a backup whose restore you have tested.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">PR review + plan</span><span class="lz-v">A person sees "to destroy" before it happens</span></div>
<div class="lz-layer"><span class="lz-k">prevent_destroy</span><span class="lz-v">Blocks the plan while the block is in code</span></div>
<div class="lz-layer"><span class="lz-k">Provider-side protection</span><span class="lz-v">Rejects console or API deletes; some providers lift it when Terraform deletes</span></div>
<div class="lz-layer"><span class="lz-k">Narrow permissions</span><span class="lz-v">The token cannot delete what it never needs to delete</span></div>
<div class="lz-layer"><span class="lz-k">Tested backup</span><span class="lz-v">The only layer that gives the data back</span></div>
</div>

<h3>What about cuongthai.com</h3>
<div class="note-ct"><p>cuongthai.com runs Docker Compose on one VPS, PostgreSQL lives on that same machine, images and video are on R2. Today "do not delete the wrong thing" rests on habit and hand-run scripts. These three rules only affect what <em>Terraform manages</em>: if the R2 bucket and DNS records move into Terraform later, <code>prevent_destroy</code> on the bucket is worth it. It cannot protect a Docker volume (<code>docker compose down -v</code> removes named volumes without asking Terraform).</p>
<p>Two real events show the boundary. On 10 October 2026, running tests on a personal machine with real R2 keys left test junk in the production bucket, 98 files cleaned up by hand: <code>prevent_destroy</code> is irrelevant, because it protects <em>the bucket</em>, not its contents; the fix was a storage sandbox outside production. On 18 August 2026, build, push and swap were all green and then the backend restarted endlessly, with the API returning 502 for about seven minutes: much like the "switch before healthy" scenario. The shared lesson is to check the new copy <em>before</em> dropping the old one.</p>
<p><strong>When you do not need it yet:</strong> a single VPS that is rarely replaced has almost no use for <code>create_before_destroy</code>; running two copies side by side means paying for a second machine and having something that redirects.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Data resources carry <code>prevent_destroy</code> plus platform protection, and often live in a state separate from frequently changing parts.</li>
<li>Lifting a catch is its own PR, with a reason and a reviewer, never bundled with other work.</li>
<li>The plan is attached to the PR; reviewers look for <code>destroy</code>, <code>-/+</code>, <code>+/-</code> and <code>deposed</code> first.</li>
<li>Every <code>ignore_changes</code> names the system that owns the attribute; it is re-checked periodically.</li>
<li>Seeing <code>deposed</code> after a failed apply: do not hand-edit state, tell the owner, read the next plan.</li>
</ul>
<p>In your first week as an intern on an outsourcing project, the likeliest encounter is <code>Instance cannot be destroyed</code> after editing a "harmless" line. Do not delete the catch to silence the error. Find which attribute forces replacement (lesson 2.4 shows how) and ask the owner.</p>

<h3>What interviewers ask</h3>
<p><strong>1 (intern/fresher). "What does prevent_destroy do? Does it guarantee the resource survives?"</strong><br>Sample: "Any plan that would destroy that resource fails, including replacement and destroy. No guarantee: removing the resource block or the module removes the catch too, and manual deletion in a console never goes through Terraform."<br><em>Follow-up:</em> "Why does removing the block lose it?" Because the catch is read from configuration, not stored in state.<br><em>Common mistake:</em> "with it we do not need backups".</p>
<p><strong>2 (intern → 1 year). "Does create_before_destroy give zero downtime?"</strong><br>Sample: "It only flips the order. You still need non-colliding names, a health check, something that moves traffic and a plan for data."<br><em>Follow-up:</em> "Why is it not the default?" Many object types require unique names or cannot have two copies at once.<br><em>Common mistake:</em> forgetting that it spreads to dependencies and stops destroy-time provisioners.</p>
<p><strong>3 (1–2 years). "The plan keeps reverting a tag added by another system. What do you do?"</strong><br>Sample: "Confirm who owns the tag, ignore exactly that key, comment it, and change something else to make sure the plan still sees it."<br><em>Follow-up:</em> "Why not use all?" Because every change in code, patches included, would stop being applied.<br><em>Common mistake:</em> thinking ignore_changes only ignores outside changes.</p>
<p><strong>4 (3+ years). "Design the protection of a production database managed by Terraform."</strong><br>Sample: "A separate state for the data layer, prevent_destroy, provider delete protection, narrow apply permissions, a policy rejecting plans that destroy in this layer, and backups with restore drills."<br><em>Follow-up:</em> "Which layers still work if someone removes the module?" Narrow permissions, plan policy and backups. For provider protection you must check whether it stops Terraform itself (the hcloud one does not).<br><em>Common mistake:</em> naming a single layer.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do the <code>chan</code> experiment. Then delete the three lines of the <code>lifecycle</code> block and run <code>terraform plan -var pg_major=17</code>.</li>
<li>In <code>boqua</code>, change to <code>ignore_changes = [input["image"]]</code> (a new folder, or <code>terraform destroy</code> and apply again), then plan with <code>-var replicas=9 -var image=web:2</code>.</li>
<li>In <code>lan</code>, apply <code>image=web:broken</code> and point out which state entries are deposed.</li>
<li>Write a table for LabFlow (lab room booking, equipment loans): database, image bucket, DNS record, application server; which rule each gets, or none, and why.</li>
</ol>
<p><strong>Done when:</strong> step 1 shows <code>Plan: 1 to add, 0 to change, 1 to destroy.</code>; step 2 shows <code>Plan: 0 to add, 1 to change, 0 to destroy.</code> with only <code>replicas</code> changing; step 3 finds two <code>deposed</code> rows; step 4 has at least one resource you decided to give no rule, with a reason.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">lifecycle</span><span class="v">A block inside a resource that changes how Terraform creates, updates and destroys it.</span></div>
<div class="kv"><span class="k">prevent_destroy</span><span class="v">A destroying plan fails, as long as the block stays in configuration.</span></div>
<div class="kv"><span class="k">create_before_destroy</span><span class="v">Symbol <code>+/-</code>; spreads to the resources depended on.</span></div>
<div class="kv"><span class="k">ignore_changes</span><span class="v">Listed attributes are used at creation only, not at update.</span></div>
<div class="kv"><span class="k">deposed</span><span class="v">The old object kept in state, waiting to be destroyed after a replacement.</span></div>
<div class="kv"><span class="k">postcondition</span><span class="v">A check run after creation; if false, Terraform stops.</span></div>
<div class="kv"><span class="k">downtime</span><span class="v">The period when users send requests and do not get a correct answer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>prevent_destroy</code> fails the whole run, but it lives in code: remove the block or the module and it is gone.</li>
<li><code>lifecycle</code> settings accept literal values only, not variables.</li>
<li><code>create_before_destroy</code> only flips the order; approaching zero downtime also needs distinct names, health checks and redirection.</li>
<li>It spreads to dependencies, is recorded in state, and stops destroy-time provisioners.</li>
<li><code>ignore_changes</code> ignores your own edits too; list narrowly, then plan to verify.</li>
<li>No rule replaces review, narrow permissions and a tested backup.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform — lifecycle meta-argument</span><span class="lc-sub">The official definition and limits of each rule.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Terraform — terraform_data</span><span class="lc-sub">The stand-in resource used in every experiment here.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider</span><span class="lc-sub">Look up cloudflare_r2_bucket and cloudflare_dns_record for the version you pin.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — postmortem of the 31 January 2017 database outage</span><span class="lc-sub">Why a backup only counts once its restore has been rehearsed.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · Quy tắc lifecycle</span>
<h2>Ba dòng trong khối lifecycle đổi cách Terraform xoá và sửa, và mỗi dòng đều có một chỗ hở</h2>
<p class="lead">Làm sao để một PR (pull request — yêu cầu gộp mã để người khác duyệt) vô tình không xoá mất cơ sở dữ liệu? Làm sao thay máy mà người dùng không thấy lỗi? Làm sao để Terraform thôi "sửa lại" thứ mà hệ thống khác cố ý đổi? Học xong bài này bạn dùng được <code>prevent_destroy</code>, <code>create_before_destroy</code>, <code>ignore_changes</code>, tự tay thấy từng chỗ chúng <em>không</em> che được, và biết khi nào đừng dùng.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2 — Terraform cơ bản trên AWS</a>: thay mới một CSDL hay bucket là mất dữ liệu; <code>prevent_destroy</code> làm plan báo lỗi, <code>create_before_destroy</code> cho hai bản chồng lên nhau một lúc.</p></div>
<p><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-4-vong-doi">Bài 2.4</a> đã cho bạn đọc dấu <code>-/+</code>, <code>+/-</code> và thấy xoá cả khối thì chốt mất theo. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">Bài 3.3</a> đã dùng <code>replace_triggered_by</code>. Bài này đi vào bên trong ba quy tắc còn lại.</p>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a> và Terraform. Không cần tài khoản cloud: ta dùng <code>terraform_data</code> (tài nguyên dựng sẵn, chỉ ghi giá trị vào state, đóng thế cho máy chủ, ổ đĩa, bản ghi DNS). Mọi output chạy bằng Terraform <strong>1.5.7</strong> (bản cũ) trên máy soạn; ID của bạn sẽ khác. Phần có lệnh shell (<code>mkdir</code>, <code>rmdir</code>) chạy trên macOS, Linux hoặc WSL2 (Linux bên trong Windows).</p>

<h3>Ba tờ giấy nhớ dán lên đồ đạc</h3>
<p>Bạn thuê người dọn nhà và đưa cho họ bản mô tả "nhà sau khi dọn phải thế này". Có vài món bạn dán thêm giấy nhớ. Tủ hồ sơ: "<em>không được vứt</em>". Cái giường: "<em>kê giường mới xong mới khiêng giường cũ đi</em>". Điều hoà: "<em>nhiệt độ do người khác chỉnh, đừng vặn lại</em>". Khối <code>lifecycle</code> (vòng đời) chính là chỗ dán giấy nhớ đó: nó nằm trong khối <code>resource</code> và đổi cách Terraform hành xử với riêng tài nguyên ấy.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">prevent_destroy (chặn xoá)</div><div class="lz-nsub">Plan nào định xoá tài nguyên này thì báo lỗi và dừng.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">create_before_destroy (tạo trước, xoá sau)</div><div class="lz-nsub">Khi phải thay mới, dựng bản mới xong rồi mới bỏ bản cũ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ignore_changes (bỏ qua thay đổi)</div><div class="lz-nsub">Khi lập kế hoạch sửa, coi như không thấy khác biệt ở những thuộc tính được liệt kê.</div></div></div>
</div>
<p>Cả ba đều <strong>không tạo ra hạ tầng nào</strong>. Chúng chỉ đổi cách Terraform lập kế hoạch và thứ tự làm.</p>

<h3>prevent_destroy: plan nào định xoá thì dừng</h3>
<p>Tạo thư mục <code>~/iac-lab/lifecycle/chan</code>, lưu tệp sau thành <code>main.tf</code>:</p>
<pre><code class="language-text">variable "pg_major" {
  type    = string
  default = "16"
}

# Đóng thế ổ dữ liệu PostgreSQL: thay nó là mất dữ liệu.
resource "terraform_data" "db" {
  input            = "pgdata"
  triggers_replace = var.pg_major

  lifecycle {
    prevent_destroy = true
  }
}

# Đóng thế một bản ghi DNS: tạo lại dễ, không đặt chốt.
resource "terraform_data" "dns" {
  input = "api.example.com"
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/lifecycle/chan
terraform init &amp;&amp; terraform apply -auto-approve
terraform plan -var pg_major=17      <span class="tok-comment"># đòi "nâng PostgreSQL" bằng cách thay ổ đĩa</span></code></pre>
<p><code>triggers_replace</code> nghĩa là "giá trị này đổi thì thay cả tài nguyên". Đổi <code>16</code> thành <code>17</code> là đòi xoá ổ cũ:</p>
<div class="out">…
Planning failed. Terraform encountered an error while generating this plan.

Error: Instance cannot be destroyed

  on main.tf line 7:
   7: resource "terraform_data" "db" {

Resource terraform_data.db has lifecycle.prevent_destroy set, but the plan
calls for this resource to be destroyed. To avoid this error and continue
with the plan, either disable lifecycle.prevent_destroy or reduce the scope
of the plan using the -target flag.
[exit 1]</div>
<p>Giờ chạy <code>terraform destroy</code>. Đoán trước: <code>dns</code> không có chốt, nó có bị xoá không?</p>
<pre><code class="language-bash">terraform destroy -auto-approve
terraform state list</code></pre>
<div class="out">…
Terraform planned the following actions, but then encountered a problem:

  # terraform_data.dns will be destroyed
  - resource "terraform_data" "dns" {
      - id     = "20c1e56b-7e23-3b7f-15f4-21b2cb80c70a" -&gt; null
      - input  = "api.example.com" -&gt; null
      - output = "api.example.com" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
…
Error: Instance cannot be destroyed

  on main.tf line 7:
   7: resource "terraform_data" "db" {

Resource terraform_data.db has lifecycle.prevent_destroy set, but the plan
calls for this resource to be destroyed. To avoid this error and continue
with the plan, either disable lifecycle.prevent_destroy or reduce the scope
of the plan using the -target flag.
[exit 1]</div>
<div class="out">$ terraform state list
terraform_data.db
terraform_data.dns
[exit 0]</div>
<p>Plan có ghi <code>dns will be destroyed</code>, nhưng <strong>không có gì bị xoá cả</strong>: một lỗi làm hỏng cả lượt chạy, và <code>state list</code> vẫn còn đủ hai dòng. Hệ quả thực tế: chỉ một tài nguyên có <code>prevent_destroy</code> là đủ để <code>terraform destroy</code> của cả thư mục không chạy được nữa. Với môi trường thử dựng lên rồi huỷ hằng ngày, đó là điều phiền.</p>

<h3>Chốt nằm trong mã, không nằm trong sổ</h3>
<p>State (sổ ghi tài nguyên nào là của mình) có nhớ cái chốt không? Đếm thử số lần chữ <code>prevent_destroy</code> xuất hiện trong đó:</p>
<div class="out">$ grep -c prevent_destroy terraform.tfstate
0</div>
<p>Bằng 0. Terraform đọc chốt từ <strong>mã đang có lúc lập plan</strong>. Mã mất dòng đó thì chốt mất, không có gì khác nhớ hộ. Bài 2.4 đã cho thấy xoá cả khối <code>resource</code>. Ở dự án thật còn một đường kín hơn: tài nguyên nằm trong <strong>module</strong> (cụm cấu hình đóng gói để dùng lại, học kỹ ở chương 5).</p>
<p>Tạo <code>~/iac-lab/lifecycle/module</code> gồm hai tệp. Tệp <code>modules/data/main.tf</code>:</p>
<pre><code class="language-text">resource "terraform_data" "db" {
  input = "pgdata"

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p>Và <code>main.tf</code> ở ngoài, gọi module đó:</p>
<pre><code class="language-text">module "data" {
  source = "./modules/data"
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/lifecycle/module
terraform init &amp;&amp; terraform apply -auto-approve
terraform plan -destroy                       <span class="tok-comment"># bị chặn</span>
echo '# module "data" was removed' &gt; main.tf   <span class="tok-comment"># gỡ lời gọi module</span>
terraform plan</code></pre>
<div class="out">…
Error: Instance cannot be destroyed

  on modules/data/main.tf line 1:
   1: resource "terraform_data" "db" {

Resource module.data.terraform_data.db has lifecycle.prevent_destroy set, but
the plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
…</div>
<div class="out">…
Terraform will perform the following actions:

  # module.data.terraform_data.db will be destroyed
  # (because terraform_data.db is not in configuration)
  - resource "terraform_data" "db" {
      - id     = "088ac01d-7d00-486d-4265-1e0e0794bcf6" -&gt; null
      - input  = "pgdata" -&gt; null
      - output = "pgdata" -&gt; null
    }

Plan: 0 to add, 0 to change, 1 to destroy.
…</div>
<p>Tệp <code>modules/data/main.tf</code> vẫn còn nguyên, dòng <code>prevent_destroy = true</code> vẫn còn nguyên. Nhưng không ai gọi module nữa, nên với Terraform tài nguyên đó "không còn trong cấu hình" và được đề nghị xoá, <strong>mã thoát 0, không một lời cảnh báo đỏ</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "module của đội nền tảng đã có prevent_destroy nên tôi yên tâm".</strong> Ai đó xoá khối <code>module</code>, hoặc dọn mã mà gỡ nhầm lời gọi module, là đi vòng qua chốt. Chốt trong module chặn việc thay mới, không chặn việc cả module bị gỡ. (Còn nếu module dùng <code>for_each</code> và chỉ bớt <em>một</em> khoá trong khi khối <code>module</code> vẫn còn, thử trên 1.5.7 thì vẫn bị chặn.) Cách phòng: đọc dòng <code>Plan: … to destroy</code> và mọi dòng <code>not in configuration</code>; để máy chặn plan có xoá dữ liệu (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">bài 10.4</a>).</p></div>

<h3>Không bật tắt chốt bằng biến được</h3>
<p>Phản xạ tự nhiên: "dev thì cho xoá, prod thì chặn", viết <code>prevent_destroy = var.protect</code>. Lưu tệp sau vào một thư mục trống rồi <code>terraform init</code>:</p>
<pre><code class="language-text">variable "protect" {
  type    = bool
  default = true
}

resource "terraform_data" "db" {
  input = "pgdata"

  lifecycle {
    prevent_destroy = var.protect
  }
}</code></pre>
<div class="out">…
Error: Variables not allowed

  on main.tf line 10, in resource "terraform_data" "db":
  10:     prevent_destroy = var.protect

Variables may not be used here.
…</div>
<p>Tài liệu Terraform giải thích: các cài đặt trong <code>lifecycle</code> được xử lý quá sớm, trước khi biểu thức được tính, nên <strong>chỉ nhận giá trị viết thẳng</strong> (literal). Đội cần chốt khác nhau giữa môi trường thường đặt tài nguyên dữ liệu của prod trong cấu hình riêng.</p>
<p><strong>Nếu thật sự muốn xoá thì sao?</strong> Đừng sửa state, đừng dùng <code>-target</code> để lách. Làm có dấu vết:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sao lưu và phục hồi thử</span><span class="lz-d">Có bản sao dữ liệu đã mở lại được.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">PR chỉ gỡ chốt</span><span class="lz-d">Đổi <code>prevent_destroy</code>, ghi lý do, người khác duyệt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">PR xoá tài nguyên</span><span class="lz-d">Plan đính kèm chỉ xoá đúng thứ định xoá.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Apply có duyệt</span><span class="lz-d">Kiểm lại ứng dụng.</span></div>
</div>
<p>Còn nếu chỉ muốn Terraform <em>thôi quản lý</em> mà giữ nguyên vật thật, đó là việc của <code>state rm</code> hoặc khối <code>removed</code> (cần Terraform từ 1.7, máy soạn là 1.5.7), học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-4-phau-thuat">bài 4.4</a>.</p>

<h3>create_before_destroy: thứ tự đảo, và cái tên phải khác</h3>
<p>Mặc định khi một thứ không sửa tại chỗ được, Terraform xoá rồi mới tạo. Hãy nhìn thứ tự đó bằng mắt, kèm một ràng buộc rất đời: <strong>nhiều nhà cung cấp không cho hai thứ trùng tên</strong>. Ta đóng giả bằng thư mục <code>registry</code>: <code>mkdir</code> là "đăng ký tên", chạy lần hai với cùng tên sẽ lỗi. <code>provisioner</code> là khối chạy lệnh khi tạo hoặc khi xoá; ở đây chỉ dùng để làm thí nghiệm, đừng lấy nó làm cách cấu hình máy.</p>
<pre><code class="language-text">variable "release" {
  type    = string
  default = "v1"
}

# Thư mục "registry" đóng vai nhà cung cấp: mỗi tên chỉ có một.
resource "terraform_data" "web" {
  input            = "labflow-web"
  triggers_replace = var.release

  provisioner "local-exec" {
    command = "mkdir registry/&#36;{self.input}"
  }

  provisioner "local-exec" {
    when    = destroy
    command = "rmdir registry/&#36;{self.input}"
  }
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/lifecycle/ten        <span class="tok-comment"># lưu tệp trên thành main.tf ở đây</span>
mkdir registry
terraform init &amp;&amp; terraform apply -auto-approve
terraform apply -auto-approve -var release=v2</code></pre>
<div class="out">…
-/+ destroy and then create replacement
…
terraform_data.web: Destroying... [id=79c4efb7-f699-3257-c56e-6da043cf6e69]
terraform_data.web: Provisioning with 'local-exec'...
terraform_data.web (local-exec): Executing: ["/bin/sh" "-c" "rmdir registry/labflow-web"]
terraform_data.web: Destruction complete after 0s
terraform_data.web: Creating...
terraform_data.web: Provisioning with 'local-exec'...
terraform_data.web (local-exec): Executing: ["/bin/sh" "-c" "mkdir registry/labflow-web"]
terraform_data.web: Creation complete after 0s [id=f5c18427-7364-8e31-05c4-39d518778d5f]

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
…</div>
<p>Đọc từ trên xuống: <code>rmdir</code> trả tên, rồi <code>mkdir</code> lấy lại tên. Chạy được, nhưng giữa hai dòng đó <strong>không có bản nào đang sống</strong>. Giờ thêm vào khối <code>resource</code> (ngay dưới <code>triggers_replace</code>):</p>
<pre><code class="language-text">  lifecycle {
    create_before_destroy = true
  }</code></pre>
<pre><code class="language-bash">terraform apply -auto-approve -var release=v3</code></pre>
<div class="out">…
+/- create replacement and then destroy
…
terraform_data.web: Creating...
terraform_data.web: Provisioning with 'local-exec'...
terraform_data.web (local-exec): Executing: ["/bin/sh" "-c" "mkdir registry/labflow-web"]
terraform_data.web (local-exec): mkdir: registry/labflow-web: File exists
…
Error: local-exec provisioner error

  with terraform_data.web,
  on main.tf line 15, in resource "terraform_data" "web":
  15:   provisioner "local-exec" {

Error running command 'mkdir registry/labflow-web': exit status 1. Output:
mkdir: registry/labflow-web: File exists
[exit 1]</div>
<p>Ký hiệu đã đổi thành <code>+/-</code>, và chính vì tạo trước nên đụng tên cũ. Đây là lý do tài liệu nói quy tắc này phải <em>tự bật</em>: Terraform không biết loại tài nguyên nào cho hai bản cùng tồn tại. Xem "hiện trường" sau cú hỏng:</p>
<pre><code class="language-bash">terraform plan -var release=v3</code></pre>
<div class="out">…
  # terraform_data.web is tainted, so must be replaced
…
  # terraform_data.web (deposed object 7450198a) will be destroyed
  # (left over from a partially-failed replacement of this instance)
…
Plan: 1 to add, 0 to change, 2 to destroy.
…</div>
<div class="kv-grid">
<div class="kv"><span class="k">tainted (bị đánh dấu hỏng)</span><span class="v">Bản mới tạo dở, lần sau sẽ bị thay.</span></div>
<div class="kv"><span class="k">deposed (bản cũ bị truất chỗ)</span><span class="v">Bản cũ vẫn còn trong state, chờ xoá sau khi có bản mới tốt.</span></div>
</div>
<p>Cách sửa là cho tên <strong>đổi theo phiên bản</strong>. Sửa đúng dòng <code>input</code>:</p>
<pre><code class="language-text">  input            = "labflow-web-&#36;{var.release}"</code></pre>
<pre><code class="language-bash">terraform apply -auto-approve -var release=v3
ls registry</code></pre>
<div class="out">…
  # terraform_data.web is tainted, so must be replaced
+/- resource "terraform_data" "web" {
      ~ id               = "7aa77afa-7806-b64c-19f9-9ac39b7d62df" -&gt; (known after apply)
…
  # terraform_data.web (deposed object 7450198a) will be destroyed
  # (left over from a partially-failed replacement of this instance)
…
Plan: 1 to add, 0 to change, 2 to destroy.
terraform_data.web: Creating...
terraform_data.web: Provisioning with 'local-exec'...
terraform_data.web (local-exec): Executing: ["/bin/sh" "-c" "mkdir registry/labflow-web-v3"]
terraform_data.web: Creation complete after 0s [id=9831b4a4-404d-a7ad-12f5-c7489b6cd795]
terraform_data.web (deposed object 7846afd8): Destroying... [id=7aa77afa-7806-b64c-19f9-9ac39b7d62df]
terraform_data.web (deposed object 7450198a): Destroying... [id=f5c18427-7364-8e31-05c4-39d518778d5f]
terraform_data.web: Destruction complete after 0s

Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
…</div>
<div class="out">$ ls registry
labflow-web
labflow-web-v3</div>
<p>Có <strong>hai dòng <code>Destroying...</code></strong> vì có hai bản bị bỏ, không phải một:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lần apply hỏng</span><span class="lz-t">Bản v2 thành deposed</span><span class="lz-d">Nó bị truất chỗ để tạo v3. Tạo v3 lỗi nên bản v3 dở dang bị đánh dấu tainted.</span></div>
<div class="lz-step"><span class="lz-k">Lần apply này, lúc tạo bản thay</span><span class="lz-t">Bản tainted cũng thành deposed</span><span class="lz-d">Nó nhường chỗ <code>current</code> cho bản mới và được cấp một mã deposed mới.</span></div>
<div class="lz-step"><span class="lz-k">Sau khi tạo xong</span><span class="lz-t">Xoá cả hai bản deposed</span><span class="lz-d">Mỗi bản một dòng <code>Destroying...</code>.</span></div>
</div>
<p>Cách nhận ra: dòng mang mã đã thấy trong plan (<code>deposed object …</code>) là bản v2. Dòng mang <strong>mã chưa từng xuất hiện</strong> có <code>id=</code> trùng với <code>id</code> của bản <code>is tainted</code> trong plan: đó chính là bản dở dang vừa được chuyển sang deposed. Plan ghi <code>2 to destroy</code>, nhưng dòng tổng kết ở lần chạy này chỉ đếm <code>1 destroyed</code>. Đừng dựa vào con số cuối đó; hãy đọc plan, các dòng <code>Destroying...</code> và kiểm lại bằng <code>terraform state list</code> hoặc nhìn vật thật.</p>
<p>Bản mới đã tạo xong và hai bản kia rời state. Nhưng nhìn <code>registry</code>: <code>labflow-web</code> <strong>vẫn còn đó</strong>, lệnh <code>rmdir</code> không hề chạy. Tài liệu ghi rõ: bật <code>create_before_destroy</code> thì provisioner lúc xoá <strong>không chạy</strong>. Nếu bạn đang dựa vào nó để "rút máy khỏi bộ cân bằng tải trước khi xoá", việc đó sẽ lặng lẽ biến mất.</p>

<h3>Quy tắc này lan sang cả thứ nó phụ thuộc</h3>
<p>Thư mục <code>lan</code>: <code>web</code> có <code>create_before_destroy</code> và dùng <code>cert</code> (chứng chỉ); <code>cert</code> không khai gì. Khối <code>postcondition</code> (điều kiện kiểm <em>sau</em> khi tạo) đóng vai phép kiểm sức khoẻ.</p>
<pre><code class="language-text">variable "image" {
  type    = string
  default = "web:1"
}

# Ở đây không có khối lifecycle nào.
resource "terraform_data" "cert" {
  input            = var.image
  triggers_replace = var.image
}

resource "terraform_data" "web" {
  input            = "&#36;{var.image} cert=&#36;{terraform_data.cert.id}"
  triggers_replace = terraform_data.cert.id

  lifecycle {
    create_before_destroy = true

    # Đóng thế phép kiểm sức khoẻ cho bản mới.
    postcondition {
      condition     = !strcontains(self.output, "broken")
      error_message = "The new web is not healthy."
    }
  }
}</code></pre>
<pre><code class="language-bash">cd ~/iac-lab/lifecycle/lan
terraform init &amp;&amp; terraform apply -auto-approve
terraform apply -auto-approve -var image=web:2
jq -c '.resources[] | {name, cbd: .instances[0].create_before_destroy}' terraform.tfstate</code></pre>
<div class="out">…
+/- create replacement and then destroy
…
  # terraform_data.cert must be replaced
+/- resource "terraform_data" "cert" {
…
terraform_data.cert: Creating...
terraform_data.cert: Creation complete after 0s [id=dce0b492-db41-41f5-6e45-58fc6b60ac2f]
terraform_data.web: Creating...
terraform_data.web: Creation complete after 0s [id=fd78adf1-ce6e-d7b2-a154-1043105e6ec5]
terraform_data.web (deposed object 12164f26): Destroying... [id=340fa4bb-5221-89cf-2fd2-e3ff8224763a]
terraform_data.web: Destruction complete after 0s
terraform_data.cert (deposed object fc7cdf67): Destroying... [id=0184263a-a0a0-9b66-2be9-e9edf11eeab5]
terraform_data.cert: Destruction complete after 0s

Apply complete! Resources: 2 added, 0 changed, 2 destroyed.
…</div>
<div class="out">$ jq -c '.resources[] | {name, cbd: .instances[0].create_before_destroy}' terraform.tfstate
{"name":"cert","cbd":true}
{"name":"web","cbd":true}</div>
<p><code>cert</code> cũng thành <code>+/-</code> dù không có dòng nào bảo vậy. Phải thế: nếu <code>web</code> cũ còn sống mà <code>cert</code> cũ bị xoá trước thì hỏng. Terraform tự bật cho mọi thứ <code>web</code> phụ thuộc, bạn không tắt riêng được, và khác với <code>prevent_destroy</code>, quy tắc này <strong>được ghi vào state</strong>. Nhìn thứ tự: tạo <code>cert</code> → tạo <code>web</code> → xoá <code>web</code> cũ → xoá <code>cert</code> cũ.</p>
<p>(Máy bạn chưa có <code>jq</code> thì mở <code>terraform.tfstate</code> bằng trình soạn thảo, <em>chỉ đọc</em>, tìm chữ <code>create_before_destroy</code>.)</p>

<h3>Tạo trước chưa phải là không downtime</h3>
<p>Giờ cho bản mới "ốm":</p>
<pre><code class="language-bash">terraform apply -auto-approve -var image=web:broken
jq -r '.resources[] | .name as $n | .instances[] | [$n, (if .deposed then "deposed" else "current" end), .attributes.input.value[0:10]] | @tsv' terraform.tfstate</code></pre>
<div class="out">…
terraform_data.web: Creating...
terraform_data.web: Creation complete after 0s [id=2cd657f0-4d9f-38ed-de06-49dfec095a79]
…
Error: Resource postcondition failed

  on main.tf line 21, in resource "terraform_data" "web":
  21:       condition     = !strcontains(self.output, "broken")
    ├────────────────
    │ self.output is "web:broken cert=f0946963-c18f-a40e-b970-c8c5e056d7a0"

The new web is not healthy.
[exit 1]</div>
<div class="out">…
cert	current	web:broken
cert	deposed	web:2
web	current	web:broken
web	deposed	web:2 cert</div>
<p>Phép kiểm trượt nên Terraform dừng, <strong>chưa xoá bản cũ</strong>: <code>web:2</code> vẫn nằm đó dưới dạng deposed. Nhưng để ý: bản <code>current</code> trong state là bản <em>ốm</em>. Muốn qua được, đưa một giá trị tốt rồi apply lại; Terraform dựng bản mới và lúc đó mới dọn cả bản ốm lẫn bản cũ:</p>
<pre><code class="language-bash">terraform apply -auto-approve -var image=web:3</code></pre>
<div class="out">…
  # terraform_data.web (deposed object aab026a9) will be destroyed
  # (left over from a partially-failed replacement of this instance)
…
Plan: 2 to add, 0 to change, 4 to destroy.
…</div>
<p>Terraform cũng không biết <em>lưu lượng</em> (traffic, request của người dùng) đang chảy vào bản nào. Chương trình Node sau dựng thật hai server và một proxy (kẻ đứng giữa, nhận request rồi chuyển tiếp) trên <code>127.0.0.1</code>, rồi gửi một request sau mỗi bước. Nó giữ đúng thứ tự xoá/tạo của hai kiểu, còn việc "chuyển proxy" và "đợi khoẻ" là giả định; nó bỏ qua kết nối đang dở, DNS, cache. Lưu thành <code>trao.mjs</code> rồi <code>node trao.mjs</code> (cần cổng 20300–20302 đang trống):</p>
<pre><code class="language-javascript">// Thay server sau proxy theo ba thứ tự, gửi một request sau mỗi bước.
import http from 'node:http';

const listen = (port, handler) =&gt; new Promise((resolve) =&gt; {
  const s = http.createServer(handler);
  s.listen(port, '127.0.0.1', () =&gt; resolve(s));
});
const stop = (s) =&gt; new Promise((resolve) =&gt; { s.closeAllConnections(); s.close(() =&gt; resolve()); });
const get = async (port) =&gt; {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{port}/&#96;, { headers: { connection: 'close' } });
  return &#96;&#36;{r.status} &#36;{await r.text()}&#96;;
};

async function scenario(title, steps) {
  const app = { v1: { port: 20301, ready: true }, v2: { port: 20302, ready: false } };
  let target = 'v1';
  const start = (v) =&gt; listen(app[v].port, (req, res) =&gt; {
    res.statusCode = app[v].ready ? 200 : 503;
    res.end(app[v].ready ? v : &#96;&#36;{v} starting&#96;);
  });
  const servers = { v1: await start('v1') };
  const proxy = await listen(20300, async (req, res) =&gt; {
    try {
      const r = await fetch(&#96;http://127.0.0.1:&#36;{app[target].port}/&#96;, { headers: { connection: 'close' } });
      res.statusCode = r.status;
      res.end(await r.text());
    } catch {
      res.statusCode = 502;
      res.end('nobody is listening');
    }
  });
  console.log(&#96;&#92;n&#36;{title}&#96;);
  let failed = 0;
  try {
    for (const step of steps) {
      const [verb, v] = step.split(' ');
      if (verb === 'destroy') { await stop(servers[v]); delete servers[v]; }
      if (verb === 'create') servers[v] = await start(v);
      if (verb === 'ready') app[v].ready = true;
      if (verb === 'switch') target = v;
      const answer = await get(20300);
      if (!answer.startsWith('200')) failed += 1;
      console.log(&#96;  &#36;{step.padEnd(12)} -&gt; &#36;{answer}&#96;);
    }
  } finally {
    for (const s of Object.values(servers)) await stop(s);
    await stop(proxy);
  }
  console.log(&#96;  failed requests: &#36;{failed}/&#36;{steps.length}&#96;);
}

const guard = setTimeout(() =&gt; process.exit(1), 10000);
console.log('MÔ PHỎNG (không phải Terraform thật) — thứ tự xoá/tạo theo developer.hashicorp.com/terraform/language/meta-arguments/lifecycle');
await scenario('A. default: destroy, then create', ['destroy v1', 'create v2', 'ready v2', 'switch v2']);
await scenario('B. create first, switch at once', ['create v2', 'switch v2', 'destroy v1', 'ready v2']);
await scenario('C. create first, wait for health, switch', ['create v2', 'ready v2', 'switch v2', 'destroy v1']);
clearTimeout(guard);</code></pre>
<div class="out">MÔ PHỎNG (không phải Terraform thật) — thứ tự xoá/tạo theo developer.hashicorp.com/terraform/language/meta-arguments/lifecycle

A. default: destroy, then create
  destroy v1   -&gt; 502 nobody is listening
  create v2    -&gt; 502 nobody is listening
  ready v2     -&gt; 502 nobody is listening
  switch v2    -&gt; 200 v2
  failed requests: 3/4

B. create first, switch at once
  create v2    -&gt; 200 v1
  switch v2    -&gt; 503 v2 starting
  destroy v1   -&gt; 503 v2 starting
  ready v2     -&gt; 200 v2
  failed requests: 2/4

C. create first, wait for health, switch
  create v2    -&gt; 200 v1
  ready v2     -&gt; 200 v1
  switch v2    -&gt; 200 v2
  destroy v1   -&gt; 200 v2
  failed requests: 0/4</div>
<p>Chỉ kịch bản C không rơi request nào. B cho thấy "tạo trước" mà chuyển sớm vẫn lỗi. Đây là bốn request mỗi kịch bản, mỗi request đại diện một khoảng thời gian, không phải số đo tải.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">create_before_destroy</span><span class="lz-v">Chỉ lo thứ tự tạo và xoá</span></div>
<div class="lz-layer"><span class="lz-k">Tên không đụng nhau</span><span class="lz-v">Tên theo phiên bản hoặc hậu tố ngẫu nhiên</span></div>
<div class="lz-layer"><span class="lz-k">Phép kiểm sức khoẻ</span><span class="lz-v">Bản mới phải trả lời đúng trước khi nhận khách</span></div>
<div class="lz-layer"><span class="lz-k">Thứ chuyển hướng</span><span class="lz-v">Bộ cân bằng tải, proxy hoặc bản ghi DNS trỏ sang bản mới</span></div>
<div class="lz-layer"><span class="lz-k">Dữ liệu</span><span class="lz-v">Máy giữ dữ liệu trên đĩa riêng của nó thì không "thay song song" đơn giản được</span></div>
</div>
<p>Về phần chuyển container không rơi request trên một VPS, xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-4-khong-rot-request-voi-container">Deploy lên VPS 13.4</a>. Chiến lược thay máy thay vì vá sẽ học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-3-immutable">bài 9.3</a>.</p>

<h3>ignore_changes: thuộc tính này người khác chỉnh</h3>
<p>Ví dụ đời thật: số bản chạy do bộ tự co giãn đổi, nhãn do công cụ tính tiền gắn, địa chỉ IP trong bản ghi DNS do một script cập nhật. Mã ghi một đằng, thực tế một nẻo, và lần apply nào Terraform cũng kéo về. Thư mục <code>boqua</code>:</p>
<pre><code class="language-text">variable "image" {
  type    = string
  default = "web:1"
}

variable "replicas" {
  type    = string
  default = "2"
}

resource "terraform_data" "web" {
  input = tomap({
    image    = var.image
    replicas = var.replicas
  })

  lifecycle {
    ignore_changes = [input["replicas"]]
  }
}</code></pre>
<p>Trước khi chạy, cần phân biệt hai kiểu dữ liệu, vì cú pháp <code>ignore_changes</code> phụ thuộc vào nó. <strong>Map</strong> là các cặp khoá–giá trị <em>cùng kiểu</em>, truy cập bằng <code>["khoá"]</code>. <strong>Object</strong> có các thuộc tính <em>cố định</em> (mỗi thuộc tính một kiểu riêng được), truy cập bằng <code>.tên</code>. Viết <code>{ … }</code> trần thì Terraform hiểu là object; hàm <code>tomap()</code> đổi object đó thành map. Ở tệp trên <code>input</code> là map, nên ta viết <code>input["replicas"]</code>.</p>
<div class="kv-grid">
<div class="kv"><span class="k">map (bảng khoá–giá trị)</span><span class="v">Mã: <code>input = tomap({ replicas = "2" })</code>. Bỏ qua một khoá: <code>input["replicas"]</code>.</span></div>
<div class="kv"><span class="k">object (đối tượng có thuộc tính cố định)</span><span class="v">Mã: <code>input = { replicas = "2" }</code>. Bỏ qua một thuộc tính: <code>input.replicas</code>.</span></div>
</div>
<pre><code class="language-bash">cd ~/iac-lab/lifecycle/boqua
terraform init &amp;&amp; terraform apply -auto-approve
terraform plan -var replicas=9
terraform plan -var replicas=9 -var image=web:2</code></pre>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…</div>
<div class="out">…
  # terraform_data.web will be updated in-place
  ~ resource "terraform_data" "web" {
        id     = "0f53ad74-8a08-461f-4b2d-ca84d9357be1"
      ~ input  = {
          ~ image    = "web:1" -&gt; "web:2"
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - image    = "web:1"
          - replicas = "2"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p>Đúng ý: <code>replicas</code> bị lờ, <code>image</code> vẫn được cập nhật. Nhưng hãy để ý lệnh đầu tiên: ở đó ta <strong>đổi mã</strong> (qua <code>-var</code>), không ai sửa gì ngoài đời, mà Terraform vẫn im. <code>ignore_changes</code> không chỉ bỏ qua thay đổi từ bên ngoài, nó bỏ qua <strong>cả thay đổi do chính bạn viết</strong>. Theo tài liệu, giá trị trong mã được dùng khi <em>tạo</em>, và bị lờ khi <em>sửa</em>.</p>
<p>Thế nên khi tài nguyên bị <em>thay mới</em> (tức là tạo lại), giá trị trong mã quay lại:</p>
<pre><code class="language-bash">terraform plan -var replicas=9 -replace=terraform_data.web</code></pre>
<div class="out">…
  # terraform_data.web will be replaced, as requested
-/+ resource "terraform_data" "web" {
      ~ id     = "0f53ad74-8a08-461f-4b2d-ca84d9357be1" -&gt; (known after apply)
      ~ input  = {
          ~ replicas = "2" -&gt; "9"
            # (1 unchanged attribute hidden)
…</div>
<p><code>replicas</code> từ <code>"2"</code> về <code>"9"</code> của mã. Ngoài đời: đang chạy 12 bản do tự co giãn, máy bị thay, con số rơi về giá trị cũ bạn viết từ lâu. (Quan sát trên 1.5.7 với <code>terraform_data</code>.)</p>

<h3>Bỏ qua quá rộng lúc nào không hay</h3>
<p>Thay dòng bỏ qua bằng <code>ignore_changes = all</code> rồi đổi <code>image</code>:</p>
<div class="out">$ terraform plan -var image=web:2
terraform_data.web: Refreshing state... [id=0f53ad74-8a08-461f-4b2d-ca84d9357be1]

No changes. Your infrastructure matches the configuration.
…</div>
<p><code>all</code> nghĩa là Terraform chỉ còn tạo và xoá, không bao giờ đề nghị sửa nữa. Bản vá bảo mật bạn viết vào mã sẽ không tới được máy, và plan vẫn xanh.</p>
<p>Còn một kiểu rộng ngoài ý muốn: <strong>dùng sai cú pháp</strong>. Cũng tệp đó, nhưng bỏ <code>tomap( )</code> nên <code>input</code> thành object, mà vẫn giữ cách viết dành cho map là <code>ignore_changes = [input["replicas"]]</code>:</p>
<pre><code class="language-text">variable "image" {
  type    = string
  default = "web:1"
}

variable "replicas" {
  type    = string
  default = "2"
}

resource "terraform_data" "web" {
  input = {
    image    = var.image
    replicas = var.replicas
  }

  lifecycle {
    ignore_changes = [input["replicas"]]
  }
}</code></pre>
<p>Apply trong một thư mục mới, rồi chỉ đổi <code>image</code>:</p>
<div class="out">$ terraform plan -var image=web:2
terraform_data.web: Refreshing state... [id=f922297c-007a-b1ec-dac8-e411e768019d]

No changes. Your infrastructure matches the configuration.
…</div>
<p>Ta chỉ xin lờ <code>replicas</code>, mà đổi <code>image</code> cũng bị lờ, và không có lỗi nào báo cho bạn. Bản sửa: thuộc tính của object viết bằng dấu chấm. Trong cùng thư mục đó, đổi đúng một dòng:</p>
<pre><code class="language-text">    ignore_changes = [input.replicas]</code></pre>
<p>Rồi plan hai lần, mỗi lần đổi một thứ. Đổi <code>image</code> (lẽ ra phải thấy):</p>
<div class="out">$ terraform plan -var image=web:2
…
  # terraform_data.web will be updated in-place
  ~ resource "terraform_data" "web" {
        id     = "f922297c-007a-b1ec-dac8-e411e768019d"
      ~ input  = {
          ~ image    = "web:1" -&gt; "web:2"
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - image    = "web:1"
          - replicas = "2"
        } -&gt; (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
…</div>
<p>Đổi <code>replicas</code> (lẽ ra phải lờ):</p>
<div class="out">$ terraform plan -var replicas=9
terraform_data.web: Refreshing state... [id=f922297c-007a-b1ec-dac8-e411e768019d]

No changes. Your infrastructure matches the configuration.
…</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết input["replicas"] cho một object.</strong> Khoá của map viết <code>input["replicas"]</code>, thuộc tính của object viết <code>input.replicas</code>. Trong biểu thức thường Terraform cho đọc object bằng cả hai cách, nên rất dễ tưởng ở đây cũng vậy; nhưng thử trên 1.5.7 với <code>input</code> (kiểu không cố định) của <code>terraform_data</code>, cách viết ngoặc vuông làm cả <code>input</code> bị lờ. Đừng suy ra mọi tài nguyên đều hỏng theo đúng kiểu này. Cách phòng dùng được ở mọi nơi: viết xong <code>ignore_changes</code> thì <strong>plan thử</strong> hai lần, đổi một thứ lẽ ra không được lờ (phải thấy thay đổi) và đổi đúng thứ định lờ (phải ra <code>No changes</code>).</p></div>

<h3>Còn khi ai đó sửa ngoài đời thì sao</h3>
<p><code>terraform_data</code> không có "vật thật" để người khác sửa lén, nên phần này là mô phỏng. Dữ liệu: mã ghi một địa chỉ, ngoài đời một script đã đổi địa chỉ, và có người còn sửa tay TTL (thời gian máy khác được nhớ câu trả lời DNS). Lưu <code>plan.json</code> và <code>bo-qua.mjs</code> cùng thư mục:</p>
<pre><code class="language-json">{
  "resource": "dns.home",
  "ignore_changes": ["content"],
  "code":  { "content": "203.0.113.10", "ttl": 300, "proxied": false },
  "state": { "content": "203.0.113.10", "ttl": 300, "proxied": false },
  "real":  { "content": "203.0.113.77", "ttl": 60,  "proxied": false }
}</code></pre>
<pre><code class="language-javascript">// Quy tắc sửa của ignore_changes, áp lên dữ liệu trong plan.json.
import fs from 'node:fs';

const d = JSON.parse(fs.readFileSync(new URL('./plan.json', import.meta.url), 'utf8'));

function plan(ignored) {
  console.log(&#96;&#92;nignore_changes = [&#36;{ignored.join(', ')}]&#96;);
  let changes = 0;
  for (const key of Object.keys(d.code)) {
    const seen = d.real[key]; // refresh: đọc cái đang có thật
    const wanted = ignored.includes(key) ? seen : d.code[key];
    if (seen !== wanted) {
      changes += 1;
      console.log(&#96;  ~ &#36;{key}: &#36;{seen} -&gt; &#36;{wanted}&#96;);
    } else if (seen !== d.code[key]) {
      console.log(&#96;  . &#36;{key}: stays &#36;{seen} (code says &#36;{d.code[key]}, ignored)&#96;);
    }
  }
  console.log(&#96;  proposed changes: &#36;{changes}&#96;);
}

console.log('MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/language/meta-arguments/lifecycle');
console.log(&#96;resource: &#36;{d.resource}&#96;);
plan([]);
plan(d.ignore_changes);</code></pre>
<div class="out">MÔ PHỎNG (không phải Terraform thật) — quy tắc theo developer.hashicorp.com/terraform/language/meta-arguments/lifecycle
resource: dns.home

ignore_changes = []
  ~ content: 203.0.113.77 -&gt; 203.0.113.10
  ~ ttl: 60 -&gt; 300
  proposed changes: 2

ignore_changes = [content]
  . content: stays 203.0.113.77 (code says 203.0.113.10, ignored)
  ~ ttl: 60 -&gt; 300
  proposed changes: 1</div>
<p>Mô phỏng giữ đúng một quy tắc: đọc thực tế, so với mã, thuộc tính nằm trong danh sách thì không đề xuất sửa. Nó bỏ qua cách provider đọc dữ liệu, giá trị tính toán và việc ghi state. Chú ý <code>ttl</code> vẫn bị kéo về: danh sách hẹp thì drift (thực tế lệch mã) ở chỗ khác vẫn lộ ra. Phát hiện drift học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>.</p>

<h3>Viết cho hạ tầng thật: R2, DNS, máy chủ</h3>
<p>Đây là cách ba quy tắc trông thế nào với provider thật (provider = phần cắm giúp Terraform nói chuyện với từng nhà cung cấp; phiên bản ghim như trong tệp). Lưu hai tệp vào thư mục riêng.</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "1.71.0"
    }
  }
}

provider "cloudflare" {} # CLOUDFLARE_API_TOKEN
provider "hcloud" {}     # HCLOUD_TOKEN</code></pre>
<pre><code class="language-text">variable "account_id" {
  type = string
}

variable "zone_id" {
  type = string
}

variable "home_ip" {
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

# Giữ tệp người dùng tải lên: không được phép mất.
resource "cloudflare_r2_bucket" "media" {
  account_id    = var.account_id
  name          = "labflow-lab-media"
  force_destroy = false

  lifecycle {
    prevent_destroy = true
  }
}

# Giả sử một script ở nhà ghi lại địa chỉ mỗi khi nhà mạng đổi IP.
resource "cloudflare_dns_record" "home" {
  zone_id = var.zone_id
  name    = "home"
  type    = "A"
  content = var.home_ip # chỉ dùng khi tạo bản ghi
  ttl     = 300
  proxied = false

  lifecycle {
    ignore_changes = [content]
  }
}

resource "hcloud_server" "db" {
  name        = "labflow-lab-db"
  server_type = var.server_type
  location    = var.location
  image       = "ubuntu-24.04"
  ssh_keys    = [var.ssh_key_name]

  # Khoá phía nhà cung cấp: chặn xoá từ console/API, không chặn Terraform.
  delete_protection  = true
  rebuild_protection = true

  lifecycle {
    prevent_destroy = true
    ignore_changes  = [ssh_keys]
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải được provider và không dùng tài khoản cloud) — trên máy bạn, cần thấy:</strong> hai tệp mới chỉ qua <code>terraform fmt -check</code>. Hãy dùng token phạm vi hẹp ở zone thử và <code>terraform plan</code> trước; máy chủ <code>hcloud</code> tốn tiền thật nên có thể chỉ dừng ở plan. <strong>Đạt khi:</strong> plan lần đầu chỉ có <code>+</code>; sau khi apply (nếu bạn chọn apply), sửa tay địa chỉ bản ghi <code>home</code> trên trang Cloudflare rồi plan lại thì không có đề nghị đổi <code>content</code>; <code>plan -destroy</code> dừng với <code>Instance cannot be destroyed</code>. Muốn dọn: gỡ <code>prevent_destroy</code>, rồi mới destroy; theo tài liệu, provider <code>hcloud</code> tự mở khoá <code>delete_protection</code> khi chính nó xoá.</p></div>
<ul>
<li><strong>Bucket R2:</strong> <code>force_destroy = false</code> là mặc định của provider bản 5.30.0: bucket còn tệp thì xoá thất bại. Đặt <code>true</code> là cho phép xoá sạch mọi object (tệp) trước khi xoá bucket, và xoá là vĩnh viễn. Điều kiện: tài liệu ghi giá trị này được <strong>đọc từ state</strong>, nên phải đặt <code>true</code> và <strong>apply trước</strong>, rồi mới destroy; chỉ sửa mã rồi destroy ngay thì chưa có tác dụng.</li>
<li><strong>Bản ghi DNS:</strong> chỉ lờ <code>content</code>. <code>ttl</code> và <code>proxied</code> vẫn do mã giữ.</li>
<li><strong>Máy chủ:</strong> tài liệu provider <code>hcloud</code> ghi rằng đổi <code>ssh_keys</code> sau khi tạo sẽ đòi xoá và tạo lại máy, và gợi ý đúng <code>ignore_changes = [ssh_keys]</code>. Thêm bớt khoá sau đó là việc của công cụ cấu hình (Ansible, chương 7). <code>delete_protection</code> là khoá ở <em>phía nhà cung cấp</em>: nó chặn người bấm xoá trên console hay gọi API. Nó <strong>không chặn Terraform</strong>: tài liệu provider ghi rõ provider sẽ tự mở khoá khi Terraform xoá. Vì vậy cần cả hai: <code>prevent_destroy</code> cho đường Terraform, <code>delete_protection</code> cho đường ngoài Terraform.</li>
<li><strong>Tên máy:</strong> tài liệu ghi <code>name</code> phải duy nhất trong một dự án, nên muốn <code>create_before_destroy</code> thì tên phải đổi theo phiên bản.</li>
</ul>

<h3>Dùng có chừng mực</h3>
<table>
<thead><tr><th>Quy tắc</th><th>Nên dùng cho</th><th>Đừng dùng khi</th><th>Không che được</th></tr></thead>
<tbody>
<tr><td><code>prevent_destroy</code></td><td>CSDL, ổ dữ liệu, bucket người dùng, bucket state</td><td>Môi trường tạm cần huỷ thường xuyên</td><td>Khối hay module bị gỡ; xoá tay trên console; xoá dữ liệu bên trong</td></tr>
<tr><td><code>create_before_destroy</code></td><td>Thứ không giữ dữ liệu, cho phép hai bản song song</td><td>Tên hay địa chỉ phải duy nhất mà bạn không đổi được</td><td>Kiểm sức khoẻ, chuyển lưu lượng</td></tr>
<tr><td><code>ignore_changes</code></td><td>Đúng một vài thuộc tính có chủ khác, ghi rõ ai</td><td>Để dập một plan "lạ" mà chưa hiểu nguyên nhân</td><td>Việc ai đó đổi thuộc tính ấy thành giá trị nguy hiểm</td></tr>
</tbody>
</table>
<p>Một mẹo giữ kỷ luật: mỗi dòng <code>lifecycle</code> đi kèm một comment trả lời "vì sao" và "ai sở hữu". Tìm tất cả trong repo bằng một lệnh:</p>
<pre><code class="language-bash">grep -rnE 'prevent_destroy|create_before_destroy|ignore_changes' --include='*.tf' .</code></pre>
<p>Trên Terraform mới hơn (tài liệu bản 1.17), <code>lifecycle</code> còn có thêm tuỳ chọn khác như <code>destroy</code> và <code>action_trigger</code>. Máy soạn không có nên bài không dạy; gặp trong dự án thì đọc tài liệu đúng phiên bản.</p>

<h3>Góc kẻ xấu, và những gì chốt không đỡ nổi</h3>
<p><strong>Nếu người có quyền mở PR muốn phá?</strong> Để gỡ chốt, họ không cần quyền nào trên cloud: bỏ dòng <code>prevent_destroy</code> và đổi luôn thứ gây xoá, lẫn trong một PR dài. PR được gộp thì pipeline (chuỗi bước tự động chạy plan và apply) xoá hộ bằng quyền của chính nó.</p>
<p><strong>Một kiểu khác: người đã có quyền sửa tường lửa trên console</strong> (trang quản trị của nhà cung cấp). Họ đưa được <code>ignore_changes = all</code> vào luật tường lửa trong mã, rồi dùng nó để che thay đổi tay: mở cổng trên console, và từ đó plan không đề nghị đóng lại. Dòng <code>lifecycle</code> không cho họ thêm quyền trên cloud, nó chỉ giấu việc họ làm.</p>
<p>Phòng cả hai: bắt buộc người sở hữu duyệt thư mục dữ liệu và mạng (CODEOWNERS), soi diff mọi dòng <code>lifecycle</code>, cấp quyền hẹp cho cả token apply lẫn người dùng console, và để máy kiểm plan trước khi apply.</p>
<p>Trong vụ GitLab.com ngày 31/01/2017, dữ liệu CSDL chính bị xoá nhầm khi đang xử lý sự cố, và nhiều cơ chế sao lưu không chạy như tưởng (postmortem chính thức ở cuối bài). Một chốt trong mã Terraform không đứng ở đường đó: lệnh gõ trên máy chủ không đi qua plan. Lớp cuối cùng luôn là bản sao lưu đã thử phục hồi.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Review PR + plan</span><span class="lz-v">Người nhìn thấy dòng to destroy trước khi nó xảy ra</span></div>
<div class="lz-layer"><span class="lz-k">prevent_destroy</span><span class="lz-v">Chặn plan, khi khối còn trong mã</span></div>
<div class="lz-layer"><span class="lz-k">Chốt của nhà cung cấp</span><span class="lz-v">Chặn xoá từ console hay API; có provider tự mở khoá khi Terraform xoá</span></div>
<div class="lz-layer"><span class="lz-k">Quyền hẹp</span><span class="lz-v">Token không xoá được thứ không cần xoá</span></div>
<div class="lz-layer"><span class="lz-k">Sao lưu đã phục hồi thử</span><span class="lz-v">Lớp duy nhất trả lại dữ liệu</span></div>
</div>

<h3>Với cuongthai.com thì sao</h3>
<div class="note-ct"><p>cuongthai.com chạy Docker Compose trên một VPS, PostgreSQL nằm trên chính máy đó, ảnh và video ở R2. Hôm nay việc "đừng xoá nhầm" dựa vào thói quen và script tay. Ba quy tắc này chỉ có tác dụng với thứ <em>Terraform quản</em>: nếu sau này đưa bucket R2 và bản ghi DNS vào Terraform, đặt <code>prevent_destroy</code> cho bucket là đáng. Nó không che được volume Docker (<code>docker compose down -v</code> xoá volume có tên mà chẳng hỏi Terraform).</p>
<p>Hai chuyện thật cho thấy ranh giới. Ngày 10/10/2026, chạy test ở máy cá nhân bằng khoá R2 thật làm rác test nằm trên bucket production, phải dọn tay 98 tệp: <code>prevent_destroy</code> không liên quan, vì nó bảo vệ <em>cái bucket</em> chứ không bảo vệ nội dung; cách sửa đã làm là hộp cát lưu trữ cho môi trường không phải production. Ngày 18/08/2026, build, đẩy, tráo đều xanh rồi backend khởi động lại vô tận, API trả 502 khoảng bảy phút: giống kịch bản "chuyển trước khi khoẻ". Bài học chung là phải có phép kiểm bản mới <em>trước khi</em> bỏ bản cũ.</p>
<p><strong>Khi nào chưa cần:</strong> một VPS không thay mới thường xuyên thì <code>create_before_destroy</code> gần như không có chỗ dùng; muốn có hai bản song song bạn phải trả tiền cho máy thứ hai và có thứ chuyển hướng.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Tài nguyên giữ dữ liệu có <code>prevent_destroy</code> cộng chốt của nền tảng, và thường ở state riêng với phần hay đổi.</li>
<li>Gỡ chốt là một PR riêng, có lý do, có người duyệt; không gộp với việc khác.</li>
<li>Plan đính vào PR; người duyệt tìm <code>destroy</code>, <code>-/+</code>, <code>+/-</code>, <code>deposed</code> trước.</li>
<li>Mỗi <code>ignore_changes</code> ghi rõ hệ thống nào sở hữu thuộc tính; định kỳ xem còn đúng không.</li>
<li>Thấy <code>deposed</code> sau một lần apply hỏng: đừng sửa state bằng tay, báo người phụ trách, đọc plan kế tiếp.</li>
</ul>
<p>Tuần đầu intern ở dự án outsourcing, bạn dễ gặp nhất là <code>Instance cannot be destroyed</code> khi sửa một dòng "vô hại". Đừng xoá chốt cho hết lỗi. Hãy tìm thuộc tính nào đòi thay mới (cách đọc ở bài 2.4) rồi hỏi người phụ trách.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "prevent_destroy làm gì? Có chắc không mất tài nguyên không?"</strong><br>Mẫu: "Nó làm plan nào định xoá tài nguyên đó bị lỗi, kể cả thay mới và destroy. Không chắc: gỡ cả khối resource hoặc gỡ module thì chốt mất theo, và xoá tay trên console (trang quản trị) không qua Terraform."<br><em>Đào sâu:</em> "Vì sao gỡ khối thì mất?" Vì chốt được đọc từ cấu hình, không ghi vào state.<br><em>Lỗi hay gặp:</em> "có nó rồi thì không cần sao lưu".</p>
<p><strong>2 (intern → 1 năm). "create_before_destroy có cho zero downtime không?"</strong><br>Mẫu: "Chỉ đảo thứ tự. Còn cần tên không đụng, phép kiểm sức khoẻ, thứ chuyển lưu lượng và cách xử lý dữ liệu."<br><em>Đào sâu:</em> "Vì sao nó không phải mặc định?" Nhiều loại đối tượng buộc tên duy nhất hoặc không cho hai bản cùng tồn tại.<br><em>Lỗi hay gặp:</em> quên rằng nó lan sang tài nguyên phụ thuộc và làm provisioner lúc xoá không chạy.</p>
<p><strong>3 (1–2 năm). "Plan cứ đòi sửa lại một nhãn do hệ thống khác gắn. Xử lý sao?"</strong><br>Mẫu: "Xác nhận ai sở hữu nhãn đó, rồi ignore đúng khoá đó, ghi comment, và thử đổi thứ khác để chắc plan còn thấy."<br><em>Đào sâu:</em> "Vì sao không dùng all?" Vì mọi thay đổi trong mã, kể cả bản vá, sẽ không được áp.<br><em>Lỗi hay gặp:</em> nghĩ ignore_changes chỉ lờ thay đổi từ bên ngoài.</p>
<p><strong>4 (3+ năm). "Thiết kế việc bảo vệ một CSDL production quản bằng Terraform."</strong><br>Mẫu: "State tầng dữ liệu tách riêng, prevent_destroy, chốt xoá của nhà cung cấp, quyền apply hẹp, policy chặn plan có destroy ở tầng này, sao lưu có diễn tập phục hồi."<br><em>Đào sâu:</em> "Lớp nào còn tác dụng khi ai đó xoá module?" Quyền hẹp, policy trên plan và sao lưu. Chốt của nhà cung cấp thì phải xem nó có chặn được chính Terraform không (của hcloud là không).<br><em>Lỗi hay gặp:</em> kể một lớp duy nhất.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm thí nghiệm <code>chan</code>. Sau đó xoá ba dòng khối <code>lifecycle</code> và chạy <code>terraform plan -var pg_major=17</code>.</li>
<li>Trong <code>boqua</code>, đổi thành <code>ignore_changes = [input["image"]]</code> (thư mục mới hoặc <code>terraform destroy</code> rồi apply lại), chạy plan với <code>-var replicas=9 -var image=web:2</code>.</li>
<li>Trong <code>lan</code>, apply <code>image=web:broken</code> và chỉ ra dòng nào trong state là deposed.</li>
<li>Viết bảng cho LabFlow (đặt phòng lab, mượn thiết bị): CSDL, bucket ảnh, bản ghi DNS, máy chạy app; mỗi thứ dùng quy tắc nào, hoặc không dùng, và vì sao.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 ra <code>Plan: 1 to add, 0 to change, 1 to destroy.</code>; bước 2 ra <code>Plan: 0 to add, 1 to change, 0 to destroy.</code> và chỉ <code>replicas</code> đổi; bước 3 thấy hai dòng <code>deposed</code>; bước 4 có ít nhất một tài nguyên bạn quyết định không đặt quy tắc nào, kèm lý do.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">lifecycle (vòng đời)</span><span class="v">Khối trong resource đổi cách Terraform tạo, sửa, xoá nó.</span></div>
<div class="kv"><span class="k">prevent_destroy (chặn xoá)</span><span class="v">Plan định xoá thì lỗi, chừng nào khối còn trong cấu hình.</span></div>
<div class="kv"><span class="k">create_before_destroy (tạo trước xoá sau)</span><span class="v">Dấu <code>+/-</code>; lan sang tài nguyên phụ thuộc.</span></div>
<div class="kv"><span class="k">ignore_changes (bỏ qua thay đổi)</span><span class="v">Thuộc tính liệt kê chỉ được dùng lúc tạo, không dùng lúc sửa.</span></div>
<div class="kv"><span class="k">deposed (bản bị truất chỗ)</span><span class="v">Bản cũ còn trong state, chờ xoá sau khi thay.</span></div>
<div class="kv"><span class="k">postcondition (điều kiện sau)</span><span class="v">Phép kiểm chạy sau khi tạo; sai thì dừng.</span></div>
<div class="kv"><span class="k">downtime (thời gian ngừng phục vụ)</span><span class="v">Khoảng người dùng gửi request mà không được trả lời đúng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>prevent_destroy</code> chặn cả lượt plan, nhưng sống trong mã: gỡ khối hay gỡ module là mất.</li>
<li>Các cài đặt <code>lifecycle</code> chỉ nhận giá trị viết thẳng, không nhận biến.</li>
<li><code>create_before_destroy</code> chỉ đảo thứ tự; cần tên không đụng, kiểm sức khoẻ và chuyển hướng mới gần được không downtime.</li>
<li>Nó lan sang phụ thuộc, được ghi vào state, và làm provisioner lúc xoá không chạy.</li>
<li><code>ignore_changes</code> lờ cả thay đổi do bạn viết; liệt kê hẹp, rồi plan thử để kiểm.</li>
<li>Không quy tắc nào thay được review, quyền hẹp và sao lưu đã phục hồi thử.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Terraform — lifecycle meta-argument</span><span class="lc-sub">Định nghĩa chính thức và giới hạn của từng quy tắc.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/resources/terraform-data" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Terraform — terraform_data</span><span class="lc-sub">Tài nguyên đóng thế dùng trong mọi thí nghiệm của bài.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Provider Cloudflare</span><span class="lc-sub">Tra cloudflare_r2_bucket và cloudflare_dns_record đúng phiên bản bạn ghim.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — postmortem sự cố CSDL 31/01/2017</span><span class="lc-sub">Vì sao sao lưu chỉ có giá trị khi đã diễn tập phục hồi.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — 🧪 Lab 3: from “apply twice” to one clean apply + project milestone 3|||3.5 — 🧪 Lab 3: từ “apply hai lần mới xanh” tới dựng một lượt + 🛠 Mốc dự án 3",
      slug: "iac-3-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Gộp cả chương 3 vào một cấu hình đã apply: for_each không xoá gì, viết đúng phụ thuộc, hai môi trường, chốt lifecycle có phép thử, rồi sinh nhiều bản ghi DNS cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · Chapter 3 lab + Project milestone 3</span>
<h2>“Just apply twice and it turns green” is a bug, not a trick: fix it in four pull requests without losing a resource</h2>
<p class="lead">You inherit a configuration that uses <code>count</code>, misses dependencies, has a single environment and no guardrails. This lab combines all of chapter 3: typed and validated variables, <code>for_each</code>, the dependency graph, and <code>lifecycle</code> rules. By the end you can prove by machine that your configuration builds from nothing in one apply and refuses the dangerous changes.</p>

<h3>Context: the club’s event sign-up site</h3>
<p>This is an invented situation. A university club has an event sign-up site: a few subdomains, a database, an image store and a web application. Earlier students left a Terraform file with a note: “The first run reports an error, just apply once more and it goes green”. Your mentor asks you to add a test environment (dev) and make sure nobody can delete data by accident.</p>
<p>Everyday picture: a car that needs two tries to start still drives, until the day you need it to start immediately. For infrastructure, “that day” is when the server dies and you rebuild from nothing.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3 — Variables, outputs and modules</a>: a <code>variable</code> is a parameter, a <code>.tfvars</code> file holds the values of one environment, and <code>for_each</code> identifies resources by key. This lab does not teach them again; it makes you use them on a configuration that is <em>already applied</em>, where a mistake means deleting the wrong thing.</p></div>
<table><thead><tr><th>Lesson in chapter 3</th><th>Where the lab uses it</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1 — Input variables</a></td><td>PR 3: types, <code>validation</code>, <code>sensitive</code>, one tfvars <em>and</em> one state (Terraform’s record of what it manages) per environment</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2 — count, for_each</a></td><td>PR 1: <code>flatten</code>, stable keys, <code>moved</code> blocks; PR 3: the conditional operator</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3 — Dependencies</a></td><td>PR 2: implicit references, <code>depends_on</code>, reading <code>terraform graph</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4 — lifecycle</a></td><td>PR 4: <code>prevent_destroy</code>, <code>create_before_destroy</code>, <code>ignore_changes</code></td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Start</span><span class="lz-t">Reproduce the bug</span><span class="lz-d">Apply fails, apply again succeeds. Keep the evidence.</span></div>
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">count to for_each</span><span class="lz-d">Addresses change, infrastructure does not.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Write the real dependencies</span><span class="lz-d">Build from nothing in one run.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Variables and environments</span><span class="lz-d">dev and prod, the secret leaves the code.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">Lifecycle guards</span><span class="lz-d">Dangerous changes are refused.</span></div>
<div class="lz-step"><span class="lz-k">Milestone 3</span><span class="lz-t">Your topic</span><span class="lz-d">Many DNS records from one map.</span></div>
</div>
<p>A <strong>pull request</strong> (PR, a proposal to merge changes so someone else sees them first) in this lab is one commit plus a three-line note: what changed, what the <code>plan</code> (the preview of changes) says, and how to go back.</p>

<h3>The task and the requirements</h3>
<ol>
<li>Run the starter code and record where the first apply fails, and what the plan does when you remove a host name from the middle of the list.</li>
<li>PR 1: DNS records use <code>for_each</code> over a map built from <code>services</code> (each service has several names). Keys look like <code>service/name</code>. The plan must be <code>0 to add, 0 to change, 0 to destroy</code>.</li>
<li>PR 2: <code>node canh.mjs</code> passes all six edge rules and <code>node dung-moi.mjs</code> prints <code>PASS</code>.</li>
<li>PR 3: there are <code>env/prod.tfvars</code> and <code>env/dev.tfvars</code> with one state each; the four wrong inputs in <code>bad/</code> are rejected; the password is in no <code>.tf</code> or <code>.tfvars</code> file of the repository (code store).</li>
<li>PR 4: <code>node thu.mjs</code> prints <code>all 9 cases pass</code>.</li>
<li>You read the plan before every apply. No state or plan file gets into Git.</li>
</ol>
<p><strong>Limits:</strong> no cloud account needed. <code>terraform_data</code> is a built-in resource that only records values in state; here it plays the DNS records, database, image store and application. <code>clb.example</code> and the <code>203.0.113.x</code> addresses are reserved for documentation and point at nobody. The lab password is a fake string.</p>

<h3>Preparation</h3>
<p>You need the lab from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, plus Node 22 or newer, Git and <code>jq</code> (a JSON reader). On Windows, work inside WSL2 (Linux running inside Windows). The outputs below come from this version on macOS arm64; your IDs and some line order will differ.</p>
<div class="out">$ terraform version
Terraform v1.5.7
on darwin_arm64</div>
<pre><code class="language-bash">mkdir -p iac-lab/lab3/scripts iac-lab/lab3/bad iac-lab/lab3/env &amp;&amp; cd iac-lab/lab3</code></pre>
<p>Every command below runs inside <code>iac-lab/lab3</code>. Put these lines in <code>.gitignore</code> (the list of files Git skips):</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan
tfplan
.run/
.fresh-*/
terraform.tfvars</code></pre>

<h3>Starter code</h3>
<p>Save <code>main.tf</code>. Keep the odd-looking parts as they are:</p>
<pre><code class="language-text"># Written in a hurry. "Just apply twice and it turns green."
variable "names" {
  type    = list(string)
  default = ["@", "www", "api", "ssh"]
}

variable "db_password" {
  type = string
}

resource "terraform_data" "record" {
  count = length(var.names)

  input = {
    fqdn    = var.names[count.index] == "@" ? "clb.example" : "&#36;{var.names[count.index]}.clb.example"
    type    = "A"
    content = "203.0.113.50"
    proxied = true
    ttl     = 1
  }
}

resource "terraform_data" "db" {
  input            = { name = "clb-db", engine = "postgres-16" }
  triggers_replace = "postgres-16"
}

resource "terraform_data" "schema" {
  provisioner "local-exec" {
    command = "node scripts/schema.mjs"
  }
}

resource "terraform_data" "seed" {
  provisioner "local-exec" {
    command = "node scripts/seed.mjs"
  }
}

resource "terraform_data" "media" {
  input            = "clb-media"
  triggers_replace = "clb-media"

  depends_on = [terraform_data.seed] # "to be safe"
}

resource "terraform_data" "app" {
  input = {
    name     = "clb-web"
    db_host  = "clb-db"
    bucket   = terraform_data.media.output
    replicas = 2
  }
}</code></pre>
<p>The <code>terraform.tfvars</code> file (values loaded automatically) has one line:</p>
<pre><code class="language-text">db_password = "demo-only-clb-password"</code></pre>
<p>Two scripts stand in for two real jobs: create the tables, then insert the first rows. <code>provisioner "local-exec"</code> runs a command on the applying machine when a resource is created; we borrow it only to have “a job that takes time”. <code>scripts/schema.mjs</code>:</p>
<pre><code class="language-javascript">// Pretend to create the database tables. It takes a moment, like a real migration.
import fs from 'node:fs';
await new Promise((r) =&gt; setTimeout(r, 1500));
fs.mkdirSync('.run', { recursive: true });
fs.writeFileSync('.run/schema.ok', 'tables created&#92;n');</code></pre>
<p><code>scripts/seed.mjs</code>:</p>
<pre><code class="language-javascript">// Pretend to insert the first rows. It needs the tables to exist.
import fs from 'node:fs';
if (!fs.existsSync('.run/schema.ok')) {
  console.log('seed: no tables yet, cannot insert');
  process.exit(1);
}
console.log('seed: rows inserted');</code></pre>
<pre><code class="language-bash">terraform init
terraform apply        # read the plan, type yes</code></pre>
<div class="out">Plan: 9 to add, 0 to change, 0 to destroy.
terraform_data.seed: Creating...
terraform_data.schema: Creating...
terraform_data.db: Creating...
terraform_data.record[3]: Creating...
terraform_data.seed: Provisioning with 'local-exec'...
terraform_data.db: Creation complete after 0s [id=c1100677-55a1-7f4b-7479-e24753c947e6]
terraform_data.record[2]: Creating...
terraform_data.record[0]: Creating...
terraform_data.record[1]: Creating...
terraform_data.seed (local-exec): Executing: ["/bin/sh" "-c" "node scripts/seed.mjs"]
terraform_data.schema: Provisioning with 'local-exec'...
terraform_data.schema (local-exec): Executing: ["/bin/sh" "-c" "node scripts/schema.mjs"]
terraform_data.record[1]: Creation complete after 0s [id=374ec579-ac0f-b3e8-2cbb-666382ca8cb7]
terraform_data.record[3]: Creation complete after 0s [id=f4bade5a-86d4-00ff-422a-fa9d2901e210]
terraform_data.record[2]: Creation complete after 0s [id=007fbdb4-7e56-c6fa-855e-2f3921ec07fc]
terraform_data.record[0]: Creation complete after 0s [id=289fa7bb-711b-7b89-f99b-09b80dd14464]
terraform_data.seed (local-exec): seed: no tables yet, cannot insert
terraform_data.schema: Creation complete after 2s [id=59d6ba62-7c82-c61d-2ed3-c354daede30c]

Error: local-exec provisioner error

  with terraform_data.seed,
  on main.tf line 35, in resource "terraform_data" "seed":
  35:   provisioner "local-exec" {

Error running command 'node scripts/seed.mjs': exit status 1. Output: seed:
no tables yet, cannot insert

[exit 1]</div>
<p>Terraform starts <code>seed</code> at the same time as <code>schema</code>. <code>seed</code> finds no tables and fails. Now follow the “note”:</p>
<div class="out">  # terraform_data.seed is tainted, so must be replaced
-/+ resource "terraform_data" "seed" {
      ~ id = "ce2f453e-5b27-4010-2b58-a4ae4bd7a7c8" -&gt; (known after apply)
    }

Plan: 3 to add, 0 to change, 1 to destroy.
…
Apply complete! Resources: 3 added, 0 changed, 1 destroyed.</div>
<p>Green. But nothing was fixed: <code>seed</code> was marked <em>tainted</em> (broken, to be redone), and on the second run <code>schema.ok</code> was already on disk. Next, try removing <code>www</code> from the middle of the list without editing a file:</p>
<pre><code class="language-bash">terraform plan -var 'names=["@","api","ssh"]'</code></pre>
<div class="out">…
  # terraform_data.record[1] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "374ec579-ac0f-b3e8-2cbb-666382ca8cb7"
      ~ input  = {
          ~ fqdn    = "www.clb.example" -&gt; "api.clb.example"
…
  # terraform_data.record[2] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "007fbdb4-7e56-c6fa-855e-2f3921ec07fc"
      ~ input  = {
          ~ fqdn    = "api.clb.example" -&gt; "ssh.clb.example"
…
  # terraform_data.record[3] will be destroyed
  # (because index [3] is out of range for count)
…
Plan: 0 to add, 2 to change, 1 to destroy.</div>
<p>You only wanted to drop one name. The plan edits two other records and destroys <code>ssh</code>, because <code>count</code> identifies by position.</p>

<h3>Three graders (given to you)</h3>
<p>You do not write these files. They sit next to <code>main.tf</code>. <code>dung-moi.mjs</code> copies the code (not the state) to a temporary folder and applies <strong>once</strong>:</p>
<pre><code class="language-javascript">// Can this folder be built from nothing, in ONE apply?
// Copies the code (not the state) to a throw-away folder. Usage: node dung-moi.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const dir = fs.mkdtempSync('.fresh-');
for (const f of fs.readdirSync('.')) {
  if (f.endsWith('.tf') || f === 'terraform.tfvars' || f === 'env' || f === 'scripts') {
    fs.cpSync(f, &#96;&#36;{dir}/&#36;{f}&#96;, { recursive: true });
  }
}

const env = { ...process.env };
delete env.TF_DATA_DIR;
env.TF_VAR_db_password ??= 'lab-only-clb-Passw0rd-01'; // fake value for the lab
const tf = (...args) =&gt; spawnSync('terraform', [...args, '-no-color'], { cwd: dir, encoding: 'utf8', env });

tf('init');
const vars = fs.existsSync(&#96;&#36;{dir}/env/prod.tfvars&#96;) ? ['-var-file=env/prod.tfvars'] : [];
const r = tf('apply', '-auto-approve', '-input=false', ...vars);
const text = &#96;&#36;{r.stdout}&#36;{r.stderr}&#96;;
for (const line of text.split('&#92;n')) {
  if (/^(Apply complete|Error:)|^terraform_data&#92;.&#92;w+ &#92;(local-exec&#92;): seed/.test(line)) console.log(line);
}
console.log(r.status === 0 ? 'PASS: built from nothing in one apply' : &#96;FAIL: apply exit &#36;{r.status}&#96;);
fs.rmSync(dir, { recursive: true, force: true });
process.exitCode = r.status === 0 ? 0 : 1;</code></pre>
<p><code>canh.mjs</code> reads the graph and asks “does A really wait for B?”:</p>
<pre><code class="language-javascript">// Does the dependency graph say what we mean?
// Usage: terraform graph | node canh.mjs
import fs from 'node:fs';

const clean = (s) =&gt; s.replace(/^&#92;[root&#92;] /, '').replace(/ &#92;(expand&#92;)$/, '');
const edges = new Map();
for (const [, a, b] of fs.readFileSync(0, 'utf8').matchAll(/"([^"]+)" -&gt; "([^"]+)"/g)) {
  if (!edges.has(clean(a))) edges.set(clean(a), []);
  edges.get(clean(a)).push(clean(b));
}

// Terraform drops edges that another path already implies, so follow whole paths.
function needs(from, to, seen = new Set()) {
  for (const next of edges.get(from) ?? []) {
    if (next === to) return true;
    if (!seen.has(next) &amp;&amp; needs(next, to, seen.add(next))) return true;
  }
  return false;
}

const rules = [
  ['schema', 'db', true],
  ['seed', 'schema', true],
  ['app', 'db', true],
  ['app', 'seed', true],
  ['record', 'app', true],
  ['media', 'seed', false],
];

let failed = 0;
for (const [a, b, wanted] of rules) {
  const ok = needs(&#96;terraform_data.&#36;{a}&#96;, &#96;terraform_data.&#36;{b}&#96;) === wanted;
  if (!ok) failed += 1;
  console.log(&#96;&#36;{ok ? 'ok ' : 'BAD'} &#36;{a.padEnd(6)} &#36;{wanted ? 'must wait for    ' : 'must not wait for'} &#36;{b}&#96;);
}
console.log(failed ? &#96;&#36;{failed} edge rule(s) broken&#96; : 'the graph says what we mean');
process.exitCode = failed ? 1 : 0;</code></pre>
<p>Newer Terraform versions simplify the graph by default (see lesson 3.3); if <code>canh.mjs</code> gives a different result, use <code>terraform graph -type=plan</code>. This lesson was not tried on a newer version. Run both tools on the starter code:</p>
<pre><code class="language-bash">node dung-moi.mjs
terraform graph | node canh.mjs</code></pre>
<div class="out">$ node dung-moi.mjs
terraform_data.seed (local-exec): seed: no tables yet, cannot insert
Error: local-exec provisioner error
FAIL: apply exit 1
[exit 1]
$ terraform graph | node canh.mjs
BAD schema must wait for     db
BAD seed   must wait for     schema
BAD app    must wait for     db
ok  app    must wait for     seed
BAD record must wait for     app
BAD media  must not wait for seed
5 edge rule(s) broken
[exit 1]</div>
<p>Look closely at <code>ok app must wait for seed</code>. It passes <em>by luck</em>: <code>app</code> references <code>media</code>, and <code>media</code> has a “to be safe” <code>depends_on</code> on <code>seed</code>. That is exactly the last rule reporting <code>BAD</code>. Now commit the starter: <code>git init -b main &amp;&amp; git add -A &amp;&amp; git commit -m starter</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — testing “does it build” in the folder you already applied.</strong> There the state still remembers the resources and the disk still has <code>.run/schema.ok</code>. A clean plan says nothing about rebuild day. Avoid it: test from a copy with no state and no leftover files, as <code>dung-moi.mjs</code> does (for real infrastructure that means a temporary environment, chapter 10).</p></div>

<h3>PR 1 — from count to for_each, nothing changes in the real world</h3>
<p>The rule of a <strong>refactor</strong> PR (rearranging code without changing behaviour): infrastructure stays the same. Your work:</p>
<ul>
<li>A <code>services</code> variable of type <code>map(object)</code>: <code>web</code> has two names, <code>@</code> (the domain itself) and <code>www</code>; <code>api</code> and <code>ssh</code> have one each.</li>
<li>Use <code>flatten</code> (turn nested lists into one) and a <code>for</code> expression to get a map keyed <code>web/@</code>, <code>web/www</code>, <code>api/api</code>, <code>ssh/ssh</code>.</li>
<li>Keep today’s values, including <code>ssh</code> being <code>proxied</code> (routed through the Cloudflare proxy, a middle station). Do not fix bugs in this PR.</li>
<li>Put the record part in <code>records.tf</code>; the other resources stay in <code>main.tf</code>.</li>
</ul>
<p>When it is written, run <code>terraform plan</code>. You will almost certainly see:</p>
<div class="out">…
Plan: 4 to add, 0 to change, 4 to destroy.</div>
<p><code>record[0]</code> and <code>record["web/@"]</code> are two unrelated <strong>addresses</strong> (the name state uses for one object). <strong>Do not apply.</strong> Write <code>moved</code> blocks in <code>moved.tf</code>; before writing them, use <code>terraform state show 'terraform_data.record[1]'</code> to learn which number is which name.</p>
<div class="out">…
  # terraform_data.record[2] has moved to terraform_data.record["api/api"]
    resource "terraform_data" "record" {
        id     = "007fbdb4-7e56-c6fa-855e-2f3921ec07fc"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.record[3] has moved to terraform_data.record["ssh/ssh"]
    resource "terraform_data" "record" {
        id     = "f4bade5a-86d4-00ff-422a-fa9d2901e210"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.record[0] has moved to terraform_data.record["web/@"]
    resource "terraform_data" "record" {
        id     = "289fa7bb-711b-7b89-f99b-09b80dd14464"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.record[1] has moved to terraform_data.record["web/www"]
    resource "terraform_data" "record" {
        id     = "374ec579-ac0f-b3e8-2cbb-666382ca8cb7"
        # (2 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.</div>
<pre><code class="language-bash">terraform plan -out=tfplan     # must be exactly 0 / 0 / 0
terraform apply tfplan
git add -A &amp;&amp; git commit -m "PR 1: for_each over a flattened map"</code></pre>

<h3>PR 2 — write the real dependencies</h3>
<p>For every <code>BAD</code> rule ask one question: <em>does the later one use a value of the earlier one?</em></p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">It uses a value</span><span class="lz-v">Reference it (<code>type.name.attribute</code>). The edge appears and the value follows.</span></div>
<div class="lz-layer"><span class="lz-k">No value, but it must wait</span><span class="lz-v"><code>depends_on</code> with one comment line saying why.</span></div>
<div class="lz-layer"><span class="lz-k">No need to wait</span><span class="lz-v">Delete the “to be safe” <code>depends_on</code>.</span></div>
</div>
<p>After the fix:</p>
<div class="out">$ terraform graph | node canh.mjs
ok  schema must wait for     db
ok  seed   must wait for     schema
ok  app    must wait for     db
ok  app    must wait for     seed
ok  record must wait for     app
ok  media  must not wait for seed
the graph says what we mean
$ node dung-moi.mjs
terraform_data.seed (local-exec): seed: rows inserted
Apply complete! Resources: 9 added, 0 changed, 0 destroyed.
PASS: built from nothing in one apply</div>
<p>The plan on the running infrastructure is tiny:</p>
<div class="out">…
  # terraform_data.schema will be updated in-place
  ~ resource "terraform_data" "schema" {
        id     = "59d6ba62-7c82-c61d-2ed3-c354daede30c"
      + input  = "clb-db"
      + output = (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p><code>depends_on</code>, and swapping a hard-coded string for a reference with the same value, produce no lines at all. <code>schema</code> only gains an <code>input</code>, and its <code>local-exec</code> command <strong>does not run again</strong>, because provisioners run only at creation. Do not assume that fixing a dependency re-runs a migration (a change to table structure). Apply and commit.</p>
<p>Here is the part of <code>terraform graph</code> after PR 2 that talks about resources (read <code>"A" -&gt; "B"</code> as “A needs B”):</p>
<div class="out">…
		"[root] terraform_data.app (expand)" -&gt; "[root] terraform_data.media (expand)"
		"[root] terraform_data.app (expand)" -&gt; "[root] terraform_data.seed (expand)"
		"[root] terraform_data.db (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
		"[root] terraform_data.media (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
		"[root] terraform_data.record (expand)" -&gt; "[root] local.records (expand)"
		"[root] terraform_data.record (expand)" -&gt; "[root] terraform_data.app (expand)"
		"[root] terraform_data.schema (expand)" -&gt; "[root] terraform_data.db (expand)"
		"[root] terraform_data.seed (expand)" -&gt; "[root] terraform_data.schema (expand)"
…</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">db · media</div><div class="lz-nsub">Need nobody. Run first, together.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">schema needs db</div><div class="lz-nsub">Implicit edge: its input references the database name.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">seed needs schema</div><div class="lz-nsub">depends_on: what it needs is a file on disk, not a value.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">app needs seed, db, media</div><div class="lz-nsub">Two edges from references, one from depends_on. app → db is not printed because seed already implies it.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">record needs app</div><div class="lz-nsub">Do not publish a name before something answers.</div></div></div>
</div>
<div class="note-ct"><p>cuongthai.com hit exactly this kind of ordering bug without using Terraform: on 03/07/2026 two deploy processes triggered by a push to <code>main</code> raced each other, and the feed returned error 500 because the database schema (table structure) lagged behind the new Docker image. The fix was to remove deploy-on-push and deploy only with a hand-run script with a fixed order. The Terraform graph keeps order <em>inside one apply</em>; it does not stop two runs from overlapping (that is the job of state locking, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>).</p></div>

<h3>PR 3 — typed variables, two environments, the secret moves out</h3>
<p>Dev uses the domain <code>dev.clb.example</code>, runs one copy and has no SSH. These two value files are <em>data given by the task</em>. <code>env/prod.tfvars</code>:</p>
<pre><code class="language-text">environment = "prod"
zone        = "clb.example"
server_ip   = "203.0.113.50"
image_tag   = "v1"

services = {
  web = { hosts = ["@", "www"] }
  api = { hosts = ["api"] }
  ssh = { hosts = ["ssh"], proxied = false }
}</code></pre>
<p><code>env/dev.tfvars</code>:</p>
<pre><code class="language-text">environment = "dev"
zone        = "dev.clb.example"
server_ip   = "203.0.113.60"
image_tag   = "latest"
replicas    = 1

services = {
  web = { hosts = ["@"] }
  api = { hosts = ["api"] }
}</code></pre>
<p>Your work has four parts. Variable names, attribute names and error messages must match <strong>exactly</strong>: the given tfvars files and the tester <code>thu.mjs</code> use those very names.</p>
<p><strong>1. Variables, in <code>variables.tf</code>.</strong> “None” in the default column means whoever runs Terraform must supply the value.</p>
<table><thead><tr><th>Variable</th><th>Type</th><th>default</th><th>Used where / rule</th></tr></thead><tbody>
<tr><td><code>environment</code></td><td><code>string</code></td><td>none</td><td>Name suffix; accepts only <code>dev</code> or <code>prod</code></td></tr>
<tr><td><code>zone</code></td><td><code>string</code></td><td>none</td><td>The record’s <code>fqdn</code> (fully qualified domain name)</td></tr>
<tr><td><code>server_ip</code></td><td><code>string</code></td><td>none</td><td>The record’s <code>content</code>; must be IPv4</td></tr>
<tr><td><code>services</code></td><td><code>map(object)</code>: <code>hosts = list(string)</code>, <code>proxied = optional(bool, true)</code></td><td>none (drop the default you wrote in PR 1)</td><td>Builds the record map; no host name declared twice</td></tr>
<tr><td><code>image_tag</code></td><td><code>string</code></td><td>none</td><td>End of the <code>app</code> name</td></tr>
<tr><td><code>replicas</code></td><td><code>number</code></td><td><code>2</code></td><td><code>app.input.replicas</code></td></tr>
<tr><td><code>log_level</code></td><td><code>string</code></td><td><code>"info"</code></td><td><code>app.input.log_level</code> (a new attribute)</td></tr>
<tr><td><code>db_engine</code></td><td><code>string</code></td><td><code>"postgres-16"</code></td><td><code>db.input.engine</code> and <code>db.triggers_replace</code></td></tr>
<tr><td><code>db_password</code></td><td><code>string</code></td><td>none</td><td>Output <code>database_url</code>; <code>sensitive = true</code>, <code>nullable = false</code></td></tr>
</tbody></table>
<p><strong>2. Where the values go.</strong> Replace every hard-coded string according to this table.</p>
<table><thead><tr><th>Resource</th><th>Attribute</th><th>Value</th></tr></thead><tbody>
<tr><td><code>db</code></td><td><code>input</code></td><td><code>{ name = "clb-db&lt;suffix&gt;", engine = var.db_engine }</code></td></tr>
<tr><td><code>db</code></td><td><code>triggers_replace</code></td><td><code>var.db_engine</code></td></tr>
<tr><td><code>media</code></td><td><code>input</code>, <code>triggers_replace</code></td><td>both are <code>"clb-media&lt;suffix&gt;"</code></td></tr>
<tr><td><code>app</code></td><td><code>input.name</code></td><td><code>"clb-web&lt;suffix&gt;-&lt;image_tag&gt;"</code> (for example <code>clb-web-v1</code>, <code>clb-web-dev-latest</code>)</td></tr>
<tr><td><code>app</code></td><td><code>input.db_host</code>, <code>input.bucket</code></td><td>Keep the two references from PR 2: the name of <code>db</code>, the output of <code>media</code></td></tr>
<tr><td><code>app</code></td><td><code>input.replicas</code>, <code>input.log_level</code></td><td><code>var.replicas</code>, <code>var.log_level</code></td></tr>
<tr><td><code>record</code></td><td><code>input.fqdn</code></td><td><code>var.zone</code> when the host is <code>@</code>, otherwise <code>"&lt;host&gt;.&lt;zone&gt;"</code></td></tr>
<tr><td><code>record</code></td><td><code>input.content</code></td><td><code>var.server_ip</code></td></tr>
<tr><td><code>record</code></td><td><code>input.ttl</code></td><td><code>1</code> when proxied (Cloudflare reads it as “automatic”), <code>300</code> seconds when not</td></tr>
</tbody></table>
<p><code>&lt;suffix&gt;</code> is empty in prod (so prod keeps the old names <code>clb-db</code>, <code>clb-media</code>) and <code>-dev</code> in dev. One conditional operator in <code>locals</code> is enough.</p>
<p><strong>3. Rules.</strong> A rule that looks at one variable goes on the variable; a rule needing two values uses a <code>precondition</code> (checked before a resource is handled). <code>thu.mjs</code> searches the error text, so copy it word for word.</p>
<table><thead><tr><th>Rule</th><th>Where</th><th>error_message</th></tr></thead><tbody>
<tr><td>The environment is dev or prod</td><td><code>validation</code> on <code>environment</code></td><td><code>The environment must be dev or prod.</code></td></tr>
<tr><td>The server address is IPv4</td><td><code>validation</code> on <code>server_ip</code></td><td><code>The server_ip value must be an IPv4 address.</code></td></tr>
<tr><td>No host name is declared twice</td><td><code>validation</code> on <code>services</code></td><td><code>A host name is declared twice.</code></td></tr>
<tr><td>A name starting with <code>ssh.</code> is not proxied</td><td><code>precondition</code> on <code>record</code></td><td><code>SSH does not pass through the HTTP proxy.</code></td></tr>
<tr><td>Prod does not run the <code>latest</code> tag (image version label)</td><td><code>precondition</code> on <code>app</code></td><td><code>Production needs a pinned image tag, not latest.</code></td></tr>
<tr><td>Report when the apex name has no record</td><td><code>check "apex"</code> (warning only)</td><td><code>The zone apex has no record.</code></td></tr>
</tbody></table>
<p><strong>4. Output and secret.</strong></p>
<ul>
<li>An output <code>database_url</code>, marked <code>sensitive</code>: <code>postgresql://clb:&lt;db_password&gt;@&lt;db name&gt;:5432/clb</code>, with the name taken from the output of <code>db</code>.</li>
<li>Delete <code>terraform.tfvars</code>. The password arrives through the environment variable <code>TF_VAR_db_password</code>.</li>
</ul>
<p>The existing state belongs to prod, so prod keeps <code>terraform.tfstate</code> and dev uses <code>dev.tfstate</code>. So that nobody pairs them by hand, “value file + state file” lives in a given script, <code>run.mjs</code>:</p>
<pre><code class="language-javascript">// One place that pairs an environment with its values AND its state file.
// Usage: node run.mjs &lt;dev|prod&gt; &lt;plan|apply&gt; [extra terraform options]
import { spawnSync } from 'node:child_process';

const STATE = { prod: 'terraform.tfstate', dev: 'dev.tfstate' };
const [env, command, ...extra] = process.argv.slice(2);

if (!Object.hasOwn(STATE, env ?? '') || !['plan', 'apply'].includes(command)) {
  console.log('usage: node run.mjs &lt;dev|prod&gt; &lt;plan|apply&gt; [options]');
  process.exit(1);
}

const args = [command, &#96;-var-file=env/&#36;{env}.tfvars&#96;, &#96;-state=&#36;{STATE[env]}&#96;, ...extra];
console.log(&#96;&gt; terraform &#36;{args.join(' ')}&#96;);
const r = spawnSync('terraform', args, { stdio: 'inherit' });
process.exit(r.status ?? 1);</code></pre>
<p>The <code>-state</code> flag is only for learning with local state. Real projects separate by folder and backend (where state is stored), taught in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">lesson 5.3</a>. First, plan without giving any value file:</p>
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-clb-Passw0rd-01     # fake string
terraform plan -input=false</code></pre>
<div class="out">…
Error: No value for required variable

  on variables.tf line 1:
   1: variable "environment" {

The root module input variable "environment" is not set, and has no default
value. Use a -var or -var-file command line argument to provide a value for
this variable.
…
[exit 1]</div>
<p>Something missing is an error at once; there is no “build some environment anyway”. Now look at prod:</p>
<pre><code class="language-bash">node run.mjs prod plan -out=tfplan</code></pre>
<div class="out">…
  # terraform_data.app will be updated in-place
  ~ resource "terraform_data" "app" {
        id     = "6fb45287-fad2-9827-6aa1-eb08380da25c"
      ~ input  = {
          + log_level = "info"
          ~ name      = "clb-web" -&gt; "clb-web-v1"
…
  # terraform_data.record["ssh/ssh"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "f4bade5a-86d4-00ff-422a-fa9d2901e210"
      ~ input  = {
          ~ proxied = true -&gt; false
          ~ ttl     = 1 -&gt; 300
…
Plan: 0 to add, 2 to change, 0 to destroy.

Changes to Outputs:
  + database_url = (sensitive value)</div>
<p>Two <code>~</code> marks (update in place), both intended: the application now carries its version in the name, and SSH leaves the proxy. Apply that saved plan, then build dev:</p>
<pre><code class="language-bash">terraform apply tfplan             # prod: the default state
node run.mjs dev apply             # read the plan, type yes
terraform state list -state=dev.tfstate
node run.mjs prod plan             # prod is unchanged</code></pre>
<div class="out">$ terraform state list -state=dev.tfstate
terraform_data.app
terraform_data.db
terraform_data.media
terraform_data.record["api/api"]
terraform_data.record["web/@"]
terraform_data.schema
terraform_data.seed
…
No changes. Your infrastructure matches the configuration.</div>
<p>Now put the tester next to <code>main.tf</code>. <code>thu.mjs</code> runs nine situations against the prod state and applies nothing:</p>
<pre><code class="language-javascript">// Behaviour tests: each case runs "terraform plan" on the PROD state and
// states what must happen. Nothing is applied. Usage: node thu.mjs
import { spawnSync } from 'node:child_process';

const env = { ...process.env };
env.TF_VAR_db_password ??= 'lab-only-clb-Passw0rd-01'; // fake value for the lab
const PROD = '-var-file=env/prod.tfvars';

const cases = [
  ['unknown environment', ['-var-file=bad/env.tfvars'], 1, 'must be dev or prod'],
  ['host declared twice', ['-var-file=bad/dup-host.tfvars'], 1, 'declared twice'],
  ['ssh behind proxy', ['-var-file=bad/ssh-proxied.tfvars'], 1, 'SSH does not pass'],
  ['latest tag in prod', ['-var-file=bad/latest.tfvars'], 1, 'pinned image tag'],
  ['dev values, prod state', ['-var-file=env/dev.tfvars'], 1, 'Instance cannot be destroyed'],
  ['database engine change', ['-var=db_engine=postgres-17'], 1, 'Instance cannot be destroyed'],
  ['autoscaler owns replicas', ['-var=replicas=9'], 0, 'No changes.'],
  ['log level still visible', ['-var=log_level=debug'], 0, '0 to add, 1 to change, 0 to destroy'],
  ['new image: create first', ['-var=image_tag=v2'], 0, '+/- resource "terraform_data" "app"'],
];

let failed = 0;
for (const [title, args, exit, text] of cases) {
  const r = spawnSync('terraform', ['plan', '-no-color', '-input=false', PROD, ...args], { encoding: 'utf8', env });
  const out = &#96;&#36;{r.stdout}&#36;{r.stderr}&#96;.replace(/&#92;s+/g, ' ');
  const ok = r.status === exit &amp;&amp; out.includes(text);
  if (!ok) failed += 1;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{title.padEnd(26)} exit &#36;{r.status}, wanted &#36;{exit} and "&#36;{text}"&#96;);
}
console.log(failed ? &#96;&#36;{failed} of &#36;{cases.length} cases failed&#96; : &#96;all &#36;{cases.length} cases pass&#96;);
process.exitCode = failed ? 1 : 0;</code></pre>
<p>Four wrong input files. <code>bad/env.tfvars</code>, <code>bad/dup-host.tfvars</code>, <code>bad/ssh-proxied.tfvars</code>, <code>bad/latest.tfvars</code>:</p>
<pre><code class="language-text"># bad/env.tfvars
environment = "production"

# bad/dup-host.tfvars
services = {
  web = { hosts = ["@", "www"] }
  api = { hosts = ["www"] }
}

# bad/ssh-proxied.tfvars
services = {
  web = { hosts = ["@"] }
  ssh = { hosts = ["ssh"] }
}

# bad/latest.tfvars
image_tag = "latest"</code></pre>
<pre><code class="language-bash">node thu.mjs</code></pre>
<div class="out">$ node thu.mjs
PASS  unknown environment        exit 1, wanted 1 and "must be dev or prod"
PASS  host declared twice        exit 1, wanted 1 and "declared twice"
PASS  ssh behind proxy           exit 1, wanted 1 and "SSH does not pass"
PASS  latest tag in prod         exit 1, wanted 1 and "pinned image tag"
FAIL  dev values, prod state     exit 0, wanted 1 and "Instance cannot be destroyed"
FAIL  database engine change     exit 0, wanted 1 and "Instance cannot be destroyed"
FAIL  autoscaler owns replicas   exit 0, wanted 0 and "No changes."
PASS  log level still visible    exit 0, wanted 0 and "0 to add, 1 to change, 0 to destroy"
FAIL  new image: create first    exit 0, wanted 0 and "+/- resource "terraform_data" "app""
4 of 9 cases failed
[exit 1]</div>
<p>The first four cases pass. The four red ones are the job of PR 4. One case that is already green (<code>log level still visible</code>) is a safety net: PR 4 must not turn it red. Before moving on, see what happens if someone forgets <code>run.mjs</code> and feeds dev values to the prod state:</p>
<pre><code class="language-bash">terraform plan -var-file=env/dev.tfvars     # plan only, do NOT apply</code></pre>
<div class="out">…
  # terraform_data.media must be replaced
…
  # terraform_data.record["ssh/ssh"] will be destroyed
  # (because key ["ssh/ssh"] is not in for_each map)
…
Plan: 1 to add, 5 to change, 3 to destroy.</div>
<p>Terraform does not build dev beside prod. It intends to <strong>turn prod into dev</strong>: destroy the image store, destroy the SSH record. And the password?</p>
<pre><code class="language-bash">jq -r '.outputs.database_url.value' terraform.tfstate
terraform output</code></pre>
<div class="out">$ jq -r '.outputs.database_url.value' terraform.tfstate
postgresql://clb:lab-only-clb-Passw0rd-01@clb-db:5432/clb
$ terraform output
database_url = &lt;sensitive&gt;</div>
<p>The screen hides it, the state still holds clear text. The password has left the code files but <em>not</em> the state; protecting state is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>. The lab deliberately puts no length <code>validation</code> on the password: lesson 3.1 showed that on 1.5.7 such a rule prints the value to the screen when it fails. Commit PR 3.</p>

<h3>PR 4 — lifecycle guards</h3>
<p>Your work, in <code>main.tf</code>:</p>
<ul>
<li><code>prevent_destroy</code> (refuse to destroy) on <code>db</code> and <code>media</code>.</li>
<li>An “environment name tag”: <code>terraform_data.environment</code> with <code>triggers_replace = var.environment</code> (when this value changes the whole resource must be replaced) and <code>prevent_destroy</code>. Changing environment on the same state would require replacing the tag, and is blocked.</li>
<li><code>app</code>: a new image means a new copy, created before the old one is destroyed (<code>create_before_destroy</code>).</li>
<li><code>app</code>: the number of copies (<code>replicas</code>) belongs to an autoscaler, Terraform must not pull it back (<code>ignore_changes</code>), yet changes to other attributes must still show.</li>
</ul>
<pre><code class="language-bash">terraform plan -var-file=env/prod.tfvars -out=tfplan</code></pre>
<div class="out">…
  # terraform_data.app must be replaced
+/- resource "terraform_data" "app" {
…
  # terraform_data.environment will be created
…
Plan: 2 to add, 0 to change, 1 to destroy.</div>
<p><code>app</code> is replaced once: adding <code>triggers_replace</code> to a running resource is enough to replace it. In a real project this is the line you write in the PR and ask about: is it fine to replace now?</p>
<div class="out">…
terraform_data.app: Creating...
terraform_data.app: Creation complete after 0s [id=498ca833-6a9a-2aa2-a3ff-8c0cd8df634d]
terraform_data.app (deposed object 001f0b8f): Destroying... [id=6fb45287-fad2-9827-6aa1-eb08380da25c]
terraform_data.app: Destruction complete after 0s

Apply complete! Resources: 2 added, 0 changed, 1 destroyed.</div>
<p>The new copy is created first, and only then is the old one (<em>deposed</em>, pushed aside) destroyed. Run the tester:</p>
<div class="out">$ node thu.mjs
PASS  unknown environment        exit 1, wanted 1 and "must be dev or prod"
PASS  host declared twice        exit 1, wanted 1 and "declared twice"
PASS  ssh behind proxy           exit 1, wanted 1 and "SSH does not pass"
PASS  latest tag in prod         exit 1, wanted 1 and "pinned image tag"
PASS  dev values, prod state     exit 1, wanted 1 and "Instance cannot be destroyed"
PASS  database engine change     exit 1, wanted 1 and "Instance cannot be destroyed"
PASS  autoscaler owns replicas   exit 0, wanted 0 and "No changes."
PASS  log level still visible    exit 0, wanted 0 and "0 to add, 1 to change, 0 to destroy"
PASS  new image: create first    exit 0, wanted 0 and "+/- resource "terraform_data" "app""
all 9 cases pass</div>
<p>Create the tag for dev too (<code>node run.mjs dev apply</code>). Then retry the mixed-up environment mistake:</p>
<div class="out">…
Plan: 0 to add, 2 to change, 0 to destroy.
…
Error: Instance cannot be destroyed

  on main.tf line 7:
   7: resource "terraform_data" "environment" {
…
  on main.tf line 43:
  43: resource "terraform_data" "media" {
…
[exit 1]</div>
<p>Both guards fire. Notice the unfinished plan above them: <code>db</code> was about to be <em>renamed in place</em> to <code>clb-db-dev</code>. Its <code>prevent_destroy</code> does not object, because nothing is destroyed. A destroy guard cannot stop that kind of damage, which is why the environment tag exists.</p>
<p>Two more things worth seeing. First: replace the image and change <code>replicas</code> at once.</p>
<pre><code class="language-bash">terraform plan -var-file=env/prod.tfvars -var image_tag=v2 -var replicas=9</code></pre>
<div class="out">…
+/- resource "terraform_data" "app" {
      ~ id               = "498ca833-6a9a-2aa2-a3ff-8c0cd8df634d" -&gt; (known after apply)
      ~ input            = {
          ~ name      = "clb-web-v1" -&gt; "clb-web-v2"
          ~ replicas  = 2 -&gt; 9
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p><code>replicas = 2 -&gt; 9</code> shows up despite <code>ignore_changes</code>: when a <em>new copy is created</em>, the value in code is used again. Second: where did <code>create_before_destroy</code> spread?</p>
<div class="out">$ jq -c '.resources[] | select(.instances[0].create_before_destroy) | .name' terraform.tfstate
"app"
"db"
"media"
"schema"
"seed"</div>
<p>You declared it only on <code>app</code>. Terraform turns it on for everything <code>app</code> depends on, including <code>db</code> and <code>media</code>. With a real database whose name must be unique, you want to know this beforehand.</p>
<p>Close the lab: clean plan, correct graph, still builds from nothing, then commit.</p>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…
$ terraform graph | node canh.mjs
ok  schema must wait for     db
ok  seed   must wait for     schema
ok  app    must wait for     db
ok  app    must wait for     seed
ok  record must wait for     app
ok  media  must not wait for seed
the graph says what we mean
$ node dung-moi.mjs
terraform_data.seed (local-exec): seed: rows inserted
Apply complete! Resources: 10 added, 0 changed, 0 destroyed.
PASS: built from nothing in one apply</div>
<div class="out">$ git log --oneline
a4a7893 PR 4: lifecycle guards
014c3e4 PR 3: typed variables, two environments, secret out of the repo
0319a78 PR 2: write the real dependencies
ec17d33 PR 1: for_each over a flattened map
a51192e starter</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a guard fires, so you switch the guard off to finish the job.</strong> Terraform’s message suggests disabling <code>prevent_destroy</code> or using <code>-target</code> (act on one part only). That suggestion makes the <em>command run</em>; it does not say the action is safe. Avoid it: first answer “what is destroyed, where does the data go, which backup has been restored in a test”; if you still must remove the guard, do it in its own reviewed PR.</p></div>

<h3>Clean up</h3>
<pre><code class="language-bash">terraform plan -destroy -var-file=env/prod.tfvars     # preview, nothing is deleted</code></pre>
<div class="out">…
Plan: 0 to add, 0 to change, 7 to destroy.
…
  on main.tf line 16:
  16: resource "terraform_data" "db" {
…
[exit 1]</div>
<p>Three guarded resources block the whole destroy. These are fake objects, so: change the three <code>prevent_destroy</code> lines to <code>false</code>, run <code>terraform destroy -var-file=env/prod.tfvars</code>, then <code>terraform destroy -var-file=env/dev.tfvars -state=dev.tfstate</code>, and restore the code with <code>git restore main.tf</code>.</p>

<h3>Hints — read one level at a time</h3>
<p>Try for at least 30 minutes. Read level 1 only when stuck, and go further only if still stuck.</p>
<h4>Level 1 — how to think</h4>
<ul>
<li>PR 1: the values going into each record’s <code>input</code> must be identical to yesterday’s. Only addresses may change.</li>
<li>PR 2: what does <code>seed.mjs</code> read? Who creates it? Can Terraform see that in the code?</li>
<li>PR 3: a rule visible from <em>one</em> variable goes on the variable; a rule needing two values goes on the resource.</li>
<li>PR 4: for each resource ask “what do we lose with it?” and “who else, besides the code, may change it?”.</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li><code>flatten([for service, s in var.services : [for host in s.hosts : {…}]])</code>, then <code>{ for h in local.host_list : h.key =&gt; … }</code>.</li>
<li><code>schema</code> needs a <em>value</em> from <code>db</code>; <code>seed</code>, <code>app</code> and <code>record</code> have hidden dependencies.</li>
<li>Duplicate host names: compare <code>length(...)</code> with <code>length(distinct(...))</code>.</li>
<li><code>app</code> has an object input, so the attribute in <code>ignore_changes</code> is written with a dot.</li>
</ul>
<h4>Level 3 — close to the answer</h4>
<ul>
<li><code>moved { from = terraform_data.record[0]  to = terraform_data.record["web/@"] }</code>, one argument per line.</li>
<li><code>suffix = var.environment == "prod" ? "" : "-&#36;{var.environment}"</code>.</li>
<li>The app’s <code>precondition</code>: <code>var.environment != "prod" || var.image_tag != "latest"</code>.</li>
<li><code>ignore_changes = [input.replicas]</code>, <code>triggers_replace = var.image_tag</code>.</li>
</ul>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead><tbody>
<tr><td>Can explain why the second apply is “green” while the bug remains</td><td>Oral question, with the starter output</td><td>1</td></tr>
<tr><td>PR 1: 0 add, 0 change, 0 destroy</td><td>Plan excerpt in the PR note</td><td>2</td></tr>
<tr><td>PR 2: six edge rules hold, one-run build from nothing</td><td><code>canh.mjs</code> and <code>dung-moi.mjs</code> exit 0</td><td>2</td></tr>
<tr><td>PR 3: two environments, four wrong inputs rejected, password not in the repository</td><td>First four cases of <code>thu.mjs</code>; <code>git grep -l Passw0rd</code> lists only <code>thu.mjs</code> and <code>dung-moi.mjs</code></td><td>2</td></tr>
<tr><td>PR 4: nine cases pass</td><td><code>node thu.mjs</code></td><td>2</td></tr>
<tr><td>Every <code>depends_on</code> and <code>lifecycle</code> has a comment saying why</td><td>Read the diff</td><td>1</td></tr>
</tbody></table>
<p>8 points or more passes. Committing a state file, a plan file or a real password means redoing that part, whatever the total. (The two testers ship with a <em>fake</em> default password; never turn it into a real one.)</p>

<h3>How it is done at work</h3>
<ul>
<li>In your first week on an outsourcing project (work done for a client), an intern often receives exactly this kind of repository: someone else wrote it and “it runs”. Before editing, ask where the state is, which environment goes with which value file, and whether anyone has ever built it from nothing.</li>
<li>Every change goes through a PR with the plan attached. Refactors (with <code>moved</code>) are kept apart from behaviour changes.</li>
<li>The “environment ↔ state ↔ permissions” pairing is fixed by the pipeline (an automated chain of steps); people do not type <code>-var-file</code> for prod from a laptop.</li>
<li>Test scripts like <code>thu.mjs</code> run automatically on each PR. Dedicated tools (<code>terraform test</code> from 1.6, policy on plans) come in chapter 10.</li>
<li>The attacker’s view: whoever can edit the code can also edit the tester and remove a guard in the same PR. The guardrail folder needs a mandatory owner review.</li>
</ul>

<h3>What about cuongthai.com, and when you do not need this</h3>
<div class="note-ct"><p>cuongthai.com is one VPS running Docker Compose behind Cloudflare, deployed by a hand-run script, with secrets in a <code>.env</code> file on the VPS. What this chapter can replace is what surrounds the machine: DNS records and R2 buckets written from one map, with validation and destroy guards. It does not replace pulling images and swapping containers, does not back up PostgreSQL, and does not keep secrets better than <code>.env</code> if the state is unprotected.</p></div>
<p>One environment and a few records that barely change: the dashboard plus a notes file is still enough. It is worth it when there is a second environment, a second person allowed to edit, or you need to rebuild without relying on memory.</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) “The first apply fails, the second succeeds. Is that a problem?”</strong><br>Sample answer: “Yes. Usually a dependency is missing. The second run passes because the needed part was created in the first. A fresh build will fail again. I look for what the failed resource needs but never declared.” <em>Follow-up:</em> “Why can’t Terraform know?” — it sees only references in code, not which file the program inside a command reads. <em>Common mistake:</em> proposing an “apply until green” loop in CI.</p>
<p><strong>2. (Intern → 1 year) “How do you move a running resource from <code>count</code> to <code>for_each</code>?”</strong><br>Sample answer: “Write a <code>moved</code> block per instance, confirm which index is which name with <code>state show</code>, and merge only when the plan is 0 add, 0 change, 0 destroy.” <em>Follow-up:</em> “Why stop even at a <code>~</code>?” — two instances may have been cross-wired. <em>Common mistake:</em> applying and letting it recreate.</p>
<p><strong>3. (1–2 years) “How do you stop dev tfvars reaching the prod state?”</strong><br>Sample answer: “First, never let a person pair them: the pipeline fixes value file, backend and permissions together. Add a guard in code if needed, and read the plan summary line.” <em>Follow-up:</em> “Where does the lab’s environment tag leak?” — remove the block and the guard is gone; an empty new state has nothing to compare with. <em>Common mistake:</em> saying <code>validation</code> blocks it, although <code>validation</code> never sees the state.</p>
<p><strong>4. (3+ years) “How does your team use <code>ignore_changes</code> without hiding bugs?”</strong><br>Sample answer: “List only attributes that have another owner, name the owner, and test both directions: changing the ignored thing gives No changes, changing anything else must show.” <em>Follow-up:</em> “What when the resource is replaced?” — the value in code is applied again, so you need to know it is still sensible. <em>Common mistake:</em> <code>ignore_changes = all</code> to make the plan “clean”.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>The final version after PR 4. <code>moved.tf</code> (from PR 1):</p>
<pre><code class="language-text">moved {
  from = terraform_data.record[0]
  to   = terraform_data.record["web/@"]
}

moved {
  from = terraform_data.record[1]
  to   = terraform_data.record["web/www"]
}

moved {
  from = terraform_data.record[2]
  to   = terraform_data.record["api/api"]
}

moved {
  from = terraform_data.record[3]
  to   = terraform_data.record["ssh/ssh"]
}</code></pre>
<p>The PR 1 version of <code>records.tf</code> still holds the variables and their defaults:</p>
<pre><code class="language-text">variable "zone" {
  type    = string
  default = "clb.example"
}

variable "server_ip" {
  type    = string
  default = "203.0.113.50"
}

variable "services" {
  description = "Public services; each one owns a list of host names"
  type = map(object({
    hosts   = list(string)
    proxied = optional(bool, true)
  }))
  default = {
    web = { hosts = ["@", "www"] }
    api = { hosts = ["api"] }
    ssh = { hosts = ["ssh"] } # still proxied: PR 1 changes no behaviour
  }
}

locals {
  # service -&gt; hosts is two levels deep: flatten it, then key it.
  host_list = flatten([
    for service, s in var.services : [
      for host in s.hosts : { key = "&#36;{service}/&#36;{host}", host = host, proxied = s.proxied }
    ]
  ])

  records = {
    for h in local.host_list : h.key =&gt; {
      fqdn    = h.host == "@" ? var.zone : "&#36;{h.host}.&#36;{var.zone}"
      type    = "A"
      content = var.server_ip
      proxied = h.proxied
      ttl     = h.proxied ? 1 : 300
    }
  }
}

resource "terraform_data" "record" {
  for_each = local.records

  input = each.value
}</code></pre>
<p>In PR 1, <code>main.tf</code> only loses the <code>names</code> variable and the old <code>record</code> block. <code>main.tf</code> after PR 2:</p>
<pre><code class="language-text">variable "db_password" {
  type = string
}

resource "terraform_data" "db" {
  input            = { name = "clb-db", engine = "postgres-16" }
  triggers_replace = "postgres-16"
}

resource "terraform_data" "schema" {
  # The migration targets this database: a value, so a reference.
  input = terraform_data.db.output.name

  provisioner "local-exec" {
    command = "node scripts/schema.mjs"
  }
}

resource "terraform_data" "seed" {
  # Hidden dependency: seed.mjs needs the tables, but uses no value of schema.
  depends_on = [terraform_data.schema]

  provisioner "local-exec" {
    command = "node scripts/seed.mjs"
  }
}

resource "terraform_data" "media" {
  input            = "clb-media"
  triggers_replace = "clb-media"
}

resource "terraform_data" "app" {
  input = {
    name     = "clb-web"
    db_host  = terraform_data.db.output.name
    bucket   = terraform_data.media.output
    replicas = 2
  }

  # Hidden dependency: the app must not start before the first rows exist.
  depends_on = [terraform_data.seed]
}</code></pre>
<p>PR 2 also adds <code>depends_on = [terraform_data.app]</code> to the <code>record</code> block. From PR 3 every variable moves to <code>variables.tf</code>:</p>
<pre><code class="language-text">variable "environment" {
  type = string # no default on purpose

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "The environment must be dev or prod."
  }
}

variable "zone" {
  type = string
}

variable "server_ip" {
  type = string

  validation {
    condition     = can(cidrnetmask("&#36;{var.server_ip}/32"))
    error_message = "The server_ip value must be an IPv4 address."
  }
}

variable "services" {
  description = "Public services; each one owns a list of host names"
  type = map(object({
    hosts   = list(string)
    proxied = optional(bool, true)
  }))

  validation {
    condition     = length(flatten([for s in values(var.services) : s.hosts])) == length(distinct(flatten([for s in values(var.services) : s.hosts])))
    error_message = "A host name is declared twice."
  }
}

variable "image_tag" {
  type = string
}

variable "replicas" {
  type    = number
  default = 2
}

variable "log_level" {
  type    = string
  default = "info"
}

variable "db_engine" {
  type    = string
  default = "postgres-16"
}

variable "db_password" {
  type      = string
  sensitive = true
  nullable  = false
}</code></pre>
<p>Final <code>records.tf</code>:</p>
<pre><code class="language-text">locals {
  # service -&gt; hosts is two levels deep: flatten it, then key it.
  host_list = flatten([
    for service, s in var.services : [
      for host in s.hosts : { key = "&#36;{service}/&#36;{host}", host = host, proxied = s.proxied }
    ]
  ])

  records = {
    for h in local.host_list : h.key =&gt; {
      fqdn    = h.host == "@" ? var.zone : "&#36;{h.host}.&#36;{var.zone}"
      type    = "A"
      content = var.server_ip
      proxied = h.proxied
      ttl     = h.proxied ? 1 : 300
    }
  }
}

resource "terraform_data" "record" {
  for_each = local.records

  input = each.value

  # Hidden dependency: do not publish a name before the app is up.
  depends_on = [terraform_data.app]

  lifecycle {
    precondition {
      condition     = !(each.value.proxied &amp;&amp; startswith(each.value.fqdn, "ssh."))
      error_message = "SSH does not pass through the HTTP proxy."
    }
  }
}

# A warning, not a stop.
check "apex" {
  assert {
    condition     = anytrue([for r in values(local.records) : r.fqdn == var.zone])
    error_message = "The zone apex has no record."
  }
}</code></pre>
<p>Final <code>main.tf</code>:</p>
<pre><code class="language-text">locals {
  # prod keeps the old names; every other environment gets a suffix.
  suffix = var.environment == "prod" ? "" : "-&#36;{var.environment}"
}

# Refuses to turn one environment into another inside the same state.
resource "terraform_data" "environment" {
  input            = var.environment
  triggers_replace = var.environment

  lifecycle {
    prevent_destroy = true
  }
}

resource "terraform_data" "db" {
  input            = { name = "clb-db&#36;{local.suffix}", engine = var.db_engine }
  triggers_replace = var.db_engine

  lifecycle {
    prevent_destroy = true
  }
}

resource "terraform_data" "schema" {
  # The migration targets this database: a value, so a reference.
  input = terraform_data.db.output.name

  provisioner "local-exec" {
    command = "node scripts/schema.mjs"
  }
}

resource "terraform_data" "seed" {
  # Hidden dependency: seed.mjs needs the tables, but uses no value of schema.
  depends_on = [terraform_data.schema]

  provisioner "local-exec" {
    command = "node scripts/seed.mjs"
  }
}

resource "terraform_data" "media" {
  input            = "clb-media&#36;{local.suffix}"
  triggers_replace = "clb-media&#36;{local.suffix}"

  lifecycle {
    prevent_destroy = true
  }
}

resource "terraform_data" "app" {
  input = {
    name      = "clb-web&#36;{local.suffix}-&#36;{var.image_tag}"
    db_host   = terraform_data.db.output.name
    bucket    = terraform_data.media.output
    replicas  = var.replicas
    log_level = var.log_level
  }

  # A new image means a new app instance.
  triggers_replace = var.image_tag

  # Hidden dependency: the app must not start before the first rows exist.
  depends_on = [terraform_data.seed]

  lifecycle {
    create_before_destroy = true
    ignore_changes        = [input.replicas] # owned by the autoscaler

    precondition {
      condition     = var.environment != "prod" || var.image_tag != "latest"
      error_message = "Production needs a pinned image tag, not latest."
    }
  }
}

output "database_url" {
  value     = "postgresql://clb:&#36;{var.db_password}@&#36;{terraform_data.db.output.name}:5432/clb"
  sensitive = true
}</code></pre>
<p>The solution has no <code>dynamic</code> block, on purpose: <code>terraform_data</code> has no nested block to generate. Chapter 3 teaches four ways of repeating; choosing well means not using the one you do not need.</p>

<h3>🚀 Extra challenges</h3>
<p><strong>1. Break a guard by accident.</strong> Change <code>[input.replicas]</code> to <code>[input["replicas"]]</code> and run <code>node thu.mjs</code>. The plan still runs, no syntax error, but:</p>
<div class="out">$ node thu.mjs
PASS  unknown environment        exit 1, wanted 1 and "must be dev or prod"
PASS  host declared twice        exit 1, wanted 1 and "declared twice"
PASS  ssh behind proxy           exit 1, wanted 1 and "SSH does not pass"
PASS  latest tag in prod         exit 1, wanted 1 and "pinned image tag"
PASS  dev values, prod state     exit 1, wanted 1 and "Instance cannot be destroyed"
PASS  database engine change     exit 1, wanted 1 and "Instance cannot be destroyed"
PASS  autoscaler owns replicas   exit 0, wanted 0 and "No changes."
FAIL  log level still visible    exit 0, wanted 0 and "0 to add, 1 to change, 0 to destroy"
PASS  new image: create first    exit 0, wanted 0 and "+/- resource "terraform_data" "app""
1 of 9 cases failed
[exit 1]</div>
<p>The <code>log_level</code> change is now ignored. Only the “other things must still show” test catches it. Put it back.</p>
<p><strong>2. Make a cycle yourself.</strong> Add <code>app = terraform_data.app.id</code> to the <code>input</code> of <code>db</code> and run <code>terraform validate</code>:</p>
<div class="out">$ terraform validate

Error: Cycle: terraform_data.schema, terraform_data.seed, terraform_data.app, terraform_data.db

[exit 1]</div>
<p>Draw the four nodes on paper, point at the edge you added that closes the loop, then remove it.</p>
<p><strong>3.</strong> Add a <code>staging</code> environment. Count how many places outside the tfvars file you had to edit. That number is why chapter 5 has modules (packaged, reusable pieces of configuration).</p>

<h3>🛠 Project milestone 3: many DNS records from one map</h3>
<p>Open <code>moc-2/</code> from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-6-lab">Milestone 2</a> and create <code>moc-3/</code> from a copy of the <em>code</em>. Milestone 3 does two things: the practice version (<code>terraform_data</code>) gets two environments and a tester; the Cloudflare version generates records from a <code>services</code> map.</p>
<table><thead><tr><th>Topic</th><th>The map should hold</th><th>Guard and test specific to the topic</th></tr></thead><tbody>
<tr><td>LabFlow (default topic)</td><td>web, API, the IoT data endpoint</td><td>Which name devices send to and whether it can pass the proxy; refuse to destroy measurement data</td></tr>
<tr><td>SWP391 team project web</td><td>demo, API, staging</td><td>The <code>latest</code> tag is banned on the graded copy</td></tr>
<tr><td>Blog / portfolio</td><td>apex, www, images</td><td>The apex always needs a record; refuse to destroy the image bucket</td></tr>
<tr><td>Node.js API with dev and prod</td><td>API, admin page</td><td>Dev values cannot reach the prod state</td></tr>
<tr><td>Spring Boot service behind nginx</td><td>API, DNS-only SSH</td><td>SSH must not be proxied</td></tr>
<tr><td>Home lab</td><td>a few virtual machines</td><td>Internal addresses never go to public DNS</td></tr>
<tr><td>Your own</td><td>at least four names</td><td>At least one data guard</td></tr>
</tbody></table>
<p>The Cloudflare version continues the milestone 2 code: still <code>cloudflare_dns_record.record</code> and <code>cloudflare_r2_bucket.photos</code>. <code>cloudflare/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # reads CLOUDFLARE_API_TOKEN

data "cloudflare_zone" "this" {
  filter = {
    name = var.zone_name
  }
}

locals {
  host_list = flatten([
    for service, s in var.services : [
      for host in s.hosts : { key = "&#36;{service}/&#36;{host}", host = host, proxied = s.proxied }
    ]
  ])

  host_records = {
    for h in local.host_list : h.key =&gt; {
      name    = h.host == "@" ? var.zone_name : "&#36;{h.host}.&#36;{var.zone_name}"
      type    = "A"
      content = var.server_ipv4
      proxied = h.proxied
      ttl     = h.proxied ? 1 : 300
    }
  }

  # CNAME, TXT... keep their milestone 2 keys, so their addresses do not change.
  other_records = {
    for key, r in var.other_records : key =&gt; {
      name    = r.name == "@" ? var.zone_name : "&#36;{r.name}.&#36;{var.zone_name}"
      type    = r.type
      content = r.content
      proxied = r.proxied
      ttl     = r.ttl
    }
  }

  records = merge(local.host_records, local.other_records)
}

resource "cloudflare_dns_record" "record" {
  for_each = local.records

  zone_id = data.cloudflare_zone.this.id
  name    = each.value.name
  type    = each.value.type
  content = each.value.content
  proxied = each.value.proxied
  ttl     = each.value.ttl
  comment = "managed by terraform"

  lifecycle {
    precondition {
      condition     = !(each.value.proxied &amp;&amp; startswith(each.value.name, "ssh."))
      error_message = "SSH does not pass through the HTTP proxy."
    }
  }
}

resource "cloudflare_r2_bucket" "photos" {
  account_id = data.cloudflare_zone.this.account.id
  name       = var.bucket_name

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p><code>cloudflare/variables.tf</code>:</p>
<pre><code class="language-text">variable "zone_name" {
  type = string # your TEST zone

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at a production zone."
  }
}

variable "server_ipv4" {
  type = string

  validation {
    condition     = can(cidrnetmask("&#36;{var.server_ipv4}/32"))
    error_message = "The server_ipv4 value must be an IPv4 address."
  }
}

variable "bucket_name" {
  type = string
}

variable "services" {
  type = map(object({
    hosts   = list(string)
    proxied = optional(bool, true)
  }))

  validation {
    condition     = length(flatten([for s in values(var.services) : s.hosts])) == length(distinct(flatten([for s in values(var.services) : s.hosts])))
    error_message = "A host name is declared twice."
  }
}

variable "other_records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    ttl     = optional(number, 1)
    proxied = optional(bool, false)
  }))
  default = {}
}</code></pre>
<p><code>cloudflare/moved.tf</code>, an example for the case where your milestone 2 has the keys <code>api</code> and <code>ssh</code>:</p>
<pre><code class="language-text"># One block per record that already exists in your milestone 2 state.
moved {
  from = cloudflare_dns_record.record["api"]
  to   = cloudflare_dns_record.record["api/api"]
}

moved {
  from = cloudflare_dns_record.record["ssh"]
  to   = cloudflare_dns_record.record["ssh/ssh"]
}</code></pre>
<p><code>cloudflare/lab.tfvars</code>:</p>
<pre><code class="language-text">server_ipv4 = "203.0.113.50"
bucket_name = "my-test-media"

services = {
  web = { hosts = ["@", "www"] }
  api = { hosts = ["api"] }
  ssh = { hosts = ["ssh"], proxied = false }
}</code></pre>
<p>These files pass <code>terraform fmt -check</code>, and Terraform reads the right provider (the plugin that talks to one vendor) to download, without downloading it or calling any API:</p>
<div class="out">$ terraform fmt -check -recursive start pr1 pr2 pr3 pr4 env bad cloud; echo "exit code $?"
exit code 0
$ cd cloud &amp;&amp; terraform providers

Providers required by configuration:
.
└── provider[registry.terraform.io/cloudflare/cloudflare] 5.30.0</div>
<p><strong>If you still keep real resources from milestone 2:</strong> also copy <code>terraform.tfstate</code> into <code>moc-3/cloudflare/</code> (do not commit it), and from then on run <em>nothing</em> in <code>moc-2/cloudflare/</code>: two state copies managing the same object will trample each other. The <code>lab.tfvars</code> above is only a sample: set <code>bucket_name</code> to the existing bucket’s name, <code>server_ipv4</code> to the address in use, and declare each name in <em>one</em> place only. For instance, if milestone 2 has <code>www</code> as a CNAME, remove <code>www</code> from <code>services</code> and declare it in <code>other_records</code>. The duplicate-name rule in the code only looks at <code>services</code>; extending it to <code>other_records</code> earns extra credit.</p>
<p>Before running, remove the milestone 2 <code>records.auto.tfvars</code>. A records move into <code>services</code> (each old key needs a <code>moved</code>); other record types such as CNAME and TXT move into <code>other_records</code> with <strong>exactly the old key</strong>. Forget one record and the plan will destroy it.</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN &amp;&amp; export CLOUDFLARE_API_TOKEN   # narrow token, TEST zone only
export TF_VAR_zone_name="your-test-zone.example"
terraform init
terraform plan -var-file=lab.tfvars -out=tfplan</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Cloudflare provider download and no account; the code only passed <code>fmt</code>, and the <code>locals</code> part was tried separately with <code>console</code>) — on your machine you should see:</strong> if you keep the milestone 2 state, old records appear as <code>has moved to</code> or unchanged, new records as <code>+</code>, and <strong>no destroy line at all</strong>. Values that differ from milestone 2 (TTL, for instance) appear as <code>~</code>: read and explain each one. With an empty state and no same-named record in the zone there is only <code>+</code>. Token permissions and clean-up are as in milestone 2. <strong>Done when:</strong> the summary line has <code>0 to destroy</code>, and after apply, <code>terraform plan</code> shows no changes.</p></div>
<p><strong>Hand in</strong> in your project repository: <code>moc-3/lab/</code> (two <code>env/*.tfvars</code>, <code>run.mjs</code>, and <code>thu.mjs</code> adapted to your topic), <code>moc-3/cloudflare/</code>, a <code>README.md</code> with run instructions, a graph picture or a “who waits for whom” table, and the plan excerpt of the key migration.</p>
<p><strong>🎯 Done when:</strong> in <code>moc-3/lab/</code>, <code>dung-moi.mjs</code> prints <code>PASS</code>; your <code>thu.mjs</code> has at least six cases (both “must refuse” and “must allow”) and all pass; <code>moc-3/cloudflare/</code> passes <code>terraform fmt -check</code>; Git history holds no state, plan or token. Tag it <code>moc-3</code>. Milestone 4 in the next chapter takes the state off the laptop (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<p>Do this short part <em>after</em> the lab, on the final version, before cleaning up.</p>
<div class="callout ok"><ol>
<li>Add the name <code>admin</code> to the <code>api</code> service in <code>env/prod.tfvars</code>, guess the <code>Plan:</code> line, then run <code>node run.mjs prod plan</code>.</li>
<li>Also declare <code>www</code> for <code>api</code> and read the error.</li>
<li>Run <code>terraform graph | node canh.mjs</code> after temporarily deleting the <code>depends_on</code> line of <code>seed</code>; put the line back.</li>
<li>Write three lines: in your topic, what needs <code>prevent_destroy</code>, and what must never have it.</li>
</ol>
<p><strong>Done when:</strong> step 1 gives <code>Plan: 1 to add, 0 to change, 0 to destroy.</code> with the address <code>record["api/admin"]</code>; step 2 reports <code>A host name is declared twice.</code>; step 3 shows the <code>BAD seed</code> line about <code>schema</code> and, once restored, <code>the graph says what we mean</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">resource address</span><span class="v">The name in state that links a line of code to a real object.</span></div>
<div class="kv"><span class="k">moved block</span><span class="v">Tells Terraform that the old and new address are the same object.</span></div>
<div class="kv"><span class="k">hidden dependency</span><span class="v">B needs A to finish first but uses none of A’s values.</span></div>
<div class="kv"><span class="k">precondition</span><span class="v">A rule on a resource; failing it blocks the plan.</span></div>
<div class="kv"><span class="k">negative test</span><span class="v">Feed wrong input; it passes when the tool refuses.</span></div>
<div class="kv"><span class="k">deposed object</span><span class="v">The old copy still in state, waiting to be destroyed once the new one exists.</span></div>
<div class="kv"><span class="k">environment</span><span class="v">A separate copy of infrastructure (dev, prod) with its own values, state and permissions.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>“Green on the second apply” means a missing dependency; only a build from nothing exposes it.</li>
<li>Changing how you repeat changes addresses: write <code>moved</code>, and the plan must be 0 / 0 / 0.</li>
<li>Reference when there is a value; use <code>depends_on</code> only when there is none, with the reason.</li>
<li>Each environment has its own value file <em>and</em> state; mixing them turns prod into dev.</li>
<li>A guard is trustworthy only with a test showing it blocks the right thing and hides nothing else.</li>
<li><code>sensitive</code> hides the screen; state still holds the password in clear text, and that is chapter 4’s job.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Refactoring (moved)</span><span class="lc-sub">How to write moved blocks when you switch from count to for_each or rename keys.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/depends_on" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">depends_on</span><span class="lc-sub">When a hand-written dependency is needed and why the docs call it a last resort.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">lifecycle</span><span class="lc-sub">prevent_destroy, create_before_destroy, ignore_changes and their limits.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/values/variables" target="_blank" rel="noopener">
  <span class="lc-ico">🎛️</span>
  <span class="lc-body"><span class="lc-title">Input variables</span><span class="lc-sub">Types, validation, sensitive and value precedence.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider</span><span class="lc-sub">Look up field names for the version you pin (milestone 3 uses 5.30.0).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · Lab chương 3 + Mốc dự án 3</span>
<h2>"Cứ apply hai lần là xanh" là một lỗi, không phải mẹo: sửa nó qua bốn pull request mà không mất tài nguyên nào</h2>
<p class="lead">Bạn nhận một cấu hình dùng <code>count</code>, thiếu phụ thuộc, chỉ có một môi trường và không có chốt chặn. Lab này gộp cả chương 3: biến có kiểu và luật kiểm, <code>for_each</code>, đồ thị phụ thuộc, quy tắc <code>lifecycle</code>. Học xong bạn chứng minh được bằng máy rằng cấu hình của mình dựng từ số 0 trong một lượt apply, và từ chối đúng những thay đổi nguy hiểm.</p>

<h3>Bối cảnh: web đăng ký sự kiện của câu lạc bộ</h3>
<p>Đây là tình huống giả định. Một câu lạc bộ ở trường có web đăng ký sự kiện: vài tên miền con, một cơ sở dữ liệu, một kho ảnh và một ứng dụng web. Anh chị khoá trước để lại tệp Terraform kèm lời dặn: "Lần đầu nó báo lỗi, cứ apply thêm lần nữa là xanh". Người hướng dẫn giao bạn: thêm môi trường thử (dev), và làm sao để không ai lỡ tay xoá dữ liệu.</p>
<p>Liên tưởng đời thường: một chiếc xe phải đề hai lần mới nổ vẫn chạy được, cho tới hôm bạn cần nó nổ ngay. Với hạ tầng, "hôm đó" là ngày máy chủ hỏng và bạn phải dựng lại từ số 0.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-3-bien-module">Cloud AWS 11.3 — Biến, output và module</a>: <code>variable</code> là tham số, <code>.tfvars</code> chứa giá trị cho từng môi trường, <code>for_each</code> nhận diện tài nguyên theo khoá. Lab này không giảng lại; nó bắt bạn dùng các thứ đó trên một cấu hình <em>đã apply</em>, nơi sửa sai là xoá nhầm.</p></div>
<table><thead><tr><th>Bài trong chương 3</th><th>Dùng lại ở đâu trong lab</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1 — Biến đầu vào</a></td><td>PR 3: kiểu, <code>validation</code>, <code>sensitive</code>, mỗi môi trường một tfvars <em>và</em> một state (sổ Terraform ghi những gì nó đang quản)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2 — count, for_each</a></td><td>PR 1: <code>flatten</code>, khoá ổn định, khối <code>moved</code>; PR 3: toán tử ba ngôi</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3 — Phụ thuộc</a></td><td>PR 2: tham chiếu ngầm, <code>depends_on</code>, đọc <code>terraform graph</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4 — lifecycle</a></td><td>PR 4: <code>prevent_destroy</code>, <code>create_before_destroy</code>, <code>ignore_changes</code></td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Khởi đầu</span><span class="lz-t">Tái hiện lỗi</span><span class="lz-d">Apply hỏng, apply lại thì xanh. Ghi lại bằng chứng.</span></div>
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">count sang for_each</span><span class="lz-d">Đổi địa chỉ, không đổi hạ tầng.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Viết đúng phụ thuộc</span><span class="lz-d">Dựng từ số 0 trong một lượt.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Biến và môi trường</span><span class="lz-d">dev và prod, bí mật ra khỏi tệp mã.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">Chốt vòng đời</span><span class="lz-d">Thay đổi nguy hiểm bị từ chối.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 3</span><span class="lz-t">Đề tài của bạn</span><span class="lz-d">Nhiều bản ghi DNS từ một map.</span></div>
</div>
<p><strong>Pull request</strong> (PR, đề nghị gộp thay đổi để người khác xem trước) trong lab là một commit kèm ghi chú ba dòng: đổi gì, <code>plan</code> (bản xem trước thay đổi) nói gì, quay lui ra sao.</p>

<h3>Đề bài và yêu cầu</h3>
<ol>
<li>Chạy mã khởi đầu, ghi lại: apply lần đầu hỏng ở đâu, bỏ một tên miền ở giữa danh sách thì plan làm gì.</li>
<li>PR 1: bản ghi DNS dùng <code>for_each</code> trên một map sinh từ <code>services</code> (mỗi dịch vụ có nhiều tên). Khoá dạng <code>dịch_vụ/tên</code>. Plan phải là <code>0 to add, 0 to change, 0 to destroy</code>.</li>
<li>PR 2: <code>node canh.mjs</code> đạt cả sáu luật cạnh, và <code>node dung-moi.mjs</code> in <code>PASS</code>.</li>
<li>PR 3: có <code>env/prod.tfvars</code> và <code>env/dev.tfvars</code>, mỗi môi trường một state; bốn đầu vào sai trong <code>bad/</code> bị từ chối; mật khẩu không nằm trong tệp <code>.tf</code> hay <code>.tfvars</code> nào của repo (kho mã).</li>
<li>PR 4: <code>node thu.mjs</code> in <code>all 9 cases pass</code>.</li>
<li>Mỗi lần apply đều đã đọc plan trước. Không tệp state hay plan nào lọt vào Git.</li>
</ol>
<p><strong>Giới hạn:</strong> không cần tài khoản cloud. <code>terraform_data</code> là tài nguyên dựng sẵn, chỉ ghi giá trị vào state; ở đây nó đóng vai bản ghi DNS, cơ sở dữ liệu, kho ảnh và ứng dụng. <code>clb.example</code> và các địa chỉ <code>203.0.113.x</code> dành riêng cho tài liệu, không trỏ tới ai. Mật khẩu trong lab là chuỗi giả.</p>

<h3>Chuẩn bị</h3>
<p>Cần lab dựng ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, thêm Node 22 trở lên, Git và <code>jq</code> (công cụ đọc JSON). Windows thì làm trong WSL2 (Linux chạy bên trong Windows). Output trong bài chạy ở bản dưới đây trên macOS arm64; ID và vài dòng thứ tự trên máy bạn sẽ khác.</p>
<div class="out">$ terraform version
Terraform v1.5.7
on darwin_arm64</div>
<pre><code class="language-bash">mkdir -p iac-lab/lab3/scripts iac-lab/lab3/bad iac-lab/lab3/env &amp;&amp; cd iac-lab/lab3</code></pre>
<p>Mọi lệnh sau chạy trong <code>iac-lab/lab3</code>. Dán các dòng sau vào <code>.gitignore</code> (danh sách tệp Git bỏ qua):</p>
<pre><code class="language-text">.terraform/
*.tfstate
*.tfstate.*
*.tfplan
tfplan
.run/
.fresh-*/
terraform.tfvars</code></pre>

<h3>Mã khởi đầu</h3>
<p>Lưu <code>main.tf</code>. Giữ nguyên cả những chỗ trông kỳ:</p>
<pre><code class="language-text"># Viết vội. "Cứ apply hai lần là xanh."
variable "names" {
  type    = list(string)
  default = ["@", "www", "api", "ssh"]
}

variable "db_password" {
  type = string
}

resource "terraform_data" "record" {
  count = length(var.names)

  input = {
    fqdn    = var.names[count.index] == "@" ? "clb.example" : "&#36;{var.names[count.index]}.clb.example"
    type    = "A"
    content = "203.0.113.50"
    proxied = true
    ttl     = 1
  }
}

resource "terraform_data" "db" {
  input            = { name = "clb-db", engine = "postgres-16" }
  triggers_replace = "postgres-16"
}

resource "terraform_data" "schema" {
  provisioner "local-exec" {
    command = "node scripts/schema.mjs"
  }
}

resource "terraform_data" "seed" {
  provisioner "local-exec" {
    command = "node scripts/seed.mjs"
  }
}

resource "terraform_data" "media" {
  input            = "clb-media"
  triggers_replace = "clb-media"

  depends_on = [terraform_data.seed] # "cho chắc"
}

resource "terraform_data" "app" {
  input = {
    name     = "clb-web"
    db_host  = "clb-db"
    bucket   = terraform_data.media.output
    replicas = 2
  }
}</code></pre>
<p>Tệp <code>terraform.tfvars</code> (tệp giá trị được nạp tự động) chỉ có một dòng:</p>
<pre><code class="language-text">db_password = "demo-only-clb-password"</code></pre>
<p>Hai script giả làm hai việc thật: tạo bảng, rồi chèn dữ liệu đầu tiên. <code>provisioner "local-exec"</code> là khối chạy một lệnh trên máy đang apply khi tài nguyên được tạo; ở đây chỉ mượn để có "việc tốn thời gian". <code>scripts/schema.mjs</code>:</p>
<pre><code class="language-javascript">// Giả vờ tạo bảng. Mất một lúc, như một migration thật.
import fs from 'node:fs';
await new Promise((r) =&gt; setTimeout(r, 1500));
fs.mkdirSync('.run', { recursive: true });
fs.writeFileSync('.run/schema.ok', 'tables created&#92;n');</code></pre>
<p><code>scripts/seed.mjs</code>:</p>
<pre><code class="language-javascript">// Giả vờ chèn những dòng đầu tiên. Cần bảng đã tồn tại.
import fs from 'node:fs';
if (!fs.existsSync('.run/schema.ok')) {
  console.log('seed: no tables yet, cannot insert');
  process.exit(1);
}
console.log('seed: rows inserted');</code></pre>
<pre><code class="language-bash">terraform init
terraform apply        # đọc plan, gõ yes</code></pre>
<div class="out">Plan: 9 to add, 0 to change, 0 to destroy.
terraform_data.seed: Creating...
terraform_data.schema: Creating...
terraform_data.db: Creating...
terraform_data.record[3]: Creating...
terraform_data.seed: Provisioning with 'local-exec'...
terraform_data.db: Creation complete after 0s [id=c1100677-55a1-7f4b-7479-e24753c947e6]
terraform_data.record[2]: Creating...
terraform_data.record[0]: Creating...
terraform_data.record[1]: Creating...
terraform_data.seed (local-exec): Executing: ["/bin/sh" "-c" "node scripts/seed.mjs"]
terraform_data.schema: Provisioning with 'local-exec'...
terraform_data.schema (local-exec): Executing: ["/bin/sh" "-c" "node scripts/schema.mjs"]
terraform_data.record[1]: Creation complete after 0s [id=374ec579-ac0f-b3e8-2cbb-666382ca8cb7]
terraform_data.record[3]: Creation complete after 0s [id=f4bade5a-86d4-00ff-422a-fa9d2901e210]
terraform_data.record[2]: Creation complete after 0s [id=007fbdb4-7e56-c6fa-855e-2f3921ec07fc]
terraform_data.record[0]: Creation complete after 0s [id=289fa7bb-711b-7b89-f99b-09b80dd14464]
terraform_data.seed (local-exec): seed: no tables yet, cannot insert
terraform_data.schema: Creation complete after 2s [id=59d6ba62-7c82-c61d-2ed3-c354daede30c]

Error: local-exec provisioner error

  with terraform_data.seed,
  on main.tf line 35, in resource "terraform_data" "seed":
  35:   provisioner "local-exec" {

Error running command 'node scripts/seed.mjs': exit status 1. Output: seed:
no tables yet, cannot insert

[exit 1]</div>
<p>Terraform khởi động <code>seed</code> cùng lúc với <code>schema</code>. <code>seed</code> không tìm thấy bảng nên hỏng. Giờ làm theo "lời dặn":</p>
<div class="out">  # terraform_data.seed is tainted, so must be replaced
-/+ resource "terraform_data" "seed" {
      ~ id = "ce2f453e-5b27-4010-2b58-a4ae4bd7a7c8" -&gt; (known after apply)
    }

Plan: 3 to add, 0 to change, 1 to destroy.
…
Apply complete! Resources: 3 added, 0 changed, 1 destroyed.</div>
<p>Xanh. Nhưng lỗi không được sửa: <code>seed</code> bị đánh dấu <em>tainted</em> (hỏng, phải làm lại) và lần hai tệp <code>schema.ok</code> đã nằm sẵn trên đĩa. Tiếp theo, thử bỏ <code>www</code> khỏi giữa danh sách mà không sửa tệp:</p>
<pre><code class="language-bash">terraform plan -var 'names=["@","api","ssh"]'</code></pre>
<div class="out">…
  # terraform_data.record[1] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "374ec579-ac0f-b3e8-2cbb-666382ca8cb7"
      ~ input  = {
          ~ fqdn    = "www.clb.example" -&gt; "api.clb.example"
…
  # terraform_data.record[2] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "007fbdb4-7e56-c6fa-855e-2f3921ec07fc"
      ~ input  = {
          ~ fqdn    = "api.clb.example" -&gt; "ssh.clb.example"
…
  # terraform_data.record[3] will be destroyed
  # (because index [3] is out of range for count)
…
Plan: 0 to add, 2 to change, 1 to destroy.</div>
<p>Bạn chỉ muốn bỏ một tên. Plan sửa hai bản ghi khác và xoá <code>ssh</code>, vì <code>count</code> nhận diện theo vị trí.</p>

<h3>Ba công cụ chấm (cho sẵn)</h3>
<p>Bạn không phải viết ba tệp này. Chúng đặt cạnh <code>main.tf</code>. <code>dung-moi.mjs</code> chép mã (không chép state) sang một thư mục tạm rồi apply <strong>một lần</strong>:</p>
<pre><code class="language-javascript">// Thư mục này dựng được từ số 0 trong MỘT lượt apply không?
// Chép mã (không chép state) sang một thư mục dùng xong bỏ. Cách dùng: node dung-moi.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const dir = fs.mkdtempSync('.fresh-');
for (const f of fs.readdirSync('.')) {
  if (f.endsWith('.tf') || f === 'terraform.tfvars' || f === 'env' || f === 'scripts') {
    fs.cpSync(f, &#96;&#36;{dir}/&#36;{f}&#96;, { recursive: true });
  }
}

const env = { ...process.env };
delete env.TF_DATA_DIR;
env.TF_VAR_db_password ??= 'lab-only-clb-Passw0rd-01'; // giá trị giả cho lab
const tf = (...args) =&gt; spawnSync('terraform', [...args, '-no-color'], { cwd: dir, encoding: 'utf8', env });

tf('init');
const vars = fs.existsSync(&#96;&#36;{dir}/env/prod.tfvars&#96;) ? ['-var-file=env/prod.tfvars'] : [];
const r = tf('apply', '-auto-approve', '-input=false', ...vars);
const text = &#96;&#36;{r.stdout}&#36;{r.stderr}&#96;;
for (const line of text.split('&#92;n')) {
  if (/^(Apply complete|Error:)|^terraform_data&#92;.&#92;w+ &#92;(local-exec&#92;): seed/.test(line)) console.log(line);
}
console.log(r.status === 0 ? 'PASS: built from nothing in one apply' : &#96;FAIL: apply exit &#36;{r.status}&#96;);
fs.rmSync(dir, { recursive: true, force: true });
process.exitCode = r.status === 0 ? 0 : 1;</code></pre>
<p><code>canh.mjs</code> đọc đồ thị và hỏi "A có thật sự chờ B không?":</p>
<pre><code class="language-javascript">// Đồ thị phụ thuộc có nói đúng điều ta muốn không?
// Cách dùng: terraform graph | node canh.mjs
import fs from 'node:fs';

const clean = (s) =&gt; s.replace(/^&#92;[root&#92;] /, '').replace(/ &#92;(expand&#92;)$/, '');
const edges = new Map();
for (const [, a, b] of fs.readFileSync(0, 'utf8').matchAll(/"([^"]+)" -&gt; "([^"]+)"/g)) {
  if (!edges.has(clean(a))) edges.set(clean(a), []);
  edges.get(clean(a)).push(clean(b));
}

// Terraform bỏ cạnh đã suy ra được qua đường khác, nên phải đi theo cả đường.
function needs(from, to, seen = new Set()) {
  for (const next of edges.get(from) ?? []) {
    if (next === to) return true;
    if (!seen.has(next) &amp;&amp; needs(next, to, seen.add(next))) return true;
  }
  return false;
}

const rules = [
  ['schema', 'db', true],
  ['seed', 'schema', true],
  ['app', 'db', true],
  ['app', 'seed', true],
  ['record', 'app', true],
  ['media', 'seed', false],
];

let failed = 0;
for (const [a, b, wanted] of rules) {
  const ok = needs(&#96;terraform_data.&#36;{a}&#96;, &#96;terraform_data.&#36;{b}&#96;) === wanted;
  if (!ok) failed += 1;
  console.log(&#96;&#36;{ok ? 'ok ' : 'BAD'} &#36;{a.padEnd(6)} &#36;{wanted ? 'must wait for    ' : 'must not wait for'} &#36;{b}&#96;);
}
console.log(failed ? &#96;&#36;{failed} edge rule(s) broken&#96; : 'the graph says what we mean');
process.exitCode = failed ? 1 : 0;</code></pre>
<p>Dùng Terraform bản mới thì đồ thị mặc định được rút gọn (xem bài 3.3); nếu kết quả của <code>canh.mjs</code> khác bài, chạy <code>terraform graph -type=plan</code>. Bài chưa thử trên bản mới. Chạy cả hai công cụ trên mã khởi đầu:</p>
<pre><code class="language-bash">node dung-moi.mjs
terraform graph | node canh.mjs</code></pre>
<div class="out">$ node dung-moi.mjs
terraform_data.seed (local-exec): seed: no tables yet, cannot insert
Error: local-exec provisioner error
FAIL: apply exit 1
[exit 1]
$ terraform graph | node canh.mjs
BAD schema must wait for     db
BAD seed   must wait for     schema
BAD app    must wait for     db
ok  app    must wait for     seed
BAD record must wait for     app
BAD media  must not wait for seed
5 edge rule(s) broken
[exit 1]</div>
<p>Đọc kỹ dòng <code>ok app must wait for seed</code>. Nó "đạt" <em>nhờ may</em>: <code>app</code> tham chiếu <code>media</code>, mà <code>media</code> có một <code>depends_on</code> viết "cho chắc" tới <code>seed</code>. Đó chính là luật cuối đang báo <code>BAD</code>. Giờ commit mã khởi đầu: <code>git init -b main &amp;&amp; git add -A &amp;&amp; git commit -m starter</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thử "dựng được chưa" ngay trong thư mục đã apply.</strong> Ở đó state còn nhớ tài nguyên, đĩa còn tệp <code>.run/schema.ok</code>. Plan sạch không nói gì về ngày dựng lại. Cách tránh: thử từ bản sao không có state và không có tệp thừa, đúng như <code>dung-moi.mjs</code> làm (với hạ tầng thật là một môi trường tạm, học ở chương 10).</p></div>

<h3>PR 1 — từ count sang for_each, không đổi gì ngoài đời</h3>
<p>Quy tắc của một PR <strong>refactor</strong> (sắp xếp lại mã mà không đổi hành vi): hạ tầng không đổi. Việc của bạn:</p>
<ul>
<li>Biến <code>services</code> kiểu <code>map(object)</code>: <code>web</code> có hai tên <code>@</code> (chính tên miền) và <code>www</code>; <code>api</code>, <code>ssh</code> mỗi cái một tên.</li>
<li>Dùng <code>flatten</code> (làm phẳng danh sách lồng nhau) và biểu thức <code>for</code> để ra một map có khoá <code>web/@</code>, <code>web/www</code>, <code>api/api</code>, <code>ssh/ssh</code>.</li>
<li>Giữ đúng giá trị hôm nay, kể cả <code>ssh</code> đang <code>proxied</code> (đi qua proxy, trạm trung gian của Cloudflare). Chưa sửa lỗi ở PR này.</li>
<li>Đặt phần bản ghi trong <code>records.tf</code>, các tài nguyên còn lại vẫn ở <code>main.tf</code>.</li>
</ul>
<p>Viết xong, chạy <code>terraform plan</code>. Gần như chắc bạn thấy:</p>
<div class="out">…
Plan: 4 to add, 0 to change, 4 to destroy.</div>
<p><code>record[0]</code> và <code>record["web/@"]</code> là hai <strong>địa chỉ</strong> (tên Terraform ghi trong state cho một vật) không liên quan. <strong>Đừng apply.</strong> Viết các khối <code>moved</code> trong <code>moved.tf</code>; trước khi viết, dùng <code>terraform state show 'terraform_data.record[1]'</code> để biết số nào đang là tên nào.</p>
<div class="out">…
  # terraform_data.record[2] has moved to terraform_data.record["api/api"]
    resource "terraform_data" "record" {
        id     = "007fbdb4-7e56-c6fa-855e-2f3921ec07fc"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.record[3] has moved to terraform_data.record["ssh/ssh"]
    resource "terraform_data" "record" {
        id     = "f4bade5a-86d4-00ff-422a-fa9d2901e210"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.record[0] has moved to terraform_data.record["web/@"]
    resource "terraform_data" "record" {
        id     = "289fa7bb-711b-7b89-f99b-09b80dd14464"
        # (2 unchanged attributes hidden)
    }

  # terraform_data.record[1] has moved to terraform_data.record["web/www"]
    resource "terraform_data" "record" {
        id     = "374ec579-ac0f-b3e8-2cbb-666382ca8cb7"
        # (2 unchanged attributes hidden)
    }

Plan: 0 to add, 0 to change, 0 to destroy.</div>
<pre><code class="language-bash">terraform plan -out=tfplan     # phải đúng 0 / 0 / 0
terraform apply tfplan
git add -A &amp;&amp; git commit -m "PR 1: for_each over a flattened map"</code></pre>

<h3>PR 2 — viết đúng phụ thuộc</h3>
<p>Với mỗi luật <code>BAD</code>, hỏi một câu: <em>bên sau có dùng giá trị của bên trước không?</em></p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Có dùng giá trị</span><span class="lz-v">Tham chiếu nó (<code>loại.tên.thuộc_tính</code>). Cạnh tự có, giá trị tự đi theo.</span></div>
<div class="lz-layer"><span class="lz-k">Không dùng, nhưng phải chờ</span><span class="lz-v"><code>depends_on</code> kèm một dòng comment nói vì sao.</span></div>
<div class="lz-layer"><span class="lz-k">Không cần chờ</span><span class="lz-v">Xoá <code>depends_on</code> "cho chắc".</span></div>
</div>
<p>Sau khi sửa:</p>
<div class="out">$ terraform graph | node canh.mjs
ok  schema must wait for     db
ok  seed   must wait for     schema
ok  app    must wait for     db
ok  app    must wait for     seed
ok  record must wait for     app
ok  media  must not wait for seed
the graph says what we mean
$ node dung-moi.mjs
terraform_data.seed (local-exec): seed: rows inserted
Apply complete! Resources: 9 added, 0 changed, 0 destroyed.
PASS: built from nothing in one apply</div>
<p>Plan trên hạ tầng đang chạy lại rất nhỏ:</p>
<div class="out">…
  # terraform_data.schema will be updated in-place
  ~ resource "terraform_data" "schema" {
        id     = "59d6ba62-7c82-c61d-2ed3-c354daede30c"
      + input  = "clb-db"
      + output = (known after apply)
    }

Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p><code>depends_on</code> và việc đổi từ chữ gõ cứng sang tham chiếu cùng giá trị không sinh dòng nào. <code>schema</code> chỉ nhận thêm <code>input</code>, và lệnh <code>local-exec</code> của nó <strong>không chạy lại</strong>, vì provisioner chỉ chạy lúc tạo. Đừng tưởng sửa phụ thuộc là migration (thay đổi cấu trúc bảng) được chạy lại. Apply rồi commit.</p>
<p>Đây là phần của <code>terraform graph</code> sau PR 2 nói về tài nguyên (đọc <code>"A" -&gt; "B"</code> là "A cần B"):</p>
<div class="out">…
		"[root] terraform_data.app (expand)" -&gt; "[root] terraform_data.media (expand)"
		"[root] terraform_data.app (expand)" -&gt; "[root] terraform_data.seed (expand)"
		"[root] terraform_data.db (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
		"[root] terraform_data.media (expand)" -&gt; "[root] provider[&#92;"terraform.io/builtin/terraform&#92;"]"
		"[root] terraform_data.record (expand)" -&gt; "[root] local.records (expand)"
		"[root] terraform_data.record (expand)" -&gt; "[root] terraform_data.app (expand)"
		"[root] terraform_data.schema (expand)" -&gt; "[root] terraform_data.db (expand)"
		"[root] terraform_data.seed (expand)" -&gt; "[root] terraform_data.schema (expand)"
…</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">db · media</div><div class="lz-nsub">Không cần ai. Chạy trước, cùng lúc.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">schema cần db</div><div class="lz-nsub">Cạnh ngầm: input tham chiếu tên cơ sở dữ liệu.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">seed cần schema</div><div class="lz-nsub">depends_on: cái nó cần là tệp trên đĩa, không phải giá trị.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">app cần seed, db, media</div><div class="lz-nsub">Hai cạnh từ tham chiếu, một từ depends_on. Cạnh app → db không in riêng vì đã suy ra qua seed.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">record cần app</div><div class="lz-nsub">Đừng công bố tên khi chưa có gì trả lời.</div></div></div>
</div>
<div class="note-ct"><p>cuongthai.com từng gặp đúng loại lỗi thứ tự này, dù không dùng Terraform: ngày 03/07/2026, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau, và feed trả lỗi 500 vì schema (cấu trúc bảng) của cơ sở dữ liệu đi sau ảnh Docker mới. Cách sửa là bỏ deploy-khi-push, chỉ deploy bằng một script chạy tay với trình tự cố định. Đồ thị Terraform giữ thứ tự <em>trong một lượt apply</em>; nó không ngăn hai lượt chạy chồng nhau (đó là việc của khoá state, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>).</p></div>

<h3>PR 3 — biến có kiểu, hai môi trường, bí mật ra ngoài</h3>
<p>Dev dùng tên miền <code>dev.clb.example</code>, chạy một bản, không có SSH. Hai tệp giá trị dưới đây là <em>dữ liệu đề cho</em>. <code>env/prod.tfvars</code>:</p>
<pre><code class="language-text">environment = "prod"
zone        = "clb.example"
server_ip   = "203.0.113.50"
image_tag   = "v1"

services = {
  web = { hosts = ["@", "www"] }
  api = { hosts = ["api"] }
  ssh = { hosts = ["ssh"], proxied = false }
}</code></pre>
<p><code>env/dev.tfvars</code>:</p>
<pre><code class="language-text">environment = "dev"
zone        = "dev.clb.example"
server_ip   = "203.0.113.60"
image_tag   = "latest"
replicas    = 1

services = {
  web = { hosts = ["@"] }
  api = { hosts = ["api"] }
}</code></pre>
<p>Việc của bạn gồm bốn phần. Tên biến, tên thuộc tính và câu lỗi phải <strong>đúng từng chữ</strong>: tệp tfvars đề cho và trình thử <code>thu.mjs</code> gọi chúng bằng đúng các tên đó.</p>
<p><strong>1. Biến, trong <code>variables.tf</code>.</strong> "Không có" ở cột default nghĩa là người chạy bắt buộc phải đưa giá trị.</p>
<table><thead><tr><th>Biến</th><th>Kiểu</th><th>default</th><th>Dùng ở đâu / luật</th></tr></thead><tbody>
<tr><td><code>environment</code></td><td><code>string</code></td><td>không có</td><td>Hậu tố tên; chỉ nhận <code>dev</code> hoặc <code>prod</code></td></tr>
<tr><td><code>zone</code></td><td><code>string</code></td><td>không có</td><td><code>fqdn</code> (tên miền đầy đủ) của bản ghi</td></tr>
<tr><td><code>server_ip</code></td><td><code>string</code></td><td>không có</td><td><code>content</code> của bản ghi; phải là IPv4</td></tr>
<tr><td><code>services</code></td><td><code>map(object)</code>: <code>hosts = list(string)</code>, <code>proxied = optional(bool, true)</code></td><td>không có (bỏ default đã viết ở PR 1)</td><td>Sinh map bản ghi; không tên máy nào khai hai lần</td></tr>
<tr><td><code>image_tag</code></td><td><code>string</code></td><td>không có</td><td>Đuôi tên của <code>app</code></td></tr>
<tr><td><code>replicas</code></td><td><code>number</code></td><td><code>2</code></td><td><code>app.input.replicas</code></td></tr>
<tr><td><code>log_level</code></td><td><code>string</code></td><td><code>"info"</code></td><td><code>app.input.log_level</code> (thuộc tính mới)</td></tr>
<tr><td><code>db_engine</code></td><td><code>string</code></td><td><code>"postgres-16"</code></td><td><code>db.input.engine</code> và <code>db.triggers_replace</code></td></tr>
<tr><td><code>db_password</code></td><td><code>string</code></td><td>không có</td><td>Output <code>database_url</code>; <code>sensitive = true</code>, <code>nullable = false</code></td></tr>
</tbody></table>
<p><strong>2. Giá trị đi vào đâu.</strong> Thay mọi chữ gõ cứng bằng bảng dưới đây.</p>
<table><thead><tr><th>Tài nguyên</th><th>Thuộc tính</th><th>Giá trị</th></tr></thead><tbody>
<tr><td><code>db</code></td><td><code>input</code></td><td><code>{ name = "clb-db&lt;suffix&gt;", engine = var.db_engine }</code></td></tr>
<tr><td><code>db</code></td><td><code>triggers_replace</code></td><td><code>var.db_engine</code></td></tr>
<tr><td><code>media</code></td><td><code>input</code>, <code>triggers_replace</code></td><td>cả hai đều là <code>"clb-media&lt;suffix&gt;"</code></td></tr>
<tr><td><code>app</code></td><td><code>input.name</code></td><td><code>"clb-web&lt;suffix&gt;-&lt;image_tag&gt;"</code> (ví dụ <code>clb-web-v1</code>, <code>clb-web-dev-latest</code>)</td></tr>
<tr><td><code>app</code></td><td><code>input.db_host</code>, <code>input.bucket</code></td><td>Giữ hai tham chiếu đã viết ở PR 2: tên của <code>db</code>, output của <code>media</code></td></tr>
<tr><td><code>app</code></td><td><code>input.replicas</code>, <code>input.log_level</code></td><td><code>var.replicas</code>, <code>var.log_level</code></td></tr>
<tr><td><code>record</code></td><td><code>input.fqdn</code></td><td><code>var.zone</code> khi tên là <code>@</code>, còn lại <code>"&lt;host&gt;.&lt;zone&gt;"</code></td></tr>
<tr><td><code>record</code></td><td><code>input.content</code></td><td><code>var.server_ip</code></td></tr>
<tr><td><code>record</code></td><td><code>input.ttl</code></td><td><code>1</code> khi proxied (Cloudflare hiểu là "tự động"), <code>300</code> giây khi không</td></tr>
</tbody></table>
<p><code>&lt;suffix&gt;</code> là hậu tố: rỗng ở prod (nên prod giữ tên cũ <code>clb-db</code>, <code>clb-media</code>), là <code>-dev</code> ở dev. Một toán tử ba ngôi trong <code>locals</code> là đủ.</p>
<p><strong>3. Luật kiểm.</strong> Luật nhìn một biến đặt ở biến; luật cần hai giá trị dùng <code>precondition</code> (điều kiện kiểm trước khi xử lý tài nguyên). <code>thu.mjs</code> tìm chữ trong câu lỗi, nên chép nguyên văn.</p>
<table><thead><tr><th>Luật</th><th>Đặt ở</th><th>error_message</th></tr></thead><tbody>
<tr><td>Môi trường là dev hoặc prod</td><td><code>validation</code> của <code>environment</code></td><td><code>The environment must be dev or prod.</code></td></tr>
<tr><td>Địa chỉ máy là IPv4</td><td><code>validation</code> của <code>server_ip</code></td><td><code>The server_ip value must be an IPv4 address.</code></td></tr>
<tr><td>Không tên máy nào khai hai lần</td><td><code>validation</code> của <code>services</code></td><td><code>A host name is declared twice.</code></td></tr>
<tr><td>Tên bắt đầu bằng <code>ssh.</code> không được proxied</td><td><code>precondition</code> của <code>record</code></td><td><code>SSH does not pass through the HTTP proxy.</code></td></tr>
<tr><td>Prod không chạy tag (nhãn phiên bản ảnh) <code>latest</code></td><td><code>precondition</code> của <code>app</code></td><td><code>Production needs a pinned image tag, not latest.</code></td></tr>
<tr><td>Nhắc khi tên gốc không có bản ghi</td><td><code>check "apex"</code> (chỉ cảnh báo)</td><td><code>The zone apex has no record.</code></td></tr>
</tbody></table>
<p><strong>4. Output và bí mật.</strong></p>
<ul>
<li>Output <code>database_url</code>, đánh dấu <code>sensitive</code>: <code>postgresql://clb:&lt;db_password&gt;@&lt;db name&gt;:5432/clb</code>, trong đó tên lấy từ output của <code>db</code>.</li>
<li>Xoá <code>terraform.tfvars</code>. Mật khẩu đi qua biến môi trường <code>TF_VAR_db_password</code>.</li>
</ul>
<p>State đang có là của prod, nên prod giữ tệp <code>terraform.tfstate</code>, dev dùng <code>dev.tfstate</code>. Để không ai phải tự ghép tay, cặp "tệp giá trị + tệp state" nằm trong một script cho sẵn, <code>run.mjs</code>:</p>
<pre><code class="language-javascript">// Một chỗ duy nhất ghép môi trường với tệp giá trị VÀ tệp state của nó.
// Cách dùng: node run.mjs &lt;dev|prod&gt; &lt;plan|apply&gt; [extra terraform options]
import { spawnSync } from 'node:child_process';

const STATE = { prod: 'terraform.tfstate', dev: 'dev.tfstate' };
const [env, command, ...extra] = process.argv.slice(2);

if (!Object.hasOwn(STATE, env ?? '') || !['plan', 'apply'].includes(command)) {
  console.log('usage: node run.mjs &lt;dev|prod&gt; &lt;plan|apply&gt; [options]');
  process.exit(1);
}

const args = [command, &#96;-var-file=env/&#36;{env}.tfvars&#96;, &#96;-state=&#36;{STATE[env]}&#96;, ...extra];
console.log(&#96;&gt; terraform &#36;{args.join(' ')}&#96;);
const r = spawnSync('terraform', args, { stdio: 'inherit' });
process.exit(r.status ?? 1);</code></pre>
<p>Cờ <code>-state</code> chỉ để học với state cục bộ. Dự án thật tách bằng thư mục và backend (nơi lưu state), học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">bài 5.3</a>. Trước tiên, chạy plan mà không đưa tệp giá trị nào:</p>
<pre><code class="language-bash">export TF_VAR_db_password=lab-only-clb-Passw0rd-01     # chuỗi giả
terraform plan -input=false</code></pre>
<div class="out">…
Error: No value for required variable

  on variables.tf line 1:
   1: variable "environment" {

The root module input variable "environment" is not set, and has no default
value. Use a -var or -var-file command line argument to provide a value for
this variable.
…
[exit 1]</div>
<p>Thiếu là lỗi ngay, không có chuyện "dựng một môi trường nào đó". Giờ xem prod:</p>
<pre><code class="language-bash">node run.mjs prod plan -out=tfplan</code></pre>
<div class="out">…
  # terraform_data.app will be updated in-place
  ~ resource "terraform_data" "app" {
        id     = "6fb45287-fad2-9827-6aa1-eb08380da25c"
      ~ input  = {
          + log_level = "info"
          ~ name      = "clb-web" -&gt; "clb-web-v1"
…
  # terraform_data.record["ssh/ssh"] will be updated in-place
  ~ resource "terraform_data" "record" {
        id     = "f4bade5a-86d4-00ff-422a-fa9d2901e210"
      ~ input  = {
          ~ proxied = true -&gt; false
          ~ ttl     = 1 -&gt; 300
…
Plan: 0 to add, 2 to change, 0 to destroy.

Changes to Outputs:
  + database_url = (sensitive value)</div>
<p>Hai dấu <code>~</code> (sửa tại chỗ), cả hai đều cố ý: ứng dụng mang phiên bản trong tên, và SSH thôi đi qua proxy. Apply đúng tệp plan đó rồi dựng dev:</p>
<pre><code class="language-bash">terraform apply tfplan             # prod: state mặc định
node run.mjs dev apply             # đọc plan, gõ yes
terraform state list -state=dev.tfstate
node run.mjs prod plan             # prod không đổi</code></pre>
<div class="out">$ terraform state list -state=dev.tfstate
terraform_data.app
terraform_data.db
terraform_data.media
terraform_data.record["api/api"]
terraform_data.record["web/@"]
terraform_data.schema
terraform_data.seed
…
No changes. Your infrastructure matches the configuration.</div>
<p>Giờ chép trình thử vào cạnh <code>main.tf</code>. <code>thu.mjs</code> chạy chín tình huống trên state prod, không apply gì:</p>
<pre><code class="language-javascript">// Kiểm hành vi: mỗi ca chạy "terraform plan" trên state PROD và
// nói rõ điều gì phải xảy ra. Không apply gì. Cách dùng: node thu.mjs
import { spawnSync } from 'node:child_process';

const env = { ...process.env };
env.TF_VAR_db_password ??= 'lab-only-clb-Passw0rd-01'; // giá trị giả cho lab
const PROD = '-var-file=env/prod.tfvars';

const cases = [
  ['unknown environment', ['-var-file=bad/env.tfvars'], 1, 'must be dev or prod'],
  ['host declared twice', ['-var-file=bad/dup-host.tfvars'], 1, 'declared twice'],
  ['ssh behind proxy', ['-var-file=bad/ssh-proxied.tfvars'], 1, 'SSH does not pass'],
  ['latest tag in prod', ['-var-file=bad/latest.tfvars'], 1, 'pinned image tag'],
  ['dev values, prod state', ['-var-file=env/dev.tfvars'], 1, 'Instance cannot be destroyed'],
  ['database engine change', ['-var=db_engine=postgres-17'], 1, 'Instance cannot be destroyed'],
  ['autoscaler owns replicas', ['-var=replicas=9'], 0, 'No changes.'],
  ['log level still visible', ['-var=log_level=debug'], 0, '0 to add, 1 to change, 0 to destroy'],
  ['new image: create first', ['-var=image_tag=v2'], 0, '+/- resource "terraform_data" "app"'],
];

let failed = 0;
for (const [title, args, exit, text] of cases) {
  const r = spawnSync('terraform', ['plan', '-no-color', '-input=false', PROD, ...args], { encoding: 'utf8', env });
  const out = &#96;&#36;{r.stdout}&#36;{r.stderr}&#96;.replace(/&#92;s+/g, ' ');
  const ok = r.status === exit &amp;&amp; out.includes(text);
  if (!ok) failed += 1;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{title.padEnd(26)} exit &#36;{r.status}, wanted &#36;{exit} and "&#36;{text}"&#96;);
}
console.log(failed ? &#96;&#36;{failed} of &#36;{cases.length} cases failed&#96; : &#96;all &#36;{cases.length} cases pass&#96;);
process.exitCode = failed ? 1 : 0;</code></pre>
<p>Bốn tệp đầu vào sai. <code>bad/env.tfvars</code>, <code>bad/dup-host.tfvars</code>, <code>bad/ssh-proxied.tfvars</code>, <code>bad/latest.tfvars</code>:</p>
<pre><code class="language-text"># bad/env.tfvars
environment = "production"

# bad/dup-host.tfvars
services = {
  web = { hosts = ["@", "www"] }
  api = { hosts = ["www"] }
}

# bad/ssh-proxied.tfvars
services = {
  web = { hosts = ["@"] }
  ssh = { hosts = ["ssh"] }
}

# bad/latest.tfvars
image_tag = "latest"</code></pre>
<pre><code class="language-bash">node thu.mjs</code></pre>
<div class="out">$ node thu.mjs
PASS  unknown environment        exit 1, wanted 1 and "must be dev or prod"
PASS  host declared twice        exit 1, wanted 1 and "declared twice"
PASS  ssh behind proxy           exit 1, wanted 1 and "SSH does not pass"
PASS  latest tag in prod         exit 1, wanted 1 and "pinned image tag"
FAIL  dev values, prod state     exit 0, wanted 1 and "Instance cannot be destroyed"
FAIL  database engine change     exit 0, wanted 1 and "Instance cannot be destroyed"
FAIL  autoscaler owns replicas   exit 0, wanted 0 and "No changes."
PASS  log level still visible    exit 0, wanted 0 and "0 to add, 1 to change, 0 to destroy"
FAIL  new image: create first    exit 0, wanted 0 and "+/- resource "terraform_data" "app""
4 of 9 cases failed
[exit 1]</div>
<p>Bốn ca đầu đã đạt. Bốn ca đỏ là việc của PR 4. Một ca xanh sẵn (<code>log level still visible</code>) là lưới an toàn: PR 4 không được làm nó đỏ. Trước khi đi tiếp, hãy nhìn điều gì xảy ra nếu ai đó quên <code>run.mjs</code> và đưa giá trị dev vào state prod:</p>
<pre><code class="language-bash">terraform plan -var-file=env/dev.tfvars     # chỉ plan, ĐỪNG apply</code></pre>
<div class="out">…
  # terraform_data.media must be replaced
…
  # terraform_data.record["ssh/ssh"] will be destroyed
  # (because key ["ssh/ssh"] is not in for_each map)
…
Plan: 1 to add, 5 to change, 3 to destroy.</div>
<p>Terraform không dựng dev bên cạnh prod. Nó định <strong>biến prod thành dev</strong>: xoá kho ảnh, xoá bản ghi SSH. Còn mật khẩu thì sao?</p>
<pre><code class="language-bash">jq -r '.outputs.database_url.value' terraform.tfstate
terraform output</code></pre>
<div class="out">$ jq -r '.outputs.database_url.value' terraform.tfstate
postgresql://clb:lab-only-clb-Passw0rd-01@clb-db:5432/clb
$ terraform output
database_url = &lt;sensitive&gt;</div>
<p>Màn hình che, state vẫn giữ chữ rõ. Mật khẩu đã ra khỏi tệp mã, nhưng <em>chưa</em> ra khỏi state; bảo vệ state là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>. Lab cố ý không đặt <code>validation</code> độ dài cho mật khẩu: bài 3.1 đã thấy trên 1.5.7, luật đó khi sai sẽ in giá trị ra màn hình. Commit PR 3.</p>

<h3>PR 4 — chốt vòng đời</h3>
<p>Việc của bạn, trong <code>main.tf</code>:</p>
<ul>
<li><code>prevent_destroy</code> (chặn xoá) cho <code>db</code> và <code>media</code>.</li>
<li>Một "thẻ tên môi trường": <code>terraform_data.environment</code> có <code>triggers_replace = var.environment</code> (giá trị này đổi thì phải thay cả tài nguyên) và <code>prevent_destroy</code>. Đổi môi trường trên cùng state sẽ đòi thay thẻ, và bị chặn.</li>
<li><code>app</code>: image mới thì thay bản mới, tạo trước xoá sau (<code>create_before_destroy</code>).</li>
<li><code>app</code>: số bản chạy (<code>replicas</code>) do bộ tự co giãn quản, Terraform đừng kéo về (<code>ignore_changes</code>), nhưng các thuộc tính khác vẫn phải thấy thay đổi.</li>
</ul>
<pre><code class="language-bash">terraform plan -var-file=env/prod.tfvars -out=tfplan</code></pre>
<div class="out">…
  # terraform_data.app must be replaced
+/- resource "terraform_data" "app" {
…
  # terraform_data.environment will be created
…
Plan: 2 to add, 0 to change, 1 to destroy.</div>
<p>Có một lần thay <code>app</code>: thêm <code>triggers_replace</code> vào tài nguyên đang chạy đã đủ làm nó bị thay. Ở dự án thật, đây là dòng bạn phải ghi trong PR và hỏi: thay lúc này được không?</p>
<div class="out">…
terraform_data.app: Creating...
terraform_data.app: Creation complete after 0s [id=498ca833-6a9a-2aa2-a3ff-8c0cd8df634d]
terraform_data.app (deposed object 001f0b8f): Destroying... [id=6fb45287-fad2-9827-6aa1-eb08380da25c]
terraform_data.app: Destruction complete after 0s

Apply complete! Resources: 2 added, 0 changed, 1 destroyed.</div>
<p>Bản mới tạo xong rồi bản cũ (<em>deposed</em>, bị truất chỗ) mới bị xoá. Rồi chạy trình thử:</p>
<div class="out">$ node thu.mjs
PASS  unknown environment        exit 1, wanted 1 and "must be dev or prod"
PASS  host declared twice        exit 1, wanted 1 and "declared twice"
PASS  ssh behind proxy           exit 1, wanted 1 and "SSH does not pass"
PASS  latest tag in prod         exit 1, wanted 1 and "pinned image tag"
PASS  dev values, prod state     exit 1, wanted 1 and "Instance cannot be destroyed"
PASS  database engine change     exit 1, wanted 1 and "Instance cannot be destroyed"
PASS  autoscaler owns replicas   exit 0, wanted 0 and "No changes."
PASS  log level still visible    exit 0, wanted 0 and "0 to add, 1 to change, 0 to destroy"
PASS  new image: create first    exit 0, wanted 0 and "+/- resource "terraform_data" "app""
all 9 cases pass</div>
<p>Dựng thẻ cho dev luôn (<code>node run.mjs dev apply</code>). Thử lại đúng lỗi ghép nhầm môi trường:</p>
<div class="out">…
Plan: 0 to add, 2 to change, 0 to destroy.
…
Error: Instance cannot be destroyed

  on main.tf line 7:
   7: resource "terraform_data" "environment" {
…
  on main.tf line 43:
  43: resource "terraform_data" "media" {
…
[exit 1]</div>
<p>Hai chốt cùng kêu. Để ý phần plan dở dang phía trên: <code>db</code> định bị <em>đổi tên tại chỗ</em> thành <code>clb-db-dev</code>. <code>prevent_destroy</code> của nó không phản đối, vì không có gì bị xoá. Chính vì chốt xoá không đỡ được kiểu đó nên mới cần thẻ môi trường.</p>
<p>Hai điều nữa đáng xem. Một: thay image và đổi <code>replicas</code> cùng lúc.</p>
<pre><code class="language-bash">terraform plan -var-file=env/prod.tfvars -var image_tag=v2 -var replicas=9</code></pre>
<div class="out">…
+/- resource "terraform_data" "app" {
      ~ id               = "498ca833-6a9a-2aa2-a3ff-8c0cd8df634d" -&gt; (known after apply)
      ~ input            = {
          ~ name      = "clb-web-v1" -&gt; "clb-web-v2"
          ~ replicas  = 2 -&gt; 9
…
Plan: 1 to add, 0 to change, 1 to destroy.</div>
<p><code>replicas = 2 -&gt; 9</code> xuất hiện dù đã <code>ignore_changes</code>: khi <em>tạo bản mới</em>, giá trị trong mã được dùng lại. Hai: ai đã bị lan <code>create_before_destroy</code>?</p>
<div class="out">$ jq -c '.resources[] | select(.instances[0].create_before_destroy) | .name' terraform.tfstate
"app"
"db"
"media"
"schema"
"seed"</div>
<p>Bạn chỉ khai cho <code>app</code>. Terraform tự bật cho mọi thứ <code>app</code> phụ thuộc, kể cả <code>db</code> và <code>media</code>. Với cơ sở dữ liệu thật có tên phải duy nhất, điều này đáng biết trước.</p>
<p>Đóng lab: plan sạch, đồ thị đúng, vẫn dựng được từ số 0, rồi commit.</p>
<div class="out">…
No changes. Your infrastructure matches the configuration.
…
$ terraform graph | node canh.mjs
ok  schema must wait for     db
ok  seed   must wait for     schema
ok  app    must wait for     db
ok  app    must wait for     seed
ok  record must wait for     app
ok  media  must not wait for seed
the graph says what we mean
$ node dung-moi.mjs
terraform_data.seed (local-exec): seed: rows inserted
Apply complete! Resources: 10 added, 0 changed, 0 destroyed.
PASS: built from nothing in one apply</div>
<div class="out">$ git log --oneline
a4a7893 PR 4: lifecycle guards
014c3e4 PR 3: typed variables, two environments, secret out of the repo
0319a78 PR 2: write the real dependencies
ec17d33 PR 1: for_each over a flattened map
a51192e starter</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy chốt kêu thì tắt chốt cho xong việc.</strong> Thông báo của Terraform gợi ý tắt <code>prevent_destroy</code> hoặc dùng <code>-target</code> (chỉ làm một phần). Gợi ý đó giúp <em>lệnh chạy được</em>, không nói rằng việc đó an toàn. Cách tránh: trả lời trước ba câu "xoá cái gì, dữ liệu đi đâu, bản sao lưu nào đã phục hồi thử"; nếu vẫn phải gỡ thì gỡ trong một PR riêng có người duyệt.</p></div>

<h3>Dọn dẹp</h3>
<pre><code class="language-bash">terraform plan -destroy -var-file=env/prod.tfvars     # xem trước, không xoá</code></pre>
<div class="out">…
Plan: 0 to add, 0 to change, 7 to destroy.
…
  on main.tf line 16:
  16: resource "terraform_data" "db" {
…
[exit 1]</div>
<p>Ba tài nguyên có chốt chặn cả lượt destroy. Đây là đồ giả, nên: đổi ba dòng <code>prevent_destroy</code> thành <code>false</code>, chạy <code>terraform destroy -var-file=env/prod.tfvars</code>, rồi <code>terraform destroy -var-file=env/dev.tfvars -state=dev.tfstate</code>, và trả mã về bằng <code>git restore main.tf</code>.</p>

<h3>Gợi ý — đọc từng bậc một</h3>
<p>Tự làm ít nhất 30 phút. Kẹt mới đọc bậc 1, vẫn kẹt mới đọc tiếp.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>PR 1: giá trị đi vào <code>input</code> của từng bản ghi phải giống hệt hôm qua. Chỉ địa chỉ được đổi.</li>
<li>PR 2: script <code>seed.mjs</code> đọc gì? Thứ đó do ai tạo? Terraform có nhìn thấy điều đó trong mã không?</li>
<li>PR 3: luật nhìn được từ <em>một</em> biến thì đặt ở biến; luật cần hai giá trị thì đặt ở tài nguyên.</li>
<li>PR 4: với mỗi tài nguyên hỏi "mất nó thì mất gì?" và "ai khác ngoài mã được sửa nó?".</li>
</ul>
<h4>Bậc 2 — công cụ</h4>
<ul>
<li><code>flatten([for service, s in var.services : [for host in s.hosts : {…}]])</code>, rồi <code>{ for h in local.host_list : h.key =&gt; … }</code>.</li>
<li><code>schema</code> cần một <em>giá trị</em> của <code>db</code>; <code>seed</code>, <code>app</code>, <code>record</code> có phụ thuộc ẩn.</li>
<li>Trùng tên máy: so <code>length(...)</code> với <code>length(distinct(...))</code>.</li>
<li><code>app</code> là object, nên thuộc tính trong <code>ignore_changes</code> viết bằng dấu chấm.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li><code>moved { from = terraform_data.record[0]  to = terraform_data.record["web/@"] }</code>, mỗi đối số một dòng.</li>
<li><code>suffix = var.environment == "prod" ? "" : "-&#36;{var.environment}"</code>.</li>
<li><code>precondition</code> của app: <code>var.environment != "prod" || var.image_tag != "latest"</code>.</li>
<li><code>ignore_changes = [input.replicas]</code>, <code>triggers_replace = var.image_tag</code>.</li>
</ul>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Giải thích được vì sao apply lần hai "xanh" mà lỗi vẫn còn</td><td>Hỏi miệng, kèm output khởi đầu</td><td>1</td></tr>
<tr><td>PR 1: 0 add, 0 change, 0 destroy</td><td>Đoạn plan trong ghi chú PR</td><td>2</td></tr>
<tr><td>PR 2: sáu luật cạnh đúng, dựng từ số 0 một lượt</td><td><code>canh.mjs</code>, <code>dung-moi.mjs</code> thoát mã 0</td><td>2</td></tr>
<tr><td>PR 3: hai môi trường, bốn đầu vào sai bị từ chối, mật khẩu không ở trong repo</td><td>Bốn ca đầu của <code>thu.mjs</code>; <code>git grep -l Passw0rd</code> chỉ liệt kê <code>thu.mjs</code> và <code>dung-moi.mjs</code></td><td>2</td></tr>
<tr><td>PR 4: chín ca đạt</td><td><code>node thu.mjs</code></td><td>2</td></tr>
<tr><td>Mỗi <code>depends_on</code>, <code>lifecycle</code> có comment nói vì sao</td><td>Đọc diff</td><td>1</td></tr>
</tbody></table>
<p>Từ 8 điểm là đạt. Commit tệp state, tệp plan hoặc mật khẩu thật thì làm lại phần đó, bất kể tổng điểm. (Hai trình thử có sẵn một mật khẩu <em>giả</em> làm mặc định; đừng sửa nó thành mật khẩu thật.)</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Tuần đầu ở một dự án outsourcing (làm thuê cho khách hàng), intern thường nhận đúng loại repo này: người trước viết, "chạy được". Việc nên làm trước khi sửa: hỏi state nằm đâu, môi trường nào ghép với tệp giá trị nào, và đã ai thử dựng từ số 0 chưa.</li>
<li>Mọi thay đổi qua PR có bản plan đính kèm. Refactor (có <code>moved</code>) tách khỏi thay đổi hành vi.</li>
<li>Cặp "môi trường ↔ state ↔ quyền" do pipeline (chuỗi bước tự động) cố định; người không tự gõ <code>-var-file</code> cho prod từ laptop.</li>
<li>Các kịch bản kiểm như <code>thu.mjs</code> chạy tự động trên mỗi PR. Công cụ chuyên dụng (<code>terraform test</code> từ bản 1.6, policy trên plan) học ở chương 10.</li>
<li>Góc kẻ xấu: ai sửa được mã cũng sửa được trình thử và gỡ được chốt trong cùng PR. Thư mục chốt chặn cần người sở hữu bắt buộc duyệt.</li>
</ul>

<h3>Với cuongthai.com thì sao, và khi nào chưa cần</h3>
<div class="note-ct"><p>cuongthai.com là một VPS chạy Docker Compose sau Cloudflare, deploy bằng script chạy tay, bí mật nằm trong tệp <code>.env</code> trên VPS. Phần chương này thay được là thứ quanh máy: bản ghi DNS và bucket R2 viết từ một map, có luật kiểm và chốt xoá. Nó không thay trình tự kéo ảnh và tráo container, không sao lưu PostgreSQL, và không giữ bí mật tốt hơn <code>.env</code> nếu state không được bảo vệ.</p></div>
<p>Một môi trường, vài bản ghi gần như không đổi: bảng điều khiển cộng một tệp ghi chú vẫn đủ. Đáng làm khi có môi trường thứ hai, người thứ hai được sửa, hoặc bạn cần dựng lại mà không dựa vào trí nhớ.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Apply lần đầu lỗi, lần hai thành công. Có sao không?"</strong><br>Trả lời mẫu: "Có. Thường là thiếu một phụ thuộc. Lần hai đạt vì phần cần có đã được tạo ở lần một. Dựng mới sẽ lỗi lại. Em tìm xem tài nguyên hỏng cần gì mà không khai." <em>Đào sâu:</em> "Vì sao Terraform không tự biết?" — nó chỉ thấy tham chiếu trong mã, không thấy chương trình trong lệnh đọc tệp nào. <em>Lỗi hay gặp:</em> đề xuất thêm vòng lặp "apply tới khi xanh" trong CI.</p>
<p><strong>2. (Intern → 1 năm) "Đổi <code>count</code> sang <code>for_each</code> trên tài nguyên đang chạy thế nào?"</strong><br>Trả lời mẫu: "Viết <code>moved</code> cho từng bản, kiểm chỉ số nào là tên nào bằng <code>state show</code>, chỉ merge khi plan là 0 add, 0 change, 0 destroy." <em>Đào sâu:</em> "Vì sao thấy <code>~</code> cũng phải dừng?" — có thể đã ghép chéo hai bản. <em>Lỗi hay gặp:</em> apply cho nó tạo lại.</p>
<p><strong>3. (1–2 năm) "Làm sao chặn việc đưa tfvars dev lên state prod?"</strong><br>Trả lời mẫu: "Trước hết đừng để người ghép tay: pipeline cố định cặp tệp giá trị, backend và quyền. Thêm một chốt trong mã nếu cần, và đọc dòng tổng của plan." <em>Đào sâu:</em> "Thẻ môi trường trong lab hở ở đâu?" — gỡ khối đó đi là hết chốt; state mới rỗng thì nó không có gì để so. <em>Lỗi hay gặp:</em> nói <code>validation</code> chặn được, trong khi <code>validation</code> không nhìn thấy state.</p>
<p><strong>4. (3 năm trở lên) "Team bạn dùng <code>ignore_changes</code> thế nào cho khỏi che mất lỗi?"</strong><br>Trả lời mẫu: "Chỉ liệt kê đúng thuộc tính có chủ khác, ghi tên chủ, và có phép thử hai chiều: đổi thứ bị lờ phải ra No changes, đổi thứ khác phải thấy." <em>Đào sâu:</em> "Khi tài nguyên bị thay mới thì sao?" — giá trị trong mã được áp lại, cần biết số đó còn hợp lý không. <em>Lỗi hay gặp:</em> <code>ignore_changes = all</code> để plan "sạch".</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Bản cuối sau PR 4. <code>moved.tf</code> (từ PR 1):</p>
<pre><code class="language-text">moved {
  from = terraform_data.record[0]
  to   = terraform_data.record["web/@"]
}

moved {
  from = terraform_data.record[1]
  to   = terraform_data.record["web/www"]
}

moved {
  from = terraform_data.record[2]
  to   = terraform_data.record["api/api"]
}

moved {
  from = terraform_data.record[3]
  to   = terraform_data.record["ssh/ssh"]
}</code></pre>
<p>Bản <code>records.tf</code> của PR 1 còn chứa biến và giá trị mặc định:</p>
<pre><code class="language-text">variable "zone" {
  type    = string
  default = "clb.example"
}

variable "server_ip" {
  type    = string
  default = "203.0.113.50"
}

variable "services" {
  description = "Public services; each one owns a list of host names"
  type = map(object({
    hosts   = list(string)
    proxied = optional(bool, true)
  }))
  default = {
    web = { hosts = ["@", "www"] }
    api = { hosts = ["api"] }
    ssh = { hosts = ["ssh"] } # vẫn proxied: PR 1 không đổi hành vi
  }
}

locals {
  # dịch vụ -&gt; tên máy là hai tầng: làm phẳng rồi đặt khoá.
  host_list = flatten([
    for service, s in var.services : [
      for host in s.hosts : { key = "&#36;{service}/&#36;{host}", host = host, proxied = s.proxied }
    ]
  ])

  records = {
    for h in local.host_list : h.key =&gt; {
      fqdn    = h.host == "@" ? var.zone : "&#36;{h.host}.&#36;{var.zone}"
      type    = "A"
      content = var.server_ip
      proxied = h.proxied
      ttl     = h.proxied ? 1 : 300
    }
  }
}

resource "terraform_data" "record" {
  for_each = local.records

  input = each.value
}</code></pre>
<p>Ở PR 1, <code>main.tf</code> chỉ bỏ biến <code>names</code> và khối <code>record</code> cũ. <code>main.tf</code> sau PR 2:</p>
<pre><code class="language-text">variable "db_password" {
  type = string
}

resource "terraform_data" "db" {
  input            = { name = "clb-db", engine = "postgres-16" }
  triggers_replace = "postgres-16"
}

resource "terraform_data" "schema" {
  # Migration nhắm vào CSDL này: là một giá trị, nên tham chiếu.
  input = terraform_data.db.output.name

  provisioner "local-exec" {
    command = "node scripts/schema.mjs"
  }
}

resource "terraform_data" "seed" {
  # Phụ thuộc ẩn: seed.mjs cần bảng, nhưng không dùng giá trị nào của schema.
  depends_on = [terraform_data.schema]

  provisioner "local-exec" {
    command = "node scripts/seed.mjs"
  }
}

resource "terraform_data" "media" {
  input            = "clb-media"
  triggers_replace = "clb-media"
}

resource "terraform_data" "app" {
  input = {
    name     = "clb-web"
    db_host  = terraform_data.db.output.name
    bucket   = terraform_data.media.output
    replicas = 2
  }

  # Phụ thuộc ẩn: app không được chạy trước khi có dữ liệu đầu tiên.
  depends_on = [terraform_data.seed]
}</code></pre>
<p>PR 2 còn thêm <code>depends_on = [terraform_data.app]</code> vào khối <code>record</code>. Từ PR 3, mọi biến chuyển sang <code>variables.tf</code>:</p>
<pre><code class="language-text">variable "environment" {
  type = string # cố ý không có mặc định

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "The environment must be dev or prod."
  }
}

variable "zone" {
  type = string
}

variable "server_ip" {
  type = string

  validation {
    condition     = can(cidrnetmask("&#36;{var.server_ip}/32"))
    error_message = "The server_ip value must be an IPv4 address."
  }
}

variable "services" {
  description = "Public services; each one owns a list of host names"
  type = map(object({
    hosts   = list(string)
    proxied = optional(bool, true)
  }))

  validation {
    condition     = length(flatten([for s in values(var.services) : s.hosts])) == length(distinct(flatten([for s in values(var.services) : s.hosts])))
    error_message = "A host name is declared twice."
  }
}

variable "image_tag" {
  type = string
}

variable "replicas" {
  type    = number
  default = 2
}

variable "log_level" {
  type    = string
  default = "info"
}

variable "db_engine" {
  type    = string
  default = "postgres-16"
}

variable "db_password" {
  type      = string
  sensitive = true
  nullable  = false
}</code></pre>
<p><code>records.tf</code> bản cuối:</p>
<pre><code class="language-text">locals {
  # dịch vụ -&gt; tên máy là hai tầng: làm phẳng rồi đặt khoá.
  host_list = flatten([
    for service, s in var.services : [
      for host in s.hosts : { key = "&#36;{service}/&#36;{host}", host = host, proxied = s.proxied }
    ]
  ])

  records = {
    for h in local.host_list : h.key =&gt; {
      fqdn    = h.host == "@" ? var.zone : "&#36;{h.host}.&#36;{var.zone}"
      type    = "A"
      content = var.server_ip
      proxied = h.proxied
      ttl     = h.proxied ? 1 : 300
    }
  }
}

resource "terraform_data" "record" {
  for_each = local.records

  input = each.value

  # Phụ thuộc ẩn: đừng công bố tên khi app chưa chạy.
  depends_on = [terraform_data.app]

  lifecycle {
    precondition {
      condition     = !(each.value.proxied &amp;&amp; startswith(each.value.fqdn, "ssh."))
      error_message = "SSH does not pass through the HTTP proxy."
    }
  }
}

# Chỉ cảnh báo, không chặn.
check "apex" {
  assert {
    condition     = anytrue([for r in values(local.records) : r.fqdn == var.zone])
    error_message = "The zone apex has no record."
  }
}</code></pre>
<p><code>main.tf</code> bản cuối:</p>
<pre><code class="language-text">locals {
  # prod giữ tên cũ; môi trường khác thêm hậu tố.
  suffix = var.environment == "prod" ? "" : "-&#36;{var.environment}"
}

# Không cho biến môi trường này thành môi trường khác trong cùng một state.
resource "terraform_data" "environment" {
  input            = var.environment
  triggers_replace = var.environment

  lifecycle {
    prevent_destroy = true
  }
}

resource "terraform_data" "db" {
  input            = { name = "clb-db&#36;{local.suffix}", engine = var.db_engine }
  triggers_replace = var.db_engine

  lifecycle {
    prevent_destroy = true
  }
}

resource "terraform_data" "schema" {
  # Migration nhắm vào CSDL này: là một giá trị, nên tham chiếu.
  input = terraform_data.db.output.name

  provisioner "local-exec" {
    command = "node scripts/schema.mjs"
  }
}

resource "terraform_data" "seed" {
  # Phụ thuộc ẩn: seed.mjs cần bảng, nhưng không dùng giá trị nào của schema.
  depends_on = [terraform_data.schema]

  provisioner "local-exec" {
    command = "node scripts/seed.mjs"
  }
}

resource "terraform_data" "media" {
  input            = "clb-media&#36;{local.suffix}"
  triggers_replace = "clb-media&#36;{local.suffix}"

  lifecycle {
    prevent_destroy = true
  }
}

resource "terraform_data" "app" {
  input = {
    name      = "clb-web&#36;{local.suffix}-&#36;{var.image_tag}"
    db_host   = terraform_data.db.output.name
    bucket    = terraform_data.media.output
    replicas  = var.replicas
    log_level = var.log_level
  }

  # Image mới nghĩa là một bản app mới.
  triggers_replace = var.image_tag

  # Phụ thuộc ẩn: app không được chạy trước khi có dữ liệu đầu tiên.
  depends_on = [terraform_data.seed]

  lifecycle {
    create_before_destroy = true
    ignore_changes        = [input.replicas] # do bộ tự co giãn quản

    precondition {
      condition     = var.environment != "prod" || var.image_tag != "latest"
      error_message = "Production needs a pinned image tag, not latest."
    }
  }
}

output "database_url" {
  value     = "postgresql://clb:&#36;{var.db_password}@&#36;{terraform_data.db.output.name}:5432/clb"
  sensitive = true
}</code></pre>
<p>Không có khối <code>dynamic</code> nào trong lời giải, và đó là chủ ý: <code>terraform_data</code> không có khối con để sinh. Chương 3 dạy bốn cách lặp; chọn đúng nghĩa là không dùng cái không cần.</p>

<h3>🚀 Thử thách thêm</h3>
<p><strong>1. Phá chốt một cách vô tình.</strong> Đổi <code>[input.replicas]</code> thành <code>[input["replicas"]]</code> rồi chạy <code>node thu.mjs</code>. Plan vẫn chạy, không lỗi cú pháp, nhưng:</p>
<div class="out">$ node thu.mjs
PASS  unknown environment        exit 1, wanted 1 and "must be dev or prod"
PASS  host declared twice        exit 1, wanted 1 and "declared twice"
PASS  ssh behind proxy           exit 1, wanted 1 and "SSH does not pass"
PASS  latest tag in prod         exit 1, wanted 1 and "pinned image tag"
PASS  dev values, prod state     exit 1, wanted 1 and "Instance cannot be destroyed"
PASS  database engine change     exit 1, wanted 1 and "Instance cannot be destroyed"
PASS  autoscaler owns replicas   exit 0, wanted 0 and "No changes."
FAIL  log level still visible    exit 0, wanted 0 and "0 to add, 1 to change, 0 to destroy"
PASS  new image: create first    exit 0, wanted 0 and "+/- resource "terraform_data" "app""
1 of 9 cases failed
[exit 1]</div>
<p>Thay đổi <code>log_level</code> đã bị lờ. Chỉ có phép thử "thứ khác vẫn phải thấy" bắt được. Sửa lại.</p>
<p><strong>2. Tự tạo một vòng.</strong> Trong <code>input</code> của <code>db</code> thêm <code>app = terraform_data.app.id</code>, chạy <code>terraform validate</code>:</p>
<div class="out">$ terraform validate

Error: Cycle: terraform_data.schema, terraform_data.seed, terraform_data.app, terraform_data.db

[exit 1]</div>
<p>Vẽ ra giấy bốn nút đó, chỉ ra cạnh nào bạn vừa thêm làm khép vòng, rồi gỡ.</p>
<p><strong>3.</strong> Thêm một môi trường <code>staging</code>. Đếm xem phải sửa bao nhiêu chỗ ngoài tệp tfvars. Con số đó là lý do chương 5 có module (cụm cấu hình đóng gói để dùng lại).</p>

<h3>🛠 Mốc dự án 3: nhiều bản ghi DNS từ một map</h3>
<p>Mở <code>moc-2/</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-6-lab">Mốc 2</a>, tạo <code>moc-3/</code> từ bản sao <em>mã</em>. Mốc 3 làm hai việc: bản tập (<code>terraform_data</code>) có hai môi trường và có trình thử; bản Cloudflare sinh bản ghi từ map <code>services</code>.</p>
<table><thead><tr><th>Đề tài</th><th>Map nên có</th><th>Chốt và phép thử riêng của đề</th></tr></thead><tbody>
<tr><td>LabFlow (đề mặc định)</td><td>web, API, nơi nhận dữ liệu IoT</td><td>Thiết bị gửi qua tên nào, có qua được proxy không; chặn xoá dữ liệu đo</td></tr>
<tr><td>Web đồ án nhóm SWP391</td><td>demo, API, staging</td><td>Tag <code>latest</code> bị cấm ở bản chấm đồ án</td></tr>
<tr><td>Blog / portfolio</td><td>tên gốc, www, ảnh</td><td>Tên gốc luôn phải có bản ghi; chặn xoá bucket ảnh</td></tr>
<tr><td>API Node.js có dev và prod</td><td>API, trang quản trị</td><td>Giá trị dev không lên được state prod</td></tr>
<tr><td>Dịch vụ Spring Boot sau nginx</td><td>API, SSH chỉ DNS</td><td>SSH không được proxied</td></tr>
<tr><td>Phòng lab tại nhà</td><td>vài máy ảo</td><td>Địa chỉ nội bộ không được lên DNS công khai</td></tr>
<tr><td>Tự chọn</td><td>ít nhất bốn tên</td><td>Ít nhất một chốt dữ liệu</td></tr>
</tbody></table>
<p>Bản Cloudflare nối tiếp mã mốc 2: vẫn là <code>cloudflare_dns_record.record</code> và <code>cloudflare_r2_bucket.photos</code>. <code>cloudflare/main.tf</code>:</p>
<pre><code class="language-text">terraform {
  required_version = "&gt;= 1.5.0"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "5.30.0"
    }
  }
}

provider "cloudflare" {} # đọc CLOUDFLARE_API_TOKEN

data "cloudflare_zone" "this" {
  filter = {
    name = var.zone_name
  }
}

locals {
  host_list = flatten([
    for service, s in var.services : [
      for host in s.hosts : { key = "&#36;{service}/&#36;{host}", host = host, proxied = s.proxied }
    ]
  ])

  host_records = {
    for h in local.host_list : h.key =&gt; {
      name    = h.host == "@" ? var.zone_name : "&#36;{h.host}.&#36;{var.zone_name}"
      type    = "A"
      content = var.server_ipv4
      proxied = h.proxied
      ttl     = h.proxied ? 1 : 300
    }
  }

  # CNAME, TXT... giữ khoá của mốc 2, nên địa chỉ không đổi.
  other_records = {
    for key, r in var.other_records : key =&gt; {
      name    = r.name == "@" ? var.zone_name : "&#36;{r.name}.&#36;{var.zone_name}"
      type    = r.type
      content = r.content
      proxied = r.proxied
      ttl     = r.ttl
    }
  }

  records = merge(local.host_records, local.other_records)
}

resource "cloudflare_dns_record" "record" {
  for_each = local.records

  zone_id = data.cloudflare_zone.this.id
  name    = each.value.name
  type    = each.value.type
  content = each.value.content
  proxied = each.value.proxied
  ttl     = each.value.ttl
  comment = "managed by terraform"

  lifecycle {
    precondition {
      condition     = !(each.value.proxied &amp;&amp; startswith(each.value.name, "ssh."))
      error_message = "SSH does not pass through the HTTP proxy."
    }
  }
}

resource "cloudflare_r2_bucket" "photos" {
  account_id = data.cloudflare_zone.this.account.id
  name       = var.bucket_name

  lifecycle {
    prevent_destroy = true
  }
}</code></pre>
<p><code>cloudflare/variables.tf</code>:</p>
<pre><code class="language-text">variable "zone_name" {
  type = string # zone THỬ của bạn

  validation {
    condition     = var.zone_name != "cuongthai.com"
    error_message = "The lab must never point at a production zone."
  }
}

variable "server_ipv4" {
  type = string

  validation {
    condition     = can(cidrnetmask("&#36;{var.server_ipv4}/32"))
    error_message = "The server_ipv4 value must be an IPv4 address."
  }
}

variable "bucket_name" {
  type = string
}

variable "services" {
  type = map(object({
    hosts   = list(string)
    proxied = optional(bool, true)
  }))

  validation {
    condition     = length(flatten([for s in values(var.services) : s.hosts])) == length(distinct(flatten([for s in values(var.services) : s.hosts])))
    error_message = "A host name is declared twice."
  }
}

variable "other_records" {
  type = map(object({
    name    = string
    type    = string
    content = string
    ttl     = optional(number, 1)
    proxied = optional(bool, false)
  }))
  default = {}
}</code></pre>
<p><code>cloudflare/moved.tf</code>, ví dụ cho trường hợp mốc 2 của bạn có khoá <code>api</code> và <code>ssh</code>:</p>
<pre><code class="language-text"># Mỗi bản ghi đang có trong state mốc 2 cần một khối.
moved {
  from = cloudflare_dns_record.record["api"]
  to   = cloudflare_dns_record.record["api/api"]
}

moved {
  from = cloudflare_dns_record.record["ssh"]
  to   = cloudflare_dns_record.record["ssh/ssh"]
}</code></pre>
<p><code>cloudflare/lab.tfvars</code>:</p>
<pre><code class="language-text">server_ipv4 = "203.0.113.50"
bucket_name = "my-test-media"

services = {
  web = { hosts = ["@", "www"] }
  api = { hosts = ["api"] }
  ssh = { hosts = ["ssh"], proxied = false }
}</code></pre>
<p>Các tệp đã qua <code>terraform fmt -check</code>, và Terraform đọc ra đúng provider (plugin nói chuyện với từng nhà cung cấp) cần tải, chưa tải và chưa gọi API:</p>
<div class="out">$ terraform fmt -check -recursive start pr1 pr2 pr3 pr4 env bad cloud; echo "exit code $?"
exit code 0
$ cd cloud &amp;&amp; terraform providers

Providers required by configuration:
.
└── provider[registry.terraform.io/cloudflare/cloudflare] 5.30.0</div>
<p><strong>Nếu mốc 2 bạn còn giữ tài nguyên thật:</strong> chép cả <code>terraform.tfstate</code> sang <code>moc-3/cloudflare/</code> (không commit), và từ đó <em>không</em> chạy lệnh nào trong <code>moc-2/cloudflare/</code> nữa: hai bản state cùng quản một vật sẽ giẫm lên nhau. <code>lab.tfvars</code> ở trên chỉ là mẫu: sửa <code>bucket_name</code> đúng tên bucket đang có, <code>server_ipv4</code> đúng địa chỉ đang dùng, và mỗi tên chỉ khai ở <em>một</em> nơi. Ví dụ mốc 2 có <code>www</code> là CNAME thì bỏ <code>www</code> khỏi <code>services</code> và khai nó trong <code>other_records</code>. Luật trùng tên trong mã mới chỉ nhìn <code>services</code>; mở rộng nó sang <code>other_records</code> là một điểm cộng.</p>
<p>Trước khi chạy, bỏ tệp <code>records.auto.tfvars</code> của mốc 2. Bản ghi A chuyển vào <code>services</code> (mỗi khoá cũ cần một <code>moved</code>); bản ghi loại khác như CNAME, TXT chuyển vào <code>other_records</code> với <strong>đúng khoá cũ</strong>. Quên một bản ghi là plan sẽ xoá nó.</p>
<pre><code class="language-bash">read -rs CLOUDFLARE_API_TOKEN &amp;&amp; export CLOUDFLARE_API_TOKEN   # token hẹp, chỉ zone THỬ
export TF_VAR_zone_name="your-test-zone.example"
terraform init
terraform plan -var-file=lab.tfvars -out=tfplan</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải provider Cloudflare và không có tài khoản; mã mới chỉ qua <code>fmt</code>, còn phần <code>locals</code> được thử riêng bằng <code>console</code>) — trên máy bạn, cần thấy:</strong> nếu giữ state mốc 2, các bản ghi cũ hiện là <code>has moved to</code> hoặc không đổi, bản ghi mới là <code>+</code>, và <strong>không có dòng destroy nào</strong>. Giá trị đã đổi so với mốc 2 (ví dụ TTL) hiện là <code>~</code>: đọc và giải thích từng dòng. Nếu bắt đầu với state rỗng và zone chưa có bản ghi trùng tên thì chỉ có <code>+</code>. Quyền của token và cách dọn như ở mốc 2. <strong>Đạt khi:</strong> dòng tổng có <code>0 to destroy</code>, và sau apply, <code>terraform plan</code> không còn thay đổi.</p></div>
<p><strong>Nộp</strong> trong repo dự án: <code>moc-3/lab/</code> (hai tệp <code>env/*.tfvars</code>, <code>run.mjs</code>, <code>thu.mjs</code> sửa theo đề của bạn), <code>moc-3/cloudflare/</code>, <code>README.md</code> ghi cách chạy, hình đồ thị hoặc bảng "ai chờ ai", và đoạn plan của lần chuyển khoá.</p>
<p><strong>🎯 Đạt khi:</strong> trong <code>moc-3/lab/</code>, <code>dung-moi.mjs</code> in <code>PASS</code>; <code>thu.mjs</code> của bạn có ít nhất sáu ca (có cả ca phải từ chối lẫn ca phải cho qua) và đạt hết; <code>moc-3/cloudflare/</code> qua <code>terraform fmt -check</code>; lịch sử Git không có state, plan hay token. Gắn tag <code>moc-3</code>. Mốc 4 ở chương sau đưa state ra khỏi laptop (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Phần ngắn này làm <em>sau</em> khi xong lab, ở bản cuối, trước khi dọn dẹp.</p>
<div class="callout ok"><ol>
<li>Thêm tên <code>admin</code> vào dịch vụ <code>api</code> trong <code>env/prod.tfvars</code>, đoán dòng <code>Plan:</code> rồi chạy <code>node run.mjs prod plan</code>.</li>
<li>Khai thêm <code>www</code> cho <code>api</code> và đọc câu lỗi.</li>
<li>Chạy <code>terraform graph | node canh.mjs</code> sau khi xoá tạm dòng <code>depends_on</code> của <code>seed</code>; trả lại dòng đó.</li>
<li>Viết ba dòng: trong đề tài của bạn, thứ nào cần <code>prevent_destroy</code>, thứ nào tuyệt đối không nên đặt.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 ra <code>Plan: 1 to add, 0 to change, 0 to destroy.</code> với địa chỉ <code>record["api/admin"]</code>; bước 2 báo <code>A host name is declared twice.</code>; bước 3 thấy đúng dòng <code>BAD seed</code> về <code>schema</code> và, sau khi trả lại, <code>the graph says what we mean</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">resource address (địa chỉ tài nguyên)</span><span class="v">Tên trong state nối một dòng mã với một vật thật.</span></div>
<div class="kv"><span class="k">moved block (khối chuyển địa chỉ)</span><span class="v">Nói với Terraform địa chỉ cũ và mới là cùng một vật.</span></div>
<div class="kv"><span class="k">hidden dependency (phụ thuộc ẩn)</span><span class="v">B cần A xong trước nhưng không dùng giá trị nào của A.</span></div>
<div class="kv"><span class="k">precondition (điều kiện tiên quyết)</span><span class="v">Luật gắn vào tài nguyên, sai thì chặn plan.</span></div>
<div class="kv"><span class="k">negative test (kiểm ngược)</span><span class="v">Đưa đầu vào sai, đạt khi công cụ từ chối.</span></div>
<div class="kv"><span class="k">deposed (bản bị truất chỗ)</span><span class="v">Bản cũ còn trong state, chờ xoá sau khi có bản mới.</span></div>
<div class="kv"><span class="k">environment (môi trường)</span><span class="v">Một bản hạ tầng riêng (dev, prod) với giá trị, state và quyền riêng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>"Apply lần hai thì xanh" nghĩa là thiếu phụ thuộc; chỉ phép dựng từ số 0 mới lộ ra.</li>
<li>Đổi cách lặp là đổi địa chỉ: có <code>moved</code>, và plan phải 0 / 0 / 0.</li>
<li>Có giá trị thì tham chiếu; không có giá trị mới <code>depends_on</code>, kèm lý do.</li>
<li>Mỗi môi trường một tệp giá trị <em>và</em> một state; ghép nhầm là biến prod thành dev.</li>
<li>Chốt chỉ đáng tin khi có phép thử chứng minh nó chặn đúng và không che nhầm.</li>
<li><code>sensitive</code> che màn hình; state vẫn giữ mật khẩu chữ rõ, và đó là việc của chương 4.</li>
</ul>

<a class="link-card" href="https://developer.hashicorp.com/terraform/language/modules/develop/refactoring" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Refactoring (moved)</span><span class="lc-sub">Cách viết khối moved khi đổi count sang for_each hay đổi khoá.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/depends_on" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">depends_on</span><span class="lc-sub">Khi nào cần phụ thuộc ghi tay, và vì sao tài liệu coi nó là phương án cuối.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">lifecycle</span><span class="lc-sub">prevent_destroy, create_before_destroy, ignore_changes và giới hạn của chúng.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/values/variables" target="_blank" rel="noopener">
  <span class="lc-ico">🎛️</span>
  <span class="lc-body"><span class="lc-title">Input variables</span><span class="lc-sub">Kiểu, validation, sensitive và thứ tự ưu tiên của giá trị.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/cloudflare/cloudflare/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare provider</span><span class="lc-sub">Tra đúng tên trường theo đúng bản đang ghim (mốc 3 dùng 5.30.0).</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Chapter 3 quiz|||3.6 — Kiểm tra chương 3 (8 câu)",
      slug: "iac-3-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống của chương 3: thứ tự ưu tiên biến và validation, bí mật trong tệp plan, count, for_each và điều kiện, đọc đồ thị phụ thuộc, và ba quy tắc lifecycle.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Quiz</span>
<h2>Before you run plan, you should already know which addresses will move, change or disappear</h2>
<p class="lead">Eight situations from Chapter 3, in lesson order. You have 12 minutes. For each one, ask three things: which value does Terraform receive, which address is each object under, and what may it destroy. The plan behaviour in these questions was run with Terraform 1.5.7 using terraform_data (a built-in resource that only records values).</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: questions 1–2 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1 Input variables</a>, questions 3–4 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2 count and for_each</a>, questions 5–6 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3 Dependencies</a>, questions 7–8 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4 lifecycle rules</a>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-5-lab">Lab 3</a> puts all four together; redo it if two or more answers were wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say which value wins when one variable is set in several places, and list where a sensitive value is still readable.</li>
<li>I can say what plan does when that winning value breaks a validation condition: it fails and prints error_message.</li>
<li>I can predict a plan when an item leaves a count list or a for_each map, and use a moved block to keep an object.</li>
<li>I can read count = var.x ? 1 : 0 and say what is created or destroyed when var.x flips.</li>
<li>I can read an arrow in terraform graph to get the create and destroy order, and tell apart a reference, depends_on and replace_triggered_by.</li>
<li>I can say what each of the three lifecycle rules does not protect against.</li>
</ul>
<h3>The thread of Chapter 3</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3.1</span><span class="lz-t">What goes in</span><span class="lz-d">Typed variables, precedence, validation. sensitive hides the screen, not the storage.</span></div>
<div class="lz-step"><span class="lz-k">3.2</span><span class="lz-t">How many, under which name</span><span class="lz-d">count by position, for_each by key, ? 1 : 0 switches on or off. A new address needs moved.</span></div>
<div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">In what order</span><span class="lz-d">References draw the graph. depends_on is for needs that no value shows.</span></div>
<div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">What may be destroyed or reverted</span><span class="lz-d">prevent_destroy, create_before_destroy, ignore_changes, each with a gap.</span></div>
<div class="lz-step"><span class="lz-k">3.5</span><span class="lz-t">Prove it</span><span class="lz-d">Build from empty state in one apply, and show that dangerous changes are refused.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — answering from the intention of the change.</strong> "I only removed one item", "it is only paused", "I told it to ignore that field": Terraform does not read intentions. It compares addresses and values, under the rules written in the code at that moment. Work through the plan address by address before you choose.</p></div>
<div class="callout warn"><p><strong>In a real project.</strong> As an intern you may be handed a repository someone else wrote and asked to add or remove one entry: read the summary line and every destroy or replacement before asking for review. For cuongthai.com (one VPS, Docker Compose, a deploy script run by hand), a few rarely changed records can stay manual; these features pay off with a second environment, a second person editing, or a need to rebuild without relying on memory.</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/values/variables" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — input variables</span><span class="lc-sub">Types, validation, sensitive values and the order in which sources override each other.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — the lifecycle block</span><span class="lc-sub">create_before_destroy, prevent_destroy, ignore_changes, replace_triggered_by and their limits.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>Chưa chạy plan, bạn đã phải đoán được địa chỉ nào sẽ chuyển, đổi hay biến mất</h2>
<p class="lead">Tám tình huống của Chương 3, xếp theo thứ tự bài. Bạn có 12 phút. Với mỗi câu, hỏi ba điều: Terraform nhận giá trị nào, mỗi vật đang nằm ở địa chỉ (tên ghi trong state) nào, và nó được phép xoá gì. Hành vi của plan (bản dự kiến thay đổi) trong các câu hỏi đã được chạy bằng Terraform 1.5.7 với terraform_data (tài nguyên dựng sẵn, chỉ ghi giá trị).</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1–2 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-1-bien">3.1 Biến đầu vào</a>, câu 3–4 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-2-vong-lap">3.2 count và for_each</a>, câu 5–6 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">3.3 Phụ thuộc</a>, câu 7–8 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">3.4 Quy tắc lifecycle</a>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-5-lab">Lab 3</a> gộp cả bốn bài; sai từ hai câu trở lên thì làm lại lab.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được giá trị nào thắng khi một biến được đặt ở nhiều nơi, và kể được những chỗ giá trị sensitive (nhạy cảm) vẫn đọc ra được.</li>
<li>Tôi nói được plan làm gì khi giá trị thắng cuộc đó vi phạm condition của validation (kiểm tra hợp lệ): báo lỗi và in error_message.</li>
<li>Tôi đoán được plan khi một mục rời khỏi danh sách count (đánh số bản) hay map for_each (mỗi khoá một bản), và dùng khối moved (đã chuyển địa chỉ) để giữ lại vật.</li>
<li>Tôi đọc được count = var.x ? 1 : 0 (điều kiện ? đúng : sai) và nói được cái gì được tạo hay bị xoá khi var.x đổi.</li>
<li>Tôi đọc được mũi tên trong terraform graph (đồ thị phụ thuộc) để suy ra thứ tự tạo và xoá, và phân biệt được tham chiếu, depends_on (bắt xếp sau) với replace_triggered_by (bên kia đổi thì thay mới).</li>
<li>Tôi nói được mỗi quy tắc trong ba quy tắc lifecycle (vòng đời) KHÔNG che được điều gì.</li>
</ul>
<h3>Mạch của Chương 3</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3.1</span><span class="lz-t">Đưa gì vào</span><span class="lz-d">Biến có kiểu, thứ tự ưu tiên, validation (kiểm hợp lệ). sensitive che màn hình, không che nơi lưu.</span></div>
<div class="lz-step"><span class="lz-k">3.2</span><span class="lz-t">Mấy bản, tên gì</span><span class="lz-d">count theo vị trí, for_each theo khoá, ? 1 : 0 để bật tắt. Địa chỉ mới thì cần moved.</span></div>
<div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">Theo thứ tự nào</span><span class="lz-d">Tham chiếu vẽ ra đồ thị. depends_on dành cho nhu cầu không hiện qua giá trị nào.</span></div>
<div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">Được xoá hay sửa lại gì</span><span class="lz-d">prevent_destroy (chặn xoá), create_before_destroy (tạo trước), ignore_changes (bỏ qua), cái nào cũng có chỗ hở.</span></div>
<div class="lz-step"><span class="lz-k">3.5</span><span class="lz-t">Chứng minh</span><span class="lz-d">Dựng từ state rỗng trong một lượt apply (làm thật), và cho thấy thay đổi nguy hiểm bị từ chối.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả lời theo ý định của người sửa.</strong> "Tôi chỉ bỏ một mục", "chỉ tạm ngưng thôi", "tôi bảo nó lờ trường đó rồi": Terraform không đọc được ý định. Nó so địa chỉ và giá trị, theo đúng luật đang viết trong mã lúc đó. Hãy lần plan theo từng địa chỉ rồi mới chọn.</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Khi thực tập, bạn có thể nhận một repo (kho mã) người khác viết và được giao thêm hay bớt một mục: đọc dòng tổng và mọi chỗ xoá, thay mới trước khi nhờ người review (soát). Với cuongthai.com (một VPS, Docker Compose, script deploy chạy tay), vài bản ghi hiếm đổi vẫn sửa tay được; các tính năng này đáng công khi có môi trường thứ hai, người thứ hai cùng sửa, hoặc cần dựng lại mà không dựa vào trí nhớ.</p></div>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/values/variables" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — biến đầu vào</span><span class="lc-sub">Kiểu, validation, giá trị nhạy cảm và thứ tự các nguồn đè lên nhau.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform — khối lifecycle</span><span class="lc-sub">create_before_destroy, prevent_destroy, ignore_changes, replace_triggered_by và giới hạn của chúng.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A project has this variable:\n\nvariable \"replicas\" {\n  type    = number\n  default = 1\n\n  validation {\n    condition     = var.replicas >= 1 && var.replicas <= 5\n    error_message = \"The replicas value must be from 1 to 5.\"\n  }\n}\n\nThe committed file terraform.tfvars says replicas = 8. To get a valid number, a teammate sets TF_VAR_replicas=4 in the CI settings. CI runs \"terraform plan\" with no -var and no -var-file. What happens?|||Dự án có biến sau:\n\nvariable \"replicas\" {\n  type    = number\n  default = 1\n\n  validation {\n    condition     = var.replicas >= 1 && var.replicas <= 5\n    error_message = \"The replicas value must be from 1 to 5.\"\n  }\n}\n\n(validation: kiểm tra hợp lệ; condition phải ra true, nếu không thì in error_message.) Tệp terraform.tfvars (tệp giá trị được nạp tự động) đã commit ghi replicas = 8. Để có một con số hợp lệ, đồng đội đặt biến môi trường TF_VAR_replicas=4 trong cấu hình CI (máy chạy tự động). CI chạy \"terraform plan\", không có -var, không có -var-file. Chuyện gì xảy ra?",
            "options": [
              "The plan passes with 4, since an environment variable overrides any file|||Plan chạy qua với 4, vì biến môi trường đè được mọi tệp trong repo",
              "The plan fails with the error_message, since the value being checked is 8|||Plan lỗi kèm error_message, vì giá trị đem ra kiểm là 8",
              "The plan passes with 4, since the invalid 8 is skipped for the next source|||Plan chạy qua với 4, vì số 8 sai bị bỏ qua để lấy nguồn kế tiếp",
              "The plan passes with 8 and prints the error_message only as a warning|||Plan chạy qua với 8 và chỉ in error_message như một cảnh báo"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Two steps. First Terraform picks one value: terraform.tfvars ranks above TF_VAR_, so var.replicas is 8. Then validation checks that value: 8 <= 5 is false, so the plan stops with exit code 1, \"Error: Invalid value for variable\", \"var.replicas is 8\" and your error_message. \"Passes with 4\" is tempting because many Node.js applications let the environment win over a file; Terraform does not, and it never falls back to another source when a value is invalid. Fix the file in a pull request, or pass -var=\"replicas=4\", which ranks above the file.|||Có hai bước. Bước một, Terraform chọn ra một giá trị: terraform.tfvars đứng trên TF_VAR_ nên var.replicas là 8. Bước hai, validation kiểm giá trị đó: 8 <= 5 là sai, nên plan (bản dự kiến thay đổi) dừng với mã thoát 1, in \"Error: Invalid value for variable\", \"var.replicas is 8\" và câu error_message của bạn. \"Chạy qua với 4\" dễ chọn vì nhiều ứng dụng Node.js cho biến môi trường thắng tệp cấu hình; Terraform thì không, và giá trị sai cũng không khiến nó quay sang nguồn khác. Cách sửa: sửa tệp qua một pull request (đề nghị gộp mã), hoặc truyền -var=\"replicas=4\" vì -var đứng trên tệp."
          },
          {
            "question": "api_token is declared with sensitive = true and passed to a resource. The plan on screen shows \"input = (sensitive value)\". The CI job runs \"terraform plan -out=tfplan\" and publishes tfplan as an artifact that every member of the repository can download. What is your review comment?|||api_token được khai sensitive = true (nhạy cảm) và đưa vào một tài nguyên. Plan trên màn hình ghi \"input = (sensitive value)\". Job CI chạy \"terraform plan -out=tfplan\" rồi đăng tfplan thành artifact (tệp CI lưu lại) mà mọi thành viên của repo đều tải được. Bạn nhận xét gì khi review?",
            "options": [
              "Safe: a sensitive value is encrypted in the plan file as it is on screen|||An toàn: giá trị nhạy cảm được mã hoá trong tệp plan như trên màn hình",
              "Safe: a plan file records which resources change, not the variable values|||An toàn: tệp plan chỉ ghi tài nguyên nào đổi, không ghi giá trị biến",
              "Unsafe only after apply, because the secret is written at that moment|||Chỉ nguy hiểm sau apply, vì tới lúc đó bí mật mới được ghi xuống",
              "Unsafe: the plan file holds the token in clear text; restrict who gets it|||Không an toàn: tệp plan giữ token dạng rõ; phải siết quyền tải tệp"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "\"terraform show -json tfplan\" prints the token as it is under .variables.api_token. sensitive only hides values in most CLI output; it does not encrypt the plan file or the state. The encryption answer is the tempting one because the screen looks protected. Treat the plan file like the secret itself: narrow access, short retention, and rotate the token if it has already been exposed.|||Lệnh \"terraform show -json tfplan\" in nguyên token ở mục .variables.api_token. sensitive chỉ che giá trị trong phần lớn output trên màn hình; nó không mã hoá tệp plan hay state (sổ ghi thứ Terraform đang quản). Phương án \"được mã hoá\" dễ tin vì màn hình trông như đã được bảo vệ. Hãy coi tệp plan như chính bí mật: quyền tải hẹp, giữ ngắn ngày, và đã lỡ lộ thì đổi token."
          },
          {
            "question": "This is applied:\n\nvariable \"sites\" {\n  type    = list(string)\n  default = [\"blog\", \"shop\", \"docs\", \"status\"]\n}\n\nresource \"terraform_data\" \"site\" {\n  count            = length(var.sites)\n  input            = var.sites[count.index]\n  triggers_replace = var.sites[count.index]\n}\n\nYou remove only \"shop\" from the list and run plan. What is the summary line?|||Cấu hình sau đã apply:\n\nvariable \"sites\" {\n  type    = list(string)\n  default = [\"blog\", \"shop\", \"docs\", \"status\"]\n}\n\nresource \"terraform_data\" \"site\" {\n  count            = length(var.sites)\n  input            = var.sites[count.index]\n  triggers_replace = var.sites[count.index]\n}\n\n(triggers_replace: giá trị này đổi thì thay cả tài nguyên.) Bạn chỉ bỏ \"shop\" khỏi danh sách rồi plan. Dòng tổng là gì?",
            "options": [
              "2 to add, 0 to change, 3 to destroy|||2 to add, 0 to change, 3 to destroy",
              "0 to add, 0 to change, 1 to destroy|||0 to add, 0 to change, 1 to destroy",
              "0 to add, 2 to change, 1 to destroy|||0 to add, 2 to change, 1 to destroy",
              "3 to add, 0 to change, 4 to destroy|||3 to add, 0 to change, 4 to destroy"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "count identifies instances by position. [1] turns from shop into docs and [2] from docs into status; both are replaced because triggers_replace changed. [3] is out of range and destroyed. [0] is untouched. \"1 to destroy\" is what you intended, and what for_each would give. \"2 to change\" would be right only if the changed field could be updated in place.|||count nhận diện từng bản theo vị trí. [1] từ shop thành docs, [2] từ docs thành status; cả hai bị thay mới vì triggers_replace đổi. [3] nằm ngoài danh sách nên bị xoá. [0] không bị đụng. \"1 to destroy\" là điều bạn muốn, và là điều for_each sẽ cho. \"2 to change\" chỉ đúng khi trường bị đổi sửa tại chỗ được."
          },
          {
            "question": "Records web, api and ssh were applied, with var.maintenance = false:\n\nresource \"terraform_data\" \"record\" {\n  for_each = { for k, r in var.records : k => r if r.enabled }\n  input    = each.value.host\n}\n\nresource \"terraform_data\" \"banner\" {\n  count = var.maintenance ? 1 : 0\n  input = \"maintenance-page\"\n}\n\nOne pull request does three things: it renames the key web to site and adds a matching moved block; it sets enabled = false on api \"to pause it for a while\"; and it sets maintenance to true. Values are otherwise unchanged. What is the summary line?|||Ba bản ghi web, api, ssh đã được apply, lúc đó var.maintenance = false:\n\nresource \"terraform_data\" \"record\" {\n  for_each = { for k, r in var.records : k => r if r.enabled }\n  input    = each.value.host\n}\n\nresource \"terraform_data\" \"banner\" {\n  count = var.maintenance ? 1 : 0\n  input = \"maintenance-page\"\n}\n\nMột pull request làm ba việc: đổi khoá web thành site và thêm khối moved (đã chuyển địa chỉ) tương ứng; đặt enabled = false cho api để \"tạm ngưng một thời gian\"; và đổi maintenance thành true. Ngoài ra không đổi giá trị nào. Dòng tổng là gì?",
            "options": [
              "1 to add, 0 to change, 0 to destroy|||1 to add, 0 to change, 0 to destroy",
              "2 to add, 0 to change, 2 to destroy|||2 to add, 0 to change, 2 to destroy",
              "1 to add, 0 to change, 1 to destroy|||1 to add, 0 to change, 1 to destroy",
              "0 to add, 0 to change, 1 to destroy|||0 to add, 0 to change, 1 to destroy"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Go address by address. record[\"web\"] to record[\"site\"]: moved keeps the object, so nothing is counted. record[\"api\"]: the if filter removes it from the map, so the real object is destroyed (1 destroy); there is no \"paused\" state. banner: count = var.maintenance ? 1 : 0 goes from 0 to 1, so banner[0] is created (1 add). \"0 to destroy\" is tempting if you read enabled = false as a switch that keeps the record. \"2 to add, 2 to destroy\" is what you get when the moved block is forgotten. \"0 to add\" forgets the conditional resource.|||Lần theo từng địa chỉ. record[\"web\"] sang record[\"site\"]: moved giữ nguyên vật, nên không tính vào dòng tổng. record[\"api\"]: bộ lọc if loại nó khỏi map, vật thật bị xoá (1 destroy); không có trạng thái \"tạm ngưng\". banner: count = var.maintenance ? 1 : 0 (điều kiện ? đúng : sai) đi từ 0 lên 1, nên banner[0] được tạo (1 add). \"0 to destroy\" dễ chọn nếu bạn đọc enabled = false như một công tắc vẫn giữ bản ghi. \"2 to add, 2 to destroy\" là kết quả khi quên khối moved. \"0 to add\" là bỏ sót tài nguyên có điều kiện."
          },
          {
            "question": "\"terraform graph\" of an applied configuration contains these edges (prefixes removed):\n\n\"terraform_data.backup\"  -> \"terraform_data.server\"\n\"terraform_data.dns\"     -> \"terraform_data.server\"\n\"terraform_data.monitor\" -> \"terraform_data.dns\"\n\nYou run \"terraform destroy\". Which statement about the order is guaranteed?|||\"terraform graph\" của một cấu hình đã apply có các cạnh (mũi tên phụ thuộc) sau, đã bỏ tiền tố cho gọn:\n\n\"terraform_data.backup\"  -> \"terraform_data.server\"\n\"terraform_data.dns\"     -> \"terraform_data.server\"\n\"terraform_data.monitor\" -> \"terraform_data.dns\"\n\nBạn chạy \"terraform destroy\". Điều nào về thứ tự là CHẮC CHẮN?",
            "options": [
              "server goes first, since every arrow in the graph points towards it|||server đi trước tiên, vì mọi mũi tên trong đồ thị đều chỉ về nó",
              "backup goes before monitor, since backup has the shorter chain|||backup đi trước monitor, vì chuỗi của backup ngắn hơn",
              "All four go at once, since up to ten operations run in parallel|||Cả bốn đi cùng lúc, vì được chạy song song tới mười việc",
              "monitor goes before dns, and server goes only after dns and backup|||monitor đi trước dns, còn server chỉ đi sau cả dns và backup"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "\"A\" -> \"B\" means A needs B, so B is created first and destroyed after A. server is therefore destroyed last. \"server goes first\" comes from reading the arrow as the direction of time. backup and monitor have no path between them, so their relative order is not promised. Parallelism only applies to nodes that are ready.|||\"A\" -> \"B\" nghĩa là A cần B, nên B được tạo trước và bị xoá sau A. Vì vậy server bị xoá cuối cùng. \"server đi trước\" là do đọc mũi tên thành chiều thời gian. Giữa backup và monitor không có đường nối nào nên thứ tự của chúng không được hứa trước. Song song chỉ áp dụng cho những nút đã đủ điều kiện chạy."
          },
          {
            "question": "All four resources are applied:\n\nresource \"terraform_data\" \"server\" {\n  input = var.size\n}\nresource \"terraform_data\" \"dns\" {\n  input = terraform_data.server.id\n}\nresource \"terraform_data\" \"agent\" {\n  input = \"metrics-agent\"\n  lifecycle {\n    replace_triggered_by = [terraform_data.server]\n  }\n}\nresource \"terraform_data\" \"monitor\" {\n  input      = \"ping\"\n  depends_on = [terraform_data.server]\n}\n\nYou plan with a different var.size. server is updated in place. What does the whole plan contain?|||Cả bốn tài nguyên đã apply:\n\nresource \"terraform_data\" \"server\" {\n  input = var.size\n}\nresource \"terraform_data\" \"dns\" {\n  input = terraform_data.server.id\n}\nresource \"terraform_data\" \"agent\" {\n  input = \"metrics-agent\"\n  lifecycle {\n    replace_triggered_by = [terraform_data.server]\n  }\n}\nresource \"terraform_data\" \"monitor\" {\n  input      = \"ping\"\n  depends_on = [terraform_data.server]\n}\n\nBạn plan với var.size khác. server được sửa tại chỗ (~). Cả bản plan gồm những gì?",
            "options": [
              "server ~, dns ~, agent -/+ : 1 to add, 2 to change, 1 to destroy|||server ~, dns ~, agent -/+ : 1 to add, 2 to change, 1 to destroy",
              "server ~, agent -/+ : 1 to add, 1 to change, 1 to destroy|||server ~, agent -/+ : 1 to add, 1 to change, 1 to destroy",
              "server ~ and nothing else : 0 to add, 1 to change, 0 to destroy|||server ~ và không gì khác : 0 to add, 1 to change, 0 to destroy",
              "server ~, agent -/+, monitor -/+ : 2 to add, 1 to change, 2 to destroy|||server ~, agent -/+, monitor -/+ : 2 to add, 1 to change, 2 to destroy"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "replace_triggered_by on the whole resource fires on any change to server, an in-place one included, so agent is replaced. dns reads only server.id, which stays the same, so it does not appear. depends_on in monitor only sets the order. The \"dns ~\" answer is tempting because dns refers to server, but what matters is whether the value it reads changes.|||replace_triggered_by trỏ vào cả tài nguyên thì mọi thay đổi của server, kể cả sửa tại chỗ, đều kích hoạt: agent bị thay mới. dns chỉ đọc server.id, mà id không đổi, nên không xuất hiện. depends_on của monitor chỉ xếp thứ tự. Đáp án \"dns ~\" dễ chọn vì dns có nhắc tới server, nhưng điều quyết định là giá trị nó đọc có đổi hay không."
          },
          {
            "question": "var.buckets is [\"avatars\", \"invoices\", \"logs\"] and this is applied:\n\nresource \"terraform_data\" \"bucket\" {\n  for_each = var.buckets   # set(string)\n  input    = each.key\n  lifecycle {\n    prevent_destroy = true\n  }\n}\n\nA pull request removes only \"logs\" from the set. The resource block stays as it is. What does \"terraform plan\" do?|||var.buckets là [\"avatars\", \"invoices\", \"logs\"] và cấu hình sau đã apply:\n\nresource \"terraform_data\" \"bucket\" {\n  for_each = var.buckets   # set(string)\n  input    = each.key\n  lifecycle {\n    prevent_destroy = true\n  }\n}\n\nMột pull request chỉ bỏ \"logs\" khỏi set (tập hợp), khối resource giữ nguyên. \"terraform plan\" làm gì?",
            "options": [
              "Plans to destroy logs, since the guard protects the block, not each instance|||Đề xuất xoá logs, vì chốt giữ khối chứ không giữ từng bản",
              "Reports no changes and silently keeps logs, because that instance is guarded|||Báo không đổi và lặng lẽ giữ logs, vì bản đó đang được chốt",
              "Fails with \"Instance cannot be destroyed\", and the state keeps all three|||Lỗi \"Instance cannot be destroyed\", state vẫn còn đủ ba bản",
              "Plans to drop logs from the state only and leaves the object itself alone|||Đề xuất chỉ gỡ logs khỏi state, còn vật thật thì để nguyên"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The block, with prevent_destroy, is still in the configuration, so the rule applies to bucket[\"logs\"] and the whole plan fails. \"Plans to destroy logs\" is tempting if you remember that deleting the entire resource block takes the guard with it; here only a key left. Do not remove the guard just to get a green run: first decide what happens to the data in logs.|||Khối có prevent_destroy (chặn xoá) vẫn còn trong cấu hình, nên luật áp lên bucket[\"logs\"] và cả lượt plan báo lỗi. \"Đề xuất xoá logs\" dễ chọn nếu bạn nhớ chuyện xoá cả khối resource thì chốt mất theo; ở đây chỉ có một khoá bị bỏ. Đừng gỡ chốt chỉ để chạy cho xanh: quyết định trước xem dữ liệu trong logs đi đâu."
          },
          {
            "question": "Applied with image = \"api:1\" and replicas = 2:\n\nresource \"terraform_data\" \"api\" {\n  input = {\n    image    = var.image\n    replicas = var.replicas\n  }\n  triggers_replace = var.image\n  lifecycle {\n    create_before_destroy = true\n    ignore_changes        = [input.replicas]\n  }\n}\n\nA colleague changes replicas to 6 and plan says \"No changes\". In the same pull request they then change image to \"api:2\". What does the new plan show?|||Đã apply với image = \"api:1\" và replicas = 2 (số bản chạy):\n\nresource \"terraform_data\" \"api\" {\n  input = {\n    image    = var.image\n    replicas = var.replicas\n  }\n  triggers_replace = var.image\n  lifecycle {\n    create_before_destroy = true\n    ignore_changes        = [input.replicas]\n  }\n}\n\nĐồng nghiệp đổi replicas thành 6 và plan báo \"No changes\". Sau đó, trong cùng pull request, họ đổi image thành \"api:2\". Plan mới ghi gì?",
            "options": [
              "+/- : the new instance is created first, and replicas goes 2 -> 6|||+/- : tạo bản mới trước, và replicas đổi 2 -> 6",
              "+/- : the new instance is created first, and replicas stays at 2|||+/- : tạo bản mới trước, và replicas vẫn là 2",
              "-/+ : the old instance is destroyed first, and replicas goes 2 -> 6|||-/+ : xoá bản cũ trước, và replicas đổi 2 -> 6",
              "~ : only image is updated in place, and replicas stays at 2|||~ : chỉ image được sửa tại chỗ, replicas vẫn là 2"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "triggers_replace changes, so api must be replaced, and create_before_destroy gives +/-. ignore_changes only applies when updating an existing object; a new object is built from the values in code, so replicas becomes 6. \"Stays at 2\" is the tempting answer. In real life, check that the number written in code is still sensible before any replacement. +/- alone does not promise zero downtime either.|||triggers_replace đổi nên api phải thay mới, và create_before_destroy (tạo trước, xoá sau) cho ra +/-. ignore_changes (bỏ qua thay đổi) chỉ áp dụng khi sửa một vật đang có; vật mới được dựng từ giá trị trong mã, nên replicas thành 6. \"Vẫn là 2\" là đáp án dễ chọn nhất. Ngoài đời, trước mọi lần thay mới hãy kiểm con số viết trong mã còn hợp lý không. Có +/- cũng chưa bảo đảm người dùng không bị gián đoạn."
          }
        ]
      },
    },
  ],
};
