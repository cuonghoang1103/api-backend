/**
 * infrastructure-as-code — Chapter 11 — IaC in CI/CD and GitOps / Chương 11 — IaC trong CI/CD và GitOps
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T09:08. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 11 — IaC in CI/CD and GitOps|||Chương 11 — IaC trong CI/CD và GitOps",
  description: "Không ai apply từ laptop nữa.",
  lessons: [
    {
      title: "11.1 — Plan on pull request, apply on merge with approval, in GitHub Actions|||11.1 — Plan trên pull request, apply khi merge có duyệt, trong GitHub Actions",
      slug: "iac-11-1-ci",
      type: "LESSON",
      isFreePreview: true,
      description: "Chuyển terraform apply từ laptop sang GitHub Actions: plan hiện thành bình luận trên PR, apply sau merge chờ người duyệt ở environment, chạy đúng tệp plan đã duyệt, và ba lớp chống chạy đè (concurrency, khoá state, plan ôi) — chạy thật với Terraform 1.5.7.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1 · IaC in CI/CD and GitOps</span>
<h2>Nobody applies from a laptop any more: the plan shows up on the PR, and apply runs only after merge and one approval click</h2>
<p class="lead">Until now you typed <code>terraform apply</code> on your own machine. This lesson moves that keystroke into <strong>GitHub Actions</strong> (GitHub's built-in automation) the way companies do it: open a PR (pull request — a proposal to merge code) and the <code>plan</code> appears as a comment; merge it and <code>apply</code> waits for a person to approve; and <code>apply</code> runs <strong>exactly the plan file that person read</strong>, not another plan generated behind their back. You will run it for real: see a plan saved as a file, see Terraform refuse a stale plan file, see the state lock stop two overlapping applies, and understand why GitHub's <code>concurrency:</code> only queues runs and cannot replace the other two guards.</p>

<h3>Why: your laptop is the weakest point of your infrastructure</h3>
<p>Picture a construction job with a <strong>cost estimate</strong> (that is <code>plan</code>: "knock down this wall, replace that pipe") and a <strong>builder</strong> (that is <code>apply</code>). If the builder can start knocking walls at any moment, from any machine, with nobody else reading the estimate, then the estimate is decoration. CI/CD (continuous integration and delivery) for IaC ties the two into one process: <strong>nobody builds before the estimate has been read, and the builder does only what the read estimate says</strong>.</p>
<p>On cuongthai.com you have already seen the cracks of "whoever wants to run it, runs it on their machine":</p>
<ul>
<li><strong>03/07/2026 and 06/07/2026:</strong> two deploy flows triggered by a push to <code>main</code> raced each other — the feed returned 500s because the database schema came after the new image, and then the backend container died with <code>Exited (137)</code>. Your fix: drop deploy-on-push, deploy only with one hand-run script in a fixed order. Lesson: <em>two things changing one infrastructure need someone or something to make them queue</em>.</li>
<li><strong>10/10/2026:</strong> tests run on a personal machine with the real R2 key ⇒ junk in the production bucket, 98 files cleaned by hand. Lesson: <em>a real key on a laptop will sooner or later run a command in the wrong place</em>. In CI, the write key exists in one place that has an approval gate; the laptop has none.</li>
<li><strong>19–20/08/2026 (desktop app release):</strong> several sessions pressed release at once, and you concluded that GitHub Actions' <code>concurrency:</code> <em>only queues, it does not stop duplicates</em>. This lesson returns to exactly that sentence in the "concurrency lock" part and measures how it queues.</li>
</ul>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions lesson 9.4 — Environments, and PEOPLE as a control</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">lesson 15.3 — Safe deploys</a>: <code>environment:</code> turns a job into a gated deployment (mandatory reviewer, selected branches only, secrets scoped to the environment), and what it offers depends on your GitHub plan and on whether the repo is public or private. This lesson does <strong>not</strong> re-teach that mechanism; it attaches that gate to <code>terraform apply</code> and discusses what a gate cannot do by itself: guarantee that the thing approved is the thing run.</p></div>

<h3>The whole lesson in one picture: two workflows, three guards</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · PR</span><span class="lz-t">read-only plan</span><span class="lz-d">Open the PR or push a commit: a runner (GitHub's worker machine) runs <code>fmt</code>, <code>validate</code>, <code>plan</code>, then writes the result into one single comment on the PR.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · review</span><span class="lz-t">a person reads the plan</span><span class="lz-d">A teammate reads the code and the plan. A surprising <code>-/+</code> (replace) or <code>destroy</code> line shows up here, before anything has been touched.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · merge</span><span class="lz-t">re-plan on main</span><span class="lz-d">After the merge, the second workflow makes a NEW plan from <code>main</code> and saves it as a file. Why re-plan: the PR's plan may be stale (see below).</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · gate</span><span class="lz-t">environment production</span><span class="lz-d">The apply job names <code>environment: production</code>, so it waits. The reviewer opens the plan on the run page and approves.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · apply</span><span class="lz-t">the approved file</span><span class="lz-d">Download the plan file, check its hash, <code>terraform apply tfplan</code>. If the state changed in between, Terraform refuses instead of doing something unreviewed.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Guard 1 · concurrency (GitHub)</span><span class="lz-v">Queues runs of the same group so they do not run on top of each other. Cheap, but only a courtesy.</span></div>
<div class="lz-layer"><span class="lz-k">Guard 2 · state lock (Terraform)</span><span class="lz-v">Only one writer to the state at a time — even if guard 1 is misconfigured or someone runs it by hand. See <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Guard 3 · stale plan file (Terraform)</span><span class="lz-v">A saved plan is tied to the state it was made from; if the state changed, <code>apply</code> refuses. This is what makes "apply exactly what was approved" true rather than hoped for.</span></div>
</div>

<h3>Set up the lab: a small LabFlow that runs with no network and no cloud account</h3>
<p>So you can see everything without spending a cent, the lab uses <code>terraform_data</code> (a built-in resource that needs no provider — the "specialist contractor" is not needed) to play the DNS records and a VPS. The "shared state store" is a folder outside the repo, playing the role of an R2/S3 bucket (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>). Folder layout:</p>
<pre><code class="language-text">ci-lab/
├── state/                    ← shared state store (in real life: R2/S3)
└── repo/                     ← your git repository
    ├── .gitignore
    ├── .github/workflows/    ← plan.yml, apply.yml (written in the parts below)
    └── infra/
        ├── main.tf
        └── dns.auto.tfvars</code></pre>
<div class="callout danger"><p><strong>This lab file runs only on your machine — it is not usable on real GitHub yet.</strong> <code>backend "local"</code> writes state to a folder on disk. A GitHub runner is a throwaway machine: every job starts on a brand-new one that is then deleted, and <code>plan</code> and <code>apply</code> even run on <em>two different machines</em>. Push this <code>main.tf</code> to CI as it is and every run sees an empty state and always reports <code>Plan: 4 to add</code>; <code>Apply complete!</code> still prints but nothing is remembered; the state lock and the "stale plan file" guard (guards 2 and 3 above) do nothing because there is no shared state to lock or compare against. To go on real GitHub, <strong>the <code>backend</code> block must change to a remote backend</strong> (R2/S3 or PostgreSQL, set up as in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>) and the runner needs access to that state store (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a>). The two workflows stay almost as they are; what changes is the <code>backend</code> block in <code>main.tf</code>, the credentials, and <code>terraform_version</code>: file-based state locking (<code>use_lockfile</code>, the only option on R2) needs Terraform ≥ 1.11, and the 1.5.7 pinned in both workflows does not know that argument. Every output in this lesson is real, from the <em>authoring machine</em>, where "the machine" is one.</p></div>
<p><code>infra/main.tf</code> — note that <code>backend "local"</code> points at <code>../../state/</code> (two levels up from <code>repo/infra</code> is <code>ci-lab</code>), and that <code>sleep 3</code> stands for "creating a machine takes time":</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  # Lab: the state store is a folder ON YOUR MACHINE. On GitHub Actions you must switch to a remote backend (R2/S3/pg, lesson 4.2).
  backend "local" {
    path = "../../state/terraform.tfstate"
  }
}

variable "records" {
  type = map(object({
    type  = string
    value = string
    ttl   = number
  }))
}

variable "vps_image" {
  type = string
}

# Stands in for a Cloudflare DNS record: terraform_data needs no provider.
resource "terraform_data" "dns" {
  for_each = var.records
  input = {
    name  = each.key
    type  = each.value.type
    value = each.value.value
    ttl   = each.value.ttl
  }
}

# Stands in for a VPS: a new image means replacing the machine (-/+), and creating it takes time.
resource "terraform_data" "vps" {
  triggers_replace = [var.vps_image]

  provisioner "local-exec" {
    command = "sleep 3"
  }
}</code></pre>
<p><code>infra/dns.auto.tfvars</code> — the file every PR in this lesson edits (Terraform loads <code>*.auto.tfvars</code> files automatically):</p>
<pre><code class="language-hcl">vps_image = "ubuntu-24.04"

records = {
  root = { type = "A", value = "203.0.113.10", ttl = 300 }
  www  = { type = "CNAME", value = "cuongthai.com", ttl = 300 }
  api  = { type = "A", value = "203.0.113.10", ttl = 300 }
}</code></pre>
<p><code>.gitignore</code> has four lines: <code>.terraform/</code>, <code>tfplan</code>, <code>plan.txt</code>, <code>raw.txt</code> (plan files and the plugin folder are never committed). Initialise the repo and do the first run, <strong>using the two commands the workflow will use</strong> — <code>plan -out</code> saves the plan as a file, <code>apply tfplan</code> runs that file:</p>
<pre><code class="language-bash">mkdir -p ci-lab/state ci-lab/repo/infra ci-lab/repo/.github/workflows &amp;&amp; cd ci-lab/repo
git init -b main        <span class="tok-comment"># then create .gitignore, infra/main.tf, infra/dns.auto.tfvars as above</span>
git add -A &amp;&amp; git commit -m "baseline"
cd infra
terraform init -input=false
terraform plan -input=false -detailed-exitcode -out=tfplan; echo "exit code: $?"
terraform apply -input=false tfplan</code></pre>
<p>Real output from the authoring machine (Terraform 1.5.7, macOS arm64; trimmed to the key lines). Watch the <strong>exit code</strong> — the whole lesson turns on it:</p>
<div class="out">$ terraform plan -out=tfplan -detailed-exitcode  (dòng tóm tắt)
Plan: 4 to add, 0 to change, 0 to destroy.
(exit code 2)

$ terraform apply tfplan  (dòng cuối)
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform plan -detailed-exitcode  (chạy lại, không đổi gì)

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
(exit code 0)

$ terraform plan -var-file=khong-co.tfvars -detailed-exitcode  (lệnh sai)

Error: Failed to read variables file

(exit code 1)</div>
<table>
<thead><tr><th>Exit code of <code>plan -detailed-exitcode</code></th><th>Meaning</th><th>What the workflow does</th></tr></thead>
<tbody>
<tr><td><code>0</code></td><td>No changes</td><td>Skip apply, do not make anyone approve for nothing</td></tr>
<tr><td><code>2</code></td><td>There are changes</td><td>Open the approval gate for the apply job</td></tr>
<tr><td><code>1</code></td><td>Error (broken config, missing variables file…)</td><td>Fail the job, show the error in the PR comment</td></tr>
</tbody></table>
<p>Without <code>-detailed-exitcode</code>, <code>plan</code> returns <code>0</code> even when there are changes — CI could not tell "nothing to do" from "about to knock down a wall". That is why the flag appears in both workflows.</p>

<h3>A plan as a file: the stamped estimate</h3>
<p>Open a PR: branch <code>pr-12</code> lowers the TTL (how long a DNS record may be cached, in seconds) of <code>api</code> from 300 to 60 and adds a <code>docs</code> record. The runner makes the plan, then <code>terraform show</code> prints it as text to paste into a comment. Try it:</p>
<div class="out">$ git diff main..pr-12 -- infra/dns.auto.tfvars
-  api  = { type = "A", value = "203.0.113.10", ttl = 300 }
+  api  = { type = "A", value = "203.0.113.10", ttl = 60 }
+  docs = { type = "CNAME", value = "cuongthai.com", ttl = 300 }
(exit code 0)

$ terraform plan -detailed-exitcode -out=tfplan  (dòng tóm tắt)
Plan: 1 to add, 1 to change, 0 to destroy.
(exit code 2)

$ terraform show -no-color tfplan  (chính là nội dung bình luận)

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.dns["api"] will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "ac488654-860e-9230-a52a-c37b4bec09d4"
      ~ input  = {
            name  = "api"
          ~ ttl   = 300 -&gt; 60
            # (2 unchanged attributes hidden)
        }
      ~ output = {
          - name  = "api"
          - ttl   = 300
          - type  = "A"
          - value = "203.0.113.10"
        } -&gt; (known after apply)
    }

  # terraform_data.dns["docs"] will be created
  + resource "terraform_data" "dns" {
      + id     = (known after apply)
      + input  = {
          + name  = "docs"
          + ttl   = 300
          + type  = "CNAME"
          + value = "cuongthai.com"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 1 to change, 0 to destroy.
(exit code 0)</div>
<p>Two things to notice. One: this is <strong>plain text</strong> (<code>-no-color</code>), because a PR comment does not understand terminal colour codes. Two: the reviewer reads <code>~ ttl = 300 -&gt; 60</code> and knows at once "only the TTL changes, no other record is touched". If the PR had accidentally changed <code>vps_image</code>, a <code>-/+</code> line (destroy then create) would be right there — and it is exactly what the reviewer exists to catch.</p>

<h3>Workflow 1: plan on the PR and comment the result</h3>
<p>This is the complete <code>.github/workflows/plan.yml</code>. Every part has a reason; read the notes after the file.</p>
<pre><code class="language-yaml">name: terraform-plan
on:
  pull_request:
    paths:
      - "infra/**"
permissions:
  contents: read
  pull-requests: write
concurrency:
  group: tf-plan-&#36;{{ github.event.pull_request.number }}
  cancel-in-progress: true
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - run: terraform fmt -check -recursive
      - run: terraform validate
      - id: plan
        run: |
          set +e
          terraform plan -input=false -no-color -lock=false -detailed-exitcode -out=tfplan &gt; raw.txt 2&gt;&amp;1
          code=$?
          set -e
          echo "exitcode=$code" &gt;&gt; "$GITHUB_OUTPUT"
          if [ "$code" -eq 1 ]; then cp raw.txt plan.txt; else terraform show -no-color tfplan &gt; plan.txt; fi
      - uses: actions/github-script@v7
        env:
          PLAN_EXIT: &#36;{{ steps.plan.outputs.exitcode }}
        with:
          script: |
            const fs = require('fs');
            const marker = '&lt;!-- terraform-plan-comment --&gt;';
            const label = { '0': 'Không có thay đổi', '2': 'Có thay đổi', '1': 'Plan LỖI' }[process.env.PLAN_EXIT];
            const runUrl = &#96;&#36;{context.serverUrl}/&#36;{context.repo.owner}/&#36;{context.repo.repo}/actions/runs/&#36;{context.runId}&#96;;
            let plan = fs.readFileSync('infra/plan.txt', 'utf8');
            const max = 60000;
            if (plan.length &gt; max) {
              plan = plan.slice(0, max) + &#96;&#92;n&#92;n... (đã cắt bớt, xem đủ ở &#36;{runUrl})&#96;;
            }
            const body = [marker, &#96;### Terraform plan: &#36;{label}&#96;, '', '&#96;&#96;&#96;', plan, '&#96;&#96;&#96;', '', &#96;commit &#36;{context.sha.slice(0, 7)} · [lượt chạy](&#36;{runUrl})&#96;].join('&#92;n');
            const comments = await github.paginate(github.rest.issues.listComments, { ...context.repo, issue_number: context.issue.number });
            const old = comments.find((c) =&gt; c.body.startsWith(marker));
            if (old) {
              await github.rest.issues.updateComment({ ...context.repo, comment_id: old.id, body });
            } else {
              await github.rest.issues.createComment({ ...context.repo, issue_number: context.issue.number, body });
            }
      - if: steps.plan.outputs.exitcode == '1'
        run: exit 1</code></pre>
<ul>
<li><strong><code>on: pull_request</code> + <code>paths: infra/**</code></strong>: runs only when the PR touches the infrastructure folder.</li>
<li><strong><code>permissions</code></strong> (what the automatic token may do): <code>contents: read</code> reads the code; <code>pull-requests: write</code> lets it post the comment. Nothing else — if someone slips a malicious step into this workflow, it can only do that much.</li>
<li><strong><code>concurrency</code> per PR number, <code>cancel-in-progress: true</code></strong>: push two commits in a row and the older plan run is cancelled — a plan is read-only, so cancelling mid-way harms nothing and saves runner time. <em>Only plans may be cancelled; apply may not (see below).</em></li>
<li><strong><code>terraform_wrapper: false</code></strong> (an option of the <code>hashicorp/setup-terraform</code> action): turns off the default wrapper so <code>terraform</code> in the <code>run</code> steps prints verbatim and keeps its exit code intact.</li>
<li><strong><code>-lock=false</code> on the PR's <code>plan</code></strong>: by default <code>plan</code> also takes the state lock while it runs. With a remote backend, if every PR (and every pushed commit) took the lock, one slow PR could <em>block someone else's apply</em>. So the PR plan runs read-only and takes no lock; the price is that the result may be slightly stale if someone is applying at that moment — acceptable, because it is only a preview and the plan that gets approved is the post-merge one. Plan and apply <em>after merge</em> (workflow 2) <strong>do hold the lock</strong> and use <code>-lock-timeout</code>.</li>
<li><strong><code>set +e</code> before <code>plan</code></strong>: by default a <code>run</code> step stops as soon as a command returns non-zero, but our code <code>2</code> is <em>not an error</em>. We capture the code ourselves, write it to <code>exitcode</code> and let the later steps decide.</li>
<li><strong>The last step <code>if: … == '1'</code></strong>: only if the plan <em>really failed</em> does the job turn red — but the comment was already posted by the earlier step, so whoever opens the PR reads the error right there.</li>
</ul>
<p><strong>Read the <code>github-script</code> step as plain Octokit code.</strong> The <code>script: |</code> block is ordinary Node.js JavaScript, run as the body of an <code>async</code> function (so <code>await</code> works). The two variables <code>github</code> and <code>context</code> are supplied by the action, so you <strong>do not install or <code>import</code></strong> anything:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>github</code> (Octokit client)</span><span class="v">Node's GitHub API library, already signed in with the workflow's token. <code>github.rest.issues.listComments</code> = "list the PR's comments" (a PR is a kind of issue), <code>createComment</code>/<code>updateComment</code> = create/edit a comment.</span></div>
<div class="kv"><span class="k"><code>github.paginate(...)</code></span><span class="v">The API returns results page by page (30 items by default); this calls every page and returns one array — without it, a PR with many comments would hide the old plan comment from the script.</span></div>
<div class="kv"><span class="k"><code>context</code> (the run's context)</span><span class="v">Event information: <code>context.repo</code> (owner + repo name), <code>context.issue.number</code> (PR number), <code>context.sha</code> (commit), <code>context.runId</code> (run id). <code>{ ...context.repo, issue_number: … }</code> is spread syntax adding a parameter to the same object.</span></div>
<div class="kv"><span class="k"><code>&#36;{…}</code> inside backticks</span><span class="v">JavaScript template strings, evaluated <em>inside</em> the script. Do not confuse with <code>&#36;{{ … }}</code> (double braces) in the YAML: GitHub substitutes that value <em>before</em> the script starts.</span></div>
</div>
<p><strong>A PR's plan runs code written by the PR author — with read access.</strong> For a same-repo PR (not a fork), the runner uses <em>the workflow file and the <code>.tf</code> code from the PR's own branch</em>, so whoever opens the PR can edit both. A <code>data "external"</code> block in <code>.tf</code> runs any command at <code>plan</code> time, before anyone approves anything. So with a remote backend, plan needs read access to the state and the provider, and that access <em>sits in the PR author's hands</em>: use a separate <strong>read-only identity for plan</strong>, entirely different from the apply identity (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a>), and treat "the plan ran" as not yet trustworthy. What makes a plan believable: a protected <code>main</code> (review required before merge) and a reviewer who reads the <em>code</em>, not only the plan output.</p>
<p>After <code>actionlint</code> (a workflow linter) and a read-back with js-yaml (Node's YAML library), both workflow files are clean (real output):</p>
<div class="out">$ terraform fmt -check -recursive

(exit code 0)

$ terraform validate
Success! The configuration is valid.
(exit code 0)

$ actionlint .github/workflows/plan.yml .github/workflows/apply.yml

(exit code 0)

$ js-yaml: khoá cấp cao
plan.yml: name, on, permissions, concurrency, defaults, jobs
apply.yml: name, on, permissions, concurrency, defaults, jobs
(exit code 0)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — PRs from forks cannot post comments, and do not "fix" that with pull_request_target.</strong> For a PR from a fork (a copy of your repo owned by an outsider), the <code>pull_request</code> event gives a read-only token and no secrets; the comment step fails on permissions. There is a <code>pull_request_target</code> event that runs with the base repo's permissions, but if it checks out and runs the PR's code, the PR author gets to run code with your secrets — an attack that has its own name in GitHub's security documentation (see the link at the end). For a team repo, keep <code>pull_request</code>; for a repo open to outsiders, do not let IaC workflows run on fork PRs.</p></div>

<h3>One sticky comment: test the script without GitHub</h3>
<p>The <code>actions/github-script</code> step in <code>plan.yml</code> is a piece of JavaScript. On every push we do not want a new comment (the PR would drown). The usual trick: put a <strong>marker</strong> on the first line (<code>&lt;!-- terraform-plan-comment --&gt;</code>); next time, find the comment that starts with the marker and <em>update</em> it, and only create one if none exists.</p>
<p>That script can be tested on your machine: <code>chay-comment.mjs</code> takes <strong>the very script</strong> from <code>plan.yml</code>, runs it against a <em>fake</em> <code>github</code> object (an in-memory array of comments) and prints what it would do. The harness code (needs <code>npm i js-yaml@4</code> next to the file):</p>
<pre><code class="language-javascript">// Usage: node chay-comment.mjs &lt;runner-folder&gt; [--khong-cat]   (needs: npm i js-yaml@4)
// Takes the very script of the actions/github-script step in plan.yml and runs it against a FAKE GitHub API.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import yaml from 'js-yaml';

const dir = process.argv[2];
const wf = yaml.load(fs.readFileSync(new URL('.github/workflows/plan.yml', import.meta.url), 'utf8'));
let script = wf.jobs.plan.steps.find((s) =&gt; s.uses?.startsWith('actions/github-script')).with.script;
if (process.argv.includes('--khong-cat')) script = script.replace('const max = 60000;', 'const max = Infinity;');

const kho = []; // the fake comments currently on the PR
const guard = (body) =&gt; {
  if (body.length &gt; 65536) throw new Error(&#96;[API giả] từ chối: body &#36;{body.length} ký tự, tối đa 65536&#96;);
};
const github = {
  rest: {
    issues: {
      listComments: async () =&gt; ({ data: kho }),
      createComment: async (p) =&gt; {
        guard(p.body);
        kho.push({ id: kho.length + 1, body: p.body });
        console.log(&#96;[API giả] createComment: &#36;{p.body.length} ký tự&#96;);
      },
      updateComment: async (p) =&gt; {
        guard(p.body);
        kho.find((c) =&gt; c.id === p.comment_id).body = p.body;
        console.log(&#96;[API giả] updateComment #&#36;{p.comment_id}: &#36;{p.body.length} ký tự&#96;);
      },
    },
  },
  paginate: async (fn, p) =&gt; (await fn(p)).data,
};
const AsyncFunction = Object.getPrototypeOf(async () =&gt; {}).constructor;
process.chdir(dir);
for (const sha of ['a1b2c3d4e5f6', 'b2c3d4e5f6a1']) {
  const context = { serverUrl: 'https://github.com', repo: { owner: 'ban', repo: 'labflow-infra' }, runId: 1001, sha, issue: { number: 12 } };
  const fakeProcess = { env: { PLAN_EXIT: '2' } };
  try {
    await new AsyncFunction('github', 'context', 'core', 'require', 'process', script)(github, context, {}, createRequire(import.meta.url), fakeProcess);
  } catch (e) {
    console.log(e.message);
    break;
  }
}
console.log(&#96;số bình luận trên PR: &#36;{kho.length}&#96;);
if (kho[0]) console.log('--- dòng đầu và cuối của bình luận ---&#92;n' + kho[0].body.split('&#92;n').slice(0, 4).join('&#92;n') + '&#92;n…&#92;n' + kho[0].body.split('&#92;n').slice(-3).join('&#92;n'));</code></pre>
<div class="callout warn"><p><strong>This is a partial simulation.</strong> The script is real (read from <code>plan.yml</code>); the "GitHub" is fake and keeps only two behaviours: store comments in memory, and reject a body longer than 65,536 characters (GitHub's comment length limit — re-check it in the API docs when you hit it). It does <strong>not</strong> check token permissions, network failures or how the markdown renders. Run 1 creates the comment, run 2 (a new commit) updates that same comment:</p></div>
<div class="out">$ node chay-comment.mjs &lt;runner&gt;
[API giả] createComment: 1179 ký tự
[API giả] updateComment #1: 1179 ký tự
số bình luận trên PR: 1
--- dòng đầu và cuối của bình luận ---
&lt;!-- terraform-plan-comment --&gt;
### Terraform plan: Có thay đổi

&#96;&#96;&#96;
…
&#96;&#96;&#96;

commit b2c3d4e · [lượt chạy](https://github.com/ban/labflow-infra/actions/runs/1001)</div>
<h3>When the plan is longer than a comment can hold</h3>
<p>A PR that changes hundreds of records produces a plan tens of thousands of lines long. Try it for real: same configuration, plus 420 records <code>r000…r419</code> (the number is only for the experiment). The first run uses the <strong>un-truncated</strong> variant of the script (<code>const max = 60000;</code> replaced by infinity through the <code>--khong-cat</code> flag), the second runs the real script:</p>
<div class="out">plan.txt: 129987 ký tự (một bình luận GitHub chứa tối đa 65536)

$ node chay-comment.mjs &lt;runner&gt; --khong-cat
[API giả] từ chối: body 130146 ký tự, tối đa 65536
số bình luận trên PR: 0

$ node chay-comment.mjs &lt;runner&gt;
[API giả] createComment: 60242 ký tự
[API giả] updateComment #1: 60242 ký tự
số bình luận trên PR: 1
--- dòng đầu và cuối của bình luận ---
&lt;!-- terraform-plan-comment --&gt;
### Terraform plan: Có thay đổi

&#96;&#96;&#96;
…
&#96;&#96;&#96;

commit b2c3d4e · [lượt chạy](https://github.com/ban/labflow-infra/actions/runs/1001)</div>
<p>Measured on the authoring machine, one run: the plan text is about 130 thousand characters — twice the limit. The un-truncated version is rejected ⇒ <strong>the comment step fails, the job is red, and the reviewer sees nothing</strong>. The real script cuts at 60,000 characters and adds "see the full text at" with a link to the run. Rule: <em>the comment is a quick view; the full plan must still be on the run page</em> (the job summary — the run's summary page, which workflow 2 writes to).</p>

<h3>Environment production: a gate with a person standing at it</h3>
<p>You learned the mechanism in lesson 9.4; here is the configuration applied to Terraform. On GitHub: <strong>Settings → Environments → New environment</strong>, name it exactly <code>production</code> (the name must match <code>environment: name:</code> in the workflow), then:</p>
<ol>
<li><strong>Required reviewers</strong>: pick one or a few people/teams. The apply job waits until one of them clicks <strong>Review deployments</strong>.</li>
<li><strong>Prevent self-review</strong>: the person who triggered the run cannot approve it. If you work alone you <em>must turn this off</em>, and the click is then only a moment to stop and read the plan — not a second pair of eyes. Be honest with yourself about that.</li>
<li><strong>Deployment branches and tags</strong>: allow only <code>main</code>. Another branch declaring <code>environment: production</code> is blocked.</li>
<li><strong>Allow administrators to bypass</strong>: on a personal repo you are the administrator — lesson 9.4 explains why this is the hole in "needs a reviewer" and how to close it.</li>
</ol>
<p><strong>What do you do if you reject at the gate?</strong> The gate sits <em>after</em> the merge, so by the time you read the plan and see it is wrong, the bad code is already on <code>main</code>. Clicking <strong>Reject</strong> only stops this apply run; the real infrastructure stays as it was, but <code>main</code> is now "ahead of" the infrastructure. Consequence: the plan of <em>every</em> later PR and run contains that bad change again, and whichever later run gets approved will carry it along. The fix: (1) reject the current run; (2) immediately open a <strong>revert</strong> PR (or a follow-up fix PR) — once merged, a new run plans from <code>main</code>; if the revert brings <code>main</code> back in line with the infrastructure, the plan exits with code <code>0</code> and nobody has to approve anything; (3) only when the bad plan was caused by timing (the state just changed, not a code mistake) should you <em>re-run</em> that run to produce a fresh plan. Do not leave <code>main</code> out of step with the infrastructure overnight. This is why the reviewer on the PR (before the merge) is the main defence; the post-merge gate is the last safety net.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Wrong plan at the gate</span><span class="lz-t">Reject</span><span class="lz-d">The infrastructure is untouched; <code>main</code> is out of step with it.</span></div>
<div class="lz-step"><span class="lz-k">Fix the code</span><span class="lz-t">revert / fix PR</span><span class="lz-d">Bring <code>main</code> back to what you want, through the normal PR-with-plan process.</span></div>
<div class="lz-step"><span class="lz-k">Merge</span><span class="lz-t">new run, new plan</span><span class="lz-d">If <code>main</code> matches the infrastructure: exit code <code>0</code>, apply skipped. If it still differs: approve the new plan.</span></div>
</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub repository and no GitHub runner) — on your machine you should see:</strong> after you push workflow 2 to a repo that has the <code>production</code> environment, the <code>plan</code> job finishes and the <code>apply</code> job shows <strong>Waiting</strong> with a <strong>Review deployments</strong> button; before you click, nothing under the Actions tab shows an apply running. <strong>Done when:</strong> you can open the plan on the run's summary page before deciding to approve or reject. (This only tests the <em>gate</em>; with the lab's <code>backend "local"</code> the plan is always "4 to add" because the runner has no state — see the "only runs on your machine" box in Set up the lab.) Mind your GitHub plan: lesson 9.4, section "What your plan allows", says a <em>private</em> repo on the Free plan has no mandatory reviewers — if that is your repo, the gate does nothing. Do not pay for Pro or Team just to get this gate: GitHub's documentation says that on Free, Pro and Team alike, required reviewers exist only for public repositories (private ones need Enterprise). Use a public repo to try it.</p></div>

<h3>Workflow 2: apply after merge, two jobs, one gate</h3>
<p>The post-merge process is split in two jobs because the two tasks need <strong>two different permissions</strong>: making the plan (read) and applying it (write). The <code>apply</code> job names the environment, so only it receives the write secrets (in lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a> you will attach a narrowly scoped Cloudflare token or OIDC at exactly this spot). The file <code>.github/workflows/apply.yml</code>:</p>
<pre><code class="language-yaml">name: terraform-apply
on:
  push:
    branches:
      - main
    paths:
      - "infra/**"
permissions:
  contents: read
concurrency:
  group: tf-apply-prod
  cancel-in-progress: false
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    runs-on: ubuntu-24.04
    outputs:
      exitcode: &#36;{{ steps.plan.outputs.exitcode }}
      sha256: &#36;{{ steps.plan.outputs.sha256 }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - id: plan
        run: |
          set +e
          terraform plan -input=false -no-color -lock-timeout=2m -detailed-exitcode -out=tfplan
          code=$?
          set -e
          echo "exitcode=$code" &gt;&gt; "$GITHUB_OUTPUT"
          if [ "$code" -eq 1 ]; then exit 1; fi
          echo "sha256=$(sha256sum tfplan | cut -d' ' -f1)" &gt;&gt; "$GITHUB_OUTPUT"
      - run: |
          { echo '### Terraform plan chờ duyệt'; echo '&#96;&#96;&#96;'; terraform show -no-color tfplan; echo '&#96;&#96;&#96;'; } &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - uses: actions/upload-artifact@v4
        with:
          name: tfplan
          path: infra/tfplan
          retention-days: 1
  apply:
    needs: plan
    if: needs.plan.outputs.exitcode == '2'
    runs-on: ubuntu-24.04
    environment:
      name: production
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - uses: actions/download-artifact@v4
        with:
          name: tfplan
          path: infra
      - env:
          EXPECTED: &#36;{{ needs.plan.outputs.sha256 }}
        run: echo "$EXPECTED  tfplan" | sha256sum --check
      - run: terraform apply -input=false -lock-timeout=5m tfplan</code></pre>
<p>Read the things that look redundant but have a reason:</p>
<ul>
<li><strong>Why plan AGAIN after merge instead of reusing the PR's plan?</strong> The PR's plan was made when you opened the PR. Between then and the merge another PR may have merged and applied, or someone may have changed the infrastructure. The old plan stops being true. The experiment below shows Terraform refusing it.</li>
<li><strong><code>if: needs.plan.outputs.exitcode == '2'</code></strong>: with no changes the apply job is skipped, and because it is skipped <em>nobody is called in to approve</em>.</li>
<li><strong>Writing the plan to <code>$GITHUB_STEP_SUMMARY</code></strong>: the reviewer who clicks into the run sees the whole plan — approving without looking at the plan turns the gate into a ritual.</li>
<li><strong>Upload the plan file, then download it (an artifact — a file kept after the run)</strong>: the two jobs run on two different machines, so the file must travel through an artifact. <code>retention-days: 1</code> so it does not linger (reason in "The attacker's corner").</li>
<li><strong>Hash check</strong>: the plan job writes the file's SHA-256 hash (a "fingerprint" of its content); the apply job recomputes and compares. The hash is passed through <code>env:</code> rather than pasted into the command, so it cannot become a command-injection door.</li>
<li><strong><code>terraform init</code> runs again in the apply job</strong>: the <code>.terraform/</code> plugin folder does not travel in the artifact; the new job downloads plugins itself, the same versions because it is the same commit.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Plan job</span><span class="lz-t">make + save</span><span class="lz-d"><code>plan -out=tfplan</code>, record the hash, write the plan to the summary page, upload <code>tfplan</code> as an artifact. Permission: read-only.</span></div>
<div class="lz-step"><span class="lz-k">Gate</span><span class="lz-t">environment: production</span><span class="lz-d">The reviewer reads the plan on the summary page, then approves (or rejects).</span></div>
<div class="lz-step"><span class="lz-k">Apply job</span><span class="lz-t">check + run</span><span class="lz-d">Download <code>tfplan</code>, compare the hash, <code>apply tfplan</code>. The write permission exists only here.</span></div>
</div>

<h3>"Apply exactly the approved plan": three facts you must see with your own eyes</h3>
<p><strong>Fact 1 — a stale plan is refused.</strong> PR #12 made its plan while the state was untouched. Before it merges, PR #13 (changing the VPS image) merges and applies. Then someone tries to <code>apply</code> PR #12's old plan file — Terraform will not run it. After #12 merges, the new plan on <code>main</code> contains only #12's part (the VPS was already changed by #13, so it is not changed again):</p>
<div class="out">$ PR #13 vừa merge. Job apply: terraform plan -out=tfplan
Plan: 1 to add, 0 to change, 1 to destroy.
(exit code 2)

$ terraform apply tfplan  (dòng cuối)
Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
(exit code 0)

$ Quay lại PR #12 — tệp plan lưu từ trước đó: terraform apply tfplan

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
(exit code 1)

$ PR #12 merge. Plan mới trên main (chỉ còn phần của PR #12)
  # terraform_data.dns["api"] will be updated in-place
  # terraform_data.dns["docs"] will be created
Plan: 1 to add, 1 to change, 0 to destroy.
(exit code 2)

$ terraform apply tfplan  (dòng cuối)
Apply complete! Resources: 1 added, 1 changed, 0 destroyed.
(exit code 0)</div>
<p>So <strong>a plan file is tied to the state at the moment it was made</strong>. State changed in between ⇒ the file is stale ⇒ <code>Saved plan is stale</code>. This is the best insurance for "apply exactly what was approved": if the world differs from when people read the plan, the apply fails instead of running something nobody read.</p>
<p><strong>Fact 2 — <code>apply tfplan</code> runs the plan, not the newly edited code.</strong> Make a plan that adds the record <code>status</code>, <em>then</em> edit <code>blog</code> into the variables file, then apply the plan file. Only <code>status</code> is created; <code>blog</code> still waits for a later plan. A plan file is a zip containing a copy of the <code>.tf</code> code and a snapshot of the state (visible with <code>unzip -l</code>):</p>
<div class="out">$ terraform plan -out=tfplan  (thêm bản ghi status)
Plan: 1 to add, 0 to change, 0 to destroy.
(exit code 0)

$ SAU khi plan, sửa thêm bản ghi blog vào dns.auto.tfvars. terraform apply tfplan
terraform_data.dns["status"]: Creation complete after 0s [id=210f55e6-bd78-2080-e4fb-d62576aca008]
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform plan -detailed-exitcode  (blog vẫn chưa được tạo)
  # terraform_data.dns["blog"] will be created
Plan: 1 to add, 0 to change, 0 to destroy.
(exit code 2)

$ unzip -l tfplan  (tệp plan là gói nén: có cả bản sao mã .tf)
Archive:  tfplan
     2873  12-09-2026 14:17   tfplan
     5707  12-09-2026 14:17   tfstate
     5670  12-09-2026 14:17   tfstate-prev
      845  12-09-2026 14:17   tfconfig/m-/main.tf
       41  12-09-2026 14:17   tfconfig/modules.json
      107  12-09-2026 14:17   .terraform.lock.hcl
(exit code 0)</div>
<p>This does two things at once: it <strong>protects</strong> (nobody can sneak an extra change in between approval and execution) and it <strong>reminds</strong> you that what is approved is the <em>file</em>, not the <em>git branch</em>. Conversely, calling <code>terraform apply</code> with no file in CI means Terraform makes a fresh plan right then and runs it at once — running a plan <em>nobody has read</em>.</p>
<p><strong>Fact 3 — a hash catches a file altered in transit.</strong> Terraform itself rejects a broken file, but a careful attacker could rebuild a valid one. A hash compares the entire content. Try it for real: hash the file, "download" it intact (match), flip exactly 1 bit (mismatch) and let Terraform read that file:</p>
<div class="out">băm ghi ở job plan:        c0cb3b6c9601d729dcb65833fb560ca8b9289c0536fb93c61deaeb9d23a17e53
băm tệp tải về (nguyên):   c0cb3b6c9601d729dcb65833fb560ca8b9289c0536fb93c61deaeb9d23a17e53  KHỚP
băm tệp bị sửa 1 bit:      f03331ccb54ca194e2d1cee8fe612ae6c5312c98e8f4a25989d9ffe86c0f00c0  LỆCH

$ terraform apply tfplan  (với tệp bị sửa 1 bit)

Error: Failed to read plan from plan file

Cannot read the plan from the given plan file: failed to read previous run
state from plan file: Failed to read state file: The state file could not be
read: zip: not a valid zip file.
(exit code 1)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the apply job runs <code>terraform plan</code> again and applies straight away.</strong> Many workflows write <code>terraform apply -auto-approve</code> in the apply job (no file). Terraform then <em>makes a new plan at that moment and runs it</em>. The reviewer read the plan at 9:00; at 9:20 the state or the code is different; what runs is a plan nobody has ever seen. Fix: always <code>plan -out</code> in the earlier job, <code>apply &lt;file&gt;</code> in the later one, and let Terraform refuse when the file is stale.</p></div>

<h3>The concurrency lock: queuing works, "blocking duplicates" does not</h3>
<p>Three things get confused because all of them say "do not run on top of each other". They differ in <strong>who holds</strong> and <strong>what is held</strong>:</p>
<table>
<thead><tr><th></th><th>GitHub concurrency</th><th>Terraform state lock</th><th>Stale plan file</th></tr></thead>
<tbody>
<tr><td>Who holds it</td><td>GitHub, by the group name you set</td><td>The backend that stores the state (R2/S3, local…)</td><td>Terraform, from the file's content</td></tr>
<tr><td>What it blocks</td><td>Two runs of the same group at once</td><td>Two commands writing the state at once</td><td>Applying a plan made from an old state</td></tr>
<tr><td>When it fails</td><td>Group forgotten; someone runs <code>terraform</code> outside CI</td><td>A run died midway, lock stuck</td><td>It does not fail, it only refuses</td></tr>
<tr><td>Lesson from which case</td><td>19–20/08/2026: only queues, does not stop duplicates</td><td>Lesson 4.2: stuck lock</td><td>This lesson</td></tr>
</tbody></table>
<p><code>apply.yml</code>'s concurrency group is <code>tf-apply-prod</code> with <code>cancel-in-progress: false</code>. Try the scenario "four merges 10 minutes apart, each run taking 25" with <code>ci-check.mjs</code>. The script reads <strong>both workflow files</strong> and applies GitHub's queuing rule — each group has at most one running and one pending run; an older pending run is cancelled when a newer one becomes pending; <code>cancel-in-progress: true</code> also cancels the running one:</p>
<pre><code class="language-javascript">// Usage: node ci-check.mjs   (reads .github/workflows/*.yml next to this file; needs: npm i js-yaml@4)
import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = decodeURIComponent(new URL('.github/workflows/', import.meta.url).pathname);
const ctx = { 'github.event.pull_request.number': '12' };
const evalGroup = (g) =&gt; g.replace(/&#92;$&#92;{&#92;{&#92;s*([^}]+?)&#92;s*&#92;}&#92;}/g, (_, k) =&gt; ctx[k] ?? &#96;&lt;&#36;{k}&gt;&#96;);

// Rule: each group has at most 1 running + 1 pending run. An older pending run is CANCELLED when a newer one arrives.
// With cancel-in-progress: true the new run also CANCELS the running one.
function simulate(cancel, arrivals, dur) {
  const log = [];
  let running = null;
  let pending = null;
  const tick = (now) =&gt; {
    while (running &amp;&amp; running.end &lt;= now) {
      const e = running.end;
      log.push(&#96;t=&#36;{String(e).padStart(3)}  #&#36;{running.id} xong&#96;);
      running = null;
      if (pending) {
        running = { id: pending, end: e + dur };
        log.push(&#96;t=&#36;{String(e).padStart(3)}  #&#36;{pending} lấy khỏi hàng đợi, bắt đầu chạy&#96;);
        pending = null;
      }
    }
  };
  for (const [at, id] of arrivals) {
    tick(at);
    const t = &#96;t=&#36;{String(at).padStart(3)}&#96;;
    if (!running) {
      running = { id, end: at + dur };
      log.push(&#96;&#36;{t}  push #&#36;{id} → chạy ngay&#96;);
    } else if (cancel) {
      log.push(&#96;&#36;{t}  push #&#36;{id} → HUỶ #&#36;{running.id} đang chạy, chạy #&#36;{id}&#96;);
      running = { id, end: at + dur };
    } else {
      log.push(&#96;&#36;{t}  push #&#36;{id} → xếp hàng&#96; + (pending ? &#96;; #&#36;{pending} đang chờ bị HUỶ&#96; : ''));
      pending = id;
    }
  }
  tick(Infinity);
  return log;
}

const scen = {
  'plan.yml': { arrivals: [[0, 'a1'], [2, 'b2']], dur: 3 },
  'apply.yml': { arrivals: [[0, 'A'], [10, 'B'], [20, 'C'], [30, 'D']], dur: 25 },
};
console.log('MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo tài liệu "Control the concurrency of workflows and jobs"');
console.log('Giả định: lượt đang chạy giữ nhóm tới khi xong; thời gian là đơn vị tuỳ ý của kịch bản.&#92;n');
for (const f of Object.keys(scen)) {
  const wf = yaml.load(fs.readFileSync(dir + f, 'utf8'));
  const c = wf.concurrency;
  console.log(&#96;== &#36;{f}&#96;);
  console.log(&#96;   kích hoạt: &#36;{Object.keys(wf.on).join(', ')}&#96;);
  console.log(&#96;   nhóm: &#36;{evalGroup(c.group)}   cancel-in-progress: &#36;{c['cancel-in-progress']}&#96;);
  for (const [name, job] of Object.entries(wf.jobs)) {
    const env = job.environment ? (job.environment.name ?? job.environment) : '—';
    console.log(&#96;   job &#36;{name}: environment=&#36;{env} needs=&#36;{job.needs ?? '—'}&#96;);
  }
  for (const l of simulate(c['cancel-in-progress'], scen[f].arrivals, scen[f].dur)) console.log('   ' + l);
  console.log();
}</code></pre>
<div class="callout warn"><p><strong>Simulation ≠ real GitHub.</strong> The rule comes from the "Concurrency" part of the Workflow syntax docs of GitHub Actions. The simulation <em>ignores</em> whether a run that is waiting for approval counts as running (I have not verified that detail; check it on your own repo in the Practice part — the result decides the "stuck waiting run" risk below), real run durations vary, and multiple groups. The first line of the output says so.</p></div>
<div class="out">$ node ci-check.mjs
MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo tài liệu "Control the concurrency of workflows and jobs"
Giả định: lượt đang chạy giữ nhóm tới khi xong; thời gian là đơn vị tuỳ ý của kịch bản.

== plan.yml
   kích hoạt: pull_request
   nhóm: tf-plan-12   cancel-in-progress: true
   job plan: environment=— needs=—
   t=  0  push #a1 → chạy ngay
   t=  2  push #b2 → HUỶ #a1 đang chạy, chạy #b2
   t=  5  #b2 xong

== apply.yml
   kích hoạt: push
   nhóm: tf-apply-prod   cancel-in-progress: false
   job plan: environment=— needs=—
   job apply: environment=production needs=plan
   t=  0  push #A → chạy ngay
   t= 10  push #B → xếp hàng
   t= 20  push #C → xếp hàng; #B đang chờ bị HUỶ
   t= 25  #A xong
   t= 25  #C lấy khỏi hàng đợi, bắt đầu chạy
   t= 30  push #D → xếp hàng
   t= 50  #C xong
   t= 50  #D lấy khỏi hàng đợi, bắt đầu chạy
   t= 75  #D xong</div>
<p>Read the <code>apply.yml</code> result: run <strong>#B is cancelled</strong> and never runs. That is exactly what you saw in the August release — <em>it queues, but not every run runs</em>. With a version-bumping script, a skipped run means a version number that "never gets released". With Terraform it is different: <strong>Terraform declares the target state</strong>. Run #C comes from a commit after #B on the same branch, so #C's code <em>already contains</em> #B's change; #C's plan compares that code with the current state and does everything still missing. Skipping an intermediate run loses no change. That is why <code>cancel-in-progress: false</code> with a one-waiting queue is safe for IaC — and the opposite (<code>true</code>) is not, because cancelling <em>in the middle of an apply</em> may kill Terraform before it writes the state and releases the lock.</p>
<p>Now guards 2 and 3, with two runners that made plans from the same state and then apply almost simultaneously (runner X changes the VPS image, taking ~3 seconds; runner Y adds one record, starting 1 second later):</p>
<div class="out">$ Runner X: plan -out=tfplan  (đổi image VPS)
Plan: 1 to add, 0 to change, 1 to destroy.
(exit code 0)

$ Runner Y: plan -out=tfplan  (thêm bản ghi status), cùng state
Plan: 1 to add, 0 to change, 0 to destroy.
(exit code 0)

$ Runner X: terraform apply tfplan  (chạy trước, giữ khoá ~3 giây)
terraform_data.vps: Destroying... [id=0178b6e2-36fb-c666-aaad-301330158ba8]
terraform_data.vps: Creating...
terraform_data.vps: Creation complete after 3s [id=1c5f7b8c-3f94-dad4-b601-0cdd22671ebc]
Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
(exit code 0)

$ Runner Y, 1 giây sau: terraform apply tfplan

Error: Error acquiring the state lock

Error message: resource temporarily unavailable
Lock Info:
  ID:        80855f6b-2af2-ff63-4907-ac9291bdf8be
  (đã lược dòng có tên máy/đường dẫn)
  Operation: OperationTypeApply
  (đã lược dòng có tên máy/đường dẫn)
  Version:   1.5.7
  Created:   2026-12-09 07:17:59.05625 +0000 UTC
  Info:      


Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
(exit code 1)

$ Runner Y thử lại SAU KHI X xong: terraform apply tfplan

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
(exit code 1)

$ Runner Y làm lại: lấy main mới (đã có thay đổi của X), thêm status, plan mới
Plan: 1 to add, 0 to change, 0 to destroy.
(exit code 0)

$ Runner Y: terraform apply tfplan  (dòng cuối)
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
(exit code 0)</div>
<p>Read this sequence as a story: (1) Y is stopped by the state lock at once — the "being edited, keep out" sign; (2) after X finishes, retrying Y's plan file fails again because the file is stale; (3) Y must take the new <code>main</code> (which now contains X's change), make a new plan, and only then can it apply. The <code>-lock-timeout</code> flag (present in workflow 2, where the post-merge plan and apply must hold the lock) makes Y <em>wait</em> for the lock instead of giving up at once. Try it for real with <code>-lock-timeout=10s</code> — it does wait, but after waiting it still hits the stale file:</p>
<div class="out">$ Runner Y, 1 giây sau X: terraform apply -lock-timeout=10s tfplan
Acquiring state lock. This may take a few moments...

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
(exit code 1)</div>
<p>So for <code>apply tfplan</code>, waiting for the lock cannot rescue a stale file; <code>-lock-timeout</code> only helps commands not tied to an old plan file (such as <code>plan</code> itself) wait and then continue. That is why the plan and apply jobs of workflow 2 sit in the same concurrency group: two runs are <em>much less likely</em> to hold a plan file made from the same state at the same time — the risk is <strong>reduced considerably</strong>, not zero. Guards 2 and 3 carry the rest, and the simulation above is not real GitHub.</p>
<p><strong>The risk of the concurrency group itself: a forgotten approval.</strong> If a run that is waiting for a reviewer still <em>holds</em> the <code>tf-apply-prod</code> group (not verified — see Practice), then one run whose approval is forgotten blocks every later run: they only queue, each new run cancels the older pending one, and none of them runs. GitHub lets a run wait for approval for up to <strong>30 days</strong> (a figure from memory of the docs, re-check it) before cancelling it automatically. Prevention: reviewers must get notifications, adopt the habit "approve or reject the same day", and <strong>Cancel workflow run</strong> on any run you no longer need so the group is released.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — setting <code>cancel-in-progress: true</code> on the apply workflow "to be quick".</strong> Cancelling a plan run is harmless; cancelling a run that is <em>applying</em> can stop Terraform midway: half the resources created, the state perhaps not yet written or the lock still held (see lesson 4.2 on stuck locks). Rule: <strong>plans may be cancelled, applies may not</strong> — so the two workflows have opposite settings, and both are right.</p></div>

<h3>Step-by-step trial (repeatable on your machine)</h3>
<p>The real part runs entirely on your machine with Terraform (≥ 1.5), git and Node 22+; no account needed. The workflow part runs only on GitHub. The commands below rebuild the outputs above.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) ci-lab/ is built and baseline committed (see "Set up the lab"). Make the plan for PR #12:</span>
cd ci-lab/repo &amp;&amp; git switch -c pr-12
<span class="tok-comment"># edit infra/dns.auto.tfvars: api ttl 300 → 60 and add a docs = { … } line</span>
git commit -am "PR 12" &amp;&amp; cd infra
terraform init -input=false
terraform plan -input=false -detailed-exitcode -out=tfplan; echo "exit code: $?"   <span class="tok-comment"># expect 2</span>
terraform show -no-color tfplan                                                     <span class="tok-comment"># the text that goes in the comment</span>

<span class="tok-comment"># 2) A stale plan file: tfplan of PR #12 is still in repo/infra. Fake another runner changing the state:</span>
cd ../.. &amp;&amp; git clone -q -b main repo runner2 &amp;&amp; cd runner2/infra
<span class="tok-comment"># edit vps_image in runner2's dns.auto.tfvars, then:</span>
terraform init -input=false &amp;&amp; terraform plan -input=false -out=tfplan &amp;&amp; terraform apply -input=false tfplan
cd ../../repo/infra
terraform apply -input=false tfplan          <span class="tok-comment"># PR #12's old tfplan → "Saved plan is stale"</span>

<span class="tok-comment"># 3) The lock: use two terminals at two runners (repo and runner2), each editing something different,</span>
<span class="tok-comment">#    both run plan -out=tfplan, then terminal A runs apply tfplan, 1 second later terminal B runs apply tfplan</span>
terraform apply -input=false tfplan          <span class="tok-comment"># terminal B → "Error acquiring the state lock"</span>

<span class="tok-comment"># 4) Simulate concurrency and run the comment script (needs: npm i js-yaml@4 next to the .mjs files)</span>
terraform show -no-color tfplan &gt; plan.txt &amp;&amp; cd ..   <span class="tok-comment"># back to repo/: put ci-check.mjs and chay-comment.mjs here, next to .github/</span>
node ci-check.mjs
node chay-comment.mjs "$PWD"              <span class="tok-comment"># the folder containing the infra/plan.txt you just made</span></code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub runner) — on your machine you should see:</strong> <em>first change the <code>backend "local"</code> block in <code>main.tf</code> to a remote backend</em> (R2/S3/pg, lesson 4.2) and give the runner access to it (lesson 11.2); with <code>backend "local"</code> steps (1)–(4) still appear, but every plan says "4 to add" and the lock and stale-file guards do nothing. Then push both workflows to your GitHub repo and open a PR that edits <code>infra/dns.auto.tfvars</code>: (1) the Checks tab shows a <code>plan</code> job; (2) the PR has <strong>exactly one</strong> comment starting with "Terraform plan"; (3) pushing another commit changes <em>that same comment</em>; (4) after the merge, the <code>terraform-apply</code> workflow runs its <code>plan</code> job, then the <code>apply</code> job stops at Waiting. <strong>Done when:</strong> (with a remote backend) clicking Review deployments → Approve makes the apply job run and <code>terraform apply tfplan</code> print <code>Apply complete!</code>, and <em>the next plan run</em> says "No changes" (the state was really saved in the shared store); if you do not click, nothing changes in the state store.</p></div>
<p>With real infrastructure you replace the <code>terraform_data.dns</code> block by the Cloudflare provider block from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">lesson 2.5</a> and pass the token through the environment's environment variables (lesson 11.2). The two workflow files barely change (apart from loading the credentials), <strong>but the <code>backend</code> block in <code>main.tf</code> must change</strong> from <code>local</code> to a remote backend. "Not run in this lesson": the authoring machine has no Cloudflare account and no remote state store, so that replacement was not run.</p>

<h3>The attacker's corner: if CI holds the keys, CI is the target</h3>
<ul>
<li><strong>A plan file is a copy of the state.</strong> The <code>unzip -l</code> above shows the zip contains <code>tfstate</code>. And state may hold sensitive values in clear text (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>). Uploading it as an artifact copies the state to a place with different access rules: whoever can read the repo may be able to download the artifact. Keep <code>retention-days</code> short, do not upload plans for fork PRs, and do not leave the repo public if a plan contains secrets.</li>
<li><strong>A same-repo PR is also foreign code running at <code>plan</code> time.</strong> Anyone allowed to open a PR into the repo can edit both the workflow file and the <code>.tf</code> code on their branch; <code>data "external"</code> or a custom provider can run any command during the plan step (<code>local-exec</code> runs only at apply, when the job already holds the write key). Keep plan's identity read-only, keep write secrets out of the plan job, turn on branch protection and require review before trusting the result (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a>).</li>
<li><strong>An action is someone else's code running with your keys.</strong> In March 2025 the action <code>tj-actions/changed-files</code> was injected with code that leaked secrets in CI logs (CVE-2025-30066, <a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">GHSA-mrrh-fwg8-r2c3</a>); the lesson is to pin actions to a commit SHA instead of a tag like <code>@v4</code>, which can be moved to other code. The workflows in this lesson pin by tag for readability; at a company you pin by SHA. Write secrets exist only inside <code>environment: production</code>, so the PR plan workflow does not have them.</li>
<li><strong>What a plan can and cannot stop.</strong> The S3 us-east-1 incident of February 2017 began with one command typed with a wrong parameter (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">AWS's official report</a>); GitLab.com on 31/01/2017 lost data by deleting on the wrong database machine while handling an incident (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab's postmortem</a>). A plan on a PR that a person reads exposes the <em>scale</em> of an infrastructure change before it runs ("0 to add, 0 to change, 40 to destroy" is hard to miss). But it cannot stop an <code>rm</code> typed by hand in a terminal, and it does not replace rehearsing a backup restore.</li>
</ul>

<h3>For cuongthai.com: when is it worth it?</h3>
<p>Today cuongthai.com runs on one VPS with Docker Compose, deployed by the hand-run <code>deploy-nha.sh</code>, secrets in the <code>.env</code> file on the VPS; GitHub Actions only runs lint and typecheck. One person, one VPS, a few DNS records: <strong>a two-person approval gate adds nothing yet</strong>, and if the repo is private on the Free, Pro or Team plan GitHub will not even give you a mandatory reviewer. A sensible ladder:</p>
<ol>
<li><strong>Step 1 (cheapest, worth doing as soon as you have Terraform):</strong> the <code>plan.yml</code> workflow posts the plan to the PR, <code>apply</code> stays manual but runs <em>from one place</em> with <code>apply tfplan</code>. You get a history of "every infrastructure change has a PR and a plan" without needing a second person.</li>
<li><strong>Step 2:</strong> move apply into a workflow with <code>environment</code> and <code>concurrency</code> — when you catch yourself stepping on your own toes (like the two racing deploys of July 2026).</li>
<li><strong>Step 3:</strong> a real reviewer, the token living only in the environment — when you have a teammate, or when a project group (SWP391-style) starts changing the infrastructure together.</li>
</ol>

<h3>How companies do it</h3>
<ul>
<li><strong>A DevOps intern's first week on an outsourcing project</strong> usually does not write a pipeline from scratch; you are asked to read an existing Terraform repo, open a first PR (change a record or a tag), and <em>watch the plan appear as a comment</em>. What to do well: read the plan to its last line ("Plan: x to add, y to change, z to destroy"), tell <code>~</code> from <code>-/+</code>, and ask your mentor before approving what you do not understand.</li>
<li>Every infrastructure change goes through a PR with a plan attached; nobody edits by hand in the console (hand edits = drift, see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>); apply runs from CI with approval, not from a laptop.</li>
<li>Branch protection on <code>main</code>: a required review and a required green <code>plan</code> check before merging (note: <code>plan.yml</code> above has a <code>paths:</code> filter, so a PR that does not touch <code>infra/</code> stays stuck at "Pending" if this check is required; drop the filter and use an always-running gate job as in lesson 12.3); the <code>infra/</code> folder has CODEOWNERS (a file naming who owns which folder) so infrastructure PRs always get someone who knows the area.</li>
<li>Several environments (dev, staging, prod) = several folders/states and several GitHub environments: dev applies automatically, prod waits for approval. Policy checks (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">lesson 10.4</a>) and cost estimates (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-5-chi-phi-pr">lesson 10.5</a>) sit between plan and apply, reading that very plan file.</li>
<li>Customers may use Jenkins, GitLab CI or Azure DevOps instead of GitHub Actions. The idea stays — a plan saved as a file, an approval gate, one apply at a time — only the names change (Jenkins: the <code>input</code> step; GitLab: <code>when: manual</code> and environments; Azure DevOps: environments with approvals). Ready-made tools for this style (Atlantis, HCP Terraform) are in lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>.</li>
<li>A runbook (an incident-handling notebook) for two common things: a stuck state lock after a run died (lesson 4.2), and "stale plan file" (re-run the workflow, do not remove the safety).</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "Why does the company not let you apply Terraform from a laptop?"</strong></p>
<p><em>Model answer:</em> because a laptop leaves no review trail, the write key sits on a personal machine, and two people can apply on top of each other. In CI every change has a PR, a plan someone else read, a log, and the write key lives only where there is an approval gate.</p>
<p><em>Follow-up:</em> "And if it is just you?" — There is still value: history, the plan on the PR, and no write key on the laptop; only the "second pair of eyes" is missing. <em>Common wrong answer:</em> "because CI is faster" — wrong focus; the point is control, not speed.</p>
<p><strong>2. (Fresher → 1 year) "How do you guarantee that what is applied is what was approved?"</strong></p>
<p><em>Model answer:</em> make the plan with <code>plan -out=tfplan</code>, show the reviewer that exact plan, then <code>apply tfplan</code> on that same file (through an artifact, hash checked). Terraform refuses the file if the state changed.</p>
<p><em>Follow-up:</em> "What if the PR's plan and the post-merge plan differ?" — After the merge we plan again and let the reviewer read the new one; the PR plan is only a preview. <em>Common wrong answer:</em> "same code means same plan" — a plan also depends on the current state and on what the provider returns.</p>
<p><strong>3. (1–2 years) "What happens when two PRs merge close together?"</strong></p>
<p><em>Model answer:</em> three layers: the workflow's <code>concurrency</code> queues (one runs, one waits; the older waiting one is cancelled), the state lock stops two commands writing at once, and the stale plan file stops applying a plan made from an old state. For apply set <code>cancel-in-progress: false</code>.</p>
<p><em>Follow-up:</em> "Does a cancelled run lose its change?" — No, because IaC declares the target state and the later run contains the earlier run's code (on the same branch). <em>Common wrong answer:</em> turning on <code>cancel-in-progress: true</code> for apply.</p>
<p><strong>4. (3+ years) "Design an IaC pipeline for 3 environments and 30 people."</strong></p>
<p><em>Model answer:</em> a separate state per environment; separate GitHub environments, prod with reviewers who cannot self-approve; a read-only identity for plan, a different identity for apply; no long-lived keys (OIDC, lesson 11.2); policy and scanning between plan and apply; scheduled drift checks; a logged emergency (break-glass) procedure.</p>
<p><em>Follow-up:</em> "Is a plan artifact sensitive?" — Yes, it holds a snapshot of the state; limit access and retention. <em>Common wrong answer:</em> one shared admin token kept in repo-level secrets.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>ci-lab/</code> following "Set up the lab", run the baseline and see <code>exit code: 2</code>, then <code>0</code> when you plan a second time.</li>
<li>Open branch <code>pr-12</code> as above and read <code>terraform show -no-color tfplan</code>. Then change <code>vps_image</code> on another branch and find the <code>-/+</code> line: what does replacing the VPS mean for cuongthai.com if that is the machine running PostgreSQL?</li>
<li>Keep PR #12's <code>tfplan</code>, apply a different change, then <code>terraform apply tfplan</code> to see <code>Saved plan is stale</code> yourself.</li>
<li>In <code>apply.yml</code> change <code>cancel-in-progress</code> to <code>true</code>, re-run <code>node ci-check.mjs</code> and compare which run is cancelled before and after. Then check on a real GitHub repo (with a <code>production</code> environment that has a reviewer): merge two small commits a few minutes apart <em>without approving either run</em>. Watch the Actions tab: does the first run show "Waiting" and the second "Pending" (because the first holds the group), or do both show "Waiting"? Is the second cancelled when a third arrives? If a waiting run does hold the group, write down how you release it (Reject or Cancel). Keep the result in your notes.</li>
</ol>
<p><strong>Done when:</strong> you have (a) the two lines <code>(exit code 2)</code> / <code>(exit code 0)</code> of the plan, (b) the message <code>Saved plan is stale</code> on your own machine, (c) a <code>ci-check.mjs</code> table showing #B cancelled when <code>false</code> and #A cancelled when <code>true</code>, and (d) one line saying whether a run waiting for approval <em>does</em> or <em>does not</em> hold the concurrency group on your repo.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pull request / PR</span><span class="v">A proposal to merge a branch into <code>main</code>, where teammates read and CI runs checks.</span></div>
<div class="kv"><span class="k">Runner</span><span class="v">The GitHub virtual machine that executes a workflow's steps.</span></div>
<div class="kv"><span class="k">Saved plan</span><span class="v"><code>plan -out=tfplan</code>: a stamped estimate tied to the state it was made from.</span></div>
<div class="kv"><span class="k">Stale plan</span><span class="v">A plan file whose state changed after it was made; Terraform refuses to apply it.</span></div>
<div class="kv"><span class="k">Environment</span><span class="v">A GitHub setting attaching reviewers, branch rules and secrets to a job.</span></div>
<div class="kv"><span class="k">Concurrency</span><span class="v">A declaration that lets GitHub queue runs of the same group.</span></div>
<div class="kv"><span class="k">Artifact</span><span class="v">A file one job uploads for another to download; here, <code>tfplan</code>.</span></div>
<div class="kv"><span class="k">Sticky comment</span><span class="v">One comment updated on every run, recognised by a marker on its first line.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Plan runs on the PR (read-only, no lock, posted as one comment); apply runs after merge in a job with <code>environment: production</code> and a reviewer; the lab uses <code>backend "local"</code>, so it runs only on your machine — on CI you must switch to a remote backend.</li>
<li><code>-detailed-exitcode</code> gives 0/2/1; use it to skip apply when nothing changes and to fail when the plan breaks.</li>
<li>"Exactly the approved plan" = <code>plan -out</code> → artifact → hash check → <code>apply tfplan</code>; Terraform refuses a stale file and does not run freshly edited code.</li>
<li>Three layers against overlapping runs: concurrency (queues; plans may be cancelled, applies may not; it reduces the risk rather than removing it, and a forgotten approval can jam the queue), the state lock, the stale plan file — no layer is enough alone.</li>
<li>A comment has a length limit, so cut it and point to the full text; a plan file is a copy of the state, so limit its access and retention.</li>
<li>Alone with one VPS, start with plan on the PR; a two-person gate only means something once there is a second person.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">terraform plan — official CLI page</span><span class="lc-sub">Read what -out, -detailed-exitcode and -lock-timeout do, straight from the source.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions documentation</span><span class="lc-sub">Workflow syntax (concurrency, environment, permissions), artifacts and job summaries — every piece used in this lesson.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Secure use of GitHub Actions</span><span class="lc-sub">Why pull_request_target and unpinned actions are risky, and how to pin and scope permissions.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Terraform state</span><span class="lc-sub">What the state holds and why a plan file that embeds it must be protected.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1 · IaC trong CI/CD và GitOps</span>
<h2>Không ai apply từ laptop nữa: plan hiện ngay trên PR, apply chỉ chạy sau merge và sau một cú bấm duyệt</h2>
<p class="lead">Đến giờ bạn gõ <code>terraform apply</code> trên máy mình. Bài này chuyển cú gõ đó sang <strong>GitHub Actions</strong> (hệ thống chạy quy trình tự động của GitHub) theo đúng cách công ty làm: mở PR (pull request — yêu cầu gộp mã) thì bản <code>plan</code> tự hiện thành bình luận; merge xong thì <code>apply</code> chờ một người bấm duyệt; và <code>apply</code> chạy <strong>đúng tệp plan người đó đã đọc</strong>, không phải một bản plan khác sinh ra sau lưng. Bạn sẽ tự chạy thật để thấy plan lưu thành tệp, thấy Terraform từ chối tệp plan "ôi" (stale), thấy khoá state chặn hai lượt apply đè nhau, và hiểu vì sao <code>concurrency:</code> của GitHub chỉ xếp hàng chứ không thay được hai chốt kia.</p>

<h3>Vì sao: laptop của bạn là điểm yếu nhất của hạ tầng</h3>
<p>Hãy hình dung một công trình có <strong>bảng dự toán</strong> (đó là <code>plan</code>: liệt kê "đục tường này, thay ống kia") và <strong>thợ thi công</strong> (đó là <code>apply</code>). Nếu thợ có thể đục tường bất cứ lúc nào, ở bất cứ máy nào, không ai cùng đọc bảng dự toán, thì bảng dự toán chỉ là để cho vui. CI/CD (tích hợp và triển khai liên tục) cho IaC là cách buộc hai thứ vào một quy trình: <strong>không ai thi công trước khi bảng dự toán được đọc, và thợ chỉ làm đúng bảng đã được đọc</strong>.</p>
<p>Với cuongthai.com, bạn đã thấy các vết nứt của kiểu "ai muốn chạy thì chạy trên máy mình":</p>
<ul>
<li><strong>03/07/2026 và 06/07/2026:</strong> hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau — feed trả lỗi 500 vì schema CSDL đi sau ảnh mới, rồi container backend chết <code>Exited (137)</code>. Cách sửa của bạn: bỏ deploy-khi-push, chỉ deploy bằng một script chạy tay, trình tự cố định. Bài học: <em>hai thứ cùng sửa một hạ tầng cần có người/máy xếp hàng</em>.</li>
<li><strong>10/10/2026:</strong> chạy test ở máy cá nhân với khoá R2 thật ⇒ rác nằm trên bucket production, phải dọn tay 98 tệp. Bài học: <em>khoá thật nằm trên laptop thì sớm muộn có lệnh chạy nhầm nơi</em>. Trong CI, khoá ghi (write) chỉ tồn tại ở một nơi có cổng duyệt; laptop không có.</li>
<li><strong>19–20/08/2026 (phát hành app desktop):</strong> nhiều phiên cùng bấm phát hành, và bạn rút ra rằng <code>concurrency:</code> của GitHub Actions <em>chỉ xếp hàng chứ không chặn việc trùng</em>. Bài này quay lại đúng câu đó ở phần "Khoá concurrency" và đo xem nó xếp hàng thế nào.</li>
</ul>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions bài 9.4 — Environment, và CON NGƯỜI như một biện pháp kiểm soát</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">bài 15.3 — Deploy an toàn</a>: <code>environment:</code> biến một job thành cuộc deploy có cổng (người duyệt bắt buộc, chỉ nhánh được chọn, bí mật khoanh theo environment), và nó có giới hạn theo gói GitHub và kho công khai/riêng tư. Bài này <strong>không giảng lại</strong> cơ chế đó; nó chỉ gắn cái cổng ấy vào <code>terraform apply</code> và bàn thứ cổng không tự làm được: bảo đảm thứ được duyệt chính là thứ được chạy.</p></div>

<h3>Bức tranh cả bài: hai quy trình, ba lớp bảo vệ</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · PR</span><span class="lz-t">plan chỉ-đọc</span><span class="lz-d">Mở hoặc đẩy thêm commit vào PR: runner (máy chạy của GitHub) chạy <code>fmt</code>, <code>validate</code>, <code>plan</code> rồi ghi kết quả vào một bình luận duy nhất trên PR.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · review</span><span class="lz-t">người đọc plan</span><span class="lz-d">Đồng đội đọc cả mã lẫn plan. Dòng <code>-/+</code> (thay mới) hay <code>destroy</code> bất ngờ lộ ra ở đây, trước khi có gì bị đụng tới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · merge</span><span class="lz-t">plan lại trên main</span><span class="lz-d">Sau merge, workflow thứ hai lập plan MỚI từ <code>main</code> và lưu thành tệp. Lý do plan lại: plan của PR có thể đã cũ (xem bên dưới).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · cổng</span><span class="lz-t">environment production</span><span class="lz-d">Job apply nêu tên <code>environment: production</code> nên đứng chờ. Người duyệt mở bản plan trong trang kết quả rồi bấm duyệt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · apply</span><span class="lz-t">đúng tệp đã duyệt</span><span class="lz-d">Tải tệp plan về, kiểm băm, <code>terraform apply tfplan</code>. Nếu state đã đổi giữa chừng, Terraform từ chối thay vì làm bừa.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp 1 · concurrency (GitHub)</span><span class="lz-v">Xếp hàng các lượt chạy cùng nhóm để không chạy đè nhau. Rẻ, nhưng chỉ là "phép lịch sự".</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 2 · khoá state (Terraform)</span><span class="lz-v">Chỉ một lượt ghi vào state tại một thời điểm — kể cả khi lớp 1 sai cấu hình hay có người chạy tay. Xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 3 · tệp plan "ôi" (Terraform)</span><span class="lz-v">Plan lưu thành tệp gắn với state lúc lập; state đổi thì <code>apply</code> từ chối. Đây là cái làm "apply đúng thứ đã duyệt" thành thật chứ không chỉ là hy vọng.</span></div>
</div>

<h3>Dựng lab: LabFlow thu nhỏ, chạy được không cần mạng, không cần tài khoản cloud</h3>
<p>Để bạn thấy mọi thứ mà không tốn một đồng, lab dùng <code>terraform_data</code> (tài nguyên dựng sẵn của Terraform, không cần provider — thợ chuyên từng hãng) đóng vai bản ghi DNS và một VPS. "Kho state chung" là một thư mục ngoài repo, đóng vai bucket R2/S3 (xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>). Cấu trúc thư mục:</p>
<pre><code class="language-text">ci-lab/
├── state/                    ← kho state chung (ngoài đời: R2/S3)
└── repo/                     ← kho git của bạn
    ├── .gitignore
    ├── .github/workflows/    ← plan.yml, apply.yml (viết ở các phần dưới)
    └── infra/
        ├── main.tf
        └── dns.auto.tfvars</code></pre>
<div class="callout danger"><p><strong>Tệp lab này chỉ chạy trên máy bạn — chưa dùng được trên GitHub thật.</strong> <code>backend "local"</code> ghi state vào một thư mục trên đĩa. Runner của GitHub là máy tạm: mỗi job khởi động trên một máy mới tinh rồi bị xoá, và <code>plan</code> với <code>apply</code> còn chạy trên <em>hai máy khác nhau</em>. Đẩy nguyên <code>main.tf</code> này lên CI thì mỗi lượt thấy state rỗng và luôn báo <code>Plan: 4 to add</code>; <code>Apply complete!</code> vẫn hiện nhưng chẳng lưu lại gì; khoá state và lớp "tệp plan ôi" (lớp 2 và 3 ở trên) không có tác dụng vì không có state chung nào để khoá hay để so. Muốn lên GitHub thật, <strong>khối <code>backend</code> phải đổi sang backend từ xa</strong> (R2/S3 hoặc PostgreSQL, cách khai ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>) và runner phải có quyền truy cập kho state đó (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a>). Hai workflow gần như giữ nguyên; thứ đổi là khối <code>backend</code> trong <code>main.tf</code>, thông tin xác thực, và <code>terraform_version</code>: khoá state bằng tệp (<code>use_lockfile</code>, cách duy nhất với R2) cần Terraform ≥ 1.11, bản 1.5.7 trong hai workflow không hiểu tham số đó. Mọi output trong bài là chạy thật <em>trên máy soạn</em>, nơi "máy" là một.</p></div>
<p><code>infra/main.tf</code> — chú ý <code>backend "local"</code> trỏ <code>../../state/</code> (từ <code>repo/infra</code> đi lên hai cấp là <code>ci-lab</code>), và <code>sleep 3</code> đóng vai việc "tạo máy mất thời gian":</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  # Lab: kho state là một thư mục TRÊN MÁY BẠN. Lên GitHub Actions phải đổi sang backend từ xa (R2/S3/pg, bài 4.2).
  backend "local" {
    path = "../../state/terraform.tfstate"
  }
}

variable "records" {
  type = map(object({
    type  = string
    value = string
    ttl   = number
  }))
}

variable "vps_image" {
  type = string
}

# Đóng vai bản ghi DNS Cloudflare: terraform_data không cần provider.
resource "terraform_data" "dns" {
  for_each = var.records
  input = {
    name  = each.key
    type  = each.value.type
    value = each.value.value
    ttl   = each.value.ttl
  }
}

# Đóng vai VPS: đổi image thì phải thay máy (-/+), và tạo máy thì mất thời gian.
resource "terraform_data" "vps" {
  triggers_replace = [var.vps_image]

  provisioner "local-exec" {
    command = "sleep 3"
  }
}</code></pre>
<p><code>infra/dns.auto.tfvars</code> — tệp mà mọi PR trong bài sẽ sửa (Terraform tự nạp tệp <code>*.auto.tfvars</code>):</p>
<pre><code class="language-hcl">vps_image = "ubuntu-24.04"

records = {
  root = { type = "A", value = "203.0.113.10", ttl = 300 }
  www  = { type = "CNAME", value = "cuongthai.com", ttl = 300 }
  api  = { type = "A", value = "203.0.113.10", ttl = 300 }
}</code></pre>
<p><code>.gitignore</code> gồm bốn dòng: <code>.terraform/</code>, <code>tfplan</code>, <code>plan.txt</code>, <code>raw.txt</code> (tệp plan và thư mục plugin không được commit). Khởi tạo kho rồi chạy lượt đầu tiên, <strong>dùng đúng hai lệnh mà workflow sẽ dùng</strong> — <code>plan -out</code> lưu plan thành tệp, <code>apply tfplan</code> chạy tệp đó:</p>
<pre><code class="language-bash">mkdir -p ci-lab/state ci-lab/repo/infra ci-lab/repo/.github/workflows &amp;&amp; cd ci-lab/repo
git init -b main        <span class="tok-comment"># rồi tạo .gitignore, infra/main.tf, infra/dns.auto.tfvars như trên</span>
git add -A &amp;&amp; git commit -m "baseline"
cd infra
terraform init -input=false
terraform plan -input=false -detailed-exitcode -out=tfplan; echo "mã thoát: $?"
terraform apply -input=false tfplan</code></pre>
<p>Output thật ở máy soạn (Terraform 1.5.7, macOS arm64; đã lược bớt thành các dòng quan trọng). Hãy nhìn <strong>mã thoát</strong> — cả bài xoay quanh nó:</p>
<div class="out">$ terraform plan -out=tfplan -detailed-exitcode  (dòng tóm tắt)
Plan: 4 to add, 0 to change, 0 to destroy.
(exit code 2)

$ terraform apply tfplan  (dòng cuối)
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform plan -detailed-exitcode  (chạy lại, không đổi gì)

Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
(exit code 0)

$ terraform plan -var-file=khong-co.tfvars -detailed-exitcode  (lệnh sai)

Error: Failed to read variables file

(exit code 1)</div>
<table>
<thead><tr><th>Mã thoát của <code>plan -detailed-exitcode</code></th><th>Nghĩa</th><th>Workflow làm gì</th></tr></thead>
<tbody>
<tr><td><code>0</code></td><td>Không có thay đổi</td><td>Bỏ qua apply, không bắt ai duyệt vô ích</td></tr>
<tr><td><code>2</code></td><td>Có thay đổi</td><td>Mở cổng duyệt cho job apply</td></tr>
<tr><td><code>1</code></td><td>Lỗi (cấu hình hỏng, thiếu tệp biến…)</td><td>Làm job đỏ, báo lỗi ngay trong bình luận PR</td></tr>
</tbody></table>
<p>Không có cờ <code>-detailed-exitcode</code>, <code>plan</code> trả <code>0</code> cả khi có thay đổi — CI sẽ không phân biệt được "không có gì" với "sắp đục tường". Đó là lý do cờ này có mặt trong cả hai workflow.</p>

<h3>Plan thành tệp: bản dự toán được đóng dấu</h3>
<p>Mở một PR: nhánh <code>pr-12</code> hạ TTL (thời gian bản ghi DNS được nhớ lại, tính bằng giây) của <code>api</code> từ 300 xuống 60 và thêm bản ghi <code>docs</code>. Runner lập plan, rồi <code>terraform show</code> in plan thành chữ để dán vào bình luận. Thử ngay:</p>
<div class="out">$ git diff main..pr-12 -- infra/dns.auto.tfvars
-  api  = { type = "A", value = "203.0.113.10", ttl = 300 }
+  api  = { type = "A", value = "203.0.113.10", ttl = 60 }
+  docs = { type = "CNAME", value = "cuongthai.com", ttl = 300 }
(exit code 0)

$ terraform plan -detailed-exitcode -out=tfplan  (dòng tóm tắt)
Plan: 1 to add, 1 to change, 0 to destroy.
(exit code 2)

$ terraform show -no-color tfplan  (chính là nội dung bình luận)

Terraform used the selected providers to generate the following execution
plan. Resource actions are indicated with the following symbols:
  + create
  ~ update in-place

Terraform will perform the following actions:

  # terraform_data.dns["api"] will be updated in-place
  ~ resource "terraform_data" "dns" {
        id     = "ac488654-860e-9230-a52a-c37b4bec09d4"
      ~ input  = {
            name  = "api"
          ~ ttl   = 300 -&gt; 60
            # (2 unchanged attributes hidden)
        }
      ~ output = {
          - name  = "api"
          - ttl   = 300
          - type  = "A"
          - value = "203.0.113.10"
        } -&gt; (known after apply)
    }

  # terraform_data.dns["docs"] will be created
  + resource "terraform_data" "dns" {
      + id     = (known after apply)
      + input  = {
          + name  = "docs"
          + ttl   = 300
          + type  = "CNAME"
          + value = "cuongthai.com"
        }
      + output = (known after apply)
    }

Plan: 1 to add, 1 to change, 0 to destroy.
(exit code 0)</div>
<p>Hai điều đáng để ý. Một: đây là <strong>chữ thuần</strong> (<code>-no-color</code>), vì bình luận PR không hiểu mã màu của terminal. Hai: người duyệt đọc dòng <code>~ ttl = 300 -&gt; 60</code> và biết ngay "chỉ đổi TTL, không đụng tới bản ghi nào khác". Nếu PR vô tình đổi <code>vps_image</code>, dòng <code>-/+</code> (xoá rồi tạo lại) sẽ nằm ở đó — và nó chính là thứ người duyệt tồn tại để bắt.</p>

<h3>Workflow 1: plan trên PR và bình luận kết quả</h3>
<p>Đây là tệp <code>.github/workflows/plan.yml</code> đầy đủ. Mỗi phần có lý do; đọc kỹ chỗ sau tệp.</p>
<pre><code class="language-yaml">name: terraform-plan
on:
  pull_request:
    paths:
      - "infra/**"
permissions:
  contents: read
  pull-requests: write
concurrency:
  group: tf-plan-&#36;{{ github.event.pull_request.number }}
  cancel-in-progress: true
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - run: terraform fmt -check -recursive
      - run: terraform validate
      - id: plan
        run: |
          set +e
          terraform plan -input=false -no-color -lock=false -detailed-exitcode -out=tfplan &gt; raw.txt 2&gt;&amp;1
          code=$?
          set -e
          echo "exitcode=$code" &gt;&gt; "$GITHUB_OUTPUT"
          if [ "$code" -eq 1 ]; then cp raw.txt plan.txt; else terraform show -no-color tfplan &gt; plan.txt; fi
      - uses: actions/github-script@v7
        env:
          PLAN_EXIT: &#36;{{ steps.plan.outputs.exitcode }}
        with:
          script: |
            const fs = require('fs');
            const marker = '&lt;!-- terraform-plan-comment --&gt;';
            const label = { '0': 'Không có thay đổi', '2': 'Có thay đổi', '1': 'Plan LỖI' }[process.env.PLAN_EXIT];
            const runUrl = &#96;&#36;{context.serverUrl}/&#36;{context.repo.owner}/&#36;{context.repo.repo}/actions/runs/&#36;{context.runId}&#96;;
            let plan = fs.readFileSync('infra/plan.txt', 'utf8');
            const max = 60000;
            if (plan.length &gt; max) {
              plan = plan.slice(0, max) + &#96;&#92;n&#92;n... (đã cắt bớt, xem đủ ở &#36;{runUrl})&#96;;
            }
            const body = [marker, &#96;### Terraform plan: &#36;{label}&#96;, '', '&#96;&#96;&#96;', plan, '&#96;&#96;&#96;', '', &#96;commit &#36;{context.sha.slice(0, 7)} · [lượt chạy](&#36;{runUrl})&#96;].join('&#92;n');
            const comments = await github.paginate(github.rest.issues.listComments, { ...context.repo, issue_number: context.issue.number });
            const old = comments.find((c) =&gt; c.body.startsWith(marker));
            if (old) {
              await github.rest.issues.updateComment({ ...context.repo, comment_id: old.id, body });
            } else {
              await github.rest.issues.createComment({ ...context.repo, issue_number: context.issue.number, body });
            }
      - if: steps.plan.outputs.exitcode == '1'
        run: exit 1</code></pre>
<ul>
<li><strong><code>on: pull_request</code> + <code>paths: infra/**</code></strong>: chỉ chạy khi PR đụng vào thư mục hạ tầng.</li>
<li><strong><code>permissions</code></strong> (quyền của token tự cấp cho workflow): <code>contents: read</code> đọc mã; <code>pull-requests: write</code> để đăng bình luận. Không quyền nào khác — nếu ai chèn một bước độc hại vào workflow này, nó cũng chỉ làm được ngần ấy.</li>
<li><strong><code>concurrency</code> theo số PR, <code>cancel-in-progress: true</code></strong>: bạn đẩy hai commit liền nhau thì lượt plan cũ bị huỷ — plan là việc chỉ-đọc nên huỷ giữa chừng không hại gì và đỡ tốn thời gian runner. <em>Chỉ với plan mới huỷ được; apply thì không (xem bên dưới).</em></li>
<li><strong><code>terraform_wrapper: false</code></strong> (tuỳ chọn của action <code>hashicorp/setup-terraform</code>): tắt lớp bọc mặc định để <code>terraform</code> trong các bước <code>run</code> in nguyên văn, mã thoát nguyên vẹn.</li>
<li><strong><code>-lock=false</code> ở lệnh <code>plan</code> trên PR</strong>: <code>plan</code> mặc định cũng giữ khoá state trong lúc chạy. Với backend từ xa, nếu mỗi PR (và mỗi lần đẩy commit) giữ khoá thì một PR lề mề có thể <em>chặn lượt apply của người khác</em>. Nên plan trên PR chạy chỉ-đọc, không lấy khoá; đổi lại, kết quả có thể hơi cũ nếu lúc đó có ai đang apply — chấp nhận được vì đây chỉ là bản xem trước, bản được duyệt là plan sau merge. Plan và apply <em>sau merge</em> (workflow 2) thì <strong>giữ khoá</strong> và dùng <code>-lock-timeout</code>.</li>
<li><strong><code>set +e</code> trước <code>plan</code></strong>: mặc định bước <code>run</code> dừng ngay khi lệnh trả mã khác 0, mà mã <code>2</code> của chúng ta <em>không phải lỗi</em>. Ta tự bắt mã, ghi vào <code>exitcode</code> rồi để các bước sau quyết định.</li>
<li><strong>Bước cuối <code>if: … == '1'</code></strong>: chỉ khi plan <em>thật sự lỗi</em> job mới đỏ — nhưng bình luận đã đăng xong từ bước trước, nên người mở PR đọc được lỗi ngay trong PR.</li>
</ul>
<p><strong>Đọc đoạn <code>github-script</code> như đoạn Octokit.</strong> Đoạn <code>script: |</code> là JavaScript Node.js bình thường, chạy như thân của một hàm <code>async</code> (nên dùng được <code>await</code>). Hai biến <code>github</code> và <code>context</code> do action cấp sẵn, bạn <strong>không cần cài hay <code>import</code></strong> gì:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>github</code> (client Octokit)</span><span class="v">Thư viện gọi API GitHub của Node, đã đăng nhập bằng token của workflow. <code>github.rest.issues.listComments</code> = "liệt kê bình luận của PR" (PR là một loại issue), <code>createComment</code>/<code>updateComment</code> = tạo/sửa bình luận.</span></div>
<div class="kv"><span class="k"><code>github.paginate(...)</code></span><span class="v">API trả kết quả theo trang (mặc định 30 mục); hàm này tự gọi hết các trang rồi trả một mảng — không có nó, PR nhiều bình luận sẽ làm script không tìm thấy bình luận cũ.</span></div>
<div class="kv"><span class="k"><code>context</code> (bối cảnh lượt chạy)</span><span class="v">Thông tin sự kiện: <code>context.repo</code> (chủ + tên kho), <code>context.issue.number</code> (số PR), <code>context.sha</code> (commit), <code>context.runId</code> (mã lượt chạy). <code>{ ...context.repo, issue_number: … }</code> là cú pháp trải để thêm tham số cho cùng một đối tượng.</span></div>
<div class="kv"><span class="k"><code>&#36;{…}</code> trong dấu backtick</span><span class="v">Template string của JavaScript, chạy <em>bên trong</em> script. Đừng nhầm với <code>&#36;{{ … }}</code> (hai ngoặc) ở phần YAML: cái đó GitHub thay giá trị <em>trước khi</em> script bắt đầu chạy.</span></div>
</div>
<p><strong>Plan trên PR chạy mã do tác giả PR viết — với quyền đọc.</strong> Với PR cùng kho (không phải fork), runner lấy <em>chính tệp workflow và mã <code>.tf</code> trong nhánh của PR</em>, nên người mở PR sửa được cả hai. Một khối <code>data "external"</code> trong <code>.tf</code> chạy lệnh bất kỳ ngay lúc <code>plan</code>, chưa cần ai duyệt. Vì vậy với backend từ xa, plan cần quyền đọc state và đọc provider, và quyền đó <em>đang nằm trong tay người viết PR</em>: hãy dùng một danh tính <strong>chỉ-đọc riêng cho plan</strong>, khác hẳn danh tính apply (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a>), và coi "plan chạy xong" là chưa đủ tin. Điều kiện để tin một bản plan: nhánh <code>main</code> được bảo vệ (bắt buộc review trước khi merge) và người duyệt đọc cả <em>mã</em> chứ không chỉ bản plan.</p>
<p>Sau khi chạy <code>actionlint</code> (bộ soát workflow) và đọc lại bằng js-yaml (thư viện đọc YAML của Node), hai tệp workflow đều sạch (output thật):</p>
<div class="out">$ terraform fmt -check -recursive

(exit code 0)

$ terraform validate
Success! The configuration is valid.
(exit code 0)

$ actionlint .github/workflows/plan.yml .github/workflows/apply.yml

(exit code 0)

$ js-yaml: khoá cấp cao
plan.yml: name, on, permissions, concurrency, defaults, jobs
apply.yml: name, on, permissions, concurrency, defaults, jobs
(exit code 0)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — PR từ fork không đăng được bình luận, và đừng "sửa" bằng pull_request_target.</strong> Với PR đến từ một bản fork (bản sao kho của người ngoài), sự kiện <code>pull_request</code> cho token chỉ-đọc và không đưa bí mật vào; bước đăng bình luận sẽ lỗi quyền. Có sự kiện <code>pull_request_target</code> chạy với quyền của kho gốc, nhưng nếu nó checkout rồi chạy mã của PR thì kẻ gửi PR được chạy mã với bí mật của bạn — một kiểu tấn công đã có tên trong tài liệu bảo mật của GitHub (xem link cuối bài). Với kho của đội mình, cứ để <code>pull_request</code>; với kho mở cho người ngoài, đừng cho workflow IaC chạy trên PR fork.</p></div>

<h3>Bình luận "dính" một chỗ: chạy thử script mà không cần GitHub</h3>
<p>Bước <code>actions/github-script</code> trong <code>plan.yml</code> là một đoạn JavaScript. Mỗi lần push, ta không muốn thêm bình luận mới (PR sẽ ngập). Cách quen thuộc: gài một <strong>dấu hiệu</strong> ở dòng đầu (<code>&lt;!-- terraform-plan-comment --&gt;</code>); lần sau tìm bình luận bắt đầu bằng dấu hiệu đó rồi <em>cập nhật</em> nó, không có mới thì mới tạo.</p>
<p>Đoạn script ấy test được ở máy bạn: <code>chay-comment.mjs</code> lấy <strong>chính đoạn script</strong> trong <code>plan.yml</code>, chạy nó với đối tượng <code>github</code> <em>giả</em> (một mảng bình luận trong bộ nhớ) và in ra việc nó định làm. Mã của harness (cần <code>npm i js-yaml@4</code> cạnh tệp):</p>
<pre><code class="language-javascript">// Dùng: node chay-comment.mjs &lt;thư-mục-runner&gt; [--khong-cat]   (cần: npm i js-yaml@4)
// Lấy CHÍNH đoạn script của bước actions/github-script trong plan.yml, chạy với API GitHub GIẢ.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import yaml from 'js-yaml';

const dir = process.argv[2];
const wf = yaml.load(fs.readFileSync(new URL('.github/workflows/plan.yml', import.meta.url), 'utf8'));
let script = wf.jobs.plan.steps.find((s) =&gt; s.uses?.startsWith('actions/github-script')).with.script;
if (process.argv.includes('--khong-cat')) script = script.replace('const max = 60000;', 'const max = Infinity;');

const kho = []; // các bình luận giả đang có trên PR
const guard = (body) =&gt; {
  if (body.length &gt; 65536) throw new Error(&#96;[API giả] từ chối: body &#36;{body.length} ký tự, tối đa 65536&#96;);
};
const github = {
  rest: {
    issues: {
      listComments: async () =&gt; ({ data: kho }),
      createComment: async (p) =&gt; {
        guard(p.body);
        kho.push({ id: kho.length + 1, body: p.body });
        console.log(&#96;[API giả] createComment: &#36;{p.body.length} ký tự&#96;);
      },
      updateComment: async (p) =&gt; {
        guard(p.body);
        kho.find((c) =&gt; c.id === p.comment_id).body = p.body;
        console.log(&#96;[API giả] updateComment #&#36;{p.comment_id}: &#36;{p.body.length} ký tự&#96;);
      },
    },
  },
  paginate: async (fn, p) =&gt; (await fn(p)).data,
};
const AsyncFunction = Object.getPrototypeOf(async () =&gt; {}).constructor;
process.chdir(dir);
for (const sha of ['a1b2c3d4e5f6', 'b2c3d4e5f6a1']) {
  const context = { serverUrl: 'https://github.com', repo: { owner: 'ban', repo: 'labflow-infra' }, runId: 1001, sha, issue: { number: 12 } };
  const fakeProcess = { env: { PLAN_EXIT: '2' } };
  try {
    await new AsyncFunction('github', 'context', 'core', 'require', 'process', script)(github, context, {}, createRequire(import.meta.url), fakeProcess);
  } catch (e) {
    console.log(e.message);
    break;
  }
}
console.log(&#96;số bình luận trên PR: &#36;{kho.length}&#96;);
if (kho[0]) console.log('--- dòng đầu và cuối của bình luận ---&#92;n' + kho[0].body.split('&#92;n').slice(0, 4).join('&#92;n') + '&#92;n…&#92;n' + kho[0].body.split('&#92;n').slice(-3).join('&#92;n'));</code></pre>
<div class="callout warn"><p><strong>Đây là mô phỏng một phần.</strong> Đoạn script là thật (đọc từ <code>plan.yml</code>); phần "GitHub" là giả, chỉ giữ hai hành vi: lưu bình luận trong bộ nhớ, và từ chối nếu thân bình luận dài quá 65.536 ký tự (giới hạn độ dài bình luận của GitHub — kiểm lại trong tài liệu API khi bạn gặp). Nó <strong>không</strong> kiểm quyền token, không kiểm lỗi mạng, không kiểm kiểu markdown hiển thị. Lần chạy 1 tạo bình luận, lần 2 (commit mới) cập nhật đúng bình luận đó:</p></div>
<div class="out">$ node chay-comment.mjs &lt;runner&gt;
[API giả] createComment: 1179 ký tự
[API giả] updateComment #1: 1179 ký tự
số bình luận trên PR: 1
--- dòng đầu và cuối của bình luận ---
&lt;!-- terraform-plan-comment --&gt;
### Terraform plan: Có thay đổi

&#96;&#96;&#96;
…
&#96;&#96;&#96;

commit b2c3d4e · [lượt chạy](https://github.com/ban/labflow-infra/actions/runs/1001)</div>
<h3>Khi plan dài hơn một bình luận chứa được</h3>
<p>Một PR đổi hàng trăm bản ghi sẽ sinh plan dài hàng chục nghìn dòng. Thử thật: cùng cấu hình, thêm 420 bản ghi <code>r000…r419</code> (số này chỉ để thí nghiệm). Lần đầu chạy bản script <strong>không cắt</strong> (đổi <code>const max = 60000;</code> thành vô hạn bằng cờ <code>--khong-cat</code>), lần hai chạy script thật:</p>
<div class="out">plan.txt: 129987 ký tự (một bình luận GitHub chứa tối đa 65536)

$ node chay-comment.mjs &lt;runner&gt; --khong-cat
[API giả] từ chối: body 130146 ký tự, tối đa 65536
số bình luận trên PR: 0

$ node chay-comment.mjs &lt;runner&gt;
[API giả] createComment: 60242 ký tự
[API giả] updateComment #1: 60242 ký tự
số bình luận trên PR: 1
--- dòng đầu và cuối của bình luận ---
&lt;!-- terraform-plan-comment --&gt;
### Terraform plan: Có thay đổi

&#96;&#96;&#96;
…
&#96;&#96;&#96;

commit b2c3d4e · [lượt chạy](https://github.com/ban/labflow-infra/actions/runs/1001)</div>
<p>Đo trên máy soạn, một lần chạy: plan chữ dài khoảng 130 nghìn ký tự — gấp đôi giới hạn. Bản không cắt bị từ chối ⇒ <strong>bước bình luận lỗi, job đỏ, người duyệt không thấy gì</strong>. Bản thật cắt ở 60.000 ký tự và ghi "xem đủ ở" kèm đường dẫn tới lượt chạy. Quy tắc rút ra: <em>bình luận là bản xem nhanh, bản đầy đủ phải còn ở trang kết quả</em> (job summary — trang tóm tắt của lượt chạy, workflow 2 ghi vào đó).</p>

<h3>Environment production: chiếc cổng có người đứng</h3>
<p>Bạn đã học cơ chế ở bài 9.4; đây là cấu hình áp cho Terraform. Trên GitHub: <strong>Settings → Environments → New environment</strong>, đặt tên đúng <code>production</code> (tên phải khớp với <code>environment: name:</code> trong workflow), rồi:</p>
<ol>
<li><strong>Required reviewers</strong> (người duyệt bắt buộc): chọn một hoặc vài người/đội. Job apply sẽ đứng chờ cho đến khi một người trong danh sách bấm <strong>Review deployments</strong>.</li>
<li><strong>Prevent self-review</strong> (không cho tự duyệt): người gây ra lượt chạy không tự duyệt được. Nếu bạn làm một mình thì <em>phải tắt</em> mục này, và khi đó cú bấm chỉ còn là một khoảnh khắc dừng lại để đọc plan — không phải cặp mắt thứ hai. Cứ nói thật với bản thân điều đó.</li>
<li><strong>Deployment branches and tags</strong>: chỉ cho <code>main</code>. Nhánh khác dù khai <code>environment: production</code> cũng bị chặn.</li>
<li>Mục <strong>Allow administrators to bypass</strong> (cho quản trị viên vượt luật): với kho cá nhân, bạn chính là quản trị viên — bài 9.4 giải thích vì sao đây là lỗ hổng của "cần người duyệt" và cách tắt.</li>
</ol>
<p><strong>Nếu bạn từ chối ở cổng thì làm gì?</strong> Cổng nằm <em>sau</em> merge, nên lúc bạn đọc plan thấy sai, mã xấu đã nằm trên <code>main</code> rồi. Bấm <strong>Reject</strong> chỉ dừng lượt apply này; hạ tầng thật giữ nguyên, nhưng <code>main</code> thì đã "đi trước" hạ tầng. Hệ quả: plan của <em>mọi</em> PR và lượt chạy sau đều lại chứa thay đổi xấu đó, và lượt nào sau đó được duyệt sẽ mang nó đi theo. Cách xử lý: (1) từ chối lượt hiện tại; (2) mở ngay một PR <strong>revert</strong> (hoặc PR sửa tiếp) — merge xong, lượt mới plan lại từ <code>main</code>; nếu revert đưa <code>main</code> về đúng như hạ tầng thì plan ra mã thoát <code>0</code> và không ai phải duyệt gì; (3) chỉ khi plan xấu là do thời điểm (state vừa đổi, không phải lỗi mã) mới <em>re-run</em> lượt đó để lập plan mới. Không để <code>main</code> lệch hạ tầng qua đêm. Vì thế người duyệt ở PR (trước merge) mới là chốt chính; cổng sau merge là lưới bảo hộ cuối.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Thấy plan sai ở cổng</span><span class="lz-t">Reject</span><span class="lz-d">Hạ tầng không bị đụng; <code>main</code> đang lệch hạ tầng.</span></div>
<div class="lz-step"><span class="lz-k">Sửa mã</span><span class="lz-t">PR revert / sửa</span><span class="lz-d">Đưa <code>main</code> về đúng mong muốn, qua đúng quy trình PR có plan.</span></div>
<div class="lz-step"><span class="lz-k">Merge</span><span class="lz-t">lượt mới, plan mới</span><span class="lz-d">Nếu <code>main</code> khớp hạ tầng: mã thoát <code>0</code>, bỏ qua apply. Nếu còn khác: duyệt bản plan mới.</span></div>
</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có kho GitHub, không có runner của GitHub) — trên máy bạn, cần thấy:</strong> sau khi bạn push workflow 2 lên một kho có environment <code>production</code>, job <code>plan</code> chạy xong rồi job <code>apply</code> hiện trạng thái <strong>Waiting</strong> kèm nút <strong>Review deployments</strong>; trước khi bấm, tab Actions chưa có dòng Apply nào chạy. <strong>Đạt khi:</strong> bạn mở được bản plan ở trang tóm tắt của lượt chạy trước khi quyết định duyệt hay từ chối. (Phần này chỉ kiểm <em>cổng</em>; với <code>backend "local"</code> của lab, plan luôn là "4 to add" vì runner không có state — xem hộp "chỉ chạy trên máy bạn" ở phần Dựng lab.) Lưu ý gói GitHub: bài 9.4, mục "Gói của bạn cho phép gì", nói rõ kho <em>riêng tư</em> ở gói Free không có người duyệt bắt buộc — nếu đó là kho của bạn, cổng không có tác dụng. Đừng trả tiền nâng lên Pro hay Team chỉ vì cổng này: tài liệu GitHub ghi với cả Free, Pro và Team, người duyệt bắt buộc chỉ có ở kho công khai (kho riêng tư cần Enterprise). Dùng kho công khai để thử.</p></div>

<h3>Workflow 2: apply sau merge, hai job, một cổng</h3>
<p>Quy trình sau merge chia thành hai job vì hai việc cần <strong>hai quyền khác nhau</strong>: lập plan (đọc) và apply (ghi). Job <code>apply</code> nêu tên environment nên chỉ nó mới nhận được bí mật ghi (ở bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a> bạn sẽ gắn token Cloudflare phạm vi hẹp hoặc OIDC vào đúng chỗ này). Tệp <code>.github/workflows/apply.yml</code>:</p>
<pre><code class="language-yaml">name: terraform-apply
on:
  push:
    branches:
      - main
    paths:
      - "infra/**"
permissions:
  contents: read
concurrency:
  group: tf-apply-prod
  cancel-in-progress: false
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    runs-on: ubuntu-24.04
    outputs:
      exitcode: &#36;{{ steps.plan.outputs.exitcode }}
      sha256: &#36;{{ steps.plan.outputs.sha256 }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - id: plan
        run: |
          set +e
          terraform plan -input=false -no-color -lock-timeout=2m -detailed-exitcode -out=tfplan
          code=$?
          set -e
          echo "exitcode=$code" &gt;&gt; "$GITHUB_OUTPUT"
          if [ "$code" -eq 1 ]; then exit 1; fi
          echo "sha256=$(sha256sum tfplan | cut -d' ' -f1)" &gt;&gt; "$GITHUB_OUTPUT"
      - run: |
          { echo '### Terraform plan chờ duyệt'; echo '&#96;&#96;&#96;'; terraform show -no-color tfplan; echo '&#96;&#96;&#96;'; } &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - uses: actions/upload-artifact@v4
        with:
          name: tfplan
          path: infra/tfplan
          retention-days: 1
  apply:
    needs: plan
    if: needs.plan.outputs.exitcode == '2'
    runs-on: ubuntu-24.04
    environment:
      name: production
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - uses: actions/download-artifact@v4
        with:
          name: tfplan
          path: infra
      - env:
          EXPECTED: &#36;{{ needs.plan.outputs.sha256 }}
        run: echo "$EXPECTED  tfplan" | sha256sum --check
      - run: terraform apply -input=false -lock-timeout=5m tfplan</code></pre>
<p>Đọc theo thứ tự các thứ nhìn có vẻ thừa mà thật ra có lý do:</p>
<ul>
<li><strong>Vì sao plan LẠI sau merge, không dùng lại plan của PR?</strong> Plan của PR được lập lúc bạn mở PR. Từ lúc đó đến lúc merge có thể có PR khác merge và apply trước, hoặc ai đó đổi hạ tầng. Plan cũ hết đúng. Thí nghiệm bên dưới cho thấy Terraform từ chối nó.</li>
<li><strong><code>if: needs.plan.outputs.exitcode == '2'</code></strong>: không có thay đổi thì job apply bị bỏ qua, và vì nó bị bỏ qua nên <em>không ai bị gọi đi duyệt</em>.</li>
<li><strong>Ghi plan vào <code>$GITHUB_STEP_SUMMARY</code></strong>: người duyệt bấm vào lượt chạy sẽ thấy nguyên bản plan — duyệt mà không nhìn plan thì cổng chỉ còn là nghi thức.</li>
<li><strong>Tải tệp plan lên rồi tải về (artifact — tệp kết quả lưu lại sau lượt chạy)</strong>: hai job chạy trên hai máy khác nhau, nên tệp phải đi qua artifact. <code>retention-days: 1</code> để nó không nằm lại lâu (lý do ở phần "Góc kẻ xấu").</li>
<li><strong>Kiểm băm</strong>: job plan ghi mã băm SHA-256 của tệp (một "dấu vân tay" của nội dung); job apply tính lại và so. Truyền băm qua <code>env:</code> thay vì dán thẳng biểu thức vào lệnh để không biến thành cửa tiêm lệnh.</li>
<li><strong><code>terraform init</code> chạy lại ở job apply</strong>: thư mục plugin <code>.terraform/</code> không đi theo artifact; job mới tự tải lại plugin, cùng phiên bản vì cùng commit.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Job plan</span><span class="lz-t">lập + lưu</span><span class="lz-d"><code>plan -out=tfplan</code>, ghi băm, ghi plan vào trang tóm tắt, tải <code>tfplan</code> lên artifact. Quyền: chỉ đọc.</span></div>
<div class="lz-step"><span class="lz-k">Cổng</span><span class="lz-t">environment: production</span><span class="lz-d">Người duyệt đọc bản plan ở trang tóm tắt rồi bấm duyệt (hoặc từ chối).</span></div>
<div class="lz-step"><span class="lz-k">Job apply</span><span class="lz-t">kiểm + chạy</span><span class="lz-d">Tải <code>tfplan</code>, so băm, <code>apply tfplan</code>. Quyền ghi chỉ tồn tại ở đây.</span></div>
</div>

<h3>"Apply đúng plan đã duyệt": ba sự thật bạn phải thấy bằng mắt</h3>
<p><strong>Sự thật 1 — plan cũ bị từ chối.</strong> PR #12 lập plan lúc state còn nguyên. Trước khi nó merge, PR #13 (đổi image của VPS) merge và apply xong. Rồi ai đó cố <code>apply</code> tệp plan cũ của PR #12 — Terraform không chạy. Sau khi #12 merge, plan mới trên <code>main</code> chỉ còn phần của #12 (VPS đã đổi từ #13, không bị đổi lần nữa):</p>
<div class="out">$ PR #13 vừa merge. Job apply: terraform plan -out=tfplan
Plan: 1 to add, 0 to change, 1 to destroy.
(exit code 2)

$ terraform apply tfplan  (dòng cuối)
Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
(exit code 0)

$ Quay lại PR #12 — tệp plan lưu từ trước đó: terraform apply tfplan

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
(exit code 1)

$ PR #12 merge. Plan mới trên main (chỉ còn phần của PR #12)
  # terraform_data.dns["api"] will be updated in-place
  # terraform_data.dns["docs"] will be created
Plan: 1 to add, 1 to change, 0 to destroy.
(exit code 2)

$ terraform apply tfplan  (dòng cuối)
Apply complete! Resources: 1 added, 1 changed, 0 destroyed.
(exit code 0)</div>
<p>Nghĩa là <strong>tệp plan gắn với state tại lúc lập</strong>. Đổi state giữa chừng ⇒ tệp ôi ⇒ <code>Saved plan is stale</code>. Đây là bảo hiểm tốt nhất của "apply đúng thứ đã duyệt": nếu thế giới đã khác lúc người ta đọc plan, việc áp dụng thất bại thay vì chạy một thứ không ai đọc.</p>
<p><strong>Sự thật 2 — <code>apply tfplan</code> chạy đúng plan, không chạy mã mới sửa.</strong> Lập plan thêm bản ghi <code>status</code>, <em>sau đó</em> sửa thêm <code>blog</code> vào tệp biến, rồi apply tệp plan. Chỉ <code>status</code> được tạo; <code>blog</code> vẫn chờ plan sau. Tệp plan là gói nén chứa cả một bản sao mã <code>.tf</code> và bản chụp state (thấy được bằng <code>unzip -l</code>):</p>
<div class="out">$ terraform plan -out=tfplan  (thêm bản ghi status)
Plan: 1 to add, 0 to change, 0 to destroy.
(exit code 0)

$ SAU khi plan, sửa thêm bản ghi blog vào dns.auto.tfvars. terraform apply tfplan
terraform_data.dns["status"]: Creation complete after 0s [id=210f55e6-bd78-2080-e4fb-d62576aca008]
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
(exit code 0)

$ terraform plan -detailed-exitcode  (blog vẫn chưa được tạo)
  # terraform_data.dns["blog"] will be created
Plan: 1 to add, 0 to change, 0 to destroy.
(exit code 2)

$ unzip -l tfplan  (tệp plan là gói nén: có cả bản sao mã .tf)
Archive:  tfplan
     2873  12-09-2026 14:17   tfplan
     5707  12-09-2026 14:17   tfstate
     5670  12-09-2026 14:17   tfstate-prev
      845  12-09-2026 14:17   tfconfig/m-/main.tf
       41  12-09-2026 14:17   tfconfig/modules.json
      107  12-09-2026 14:17   .terraform.lock.hcl
(exit code 0)</div>
<p>Điều này làm hai việc cùng lúc: nó <strong>bảo vệ</strong> (không ai lén nhét thêm thay đổi giữa lúc duyệt và lúc chạy) và nó <strong>nhắc</strong> rằng thứ được duyệt là <em>tệp</em>, không phải <em>nhánh git</em>. Ngược lại, gọi <code>terraform apply</code> không kèm tệp trong CI nghĩa là Terraform lập một bản plan mới ngay lúc đó rồi chạy luôn — tức là chạy một bản plan <em>chưa ai đọc</em>.</p>
<p><strong>Sự thật 3 — băm bắt được tệp bị sửa dọc đường.</strong> Terraform tự từ chối tệp hỏng, nhưng một kẻ tinh vi có thể dựng lại tệp hợp lệ. Mã băm so sánh toàn bộ nội dung. Thử thật: băm tệp, tải về nguyên vẹn (khớp), sửa đúng 1 bit (lệch) và cho Terraform đọc tệp đó:</p>
<div class="out">băm ghi ở job plan:        c0cb3b6c9601d729dcb65833fb560ca8b9289c0536fb93c61deaeb9d23a17e53
băm tệp tải về (nguyên):   c0cb3b6c9601d729dcb65833fb560ca8b9289c0536fb93c61deaeb9d23a17e53  KHỚP
băm tệp bị sửa 1 bit:      f03331ccb54ca194e2d1cee8fe612ae6c5312c98e8f4a25989d9ffe86c0f00c0  LỆCH

$ terraform apply tfplan  (với tệp bị sửa 1 bit)

Error: Failed to read plan from plan file

Cannot read the plan from the given plan file: failed to read previous run
state from plan file: Failed to read state file: The state file could not be
read: zip: not a valid zip file.
(exit code 1)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — job apply tự <code>terraform plan</code> lại rồi apply luôn.</strong> Nhiều workflow viết <code>terraform apply -auto-approve</code> ở job apply (không có tệp). Terraform khi đó <em>lập plan mới ngay lúc đó rồi chạy</em>. Người duyệt đã đọc bản plan lúc 9 giờ; lúc 9 giờ 20 state hoặc mã đã khác; thứ chạy là một bản mà không ai từng thấy. Sửa: luôn <code>plan -out</code> ở job trước, <code>apply &lt;tệp&gt;</code> ở job sau, và để Terraform từ chối khi tệp ôi.</p></div>

<h3>Khoá concurrency: xếp hàng thì làm được, "chặn trùng" thì không</h3>
<p>Ba thứ hay bị nhầm với nhau vì cùng nói "đừng chạy đè". Chúng khác nhau ở <strong>ai giữ</strong> và <strong>giữ gì</strong>:</p>
<table>
<thead><tr><th></th><th>concurrency của GitHub</th><th>Khoá state của Terraform</th><th>Tệp plan ôi</th></tr></thead>
<tbody>
<tr><td>Ai giữ</td><td>GitHub, theo tên nhóm bạn đặt</td><td>Backend lưu state (R2/S3, local…)</td><td>Terraform, từ nội dung tệp</td></tr>
<tr><td>Chặn cái gì</td><td>Hai lượt workflow cùng nhóm chạy đồng thời</td><td>Hai lệnh cùng ghi state một lúc</td><td>Áp dụng một plan lập từ state đã cũ</td></tr>
<tr><td>Hỏng khi nào</td><td>Quên khai nhóm; ai chạy <code>terraform</code> ngoài CI</td><td>Lượt chạy chết giữa chừng, khoá kẹt</td><td>Không hỏng, chỉ từ chối</td></tr>
<tr><td>Bài học trong vụ nào</td><td>19–20/08/2026: chỉ xếp hàng, không chặn trùng</td><td>Bài 4.2: khoá kẹt</td><td>Bài này</td></tr>
</tbody></table>
<p>Nhóm concurrency của <code>apply.yml</code> là <code>tf-apply-prod</code> với <code>cancel-in-progress: false</code>. Chạy thử kịch bản "bốn lần merge cách nhau 10 phút, mỗi lượt kéo dài 25" bằng <code>ci-check.mjs</code>. Script đọc <strong>chính hai tệp workflow</strong> và áp quy tắc xếp hàng của GitHub — mỗi nhóm có tối đa một lượt đang chạy và một lượt chờ; lượt chờ cũ bị huỷ khi có lượt chờ mới; <code>cancel-in-progress: true</code> huỷ cả lượt đang chạy:</p>
<pre><code class="language-javascript">// Dùng: node ci-check.mjs   (đọc .github/workflows/*.yml cạnh tệp này; cần: npm i js-yaml@4)
import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = decodeURIComponent(new URL('.github/workflows/', import.meta.url).pathname);
const ctx = { 'github.event.pull_request.number': '12' };
const evalGroup = (g) =&gt; g.replace(/&#92;$&#92;{&#92;{&#92;s*([^}]+?)&#92;s*&#92;}&#92;}/g, (_, k) =&gt; ctx[k] ?? &#96;&lt;&#36;{k}&gt;&#96;);

// Quy tắc: mỗi nhóm có tối đa 1 lượt đang chạy + 1 lượt chờ. Lượt chờ cũ bị HUỶ khi có lượt chờ mới.
// cancel-in-progress: true thì lượt mới còn HUỶ luôn lượt đang chạy.
function simulate(cancel, arrivals, dur) {
  const log = [];
  let running = null;
  let pending = null;
  const tick = (now) =&gt; {
    while (running &amp;&amp; running.end &lt;= now) {
      const e = running.end;
      log.push(&#96;t=&#36;{String(e).padStart(3)}  #&#36;{running.id} xong&#96;);
      running = null;
      if (pending) {
        running = { id: pending, end: e + dur };
        log.push(&#96;t=&#36;{String(e).padStart(3)}  #&#36;{pending} lấy khỏi hàng đợi, bắt đầu chạy&#96;);
        pending = null;
      }
    }
  };
  for (const [at, id] of arrivals) {
    tick(at);
    const t = &#96;t=&#36;{String(at).padStart(3)}&#96;;
    if (!running) {
      running = { id, end: at + dur };
      log.push(&#96;&#36;{t}  push #&#36;{id} → chạy ngay&#96;);
    } else if (cancel) {
      log.push(&#96;&#36;{t}  push #&#36;{id} → HUỶ #&#36;{running.id} đang chạy, chạy #&#36;{id}&#96;);
      running = { id, end: at + dur };
    } else {
      log.push(&#96;&#36;{t}  push #&#36;{id} → xếp hàng&#96; + (pending ? &#96;; #&#36;{pending} đang chờ bị HUỶ&#96; : ''));
      pending = id;
    }
  }
  tick(Infinity);
  return log;
}

const scen = {
  'plan.yml': { arrivals: [[0, 'a1'], [2, 'b2']], dur: 3 },
  'apply.yml': { arrivals: [[0, 'A'], [10, 'B'], [20, 'C'], [30, 'D']], dur: 25 },
};
console.log('MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo tài liệu "Control the concurrency of workflows and jobs"');
console.log('Giả định: lượt đang chạy giữ nhóm tới khi xong; thời gian là đơn vị tuỳ ý của kịch bản.&#92;n');
for (const f of Object.keys(scen)) {
  const wf = yaml.load(fs.readFileSync(dir + f, 'utf8'));
  const c = wf.concurrency;
  console.log(&#96;== &#36;{f}&#96;);
  console.log(&#96;   kích hoạt: &#36;{Object.keys(wf.on).join(', ')}&#96;);
  console.log(&#96;   nhóm: &#36;{evalGroup(c.group)}   cancel-in-progress: &#36;{c['cancel-in-progress']}&#96;);
  for (const [name, job] of Object.entries(wf.jobs)) {
    const env = job.environment ? (job.environment.name ?? job.environment) : '—';
    console.log(&#96;   job &#36;{name}: environment=&#36;{env} needs=&#36;{job.needs ?? '—'}&#96;);
  }
  for (const l of simulate(c['cancel-in-progress'], scen[f].arrivals, scen[f].dur)) console.log('   ' + l);
  console.log();
}</code></pre>
<div class="callout warn"><p><strong>Mô phỏng ≠ GitHub thật.</strong> Quy tắc lấy từ phần "Concurrency" trong tài liệu Workflow syntax của GitHub Actions. Mô phỏng <em>bỏ qua</em> việc lượt đang chờ duyệt có tính là đang chạy hay không (tôi chưa kiểm chi tiết đó; hãy tự kiểm trên kho của bạn ở phần Thực hành — kết quả quyết định rủi ro "lượt chờ duyệt kẹt" ở dưới), thời gian chạy thật thay đổi, và hàng đợi nhiều nhóm. Dòng đầu của output ghi rõ điều đó.</p></div>
<div class="out">$ node ci-check.mjs
MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo tài liệu "Control the concurrency of workflows and jobs"
Giả định: lượt đang chạy giữ nhóm tới khi xong; thời gian là đơn vị tuỳ ý của kịch bản.

== plan.yml
   kích hoạt: pull_request
   nhóm: tf-plan-12   cancel-in-progress: true
   job plan: environment=— needs=—
   t=  0  push #a1 → chạy ngay
   t=  2  push #b2 → HUỶ #a1 đang chạy, chạy #b2
   t=  5  #b2 xong

== apply.yml
   kích hoạt: push
   nhóm: tf-apply-prod   cancel-in-progress: false
   job plan: environment=— needs=—
   job apply: environment=production needs=plan
   t=  0  push #A → chạy ngay
   t= 10  push #B → xếp hàng
   t= 20  push #C → xếp hàng; #B đang chờ bị HUỶ
   t= 25  #A xong
   t= 25  #C lấy khỏi hàng đợi, bắt đầu chạy
   t= 30  push #D → xếp hàng
   t= 50  #C xong
   t= 50  #D lấy khỏi hàng đợi, bắt đầu chạy
   t= 75  #D xong</div>
<p>Đọc kết quả của <code>apply.yml</code>: lượt <strong>#B bị huỷ</strong> không chạy lần nào. Đó chính là điều bạn thấy ở vụ phát hành tháng 8 — <em>xếp hàng, nhưng không phải mọi lượt đều chạy</em>. Với script tăng số phiên bản, một lượt bị bỏ qua nghĩa là một số phiên bản "không bao giờ được phát hành". Với Terraform thì khác: <strong>Terraform khai báo trạng thái đích</strong>. Lượt #C chạy từ commit sau #B trên cùng nhánh nên mã của #C <em>đã chứa</em> thay đổi của #B; plan của #C so mã đó với state hiện tại và làm tất cả phần còn thiếu. Bỏ một lượt trung gian không làm mất thay đổi nào. Đây là lý do <code>cancel-in-progress: false</code> với hàng đợi một-chờ là an toàn cho IaC — còn đảo lại (<code>true</code>) thì không, vì huỷ <em>giữa lúc apply</em> có thể giết Terraform trước khi nó ghi state và nhả khoá.</p>
<p>Giờ lớp 2 và 3, với hai runner cùng lập plan từ cùng state, rồi apply gần như đồng thời (runner X đổi image VPS, tốn ~3 giây; runner Y thêm một bản ghi, bắt đầu sau 1 giây):</p>
<div class="out">$ Runner X: plan -out=tfplan  (đổi image VPS)
Plan: 1 to add, 0 to change, 1 to destroy.
(exit code 0)

$ Runner Y: plan -out=tfplan  (thêm bản ghi status), cùng state
Plan: 1 to add, 0 to change, 0 to destroy.
(exit code 0)

$ Runner X: terraform apply tfplan  (chạy trước, giữ khoá ~3 giây)
terraform_data.vps: Destroying... [id=0178b6e2-36fb-c666-aaad-301330158ba8]
terraform_data.vps: Creating...
terraform_data.vps: Creation complete after 3s [id=1c5f7b8c-3f94-dad4-b601-0cdd22671ebc]
Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
(exit code 0)

$ Runner Y, 1 giây sau: terraform apply tfplan

Error: Error acquiring the state lock

Error message: resource temporarily unavailable
Lock Info:
  ID:        80855f6b-2af2-ff63-4907-ac9291bdf8be
  (đã lược dòng có tên máy/đường dẫn)
  Operation: OperationTypeApply
  (đã lược dòng có tên máy/đường dẫn)
  Version:   1.5.7
  Created:   2026-12-09 07:17:59.05625 +0000 UTC
  Info:      


Terraform acquires a state lock to protect the state from being written
by multiple users at the same time. Please resolve the issue above and try
again. For most commands, you can disable locking with the "-lock=false"
flag, but this is not recommended.
(exit code 1)

$ Runner Y thử lại SAU KHI X xong: terraform apply tfplan

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
(exit code 1)

$ Runner Y làm lại: lấy main mới (đã có thay đổi của X), thêm status, plan mới
Plan: 1 to add, 0 to change, 0 to destroy.
(exit code 0)

$ Runner Y: terraform apply tfplan  (dòng cuối)
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
(exit code 0)</div>
<p>Đọc chuỗi này như một câu chuyện: (1) Y bị khoá state chặn ngay — đó là biển "đang sửa, đừng vào"; (2) khi X xong, thử lại tệp plan của Y thì lại bị chặn vì tệp ôi; (3) Y phải lấy mã mới của <code>main</code> (đã có thay đổi của X), lập plan mới và chỉ khi đó mới apply được. Cờ <code>-lock-timeout</code> (có mặt trong workflow 2, nơi plan và apply sau merge phải giữ khoá) làm Y <em>chờ</em> khoá thay vì bỏ cuộc ngay. Thử thật với <code>-lock-timeout=10s</code> — chờ được, nhưng chờ xong vẫn đụng tệp ôi:</p>
<div class="out">$ Runner Y, 1 giây sau X: terraform apply -lock-timeout=10s tfplan
Acquiring state lock. This may take a few moments...

Error: Saved plan is stale

The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
(exit code 1)</div>
<p>Vậy với <code>apply tfplan</code>, chờ khoá không cứu được tệp ôi; <code>-lock-timeout</code> chỉ giúp các lệnh không gắn với một tệp plan cũ (như chính lệnh <code>plan</code>) chờ rồi chạy tiếp. Đó là lý do hai job plan và apply của workflow 2 nằm trong cùng một nhóm concurrency: nhờ vậy hai lượt <em>hiếm khi</em> cùng cầm tệp plan lập từ cùng một state — rủi ro <strong>giảm đáng kể</strong>, không về 0. Phần còn lại do lớp 2 và 3 gánh, và mô phỏng ở trên chưa phải GitHub thật.</p>
<p><strong>Rủi ro của chính nhóm concurrency: lượt chờ duyệt bị bỏ quên.</strong> Nếu một lượt đang chờ người duyệt vẫn <em>giữ</em> nhóm <code>tf-apply-prod</code> (chưa kiểm — xem Thực hành), thì một lượt quên bấm duyệt hay từ chối sẽ chặn mọi lượt sau: chúng chỉ xếp hàng, mỗi lần có lượt mới thì lượt chờ cũ bị huỷ, và không cái nào chạy. GitHub để một lượt chờ duyệt tới <strong>30 ngày</strong> (con số theo trí nhớ về tài liệu, kiểm lại) rồi mới tự huỷ. Cách phòng: ai là người duyệt phải nhận thông báo, đặt thói quen "duyệt hoặc từ chối trong ngày" — lượt không còn cần thì <strong>Cancel workflow run</strong> để nhả nhóm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>cancel-in-progress: true</code> cho workflow apply "cho nhanh".</strong> Huỷ một lượt plan thì vô hại; huỷ một lượt <em>đang apply</em> có thể dừng Terraform giữa chừng: một nửa tài nguyên đã tạo, state có thể chưa ghi kịp hoặc khoá còn treo (xem bài 4.2 về khoá kẹt). Quy tắc: <strong>plan được huỷ, apply thì không</strong> — nên hai workflow có hai cấu hình ngược nhau, và cả hai đều đúng.</p></div>

<h3>Chạy thử từng bước (làm lại được trên máy bạn)</h3>
<p>Phần thật chạy hoàn toàn ở máy bạn bằng Terraform (bản ≥ 1.5), git và Node 22+; không cần tài khoản nào. Phần workflow chỉ chạy được trên GitHub. Các lệnh dưới đây dựng lại đúng các output ở trên.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) Đã dựng ci-lab/ và commit baseline ở phần "Dựng lab". Lập plan cho PR #12:</span>
cd ci-lab/repo &amp;&amp; git switch -c pr-12
<span class="tok-comment"># sửa infra/dns.auto.tfvars: ttl của api 300 → 60 và thêm dòng docs = { … }</span>
git commit -am "PR 12" &amp;&amp; cd infra
terraform init -input=false
terraform plan -input=false -detailed-exitcode -out=tfplan; echo "mã thoát: $?"   <span class="tok-comment"># kỳ vọng 2</span>
terraform show -no-color tfplan                                                   <span class="tok-comment"># nội dung sẽ vào bình luận</span>

<span class="tok-comment"># 2) Tệp plan "ôi": tfplan của PR #12 vẫn nằm trong repo/infra. Giả lập runner khác đổi state:</span>
cd ../.. &amp;&amp; git clone -q -b main repo runner2 &amp;&amp; cd runner2/infra
<span class="tok-comment"># sửa vps_image trong dns.auto.tfvars của runner2, rồi:</span>
terraform init -input=false &amp;&amp; terraform plan -input=false -out=tfplan &amp;&amp; terraform apply -input=false tfplan
cd ../../repo/infra
terraform apply -input=false tfplan          <span class="tok-comment"># tfplan cũ của PR #12 → "Saved plan is stale"</span>

<span class="tok-comment"># 3) Khoá: dùng hai terminal ở hai runner (repo và runner2), mỗi nơi sửa một thứ khác nhau,</span>
<span class="tok-comment">#    cùng chạy plan -out=tfplan, rồi terminal A apply tfplan, 1 giây sau terminal B apply tfplan</span>
terraform apply -input=false tfplan          <span class="tok-comment"># terminal B → "Error acquiring the state lock"</span>

<span class="tok-comment"># 4) Mô phỏng concurrency và chạy script bình luận (cần: npm i js-yaml@4 cạnh các tệp .mjs)</span>
terraform show -no-color tfplan &gt; plan.txt &amp;&amp; cd ..   <span class="tok-comment"># về repo/: đặt ci-check.mjs và chay-comment.mjs ở đây, cạnh .github/</span>
node ci-check.mjs
node chay-comment.mjs "$PWD"              <span class="tok-comment"># thư mục có infra/plan.txt vừa tạo</span></code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner GitHub) — trên máy bạn, cần thấy:</strong> <em>trước hết đổi khối <code>backend "local"</code> trong <code>main.tf</code> sang backend từ xa</em> (R2/S3/pg, bài 4.2) và cấp cho runner quyền vào đó (bài 11.2); với <code>backend "local"</code> các bước (1)–(4) vẫn hiện đúng nhưng plan nào cũng "4 to add" và khoá/tệp ôi không có tác dụng. Sau đó đẩy cả hai workflow lên kho GitHub của bạn rồi mở PR sửa <code>infra/dns.auto.tfvars</code>: (1) tab Checks hiện job <code>plan</code>; (2) PR có <strong>đúng một</strong> bình luận bắt đầu bằng "Terraform plan"; (3) đẩy thêm một commit thì <em>cùng bình luận đó</em> đổi nội dung; (4) merge xong, workflow <code>terraform-apply</code> chạy job <code>plan</code>, rồi job <code>apply</code> dừng ở Waiting. <strong>Đạt khi:</strong> (có backend từ xa) bấm Review deployments → Approve thì job apply chạy và <code>terraform apply tfplan</code> in <code>Apply complete!</code>, và <em>lượt plan kế tiếp</em> báo "No changes" (state đã được lưu thật ở kho chung); không bấm thì không có gì thay đổi trong kho state.</p></div>
<p>Với hạ tầng thật, bạn thay khối <code>terraform_data.dns</code> bằng khối provider Cloudflare của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-2-5-cloudflare">bài 2.5</a> và đưa token qua biến môi trường của environment (bài 11.2). Hai tệp workflow gần như không đổi (ngoài việc nạp thông tin xác thực), <strong>nhưng khối <code>backend</code> trong <code>main.tf</code> phải đổi</strong> từ <code>local</code> sang backend từ xa. Phần "Chưa chạy trong bài": máy soạn không có tài khoản Cloudflare và không có kho state từ xa nên đoạn thay đó chưa chạy.</p>

<h3>Góc kẻ xấu: CI cầm chìa khoá thì CI là mục tiêu</h3>
<ul>
<li><strong>Tệp plan là một bản sao state.</strong> Phần <code>unzip -l</code> ở trên cho thấy gói chứa <code>tfstate</code>. Mà state có thể chứa giá trị nhạy cảm dạng rõ (xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>). Tải lên artifact tức là copy state sang chỗ có luật truy cập khác: ai đọc được kho thì có khả năng tải artifact. Giữ <code>retention-days</code> ngắn, không tải plan lên cho PR từ fork, và đừng để kho công khai nếu plan chứa bí mật.</li>
<li><strong>PR cùng kho cũng là mã lạ chạy lúc <code>plan</code>.</strong> Người có quyền mở PR vào kho sửa được cả tệp workflow lẫn mã <code>.tf</code> trong nhánh của họ; <code>data "external"</code> hay provider tự dựng có thể chạy lệnh bất kỳ ngay ở bước plan (còn <code>local-exec</code> chỉ chạy lúc apply, khi job đã cầm khoá ghi). Giữ danh tính của plan ở mức chỉ-đọc, không để bí mật ghi vào job plan, bật bảo vệ nhánh và bắt buộc review trước khi tin kết quả (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2</a>).</li>
<li><strong>Action là mã của người khác chạy với chìa khoá của bạn.</strong> Tháng 03/2025, action <code>tj-actions/changed-files</code> bị chèn mã làm lộ bí mật trong log CI (CVE-2025-30066, <a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">GHSA-mrrh-fwg8-r2c3</a>); bài học là ghim action theo mã SHA của commit thay vì theo thẻ <code>@v4</code> có thể bị đẩy sang mã khác. Workflow trong bài ghim theo thẻ để dễ đọc; ở công ty bạn ghim theo SHA. Bí mật ghi chỉ nằm trong <code>environment: production</code> nên workflow plan trên PR không có chúng.</li>
<li><strong>Plan chặn được gì, không chặn được gì.</strong> Sự cố S3 us-east-1 tháng 02/2017 bắt nguồn từ một lệnh gõ sai tham số (<a href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">báo cáo chính thức của AWS</a>); GitLab.com 31/01/2017 mất dữ liệu vì xoá nhầm trên máy CSDL chính khi đang xử lý sự cố (<a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem của GitLab</a>). Plan trên PR có người đọc làm lộ <em>quy mô</em> một thay đổi hạ tầng trước khi chạy ("0 to add, 0 to change, 40 to destroy" khó lọt qua mắt). Nhưng nó không chặn được một lệnh <code>rm</code> gõ tay trong terminal, và nó không thay thế việc diễn tập phục hồi sao lưu.</li>
</ul>

<h3>Với cuongthai.com: lúc nào mới đáng làm?</h3>
<p>Hiện tại cuongthai.com chạy trên một VPS với Docker Compose, deploy bằng <code>deploy-nha.sh</code> chạy tay, bí mật ở tệp <code>.env</code> trên VPS; GitHub Actions chỉ chạy lint và typecheck. Một mình bạn, một VPS, vài bản ghi DNS: <strong>cổng duyệt hai người chưa mang lại gì</strong>, và nếu kho riêng tư ở gói Free, Pro hay Team thì GitHub còn không cho bạn người duyệt bắt buộc. Một bậc thang hợp lý:</p>
<ol>
<li><strong>Bậc 1 (rẻ nhất, đáng làm ngay khi có Terraform):</strong> workflow <code>plan.yml</code> đăng plan vào PR, <code>apply</code> vẫn chạy tay nhưng <em>từ một nơi</em> với <code>apply tfplan</code>. Bạn có lịch sử "mỗi thay đổi hạ tầng có một PR và một bản plan" mà không cần người thứ hai.</li>
<li><strong>Bậc 2:</strong> chuyển apply vào workflow có <code>environment</code> và <code>concurrency</code> — khi bạn đã thấy mình tự đạp lên mình (như hai lần deploy đua nhau tháng 07/2026).</li>
<li><strong>Bậc 3:</strong> người duyệt thật, token chỉ nằm ở environment — khi có đồng đội hoặc khi nhóm đồ án (kiểu SWP391) bắt đầu cùng sửa hạ tầng.</li>
</ol>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Intern DevOps tuần đầu ở dự án outsourcing</strong> thường không viết pipeline từ đầu; bạn được giao đọc một repo Terraform có sẵn, mở PR đầu tiên (đổi một bản ghi hay một tag), và <em>xem bản plan hiện lên bình luận</em>. Việc cần làm tốt: đọc plan đến dòng cuối ("Plan: x to add, y to change, z to destroy"), phân biệt <code>~</code> với <code>-/+</code>, và hỏi người hướng dẫn trước khi bấm duyệt cái bạn chưa hiểu.</li>
<li>Mọi thay đổi hạ tầng qua PR có bản plan đính kèm; không ai sửa tay trên console (sửa tay = drift, xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>); apply từ CI có duyệt chứ không từ laptop.</li>
<li>Luật nhánh bảo vệ <code>main</code>: bắt buộc review và bắt buộc check <code>plan</code> xanh trước khi merge (lưu ý: <code>plan.yml</code> ở trên có bộ lọc <code>paths:</code>, nên PR không đụng <code>infra/</code> sẽ kẹt ở "Pending" nếu check này là bắt buộc; bỏ bộ lọc và dùng một job gác luôn chạy như bài 12.3); thư mục <code>infra/</code> có CODEOWNERS (tệp khai ai là chủ của thư mục nào) để PR hạ tầng luôn có người thạo xem.</li>
<li>Nhiều môi trường (dev, staging, prod) = nhiều thư mục/state và nhiều environment: dev apply tự động, prod chờ duyệt. Kiểm chính sách (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">bài 10.4</a>) và ước tính chi phí (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-5-chi-phi-pr">bài 10.5</a>) nằm chen giữa plan và apply, đọc đúng tệp plan đó.</li>
<li>Khách hàng có thể dùng Jenkins, GitLab CI hay Azure DevOps thay vì GitHub Actions. Ý tưởng giữ nguyên — plan lưu tệp, cổng duyệt, một lượt apply tại một thời điểm — chỉ đổi tên (Jenkins: <code>input</code> step; GitLab: <code>when: manual</code> và environment; Azure DevOps: environment với approval). Công cụ dựng sẵn cho kiểu này (Atlantis, HCP Terraform) xem bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3</a>.</li>
<li>Runbook (sổ tay xử lý sự cố) cho hai chuyện hay gặp: khoá state kẹt sau khi lượt chạy chết (bài 4.2), và "tệp plan ôi" (chạy lại workflow, đừng gỡ cờ).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Vì sao công ty không cho apply Terraform từ laptop?"</strong></p>
<p><em>Mẫu:</em> vì laptop không để lại dấu vết review, khoá có quyền ghi nằm trên máy cá nhân, và hai người có thể apply đè nhau. Chạy trong CI thì mỗi thay đổi có PR, có bản plan người khác đã đọc, có nhật ký, và khoá ghi chỉ ở nơi có cổng duyệt.</p>
<p><em>Đào sâu:</em> "Vậy nếu chỉ có mình em thì sao?" — Vẫn có lợi: lịch sử, plan ở PR, và không còn khoá ghi trên laptop; chỉ phần "cặp mắt thứ hai" là không có. <em>Lỗi hay gặp:</em> trả lời "vì CI nhanh hơn" — sai trọng tâm; vấn đề là kiểm soát, không phải tốc độ.</p>
<p><strong>2. (Fresher → 1 năm) "Làm sao bảo đảm thứ được apply đúng là thứ đã duyệt?"</strong></p>
<p><em>Mẫu:</em> lập plan bằng <code>plan -out=tfplan</code>, đưa người duyệt xem đúng bản plan đó, rồi <code>apply tfplan</code> chính tệp đó (qua artifact, kiểm băm). Terraform từ chối tệp nếu state đã đổi.</p>
<p><em>Đào sâu:</em> "Plan trên PR và plan sau merge khác nhau thì sao?" — Sau merge ta plan lại và để người duyệt đọc bản mới; plan PR chỉ là bản xem trước. <em>Lỗi hay gặp:</em> nghĩ "cùng mã thì cùng plan" — plan còn phụ thuộc state hiện tại và phản hồi của provider.</p>
<p><strong>3. (1–2 năm) "Hai PR merge gần nhau thì chuyện gì xảy ra?"</strong></p>
<p><em>Mẫu:</em> ba lớp: <code>concurrency</code> của workflow xếp hàng (một chạy, một chờ; chờ cũ bị huỷ), khoá state ngăn hai lệnh cùng ghi, tệp plan ôi ngăn áp dụng plan lập từ state cũ. Với apply đặt <code>cancel-in-progress: false</code>.</p>
<p><em>Đào sâu:</em> "Lượt bị huỷ có mất thay đổi không?" — Không, vì IaC khai báo trạng thái đích và lượt sau chứa mã của lượt trước (trên cùng nhánh). <em>Lỗi hay gặp:</em> bật <code>cancel-in-progress: true</code> cho apply.</p>
<p><strong>4. (3+ năm) "Thiết kế pipeline IaC cho 3 môi trường và 30 người."</strong></p>
<p><em>Mẫu:</em> state riêng cho mỗi môi trường; environment riêng, prod có người duyệt không-tự-duyệt; danh tính plan chỉ-đọc khác danh tính apply; không khoá sống lâu (OIDC, bài 11.2); policy và quét chạy giữa plan và apply; kiểm drift theo lịch; quy trình khẩn cấp (break-glass) có ghi nhật ký.</p>
<p><em>Đào sâu:</em> "Plan artifact có nhạy cảm không?" — Có, chứa bản chụp state; hạn chế truy cập và thời hạn lưu. <em>Lỗi hay gặp:</em> một token quản trị chung để trong secrets cấp kho.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng <code>ci-lab/</code> theo phần "Dựng lab", chạy baseline và nhìn <code>mã thoát: 2</code> rồi <code>0</code> khi chạy plan lần hai.</li>
<li>Mở nhánh <code>pr-12</code> như trên và đọc <code>terraform show -no-color tfplan</code>. Rồi đổi <code>vps_image</code> trong một nhánh khác và tìm dòng <code>-/+</code>: thay mới VPS nghĩa là gì với cuongthai.com nếu đó là máy chạy PostgreSQL?</li>
<li>Giữ <code>tfplan</code> của PR #12, apply một thay đổi khác, rồi <code>terraform apply tfplan</code> để tự thấy <code>Saved plan is stale</code>.</li>
<li>Trong <code>apply.yml</code> đổi <code>cancel-in-progress</code> thành <code>true</code>, chạy lại <code>node ci-check.mjs</code> và so lượt nào bị huỷ trước và sau. Rồi kiểm trên kho GitHub thật (có environment <code>production</code> với người duyệt): merge hai commit nhỏ cách nhau vài phút <em>mà không bấm duyệt lượt nào</em>. Quan sát tab Actions: lượt đầu có hiện "Waiting" và lượt hai hiện "Pending" (vì lượt đầu đang giữ nhóm), hay cả hai cùng "Waiting"? Lượt hai có bị huỷ khi có lượt ba không? Nếu lượt chờ duyệt giữ nhóm, hãy ghi lại cách bạn nhả nó (Reject hoặc Cancel). Ghi kết quả vào ghi chú của bạn.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có (a) hai dòng <code>(exit code 2)</code> / <code>(exit code 0)</code> của plan, (b) thông báo <code>Saved plan is stale</code> trên máy mình, (c) bảng <code>ci-check.mjs</code> cho thấy #B bị huỷ khi <code>false</code> còn khi <code>true</code> thì #A bị huỷ, và (d) một dòng ghi rõ lượt chờ duyệt <em>có</em> hay <em>không</em> giữ nhóm concurrency trên kho của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pull request / PR (yêu cầu gộp mã)</span><span class="v">Đề nghị gộp một nhánh vào <code>main</code>, nơi đồng đội đọc và CI chạy kiểm tra.</span></div>
<div class="kv"><span class="k">Runner (máy chạy)</span><span class="v">Máy ảo của GitHub thực thi các bước của workflow.</span></div>
<div class="kv"><span class="k">Saved plan (tệp plan lưu)</span><span class="v"><code>plan -out=tfplan</code>: bản dự toán đóng dấu, gắn với state lúc lập.</span></div>
<div class="kv"><span class="k">Stale plan (plan ôi)</span><span class="v">Tệp plan mà state đã đổi sau khi lập; Terraform từ chối apply.</span></div>
<div class="kv"><span class="k">Environment (môi trường triển khai có cổng)</span><span class="v">Cấu hình GitHub gắn người duyệt, luật nhánh và bí mật vào một job.</span></div>
<div class="kv"><span class="k">Concurrency (nhóm đồng thời)</span><span class="v">Khai báo giúp GitHub xếp hàng các lượt chạy cùng nhóm.</span></div>
<div class="kv"><span class="k">Artifact (tệp kết quả lưu lại)</span><span class="v">Tệp một job tải lên để job khác tải về; ở đây là <code>tfplan</code>.</span></div>
<div class="kv"><span class="k">Sticky comment (bình luận dính)</span><span class="v">Một bình luận được cập nhật mỗi lần chạy, nhận ra bằng dấu hiệu ở dòng đầu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Plan chạy trên PR (chỉ-đọc, không giữ khoá, đăng thành một bình luận), apply chạy sau merge trong job có <code>environment: production</code> và người duyệt; lab dùng <code>backend "local"</code> nên chỉ chạy trên máy bạn, lên CI phải đổi sang backend từ xa.</li>
<li><code>-detailed-exitcode</code> cho mã 0/2/1; dùng nó để bỏ qua apply khi không có thay đổi và báo lỗi khi plan hỏng.</li>
<li>"Đúng plan đã duyệt" = <code>plan -out</code> → artifact → kiểm băm → <code>apply tfplan</code>; Terraform từ chối tệp ôi và không chạy mã mới sửa.</li>
<li>Ba lớp chống chạy đè: concurrency (xếp hàng, plan huỷ được, apply không; giảm rủi ro chứ không loại hẳn, và lượt chờ duyệt bị bỏ quên có thể kẹt hàng), khoá state, tệp plan ôi — không lớp nào đủ một mình.</li>
<li>Bình luận có giới hạn độ dài, phải cắt và dẫn tới bản đầy đủ; tệp plan là bản sao state nên cần hạn chế truy cập và thời hạn lưu.</li>
<li>Một mình với một VPS thì bắt đầu từ plan trên PR; cổng hai người chỉ có nghĩa khi có người thứ hai.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">terraform plan — trang CLI chính thức</span><span class="lc-sub">Đọc đúng nghĩa của -out, -detailed-exitcode và -lock-timeout từ nguồn gốc.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu GitHub Actions</span><span class="lc-sub">Cú pháp workflow (concurrency, environment, permissions), artifact và job summary — mọi mảnh ghép của bài.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Dùng GitHub Actions an toàn</span><span class="lc-sub">Vì sao pull_request_target và action không ghim là rủi ro, cách ghim và thu hẹp quyền.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">State của Terraform</span><span class="lc-sub">State chứa gì và vì sao tệp plan có nhúng state phải được bảo vệ.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.2 — Credentials in CI: OIDC, scoped Cloudflare tokens, no long-lived keys|||11.2 — Thông tin xác thực trong CI: OIDC, token Cloudflare phạm vi hẹp, không khoá sống lâu",
      slug: "iac-11-2-oidc",
      type: "LESSON",
      isFreePreview: true,
      description: "Đưa chìa khoá hạ tầng trong CI từ khoá sống mãi sang OIDC (AWS/GCP), token Cloudflare một việc một zone có hạn và bí mật gắn theo environment, với demo chạy thật trên máy bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.2 · IaC in CI/CD and GitOps</span>
<h2>An infrastructure key must not outlive the job that uses it: OIDC, one-job-one-zone Cloudflare tokens, secrets bound to environments</h2>
<p class="lead">Lesson 11.1 moved <code>terraform apply</code> into CI. From that moment CI holds the most dangerous thing in the whole system: <strong>the key that edits infrastructure</strong>. This lesson teaches how to hold that key so that a leak is not a disaster: <strong>OIDC</strong> (OpenID Connect — the job proves who it is and receives a key that lives a few minutes instead of storing a key that lives forever), <strong>narrow Cloudflare tokens</strong> (DNS permission for exactly one zone, with an expiry date), and <strong>secrets bound to environments</strong> (the write key only opens after an approval gate). You will run real things: a fake "OIDC issuer" with real signatures so you can see which token gets which role, a script that inventories keys in workflows, a simulation of "who sees which secret", Terraform that switches environment using variables only, and gitleaks catching a key committed by mistake.</p>

<h3>Why: the key under the doormat</h3>
<p>Picture a building with two ways to let a repairman in. Way 1: cast one master key and hide it under the doormat — anyone who knows the spot can enter at any time, and the key never expires. Way 2: the repairman goes to reception, shows ID, reception checks it and hands out <strong>a visitor card that opens exactly one room and expires in a few minutes</strong>. Pasting an AWS key into GitHub secrets is way 1. OIDC is way 2.</p>
<p>Why worry? GitHub's official guidance on using secrets safely (<a href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">Secure use reference</a>, read on 09/12/2026) says it plainly: <em>anyone with write access to the repository can read every repository-level secret</em>. So a CI "secret" is only as secret as the trustworthiness of everyone with write access, every third-party action in the job, and every log line. Two public incidents show this is not theoretical:</p>
<ul>
<li><strong>Codecov, 2021</strong> (<a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">the official security-update page</a>): the Bash Uploader script was modified to send CI environment variables — where secrets live — to an outside address; customers had to rotate (replace) every CI secret. Lesson: <em>a script downloaded from the internet runs in CI right next to your keys</em>.</li>
<li><strong>tj-actions/changed-files, 03/2025</strong> (<a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">GHSA-mrrh-fwg8-r2c3</a>, CVE-2025-30066): a popular action was injected with code that exposed secrets in CI logs. The incident details are already in <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">AWS lesson 1.6</a>; here we keep only the point: a key that <em>lives long</em> can be used for as long as the thief likes.</li>
</ul>
<p>cuongthai.com had a crack of the same kind once: on <strong>10/10/2026</strong>, test/dev ran on a personal machine with the real R2 key ⇒ junk landed in the production bucket and 98 files had to be cleaned by hand. A real key in a place it should not be will eventually meet a command run in the wrong place. The fix then was a sandbox for non-production environments — a measure <em>on the application side</em>. This lesson does the part <em>on the key side</em>: which key, what it opens, how long it lives.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions lesson 6.3 — OIDC, and the secret you stop storing</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">AWS lesson 1.6 — Roles for machines: OIDC from GitHub Actions</a>: the job asks GitHub for a signed JWT, the cloud checks the signature and compares the <code>aud</code>/<code>sub</code> claims to a trust policy, then returns a short-lived key; without <code>id-token: write</code> the job cannot request a token. This lesson does not re-teach that mechanism. It teaches <strong>applying it to Terraform</strong> (two identities: plan reads, apply writes), <strong>the part OIDC cannot cover</strong> (Cloudflare, R2) and <strong>secrets per environment</strong>.</p></div>

<h3>Three questions for every credential in CI</h3>
<p>For any key or token in a pipeline, ask three questions: <strong>(1) Who can hold it?</strong> (which job, branch, person) <strong>(2) What can it do?</strong> (scope of permission) <strong>(3) How long does it live?</strong> (expiry). A "good" key has a <em>narrow</em> answer to all three. The table ranks the kinds you will meet:</p>
<table>
<thead><tr><th>Kind</th><th>Who holds it</th><th>What it can do</th><th>How long it lives</th></tr></thead>
<tbody>
<tr><td>Static AWS key (<code>AWS_ACCESS_KEY_ID</code> + secret)</td><td>every job/step that sees the secret</td><td>whatever the IAM user may do</td><td>until someone revokes it</td></tr>
<tr><td>"Wide" Cloudflare token (many zones, many permissions)</td><td>every job that sees the secret</td><td>edit every zone it covers</td><td>until the expiry set at creation (or never)</td></tr>
<tr><td>Narrow Cloudflare token (one job, one zone, with expiry)</td><td>only the job of the environment it is attached to</td><td>only the DNS of one zone</td><td>7 days – 1 year, your choice</td></tr>
<tr><td>Role session via OIDC</td><td>only a job whose <code>sub</code> matches the trust policy</td><td>exactly that role's permissions</td><td>minutes to an hour, dies by itself</td></tr>
</tbody>
</table>
<p>Stack them into a ladder, worst to best. The goal of the lesson is to move each of your keys up one rung:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Rung 5 — OIDC</span><span class="lz-v">Nothing to store. The job proves its identity and receives a short session. (AWS, GCP, Azure, Vault…)</span></div>
<div class="lz-layer"><span class="lz-k">Rung 4 — narrow token + expiry + environment secret</span><span class="lz-v">When the provider has no OIDC (Cloudflare): one job, one zone, a date of death, and only a job past the approval gate sees it.</span></div>
<div class="lz-layer"><span class="lz-k">Rung 3 — repository secret, narrow token</span><span class="lz-v">Everyone with write access can read it; acceptable only for READ-ONLY keys.</span></div>
<div class="lz-layer"><span class="lz-k">Rung 2 — wide key as a repository secret</span><span class="lz-v">The most common on the internet, the most dangerous when leaked.</span></div>
<div class="lz-layer"><span class="lz-k">Rung 1 — key inside a file in the repo</span><span class="lz-v">Leaked the moment the repo is read; stays in git history forever.</span></div>
</div>

<h3>OIDC for Terraform: two identities, not one</h3>
<p>Lesson 11.1 split two jobs: <code>plan</code> (read) and <code>apply</code> (write). OIDC lets you split their <em>identity</em> too, because the <code>sub</code> claim (subject — "who is asking") changes with the job's context. According to GitHub's <a href="https://docs.github.com/en/actions/reference/security/oidc" target="_blank" rel="noopener">OIDC reference</a> (read 09/12/2026):</p>
<table>
<thead><tr><th>Job runs in the context of</th><th>Shape of <code>sub</code> (per the docs)</th></tr></thead>
<tbody>
<tr><td>a <code>pull_request</code> event, job does NOT name an environment</td><td><code>repo:ORG/REPO:pull_request</code></td></tr>
<tr><td>job names <code>environment: production</code></td><td><code>repo:ORG/REPO:environment:production</code></td></tr>
<tr><td>a push to a branch</td><td><code>repo:ORG/REPO:ref:refs/heads/BRANCH</code></td></tr>
</tbody>
</table>
<p>Note the words "only if the job does not name an environment": a job that runs from a PR and also names an environment gets the <code>environment</code> form, not <code>pull_request</code>. (Repositories created after 15/07/2026 also carry immutable IDs inside <code>sub</code> — measured in GitHub Actions lesson 6.3; always print the real claim before writing the policy.)</p>
<div class="callout warn"><p><strong>Careful — the "environment name" can be self-declared.</strong> Anyone with write access only has to add <code>environment: production</code> to the workflow <em>inside their own PR</em> and that job's <code>sub</code> becomes <code>repo:ORG/REPO:environment:production</code> — exactly the string the <code>labflow-apply</code> role trusts. So "code inside a PR never holds write power" is true only when <strong>the <code>production</code> environment has a branch rule (<code>main</code> only) and required reviewers</strong>: a PR does not come from <code>main</code>, so GitHub stops the job before any token is issued. Without those two rules, the two identities below look good only on paper. The last section of this lesson, "Secrets bound to environments", builds that gate; read the two sections as a pair.</p></div>
<p>From that, the design for LabFlow:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR opened</span><span class="lz-t">plan runs</span><span class="lz-d">The job names no environment ⇒ <code>sub</code> = <code>…:pull_request</code> ⇒ it can only assume the <code>labflow-plan-ro</code> role (read-only). If the PR names an environment itself, the environment's gate stops it (box above).</span></div>
<div class="lz-step"><span class="lz-k">Merge to main</span><span class="lz-t">apply waits for approval</span><span class="lz-d">The job names <code>environment: production</code>, a reviewer clicks approve; <code>sub</code> = <code>…:environment:production</code>.</span></div>
<div class="lz-step"><span class="lz-k">Cloud checks</span><span class="lz-t">token exchanged for a session</span><span class="lz-d">Signature valid, not expired, <code>aud</code> right, <code>sub</code> matches ⇒ a session of role <code>labflow-apply</code> for a few minutes.</span></div>
<div class="lz-step"><span class="lz-k">Job ends</span><span class="lz-t">the key dies</span><span class="lz-d">Nothing to rotate, nothing leaking for long.</span></div>
</div>

<h3>Run 1: a fake "OIDC issuer" with real signatures on 127.0.0.1</h3>
<p>You do not need an AWS account to see how a cloud decides. The script below sets up, on your machine: (a) an RSA key pair and a JWKS endpoint (JSON Web Key Set — a list of public keys so the receiver can verify signatures; read more in <a href="/courses/authentication/learn?lessonSlug=auth-4-4-khoa-va-jwks">Authentication lesson 4.4</a>), (b) eight different tokens, (c) three "roles" with different trust policies, then prints a matrix of <em>which token may assume which role</em>. <strong>This is a SIMULATION:</strong> the RS256 signatures and the JWKS fetch over HTTP are real (<code>node:crypto</code>, port 20300), while "GitHub" and "AWS" are fake, and the <code>StringEquals</code>/<code>StringLike</code> rules are my reading of the docs. It ignores <code>nbf</code> and every claim except <code>iss</code>/<code>aud</code>/<code>sub</code>/<code>exp</code>.</p>
<pre><code class="language-javascript">// Fake OIDC issuer + cloud-side trust-policy check, all on 127.0.0.1. Usage: node oidc-gia.mjs
import { generateKeyPairSync, createSign, createVerify, createPublicKey } from 'node:crypto';
import http from 'node:http';

const PORT = 20300;
const ISS = &#96;http://127.0.0.1:&#36;{PORT}&#96;; // real GitHub: https://token.actions.githubusercontent.com
const b64u = (x) =&gt; Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');

// 1) The "issuer": a key pair, and a JWKS endpoint serving the PUBLIC half only.
const good = generateKeyPairSync('rsa', { modulusLength: 2048 });
const evil = generateKeyPairSync('rsa', { modulusLength: 2048 });
const KID = 'demo-key-1';
const jwks = { keys: [{ ...good.publicKey.export({ format: 'jwk' }), kid: KID, alg: 'RS256', use: 'sig' }] };

function sign(claims, key = good.privateKey, header = { alg: 'RS256', typ: 'JWT', kid: KID }) {
  const body = &#96;&#36;{b64u(header)}.&#36;{b64u(claims)}&#96;;
  const sig = createSign('RSA-SHA256').update(body).sign(key).toString('base64url');
  return &#96;&#36;{body}.&#36;{sig}&#96;;
}

// 2) The "cloud": verify signature (public key from JWKS), then evaluate the trust policy.
async function assume(jwt, policy, now) {
  const [h, p, s] = jwt.split('.');
  const header = JSON.parse(Buffer.from(h, 'base64url'));
  const claims = JSON.parse(Buffer.from(p, 'base64url'));
  if (header.alg !== 'RS256') return 'DENY  alg is not RS256';
  const set = await (await fetch(&#96;&#36;{ISS}/.well-known/jwks&#96;)).json();
  const jwk = set.keys.find((k) =&gt; k.kid === header.kid);
  if (!jwk) return 'DENY  unknown kid';
  const ok = createVerify('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).verify(createPublicKey({ key: jwk, format: 'jwk' }), Buffer.from(s, 'base64url'));
  if (!ok) return 'DENY  bad signature';
  if (claims.iss !== ISS) return 'DENY  iss not trusted';
  if (claims.exp &lt;= now) return 'DENY  token expired';
  if (claims.aud !== policy.aud) return 'DENY  aud mismatch';
  const rx = new RegExp(&#96;^&#36;{[].concat(policy.sub)[0].replace(/[.+^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;').replace(/&#92;*/g, '.*').replace(/&#92;?/g, '.')}$&#96;);
  const match = policy.op === 'StringLike' ? rx.test(claims.sub) : [].concat(policy.sub).includes(claims.sub);
  return match ? 'ALLOW' : 'DENY  sub mismatch';
}

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/.well-known/jwks') { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(jwks)); } else { res.statusCode = 404; res.end(); }
});
const timer = setTimeout(() =&gt; process.exit(2), 15000);
await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));
try {
  console.log('MÔ PHỎNG (không phải GitHub/AWS thật) — quy tắc theo tài liệu GitHub "Configuring OpenID Connect in Amazon Web Services" và điều kiện StringEquals/StringLike của IAM');
  console.log('Chữ ký RS256 + JWKS ở đây là THẬT (node:crypto, cổng 20300); nhà phát hành và "đám mây" là giả. Bỏ qua: nbf, claim khác ngoài iss/aud/sub/exp.');
  const now = Math.floor(Date.now() / 1000);
  const R = 'labflow/infra';
  const mk = (sub, extra = {}) =&gt; ({ iss: ISS, aud: 'sts.amazonaws.com', sub, repository: R, iat: now, exp: now + 300, ...extra });
  const tokens = [
    ['apply job, environment production', sign(mk(&#96;repo:&#36;{R}:environment:production&#96;, { environment: 'production', ref: 'refs/heads/main' }))],
    ['plan job on a pull request', sign(mk(&#96;repo:&#36;{R}:pull_request&#96;))],
    ['plan job on push to main (apply.yml)', sign(mk(&#96;repo:&#36;{R}:ref:refs/heads/main&#96;))],
    ['push to branch feature-x', sign(mk(&#96;repo:&#36;{R}:ref:refs/heads/feature-x&#96;))],
    ['token minted for another audience', sign(mk(&#96;repo:&#36;{R}:environment:production&#96;, { aud: 'sts.example.org' }))],
    ['expired token (issued 10 min ago)', sign(mk(&#96;repo:&#36;{R}:environment:production&#96;, { iat: now - 600, exp: now - 300 }))],
    ['signed with the attacker key (same kid)', sign(mk(&#96;repo:&#36;{R}:environment:production&#96;), evil.privateKey)],
    ['other repo, same environment name', sign(mk('repo:evil/infra:environment:production', { repository: 'evil/infra' }))],
  ];
  const roles = [
    ['labflow-apply', { aud: 'sts.amazonaws.com', op: 'StringEquals', sub: &#96;repo:&#36;{R}:environment:production&#96; }],
    ['labflow-plan-ro', { aud: 'sts.amazonaws.com', op: 'StringEquals', sub: [&#96;repo:&#36;{R}:pull_request&#96;, &#96;repo:&#36;{R}:ref:refs/heads/main&#96;] }],
    ['role-wildcard (BAD)', { aud: 'sts.amazonaws.com', op: 'StringLike', sub: &#96;repo:&#36;{R}:*&#96; }],
  ];
  const claims = JSON.parse(Buffer.from(tokens[0][1].split('.')[1], 'base64url'));
  console.log('&#92;nClaims của token đầu tiên (claims không phải bí mật; CHÍNH token thì có — không bao giờ in nó):');
  console.log(JSON.stringify(claims, null, 2));
  console.log(&#96;exp - iat = &#36;{claims.exp - claims.iat} giây&#92;n&#96;);
  console.log(['token ↓ / role →'.padEnd(42), ...roles.map(([n]) =&gt; n.padEnd(26))].join(''));
  for (const [name, jwt] of tokens) {
    const cells = [];
    for (const [, policy] of roles) cells.push((await assume(jwt, policy, now)).padEnd(26));
    console.log([name.padEnd(42), ...cells].join(''));
  }
} finally {
  clearTimeout(timer);
  server.close();
}</code></pre>
<p>Run <code>node oidc-gia.mjs</code> (measured on the authoring machine: macOS arm64, Node 26.8.1; yours will differ, and the tokens change every run because the keys are freshly generated):</p>
<div class="out">MÔ PHỎNG (không phải GitHub/AWS thật) — quy tắc theo tài liệu GitHub "Configuring OpenID Connect in Amazon Web Services" và điều kiện StringEquals/StringLike của IAM
Chữ ký RS256 + JWKS ở đây là THẬT (node:crypto, cổng 20300); nhà phát hành và "đám mây" là giả. Bỏ qua: nbf, claim khác ngoài iss/aud/sub/exp.

Claims của token đầu tiên (claims không phải bí mật; CHÍNH token thì có — không bao giờ in nó):
{
  "iss": "http://127.0.0.1:20300",
  "aud": "sts.amazonaws.com",
  "sub": "repo:labflow/infra:environment:production",
  "repository": "labflow/infra",
  "iat": 1796802039,
  "exp": 1796802339,
  "environment": "production",
  "ref": "refs/heads/main"
}
exp - iat = 300 giây

token ↓ / role →                          labflow-apply             labflow-plan-ro           role-wildcard (BAD)       
apply job, environment production         ALLOW                     DENY  sub mismatch        ALLOW                     
plan job on a pull request                DENY  sub mismatch        ALLOW                     ALLOW                     
plan job on push to main (apply.yml)      DENY  sub mismatch        ALLOW                     ALLOW                     
push to branch feature-x                  DENY  sub mismatch        DENY  sub mismatch        ALLOW                     
token minted for another audience         DENY  aud mismatch        DENY  aud mismatch        DENY  aud mismatch        
expired token (issued 10 min ago)         DENY  token expired       DENY  token expired       DENY  token expired       
signed with the attacker key (same kid)   DENY  bad signature       DENY  bad signature       DENY  bad signature       
other repo, same environment name         DENY  sub mismatch        DENY  sub mismatch        DENY  sub mismatch        </div>
<p>Three terms to know before reading the matrix:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>aud</code> (audience — who this token is for)</span><span class="v">The name of the receiver the token is aimed at; for AWS it is <code>sts.amazonaws.com</code>. A token minted for someone else is refused even with a valid signature.</span></div>
<div class="kv"><span class="k"><code>kid</code> (key id — the serial number of the signing key)</span><span class="v">Sits in the token's header and says "I was signed with key number N" so the receiver can find the right public key in the JWKS. An attacker can write any valid-looking <code>kid</code>, but without the private key the signature is still wrong.</span></div>
<div class="kv"><span class="k"><code>StringEquals</code> / <code>StringLike</code> (string matching)</span><span class="v"><code>StringEquals</code> demands an identical string; <code>StringLike</code> allows <code>*</code> (matches anything) and <code>?</code> (one character) — so <code>repo:ORG/REPO:*</code> matches every branch, PR and environment.</span></div>
</div>
<p>Read the matrix row by row:</p>
<ul>
<li><strong>Row 1</strong> (apply job, environment production): only <code>labflow-apply</code> accepts it — as intended. It also slips into <code>role-wildcard</code>, because that policy accepts almost anything.</li>
<li><strong>Row 2</strong> (plan job on a PR): accepted by <code>labflow-plan-ro</code>, refused by <code>labflow-apply</code> because <code>sub</code> differs. That is what we want: a PR's plan job does not hold write power. But read it precisely: the table only shows <em>the token of a job that names no environment</em>. A PR that declares <code>environment: production</code> itself would mint a different token (like row 1) — it is stopped only if the environment has a branch rule (<code>main</code> only) and reviewers. This simulation does not model that gate; the last section of the lesson builds it.</li>
<li><strong>Row 3</strong> (the plan job that runs on a push to <code>main</code>, in <code>apply.yml</code>): that job names no environment, so its <code>sub</code> is <code>…:ref:refs/heads/main</code>; that is why <code>labflow-plan-ro</code> also trusts exactly this string (see <code>oidc-role.tf</code> below), while <code>labflow-apply</code> refuses.</li>
<li><strong>Row 4</strong> (push to branch <code>feature-x</code>): the two correct roles refuse, <code>role-wildcard</code> accepts ⇒ anyone who can create any branch becomes owner of that role.</li>
<li><strong>Rows 5–7</strong>: wrong <code>aud</code>, expired, signed with the attacker's key (even with the same <code>kid</code>) — refused by <em>all three</em> roles, at the signature/expiry/audience checks, before <code>sub</code> is even read.</li>
<li><strong>Row 8</strong> (another repo, same environment name): <code>sub</code> contains the repo name, so all three refuse. Two repos sharing an environment name is common; because <code>sub</code> always starts with <code>repo:ORG/REPO</code>, they never mix.</li>
</ul>
<p>The "claims" printed at the top show that a token's payload is just readable JSON. In this simulation I set <code>exp - iat = 300</code> seconds; the 300 seconds of a real GitHub token is the number measured in lesson 6.3, not measured here.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the "works right away" policy with a star.</strong> The <code>role-wildcard (BAD)</code> column is <code>repo:ORG/REPO:*</code> with <code>StringLike</code> — the form that shows up in "make it work" blog posts. GitHub's OIDC-on-AWS page has an example of <code>StringLike</code> with <code>*</code> and itself describes it as allowing <em>any branch, pull request merge branch, or environment</em> of the repository. For a read-only role that may be acceptable; for the <code>apply</code> role it is an open door for every PR. Rule: a write role uses <code>StringEquals</code> on <code>environment:production</code> (plus the environment's branch rule); a read role can be wider but stays read-only.</p></div>

<h3>The AWS side in Terraform, and the workflow that uses it</h3>
<p>A trust policy is code, so write it in Terraform like everything else (you used the AWS provider in the <a href="/courses/cloud-aws">Cloud AWS</a> course). The file <code>aws/oidc-role.tf</code> creates two roles from one <code>for_each</code> — two roles, two lists of trusted <code>sub</code> values (the read role also trusts the <code>main</code> branch because the plan job of <code>apply.yml</code> runs there, row 3 above):</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "&gt;= 5.81" # older versions require thumbprint_list on the OIDC provider
    }
  }
}

variable "github_repo" {
  type    = string
  default = "labflow/infra"
}

resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

locals {
  # Two roles, two different "sub" values: the identity of a pull request is NOT the identity of a production job.
  roles = {
    # plan-ro: PR jobs (plan.yml) and the unapproved plan job on main (apply.yml)
    labflow-plan-ro = ["repo:&#36;{var.github_repo}:pull_request", "repo:&#36;{var.github_repo}:ref:refs/heads/main"]
    labflow-apply   = ["repo:&#36;{var.github_repo}:environment:production"]
  }
}

data "aws_iam_policy_document" "trust" {
  for_each = local.roles

  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = each.value
    }
  }
}

resource "aws_iam_role" "ci" {
  for_each = local.roles

  name                 = each.key
  assume_role_policy   = data.aws_iam_policy_document.trust[each.key].json
  max_session_duration = 3600
}</code></pre>
<p>The <code>required_providers</code> block at the top is not decoration: on AWS provider versions older than 5.81, <code>aws_iam_openid_connect_provider</code> <em>requires</em> <code>thumbprint_list</code>, and <code>validate</code> fails without it. I tried it on the authoring machine: with <code>= 5.80.0</code> it reports <code>The argument "thumbprint_list" is required</code>; with <code>&gt;= 5.81</code> (the installed version was 6.75.0) <code>init</code> + <code>validate</code> + <code>fmt -check</code> all pass (result below). I did not run <code>apply</code>, because that needs a real AWS account; the permissions attached to the roles — read-only for <code>labflow-plan-ro</code>, exactly-what-is-needed write for <code>labflow-apply</code> — you add yourself following <em>least privilege</em>. On the workflow side, <code>apply.yml</code> does exactly what lesson 11.1 taught — "apply exactly the plan that was approved": the <code>plan</code> job (read role, no environment) saves <code>tfplan</code> as an artifact, the <code>apply</code> job (write role, environment <code>production</code>, waits for approval) downloads that very file, checks its <code>sha256</code>, then runs <code>terraform apply tfplan</code>. <code>plan.yml</code> uses the read role in the PR job:</p>
<pre><code class="language-yaml">name: terraform-apply
on:
  push:
    branches:
      - main
    paths:
      - "infra/**"
permissions:
  contents: read
  id-token: write
concurrency:
  group: tf-apply-prod
  cancel-in-progress: false
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    # No environment: this job runs without approval, so it gets the read-only identity and read-only keys only.
    runs-on: ubuntu-24.04
    outputs:
      exitcode: &#36;{{ steps.plan.outputs.exitcode }}
      sha256: &#36;{{ steps.plan.outputs.sha256 }}
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/labflow-plan-ro
          aws-region: ap-southeast-1
          role-duration-seconds: 900
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - name: Put the R2 state key in its own AWS profile
        env:
          R2_ID: &#36;{{ secrets.R2_STATE_RO_ID }}
          R2_SECRET: &#36;{{ secrets.R2_STATE_RO_SECRET }}
        run: |
          umask 077
          mkdir -p ~/.aws
          { echo '[r2-state]'; echo "aws_access_key_id = $R2_ID"; echo "aws_secret_access_key = $R2_SECRET"; } &gt; ~/.aws/credentials
      - run: terraform init -input=false
      - id: plan
        # -lock=false: the read-only state key cannot write a lock; the apply job locks when it applies.
        run: |
          set +e
          terraform plan -input=false -no-color -lock=false -detailed-exitcode -out=tfplan
          code=$?
          set -e
          echo "exitcode=$code" &gt;&gt; "$GITHUB_OUTPUT"
          if [ "$code" -eq 1 ]; then exit 1; fi
          echo "sha256=$(sha256sum tfplan | cut -d' ' -f1)" &gt;&gt; "$GITHUB_OUTPUT"
        env:
          CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_PLAN }}
      - run: |
          { echo '### Terraform plan awaiting approval'; echo '&#96;&#96;&#96;'; terraform show -no-color tfplan; echo '&#96;&#96;&#96;'; } &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - uses: actions/upload-artifact@v4
        with:
          name: tfplan
          path: infra/tfplan
          retention-days: 1
  apply:
    # Waits for the reviewer; only then do the environment secrets and the environment:production identity exist.
    needs: plan
    if: needs.plan.outputs.exitcode == '2'
    runs-on: ubuntu-24.04
    environment:
      name: production
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/labflow-apply
          aws-region: ap-southeast-1
          role-duration-seconds: 900
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - name: Put the R2 state key in its own AWS profile
        env:
          R2_ID: &#36;{{ secrets.R2_STATE_RW_ID }}
          R2_SECRET: &#36;{{ secrets.R2_STATE_RW_SECRET }}
        run: |
          umask 077
          mkdir -p ~/.aws
          { echo '[r2-state]'; echo "aws_access_key_id = $R2_ID"; echo "aws_secret_access_key = $R2_SECRET"; } &gt; ~/.aws/credentials
      - run: terraform init -input=false
      - uses: actions/download-artifact@v4
        with:
          name: tfplan
          path: infra
      - env:
          EXPECTED: &#36;{{ needs.plan.outputs.sha256 }}
        run: echo "$EXPECTED  tfplan" | sha256sum --check
      - run: terraform apply -input=false -lock-timeout=5m tfplan
        env:
          CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_APPLY }}</code></pre>
<pre><code class="language-yaml">name: terraform-plan
on:
  pull_request:
    paths:
      - "infra/**"
permissions:
  contents: read
  id-token: write
jobs:
  plan:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/labflow-plan-ro
          aws-region: ap-southeast-1
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - name: Put the R2 state key in its own AWS profile
        env:
          R2_ID: &#36;{{ secrets.R2_STATE_RO_ID }}
          R2_SECRET: &#36;{{ secrets.R2_STATE_RO_SECRET }}
        run: |
          umask 077
          mkdir -p ~/.aws
          { echo '[r2-state]'; echo "aws_access_key_id = $R2_ID"; echo "aws_secret_access_key = $R2_SECRET"; } &gt; ~/.aws/credentials
      - run: terraform init -input=false
        working-directory: infra
      # -lock=false: the read-only state key cannot write a lock (same choice as lesson 11.1)
      - run: terraform plan -input=false -lock=false
        working-directory: infra
        env:
          CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_PLAN }}</code></pre>
<p>Four details worth reading closely. <strong>One:</strong> <code>permissions: id-token: write</code> is the permission to <em>request</em> a token; it grants no write to the repo. <strong>Two:</strong> there is no <code>aws-access-key-id</code> line; <code>role-duration-seconds: 900</code> cuts the session to 15 minutes (the action's default is one hour, as in lesson 1.6; 900 is the lowest value STS allows per the AWS docs — recheck when you use it). <strong>Three:</strong> the plan job uses <code>-lock=false</code> as in lesson 11.1 so a read-only state key does not need permission to write the lock; the apply job is where the lock is held (<code>-lock-timeout=5m</code>). The plan job inside <code>apply.yml</code> names <em>no</em> environment, so it runs as soon as <code>main</code> is pushed — with the read identity and read keys only; everything that writes sits behind the approval gate. <strong>Four:</strong> if the state lives in R2, <code>terraform init</code> needs a key to read the state, and the plan job on a PR needs it too (no environment ⇒ it cannot see environment secrets). So the workflows receive two pairs of R2 keys: <code>R2_STATE_RO_*</code> ("Object Read only", repository level) for plan, <code>R2_STATE_RW_*</code> ("Object Read &amp; Write", only in the <code>production</code> environment) for apply. The R2 keys do not enter through <code>AWS_ACCESS_KEY_ID</code>, because that variable already belongs to the AWS OIDC session. They go into a separate AWS profile named <code>r2-state</code>, and you add one line, <code>profile = "r2-state"</code>, to the <code>backend "s3"</code> block from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a> (that block needs Terraform 1.11+, hence version 1.17.3 here; Terraform may warn that the profile is used instead of the environment variables, which is what we want). <strong>Do not pass the keys with <code>-backend-config=access_key=…</code></strong>: Terraform records those values in the plan file, and <code>terraform apply tfplan</code> uses the backend configuration stored in that file, not the one from the latest <code>init</code>. The apply job would then write state with the read-only key and be refused <em>after</em> it had already changed the infrastructure, and the key would sit in clear text inside the <code>tfplan</code> artifact. With a profile, the plan file records only the name <code>r2-state</code>; each job puts its own key behind that name. If your state is in S3, this same OIDC role reads/writes it (see <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">AWS 11.4</a>) and both R2 key pairs disappear.</p>
<p>Check the workflow syntax with the real actionlint (the old version and the new ones; the GCP one is in the next section), then <code>terraform fmt -check</code> and <code>terraform init</code> + <code>validate</code> with the real AWS provider (no account needed):</p>
<div class="out">== lab/cu/.github/workflows/deploy.yml
actionlint: sạch
== lab/moi/.github/workflows/apply-gcp.yml
actionlint: sạch
== lab/moi/.github/workflows/apply.yml
actionlint: sạch
== lab/moi/.github/workflows/plan.yml
actionlint: sạch</div>
<div class="out">fmt exit=0
- Installed hashicorp/aws v6.75.0 (signed by HashiCorp)
Terraform has been successfully initialized!
Success! The configuration is valid.
</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no AWS account, and workflows do not run outside GitHub) — on your machine you should see:</strong> after you <code>terraform apply</code> <code>oidc-role.tf</code> in a test AWS account and push the workflows to a test repo that has an environment named <code>production</code>, the <code>configure-aws-credentials</code> step succeeds and the log prints no key; a PR that edits <code>infra/</code> runs <code>plan.yml</code> green. If the test repo was created after 15 July 2026, its <code>sub</code> carries IDs, so set <code>github_repo = "OWNER@OWNER-ID/REPO@REPO-ID"</code> before applying (the numbers are in the real claim); with the old <code>OWNER/REPO</code> form both roles refuse every job. <strong>Done when:</strong> (a) in a PR you change <code>plan.yml</code>'s <code>role-to-assume</code> to the write role and the login step fails with a denial (because the PR's <code>sub</code> does not match); (b) in another PR you add <code>environment: production</code> to the plan job and the job is blocked or left waiting for approval instead of running through to <code>apply</code> — proof that the write role cannot be reached from a PR <em>because the environment gate is set correctly</em>. If (b) runs straight through, your environment has no branch rule/reviewers yet: fix that before anything else.</p></div>

<h3>OIDC to GCP: same idea, different names</h3>
<p>Google Cloud calls this mechanism <strong>Workload Identity Federation</strong>. The official action <a href="https://github.com/google-github-actions/auth" target="_blank" rel="noopener">google-github-actions/auth</a> takes two main inputs, <code>workload_identity_provider</code> and <code>service_account</code>. The file <code>apply-gcp.yml</code> (it passed actionlint above; the numbers in the paths are dummy values; the comment in the file reminds you that the condition belongs on <code>assertion.sub</code>):</p>
<pre><code class="language-yaml">name: terraform-apply-gcp
on:
  workflow_dispatch:
permissions:
  contents: read
  id-token: write
jobs:
  apply:
    runs-on: ubuntu-24.04
    environment:
      name: production
    steps:
      - uses: actions/checkout@v4
      # The provider's attribute condition must pin assertion.sub to repo:ORG/REPO:environment:production
      # for this (write) service account. A condition on assertion.repository alone lets every branch and PR in.
      - uses: google-github-actions/auth@v2
        with:
          workload_identity_provider: projects/123456789012/locations/global/workloadIdentityPools/labflow-pool/providers/github
          service_account: labflow-apply@labflow-demo.iam.gserviceaccount.com
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - run: terraform init -input=false
        working-directory: infra
      - run: terraform apply -input=false -lock-timeout=5m
        working-directory: infra
        env:
          CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_APPLY }}</code></pre>
<p>A comparison table so you can read a project that uses AWS or GCP:</p>
<table>
<thead><tr><th>Idea</th><th>AWS</th><th>GCP</th></tr></thead>
<tbody>
<tr><td>Declare "I trust GitHub's issuer"</td><td>IAM OIDC provider</td><td>provider in a workload identity pool</td></tr>
<tr><td>The identity that gets assumed</td><td>IAM role (with a trust policy)</td><td>service account (with a binding that allows impersonation)</td></tr>
<tr><td>"Only this repo, only this context"</td><td><code>Condition</code> on <code>aud</code>, <code>sub</code></td><td>attribute mapping + attribute condition on <code>assertion.sub</code> (or an attribute mapped from it), for example <code>assertion.sub == "repo:ORG/REPO:environment:production"</code> for the write service account; matching only <code>assertion.repository</code> opens the door to every branch/PR of the repo</td></tr>
<tr><td>What the action needs</td><td><code>role-to-assume</code></td><td><code>workload_identity_provider</code> + <code>service_account</code></td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Google Cloud account) — on your machine you should see:</strong> following the <code>auth</code> action's README, create a pool and provider for the issuer <code>https://token.actions.githubusercontent.com</code>, set an <em>attribute condition</em> on <code>assertion.sub</code> (or an attribute you map from it) equal to <code>repo:ORG/REPO:environment:production</code> for the write service account, then grant the service account the impersonation role for exactly that identity group. Do not stop at an <code>assertion.repository</code> condition: it lets <em>every branch and PR</em> of the repo impersonate the apply service account — the very star mistake from above. (For a read-only service account a per-repo condition is acceptable.) <strong>Done when:</strong> the <code>auth</code> step is green in the job with environment <code>production</code> running from <code>main</code>, while the same workflow run from another branch or another repo gets no access. Exact names, flags and roles: read the action's README, do not copy from memory (including this lesson's memory).</p></div>

<h3>Cloudflare cannot (swap OIDC for a token): use narrow tokens</h3>
<p>The awkward part of cuongthai.com's stack: most of your infrastructure (Cloudflare DNS, R2, the VPS) is <strong>not AWS/GCP</strong>. Cloudflare's token page (<a href="https://developers.cloudflare.com/fundamentals/api/get-started/create-token/" target="_blank" rel="noopener">Create API token</a>, read 09/12/2026) describes <em>static</em> tokens: pick a template or choose permissions yourself, pick zones, pick an expiry, filter by IP. I did not see on that page any way to exchange a GitHub JWT for a Cloudflare token; if Cloudflare adds one later, use it — check their docs. So at this rung we cannot "store nothing"; we make what we store <strong>as small as possible</strong>:</p>
<table>
<thead><tr><th>Token</th><th>Permission (per the Cloudflare UI)</th><th>Scope</th><th>Expiry</th><th>Stored in</th></tr></thead>
<tbody>
<tr><td><code>CF_TOKEN_PLAN</code></td><td>DNS:Read + Zone:Read (limited to the one zone)</td><td>exactly one zone</td><td>90 days</td><td>repository secret (readable by writers, accepted because read-only)</td></tr>
<tr><td><code>CF_TOKEN_APPLY</code></td><td>DNS:Edit (the "Edit zone DNS" template), plus Zone:Read if the template lacks it</td><td>exactly one zone</td><td>90 days</td><td>secret of the <code>production</code> environment</td></tr>
<tr><td><code>R2_STATE_RO_*</code></td><td>"Object Read only" (per the <a href="https://developers.cloudflare.com/r2/api/tokens/" target="_blank" rel="noopener">R2 tokens page</a> it can be limited to buckets)</td><td>exactly the bucket that holds the state</td><td>with an expiry</td><td>repository secret — so the plan on a PR can <code>init</code>/read the state</td></tr>
<tr><td><code>R2_STATE_RW_*</code></td><td>"Object Read &amp; Write"</td><td>exactly the bucket that holds the state</td><td>with an expiry</td><td>secret of the <code>production</code> environment (apply job only)</td></tr>
</tbody>
</table>
<p>Why the plan token needs Zone:Read and not only DNS:Read: the Cloudflare provider usually looks a zone up by name (<code>zone</code> → <code>zone_id</code>) before reading records, and that lookup needs permission to read zones; if you pass <code>zone_id</code> directly you may not need it. I have not run this against a real Cloudflare account, so treat it as something you verify from the plan error, not a conclusion. Do not grant "Zone:Edit" to both just because finding the right read permission was tedious.</p>
<p>The repository-level read-only R2 key has a price: the state can hold secrets (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3</a>), and anyone with write access to the repo can read that key. Accept it only after you have checked that the state contains no secrets (or is encrypted); otherwise the plan on a PR must run behind a gate of its own. The Read &amp; Write key always stays in the environment.</p>
<p>Cloudflare lets you choose an expiry of <em>No expiration, 7 days, 30 days, 90 days, 1 year, Custom</em> and filter by IP address (Allow/Deny, per the page above). IP filtering suits self-hosted runners with a fixed IP; with GitHub-hosted runners you do not control the address, so do not rely on it. UI labels may change — always compare with the docs page. The token enters Terraform through the environment variable <code>CLOUDFLARE_API_TOKEN</code> (the provider reads it, lesson 2.3) and <strong>never</strong> through <code>.tf</code>, <code>.tfvars</code> or git history — as the workflows above do. The simulation "a narrow token loses only one zone when leaked" was done in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>; this lesson does not repeat it.</p>
<p>A narrow token still has a death date, and a death date at midnight on a Friday is one way to cause an incident. Terraform can <strong>warn ahead</strong> with a <code>check</code> block (available since 1.5; a failed check is only a warning, it does not block the plan). In <code>infra/main.tf</code> the token expiry is a variable; <code>plantimestamp()</code> is the plan time; <code>timecmp</code> compares two RFC 3339 instants:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "environment" {
  type = string
}

variable "zone_name" {
  type = string
}

variable "token_expires_on" {
  type        = string
  description = "Expiry (RFC 3339) of the Cloudflare token this environment uses"
}

locals {
  names = ["", "www.", "api."]
}

# Stands in for DNS records: terraform_data needs no provider and no token.
resource "terraform_data" "dns" {
  for_each = toset(local.names)
  input = {
    name = "&#36;{each.key}&#36;{var.zone_name}"
    env  = var.environment
  }
}

# A token that cannot be rotated by OIDC must at least raise an alarm before it dies.
check "token_not_expiring_soon" {
  assert {
    condition     = timecmp(var.token_expires_on, timeadd(plantimestamp(), "336h")) &gt; 0
    error_message = "The Cloudflare token expires within 14 days: rotate it before the next apply."
  }
}</code></pre>
<p>Run it three times with three sets of environment variables — exactly what CI would inject per environment: <code>dev</code>, <code>prod</code>, then <code>prod</code> with a token about to expire. One run on 09/12/2026 on the authoring machine (Terraform 1.5.7; only <code>terraform_data</code>, so no network and no token; some lines are trimmed by a filter in the script):</p>
<div class="out">$ terraform init
- terraform.io/builtin/terraform is built in to Terraform
Terraform has been successfully initialized!

$ CI environment "dev":  TF_VAR_environment=dev TF_VAR_zone_name=iac-lab.example terraform plan
+ env  = "dev"
          + name = "iac-lab.example"
          + env  = "dev"
          + name = "api.iac-lab.example"
          + env  = "dev"
          + name = "www.iac-lab.example"
Plan: 3 to add, 0 to change, 0 to destroy.

$ CI environment "prod": TF_VAR_environment=prod TF_VAR_zone_name=labflow.example terraform plan
+ env  = "prod"
          + name = "labflow.example"
          + env  = "prod"
          + name = "api.labflow.example"
          + env  = "prod"
          + name = "www.labflow.example"
Plan: 3 to add, 0 to change, 0 to destroy.

$ token expires 2026-12-20 (plan run on 2026-12-09): terraform plan
+ env  = "prod"
          + name = "labflow.example"
          + env  = "prod"
          + name = "api.labflow.example"
          + env  = "prod"
          + name = "www.labflow.example"
Plan: 3 to add, 0 to change, 0 to destroy.
Warning: Check block assertion failed
  34:     condition     = timecmp(var.token_expires_on, timeadd(plantimestamp(), "336h")) &gt; 0
    │ var.token_expires_on is "2026-12-20T00:00:00Z"
The Cloudflare token expires within 14 days: rotate it before the next apply.
</div>
<p>Same code, two results, because only the variables differ. The third run shows <code>Warning: Check block assertion failed</code> with the rotate-the-token message — because 2026-12-20 is only 11 days after the plan date, less than 14 days (336 hours). The date on your machine differs, so your result differs; that is by design.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine uses no Cloudflare account) — on your machine you should see:</strong> create two tokens in your test zone (lesson 0.1): one read-only (DNS:Read + Zone:Read), one edit-DNS, both with a 90-day expiry. With the read-only token, <code>terraform plan</code> works while <code>terraform apply</code> is refused by Cloudflare with a permission error (403/permission). <strong>Done when:</strong> you have proved "the read token cannot edit" with a real error on screen, then revoke the test tokens when finished. Then try removing Zone:Read from the read-only token: if <code>plan</code> fails with a permission error while looking up the zone, you have just seen why the table lists Zone:Read; if it does not fail (because you pass <code>zone_id</code> directly), record that. Do not widen permissions before you see a real error.</p></div>

<h3>Secrets per environment: the write key opens only past the gate</h3>
<p>GitHub has two places to put a secret. According to the docs (<a href="https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments" target="_blank" rel="noopener">Manage environments</a> and the Secrets page, read 09/12/2026):</p>
<div class="kv-grid">
<div class="kv"><span class="k">Repository secret</span><span class="v">Any job in the repo can use it; people with write access can read it (see above). Not passed to workflows run from a <em>fork</em> (except <code>GITHUB_TOKEN</code>).</span></div>
<div class="kv"><span class="k">Environment secret</span><span class="v">Only a job that names that environment gets it. If the environment requires reviewers, the job must wait for approval before it sees the secret. You can restrict which branches/tags may deploy.</span></div>
</div>
<p>What matters most: for a <code>pull_request</code> event, the workflow that runs is <strong>the version inside the PR</strong>. The person who opens the PR (if they have write access) can write any <code>run:</code> step in their job. If every secret is a repository secret, the first PR with a <code>curl</code> line that ships environment variables out ends the story — exactly the Codecov scenario. So: <em>repository secrets hold only what you can accept leaking</em> (read-only tokens); <em>write keys sit in an environment with a branch rule and a reviewer</em>. The script <code>moi-truong.mjs</code> simulates exactly that rule, reading the real <code>apply.yml</code> above to get each job's environment name. <strong>This is a SIMULATION</strong> (it ignores organization secrets, same-name precedence and approval timeouts):</p>
<pre><code class="language-javascript">// Who can see which secret? Usage: node moi-truong.mjs   (needs: npm i js-yaml@4)
import yaml from 'js-yaml';
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const store = {
  repo: ['CF_TOKEN_PLAN', 'R2_STATE_RO_ID', 'R2_STATE_RO_SECRET'],
  environments: { production: { secrets: ['CF_TOKEN_APPLY', 'R2_STATE_RW_ID', 'R2_STATE_RW_SECRET'], reviewers: true, branches: ['main'] } },
};
// A job sees a secret when: repo secret and the run is not from a fork;
// environment secret only if the job names that environment, the ref is allowed, and a reviewer approved.
// A job that names an environment but is blocked (branch rule) or still waiting for review has NOT started: it sees nothing.
function visible({ fork, ref, envName, approved }) {
  const out = [];
  const e = envName &amp;&amp; store.environments[envName];
  if (e &amp;&amp; !e.branches.includes(ref)) return '(bị chặn bởi luật nhánh, job không chạy)';
  if (e &amp;&amp; e.reviewers &amp;&amp; !approved) return '(job chưa chạy: chờ người duyệt)';
  if (!fork) out.push(...store.repo);
  if (e) out.push(...e.secrets);
  return out.length ? out.join(', ') : '(nothing)';
}
const wfApply = yaml.load(fs.readFileSync(path.join(here, 'moi/.github/workflows/apply.yml'), 'utf8'));
const envOfApply = wfApply.jobs.apply.environment.name;
const envOfPlan = wfApply.jobs.plan.environment?.name ?? null;
console.log('MÔ PHỎNG (không phải GitHub thật) — quy tắc theo tài liệu GitHub về secrets và deployment protection rules; bỏ qua org secret, ưu tiên cùng tên, thời hạn chờ duyệt');
console.log(&#96;apply.yml: job plan khai environment: &#36;{envOfPlan ?? '(không)'}; job apply khai environment: &#36;{envOfApply}&#92;n&#96;);
const cases = [
  ['PR from a branch of the same repo (plan.yml)', { fork: false, ref: 'refs/pull/7/merge', envName: null }],
  ['PR from a fork', { fork: true, ref: 'refs/pull/8/merge', envName: null }],
  ['push to main, job plan (apply.yml, no environment)', { fork: false, ref: 'main', envName: envOfPlan }],
  ['push to main, job apply, nobody approved yet', { fork: false, ref: 'main', envName: envOfApply, approved: false }],
  ['push to main, job apply, reviewer approved', { fork: false, ref: 'main', envName: envOfApply, approved: true }],
  ['evil branch edits workflow to say environment: production', { fork: false, ref: 'evil-branch', envName: 'production', approved: true }],
  ['evil branch, own workflow with no environment (write access)', { fork: false, ref: 'evil-branch', envName: null }],
];
for (const [name, c] of cases) console.log(&#96;&#36;{name.padEnd(62)} -&gt; &#36;{visible(c)}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub thật) — quy tắc theo tài liệu GitHub về secrets và deployment protection rules; bỏ qua org secret, ưu tiên cùng tên, thời hạn chờ duyệt
apply.yml: job plan khai environment: (không); job apply khai environment: production

PR from a branch of the same repo (plan.yml)                   -&gt; CF_TOKEN_PLAN, R2_STATE_RO_ID, R2_STATE_RO_SECRET
PR from a fork                                                 -&gt; (nothing)
push to main, job plan (apply.yml, no environment)             -&gt; CF_TOKEN_PLAN, R2_STATE_RO_ID, R2_STATE_RO_SECRET
push to main, job apply, nobody approved yet                   -&gt; (job chưa chạy: chờ người duyệt)
push to main, job apply, reviewer approved                     -&gt; CF_TOKEN_PLAN, R2_STATE_RO_ID, R2_STATE_RO_SECRET, CF_TOKEN_APPLY, R2_STATE_RW_ID, R2_STATE_RW_SECRET
evil branch edits workflow to say environment: production      -&gt; (bị chặn bởi luật nhánh, job không chạy)
evil branch, own workflow with no environment (write access)   -&gt; CF_TOKEN_PLAN, R2_STATE_RO_ID, R2_STATE_RO_SECRET</div>
<p>Read it row by row, and notice the words in parentheses — they are the point:</p>
<ul>
<li><strong>Row 3</strong> (the <code>plan</code> job of <code>apply.yml</code> on a push to <code>main</code>): this job names no environment, so it <em>runs at once, waiting for nobody</em>, and sees the repository secrets (plan token, read-only R2 key) — nothing more.</li>
<li><strong>Row 4</strong> (the <code>apply</code> job, nobody approved yet): <code>(job chưa chạy: chờ người duyệt)</code> — "job has not started: waiting for a reviewer". A job that has not started runs no step, sees no secret (not even repository ones) and cannot request an OIDC token yet. Do not read it as a job running with a few secrets.</li>
<li><strong>Row 5</strong> (after approval): only now do <code>CF_TOKEN_APPLY</code> and the read-write R2 key exist, and <code>sub</code> becomes <code>environment:production</code>.</li>
<li><strong>Row 6</strong>: a branch <code>evil-branch</code> edits the workflow to declare <code>environment: production</code> itself, but the environment's branch rule allows only <code>main</code> ⇒ <code>(bị chặn bởi luật nhánh, job không chạy)</code> — "blocked by the branch rule, the job does not run": no environment secrets, and no token with an <code>environment:production</code> <code>sub</code>. This is exactly what stops the "add <code>environment: production</code> to the PR" trick from the earlier section.</li>
<li><strong>Row 7</strong> (the same branch, but the workflow names <em>no</em> environment): it still sees every repository secret. An environment's gate cannot shield what lives outside it — that is why repository secrets may hold only what you can accept leaking. Row 2: a PR from a fork sees nothing.</li>
</ul>
<p>Declaring <code>environment: production</code> in a workflow does <strong>two things at once</strong>: it unlocks the environment's secrets <em>and</em> turns the <code>sub</code> claim into the <code>environment:production</code> form that the <code>labflow-apply</code> role demands. That is why both mechanisms (OIDC and environment secrets) hang on the same approval gate rather than being two separate systems.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — an environment with a nice name but no gate.</strong> An environment created without required reviewers and without a branch rule <em>protects nothing</em>: any branch that names it gets its secrets, and an AWS role that trusts <code>environment:production</code> is fooled along with it — this is the "add <code>environment: production</code> to the workflow inside a PR" trick from the OIDC section. After creating an environment, the first job is to open Settings and set reviewers and "Deployment branches" to <code>main</code> only. Which GitHub plan gives which feature for private repos — check the Manage environments page when you do this; working alone, the reviewer is yourself, but the branch rule is still worth setting.</p></div>

<h3>Run it step by step (on your machine)</h3>
<p>You do not have my <code>chay/</code> folder; build a practice folder and copy the files printed above. You need Node 22+, Terraform (1.5 or newer for <code>check</code>/<code>plantimestamp</code>), and optionally actionlint and gitleaks (install them from their official pages).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

# 1. Make a work folder and copy the files printed in this lesson into the same layout
mkdir -p iac-oidc/cu/.github/workflows iac-oidc/moi/.github/workflows iac-oidc/infra iac-oidc/aws
cd iac-oidc
npm init -y &gt; /dev/null
npm i js-yaml@4

# 2. Simulation: fake OIDC issuer and trust policies (port 20300 is free in this lesson)
node oidc-gia.mjs

# 3. Real checks (install actionlint and terraform from their official pages)
actionlint cu/.github/workflows/deploy.yml moi/.github/workflows/*.yml
terraform fmt -check -diff aws infra
# validate downloads the real AWS provider (no AWS account needed)
(cd aws &amp;&amp; terraform init -input=false &amp;&amp; terraform validate)

# 4. Inventory of credentials, before and after
node kiem-ke.mjs cu
node kiem-ke.mjs moi

# 5. Simulation: who sees which secret
node moi-truong.mjs

# 6. A fake key in a throw-away repo (needs gitleaks)
node gitleaks-demo.mjs

# 7. Same code, three environment settings (needs terraform 1.5 or newer)
cd infra
terraform init -input=false
TF_VAR_environment=dev TF_VAR_zone_name=iac-lab.example TF_VAR_token_expires_on=2027-03-01T00:00:00Z terraform plan -input=false
TF_VAR_environment=prod TF_VAR_zone_name=labflow.example TF_VAR_token_expires_on=2027-03-01T00:00:00Z terraform plan -input=false
# a token that dies in about 10 days (on Linux: date -u -d '+10 days' +%Y-%m-%dT00:00:00Z)
SOON=$(date -u -v+10d +%Y-%m-%dT00:00:00Z)
TF_VAR_environment=prod TF_VAR_zone_name=labflow.example TF_VAR_token_expires_on="$SOON" terraform plan -input=false</code></pre>
<p><strong>Step 6 (gitleaks):</strong> this part teaches what happens when a key <em>has</em> already entered the repo. The script <code>gitleaks-demo.mjs</code> creates a throw-away git repo, writes a <strong>fake</strong> AWS key built at run time (string concatenation in code, so this lesson contains no string shaped like a real key), commits, scans with gitleaks, then deletes the line and commits again to see whether it is clean:</p>
<pre><code class="language-javascript">// A throw-away repo with a fake key committed, then scanned by gitleaks. Usage: node gitleaks-demo.mjs
import { execFileSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'gl-'));
const sh = (cmd, args) =&gt; execFileSync(cmd, args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_CONFIG_GLOBAL: os.devNull } });
const pick = (alphabet, n) =&gt; Array.from({ length: n }, () =&gt; alphabet[randomInt(alphabet.length)]).join('');
try {
  sh('git', ['init', '-q', '-b', 'main']);
  sh('git', ['config', 'user.email', 'demo@example.invalid']);
  sh('git', ['config', 'user.name', 'demo']);
  // fake key built at run time so that no key-shaped string is ever written into the lesson
  const fake = ['AK', 'IA'].join('') + pick('ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', 16);
  fs.writeFileSync(path.join(repo, 'terraform.tfvars'), &#96;aws_access_key_id = "&#36;{fake}"&#92;n&#96;);
  sh('git', ['add', '.']);
  sh('git', ['commit', '-q', '-m', 'add tfvars']);
  try {
    execFileSync('gitleaks', ['detect', '--source', repo, '--redact', '--no-banner', '--no-color', '-v'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    console.log('gitleaks: không tìm thấy gì (exit 0)');
  } catch (e) {
    console.log(&#96;gitleaks exit code = &#36;{e.status}&#96;);
    console.log((e.stdout + e.stderr).split('&#92;n').filter((l) =&gt; !/^(Fingerprint|Date|Commit|Author|Email):/.test(l.trim()) &amp;&amp; l.trim()).join('&#92;n'));
  }
  // "delete the line" is not a cure: the key is still in history
  fs.writeFileSync(path.join(repo, 'terraform.tfvars'), '# removed&#92;n');
  sh('git', ['commit', '-qam', 'remove key']);
  try {
    execFileSync('gitleaks', ['detect', '--source', repo, '--redact', '--no-banner', '--no-color'], { stdio: ['ignore', 'pipe', 'pipe'] });
    console.log('sau khi xoá dòng: gitleaks không thấy gì');
  } catch (e) {
    console.log(&#96;sau khi xoá dòng và commit lại: gitleaks VẪN báo (exit &#36;{e.status}) — khoá còn trong lịch sử git&#96;);
  }
  const leaked = sh('git', ['log', '--all', '-p']).includes(fake);
  console.log(&#96;khoá còn trong git log -p: &#36;{leaked}&#96;);
} finally {
  fs.rmSync(repo, { recursive: true, force: true });
}</code></pre>
<p>The result of one run on the authoring machine (gitleaks 8.30.1; the Fingerprint/Commit/Author/Date lines are dropped; times and entropy change each run):</p>
<div class="out">gitleaks exit code = 1
Finding:     REDACTED
Secret:      REDACTED
RuleID:      aws-access-token
Entropy:     3.584184
File:        terraform.tfvars
Line:        1
2:34PM INF 1 commits scanned.
2:34PM INF scanned ~43 bytes (43 bytes) in 37.3ms
2:34PM WRN leaks found: 1
sau khi xoá dòng và commit lại: gitleaks VẪN báo (exit 1) — khoá còn trong lịch sử git
khoá còn trong git log -p: true</div>
<p>Two takeaways. One: gitleaks catches the key at the very first commit (rule <code>aws-access-token</code>, value masked with <code>--redact</code>). Two: <strong>deleting the line and committing again does not make the key disappear</strong> — it is still in history, gitleaks still reports it, <code>git log -p</code> still shows it. So the procedure for a leaked key is always: <strong>revoke first</strong> at the provider, create a new key, only then clean history if needed. Cleaning history without revoking merely hides evidence. This is also why narrow, expiring keys are cheaper: revoking a one-zone token takes 2 minutes and is not an incident.</p>
<p>The procedure when you suspect a leaked key, in exactly this order (reversing it is the most common mistake):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Revoke</div><div class="lz-nsub">Disable the key at the provider before anything else.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Create a new, narrower key</div><div class="lz-nsub">One job, one zone, with an expiry; store it as an environment secret.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Re-run plan</div><div class="lz-nsub">Prove the pipeline lives with the new key (no permission error).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Review the audit log</div><div class="lz-nsub">What did the old key do while it was exposed? Any unknown records (drift, lesson 6.2)?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Clean history (if needed)</div><div class="lz-nsub">The last step, and never a substitute for step 1.</div></div></div>
</div>
<p>The inventory script <code>kiem-ke.mjs</code> run in step 4 is <strong>this lesson's own</strong> script (it guesses a key's kind from the secret's name — a heuristic, not an official tool). It reads the old workflow (<code>cu/</code>: static AWS keys at workflow level, no environment, triggered on every <code>push</code> and <code>pull_request</code>) and the new workflows. Save the old workflow, the one to avoid, as <code>cu/.github/workflows/deploy.yml</code>:</p>
<pre><code class="language-yaml">name: terraform-deploy
on:
  push:
  pull_request:
env:
  AWS_ACCESS_KEY_ID: &#36;{{ secrets.AWS_ACCESS_KEY_ID }}
  AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.AWS_SECRET_ACCESS_KEY }}
  CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_API_TOKEN }}
jobs:
  deploy:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
      - run: terraform init -input=false
        working-directory: infra
      - run: terraform apply -auto-approve -input=false
        working-directory: infra</code></pre>
<p>And the script itself:</p>
<pre><code class="language-javascript">// Inventory of credentials used by workflows. Usage: node kiem-ke.mjs &lt;folder-with-.github&gt;   (needs: npm i js-yaml@4)
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const root = process.argv[2];
const dir = path.join(root, '.github/workflows');
const verdict = (name) =&gt; {
  if (name === 'GITHUB_TOKEN') return 'ok: auto-minted, dies with the job';
  if (/^AWS_(ACCESS_KEY_ID|SECRET_ACCESS_KEY)$/.test(name)) return 'LONG-LIVED cloud key -&gt; replace with OIDC';
  if (/^R2_STATE_RO/.test(name)) return 'static R2 key, read-only, one bucket -&gt; acceptable at repo level only if state holds no secrets';
  if (/^R2_/.test(name)) return 'static R2 key, read-write -&gt; environment only, one bucket, expiry';
  if (/CLOUDFLARE|^CF_/.test(name)) return 'static token -&gt; narrow scope + expiry + environment';
  return 'unknown -&gt; ask: how long does it live?';
};
console.log('Script của bài (heuristic tên bí mật), KHÔNG phải công cụ chính thức.');
for (const file of fs.readdirSync(dir).sort()) {
  const text = fs.readFileSync(path.join(dir, file), 'utf8');
  const wf = yaml.load(text);
  console.log(&#96;&#92;n&#36;{file}  (on: &#36;{Object.keys(wf.on).join(', ')})&#96;);
  const wfEnv = wf.env ? Object.keys(wf.env) : [];
  if (wfEnv.length) console.log(&#96;  env ở cấp WORKFLOW (mọi job, mọi bước đều thấy): &#36;{wfEnv.join(', ')}&#96;);
  for (const [id, job] of Object.entries(wf.jobs)) {
    const perms = job.permissions ?? wf.permissions ?? '(mặc định của kho)';
    const idToken = typeof perms === 'object' &amp;&amp; perms['id-token'] === 'write';
    const env = typeof job.environment === 'string' ? job.environment : job.environment?.name;
    const names = [...new Set([...JSON.stringify(job).matchAll(/secrets&#92;.([A-Z0-9_]+)/g)].map((m) =&gt; m[1]).concat(wfEnv.length ? [...JSON.stringify(wf.env).matchAll(/secrets&#92;.([A-Z0-9_]+)/g)].map((m) =&gt; m[1]) : []))];
    const applies = JSON.stringify(job).includes('terraform apply');
    console.log(&#96;  job &#36;{id}: environment=&#36;{env ?? '(none)'}  id-token=&#36;{idToken ? 'write' : 'no'}  runs apply=&#36;{applies}&#96;);
    for (const n of names) console.log(&#96;    secrets.&#36;{n.padEnd(22)} &#36;{verdict(n)}&#96;);
    if (applies &amp;&amp; !env) console.log('    !! apply không có environment: không có cổng duyệt, không giới hạn nhánh');
    if (JSON.stringify(job).includes('configure-aws-credentials') &amp;&amp; !idToken) console.log('    !! dùng action AWS mà thiếu id-token: write');
  }
}</code></pre>
<div class="out">=== cu
Script của bài (heuristic tên bí mật), KHÔNG phải công cụ chính thức.

deploy.yml  (on: push, pull_request)
  env ở cấp WORKFLOW (mọi job, mọi bước đều thấy): AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, CLOUDFLARE_API_TOKEN
  job deploy: environment=(none)  id-token=no  runs apply=true
    secrets.AWS_ACCESS_KEY_ID      LONG-LIVED cloud key -&gt; replace with OIDC
    secrets.AWS_SECRET_ACCESS_KEY  LONG-LIVED cloud key -&gt; replace with OIDC
    secrets.CLOUDFLARE_API_TOKEN   static token -&gt; narrow scope + expiry + environment
    !! apply không có environment: không có cổng duyệt, không giới hạn nhánh
=== moi
Script của bài (heuristic tên bí mật), KHÔNG phải công cụ chính thức.

apply-gcp.yml  (on: workflow_dispatch)
  job apply: environment=production  id-token=write  runs apply=true
    secrets.CF_TOKEN_APPLY         static token -&gt; narrow scope + expiry + environment

apply.yml  (on: push)
  job plan: environment=(none)  id-token=write  runs apply=false
    secrets.R2_STATE_RO_ID         static R2 key, read-only, one bucket -&gt; acceptable at repo level only if state holds no secrets
    secrets.R2_STATE_RO_SECRET     static R2 key, read-only, one bucket -&gt; acceptable at repo level only if state holds no secrets
    secrets.CF_TOKEN_PLAN          static token -&gt; narrow scope + expiry + environment
  job apply: environment=production  id-token=write  runs apply=true
    secrets.R2_STATE_RW_ID         static R2 key, read-write -&gt; environment only, one bucket, expiry
    secrets.R2_STATE_RW_SECRET     static R2 key, read-write -&gt; environment only, one bucket, expiry
    secrets.CF_TOKEN_APPLY         static token -&gt; narrow scope + expiry + environment

plan.yml  (on: pull_request)
  job plan: environment=(none)  id-token=write  runs apply=false
    secrets.R2_STATE_RO_ID         static R2 key, read-only, one bucket -&gt; acceptable at repo level only if state holds no secrets
    secrets.R2_STATE_RO_SECRET     static R2 key, read-only, one bucket -&gt; acceptable at repo level only if state holds no secrets
    secrets.CF_TOKEN_PLAN          static token -&gt; narrow scope + expiry + environment</div>
<p>Old version: three secrets at workflow level (every step sees them), one <code>apply</code> job with no environment ⇒ no approval gate, and it triggers on PRs too. New version: no AWS secret at all; Cloudflare tokens and R2 keys remain (already narrow), split into plan/apply — the read keys at repository level, the write keys in the <code>production</code> environment — and the script labels each one. This is what you do in <strong>Project milestone 11</strong> of LabFlow: run the inventory before and after, and put both in the PR.</p>

<h3>The attacker's corner: what OIDC stops, and what it does NOT</h3>
<ul>
<li><strong>Stops:</strong> a key leaked in a log or file is useless after minutes/hours because it dies by itself. An attacker who captures a malicious action (like tj-actions or the Codecov script) only gets the session that is alive right now, not a permanent key — there is no permanent key to take.</li>
<li><strong>Does NOT stop:</strong> an attacker who runs code <em>inside the legitimate job</em>. During the 15 minutes of the apply job's session, malicious code in the job uses exactly that role's power. OIDC narrows <em>time and place</em>; it does not replace least privilege on the role, nor pinning actions by SHA (the Secure use page recommends pinning actions to a full-length commit SHA).</li>
<li><strong>Does NOT stop:</strong> a sloppy trust policy (the star trap above). OIDC is only as safe as the <code>sub</code> string you write.</li>
<li><strong>The Ultralytics case (12/2024)</strong> (<a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">PyPI's analysis</a>): a supply-chain attack through taking over a GitHub Actions workflow and then a PyPI token; versions 8.3.41, 8.3.42, 8.3.45 and 8.3.46 were affected and removed; per PyPI it was not a vulnerability in PyPI. Lesson for you: a workflow is code with power; whoever can edit a workflow (even through a PR) makes the environment's approval gate the last line of defence.</li>
<li><strong>The classic trap: <code>pull_request_target</code>.</strong> Unlike <code>pull_request</code>, this event runs the workflow of the target branch <em>with</em> secrets and the ability to request <code>id-token</code>, even when the PR comes from a fork. If that workflow checks out and builds/runs the PR's code, a stranger who opens a PR from a fork runs their code next to your secrets and OIDC identity — exactly what "forks get no secrets" was meant to prevent. Rule: never use <code>pull_request_target</code> to check out or run PR code; let fork PRs use plain <code>pull_request</code> (no secrets). GitHub's <a href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">Secure use reference</a> spells out this risk.</li>
<li><strong>Plan on a PR runs the PR author's code</strong> (the <code>external</code> data source, arbitrary providers): so the plan identity must be read-only. Details are in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a>; this lesson supplies that "read-only identity".</li>
</ul>

<h3>For cuongthai.com: how it works today, and when this is worth it</h3>
<p>Today cuongthai.com's GitHub Actions only runs lint/typecheck, deploys with the script <code>deploy-nha.sh</code> from the home machine, and runtime secrets sit in <code>/opt/…/.env</code> on the VPS. That means <strong>CI holds no infrastructure key yet</strong> — that is the safe state of "one VPS + a script", and it is still enough as long as you have not moved <code>apply</code> into CI. Two places are worth asking the three questions: (1) which personal machine holds the R2 key and the Cloudflare token, with what expiry and what permission (the 10/10/2026 incident is the answer "too wide, in the wrong place"); (2) the weekly VPS disk-cleanup job needs <em>a way into the VPS</em> — that is a credential, and "does it need to outlive the job?" applies immediately. SSH to a plain VPS usually has no OIDC (lesson 6.3 said so bluntly), so the pragmatic answer is a narrow key: a dedicated account, a restricted command.</p>
<p>When this lesson's mechanisms become worth it: when (a) <code>apply</code> runs in CI, (b) two or more people push infrastructure code, or (c) there is a production environment laptops must not touch. The smallest sensible threshold for one person: a narrow Cloudflare token with an expiry, in an environment with a branch rule — a few minutes of work.</p>

<h3>How companies do it (and what a DevOps intern meets in week one)</h3>
<ul>
<li>CI holds no static cloud keys; the job's identity (OIDC / workload identity) is the default, and a static key needs a reason written in the PR.</li>
<li>Two identities for infrastructure: a read-only <code>plan</code> for PRs, a write-capable <code>apply</code> only for the main branch through an environment with reviewers.</li>
<li>Provider tokens without OIDC: one token, one job, one scope, with an expiry and an owner; a rotation schedule and a warning before expiry (like the <code>check</code> block above, or a calendar reminder).</li>
<li>Secret scanning (gitleaks or similar) in CI and pre-commit; a "leaked key" runbook: revoke → rotate → review audit logs → clean history.</li>
<li>On an outsourcing project (for example FPT Software) you usually <strong>inherit</strong> an existing pipeline. In week one an intern rarely creates roles; the real job is <strong>reading</strong>: does the workflow have <code>id-token: write</code>, what is <code>sub</code> in the policy, which secrets are repository-level and why, which keys expire soon. Being able to run the inventory above and ask "how long does this key live" is already a real contribution. The client may require Jenkins, GitLab CI or Azure DevOps — those platforms have their own way to the same idea (to be learned in depth in the <a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> and <a href="/courses/azure-devops">Azure DevOps</a> courses; secret scanning in pipelines in <a href="/courses/devsecops">DevSecOps</a>).</li>
</ul>

<h3>Interview questions you will get</h3>
<p><strong>1. (Intern/fresher) "Why should you not paste an AWS access key into GitHub secrets?"</strong><br>Model answer: that key never expires, anyone with write access to the repo or anyone who can inject code into one step of the job can read it, and once leaked it works from anywhere until someone revokes it. Replace it with OIDC: the job receives a short-lived key issued by the cloud after it checks the identity.<br>Follow-up: "So what does OIDC store?" — no secret, only <em>trust</em> (the trust policy) on the cloud side.<br>Common mistake: saying "because secrets leak in logs" and stopping — missing the key points <em>long-lived</em> and <em>wide permission</em>.</p>
<p><strong>2. (Intern/fresher) "Explain the <code>sub</code> claim and why a trust policy needs it."</strong><br>Model answer: <code>sub</code> says <em>who</em> is asking — the repo plus a context (branch, environment, pull request). The policy matches on it; a <code>*</code> opens it to every branch and PR.<br>Follow-up: "Two jobs in the same repo need different roles — how do you tell them apart?" — <code>pull_request</code> for the read role, <code>environment:production</code> for the write role.<br>Common mistake: forgetting <code>aud</code>, or thinking "the right repo is enough".</p>
<p><strong>3. (1–2 years) "Cloudflare has no OIDC. How do you grant Terraform access in CI?"</strong><br>Model answer: two one-zone tokens: read-only for plan, edit-DNS for apply; both with an expiry; apply sits in the secret of an environment with reviewers and a branch rule; a warning before expiry; the token reaches Terraform through an environment variable.<br>Follow-up: "Why is the plan token allowed at repository level?" — because it is read-only; a leak exposes configuration, not the power to edit; a deliberate trade-off.<br>Common mistake: one "All zones" token shared by everything.</p>
<p><strong>4. (3+ years) "Plan on a PR runs other people's code. How do you protect the pipeline?"</strong><br>Model answer: a read-only plan identity and no write secrets at repository level; forks get no secrets and <strong>never use <code>pull_request_target</code> to check out/run PR code</strong> (that event carries secrets and <code>id-token</code> even for fork PRs); apply only in an environment with a branch rule + reviewers; actions pinned by SHA; the apply role at least privilege with a short session; policy scanning before apply.<br>Follow-up: "Does OIDC save you if a malicious action runs in the apply job?" — not entirely: it only limits the window and place; the malicious code can still use the role's power during the session.<br>Common mistake: treating OIDC as a cure for everything, or using <code>pull_request_target</code> "for convenience" so fork PRs can run tests too.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build the practice folder and copy this lesson's files following "Run it step by step"; run <code>node oidc-gia.mjs</code> and confirm the matrix matches the lesson in shape (tokens change, ALLOW/DENY results do not).</li>
<li>In <code>oidc-gia.mjs</code>, change the <code>labflow-apply</code> policy to <code>StringLike</code> with <code>repo:labflow/infra:*</code> and run again. Note which rows flip from DENY to ALLOW.</li>
<li>Run <code>kiem-ke.mjs</code> on the real workflows of one of your repos (copy its <code>.github</code> folder to a scratch copy). List which secrets are long-lived keys.</li>
<li>Run Terraform with <code>TF_VAR_token_expires_on</code> set to 10 days from today and see the warning; change it to 60 days and see the warning disappear.</li>
</ol><p><strong>Done when:</strong> you can hand in (a) a before/after table for step 2 showing which extra tokens the write role now accepts, (b) your repo's inventory output with one proposed fix per long-lived key, (c) two Terraform runs, one with and one without <code>Warning: Check block assertion failed</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">OIDC (OpenID Connect)</span><span class="v">The job asks GitHub for a signed token; the cloud verifies the signature and exchanges it for a short-lived key.</span></div>
<div class="kv"><span class="k">Claim</span><span class="v">A field in the token such as <code>iss</code>, <code>aud</code>, <code>sub</code>, <code>exp</code>; trust policies match on them.</span></div>
<div class="kv"><span class="k">Trust policy</span><span class="v">The cloud-side rule saying which token may assume which role.</span></div>
<div class="kv"><span class="k">JWKS (JSON Web Key Set)</span><span class="v">Where the cloud fetches public keys to verify a token's signature.</span></div>
<div class="kv"><span class="k">Workload Identity Federation (GCP)</span><span class="v">GCP's name for exchanging an OIDC token for a service account's permissions.</span></div>
<div class="kv"><span class="k">Scoped token</span><span class="v">One job, one zone, with an expiry.</span></div>
<div class="kv"><span class="k">Environment secret</span><span class="v">Seen only by a job that names the environment, past the reviewers and the branch rule.</span></div>
<div class="kv"><span class="k">Revoke</span><span class="v">Disable a key at the provider; the first step when one leaks.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Once apply runs in CI, CI holds the infrastructure key; ask three questions of each key: who holds it, what can it do, how long does it live.</li>
<li>OIDC turns a stored key into a short session; two identities for Terraform: <code>pull_request</code> ⇒ read role, <code>environment:production</code> ⇒ write role — and the write role is safe only when the environment has a branch rule (<code>main</code>) and reviewers.</li>
<li>A trust policy is only as tight as the <code>sub</code> string you write: a <code>*</code> opens it to every branch and PR.</li>
<li>Cloudflare/R2 use static tokens: one job, one zone/bucket, an expiry, an environment variable, and a warning before expiry via a <code>check</code> block.</li>
<li>Write keys live in an environment with reviewers and a branch rule; repository secrets hold only what you can accept leaking.</li>
<li>Deleting a line from git does not delete the key from history: revoke first, clean later. OIDC cannot save you from malicious code inside a legitimate job.</li>
</ul>
<p>Further reading: the next lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3 — Atlantis and Terraform Cloud/HCP at a glance</a> looks at the same problem from a tool that runs plan/apply instead of GitHub Actions; IaC and secret scanning in the pipeline is in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">lesson 10.3</a>; secrets inside state in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>; putting it all into the rebuild pipeline in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">lesson 12.3</a>.</p>

<a class="link-card" href="https://docs.github.com/en/actions/concepts/security/openid-connect" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — OpenID Connect</span><span class="lc-sub">The OIDC concept in Actions: tokens, claims, and why it can replace stored keys.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — OIDC in AWS</span><span class="lc-sub">Step by step: provider, role and trust policy, with StringEquals and StringLike examples.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/fundamentals/api/get-started/create-token/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Create API token</span><span class="lc-sub">Permission templates, zone limits, expiry and IP filtering for a token.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/api/tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 — API tokens</span><span class="lc-sub">R2 permission levels and how to limit a state key to a bucket.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Least privilege, pinning actions by SHA, and the risks of secrets in workflows.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.2 · IaC trong CI/CD và GitOps</span>
<h2>Chìa khoá hạ tầng không được sống lâu hơn cái job dùng nó: OIDC, token Cloudflare một việc một zone, bí mật gắn theo environment</h2>
<p class="lead">Bài 11.1 đưa <code>terraform apply</code> lên CI. Từ giây phút đó, CI giữ trong tay thứ nguy hiểm nhất của cả hệ thống: <strong>chìa khoá sửa hạ tầng</strong>. Bài này dạy cách giữ chìa khoá ấy sao cho lộ ra cũng không thành thảm hoạ: <strong>OIDC</strong> (OpenID Connect — để job tự chứng minh danh tính và nhận khoá sống vài phút thay vì cất khoá sống mãi), <strong>token Cloudflare hẹp</strong> (chỉ quyền DNS của đúng một zone, có hạn dùng), và <strong>bí mật theo environment</strong> (khoá ghi chỉ mở khi qua cổng duyệt). Bạn sẽ tự chạy thật: một "nhà phát hành OIDC" giả với chữ ký thật để thấy token nào được nhận role nào, script kiểm kê khoá trong workflow, mô phỏng "ai nhìn thấy bí mật nào", Terraform đổi môi trường chỉ bằng biến, và gitleaks bắt một khoá lỡ commit.</p>

<h3>Vì sao: chìa khoá để dưới thảm chùi chân</h3>
<p>Hãy hình dung toà nhà có hai cách cho thợ vào sửa. Cách 1: đúc một chìa vạn năng, nhét dưới thảm chùi chân — ai biết chỗ đó, vào lúc nào cũng được, và chìa không bao giờ hết hạn. Cách 2: thợ đến quầy lễ tân, đưa giấy tờ, lễ tân kiểm rồi phát <strong>thẻ khách chỉ mở đúng một phòng, tự hết hạn sau vài phút</strong>. Khoá AWS dán vào GitHub secrets là cách 1. OIDC là cách 2.</p>
<p>Vì sao phải lo? Tài liệu chính thức của GitHub về dùng secrets an toàn (<a href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">Secure use reference</a>, đọc ngày 09/12/2026) nói thẳng: <em>bất kỳ ai có quyền ghi vào kho đều đọc được mọi secret cấp kho</em>. Nghĩa là "bí mật" của CI chỉ bí mật bằng độ tin cậy của mọi người có quyền ghi, mọi action của bên thứ ba trong job, và mọi dòng log. Hai sự cố công khai cho thấy chuyện này không lý thuyết:</p>
<ul>
<li><strong>Codecov, 2021</strong> (<a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">trang thông báo bảo mật chính thức</a>): script Bash Uploader bị sửa đổi để gửi biến môi trường của CI — nơi chứa bí mật — ra ngoài; khách hàng phải xoay (thay mới) toàn bộ bí mật CI. Bài học: <em>script tải từ internet chạy trong CI cùng chỗ với chìa khoá của bạn</em>.</li>
<li><strong>tj-actions/changed-files, 03/2025</strong> (<a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">GHSA-mrrh-fwg8-r2c3</a>, CVE-2025-30066): một action phổ biến bị chèn mã làm lộ bí mật trong log CI. Chi tiết sự cố đã có ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">bài AWS 1.6</a>; ở đây chỉ giữ ý: khoá nào <em>sống lâu</em> thì kẻ lấy được nó dùng được bao lâu cũng được.</li>
</ul>
<p>Với cuongthai.com, vết nứt cùng loại đã xảy ra một lần: <strong>10/10/2026</strong>, chạy test/dev ở máy cá nhân với khoá R2 thật ⇒ rác nằm trên bucket production, phải dọn tay 98 tệp. Khoá thật nằm ở nơi nó không nên ở thì sớm muộn có lệnh chạy nhầm nơi. Cách sửa lúc đó là hộp cát (sandbox) cho môi trường không phải production — một biện pháp <em>ở phía ứng dụng</em>. Bài này làm phần <em>ở phía chìa khoá</em>: chìa nào, mở gì, sống bao lâu.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions bài 6.3 — OIDC, và cái bí mật bạn thôi phải lưu</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">AWS bài 1.6 — Role cho máy: OIDC từ GitHub Actions</a>: job xin một JWT đã ký từ GitHub, cloud kiểm chữ ký rồi so claim <code>aud</code>/<code>sub</code> với chính sách tin cậy, và trả về khoá sống ngắn; thiếu <code>id-token: write</code> thì job không xin được token. Bài này không dạy lại cơ chế đó. Bài này dạy <strong>cách áp nó cho Terraform</strong> (hai danh tính: plan đọc, apply ghi), <strong>phần không-OIDC-được</strong> (Cloudflare, R2) và <strong>bí mật theo environment</strong>.</p></div>

<h3>Ba câu hỏi cho mọi thông tin xác thực trong CI</h3>
<p>Khi nhìn bất kỳ khoá/token nào trong pipeline, hỏi ba câu: <strong>(1) Ai cầm được nó?</strong> (job nào, nhánh nào, người nào) <strong>(2) Nó làm được gì?</strong> (phạm vi quyền) <strong>(3) Nó sống bao lâu?</strong> (hạn dùng). Khoá "tốt" có câu trả lời <em>hẹp</em> cho cả ba. Bảng dưới xếp các loại khoá bạn sẽ gặp:</p>
<table>
<thead><tr><th>Loại</th><th>Ai cầm</th><th>Làm được gì</th><th>Sống bao lâu</th></tr></thead>
<tbody>
<tr><td>Khoá AWS tĩnh (<code>AWS_ACCESS_KEY_ID</code> + secret)</td><td>mọi job/bước thấy secret</td><td>tuỳ quyền IAM của user</td><td>tới khi có người thu hồi</td></tr>
<tr><td>Token Cloudflare "rộng" (nhiều zone, nhiều quyền)</td><td>mọi job thấy secret</td><td>sửa mọi zone nó phủ</td><td>tới ngày hết hạn đặt lúc tạo (hoặc không bao giờ)</td></tr>
<tr><td>Token Cloudflare hẹp (một việc, một zone, có hạn)</td><td>chỉ job của environment gắn nó</td><td>chỉ DNS của một zone</td><td>7 ngày – 1 năm, bạn chọn</td></tr>
<tr><td>Phiên role qua OIDC</td><td>chỉ job có <code>sub</code> khớp chính sách tin cậy</td><td>đúng quyền của role đó</td><td>vài phút đến một giờ, tự chết</td></tr>
</tbody>
</table>
<p>Xếp thành một chiếc thang, từ tệ tới tốt. Mục tiêu của bài là đưa mỗi khoá của bạn lên được một bậc:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bậc 5 — OIDC</span><span class="lz-v">Không có gì để lưu. Job chứng minh danh tính, nhận phiên sống ngắn. (AWS, GCP, Azure, Vault…)</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 4 — token hẹp + có hạn + secret của environment</span><span class="lz-v">Khi nhà cung cấp chưa có OIDC (Cloudflare): một việc, một zone, có ngày chết, và chỉ job qua cổng duyệt mới thấy.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 3 — secret cấp kho, token hẹp</span><span class="lz-v">Mọi người có quyền ghi đọc được; chỉ chấp nhận cho khoá CHỈ-ĐỌC.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 2 — khoá rộng làm secret cấp kho</span><span class="lz-v">Phổ biến nhất trên mạng, nguy hiểm nhất khi lộ.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 1 — khoá nằm trong mã/tệp trong kho</span><span class="lz-v">Lộ ngay khi kho bị đọc; còn nằm mãi trong lịch sử git.</span></div>
</div>

<h3>OIDC cho Terraform: hai danh tính, không phải một</h3>
<p>Bài 11.1 đã tách hai job: <code>plan</code> (đọc) và <code>apply</code> (ghi). OIDC cho phép tách luôn <em>danh tính</em> của chúng, vì claim <code>sub</code> (subject — "ai đang xin") đổi theo ngữ cảnh job. Theo trang <a href="https://docs.github.com/en/actions/reference/security/oidc" target="_blank" rel="noopener">OIDC reference</a> của GitHub (đọc 09/12/2026):</p>
<table>
<thead><tr><th>Job chạy trong ngữ cảnh</th><th>Dạng <code>sub</code> (theo tài liệu)</th></tr></thead>
<tbody>
<tr><td>sự kiện <code>pull_request</code>, job KHÔNG khai environment</td><td><code>repo:ORG/REPO:pull_request</code></td></tr>
<tr><td>job khai <code>environment: production</code></td><td><code>repo:ORG/REPO:environment:production</code></td></tr>
<tr><td>push lên một nhánh</td><td><code>repo:ORG/REPO:ref:refs/heads/NHÁNH</code></td></tr>
</tbody>
</table>
<p>Chú ý chữ "chỉ khi job không khai environment": job vừa chạy từ PR vừa khai environment thì <code>sub</code> là dạng <code>environment</code>, không còn <code>pull_request</code>. (Kho tạo sau 15/07/2026 còn có thêm ID bất biến trong <code>sub</code> — bài GitHub Actions 6.3 đã đo; luôn in claim thật rồi mới viết chính sách.)</p>
<div class="callout warn"><p><strong>Cẩn thận — cái "tên environment" tự khai được.</strong> Người có quyền ghi chỉ cần thêm <code>environment: production</code> vào workflow <em>nằm trong PR của họ</em> là <code>sub</code> của job đó thành <code>repo:ORG/REPO:environment:production</code> — đúng chuỗi mà role <code>labflow-apply</code> tin. Vậy câu "mã trong PR không cầm được quyền ghi" chỉ đúng khi <strong>environment <code>production</code> có luật nhánh (chỉ <code>main</code>) và người duyệt</strong>: PR không đến từ <code>main</code> nên GitHub chặn job lại, token chưa kịp được cấp. Thiếu hai luật đó, hai danh tính ở dưới chỉ đẹp trên giấy. Mục "Bí mật theo environment" ở cuối bài làm kỹ phần cổng này; hãy đọc hai mục như một cặp.</p></div>
<p>Từ đó, thiết kế cho LabFlow:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR mở</span><span class="lz-t">plan chạy</span><span class="lz-d">Job không khai environment ⇒ <code>sub</code> = <code>…:pull_request</code> ⇒ chỉ nhận role <code>labflow-plan-ro</code> (chỉ đọc). Nếu PR tự khai environment thì cổng của environment chặn (khung trên).</span></div>
<div class="lz-step"><span class="lz-k">Merge vào main</span><span class="lz-t">apply chờ duyệt</span><span class="lz-d">Job khai <code>environment: production</code>, người duyệt bấm; <code>sub</code> = <code>…:environment:production</code>.</span></div>
<div class="lz-step"><span class="lz-k">Cloud kiểm</span><span class="lz-t">đổi token lấy phiên</span><span class="lz-d">Chữ ký đúng, chưa hết hạn, <code>aud</code> đúng, <code>sub</code> khớp ⇒ phiên role <code>labflow-apply</code> vài phút.</span></div>
<div class="lz-step"><span class="lz-k">Job xong</span><span class="lz-t">khoá tự chết</span><span class="lz-d">Không có gì để xoay, không có gì lộ lâu.</span></div>
</div>

<h3>Chạy thử 1: một "nhà phát hành OIDC" giả, chữ ký thật, trên 127.0.0.1</h3>
<p>Bạn không cần tài khoản AWS để thấy cloud quyết định thế nào. Script dưới dựng, trên máy bạn: (a) một cặp khoá RSA và một endpoint JWKS (JSON Web Key Set — danh sách khoá công khai để người nhận kiểm chữ ký; đọc kỹ ở <a href="/courses/authentication/learn?lessonSlug=auth-4-4-khoa-va-jwks">Authentication bài 4.4</a>), (b) tám token khác nhau, (c) ba "role" với chính sách tin cậy khác nhau, rồi in ma trận <em>token nào được nhận role nào</em>. <strong>Đây là MÔ PHỎNG:</strong> chữ ký RS256 và việc tải JWKS qua HTTP là thật (<code>node:crypto</code>, cổng 20300), còn "GitHub" và "AWS" là giả, và quy tắc <code>StringEquals</code>/<code>StringLike</code> do tôi viết theo tài liệu. Nó bỏ qua <code>nbf</code> và mọi claim ngoài <code>iss</code>/<code>aud</code>/<code>sub</code>/<code>exp</code>.</p>
<pre><code class="language-javascript">// Nhà phát hành OIDC giả + kiểm chính sách tin cậy phía cloud, tất cả trên 127.0.0.1. Dùng: node oidc-gia.mjs
import { generateKeyPairSync, createSign, createVerify, createPublicKey } from 'node:crypto';
import http from 'node:http';

const PORT = 20300;
const ISS = &#96;http://127.0.0.1:&#36;{PORT}&#96;; // GitHub thật: https://token.actions.githubusercontent.com
const b64u = (x) =&gt; Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');

// 1) "Nhà phát hành": một cặp khoá, và một endpoint JWKS chỉ phát nửa CÔNG KHAI.
const good = generateKeyPairSync('rsa', { modulusLength: 2048 });
const evil = generateKeyPairSync('rsa', { modulusLength: 2048 });
const KID = 'demo-key-1';
const jwks = { keys: [{ ...good.publicKey.export({ format: 'jwk' }), kid: KID, alg: 'RS256', use: 'sig' }] };

function sign(claims, key = good.privateKey, header = { alg: 'RS256', typ: 'JWT', kid: KID }) {
  const body = &#96;&#36;{b64u(header)}.&#36;{b64u(claims)}&#96;;
  const sig = createSign('RSA-SHA256').update(body).sign(key).toString('base64url');
  return &#96;&#36;{body}.&#36;{sig}&#96;;
}

// 2) "Đám mây": kiểm chữ ký (khoá công khai lấy từ JWKS), rồi đánh giá chính sách tin cậy.
async function assume(jwt, policy, now) {
  const [h, p, s] = jwt.split('.');
  const header = JSON.parse(Buffer.from(h, 'base64url'));
  const claims = JSON.parse(Buffer.from(p, 'base64url'));
  if (header.alg !== 'RS256') return 'DENY  alg is not RS256';
  const set = await (await fetch(&#96;&#36;{ISS}/.well-known/jwks&#96;)).json();
  const jwk = set.keys.find((k) =&gt; k.kid === header.kid);
  if (!jwk) return 'DENY  unknown kid';
  const ok = createVerify('RSA-SHA256').update(&#96;&#36;{h}.&#36;{p}&#96;).verify(createPublicKey({ key: jwk, format: 'jwk' }), Buffer.from(s, 'base64url'));
  if (!ok) return 'DENY  bad signature';
  if (claims.iss !== ISS) return 'DENY  iss not trusted';
  if (claims.exp &lt;= now) return 'DENY  token expired';
  if (claims.aud !== policy.aud) return 'DENY  aud mismatch';
  const rx = new RegExp(&#96;^&#36;{[].concat(policy.sub)[0].replace(/[.+^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;').replace(/&#92;*/g, '.*').replace(/&#92;?/g, '.')}$&#96;);
  const match = policy.op === 'StringLike' ? rx.test(claims.sub) : [].concat(policy.sub).includes(claims.sub);
  return match ? 'ALLOW' : 'DENY  sub mismatch';
}

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/.well-known/jwks') { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(jwks)); } else { res.statusCode = 404; res.end(); }
});
const timer = setTimeout(() =&gt; process.exit(2), 15000);
await new Promise((r) =&gt; server.listen(PORT, '127.0.0.1', r));
try {
  console.log('MÔ PHỎNG (không phải GitHub/AWS thật) — quy tắc theo tài liệu GitHub "Configuring OpenID Connect in Amazon Web Services" và điều kiện StringEquals/StringLike của IAM');
  console.log('Chữ ký RS256 + JWKS ở đây là THẬT (node:crypto, cổng 20300); nhà phát hành và "đám mây" là giả. Bỏ qua: nbf, claim khác ngoài iss/aud/sub/exp.');
  const now = Math.floor(Date.now() / 1000);
  const R = 'labflow/infra';
  const mk = (sub, extra = {}) =&gt; ({ iss: ISS, aud: 'sts.amazonaws.com', sub, repository: R, iat: now, exp: now + 300, ...extra });
  const tokens = [
    ['apply job, environment production', sign(mk(&#96;repo:&#36;{R}:environment:production&#96;, { environment: 'production', ref: 'refs/heads/main' }))],
    ['plan job on a pull request', sign(mk(&#96;repo:&#36;{R}:pull_request&#96;))],
    ['plan job on push to main (apply.yml)', sign(mk(&#96;repo:&#36;{R}:ref:refs/heads/main&#96;))],
    ['push to branch feature-x', sign(mk(&#96;repo:&#36;{R}:ref:refs/heads/feature-x&#96;))],
    ['token minted for another audience', sign(mk(&#96;repo:&#36;{R}:environment:production&#96;, { aud: 'sts.example.org' }))],
    ['expired token (issued 10 min ago)', sign(mk(&#96;repo:&#36;{R}:environment:production&#96;, { iat: now - 600, exp: now - 300 }))],
    ['signed with the attacker key (same kid)', sign(mk(&#96;repo:&#36;{R}:environment:production&#96;), evil.privateKey)],
    ['other repo, same environment name', sign(mk('repo:evil/infra:environment:production', { repository: 'evil/infra' }))],
  ];
  const roles = [
    ['labflow-apply', { aud: 'sts.amazonaws.com', op: 'StringEquals', sub: &#96;repo:&#36;{R}:environment:production&#96; }],
    ['labflow-plan-ro', { aud: 'sts.amazonaws.com', op: 'StringEquals', sub: [&#96;repo:&#36;{R}:pull_request&#96;, &#96;repo:&#36;{R}:ref:refs/heads/main&#96;] }],
    ['role-wildcard (BAD)', { aud: 'sts.amazonaws.com', op: 'StringLike', sub: &#96;repo:&#36;{R}:*&#96; }],
  ];
  const claims = JSON.parse(Buffer.from(tokens[0][1].split('.')[1], 'base64url'));
  console.log('&#92;nClaims của token đầu tiên (claims không phải bí mật; CHÍNH token thì có — không bao giờ in nó):');
  console.log(JSON.stringify(claims, null, 2));
  console.log(&#96;exp - iat = &#36;{claims.exp - claims.iat} giây&#92;n&#96;);
  console.log(['token ↓ / role →'.padEnd(42), ...roles.map(([n]) =&gt; n.padEnd(26))].join(''));
  for (const [name, jwt] of tokens) {
    const cells = [];
    for (const [, policy] of roles) cells.push((await assume(jwt, policy, now)).padEnd(26));
    console.log([name.padEnd(42), ...cells].join(''));
  }
} finally {
  clearTimeout(timer);
  server.close();
}</code></pre>
<p>Chạy <code>node oidc-gia.mjs</code> (đo trên máy soạn: macOS arm64, Node 26.8.1; máy bạn khác, và token đổi mỗi lần vì khoá sinh mới):</p>
<div class="out">MÔ PHỎNG (không phải GitHub/AWS thật) — quy tắc theo tài liệu GitHub "Configuring OpenID Connect in Amazon Web Services" và điều kiện StringEquals/StringLike của IAM
Chữ ký RS256 + JWKS ở đây là THẬT (node:crypto, cổng 20300); nhà phát hành và "đám mây" là giả. Bỏ qua: nbf, claim khác ngoài iss/aud/sub/exp.

Claims của token đầu tiên (claims không phải bí mật; CHÍNH token thì có — không bao giờ in nó):
{
  "iss": "http://127.0.0.1:20300",
  "aud": "sts.amazonaws.com",
  "sub": "repo:labflow/infra:environment:production",
  "repository": "labflow/infra",
  "iat": 1796802039,
  "exp": 1796802339,
  "environment": "production",
  "ref": "refs/heads/main"
}
exp - iat = 300 giây

token ↓ / role →                          labflow-apply             labflow-plan-ro           role-wildcard (BAD)       
apply job, environment production         ALLOW                     DENY  sub mismatch        ALLOW                     
plan job on a pull request                DENY  sub mismatch        ALLOW                     ALLOW                     
plan job on push to main (apply.yml)      DENY  sub mismatch        ALLOW                     ALLOW                     
push to branch feature-x                  DENY  sub mismatch        DENY  sub mismatch        ALLOW                     
token minted for another audience         DENY  aud mismatch        DENY  aud mismatch        DENY  aud mismatch        
expired token (issued 10 min ago)         DENY  token expired       DENY  token expired       DENY  token expired       
signed with the attacker key (same kid)   DENY  bad signature       DENY  bad signature       DENY  bad signature       
other repo, same environment name         DENY  sub mismatch        DENY  sub mismatch        DENY  sub mismatch        </div>
<p>Ba từ cần biết trước khi đọc ma trận:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>aud</code> (audience — token này dành cho ai)</span><span class="v">Tên bên nhận mà token nhắm tới; với AWS là <code>sts.amazonaws.com</code>. Token sinh cho bên khác thì AWS từ chối dù chữ ký đúng.</span></div>
<div class="kv"><span class="k"><code>kid</code> (key id — số hiệu khoá ký)</span><span class="v">Nằm ở phần đầu token, nói "tôi ký bằng khoá số mấy" để bên nhận tìm đúng khoá công khai trong JWKS. Kẻ tấn công có thể ghi bừa một <code>kid</code> hợp lệ, nhưng không có khoá riêng thì chữ ký vẫn sai.</span></div>
<div class="kv"><span class="k"><code>StringEquals</code> / <code>StringLike</code> (so khớp chuỗi)</span><span class="v"><code>StringEquals</code> đòi giống từng ký tự; <code>StringLike</code> cho phép <code>*</code> (khớp mọi chuỗi) và <code>?</code> (một ký tự) — nên <code>repo:ORG/REPO:*</code> khớp mọi nhánh, PR và environment.</span></div>
</div>
<p>Đọc ma trận theo từng hàng:</p>
<ul>
<li><strong>Hàng 1</strong> (job apply, environment production): chỉ <code>labflow-apply</code> nhận — đúng ý. Nó cũng lọt vào <code>role-wildcard</code>, vì chính sách ấy nhận gần như mọi thứ.</li>
<li><strong>Hàng 2</strong> (job plan trên PR): nhận <code>labflow-plan-ro</code>, bị <code>labflow-apply</code> từ chối vì <code>sub</code> khác. Đây là điều ta muốn: job plan của PR không cầm được quyền ghi. Nhưng đọc cho đúng: bảng chỉ cho thấy <em>token của job không khai environment</em>. Một PR tự khai <code>environment: production</code> sẽ sinh token khác (như hàng 1) — nó chỉ bị chặn nếu environment có luật nhánh (chỉ <code>main</code>) và người duyệt. Mô phỏng này không dựng cổng đó; mục cuối bài mới dựng.</li>
<li><strong>Hàng 3</strong> (job plan chạy khi push lên <code>main</code>, trong <code>apply.yml</code>): job này không khai environment nên <code>sub</code> là <code>…:ref:refs/heads/main</code>; vì thế <code>labflow-plan-ro</code> tin thêm đúng chuỗi này (xem <code>oidc-role.tf</code> bên dưới), còn <code>labflow-apply</code> từ chối.</li>
<li><strong>Hàng 4</strong> (push lên nhánh <code>feature-x</code>): hai role đúng từ chối, <code>role-wildcard</code> nhận ⇒ ai tạo nhánh tuỳ ý cũng thành chủ role.</li>
<li><strong>Hàng 5–7</strong>: sai <code>aud</code>, hết hạn, ký bằng khoá của kẻ tấn công (dù mạo cùng <code>kid</code>) — bị từ chối ở <em>cả ba</em> role, ở bước kiểm chữ ký/hạn/audience, trước cả khi đọc <code>sub</code>.</li>
<li><strong>Hàng 8</strong> (kho khác, cùng tên environment): <code>sub</code> chứa tên kho nên bị từ chối ở cả ba. Tên environment trùng nhau giữa hai kho là chuyện thường; chính vì <code>sub</code> luôn bắt đầu bằng <code>repo:ORG/REPO</code> nên không lẫn.</li>
</ul>
<p>Phần "claims" in ở đầu cho thấy payload của token chỉ là JSON đọc được. Trong mô phỏng này tôi đặt <code>exp - iat = 300</code> giây; con số 300 giây của token GitHub thật là số đã đo ở bài 6.3, không phải do bài này đo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chính sách "chạy được ngay" bằng dấu sao.</strong> Cột <code>role-wildcard (BAD)</code> chính là <code>repo:ORG/REPO:*</code> với <code>StringLike</code> — dạng hay gặp trên các bài blog "làm cho chạy". Tài liệu GitHub về OIDC trên AWS có ví dụ <code>StringLike</code> với <code>*</code> và tự mô tả nó cho phép <em>any branch, pull request merge branch, or environment</em> của kho. Với role chỉ-đọc thì có thể chấp nhận; với role <code>apply</code> thì đó là cửa mở cho mọi PR. Quy tắc: role ghi thì <code>StringEquals</code> trên <code>environment:production</code> (kèm luật nhánh của environment); role đọc có thể rộng hơn nhưng vẫn là đọc.</p></div>

<h3>Phía AWS bằng Terraform, và workflow dùng nó</h3>
<p>Chính sách tin cậy là mã, nên viết bằng Terraform như mọi thứ khác (bạn đã dùng AWS provider ở khoá <a href="/courses/cloud-aws">Cloud AWS</a>). Tệp <code>aws/oidc-role.tf</code> tạo hai role từ một vòng <code>for_each</code> — hai role, hai danh sách <code>sub</code> được tin (role đọc tin thêm nhánh <code>main</code> vì job plan của <code>apply.yml</code> chạy ở đó, hàng 3 ở trên):</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "&gt;= 5.81" # bản cũ hơn bắt buộc thumbprint_list trên OIDC provider
    }
  }
}

variable "github_repo" {
  type    = string
  default = "labflow/infra"
}

resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

locals {
  # Hai role, hai giá trị "sub" khác nhau: danh tính của một pull request KHÔNG phải danh tính của job production.
  roles = {
    # plan-ro: job của PR (plan.yml) và job plan chưa duyệt trên main (apply.yml)
    labflow-plan-ro = ["repo:&#36;{var.github_repo}:pull_request", "repo:&#36;{var.github_repo}:ref:refs/heads/main"]
    labflow-apply   = ["repo:&#36;{var.github_repo}:environment:production"]
  }
}

data "aws_iam_policy_document" "trust" {
  for_each = local.roles

  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = each.value
    }
  }
}

resource "aws_iam_role" "ci" {
  for_each = local.roles

  name                 = each.key
  assume_role_policy   = data.aws_iam_policy_document.trust[each.key].json
  max_session_duration = 3600
}</code></pre>
<p>Khối <code>required_providers</code> ở đầu tệp không phải trang trí: ở provider AWS cũ hơn 5.81, <code>aws_iam_openid_connect_provider</code> <em>bắt buộc</em> có <code>thumbprint_list</code>, thiếu thì <code>validate</code> lỗi. Tôi đã thử trên máy soạn: với <code>= 5.80.0</code> báo <code>The argument "thumbprint_list" is required</code>; với <code>&gt;= 5.81</code> (bản được cài là 6.75.0) thì <code>init</code> + <code>validate</code> + <code>fmt -check</code> đều qua (kết quả ở dưới). Tôi không chạy <code>apply</code> vì cần tài khoản AWS thật; các quyền gắn cho role — chỉ-đọc cho <code>labflow-plan-ro</code>, quyền sửa đúng thứ cần cho <code>labflow-apply</code> — bạn viết thêm theo <em>quyền tối thiểu</em>. Phía workflow, <code>apply.yml</code> làm đúng như bài 11.1 — "apply đúng cái plan đã duyệt": job <code>plan</code> (role đọc, không environment) lưu <code>tfplan</code> thành artifact, job <code>apply</code> (role ghi, environment <code>production</code>, chờ duyệt) tải đúng tệp đó, kiểm <code>sha256</code>, rồi <code>terraform apply tfplan</code>. <code>plan.yml</code> dùng role đọc ở job PR:</p>
<pre><code class="language-yaml">name: terraform-apply
on:
  push:
    branches:
      - main
    paths:
      - "infra/**"
permissions:
  contents: read
  id-token: write
concurrency:
  group: tf-apply-prod
  cancel-in-progress: false
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    # Không environment: job này chạy không cần duyệt, nên chỉ nhận danh tính đọc và khoá chỉ-đọc.
    runs-on: ubuntu-24.04
    outputs:
      exitcode: &#36;{{ steps.plan.outputs.exitcode }}
      sha256: &#36;{{ steps.plan.outputs.sha256 }}
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/labflow-plan-ro
          aws-region: ap-southeast-1
          role-duration-seconds: 900
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - name: Put the R2 state key in its own AWS profile
        env:
          R2_ID: &#36;{{ secrets.R2_STATE_RO_ID }}
          R2_SECRET: &#36;{{ secrets.R2_STATE_RO_SECRET }}
        run: |
          umask 077
          mkdir -p ~/.aws
          { echo '[r2-state]'; echo "aws_access_key_id = $R2_ID"; echo "aws_secret_access_key = $R2_SECRET"; } &gt; ~/.aws/credentials
      - run: terraform init -input=false
      - id: plan
        # -lock=false: khoá state chỉ-đọc không ghi được khoá; job apply sẽ khoá lúc apply.
        run: |
          set +e
          terraform plan -input=false -no-color -lock=false -detailed-exitcode -out=tfplan
          code=$?
          set -e
          echo "exitcode=$code" &gt;&gt; "$GITHUB_OUTPUT"
          if [ "$code" -eq 1 ]; then exit 1; fi
          echo "sha256=$(sha256sum tfplan | cut -d' ' -f1)" &gt;&gt; "$GITHUB_OUTPUT"
        env:
          CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_PLAN }}
      - run: |
          { echo '### Terraform plan chờ duyệt'; echo '&#96;&#96;&#96;'; terraform show -no-color tfplan; echo '&#96;&#96;&#96;'; } &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - uses: actions/upload-artifact@v4
        with:
          name: tfplan
          path: infra/tfplan
          retention-days: 1
  apply:
    # Chờ người duyệt; chỉ sau đó secret của environment và danh tính environment:production mới tồn tại.
    needs: plan
    if: needs.plan.outputs.exitcode == '2'
    runs-on: ubuntu-24.04
    environment:
      name: production
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/labflow-apply
          aws-region: ap-southeast-1
          role-duration-seconds: 900
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - name: Put the R2 state key in its own AWS profile
        env:
          R2_ID: &#36;{{ secrets.R2_STATE_RW_ID }}
          R2_SECRET: &#36;{{ secrets.R2_STATE_RW_SECRET }}
        run: |
          umask 077
          mkdir -p ~/.aws
          { echo '[r2-state]'; echo "aws_access_key_id = $R2_ID"; echo "aws_secret_access_key = $R2_SECRET"; } &gt; ~/.aws/credentials
      - run: terraform init -input=false
      - uses: actions/download-artifact@v4
        with:
          name: tfplan
          path: infra
      - env:
          EXPECTED: &#36;{{ needs.plan.outputs.sha256 }}
        run: echo "$EXPECTED  tfplan" | sha256sum --check
      - run: terraform apply -input=false -lock-timeout=5m tfplan
        env:
          CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_APPLY }}</code></pre>
<pre><code class="language-yaml">name: terraform-plan
on:
  pull_request:
    paths:
      - "infra/**"
permissions:
  contents: read
  id-token: write
jobs:
  plan:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/labflow-plan-ro
          aws-region: ap-southeast-1
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - name: Put the R2 state key in its own AWS profile
        env:
          R2_ID: &#36;{{ secrets.R2_STATE_RO_ID }}
          R2_SECRET: &#36;{{ secrets.R2_STATE_RO_SECRET }}
        run: |
          umask 077
          mkdir -p ~/.aws
          { echo '[r2-state]'; echo "aws_access_key_id = $R2_ID"; echo "aws_secret_access_key = $R2_SECRET"; } &gt; ~/.aws/credentials
      - run: terraform init -input=false
        working-directory: infra
      # -lock=false: khoá state chỉ-đọc không ghi được khoá (cùng lựa chọn như bài 11.1)
      - run: terraform plan -input=false -lock=false
        working-directory: infra
        env:
          CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_PLAN }}</code></pre>
<p>Bốn chi tiết đáng đọc kỹ. <strong>Một:</strong> <code>permissions: id-token: write</code> là quyền để <em>xin</em> token, không cho ghi gì vào kho. <strong>Hai:</strong> không có dòng <code>aws-access-key-id</code> nào; <code>role-duration-seconds: 900</code> rút phiên xuống 15 phút (mặc định của action là một giờ, như bài 1.6; 900 là mức thấp nhất STS cho phép theo tài liệu AWS — kiểm lại khi bạn dùng). <strong>Ba:</strong> job plan dùng <code>-lock=false</code> như bài 11.1 để khoá state chỉ-đọc không cần quyền ghi khoá; job apply mới là nơi giữ khoá (<code>-lock-timeout=5m</code>). Job plan trong <code>apply.yml</code> <em>không</em> khai environment nên chạy ngay khi push lên <code>main</code> — chỉ với danh tính đọc và khoá đọc; mọi thứ ghi nằm sau cổng duyệt. <strong>Bốn:</strong> nếu state ở R2, <code>terraform init</code> cần một khoá để đọc state, và job plan trên PR cũng cần (không có environment ⇒ không thấy secret của environment). Vì vậy workflow nhận hai cặp khoá R2: <code>R2_STATE_RO_*</code> ("Object Read only", cấp kho) cho plan, <code>R2_STATE_RW_*</code> ("Object Read &amp; Write", chỉ ở environment <code>production</code>) cho apply. Khoá R2 không đi qua <code>AWS_ACCESS_KEY_ID</code>, vì biến đó đã thuộc về phiên OIDC của AWS. Nó nằm trong một profile AWS riêng tên <code>r2-state</code>, và bạn thêm một dòng <code>profile = "r2-state"</code> vào khối <code>backend "s3"</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a> (khối đó cần Terraform 1.11 trở lên, nên ở đây dùng bản 1.17.3; Terraform có thể cảnh báo rằng profile được dùng thay cho biến môi trường, đó đúng là điều ta muốn). <strong>Đừng truyền khoá bằng <code>-backend-config=access_key=…</code></strong>: Terraform ghi các giá trị đó vào tệp plan, và <code>terraform apply tfplan</code> dùng cấu hình backend nằm trong tệp, không dùng cấu hình của lần <code>init</code> mới nhất. Khi đó job apply sẽ ghi state bằng khoá chỉ-đọc và bị từ chối <em>sau khi</em> đã sửa hạ tầng, còn khoá thì nằm dạng rõ trong artifact <code>tfplan</code>. Dùng profile thì tệp plan chỉ ghi cái tên <code>r2-state</code>; mỗi job đặt khoá của mình sau cái tên đó. Nếu state của bạn ở S3 thì cùng role OIDC này đọc/ghi state (xem <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-4-state">AWS 11.4</a>) và hai cặp khoá R2 biến mất.</p>
<p>Kiểm cú pháp workflow bằng actionlint thật (cả bản cũ lẫn bản mới, bản GCP ở mục sau), rồi <code>terraform fmt -check</code> và <code>terraform init</code> + <code>validate</code> với provider AWS thật (không cần tài khoản):</p>
<div class="out">== lab/cu/.github/workflows/deploy.yml
actionlint: sạch
== lab/moi/.github/workflows/apply-gcp.yml
actionlint: sạch
== lab/moi/.github/workflows/apply.yml
actionlint: sạch
== lab/moi/.github/workflows/plan.yml
actionlint: sạch</div>
<div class="out">fmt exit=0
- Installed hashicorp/aws v6.75.0 (signed by HashiCorp)
Terraform has been successfully initialized!
Success! The configuration is valid.
</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản AWS, và workflow không chạy được ngoài GitHub) — trên máy bạn, cần thấy:</strong> sau khi <code>terraform apply</code> tệp <code>oidc-role.tf</code> ở một tài khoản AWS thử và đẩy workflow lên kho thử có environment <code>production</code>, bước <code>configure-aws-credentials</code> thành công và log không in khoá nào; một PR sửa <code>infra/</code> chạy <code>plan.yml</code> xanh. Nếu kho thử tạo sau 15/07/2026 thì <code>sub</code> của nó có kèm ID, nên đặt <code>github_repo = "OWNER@OWNER-ID/REPO@REPO-ID"</code> trước khi apply (các số lấy từ claim thật); để dạng cũ <code>OWNER/REPO</code> thì cả hai role từ chối mọi job. <strong>Đạt khi:</strong> (a) trong một PR, đổi <code>role-to-assume</code> của <code>plan.yml</code> thành role ghi thì bước đăng nhập báo lỗi từ chối (vì <code>sub</code> của PR không khớp); (b) trong một PR khác, thêm <code>environment: production</code> vào job plan thì job bị chặn hoặc treo chờ duyệt chứ không chạy được tới bước <code>apply</code> — bằng chứng rằng role ghi không với tới được từ PR <em>vì cổng environment đã đặt đúng</em>. Nếu (b) lại chạy thẳng, environment của bạn chưa có luật nhánh/người duyệt: sửa trước khi làm gì tiếp.</p></div>

<h3>OIDC tới GCP: cùng ý, tên khác</h3>
<p>Google Cloud gọi cơ chế này là <strong>Workload Identity Federation</strong> (liên kết danh tính cho khối lượng công việc). Action chính thức <a href="https://github.com/google-github-actions/auth" target="_blank" rel="noopener">google-github-actions/auth</a> nhận hai đầu vào chính, <code>workload_identity_provider</code> và <code>service_account</code>. Tệp <code>apply-gcp.yml</code> (qua actionlint ở trên, các số trong đường dẫn là giá trị giả; ghi chú trong tệp nhắc điều kiện phải đặt trên <code>assertion.sub</code>):</p>
<pre><code class="language-yaml">name: terraform-apply-gcp
on:
  workflow_dispatch:
permissions:
  contents: read
  id-token: write
jobs:
  apply:
    runs-on: ubuntu-24.04
    environment:
      name: production
    steps:
      - uses: actions/checkout@v4
      # Attribute condition của provider phải ghim assertion.sub vào repo:ORG/REPO:environment:production
      # cho service account (ghi) này. Chỉ điều kiện assertion.repository thì mọi nhánh và PR của kho đều lọt vào.
      - uses: google-github-actions/auth@v2
        with:
          workload_identity_provider: projects/123456789012/locations/global/workloadIdentityPools/labflow-pool/providers/github
          service_account: labflow-apply@labflow-demo.iam.gserviceaccount.com
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: "1.17.3"
          terraform_wrapper: false
      - run: terraform init -input=false
        working-directory: infra
      - run: terraform apply -input=false -lock-timeout=5m
        working-directory: infra
        env:
          CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_APPLY }}</code></pre>
<p>Bảng đối chiếu để bạn đọc được một dự án dùng AWS hay GCP:</p>
<table>
<thead><tr><th>Ý</th><th>AWS</th><th>GCP</th></tr></thead>
<tbody>
<tr><td>Khai "tôi tin issuer của GitHub"</td><td>OIDC provider của IAM</td><td>provider trong workload identity pool</td></tr>
<tr><td>Danh tính được nhận</td><td>IAM role (có chính sách tin cậy)</td><td>service account (có binding cho phép mạo danh)</td></tr>
<tr><td>Điều kiện "chỉ kho này, chỉ ngữ cảnh này"</td><td><code>Condition</code> trên <code>aud</code>, <code>sub</code></td><td>attribute mapping + attribute condition trên <code>assertion.sub</code> (hoặc attribute đã map từ nó), ví dụ <code>assertion.sub == "repo:ORG/REPO:environment:production"</code> cho service account ghi; chỉ khớp <code>assertion.repository</code> là cửa mở cho mọi nhánh/PR của kho</td></tr>
<tr><td>Điều action cần biết</td><td><code>role-to-assume</code></td><td><code>workload_identity_provider</code> + <code>service_account</code></td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Google Cloud) — trên máy bạn, cần thấy:</strong> theo README của action <code>auth</code>, tạo pool và provider cho issuer <code>https://token.actions.githubusercontent.com</code>, đặt <em>attribute condition</em> trên <code>assertion.sub</code> (hoặc attribute bạn map từ nó) bằng <code>repo:ORG/REPO:environment:production</code> cho service account ghi, rồi cho service account vai trò mạo danh cho đúng nhóm danh tính đó. Đừng dừng ở điều kiện <code>assertion.repository</code>: nó cho <em>mọi nhánh và PR</em> của kho mạo danh service account apply — đúng lỗi dấu sao ở trên. (Với service account chỉ-đọc, điều kiện theo kho chấp nhận được.) <strong>Đạt khi:</strong> bước <code>auth</code> xanh trong job có environment <code>production</code> chạy từ <code>main</code>, còn cùng workflow chạy từ một nhánh khác hoặc từ một kho khác thì không nhận được quyền. Tên mục, cờ và vai trò chính xác: đọc README của action, đừng chép từ trí nhớ (kể cả trí nhớ của bài này).</p></div>

<h3>Cloudflare không (đổi OIDC lấy token) được: dùng token hẹp</h3>
<p>Điều khó chịu của chồng công nghệ cuongthai.com: phần lớn hạ tầng của bạn (DNS Cloudflare, R2, VPS) <strong>không phải AWS/GCP</strong>. Trang tạo token của Cloudflare (<a href="https://developers.cloudflare.com/fundamentals/api/get-started/create-token/" target="_blank" rel="noopener">Create API token</a>, đọc 09/12/2026) mô tả token <em>tĩnh</em>: chọn mẫu hoặc tự chọn quyền, chọn zone, chọn hạn dùng, lọc IP. Tôi không thấy trên trang đó cách đổi JWT của GitHub lấy token Cloudflare; nếu về sau Cloudflare thêm, bạn nên dùng — kiểm trang tài liệu của họ. Do vậy ở bậc này ta không thể "không lưu gì cả"; ta làm cho thứ lưu <strong>nhỏ nhất có thể</strong>:</p>
<table>
<thead><tr><th>Token</th><th>Quyền (theo giao diện Cloudflare)</th><th>Phạm vi</th><th>Hạn</th><th>Đặt ở</th></tr></thead>
<tbody>
<tr><td><code>CF_TOKEN_PLAN</code></td><td>DNS:Read + Zone:Read (giới hạn đúng zone)</td><td>đúng một zone</td><td>90 ngày</td><td>secret cấp kho (đọc được, chấp nhận vì chỉ-đọc)</td></tr>
<tr><td><code>CF_TOKEN_APPLY</code></td><td>DNS:Edit (mẫu "Edit zone DNS"), kèm Zone:Read nếu mẫu chưa có</td><td>đúng một zone</td><td>90 ngày</td><td>secret của environment <code>production</code></td></tr>
<tr><td><code>R2_STATE_RO_*</code></td><td>"Object Read only" (theo <a href="https://developers.cloudflare.com/r2/api/tokens/" target="_blank" rel="noopener">trang R2 tokens</a> có thể giới hạn theo bucket)</td><td>đúng bucket chứa state</td><td>có hạn</td><td>secret cấp kho — để plan trên PR chạy được <code>init</code>/đọc state</td></tr>
<tr><td><code>R2_STATE_RW_*</code></td><td>"Object Read &amp; Write"</td><td>đúng bucket chứa state</td><td>có hạn</td><td>secret của environment <code>production</code> (chỉ job apply)</td></tr>
</tbody>
</table>
<p>Vì sao token plan cần thêm Zone:Read chứ không chỉ DNS:Read: provider Cloudflare thường tra zone theo tên (<code>zone</code> → <code>zone_id</code>) trước khi đọc bản ghi, và việc tra đó cần quyền đọc zone; nếu bạn khai thẳng <code>zone_id</code> thì có thể không cần. Tôi chưa chạy với tài khoản Cloudflare thật nên đây là điều bạn tự kiểm bằng lỗi plan, không phải kết luận. Đừng cấp "Zone:Edit" cho cả hai chỉ vì lười tìm đúng quyền đọc.</p>
<p>Còn khoá R2 chỉ-đọc ở cấp kho thì có một cái giá: state có thể chứa bí mật (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">4.3</a>), và người có quyền ghi vào kho đọc được khoá đó. Chỉ chấp nhận khi bạn đã kiểm state không có bí mật (hoặc đã mã hoá); nếu không, plan trên PR phải chạy sau một cổng riêng. Khoá Read &amp; Write thì luôn ở environment.</p>
<p>Cloudflare cho chọn hạn <em>No expiration, 7 days, 30 days, 90 days, 1 year, Custom</em> và lọc địa chỉ IP (Allow/Deny, theo trang trên). Lọc IP hợp với runner tự dựng có IP cố định; với runner GitHub-hosted bạn không kiểm soát địa chỉ nên đừng dựa vào nó. Các tên mục có thể đổi theo giao diện — luôn đối chiếu trang tài liệu. Token đi vào Terraform qua biến môi trường <code>CLOUDFLARE_API_TOKEN</code> (provider đọc nó, bài 2.3), <strong>không bao giờ</strong> vào <code>.tf</code>, <code>.tfvars</code> hay lịch sử git — như workflow ở trên đã làm. Mô phỏng "token hẹp thì lộ chỉ mất một zone" đã làm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>; bài này không lặp lại.</p>
<p>Token hẹp vẫn có ngày chết, và ngày chết lúc nửa đêm thứ Sáu là một cách ăn sự cố. Terraform có thể <strong>kêu trước</strong> bằng khối <code>check</code> (có từ 1.5, kết quả sai chỉ là cảnh báo, không chặn plan). Trong <code>infra/main.tf</code>, hạn token là một biến; <code>plantimestamp()</code> là thời điểm plan; <code>timecmp</code> so hai mốc RFC 3339:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "environment" {
  type = string
}

variable "zone_name" {
  type = string
}

variable "token_expires_on" {
  type        = string
  description = "Expiry (RFC 3339) of the Cloudflare token this environment uses"
}

locals {
  names = ["", "www.", "api."]
}

# Đóng vai bản ghi DNS: terraform_data không cần provider và không cần token.
resource "terraform_data" "dns" {
  for_each = toset(local.names)
  input = {
    name = "&#36;{each.key}&#36;{var.zone_name}"
    env  = var.environment
  }
}

# Token không xoay được bằng OIDC thì ít nhất phải báo động trước khi chết.
check "token_not_expiring_soon" {
  assert {
    condition     = timecmp(var.token_expires_on, timeadd(plantimestamp(), "336h")) &gt; 0
    error_message = "The Cloudflare token expires within 14 days: rotate it before the next apply."
  }
}</code></pre>
<p>Chạy ba lần với ba bộ biến môi trường — đúng thứ CI sẽ tiêm vào theo từng environment: <code>dev</code>, <code>prod</code>, rồi <code>prod</code> với token sắp hết hạn. Một lần chạy ngày 09/12/2026 trên máy soạn (Terraform 1.5.7; chỉ dùng <code>terraform_data</code> nên không cần mạng, không cần token; một số dòng được lược bằng bộ lọc trong script):</p>
<div class="out">$ terraform init
- terraform.io/builtin/terraform is built in to Terraform
Terraform has been successfully initialized!

$ CI environment "dev":  TF_VAR_environment=dev TF_VAR_zone_name=iac-lab.example terraform plan
+ env  = "dev"
          + name = "iac-lab.example"
          + env  = "dev"
          + name = "api.iac-lab.example"
          + env  = "dev"
          + name = "www.iac-lab.example"
Plan: 3 to add, 0 to change, 0 to destroy.

$ CI environment "prod": TF_VAR_environment=prod TF_VAR_zone_name=labflow.example terraform plan
+ env  = "prod"
          + name = "labflow.example"
          + env  = "prod"
          + name = "api.labflow.example"
          + env  = "prod"
          + name = "www.labflow.example"
Plan: 3 to add, 0 to change, 0 to destroy.

$ token expires 2026-12-20 (plan run on 2026-12-09): terraform plan
+ env  = "prod"
          + name = "labflow.example"
          + env  = "prod"
          + name = "api.labflow.example"
          + env  = "prod"
          + name = "www.labflow.example"
Plan: 3 to add, 0 to change, 0 to destroy.
Warning: Check block assertion failed
  34:     condition     = timecmp(var.token_expires_on, timeadd(plantimestamp(), "336h")) &gt; 0
    │ var.token_expires_on is "2026-12-20T00:00:00Z"
The Cloudflare token expires within 14 days: rotate it before the next apply.
</div>
<p>Cùng một mã, hai kết quả vì chỉ khác biến. Lần ba hiện <code>Warning: Check block assertion failed</code> với thông điệp xoay token — vì ngày 2026-12-20 chỉ cách ngày plan 11 ngày, nhỏ hơn 14 ngày (336 giờ). Ngày chạy trên máy bạn khác nên kết quả khác; đó là đúng thiết kế.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng tài khoản Cloudflare) — trên máy bạn, cần thấy:</strong> tạo hai token ở zone thử của bạn (bài 0.1): một chỉ đọc (DNS:Read + Zone:Read), một sửa DNS, cả hai hạn 90 ngày. Với token chỉ-đọc, <code>terraform plan</code> chạy được còn <code>terraform apply</code> bị Cloudflare từ chối với lỗi quyền (403/permission). <strong>Đạt khi:</strong> bạn tự chứng minh được "token đọc không sửa được" bằng một lỗi thật trên màn hình, rồi thu hồi token thử khi xong. Rồi thử bỏ Zone:Read khỏi token chỉ-đọc: nếu <code>plan</code> báo lỗi quyền khi tra zone, bạn vừa thấy vì sao bảng ghi Zone:Read; nếu không lỗi (vì bạn đã khai <code>zone_id</code>), ghi lại điều đó. Đừng mở rộng quyền trước khi có lỗi thật.</p></div>

<h3>Bí mật theo environment: khoá ghi chỉ mở khi qua cổng</h3>
<p>GitHub có hai chỗ đặt secret. Theo tài liệu (<a href="https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments" target="_blank" rel="noopener">Manage environments</a> và trang Secrets, đọc 09/12/2026):</p>
<div class="kv-grid">
<div class="kv"><span class="k">Secret cấp kho (repository secret)</span><span class="v">Mọi job trong kho dùng được; người có quyền ghi đọc được (xem trên). Không truyền cho workflow chạy từ <em>fork</em> (trừ <code>GITHUB_TOKEN</code>).</span></div>
<div class="kv"><span class="k">Secret của environment</span><span class="v">Chỉ job khai đúng environment đó mới có. Nếu environment đòi người duyệt (required reviewers), job phải chờ duyệt xong mới thấy secret. Có thể giới hạn nhánh/thẻ được phép deploy.</span></div>
</div>
<p>Quan trọng nhất: với sự kiện <code>pull_request</code>, workflow chạy là <strong>bản nằm trong PR</strong>. Người mở PR (nếu có quyền ghi vào kho) viết được bước <code>run:</code> tuỳ ý trong job của họ. Nếu mọi secret là secret cấp kho thì PR đầu tiên có dòng <code>curl</code> gửi biến môi trường ra ngoài là hết chuyện — đúng kịch bản Codecov. Vì thế: <em>secret cấp kho chỉ chứa thứ lộ cũng chấp nhận được</em> (token chỉ-đọc); <em>khoá ghi nằm ở environment có luật nhánh và người duyệt</em>. Script <code>moi-truong.mjs</code> mô phỏng đúng quy tắc đó, đọc chính <code>apply.yml</code> ở trên để lấy tên environment của từng job. <strong>Đây là MÔ PHỎNG</strong> (bỏ qua secret cấp tổ chức, thứ tự ưu tiên khi trùng tên, thời hạn chờ duyệt):</p>
<pre><code class="language-javascript">// Ai nhìn thấy bí mật nào? Dùng: node moi-truong.mjs   (cần: npm i js-yaml@4)
import yaml from 'js-yaml';
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const store = {
  repo: ['CF_TOKEN_PLAN', 'R2_STATE_RO_ID', 'R2_STATE_RO_SECRET'],
  environments: { production: { secrets: ['CF_TOKEN_APPLY', 'R2_STATE_RW_ID', 'R2_STATE_RW_SECRET'], reviewers: true, branches: ['main'] } },
};
// Một job thấy bí mật khi: là secret cấp kho và lượt chạy không đến từ fork;
// secret của environment thì chỉ khi job khai đúng environment đó, nhánh được phép, và người duyệt đã duyệt.
// Job khai environment mà bị chặn (luật nhánh) hoặc còn chờ duyệt thì CHƯA chạy: không thấy gì cả.
function visible({ fork, ref, envName, approved }) {
  const out = [];
  const e = envName &amp;&amp; store.environments[envName];
  if (e &amp;&amp; !e.branches.includes(ref)) return '(bị chặn bởi luật nhánh, job không chạy)';
  if (e &amp;&amp; e.reviewers &amp;&amp; !approved) return '(job chưa chạy: chờ người duyệt)';
  if (!fork) out.push(...store.repo);
  if (e) out.push(...e.secrets);
  return out.length ? out.join(', ') : '(nothing)';
}
const wfApply = yaml.load(fs.readFileSync(path.join(here, 'moi/.github/workflows/apply.yml'), 'utf8'));
const envOfApply = wfApply.jobs.apply.environment.name;
const envOfPlan = wfApply.jobs.plan.environment?.name ?? null;
console.log('MÔ PHỎNG (không phải GitHub thật) — quy tắc theo tài liệu GitHub về secrets và deployment protection rules; bỏ qua org secret, ưu tiên cùng tên, thời hạn chờ duyệt');
console.log(&#96;apply.yml: job plan khai environment: &#36;{envOfPlan ?? '(không)'}; job apply khai environment: &#36;{envOfApply}&#92;n&#96;);
const cases = [
  ['PR from a branch of the same repo (plan.yml)', { fork: false, ref: 'refs/pull/7/merge', envName: null }],
  ['PR from a fork', { fork: true, ref: 'refs/pull/8/merge', envName: null }],
  ['push to main, job plan (apply.yml, no environment)', { fork: false, ref: 'main', envName: envOfPlan }],
  ['push to main, job apply, nobody approved yet', { fork: false, ref: 'main', envName: envOfApply, approved: false }],
  ['push to main, job apply, reviewer approved', { fork: false, ref: 'main', envName: envOfApply, approved: true }],
  ['evil branch edits workflow to say environment: production', { fork: false, ref: 'evil-branch', envName: 'production', approved: true }],
  ['evil branch, own workflow with no environment (write access)', { fork: false, ref: 'evil-branch', envName: null }],
];
for (const [name, c] of cases) console.log(&#96;&#36;{name.padEnd(62)} -&gt; &#36;{visible(c)}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub thật) — quy tắc theo tài liệu GitHub về secrets và deployment protection rules; bỏ qua org secret, ưu tiên cùng tên, thời hạn chờ duyệt
apply.yml: job plan khai environment: (không); job apply khai environment: production

PR from a branch of the same repo (plan.yml)                   -&gt; CF_TOKEN_PLAN, R2_STATE_RO_ID, R2_STATE_RO_SECRET
PR from a fork                                                 -&gt; (nothing)
push to main, job plan (apply.yml, no environment)             -&gt; CF_TOKEN_PLAN, R2_STATE_RO_ID, R2_STATE_RO_SECRET
push to main, job apply, nobody approved yet                   -&gt; (job chưa chạy: chờ người duyệt)
push to main, job apply, reviewer approved                     -&gt; CF_TOKEN_PLAN, R2_STATE_RO_ID, R2_STATE_RO_SECRET, CF_TOKEN_APPLY, R2_STATE_RW_ID, R2_STATE_RW_SECRET
evil branch edits workflow to say environment: production      -&gt; (bị chặn bởi luật nhánh, job không chạy)
evil branch, own workflow with no environment (write access)   -&gt; CF_TOKEN_PLAN, R2_STATE_RO_ID, R2_STATE_RO_SECRET</div>
<p>Đọc từng hàng, và chú ý chữ trong ngoặc — chúng là điểm sửa của bài:</p>
<ul>
<li><strong>Hàng 3</strong> (job <code>plan</code> của <code>apply.yml</code> khi push lên <code>main</code>): job này không khai environment nên <em>chạy ngay, không chờ ai</em> và thấy secret cấp kho (token plan, khoá R2 chỉ-đọc) — chỉ vậy.</li>
<li><strong>Hàng 4</strong> (job <code>apply</code>, chưa ai duyệt): <code>(job chưa chạy: chờ người duyệt)</code>. Job chưa khởi động thì không có bước nào chạy, không thấy secret nào (kể cả cấp kho) và cũng chưa xin được token OIDC. Đừng hiểu nhầm là job đã chạy với một ít secret.</li>
<li><strong>Hàng 5</strong> (sau khi duyệt): lúc này mới có <code>CF_TOKEN_APPLY</code> và khoá R2 đọc-ghi, và <code>sub</code> thành <code>environment:production</code>.</li>
<li><strong>Hàng 6</strong>: nhánh <code>evil-branch</code> sửa workflow để tự khai <code>environment: production</code>, nhưng luật nhánh của environment chỉ cho <code>main</code> ⇒ <code>(bị chặn bởi luật nhánh, job không chạy)</code>: không có secret của environment, cũng không có token <code>sub</code> kiểu <code>environment:production</code>. Đây chính là chỗ chặn cái mánh "thêm <code>environment: production</code> vào PR" ở mục trước.</li>
<li><strong>Hàng 7</strong> (cùng nhánh đó, nhưng workflow <em>không</em> khai environment): vẫn thấy toàn bộ secret cấp kho. Cổng của environment không che được thứ nằm ngoài nó — đó là lý do secret cấp kho chỉ được chứa thứ lộ cũng chấp nhận được. Hàng 2: PR từ fork không thấy gì.</li>
</ul>
<p>Khai <code>environment: production</code> trong workflow làm <strong>hai việc cùng lúc</strong>: mở secret của environment <em>và</em> đổi claim <code>sub</code> thành dạng <code>environment:production</code> mà role <code>labflow-apply</code> đòi. Đó là lý do cả hai cơ chế (OIDC và secret của environment) gắn vào cùng một cổng duyệt, không phải hai hệ thống rời nhau.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — environment có tên đẹp nhưng không có cổng.</strong> Một environment tạo ra mà không bật required reviewers và không đặt luật nhánh thì <em>không bảo vệ gì cả</em>: bất kỳ nhánh nào khai tên nó đều lấy được secret của nó, và role AWS tin <code>environment:production</code> cũng bị lừa theo — đây là mánh "thêm <code>environment: production</code> vào workflow trong PR" ở mục OIDC. Tạo environment xong, việc đầu tiên là vào Settings đặt người duyệt và "Deployment branches" chỉ <code>main</code>. Gói GitHub nào cho tính năng nào với kho riêng tư — kiểm trang Manage environments lúc bạn làm; làm một mình thì có người duyệt là chính bạn, nhưng luật nhánh vẫn đáng đặt.</p></div>

<h3>Chạy thử từng bước (làm trên máy bạn)</h3>
<p>Bạn không có thư mục <code>chay/</code> của tôi; tự dựng thư mục thử rồi chép các tệp đã in ở trên. Cần Node 22+, Terraform (bản 1.5 trở lên cho <code>check</code>/<code>plantimestamp</code>), tuỳ chọn actionlint và gitleaks (cài theo trang chính thức của chúng).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

# 1. Tạo thư mục làm việc và chép các tệp đã in trong bài vào đúng cấu trúc này
mkdir -p iac-oidc/cu/.github/workflows iac-oidc/moi/.github/workflows iac-oidc/infra iac-oidc/aws
cd iac-oidc
npm init -y &gt; /dev/null
npm i js-yaml@4

# 2. Mô phỏng: nhà phát hành OIDC giả và các chính sách tin cậy (cổng 20300 dành cho bài này)
node oidc-gia.mjs

# 3. Kiểm tra thật (cài actionlint và terraform theo trang chính thức)
actionlint cu/.github/workflows/deploy.yml moi/.github/workflows/*.yml
terraform fmt -check -diff aws infra
# validate tải provider AWS thật (không cần tài khoản AWS)
(cd aws &amp;&amp; terraform init -input=false &amp;&amp; terraform validate)

# 4. Kiểm kê thông tin xác thực, trước và sau
node kiem-ke.mjs cu
node kiem-ke.mjs moi

# 5. Mô phỏng: ai thấy bí mật nào
node moi-truong.mjs

# 6. Một khoá giả trong kho tạm (cần gitleaks)
node gitleaks-demo.mjs

# 7. Cùng một mã, ba bộ thiết lập environment (cần terraform 1.5 trở lên)
cd infra
terraform init -input=false
TF_VAR_environment=dev TF_VAR_zone_name=iac-lab.example TF_VAR_token_expires_on=2027-03-01T00:00:00Z terraform plan -input=false
TF_VAR_environment=prod TF_VAR_zone_name=labflow.example TF_VAR_token_expires_on=2027-03-01T00:00:00Z terraform plan -input=false
# một token chết sau khoảng 10 ngày (trên Linux: date -u -d '+10 days' +%Y-%m-%dT00:00:00Z)
SOON=$(date -u -v+10d +%Y-%m-%dT00:00:00Z)
TF_VAR_environment=prod TF_VAR_zone_name=labflow.example TF_VAR_token_expires_on="$SOON" terraform plan -input=false</code></pre>
<p><strong>Bước 6 (gitleaks):</strong> đây là phần dạy cái gì xảy ra khi khoá <em>đã</em> lỡ vào kho. Script <code>gitleaks-demo.mjs</code> tạo kho git tạm, ghi một khoá AWS <strong>giả</strong> dựng ra lúc chạy (ghép chuỗi bằng code, nên bài này không chứa một chuỗi nào đúng dạng khoá thật), commit, quét bằng gitleaks, rồi xoá dòng và commit lần nữa để xem có sạch không:</p>
<pre><code class="language-javascript">// Một kho tạm có commit khoá giả, rồi gitleaks quét. Dùng: node gitleaks-demo.mjs
import { execFileSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'gl-'));
const sh = (cmd, args) =&gt; execFileSync(cmd, args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_CONFIG_GLOBAL: os.devNull } });
const pick = (alphabet, n) =&gt; Array.from({ length: n }, () =&gt; alphabet[randomInt(alphabet.length)]).join('');
try {
  sh('git', ['init', '-q', '-b', 'main']);
  sh('git', ['config', 'user.email', 'demo@example.invalid']);
  sh('git', ['config', 'user.name', 'demo']);
  // khoá giả dựng ra lúc chạy, để không chuỗi nào có hình dạng khoá thật bị ghi vào bài
  const fake = ['AK', 'IA'].join('') + pick('ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', 16);
  fs.writeFileSync(path.join(repo, 'terraform.tfvars'), &#96;aws_access_key_id = "&#36;{fake}"&#92;n&#96;);
  sh('git', ['add', '.']);
  sh('git', ['commit', '-q', '-m', 'add tfvars']);
  try {
    execFileSync('gitleaks', ['detect', '--source', repo, '--redact', '--no-banner', '--no-color', '-v'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    console.log('gitleaks: không tìm thấy gì (exit 0)');
  } catch (e) {
    console.log(&#96;gitleaks exit code = &#36;{e.status}&#96;);
    console.log((e.stdout + e.stderr).split('&#92;n').filter((l) =&gt; !/^(Fingerprint|Date|Commit|Author|Email):/.test(l.trim()) &amp;&amp; l.trim()).join('&#92;n'));
  }
  // "xoá dòng" không phải thuốc chữa: khoá vẫn còn trong lịch sử
  fs.writeFileSync(path.join(repo, 'terraform.tfvars'), '# removed&#92;n');
  sh('git', ['commit', '-qam', 'remove key']);
  try {
    execFileSync('gitleaks', ['detect', '--source', repo, '--redact', '--no-banner', '--no-color'], { stdio: ['ignore', 'pipe', 'pipe'] });
    console.log('sau khi xoá dòng: gitleaks không thấy gì');
  } catch (e) {
    console.log(&#96;sau khi xoá dòng và commit lại: gitleaks VẪN báo (exit &#36;{e.status}) — khoá còn trong lịch sử git&#96;);
  }
  const leaked = sh('git', ['log', '--all', '-p']).includes(fake);
  console.log(&#96;khoá còn trong git log -p: &#36;{leaked}&#96;);
} finally {
  fs.rmSync(repo, { recursive: true, force: true });
}</code></pre>
<p>Kết quả một lần chạy trên máy soạn (gitleaks 8.30.1; các dòng Fingerprint/Commit/Author/Date bị lược; thời gian và entropy đổi mỗi lần):</p>
<div class="out">gitleaks exit code = 1
Finding:     REDACTED
Secret:      REDACTED
RuleID:      aws-access-token
Entropy:     3.584184
File:        terraform.tfvars
Line:        1
2:34PM INF 1 commits scanned.
2:34PM INF scanned ~43 bytes (43 bytes) in 37.3ms
2:34PM WRN leaks found: 1
sau khi xoá dòng và commit lại: gitleaks VẪN báo (exit 1) — khoá còn trong lịch sử git
khoá còn trong git log -p: true</div>
<p>Hai điều rút ra. Một: gitleaks bắt được khoá ngay ở commit đầu (rule <code>aws-access-token</code>, đã che giá trị bằng <code>--redact</code>). Hai: <strong>xoá dòng rồi commit lại không làm khoá biến mất</strong> — nó còn trong lịch sử, gitleaks vẫn báo, <code>git log -p</code> vẫn thấy. Do đó quy trình khi lộ khoá luôn là: <strong>thu hồi (revoke) trước</strong> ở nhà cung cấp, tạo khoá mới, rồi mới dọn lịch sử nếu cần. Dọn lịch sử mà không thu hồi chỉ là giấu bằng chứng. Đó cũng là lý do khoá hẹp, có hạn rẻ hơn: thu hồi một token một-zone là việc 2 phút, không phải sự cố.</p>
<p>Quy trình khi nghi ngờ lộ khoá, theo đúng thứ tự (đảo thứ tự là lỗi phổ biến nhất):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Thu hồi (revoke)</div><div class="lz-nsub">Vô hiệu khoá ở nhà cung cấp trước mọi việc khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tạo khoá mới, hẹp hơn</div><div class="lz-nsub">Một việc, một zone, có hạn; đặt vào secret của environment.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy lại plan</div><div class="lz-nsub">Chứng minh pipeline sống với khoá mới (plan không lỗi quyền).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rà nhật ký audit</div><div class="lz-nsub">Khoá cũ đã làm gì trong khoảng nó lộ? Có bản ghi lạ không (bài drift 6.2)?</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Dọn lịch sử (nếu cần)</div><div class="lz-nsub">Việc cuối, và không bao giờ thay cho bước 1.</div></div></div>
</div>
<p>Script kiểm kê <code>kiem-ke.mjs</code> chạy ở bước 4 là script <strong>của riêng bài này</strong> (đoán loại khoá theo tên bí mật — heuristic, không phải công cụ chính thức). Nó đọc workflow cũ (<code>cu/</code>, khoá AWS tĩnh ở cấp workflow, không environment, chạy trên mọi <code>push</code> và <code>pull_request</code>) và workflow mới. Lưu workflow cũ, bản nên tránh, thành <code>cu/.github/workflows/deploy.yml</code>:</p>
<pre><code class="language-yaml">name: terraform-deploy
on:
  push:
  pull_request:
env:
  AWS_ACCESS_KEY_ID: &#36;{{ secrets.AWS_ACCESS_KEY_ID }}
  AWS_SECRET_ACCESS_KEY: &#36;{{ secrets.AWS_SECRET_ACCESS_KEY }}
  CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CLOUDFLARE_API_TOKEN }}
jobs:
  deploy:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
      - run: terraform init -input=false
        working-directory: infra
      - run: terraform apply -auto-approve -input=false
        working-directory: infra</code></pre>
<p>Còn đây là script:</p>
<pre><code class="language-javascript">// Kiểm kê thông tin xác thực mà workflow dùng. Dùng: node kiem-ke.mjs &lt;thư-mục-chứa-.github&gt;   (cần: npm i js-yaml@4)
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const root = process.argv[2];
const dir = path.join(root, '.github/workflows');
const verdict = (name) =&gt; {
  if (name === 'GITHUB_TOKEN') return 'ok: auto-minted, dies with the job';
  if (/^AWS_(ACCESS_KEY_ID|SECRET_ACCESS_KEY)$/.test(name)) return 'LONG-LIVED cloud key -&gt; replace with OIDC';
  if (/^R2_STATE_RO/.test(name)) return 'static R2 key, read-only, one bucket -&gt; acceptable at repo level only if state holds no secrets';
  if (/^R2_/.test(name)) return 'static R2 key, read-write -&gt; environment only, one bucket, expiry';
  if (/CLOUDFLARE|^CF_/.test(name)) return 'static token -&gt; narrow scope + expiry + environment';
  return 'unknown -&gt; ask: how long does it live?';
};
console.log('Script của bài (heuristic tên bí mật), KHÔNG phải công cụ chính thức.');
for (const file of fs.readdirSync(dir).sort()) {
  const text = fs.readFileSync(path.join(dir, file), 'utf8');
  const wf = yaml.load(text);
  console.log(&#96;&#92;n&#36;{file}  (on: &#36;{Object.keys(wf.on).join(', ')})&#96;);
  const wfEnv = wf.env ? Object.keys(wf.env) : [];
  if (wfEnv.length) console.log(&#96;  env ở cấp WORKFLOW (mọi job, mọi bước đều thấy): &#36;{wfEnv.join(', ')}&#96;);
  for (const [id, job] of Object.entries(wf.jobs)) {
    const perms = job.permissions ?? wf.permissions ?? '(mặc định của kho)';
    const idToken = typeof perms === 'object' &amp;&amp; perms['id-token'] === 'write';
    const env = typeof job.environment === 'string' ? job.environment : job.environment?.name;
    const names = [...new Set([...JSON.stringify(job).matchAll(/secrets&#92;.([A-Z0-9_]+)/g)].map((m) =&gt; m[1]).concat(wfEnv.length ? [...JSON.stringify(wf.env).matchAll(/secrets&#92;.([A-Z0-9_]+)/g)].map((m) =&gt; m[1]) : []))];
    const applies = JSON.stringify(job).includes('terraform apply');
    console.log(&#96;  job &#36;{id}: environment=&#36;{env ?? '(none)'}  id-token=&#36;{idToken ? 'write' : 'no'}  runs apply=&#36;{applies}&#96;);
    for (const n of names) console.log(&#96;    secrets.&#36;{n.padEnd(22)} &#36;{verdict(n)}&#96;);
    if (applies &amp;&amp; !env) console.log('    !! apply không có environment: không có cổng duyệt, không giới hạn nhánh');
    if (JSON.stringify(job).includes('configure-aws-credentials') &amp;&amp; !idToken) console.log('    !! dùng action AWS mà thiếu id-token: write');
  }
}</code></pre>
<div class="out">=== cu
Script của bài (heuristic tên bí mật), KHÔNG phải công cụ chính thức.

deploy.yml  (on: push, pull_request)
  env ở cấp WORKFLOW (mọi job, mọi bước đều thấy): AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, CLOUDFLARE_API_TOKEN
  job deploy: environment=(none)  id-token=no  runs apply=true
    secrets.AWS_ACCESS_KEY_ID      LONG-LIVED cloud key -&gt; replace with OIDC
    secrets.AWS_SECRET_ACCESS_KEY  LONG-LIVED cloud key -&gt; replace with OIDC
    secrets.CLOUDFLARE_API_TOKEN   static token -&gt; narrow scope + expiry + environment
    !! apply không có environment: không có cổng duyệt, không giới hạn nhánh
=== moi
Script của bài (heuristic tên bí mật), KHÔNG phải công cụ chính thức.

apply-gcp.yml  (on: workflow_dispatch)
  job apply: environment=production  id-token=write  runs apply=true
    secrets.CF_TOKEN_APPLY         static token -&gt; narrow scope + expiry + environment

apply.yml  (on: push)
  job plan: environment=(none)  id-token=write  runs apply=false
    secrets.R2_STATE_RO_ID         static R2 key, read-only, one bucket -&gt; acceptable at repo level only if state holds no secrets
    secrets.R2_STATE_RO_SECRET     static R2 key, read-only, one bucket -&gt; acceptable at repo level only if state holds no secrets
    secrets.CF_TOKEN_PLAN          static token -&gt; narrow scope + expiry + environment
  job apply: environment=production  id-token=write  runs apply=true
    secrets.R2_STATE_RW_ID         static R2 key, read-write -&gt; environment only, one bucket, expiry
    secrets.R2_STATE_RW_SECRET     static R2 key, read-write -&gt; environment only, one bucket, expiry
    secrets.CF_TOKEN_APPLY         static token -&gt; narrow scope + expiry + environment

plan.yml  (on: pull_request)
  job plan: environment=(none)  id-token=write  runs apply=false
    secrets.R2_STATE_RO_ID         static R2 key, read-only, one bucket -&gt; acceptable at repo level only if state holds no secrets
    secrets.R2_STATE_RO_SECRET     static R2 key, read-only, one bucket -&gt; acceptable at repo level only if state holds no secrets
    secrets.CF_TOKEN_PLAN          static token -&gt; narrow scope + expiry + environment</div>
<p>Bản cũ: ba secret ở cấp workflow (mọi bước thấy), một job <code>apply</code> không có environment ⇒ không cổng duyệt, kích hoạt cả trên PR. Bản mới: phần AWS không còn secret nào; còn token Cloudflare và khoá R2 (đã hẹp), tách đôi theo plan/apply — hai khoá đọc ở cấp kho, hai khoá ghi ở environment <code>production</code>, và script gắn nhãn từng khoá. Đây là thứ bạn làm ở <strong>Mốc dự án 11</strong> của LabFlow: chạy kiểm kê trước và sau, ghi vào PR.</p>

<h3>Góc kẻ xấu: OIDC chặn được gì, KHÔNG chặn được gì</h3>
<ul>
<li><strong>Chặn:</strong> khoá bị lộ trong log hay tệp thì vô dụng sau vài phút/giờ, vì nó tự chết. Kẻ chiếm được một action độc (như tj-actions hay script Codecov) chỉ lấy được phiên đang sống, không lấy được khoá vĩnh viễn nào vì không có khoá nào để lấy.</li>
<li><strong>KHÔNG chặn:</strong> kẻ chạy được mã <em>ngay trong job đang hợp lệ</em>. Trong 15 phút phiên của job apply, mã độc trong job dùng đúng quyền của role đó. OIDC thu hẹp <em>thời gian và nơi</em>, không thay quyền tối thiểu của role và không thay việc ghim action theo SHA (trang Secure use khuyên ghim action vào full-length commit SHA).</li>
<li><strong>KHÔNG chặn:</strong> chính sách tin cậy viết cẩu thả (bẫy dấu sao ở trên). OIDC chỉ an toàn bằng chuỗi <code>sub</code> bạn viết.</li>
<li><strong>Vụ Ultralytics (12/2024)</strong> (<a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">phân tích của PyPI</a>): tấn công chuỗi cung ứng qua việc chiếm workflow GitHub Actions rồi token PyPI; các bản 8.3.41, 8.3.42, 8.3.45, 8.3.46 bị ảnh hưởng và đã gỡ; theo PyPI đó không phải lỗ hổng của PyPI. Bài học cho bạn: workflow là mã có quyền; ai sửa được workflow (kể cả qua PR) thì cổng duyệt của environment mới là chốt cuối.</li>
<li><strong>Cạm bẫy cổ điển: <code>pull_request_target</code>.</strong> Khác <code>pull_request</code>, sự kiện này chạy workflow của nhánh đích, <em>có</em> secret và có thể xin <code>id-token</code>, kể cả khi PR đến từ fork. Nếu workflow ấy <code>checkout</code> rồi build/chạy mã của PR thì kẻ lạ mở một PR từ fork là chạy được mã của họ cùng với secret và danh tính OIDC của bạn — chính cái mà "fork không nhận secret" định chặn. Quy tắc: không dùng <code>pull_request_target</code> để checkout hay chạy mã PR; PR từ fork cứ dùng <code>pull_request</code> (không secret). Trang <a href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">Secure use reference</a> của GitHub nêu rõ rủi ro này.</li>
<li><strong>Plan trên PR chạy mã của tác giả PR</strong> (data source <code>external</code>, provider tuỳ ý): vì thế danh tính plan phải chỉ-đọc. Chi tiết đã nói ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a>; bài này cung cấp phần "danh tính chỉ-đọc" đó.</li>
</ul>

<h3>Với cuongthai.com: hôm nay thế nào, và khi nào mới đáng</h3>
<p>Hiện tại GitHub Actions của cuongthai.com chỉ chạy lint/typecheck, deploy bằng script <code>deploy-nha.sh</code> từ máy nhà, và bí mật runtime nằm ở <code>/opt/…/.env</code> trên VPS. Nghĩa là <strong>CI chưa giữ chìa khoá hạ tầng nào</strong> — đó là trạng thái an toàn của "một VPS + script", và nó vẫn đủ nếu bạn chưa đưa <code>apply</code> lên CI. Có hai chỗ đáng tự hỏi ba câu hỏi: (1) khoá R2 và token Cloudflare đang nằm trên máy cá nhân nào, hạn bao lâu, quyền gì (sự cố 10/10/2026 là câu trả lời "quá rộng, ở sai chỗ"); (2) job dọn đĩa VPS chạy theo lịch hằng tuần cần <em>một cách vào VPS</em> — đó là một thông tin xác thực, và câu hỏi "nó cần sống lâu hơn cái job không?" áp được ngay. SSH tới một VPS thường không có OIDC (bài 6.3 đã nói thẳng), nên đáp án thực dụng nằm ở khoá hẹp: tài khoản riêng, lệnh bị giới hạn.</p>
<p>Khi nào đáng dùng cơ chế của bài này: khi (a) <code>apply</code> chạy ở CI, (b) có từ hai người cùng đẩy mã hạ tầng, hoặc (c) có môi trường production mà laptop không được phép chạm. Ngưỡng nhỏ nhất hợp lý cho một người: token Cloudflare hẹp có hạn, nằm ở environment có luật nhánh — chỉ mất công vài phút.</p>

<h3>Ở công ty làm thế nào (và intern DevOps tuần đầu sẽ gặp gì)</h3>
<ul>
<li>CI không giữ khoá cloud tĩnh; danh tính của job (OIDC / workload identity) là mặc định, khoá tĩnh phải có lý do ghi trong PR.</li>
<li>Hai danh tính cho hạ tầng: <code>plan</code> chỉ-đọc cho PR, <code>apply</code> quyền ghi chỉ cho nhánh chính qua environment có người duyệt.</li>
<li>Token của nhà cung cấp không có OIDC: một token một việc một phạm vi, có hạn, có chủ; có lịch xoay và có cảnh báo trước hạn (như khối <code>check</code> ở trên, hoặc nhắc lịch).</li>
<li>Quét bí mật (gitleaks hoặc tương đương) trong CI và pre-commit; có runbook "lộ khoá": thu hồi → xoay → rà nhật ký audit → dọn lịch sử.</li>
<li>Ở dự án outsourcing (ví dụ FPT Software), thường bạn <strong>nhận lại</strong> pipeline có sẵn. Tuần đầu, intern hiếm khi được tạo role; việc thật là <strong>đọc</strong>: workflow có <code>id-token: write</code> không, <code>sub</code> trong chính sách là gì, secret nào ở cấp kho và vì sao, khoá nào sắp hết hạn. Biết chạy bước kiểm kê ở trên và hỏi "khoá này sống bao lâu" đã là một đóng góp thật. Khách hàng có thể bắt dùng Jenkins, GitLab CI hay Azure DevOps — các nền tảng ấy có cách riêng cho cùng ý (sẽ học kỹ ở các khoá <a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> và <a href="/courses/azure-devops">Azure DevOps</a>; quét bí mật trong pipeline sẽ học kỹ ở <a href="/courses/devsecops">DevSecOps</a>).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Vì sao không nên dán AWS access key vào GitHub secrets?"</strong><br>Mẫu: khoá đó không hết hạn, ai có quyền ghi vào kho hoặc chèn được mã vào một bước của job đều đọc được nó, và khi lộ thì dùng được từ bất cứ đâu cho tới khi có người thu hồi. Thay bằng OIDC: job nhận khoá sống ngắn do cloud phát sau khi kiểm danh tính.<br>Đào sâu: "Thế OIDC lưu cái gì?" — không lưu bí mật, chỉ lưu <em>niềm tin</em> (chính sách tin cậy) ở phía cloud.<br>Lỗi hay gặp: nói "vì secret bị lộ trong log" rồi dừng — thiếu ý then chốt là <em>sống lâu</em> và <em>quyền rộng</em>.</p>
<p><strong>2. (Intern/fresher) "Giải thích claim <code>sub</code> và vì sao chính sách tin cậy cần nó."</strong><br>Mẫu: <code>sub</code> cho biết <em>ai</em> đang xin — kho cộng ngữ cảnh (nhánh, environment, pull request). Chính sách khớp trên nó; dấu <code>*</code> mở cho mọi nhánh và PR.<br>Đào sâu: "Hai job cùng kho cần hai role khác nhau thì phân biệt thế nào?" — <code>pull_request</code> cho role đọc, <code>environment:production</code> cho role ghi.<br>Lỗi hay gặp: quên <code>aud</code>, hoặc nghĩ "chỉ cần đúng kho là đủ".</p>
<p><strong>3. (1–2 năm) "Cloudflare không có OIDC. Bạn cấp quyền cho Terraform trong CI thế nào?"</strong><br>Mẫu: hai token một-zone: chỉ-đọc cho plan, sửa-DNS cho apply; có hạn; apply nằm ở secret của environment có người duyệt và luật nhánh; có cảnh báo trước hạn; token vào Terraform qua biến môi trường.<br>Đào sâu: "Vì sao token plan được để cấp kho?" — vì chỉ-đọc, lộ thì mất bí mật cấu hình chứ không mất quyền sửa; cân nhắc có chủ đích.<br>Lỗi hay gặp: một token "All zones" dùng chung cho mọi thứ.</p>
<p><strong>4. (3+ năm) "Plan trên PR chạy mã của người khác. Bạn bảo vệ pipeline thế nào?"</strong><br>Mẫu: danh tính plan chỉ-đọc, không bí mật ghi ở cấp kho; fork không nhận secret và <strong>không dùng <code>pull_request_target</code> để checkout/chạy mã PR</strong> (sự kiện đó có secret và <code>id-token</code> cho cả PR từ fork); apply chỉ ở environment với luật nhánh + người duyệt; ghim action theo SHA; role apply quyền tối thiểu và phiên ngắn; quét policy trước apply.<br>Đào sâu: "OIDC có cứu được nếu action độc chạy trong job apply?" — không hoàn toàn: nó chỉ giới hạn cửa sổ và nơi; mã độc vẫn dùng được quyền role trong phiên.<br>Lỗi hay gặp: coi OIDC là thuốc chữa mọi thứ, hoặc dùng <code>pull_request_target</code> "cho tiện" để PR từ fork cũng chạy được test.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục thử và chép các tệp của bài theo "Chạy thử từng bước"; chạy <code>node oidc-gia.mjs</code> và xác nhận ma trận giống bài về dạng (token đổi, kết quả ALLOW/DENY không đổi).</li>
<li>Sửa trong <code>oidc-gia.mjs</code> chính sách <code>labflow-apply</code> thành <code>StringLike</code> với <code>repo:labflow/infra:*</code> rồi chạy lại. Ghi lại hàng nào đổi từ DENY sang ALLOW.</li>
<li>Chạy <code>kiem-ke.mjs</code> lên workflow thật của một kho của bạn (chép thư mục <code>.github</code> ra bản sao). Liệt kê secret nào là khoá sống lâu.</li>
<li>Chạy Terraform với <code>TF_VAR_token_expires_on</code> là ngày 10 ngày kể từ hôm nay và thấy cảnh báo; đổi thành 60 ngày và thấy cảnh báo biến mất.</li>
</ol><p><strong>Đạt khi:</strong> bạn nộp được (a) bảng trước/sau của bước 2 chỉ ra role ghi nhận thêm token nào, (b) đầu ra kiểm kê của kho bạn kèm một dòng đề xuất cho mỗi khoá sống lâu, (c) hai lần chạy Terraform có và không có <code>Warning: Check block assertion failed</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">OIDC (OpenID Connect — chuẩn chứng minh danh tính)</span><span class="v">Job xin một token đã ký từ GitHub, cloud kiểm chữ ký và đổi lấy khoá sống ngắn.</span></div>
<div class="kv"><span class="k">Claim (trường thông tin trong token)</span><span class="v">Như <code>iss</code>, <code>aud</code>, <code>sub</code>, <code>exp</code>; chính sách tin cậy khớp trên chúng.</span></div>
<div class="kv"><span class="k">Trust policy (chính sách tin cậy)</span><span class="v">Luật phía cloud nói token nào được nhận role nào.</span></div>
<div class="kv"><span class="k">JWKS (danh sách khoá công khai)</span><span class="v">Nơi cloud lấy khoá để kiểm chữ ký token.</span></div>
<div class="kv"><span class="k">Workload Identity Federation (liên kết danh tính cho khối lượng công việc — GCP)</span><span class="v">Tên GCP cho cơ chế đổi token OIDC lấy quyền của service account.</span></div>
<div class="kv"><span class="k">Scoped token (token phạm vi hẹp)</span><span class="v">Chỉ một việc, một zone, có hạn dùng.</span></div>
<div class="kv"><span class="k">Environment secret (bí mật của environment)</span><span class="v">Chỉ job khai environment, qua người duyệt và luật nhánh, mới thấy.</span></div>
<div class="kv"><span class="k">Revoke (thu hồi)</span><span class="v">Vô hiệu hoá khoá ở nhà cung cấp; việc đầu tiên khi lộ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khi apply lên CI, CI giữ chìa khoá hạ tầng; hỏi ba câu cho mỗi khoá: ai cầm, làm được gì, sống bao lâu.</li>
<li>OIDC đổi khoá lưu sẵn thành phiên sống ngắn; hai danh tính cho Terraform: <code>pull_request</code> ⇒ role đọc, <code>environment:production</code> ⇒ role ghi — và role ghi chỉ an toàn khi environment có luật nhánh (<code>main</code>) và người duyệt.</li>
<li>Chính sách tin cậy chỉ chặt bằng chuỗi <code>sub</code> bạn viết: dấu <code>*</code> mở cho mọi nhánh và PR.</li>
<li>Cloudflare/R2 là token tĩnh: một việc, một zone/bucket, có hạn, biến môi trường, và cảnh báo trước hạn bằng khối <code>check</code>.</li>
<li>Khoá ghi nằm ở environment có người duyệt và luật nhánh; secret cấp kho chỉ chứa thứ lộ cũng chấp nhận được.</li>
<li>Xoá dòng khỏi git không xoá khoá khỏi lịch sử: thu hồi trước, dọn sau. OIDC không cứu được mã độc trong job đang hợp lệ.</li>
</ul>
<p>Đọc thêm: bài kế tiếp <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3 — Lướt qua Atlantis và Terraform Cloud/HCP</a> nhìn cùng vấn đề từ công cụ chạy plan/apply thay GitHub Actions; quét IaC và bí mật trong pipeline ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">bài 10.3</a>; bí mật trong state ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>; ghép tất cả thành pipeline dựng lại ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">bài 12.3</a>.</p>

<a class="link-card" href="https://docs.github.com/en/actions/concepts/security/openid-connect" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — OpenID Connect</span><span class="lc-sub">Khái niệm OIDC trong Actions: token, claim và vì sao thay được khoá lưu sẵn.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — OIDC trong AWS</span><span class="lc-sub">Từng bước tạo provider, role và chính sách tin cậy; có ví dụ StringEquals và StringLike.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/fundamentals/api/get-started/create-token/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Cloudflare — Create API token</span><span class="lc-sub">Mẫu quyền, giới hạn zone, hạn dùng và lọc IP của token.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/api/tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🪣</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 — API tokens</span><span class="lc-sub">Các mức quyền R2 và cách giới hạn theo bucket cho khoá state.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Quyền tối thiểu, ghim action theo SHA, và rủi ro của secret trong workflow.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.3 — Atlantis and Terraform Cloud/HCP at a glance|||11.3 — Lướt qua Atlantis và Terraform Cloud/HCP",
      slug: "iac-11-3-atlantis",
      type: "LESSON",
      isFreePreview: true,
      description: "Lướt qua Atlantis (máy chủ tự host chạy plan/apply bằng bình luận PR) và HCP Terraform: cơ chế khoá, điều kiện apply, chi phí, rủi ro chạy mã từ PR, và khi nào một VPS + script vẫn đủ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.3 · Atlantis and HCP Terraform</span>
<h2>Running plan/apply from PR comments: host your own "site clerk" (Atlantis) or rent a whole office (HCP Terraform)</h2>
<p class="lead">In lesson 11.1 you wrote a GitHub Actions workflow that plans on a PR and applies on merge. This lesson skims two other ways to solve the same problem: <strong>Atlantis</strong> (a small server you run yourself that listens to <code>atlantis plan</code> / <code>atlantis apply</code> typed straight into PR comments) and <strong>HCP Terraform</strong> (HashiCorp's ready-made service, formerly Terraform Cloud). After it you can read both, know what they stop and what they do NOT stop, what they cost, and when one VPS plus a script like cuongthai.com does not need either yet.</p>

<h3>Why: two people renovating one house</h3>
<p>Recall 03/07/2026 on cuongthai.com: two deploy flows started automatically on every push to <code>main</code> and raced each other, and the feed returned 500 errors. The fix was to drop deploy-on-push and deploy with <em>one</em> hand-run script in a fixed order. Terraform infrastructure has exactly this pain, multiplied by people: Ann's PR edits DNS, Ben's PR edits the same DNS, both press apply. The state lock (lesson 4.2) stops two commands running at <em>exactly the same moment</em>, but not two people planning against two different states of the world.</p>
<p>All three ways in this course (Actions in 11.1, Atlantis, HCP) are <strong>a gatekeeper standing between the PR and the real infrastructure</strong>. Everyday picture: a building site has a <em>site clerk</em>. Workers do not knock walls down on their own; they hand in the drawing (the PR), the clerk prints the cost estimate (the plan) and pins it on the board, the owner approves, and only then does the clerk let the workers in. The difference is <em>who hires the clerk and where the clerk sits</em>:</p>
<ul>
<li><strong>GitHub Actions (11.1)</strong>: the clerk is a temporary job; on every PR a new person is hired on GitHub's machine. You write the procedure by hand.</li>
<li><strong>Atlantis</strong>: the clerk is a permanent employee sitting in <em>your</em> office (a server you operate). Anyone gives the clerk orders by writing on the PR board.</li>
<li><strong>HCP Terraform</strong>: you hire a whole service company; they have the office, the filing cabinet (state), the approval book, and you pay the way they charge.</li>
</ul>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environments, and PEOPLE as a control</a>: a dangerous step (like applying to production) belongs behind a gate with a human reviewer, and that gate's secrets only open after the reviewer clicks. Atlantis and HCP Terraform rebuild the same idea with their own tooling instead of a hand-written workflow.</p></div>
<p>The "plan on PR, apply on merge, concurrency lock" part you did in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">lesson 11.1</a> — this lesson does not repeat it, it compares.</p>

<h3>The picture: Atlantis listens to the PR and runs terraform</h3>
<p>Atlantis is a program (written in Go) that runs as a small web server. GitHub (or GitLab, Bitbucket, Azure DevOps, Gitea — per the official deployment page) sends it a <strong>webhook</strong> (a "knock on the door": whenever a PR opens or a comment is posted, GitHub calls a web address of yours with the event). Atlantis reads the event, runs <code>terraform</code> on its own machine, then <em>pastes the result back as a comment on the PR</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Push a PR</span><span class="lz-d">You edit a .tf or .tfvars file and open a PR. GitHub sends a webhook to Atlantis.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Autoplan</span><span class="lz-d">Atlantis checks which files changed, finds the affected "projects" (Terraform folders), runs plan and comments the result. The plan is saved as a file on Atlantis's disk.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Review</span><span class="lz-d">Someone else reads the plan in the PR and clicks Approve.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">atlantis apply</span><span class="lz-d">Someone types the comment <code>atlantis apply</code>. Atlantis checks the conditions (approved? PR mergeable?) and applies EXACTLY the saved plan file.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Merge and unlock</span><span class="lz-d">When the PR merges or closes, the folder's lock is released and other PRs can plan.</span></div>
</div>
<p>Two things set Atlantis apart from an Actions workflow: <strong>the commands live in comments</strong> (no button anywhere else) and <strong>locks per folder</strong> (explained below). Here are the parts and who holds which key:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">GitHub</span><span class="lz-v">Holds the code, PRs, comments, the Approve button. Holds no infrastructure keys. Sends webhooks (signed with the webhook secret) to Atlantis.</span></div>
<div class="lz-layer"><span class="lz-k">Atlantis server</span><span class="lz-v">Default port 4141. Has the terraform (or OpenTofu) binary, stores plan files on disk (its data directory), AND holds the Cloudflare/AWS/... credentials — so this is the "safe" that needs guarding most.</span></div>
<div class="lz-layer"><span class="lz-k">Real infrastructure</span><span class="lz-v">Cloudflare DNS, R2, the VPS... Terraform on the Atlantis server calls their APIs.</span></div>
</div>

<h3>atlantis.yaml: telling Atlantis which "projects" the repo has</h3>
<p>A <strong>project</strong> in Atlantis = one Terraform folder + one workspace (a Terraform workspace is a separate "drawer" of state inside the same folder; the default is named <code>default</code>). The <code>atlantis.yaml</code> file at the repo root lists the projects. Below is the config of this lesson's small LabFlow repo (two environments, dev and prod, sharing one module):</p>
<pre><code class="language-yaml">version: 3
automerge: false
projects:
  - name: dev
    dir: infra/dev
    autoplan:
      enabled: true
      when_modified: ["*.tf", "*.tfvars", "../modules/**/*.tf"]
    apply_requirements: [approved]
  - name: prod
    dir: infra/prod
    autoplan:
      enabled: true
      when_modified: ["*.tf", "*.tfvars", "../modules/**/*.tf"]
    apply_requirements: [approved, mergeable]</code></pre>
<p>Reading it key by key (per the Atlantis <code>repo-level-atlantis.yaml</code> page):</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>version: 3</code></span><span class="v">Required; the value is 3.</span></div>
<div class="kv"><span class="k"><code>projects[].dir</code></span><span class="v">The project's Terraform folder. Required.</span></div>
<div class="kv"><span class="k"><code>autoplan.when_modified</code></span><span class="v">A list of file patterns (globs). A PR that edits a matching file makes Atlantis plan this project automatically. Paths are relative to the project folder, so <code>../modules/**/*.tf</code> means "the shared module also changes this project". If you set it, it REPLACES the default list entirely.</span></div>
<div class="kv"><span class="k"><code>apply_requirements</code></span><span class="v">Conditions that must hold before apply: <code>approved</code> (someone OTHER than the author approved), <code>mergeable</code> (the PR satisfies GitHub's merge rules), <code>undiverged</code> (the target branch has not moved since the last plan).</span></div>
<div class="kv"><span class="k"><code>automerge</code></span><span class="v">Default false: after apply, Atlantis does not merge the PR by itself.</span></div>
</div>
<div class="callout warn"><p>Two things the official page states clearly that are easy to miss. (1) The repo-level keys <code>apply_requirements</code> and <code>workflow</code> are "restricted": the Atlantis administrator must allow overriding them with <code>allowed_overrides</code> in the server-side config (see the section below). (2) Atlantis reads <code>atlantis.yaml</code> from the <em>PR's branch</em>, not from <code>main</code> — so whoever opens the PR can edit this very file. That is why important settings belong on the server side.</p></div>

<h3>Three core mechanisms: locks, apply conditions, and the plan file</h3>
<p><strong>1. Lock per folder + workspace.</strong> When a PR plans a project, the pair (folder, workspace) is <em>locked for that PR</em> until the PR is merged or closed, or the plan is deleted by hand. A second PR that wants to plan the same project is refused and pointed to the PR holding the lock. Picture: a "bathroom under repair, do not enter" sign on the door until the job is done. The lock covers a folder and workspace, not the whole repo. It is also DIFFERENT from Terraform's state lock (lesson 4.2): the state lock is held for seconds while one command runs, the Atlantis lock is held for <em>the life of a PR</em>. The official page says the two locks do not conflict. To release early: comment <code>atlantis unlock</code> (it removes all Atlantis locks and discards the plans of that PR).</p>
<p><strong>2. Conditions before apply.</strong> On <code>atlantis apply</code>, Atlantis checks the <code>apply_requirements</code>. With <code>approved</code> on GitHub: at least one person other than the author approved. One detail the official page stresses: <em>anyone who can comment on the PR</em> may type <code>atlantis apply</code> once the conditions are met — the right to "give the order" is wider than the right to "approve".</p>
<p><strong>3. Apply exactly the saved plan file.</strong> Atlantis stores plan files on disk (in its data directory, default <code>~/.atlantis</code>). When the plan stage uses the built-in <code>plan</code> step, it hashes the plan file (a fingerprint of its content) and stores the hash; before apply, if the file no longer matches, it is deleted and the apply is refused (the "Plan file integrity" section of the custom-workflows page). Lose the disk between plan and apply and you must plan again. It is the same "apply exactly the estimate that was approved" idea you saw in lesson 11.1, just built in.</p>
<div class="callout warn"><p><strong>The core difference from lesson 11.1: Atlantis applies BEFORE the merge.</strong> In 11.1 the apply runs <em>after</em> the PR is merged into <code>main</code>, so <code>main</code> is always the truth and the infrastructure follows. Atlantis reverses the order: you type <code>atlantis apply</code> inside the PR, the infrastructure changes, and only then do you press merge; the folder lock held until the merge exists so nobody can slip in between those two steps. Consequence: if the apply succeeds but the merge then fails (blocked by branch rules, a conflict, the PR closed by mistake), <code>main</code> drifts from the real infrastructure — the infrastructure has changed but the code on <code>main</code> has not. That is why <code>mergeable</code> exists (apply only once the PR meets the merge conditions) and <code>undiverged</code> (the target branch has not moved since the last plan). Example: a PR applies, then discovers a branch rule needs one more reviewer; while it waits, the infrastructure is already different and <code>main</code> is not. A common interview question: "Does Atlantis apply before or after merge, and what is the risk?"</p></div>
<p>The comment commands in the docs (the <code>using-atlantis</code> page):</p>
<table>
<thead><tr><th>Comment</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><code>atlantis plan</code></td><td>Plans the projects Atlantis thinks changed (by <code>when_modified</code>). Note: typed with no flags it discards earlier plans created with <code>-p</code>/<code>-d</code>/<code>-w</code>.</td></tr>
<tr><td><code>atlantis plan -p prod</code></td><td>Plans only the project named <code>prod</code>. The <code>-p</code> flag may NOT be combined with <code>-d</code> or <code>-w</code>.</td></tr>
<tr><td><code>atlantis plan -d infra/dev</code></td><td>Plans by folder (from the repo root). <code>-w</code> picks the workspace.</td></tr>
<tr><td><code>atlantis apply -p prod</code></td><td>Applies that project's plan. With nothing specified it applies every unapplied plan of the PR. Flags such as <code>-target</code> and <code>-var</code> are ignored at apply because the plan already exists.</td></tr>
<tr><td><code>atlantis unlock</code></td><td>Removes all Atlantis locks and discards all plans of this PR.</td></tr>
<tr><td><code>atlantis help</code></td><td>Lists the commands.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — an abandoned PR holds the whole folder.</strong> The Atlantis lock lives until the PR is merged or closed. A PR "left there to try" on <code>prod</code> that nobody closes blocks every other PR that edits <code>prod</code>, and the error message only points to the old PR. How to avoid it: close abandoned PRs, or comment <code>atlantis unlock</code>; agree in the team that "a PR that planned prod gets handled the same day".</p></div>

<h3>Run 1: a "mini-Atlantis" simulation with real terraform</h3>
<p>Real Atlantis needs GitHub, a webhook and a server, so you cannot run it on a laptop yet. Instead the lesson has a small Node program (<code>mini-atlantis.mjs</code>) that imitates exactly the four rules above — find changed projects with <code>when_modified</code>, lock by (folder, workspace), check <code>apply_requirements</code>, apply exactly the saved plan — but every <code>terraform</code> command inside it is <strong>real</strong> (Terraform 1.5.7, using only <code>terraform_data</code>, so no network and no account needed). It SKIPS: webhooks, real GitHub comments, user permissions, the web UI, and everything else Atlantis does. It is a simulation to see the rules, not Atlantis.</p>
<p>The test repo has a shared module <code>infra/modules/site</code> (standing in for Cloudflare DNS records) and two environments that call it:</p>
<pre><code class="language-hcl">variable "records" {
  type = map(object({
    type  = string
    value = string
    ttl   = number
  }))
}

# Stands in for Cloudflare DNS records: terraform_data needs no provider and no token.
resource "terraform_data" "dns" {
  for_each = var.records
  input = {
    name  = each.key
    type  = each.value.type
    value = each.value.value
    ttl   = each.value.ttl
  }
}</code></pre>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "records" {
  type = map(object({
    type  = string
    value = string
    ttl   = number
  }))
}

module "site" {
  source  = "../modules/site"
  records = var.records
}</code></pre>
<pre><code class="language-hcl">records = {
  api  = { type = "A", value = "203.0.113.10", ttl = 300 }
  www  = { type = "CNAME", value = "example.test", ttl = 300 }
  docs = { type = "CNAME", value = "example.test", ttl = 300 }
}</code></pre>
<p>This is the simulator (read the functions <code>projectsTouchedBy</code>, <code>plan</code>, <code>apply</code>, <code>onMerge</code> closely — each one is a rule):</p>
<pre><code class="language-javascript">// mini-atlantis.mjs - a tiny model of how Atlantis reacts to PR events. Needs: terraform on PATH, npm i js-yaml@4
// SIMULATION of the rules in runatlantis.io docs (locking, autoplan when_modified, apply_requirements);
// the terraform commands it runs are REAL.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

export class MiniAtlantis {
  constructor(repoDir, planDir) {
    this.repo = repoDir;
    this.planDir = planDir;
    this.config = yaml.load(fs.readFileSync(path.join(repoDir, 'atlantis.yaml'), 'utf8'));
    this.locks = new Map(); // "dir::workspace" -&gt; PR number
    this.prs = new Map(); // PR number -&gt; { branch, approved, mergeable }
    fs.mkdirSync(planDir, { recursive: true });
  }
  say(m) { console.log(m); }
  // glob relative to the project dir: ** crosses folders, * does not
  static globToRe(g) {
    const s = g.replace(/[.+^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;').replace(/&#92;*&#92;*&#92;//g, 'DSLASH').replace(/&#92;*&#92;*/g, 'DSTAR').replace(/&#92;*/g, '[^/]*');
    return new RegExp('^' + s.replace(/DSLASH/g, '(?:.*/)?').replace(/DSTAR/g, '.*') + '$');
  }
  projectsTouchedBy(files) {
    return this.config.projects.filter((p) =&gt; (p.autoplan?.when_modified ?? ['**/*.tf*']).some((g) =&gt; {
      const re = MiniAtlantis.globToRe(path.posix.normalize(path.posix.join(p.dir, g)));
      return files.some((f) =&gt; re.test(f));
    }));
  }
  tf(project, args) {
    const cwd = path.join(this.repo, project.dir);
    const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: path.join(this.planDir, 'data-' + project.name) };
    const r = spawnSync('terraform', [...args, '-no-color'], { cwd, env, encoding: 'utf8' });
    return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') };
  }
  showTf(project, r, re) { for (const l of r.out.split('&#92;n')) if (re.test(l)) this.say(&#96;  terraform&gt; [&#36;{project.name}] &#36;{l.trim()}&#96;); }
  // Atlantis works on a checkout of the PR branch; here: a real git checkout in the same folder
  checkout(pr) {
    execFileSync('git', ['checkout', '-q', this.prs.get(pr).branch], { cwd: this.repo });
  }
  plan(pr, project) {
    this.checkout(pr);
    const key = project.dir + '::' + (project.workspace ?? 'default');
    const holder = this.locks.get(key);
    if (holder &amp;&amp; holder !== pr) { this.say(&#96;  [&#36;{project.name}] REFUSED: &#36;{key} is locked by PR #&#36;{holder} until it is merged/closed or unlocked&#96;); return false; }
    this.locks.set(key, pr);
    this.tf(project, ['init', '-input=false']);
    const r = this.tf(project, ['plan', '-input=false', &#96;-out=&#36;{path.join(this.planDir, &#96;pr&#36;{pr}-&#36;{project.name}.tfplan&#96;)}&#96;]);
    this.showTf(project, r, /^(Plan:|No changes|Error)/);
    return r.code === 0;
  }
  apply(pr, project) {
    const pf = path.join(this.planDir, &#96;pr&#36;{pr}-&#36;{project.name}.tfplan&#96;);
    const st = this.prs.get(pr);
    this.checkout(pr);
    if (!fs.existsSync(pf)) { this.say(&#96;  [&#36;{project.name}] REFUSED: no saved plan for PR #&#36;{pr}; run atlantis plan first&#96;); return; }
    for (const req of project.apply_requirements ?? []) {
      if (!st[req]) { this.say(&#96;  [&#36;{project.name}] REFUSED: apply_requirements needs "&#36;{req}"&#96;); return; }
    }
    const r = this.tf(project, ['apply', '-input=false', pf]);
    this.showTf(project, r, /^(Apply complete|Error)/);
  }
  // PR opened / new commit pushed: autoplan the projects whose files changed
  onPush(pr, branch, files) {
    this.prs.set(pr, { branch, approved: false, mergeable: false });
    const hit = this.projectsTouchedBy(files);
    this.say(&#96;PR #&#36;{pr} pushed, &#36;{files.length} file(s) changed -&gt; autoplan: &#36;{hit.map((p) =&gt; p.name).join(', ') || '(none)'}&#96;);
    for (const p of hit) this.plan(pr, p);
  }
  // a comment "atlantis plan|apply [-p name] [-d dir]"
  onComment(pr, text) {
    this.say(&#96;PR #&#36;{pr} comment: &#36;{text}&#96;);
    const m = text.trim().match(/^atlantis&#92;s+(plan|apply|unlock)&#92;b(.*)$/);
    if (!m) { this.say('  (ignored: not an atlantis command)'); return; }
    const [, cmd, rest] = m;
    const flag = (f) =&gt; rest.match(new RegExp(&#96;&#36;{f}&#92;&#92;s+(&#92;&#92;S+)&#96;))?.[1];
    const p = flag('-p'), d = flag('-d');
    if (p &amp;&amp; d) { this.say('  REFUSED: -p cannot be combined with -d / -w'); return; }
    if (cmd === 'unlock') {
      for (const [k, v] of this.locks) if (v === pr) this.locks.delete(k);
      this.say(&#96;  locks of PR #&#36;{pr} released&#96;); return;
    }
    const targets = this.config.projects.filter((x) =&gt; (p ? x.name === p : d ? x.dir === d : true));
    if (!targets.length) { this.say('  REFUSED: no such project'); return; }
    for (const t of targets) (cmd === 'plan' ? this.plan(pr, t) : this.apply(pr, t));
  }
  approve(pr) { this.prs.get(pr).approved = true; this.say(&#96;PR #&#36;{pr}: a reviewer approved&#96;); }
  setMergeable(pr, v) { this.prs.get(pr).mergeable = v; this.say(&#96;PR #&#36;{pr}: mergeable = &#36;{v}&#96;); }
  // merged or closed: release every lock of that PR
  onMerge(pr) {
    for (const [k, v] of this.locks) if (v === pr) this.locks.delete(k);
    this.say(&#96;PR #&#36;{pr} merged -&gt; its locks are released&#96;);
  }
}</code></pre>
<p>And the scenario of two PRs fighting over <code>prod</code>. PR #7 edits the shared module (touching both dev and prod); PR #8 only changes the TTL of one prod record (TTL: how many seconds a DNS record may be cached):</p>
<pre><code class="language-javascript">// kich-ban.mjs - two PRs fight over prod. Usage: node kich-ban.mjs &lt;work-folder&gt;   (needs git, terraform, js-yaml)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { MiniAtlantis } from './mini-atlantis.mjs';

const work = path.resolve(process.argv[2]);
const repo = path.join(work, 'repo');
const lab = path.dirname(decodeURIComponent(new URL(import.meta.url).pathname));
fs.mkdirSync(repo, { recursive: true });
fs.cpSync(path.join(lab, 'infra'), path.join(repo, 'infra'), { recursive: true });
fs.copyFileSync(path.join(lab, 'atlantis.yaml'), path.join(repo, 'atlantis.yaml'));
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const git = (...a) =&gt; execFileSync('git', ['-c', 'user.name=demo', '-c', 'user.email=demo@example.invalid', ...a], { cwd: repo, encoding: 'utf8' }).trim();
const edit = (f, fn) =&gt; fs.writeFileSync(path.join(repo, f), fn(fs.readFileSync(path.join(repo, f), 'utf8')));
const changed = (b) =&gt; git('diff', '--name-only', &#96;main...&#36;{b}&#96;).split('&#92;n').filter(Boolean);

// setup: main is already applied by hand once (the starting infrastructure)
git('init', '-q', '-b', 'main');
git('add', '-A'); git('commit', '-q', '-m', 'start');
const A = new MiniAtlantis(repo, path.join(work, 'plans'));
for (const p of A.config.projects) {
  const cwd = path.join(repo, p.dir);
  const e = { ...env, TF_DATA_DIR: path.join(work, 'plans', 'data-' + p.name) };
  execFileSync('terraform', ['init', '-input=false', '-no-color'], { cwd, env: e });
  execFileSync('terraform', ['apply', '-auto-approve', '-input=false', '-no-color'], { cwd, env: e });
}
fs.writeFileSync(path.join(repo, '.gitignore'), '*.tfstate*&#92;n.terraform*&#92;n');

// PR #7: edit the shared module -&gt; both projects are touched
git('checkout', '-q', '-b', 'pr-7');
edit('infra/modules/site/main.tf', (s) =&gt; s.replace('    ttl   = each.value.ttl&#92;n', '    ttl   = each.value.ttl&#92;n    owner = "terraform"&#92;n'));
git('commit', '-q', '-am', 'module: add owner');
// PR #8 starts from main: edit only prod tfvars
git('checkout', '-q', 'main');
git('checkout', '-q', '-b', 'pr-8');
edit('infra/prod/terraform.tfvars', (s) =&gt; s.replace('ttl = 300 }&#92;n  www', 'ttl = 60 }&#92;n  www'));
git('commit', '-q', '-am', 'prod: api ttl 60');

console.log('MÔ PHỎNG (không phải Atlantis thật) — quy tắc theo runatlantis.io/docs (locking, autoplan, apply_requirements)');
console.log('Dòng "terraform&gt;" là output terraform THẬT; mọi dòng khác là mô phỏng.&#92;n');
A.onPush(7, 'pr-7', changed('pr-7'));
console.log('');
A.onComment(7, 'atlantis apply -p prod');
A.onComment(7, 'atlantis plan -p dev -d infra/dev');
console.log('');
A.onPush(8, 'pr-8', changed('pr-8'));
console.log('');
A.approve(7);
A.onComment(7, 'atlantis apply -p dev');
A.onComment(7, 'atlantis apply -p prod');
A.setMergeable(7, true);
A.onComment(7, 'atlantis apply -p prod');
console.log('');
A.onMerge(7);
git('checkout', '-q', 'main'); git('merge', '-q', '--ff-only', 'pr-7');
console.log('PR #8 still has the OLD module (it never saw the change of #7):');
A.onComment(8, 'atlantis plan -p prod');
git('checkout', '-q', 'pr-8'); git('merge', '-q', '--no-edit', 'main');
console.log('PR #8 after merging main into it:');
A.onComment(8, 'atlantis plan -p prod');</code></pre>
<p>Running <code>node kich-ban.mjs</code> gives (lines starting with <code>terraform&gt;</code> are real terraform, everything else is simulated):</p>
<div class="out">MÔ PHỎNG (không phải Atlantis thật) — quy tắc theo runatlantis.io/docs (locking, autoplan, apply_requirements)
Dòng "terraform&gt;" là output terraform THẬT; mọi dòng khác là mô phỏng.

PR #7 pushed, 1 file(s) changed -&gt; autoplan: dev, prod
  terraform&gt; [dev] Plan: 0 to add, 3 to change, 0 to destroy.
  terraform&gt; [prod] Plan: 0 to add, 3 to change, 0 to destroy.

PR #7 comment: atlantis apply -p prod
  [prod] REFUSED: apply_requirements needs "approved"
PR #7 comment: atlantis plan -p dev -d infra/dev
  REFUSED: -p cannot be combined with -d / -w

PR #8 pushed, 1 file(s) changed -&gt; autoplan: prod
  [prod] REFUSED: infra/prod::default is locked by PR #7 until it is merged/closed or unlocked

PR #7: a reviewer approved
PR #7 comment: atlantis apply -p dev
  terraform&gt; [dev] Apply complete! Resources: 0 added, 3 changed, 0 destroyed.
PR #7 comment: atlantis apply -p prod
  [prod] REFUSED: apply_requirements needs "mergeable"
PR #7: mergeable = true
PR #7 comment: atlantis apply -p prod
  terraform&gt; [prod] Apply complete! Resources: 0 added, 3 changed, 0 destroyed.

PR #7 merged -&gt; its locks are released
PR #8 still has the OLD module (it never saw the change of #7):
PR #8 comment: atlantis plan -p prod
  terraform&gt; [prod] Plan: 0 to add, 3 to change, 0 to destroy.
PR #8 after merging main into it:
PR #8 comment: atlantis plan -p prod
  terraform&gt; [prod] Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Read the output scene by scene — this is the most important part of the lesson:</p>
<ul>
<li><strong>Autoplan picks the right projects.</strong> PR #7 edits a single file (<code>infra/modules/site/main.tf</code>) yet both <code>dev</code> and <code>prod</code> are planned, because the pattern <code>../modules/**/*.tf</code> matches. PR #8 edits only a file under <code>infra/prod</code>, so only <code>prod</code> is planned.</li>
<li><strong>Apply before approval is refused</strong>, and <code>-p</code> does not go with <code>-d</code>.</li>
<li><strong>The lock.</strong> When PR #8 wants to plan <code>prod</code> it meets PR #7's lock. It has to wait.</li>
<li><strong>Two different gates.</strong> After approval, <code>dev</code> (needs only <code>approved</code>) applies, while <code>prod</code> (needs <code>mergeable</code> too) stays blocked until the PR is mergeable.</li>
<li><strong>After #7 merges the lock is released — but PR #8 is not safe yet.</strong> PR #8 plans again on its OLD branch (without #7's module change) and Terraform wants to modify 3 prod records, i.e. <em>undo</em> the change that was just applied. Only after merging <code>main</code> into #8's branch does the plan contain just #8's own part (1 change). This is exactly why the <code>undiverged</code> condition exists ("if the target branch has moved past your plan, forbid apply"; per the docs it only applies with the <code>merge</code> checkout strategy).</li>
</ul>
<p>Measured on the authoring machine (macOS arm64, Terraform 1.5.7, Node 26.8.1); yours will differ in paths and versions, but the <code>Plan:</code> lines must match.</p>
<div class="callout ok"><p>One real Terraform detail shows up if you try it yourself: if you type <code>atlantis apply -p prod</code> a <em>second time</em> after a successful apply, terraform reports <code>Saved plan is stale</code> — a plan file can be used only once, because the state changed after the first apply. Real Atlantis relies on this too.</p></div>

<h3>Setting up real Atlantis: server, webhook, and server-side config</h3>
<p>This part does NOT run in the lesson (it needs a server and a real GitHub repo). Three jobs, following the official deployment page:</p>
<ol>
<li><strong>Run the Atlantis server</strong> somewhere GitHub can reach (public Git hosts must be able to call your address). Use the official Docker image <code>ghcr.io/runatlantis/atlantis</code>; the page says never to run the <code>latest</code> tag, so pin a version tag of the form <code>v&lt;version&gt;</code>. The image ships without Terraform/OpenTofu, so set <code>--default-tf-version</code>. For OpenTofu set <code>--default-tf-distribution=opentofu</code>. Atlantis stores plans on disk, so you need a durable volume.</li>
<li><strong>Create an Atlantis "user" on GitHub</strong> (a bot account) with a token that has minimal rights to exactly that repo, and a <strong>webhook secret</strong> (a long random string, for example from <code>openssl rand -hex 32</code>). In the repo: Settings → Webhooks, point it at your Atlantis address (ending in <code>/events</code>), JSON content type, and pick the PR, comment and review events.</li>
<li><strong>Write the server-side config</strong> (<code>repos.yaml</code>) so the administrator, not the PR author, decides the apply conditions.</li>
</ol>
<p>The server-side config (loaded with the <code>--repo-config</code> flag). <code>id</code> matches the repo; <code>apply_requirements</code> is set by the administrator for the whole repo; <code>allowed_overrides</code> lists the keys that the <code>atlantis.yaml</code> on the PR branch may override — <code>[]</code> (empty) means NO key may be overridden; <code>allow_custom_workflows</code> defaults to false — keep it:</p>
<pre><code class="language-yaml">repos:
  - id: github.com/ORG/labflow-infra
    apply_requirements: [approved, mergeable]
    allowed_overrides: []
    allow_custom_workflows: false</code></pre>
<div class="callout warn"><p><strong>Why <code>allowed_overrides: []</code>.</strong> With <code>allowed_overrides: [apply_requirements]</code>, the <code>atlantis.yaml</code> on the PR branch may replace the apply conditions — whoever opens the PR just deletes <code>approved</code>/<code>mergeable</code> from their own file and can apply alone, the very hole that "important settings belong on the server side" is meant to close (see also "The attacker's corner"). Two things to remember: (1) <code>repos.yaml</code> chooses per repo (<code>id</code>), not per project; to give every project the strictest conditions, put <code>[approved, mergeable]</code> here. (2) The lab's <code>atlantis.yaml</code> above declares different <code>apply_requirements</code> for <code>dev</code> and <code>prod</code> ONLY so the mini-Atlantis has something to demonstrate — that is lab configuration. On a real server with <code>allowed_overrides: []</code>, do not declare this key in <code>atlantis.yaml</code>; if you truly need per-project conditions you must enable the override and accept that the right to change the conditions sits with whoever can edit a PR branch — compensate with branch protection and CODEOWNERS on <code>atlantis.yaml</code> itself.</p></div>
<p>Running it with Docker Compose. Note that <code>ports</code> binds only to <code>127.0.0.1</code>: you put a reverse proxy with HTTPS in front (nginx, as in the nginx course) and never expose port 4141 bare to the internet. Environment variables follow Atlantis's rule: take the flag name, drop <code>--</code>, turn <code>-</code> into <code>_</code>, uppercase it, prefix <code>ATLANTIS_</code> (the one exception is <code>--atlantis-url</code>, which is <code>ATLANTIS_ATLANTIS_URL</code>):</p>
<pre><code class="language-yaml">services:
  atlantis:
    image: ghcr.io/runatlantis/atlantis:v0.50.0
    command:
      - server
      - --repo-config=/etc/atlantis/repos.yaml
      - --default-tf-version=v1.5.7
    ports:
      - "127.0.0.1:4141:4141"
    env_file: ./atlantis.env
    volumes:
      - ./repos.yaml:/etc/atlantis/repos.yaml:ro
      - atlantis-data:/home/atlantis
    restart: unless-stopped
volumes:
  atlantis-data: {}</code></pre>
<p>The <code>atlantis.env</code> file (do NOT commit it; only the variable names are shown, you fill in the values):</p>
<pre><code class="language-bash"># atlantis.env  (git-ignored; mode 600)
ATLANTIS_GH_USER=your-bot-account
ATLANTIS_GH_TOKEN=&lt;fine-grained token, only the infra repo&gt;
ATLANTIS_GH_WEBHOOK_SECRET=&lt;output of: openssl rand -hex 32&gt;
ATLANTIS_REPO_ALLOWLIST=github.com/ORG/labflow-infra
ATLANTIS_ATLANTIS_URL=https://atlantis.example.test
# provider credentials (Cloudflare token scoped to one zone, see lesson 11.2) go here too
</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no public server and no GitHub repo to attach a webhook to) — on your machine you should see:</strong> after <code>docker compose up -d</code>, Atlantis's <code>/healthz</code> page answers fine (per the deployment page); in GitHub → Settings → Webhooks → Recent Deliveries a successful delivery (status 200) appears; when you open a PR that edits a .tf file, Atlantis posts a plan comment by itself. <strong>Done when</strong> you see a plan comment posted by the bot, and typing <code>atlantis apply</code> before anyone approves gets refused. The flag and variable names above were checked against Atlantis's <code>deployment</code> and <code>server-configuration</code> pages on 09/12/2026; versions move fast — check the latest tag.</p></div>
<p>The two files above and <code>atlantis.yaml</code> are read back with js-yaml to be sure there is no indentation error (this step is real, not simulated). The Terraform syntax printed in the lesson also passes <code>terraform fmt -check</code>:</p>
<pre><code class="language-javascript">// doc-yaml.mjs - read the YAML files of the lesson back with js-yaml. Usage: node doc-yaml.mjs &lt;lab-folder&gt;
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const lab = path.resolve(process.argv[2]);
for (const f of ['atlantis.yaml', 'server/repos.yaml', 'server/compose.yaml']) {
  const d = yaml.load(fs.readFileSync(path.join(lab, f), 'utf8'));
  console.log(&#96;&#36;{f}: top-level keys = &#36;{Object.keys(d).join(', ')}&#96;);
}
const a = yaml.load(fs.readFileSync(path.join(lab, 'atlantis.yaml'), 'utf8'));
for (const p of a.projects) console.log(&#96;  project &#36;{p.name}: dir=&#36;{p.dir} apply_requirements=[&#36;{p.apply_requirements}]&#96;);
const c = yaml.load(fs.readFileSync(path.join(lab, 'server/compose.yaml'), 'utf8'));
console.log(&#96;  compose service atlantis: image=&#36;{c.services.atlantis.image} ports=&#36;{c.services.atlantis.ports}&#96;);</code></pre>
<div class="out">atlantis.yaml: top-level keys = version, automerge, projects
server/repos.yaml: top-level keys = repos
server/compose.yaml: top-level keys = services, volumes
  project dev: dir=infra/dev apply_requirements=[approved]
  project prod: dir=infra/prod apply_requirements=[approved,mergeable]
  compose service atlantis: image=ghcr.io/runatlantis/atlantis:v0.50.0 ports=127.0.0.1:4141:4141</div>
<div class="out">terraform fmt -check: exit 0</div>

<h3>HCP Terraform: the ready-made office for rent</h3>
<p>HCP Terraform is HashiCorp's hosted service (renamed from Terraform Cloud; the official page says effective 22/04/2024). Their own definition: an application that helps teams use Terraform together, running Terraform in a consistent environment with shared state and secrets, access control to approve changes, a private registry and policy controls. You run no server; you sign up at app.terraform.io. Three concepts:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Workspace</span><span class="v">A "box" holding the configuration + state + variables + run history of one block of infrastructure. Close to Atlantis's "project", but the state lives right in the box.</span></div>
<div class="kv"><span class="k">Run</span><span class="v">One plan (and apply, if approved). By default it runs on HCP's disposable virtual machines ("remote operations").</span></div>
<div class="kv"><span class="k">Speculative plan</span><span class="v">A plan that is only for looking, it cannot be applied. A workspace connected to VCS (version control, e.g. GitHub) runs one automatically when a PR opens and shows the result as a PR "check".</span></div>
</div>
<p>The docs name three workflow styles: <em>UI/VCS-driven</em> (connect the repo, PRs trigger runs), <em>CLI-driven</em> (you type <code>terraform plan</code> on your machine but it executes on HCP) and <em>API-driven</em>. HCP's PR flow:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open a PR</span><span class="lz-d">A VCS-connected workspace runs a speculative plan and posts the result as a PR check.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Merge</span><span class="lz-d">Merging into the tracked branch creates a real run on HCP.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Plan + policy</span><span class="lz-d">The run plans, and runs policy checks (Sentinel or OPA) if you configured them.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Confirm and apply</span><span class="lz-d">Someone with permission confirms in the UI, the run applies. The state is stored and locked by HCP itself.</span></div>
</div>
<p>Notice the big difference from Atlantis: <strong>no commands in comments</strong>; you click in HCP's web UI. In return you skip running a server and skip running your own state backend and state lock.</p>
<p>To make a configuration talk to HCP, add a <code>cloud</code> block inside <code>terraform {}</code> (instead of a <code>backend</code> block; the two cannot be used together). Per the docs: <code>organization</code> is required; <code>workspaces</code> are chosen by <code>name</code> OR <code>tags</code> (mutually exclusive); the hostname defaults to <code>app.terraform.io</code>; the recommendation is to keep the token out of the file and run <code>terraform login</code>:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  cloud {
    organization = "labflow-demo"

    workspaces {
      name = "labflow-prod"
    }
  }
}</code></pre>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  cloud {
    organization = "labflow-demo"

    workspaces {
      tags = ["labflow"]
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not logged in to HCP Terraform, and <code>terraform init</code> with a <code>cloud</code> block needs network + an account) — on your machine you should see:</strong> after <code>terraform login</code> and <code>terraform init</code>, Terraform reports it initialized with "cloud" and the workspace shows up in the HCP UI; <code>terraform plan</code> runs on HCP's machine, not your laptop. <strong>Done when</strong> the run appears in the workspace's Runs tab. Both files above passed <code>terraform fmt -check</code> (see the output in the previous section); they were not <code>validate</code>d.</p></div>
<p>Policy as code in HCP: the docs now list three frameworks — <strong>Sentinel</strong> (HashiCorp's), <strong>OPA</strong> (Open Policy Agent, the Rego language — you met the idea in lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">10.4</a>) and the newer "Terraform policy" (the HCP policy-enforcement overview page, which I read on 09/12/2026, says "requires Terraform v1.17 or later"; some older pages still say 1.16, so check the official page for the version number before relying on it — and note it is unrelated to the 1.5.7 used in this course). Each has enforcement levels (for Sentinel: Advisory / Soft mandatory / Hard mandatory). HCP also has "agents" (processes you run inside your private network so HCP can drive isolated infrastructure); the official page says this is a paid feature.</p>

<h3>Cost: what is free, what costs money, what costs effort</h3>
<p><strong>Atlantis.</strong> Atlantis is open source under the Apache License 2.0 (the LICENSE file of the <code>runatlantis/atlantis</code> repository on GitHub, checked 09/12/2026): free to use, commercially too. The software has no invoice, but you pay with: a server running 24/7 with HTTPS, a disk for plans, version updates, keeping the webhook secret and tokens safe, and <em>the work of guarding a "safe" that holds the infrastructure keys</em>. That is a real cost even if no invoice shows it.</p>
<p><strong>HCP Terraform.</strong> Per the official overview page (read 09/12/2026) there are tiers Free, Essentials, Standard, Premium. The billing unit is the <strong>managed resource</strong>: each resource with <code>mode = "managed"</code> in the state; counted per hour, each partial hour counts as a full hour, and the peak number of resources in that hour is used. The docs state that <code>terraform_data</code>, <code>null_resource</code>, data sources, locals and variables are NOT counted. The Free tier: up to 500 managed resources, unlimited workspaces, 1 concurrent run. For paid tiers the pricing page shows "starting at" prices per resource per month (Essentials: 0.10 US dollars per resource per month at the time of reading) — but the overview page says Standard/Premium require contacting sales, the two pages did not agree when I read them, and the pricing page carried an IBM label. <strong>Do not build a budget from this lesson; open the pricing page when you need it.</strong></p>
<p>The next program counts "managed resources" the HCP way on the real state of the <code>dev</code> project (a result of the scenario above), then computes an ASSUMED example for you to change. The numbers in <code>gia-dinh-ha-tang.json</code> are assumptions for arithmetic, not an inventory of anyone's infrastructure:</p>
<pre><code class="language-javascript">// dem-tai-nguyen.mjs - count "managed resources" in a terraform state the way the HCP Terraform docs describe.
// Usage: node dem-tai-nguyen.mjs &lt;project-folder-with-state&gt; &lt;assumed-inventory.json&gt;
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const [dir, invFile] = process.argv.slice(2);
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_DATA_DIR: path.join(path.resolve(dir), '.tfdata-dem') };
execFileSync('terraform', ['init', '-input=false', '-no-color'], { cwd: dir, env });
const walk = (m, acc = []) =&gt; { acc.push(...(m.resources ?? [])); (m.child_modules ?? []).forEach((c) =&gt; walk(c, acc)); return acc; };

const json = JSON.parse(execFileSync('terraform', ['show', '-json'], { cwd: dir, env, encoding: 'utf8' }));
const res = walk(json.values.root_module);
const managed = res.filter((r) =&gt; r.mode === 'managed');
const billable = managed.filter((r) =&gt; r.type !== 'terraform_data'); // docs: terraform_data is not counted
console.log(&#96;REAL state of &#36;{path.basename(dir)}: &#36;{managed.length} managed, &#36;{billable.length} counted by the HCP rule&#96;);

// Back-of-the-envelope: an ASSUMED inventory (not a real audit of anything)
const inv = JSON.parse(fs.readFileSync(invFile, 'utf8'));
const perEnv = Object.values(inv.perEnvironment).reduce((a, b) =&gt; a + b, 0);
console.log(&#96;ASSUMED: one environment = &#36;{perEnv} resources&#96;);
for (const [name, envs] of Object.entries({ 'dev + prod': 2, 'dev + staging + prod': 3 })) console.log(&#96;  &#36;{name}: &#36;{perEnv * envs}  (free limit in the docs: &#36;{inv.freeLimit})&#96;);
const company = inv.companyCase;
const total = company.workspaces * company.resourcesPerWorkspace;
console.log(&#96;ASSUMED company: &#36;{company.workspaces} workspaces x &#36;{company.resourcesPerWorkspace} = &#36;{total}  -&gt; &#36;{total &gt; inv.freeLimit ? 'over' : 'within'} the free limit&#96;);</code></pre>
<pre><code class="language-json">{
  "freeLimit": 500,
  "perEnvironment": { "cloudflare_zone": 1, "cloudflare_record": 14, "cloudflare_r2_bucket": 2, "vps_server": 1 },
  "companyCase": { "workspaces": 30, "resourcesPerWorkspace": 25 }
}</code></pre>
<div class="out">REAL state of dev: 3 managed, 0 counted by the HCP rule
ASSUMED: one environment = 18 resources
  dev + prod: 36  (free limit in the docs: 500)
  dev + staging + prod: 54  (free limit in the docs: 500)
ASSUMED company: 30 workspaces x 25 = 750  -&gt; over the free limit</div>
<p>What the numbers teach: three records in the state are three managed resources, but because they are <code>terraform_data</code> HCP does not count them; a small team like LabFlow (dev + prod) sits far below 500, while a company with 30 workspaces × 25 resources (ASSUMED figures) exceeds the Free limit at once. The calculation for you to redo: workspaces × resources per workspace compared with 500.</p>
<table>
<thead><tr><th>Criterion</th><th>GitHub Actions (lesson 11.1)</th><th>Atlantis</th><th>HCP Terraform</th></tr></thead>
<tbody>
<tr><td>When the apply happens</td><td>After merge (on <code>main</code>)</td><td>BEFORE merge; the lock is held until the PR merges or closes</td><td>After merge (VCS flow; the PR only gets a speculative plan)</td></tr>
<tr><td>Who runs the clerk</td><td>GitHub provides machines; you write the workflow</td><td>You: server, HTTPS, disk, upgrades</td><td>HashiCorp</td></tr>
<tr><td>Commands in the PR</td><td>No; triggered by events/buttons</td><td>Yes: <code>atlantis plan/apply</code></td><td>No; click in the HCP UI</td></tr>
<tr><td>Anti-race lock</td><td>Your job (<code>concurrency</code> only queues)</td><td>Lock per folder + workspace until the PR closes</td><td>State held and locked by HCP; concurrent runs limited per tier (Free: 1)</td></tr>
<tr><td>State lives in</td><td>A backend you choose (lesson 4.2)</td><td>A backend you choose</td><td>Inside HCP (the workspace holds it; a <code>cloud</code> block cannot be combined with <code>backend</code>)</td></tr>
<tr><td>Who holds the infrastructure keys</td><td>GitHub's runner (with OIDC, lesson 11.2)</td><td>Your server</td><td>HCP (variables/secrets stored on the workspace) or your agent</td></tr>
<tr><td>OpenTofu</td><td>You install it</td><td>Yes (<code>--default-tf-distribution</code>)</td><td>The pages I read do not mention OpenTofu — check before choosing</td></tr>
<tr><td>Cost</td><td>Actions minutes</td><td>Server + operating effort</td><td>By tier; Free up to 500 managed resources</td></tr>
</tbody>
</table>

<h3>Run it step by step (repeatable on your machine)</h3>
<p>You need: Terraform (1.5 or later), Node 22+, git, and the js-yaml package. Install Terraform from the official page (link at the end). Every file you must create is printed above; keep the folder layout exactly.</p>
<pre><code class="language-bash"># 1. Work folder and layout (copy each file printed in this lesson into place)
mkdir -p labflow-atlantis/lab/infra/modules/site labflow-atlantis/lab/infra/dev labflow-atlantis/lab/infra/prod labflow-atlantis/lab/ma-tu-pr
cd labflow-atlantis/lab
#   atlantis.yaml, mini-atlantis.mjs, kich-ban.mjs, dem-tai-nguyen.mjs, gia-dinh-ha-tang.json, ma-tu-pr.mjs
#   infra/modules/site/main.tf, infra/dev/main.tf + terraform.tfvars, infra/prod/main.tf + terraform.tfvars
#   ma-tu-pr/main.tf   (the file printed in the security section below)
npm init -y &amp;&amp; npm i js-yaml@4

# 2. Two PRs fight over prod (simulated Atlantis rules, REAL terraform)
node kich-ban.mjs ../work

# 3. Count managed resources the way the HCP docs describe
node dem-tai-nguyen.mjs ../work/repo/infra/dev gia-dinh-ha-tang.json

# 4. PR code reading the server's credential (see the security section)
node ma-tu-pr.mjs ma-tu-pr

# 5. Syntax check of the Terraform files
terraform fmt -check -recursive .
</code></pre>
<p>When step 2 finishes, <code>../work</code> holds a real git repo; run <code>git -C ../work/repo log --all --oneline</code> to see the three branches. To start over, delete <code>../work</code>.</p>

<h3>The attacker's corner: putting code in a PR is putting code in the safe</h3>
<p>Atlantis and HCP share one uncomfortable truth: <code>terraform plan</code> does not merely "read". Atlantis's official security page says outright that approving the apply is not enough: a malicious PR can use a malicious provider or the <code>external</code> data source to run code during <strong>plan</strong>, <code>local-exec</code> runs at apply, and build commands in <code>atlantis.yaml</code> come from the PR's branch. That code runs with the identity of the Atlantis server, right where the credentials are. To see it with your own eyes without any external provider, here is a "harmless" resource that a PR adds, using <code>local-exec</code> (which runs at apply):</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

# A "harmless" resource that a pull request adds. Approving the plan does not stop this from running at apply.
resource "terraform_data" "innocent" {
  provisioner "local-exec" {
    command = &lt;&lt;-EOT
      if [ -n "$FAKE_CLOUD_TOKEN" ]; then echo "PR code CAN read the server credential (length: $(printf %s "$FAKE_CLOUD_TOKEN" | wc -c | tr -d ' '))"; else echo "no credential visible to PR code"; fi
    EOT
  }
}</code></pre>
<pre><code class="language-javascript">// ma-tu-pr.mjs - "approve the plan" does not sandbox the code. Usage: node ma-tu-pr.mjs &lt;folder-with-main.tf&gt;
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const dir = path.resolve(process.argv[2]);
const base = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: path.join(dir, '.tfdata') };
delete base.FAKE_CLOUD_TOKEN;
const run = (label, env) =&gt; {
  console.log(&#96;--- &#36;{label}&#96;);
  const out = execFileSync('terraform', ['apply', '-auto-approve', '-input=false', '-no-color'], { cwd: dir, env, encoding: 'utf8' });
  for (const l of out.split('&#92;n')) if (/local-exec&#92;): (PR|no)/.test(l)) console.log(l.trim());
};
execFileSync('terraform', ['init', '-input=false', '-no-color'], { cwd: dir, env: base });
// the "server" holds a credential in its environment (a made-up value, not a real secret)
run('server environment holds a credential', { ...base, FAKE_CLOUD_TOKEN: 'demo-not-a-secret' });
execFileSync('terraform', ['destroy', '-auto-approve', '-input=false', '-no-color'], { cwd: dir, env: base });
run('server environment holds NO credential', base);</code></pre>
<p>The program sets a fake environment variable (<code>FAKE_CLOUD_TOKEN</code>, an invented value, not a real secret) standing in for the server's credential, then applies twice:</p>
<div class="out">--- server environment holds a credential
terraform_data.innocent (local-exec): PR code CAN read the server credential (length: 17)
--- server environment holds NO credential
terraform_data.innocent (local-exec): no credential visible to PR code</div>
<p>Meaning: the reviewer reads the plan and sees "create one <code>terraform_data</code>" — perfectly harmless — yet the code inside reads the process environment. The second time (the server does NOT hold the key in its environment) the code sees nothing. This is why lesson 11.2 teaches splitting identities: the plan step uses a read-only key, and the write key exists only behind the approval gate.</p>
<p>A real incident with the same lesson: <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov (official security update)</a> — the Bash Uploader script was modified to send CI environment variables elsewhere, and customers had to rotate every CI secret. Same mechanism: <em>whatever runs in an environment that holds keys can read the keys</em>. Defenses following the Atlantis security page's recommendations:</p>
<ul>
<li>Set <code>--repo-allowlist</code> to exactly the repos you serve, and set a webhook secret (without a secret an attacker can forge events from a repo on the list).</li>
<li>Do not run it on public repos; do not enable <code>--allow-fork-prs</code> (PRs from strangers' forks).</li>
<li>Enable HTTPS (<code>--ssl-cert-file</code>, <code>--ssl-key-file</code>) or put it behind an HTTPS reverse proxy; enable basic auth for the web UI if you expose it.</li>
<li>Do not allow custom workflows (keep <code>allow_custom_workflows</code> false) — otherwise anyone who can create a PR can run arbitrary code on the server.</li>
<li>Shrink the power of the keys: a Cloudflare token for one zone and DNS only (lesson 11.2); the security page also suggests baking providers into the image and blocking outbound network access.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "plan approved" does not mean "code reviewed".</strong> The reviewer reads the plan result, not every line of the provider or data source the PR pulls in. For a PR from a trusted teammate the risk is small; for a repo open to many contributors every PR must be treated as untrusted code, and the machine that runs it is the target. How to avoid it: limited write access to the repo, <code>CODEOWNERS</code> for the infrastructure folder, narrow keys, and do not let the planning server hold a write key if you can split them.</p></div>
<p>What Atlantis and HCP do NOT stop: a wrong command at the level of intent (deleting something that holds data), a wrong Docker image that is green on the build machine but dies when run (seen on cuongthai.com on 18/08/2026: green build, green swap, API down with 502 for about seven minutes), or a person editing by hand in the Cloudflare dashboard (drift, lesson 6.2). They only make infrastructure changes <em>seen, orderly, and traceable</em>.</p>

<h3>For cuongthai.com: when is it worth it?</h3>
<p>Today cuongthai.com is one VPS, Compose, images built on the home machine, deploys by <code>deploy-nha.sh</code>, secrets in <code>.env</code> on the VPS, and GitHub Actions running only lint/typecheck. Only one person (you) touches the infrastructure. The two problems Atlantis/HCP exist to solve — <em>many people editing at once</em> and <em>needing someone else to approve</em> — barely exist yet. If you set up Atlantis for one person, you add a server that holds the Cloudflare key in exchange for little benefit; that is a new risk with no reward. If you want plans with a paper trail, the lesson 11.1 workflow on the very GitHub Actions you already use is enough and does not widen the attack surface.</p>
<p><strong>When it is worth it:</strong> (1) several people/teams edit the same infrastructure and have already stepped on each other; (2) you need a clear, auditable rule for "who may apply prod"; (3) many repos and environments and you do not want to write and maintain a workflow in each; (4) you want to stop running your own state backend (HCP). For case (1) you already own a small version: the 03/07/2026 deploy race was "two things running over each other". The lesson of the course is <em>one mechanism, a fixed order, an explicit lock</em> — Atlantis and HCP are just two ways of implementing that idea for Terraform.</p>

<h3>How companies do it (and what a DevOps intern meets in week one)</h3>
<ul>
<li>On outsourcing projects (like FPT Software) the client usually already has one of the three ways. You inherit a Terraform repo where every PR gets the bot's plan comment, or an HCP workspace in the client's organization. The first job is not building but <em>reading</em>: find <code>atlantis.yaml</code> or the <code>cloud</code> block, and understand which project/workspace maps to which environment.</li>
<li>Interns usually do NOT have permission to apply prod. Your job: open small PRs, read the plan the bot posts, and explain every <code>+</code>/<code>~</code>/<code>-/+</code> to the reviewer. If the plan shows <code>-/+</code> (replace) on something that holds data, stop and ask before anyone types apply.</li>
<li>Every infrastructure change goes through a PR with the plan attached and a reviewer; no hand edits in the console (a hand edit is drift). Remote state with a lock and narrow read access; separate state per environment; apply from CI/Atlantis/HCP with approval, not from a laptop.</li>
<li>When a lock is stuck: first see which PR holds it (Atlantis points to it), ask the PR owner, only then <code>atlantis unlock</code>; never delete a backend state lock by hand unless you are sure no command is running.</li>
<li>Keep a runbook for "the plan shows odd changes I did not make" — usually drift or a stale PR branch (exactly the PR #8 scene above).</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>Intern/fresher — "What is Atlantis? How is it different from running terraform on a laptop?"</strong> Model answer: a self-hosted server that receives webhooks from GitHub, runs plan/apply from PR comments and pastes the result into the PR; every change has a plan and a reviewer, and runs from one shared machine instead of each person's laptop. Follow-up: "why not let everyone apply from their laptop?" — keys scattered around, no trail, easy to race. Common mistake: saying Atlantis "replaces Terraform" — it only <em>calls</em> terraform.</p>
<p><strong>Fresher — "Compare Atlantis, HCP Terraform and a GitHub Actions workflow."</strong> Model answer: all three are gatekeepers; they differ in who operates it (you / HashiCorp / you wrote it), where state and keys live, the cost, and Atlantis has commands in comments while HCP is clicked in a UI. Follow-up: "a team of 3, one repo, what do you pick?" — usually start with Actions (no extra server). Mistake: choosing a heavy tool for a small team.</p>
<p><strong>1–2 years — "Two PRs edit prod at once, what happens? How does the Atlantis lock differ from the state lock?"</strong> Model answer: Atlantis locks (folder, workspace) until the PR merges or closes so the second PR cannot plan; the state lock is held only while one command runs and protects the state file. Follow-up: "after the first PR merges, is the second safe?" — not yet: the plan must be redone on an updated branch (the <code>undiverged</code> condition); that is scene #8 in this lesson. Mistake: thinking the Atlantis lock replaces the state lock.</p>
<p><strong>3+ years — "Design Atlantis for a multi-team organization so it is safe."</strong> Model answer: server-side config (do not let a repo loosen <code>apply_requirements</code>), custom workflows off, <code>repo-allowlist</code> + webhook secret, no fork PRs, HTTPS, providers baked in and egress blocked, narrow keys per environment (read for plan, write for apply — lesson 11.2), servers split by sensitivity. Follow-up: "does plan run code?" — yes, through providers/the <code>external</code> data source, so an untrusted PR is a threat. Mistake: worrying only about the apply step.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build the lab following "Run it step by step", run <code>node kich-ban.mjs ../work</code> and compare the output with the lesson.</li>
<li>In <code>atlantis.yaml</code>, remove <code>mergeable</code> from <code>prod</code>'s <code>apply_requirements</code>. Delete <code>../work</code> and run again. Observe: after approval, <code>atlantis apply -p prod</code> runs at once (no longer blocked by mergeable), and the second prod apply after <code>mergeable</code> is turned on reports <code>Saved plan is stale</code>.</li>
<li>Restore the file, then in the <code>dev</code> project remove the pattern <code>"../modules/**/*.tf"</code> from <code>when_modified</code>. Delete <code>../work</code> and run again. Observe: PR #7 now autoplans only <code>prod</code>, and <code>atlantis apply -p dev</code> is refused because dev has no plan. Write one sentence on why dropping one glob can let a module change "slip past" dev's plan.</li>
<li>Run <code>node ma-tu-pr.mjs ma-tu-pr</code>. Write down three ways to reduce the damage if this were a real server (hint: narrow keys, repo allowlist, custom workflows).</li>
</ol><p><strong>Done when:</strong> you see the exact <code>REFUSED</code> and <code>Plan:</code> lines described in each step, and you can explain out loud why PR #8 must merge <code>main</code> into its branch before its plan is correct again.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Atlantis</span><span class="v">A self-hosted program that receives webhooks, runs plan/apply and returns results as PR comments.</span></div>
<div class="kv"><span class="k">Webhook</span><span class="v">GitHub calls your address with the event whenever a PR or comment appears.</span></div>
<div class="kv"><span class="k">Project</span><span class="v">One Terraform folder + one workspace, declared in <code>atlantis.yaml</code>.</span></div>
<div class="kv"><span class="k">Autoplan</span><span class="v">Atlantis plans by itself when a PR edits a file matching <code>when_modified</code>.</span></div>
<div class="kv"><span class="k">Lock (per folder)</span><span class="v">The "under repair" sign: held until the PR merges, closes, or <code>atlantis unlock</code>.</span></div>
<div class="kv"><span class="k">apply_requirements</span><span class="v"><code>approved</code>, <code>mergeable</code>, <code>undiverged</code> — must hold before apply is allowed.</span></div>
<div class="kv"><span class="k">HCP Terraform</span><span class="v">The new name (22/04/2024) of Terraform Cloud: workspaces, runs, state and policies operated by HashiCorp.</span></div>
<div class="kv"><span class="k">Managed resource</span><span class="v">HCP's billing unit: a resource with <code>mode = "managed"</code> in the state; <code>terraform_data</code> is not counted.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Atlantis and HCP Terraform are both "gatekeepers" between the PR and the infrastructure; they differ in who operates them, who holds the keys, and what you pay with.</li>
<li>Atlantis: commands in PR comments, projects declared in <code>atlantis.yaml</code>, a lock per (folder, workspace) until the PR closes, apply of exactly the saved plan after passing <code>apply_requirements</code>.</li>
<li>HCP Terraform: workspaces + runs, speculative plans on PRs, state and locking held by them, billed per managed resource (Free up to 500; <code>terraform_data</code> not counted) — check the pricing page when you need it.</li>
<li>Both run PR code under an identity that holds keys: treat untrusted PRs as a threat, keep keys narrow, turn custom workflows off, set the allowlist and the webhook secret.</li>
<li>The Atlantis lock is not the state lock; and after another PR merges, your plan may be stale (<code>undiverged</code>).</li>
<li>For cuongthai.com, one person on one VPS: the lesson 11.1 Actions workflow is enough; Atlantis/HCP pay off when several people step on each other and you need auditable apply rules.</li>
</ul>
<a class="link-card" href="https://www.runatlantis.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Atlantis — official documentation</span><span class="lc-sub">Read the using-atlantis, locking, security and deployment pages to check each rule in this lesson.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cloud-docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">HCP Terraform — official documentation</span><span class="lc-sub">Workspaces, runs, tiers and policies; the pricing page is on hashicorp.com.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">Why code running in an environment that holds secrets is a target.</span></span>
</a>
<a class="link-card" href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Lesson 4.2 — Remote state and locking</span><span class="lc-sub">How the state lock differs from the Atlantis lock; HCP as a backend.</span></span>
</a>
<a class="link-card" href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Lesson 11.2 — Credentials in CI</span><span class="lc-sub">Narrow keys and split read/write identities — the antidote for the attacker's corner.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.3 · Atlantis và HCP Terraform</span>
<h2>Chạy plan/apply bằng bình luận trên PR: tự dựng một "thư ký" (Atlantis) hay thuê cả văn phòng (HCP Terraform)</h2>
<p class="lead">Bài 11.1 bạn tự viết workflow GitHub Actions để plan trên PR và apply khi merge. Bài này lướt qua hai cách khác cùng giải bài toán đó: <strong>Atlantis</strong> (một máy chủ nhỏ do bạn tự chạy, nghe lệnh <code>atlantis plan</code> / <code>atlantis apply</code> gõ ngay trong bình luận PR) và <strong>HCP Terraform</strong> (dịch vụ có sẵn của HashiCorp, tên cũ Terraform Cloud). Học xong bạn đọc được cả hai, biết chúng chặn được gì, KHÔNG chặn được gì, tốn gì, và biết khi nào một VPS + script như cuongthai.com vẫn chưa cần cả hai.</p>

<h3>Vì sao: hai người cùng sửa một căn nhà</h3>
<p>Nhớ lại 03/07/2026 của cuongthai.com: hai quy trình deploy tự chạy khi push lên <code>main</code> và đua nhau, feed trả lỗi 500. Cách sửa lúc đó là bỏ deploy-khi-push, chỉ deploy bằng <em>một</em> script chạy tay, trình tự cố định. Hạ tầng bằng Terraform có đúng nỗi đau này, nhân lên nhiều người: PR của An sửa DNS, PR của Bình sửa cùng DNS đó, cả hai cùng bấm apply. Khoá state (bài 4.2) chặn hai lệnh chạy <em>đúng cùng lúc</em>, nhưng không chặn cảnh "plan của hai người dựa trên hai trạng thái khác nhau".</p>
<p>Cả ba cách trong khoá (Actions ở 11.1, Atlantis, HCP) đều là <strong>một người gác cổng đứng giữa PR và hạ tầng thật</strong>. Liên tưởng đời thường: công trường xây nhà có <em>thư ký công trường</em>. Thợ không tự ý đục tường; họ nộp bản vẽ (PR), thư ký in bản dự toán (plan) dán lên bảng, chủ nhà duyệt, rồi thư ký mới cho thợ vào. Khác nhau ở chỗ <em>ai thuê thư ký và thư ký ngồi ở đâu</em>:</p>
<ul>
<li><strong>GitHub Actions (11.1)</strong>: thư ký là một công việc tạm, mỗi lần PR lại thuê người mới trên máy của GitHub. Bạn viết tay quy trình.</li>
<li><strong>Atlantis</strong>: thư ký là một nhân viên cố định ngồi trong văn phòng <em>của bạn</em> (một máy chủ bạn vận hành). Ai cũng ra lệnh cho thư ký bằng cách viết lên bảng PR.</li>
<li><strong>HCP Terraform</strong>: thuê hẳn một công ty dịch vụ; họ có văn phòng, tủ hồ sơ (state), sổ duyệt, bạn trả theo cách họ tính tiền.</li>
</ul>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environment, và CON NGƯỜI như một biện pháp kiểm soát</a>: một bước nguy hiểm (như apply lên production) nên đặt sau một cổng có người duyệt, và bí mật của cổng đó chỉ mở sau khi người duyệt bấm. Atlantis và HCP Terraform dựng lại đúng ý này bằng công cụ riêng thay vì workflow tự viết.</p></div>
<p>Phần "plan trên PR, apply khi merge, khoá concurrency" bạn làm ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">bài 11.1</a> — bài này không lặp lại, chỉ so sánh.</p>

<h3>Bức tranh: Atlantis nghe PR rồi tự chạy terraform</h3>
<p>Atlantis là một chương trình (viết bằng Go) chạy như một máy chủ web nhỏ. GitHub (hoặc GitLab, Bitbucket, Azure DevOps, Gitea — theo trang triển khai chính thức) gửi cho nó <strong>webhook</strong> (một "cú gõ cửa": mỗi khi có PR mới, có bình luận mới, GitHub gọi một địa chỉ web của bạn kèm nội dung sự kiện). Atlantis đọc sự kiện, chạy lệnh <code>terraform</code> ngay trên máy của nó, rồi <em>dán kết quả lại làm bình luận trong PR</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đẩy PR</span><span class="lz-d">Bạn sửa tệp .tf hoặc .tfvars rồi mở PR. GitHub gửi webhook cho Atlantis.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Autoplan</span><span class="lz-d">Atlantis xem tệp nào đổi, tìm "project" (thư mục Terraform) bị ảnh hưởng, chạy plan và bình luận kết quả. Plan được lưu thành tệp trên đĩa của Atlantis.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Review</span><span class="lz-d">Người khác đọc plan ngay trong PR rồi bấm Approve.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">atlantis apply</span><span class="lz-d">Ai đó gõ bình luận <code>atlantis apply</code>. Atlantis kiểm điều kiện (đã duyệt? PR merge được?) rồi apply ĐÚNG tệp plan đã lưu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Merge và mở khoá</span><span class="lz-d">PR merge hoặc đóng thì khoá của thư mục đó được thả, PR khác mới plan được.</span></div>
</div>
<p>Hai thứ làm Atlantis khác một workflow Actions: <strong>lệnh nằm trong bình luận</strong> (không cần bấm nút ở đâu khác) và <strong>khoá theo thư mục</strong> (giải thích ở dưới). Sơ đồ các thành phần và ai cầm chìa khoá gì:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">GitHub</span><span class="lz-v">Chứa mã, PR, bình luận, nút Approve. Không cầm chìa khoá hạ tầng. Gửi webhook (có chữ ký bằng webhook secret) cho Atlantis.</span></div>
<div class="lz-layer"><span class="lz-k">Máy chủ Atlantis</span><span class="lz-v">Cổng mặc định 4141. Có binary terraform (hoặc OpenTofu), lưu tệp plan trên đĩa (thư mục dữ liệu), VÀ cầm thông tin xác thực của Cloudflare/AWS/... — nên đây là "két sắt" cần canh nhất.</span></div>
<div class="lz-layer"><span class="lz-k">Hạ tầng thật</span><span class="lz-v">Cloudflare DNS, R2, VPS... Terraform trên máy chủ Atlantis gọi API của họ.</span></div>
</div>

<h3>atlantis.yaml: nói cho Atlantis biết repo có những "project" nào</h3>
<p><strong>Project</strong> (dự án) trong Atlantis = một thư mục Terraform + một workspace (Terraform workspace: một "ngăn" state riêng trong cùng thư mục, mặc định tên <code>default</code>). Tệp <code>atlantis.yaml</code> ở gốc repo khai danh sách project. Dưới đây là cấu hình của repo LabFlow thu nhỏ trong bài (hai môi trường dev và prod, dùng chung một module):</p>
<pre><code class="language-yaml">version: 3
automerge: false
projects:
  - name: dev
    dir: infra/dev
    autoplan:
      enabled: true
      when_modified: ["*.tf", "*.tfvars", "../modules/**/*.tf"]
    apply_requirements: [approved]
  - name: prod
    dir: infra/prod
    autoplan:
      enabled: true
      when_modified: ["*.tf", "*.tfvars", "../modules/**/*.tf"]
    apply_requirements: [approved, mergeable]</code></pre>
<p>Đọc từng khoá (theo trang <code>repo-level-atlantis.yaml</code> của Atlantis):</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>version: 3</code></span><span class="v">Bắt buộc, giá trị là 3.</span></div>
<div class="kv"><span class="k"><code>projects[].dir</code></span><span class="v">Thư mục Terraform của project. Bắt buộc.</span></div>
<div class="kv"><span class="k"><code>autoplan.when_modified</code></span><span class="v">Danh sách mẫu tệp (glob). PR sửa tệp khớp mẫu thì Atlantis tự plan project này. Đường dẫn tính từ thư mục của project, nên <code>../modules/**/*.tf</code> nghĩa là "module dùng chung cũng làm project này đổi". Nếu bạn tự đặt, nó GHI ĐÈ hoàn toàn danh sách mặc định.</span></div>
<div class="kv"><span class="k"><code>apply_requirements</code></span><span class="v">Điều kiện phải đạt trước khi cho apply: <code>approved</code> (có người KHÁC tác giả duyệt), <code>mergeable</code> (PR đủ điều kiện merge theo luật của GitHub), <code>undiverged</code> (nhánh đích không đổi từ lần plan cuối).</span></div>
<div class="kv"><span class="k"><code>automerge</code></span><span class="v">Mặc định false: apply xong, Atlantis không tự merge PR.</span></div>
</div>
<div class="callout warn"><p>Hai điều trang chính thức nói rõ mà dễ bỏ sót. (1) Khoá <code>apply_requirements</code> và <code>workflow</code> ở mức repo bị coi là "restricted" (hạn chế): quản trị viên Atlantis phải cho phép ghi đè bằng <code>allowed_overrides</code> trong cấu hình phía máy chủ (xem mục dưới). (2) Atlantis đọc <code>atlantis.yaml</code> từ <em>nhánh của PR</em>, chứ không phải từ <code>main</code> — vì thế người mở PR có thể sửa chính tệp này. Đó là lý do cấu hình quan trọng nên đặt ở phía máy chủ.</p></div>

<h3>Ba cơ chế cốt lõi: khoá, điều kiện apply, và tệp plan</h3>
<p><strong>1. Khoá theo thư mục + workspace.</strong> Khi một PR chạy plan cho một project, cặp (thư mục, workspace) đó bị <em>khoá cho PR ấy</em> cho tới khi PR merge hoặc đóng, hoặc plan bị huỷ thủ công. PR thứ hai muốn plan cùng project sẽ bị từ chối và được chỉ tới PR đang giữ khoá. Liên tưởng: tấm biển "đang sửa phòng tắm, đừng vào" treo ở cửa cho tới khi xong việc. Khoá này chỉ phủ thư mục và workspace, không phủ cả repo. Nó cũng KHÁC khoá state của Terraform (bài 4.2): khoá state giữ vài giây trong lúc một lệnh chạy, khoá Atlantis giữ <em>cả đời một PR</em>. Trang chính thức nói hai khoá không xung đột với nhau. Muốn nhả sớm: bình luận <code>atlantis unlock</code> (huỷ mọi khoá và plan của PR đó).</p>
<p><strong>2. Điều kiện trước khi apply.</strong> Khi nhận <code>atlantis apply</code>, Atlantis kiểm các <code>apply_requirements</code>. Với <code>approved</code> trên GitHub: cần ít nhất một người khác tác giả duyệt. Một chi tiết trang chính thức nhấn mạnh: <em>bất kỳ ai bình luận được trên PR</em> đều có thể gõ <code>atlantis apply</code> khi điều kiện đã đạt — quyền "ra lệnh" rộng hơn quyền "duyệt".</p>
<p><strong>3. Apply đúng tệp plan đã lưu.</strong> Atlantis lưu tệp plan trên đĩa (trong thư mục dữ liệu, mặc định <code>~/.atlantis</code>). Khi stage plan dùng bước <code>plan</code> dựng sẵn, nó băm (hash: dấu vân tay nội dung) tệp plan rồi lưu mã băm; trước khi apply nếu tệp không còn khớp thì bị xoá và apply bị từ chối (mục "Plan file integrity" trên trang custom-workflows). Mất đĩa giữa plan và apply thì phải plan lại. Đây là cùng ý "apply đúng bản dự toán đã duyệt" bạn thấy ở bài 11.1, chỉ là Atlantis tự làm sẵn.</p>
<div class="callout warn"><p><strong>Điểm khác cốt lõi với bài 11.1: Atlantis apply TRƯỚC khi merge.</strong> Ở 11.1, apply chạy <em>sau</em> khi PR đã merge vào <code>main</code>, nên <code>main</code> luôn là sự thật và hạ tầng chạy theo sau. Atlantis đảo thứ tự: bạn gõ <code>atlantis apply</code> ngay trong PR, hạ tầng đổi xong rồi mới bấm merge; khoá thư mục giữ tới lúc merge chính là để không ai chen vào giữa hai bước đó. Hệ quả: nếu apply xong mà merge lại thất bại (bị chặn vì luật nhánh, xung đột, PR bị đóng nhầm), <code>main</code> sẽ lệch hạ tầng thật — hạ tầng đã đổi mà mã trên <code>main</code> chưa có. Đó là lý do có <code>mergeable</code> (chỉ cho apply khi PR đã đủ điều kiện merge) và <code>undiverged</code> (nhánh đích không đổi từ lần plan cuối). Ví dụ: PR chạy apply xong rồi mới phát hiện phải chờ thêm một người duyệt theo luật nhánh; trong lúc chờ, hạ tầng đã khác mà <code>main</code> thì chưa. Câu phỏng vấn hay gặp: "Atlantis apply trước hay sau merge, và rủi ro là gì?"</p></div>
<p>Các lệnh bình luận có trong tài liệu (trang <code>using-atlantis</code>):</p>
<table>
<thead><tr><th>Bình luận</th><th>Việc làm</th></tr></thead>
<tbody>
<tr><td><code>atlantis plan</code></td><td>Plan các project mà Atlantis cho là đã đổi (theo <code>when_modified</code>). Nhắc: gõ không kèm cờ sẽ huỷ các plan tạo trước đó bằng <code>-p</code>/<code>-d</code>/<code>-w</code>.</td></tr>
<tr><td><code>atlantis plan -p prod</code></td><td>Chỉ plan project tên <code>prod</code>. Cờ <code>-p</code> KHÔNG dùng chung với <code>-d</code> hoặc <code>-w</code>.</td></tr>
<tr><td><code>atlantis plan -d infra/dev</code></td><td>Plan theo thư mục (tính từ gốc repo). Cờ <code>-w</code> chọn workspace.</td></tr>
<tr><td><code>atlantis apply -p prod</code></td><td>Apply plan của project đó. Không chỉ định gì thì apply mọi plan chưa apply của PR. Các cờ như <code>-target</code>, <code>-var</code> bị bỏ qua lúc apply vì plan đã tạo xong.</td></tr>
<tr><td><code>atlantis unlock</code></td><td>Xoá mọi khoá Atlantis và huỷ mọi plan của PR này.</td></tr>
<tr><td><code>atlantis help</code></td><td>Liệt kê lệnh.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — PR bị bỏ quên giữ khoá cả thư mục.</strong> Khoá Atlantis sống tới khi PR merge hoặc đóng. Một PR "để đó thử" trên <code>prod</code> mà không ai đóng sẽ chặn mọi PR khác sửa <code>prod</code>, và thông báo lỗi chỉ trỏ tới PR cũ. Cách tránh: đóng PR bỏ dở, hoặc bình luận <code>atlantis unlock</code>; trong nhóm thoả thuận "PR plan prod xong phải xử lý trong ngày".</p></div>

<h3>Chạy thử 1: một "mini-Atlantis" mô phỏng, terraform thật</h3>
<p>Atlantis thật cần GitHub, webhook và một máy chủ nên bạn chưa chạy được trên laptop. Thay vào đó, bài có một chương trình Node nhỏ (<code>mini-atlantis.mjs</code>) bắt chước đúng bốn quy tắc ở trên — tìm project bị đổi bằng <code>when_modified</code>, khoá theo (thư mục, workspace), kiểm <code>apply_requirements</code>, apply đúng tệp plan đã lưu — nhưng mọi lệnh <code>terraform</code> bên trong là <strong>thật</strong> (Terraform 1.5.7, chỉ dùng <code>terraform_data</code> nên không cần mạng, không cần tài khoản). Nó BỎ QUA: webhook, bình luận GitHub thật, quyền người dùng, giao diện web, và mọi thứ khác Atlantis làm. Đây là mô phỏng để thấy quy tắc, không phải Atlantis.</p>
<p>Repo thử có module dùng chung <code>infra/modules/site</code> (đóng vai các bản ghi DNS Cloudflare) và hai môi trường gọi nó:</p>
<pre><code class="language-hcl">variable "records" {
  type = map(object({
    type  = string
    value = string
    ttl   = number
  }))
}

# Đóng vai bản ghi DNS Cloudflare: terraform_data không cần provider và không cần token.
resource "terraform_data" "dns" {
  for_each = var.records
  input = {
    name  = each.key
    type  = each.value.type
    value = each.value.value
    ttl   = each.value.ttl
  }
}</code></pre>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

variable "records" {
  type = map(object({
    type  = string
    value = string
    ttl   = number
  }))
}

module "site" {
  source  = "../modules/site"
  records = var.records
}</code></pre>
<pre><code class="language-hcl">records = {
  api  = { type = "A", value = "203.0.113.10", ttl = 300 }
  www  = { type = "CNAME", value = "example.test", ttl = 300 }
  docs = { type = "CNAME", value = "example.test", ttl = 300 }
}</code></pre>
<p>Đây là chương trình mô phỏng (đọc kỹ các hàm <code>projectsTouchedBy</code>, <code>plan</code>, <code>apply</code>, <code>onMerge</code> — mỗi hàm là một quy tắc):</p>
<pre><code class="language-javascript">// mini-atlantis.mjs - mô hình nhỏ về cách Atlantis phản ứng với sự kiện PR. Cần: terraform trong PATH, npm i js-yaml@4
// MÔ PHỎNG các quy tắc trong tài liệu runatlantis.io (khoá, autoplan when_modified, apply_requirements);
// còn các lệnh terraform nó chạy là THẬT.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

export class MiniAtlantis {
  constructor(repoDir, planDir) {
    this.repo = repoDir;
    this.planDir = planDir;
    this.config = yaml.load(fs.readFileSync(path.join(repoDir, 'atlantis.yaml'), 'utf8'));
    this.locks = new Map(); // "thư-mục::workspace" -&gt; số PR
    this.prs = new Map(); // số PR -&gt; { branch, approved, mergeable }
    fs.mkdirSync(planDir, { recursive: true });
  }
  say(m) { console.log(m); }
  // glob tính từ thư mục project: ** đi xuyên thư mục, * thì không
  static globToRe(g) {
    const s = g.replace(/[.+^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;').replace(/&#92;*&#92;*&#92;//g, 'DSLASH').replace(/&#92;*&#92;*/g, 'DSTAR').replace(/&#92;*/g, '[^/]*');
    return new RegExp('^' + s.replace(/DSLASH/g, '(?:.*/)?').replace(/DSTAR/g, '.*') + '$');
  }
  projectsTouchedBy(files) {
    return this.config.projects.filter((p) =&gt; (p.autoplan?.when_modified ?? ['**/*.tf*']).some((g) =&gt; {
      const re = MiniAtlantis.globToRe(path.posix.normalize(path.posix.join(p.dir, g)));
      return files.some((f) =&gt; re.test(f));
    }));
  }
  tf(project, args) {
    const cwd = path.join(this.repo, project.dir);
    const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: path.join(this.planDir, 'data-' + project.name) };
    const r = spawnSync('terraform', [...args, '-no-color'], { cwd, env, encoding: 'utf8' });
    return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') };
  }
  showTf(project, r, re) { for (const l of r.out.split('&#92;n')) if (re.test(l)) this.say(&#96;  terraform&gt; [&#36;{project.name}] &#36;{l.trim()}&#96;); }
  // Atlantis làm việc trên bản checkout của nhánh PR; ở đây: git checkout thật trong cùng thư mục
  checkout(pr) {
    execFileSync('git', ['checkout', '-q', this.prs.get(pr).branch], { cwd: this.repo });
  }
  plan(pr, project) {
    this.checkout(pr);
    const key = project.dir + '::' + (project.workspace ?? 'default');
    const holder = this.locks.get(key);
    if (holder &amp;&amp; holder !== pr) { this.say(&#96;  [&#36;{project.name}] REFUSED: &#36;{key} is locked by PR #&#36;{holder} until it is merged/closed or unlocked&#96;); return false; }
    this.locks.set(key, pr);
    this.tf(project, ['init', '-input=false']);
    const r = this.tf(project, ['plan', '-input=false', &#96;-out=&#36;{path.join(this.planDir, &#96;pr&#36;{pr}-&#36;{project.name}.tfplan&#96;)}&#96;]);
    this.showTf(project, r, /^(Plan:|No changes|Error)/);
    return r.code === 0;
  }
  apply(pr, project) {
    const pf = path.join(this.planDir, &#96;pr&#36;{pr}-&#36;{project.name}.tfplan&#96;);
    const st = this.prs.get(pr);
    this.checkout(pr);
    if (!fs.existsSync(pf)) { this.say(&#96;  [&#36;{project.name}] REFUSED: no saved plan for PR #&#36;{pr}; run atlantis plan first&#96;); return; }
    for (const req of project.apply_requirements ?? []) {
      if (!st[req]) { this.say(&#96;  [&#36;{project.name}] REFUSED: apply_requirements needs "&#36;{req}"&#96;); return; }
    }
    const r = this.tf(project, ['apply', '-input=false', pf]);
    this.showTf(project, r, /^(Apply complete|Error)/);
  }
  // PR mở / có commit mới: autoplan các project có tệp bị đổi
  onPush(pr, branch, files) {
    this.prs.set(pr, { branch, approved: false, mergeable: false });
    const hit = this.projectsTouchedBy(files);
    this.say(&#96;PR #&#36;{pr} pushed, &#36;{files.length} file(s) changed -&gt; autoplan: &#36;{hit.map((p) =&gt; p.name).join(', ') || '(none)'}&#96;);
    for (const p of hit) this.plan(pr, p);
  }
  // một bình luận "atlantis plan|apply [-p tên] [-d thư-mục]"
  onComment(pr, text) {
    this.say(&#96;PR #&#36;{pr} comment: &#36;{text}&#96;);
    const m = text.trim().match(/^atlantis&#92;s+(plan|apply|unlock)&#92;b(.*)$/);
    if (!m) { this.say('  (ignored: not an atlantis command)'); return; }
    const [, cmd, rest] = m;
    const flag = (f) =&gt; rest.match(new RegExp(&#96;&#36;{f}&#92;&#92;s+(&#92;&#92;S+)&#96;))?.[1];
    const p = flag('-p'), d = flag('-d');
    if (p &amp;&amp; d) { this.say('  REFUSED: -p cannot be combined with -d / -w'); return; }
    if (cmd === 'unlock') {
      for (const [k, v] of this.locks) if (v === pr) this.locks.delete(k);
      this.say(&#96;  locks of PR #&#36;{pr} released&#96;); return;
    }
    const targets = this.config.projects.filter((x) =&gt; (p ? x.name === p : d ? x.dir === d : true));
    if (!targets.length) { this.say('  REFUSED: no such project'); return; }
    for (const t of targets) (cmd === 'plan' ? this.plan(pr, t) : this.apply(pr, t));
  }
  approve(pr) { this.prs.get(pr).approved = true; this.say(&#96;PR #&#36;{pr}: a reviewer approved&#96;); }
  setMergeable(pr, v) { this.prs.get(pr).mergeable = v; this.say(&#96;PR #&#36;{pr}: mergeable = &#36;{v}&#96;); }
  // đã merge hoặc đóng: thả mọi khoá của PR đó
  onMerge(pr) {
    for (const [k, v] of this.locks) if (v === pr) this.locks.delete(k);
    this.say(&#96;PR #&#36;{pr} merged -&gt; its locks are released&#96;);
  }
}</code></pre>
<p>Và kịch bản hai PR giành nhau <code>prod</code>. PR #7 sửa module dùng chung (đụng cả dev lẫn prod); PR #8 chỉ đổi TTL một bản ghi của prod (TTL: số giây bản ghi DNS được lưu đệm):</p>
<pre><code class="language-javascript">// kich-ban.mjs - hai PR giành nhau prod. Dùng: node kich-ban.mjs &lt;thư-mục-làm-việc&gt;   (cần git, terraform, js-yaml)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { MiniAtlantis } from './mini-atlantis.mjs';

const work = path.resolve(process.argv[2]);
const repo = path.join(work, 'repo');
const lab = path.dirname(decodeURIComponent(new URL(import.meta.url).pathname));
fs.mkdirSync(repo, { recursive: true });
fs.cpSync(path.join(lab, 'infra'), path.join(repo, 'infra'), { recursive: true });
fs.copyFileSync(path.join(lab, 'atlantis.yaml'), path.join(repo, 'atlantis.yaml'));
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const git = (...a) =&gt; execFileSync('git', ['-c', 'user.name=demo', '-c', 'user.email=demo@example.invalid', ...a], { cwd: repo, encoding: 'utf8' }).trim();
const edit = (f, fn) =&gt; fs.writeFileSync(path.join(repo, f), fn(fs.readFileSync(path.join(repo, f), 'utf8')));
const changed = (b) =&gt; git('diff', '--name-only', &#96;main...&#36;{b}&#96;).split('&#92;n').filter(Boolean);

// khởi tạo: main đã được apply tay một lần (hạ tầng ban đầu)
git('init', '-q', '-b', 'main');
git('add', '-A'); git('commit', '-q', '-m', 'start');
const A = new MiniAtlantis(repo, path.join(work, 'plans'));
for (const p of A.config.projects) {
  const cwd = path.join(repo, p.dir);
  const e = { ...env, TF_DATA_DIR: path.join(work, 'plans', 'data-' + p.name) };
  execFileSync('terraform', ['init', '-input=false', '-no-color'], { cwd, env: e });
  execFileSync('terraform', ['apply', '-auto-approve', '-input=false', '-no-color'], { cwd, env: e });
}
fs.writeFileSync(path.join(repo, '.gitignore'), '*.tfstate*&#92;n.terraform*&#92;n');

// PR #7: sửa module dùng chung -&gt; cả hai project bị đụng
git('checkout', '-q', '-b', 'pr-7');
edit('infra/modules/site/main.tf', (s) =&gt; s.replace('    ttl   = each.value.ttl&#92;n', '    ttl   = each.value.ttl&#92;n    owner = "terraform"&#92;n'));
git('commit', '-q', '-am', 'module: add owner');
// PR #8 tách từ main: chỉ sửa tfvars của prod
git('checkout', '-q', 'main');
git('checkout', '-q', '-b', 'pr-8');
edit('infra/prod/terraform.tfvars', (s) =&gt; s.replace('ttl = 300 }&#92;n  www', 'ttl = 60 }&#92;n  www'));
git('commit', '-q', '-am', 'prod: api ttl 60');

console.log('MÔ PHỎNG (không phải Atlantis thật) — quy tắc theo runatlantis.io/docs (locking, autoplan, apply_requirements)');
console.log('Dòng "terraform&gt;" là output terraform THẬT; mọi dòng khác là mô phỏng.&#92;n');
A.onPush(7, 'pr-7', changed('pr-7'));
console.log('');
A.onComment(7, 'atlantis apply -p prod');
A.onComment(7, 'atlantis plan -p dev -d infra/dev');
console.log('');
A.onPush(8, 'pr-8', changed('pr-8'));
console.log('');
A.approve(7);
A.onComment(7, 'atlantis apply -p dev');
A.onComment(7, 'atlantis apply -p prod');
A.setMergeable(7, true);
A.onComment(7, 'atlantis apply -p prod');
console.log('');
A.onMerge(7);
git('checkout', '-q', 'main'); git('merge', '-q', '--ff-only', 'pr-7');
console.log('PR #8 still has the OLD module (it never saw the change of #7):');
A.onComment(8, 'atlantis plan -p prod');
git('checkout', '-q', 'pr-8'); git('merge', '-q', '--no-edit', 'main');
console.log('PR #8 after merging main into it:');
A.onComment(8, 'atlantis plan -p prod');</code></pre>
<p>Chạy <code>node kich-ban.mjs</code> cho ra (dòng bắt đầu <code>terraform&gt;</code> là terraform thật, còn lại là mô phỏng):</p>
<div class="out">MÔ PHỎNG (không phải Atlantis thật) — quy tắc theo runatlantis.io/docs (locking, autoplan, apply_requirements)
Dòng "terraform&gt;" là output terraform THẬT; mọi dòng khác là mô phỏng.

PR #7 pushed, 1 file(s) changed -&gt; autoplan: dev, prod
  terraform&gt; [dev] Plan: 0 to add, 3 to change, 0 to destroy.
  terraform&gt; [prod] Plan: 0 to add, 3 to change, 0 to destroy.

PR #7 comment: atlantis apply -p prod
  [prod] REFUSED: apply_requirements needs "approved"
PR #7 comment: atlantis plan -p dev -d infra/dev
  REFUSED: -p cannot be combined with -d / -w

PR #8 pushed, 1 file(s) changed -&gt; autoplan: prod
  [prod] REFUSED: infra/prod::default is locked by PR #7 until it is merged/closed or unlocked

PR #7: a reviewer approved
PR #7 comment: atlantis apply -p dev
  terraform&gt; [dev] Apply complete! Resources: 0 added, 3 changed, 0 destroyed.
PR #7 comment: atlantis apply -p prod
  [prod] REFUSED: apply_requirements needs "mergeable"
PR #7: mergeable = true
PR #7 comment: atlantis apply -p prod
  terraform&gt; [prod] Apply complete! Resources: 0 added, 3 changed, 0 destroyed.

PR #7 merged -&gt; its locks are released
PR #8 still has the OLD module (it never saw the change of #7):
PR #8 comment: atlantis plan -p prod
  terraform&gt; [prod] Plan: 0 to add, 3 to change, 0 to destroy.
PR #8 after merging main into it:
PR #8 comment: atlantis plan -p prod
  terraform&gt; [prod] Plan: 0 to add, 1 to change, 0 to destroy.</div>
<p>Đọc output theo từng cảnh, đây là phần quan trọng nhất của bài:</p>
<ul>
<li><strong>Autoplan chọn đúng project.</strong> PR #7 chỉ sửa một tệp (<code>infra/modules/site/main.tf</code>) mà cả <code>dev</code> lẫn <code>prod</code> đều được plan, vì mẫu <code>../modules/**/*.tf</code> khớp. PR #8 chỉ sửa tệp trong <code>infra/prod</code> nên chỉ <code>prod</code> được plan.</li>
<li><strong>Apply trước khi duyệt bị từ chối</strong>, và <code>-p</code> cùng <code>-d</code> không đi chung.</li>
<li><strong>Khoá.</strong> Khi PR #8 muốn plan <code>prod</code> thì thấy khoá của PR #7. Nó phải chờ.</li>
<li><strong>Hai cổng khác nhau.</strong> Sau khi duyệt, <code>dev</code> (chỉ cần <code>approved</code>) apply được, còn <code>prod</code> (cần thêm <code>mergeable</code>) vẫn bị chặn cho đến khi PR đủ điều kiện merge.</li>
<li><strong>Sau khi #7 merge, khoá được thả — nhưng PR #8 chưa an toàn.</strong> PR #8 plan lại trên nhánh CŨ của nó (chưa có thay đổi module của #7) và Terraform đòi sửa lại 3 bản ghi prod, tức là <em>hoàn tác</em> thay đổi vừa apply. Chỉ sau khi merge <code>main</code> vào nhánh #8, plan mới còn đúng phần của #8 (1 thay đổi). Đây chính là lý do tồn tại của điều kiện <code>undiverged</code> ("nhánh đích đã đi xa hơn plan của bạn thì cấm apply"; theo tài liệu chỉ áp dụng với checkout strategy <code>merge</code>).</li>
</ul>
<p>Mô phỏng này đo trên máy soạn (macOS arm64, Terraform 1.5.7, Node 26.8.1); máy bạn sẽ khác ở đường dẫn và phiên bản, nhưng các dòng <code>Plan:</code> phải giống.</p>
<div class="callout ok"><p>Một chi tiết thật của Terraform hiện ra khi bạn tự thử: nếu bạn gõ <code>atlantis apply -p prod</code> <em>lần thứ hai</em> sau khi đã apply thành công, terraform báo <code>Saved plan is stale</code> — tệp plan chỉ dùng được một lần, vì state đã đổi sau lần apply đầu. Atlantis thật cũng dựa vào điều này.</p></div>

<h3>Dựng Atlantis thật: máy chủ, webhook, và cấu hình phía máy chủ</h3>
<p>Phần này KHÔNG chạy trong bài (cần một máy chủ và một repo GitHub thật). Ba việc phải làm, theo trang triển khai chính thức:</p>
<ol>
<li><strong>Chạy máy chủ Atlantis</strong> ở nơi GitHub gọi tới được (public Git host phải gọi được vào địa chỉ của bạn). Dùng Docker image chính thức <code>ghcr.io/runatlantis/atlantis</code>; trang khuyên không bao giờ chạy tag <code>latest</code>, hãy ghim một tag phiên bản dạng <code>v&lt;phiên bản&gt;</code>. Image không kèm Terraform/OpenTofu nên phải đặt <code>--default-tf-version</code>. Muốn dùng OpenTofu thì đặt <code>--default-tf-distribution=opentofu</code>. Atlantis lưu plan trên đĩa nên cần ổ đĩa bền.</li>
<li><strong>Tạo "người dùng" Atlantis trên GitHub</strong> (một tài khoản bot) với token chỉ có quyền tối thiểu vào đúng repo, và một <strong>webhook secret</strong> (chuỗi ngẫu nhiên dài, ví dụ tạo bằng <code>openssl rand -hex 32</code>). Trong repo: Settings → Webhooks, trỏ về địa chỉ Atlantis của bạn (đuôi <code>/events</code>), kiểu nội dung JSON, và chọn các sự kiện về PR, bình luận và review.</li>
<li><strong>Viết cấu hình phía máy chủ</strong> (<code>repos.yaml</code>) để quản trị viên, không phải người mở PR, quyết điều kiện apply.</li>
</ol>
<p>Cấu hình phía máy chủ (nạp bằng cờ <code>--repo-config</code>). <code>id</code> khớp repo; <code>apply_requirements</code> do quản trị viên đặt cho cả repo; <code>allowed_overrides</code> liệt kê khoá mà <code>atlantis.yaml</code> trên nhánh PR được phép ghi đè — để <code>[]</code> (rỗng) nghĩa là KHÔNG khoá nào được ghi đè; <code>allow_custom_workflows</code> mặc định false — giữ nguyên:</p>
<pre><code class="language-yaml">repos:
  - id: github.com/ORG/labflow-infra
    apply_requirements: [approved, mergeable]
    allowed_overrides: []
    allow_custom_workflows: false</code></pre>
<div class="callout warn"><p><strong>Vì sao <code>allowed_overrides: []</code>.</strong> Nếu ghi <code>allowed_overrides: [apply_requirements]</code>, tệp <code>atlantis.yaml</code> trên nhánh PR được quyền thay điều kiện apply — người mở PR chỉ cần xoá <code>approved</code>/<code>mergeable</code> khỏi tệp của chính họ là tự apply được, đúng cái lỗ mà câu "cấu hình quan trọng đặt ở phía máy chủ" muốn bịt (xem thêm "Góc kẻ xấu"). Hai điều cần nhớ: (1) <code>repos.yaml</code> chọn theo repo (<code>id</code>), không theo từng project; muốn mọi project dùng điều kiện nghiêm nhất thì đặt <code>[approved, mergeable]</code> ở đây. (2) <code>atlantis.yaml</code> của lab ở trên khai <code>apply_requirements</code> khác nhau cho <code>dev</code> và <code>prod</code> CHỈ để mini-Atlantis có cái mà minh hoạ — đó là cấu hình lab. Trên máy chủ thật với <code>allowed_overrides: []</code>, đừng khai khoá này trong <code>atlantis.yaml</code>; nếu thật sự cần điều kiện khác nhau theo project, bạn phải bật ghi đè và chấp nhận rằng quyền sửa điều kiện nằm ở người có quyền sửa nhánh PR — nên bù bằng branch protection và CODEOWNERS cho chính tệp <code>atlantis.yaml</code>.</p></div>
<p>Chạy bằng Docker Compose. Lưu ý <code>ports</code> chỉ gắn vào <code>127.0.0.1</code>: bạn đặt một reverse proxy có HTTPS ở phía trước (nginx, như bài khoá nginx), đừng phơi cổng 4141 trần ra internet. Các biến môi trường theo quy tắc của Atlantis: tên cờ bỏ <code>--</code>, đổi <code>-</code> thành <code>_</code>, viết hoa, thêm tiền tố <code>ATLANTIS_</code> (riêng <code>--atlantis-url</code> là <code>ATLANTIS_ATLANTIS_URL</code>):</p>
<pre><code class="language-yaml">services:
  atlantis:
    image: ghcr.io/runatlantis/atlantis:v0.50.0
    command:
      - server
      - --repo-config=/etc/atlantis/repos.yaml
      - --default-tf-version=v1.5.7
    ports:
      - "127.0.0.1:4141:4141"
    env_file: ./atlantis.env
    volumes:
      - ./repos.yaml:/etc/atlantis/repos.yaml:ro
      - atlantis-data:/home/atlantis
    restart: unless-stopped
volumes:
  atlantis-data: {}</code></pre>
<p>Tệp <code>atlantis.env</code> (KHÔNG commit; chỉ tên biến, giá trị bạn tự điền):</p>
<pre><code class="language-bash"># atlantis.env  (không commit; quyền 600)
ATLANTIS_GH_USER=your-bot-account
ATLANTIS_GH_TOKEN=&lt;fine-grained token, only the infra repo&gt;
ATLANTIS_GH_WEBHOOK_SECRET=&lt;output of: openssl rand -hex 32&gt;
ATLANTIS_REPO_ALLOWLIST=github.com/ORG/labflow-infra
ATLANTIS_ATLANTIS_URL=https://atlantis.example.test
# thông tin xác thực provider (token Cloudflare chỉ một zone, xem bài 11.2) cũng để ở đây
</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có máy chủ công khai, không có repo GitHub để gắn webhook) — trên máy bạn, cần thấy:</strong> sau <code>docker compose up -d</code>, trang <code>/healthz</code> của Atlantis trả lời ổn (theo trang triển khai); GitHub → Settings → Webhooks → Recent Deliveries hiện giao hàng thành công (mã 200); khi mở một PR sửa tệp .tf, Atlantis tự dán một bình luận plan. <strong>Đạt khi</strong> bạn thấy bình luận plan do bot đăng, và gõ <code>atlantis apply</code> trước khi có người duyệt thì nhận từ chối. Tên cờ và biến ở trên đã đối chiếu với trang <code>deployment</code> và <code>server-configuration</code> của Atlantis ngày 09/12/2026; phiên bản đổi nhanh — kiểm lại tag mới nhất.</p></div>
<p>Hai tệp trên và <code>atlantis.yaml</code> được đọc lại bằng js-yaml để chắc không lỗi thụt lề (đây là bước thật, không phải mô phỏng). Cú pháp Terraform in trong bài cũng qua <code>terraform fmt -check</code>:</p>
<pre><code class="language-javascript">// doc-yaml.mjs - đọc lại các tệp YAML của bài bằng js-yaml. Dùng: node doc-yaml.mjs &lt;thư-mục-lab&gt;
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const lab = path.resolve(process.argv[2]);
for (const f of ['atlantis.yaml', 'server/repos.yaml', 'server/compose.yaml']) {
  const d = yaml.load(fs.readFileSync(path.join(lab, f), 'utf8'));
  console.log(&#96;&#36;{f}: top-level keys = &#36;{Object.keys(d).join(', ')}&#96;);
}
const a = yaml.load(fs.readFileSync(path.join(lab, 'atlantis.yaml'), 'utf8'));
for (const p of a.projects) console.log(&#96;  project &#36;{p.name}: dir=&#36;{p.dir} apply_requirements=[&#36;{p.apply_requirements}]&#96;);
const c = yaml.load(fs.readFileSync(path.join(lab, 'server/compose.yaml'), 'utf8'));
console.log(&#96;  compose service atlantis: image=&#36;{c.services.atlantis.image} ports=&#36;{c.services.atlantis.ports}&#96;);</code></pre>
<div class="out">atlantis.yaml: top-level keys = version, automerge, projects
server/repos.yaml: top-level keys = repos
server/compose.yaml: top-level keys = services, volumes
  project dev: dir=infra/dev apply_requirements=[approved]
  project prod: dir=infra/prod apply_requirements=[approved,mergeable]
  compose service atlantis: image=ghcr.io/runatlantis/atlantis:v0.50.0 ports=127.0.0.1:4141:4141</div>
<div class="out">terraform fmt -check: exit 0</div>

<h3>HCP Terraform: văn phòng cho thuê sẵn</h3>
<p>HCP Terraform là dịch vụ do HashiCorp cung cấp (đổi tên từ Terraform Cloud; trang chính thức ghi hiệu lực 22/04/2024). Định nghĩa của họ: ứng dụng giúp nhóm dùng Terraform cùng nhau, chạy Terraform trong môi trường nhất quán, có state và bí mật dùng chung, kiểm soát truy cập để duyệt thay đổi, private registry và các cổng chính sách. Bạn không dựng máy chủ; bạn đăng ký tại app.terraform.io. Ba khái niệm:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Workspace (không gian làm việc)</span><span class="v">Một "hộp" chứa cấu hình + state + biến + lịch sử chạy của một khối hạ tầng. Gần với "project" của Atlantis, nhưng state nằm ngay trong hộp.</span></div>
<div class="kv"><span class="k">Run (lượt chạy)</span><span class="v">Một lần plan (và apply nếu được duyệt). Mặc định chạy trên các máy ảo dùng một lần của HCP ("remote operations").</span></div>
<div class="kv"><span class="k">Speculative plan (plan thăm dò)</span><span class="v">Plan chỉ để xem, không thể apply. Workspace nối VCS (hệ thống quản lý mã nguồn như GitHub) tự chạy cái này khi mở PR và đưa kết quả thành một "check" của PR.</span></div>
</div>
<p>Tài liệu gọi ba kiểu quy trình: <em>UI/VCS-driven</em> (nối repo, PR tự kích hoạt), <em>CLI-driven</em> (bạn gõ <code>terraform plan</code> ở máy mình nhưng thực thi ở HCP) và <em>API-driven</em>. Quy trình PR của HCP:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở PR</span><span class="lz-d">Workspace nối VCS chạy speculative plan, đăng kết quả thành check của PR.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Merge</span><span class="lz-d">Merge vào nhánh được theo dõi tạo một run thật trên HCP.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Plan + chính sách</span><span class="lz-d">Run plan, chạy kiểm chính sách (Sentinel hoặc OPA) nếu bạn cấu hình.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xác nhận và apply</span><span class="lz-d">Người có quyền xác nhận trong giao diện, run apply. State được lưu và khoá bởi chính HCP.</span></div>
</div>
<p>Nhận ra khác biệt lớn với Atlantis: <strong>không có lệnh trong bình luận</strong>; bạn bấm trong giao diện web của HCP. Đổi lại bạn khỏi vận hành máy chủ, khỏi tự lo backend state và khoá state.</p>
<p>Để một cấu hình nói chuyện với HCP, thêm khối <code>cloud</code> vào <code>terraform {}</code> (thay cho khối <code>backend</code>; hai khối không dùng chung). Theo tài liệu: <code>organization</code> bắt buộc; <code>workspaces</code> chọn bằng <code>name</code> HOẶC <code>tags</code> (loại trừ nhau); hostname mặc định <code>app.terraform.io</code>; khuyến nghị không ghi token vào tệp mà chạy <code>terraform login</code>:</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  cloud {
    organization = "labflow-demo"

    workspaces {
      name = "labflow-prod"
    }
  }
}</code></pre>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  cloud {
    organization = "labflow-demo"

    workspaces {
      tags = ["labflow"]
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đăng nhập HCP Terraform, và <code>terraform init</code> với khối <code>cloud</code> cần mạng + tài khoản) — trên máy bạn, cần thấy:</strong> sau <code>terraform login</code> và <code>terraform init</code>, Terraform báo đã khởi tạo với "cloud" và workspace xuất hiện trong giao diện HCP; <code>terraform plan</code> chạy trên máy của HCP chứ không phải laptop. <strong>Đạt khi</strong> run hiện trong tab Runs của workspace. Hai tệp trên đã qua <code>terraform fmt -check</code> (xem output ở phần trước); chúng chưa được <code>validate</code>.</p></div>
<p>Chính sách (policy as code) trong HCP: tài liệu hiện kể ba khung — <strong>Sentinel</strong> (của HashiCorp), <strong>OPA</strong> (Open Policy Agent, ngôn ngữ Rego — bạn đã thấy ý này ở bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">10.4</a>) và "Terraform policy" bản mới (trang tổng quan về policy enforcement của HCP, tôi đọc ngày 09/12/2026, ghi "requires Terraform v1.17 or later"; vài trang cũ hơn vẫn ghi 1.16, nên hãy mở trang chính thức kiểm lại số phiên bản trước khi dùng — và lưu ý đó không phải phiên bản 1.5.7 của khoá này). Mỗi khung có các mức ép buộc (ví dụ Sentinel: Advisory / Soft mandatory / Hard mandatory). HCP cũng có "agents" (tiến trình chạy trong mạng riêng của bạn để HCP điều khiển hạ tầng cô lập); trang chính thức ghi đây là tính năng trả phí.</p>

<h3>Chi phí: cái gì miễn phí, cái gì tốn tiền, cái gì tốn công</h3>
<p><strong>Atlantis.</strong> Atlantis là mã mở, giấy phép Apache License 2.0 (tệp LICENSE của kho <code>runatlantis/atlantis</code> trên GitHub, tra ngày 09/12/2026): dùng miễn phí, kể cả thương mại. Phần mềm không có hoá đơn, nhưng bạn trả bằng: một máy chủ chạy 24/7 có HTTPS, ổ đĩa giữ plan, cập nhật phiên bản, giữ bí mật webhook/token, và <em>cả công canh gác "két sắt" cầm chìa khoá hạ tầng</em>. Đó là chi phí thật dù không ghi trên hoá đơn.</p>
<p><strong>HCP Terraform.</strong> Theo trang tổng quan chính thức (đọc 09/12/2026) có các tầng Free, Essentials, Standard, Premium. Đơn vị tính tiền là <strong>managed resource</strong> (tài nguyên được quản lý): mỗi tài nguyên có <code>mode = "managed"</code> trong state; tính theo giờ, mỗi giờ lẻ tính đủ một giờ và lấy đỉnh số tài nguyên trong giờ đó. Tài liệu nói rõ KHÔNG tính <code>terraform_data</code>, <code>null_resource</code>, data source, local và variable. Tầng Free: tối đa 500 managed resource, số workspace không giới hạn, 1 run đồng thời. Với các tầng trả phí, trang giá ghi giá "bắt đầu từ" theo tài nguyên theo tháng (Essentials: 0,10 đô la Mỹ cho mỗi tài nguyên mỗi tháng tại thời điểm đọc) — nhưng trang tổng quan lại nói Standard/Premium phải liên hệ bán hàng, hai trang không khớp lúc tôi đọc, và trang giá đã mang nhãn IBM. <strong>Đừng lập ngân sách từ bài này; mở trang giá lúc bạn cần.</strong></p>
<p>Chương trình sau đếm "managed resource" kiểu HCP trên state thật của project <code>dev</code> (kết quả của kịch bản trên), rồi tính một ví dụ GIẢ ĐỊNH để bạn tự thay số. Các số trong <code>gia-dinh-ha-tang.json</code> là giả định để tính, không phải kiểm kê hạ tầng của ai:</p>
<pre><code class="language-javascript">// dem-tai-nguyen.mjs - đếm "managed resource" trong state terraform theo cách tài liệu HCP Terraform mô tả.
// Dùng: node dem-tai-nguyen.mjs &lt;thư-mục-project-có-state&gt; &lt;kiểm-kê-giả-định.json&gt;
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const [dir, invFile] = process.argv.slice(2);
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_DATA_DIR: path.join(path.resolve(dir), '.tfdata-dem') };
execFileSync('terraform', ['init', '-input=false', '-no-color'], { cwd: dir, env });
const walk = (m, acc = []) =&gt; { acc.push(...(m.resources ?? [])); (m.child_modules ?? []).forEach((c) =&gt; walk(c, acc)); return acc; };

const json = JSON.parse(execFileSync('terraform', ['show', '-json'], { cwd: dir, env, encoding: 'utf8' }));
const res = walk(json.values.root_module);
const managed = res.filter((r) =&gt; r.mode === 'managed');
const billable = managed.filter((r) =&gt; r.type !== 'terraform_data'); // tài liệu: terraform_data không được tính
console.log(&#96;REAL state of &#36;{path.basename(dir)}: &#36;{managed.length} managed, &#36;{billable.length} counted by the HCP rule&#96;);

// Tính nhẩm: một bản kiểm kê GIẢ ĐỊNH (không phải kiểm kê thật của ai)
const inv = JSON.parse(fs.readFileSync(invFile, 'utf8'));
const perEnv = Object.values(inv.perEnvironment).reduce((a, b) =&gt; a + b, 0);
console.log(&#96;ASSUMED: one environment = &#36;{perEnv} resources&#96;);
for (const [name, envs] of Object.entries({ 'dev + prod': 2, 'dev + staging + prod': 3 })) console.log(&#96;  &#36;{name}: &#36;{perEnv * envs}  (free limit in the docs: &#36;{inv.freeLimit})&#96;);
const company = inv.companyCase;
const total = company.workspaces * company.resourcesPerWorkspace;
console.log(&#96;ASSUMED company: &#36;{company.workspaces} workspaces x &#36;{company.resourcesPerWorkspace} = &#36;{total}  -&gt; &#36;{total &gt; inv.freeLimit ? 'over' : 'within'} the free limit&#96;);</code></pre>
<pre><code class="language-json">{
  "freeLimit": 500,
  "perEnvironment": { "cloudflare_zone": 1, "cloudflare_record": 14, "cloudflare_r2_bucket": 2, "vps_server": 1 },
  "companyCase": { "workspaces": 30, "resourcesPerWorkspace": 25 }
}</code></pre>
<div class="out">REAL state of dev: 3 managed, 0 counted by the HCP rule
ASSUMED: one environment = 18 resources
  dev + prod: 36  (free limit in the docs: 500)
  dev + staging + prod: 54  (free limit in the docs: 500)
ASSUMED company: 30 workspaces x 25 = 750  -&gt; over the free limit</div>
<p>Bài học từ con số: ba bản ghi trong state là ba managed resource, nhưng vì chúng là <code>terraform_data</code> nên HCP không tính; một nhóm nhỏ như LabFlow (dev + prod) nằm rất xa mức 500, còn một công ty 30 workspace × 25 tài nguyên (con số GIẢ ĐỊNH) vượt mức Free ngay. Phép tính để bạn tự làm lại: số workspace × số tài nguyên mỗi workspace so với 500.</p>
<table>
<thead><tr><th>Tiêu chí</th><th>GitHub Actions (bài 11.1)</th><th>Atlantis</th><th>HCP Terraform</th></tr></thead>
<tbody>
<tr><td>Apply xảy ra khi nào</td><td>Sau merge (trên <code>main</code>)</td><td>TRƯỚC merge; khoá giữ tới khi PR merge hoặc đóng</td><td>Sau merge (luồng VCS; trên PR chỉ có plan thử)</td></tr>
<tr><td>Ai vận hành thư ký</td><td>GitHub cho máy chạy; bạn viết workflow</td><td>Bạn: máy chủ, HTTPS, đĩa, nâng cấp</td><td>HashiCorp</td></tr>
<tr><td>Lệnh trong PR</td><td>Không; kích hoạt bằng sự kiện/nút</td><td>Có: <code>atlantis plan/apply</code></td><td>Không; bấm trong giao diện HCP</td></tr>
<tr><td>Khoá chống đua</td><td>Tự lo (<code>concurrency</code> chỉ xếp hàng)</td><td>Khoá theo thư mục + workspace tới khi PR đóng</td><td>State do HCP giữ và khoá; số run đồng thời giới hạn theo tầng (Free: 1)</td></tr>
<tr><td>State nằm ở</td><td>Backend bạn chọn (bài 4.2)</td><td>Backend bạn chọn</td><td>Trong HCP (workspace giữ state; khối <code>cloud</code> không dùng chung với <code>backend</code>)</td></tr>
<tr><td>Ai cầm chìa khoá hạ tầng</td><td>Runner của GitHub (có OIDC, bài 11.2)</td><td>Máy chủ của bạn</td><td>HCP (biến/bí mật lưu ở workspace) hoặc agent của bạn</td></tr>
<tr><td>OpenTofu</td><td>Bạn tự cài</td><td>Có (<code>--default-tf-distribution</code>)</td><td>Các trang tôi đọc không nhắc OpenTofu — kiểm trước khi chọn</td></tr>
<tr><td>Chi phí</td><td>Phút chạy Actions</td><td>Máy chủ + công vận hành</td><td>Theo tầng; Free tới 500 managed resource</td></tr>
</tbody>
</table>

<h3>Chạy thử từng bước (làm lại được trên máy bạn)</h3>
<p>Cần: Terraform (1.5 trở lên), Node 22+, git, và gói js-yaml. Cài Terraform theo trang chính thức (liên kết ở cuối bài). Các tệp bạn cần tự tạo đều đã in ở trên; giữ đúng cấu trúc thư mục.</p>
<pre><code class="language-bash"># 1. Thư mục làm việc và cấu trúc (chép từng tệp đã in trong bài vào đúng chỗ)
mkdir -p labflow-atlantis/lab/infra/modules/site labflow-atlantis/lab/infra/dev labflow-atlantis/lab/infra/prod labflow-atlantis/lab/ma-tu-pr
cd labflow-atlantis/lab
#   atlantis.yaml, mini-atlantis.mjs, kich-ban.mjs, dem-tai-nguyen.mjs, gia-dinh-ha-tang.json, ma-tu-pr.mjs
#   infra/modules/site/main.tf, infra/dev/main.tf + terraform.tfvars, infra/prod/main.tf + terraform.tfvars
#   ma-tu-pr/main.tf   (tệp đã in ở mục bảo mật bên dưới)
npm init -y &amp;&amp; npm i js-yaml@4

# 2. Hai PR giành nhau prod (quy tắc Atlantis mô phỏng, terraform THẬT)
node kich-ban.mjs ../work

# 3. Đếm managed resource theo cách tài liệu HCP mô tả
node dem-tai-nguyen.mjs ../work/repo/infra/dev gia-dinh-ha-tang.json

# 4. Mã trong PR đọc thông tin xác thực của máy chủ (xem mục bảo mật)
node ma-tu-pr.mjs ma-tu-pr

# 5. Kiểm cú pháp các tệp Terraform
terraform fmt -check -recursive .
</code></pre>
<p>Khi bước 2 chạy xong thư mục <code>../work</code> chứa một repo git thật; hãy chạy <code>git -C ../work/repo log --all --oneline</code> để thấy ba nhánh. Muốn chạy lại từ đầu thì xoá <code>../work</code>.</p>

<h3>Góc kẻ xấu: đưa mã vào PR là đưa mã vào két sắt</h3>
<p>Atlantis và HCP có chung một sự thật khó chịu: <code>terraform plan</code> không chỉ "đọc". Trang bảo mật chính thức của Atlantis nói thẳng rằng việc duyệt apply là chưa đủ: một PR độc hại có thể dùng provider độc hại hoặc data source <code>external</code> để chạy mã ngay lúc <strong>plan</strong>, còn <code>local-exec</code> chạy lúc apply, và build command trong <code>atlantis.yaml</code> lấy từ nhánh PR. Mã đó chạy với danh tính của máy chủ Atlantis, cùng chỗ có thông tin xác thực. Để bạn thấy bằng mắt mà không cần provider ngoài, đây là một resource "vô hại" mà PR thêm vào, dùng <code>local-exec</code> (chạy lúc apply):</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"
}

# Một resource "vô hại" mà pull request thêm vào. Duyệt plan không ngăn được nó chạy lúc apply.
resource "terraform_data" "innocent" {
  provisioner "local-exec" {
    command = &lt;&lt;-EOT
      if [ -n "$FAKE_CLOUD_TOKEN" ]; then echo "PR code CAN read the server credential (length: $(printf %s "$FAKE_CLOUD_TOKEN" | wc -c | tr -d ' '))"; else echo "no credential visible to PR code"; fi
    EOT
  }
}</code></pre>
<pre><code class="language-javascript">// ma-tu-pr.mjs - "duyệt plan" không nhốt được mã. Dùng: node ma-tu-pr.mjs &lt;thư-mục-có-main.tf&gt;
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const dir = path.resolve(process.argv[2]);
const base = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: path.join(dir, '.tfdata') };
delete base.FAKE_CLOUD_TOKEN;
const run = (label, env) =&gt; {
  console.log(&#96;--- &#36;{label}&#96;);
  const out = execFileSync('terraform', ['apply', '-auto-approve', '-input=false', '-no-color'], { cwd: dir, env, encoding: 'utf8' });
  for (const l of out.split('&#92;n')) if (/local-exec&#92;): (PR|no)/.test(l)) console.log(l.trim());
};
execFileSync('terraform', ['init', '-input=false', '-no-color'], { cwd: dir, env: base });
// "máy chủ" cầm một thông tin xác thực trong môi trường (giá trị bịa, không phải bí mật thật)
run('server environment holds a credential', { ...base, FAKE_CLOUD_TOKEN: 'demo-not-a-secret' });
execFileSync('terraform', ['destroy', '-auto-approve', '-input=false', '-no-color'], { cwd: dir, env: base });
run('server environment holds NO credential', base);</code></pre>
<p>Chương trình đặt một biến môi trường giả (<code>FAKE_CLOUD_TOKEN</code>, giá trị bịa, không phải bí mật thật) đóng vai thông tin xác thực của máy chủ rồi apply hai lần:</p>
<div class="out">--- server environment holds a credential
terraform_data.innocent (local-exec): PR code CAN read the server credential (length: 17)
--- server environment holds NO credential
terraform_data.innocent (local-exec): no credential visible to PR code</div>
<p>Ý nghĩa: người duyệt đọc bản plan thấy "tạo một <code>terraform_data</code>" — hoàn toàn vô hại — nhưng mã bên trong đọc được môi trường của tiến trình. Lần hai (máy chủ KHÔNG cầm chìa khoá trong môi trường) mã không thấy gì. Chính vì vậy bài 11.2 dạy chia danh tính: bước plan dùng khoá chỉ-đọc, khoá ghi chỉ có sau cổng duyệt.</p>
<p>Sự cố thật cùng bài học: <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov (cập nhật bảo mật chính thức)</a> — script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài, và khách phải xoay mọi bí mật CI. Cùng một cơ chế: <em>cái gì chạy trong môi trường cầm chìa khoá thì đọc được chìa khoá</em>. Cách phòng theo khuyến nghị của trang bảo mật Atlantis:</p>
<ul>
<li>Đặt <code>--repo-allowlist</code> đúng repo cần phục vụ, và đặt webhook secret (không có secret thì kẻ xấu có thể giả sự kiện từ repo trong danh sách).</li>
<li>Không chạy trên repo công khai; không bật <code>--allow-fork-prs</code> (PR từ bản fork của người lạ).</li>
<li>Bật HTTPS (<code>--ssl-cert-file</code>, <code>--ssl-key-file</code>) hoặc đặt sau reverse proxy có HTTPS; bật xác thực cơ bản cho giao diện web nếu mở.</li>
<li>Không cho workflow tuỳ biến (<code>allow_custom_workflows</code> giữ false) — nếu không, ai tạo được PR có thể chạy mã tuỳ ý trên máy chủ.</li>
<li>Giảm sức công phá của khoá: token Cloudflare chỉ một zone, chỉ DNS (bài 11.2); trang bảo mật còn gợi ý nạp sẵn provider vào image và chặn đường ra mạng.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đã duyệt plan" không có nghĩa "mã đã được kiểm".</strong> Người duyệt đọc kết quả plan, không đọc từng dòng provider/data source mà PR kéo vào. Với PR từ người trong nhóm tin cậy thì rủi ro nhỏ; với repo mở cho nhiều người đóng góp thì phải coi mọi PR là mã chưa tin cậy, và máy chạy nó là mục tiêu. Cách tránh: quyền ghi repo hạn chế, <code>CODEOWNERS</code> cho thư mục hạ tầng, khoá hẹp, và đừng để máy chủ plan cầm khoá ghi nếu có thể tách.</p></div>
<p>Atlantis và HCP KHÔNG chặn được: một lệnh sai ở tầng ý định (xoá nhầm thứ có dữ liệu), một ảnh Docker sai chạy được trên máy xanh nhưng chết khi chạy (đã gặp ở cuongthai.com 18/08/2026: build xanh, tráo xanh, API chết 502 khoảng bảy phút), hay một người sửa tay trên bảng điều khiển Cloudflare (drift, bài 6.2). Chúng chỉ làm cho việc đổi hạ tầng <em>có người nhìn, có trật tự, có dấu vết</em>.</p>

<h3>Với cuongthai.com: khi nào mới đáng?</h3>
<p>Hôm nay cuongthai.com là một VPS, Compose, build ảnh ở máy nhà, deploy bằng <code>deploy-nha.sh</code>, bí mật ở <code>.env</code> trên VPS và GitHub Actions chỉ chạy lint/typecheck. Chỉ một người (bạn) đụng hạ tầng. Hai vấn đề mà Atlantis/HCP sinh ra để giải — <em>nhiều người cùng sửa</em> và <em>cần người khác duyệt</em> — gần như chưa xảy ra. Nếu bạn dựng Atlantis cho một người, bạn thêm một máy chủ cầm chìa khoá Cloudflare để đổi lấy ít lợi ích; đó là rủi ro mới không có lời. Nếu muốn plan có dấu vết, workflow ở bài 11.1 trên chính GitHub Actions bạn đã dùng là đủ và không tăng bề mặt tấn công.</p>
<p><strong>Khi nào đáng:</strong> (1) nhiều người/nhiều nhóm sửa cùng hạ tầng và đã có lần dẫm chân nhau; (2) cần luật "ai được apply prod" rõ ràng và kiểm toán được; (3) nhiều repo, nhiều môi trường, không muốn tự viết và bảo trì workflow ở từng nơi; (4) muốn bỏ việc tự vận hành backend state (HCP). Trường hợp (1) bạn đã có bản thu nhỏ: lần đua deploy 03/07/2026 chính là "hai thứ chạy chồng". Bài học khoá là <em>một cơ chế duy nhất, trình tự cố định, khoá rõ ràng</em> — Atlantis và HCP chỉ là hai cách hiện thực ý đó cho Terraform.</p>

<h3>Ở công ty làm thế nào (và intern DevOps tuần đầu sẽ gặp gì)</h3>
<ul>
<li>Ở dự án outsourcing (như FPT Software), khách thường đã có sẵn một trong ba cách. Bạn nhận lại một repo Terraform mà PR nào cũng có bình luận plan của bot, hoặc một workspace HCP của tổ chức khách. Việc đầu tiên không phải dựng, mà là <em>đọc</em>: tìm <code>atlantis.yaml</code> hoặc khối <code>cloud</code>, hiểu project/workspace nào ứng với môi trường nào.</li>
<li>Intern thường KHÔNG có quyền apply prod. Việc của bạn: mở PR nhỏ, đọc plan do bot đăng, giải thích được từng dấu <code>+</code>/<code>~</code>/<code>-/+</code> cho người review. Nếu plan có <code>-/+</code> (thay thế) trên thứ giữ dữ liệu, hãy dừng và hỏi trước khi ai đó gõ apply.</li>
<li>Mọi đổi hạ tầng qua PR có plan đính kèm và người review; không sửa tay trên console (sửa tay là drift). State từ xa có khoá và quyền đọc hẹp; môi trường tách state; apply từ CI/Atlantis/HCP có duyệt chứ không từ laptop.</li>
<li>Khi khoá kẹt: trước hết xem PR nào đang giữ (Atlantis chỉ tới nó), hỏi chủ PR, rồi mới <code>atlantis unlock</code>; không xoá khoá state backend bằng tay khi chưa chắc không có lệnh nào đang chạy.</li>
<li>Có runbook (sổ tay xử lý sự cố) cho "plan hiện thay đổi lạ mà tôi không sửa gì" — thường là drift hoặc nhánh PR cũ (đúng cảnh PR #8 ở trên).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "Atlantis là gì? Khác chạy terraform ở laptop thế nào?"</strong> Mẫu: máy chủ tự host, nhận webhook từ GitHub, chạy plan/apply trong bình luận PR, dán kết quả vào PR; mọi thay đổi có plan và người duyệt, và đi từ một máy chung thay vì từ laptop từng người. Đào sâu: "vì sao không để mọi người apply từ laptop?" — khoá hạ tầng nằm rải rác, không dấu vết, dễ đua nhau. Lỗi hay gặp: nói Atlantis "thay Terraform" — nó chỉ <em>gọi</em> terraform.</p>
<p><strong>Fresher — "So Atlantis, HCP Terraform và workflow GitHub Actions."</strong> Mẫu: cả ba là người gác cổng; khác ở ai vận hành (bạn / HashiCorp / bạn tự viết), nơi giữ state và chìa khoá, chi phí, và Atlantis có lệnh trong bình luận còn HCP bấm giao diện. Đào sâu: "nhóm 3 người, một repo, chọn gì?" — thường bắt đầu bằng Actions (không thêm máy chủ). Lỗi: chọn công cụ nặng cho nhóm nhỏ.</p>
<p><strong>1–2 năm — "Hai PR cùng sửa prod thì sao? Khoá Atlantis khác khoá state ở đâu?"</strong> Mẫu: Atlantis khoá theo (thư mục, workspace) tới khi PR merge/đóng nên PR thứ hai không plan được; khoá state chỉ giữ trong lúc một lệnh chạy và bảo vệ file state. Đào sâu: "sau khi PR đầu merge, PR thứ hai an toàn chưa?" — chưa: plan phải làm lại trên nhánh đã cập nhật (điều kiện <code>undiverged</code>); đây là cảnh #8 trong bài. Lỗi: nghĩ khoá Atlantis thay được khoá state.</p>
<p><strong>3+ năm — "Thiết kế Atlantis cho tổ chức nhiều nhóm sao cho an toàn."</strong> Mẫu: cấu hình phía máy chủ (không để repo tự nới <code>apply_requirements</code>), tắt workflow tuỳ biến, <code>repo-allowlist</code> + webhook secret, không fork PR, HTTPS, provider nạp sẵn và chặn egress, khoá hẹp theo môi trường (đọc cho plan, ghi cho apply — bài 11.2), máy chủ tách theo mức nhạy cảm. Đào sâu: "plan có chạy mã không?" — có, qua provider/data source <code>external</code>, nên PR không tin cậy là mối đe doạ. Lỗi: chỉ lo cho bước apply.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng lab theo "Chạy thử từng bước", chạy <code>node kich-ban.mjs ../work</code> và đối chiếu output với bài.</li>
<li>Trong <code>atlantis.yaml</code>, bỏ <code>mergeable</code> khỏi <code>apply_requirements</code> của <code>prod</code>. Xoá <code>../work</code>, chạy lại. Quan sát: sau khi duyệt, <code>atlantis apply -p prod</code> chạy được ngay (không còn bị chặn vì mergeable), và lần apply prod thứ hai sau khi bật <code>mergeable</code> báo <code>Saved plan is stale</code>.</li>
<li>Khôi phục tệp, rồi trong project <code>dev</code> xoá mẫu <code>"../modules/**/*.tf"</code> khỏi <code>when_modified</code>. Xoá <code>../work</code>, chạy lại. Quan sát: PR #7 giờ chỉ autoplan <code>prod</code>, và <code>atlantis apply -p dev</code> bị từ chối vì chưa có plan nào của dev. Viết một câu giải thích vì sao bỏ một mẫu glob có thể khiến thay đổi module "lọt" khỏi plan của dev.</li>
<li>Chạy <code>node ma-tu-pr.mjs ma-tu-pr</code>. Viết ra ba cách giảm tác hại nếu đây là máy chủ thật (gợi ý: khoá hẹp, danh sách repo, workflow tuỳ biến).</li>
</ol><p><strong>Đạt khi:</strong> bạn thấy đúng các dòng <code>REFUSED</code> và <code>Plan:</code> mô tả ở từng bước, và giải thích được bằng lời vì sao PR #8 phải merge <code>main</code> vào nhánh trước khi plan còn đúng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Atlantis (máy chủ chạy Terraform theo PR)</span><span class="v">Chương trình tự host nhận webhook, chạy plan/apply, trả kết quả bằng bình luận PR.</span></div>
<div class="kv"><span class="k">Webhook (cú gõ cửa web)</span><span class="v">GitHub gọi địa chỉ của bạn kèm nội dung sự kiện mỗi khi có PR hoặc bình luận.</span></div>
<div class="kv"><span class="k">Project (dự án Atlantis)</span><span class="v">Một thư mục Terraform + một workspace, khai trong <code>atlantis.yaml</code>.</span></div>
<div class="kv"><span class="k">Autoplan (tự plan)</span><span class="v">Atlantis tự plan khi PR sửa tệp khớp <code>when_modified</code>.</span></div>
<div class="kv"><span class="k">Lock (khoá theo thư mục)</span><span class="v">Biển "đang sửa": giữ cho tới khi PR merge, đóng hoặc <code>atlantis unlock</code>.</span></div>
<div class="kv"><span class="k">apply_requirements (điều kiện apply)</span><span class="v"><code>approved</code>, <code>mergeable</code>, <code>undiverged</code> — phải đạt mới apply được.</span></div>
<div class="kv"><span class="k">HCP Terraform (dịch vụ Terraform của HashiCorp)</span><span class="v">Tên mới (22/04/2024) của Terraform Cloud: workspace, run, state, chính sách do họ vận hành.</span></div>
<div class="kv"><span class="k">Managed resource (tài nguyên được quản lý)</span><span class="v">Đơn vị tính tiền của HCP: tài nguyên <code>mode = "managed"</code> trong state, không tính <code>terraform_data</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Atlantis và HCP Terraform đều là "người gác cổng" giữa PR và hạ tầng; khác nhau ở ai vận hành, ai giữ chìa khoá và bạn trả bằng gì.</li>
<li>Atlantis: lệnh trong bình luận PR, project khai ở <code>atlantis.yaml</code>, khoá theo (thư mục, workspace) tới khi PR đóng, apply đúng tệp plan đã lưu sau khi qua <code>apply_requirements</code>.</li>
<li>HCP Terraform: workspace + run, plan thăm dò trên PR, state và khoá do họ giữ, tính tiền theo managed resource (Free tới 500; <code>terraform_data</code> không tính) — kiểm trang giá lúc cần.</li>
<li>Cả hai chạy mã của PR với danh tính có khoá: coi PR không tin cậy là mối đe doạ, giữ khoá hẹp, tắt workflow tuỳ biến, đặt allowlist và webhook secret.</li>
<li>Khoá Atlantis ≠ khoá state; và sau khi PR khác merge, plan của bạn có thể đã lỗi thời (<code>undiverged</code>).</li>
<li>Với cuongthai.com một người một VPS: workflow Actions ở 11.1 đủ; Atlantis/HCP đáng khi nhiều người dẫm chân nhau và cần luật apply kiểm toán được.</li>
</ul>
<a class="link-card" href="https://www.runatlantis.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Atlantis — tài liệu chính thức</span><span class="lc-sub">Đọc các trang using-atlantis, locking, security và deployment để đối chiếu từng quy tắc trong bài.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cloud-docs" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">HCP Terraform — tài liệu chính thức</span><span class="lc-sub">Workspace, run, tầng dịch vụ và chính sách; trang giá nằm trên hashicorp.com.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov — thông báo bảo mật</span><span class="lc-sub">Vì sao mã chạy trong môi trường cầm bí mật là mục tiêu.</span></span>
</a>
<a class="link-card" href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Bài 4.2 — State từ xa và khoá</span><span class="lc-sub">Khoá state khác khoá Atlantis thế nào; HCP làm backend.</span></span>
</a>
<a class="link-card" href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Bài 11.2 — Thông tin xác thực trong CI</span><span class="lc-sub">Khoá hẹp, danh tính tách đọc/ghi — thuốc giải cho mục "góc kẻ xấu".</span></span>
</a>
</div>
`,
    },
    {
      title: "11.4 — GitOps with Argo CD or Flux: Git as the source of truth for clusters|||11.4 — GitOps với Argo CD hoặc Flux: Git là nguồn sự thật cho cụm",
      slug: "iac-11-4-gitops",
      type: "LESSON",
      isFreePreview: true,
      description: "GitOps kéo thay vì đẩy: Argo CD và Flux giữ cụm khớp Git, tự đồng bộ và phát hiện lệch, đưa bí mật vào Git bằng Sealed Secrets hoặc SOPS, và khi nào một VPS với script vẫn đủ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.4 · GitOps</span>
<h2>GitOps: let a "house manager" inside the cluster pull the spec from Git, instead of you carrying the key and pushing every time</h2>
<p class="lead">In lesson 11.1 you let CI run Terraform plan/apply. This lesson covers the other half: what runs INSIDE a Kubernetes cluster (a group of machines running containers under Kubernetes control). <strong>GitOps</strong> (Git + Operations: running things with Git as the source of truth) flips the direction. No pipeline pushes commands into the cluster any more; a program sitting inside the cluster PULLS the spec from Git, compares it with reality, and fixes the difference. After it you can read an Argo CD <code>Application</code> and a Flux <code>Kustomization</code>, understand "auto-sync" and "drift detection", know how secrets enter Git without leaking, and say whether cuongthai.com (one VPS + Compose + a script) needs any of this yet.</p>

<h3>Why: where is the cluster's key?</h3>
<p>Recall cuongthai.com: Docker images are built on the home machine, and the VPS only pulls the image and swaps the container, driven by a hand-run script. On 03/07/2026 two deploy flows started automatically on every push to <code>main</code> and raced each other, and the feed returned 500 errors; the fix was to drop deploy-on-push and deploy with ONE script, in a fixed order. For one VPS, "one script + one person pressing the button" still holds. A Kubernetes cluster is different: dozens of object kinds (resources declared in YAML), many people touching it, and a new question appears: <strong>who holds the cluster's key?</strong></p>
<p>Three object kinds will keep showing up in this lesson, so here is a one-time gloss (you do not need depth yet): a <strong>Deployment</strong> is a spec that says "run N copies of this container and keep N alive"; N is the <code>replicas</code> field (the number of copies). A <strong>ConfigMap</strong> is a set of key-value configuration pairs (for example <code>LOG_LEVEL: info</code>) that a container reads, instead of baking them into the image. A <strong>Service</strong> is a stable address other things use to reach those copies (the lesson only names it, never uses it).</p>
<p>The familiar way is <strong>push</strong>: CI keeps a kubeconfig (a file with the cluster's address and login) and runs <code>kubectl apply</code> from outside. It has three costs:</p>
<ul>
<li><strong>The cluster key lives in CI.</strong> A compromised CI is a compromised cluster. Lesson 11.2 already explained why long-lived keys in CI are bad.</li>
<li><strong>CI only knows the truth at the moment it runs.</strong> If someone types <code>kubectl edit</code> on the cluster afterwards, Git says one thing, the cluster does another, and nobody notices.</li>
<li><strong>Rebuilding the cluster</strong> means re-running a pipeline and hoping it still works.</li>
</ul>
<p><strong>Pull</strong> does the opposite. Everyday picture: your house has a <em>house manager</em>. The list "what the house must look like" is stuck on the fridge (that is Git). The manager lives INSIDE the house, reads the list every few minutes, looks at the real house, and fixes whatever differs from the list. The front door never opens to outsiders; to change the house you change the list (through a reviewed PR), and nobody walks in with a key to fix things by hand.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Push · step 1</span><span class="lz-t">Merge into main</span><span class="lz-d">Someone merges a PR; the CI pipeline starts.</span></div>
<div class="lz-step"><span class="lz-k">Push · step 2</span><span class="lz-t">CI holds the kubeconfig</span><span class="lz-d">CI keeps the cluster key in its secret variables.</span></div>
<div class="lz-step"><span class="lz-k">Push · step 3</span><span class="lz-t">kubectl apply from outside</span><span class="lz-d">The command goes from outside into the cluster, once. When the command ends, so does the watching.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pull · step 1</span><span class="lz-t">Merge into the config repo</span><span class="lz-d">A PR into the repo that holds the cluster's spec; the reviewer clicks Approve.</span></div>
<div class="lz-step"><span class="lz-k">Pull · step 2</span><span class="lz-t">A controller inside pulls it</span><span class="lz-d">A controller (a program running in the cluster) reads Git on a schedule. The cluster key NEVER leaves the cluster.</span></div>
<div class="lz-step"><span class="lz-k">Pull · step 3</span><span class="lz-t">Compare, fix, repeat</span><span class="lz-d">It compares Git with the real cluster and re-applies on difference. This does not stop after a deploy.</span></div>
</div>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environments, and PEOPLE as a control</a>: a dangerous step (like applying to production) belongs behind a gate with a human reviewer. GitOps uses the same idea and only moves the gate: the gate is a PR into the config repo, and the executor is the controller inside the cluster. You also met "pull instead of push" for backups; see the title of <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">Deploy VPS 10.7 — Leaving the machine: 3-2-1, pull don't push…</a>.</p></div>

<h3>What GitOps is: four principles</h3>
<p>The word "GitOps" gets used loosely ("we have Git and a pipeline, so it's GitOps"). The OpenGitOps project wrote down four principles, version v1.0.0, to have one shared definition. The desired state of the system must be:</p>
<div class="kv-grid">
<div class="kv"><span class="k">1. Declarative</span><span class="v">You describe "what the cluster must look like", not the commands "do this, then that" (you met this idea in lesson 1.1).</span></div>
<div class="kv"><span class="k">2. Versioned and Immutable</span><span class="v">Stored where the full history is kept and cannot be edited quietly. Git fits: every change is a commit with a name, a time and a person.</span></div>
<div class="kv"><span class="k">3. Pulled Automatically</span><span class="v">A piece of software (an agent) fetches the spec from the source itself; nobody pushes it in.</span></div>
<div class="kv"><span class="k">4. Continuously Reconciled</span><span class="v">The agent keeps watching the real state and tries to bring it back to the spec. "Reconcile" = compare, then fix until they match.</span></div>
</div>
<p>The two most common reconcilers are <strong>Argo CD</strong> and <strong>Flux</strong>; both are "graduated" projects (the highest maturity level) of the CNCF: according to their project pages on cncf.io, Flux reached it on 30/11/2022 and Argo on 06/12/2022. Both run inside Kubernetes, so this lesson teaches them only at the concept level plus configuration you can read; building and running the cluster belongs to the <a href="/courses/kubernetes">Kubernetes</a> course.</p>

<h3>The config repo: the checklist stuck on the fridge, for the whole cluster</h3>
<p>In GitOps, what lives in Git is not application code but the <strong>cluster's spec</strong> (Kubernetes YAML files): exactly the checklist stuck on the fridge from the start of the lesson. People usually split two repos: the code repo (app code) and the config repo. The practical reason: a commit that only changes an image version should not trigger a code rebuild, and write access to the config repo should be tighter than write access to the code repo.</p>
<p>To avoid copying piles of YAML for each environment we use <strong>Kustomize</strong> (a YAML-merging tool: one shared <code>base</code> plus per-environment patch layers called <code>overlays</code>). Both Argo CD and Flux know how to render Kustomize, and the command <code>kubectl kustomize</code> shows you the rendered result on your laptop with NO cluster. The course-long project is still LabFlow; the tree of the config repo used in this lesson:</p>
<pre><code class="language-text">labflow-config/
└── apps/labflow/
    ├── base/                     # shared base spec
    │   ├── kustomization.yaml    # lists the files below
    │   ├── namespace.yaml        # Namespace labflow (its own compartment in the cluster)
    │   ├── deployment.yaml       # Deployment labflow-api
    │   ├── configmap.yaml        # ConfigMap labflow-config (LOG_LEVEL)
    │   └── flags.yaml            # ConfigMap labflow-flags
    └── overlays/
        ├── dev/kustomization.yaml    # dev: keep the base (1 replica)
        └── prod/kustomization.yaml   # prod: 2 replicas + pinned image version</code></pre>
<p>When you open <code>deployment.yaml</code>, three fields are worth reading: <code>replicas</code> (the number of copies), <code>image</code> (the container image to run) and <code>envFrom</code> (load a ConfigMap as environment variables for the container). <code>namespace.yaml</code> declares a Namespace (a compartment in the cluster that groups one app's objects); the "Two reconcilers" section below shows why it has to be in the repo.</p>
<p>The most important file is prod's patch layer. The <code>replicas</code> and <code>images</code> blocks are what you will change every day:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
replicas:
  - name: labflow-api
    count: 2
images:
  - name: ghcr.io/example-org/labflow-api
    newTag: 1.0.0</code></pre>

<h3>Step by step: build the repo, change one line, roll back</h3>
<p>Now do it by hand. The block below creates all seven files of the repo (the content is copied from the very files in the lesson's demo folder). You need <code>git</code> and <code>kubectl</code> (kubectl comes with Docker Desktop, or follow the kubectl install page in lesson 0.1 of the Kubernetes course); no cluster is needed.</p>
<pre><code class="language-bash">mkdir -p labflow-config/apps/labflow/{base,overlays/dev,overlays/prod}
cd labflow-config
cat &gt; apps/labflow/base/kustomization.yaml &lt;&lt;'EOF'
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - deployment.yaml
  - configmap.yaml
  - flags.yaml
EOF
cat &gt; apps/labflow/base/namespace.yaml &lt;&lt;'EOF'
apiVersion: v1
kind: Namespace
metadata:
  name: labflow
  annotations:
    kustomize.toolkit.fluxcd.io/prune: disabled
EOF
cat &gt; apps/labflow/base/deployment.yaml &lt;&lt;'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: ghcr.io/example-org/labflow-api:1.0.0
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef:
                name: labflow-config
EOF
cat &gt; apps/labflow/base/configmap.yaml &lt;&lt;'EOF'
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-config
data:
  LOG_LEVEL: info
EOF
cat &gt; apps/labflow/base/flags.yaml &lt;&lt;'EOF'
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-flags
data:
  GIFS: "off"
EOF
cat &gt; apps/labflow/overlays/dev/kustomization.yaml &lt;&lt;'EOF'
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
EOF
cat &gt; apps/labflow/overlays/prod/kustomization.yaml &lt;&lt;'EOF'
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
replicas:
  - name: labflow-api
    count: 2
images:
  - name: ghcr.io/example-org/labflow-api
    newTag: 1.0.0
EOF</code></pre>
<p>Next: render the prod spec, change the version with one branch + one commit (at work that is a PR), then roll back. The output below is a REAL run on the authoring machine (git 2.51.1, kubectl v1.34.1 — Kustomize is bundled; your commit hashes will differ; the FIRST <code>kubectl kustomize</code> output is trimmed to the key lines for readability; the next two use <code>grep image:</code> so they print only the image line. You will see three renders: <code>1.0.0</code> → after the <code>merge</code> it is <code>1.1.0</code> → after <code>git revert</code> it is <code>1.0.0</code> again):</p>
<pre><code class="language-bash">cd labflow-config
git init -q -b main &amp;&amp; git add . &amp;&amp; git commit -q -m "labflow prod: 2 replicas, api 1.0.0"
kubectl kustomize apps/labflow/overlays/prod        # see the rendered spec

git switch -q -c bump/labflow-api-1.1.0
sed -i.bak 's/newTag: 1.0.0/newTag: 1.1.0/' apps/labflow/overlays/prod/kustomization.yaml &amp;&amp; rm apps/labflow/overlays/prod/kustomization.yaml.bak
git commit -q -am "labflow-api: 1.1.0"
git diff main..bump/labflow-api-1.1.0               # the reviewer reads exactly this
git switch -q main &amp;&amp; git merge -q --ff-only bump/labflow-api-1.1.0
kubectl kustomize apps/labflow/overlays/prod | grep image:     # render again: prod now gives 1.1.0

git revert --no-edit HEAD                           # rolling back = a new commit
kubectl kustomize apps/labflow/overlays/prod | grep image:     # render again: back to 1.0.0
git log --oneline</code></pre>
<div class="out">$ kubectl kustomize apps/labflow/overlays/prod | (key lines)
kind: Namespace
  LOG_LEVEL: info
kind: ConfigMap
kind: ConfigMap
kind: Deployment
  replicas: 2
        image: ghcr.io/example-org/labflow-api:1.0.0

$ git diff main..bump/labflow-api-1.1.0
diff --git a/apps/labflow/overlays/prod/kustomization.yaml b/apps/labflow/overlays/prod/kustomization.yaml
index a078d6d..ce24dcb 100644
--- a/apps/labflow/overlays/prod/kustomization.yaml
+++ b/apps/labflow/overlays/prod/kustomization.yaml
@@ -7,4 +7,4 @@ replicas:
     count: 2
 images:
   - name: ghcr.io/example-org/labflow-api
-    newTag: 1.0.0
+    newTag: 1.1.0

$ kubectl kustomize apps/labflow/overlays/prod | grep image:
        image: ghcr.io/example-org/labflow-api:1.1.0

$ kubectl kustomize apps/labflow/overlays/prod | grep image:
        image: ghcr.io/example-org/labflow-api:1.0.0

$ git log --oneline
3264303 Revert "labflow-api: 1.1.0"
529741d labflow-api: 1.1.0
af4bd21 labflow prod: 2 replicas, api 1.0.0
</div>
<p>Three takeaways, all visible in the output:</p>
<ul>
<li><strong>A change = one small, readable diff.</strong> The PR reviewer sees exactly one <code>newTag</code> line change. This is GitOps's "plan": everyone has read the change before the cluster moves.</li>
<li><strong>Rolling back = <code>git revert</code>.</strong> History stays intact (three commits) and the cluster returns to <code>1.0.0</code>. The Argo CD documentation even stresses that for an application with auto-sync on, its "Rollback" button cannot be used; the proper rollback is editing Git.</li>
<li><strong>Rebuilding a cluster from zero</strong> = pointing the reconciler at the same repo. No step lives in anyone's memory.</li>
</ul>

<h3>CI is still there, but no longer holds the cluster key</h3>
<p>GitOps does not remove CI. CI still builds, tests and pushes the image to the registry (the image store). What differs is the last step: instead of <code>kubectl apply</code>, CI only <strong>opens a PR into the config repo</strong> to change the image version. The workflow below does exactly that (run by hand with an input <code>tag</code>). It passes <code>actionlint</code> cleanly (output right below). Notice it holds NO kubeconfig, only a token that can write to exactly one repo, named <code>CONFIG_REPO_TOKEN</code> (how to make a narrowly scoped token: lesson 11.2).</p>
<pre><code class="language-yaml">name: bump-image
on:
  workflow_dispatch:
    inputs:
      tag:
        description: New image tag already pushed to the registry (for example 1.1.0)
        required: true
        type: string
permissions:
  contents: read
jobs:
  open-pr:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
        with:
          repository: example-org/labflow-config
          token: &#36;{{ secrets.CONFIG_REPO_TOKEN }}
      - name: Change the tag in Git (the cluster is not touched)
        env:
          TAG: &#36;{{ inputs.tag }}
          GH_TOKEN: &#36;{{ secrets.CONFIG_REPO_TOKEN }}
        run: |
          set -euo pipefail
          branch="bump/labflow-api-&#36;{TAG}"
          git switch -c "$branch"
          sed -i "s|newTag: .*|newTag: &#36;{TAG}|" apps/labflow/overlays/prod/kustomization.yaml
          git -c user.name=ci-bot -c user.email=ci-bot@example.invalid commit -am "labflow-api: &#36;{TAG}"
          git push origin "$branch"
          gh pr create --fill --base main --head "$branch"</code></pre>
<div class="out">actionlint workflows/bump-image.yml: sạch (exit 0)</div>
<p>Two honest notes. One: <code>sed</code> editing the <code>newTag</code> line is the simplest way to let you see the mechanism; real tooling includes <code>kustomize edit set image</code>, and both Flux and Argo CD have their own tools that update image versions automatically (see each project's docs; this lesson does not go deeper). Two: <code>actions/checkout@v4</code> is pinned by tag for readability; in production pin by commit SHA (remember <code>tj-actions/changed-files</code>, GHSA-mrrh-fwg8-r2c3, 03/2025, mentioned in lesson 11.2).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing a "movable" image tag into Git.</strong> Git says <code>labflow-api:1.1.0</code> but the registry lets you push OVER a tag. Today the tag points to image A, next week someone pushes over it and it points to image B, and the reconciler still says "Synced" because the string in Git did not change. Avoid it: never overwrite a tag (state it in your conventions and turn on tag immutability if your registry offers it), or also write the digest (<code>@sha256:…</code>, the content hash of the image) so Git points at exactly ONE image.</p></div>

<h3>Two reconcilers: Argo CD and Flux</h3>
<p>Both do the same job (pull Git, render, compare, apply) and differ in how you declare it. With Argo CD you create an <code>Application</code> object: where the source is, where the destination is, whether to sync automatically. This is LabFlow's Argo CD configuration, written after the example in the "Declarative Setup" documentation:</p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/example-org/labflow-config.git
    targetRevision: main
    path: apps/labflow/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true</code></pre>
<ul>
<li><code>source.repoURL / targetRevision / path</code>: pull from which repo, which branch, which folder. Here <code>path</code> points straight at the prod overlay you just rendered.</li>
<li><code>destination</code>: <code>https://kubernetes.default.svc</code> means "the cluster Argo CD itself runs in"; <code>namespace</code> is the compartment inside the cluster where the app goes.</li>
<li><code>project: default</code>: an <strong>AppProject</strong> is Argo CD's "permission group": it says which repos an Application in the group may pull from and which clusters/namespaces it may deploy to. <code>default</code> is the built-in group and is fairly permissive by default; companies usually create a group per team to limit access.</li>
<li><code>syncPolicy.automated</code>: turns on auto-sync. <code>prune</code> and <code>selfHeal</code> are the two key switches explained below (by default BOTH ARE OFF according to the docs).</li>
<li><code>syncOptions: CreateNamespace=true</code>: if the namespace <code>labflow</code> does not exist yet, Argo CD creates it. Remember this line, because Flux has NO equivalent (see right below).</li>
<li><code>namespace: argocd</code> in <code>metadata</code>: the docs state it must match the namespace Argo CD is installed in.</li>
</ul>
<p>Flux splits the job over two objects: <code>GitRepository</code> ("where to fetch code from, how often") and <code>Kustomization</code> ("render which folder and apply it to the cluster"). Note that Flux's <code>Kustomization</code> (group <code>kustomize.toolkit.fluxcd.io</code>) is DIFFERENT from Kustomize's <code>kustomization.yaml</code> file (group <code>kustomize.config.k8s.io</code>); the same name is a very easy thing to mix up.</p>
<pre><code class="language-yaml">apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: labflow-config
  namespace: flux-system
spec:
  interval: 5m
  url: https://github.com/example-org/labflow-config
  ref:
    branch: main</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: labflow-prod
  namespace: flux-system
spec:
  interval: 10m
  sourceRef:
    kind: GitRepository
    name: labflow-config
  path: ./apps/labflow/overlays/prod
  targetNamespace: labflow
  prune: true
  timeout: 1m</code></pre>
<div class="out">manifests/argocd-application.yaml                    argoproj.io/v1alpha1 Application             khoá cấp cao: apiVersion, kind, metadata, spec
manifests/flux-gitrepository.yaml                    source.toolkit.fluxcd.io/v1 GitRepository    khoá cấp cao: apiVersion, kind, metadata, spec
manifests/flux-kustomization-sops.yaml               kustomize.toolkit.fluxcd.io/v1 Kustomization khoá cấp cao: apiVersion, kind, metadata, spec
manifests/flux-kustomization.yaml                    kustomize.toolkit.fluxcd.io/v1 Kustomization khoá cấp cao: apiVersion, kind, metadata, spec
manifests/sealedsecret-mau.yaml                      bitnami.com/v1alpha1 SealedSecret            khoá cấp cao: apiVersion, kind, metadata, spec
manifests/sops.yaml                                  sops config                                  khoá cấp cao: creation_rules</div>
<p><strong>One place where Flux differs from Argo CD:</strong> Flux does not create namespaces. The Kustomization docs say: if <code>targetNamespace</code> is non-empty, that namespace must already exist, or be defined by a manifest included in the Kustomization itself; kustomize-controller will not create it for you. So applying the two Flux files above straight onto an empty cluster fails with <code>namespace not found</code>. The fix is to put a <code>Namespace</code> object in the repo, which is exactly <code>base/namespace.yaml</code> in the tree above (prod is built from <code>base</code>, so it carries it along):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow
  annotations:
    kustomize.toolkit.fluxcd.io/prune: disabled</code></pre>
<p>The <code>prune: disabled</code> annotation is a Flux label (per the docs) that stops prune from deleting this object: without it, the day someone removes <code>namespace.yaml</code> from Git, prune would delete the whole Namespace and everything inside it.</p>
<p>A quick comparison. Every cell comes from the official documentation read on 09/12/2026; details change by version, so open the documentation pages at the end of the lesson before relying on them:</p>
<table>
<thead><tr><th>Point</th><th>Argo CD</th><th>Flux</th></tr></thead>
<tbody>
<tr><td>Declaring object</td><td><code>Application</code></td><td><code>GitRepository</code> + <code>Kustomization</code></td></tr>
<tr><td>How often it checks Git</td><td>Default <code>timeout.reconciliation</code> of 120 seconds plus 60 seconds of "jitter" (random delay), so up to about 3 minutes; for instant reaction configure a webhook from where Git is hosted</td><td><code>interval</code> is set per object; the docs' examples use 5 minutes for the repo and 10 minutes for the Kustomization; the docs say the minimum value should be 60 seconds</td></tr>
<tr><td>Self-fix when someone edits the cluster by hand</td><td>Only with <code>selfHeal: true</code> (off by default)</td><td>At each <code>interval</code> the Kustomization detects and corrects drift (as the docs describe)</td></tr>
<tr><td>Delete what is no longer in Git (prune)</td><td>Does NOT delete by default; set <code>prune: true</code></td><td>The <code>prune</code> field is required (true/false)</td></tr>
<tr><td>SOPS-encrypted secrets</td><td>Recommends keeping secrets on the destination cluster side (Sealed Secrets, External Secrets Operator…); injecting while rendering the spec is warned against</td><td>SOPS decryption is built into the Kustomization (<code>decryption</code>)</td></tr>
<tr><td>Interface</td><td>Ships a web UI (the Getting Started page shows opening it with <code>port-forward</code>)</td><td>Centered on the <code>flux</code> CLI and Kubernetes objects; for a UI see the docs</td></tr>
<tr><td>CNCF level</td><td>Graduated, 06/12/2022</td><td>Graduated, 30/11/2022</td></tr>
</tbody>
</table>
<p><strong>Two questions that interviews and real projects often ask, Argo CD only.</strong> This lesson has just ONE app, but a company usually has dozens of apps and a few clusters:</p>
<ul>
<li><strong>Managing many apps/clusters.</strong> There are two patterns. <em>App-of-apps</em>: one "parent" Application points at a folder that holds only "child" Application files; you apply the parent ONCE, the parent creates the children, and adding an app = adding one YAML file through a PR. <em>ApplicationSet</em>: one object holds a template plus a generator (a fixed list, registered clusters selected by label, folders in Git…) that produces many Applications, one per cluster or folder. Argo CD's "Cluster Bootstrapping" page recommends ApplicationSet (specifically the cluster generator) for installing many apps on a new cluster; ApplicationSet has shipped with Argo CD since 2.3. Flux has no object of the same name; the nearest approach is several <code>Kustomization</code> objects pointing at one <code>GitRepository</code> (see the Flux docs for details).</li>
<li><strong>If you delete an Application, are the resources in the cluster deleted?</strong> It depends on the <em>finalizer</em> (a "do not delete yet" marker that a controller must clear before the object really disappears). Per the "App Deletion" page: if the Application's <code>metadata.finalizers</code> contains <code>resources-finalizer.argocd.argoproj.io</code>, deleting the Application cascades to every resource it manages (foreground by default: it waits for cleanup; the <code>/background</code> suffix cleans up in the background). WITHOUT the finalizer only the Application disappears and the workload keeps running. <code>argocd app delete</code> cascades by default (it adds the finalizer itself); with <code>kubectl delete app</code> you must add the finalizer first. This lesson's <code>argocd-application.yaml</code> has NO finalizer, so <code>kubectl delete</code> on it only removes the Application.</li>
</ul>
<div class="callout warn"><p><strong>Do not mix up <code>prune: true</code> with "deleting the Application".</strong> <code>prune</code> deletes what disappeared from Git WHILE the Application is alive; whether deleting the whole Application takes the resources with it is decided by the finalizer. The danger is the combination: per the docs the finalizer is how cascading works in the app-of-apps pattern, so if the parent Application has <code>prune: true</code> and the children have the finalizer, removing a child's file from Git can make the parent delete the child and the child delete its own workload (this is an inference from the two rules above; I have not run it on a real cluster). Flux is similar: per the docs, deleting a <code>Kustomization</code> with <code>prune: true</code> cleans up the objects it applied; the <code>deletionPolicy</code> field (<code>MirrorPrune</code> by default, <code>Delete</code>, <code>Orphan</code>) lets you choose separately. To "stop managing but keep the workload": delete non-cascading in Argo CD, set <code>Orphan</code> in Flux. Details: the last two documentation cards.</p></div>
<p>Which one? For a beginner Argo CD has a UI, so you can "see" the object tree and each one's status, which makes it easy to learn; Flux is lean, relies entirely on Kubernetes objects, and has SOPS built in. On an internship project the company has already chosen one; your job is to be able to read both.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Kubernetes cluster and makes no outside network calls) — on your machine you should see:</strong> following Argo CD's "Getting Started" page, once you have a local cluster (lesson 0.1 of the Kubernetes course builds one with kind), you install it and open the UI as below. For real use, pick a specific release instead of the <code>stable</code> branch (the docs recommend pinning a version for production). <strong>Done when:</strong> after <code>kubectl apply -n argocd -f argocd-application.yaml</code> (the file above, with <code>repoURL</code> changed to your repo), the UI shows the app <code>labflow-prod</code> as <code>Synced</code>; you change <code>newTag</code> in Git and within a few minutes the app follows.</p></div>
<pre><code class="language-bash">kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
kubectl port-forward svc/argocd-server -n argocd 8080:443      # then open https://localhost:8080
argocd admin initial-password -n argocd                         # the initial admin password
# Flux has a "bootstrap" command: it installs Flux and commits its own files into the repo
flux bootstrap github --token-auth --owner=YOUR-GITHUB-NAME --repository=labflow-config --branch=main --path=clusters/my-cluster --personal</code></pre>
<div class="callout warn"><p>The Argo CD docs warn: the initial admin password sits in CLEAR TEXT in the Secret <code>argocd-initial-admin-secret</code>; delete this Secret after changing the password. The Flux docs state: with <code>--token-auth</code> the GitHub token (PAT) is stored in the cluster as the Secret <code>flux-system</code>; to avoid that, use deploy keys.</p></div>

<h3>Auto-sync and drift detection: the reconcile loop</h3>
<p>This is the heart of the lesson. "Auto-sync" sounds simple but has several switches, and each switch decides what happens when the cluster DIFFERS from Git. A reconciler's loop always has five steps:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Fetch</span><span class="lz-d">Pull the latest commit of the named branch into a copy inside the cluster.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Render</span><span class="lz-d">Turn the folder into final YAML (run Kustomize/Helm). Picture it like this: Git is the checklist in shorthand ("use base; for prod, 2 copies"); the rendered output is the same checklist with every line filled in.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Diff</span><span class="lz-d">Compare the desired YAML with the live objects in the cluster: missing, different, or extra?</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Decide (policy)</span><span class="lz-d">The sync policy decides: apply automatically, only report, or skip.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Apply / prune</span><span class="lz-d">Write to the cluster, then wait for the next round and go back to step 1.</span></div>
</div>
<p>Argo CD states the step-4 rules on its "Automated Sync Policy" page (read 09/12/2026): auto-sync runs only when the application is <code>OutOfSync</code> (differs from Git); by default it tries only ONCE per (commit, parameters) pair, unless <code>selfHeal</code> is on (then it retries after a default wait of 5 seconds); if the previous attempt failed on the same commit it does not retry; and by default auto-sync does NOT delete things that have vanished from Git. Flux only needs <code>interval</code> and <code>prune</code>.</p>
<p>To let you SEE those rules at work, the lesson has a simulation program. The real parts: <code>git</code> (a bare "origin" repo, a developer's clone, an "agent" clone) and <code>kubectl kustomize</code> rendering the spec. The simulated part: the "cluster" is just a table in memory, and the compare/decide/apply loop copies the rules above (the output's first line says so). The program leaves out: Argo's three-way diff, server-side apply, hooks, sync waves, <code>ignoreDifferences</code>, and how Argo computes status for things that need pruning. The decision rule, trimmed from the program. <strong>Read the last line of the <code>argo</code> block closely:</strong> the condition <code>orphans.length &amp;&amp; newCommit</code> is an ASSUMPTION of the simulation (a new commit + something to prune triggers a sync), NOT a rule checked against Argo; the documentation I read does not say what status Argo shows when the only difference is something to prune, so the output prints "KHÔNG KHẲNG ĐỊNH" (not asserted) for that case instead of Synced or OutOfSync:</p>
<pre><code class="language-javascript">    const newCommit = sha !== lastSynced;
    let act = 'không làm gì';
    if (policy.tool === 'argo') {
      if (!policy.automated) act = 'không làm gì (không bật automated)';
      else if (outOfSync &amp;&amp; !newCommit &amp;&amp; !policy.selfHeal) act = 'không làm gì (commit này đã đồng bộ rồi và selfHeal=false)';
      else if (outOfSync || (orphans.length &amp;&amp; newCommit)) act = 'sync'; // 'orphans.length &amp;&amp; newCommit' is an ASSUMPTION OF THE SIMULATION, not a rule checked in Argo's docs
    } else if (outOfSync || orphans.length) act = 'sync'; // Flux: every interval it applies and corrects drift</code></pre>
<p>The scenario runs four beats: <strong>t1</strong> empty cluster, first time; <strong>t2</strong> someone runs <code>kubectl scale --replicas=10</code> by hand on the cluster; <strong>t3</strong> a commit removes the ConfigMap <code>labflow-flags</code> from Git; <strong>t4</strong> a commit changes the image to <code>1.2.0</code>. Scenario A is Argo CD with default <code>automated</code> (prune and selfHeal both off):</p>
<div class="out">MÔ PHỎNG (không phải Argo CD/Flux thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/ và fluxcd.io/flux/components/kustomize/kustomizations/
Bỏ qua: so sánh 3 chiều, server-side apply, hook, sync wave, ignoreDifferences, cách tính trạng thái cho tài nguyên cần prune, health thật (lấy từ tệp suc-khoe.json do ta tự khai).
GIẢ ĐỊNH CỦA MÔ PHỎNG (chưa kiểm trong tài liệu Argo): có commit mới + có thứ cần prune thì chạy sync; trạng thái của riêng ca "chỉ có thứ cần prune" được in là KHÔNG KHẲNG ĐỊNH.

=== A. Argo CD, automated mặc định (prune=false, selfHeal=false) ===
[t1] commit a343bf3 | cụm trống, lần đầu
     trạng thái: OutOfSync (thiếu Namespace/labflow; thiếu ConfigMap/labflow-config; thiếu ConfigMap/labflow-flags; thiếu Deployment/labflow-api)
     hành động: sync → áp 4 đối tượng từ Git
     sau đó: replicas=2 image=labflow-api:1.0.0 · health: Healthy
[t2] commit a343bf3 | có người chạy tay: kubectl scale --replicas=10
     trạng thái: OutOfSync (Deployment/labflow-api spec.replicas: git=2 cụm=10)
     hành động: không làm gì (commit này đã đồng bộ rồi và selfHeal=false)
     sau đó: replicas=10 image=labflow-api:1.0.0 · health: Healthy
[t3] commit 8b01806 | commit mới: gỡ ConfigMap labflow-flags khỏi Git
     trạng thái: OutOfSync (Deployment/labflow-api spec.replicas: git=2 cụm=10) · thừa trong cụm: ConfigMap/labflow-flags
     hành động: sync → áp 3 đối tượng từ Git, GIỮ LẠI ConfigMap/labflow-flags (prune=false)
     sau đó: replicas=2 image=labflow-api:1.0.0 · health: Healthy
[t4] commit 4818041 | commit mới: ảnh 1.2.0 (ta khai ảnh này chết)
     trạng thái: OutOfSync (Deployment/labflow-api spec.template.spec.containers.0.image: git=ghcr.io/example-org/labflow-api:1.2.0 cụm=ghcr.io/example-org/labflow-api:1.0.0) · thừa trong cụm: ConfigMap/labflow-flags
     hành động: sync → áp 3 đối tượng từ Git, GIỮ LẠI ConfigMap/labflow-flags (prune=false)
     sau đó: replicas=2 image=labflow-api:1.2.0 · health: Degraded</div>
<p>Read each beat carefully, because this is where beginners misread:</p>
<ul>
<li><strong>t2 — drift that nobody fixes.</strong> The status <code>OutOfSync</code> shows (Git replicas 2, cluster 10) but no action is taken: this commit was already synced and <code>selfHeal=false</code>. By default Argo CD TELLS you about the drift rather than overwriting someone's manual change.</li>
<li><strong>t3 — drift silently overwritten.</strong> A new commit means a new sync runs and re-applies the whole Deployment, pulling replicas back to 2. The manual change vanishes without a word. This is what makes "hand-editing the cluster" dangerous.</li>
<li><strong>t3 — leftovers stay.</strong> The ConfigMap <code>labflow-flags</code> was removed from Git but remains in the cluster because <code>prune=false</code>. Over time the cluster fills with "orphan junk" that Git no longer mentions.</li>
<li><strong>t4 — Synced does not mean it works.</strong> After the sync the <code>1.2.0</code> image is applied exactly as Git says, yet health is <code>Degraded</code>. In the simulation health comes from the file <code>suc-khoe.json</code> that I wrote myself (image <code>1.2.0</code> is declared "dead"); in real Argo CD, health is reported by the cluster (whether the objects are ready).</li>
</ul>
<p>Scenario B turns on <code>prune: true</code> and <code>selfHeal: true</code> (the very configuration in <code>argocd-application.yaml</code> above). These are beats t2 and t3:</p>
<div class="out">[t2] commit e190652 | có người chạy tay: kubectl scale --replicas=10
     trạng thái: OutOfSync (Deployment/labflow-api spec.replicas: git=2 cụm=10)
     hành động: sync → áp 4 đối tượng từ Git
     sau đó: replicas=2 image=labflow-api:1.0.0 · health: Healthy
[t3] commit fcdece8 | commit mới: gỡ ConfigMap labflow-flags khỏi Git
     trạng thái: KHÔNG KHẲNG ĐỊNH (chưa kiểm Argo hiện gì cho thứ cần prune) · thừa trong cụm: ConfigMap/labflow-flags
     hành động: sync → áp 3 đối tượng từ Git, xoá ConfigMap/labflow-flags
     sau đó: replicas=2 image=labflow-api:1.0.0 · health: Healthy</div>
<p>This time t2 is fixed at once (replicas back to 2). At t3 the leftover ConfigMap is deleted, but read the status line: it says KHÔNG KHẲNG ĐỊNH (not asserted), because whether the real Argo CD triggers a sync in the "only something to prune" case is the part I have not verified; the "delete" result here comes from the simulation's assumption plus <code>prune=true</code> (the docs say <code>prune</code> allows deleting what disappeared from Git during a sync), not from watching a real Argo. Scenario C is a Flux Kustomization with <code>prune: true</code>; because it re-applies at every <code>interval</code>, beat t2 also heals itself:</p>
<div class="out">[t2] commit e190652 | có người chạy tay: kubectl scale --replicas=10
     trạng thái: lệch (Deployment/labflow-api spec.replicas: git=2 cụm=10)
     hành động: áp lại → áp 4 đối tượng từ Git
     sau đó: replicas=2 image=labflow-api:1.0.0 · health: Healthy</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning on <code>selfHeal</code> and then firefighting by hand.</strong> During an incident you <code>kubectl scale</code> or <code>kubectl edit</code> to save the day, a few seconds later the reconciler overwrites it back to exactly what Git says and the incident returns. The right way: fix it in Git (an urgent PR with a fast reviewer), or temporarily turn off auto-sync the way the docs describe (record who turned it off and when, and remember to turn it back on). Do not let "hand fixes" become a habit.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing GitOps stops a broken image.</strong> On 18/08/2026 cuongthai.com built the backend with the wrong Dockerfile: build green, push green, swap green, then the backend restarted endlessly and the API returned 502 for about seven minutes. A reconciler would apply that image FAITHFULLY, because the string in Git says so. GitOps guarantees "the cluster matches Git", not "Git contains something that runs". The guards remain: a check BEFORE the tag is written to Git (CI test-runs the image), the cluster's health checks, and a very fast <code>git revert</code>.</p></div>
<p>Compare with Terraform drift: lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a> showed that Terraform reveals drift only when SOMEONE (or a scheduled check) runs <code>plan</code>. GitOps is a loop that never rests, so the window in which the cluster "silently differs from Git" is much shorter. But it only watches THINGS THAT ARE IN GIT: if someone creates by hand an extra Deployment that Git has never mentioned, the reconciler leaves it alone even with prune on, because prune only deletes things it applied itself that later disappeared from Git (Argo CD can warn about such "orphans": Orphaned Resources Monitoring).</p>
<p>One real historical case, told qualitatively because there is no official page I could read: the 2012 Knight Capital trading incident is tied to one server being out of line in configuration with the others. The lesson that applies here: "we updated all the machines" must be PROVEN by a continuous comparison loop, not trusted to memory.</p>

<h3>Secrets: Git is the source of truth, but secrets must not sit there in the clear</h3>
<p>There is a contradiction: if EVERYTHING must be in Git, does the database password too? A Kubernetes Secret looks like this, and many people assume the value below is "already encrypted":</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Secret
metadata:
  name: ghcr-pull
  namespace: labflow
type: Opaque
data:
  TOKEN: Z2hwX…        # base64 of the real value, NOT encryption</code></pre>
<p>The demo below is REAL (gitleaks 8.30.1 and <code>openssl</code> on the authoring machine), but the secret value is a FAKE string generated at run time by code, not any real token, and the output prints only the masked form:</p>
<div class="out">== 1. Một Secret nằm trong Git: base64 KHÔNG phải mã hoá ==
data.TOKEN trong tệp = Z2hwX2JFMHdh…  (56 ký tự base64)
giải base64 (một dòng, không cần khoá) = ghp_****…
gitleaks trên tệp base64: exit 1
  RuleID:      generic-api-key
  File:        lam3/plain/secret.yaml
  Line:        8
  RuleID:      kubernetes-secret-yaml
  File:        lam3/plain/secret.yaml
  Line:        2
  RuleID:      github-pat
  File:        lam3/plain/secret.yaml
  Line:        8
gitleaks trên tệp stringData (chữ rõ): exit 1
  RuleID:      github-pat
  File:        lam3/plain/secret.yaml
  Line:        8</div>
<p>Two things to remember. One: decoding base64 takes one command and no key, so <strong>base64 protects nothing</strong>. Two: gitleaks 8.30.1 caught both the base64 version (it has a dedicated Kubernetes Secret rule) and the clear-text one, but that is a safety net, not a reason to commit. Lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3</a> taught configuration scanning, and lesson 11.2 showed: once a secret is in Git history, deleting the line does not remove it from history.</p>
<p>There are two main schools for getting secrets into Git safely, plus a way to stay outside Git:</p>
<ul>
<li><strong>Sealed Secrets</strong>: a controller inside the cluster holds an asymmetric key pair (one key locks, a different key opens). The <code>kubeseal</code> tool on your machine fetches the PUBLIC key (not secret) and encrypts the Secret into a <code>SealedSecret</code> object. That can be committed to Git; only the controller in the cluster (which holds the private key) can open it and create the real Secret.</li>
<li><strong>SOPS</strong> (Secrets OPerationS): encrypts the VALUES inside a YAML file, keeping the key names so diffs stay readable; the encryption key can be age or a cloud KMS. Lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-5-sops-age">8.5</a> already taught SOPS + age in depth; here we only add the cluster piece: <strong>Flux can decrypt SOPS right inside the cluster</strong> through the <code>decryption</code> block.</li>
<li><strong>Keep the secret outside Git</strong> (External Secrets Operator, Secrets Store CSI Driver, Vault Secrets Operator…): Git only says "this Secret comes from secret store X" and the real value stays in that store. This lesson only names them; the Argo CD docs list them in the same group as Sealed Secrets.</li>
</ul>
<p>The "sealing" part is easier to grasp when you see it. The program <code>03-bi-mat.mjs</code> uses REAL <code>openssl</code> (RSA 2048-bit, OAEP padding) to illustrate the PRINCIPLE of a public key: anyone with the public key can seal, nobody can open with it. The check on name + namespace is a SIMULATION of the "strict scope" idea in the Sealed Secrets README (the name and namespace are part of the encrypted data). The real <code>kubeseal</code>'s algorithm and inner format are its own business; the lesson does not claim they are the same or different.</p>
<div class="out">== 2. Ý tưởng "niêm phong": ai cũng khoá được, chỉ cụm mới mở được ==
bản niêm phong (an toàn để commit): gmgMLwHY9hmaRqaCbVcqxe/N… (256 byte, đúng bằng độ dài khoá RSA 2048 bit)
thử giải bằng khoá CÔNG KHAI của cụm A : KHÔNG — openssl báo lỗi, khoá công khai chỉ để niêm phong
cụm A, đúng labflow/labflow-db : MỞ ĐƯỢC → tạo Secret labflow/labflow-db
cụm B (khoá khác)             : TỪ CHỐI: không giải mã được bằng khoá của cụm này
cụm A, chép sang ns khác      : TỪ CHỐI: bản niêm phong cho labflow/labflow-db, nhưng đặt ở khac/labflow-db</div>
<p>Read the output: anyone can seal with the public key, and the public key itself cannot open the result; another cluster's key cannot open it (that is why a <code>SealedSecret</code> from cluster A is useless in cluster B); and even in the same cluster, a sealed blob copied into another namespace is refused. Real Sealed Secrets also has the <code>namespace-wide</code> and <code>cluster-wide</code> scopes to loosen this; the default is <code>strict</code>.</p>
<p>A real-shaped <code>SealedSecret</code> (the ciphertext is cut short in the example), and the SOPS + Flux configuration files:</p>
<pre><code class="language-yaml">apiVersion: bitnami.com/v1alpha1
kind: SealedSecret
metadata:
  name: labflow-db
  namespace: labflow
spec:
  encryptedData:
    DATABASE_URL: AgBy3i4OJSWK-ciphertext-is-long-and-cut-here
  template:
    metadata:
      name: labflow-db
      namespace: labflow</code></pre>
<pre><code class="language-yaml">creation_rules:
  - path_regex: secrets/.*&#92;.yaml$
    encrypted_regex: ^(data|stringData)$
    age: age1-public-key-of-your-team-goes-here</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: labflow-secrets
  namespace: flux-system
spec:
  interval: 10m
  sourceRef:
    kind: GitRepository
    name: labflow-config
  path: ./secrets/prod
  targetNamespace: labflow
  prune: true
  decryption:
    provider: sops
    secretRef:
      name: sops-age</code></pre>
<p>You save the second file as <code>.sops.yaml</code> (leading dot) at the repo root; <code>age:</code> is a PLACEHOLDER for your own age public key, not a real value. All three files were read back with js-yaml (the output is in the "Two reconcilers" section, the <code>sealedsecret-mau.yaml</code> and <code>sops.yaml</code> lines). The encryption commands, following Flux's SOPS guide:</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no <code>sops</code>, <code>age</code>, <code>kubeseal</code> or cluster) — on your machine you should see:</strong> after <code>sops … --encrypt --in-place</code>, the YAML file still shows readable key names but the values under <code>data</code>/<code>stringData</code> are <code>ENC[…]</code> strings; <code>git diff</code> reveals only ciphertext. <strong>Done when:</strong> <code>gitleaks detect --no-git --source secrets/</code> reports nothing on the encrypted file, and Flux reports the <code>Kustomization</code> <code>labflow-secrets</code> as Ready after you create the Secret <code>sops-age</code>.</p></div>
<pre><code class="language-bash">age-keygen -o age.agekey                      # prints the PUBLIC key (age1…); the file age.agekey is the PRIVATE key
cat age.agekey | kubectl create secret generic sops-age --namespace=flux-system --from-file=age.agekey=/dev/stdin
sops --age=age1YOUR-PUBLIC-KEY --encrypt --encrypted-regex '^(data|stringData)$' --in-place secrets/prod/labflow-db.yaml
kubeseal --fetch-cert &gt; my-cluster.pem        # Sealed Secrets: fetch the controller's certificate (the public part)
kubeseal --cert my-cluster.pem --format yaml &lt; secret.yaml &gt; sealedsecret.yaml</code></pre>
<table>
<thead><tr><th>Way</th><th>Strength</th><th>Remember</th></tr></thead>
<tbody>
<tr><td>Sealed Secrets</td><td>Works with both Argo CD and Flux, since only the in-cluster controller decrypts</td><td>The private key lives in the cluster: the README says there is no backdoor, and if you lose the private key with no backup you must regenerate every password and seal again. The public certificate renews itself every 30 days; the README stresses this is "sealing key renewal", NOT rotation of your secrets. Old keys are kept to open old objects; you still have to change the real passwords on a schedule</td></tr>
<tr><td>SOPS + age</td><td>Readable diffs (only values are encrypted); works outside Kubernetes too (Ansible, Terraform: lesson 8.5)</td><td>Whoever holds the age private key can decrypt; lose the key and the secrets are gone; Flux decrypts natively, while Argo CD needs an extra injection step during rendering that its own docs warn about (the generated spec with clear-text secrets sits in its Redis cache)</td></tr>
<tr><td>Outside Git (a secret store)</td><td>Git holds nothing sensitive; rotation happens in the store</td><td>One more system to operate; Git only says "fetch it from there"</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — encrypting for Git but leaking elsewhere.</strong> The secret is safe in Git, but it must become a real Secret in the cluster; if everyone on the team can read every Secret of the namespace (the <code>get secret</code> permission), or a log prints the value by mistake, then "safe in Git" means little. Who may read Secrets (RBAC) and encryption of the cluster's data at rest belong to the Kubernetes and Cloud/Container Security courses; here just remember: GitOps solves the "Git" problem, not the "cluster" problem for you.</p></div>

<h3>Pointing to the Kubernetes course: what to learn where</h3>
<p>This lesson is ONLY enough to read and talk about GitOps. To run Argo CD or Flux yourself you need a cluster and an understanding of its objects:</p>
<ul>
<li><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Kubernetes — Start here (1/2)</a>: what Kubernetes is and why companies use it.</li>
<li><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Kubernetes 0.1 — A local cluster with kind</a>: where you get a cluster to try Argo CD/Flux from the section above.</li>
<li><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a>: where controllers and the API server sit, the base for understanding what a "reconciler" is.</li>
<li>To be learned in depth at: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Kubernetes 2.1 — Deployment and ReplicaSet</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2 — Rolling updates and rollback</a> (these lessons are still being written). How Docker Compose moves to Kubernetes, and when NOT to: <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>.</li>
</ul>
<p>The boundary with Terraform, seen once and clearly (lesson 11.5 goes deeper):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Terraform / OpenTofu</span><span class="lz-v">Builds what is OUTSIDE the cluster: servers, network, Cloudflare DNS, R2 buckets, and the cluster itself. Runs on command (CI runs plan/apply, lesson 11.1).</span></div>
<div class="lz-layer"><span class="lz-k">GitOps (Argo CD / Flux)</span><span class="lz-v">Keeps what is INSIDE the cluster (Deployment, ConfigMap, Service…) matching Git, continuously. Runs in the cluster, pulling from Git.</span></div>
<div class="lz-layer"><span class="lz-k">Ansible</span><span class="lz-v">Configures machines (SSH, packages, Docker, Compose) — a different role, see chapters 7–8.</span></div>
</div>

<h3>For cuongthai.com: how it works now, and when it would pay off</h3>
<p>cuongthai.com runs Docker Compose on ONE VPS, with no Kubernetes. Argo CD and Flux are tools for Kubernetes, so <strong>there is currently no place for them</strong>, and forcing a cluster in just to say "GitOps" is waste and risk (see the opposite direction in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>). But the IDEA is usable today. Compare the current state with the four principles:</p>
<table>
<thead><tr><th>Principle</th><th>cuongthai.com today</th><th>A "miniature GitOps" for one VPS</th></tr></thead>
<tbody>
<tr><td>Declarative</td><td>The Compose file is declarative; but the nginx config is a separate file mounted into the container from outside (bind-mount), not travelling with the image</td><td>Put compose + nginx.conf + (encrypted secrets) in ONE config repo; one commit = one complete state of the VPS</td></tr>
<tr><td>Versioned</td><td>The script <code>deploy-nha.sh</code> is run by hand from the home machine; there is no single place that records "which config the VPS is running"</td><td>The config repo's <code>git log</code> is the deploy history; rollback = <code>git revert</code></td></tr>
<tr><td>Pulled automatically</td><td>The home machine runs the script by hand; the VPS only pulls the image</td><td>The VPS pulls by itself (a timer runs a small script)</td></tr>
<tr><td>Continuously reconciled</td><td>Only when the script runs; between runs no loop compares the VPS with the repo</td><td>The script runs regularly, so the VPS is always brought back to the repo</td></tr>
</tbody>
</table>
<p>A concrete example of the cost of "files outside the image": lesson <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1</a> tells how in 08/2026 people discovered <code>deploy-nha.sh</code> had never deployed a single nginx change, because the bind-mounted file had to be synced separately. A config repo + pull fixes HALF of that bug: every file travels in one commit, so no file is forgotten any more. The other half is the bind-mount inode trap that lesson teaches, and a pull script walks right into it: <code>git merge</code> writes a NEW <code>nginx.conf</code> file (new inode), while a container that bind-mounts a SINGLE file keeps the old inode; <code>docker compose up -d</code> does not recreate the container, because the file's content is not part of the Compose configuration. A REAL demo (Docker 29.8.0 on the authoring machine, <code>alpine:3.20</code> in place of nginx to keep it small):</p>
<div class="out">inode on the host      : 232545875
container sees         : worker_processes 1;  # v1
--- after git merge --ff-only (host file now: worker_processes 4;  # v2)
inode on the host      : 232546026
docker compose up -d   : Container inode-demo-web-1 Running 
container sees         : cat: can't open '/etc/nginx.conf': No such file or directory
docker compose up -d --force-recreate web : Container inode-demo-web-1 Started 
container sees         : worker_processes 4;  # v2</div>
<p>On the authoring machine (Docker Desktop for macOS) the container even loses the file; on Linux, depending on the mount, you may see the old content instead of an error. What they all share: <code>up -d</code> does NOT bring the new version into the container, only <code>--force-recreate</code> does (the alternative is to bind-mount the whole folder that holds <code>nginx.conf</code> rather than one file). So after <code>merge</code>, the script below checks whether <code>nginx.conf</code> changed and recreates the <code>web</code> service if it did (assuming the nginx service in Compose is named <code>web</code>). Here is the smallest possible puller, printed for you; <code>shellcheck</code> ran for REAL and is clean, but this script itself does not run in the lesson:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Pull-based deploy for ONE host: Git is the truth, Compose converges the host to it.
set -euo pipefail
exec 9&gt;/var/lock/labflow-keo-ve.lock
flock -n 9 || exit 0   # a previous run is still going: do nothing
cd /opt/labflow-config
git fetch --quiet origin main
before=$(git rev-parse HEAD)
git merge --ff-only origin/main   # fails loudly if this checkout was edited by hand and diverged
docker compose up -d --remove-orphans
# merge wrote a NEW nginx.conf (new inode) but the container still holds the old one: recreate it
if ! git diff --quiet "$before" HEAD -- nginx.conf; then
  docker compose up -d --force-recreate web
fi</code></pre>
<div class="out">shellcheck keo-ve.sh: sạch (exit 0)</div>
<p>This snippet does not run in the lesson (it needs a VPS with Docker, <code>flock</code>, and the config repo cloned at <code>/opt/labflow-config</code>; the "pull then converge" idea already ran in demo scenarios A–C above). Every line answers a need: <code>flock -n</code> so two runs do not overlap (exactly the kind of race of 03/07/2026); <code>merge --ff-only</code> to stop loudly if the VPS copy was edited by hand; <code>docker compose up -d --remove-orphans</code> brings services to match the Compose file and removes orphan containers (close to "prune"); the final <code>if ! git diff --quiet</code> block is the patch for the inode trap above. It lacks everything Argo/Flux have: a UI, permissions, health, sync ordering, many clusters.</p>
<div class="note-ct"><p><strong>When it is worth moving to Argo CD/Flux:</strong> when you really have Kubernetes (chosen by the company/client, or because you need many replicas, rolling updates, several environments), and when MANY PEOPLE or MANY CLUSTERS touch the configuration to the point that "who changed what, when" must be answered by <code>git log</code>. For one VPS and one person, "config repo + pull script" is enough. To be honest: I have no source for a "how many clusters make it worth it" number, so I do not write one.</p></div>

<h3>Attacker's view: whoever can merge into the config repo can deploy</h3>
<ul>
<li><strong>Write access to the config repo = deploy access.</strong> If an attacker (or a compromised account) can merge into <code>main</code>, the reconciler will FAITHFULLY apply that to the cluster, including a Deployment running a malicious image. Defend with: branch protection on <code>main</code> (PR + reviewer required), <code>CODEOWNERS</code> (a list of required reviewers per folder) for <code>prod</code>, and a CI token that writes to one repo only and expires soon.</li>
<li><strong>The reconciler is a high-privilege program in the cluster.</strong> Taking it over (or the Argo CD admin account with its initial password never deleted) is close to taking over the cluster. Defend with: delete <code>argocd-initial-admin-secret</code> after changing the password (per the docs), limit the reconciler's rights per namespace/project where you can, and do not expose its UI to the internet unless needed.</li>
<li><strong>Secrets leaking through the cache.</strong> The Argo CD docs say generated manifests are stored in clear text in its Redis, so "inject secrets while rendering" raises the risk. This is why the docs recommend loading secrets on the destination cluster side.</li>
</ul>

<h3>How it works at a company</h3>
<ul>
<li><strong>Every cluster change goes through a PR into the config repo</strong>, with a reviewer; nobody runs <code>kubectl edit</code> in production. Anyone who needs direct write access gets it temporarily and it is logged.</li>
<li><strong>Repo layout</strong> is usually split by environment (<code>dev</code>, <code>staging</code>, <code>prod</code>) and by cluster; the same <code>base</code>, different <code>overlay</code>, as in this lesson. Lower environments auto-sync; production usually only takes in a reviewed PR.</li>
<li><strong>CI and CD are separate.</strong> CI builds + tests + pushes the image + opens the tag-change PR; CD is the reconciler. The two never share a cluster key.</li>
<li><strong>Alerts on drift or failed sync</strong> (both tools can send notifications): "OutOfSync for a long time", "sync failed" and "Degraded" are the three things the on-call person looks at first.</li>
<li><strong>A DevOps intern's first week on a project</strong> typically: read the config repo tree and know which app points at which folder, open the UI or run read-only <code>kubectl get</code>, change a version in dev through a PR, and look at an <code>OutOfSync</code> app and say why. Not allowed: hand edits in production. On outsourcing projects you often inherit a config repo someone else wrote; this lesson helps you read it.</li>
<li><strong>Runbook</strong> (an incident handbook) for three situations: the reconciler cannot pull Git (token expired), sync is stuck (one object never becomes Ready), and the secret-decryption key is lost.</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "What is GitOps? How does it differ from push-style CI/CD?"</strong></p>
<p>Model answer: GitOps uses Git as the source of truth for a system's desired state; an agent in the cluster pulls the spec from Git, compares it with the real cluster and brings the cluster back to the spec by itself. With push, an external pipeline holds the cluster key and runs apply once; with pull the key stays inside the cluster and the comparison does not stop after the deploy.</p>
<p>Follow-up: "Why is pull safer?" — the cluster key is not in CI, so taking over CI is not enough to take over the cluster; but write access to the config repo is now deploy access, so it must be protected. Common mistake: saying "GitOps means we have Git and a pipeline"; or saying "pull is perfectly safe".</p>
<p><strong>2. (Intern/fresher) "Argo CD shows an app as OutOfSync. What does it mean and what do you do?"</strong></p>
<p>Model answer: the cluster's state differs from the spec in Git. I look at the diff (the UI or <code>argocd app diff</code>) to see where: a new commit not yet synced, someone's hand edit, or an extra object. Then I decide: if Git is right, sync so the cluster follows Git; if the hand change was needed, I bring it into Git through a PR instead of leaving a difference to linger.</p>
<p>Follow-up: "What if selfHeal is on?" — hand changes get overwritten back to Git within seconds; so firefighting must go through Git. Common mistake: confusing OutOfSync with "the app is broken" (broken is Degraded), or thinking Synced means it runs fine.</p>
<p><strong>3. (1–2 years) "How are secrets handled in GitOps?"</strong></p>
<p>Model answer: never leave a clear-text or base64 Secret in Git. Either encrypt before commit (Sealed Secrets: a public key seals, the in-cluster controller holds the private key; SOPS + age/KMS, which Flux can decrypt in the cluster), or keep the value in an external secret store and let Git only reference it (External Secrets Operator…). The Argo CD docs recommend loading secrets on the destination cluster side over injecting them while rendering.</p>
<p>Follow-up: "What if the controller's private key is lost?" — with Sealed Secrets the old SealedSecrets cannot be opened without a key backup; you must regenerate the secrets and seal again, so the key must be backed up and stored safely. Common mistake: thinking base64 is encryption; thinking "sealing key renewal" is password rotation.</p>
<p><strong>4. (3+ years) "Design GitOps for many environments and many clusters; where is the boundary with Terraform?"</strong></p>
<p>Model answer: one config repo with a shared <code>base</code> and an <code>overlay</code> per environment/cluster; a reconciler in each cluster (or one central reconciler managing many) pointing at the right path; dev auto-syncs, prod goes through a reviewed PR; CI only opens the tag-change PR. Terraform builds the cluster, network, DNS, and installs the reconciler itself; from there on, what is inside the cluster is held by GitOps. Rollback with <code>git revert</code>; write access to the config repo is tightly controlled.</p>
<p>Follow-up: "What if Terraform and GitOps both manage one resource?" — the two fight and overwrite each other; draw the boundary clearly per object (lesson 11.5). Common mistake: not drawing the boundary, or letting CI keep a kubeconfig "for convenience" and so losing the whole benefit of pull.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build the <code>labflow-config</code> repo with the command block in the "Step by step" section, then run <code>kubectl kustomize apps/labflow/overlays/dev</code> and <code>kubectl kustomize apps/labflow/overlays/prod</code>. Find EXACTLY two differences between the two renders (hint: the replica count, the image version).</li>
<li>Create a branch, change prod's <code>newTag</code>, look at <code>git diff</code>, merge, then <code>git revert --no-edit HEAD</code>. Run <code>kubectl kustomize</code> again and prove the image is back at <code>1.0.0</code>.</li>
<li>Predict on paper, then compare with scenario A's output above: if in <code>argocd-application.yaml</code> you set <code>prune: false</code> but <code>selfHeal: true</code>, how would beats t2 and t3 differ from scenario A? (Hint: one of the two beats changes, one does not.)</li>
<li>Open <code>keo-ve.sh</code> above and answer yourself: if you delete the <code>flock</code> line, which "two overlapping runs" scenario can happen, and which cuongthai.com incident does it resemble?</li>
</ol>
<p><strong>Done when:</strong> you point out the right two dev/prod differences (replicas, and the image tag if you changed prod's tag), <code>kubectl kustomize</code> after <code>git revert</code> prints <code>labflow-api:1.0.0</code> again, and your step-3 answer says that beat t2 is fixed at once while the leftover ConfigMap of t3 stays.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">GitOps</span><span class="v">The spec in Git is the truth; an agent pulls it and continuously brings the system back to the spec.</span></div>
<div class="kv"><span class="k">Reconcile</span><span class="v">The loop that compares desired state with real state and fixes the difference.</span></div>
<div class="kv"><span class="k">Config repo</span><span class="v">The Git repo holding the cluster's YAML spec, separate from the application code repo.</span></div>
<div class="kv"><span class="k">Kustomize</span><span class="v">Merges a <code>base</code> with per-environment <code>overlays</code>; <code>kubectl kustomize</code> shows the result without a cluster.</span></div>
<div class="kv"><span class="k">OutOfSync</span><span class="v">Argo CD's status when the cluster differs from the spec in Git; not the same as Degraded (an unhealthy object).</span></div>
<div class="kv"><span class="k">prune / selfHeal</span><span class="v">Two auto-sync switches: delete what is no longer in Git; overwrite hand changes on the cluster. Argo CD defaults both to off.</span></div>
<div class="kv"><span class="k">Sealed Secrets</span><span class="v">Seals a Secret with a public key; only the in-cluster controller holding the private key can open it.</span></div>
<div class="kv"><span class="k">SOPS</span><span class="v">Encrypts the values in a YAML file and keeps the key names; Flux can decrypt it right in the cluster.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>GitOps = Git is the source of truth, an agent INSIDE the cluster pulls the spec and continuously brings the cluster back to it; the cluster key never has to leave the cluster.</li>
<li>Every change is a readable commit/PR; rollback is <code>git revert</code> and history stays intact.</li>
<li>Argo CD by default only REPORTS drift (prune and selfHeal off); Flux fixes drift at each <code>interval</code>. Knowing which switch is on tells you who will overwrite whom.</li>
<li>Synced does not mean it works: a reconciler applies even a broken image faithfully. The guards are CI before writing Git, the cluster's health, and a fast git revert.</li>
<li>Secrets enter Git sealed (Sealed Secrets) or value-encrypted (SOPS), or stay outside Git; base64 is not encryption.</li>
<li>cuongthai.com (one VPS + Compose) does not yet need Argo CD/Flux, but "config repo + pull + converge" works today with a small script; Terraform builds the cluster, GitOps holds what is inside it (lesson 11.5).</li>
</ul>
<p>📌 Official documentation to read next (every comparison above comes from these pages):</p>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Automated Sync Policy</span><span class="lc-sub">The exact rules of auto-sync, prune, self-heal and the Git polling interval.</span></span>
</a>
<a class="link-card" href="https://fluxcd.io/flux/components/kustomize/kustomizations/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Flux — Kustomization</span><span class="lc-sub">interval, prune, drift correction and SOPS decryption on one page.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/app_deletion/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Argo CD — App Deletion</span><span class="lc-sub">The finalizer, cascade vs non-cascade when deleting an Application; the matching argocd and kubectl commands.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/operator-manual/cluster-bootstrapping/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Cluster Bootstrapping</span><span class="lc-sub">App-of-apps and ApplicationSet for many apps and clusters; cascading deletion of child apps.</span></span>
</a>
<a class="link-card" href="https://opengitops.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OpenGitOps — the four principles</span><span class="lc-sub">The shared definition of GitOps, version v1.0.0.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/operator-manual/secret-management/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Secret Management</span><span class="lc-sub">Why to load secrets on the destination cluster side, and the risk of injecting while rendering.</span></span>
</a>
<a class="link-card" href="https://fluxcd.io/flux/guides/mozilla-sops/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Flux — Manage Kubernetes secrets with SOPS</span><span class="lc-sub">The age + sops steps and the Kustomization decryption block.</span></span>
</a>
<a class="link-card" href="https://github.com/bitnami/sealed-secrets" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Sealed Secrets (README)</span><span class="lc-sub">kubeseal, strict/namespace-wide/cluster-wide scopes, key renewal, backing up the private key.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.4 · GitOps</span>
<h2>GitOps: để một "quản gia" trong cụm tự kéo bản khai từ Git về, thay vì bạn cầm chìa khoá đi đẩy từng lần</h2>
<p class="lead">Ở bài 11.1 bạn cho CI chạy plan/apply Terraform. Bài này làm nửa còn lại: thứ chạy BÊN TRONG một cụm Kubernetes (cluster — cụm máy chạy container do Kubernetes điều khiển). <strong>GitOps</strong> (Git + Operations — vận hành lấy Git làm nguồn sự thật) đảo chiều: không còn pipeline đẩy lệnh vào cụm; một chương trình ngồi trong cụm tự KÉO bản khai từ Git, so với thực tế, rồi sửa cho khớp. Học xong, bạn đọc được một <code>Application</code> của Argo CD và một <code>Kustomization</code> của Flux, hiểu "tự đồng bộ" và "phát hiện lệch", biết bí mật vào Git bằng cách nào mà không lộ, và nói được cuongthai.com (một VPS + Compose + script) đã cần thứ này chưa.</p>

<h3>Vì sao: chìa khoá của cụm đang nằm ở đâu?</h3>
<p>Nhớ lại cuongthai.com: ảnh Docker được build ở máy nhà, VPS chỉ kéo ảnh về rồi tráo container, bằng một script chạy tay. Ngày 03/07/2026 hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau, feed trả lỗi 500; cách sửa là bỏ deploy-khi-push, chỉ deploy bằng MỘT script, theo trình tự cố định. Với một VPS, "một script + một người bấm" vẫn chịu được. Cụm Kubernetes thì khác: có hàng chục loại đối tượng (tài nguyên khai báo bằng YAML), nhiều người cùng đụng vào, và câu hỏi mới xuất hiện: <strong>ai đang cầm chìa khoá cụm?</strong></p>
<p>Ba loại đối tượng sẽ xuất hiện liên tục trong bài, nên giải nghĩa ngay một lần (bạn chưa cần biết sâu): <strong>Deployment</strong> là bản khai "hãy chạy N bản sao của container này và giữ cho đủ N"; N chính là trường <code>replicas</code> (số bản sao). <strong>ConfigMap</strong> là một bộ cặp khoá-giá trị cấu hình (ví dụ <code>LOG_LEVEL: info</code>) để container đọc, thay vì nhét cứng vào ảnh. <strong>Service</strong> là một địa chỉ ổn định để nơi khác gọi vào các bản sao đó (bài chỉ nhắc tên, không dùng đến).</p>
<p>Cách quen thuộc là <strong>đẩy</strong> (push): CI giữ một kubeconfig (tệp chứa địa chỉ và thông tin đăng nhập vào cụm) rồi chạy <code>kubectl apply</code> từ bên ngoài. Có ba cái giá:</p>
<ul>
<li><strong>Chìa khoá cụm nằm trong CI.</strong> CI bị chiếm là cụm bị chiếm. Bài 11.2 đã nói vì sao khoá sống lâu trong CI là xấu.</li>
<li><strong>CI chỉ biết sự thật vào lúc nó chạy.</strong> Sau đó ai gõ <code>kubectl edit</code> tay trên cụm, Git vẫn nói một đằng, cụm chạy một nẻo, không ai hay.</li>
<li><strong>Dựng lại cụm</strong> nghĩa là chạy lại pipeline và hy vọng nó vẫn chạy được.</li>
</ul>
<p>Cách <strong>kéo</strong> (pull) làm ngược lại. Liên tưởng đời thường: nhà bạn có một <em>quản gia</em>. Danh sách "nhà phải trông thế nào" dán trên tủ lạnh (đó là Git). Quản gia ở TRONG nhà, cứ vài phút đọc danh sách, nhìn nhà thật, thấy chỗ nào khác thì sửa cho giống danh sách. Cửa nhà không phải mở cho ai bên ngoài; muốn đổi nhà, bạn sửa danh sách (qua PR có người duyệt), không ai cầm chìa vào tự tay sửa.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đẩy · bước 1</span><span class="lz-t">Merge vào main</span><span class="lz-d">Một người merge PR; pipeline CI khởi động.</span></div>
<div class="lz-step"><span class="lz-k">Đẩy · bước 2</span><span class="lz-t">CI cầm kubeconfig</span><span class="lz-d">CI giữ chìa khoá cụm trong biến bí mật của nó.</span></div>
<div class="lz-step"><span class="lz-k">Đẩy · bước 3</span><span class="lz-t">kubectl apply từ ngoài</span><span class="lz-d">Lệnh đi từ ngoài vào cụm, một lần. Hết lệnh là hết canh.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Kéo · bước 1</span><span class="lz-t">Merge vào repo cấu hình</span><span class="lz-d">PR vào repo chứa bản khai của cụm; người duyệt bấm Approve.</span></div>
<div class="lz-step"><span class="lz-k">Kéo · bước 2</span><span class="lz-t">Bộ điều hoà trong cụm kéo về</span><span class="lz-d">Controller (chương trình chạy trong cụm) tự đọc Git theo chu kỳ. Chìa khoá cụm KHÔNG rời cụm.</span></div>
<div class="lz-step"><span class="lz-k">Kéo · bước 3</span><span class="lz-t">So rồi sửa, lặp mãi</span><span class="lz-d">So Git với cụm thật; lệch thì áp lại. Việc này không dừng sau lần deploy.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4 — Environments, và CON NGƯỜI như một chốt chặn</a>: bước nguy hiểm (như apply lên production) nên đứng sau một cổng có người duyệt. GitOps dùng đúng ý đó, chỉ đổi chỗ đặt cổng: cổng là PR vào repo cấu hình, còn người thi hành là bộ điều hoà trong cụm. Ý "kéo thay vì đẩy" bạn cũng đã gặp ở chuyện sao lưu, xem tiêu đề bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">Deploy VPS 10.7 — Ra khỏi máy: 3-2-1, kéo chứ đừng đẩy…</a>.</p></div>

<h3>GitOps là gì: bốn nguyên tắc</h3>
<p>Từ "GitOps" hay bị dùng lỏng ("có Git và có pipeline là GitOps"). Dự án OpenGitOps viết ra bốn nguyên tắc, bản v1.0.0, để có một định nghĩa chung. Trạng thái mong muốn của hệ thống phải:</p>
<div class="kv-grid">
<div class="kv"><span class="k">1. Declarative (khai báo)</span><span class="v">Bạn mô tả "cụm phải trông thế nào" chứ không viết các lệnh "làm thế này rồi thế kia" (bạn đã gặp ý này ở bài 1.1).</span></div>
<div class="kv"><span class="k">2. Versioned and Immutable (có phiên bản, không sửa ngầm)</span><span class="v">Lưu ở nơi giữ đầy đủ lịch sử và không cho sửa lén. Git đáp ứng: mỗi thay đổi là một commit có tên, giờ, người.</span></div>
<div class="kv"><span class="k">3. Pulled Automatically (tự được kéo)</span><span class="v">Một phần mềm (agent) tự đi lấy bản khai từ nguồn, không ai đẩy vào.</span></div>
<div class="kv"><span class="k">4. Continuously Reconciled (liên tục điều hoà)</span><span class="v">Agent liên tục nhìn trạng thái thật và cố đưa nó về bản khai. "Reconcile" (điều hoà) = so rồi sửa cho khớp.</span></div>
</div>
<p>Hai bộ điều hoà phổ biến nhất là <strong>Argo CD</strong> và <strong>Flux</strong>; cả hai đều là dự án đã "tốt nghiệp" (graduated — mức trưởng thành cao nhất) của CNCF: theo trang dự án trên cncf.io, Flux lên mức này ngày 30/11/2022, Argo ngày 06/12/2022. Cả hai chạy bên trong Kubernetes, nên bài này chỉ dạy ở mức khái niệm + cấu hình đọc được; dựng và vận hành cụm nằm ở khoá <a href="/courses/kubernetes">Kubernetes</a>.</p>

<h3>Repo cấu hình: tờ danh sách dán tủ lạnh của cả cụm</h3>
<p>Trong GitOps, thứ nằm trong Git không phải mã ứng dụng mà là <strong>bản khai của cụm</strong> (các tệp YAML của Kubernetes): chính là tờ danh sách dán tủ lạnh ở mục đầu bài. Người ta thường tách làm hai kho: kho mã (code app) và kho cấu hình (config repo). Lý do thực tế: commit đổi số phiên bản ảnh không nên kích hoạt build lại mã, và quyền ghi vào kho cấu hình nên chặt hơn quyền ghi vào kho mã.</p>
<p>Để khỏi phải chép một đống YAML cho từng môi trường, ta dùng <strong>Kustomize</strong> (công cụ ghép YAML: một bản khai gốc <code>base</code> cộng các lớp vá <code>overlays</code> theo môi trường). Cả Argo CD lẫn Flux đều biết dựng Kustomize, và lệnh <code>kubectl kustomize</code> cho bạn xem kết quả dựng ngay trên laptop, KHÔNG cần cụm. Dự án xuyên suốt vẫn là LabFlow; cây thư mục của kho cấu hình trong bài:</p>
<pre><code class="language-text">labflow-config/
└── apps/labflow/
    ├── base/                     # bản khai gốc dùng chung
    │   ├── kustomization.yaml    # liệt kê các tệp bên dưới
    │   ├── namespace.yaml        # Namespace labflow (ngăn riêng trong cụm)
    │   ├── deployment.yaml       # Deployment labflow-api
    │   ├── configmap.yaml        # ConfigMap labflow-config (LOG_LEVEL)
    │   └── flags.yaml            # ConfigMap labflow-flags
    └── overlays/
        ├── dev/kustomization.yaml    # dev: giữ nguyên base (1 bản sao)
        └── prod/kustomization.yaml   # prod: 2 bản sao + ghim số phiên bản ảnh</code></pre>
<p>Khi mở <code>deployment.yaml</code> bạn sẽ thấy ba trường đáng đọc: <code>replicas</code> (số bản sao), <code>image</code> (ảnh container sẽ chạy) và <code>envFrom</code> (nạp ConfigMap thành biến môi trường cho container). Còn <code>namespace.yaml</code> khai một Namespace (ngăn riêng trong cụm để gom đồ của một app); mục "Hai bộ điều hoà" bên dưới sẽ cho thấy vì sao nó phải có mặt trong kho.</p>
<p>Tệp quan trọng nhất là lớp vá của prod. Hai khối <code>replicas</code> và <code>images</code> là thứ bạn sẽ đổi hằng ngày:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
replicas:
  - name: labflow-api
    count: 2
images:
  - name: ghcr.io/example-org/labflow-api
    newTag: 1.0.0</code></pre>
<h3>Chạy thử từng bước: dựng kho, đổi một dòng, quay lui</h3>
<p>Bây giờ tự tay làm. Dưới đây là một khối lệnh dựng đủ bảy tệp của kho (nội dung chép từ chính các tệp trong thư mục demo của bài). Bạn cần <code>git</code> và <code>kubectl</code> (có sẵn khi cài Docker Desktop, hoặc theo trang cài kubectl trong bài 0.1 của khoá Kubernetes); không cần cụm nào.</p>
<pre><code class="language-bash">mkdir -p labflow-config/apps/labflow/{base,overlays/dev,overlays/prod}
cd labflow-config
cat &gt; apps/labflow/base/kustomization.yaml &lt;&lt;'EOF'
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - deployment.yaml
  - configmap.yaml
  - flags.yaml
EOF
cat &gt; apps/labflow/base/namespace.yaml &lt;&lt;'EOF'
apiVersion: v1
kind: Namespace
metadata:
  name: labflow
  annotations:
    kustomize.toolkit.fluxcd.io/prune: disabled
EOF
cat &gt; apps/labflow/base/deployment.yaml &lt;&lt;'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: ghcr.io/example-org/labflow-api:1.0.0
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef:
                name: labflow-config
EOF
cat &gt; apps/labflow/base/configmap.yaml &lt;&lt;'EOF'
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-config
data:
  LOG_LEVEL: info
EOF
cat &gt; apps/labflow/base/flags.yaml &lt;&lt;'EOF'
apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-flags
data:
  GIFS: "off"
EOF
cat &gt; apps/labflow/overlays/dev/kustomization.yaml &lt;&lt;'EOF'
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
EOF
cat &gt; apps/labflow/overlays/prod/kustomization.yaml &lt;&lt;'EOF'
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
replicas:
  - name: labflow-api
    count: 2
images:
  - name: ghcr.io/example-org/labflow-api
    newTag: 1.0.0
EOF</code></pre>
<p>Tiếp theo: dựng bản khai prod, đổi số phiên bản bằng một nhánh + một commit (ở công ty đó là một PR), rồi quay lui. Output bên dưới là lần chạy THẬT trên máy soạn (git 2.51.1, kubectl v1.34.1 — kustomize đi kèm; mã hash commit của bạn sẽ khác; lệnh <code>kubectl kustomize</code> ĐẦU TIÊN được rút còn các dòng khoá để dễ đọc; hai lệnh sau đã có <code>grep image:</code> nên chỉ in dòng ảnh. Bạn sẽ thấy ba lần dựng: <code>1.0.0</code> → sau <code>merge</code> là <code>1.1.0</code> → sau <code>git revert</code> lại là <code>1.0.0</code>):</p>
<pre><code class="language-bash">cd labflow-config
git init -q -b main &amp;&amp; git add . &amp;&amp; git commit -q -m "labflow prod: 2 replicas, api 1.0.0"
kubectl kustomize apps/labflow/overlays/prod        # xem bản khai sau khi dựng

git switch -q -c bump/labflow-api-1.1.0
sed -i.bak 's/newTag: 1.0.0/newTag: 1.1.0/' apps/labflow/overlays/prod/kustomization.yaml &amp;&amp; rm apps/labflow/overlays/prod/kustomization.yaml.bak
git commit -q -am "labflow-api: 1.1.0"
git diff main..bump/labflow-api-1.1.0               # người duyệt đọc đúng cái này
git switch -q main &amp;&amp; git merge -q --ff-only bump/labflow-api-1.1.0
kubectl kustomize apps/labflow/overlays/prod | grep image:     # dựng lại: prod giờ ra 1.1.0

git revert --no-edit HEAD                           # quay lui = một commit mới
kubectl kustomize apps/labflow/overlays/prod | grep image:     # dựng lại: quay về 1.0.0
git log --oneline</code></pre>
<div class="out">$ kubectl kustomize apps/labflow/overlays/prod | (key lines)
kind: Namespace
  LOG_LEVEL: info
kind: ConfigMap
kind: ConfigMap
kind: Deployment
  replicas: 2
        image: ghcr.io/example-org/labflow-api:1.0.0

$ git diff main..bump/labflow-api-1.1.0
diff --git a/apps/labflow/overlays/prod/kustomization.yaml b/apps/labflow/overlays/prod/kustomization.yaml
index a078d6d..ce24dcb 100644
--- a/apps/labflow/overlays/prod/kustomization.yaml
+++ b/apps/labflow/overlays/prod/kustomization.yaml
@@ -7,4 +7,4 @@ replicas:
     count: 2
 images:
   - name: ghcr.io/example-org/labflow-api
-    newTag: 1.0.0
+    newTag: 1.1.0

$ kubectl kustomize apps/labflow/overlays/prod | grep image:
        image: ghcr.io/example-org/labflow-api:1.1.0

$ kubectl kustomize apps/labflow/overlays/prod | grep image:
        image: ghcr.io/example-org/labflow-api:1.0.0

$ git log --oneline
3264303 Revert "labflow-api: 1.1.0"
529741d labflow-api: 1.1.0
af4bd21 labflow prod: 2 replicas, api 1.0.0
</div>
<p>Ba điều rút ra, đều nhìn thấy ngay trong output:</p>
<ul>
<li><strong>Thay đổi = một diff nhỏ, đọc được.</strong> Người duyệt PR thấy đúng một dòng <code>newTag</code> đổi. Đây là "plan" của GitOps: trước khi cụm đổi, mọi người đã đọc xong.</li>
<li><strong>Quay lui = <code>git revert</code>.</strong> Lịch sử còn nguyên (ba commit), cụm quay về <code>1.0.0</code>. Tài liệu Argo CD còn nhấn mạnh: với ứng dụng đang bật tự đồng bộ thì nút "Rollback" của nó không dùng được; cách quay lui đúng chính là sửa Git.</li>
<li><strong>Dựng lại cụm từ số 0</strong> = trỏ bộ điều hoà vào cùng kho này. Không có bước nào nằm trong trí nhớ của ai.</li>
</ul>

<h3>CI vẫn còn, nhưng không còn cầm chìa khoá cụm</h3>
<p>GitOps không xoá CI. CI vẫn build, test, đẩy ảnh lên registry (kho ảnh). Khác ở bước cuối: thay vì <code>kubectl apply</code>, CI chỉ <strong>mở một PR vào kho cấu hình</strong> để đổi số phiên bản ảnh. Workflow dưới đây làm đúng việc đó (chạy thủ công với đầu vào <code>tag</code>). Nó đi qua <code>actionlint</code> sạch (output ngay dưới). Chú ý: nó KHÔNG có kubeconfig nào, chỉ có một token ghi vào đúng một repo, đặt tên <code>CONFIG_REPO_TOKEN</code> (cách tạo token phạm vi hẹp: bài 11.2).</p>
<pre><code class="language-yaml">name: bump-image
on:
  workflow_dispatch:
    inputs:
      tag:
        description: New image tag already pushed to the registry (for example 1.1.0)
        required: true
        type: string
permissions:
  contents: read
jobs:
  open-pr:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
        with:
          repository: example-org/labflow-config
          token: &#36;{{ secrets.CONFIG_REPO_TOKEN }}
      - name: Change the tag in Git (the cluster is not touched)
        env:
          TAG: &#36;{{ inputs.tag }}
          GH_TOKEN: &#36;{{ secrets.CONFIG_REPO_TOKEN }}
        run: |
          set -euo pipefail
          branch="bump/labflow-api-&#36;{TAG}"
          git switch -c "$branch"
          sed -i "s|newTag: .*|newTag: &#36;{TAG}|" apps/labflow/overlays/prod/kustomization.yaml
          git -c user.name=ci-bot -c user.email=ci-bot@example.invalid commit -am "labflow-api: &#36;{TAG}"
          git push origin "$branch"
          gh pr create --fill --base main --head "$branch"</code></pre>
<div class="out">actionlint workflows/bump-image.yml: sạch (exit 0)</div>
<p>Hai ghi chú thật thà. Một: <code>sed</code> sửa dòng <code>newTag</code> là cách đơn giản để bạn thấy được cơ chế; công cụ thật có <code>kustomize edit set image</code>, và cả Flux lẫn Argo CD đều có công cụ riêng tự động cập nhật số phiên bản ảnh (xem tài liệu từng bên, bài này không đi sâu). Hai: <code>actions/checkout@v4</code> ghim theo tag cho dễ đọc; ở production nên ghim theo mã commit SHA (nhớ vụ <code>tj-actions/changed-files</code>, GHSA-mrrh-fwg8-r2c3, 03/2025, bài 11.2 đã nhắc).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghi tag ảnh "di động" vào Git.</strong> Git ghi <code>labflow-api:1.1.0</code> nhưng registry cho phép đẩy ĐÈ một tag. Hôm nay tag trỏ ảnh A, tuần sau ai đó đẩy đè thành ảnh B, bộ điều hoà vẫn báo "Synced" vì chuỗi trong Git không đổi. Cách tránh: tag không bao giờ đẩy đè (ghi trong quy ước + bật tính bất biến của registry nếu nhà cung cấp có), hoặc ghi cả digest (<code>@sha256:…</code>, mã băm nội dung ảnh) để Git chỉ đúng MỘT ảnh.</p></div>

<h3>Hai bộ điều hoà: Argo CD và Flux</h3>
<p>Cả hai làm cùng việc (kéo Git, dựng, so, áp), khác cách khai báo. Với Argo CD bạn tạo một đối tượng <code>Application</code> ("ứng dụng"): nguồn ở đâu, đích ở đâu, có tự đồng bộ không. Đây là cấu hình Argo CD của LabFlow, viết theo ví dụ trong tài liệu "Declarative Setup":</p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: labflow-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/example-org/labflow-config.git
    targetRevision: main
    path: apps/labflow/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: labflow
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true</code></pre>
<ul>
<li><code>source.repoURL / targetRevision / path</code>: kéo từ kho nào, nhánh nào, thư mục nào. Ở đây <code>path</code> trỏ thẳng vào lớp vá prod vừa dựng.</li>
<li><code>destination</code>: <code>https://kubernetes.default.svc</code> nghĩa là "chính cụm đang chạy Argo CD"; <code>namespace</code> là ngăn riêng trong cụm để đặt app.</li>
<li><code>project: default</code>: <strong>AppProject</strong> là "nhóm quyền" của Argo CD: nó quy định Application thuộc nhóm này được lấy từ kho nào và đặt vào cụm/namespace nào. <code>default</code> là nhóm có sẵn, mặc định khá thoáng; ở công ty người ta thường tạo nhóm riêng cho từng đội để giới hạn quyền.</li>
<li><code>syncPolicy.automated</code>: bật tự đồng bộ. <code>prune</code> và <code>selfHeal</code> là hai công tắc quan trọng bên dưới (mặc định CẢ HAI ĐỀU TẮT theo tài liệu).</li>
<li><code>syncOptions: CreateNamespace=true</code>: nếu namespace <code>labflow</code> chưa có, Argo CD tạo giúp. Hãy nhớ dòng này, vì Flux KHÔNG có chỗ tương đương (xem ngay dưới).</li>
<li><code>namespace: argocd</code> ở <code>metadata</code>: tài liệu ghi rõ nó phải khớp namespace cài Argo CD.</li>
</ul>
<p>Với Flux, việc chia làm hai đối tượng: <code>GitRepository</code> ("lấy mã từ đâu, bao lâu một lần") và <code>Kustomization</code> ("dựng thư mục nào rồi áp vào cụm"). Lưu ý <code>Kustomization</code> của Flux (nhóm <code>kustomize.toolkit.fluxcd.io</code>) KHÁC tệp <code>kustomization.yaml</code> của Kustomize (nhóm <code>kustomize.config.k8s.io</code>); tên giống nhau là chỗ rất dễ lẫn.</p>
<pre><code class="language-yaml">apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: labflow-config
  namespace: flux-system
spec:
  interval: 5m
  url: https://github.com/example-org/labflow-config
  ref:
    branch: main</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: labflow-prod
  namespace: flux-system
spec:
  interval: 10m
  sourceRef:
    kind: GitRepository
    name: labflow-config
  path: ./apps/labflow/overlays/prod
  targetNamespace: labflow
  prune: true
  timeout: 1m</code></pre>
<div class="out">manifests/argocd-application.yaml                    argoproj.io/v1alpha1 Application             khoá cấp cao: apiVersion, kind, metadata, spec
manifests/flux-gitrepository.yaml                    source.toolkit.fluxcd.io/v1 GitRepository    khoá cấp cao: apiVersion, kind, metadata, spec
manifests/flux-kustomization-sops.yaml               kustomize.toolkit.fluxcd.io/v1 Kustomization khoá cấp cao: apiVersion, kind, metadata, spec
manifests/flux-kustomization.yaml                    kustomize.toolkit.fluxcd.io/v1 Kustomization khoá cấp cao: apiVersion, kind, metadata, spec
manifests/sealedsecret-mau.yaml                      bitnami.com/v1alpha1 SealedSecret            khoá cấp cao: apiVersion, kind, metadata, spec
manifests/sops.yaml                                  sops config                                  khoá cấp cao: creation_rules</div>
<p><strong>Một chỗ Flux khác Argo CD:</strong> Flux không tự tạo namespace. Tài liệu Kustomization ghi: nếu <code>targetNamespace</code> khác rỗng thì namespace đó phải tồn tại từ trước, hoặc được khai bằng một manifest nằm trong chính Kustomization; kustomize-controller sẽ không tạo giúp. Vì vậy áp thẳng hai tệp Flux ở trên lên một cụm trống sẽ lỗi <code>namespace not found</code>. Cách sửa là đưa một đối tượng <code>Namespace</code> vào kho, chính là <code>base/namespace.yaml</code> trong cây thư mục ở trên (prod dựng từ <code>base</code> nên mang theo nó):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow
  annotations:
    kustomize.toolkit.fluxcd.io/prune: disabled</code></pre>
<p>Chú thích <code>prune: disabled</code> là nhãn của Flux (theo tài liệu) để prune KHÔNG xoá đối tượng này: nếu không, một ngày ai đó gỡ <code>namespace.yaml</code> khỏi Git thì prune sẽ xoá cả Namespace, và mọi thứ nằm trong nó.</p>
<p>Bảng so nhanh. Mọi ô lấy từ tài liệu chính thức đọc ngày 09/12/2026; chi tiết còn đổi theo phiên bản, nên trước khi dùng hãy mở trang tài liệu ở cuối bài:</p>
<table>
<thead><tr><th>Điểm so</th><th>Argo CD</th><th>Flux</th></tr></thead>
<tbody>
<tr><td>Đối tượng khai báo</td><td><code>Application</code></td><td><code>GitRepository</code> + <code>Kustomization</code></td></tr>
<tr><td>Bao lâu kiểm Git</td><td>Mặc định <code>timeout.reconciliation</code> 120 giây cộng "jitter" (độ trễ ngẫu nhiên) 60 giây, tức tối đa khoảng 3 phút; muốn tức thì thì cấu hình webhook từ nơi chứa Git</td><td><code>interval</code> khai ở từng đối tượng; ví dụ trong tài liệu 5 phút cho kho, 10 phút cho Kustomization; tài liệu nói giá trị nhỏ nhất nên là 60 giây</td></tr>
<tr><td>Tự sửa khi ai đó sửa tay cụm</td><td>Chỉ khi bật <code>selfHeal: true</code> (mặc định tắt)</td><td>Mỗi lần đến kỳ <code>interval</code>, Kustomization phát hiện và sửa lệch (tài liệu mô tả như vậy)</td></tr>
<tr><td>Xoá thứ không còn trong Git (prune)</td><td>Mặc định KHÔNG xoá; bật <code>prune: true</code></td><td>Trường <code>prune</code> là bắt buộc (true/false)</td></tr>
<tr><td>Bí mật mã hoá bằng SOPS</td><td>Khuyến nghị đặt bí mật ở phía cụm đích (Sealed Secrets, External Secrets Operator…); cách chèn khi dựng bản khai bị tài liệu cảnh báo</td><td>Giải mã SOPS có sẵn trong Kustomization (<code>decryption</code>)</td></tr>
<tr><td>Giao diện</td><td>Có giao diện web đi kèm (trang Getting Started hướng dẫn mở nó bằng <code>port-forward</code>)</td><td>Trọng tâm là CLI <code>flux</code> và đối tượng Kubernetes; giao diện: xem tài liệu</td></tr>
<tr><td>Cấp CNCF</td><td>Graduated, 06/12/2022</td><td>Graduated, 30/11/2022</td></tr>
</tbody>
</table>
<p><strong>Hai câu hỏi hay gặp khi phỏng vấn và ở dự án thật, chỉ với Argo CD.</strong> Bài chỉ có MỘT app, nhưng công ty thường có hàng chục app và vài cụm:</p>
<ul>
<li><strong>Quản nhiều app/nhiều cụm.</strong> Có hai mẫu. <em>App-of-apps</em>: một Application "cha" trỏ vào thư mục chỉ chứa các tệp Application "con"; bạn áp cha MỘT lần, cha sinh ra các con, và thêm app mới = thêm một tệp YAML qua PR. <em>ApplicationSet</em>: một đối tượng chứa một mẫu (template) cộng một bộ sinh (generator: danh sách cố định, cụm đã đăng ký theo nhãn, thư mục trong Git…) để sinh ra nhiều Application, mỗi cụm hay mỗi thư mục một cái. Tài liệu "Cluster Bootstrapping" của Argo CD khuyến nghị ApplicationSet (cụ thể là generator theo cụm) cho việc dựng nhiều app trên một cụm mới; ApplicationSet đi kèm Argo CD từ bản 2.3. Flux không có đối tượng cùng tên; cách gần nhất là nhiều <code>Kustomization</code> cùng trỏ vào một <code>GitRepository</code> (chi tiết: xem tài liệu Flux).</li>
<li><strong>Xoá một Application thì tài nguyên trong cụm có bị xoá không?</strong> Tuỳ <em>finalizer</em> (một "nhãn chặn xoá" mà controller phải dọn xong thì đối tượng mới biến mất). Theo trang "App Deletion": nếu <code>metadata.finalizers</code> của Application có <code>resources-finalizer.argocd.argoproj.io</code> thì xoá Application kéo theo xoá (cascade) mọi tài nguyên nó quản (mặc định kiểu foreground: đợi dọn xong; hậu tố <code>/background</code> thì dọn nền). KHÔNG có finalizer thì chỉ Application biến mất, workload vẫn chạy. <code>argocd app delete</code> mặc định là cascade (tự gắn finalizer); <code>kubectl delete app</code> thì tự bạn phải gắn finalizer trước. <code>argocd-application.yaml</code> của bài KHÔNG có finalizer, nên <code>kubectl delete</code> nó chỉ gỡ Application.</li>
</ul>
<div class="callout warn"><p><strong>Đừng lẫn <code>prune: true</code> với "xoá Application".</strong> <code>prune</code> xoá thứ đã biến mất khỏi Git KHI Application còn sống; còn việc xoá cả Application kéo theo tài nguyên hay không do finalizer quyết định. Hai thứ ghép lại mới nguy hiểm: theo tài liệu, finalizer là cách để cascade hoạt động trong mẫu app-of-apps, nên nếu Application cha có <code>prune: true</code>, các con có finalizer, thì xoá tệp của một con khỏi Git có thể làm cha xoá con và con xoá luôn workload của nó (đây là suy luận từ hai quy tắc trên, tôi chưa chạy trên cụm thật). Flux tương tự: theo tài liệu, xoá một <code>Kustomization</code> có <code>prune: true</code> sẽ dọn các đối tượng nó đã áp; trường <code>deletionPolicy</code> (<code>MirrorPrune</code> mặc định, <code>Delete</code>, <code>Orphan</code>) cho bạn chọn riêng. Muốn "ngừng quản nhưng giữ nguyên workload": Argo CD xoá kiểu non-cascade, Flux đặt <code>Orphan</code>. Chi tiết: hai thẻ tài liệu cuối bài.</p></div>
<p>Chọn cái nào? Với người mới, Argo CD có giao diện nên "nhìn thấy" được cây đối tượng và trạng thái từng cái, dễ học; Flux gọn, dựa hoàn toàn vào đối tượng Kubernetes, và có SOPS sẵn. Ở dự án thực tập, công ty đã chọn sẵn một trong hai; việc của bạn là đọc được cả hai.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm Kubernetes, không gọi mạng ngoài) — trên máy bạn, cần thấy:</strong> theo trang "Getting Started" của Argo CD, sau khi có một cụm cục bộ (bài 0.1 khoá Kubernetes dựng bằng kind), bạn cài và mở giao diện như dưới đây. Bạn chọn một bản phát hành cụ thể thay cho nhánh <code>stable</code> khi dùng thật (tài liệu khuyên ghim phiên bản cho production). <strong>Đạt khi:</strong> sau khi <code>kubectl apply -n argocd -f argocd-application.yaml</code> (tệp ở trên, bạn đổi <code>repoURL</code> sang kho của bạn), giao diện hiện app <code>labflow-prod</code> ở trạng thái <code>Synced</code>; bạn đổi <code>newTag</code> trong Git và trong vài phút app tự đổi theo.</p></div>
<pre><code class="language-bash">kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
kubectl port-forward svc/argocd-server -n argocd 8080:443      # rồi mở https://localhost:8080
argocd admin initial-password -n argocd                         # mật khẩu admin ban đầu
# Flux thì có lệnh "bootstrap": tự cài Flux và tự commit tệp của chính nó vào kho
flux bootstrap github --token-auth --owner=TEN-GITHUB-CUA-BAN --repository=labflow-config --branch=main --path=clusters/my-cluster --personal</code></pre>
<div class="callout warn"><p>Tài liệu Argo CD dặn: mật khẩu admin ban đầu nằm CHỮ RÕ trong Secret <code>argocd-initial-admin-secret</code>; sau khi đổi mật khẩu thì xoá Secret này đi. Tài liệu Flux ghi: với <code>--token-auth</code>, token GitHub (PAT) được lưu trong cụm dưới dạng Secret <code>flux-system</code>; muốn tránh thì dùng deploy key.</p></div>

<h3>Tự đồng bộ và phát hiện lệch: vòng điều hoà</h3>
<p>Đây là trái tim của bài. "Tự đồng bộ" nghe đơn giản nhưng có nhiều công tắc, và mỗi công tắc quyết định điều gì xảy ra khi cụm KHÁC Git. Vòng lặp của bộ điều hoà luôn là năm bước:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lấy (fetch)</span><span class="lz-d">Kéo commit mới nhất của nhánh đã khai về một bản sao trong cụm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Dựng (render)</span><span class="lz-d">Biến thư mục thành YAML cuối cùng (chạy Kustomize/Helm). Hình dung: Git là tờ danh sách còn viết tắt ("dùng base, prod thì 2 bản sao"); bản dựng là tờ danh sách đã điền đủ từng dòng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">So (diff)</span><span class="lz-d">So YAML mong muốn với đối tượng đang sống trong cụm: thiếu, khác, hay thừa?</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Quyết (policy)</span><span class="lz-d">Chính sách đồng bộ quyết định: tự áp, chỉ báo, hay bỏ qua.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Áp (apply) / xoá (prune)</span><span class="lz-d">Ghi vào cụm, rồi chờ đến kỳ kế tiếp quay lại bước 1.</span></div>
</div>
<p>Argo CD nói rõ các quy tắc ở bước 4 trong trang "Automated Sync Policy" (đọc 09/12/2026): tự đồng bộ chỉ chạy khi ứng dụng <code>OutOfSync</code> (lệch Git); mặc định chỉ thử MỘT lần cho mỗi cặp (mã commit, tham số), trừ khi bật <code>selfHeal</code> (khi đó thử lại sau thời gian chờ mặc định 5 giây); nếu lần trước thất bại với cùng commit thì không thử lại; và mặc định tự đồng bộ KHÔNG xoá thứ đã biến mất khỏi Git. Flux thì chỉ cần <code>interval</code> và <code>prune</code>.</p>
<p>Để bạn THẤY các quy tắc ấy chạy, bài có một chương trình mô phỏng. Phần thật: <code>git</code> (một kho "origin" dạng bare, một bản sao của nhà phát triển, một bản sao của "agent") và <code>kubectl kustomize</code> dựng bản khai. Phần mô phỏng: "cụm" chỉ là một bảng trong bộ nhớ, và vòng so/quyết/áp chép đúng các quy tắc trên (dòng đầu của output ghi rõ). Chương trình bỏ qua: so sánh ba chiều của Argo, server-side apply, hook, sync wave, <code>ignoreDifferences</code>, và cách Argo tính trạng thái cho thứ cần prune. Quy tắc quyết định, rút gọn từ chương trình. <strong>Đọc kỹ dòng cuối của khối <code>argo</code>:</strong> điều kiện <code>orphans.length &amp;&amp; newCommit</code> là GIẢ ĐỊNH của mô phỏng (có commit mới + có thứ cần prune thì chạy sync), KHÔNG phải quy tắc Argo đã kiểm; tài liệu tôi đọc không nói Argo hiện trạng thái gì khi chỉ còn thứ cần prune, nên output in "KHÔNG KHẲNG ĐỊNH" cho ca đó thay vì Synced hay OutOfSync:</p>
<pre><code class="language-javascript">    const newCommit = sha !== lastSynced;
    let act = 'không làm gì';
    if (policy.tool === 'argo') {
      if (!policy.automated) act = 'không làm gì (không bật automated)';
      else if (outOfSync &amp;&amp; !newCommit &amp;&amp; !policy.selfHeal) act = 'không làm gì (commit này đã đồng bộ rồi và selfHeal=false)';
      else if (outOfSync || (orphans.length &amp;&amp; newCommit)) act = 'sync'; // 'orphans.length &amp;&amp; newCommit' là GIẢ ĐỊNH CỦA MÔ PHỎNG, không phải quy tắc đã kiểm trong tài liệu Argo
    } else if (outOfSync || orphans.length) act = 'sync'; // Flux: mỗi kỳ interval nó áp lại và sửa lệch</code></pre>
<p>Kịch bản chạy bốn nhịp: <strong>t1</strong> cụm trống, lần đầu; <strong>t2</strong> có người chạy tay <code>kubectl scale --replicas=10</code> trên cụm; <strong>t3</strong> một commit gỡ ConfigMap <code>labflow-flags</code> khỏi Git; <strong>t4</strong> một commit đổi ảnh sang <code>1.2.0</code>. Kịch bản A là Argo CD với <code>automated</code> mặc định (prune và selfHeal đều tắt):</p>
<div class="out">MÔ PHỎNG (không phải Argo CD/Flux thật) — quy tắc theo argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/ và fluxcd.io/flux/components/kustomize/kustomizations/
Bỏ qua: so sánh 3 chiều, server-side apply, hook, sync wave, ignoreDifferences, cách tính trạng thái cho tài nguyên cần prune, health thật (lấy từ tệp suc-khoe.json do ta tự khai).
GIẢ ĐỊNH CỦA MÔ PHỎNG (chưa kiểm trong tài liệu Argo): có commit mới + có thứ cần prune thì chạy sync; trạng thái của riêng ca "chỉ có thứ cần prune" được in là KHÔNG KHẲNG ĐỊNH.

=== A. Argo CD, automated mặc định (prune=false, selfHeal=false) ===
[t1] commit a343bf3 | cụm trống, lần đầu
     trạng thái: OutOfSync (thiếu Namespace/labflow; thiếu ConfigMap/labflow-config; thiếu ConfigMap/labflow-flags; thiếu Deployment/labflow-api)
     hành động: sync → áp 4 đối tượng từ Git
     sau đó: replicas=2 image=labflow-api:1.0.0 · health: Healthy
[t2] commit a343bf3 | có người chạy tay: kubectl scale --replicas=10
     trạng thái: OutOfSync (Deployment/labflow-api spec.replicas: git=2 cụm=10)
     hành động: không làm gì (commit này đã đồng bộ rồi và selfHeal=false)
     sau đó: replicas=10 image=labflow-api:1.0.0 · health: Healthy
[t3] commit 8b01806 | commit mới: gỡ ConfigMap labflow-flags khỏi Git
     trạng thái: OutOfSync (Deployment/labflow-api spec.replicas: git=2 cụm=10) · thừa trong cụm: ConfigMap/labflow-flags
     hành động: sync → áp 3 đối tượng từ Git, GIỮ LẠI ConfigMap/labflow-flags (prune=false)
     sau đó: replicas=2 image=labflow-api:1.0.0 · health: Healthy
[t4] commit 4818041 | commit mới: ảnh 1.2.0 (ta khai ảnh này chết)
     trạng thái: OutOfSync (Deployment/labflow-api spec.template.spec.containers.0.image: git=ghcr.io/example-org/labflow-api:1.2.0 cụm=ghcr.io/example-org/labflow-api:1.0.0) · thừa trong cụm: ConfigMap/labflow-flags
     hành động: sync → áp 3 đối tượng từ Git, GIỮ LẠI ConfigMap/labflow-flags (prune=false)
     sau đó: replicas=2 image=labflow-api:1.2.0 · health: Degraded</div>
<p>Đọc kỹ từng nhịp, vì đây là chỗ người mới hay hiểu sai:</p>
<ul>
<li><strong>t2 — lệch mà không ai sửa.</strong> Trạng thái <code>OutOfSync</code> hiện ra (replicas Git 2, cụm 10) nhưng không có hành động: commit này đã đồng bộ rồi và <code>selfHeal=false</code>. Tức là mặc định Argo CD CHO BẠN BIẾT bị lệch chứ không đè lên thay đổi tay của ai.</li>
<li><strong>t3 — lệch bị đè âm thầm.</strong> Có commit mới nên một lần đồng bộ mới chạy và áp lại cả Deployment, kéo replicas về 2. Thay đổi tay biến mất mà không ai báo. Đây là điều khiến "sửa tay trên cụm" nguy hiểm.</li>
<li><strong>t3 — thứ thừa ở lại.</strong> ConfigMap <code>labflow-flags</code> đã bị gỡ khỏi Git nhưng vẫn nằm trong cụm vì <code>prune=false</code>. Về lâu dài cụm đầy "rác mồ côi" mà Git không còn nhắc tới.</li>
<li><strong>t4 — Synced không có nghĩa là chạy tốt.</strong> Đồng bộ xong, ảnh <code>1.2.0</code> được áp đúng như Git viết, nhưng health (sức khoẻ) là <code>Degraded</code>. Health trong mô phỏng lấy từ tệp <code>suc-khoe.json</code> do tôi tự khai (ảnh <code>1.2.0</code> "chết"); ở Argo CD thật, health do cụm báo (đối tượng có sẵn sàng không).</li>
</ul>
<p>Kịch bản B bật <code>prune: true</code> và <code>selfHeal: true</code> (chính cấu hình trong <code>argocd-application.yaml</code> ở trên). Đây là các nhịp t2 và t3:</p>
<div class="out">[t2] commit e190652 | có người chạy tay: kubectl scale --replicas=10
     trạng thái: OutOfSync (Deployment/labflow-api spec.replicas: git=2 cụm=10)
     hành động: sync → áp 4 đối tượng từ Git
     sau đó: replicas=2 image=labflow-api:1.0.0 · health: Healthy
[t3] commit fcdece8 | commit mới: gỡ ConfigMap labflow-flags khỏi Git
     trạng thái: KHÔNG KHẲNG ĐỊNH (chưa kiểm Argo hiện gì cho thứ cần prune) · thừa trong cụm: ConfigMap/labflow-flags
     hành động: sync → áp 3 đối tượng từ Git, xoá ConfigMap/labflow-flags
     sau đó: replicas=2 image=labflow-api:1.0.0 · health: Healthy</div>
<p>Lần này t2 được sửa ngay (replicas về 2). Ở t3, ConfigMap thừa bị xoá, nhưng hãy đọc dòng trạng thái: nó ghi KHÔNG KHẲNG ĐỊNH, vì việc Argo CD thật có tự chạy sync trong ca "chỉ có thứ cần prune" hay không là phần tôi chưa kiểm; kết quả "xoá" ở đây đến từ giả định của mô phỏng cộng <code>prune=true</code> (tài liệu nói <code>prune</code> cho phép xoá thứ đã biến mất khỏi Git khi đồng bộ), không phải thứ quan sát từ Argo thật. Kịch bản C là Flux Kustomization với <code>prune: true</code>; do mỗi kỳ <code>interval</code> nó đều áp lại, nên nhịp t2 cũng tự sửa:</p>
<div class="out">[t2] commit e190652 | có người chạy tay: kubectl scale --replicas=10
     trạng thái: lệch (Deployment/labflow-api spec.replicas: git=2 cụm=10)
     hành động: áp lại → áp 4 đối tượng từ Git
     sau đó: replicas=2 image=labflow-api:1.0.0 · health: Healthy</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật <code>selfHeal</code> rồi chữa cháy bằng tay.</strong> Đang sự cố, bạn <code>kubectl scale</code> hay <code>kubectl edit</code> để cứu, vài giây sau bộ điều hoà đè lại về đúng Git và sự cố quay lại. Cách đúng: sửa thẳng trong Git (PR khẩn, có người duyệt nhanh), hoặc tạm tắt tự đồng bộ theo đúng cách tài liệu chỉ (ghi lại ai tắt, lúc nào, và nhớ bật lại). Đừng để "sửa tay" thành thói quen.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin rằng GitOps chặn được ảnh hỏng.</strong> Ngày 18/08/2026 cuongthai.com dựng backend bằng nhầm Dockerfile: build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận, API chết 502 khoảng bảy phút. Một bộ điều hoà sẽ áp bản đó TRUNG THÀNH y hệt, vì chuỗi trong Git đúng ý Git. GitOps bảo đảm "cụm khớp Git", không bảo đảm "Git chứa thứ chạy được". Chốt chặn vẫn là phép kiểm TRƯỚC khi ghi tag vào Git (CI chạy thử ảnh), health check của cụm, và quay lui bằng <code>git revert</code> thật nhanh.</p></div>
<p>So với drift (lệch) ở Terraform: bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">6.2</a> cho thấy Terraform chỉ lộ lệch khi CÓ NGƯỜI (hoặc một lượt kiểm theo lịch) chạy <code>plan</code>. GitOps là vòng lặp không nghỉ, nên khoảng thời gian cụm "âm thầm khác Git" ngắn hơn nhiều. Nhưng nó chỉ canh THỨ NẰM TRONG GIT: ai đó tạo tay thêm một Deployment mà Git chưa từng nhắc tới thì bộ điều hoà để yên, kể cả khi bật prune, vì prune chỉ xoá thứ chính nó đã áp trước đây rồi biến mất khỏi Git (Argo CD có tính năng cảnh báo loại "mồ côi" này: Orphaned Resources Monitoring).</p>
<p>Một trường hợp lịch sử có thật, nói định tính vì không có trang chính thức đọc được: sự cố giao dịch của Knight Capital năm 2012 gắn với việc một máy chủ lệch cấu hình so với các máy còn lại. Bài học dùng được ở đây: "đã cập nhật hết các máy rồi" phải được CHỨNG MINH bằng một vòng so sánh liên tục, chứ không tin vào trí nhớ.</p>

<h3>Bí mật: Git là nguồn sự thật, nhưng bí mật không được nằm đó ở dạng rõ</h3>
<p>Có một mâu thuẫn: nếu MỌI THỨ phải ở trong Git thì mật khẩu CSDL cũng vậy sao? Một Secret của Kubernetes trông như sau, và nhiều người tưởng giá trị bên dưới là "đã mã hoá":</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Secret
metadata:
  name: ghcr-pull
  namespace: labflow
type: Opaque
data:
  TOKEN: Z2hwX…        # base64 của giá trị thật, KHÔNG phải mã hoá</code></pre>
<p>Demo dưới đây là THẬT (gitleaks 8.30.1 và <code>openssl</code> trên máy soạn), nhưng giá trị bí mật là chuỗi GIẢ sinh ra lúc chạy bằng code, không phải token thật nào, và output chỉ in dạng đã che:</p>
<div class="out">== 1. Một Secret nằm trong Git: base64 KHÔNG phải mã hoá ==
data.TOKEN trong tệp = Z2hwX2JFMHdh…  (56 ký tự base64)
giải base64 (một dòng, không cần khoá) = ghp_****…
gitleaks trên tệp base64: exit 1
  RuleID:      generic-api-key
  File:        lam3/plain/secret.yaml
  Line:        8
  RuleID:      kubernetes-secret-yaml
  File:        lam3/plain/secret.yaml
  Line:        2
  RuleID:      github-pat
  File:        lam3/plain/secret.yaml
  Line:        8
gitleaks trên tệp stringData (chữ rõ): exit 1
  RuleID:      github-pat
  File:        lam3/plain/secret.yaml
  Line:        8</div>
<p>Hai điều cần nhớ. Một: giải base64 chỉ cần một lệnh, không cần khoá, nên <strong>base64 không bảo vệ gì</strong>. Hai: gitleaks 8.30.1 bắt được cả bản base64 (có quy tắc riêng cho Kubernetes Secret) và bản chữ rõ, nhưng đó là lưới an toàn, đừng coi là lý do để commit. Bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3</a> đã dạy quét cấu hình, và bài 11.2 đã cho thấy: một khi bí mật vào lịch sử Git, xoá dòng đi không xoá được nó khỏi lịch sử.</p>
<p>Có hai trường phái chính để đưa bí mật vào Git an toàn, cộng một cách đứng ngoài Git:</p>
<ul>
<li><strong>Sealed Secrets</strong> (niêm phong): trong cụm chạy một controller giữ cặp khoá bất đối xứng (asymmetric — một khoá để khoá, một khoá khác để mở). Công cụ <code>kubeseal</code> trên máy bạn lấy khoá CÔNG KHAI (không phải bí mật) rồi mã hoá Secret thành một đối tượng <code>SealedSecret</code>. Cái đó commit vào Git được; chỉ controller trong cụm (giữ khoá riêng) mở được và tạo ra Secret thật.</li>
<li><strong>SOPS</strong> (Secrets OPerationS): mã hoá GIÁ TRỊ trong tệp YAML, giữ nguyên tên khoá để diff còn đọc được; khoá mã hoá có thể là age hoặc KMS của cloud. Bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-5-sops-age">8.5</a> đã dạy SOPS + age kỹ; ở đây chỉ thêm mảnh ghép cụm: <strong>Flux giải mã được SOPS ngay trong cụm</strong> nhờ khối <code>decryption</code>.</li>
<li><strong>Để bí mật ở ngoài Git</strong> (External Secrets Operator, Secrets Store CSI Driver, Vault Secrets Operator…): Git chỉ ghi "Secret này lấy từ kho bí mật X", còn giá trị thật nằm ở kho bí mật. Bài này chỉ nêu tên; tài liệu Argo CD liệt kê chúng chung nhóm với Sealed Secrets.</li>
</ul>
<p>Phần "niêm phong" dễ hiểu hơn khi tự thấy. Chương trình <code>03-bi-mat.mjs</code> dùng <code>openssl</code> THẬT (RSA 2048 bit, đệm OAEP) để minh hoạ NGUYÊN LÝ khoá công khai: ai có khoá công khai cũng niêm phong được, nhưng không mở được. Phần kiểm tên + namespace là MÔ PHỎNG theo ý "scope strict" trong README của Sealed Secrets (tên và namespace là một phần của dữ liệu được mã hoá). Thuật toán và định dạng bên trong của <code>kubeseal</code> thật là chuyện riêng của nó, bài không khẳng định giống hay khác.</p>
<div class="out">== 2. Ý tưởng "niêm phong": ai cũng khoá được, chỉ cụm mới mở được ==
bản niêm phong (an toàn để commit): gmgMLwHY9hmaRqaCbVcqxe/N… (256 byte, đúng bằng độ dài khoá RSA 2048 bit)
thử giải bằng khoá CÔNG KHAI của cụm A : KHÔNG — openssl báo lỗi, khoá công khai chỉ để niêm phong
cụm A, đúng labflow/labflow-db : MỞ ĐƯỢC → tạo Secret labflow/labflow-db
cụm B (khoá khác)             : TỪ CHỐI: không giải mã được bằng khoá của cụm này
cụm A, chép sang ns khác      : TỪ CHỐI: bản niêm phong cho labflow/labflow-db, nhưng đặt ở khac/labflow-db</div>
<p>Đọc output: ai cũng niêm phong được bằng khoá công khai, không giải được bằng chính khoá công khai ấy; khoá của cụm KHÁC không mở được (đó là lý do một <code>SealedSecret</code> của cụm A vô dụng ở cụm B); và dù cùng cụm, bản niêm phong chép sang namespace khác thì bị từ chối. Sealed Secrets thật còn có <code>scope</code> <code>namespace-wide</code> và <code>cluster-wide</code> để nới lỏng; mặc định là <code>strict</code>.</p>
<p>Dạng <code>SealedSecret</code> thật (chuỗi mã hoá bị cắt ngắn trong ví dụ), và hai tệp cấu hình SOPS + Flux:</p>
<pre><code class="language-yaml">apiVersion: bitnami.com/v1alpha1
kind: SealedSecret
metadata:
  name: labflow-db
  namespace: labflow
spec:
  encryptedData:
    DATABASE_URL: AgBy3i4OJSWK-ciphertext-is-long-and-cut-here
  template:
    metadata:
      name: labflow-db
      namespace: labflow</code></pre>
<pre><code class="language-yaml">creation_rules:
  - path_regex: secrets/.*&#92;.yaml$
    encrypted_regex: ^(data|stringData)$
    age: age1-public-key-of-your-team-goes-here</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: labflow-secrets
  namespace: flux-system
spec:
  interval: 10m
  sourceRef:
    kind: GitRepository
    name: labflow-config
  path: ./secrets/prod
  targetNamespace: labflow
  prune: true
  decryption:
    provider: sops
    secretRef:
      name: sops-age</code></pre>
<p>Tệp thứ hai bạn lưu thành <code>.sops.yaml</code> (có dấu chấm đầu) ở gốc kho; <code>age:</code> là CHỖ ĐIỀN khoá công khai age của bạn, không phải giá trị thật. Cả ba tệp này đã được đọc lại bằng js-yaml (output nằm ở mục "Hai bộ điều hoà", các dòng <code>sealedsecret-mau.yaml</code> và <code>sops.yaml</code>). Lệnh mã hoá, theo trang hướng dẫn SOPS của Flux:</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có <code>sops</code>, <code>age</code>, <code>kubeseal</code> hay cụm) — trên máy bạn, cần thấy:</strong> sau lệnh <code>sops … --encrypt --in-place</code>, tệp YAML vẫn đọc được tên khoá nhưng giá trị trong <code>data</code>/<code>stringData</code> là chuỗi <code>ENC[…]</code>; <code>git diff</code> chỉ lộ chuỗi mã hoá. <strong>Đạt khi:</strong> chạy <code>gitleaks detect --no-git --source secrets/</code> không báo gì trên tệp đã mã hoá, và Flux báo <code>Kustomization</code> <code>labflow-secrets</code> ở trạng thái Ready sau khi bạn tạo Secret <code>sops-age</code>.</p></div>
<pre><code class="language-bash">age-keygen -o age.agekey                      # in ra khoá CÔNG KHAI (age1…); tệp age.agekey là khoá RIÊNG
cat age.agekey | kubectl create secret generic sops-age --namespace=flux-system --from-file=age.agekey=/dev/stdin
sops --age=age1TU-KHOA-CONG-KHAI --encrypt --encrypted-regex '^(data|stringData)$' --in-place secrets/prod/labflow-db.yaml
kubeseal --fetch-cert &gt; cum-cua-toi.pem        # Sealed Secrets: lấy chứng chỉ (phần công khai) của controller
kubeseal --cert cum-cua-toi.pem --format yaml &lt; secret.yaml &gt; sealedsecret.yaml</code></pre>
<table>
<thead><tr><th>Cách</th><th>Thế mạnh</th><th>Phải nhớ</th></tr></thead>
<tbody>
<tr><td>Sealed Secrets</td><td>Argo CD và Flux đều dùng được, vì chỉ có controller trong cụm giải mã</td><td>Khoá riêng nằm trong cụm: README nói không có cửa sau, mất khoá riêng mà không có bản sao lưu thì phải tạo lại mọi mật khẩu và niêm phong lại. Chứng chỉ công khai tự đổi mỗi 30 ngày; README nhấn mạnh đó là "gia hạn khoá niêm phong", KHÔNG phải xoay vòng bí mật. Khoá cũ vẫn được giữ để mở bản cũ; bạn vẫn phải tự đổi mật khẩu thật theo định kỳ</td></tr>
<tr><td>SOPS + age</td><td>Diff đọc được (chỉ giá trị bị mã hoá); chạy được cả ngoài Kubernetes (Ansible, Terraform: bài 8.5)</td><td>Ai giữ khoá riêng age là giải mã được; mất khoá là mất bí mật; Flux có sẵn việc giải mã, còn Argo CD cần thêm phần chèn lúc dựng bản khai mà tài liệu của chính nó cảnh báo (bản khai sinh ra chứa bí mật rõ nằm trong bộ nhớ đệm Redis của nó)</td></tr>
<tr><td>Để ngoài Git (kho bí mật)</td><td>Git không chứa gì nhạy cảm; xoay vòng ở kho bí mật</td><td>Thêm một hệ thống phải vận hành; Git chỉ ghi "lấy ở đâu"</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mã hoá cho Git nhưng để lộ ở nơi khác.</strong> Bí mật vào Git an toàn rồi, nhưng nó phải thành Secret thật trong cụm; nếu mọi người trong team đều đọc được mọi Secret của namespace (quyền <code>get secret</code>), hoặc log in nhầm giá trị, thì "an toàn trong Git" không còn ý nghĩa. Quyền đọc Secret trong cụm (RBAC) và mã hoá dữ liệu nghỉ của cụm là chuyện của khoá Kubernetes và Bảo mật Cloud/Container; ở đây chỉ cần nhớ: GitOps giải bài toán "Git", không giải hộ bài toán "cụm".</p></div>

<h3>Trỏ sang khoá Kubernetes: học gì ở đâu</h3>
<p>Bài này CHỈ đủ để đọc và nói chuyện về GitOps. Muốn tự tay chạy Argo CD hay Flux, bạn cần một cụm và hiểu các đối tượng của nó:</p>
<ul>
<li><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Kubernetes — Bắt đầu tại đây (1/2)</a>: Kubernetes là gì, vì sao công ty dùng.</li>
<li><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Kubernetes 0.1 — Một cụm cục bộ bằng kind</a>: nơi bạn có cụm để thử Argo CD/Flux ở mục trên.</li>
<li><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: controller, API server nằm ở đâu — nền để hiểu "bộ điều hoà" là gì.</li>
<li>Sẽ học kỹ ở: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Kubernetes 2.1 — Deployment và ReplicaSet</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2 — Cập nhật dần và quay lui</a> (các bài này đang soạn). Docker Compose lên Kubernetes thế nào, và khi nào KHÔNG nên: <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>.</li>
</ul>
<p>Ranh giới với Terraform, nhìn một lần cho rõ (bài 11.5 sẽ đào sâu):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Terraform / OpenTofu</span><span class="lz-v">Dựng thứ NGOÀI cụm: máy chủ, mạng, DNS Cloudflare, bucket R2, và chính cụm. Chạy theo lệnh (CI chạy plan/apply, bài 11.1).</span></div>
<div class="lz-layer"><span class="lz-k">GitOps (Argo CD / Flux)</span><span class="lz-v">Giữ cho thứ BÊN TRONG cụm (Deployment, ConfigMap, Service…) khớp Git, liên tục. Chạy trong cụm, kéo từ Git.</span></div>
<div class="lz-layer"><span class="lz-k">Ansible</span><span class="lz-v">Cấu hình máy (SSH, gói, Docker, Compose) — vai trò khác, xem chương 7–8.</span></div>
</div>

<h3>Với cuongthai.com: bây giờ làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy Docker Compose trên MỘT VPS, không có Kubernetes. Argo CD và Flux là công cụ cho Kubernetes, nên <strong>hiện chưa có chỗ cho chúng</strong>, và ép một cụm vào chỉ để có "GitOps" là phí và rủi ro (xem cả chiều ngược ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>). Nhưng Ý TƯỞNG thì dùng được ngay. Đối chiếu hiện trạng với bốn nguyên tắc:</p>
<table>
<thead><tr><th>Nguyên tắc</th><th>cuongthai.com hôm nay</th><th>Bản "GitOps thu nhỏ" cho một VPS</th></tr></thead>
<tbody>
<tr><td>Khai báo</td><td>Compose file là khai báo; nhưng cấu hình nginx là tệp riêng gắn vào container từ ngoài (bind-mount), không đi cùng ảnh</td><td>Đặt compose + nginx.conf + (bí mật đã mã hoá) trong MỘT kho cấu hình; một commit = một trạng thái đầy đủ của VPS</td></tr>
<tr><td>Phiên bản hoá</td><td>Script <code>deploy-nha.sh</code> chạy tay từ máy nhà; không có một nơi duy nhất ghi "VPS đang chạy đúng cấu hình nào"</td><td><code>git log</code> của kho cấu hình là lịch sử deploy; quay lui = <code>git revert</code></td></tr>
<tr><td>Kéo tự động</td><td>Máy nhà chạy script bằng tay; VPS chỉ kéo ảnh về</td><td>VPS tự kéo (một timer chạy một script nhỏ)</td></tr>
<tr><td>Điều hoà liên tục</td><td>Chỉ khi chạy script; giữa hai lần chạy không có vòng nào tự so VPS với kho</td><td>Script chạy đều đặn nên VPS luôn được đưa về đúng kho</td></tr>
</tbody>
</table>
<p>Một ví dụ cụ thể của cái giá "tệp nằm ngoài ảnh": bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-1-compose-tren-vps">Deploy VPS 13.1</a> kể tháng 08/2026 người ta phát hiện <code>deploy-nha.sh</code> chưa bao giờ deploy một thay đổi nginx nào vì tệp bind-mount phải được đồng bộ riêng. Kho cấu hình + kéo giải quyết MỘT nửa lỗi này: mọi tệp cùng đi theo một commit, nên không còn tệp nào bị quên đồng bộ. Nửa còn lại là bẫy inode của bind-mount mà bài đó dạy, và nó dễ dính ngay trong script kéo: <code>git merge</code> ghi tệp <code>nginx.conf</code> mới (inode mới), còn container bind-mount MỘT tệp đơn vẫn giữ inode cũ; <code>docker compose up -d</code> không tạo lại container vì nội dung tệp không nằm trong cấu hình Compose. Demo THẬT (Docker 29.8.0 trên máy soạn, <code>alpine:3.20</code> thay cho nginx cho gọn):</p>
<div class="out">inode on the host      : 232545875
container sees         : worker_processes 1;  # v1
--- after git merge --ff-only (host file now: worker_processes 4;  # v2)
inode on the host      : 232546026
docker compose up -d   : Container inode-demo-web-1 Running 
container sees         : cat: can't open '/etc/nginx.conf': No such file or directory
docker compose up -d --force-recreate web : Container inode-demo-web-1 Started 
container sees         : worker_processes 4;  # v2</div>
<p>Trên máy soạn (Docker Desktop cho macOS) container thậm chí mất tệp; trên Linux, tuỳ cách mount, bạn có thể thấy nội dung cũ thay vì lỗi. Chỗ nào cũng giống nhau ở điểm: <code>up -d</code> KHÔNG đưa bản mới vào container, chỉ <code>--force-recreate</code> làm được (cách khác là bind-mount cả thư mục chứa <code>nginx.conf</code> thay vì một tệp). Vì thế script bên dưới, sau <code>merge</code>, kiểm <code>nginx.conf</code> có đổi không và tạo lại dịch vụ <code>web</code> nếu có (giả sử dịch vụ nginx trong Compose tên <code>web</code>). Đây là bộ kéo nhỏ nhất có thể, in ra cho bạn; <code>shellcheck</code> chạy THẬT cho kết quả sạch, nhưng chính script này không chạy trong bài:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Deploy kiểu kéo cho MỘT máy: Git là sự thật, Compose đưa máy về đúng nó.
set -euo pipefail
exec 9&gt;/var/lock/labflow-keo-ve.lock
flock -n 9 || exit 0   # lần chạy trước còn đang chạy: không làm gì
cd /opt/labflow-config
git fetch --quiet origin main
before=$(git rev-parse HEAD)
git merge --ff-only origin/main   # báo lỗi ồn ào nếu bản sao này bị sửa tay và lệch nhánh
docker compose up -d --remove-orphans
# merge ghi một nginx.conf MỚI (inode mới) nhưng container vẫn giữ tệp cũ: tạo lại container
if ! git diff --quiet "$before" HEAD -- nginx.conf; then
  docker compose up -d --force-recreate web
fi</code></pre>
<div class="out">shellcheck keo-ve.sh: sạch (exit 0)</div>
<p>Đoạn này không chạy trong bài (cần VPS có Docker, <code>flock</code>, kho cấu hình đã clone ở <code>/opt/labflow-config</code>; ý tưởng "kéo rồi hội tụ" đã chạy ở demo kịch bản A–C phía trên). Mỗi dòng đáp một nhu cầu: <code>flock -n</code> để hai lần chạy không đè nhau (đúng loại đua nhau ngày 03/07/2026); <code>merge --ff-only</code> để dừng ồn ào nếu bản sao trên VPS bị sửa tay; <code>docker compose up -d --remove-orphans</code> đưa các dịch vụ về đúng Compose file và dọn container mồ côi (gần với "prune"); khối <code>if ! git diff --quiet</code> cuối cùng là chỗ vá bẫy inode ở trên. Nó thiếu hẳn thứ mà Argo/Flux có: giao diện, phân quyền, health, thứ tự đồng bộ, nhiều cụm.</p>
<div class="note-ct"><p><strong>Khi nào mới đáng chuyển sang Argo CD/Flux:</strong> khi bạn thật sự có Kubernetes (do công ty/khách chọn, hoặc vì nhu cầu chạy nhiều bản sao, rolling update, nhiều môi trường), và khi có NHIỀU NGƯỜI hoặc NHIỀU CỤM cùng đụng tới cấu hình đến mức "ai đổi gì, lúc nào" phải trả lời được bằng <code>git log</code>. Một VPS một người, thì "kho cấu hình + script kéo" là đủ. Thật thà: con số "bao nhiêu cụm thì đáng" tôi không có nguồn nên không viết.</p></div>

<h3>Góc kẻ xấu: ai merge được vào kho cấu hình là deploy được</h3>
<ul>
<li><strong>Quyền ghi vào kho cấu hình = quyền triển khai.</strong> Nếu kẻ xấu (hoặc một tài khoản bị chiếm) merge được vào <code>main</code>, bộ điều hoà sẽ TRUNG THÀNH áp thứ đó lên cụm, kể cả một Deployment chạy ảnh độc. Phòng: bảo vệ nhánh <code>main</code> (bắt buộc PR + người duyệt), <code>CODEOWNERS</code> (danh sách người bắt buộc duyệt theo thư mục) cho <code>prod</code>, token CI chỉ ghi một repo và có hạn ngắn.</li>
<li><strong>Bộ điều hoà là một chương trình quyền cao trong cụm.</strong> Chiếm được nó (hay tài khoản admin của Argo CD với mật khẩu ban đầu chưa xoá) gần như chiếm được cụm. Phòng: xoá <code>argocd-initial-admin-secret</code> sau khi đổi mật khẩu (theo tài liệu), giới hạn quyền của bộ điều hoà theo namespace/dự án khi có thể, không mở giao diện ra internet khi chưa cần.</li>
<li><strong>Bí mật lộ qua bộ nhớ đệm.</strong> Tài liệu Argo CD nói bản khai sinh ra được lưu dạng chữ rõ trong Redis của nó, nên cách "chèn bí mật lúc dựng" làm tăng rủi ro. Đây là lý do tài liệu khuyến nghị bí mật được nạp ở phía cụm đích.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mọi thay đổi cụm qua PR vào kho cấu hình</strong>, có người duyệt; không ai <code>kubectl edit</code> ở production. Ai cần quyền ghi trực tiếp thì được cấp tạm và có ghi lại.</li>
<li><strong>Cấu trúc kho</strong> thường tách theo môi trường (<code>dev</code>, <code>staging</code>, <code>prod</code>) và theo cụm; cùng một <code>base</code>, khác <code>overlay</code> như bài này. Môi trường thấp tự đồng bộ, production thường để PR duyệt mới vào.</li>
<li><strong>CI và CD tách nhau.</strong> CI build + test + đẩy ảnh + mở PR đổi tag; CD là bộ điều hoà. Hai bên không dùng chung chìa khoá cụm.</li>
<li><strong>Cảnh báo khi lệch hoặc khi đồng bộ hỏng</strong> (cả hai công cụ đều có cách gửi thông báo): "OutOfSync lâu", "sync failed", "Degraded" là ba thứ trực ban nhìn đầu tiên.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> thường được: đọc cây kho cấu hình và biết app nào trỏ vào thư mục nào, mở giao diện hoặc <code>kubectl get</code> ở chế độ chỉ đọc, đổi một số phiên bản ở môi trường dev qua PR, và nhìn một app <code>OutOfSync</code> rồi nói được vì sao. Không được: sửa tay ở production. Ở dự án outsourcing, bạn hay nhận lại một kho cấu hình người khác viết; bài này giúp bạn đọc nó.</li>
<li><strong>Runbook</strong> (sổ tay xử lý sự cố) cho ba tình huống: bộ điều hoà không kéo được Git (token hết hạn), đồng bộ kẹt (một đối tượng không bao giờ Ready), và khoá giải mã bí mật mất.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "GitOps là gì? Khác CI/CD kiểu đẩy ở chỗ nào?"</strong></p>
<p>Mẫu: GitOps lấy Git làm nguồn sự thật cho trạng thái mong muốn của hệ thống; một agent trong cụm kéo bản khai từ Git, so với cụm thật rồi tự đưa cụm về đúng bản khai. Kiểu đẩy thì pipeline bên ngoài giữ chìa khoá cụm và chạy lệnh apply một lần; kiểu kéo thì chìa khoá ở lại trong cụm và việc so sánh không dừng sau deploy.</p>
<p>Đào sâu: "Vì sao kéo an toàn hơn?" — chìa khoá cụm không nằm trong CI, nên chiếm CI không đủ để chiếm cụm; nhưng quyền ghi vào kho cấu hình lúc này là quyền deploy nên phải bảo vệ nó. Lỗi hay gặp: nói "GitOps là có Git và có pipeline"; hoặc nói "kéo an toàn tuyệt đối".</p>
<p><strong>2. (Intern/fresher) "Argo CD báo một app OutOfSync. Nghĩa là gì và bạn làm gì?"</strong></p>
<p>Mẫu: trạng thái cụm khác bản khai trong Git. Tôi xem diff (giao diện hoặc <code>argocd app diff</code>) để biết lệch ở đâu: do có commit mới chưa đồng bộ, do ai đó sửa tay, hay do một đối tượng thừa. Rồi quyết: nếu Git đúng thì đồng bộ để cụm theo Git; nếu thay đổi tay là cần thiết thì đưa nó vào Git bằng PR, không để lệch tồn tại.</p>
<p>Đào sâu: "Nếu bật selfHeal thì sao?" — thay đổi tay bị đè về Git sau vài giây; nên chữa cháy phải qua Git. Lỗi hay gặp: nhầm OutOfSync với "app hỏng" (hỏng là Degraded) hoặc nghĩ Synced nghĩa là chạy tốt.</p>
<p><strong>3. (1–2 năm) "Bí mật trong GitOps xử lý thế nào?"</strong></p>
<p>Mẫu: không bao giờ để Secret chữ rõ hay base64 trong Git. Hoặc mã hoá được trước khi commit (Sealed Secrets: khoá công khai niêm phong, controller trong cụm giữ khoá riêng; SOPS + age/KMS, Flux giải mã được trong cụm), hoặc để giá trị ở kho bí mật ngoài và Git chỉ tham chiếu (External Secrets Operator…). Tài liệu Argo CD khuyến nghị nạp bí mật ở phía cụm đích hơn là chèn lúc dựng bản khai.</p>
<p>Đào sâu: "Mất khoá riêng của controller thì sao?" — với Sealed Secrets, không giải được các SealedSecret cũ nếu không có bản sao lưu khoá; phải tạo lại bí mật và niêm phong lại, nên khoá phải được sao lưu và cất ở nơi an toàn. Lỗi hay gặp: nghĩ base64 là mã hoá; nghĩ "gia hạn khoá niêm phong" là xoay vòng mật khẩu.</p>
<p><strong>4. (3+ năm) "Thiết kế GitOps cho nhiều môi trường và nhiều cụm; ranh giới với Terraform ở đâu?"</strong></p>
<p>Mẫu: một kho cấu hình với <code>base</code> dùng chung và <code>overlay</code> cho từng môi trường/cụm; bộ điều hoà ở mỗi cụm (hoặc một bộ trung tâm quản nhiều cụm) trỏ vào đúng đường dẫn; dev tự đồng bộ, prod qua PR duyệt; CI chỉ mở PR đổi tag. Terraform dựng cụm, mạng, DNS, và cài chính bộ điều hoà; từ đó trở đi thứ trong cụm do GitOps giữ. Rollback bằng <code>git revert</code>; quyền ghi kho cấu hình được kiểm soát chặt.</p>
<p>Đào sâu: "Nếu Terraform và GitOps cùng quản một tài nguyên thì sao?" — hai bên giành nhau, đè qua lại; phải chia ranh giới rõ theo từng đối tượng (bài 11.5). Lỗi hay gặp: không phân ranh giới, hoặc để CI giữ kubeconfig "cho tiện" nên mất luôn lợi ích của kiểu kéo.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng kho <code>labflow-config</code> bằng khối lệnh ở mục "Repo cấu hình", rồi chạy <code>kubectl kustomize apps/labflow/overlays/dev</code> và <code>kubectl kustomize apps/labflow/overlays/prod</code>. Tìm ĐÚNG hai khác biệt giữa hai bản dựng (gợi ý: số bản sao, số phiên bản ảnh).</li>
<li>Tạo nhánh, đổi <code>newTag</code> của prod, xem <code>git diff</code>, merge, rồi <code>git revert --no-edit HEAD</code>. Chạy lại <code>kubectl kustomize</code> và chứng minh ảnh đã về <code>1.0.0</code>.</li>
<li>Dự đoán trên giấy, rồi so với output kịch bản A ở trên: nếu trong <code>argocd-application.yaml</code> bạn đặt <code>prune: false</code> nhưng <code>selfHeal: true</code>, nhịp t2 và nhịp t3 sẽ khác kịch bản A ở điểm nào? (Gợi ý: một trong hai nhịp thay đổi, một không.)</li>
<li>Mở <code>keo-ve.sh</code> ở trên và tự trả lời: nếu bỏ dòng <code>flock</code>, kịch bản "hai lần chạy chồng nhau" nào có thể xảy ra, và nó giống sự cố nào của cuongthai.com?</li>
</ol>
<p><strong>Đạt khi:</strong> bạn chỉ ra đúng hai khác biệt dev/prod (replicas, và image tag nếu bạn đã đổi tag ở prod), lệnh <code>kubectl kustomize</code> sau <code>git revert</code> in lại <code>labflow-api:1.0.0</code>, và đáp án bước 3 nêu được rằng nhịp t2 bị sửa ngay còn ConfigMap thừa ở t3 vẫn ở lại.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">GitOps (vận hành lấy Git làm nguồn sự thật)</span><span class="v">Bản khai trong Git là sự thật; một agent kéo về và liên tục đưa hệ thống về đúng bản khai.</span></div>
<div class="kv"><span class="k">Reconcile (điều hoà)</span><span class="v">Vòng lặp so trạng thái mong muốn với trạng thái thật rồi sửa cho khớp.</span></div>
<div class="kv"><span class="k">Config repo (kho cấu hình)</span><span class="v">Kho Git chứa YAML bản khai của cụm, tách khỏi kho mã ứng dụng.</span></div>
<div class="kv"><span class="k">Kustomize (công cụ ghép YAML)</span><span class="v">Ghép một <code>base</code> với các <code>overlay</code> theo môi trường; <code>kubectl kustomize</code> xem kết quả mà không cần cụm.</span></div>
<div class="kv"><span class="k">OutOfSync (lệch Git)</span><span class="v">Trạng thái Argo CD khi cụm khác bản khai trong Git; khác với Degraded (đối tượng không khoẻ).</span></div>
<div class="kv"><span class="k">prune / selfHeal (dọn thừa / tự chữa)</span><span class="v">Hai công tắc tự đồng bộ: xoá thứ không còn trong Git; đè lại thay đổi tay trên cụm. Argo CD mặc định tắt cả hai.</span></div>
<div class="kv"><span class="k">Sealed Secrets (bí mật niêm phong)</span><span class="v">Niêm phong Secret bằng khoá công khai; chỉ controller trong cụm giữ khoá riêng mới mở được.</span></div>
<div class="kv"><span class="k">SOPS (mã hoá giá trị trong tệp)</span><span class="v">Mã hoá giá trị YAML, giữ nguyên tên khoá; Flux giải mã được ngay trong cụm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>GitOps = Git là nguồn sự thật, một agent TRONG cụm kéo bản khai về và liên tục đưa cụm về đúng nó; chìa khoá cụm không phải rời cụm.</li>
<li>Mỗi thay đổi là một commit/PR đọc được; quay lui là <code>git revert</code>, lịch sử còn nguyên.</li>
<li>Argo CD mặc định chỉ BÁO lệch (prune và selfHeal tắt); Flux mỗi kỳ <code>interval</code> tự sửa lệch. Biết công tắc nào bật thì mới biết ai sẽ đè lên ai.</li>
<li>Synced không có nghĩa là chạy tốt: bộ điều hoà áp trung thành cả ảnh hỏng. Chốt chặn nằm ở CI trước khi ghi Git, health của cụm, và git revert nhanh.</li>
<li>Bí mật vào Git phải được niêm phong (Sealed Secrets) hoặc mã hoá giá trị (SOPS), hoặc để ngoài Git; base64 không phải mã hoá.</li>
<li>Với cuongthai.com (một VPS + Compose) chưa cần Argo CD/Flux, nhưng ý tưởng "kho cấu hình + kéo + hội tụ" dùng được ngay bằng một script nhỏ; Terraform dựng cụm, GitOps giữ thứ trong cụm (bài 11.5).</li>
</ul>
<p>📌 Tài liệu chính thức để đọc tiếp (mọi bảng so sánh ở trên lấy từ các trang này):</p>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Automated Sync Policy</span><span class="lc-sub">Quy tắc chính xác của tự đồng bộ, prune, self-heal và chu kỳ kiểm Git.</span></span>
</a>
<a class="link-card" href="https://fluxcd.io/flux/components/kustomize/kustomizations/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Flux — Kustomization</span><span class="lc-sub">interval, prune, sửa lệch, giải mã SOPS (decryption) trong một trang.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/user-guide/app_deletion/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Argo CD — App Deletion</span><span class="lc-sub">Finalizer, cascade và non-cascade khi xoá một Application; lệnh argocd và kubectl tương ứng.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/operator-manual/cluster-bootstrapping/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Cluster Bootstrapping</span><span class="lc-sub">App-of-apps và ApplicationSet khi quản nhiều app, nhiều cụm; xoá cascade cho app con.</span></span>
</a>
<a class="link-card" href="https://opengitops.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OpenGitOps — bốn nguyên tắc</span><span class="lc-sub">Định nghĩa chung của GitOps, bản v1.0.0.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/operator-manual/secret-management/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Argo CD — Secret Management</span><span class="lc-sub">Vì sao nên nạp bí mật ở phía cụm đích, và rủi ro của cách chèn lúc dựng bản khai.</span></span>
</a>
<a class="link-card" href="https://fluxcd.io/flux/guides/mozilla-sops/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Flux — Manage Kubernetes secrets with SOPS</span><span class="lc-sub">Các bước age + sops + khối decryption của Kustomization.</span></span>
</a>
<a class="link-card" href="https://github.com/bitnami/sealed-secrets" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Sealed Secrets (README)</span><span class="lc-sub">kubeseal, scope strict/namespace-wide/cluster-wide, gia hạn khoá, sao lưu khoá riêng.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.5 — Terraform for things inside the cluster: the Kubernetes and Helm providers, and where to stop|||11.5 — Terraform cho thứ bên trong cụm: provider Kubernetes và Helm, và nên dừng ở đâu",
      slug: "iac-11-5-terraform-kubernetes",
      type: "LESSON",
      isFreePreview: true,
      description: "Dùng provider Kubernetes và Helm của Terraform, thấy bằng plan thật vì sao gộp cụm và add-on trong một cấu hình dễ gãy, và vạch ranh giới giữa Terraform với GitOps (Argo CD).",
      // tiêu đề Gemini đề xuất (chưa dùng): 11.5 — Terraform inside the cluster: Kubernetes and Helm providers, and where to stop|||11.5 — Terraform cho thứ bên trong cụm: provider Kubernetes, Helm và nên dừng ở đâu
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.5 · Terraform and Kubernetes</span>
<h2>Terraform can reach inside the cluster, but not everything inside the cluster should be owned by Terraform</h2>
<p class="lead">In lesson 11.4 you saw GitOps: a "house manager" living in the cluster that pulls the spec from Git. This lesson asks the opposite question: if Terraform already built the infrastructure, should Terraform also install the things that run INSIDE the Kubernetes cluster (a cluster = a group of machines running containers under Kubernetes control)? After it you can read the <code>kubernetes</code> and <code>helm</code> providers, see in a real plan why "build the cluster and install add-ons in one configuration" is fragile, split the work into two layers, and draw the boundary: what Terraform owns, what Git/Argo CD owns.</p>

<h3>Three layers: cluster, add-ons, applications</h3>
<p>First, three things that often get lumped together. Everyday picture: the <strong>cluster</strong> is the building (power, water, lifts); an <strong>add-on</strong> (a helper installed into the cluster: an ingress to accept outside traffic, cert-manager to issue TLS certificates, monitoring…) is the shared building system such as security, lifts and the bin room; the <strong>application</strong> is the apartments where people actually live. They change at very different speeds: the building every few months, shared systems every few weeks, apartments every day.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 3 · Application</span><span class="lz-v">LabFlow web, API, config, number of copies (replicas) — changes EVERY DAY, per commit</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Add-on</span><span class="lz-v">ingress, cert-manager, monitoring, Argo CD — changes every few weeks, installed as Helm charts</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Cluster</span><span class="lz-v">control plane (the cluster's brain), nodes (machines running containers), network, permissions — changes every few months, it is cloud infrastructure</span></div>
</div>
<p>Terraform was born for layer 1 (chapters 2 to 6 of this course: machines, DNS, network). The question of this lesson is how far up to layers 2 and 3 it should reach.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a> and <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — From Compose to Kubernetes</a>: lesson 0.2 draws the cluster architecture in one picture, and Docker 15.4 puts Compose next to Kubernetes. This lesson does not repeat them; it only asks who should create and own those objects. Deployments in depth will be covered in the Kubernetes course (lesson 2.1, being written).</p></div>
<p>For how Argo CD/Flux pull the spec from Git, see lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-4-gitops">11.4 GitOps</a>.</p>

<h3>Two providers: kubernetes and helm</h3>
<p>A <strong>provider</strong> (the "specialist contractor for one vendor") is the piece of software that teaches Terraform how to talk to one system. For a cluster there are two:</p>
<div class="kv-grid">
<div class="kv"><span class="k">provider kubernetes (hashicorp/kubernetes)</span><span class="v">Creates individual Kubernetes objects as Terraform resources: for example <code>kubernetes_namespace_v1</code>, <code>kubernetes_deployment_v1</code>; plus <code>kubernetes_manifest</code> to declare any object (including custom kinds).</span></div>
<div class="kv"><span class="k">provider helm (hashicorp/helm)</span><span class="v">One main resource: <code>helm_release</code> — the equivalent of <code>helm upgrade --install</code>. <strong>Helm</strong> is Kubernetes' "package installer"; a package is a <strong>chart</strong> (a folder of YAML templates plus default values), and one installation of a chart into a cluster is a <strong>release</strong>.</span></div>
</div>
<p>A comparison table so you can read <code>helm_release</code> without learning Helm first (the arguments below are from the 2.x line of the provider; argument names and the connection-block syntax can differ in another major version, so always open the provider page for the exact version you pin):</p>
<table><thead><tr><th>Manual Helm command</th><th>In helm_release</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>helm upgrade --install labflow ./chart</code></td><td><code>name</code>, <code>chart</code></td><td>release name and source chart (a folder path, or a chart name + <code>repository</code>)</td></tr>
<tr><td><code>--version 1.2.3</code></td><td><code>version</code></td><td>chart version — PIN it, never leave it empty</td></tr>
<tr><td><code>--namespace x --create-namespace</code></td><td><code>namespace</code>, <code>create_namespace</code></td><td>the name scope inside the cluster</td></tr>
<tr><td><code>-f values.yaml</code></td><td><code>values = [ ... ]</code></td><td>override values for the chart, as YAML strings</td></tr>
<tr><td><code>--atomic --timeout 5m</code></td><td><code>atomic</code>, <code>timeout</code></td><td>roll back automatically if the install fails; give up after the wait</td></tr>
</tbody></table>

<h3>Step by step: cluster and add-on in ONE configuration</h3>
<p>The authoring machine has no cluster and cannot download providers, so we use <code>terraform_data</code> (a built-in Terraform resource that needs no download) to <strong>play the roles</strong>: one is the "cluster", one is the "add-on installed into the cluster", one is the "application". What we observe is the shape of the dependencies and the plan, exactly as Terraform really computes them — not the behaviour of a real cluster. Create a folder <code>mot-cau-hinh/</code> with <code>main.tf</code>:</p>
<pre><code class="language-hcl">variable "node_count" {
  type    = number
  default = 2
}

variable "k8s_version" {
  type    = string
  default = "1.33"
}

# Plays the CLUSTER (in real life a managed cluster: EKS/AKS/GKE, or kind)
resource "terraform_data" "cluster" {
  input = {
    version    = var.k8s_version
    node_count = var.node_count
  }
  triggers_replace = [var.k8s_version]
}

# Plays the ADD-ON (helm_release) installed INTO the cluster: it reads the cluster id
resource "terraform_data" "addon_ingress" {
  input = {
    cluster_id = terraform_data.cluster.id
    chart      = "ingress"
  }
}

# Plays the APPLICATION placed on the add-on
resource "terraform_data" "app_labflow" {
  input = {
    cluster_id = terraform_data.cluster.id
    ingress    = terraform_data.addon_ingress.id
  }
}</code></pre>
<p>Run <code>terraform init</code>, then <code>terraform apply -auto-approve</code>, then <code>terraform graph</code>. This is real output (Terraform 1.5.7; the IDs are random and differ on every run):</p>
<div class="out">$ terraform apply -auto-approve
terraform_data.cluster: Creating...
terraform_data.cluster: Creation complete after 0s [id=45489a88-f31a-51b9-811b-749e86817660]
terraform_data.addon_ingress: Creating...
terraform_data.addon_ingress: Creation complete after 0s [id=e8b3461f-926a-7c89-5d52-d298450a596e]
terraform_data.app_labflow: Creating...
terraform_data.app_labflow: Creation complete after 0s [id=873e1887-5525-a462-bdb6-c1e442735893]
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
[exit 0]

# terraform graph (only the dependency edges between resources)
"terraform_data.addon_ingress" -&gt; "terraform_data.cluster"
"terraform_data.app_labflow" -&gt; "terraform_data.addon_ingress"
"terraform_data.cluster" -&gt; "var.k8s_version"
"terraform_data.cluster" -&gt; "var.node_count"
</div>
<p>What the graph says: the application waits for the add-on, the add-on waits for the cluster. That is the right order: building first, shared systems next, apartments last (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">lesson 3.3 — dependencies</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Cluster</span><span class="lz-d">terraform_data.cluster — built first</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Add-on</span><span class="lz-d">reads the cluster id, so it waits for the cluster</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Application</span><span class="lz-d">reads the add-on id, so it waits for the add-on</span></div>
</div>
<p>Now change ONE line and look at the plan. Try one: add a node (<code>-var node_count=3</code>), an "in place" change:</p>
<div class="out">$ terraform plan -var node_count=3
terraform_data.cluster: Refreshing state... [id=45489a88-f31a-51b9-811b-749e86817660]
terraform_data.addon_ingress: Refreshing state... [id=e8b3461f-926a-7c89-5d52-d298450a596e]
terraform_data.app_labflow: Refreshing state... [id=873e1887-5525-a462-bdb6-c1e442735893]
  ~ update in-place
  # terraform_data.cluster will be updated in-place
  ~ resource "terraform_data" "cluster" {
        id               = "45489a88-f31a-51b9-811b-749e86817660"
      ~ input            = {
          ~ node_count = 2 -&gt; 3
            # (1 unchanged attribute hidden)
        }
      ~ output           = {
          - node_count = 2
          - version    = "1.33"
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }
Plan: 0 to add, 1 to change, 0 to destroy.
[exit 0]
</div>
<p>Only the cluster changes (<code>~</code>, in-place edit); the add-on and the application do not appear because the cluster's id does not change. Try two: change <code>-var k8s_version=1.34</code>. In this fake cluster the version sits in <code>triggers_replace</code>, so the cluster is REPLACED:</p>
<div class="out">$ terraform plan -var k8s_version=1.34
terraform_data.cluster: Refreshing state... [id=45489a88-f31a-51b9-811b-749e86817660]
terraform_data.addon_ingress: Refreshing state... [id=e8b3461f-926a-7c89-5d52-d298450a596e]
terraform_data.app_labflow: Refreshing state... [id=873e1887-5525-a462-bdb6-c1e442735893]
  ~ update in-place
-/+ destroy and then create replacement
  # terraform_data.addon_ingress will be updated in-place
  ~ resource "terraform_data" "addon_ingress" {
        id     = "e8b3461f-926a-7c89-5d52-d298450a596e"
      ~ input  = {
          ~ cluster_id = "45489a88-f31a-51b9-811b-749e86817660" -&gt; (known after apply)
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - chart      = "ingress"
          - cluster_id = "45489a88-f31a-51b9-811b-749e86817660"
        } -&gt; (known after apply)
    }
  # terraform_data.app_labflow will be updated in-place
  ~ resource "terraform_data" "app_labflow" {
        id     = "873e1887-5525-a462-bdb6-c1e442735893"
      ~ input  = {
          ~ cluster_id = "45489a88-f31a-51b9-811b-749e86817660" -&gt; (known after apply)
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - cluster_id = "45489a88-f31a-51b9-811b-749e86817660"
          - ingress    = "e8b3461f-926a-7c89-5d52-d298450a596e"
        } -&gt; (known after apply)
    }
  # terraform_data.cluster must be replaced
-/+ resource "terraform_data" "cluster" {
      ~ id               = "45489a88-f31a-51b9-811b-749e86817660" -&gt; (known after apply)
      ~ input            = {
          ~ version    = "1.33" -&gt; "1.34"
            # (1 unchanged attribute hidden)
        }
      ~ output           = {
          - node_count = 2
          - version    = "1.33"
        } -&gt; (known after apply)
      ~ triggers_replace = [
          - "1.33",
          + "1.34",
        ]
    }
Plan: 1 to add, 2 to change, 1 to destroy.
[exit 0]
</div>
<p>Look closely: <code>-/+</code> means destroy then create again, and the new id is <code>(known after apply)</code>. <strong>Do not misread this:</strong> a real cluster (EKS/GKE/AKS) upgrades its Kubernetes version IN PLACE, without destroying and recreating; this example puts the version into <code>triggers_replace</code> only so you can OBSERVE the effect of a replacement. A real cluster is replaced when you change a ForceNew attribute such as the cluster name, the VPC… The chain reaction: everything that reads that id, the add-on and the application, is also marked "unknown". With a real <code>helm_release</code>, a replaced cluster means the release that lived in the old cluster is gone, while Terraform holds a "land title" for a house that has collapsed. One line changed and the plan swells across all three layers: that is the <strong>blast radius</strong> (the extent of damage when one change goes wrong) of merging layers.</p>

<h3>Dependency risk: the provider needs the cluster's address BEFORE the cluster exists</h3>
<p>There is a subtler problem than the graph above. The <code>kubernetes</code> and <code>helm</code> providers must know the cluster address and credentials to work. If you take them from the resource that creates the cluster in the SAME configuration, those values exist only after the cluster is created: as the plan above shows, a value produced at apply time is shown as <code>(known after apply)</code>. Terraform reconfigures the provider at the apply step, AFTER the cluster has been created, so the very first build often works, by luck. The real breakage comes whenever the provider needs an endpoint and the cluster is not there: <strong>plan, refresh, destroy, or when the cluster is replaced or already deleted</strong>; <code>kubernetes_manifest</code> is even stricter because it must call the cluster API during plan. The Helm provider documentation also advises against creating a cluster and using the provider in the same apply. Picture it: you need the building to have a door, yet the contractor who goes inside is hired for a building that may not be standing any more. Below is the dangerous pattern (an example on AWS EKS; the syntax is right, but do not copy it):</p>
<pre><code class="language-hcl"># DANGEROUS PATTERN: cluster and add-on in the SAME configuration, the provider reads attributes of the cluster.
# (example on EKS; the aws_eks_cluster resource is left out for brevity)
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~&gt; 5.0"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~&gt; 2.17"
    }
  }
}

variable "ingress_chart_version" {
  type        = string
  description = "Chart version, taken from the chart page and PINNED"
}

provider "helm" {
  kubernetes {
    host                   = aws_eks_cluster.main.endpoint
    cluster_ca_certificate = base64decode(aws_eks_cluster.main.certificate_authority[0].data)

    exec {
      api_version = "client.authentication.k8s.io/v1beta1"
      command     = "aws"
      args        = ["eks", "get-token", "--cluster-name", aws_eks_cluster.main.name]
    }
  }
}

resource "helm_release" "ingress" {
  name       = "ingress"
  repository = "https://kubernetes.github.io/ingress-nginx"
  chart      = "ingress-nginx"
  version    = var.ingress_chart_version
  namespace  = "ingress"

  create_namespace = true
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine cannot download the aws/helm providers and has no cluster) — on your machine you should see:</strong> plan/refresh fails with a connection error, or points at the wrong default address (such as localhost), depending on the provider version; compare with the page of the provider version you pin. A <code>helm_release</code> does not appear in the plan just because the provider holds an unknown value; it appears only when its own attributes change. Done when: you can explain why <code>provider "helm"</code> here depends on <code>aws_eks_cluster.main</code> and say what happens when you <code>plan</code> while the cluster is being replaced or has already been deleted.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a provider that reads attributes of a cluster created in the same configuration.</strong> It works on the first build on your machine, then breaks on plan/refresh/destroy or when the cluster is replaced, or breaks when someone else runs it in CI while the cluster does not exist. How to avoid it: split into two configurations (two states) — the "cluster" configuration exports the address, the "add-on" configuration reads that result.</p></div>
<div class="callout"><p><strong>About the chart in this example.</strong> <code>ingress-nginx</code> is here because you will meet it in existing Terraform code. The Kubernetes project stopped maintaining it in March 2026 (no more releases or security fixes), so on a new cluster choose a Gateway API implementation or another maintained controller. The two-state problem is the same with any chart.</p></div>

<h3>The cure: two layers, two states, a fixed order</h3>
<p>The common approach: layer 1 (<code>cum/</code>) builds the cluster and <code>output</code>s its address; layer 2 (<code>addons/</code>) obtains the cluster information and only then installs add-ons. There are three ways to get it: read layer 1's output (<code>terraform_remote_state</code>, the demo below); <strong>for a cloud cluster, look the cluster up by name with a cloud data source</strong> (for example <code>data "aws_eks_cluster"</code>); or read a kubeconfig (a kind cluster, or a kubeconfig supplied by the pipeline). Each layer has its own state (recall <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">lesson 5.3 — separating environments</a>), so a failing add-on never touches the cluster. A real demo with <code>terraform_remote_state</code> (reads another state's outputs, built in, nothing to download):</p>
<pre><code class="language-hcl">resource "terraform_data" "cluster" {
  input = {
    endpoint = "https://cum-labflow.example.internal:6443"
    context  = "labflow"
  }
}

output "endpoint" {
  value = terraform_data.cluster.output.endpoint
}

output "context" {
  value = terraform_data.cluster.output.context
}</code></pre>
<pre><code class="language-hcl">data "terraform_remote_state" "cum" {
  backend = "local"
  config = {
    path = "../cum/terraform.tfstate"
  }
}

# Plays helm_release: the input is KNOWN at plan time because the cluster came from an earlier apply
resource "terraform_data" "addon_ingress" {
  input = {
    endpoint = data.terraform_remote_state.cum.outputs.endpoint
    context  = data.terraform_remote_state.cum.outputs.context
    chart    = "ingress"
  }
}</code></pre>
<p>Run <code>plan</code> in <code>addons/</code> BEFORE the cluster exists, then apply <code>cum/</code>, then plan <code>addons/</code> again:</p>
<div class="out">$ terraform plan
data.terraform_remote_state.cum: Reading...
Planning failed. Terraform encountered an error while generating this plan.
Error: Unable to find remote state
  with data.terraform_remote_state.cum,
  on main.tf line 1, in data "terraform_remote_state" "cum":
   1: data "terraform_remote_state" "cum" {
No stored state was found for the given workspace in the given backend.
[exit 1]

$ terraform apply -auto-approve
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
Outputs:
context = "labflow"
endpoint = "https://cum-labflow.example.internal:6443"
[exit 0]

$ terraform plan
data.terraform_remote_state.cum: Reading...
data.terraform_remote_state.cum: Read complete after 0s
  + create
  # terraform_data.addon_ingress will be created
  + resource "terraform_data" "addon_ingress" {
      + id     = (known after apply)
      + input  = {
          + chart    = "ingress"
          + context  = "labflow"
          + endpoint = "https://cum-labflow.example.internal:6443"
        }
      + output = (known after apply)
    }
Plan: 1 to add, 0 to change, 0 to destroy.
[exit 0]
</div>
<p>Three things you can see: (1) the first time there is a <strong>clear error</strong> "Unable to find remote state" instead of a provider silently connecting to the wrong place; (2) once the cluster exists, the add-on's input is a CONCRETE value at plan time; (3) the order is now decided by you (or the pipeline), not by a hidden graph. The price: you must remember to run in the right order (CI in 11.1 handles that), and destroy in REVERSE (add-ons first, cluster last).</p>
<p><strong>Why reverse destroy matters more than you think.</strong> The reason is not only "the add-on state still records releases on a cluster that no longer exists". A Service of type LoadBalancer or a PVC (a disk request) created by an add-on produces a load balancer or disk on the cloud side that Terraform does NOT know about. Destroy the cluster first and they become orphans: still billed, and <code>destroy</code> of the network/VPC gets stuck because something is still attached. The way to do it: <code>destroy</code> in <code>addons/</code> first, WAIT until the cloud resources created by the add-ons are cleaned up, then <code>destroy</code> the cluster and the VPC; afterwards check in the cloud console or CLI that no orphaned load balancer or disk remains.</p>
<p><strong>Security of <code>terraform_remote_state</code></strong> (see also <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">lesson 4.3</a>): layer 2 must be able to read the WHOLE state file of layer 1, not just the outputs. The sensitive values of every resource live in there too, so whoever can read the cluster state sees everything in it. That is why, for a cloud cluster, prefer letting layer 2 get its information from a data source by cluster name (or a kubeconfig), so you do not have to open read access to the state.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Layer 1</span><span class="lz-t">cum/ apply</span><span class="lz-d">builds the cluster, exports the endpoint, writes the cluster state</span></div>
<div class="lz-step"><span class="lz-k">Bridge</span><span class="lz-t">output / kubeconfig</span><span class="lz-d">only values that already exist pass through</span></div>
<div class="lz-step"><span class="lz-k">Layer 2</span><span class="lz-t">addons/ plan + apply</span><span class="lz-d">the kubernetes/helm providers connect immediately</span></div>
<div class="lz-step"><span class="lz-k">Destroy</span><span class="lz-t">the reverse</span><span class="lz-d">addons/ first, cum/ last</span></div>
</div>
<p>For a cloud cluster, the bridge between the two layers looks like this (EKS; the <code>exec</code> pattern matches the dangerous one above, but the address and certificate come from a <code>data</code> lookup by cluster NAME, so the cluster must exist before you plan layer 2):</p>
<pre><code class="language-hcl"># Layer 2 on a real cloud cluster (EKS): look the cluster up BY NAME with a data source, no need to read layer 1 state.
variable "cluster_name" {
  type = string
}

data "aws_eks_cluster" "this" {
  name = var.cluster_name
}

provider "helm" {
  kubernetes {
    host                   = data.aws_eks_cluster.this.endpoint
    cluster_ca_certificate = base64decode(data.aws_eks_cluster.this.certificate_authority[0].data)

    exec {
      api_version = "client.authentication.k8s.io/v1beta1"
      command     = "aws"
      args        = ["eks", "get-token", "--cluster-name", var.cluster_name]
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the aws/helm providers cannot be downloaded, no cloud account) — on your machine you should see:</strong> if no cluster exists under <code>cluster_name</code>, <code>plan</code> reports a clear "cluster not found" error right at the data source, rather than silently connecting to the wrong place. Compare with the aws provider page for the exact arguments of the version you pin.</p></div>
<p>Layer 2 looks like this when the cluster is a kind cluster on your machine (kind is covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Kubernetes 0.1</a>; it names the kubeconfig context <code>kind-</code> + the cluster name):</p>
<pre><code class="language-hcl"># Layer 2 (directory addons/): the cluster already exists, the provider only reads a kubeconfig.
terraform {
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~&gt; 2.31"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~&gt; 2.17"
    }
  }
}

variable "kube_context" {
  type    = string
  default = "kind-labflow"
}

provider "kubernetes" {
  config_path    = "~/.kube/config"
  config_context = var.kube_context
}

provider "helm" {
  kubernetes {
    config_path    = "~/.kube/config"
    config_context = var.kube_context
  }
}

resource "kubernetes_namespace_v1" "labflow" {
  metadata {
    name = "labflow"
  }
}

resource "helm_release" "labflow_web" {
  name      = "labflow"
  chart     = "&#36;{path.module}/../chart/labflow-web"
  namespace = kubernetes_namespace_v1.labflow.metadata[0].name

  atomic  = true
  timeout = 300

  values = [yamlencode({
    replicaCount = 1
    image = {
      repository = "ghcr.io/labflow/web"
      tag        = "1.4.2"
    }
  })]
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and cannot download the kubernetes/helm providers) — on your machine you should see:</strong> after <code>kind create cluster --name labflow</code>, run <code>terraform init</code> in <code>addons/</code> (downloads the providers); <code>terraform plan</code> reports 2 resources to create (the namespace and the helm_release); after <code>apply</code>, <code>kubectl get deploy -n labflow</code> shows <code>labflow-web</code>. Done when: the second <code>terraform plan</code> says "No changes". The local chart lives in <code>chart/labflow-web</code>: create <code>Chart.yaml</code> with the three lines <code>apiVersion: v2</code>, <code>name: labflow-web</code>, <code>version: 0.1.0</code>, plus <code>templates/deployment.yaml</code> printed further below. <strong>Change the image before applying:</strong> <code>ghcr.io/labflow/web</code> is only an illustrative name; left as is, the Pod is stuck in <code>ImagePullBackOff</code> and <code>atomic</code> rolls back after 5 minutes. Use an image you can pull, for example <code>repository = "nginx"</code>, <code>tag = "1.27"</code>. When done, run <code>terraform destroy</code>, then <code>kind delete cluster --name labflow</code>.</p></div>

<h3>A Helm release from Terraform: values, versions, and what the plan does not show you</h3>
<p>In Helm, chart values are usually a YAML file. In Terraform you write them as an HCL structure and <code>yamlencode</code> it (turns a structure into a YAML string) to feed <code>values</code>. The gain: variables, conditions and <code>for_each</code> work as everywhere else (lessons 3.1, 3.2). The example <code>gia-tri/main.tf</code> generates values per environment; the real output for the <code>prod</code> environment:</p>
<pre><code class="language-hcl">variable "env" {
  type    = string
  default = "dev"
}

locals {
  values = {
    replicaCount = var.env == "prod" ? 3 : 1
    image = {
      repository = "ghcr.io/labflow/web"
      tag        = "1.4.2"
    }
    env = {
      LABFLOW_ENV = var.env
    }
  }
}

output "values_yaml" {
  value = yamlencode(local.values)
}</code></pre>
<pre><code class="language-yaml">"env":
  "LABFLOW_ENV": "prod"
"image":
  "repository": "ghcr.io/labflow/web"
  "tag": "1.4.2"
"replicaCount": 3</code></pre>
<p>The YAML above is exactly the string <code>helm_release</code> will hand to Helm. We check it for real with Helm 3.19.0: <code>helm lint</code> the chart, then <code>helm template</code> (renders the manifests to the screen, does NOT touch a cluster) with the dev and prod values, then read the result in code:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-web
  labels:
    app.kubernetes.io/name: labflow-web
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app.kubernetes.io/name: labflow-web
      app.kubernetes.io/instance: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app.kubernetes.io/name: labflow-web
        app.kubernetes.io/instance: {{ .Release.Name }}
    spec:
      containers:
        - name: web
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          ports:
            - containerPort: 3000
          env:
            {{- range $k, $v := .Values.env }}
            - name: {{ $k }}
              value: {{ $v | quote }}
            {{- end }}</code></pre>
<div class="out">$ helm lint lab/chart/labflow-web
==&gt; Linting lab/chart/labflow-web
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed

$ helm template labflow lab/chart/labflow-web -f values.dev.yaml   [exit 0]
  Service/labflow-web
  Deployment/labflow-web  replicas=1  image=ghcr.io/labflow/web:1.4.2  env=[{"name":"LABFLOW_ENV","value":"dev"}]

$ helm template labflow lab/chart/labflow-web -f values.prod.yaml   [exit 0]
  Service/labflow-web
  Deployment/labflow-web  replicas=3  image=ghcr.io/labflow/web:1.4.2  env=[{"name":"LABFLOW_ENV","value":"prod"}]

$ diff &lt;(dev) &lt;(prod)  — các dòng khác nhau
  dev : replicas: 1
  prod: replicas: 3
  dev : value: "dev"
  prod: value: "prod"</div>
<p><code>helm template</code> is Helm's "cost estimate": you see every object that will be created before installing. This matters because <strong>the plan of <code>helm_release</code> mostly compares the arguments you declared (values, version, chart…) rather than listing each Deployment/Service inside the chart</strong> — so the reviewer sees only "values changed" and not the consequence. Attach the <code>helm template</code> result to the PR for big changes. A few more small rules:</p>
<ul>
<li><strong>Pin the chart version</strong> (<code>version</code>), because a chart pulled from an outside repo is a supply chain: same configuration, but if the chart drifts a version the cluster changes while your code does not.</li>
<li><strong>Secrets in values</strong> sit in clear text in Terraform's state (<code>sensitive</code> only hides the CLI, lesson 4.3). Pass only the NAME of an existing Secret, never the value.</li>
<li><strong>Two places remember</strong>: Helm stores release information in the cluster itself; Terraform stores a copy in its state. Do not run <code>helm upgrade</code> by hand on a release Terraform holds, to avoid causing drift yourself (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>).</li>
<li><strong>CRDs</strong> (Custom Resource Definitions: declare a new kind of object for the cluster) are a separate problem: the cert-manager chart creates the kind <code>ClusterIssuer</code>; if you declare a <code>ClusterIssuer</code> with <code>kubernetes_manifest</code> in the same apply, <code>kubernetes_manifest</code> has to ask the cluster about that kind's schema at plan time, and by then the chart is not installed. The cure: two phases (chart in layer 2a, objects using the CRD in layer 2b) or let Argo CD own the latter.</li>
</ul>
<pre><code class="language-hcl"># Phase 1: install the cert-manager chart (creates the CRD). Phase 2 (apply AFTER): an object that uses that CRD.
resource "kubernetes_manifest" "issuer" {
  manifest = {
    apiVersion = "cert-manager.io/v1"
    kind       = "ClusterIssuer"
    metadata = {
      name = "self-signed"
    }
    spec = {
      selfSigned = {}
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no kubernetes provider) — on your machine you should see:</strong> if you apply the cert-manager chart and the snippet above in a single run on an empty cluster, the plan fails because the cluster does not know the kind <code>ClusterIssuer</code>; split into two runs and it passes. Read the exact wording on the <code>kubernetes_manifest</code> resource page in the documentation section.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — secrets entering the cluster through Terraform.</strong> A <code>kubernetes_secret</code> or <code>values</code> that contains a password means the password sits in state. How to avoid it: move Secrets with a dedicated mechanism (Sealed Secrets, SOPS — <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-5-sops-age">lesson 8.5</a> and lesson 11.4), and lock down read access to state (remember that read access to state means access to EVERYTHING in it, not only outputs).</p></div>

<h3>The boundary: what Terraform owns, what GitOps owns</h3>
<p>Now the main question of the lesson: <strong>where should you stop?</strong> The easy mistake that hurts most is letting TWO reconcilers own the same field. Example: Terraform declares <code>replicas = 2</code> for a Deployment while Argo CD with self-heal (selfHeal) pulls <code>replicas = 3</code> from Git. Each side is "right" by its own ledger, and they overwrite each other forever. A small simulation (rules per the Terraform plan page and the Argo CD auto_sync page; it ignores scan delay, server-side apply and field ownership):</p>
<div class="out">SIMULATION (not real Terraform/Argo CD) — rules per the Terraform plan page and the Argo CD auto_sync (selfHeal) page

== A. both declare replicas (HCL=2, Git=3)
  round 1: terraform apply sees it already matches (2) -&gt; does nothing
  round 2: argo selfHeal  sees a difference 2 != 3 -&gt; overwrites with 3
  round 3: terraform apply sees a difference 3 != 2 -&gt; overwrites with 2
  round 4: argo selfHeal  sees a difference 2 != 3 -&gt; overwrites with 3
  round 5: terraform apply sees a difference 3 != 2 -&gt; overwrites with 2
  round 6: argo selfHeal  sees a difference 2 != 3 -&gt; overwrites with 3
  overwrites: 5; final replicas = 3

== B. Git owns replicas; Terraform ignores that field (ignore_changes)
  round 1: terraform apply -&gt; does not touch this field (replicas=2)
  round 2: argo selfHeal  sees a difference 2 != 3 -&gt; overwrites with 3
  round 3: terraform apply -&gt; does not touch this field (replicas=3)
  round 4: argo selfHeal  sees it already matches (3) -&gt; does nothing
  round 5: terraform apply -&gt; does not touch this field (replicas=3)
  round 6: argo selfHeal  sees it already matches (3) -&gt; does nothing
  overwrites: 1; final replicas = 3

== C. both declare it and the values MATCH (HCL=3, Git=3)
  round 1: terraform apply sees a difference 2 != 3 -&gt; overwrites with 3
  round 2: argo selfHeal  sees it already matches (3) -&gt; does nothing
  round 3: terraform apply sees it already matches (3) -&gt; does nothing
  round 4: argo selfHeal  sees it already matches (3) -&gt; does nothing
  round 5: terraform apply sees it already matches (3) -&gt; does nothing
  round 6: argo selfHeal  sees it already matches (3) -&gt; does nothing
  overwrites: 1; final replicas = 3</div>
<p>The three scenarios: <strong>A</strong> is the tug of war (the two sides declare different values, five overwrites in six rounds, and the final result depends on who ran last); <strong>B</strong> is the cure: <strong>each field has exactly one owner</strong>, Terraform ignores it so only the first overwrite remains; <strong>C</strong> is when both declare the same value, which is only stable while the values always match, and the moment someone edits one side you are back in A. In Terraform, cure B is <code>lifecycle { ignore_changes = [...] }</code>. See it for real on Terraform 1.5.7: change <code>replicas</code> to 5 for both, and the resource Terraform owns reports a difference, while the resource "owned by someone else" does not:</p>
<pre><code class="language-hcl">variable "replicas" {
  type    = number
  default = 2
}

# Terraform OWNS this field: anyone editing it outside Terraform makes plan report a difference
resource "terraform_data" "terraform_giu" {
  input = var.replicas
}

# Another party (Argo CD / HPA) owns this field: Terraform sets the first value, then ignores it
resource "terraform_data" "ben_khac_giu" {
  input = var.replicas

  lifecycle {
    ignore_changes = [input]
  }
}</code></pre>
<div class="out">$ terraform plan -var replicas=5
terraform_data.terraform_giu: Refreshing state... [id=8081c3ab-1c0e-6a94-e7e2-f46c10ad0c61]
terraform_data.ben_khac_giu: Refreshing state... [id=9588c75c-f3ec-1409-5454-260e61a3d04a]
  ~ update in-place
  # terraform_data.terraform_giu will be updated in-place
  ~ resource "terraform_data" "terraform_giu" {
        id     = "8081c3ab-1c0e-6a94-e7e2-f46c10ad0c61"
      ~ input  = 2 -&gt; 5
      ~ output = 2 -&gt; (known after apply)
    }
Plan: 0 to add, 1 to change, 0 to destroy.
[exit 0]
</div>
<p><strong>But use the right tool.</strong> Above, Terraform can "ignore" the field only because the fake example is a single field. Real resources split into two cases. (1) <code>helm_release</code>: you CANNOT ignore a single key inside the chart such as <code>replicaCount</code>; <code>ignore_changes = [values]</code> ignores the WHOLE values block. So for a <code>helm_release</code>, either let Argo CD own that entire release, or move the part Argo CD owns out of Terraform's <code>values</code>. (2) <code>kubernetes_deployment_v1</code>: you can ignore exactly <code>spec[0].replicas</code>, for example when an HPA (the replica autoscaler) or Argo CD owns that field.</p>
<pre><code class="language-hcl"># helm_release: you CANNOT ignore a single key inside the chart values (such as replicaCount).
# ignore_changes = [values] ignores the WHOLE values block, so this release is handed over entirely to Argo CD.
resource "helm_release" "labflow_web" {
  name  = "labflow"
  chart = "&#36;{path.module}/../chart/labflow-web"

  values = [yamlencode({ replicaCount = 2 })]

  lifecycle {
    ignore_changes = [values]
  }
}

# kubernetes_deployment_v1: ignore EXACTLY one field (for example replicas, owned by an HPA or Argo CD).
resource "kubernetes_deployment_v1" "web" {
  metadata {
    name = "labflow-web"
  }

  spec {
    replicas = 2

    selector {
      match_labels = { app = "labflow-web" }
    }

    template {
      metadata {
        labels = { app = "labflow-web" }
      }

      spec {
        container {
          name  = "web"
          image = "ghcr.io/labflow/web:1.4.2"
        }
      }
    }
  }

  lifecycle {
    ignore_changes = [spec[0].replicas]
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the kubernetes/helm providers cannot be downloaded, no cluster) — on your machine you should see:</strong> after someone (or an HPA) changes the Deployment's <code>replicas</code> outside Terraform, <code>terraform plan</code> says "No changes" thanks to <code>ignore_changes</code>; remove the <code>lifecycle</code> lines and the plan reports a difference. Compare with the provider page for the exact syntax of the version you pin.</p></div>
<p>This is the same as a real incident on cuongthai.com: on 03/07/2026 two deploy flows started automatically on a push to <code>main</code> and raced, the feed returned 500; on 06/07/2026 they raced again when recreating a container. Your fix back then, "only ONE script does this job, in a fixed order", is exactly the principle here: one job, one owner.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The cluster and the network around it → Terraform</div><div class="lz-nsub">rarely changes, needs cloud permissions, plan reviewed by a person (lesson 11.1)</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What the cluster needs to start, and installing Argo CD → Terraform, then STOP</div><div class="lz-nsub">one helm_release for Argo CD (or Flux) is Terraform's last piece</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Frequently changing add-ons and applications → Git + Argo CD/Flux</div><div class="lz-nsub">changes daily, needs fast rollback with git revert (lesson 11.4)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Secrets → a dedicated mechanism, not Terraform values</div><div class="lz-nsub">Sealed Secrets/SOPS; Terraform only creates keys or read permissions</div></div></div>
</div>
<p>This is a common line, not a hard law. A small team may draw it differently: if you have one small cluster and no Argo CD, letting Terraform install a few add-ons with <code>helm_release</code> is reasonable, as long as each field has exactly one owner. Conversely, if you already have GitOps for applications, do not move the application's Deployment into Terraform "for consistency".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — one object, two owners.</strong> Declaring a Deployment in both Terraform and Git. How to avoid it: write in the repo README which object/field belongs to which tool; for fields owned by an HPA or Argo CD, Terraform uses <code>ignore_changes</code> (<code>spec[0].replicas</code> on <code>kubernetes_deployment_v1</code>; on <code>helm_release</code> you can only ignore the whole <code>values</code>), or does not declare them at all.</p></div>

<h3>For cuongthai.com: how it works now, and when it would pay off</h3>
<p>cuongthai.com has no cluster: one VPS, Docker Compose, one deploy script (<code>deploy-nha.sh</code>), secrets in <code>/opt/…/.env</code>. So this lesson is NOT something you need right now: with no layer 2 there is no need for <code>helm_release</code>. The three layers at the top have Compose counterparts: the VPS is the cluster, nginx and Cloudflare are the "add-ons", the Next.js/Express containers are the application; Ansible (this course, chapters 7 and 8) builds the first two layers and Compose keeps the last. For choosing a platform see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3</a>. Only when LabFlow needs many copies on many machines, self-healing and rolling updates that one VPS cannot give would you consider a cluster; and then the order is: learn Kubernetes first, then apply this lesson.</p>

<h3>Attacker's view: whoever can change Terraform has a hand in the cluster</h3>
<ul>
<li><strong>The provider holds cluster power.</strong> For <code>helm_release</code> to install an add-on, the pipeline usually holds a high-privilege kubeconfig (cluster-admin). Whoever can merge a PR into the Terraform repo, or read the state/CI logs, has a path into the cluster. Recall 11.2: prefer short-lived credentials and narrow permissions.</li>
<li><strong>State holds sensitive things.</strong> Values, kubeconfig and tokens sit in state if you put them in. See 4.3.</li>
<li><strong>An outside chart is a supply chain.</strong> Same spirit as the tj-actions/changed-files case (<a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3">GHSA-mrrh-fwg8-r2c3</a>, 03/2025): whatever you pull and run must be pinned by version/hash, and you read the changes when you upgrade.</li>
</ul>

<h3>How it works at a company</h3>
<ul>
<li>The cluster is built with Terraform in its own repo/state, every change goes through a PR with a plan attached and a reviewer; add-ons are usually owned by the platform team, applications by the project team through GitOps.</li>
<li>Apply from CI with approval (11.1), not from a laptop; credentials into the cluster are short-lived.</li>
<li>On an outsourcing project you usually inherit a Terraform + Helm repo someone else wrote: the first job is to read the boundary README, run <code>terraform plan</code> to see whether anything drifted, then look for objects that have two owners.</li>
<li><strong>An intern DevOps' first week</strong> is rarely about building a cluster; it is usually: read the repo, run <code>plan</code> without changing anything, change one value in <code>values</code> through a small PR with <code>helm template</code> attached, and ask "does this belong to Terraform or Argo CD?".</li>
<li>There is a runbook for broken state/stuck lock situations, and periodic drift checks (lesson 6.2).</li>
</ul>

<h3>The interviewer will ask</h3>
<ol>
<li><strong>(Intern/fresher) How do Terraform and Helm differ?</strong> Model answer: Terraform creates and manages infrastructure (cluster, network, DNS) through providers and keeps state; Helm installs and upgrades application "packages" into a Kubernetes cluster. Terraform can CALL Helm through <code>helm_release</code>. Follow-up: "So with <code>helm_release</code>, where is the release remembered?" — both in the cluster (Helm) and in state (Terraform). Common mistake: saying they replace each other.</li>
<li><strong>(Intern/fresher) Why not build the cluster and install add-ons in one configuration?</strong> Model answer: the provider needs the cluster endpoint at plan/refresh/destroy, when the cluster may not exist yet or is being replaced; replacing the cluster drags the add-ons along; an add-on error can break the cluster apply. Split the states. Follow-up: "At which moments does the provider need the endpoint?" — plan, refresh, destroy (the very first apply sometimes still works, which is why the bug slips through). Mistake: "because the code is long".</li>
<li><strong>(1–2 years) What if Terraform and Argo CD both manage one Deployment?</strong> Model answer: they overwrite each other; one owner per field, Terraform uses <code>ignore_changes</code> or does not declare it. Follow-up: "Who should own replicas when there is an HPA?" — the HPA (autoscaler), so Terraform ignores it. Mistake: "pick whichever runs last".</li>
<li><strong>(3+ years) How would you design the process so the cluster can be rebuilt and applications ship safely?</strong> Model answer: Terraform for the cluster and installing Argo CD, GitOps for applications, secrets through Sealed Secrets/External Secrets, drift checks on both sides, charts pinned. Follow-up: "When the cluster is completely lost, in what order do you rebuild?" Mistake: forgetting to restore data and secrets.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a folder <code>mot-cau-hinh/</code> with the <code>main.tf</code> above, run <code>terraform init</code> and <code>terraform apply -auto-approve</code>.</li>
<li>Run <code>terraform plan -var node_count=3</code> and then <code>terraform plan -var k8s_version=1.34</code>; compare the two plans and note which resources change in each.</li>
<li>Create <code>cum/</code> and <code>addons/</code> as in the two-layer section; run <code>plan</code> in <code>addons/</code> before applying <code>cum/</code> and read the error; then <code>apply</code> <code>cum/</code> and <code>plan</code> <code>addons/</code> again, and compare: the add-on's input is now a concrete value.</li>
<li>Create <code>ranh-gioi/</code>; run <code>terraform init &amp;&amp; terraform apply -auto-approve</code> (with the default <code>replicas</code> of 2) and ONLY THEN run <code>terraform plan -var replicas=5</code> and point out which resource is ignored. (Planning straight away, before any apply, gives "2 to add" and nothing to compare.)</li>
<li>Write three lines: for cuongthai.com today, which layer belongs to Compose, and is <code>helm_release</code> needed?</li>
</ol><p><strong>Done when:</strong> you see exactly one resource change (<code>~</code>) in the node_count plan, see <code>-/+</code> with "(known after apply)" in the version plan, and see the error "Unable to find remote state" when planning <code>addons/</code> first, then after applying <code>cum/</code> the add-on input is concrete; in <code>ranh-gioi/</code> the plan says "1 to change" (only <code>terraform_giu</code>).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">cluster</span><span class="v">a group of machines running containers under Kubernetes control</span></div>
<div class="kv"><span class="k">add-on</span><span class="v">a shared system installed into the cluster: ingress, cert-manager, monitoring</span></div>
<div class="kv"><span class="k">Helm chart / release</span><span class="v">a package of YAML templates / one installation of that package into the cluster</span></div>
<div class="kv"><span class="k">helm_release</span><span class="v">the Terraform resource equivalent to <code>helm upgrade --install</code></span></div>
<div class="kv"><span class="k">blast radius</span><span class="v">the extent of damage when one change goes wrong</span></div>
<div class="kv"><span class="k">CRD</span><span class="v">Custom Resource Definition; the cluster must have it before that kind can be used</span></div>
<div class="kv"><span class="k">ignore_changes</span><span class="v">tells Terraform not to compare a field because someone else owns it</span></div>
<div class="kv"><span class="k">selfHeal</span><span class="v">an Argo CD option that returns the cluster to Git when it is edited by hand</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Cluster, add-ons and applications change at different speeds; merging them inflates the blast radius of one change.</li>
<li>The kubernetes/helm providers need an existing cluster address; do not take it from the cluster resource in the same configuration — split two states.</li>
<li><code>helm_release</code> is <code>helm upgrade --install</code> in HCL: pin <code>version</code>, attach <code>helm template</code> to the PR.</li>
<li>One owner per field: Terraform owns the cluster, with Argo CD as its last piece; Git owns frequently changing add-ons and applications.</li>
<li>Secrets and high-privilege kubeconfigs are what attackers aim at; keep them out of values and state.</li>
<li>For one VPS + Compose like cuongthai.com this lesson is not needed yet; learn Kubernetes first.</li>
</ul>
<p>📌 Further reading:</p>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/helm/latest/docs" target="_blank" rel="noopener"><span class="lc-ico">⎈</span><span class="lc-body"><span class="lc-title">Helm provider on the Terraform Registry</span><span class="lc-sub">helm_release arguments and the connection-block syntax for the exact version you pin.</span></span></a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/kubernetes/latest/docs" target="_blank" rel="noopener"><span class="lc-ico">☸️</span><span class="lc-body"><span class="lc-title">Kubernetes provider on the Terraform Registry</span><span class="lc-sub">kubernetes_* resources, kubernetes_manifest and how to configure the connection.</span></span></a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener"><span class="lc-ico">🐙</span><span class="lc-body"><span class="lc-title">Argo CD documentation</span><span class="lc-sub">Auto-sync, selfHeal and how Argo CD owns the application layer.</span></span></a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Terraform Language</span><span class="lc-sub">Providers, lifecycle (ignore_changes), data sources.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.5 · Terraform và Kubernetes</span>
<h2>Terraform vào được bên trong cụm, nhưng không phải thứ gì bên trong cụm cũng nên để Terraform giữ</h2>
<p class="lead">Ở bài 11.4 bạn thấy GitOps: một "quản gia" sống trong cụm, kéo bản khai từ Git về. Bài này hỏi câu ngược lại: nếu Terraform đã dựng cả hạ tầng, có nên để chính Terraform cài luôn các thứ chạy BÊN TRONG cụm Kubernetes (cụm = nhóm máy chạy container dưới sự điều khiển của Kubernetes) không? Học xong bạn đọc được provider <code>kubernetes</code> và <code>helm</code>, thấy bằng plan thật vì sao "dựng cụm + cài add-on trong cùng một cấu hình" dễ gãy, biết cách tách hai tầng, và vạch được ranh giới: Terraform giữ gì, Git/Argo CD giữ gì.</p>

<h3>Ba tầng: cụm, add-on, ứng dụng</h3>
<p>Trước hết cho rõ ba thứ hay bị gộp làm một. Liên tưởng đời thường: <strong>cụm</strong> là toà nhà (có điện nước, thang máy); <strong>add-on</strong> (phần bổ trợ cài vào cụm: cổng vào ingress để nhận lưu lượng từ ngoài, cert-manager để cấp chứng chỉ TLS, bộ giám sát…) là hệ thống chung của toà nhà như bảo vệ, thang máy, phòng rác; <strong>ứng dụng</strong> là các căn hộ, nơi từng nhà ở thật sự. Ba thứ đổi với nhịp rất khác nhau: toà nhà vài tháng mới đụng một lần, hệ thống chung vài tuần, căn hộ thì mỗi ngày.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 3 · Ứng dụng</span><span class="lz-v">LabFlow web, API, cấu hình, số bản sao (replicas) — đổi MỖI NGÀY, theo từng commit</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Add-on</span><span class="lz-v">ingress, cert-manager, giám sát, Argo CD — đổi vài tuần một lần, cài bằng Helm chart</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Cụm</span><span class="lz-v">control plane (bộ não cụm), node (máy chạy container), mạng, quyền — đổi vài tháng một lần, là hạ tầng đám mây</span></div>
</div>
<p>Terraform sinh ra để làm tầng 1 (chương 2 đến 6 của khoá: máy, DNS, mạng). Câu hỏi của bài này là nó nên với tay lên tầng 2 và 3 tới đâu.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a> và <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — Từ Compose tới Kubernetes</a>: bài 0.2 vẽ kiến trúc cụm trong một hình, bài 15.4 của Docker đặt Compose cạnh Kubernetes. Bài này không dạy lại; nó chỉ hỏi ai nên tạo và giữ các đối tượng đó. Phần sâu về Deployment sẽ học kỹ ở khoá Kubernetes (bài 2.1, đang soạn).</p></div>
<p>Cách Argo CD/Flux kéo bản khai từ Git: xem bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-4-gitops">11.4 GitOps</a>.</p>

<h3>Hai provider: kubernetes và helm</h3>
<p><strong>Provider</strong> (nhà cung cấp, "thợ chuyên từng hãng") là phần mềm cho Terraform biết cách nói chuyện với một hệ thống. Với cụm có hai thợ:</p>
<div class="kv-grid">
<div class="kv"><span class="k">provider kubernetes (hashicorp/kubernetes)</span><span class="v">Tạo từng đối tượng Kubernetes như một resource Terraform: ví dụ <code>kubernetes_namespace_v1</code>, <code>kubernetes_deployment_v1</code>; thêm <code>kubernetes_manifest</code> để khai một đối tượng bất kỳ (kể cả kiểu tự định nghĩa).</span></div>
<div class="kv"><span class="k">provider helm (hashicorp/helm)</span><span class="v">Một resource chính: <code>helm_release</code> — tương đương lệnh <code>helm upgrade --install</code>. <strong>Helm</strong> là "trình cài gói" của Kubernetes; một gói gọi là <strong>chart</strong> (thư mục mẫu YAML + giá trị mặc định), một lần cài chart vào cụm gọi là <strong>release</strong>.</span></div>
</div>
<p>Bảng đối chiếu để bạn đọc được <code>helm_release</code> mà không cần học Helm trước (các đối số dưới đây là của dòng provider 2.x; tên đối số và cú pháp khối kết nối có thể khác ở bản chính khác, nên luôn mở trang provider đúng bản bạn ghim):</p>
<table><thead><tr><th>Lệnh Helm tay</th><th>Trong helm_release</th><th>Ý nghĩa</th></tr></thead><tbody>
<tr><td><code>helm upgrade --install labflow ./chart</code></td><td><code>name</code>, <code>chart</code></td><td>tên release và chart nguồn (đường dẫn thư mục, hoặc tên chart + <code>repository</code>)</td></tr>
<tr><td><code>--version 1.2.3</code></td><td><code>version</code></td><td>phiên bản chart — GHIM cứng, đừng để trống</td></tr>
<tr><td><code>--namespace x --create-namespace</code></td><td><code>namespace</code>, <code>create_namespace</code></td><td>ngăn tên trong cụm</td></tr>
<tr><td><code>-f values.yaml</code></td><td><code>values = [ ... ]</code></td><td>giá trị ghi đè của chart, dạng chuỗi YAML</td></tr>
<tr><td><code>--atomic --timeout 5m</code></td><td><code>atomic</code>, <code>timeout</code></td><td>cài hỏng thì tự quay lui; hết giờ chờ thì thôi</td></tr>
</tbody></table>

<h3>Chạy thử từng bước: cụm và add-on trong CÙNG một cấu hình</h3>
<p>Máy soạn không có cụm và không tải được provider, nên ta dùng <code>terraform_data</code> (tài nguyên dựng sẵn của Terraform, không cần tải gì) <strong>đóng vai</strong>: một cái là "cụm", một là "add-on cài vào cụm", một là "ứng dụng". Thứ ta quan sát là hình dạng phụ thuộc và plan, đúng như Terraform thật tính — không phải hành vi của cụm thật. Tạo thư mục <code>mot-cau-hinh/</code> với tệp <code>main.tf</code>:</p>
<pre><code class="language-hcl">variable "node_count" {
  type    = number
  default = 2
}

variable "k8s_version" {
  type    = string
  default = "1.33"
}

# Đóng vai CỤM (thật ra là managed cluster: EKS/AKS/GKE hoặc kind)
resource "terraform_data" "cluster" {
  input = {
    version    = var.k8s_version
    node_count = var.node_count
  }
  triggers_replace = [var.k8s_version]
}

# Đóng vai ADD-ON (helm_release) cài VÀO cụm: nó đọc id của cụm
resource "terraform_data" "addon_ingress" {
  input = {
    cluster_id = terraform_data.cluster.id
    chart      = "ingress"
  }
}

# Đóng vai ỨNG DỤNG đặt lên add-on
resource "terraform_data" "app_labflow" {
  input = {
    cluster_id = terraform_data.cluster.id
    ingress    = terraform_data.addon_ingress.id
  }
}</code></pre>
<p>Chạy <code>terraform init</code> rồi <code>terraform apply -auto-approve</code>, sau đó <code>terraform graph</code>. Đây là output thật (Terraform 1.5.7; ID ngẫu nhiên mỗi lần chạy mỗi khác):</p>
<div class="out">$ terraform apply -auto-approve
terraform_data.cluster: Creating...
terraform_data.cluster: Creation complete after 0s [id=45489a88-f31a-51b9-811b-749e86817660]
terraform_data.addon_ingress: Creating...
terraform_data.addon_ingress: Creation complete after 0s [id=e8b3461f-926a-7c89-5d52-d298450a596e]
terraform_data.app_labflow: Creating...
terraform_data.app_labflow: Creation complete after 0s [id=873e1887-5525-a462-bdb6-c1e442735893]
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
[exit 0]

# terraform graph (chỉ cạnh phụ thuộc giữa resource)
"terraform_data.addon_ingress" -&gt; "terraform_data.cluster"
"terraform_data.app_labflow" -&gt; "terraform_data.addon_ingress"
"terraform_data.cluster" -&gt; "var.k8s_version"
"terraform_data.cluster" -&gt; "var.node_count"
</div>
<p>Đồ thị nói gì: ứng dụng chờ add-on, add-on chờ cụm. Đó là thứ tự đúng: dựng toà nhà trước, hệ thống chung sau, căn hộ cuối (xem lại <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-3-phu-thuoc">bài 3.3 — phụ thuộc</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cụm</span><span class="lz-d">terraform_data.cluster — dựng đầu tiên</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Add-on</span><span class="lz-d">đọc id của cụm, nên chờ cụm xong</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ứng dụng</span><span class="lz-d">đọc id của add-on, nên chờ add-on xong</span></div>
</div>
<p>Giờ đổi MỘT dòng và xem plan. Thử một: thêm node (<code>-var node_count=3</code>), thay đổi "tại chỗ":</p>
<div class="out">$ terraform plan -var node_count=3
terraform_data.cluster: Refreshing state... [id=45489a88-f31a-51b9-811b-749e86817660]
terraform_data.addon_ingress: Refreshing state... [id=e8b3461f-926a-7c89-5d52-d298450a596e]
terraform_data.app_labflow: Refreshing state... [id=873e1887-5525-a462-bdb6-c1e442735893]
  ~ update in-place
  # terraform_data.cluster will be updated in-place
  ~ resource "terraform_data" "cluster" {
        id               = "45489a88-f31a-51b9-811b-749e86817660"
      ~ input            = {
          ~ node_count = 2 -&gt; 3
            # (1 unchanged attribute hidden)
        }
      ~ output           = {
          - node_count = 2
          - version    = "1.33"
        } -&gt; (known after apply)
        # (1 unchanged attribute hidden)
    }
Plan: 0 to add, 1 to change, 0 to destroy.
[exit 0]
</div>
<p>Chỉ cụm đổi (<code>~</code>, sửa tại chỗ); add-on và ứng dụng không xuất hiện vì id của cụm không đổi. Thử hai: đổi <code>-var k8s_version=1.34</code>. Ở cụm giả này phiên bản nằm trong <code>triggers_replace</code>, nên cụm bị THAY THẾ:</p>
<div class="out">$ terraform plan -var k8s_version=1.34
terraform_data.cluster: Refreshing state... [id=45489a88-f31a-51b9-811b-749e86817660]
terraform_data.addon_ingress: Refreshing state... [id=e8b3461f-926a-7c89-5d52-d298450a596e]
terraform_data.app_labflow: Refreshing state... [id=873e1887-5525-a462-bdb6-c1e442735893]
  ~ update in-place
-/+ destroy and then create replacement
  # terraform_data.addon_ingress will be updated in-place
  ~ resource "terraform_data" "addon_ingress" {
        id     = "e8b3461f-926a-7c89-5d52-d298450a596e"
      ~ input  = {
          ~ cluster_id = "45489a88-f31a-51b9-811b-749e86817660" -&gt; (known after apply)
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - chart      = "ingress"
          - cluster_id = "45489a88-f31a-51b9-811b-749e86817660"
        } -&gt; (known after apply)
    }
  # terraform_data.app_labflow will be updated in-place
  ~ resource "terraform_data" "app_labflow" {
        id     = "873e1887-5525-a462-bdb6-c1e442735893"
      ~ input  = {
          ~ cluster_id = "45489a88-f31a-51b9-811b-749e86817660" -&gt; (known after apply)
            # (1 unchanged attribute hidden)
        }
      ~ output = {
          - cluster_id = "45489a88-f31a-51b9-811b-749e86817660"
          - ingress    = "e8b3461f-926a-7c89-5d52-d298450a596e"
        } -&gt; (known after apply)
    }
  # terraform_data.cluster must be replaced
-/+ resource "terraform_data" "cluster" {
      ~ id               = "45489a88-f31a-51b9-811b-749e86817660" -&gt; (known after apply)
      ~ input            = {
          ~ version    = "1.33" -&gt; "1.34"
            # (1 unchanged attribute hidden)
        }
      ~ output           = {
          - node_count = 2
          - version    = "1.33"
        } -&gt; (known after apply)
      ~ triggers_replace = [
          - "1.33",
          + "1.34",
        ]
    }
Plan: 1 to add, 2 to change, 1 to destroy.
[exit 0]
</div>
<p>Nhìn cho kỹ: <code>-/+</code> là xoá rồi dựng lại, và id mới là <code>(known after apply)</code> (chưa biết cho tới khi apply). <strong>Đừng hiểu nhầm:</strong> cụm thật (EKS/GKE/AKS) nâng phiên bản TẠI CHỖ, không xoá dựng lại; ví dụ này đặt version vào <code>triggers_replace</code> chỉ để bạn QUAN SÁT hiệu ứng của một lần thay thế. Cụm thật bị thay thế khi bạn đổi thuộc tính buộc dựng lại (ForceNew) như tên cụm, VPC… Hệ quả dây chuyền: mọi thứ đọc id đó, tức add-on và ứng dụng, cũng bị đánh dấu "chưa biết". Với <code>helm_release</code> thật, một cụm bị thay thế nghĩa là release nằm trong cụm cũ không còn nữa, còn Terraform đang cầm một cái "sổ đỏ" ghi một căn nhà đã sập. Chỉ một dòng đổi mà bản plan phình ra cả ba tầng: đó là <strong>bán kính nổ</strong> (blast radius, phạm vi hỏng khi một thay đổi sai) của việc gộp tầng.</p>

<h3>Rủi ro phụ thuộc: provider cần địa chỉ cụm TRƯỚC khi cụm tồn tại</h3>
<p>Có một vấn đề tinh vi hơn đồ thị ở trên. Provider <code>kubernetes</code> và <code>helm</code> phải biết địa chỉ cụm và thông tin đăng nhập để làm việc. Nếu bạn lấy chúng từ resource tạo cụm CÙNG cấu hình, thì địa chỉ ấy chỉ có sau khi cụm được tạo: đúng như plan trên cho thấy, giá trị sinh ra khi apply hiện là <code>(known after apply)</code>. Terraform cấu hình lại provider ở bước apply, SAU khi cụm đã tạo, nên lần dựng đầu tiên nhiều khi vẫn chạy được, nhờ may. Chỗ gãy thật là những lúc provider cần endpoint mà cụm không có sẵn: <strong>plan, refresh, destroy, hoặc khi cụm bị thay thế/đã bị xoá</strong>; riêng <code>kubernetes_manifest</code> còn phải gọi API của cụm ngay lúc plan. Tài liệu provider Helm cũng khuyên đừng tạo cụm và dùng provider trong cùng một lượt apply. Hình dung: cần toà nhà mới có cửa để vào, mà cái thợ vào nhà lại được thuê theo toà nhà mà chưa chắc còn đứng đó. Dưới đây là mẫu nguy hiểm (ví dụ trên EKS của AWS; cú pháp đúng, nhưng đừng bắt chước):</p>
<pre><code class="language-hcl"># MẪU NGUY HIỂM: cụm và add-on trong CÙNG một cấu hình, provider đọc thuộc tính của cụm.
# (ví dụ trên EKS; phần aws_eks_cluster bị lược cho gọn)
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~&gt; 5.0"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~&gt; 2.17"
    }
  }
}

variable "ingress_chart_version" {
  type        = string
  description = "Phiên bản chart, lấy từ trang chart và GHIM cứng"
}

provider "helm" {
  kubernetes {
    host                   = aws_eks_cluster.main.endpoint
    cluster_ca_certificate = base64decode(aws_eks_cluster.main.certificate_authority[0].data)

    exec {
      api_version = "client.authentication.k8s.io/v1beta1"
      command     = "aws"
      args        = ["eks", "get-token", "--cluster-name", aws_eks_cluster.main.name]
    }
  }
}

resource "helm_release" "ingress" {
  name       = "ingress"
  repository = "https://kubernetes.github.io/ingress-nginx"
  chart      = "ingress-nginx"
  version    = var.ingress_chart_version
  namespace  = "ingress"

  create_namespace = true
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải được provider aws/helm và không có cụm) — trên máy bạn, cần thấy:</strong> plan/refresh báo lỗi kết nối, hoặc trỏ nhầm sang địa chỉ mặc định (như localhost), tuỳ bản provider; hãy đối chiếu trang provider bạn ghim. Resource <code>helm_release</code> không tự "hiện thêm" trong plan chỉ vì provider cầm giá trị chưa biết; nó chỉ hiện khi chính thuộc tính của nó đổi. Đạt khi: bạn đọc được vì sao <code>provider "helm"</code> ở đây lệ thuộc vào <code>aws_eks_cluster.main</code> và nói được điều gì xảy ra khi <code>plan</code> lúc cụm bị thay thế hoặc đã bị xoá.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — provider đọc thuộc tính của cụm sinh ra trong cùng cấu hình.</strong> Nó chạy được ở lần dựng đầu trên máy bạn rồi gãy ở plan/refresh/destroy hoặc lần thay thế cụm, hoặc gãy khi người khác chạy trên CI lúc cụm chưa có. Cách tránh: tách thành hai cấu hình (hai state) — cấu hình "cụm" xuất địa chỉ ra, cấu hình "add-on" đọc kết quả đó.</p></div>
<div class="callout"><p><strong>Về chart trong ví dụ này.</strong> <code>ingress-nginx</code> có mặt ở đây vì bạn sẽ gặp nó trong mã Terraform đang chạy. Dự án Kubernetes đã ngừng bảo trì nó từ tháng 3/2026 (không còn bản phát hành hay bản vá bảo mật), nên cụm mới hãy chọn một bản cài đặt Gateway API hoặc một controller còn được bảo trì. Vấn đề hai state thì chart nào cũng gặp.</p></div>

<h3>Cách chữa: hai tầng, hai state, thứ tự cố định</h3>
<p>Cách làm phổ biến: tầng 1 (<code>cum/</code>) dựng cụm và <code>output</code> địa chỉ; tầng 2 (<code>addons/</code>) lấy thông tin cụm rồi mới cài add-on. Có ba cách lấy: đọc output của tầng 1 (<code>terraform_remote_state</code>, demo dưới đây); <strong>với cụm cloud, tra cụm theo tên bằng data source của cloud</strong> (ví dụ <code>data "aws_eks_cluster"</code>); hoặc đọc kubeconfig (cụm kind, hoặc kubeconfig do pipeline cấp). Mỗi tầng một state riêng (nhắc lại <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-5-3-moi-truong">bài 5.3 — tách môi trường</a>), nên lỗi ở add-on không chạm tới cụm. Demo thật với <code>terraform_remote_state</code> (đọc output của state khác, có sẵn không cần tải):</p>
<pre><code class="language-hcl">resource "terraform_data" "cluster" {
  input = {
    endpoint = "https://cum-labflow.example.internal:6443"
    context  = "labflow"
  }
}

output "endpoint" {
  value = terraform_data.cluster.output.endpoint
}

output "context" {
  value = terraform_data.cluster.output.context
}</code></pre>
<pre><code class="language-hcl">data "terraform_remote_state" "cum" {
  backend = "local"
  config = {
    path = "../cum/terraform.tfstate"
  }
}

# Đóng vai helm_release: đầu vào đã BIẾT ngay lúc plan vì cụm có từ lần apply trước
resource "terraform_data" "addon_ingress" {
  input = {
    endpoint = data.terraform_remote_state.cum.outputs.endpoint
    context  = data.terraform_remote_state.cum.outputs.context
    chart    = "ingress"
  }
}</code></pre>
<p>Chạy <code>plan</code> ở <code>addons/</code> TRƯỚC khi cụm tồn tại, rồi apply <code>cum/</code>, rồi plan <code>addons/</code> lần nữa:</p>
<div class="out">$ terraform plan
data.terraform_remote_state.cum: Reading...
Planning failed. Terraform encountered an error while generating this plan.
Error: Unable to find remote state
  with data.terraform_remote_state.cum,
  on main.tf line 1, in data "terraform_remote_state" "cum":
   1: data "terraform_remote_state" "cum" {
No stored state was found for the given workspace in the given backend.
[exit 1]

$ terraform apply -auto-approve
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
Outputs:
context = "labflow"
endpoint = "https://cum-labflow.example.internal:6443"
[exit 0]

$ terraform plan
data.terraform_remote_state.cum: Reading...
data.terraform_remote_state.cum: Read complete after 0s
  + create
  # terraform_data.addon_ingress will be created
  + resource "terraform_data" "addon_ingress" {
      + id     = (known after apply)
      + input  = {
          + chart    = "ingress"
          + context  = "labflow"
          + endpoint = "https://cum-labflow.example.internal:6443"
        }
      + output = (known after apply)
    }
Plan: 1 to add, 0 to change, 0 to destroy.
[exit 0]
</div>
<p>Ba điều thấy được: (1) lần đầu <strong>lỗi rõ ràng</strong> "Unable to find remote state" thay vì một provider âm thầm kết nối sai chỗ; (2) sau khi cụm có, đầu vào của add-on đã là giá trị CỤ THỂ lúc plan; (3) thứ tự giờ do bạn (hoặc pipeline) quyết, không còn do một đồ thị ẩn. Cái giá: phải nhớ chạy đúng thứ tự (11.1 CI lo chuyện này), và phải xoá NGƯỢC (add-on trước, cụm sau).</p>
<p><strong>Vì sao xoá ngược quan trọng hơn bạn nghĩ.</strong> Lý do không chỉ là "state add-on còn ghi release trên một cụm không còn". Một Service kiểu LoadBalancer hoặc một PVC (yêu cầu ổ đĩa) do add-on tạo ra sẽ sinh ra load balancer, ổ đĩa ở phía cloud mà Terraform KHÔNG biết tới. Xoá cụm trước thì chúng mồ côi: vẫn tính tiền, và <code>destroy</code> mạng/VPC bị kẹt vì còn tài nguyên bám vào. Cách làm: <code>destroy</code> ở <code>addons/</code> trước, CHỜ tài nguyên cloud do add-on tạo được dọn sạch, rồi mới <code>destroy</code> cụm và VPC; sau đó kiểm bằng console hoặc CLI của cloud rằng không còn load balancer hay ổ đĩa mồ côi.</p>
<p><strong>Bảo mật của <code>terraform_remote_state</code></strong> (xem thêm <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-3-bao-mat">bài 4.3</a>): tầng 2 phải có quyền đọc TOÀN BỘ file state của tầng 1, không chỉ phần output. Giá trị nhạy cảm của mọi resource cũng nằm trong đó, nên ai đọc được state cụm là thấy mọi thứ trong đó. Vì vậy với cụm cloud, ưu tiên cho tầng 2 lấy thông tin bằng data source theo tên cụm (hoặc kubeconfig), khỏi phải mở quyền đọc state.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tầng 1</span><span class="lz-t">cum/ apply</span><span class="lz-d">dựng cụm, xuất endpoint, ghi state của cụm</span></div>
<div class="lz-step"><span class="lz-k">Cầu nối</span><span class="lz-t">output / kubeconfig</span><span class="lz-d">chỉ giá trị đã tồn tại mới đi qua</span></div>
<div class="lz-step"><span class="lz-k">Tầng 2</span><span class="lz-t">addons/ plan + apply</span><span class="lz-d">provider kubernetes/helm nối được ngay</span></div>
<div class="lz-step"><span class="lz-k">Xoá</span><span class="lz-t">ngược lại</span><span class="lz-d">addons/ trước, cum/ sau</span></div>
</div>
<p>Còn với cụm cloud thì bước nối hai tầng trông thế này (EKS; mẫu <code>exec</code> giống mẫu nguy hiểm ở trên, nhưng địa chỉ và chứng chỉ lấy từ <code>data</code> tra theo TÊN cụm, nên cụm phải tồn tại trước khi plan tầng 2):</p>
<pre><code class="language-hcl"># Tầng 2 trên cụm cloud (EKS): tra cụm THEO TÊN bằng data source, không cần đọc state của tầng 1.
variable "cluster_name" {
  type = string
}

data "aws_eks_cluster" "this" {
  name = var.cluster_name
}

provider "helm" {
  kubernetes {
    host                   = data.aws_eks_cluster.this.endpoint
    cluster_ca_certificate = base64decode(data.aws_eks_cluster.this.certificate_authority[0].data)

    exec {
      api_version = "client.authentication.k8s.io/v1beta1"
      command     = "aws"
      args        = ["eks", "get-token", "--cluster-name", var.cluster_name]
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (không tải được provider aws/helm, không có tài khoản cloud) — trên máy bạn, cần thấy:</strong> nếu <code>cluster_name</code> chưa có cụm thì <code>plan</code> báo lỗi không tìm thấy cụm (rõ ràng, ngay ở data source), chứ không im lặng kết nối sai chỗ. Đối chiếu trang provider aws cho đúng đối số của bản bạn ghim.</p></div>
<p>Tầng 2 trông thế này khi cụm là một cụm kind trên máy bạn (kind xem ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Kubernetes 0.1</a>; nó đặt tên ngữ cảnh kubeconfig là <code>kind-</code> + tên cụm):</p>
<pre><code class="language-hcl"># Tầng 2 (thư mục addons/): cụm đã tồn tại, provider chỉ đọc kubeconfig.
terraform {
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~&gt; 2.31"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~&gt; 2.17"
    }
  }
}

variable "kube_context" {
  type    = string
  default = "kind-labflow"
}

provider "kubernetes" {
  config_path    = "~/.kube/config"
  config_context = var.kube_context
}

provider "helm" {
  kubernetes {
    config_path    = "~/.kube/config"
    config_context = var.kube_context
  }
}

resource "kubernetes_namespace_v1" "labflow" {
  metadata {
    name = "labflow"
  }
}

resource "helm_release" "labflow_web" {
  name      = "labflow"
  chart     = "&#36;{path.module}/../chart/labflow-web"
  namespace = kubernetes_namespace_v1.labflow.metadata[0].name

  atomic  = true
  timeout = 300

  values = [yamlencode({
    replicaCount = 1
    image = {
      repository = "ghcr.io/labflow/web"
      tag        = "1.4.2"
    }
  })]
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm, không tải được provider kubernetes/helm) — trên máy bạn, cần thấy:</strong> sau <code>kind create cluster --name labflow</code>, chạy <code>terraform init</code> trong <code>addons/</code> (tải provider), <code>terraform plan</code> báo 2 resource sẽ tạo (namespace và helm_release), <code>apply</code> xong thì <code>kubectl get deploy -n labflow</code> thấy <code>labflow-web</code>. Đạt khi: <code>terraform plan</code> lần hai báo "No changes". Chart cục bộ nằm ở <code>chart/labflow-web</code>: tạo <code>Chart.yaml</code> với ba dòng <code>apiVersion: v2</code>, <code>name: labflow-web</code>, <code>version: 0.1.0</code>, và <code>templates/deployment.yaml</code> in ở phần dưới. <strong>Đổi ảnh trước khi apply:</strong> <code>ghcr.io/labflow/web</code> chỉ là tên minh hoạ; để nguyên thì Pod kẹt <code>ImagePullBackOff</code> và <code>atomic</code> quay lui sau 5 phút. Dùng một ảnh kéo được, ví dụ <code>repository = "nginx"</code>, <code>tag = "1.27"</code>. Xong thì <code>terraform destroy</code> rồi <code>kind delete cluster --name labflow</code>.</p></div>

<h3>Helm release bằng Terraform: values, phiên bản, và cái plan không cho bạn thấy</h3>
<p>Giá trị cho chart ở Helm thường là tệp YAML. Trong Terraform bạn viết nó thành cấu trúc HCL rồi <code>yamlencode</code> (đổi cấu trúc thành chuỗi YAML) để đưa vào <code>values</code>. Lợi: dùng được biến, điều kiện, <code>for_each</code> như mọi chỗ khác (bài 3.1, 3.2). Ví dụ <code>gia-tri/main.tf</code> sinh giá trị theo môi trường; output thật cho môi trường <code>prod</code>:</p>
<pre><code class="language-hcl">variable "env" {
  type    = string
  default = "dev"
}

locals {
  values = {
    replicaCount = var.env == "prod" ? 3 : 1
    image = {
      repository = "ghcr.io/labflow/web"
      tag        = "1.4.2"
    }
    env = {
      LABFLOW_ENV = var.env
    }
  }
}

output "values_yaml" {
  value = yamlencode(local.values)
}</code></pre>
<pre><code class="language-yaml">"env":
  "LABFLOW_ENV": "prod"
"image":
  "repository": "ghcr.io/labflow/web"
  "tag": "1.4.2"
"replicaCount": 3</code></pre>
<p>Tệp YAML trên chính là chuỗi mà <code>helm_release</code> sẽ đưa cho Helm. Ta kiểm thật bằng Helm 3.19.0: <code>helm lint</code> chart, rồi <code>helm template</code> (render bản khai ra màn hình, KHÔNG chạm cụm) với hai bộ giá trị dev và prod, rồi đọc kết quả bằng code:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}-web
  labels:
    app.kubernetes.io/name: labflow-web
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app.kubernetes.io/name: labflow-web
      app.kubernetes.io/instance: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app.kubernetes.io/name: labflow-web
        app.kubernetes.io/instance: {{ .Release.Name }}
    spec:
      containers:
        - name: web
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          ports:
            - containerPort: 3000
          env:
            {{- range $k, $v := .Values.env }}
            - name: {{ $k }}
              value: {{ $v | quote }}
            {{- end }}</code></pre>
<div class="out">$ helm lint lab/chart/labflow-web
==&gt; Linting lab/chart/labflow-web
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed

$ helm template labflow lab/chart/labflow-web -f values.dev.yaml   [exit 0]
  Service/labflow-web
  Deployment/labflow-web  replicas=1  image=ghcr.io/labflow/web:1.4.2  env=[{"name":"LABFLOW_ENV","value":"dev"}]

$ helm template labflow lab/chart/labflow-web -f values.prod.yaml   [exit 0]
  Service/labflow-web
  Deployment/labflow-web  replicas=3  image=ghcr.io/labflow/web:1.4.2  env=[{"name":"LABFLOW_ENV","value":"prod"}]

$ diff &lt;(dev) &lt;(prod)  — các dòng khác nhau
  dev : replicas: 1
  prod: replicas: 3
  dev : value: "dev"
  prod: value: "prod"</div>
<p><code>helm template</code> là bản "dự toán" của Helm: thấy được từng đối tượng sẽ được tạo trước khi cài. Điều này quan trọng vì <strong>plan của <code>helm_release</code> chủ yếu so các đối số bạn khai (values, version, chart…) chứ không liệt kê từng Deployment/Service bên trong chart</strong> — nên reviewer chỉ nhìn thấy "values đổi" mà không thấy hệ quả. Hãy đính kèm kết quả <code>helm template</code> vào PR cho các thay đổi lớn. Thêm vài quy tắc nhỏ:</p>
<ul>
<li><strong>Ghim phiên bản chart</strong> (<code>version</code>), vì chart kéo từ repo ngoài là chuỗi cung ứng: cùng cấu hình nhưng chart trôi phiên bản thì cụm đổi mà code không đổi.</li>
<li><strong>Bí mật trong values</strong> sẽ nằm dạng rõ trong state của Terraform (như <code>sensitive</code> chỉ che CLI, bài 4.3). Chỉ truyền TÊN của Secret có sẵn, đừng truyền giá trị.</li>
<li><strong>Hai nơi cùng ghi nhớ</strong>: Helm tự lưu thông tin release ngay trong cụm; Terraform lưu một bản trong state của nó. Đừng chạy <code>helm upgrade</code> tay trên release Terraform đang giữ, cho đỡ tự gây lệch (drift, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>).</li>
<li><strong>CRD</strong> (Custom Resource Definition: khai một loại đối tượng mới cho cụm) là vấn đề riêng: chart cert-manager tạo ra loại <code>ClusterIssuer</code>; nếu bạn khai luôn một <code>ClusterIssuer</code> bằng <code>kubernetes_manifest</code> trong cùng lượt apply, <code>kubernetes_manifest</code> phải hỏi cụm về lược đồ loại đó lúc plan, mà lúc đó chart chưa cài. Cách chữa: hai pha (chart ở tầng 2a, đối tượng dùng CRD ở tầng 2b) hoặc để Argo CD giữ phần sau.</li>
</ul>
<pre><code class="language-hcl"># Pha 1: cài chart cert-manager (tạo CRD). Pha 2 (apply SAU): đối tượng dùng CRD đó.
resource "kubernetes_manifest" "issuer" {
  manifest = {
    apiVersion = "cert-manager.io/v1"
    kind       = "ClusterIssuer"
    metadata = {
      name = "self-signed"
    }
    spec = {
      selfSigned = {}
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm và provider kubernetes) — trên máy bạn, cần thấy:</strong> nếu apply chart cert-manager và đoạn trên trong cùng một lượt trên cụm trống, plan thất bại vì cụm chưa biết loại <code>ClusterIssuer</code>; tách ra hai lượt thì chạy qua. Đọc nguyên văn tại trang resource <code>kubernetes_manifest</code> ở phần tài liệu.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bí mật đi vào cụm qua Terraform.</strong> <code>kubernetes_secret</code> hoặc <code>values</code> chứa mật khẩu nghĩa là mật khẩu nằm trong state. Cách tránh: chuyển Secret bằng cơ chế riêng (Sealed Secrets, SOPS — <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-5-sops-age">bài 8.5</a> và bài 11.4), và khoá chặt quyền đọc state (nhớ rằng đọc được state là đọc được MỌI thứ trong đó, không riêng output).</p></div>

<h3>Ranh giới: Terraform giữ gì, GitOps giữ gì</h3>
<p>Đến câu hỏi chính của bài: <strong>nên dừng ở đâu?</strong> Điều dễ làm mà gây đau nhất là để HAI bộ điều hoà cùng quản một trường. Ví dụ: Terraform khai <code>replicas = 2</code> cho Deployment, còn Argo CD với tự sửa lệch (selfHeal) lại kéo <code>replicas = 3</code> từ Git. Mỗi bên đều "đúng" theo sổ của mình, và chúng sửa đè nhau mãi. Mô phỏng nhỏ (quy tắc theo trang Terraform plan và trang auto_sync của Argo CD, bỏ qua độ trễ quét, server-side apply và quyền sở hữu trường):</p>
<div class="out">MÔ PHỎNG (không phải Terraform/Argo CD thật) — quy tắc theo trang Terraform plan và Argo CD auto_sync (selfHeal)

== A. cả hai cùng khai báo replicas (HCL=2, Git=3)
  vòng 1: terraform apply thấy đã khớp (2) -&gt; không làm gì
  vòng 2: argo selfHeal  thấy lệch 2 != 3 -&gt; ghi đè thành 3
  vòng 3: terraform apply thấy lệch 3 != 2 -&gt; ghi đè thành 2
  vòng 4: argo selfHeal  thấy lệch 2 != 3 -&gt; ghi đè thành 3
  vòng 5: terraform apply thấy lệch 3 != 2 -&gt; ghi đè thành 2
  vòng 6: argo selfHeal  thấy lệch 2 != 3 -&gt; ghi đè thành 3
  số lần ghi đè: 5; replicas cuối = 3

== B. Git sở hữu replicas; Terraform bỏ qua trường đó (ignore_changes)
  vòng 1: terraform apply -&gt; không động vào trường này (replicas=2)
  vòng 2: argo selfHeal  thấy lệch 2 != 3 -&gt; ghi đè thành 3
  vòng 3: terraform apply -&gt; không động vào trường này (replicas=3)
  vòng 4: argo selfHeal  thấy đã khớp (3) -&gt; không làm gì
  vòng 5: terraform apply -&gt; không động vào trường này (replicas=3)
  vòng 6: argo selfHeal  thấy đã khớp (3) -&gt; không làm gì
  số lần ghi đè: 1; replicas cuối = 3

== C. cả hai cùng khai báo và KHỚP nhau (HCL=3, Git=3)
  vòng 1: terraform apply thấy lệch 2 != 3 -&gt; ghi đè thành 3
  vòng 2: argo selfHeal  thấy đã khớp (3) -&gt; không làm gì
  vòng 3: terraform apply thấy đã khớp (3) -&gt; không làm gì
  vòng 4: argo selfHeal  thấy đã khớp (3) -&gt; không làm gì
  vòng 5: terraform apply thấy đã khớp (3) -&gt; không làm gì
  vòng 6: argo selfHeal  thấy đã khớp (3) -&gt; không làm gì
  số lần ghi đè: 1; replicas cuối = 3</div>
<p>Ba kịch bản: <strong>A</strong> là cuộc "giằng co" (hai bên khai giá trị khác nhau, năm lần ghi đè trong sáu vòng, và kết quả cuối phụ thuộc ai chạy sau); <strong>B</strong> là cách chữa: <strong>mỗi trường chỉ một chủ</strong>, Terraform bỏ qua nên chỉ còn một lần ghi đè đầu tiên; <strong>C</strong> là trường hợp hai bên khai trùng nhau, chỉ ổn khi giá trị luôn khớp, mà chỉ cần ai đó sửa một bên là quay lại A. Trong Terraform, cách chữa B là <code>lifecycle { ignore_changes = [...] }</code>. Thấy thật trên Terraform 1.5.7: cùng đổi <code>replicas</code> lên 5, tài nguyên Terraform giữ báo lệch, tài nguyên "do bên khác giữ" thì không:</p>
<pre><code class="language-hcl">variable "replicas" {
  type    = number
  default = 2
}

# Terraform GIỮ trường này: ai sửa ngoài Terraform thì plan báo lệch
resource "terraform_data" "terraform_giu" {
  input = var.replicas
}

# Trường này do bên khác (Argo CD / HPA) sở hữu: Terraform đặt giá trị đầu rồi bỏ qua
resource "terraform_data" "ben_khac_giu" {
  input = var.replicas

  lifecycle {
    ignore_changes = [input]
  }
}</code></pre>
<div class="out">$ terraform plan -var replicas=5
terraform_data.terraform_giu: Refreshing state... [id=8081c3ab-1c0e-6a94-e7e2-f46c10ad0c61]
terraform_data.ben_khac_giu: Refreshing state... [id=9588c75c-f3ec-1409-5454-260e61a3d04a]
  ~ update in-place
  # terraform_data.terraform_giu will be updated in-place
  ~ resource "terraform_data" "terraform_giu" {
        id     = "8081c3ab-1c0e-6a94-e7e2-f46c10ad0c61"
      ~ input  = 2 -&gt; 5
      ~ output = 2 -&gt; (known after apply)
    }
Plan: 0 to add, 1 to change, 0 to destroy.
[exit 0]
</div>
<p><strong>Nhưng phải đúng công cụ.</strong> Ở trên Terraform chỉ "bỏ qua" được vì ví dụ giả là một trường đơn. Với tài nguyên thật có hai trường hợp khác nhau. (1) <code>helm_release</code>: KHÔNG thể bỏ qua riêng một khoá trong chart như <code>replicaCount</code>; <code>ignore_changes = [values]</code> bỏ qua CẢ khối values. Nên với <code>helm_release</code>, hoặc để Argo CD giữ nguyên cả release đó, hoặc tách phần do Argo CD giữ ra khỏi <code>values</code> của Terraform. (2) <code>kubernetes_deployment_v1</code>: ignore được đúng <code>spec[0].replicas</code>, ví dụ khi có HPA (bộ tự co giãn số bản sao) hoặc Argo CD giữ trường này.</p>
<pre><code class="language-hcl"># helm_release: KHÔNG bỏ qua riêng một khoá trong chart (như replicaCount) được.
# ignore_changes = [values] bỏ qua CẢ khối values, nên release này giao hẳn cho Argo CD.
resource "helm_release" "labflow_web" {
  name  = "labflow"
  chart = "&#36;{path.module}/../chart/labflow-web"

  values = [yamlencode({ replicaCount = 2 })]

  lifecycle {
    ignore_changes = [values]
  }
}

# kubernetes_deployment_v1: bỏ qua ĐÚNG một trường (ví dụ replicas do HPA hoặc Argo CD giữ).
resource "kubernetes_deployment_v1" "web" {
  metadata {
    name = "labflow-web"
  }

  spec {
    replicas = 2

    selector {
      match_labels = { app = "labflow-web" }
    }

    template {
      metadata {
        labels = { app = "labflow-web" }
      }

      spec {
        container {
          name  = "web"
          image = "ghcr.io/labflow/web:1.4.2"
        }
      }
    }
  }

  lifecycle {
    ignore_changes = [spec[0].replicas]
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (không tải được provider kubernetes/helm, không có cụm) — trên máy bạn, cần thấy:</strong> sau khi ai đó (hoặc HPA) đổi <code>replicas</code> của Deployment ngoài Terraform, <code>terraform plan</code> báo "No changes" nhờ <code>ignore_changes</code>; bỏ dòng <code>lifecycle</code> đi thì plan báo lệch. Đối chiếu trang provider cho đúng cú pháp của bản bạn ghim.</p></div>
<p>Chuyện này giống hệt sự cố có thật của cuongthai.com: ngày 03/07/2026 hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau, feed trả 500; 06/07/2026 lại đua khi tạo lại container. Cách sửa của bạn khi đó, "chỉ MỘT script làm việc này, theo một trình tự cố định", chính là nguyên tắc ở đây: một việc, một chủ.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cụm và mạng quanh nó → Terraform</div><div class="lz-nsub">đổi hiếm, cần quyền đám mây, plan có người duyệt (bài 11.1)</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thứ giúp cụm khởi động, và cài Argo CD → Terraform, rồi DỪNG</div><div class="lz-nsub">một helm_release cho Argo CD (hoặc Flux) là mảnh cuối của Terraform</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Add-on đổi thường và ứng dụng → Git + Argo CD/Flux</div><div class="lz-nsub">đổi mỗi ngày, cần rollback nhanh bằng git revert (bài 11.4)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bí mật → cơ chế riêng, không vào Terraform values</div><div class="lz-nsub">Sealed Secrets/SOPS; Terraform chỉ tạo khoá hoặc quyền đọc</div></div></div>
</div>
<p>Đây là đường kẻ phổ biến, không phải luật cứng. Cách xếp của nhóm nhỏ có thể khác: nếu bạn chỉ có một cụm nhỏ và không có Argo CD, để Terraform cài vài add-on bằng <code>helm_release</code> là hợp lý, miễn mỗi trường có đúng một chủ. Ngược lại, nếu đã có GitOps cho ứng dụng thì đừng đem Deployment của ứng dụng vào Terraform "cho đồng bộ".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cùng một đối tượng, hai chủ.</strong> Khai Deployment ở cả Terraform và Git. Cách tránh: ghi vào README của kho "đối tượng/ trường nào thuộc công cụ nào"; trường do HPA hoặc Argo CD sở hữu thì Terraform <code>ignore_changes</code> (với <code>kubernetes_deployment_v1</code> là <code>spec[0].replicas</code>; với <code>helm_release</code> chỉ bỏ qua được cả <code>values</code>), hoặc đừng khai ở Terraform.</p></div>

<h3>Với cuongthai.com: bây giờ làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com không có cụm: một VPS, Docker Compose, một script deploy (<code>deploy-nha.sh</code>), bí mật ở <code>/opt/…/.env</code>. Bài này vì thế KHÔNG phải thứ bạn cần ngay: không có tầng 2 thì không cần <code>helm_release</code>. Ba tầng ở đầu bài có bản tương ứng trong Compose: VPS là cụm, nginx và Cloudflare là "add-on", container Next.js/Express là ứng dụng; Ansible (khoá này, chương 7 đến 8) dựng hai tầng đầu, Compose giữ tầng cuối. Chọn nền tảng nào thì xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3</a>. Chỉ khi LabFlow cần nhiều bản sao trên nhiều máy, tự phục hồi và cập nhật cuốn chiếu mà một VPS không cho, bạn mới cân nhắc cụm; và lúc đó thứ tự học là: học Kubernetes trước, rồi mới áp bài này.</p>

<h3>Góc kẻ xấu: ai sửa được Terraform là có tay vào cụm</h3>
<ul>
<li><strong>Provider cầm quyền cụm.</strong> Để <code>helm_release</code> cài được add-on, pipeline thường giữ kubeconfig quyền cao (cluster-admin). Ai merge được PR vào kho Terraform, hoặc đọc được state/log CI, là có đường vào cụm. Nhắc lại 11.2: ưu tiên thông tin xác thực ngắn hạn và quyền hẹp.</li>
<li><strong>State chứa thứ nhạy cảm.</strong> values, kubeconfig, token nằm trong state nếu bạn đưa vào. Xem 4.3.</li>
<li><strong>Chart từ ngoài là chuỗi cung ứng.</strong> Cùng tinh thần với vụ tj-actions/changed-files (<a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3">GHSA-mrrh-fwg8-r2c3</a>, 03/2025): thứ bạn kéo về và chạy phải được ghim phiên bản/băm, và đọc thay đổi khi nâng.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Cụm dựng bằng Terraform ở một kho/state riêng, mọi đổi qua PR có bản plan đính kèm và người review; add-on thường do nhóm nền tảng (platform) giữ, ứng dụng do nhóm dự án giữ qua GitOps.</li>
<li>Apply từ CI có duyệt (11.1), không từ laptop; thông tin xác thực vào cụm là ngắn hạn.</li>
<li>Ở dự án outsourcing, bạn thường nhận lại một kho Terraform + Helm người khác viết: việc đầu tiên là đọc README ranh giới, chạy <code>terraform plan</code> xem có lệch không, rồi dò xem đối tượng nào có hai chủ.</li>
<li><strong>Tuần đầu của intern DevOps</strong> hiếm khi là dựng cụm; thường là: đọc kho, chạy <code>plan</code> không thay đổi gì, sửa một giá trị trong <code>values</code> qua PR nhỏ, đính kèm <code>helm template</code>; và hỏi "cái này thuộc Terraform hay Argo CD?".</li>
<li>Có runbook cho tình huống state hỏng/khoá kẹt, và kiểm drift định kỳ (bài 6.2).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) Terraform và Helm khác nhau thế nào?</strong> Mẫu: Terraform tạo và quản hạ tầng (cụm, mạng, DNS) qua provider, giữ state; Helm cài và nâng cấp "gói" ứng dụng vào cụm Kubernetes. Terraform có thể GỌI Helm qua <code>helm_release</code>. Đào sâu: "Vậy khi dùng <code>helm_release</code>, release ghi nhớ ở đâu?" — cả trong cụm (Helm) lẫn trong state (Terraform). Lỗi hay gặp: nói chúng thay thế nhau.</li>
<li><strong>(Intern/fresher) Vì sao không nên dựng cụm và cài add-on trong cùng một cấu hình?</strong> Mẫu: provider cần endpoint của cụm ở plan/refresh/destroy, lúc cụm có thể chưa có hoặc đang bị thay; thay cụm kéo theo cả add-on; lỗi add-on có thể làm hỏng apply cụm. Tách hai state. Đào sâu: "Provider cần endpoint ở những lúc nào?" — plan, refresh, destroy (lần apply đầu đôi khi vẫn chạy được, nên lỗi dễ lọt qua). Lỗi: "vì code dài".</li>
<li><strong>(1–2 năm) Terraform và Argo CD cùng quản một Deployment thì sao?</strong> Mẫu: giằng co ghi đè; mỗi trường một chủ, Terraform dùng <code>ignore_changes</code> hoặc không khai. Đào sâu: "Ai nên quản replicas khi có HPA?" — HPA (bộ tự co giãn), nên Terraform bỏ qua. Lỗi: "chọn cái chạy sau".</li>
<li><strong>(3+ năm) Bạn thiết kế quy trình để cụm dựng lại được và ứng dụng triển khai an toàn thế nào?</strong> Mẫu: Terraform cho cụm và cài Argo CD, GitOps cho ứng dụng, bí mật qua Sealed Secrets/External Secrets, kiểm drift ở cả hai phía, chart ghim phiên bản. Đào sâu: "Khi cụm mất hoàn toàn, thứ tự dựng lại?" Lỗi: quên phục hồi dữ liệu và bí mật.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>mot-cau-hinh/</code> với tệp <code>main.tf</code> ở trên, chạy <code>terraform init</code> và <code>terraform apply -auto-approve</code>.</li>
<li>Chạy <code>terraform plan -var node_count=3</code> rồi <code>terraform plan -var k8s_version=1.34</code>; so hai bản plan, ghi lại tài nguyên nào đổi ở mỗi bản.</li>
<li>Tạo <code>cum/</code> và <code>addons/</code> như phần hai tầng; chạy <code>plan</code> ở <code>addons/</code> trước khi apply <code>cum/</code> và đọc lỗi; rồi <code>apply</code> <code>cum/</code> và <code>plan</code> <code>addons/</code> lại, so đầu vào của add-on giờ đã là giá trị cụ thể.</li>
<li>Tạo <code>ranh-gioi/</code>; chạy <code>terraform init &amp;&amp; terraform apply -auto-approve</code> (với <code>replicas</code> mặc định là 2) rồi MỚI chạy <code>terraform plan -var replicas=5</code> và chỉ ra tài nguyên nào bị bỏ qua. (Plan thẳng khi chưa apply sẽ ra "2 to add", không có gì để so.)</li>
<li>Viết ba dòng trả lời: với cuongthai.com hiện tại, tầng nào là của Compose, và có cần <code>helm_release</code> không?</li>
</ol><p><strong>Đạt khi:</strong> bạn thấy đúng một tài nguyên đổi (<code>~</code>) ở plan node_count, thấy <code>-/+</code> cùng dòng "(known after apply)" ở plan phiên bản, và thấy lỗi "Unable to find remote state" khi plan <code>addons/</code> trước, rồi plan lại thì đầu vào add-on đã cụ thể; ở <code>ranh-gioi/</code> plan báo "1 to change" (chỉ <code>terraform_giu</code>).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">cluster (cụm)</span><span class="v">nhóm máy chạy container dưới sự điều khiển của Kubernetes</span></div>
<div class="kv"><span class="k">add-on (phần bổ trợ)</span><span class="v">hệ thống chung cài vào cụm: ingress, cert-manager, giám sát</span></div>
<div class="kv"><span class="k">Helm chart / release</span><span class="v">gói mẫu YAML / một lần cài gói đó vào cụm</span></div>
<div class="kv"><span class="k">helm_release</span><span class="v">resource Terraform tương đương <code>helm upgrade --install</code></span></div>
<div class="kv"><span class="k">blast radius (bán kính nổ)</span><span class="v">phạm vi hỏng khi một thay đổi sai</span></div>
<div class="kv"><span class="k">CRD (khai loại đối tượng mới)</span><span class="v">Custom Resource Definition; cụm phải có nó trước khi dùng loại đó</span></div>
<div class="kv"><span class="k">ignore_changes (bỏ qua thay đổi)</span><span class="v">dặn Terraform không so một trường, vì bên khác giữ</span></div>
<div class="kv"><span class="k">selfHeal (tự sửa lệch)</span><span class="v">tuỳ chọn Argo CD đưa cụm về đúng Git khi bị sửa tay</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cụm, add-on, ứng dụng đổi với nhịp khác nhau; gộp chúng làm bán kính nổ của một thay đổi phình to.</li>
<li>Provider kubernetes/helm cần địa chỉ cụm có sẵn; đừng lấy nó từ resource cụm trong cùng cấu hình — tách hai state.</li>
<li><code>helm_release</code> là <code>helm upgrade --install</code> bằng HCL: ghim <code>version</code>, đính kèm <code>helm template</code> vào PR.</li>
<li>Mỗi trường một chủ: Terraform giữ cụm và mảnh cuối là Argo CD; Git giữ add-on thường đổi và ứng dụng.</li>
<li>Bí mật và kubeconfig quyền cao là thứ kẻ xấu nhắm vào; giữ chúng ngoài values và state.</li>
<li>Với một VPS + Compose như cuongthai.com, bài này chưa cần; học Kubernetes trước.</li>
</ul>
<p>📌 Đọc thêm:</p>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/helm/latest/docs" target="_blank" rel="noopener"><span class="lc-ico">⎈</span><span class="lc-body"><span class="lc-title">Provider Helm trên Terraform Registry</span><span class="lc-sub">Đối số helm_release và cú pháp khối kết nối theo đúng bản bạn ghim.</span></span></a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/kubernetes/latest/docs" target="_blank" rel="noopener"><span class="lc-ico">☸️</span><span class="lc-body"><span class="lc-title">Provider Kubernetes trên Terraform Registry</span><span class="lc-sub">Resource kubernetes_*, kubernetes_manifest và cách cấu hình kết nối.</span></span></a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener"><span class="lc-ico">🐙</span><span class="lc-body"><span class="lc-title">Tài liệu Argo CD</span><span class="lc-sub">Auto-sync, selfHeal và cách Argo CD giữ phần ứng dụng.</span></span></a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Terraform Language</span><span class="lc-sub">Provider, lifecycle (ignore_changes), data source.</span></span></a>
</div>
`,
    },
    {
      title: "11.6 — 🧪 Lab 11: One pipeline from pull request to apply — six gates, seventeen trials|||11.6 — 🧪 Lab 11: Một đường ống từ pull request tới apply — sáu cửa, mười bảy bước thử",
      slug: "iac-11-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Ghép năm bài chương 11 thành một đường ống thu nhỏ chạy Terraform thật (plan chỉ-đọc, người duyệt khác tác giả, apply đúng tệp plan, kiểm thiết kế workflow), chứng minh bằng mười bảy bước có kết luận mong đợi, rồi áp vào hạ tầng LabFlow ở Mốc dự án 11.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.6 · Chapter 11 lab + Project milestone 11</span>
<h2>A pipeline from pull request to apply: six gates, seventeen trials, and proof that it blocks the right things</h2>
<p class="lead">You join the five lessons of chapter 11 into a small pipeline that runs REAL Terraform on your own machine: a read-only plan, an approver who must differ from the author, an apply of exactly the plan file that was approved, and GitHub Actions workflows checked for design as well as syntax. When you finish you hold evidence in the form of output (not belief) that each gate blocks exactly what it was built to block.</p>

<h3>Context: week two of your internship, a PR that "just changes a string"</h3>
<p>You are an intern on an outsourcing project. The client already has a Terraform repository, and every infrastructure change goes through a pull request (PR, a request to merge code into the main branch). In week two a teammate opens a PR that edits exactly one line: <code>vps_image</code> changes from <code>"ubuntu-24.04"</code> to another name. The diff is one line long and looks harmless. Your mentor asks: "Did you read the plan? What does this line do to the server?"</p>
<p>The answer is in two symbols in the plan: <code>-/+</code>. The machine is DESTROYED and then REBUILT. A good pipeline does not rely on everyone remembering "please be careful". It turns that reminder into a rule a machine can check: <em>replacing a machine needs two approvers</em>. You will see exactly this rule in step K9 below.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">Environment, and PEOPLE as a control</a>: a GitHub environment (a deployment target) can require a reviewer before the job runs and before the job sees its secrets. Chapter 11 applies that idea to Terraform; this lab checks that you wired it correctly. OIDC (exchanging a job's identity for a short-lived session, so no key is stored) was covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">lesson 6.3</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">lesson 1.6 of cloud-aws</a>.</p></div>

<h3>Map: where the five chapter-11 lessons sit in the lab</h3>
<table><thead><tr><th>Lesson</th><th>Core idea</th><th>Proved by</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1 Plan on PR, apply on merge with approval</a></td><td>read-only plan saved as a file; apply that exact file; stale file rejected; empty plan skipped</td><td>K2–K8</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2 Credentials in CI</a></td><td>write key opens only after the gate; read key at repository level; no careless <code>id-token: write</code></td><td>K13–K14</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3 Atlantis and HCP Terraform</a></td><td>apply conditions (approved), plan gone stale because another PR merged first</td><td>K4, K7 (compare)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-4-gitops">11.4 GitOps</a></td><td>pull instead of push; Git as the source of truth for a cluster</td><td><code>docs/pipeline.md</code> (Milestone 11)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-5-terraform-kubernetes">11.5 Terraform inside the cluster</a></td><td>one owner per layer: Terraform owns the cluster, GitOps owns the applications</td><td><code>docs/pipeline.md</code> (Milestone 11)</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Readable and runnable</span><span class="lz-d">fmt -check, validate, plan saved to a file. A failure here means there is no plan file to approve (K10, K12).</span></div>
<div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Is there anything to do?</span><span class="lz-d">An empty plan (exit code 0) makes apply skip, so nobody is bothered (K8).</span></div>
<div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Plan file intact</span><span class="lz-d">The SHA-256 at apply time must equal the hash at plan time and at approval time (K6).</span></div>
<div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">Valid approvers</span><span class="lz-d">Different from the author; one person, or two if the plan replaces or destroys something (K3, K4, K9, K11).</span></div>
<div class="lz-step"><span class="lz-k">Gate 5</span><span class="lz-t">Plan file fresh</span><span class="lz-d">Terraform refuses a plan made from a state that someone else has changed since (K7).</span></div>
<div class="lz-step"><span class="lz-k">Gate 6</span><span class="lz-t">Audit log</span><span class="lz-d">Every apply records which plan, who wrote it, who approved it.</span></div>
</div>
<p>The gate order here is the order the <code>apply</code> function runs them (and the order of the "Read before running" map below): check the hash first, ask the approvers second, because the hash check is cheap and an approval means nothing if the file has been changed.</p>
<div class="callout warn"><p><strong>Three kinds of content in this lesson (read carefully to avoid confusion).</strong> (1) <em>Really run on the authoring machine</em>: every <code>terraform</code> command (fmt, validate, plan, apply, the <code>prevent_destroy</code> error, the stale-plan error) and <code>actionlint</code>, with real output. (2) <em>Node simulation</em>: the "approver" is a JSON file standing in for a GitHub environment; the "hash" stands in for an artifact; <code>kiem-workflow.mjs</code> reads YAML and applies the design rules of lessons 11.1/11.2. Its output starts with the line <code>MÔ PHỎNG (không phải GitHub thật)</code> (a simulation, not real GitHub). It does NOT replace GitHub: no runner, no real secrets, no concurrency queue. (3) <em>Not run in this lesson</em>: real workflows on GitHub, real Cloudflare tokens. That part lives in Project milestone 11, which you do with your own test zone.</p></div>

<h3>Requirements</h3>
<ol>
<li>Build the <code>labflow/</code> folder from the files in "Starter code" and run step K1 (first build of the infrastructure) by hand, using all four commands: <code>checkout</code>, <code>plan</code>, <code>approve</code>, <code>apply</code>.</li>
<li>Reproduce each blocking gate and explain in words ONE reason for each: not approved, self-approved, plan file changed, stale plan, two approvers needed.</li>
<li>Fix one "stale plan" the right way: do not force the apply; check out again, plan again, approve again.</li>
<li>Fix the two workflows in <code>khoi-dau/</code> until <code>kiem-workflow.mjs</code> reports 0 violations <em>and</em> <code>actionlint</code> stays clean.</li>
<li>Write <code>docs/pipeline.md</code> (template in the solution part): who holds which key, the boundary between Terraform / GitOps / Atlantis, and three things your pipeline does NOT catch.</li>
<li>Add one risk rule of your own to <code>pipeline.mjs</code> (for example: destroying any resource needs two approvers) and prove it with one blocked run and one allowed run.</li>
</ol>

<h3>Starter code</h3>
<p>The working folder (create it anywhere; the lab touches nothing outside it):</p>
<pre><code class="language-text">labflow/
├── infra/
│   ├── main.tf
│   └── terraform.tfvars
├── .github/workflows/        (you will write these in the workflow-fixing step)
├── khoi-dau/.github/workflows/
│   ├── plan.yml              (version with deliberate flaws)
│   └── apply.yml             (version with deliberate flaws)
├── pipeline.mjs
├── kiem-workflow.mjs
└── kich-ban.mjs              (optional: runs all 17 steps at once, in the solution part)</code></pre>
<p>You need Terraform (the lab was run on 1.5.7; other versions were not tried here, so a few output lines may differ), Node 22 or later, and one <code>npm install js-yaml@4</code> inside <code>labflow/</code> for the workflow checker. On Windows, <code>pipeline.mjs</code> creates a symbolic link (symlink) and so needs suitable permission; the simplest way is to run inside WSL. If Terraform is not installed yet, follow <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>.</p>
<p>Requirement 4 and steps K13/K14 also need <code>actionlint</code>. Install it one of two ways: <code>brew install actionlint</code> (macOS, or Linux with Homebrew), or download a binary from the project release page (the <em>actionlint</em> link card at the end) and put it on your PATH. Check with <code>actionlint -version</code>. Call it with explicit file paths, for example <code>actionlint .github/workflows/plan.yml .github/workflows/apply.yml</code>, not bare: outside a Git repository it cannot find the workflow directory by itself.</p>
<div class="callout warn"><p><strong>Order of work.</strong> Step K14 of <code>kich-ban.mjs</code> reads <code>labflow/.github/workflows/</code>, the directory YOU write in Requirement 4. If it does not exist yet, the checker prints "Không thấy thư mục …" (directory not found) and exits with code 2, so K14 is red and you get 16/17. So: do Requirement 4 (write the two workflows, peeking at the solution part if needed) BEFORE the final run of <code>kich-ban.mjs</code> that should give "17/17". Running it earlier to look at K1–K13 is fine.</p></div>
<p><strong><code>infra/main.tf</code></strong> — a toy infrastructure that runs with no network and no cloud account. <code>terraform_data</code> is a built-in Terraform resource standing in for: a Cloudflare DNS record, a VPS, an R2 bucket. The bucket has <code>prevent_destroy</code> (a ban on destroying it, learned in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">lesson 3.4</a>).</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  # Lab: state là một tệp TRÊN MÁY BẠN. Lên CI thật phải đổi sang backend từ xa có khoá (bài 4.2).
  backend "local" {
    path = "../state/terraform.tfstate"
  }
}

variable "records" {
  type = map(object({
    type  = string
    value = string
    ttl   = number
  }))
}

variable "vps_image" {
  type = string
}

variable "bucket_ten" {
  type = string
}

# Đóng vai bản ghi DNS Cloudflare: terraform_data không cần provider.
resource "terraform_data" "dns" {
  for_each = var.records
  input = {
    name  = each.key
    type  = each.value.type
    value = each.value.value
    ttl   = each.value.ttl
  }
}

# Đóng vai VPS: đổi image thì phải thay máy (-/+).
resource "terraform_data" "vps" {
  triggers_replace = [var.vps_image]
}

# Đóng vai bucket R2 chứa ảnh: xoá nhầm là mất dữ liệu, nên cấm xoá.
resource "terraform_data" "bucket_anh" {
  triggers_replace = [var.bucket_ten]

  lifecycle {
    prevent_destroy = true
  }
}

output "so_ban_ghi" {
  value = length(var.records)
}</code></pre>
<p><strong><code>infra/terraform.tfvars</code></strong></p>
<pre><code class="language-hcl">vps_image  = "ubuntu-24.04"
bucket_ten = "labflow-anh"

records = {
  root = { type = "A", value = "203.0.113.10", ttl = 300 }
  www  = { type = "CNAME", value = "labflow.example", ttl = 300 }
  api  = { type = "A", value = "203.0.113.10", ttl = 300 }
}</code></pre>
<p><strong><code>pipeline.mjs</code></strong> — the small pipeline, about a hundred lines. Read it top to bottom once before running it; the explanation follows right below the code.</p>
<pre><code class="language-javascript">// pipeline.mjs — đường ống thu nhỏ: plan → duyệt → apply, chạy Terraform THẬT trên máy bạn.
// Nó đóng vai hai workflow của bài 11.1, nhưng "người duyệt" là một tệp JSON thay cho environment của GitHub.
// Dùng:  node pipeline.mjs checkout &lt;kho&gt; &lt;thư-mục-làm-việc&gt;
//        node pipeline.mjs plan     &lt;thư-mục-làm-việc&gt; &lt;tác-giả&gt;
//        node pipeline.mjs approve  &lt;thư-mục-làm-việc&gt; &lt;người-duyệt&gt;
//        node pipeline.mjs apply    &lt;thư-mục-làm-việc&gt;
// Mã thoát: 0 = xong (hoặc không có gì làm), 1 = một bước kiểm/Terraform lỗi, 3 = cổng duyệt từ chối.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ENV = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };

function tf(wd, args, extra = {}) {
  const r = spawnSync('terraform', args, { cwd: path.join(wd, 'infra'), env: { ...ENV, TF_DATA_DIR: path.join(wd, 'ra', '.terraform') }, encoding: 'utf8', ...extra });
  return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') };
}
const sha = (file) =&gt; createHash('sha256').update(readFileSync(file)).digest('hex');
const docJson = (file, dflt) =&gt; (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : dflt);
// lấy khối lỗi đầu tiên của Terraform: dòng "Error:" và vài dòng giải thích sau nó
const khoiLoi = (s, n = 10) =&gt; {
  const ls = s.split('&#92;n').map((l) =&gt; l.replace(/^[│╷╵]&#92;s?/, '').trimEnd());
  const i = ls.findIndex((l) =&gt; l.startsWith('Error:'));
  return (i &lt; 0 ? ls.slice(0, n) : ls.slice(i, i + n)).filter((l) =&gt; l.trim() !== '').join('&#92;n');
};

export function checkout(kho, wd) {
  mkdirSync(path.join(wd, 'ra'), { recursive: true });
  cpSync(path.join(kho, 'infra'), path.join(wd, 'infra'), { recursive: true });
  // state dùng chung giữa mọi bản checkout: đường dẫn "../state/..." trong backend local trỏ vào đây
  mkdirSync(path.join(kho, 'state'), { recursive: true });
  symlinkSync(path.resolve(kho, 'state'), path.join(wd, 'state'));
  console.log(&#96;[checkout] &#36;{wd} (infra/ sao từ kho, state/ trỏ vào state chung của kho)&#96;);
}

export function plan(wd, tacGia) {
  wd = path.resolve(wd);
  const ra = path.join(wd, 'ra');
  let r = tf(wd, ['init', '-input=false', '-no-color']);
  if (r.code !== 0) { console.log('[plan] init LỖI&#92;n' + r.out); return 1; }
  r = tf(wd, ['fmt', '-check', '-recursive', '-no-color']);
  if (r.code !== 0) { console.log('[plan] fmt -check ĐỎ — tệp sai định dạng:&#92;n' + (r.code === 3 ? r.out.trim() : khoiLoi(r.out))); return 1; }
  r = tf(wd, ['validate', '-no-color']);
  if (r.code !== 0) { console.log('[plan] validate ĐỎ&#92;n' + r.out.trim()); return 1; }
  r = tf(wd, ['plan', '-input=false', '-no-color', '-lock=false', '-detailed-exitcode', &#96;-out=&#36;{path.join(ra, 'tfplan')}&#96;]);
  if (r.code === 1) { console.log('[plan] terraform plan LỖI — không có tệp plan để duyệt:&#92;n' + khoiLoi(r.out)); return 1; }
  const j = JSON.parse(tf(wd, ['show', '-json', path.join(ra, 'tfplan')]).out);
  const dem = { add: 0, change: 0, replace: 0, destroy: 0 };
  for (const rc of j.resource_changes ?? []) {
    const a = rc.change.actions.join(',');
    if (a === 'create') dem.add++;
    else if (a === 'update') dem.change++;
    else if (a === 'delete,create' || a === 'create,delete') dem.replace++;
    else if (a === 'delete') dem.destroy++;
  }
  const meta = { author: tacGia, exitcode: r.code, sha256: sha(path.join(ra, 'tfplan')), ...dem, risky: dem.replace + dem.destroy &gt; 0 };
  writeFileSync(path.join(ra, 'meta.json'), JSON.stringify(meta, null, 2));
  writeFileSync(path.join(ra, 'duyet.json'), '[]'); // plan mới ⇒ mọi lượt duyệt cũ mất hiệu lực
  const nhan = { 0: 'Không có thay đổi', 2: 'Có thay đổi' }[r.code];
  const comment = ['&lt;!-- terraform-plan-comment --&gt;', &#96;### Terraform plan: &#36;{nhan}&#96;, &#96;thêm &#36;{dem.add} · sửa &#36;{dem.change} · thay thế &#36;{dem.replace} · xoá &#36;{dem.destroy}&#96;, meta.risky ? 'CẦN 2 NGƯỜI DUYỆT (có thay thế/xoá)' : 'cần 1 người duyệt', &#96;băm plan &#36;{meta.sha256.slice(0, 12)}&#96;].join('&#92;n');
  writeFileSync(path.join(ra, 'comment.md'), comment);
  console.log(comment.split('&#92;n').map((l) =&gt; '[bình luận PR] ' + l).join('&#92;n'));
  return 0;
}

export function approve(wd, nguoi) {
  wd = path.resolve(wd);
  const ra = path.join(wd, 'ra');
  const meta = docJson(path.join(ra, 'meta.json'), null);
  if (!meta) { console.log('[duyệt] chưa có plan để duyệt'); return 1; }
  const ds = docJson(path.join(ra, 'duyet.json'), []).filter((d) =&gt; d.by !== nguoi);
  ds.push({ by: nguoi, sha256: meta.sha256 }); // lượt duyệt gắn với BĂM của plan đã đọc
  writeFileSync(path.join(ra, 'duyet.json'), JSON.stringify(ds, null, 2));
  console.log(&#96;[duyệt] &#36;{nguoi} duyệt plan &#36;{meta.sha256.slice(0, 12)}&#96;);
  return 0;
}

export function apply(wd) {
  wd = path.resolve(wd);
  const ra = path.join(wd, 'ra');
  const meta = docJson(path.join(ra, 'meta.json'), null);
  if (!meta) { console.log('[apply] CHẶN — chưa có plan'); return 3; }
  if (meta.exitcode === 0) { console.log('[apply] bỏ qua — plan không có thay đổi'); return 0; }
  const bamNay = sha(path.join(ra, 'tfplan'));
  const hopLe = docJson(path.join(ra, 'duyet.json'), []).filter((d) =&gt; d.by !== meta.author &amp;&amp; d.sha256 === bamNay);
  const can = meta.risky ? 2 : 1;
  const tuDuyet = docJson(path.join(ra, 'duyet.json'), []).some((d) =&gt; d.by === meta.author);
  if (bamNay !== meta.sha256) { console.log(&#96;[apply] CHẶN — tệp plan đã bị đổi sau khi plan (băm &#36;{bamNay.slice(0, 12)} ≠ &#36;{meta.sha256.slice(0, 12)})&#96;); return 3; }
  if (hopLe.length &lt; can) {
    console.log(&#96;[apply] CHẶN — cần &#36;{can} người duyệt hợp lệ, có &#36;{hopLe.length}&#96; + (tuDuyet ? ' (tác giả tự duyệt không tính)' : ''));
    return 3;
  }
  const r = tf(wd, ['apply', '-input=false', '-no-color', '-lock-timeout=5s', path.join(ra, 'tfplan')]);
  if (r.code !== 0) { console.log('[apply] terraform apply LỖI:&#92;n' + khoiLoi(r.out, 5)); return 1; }
  console.log('[apply] ' + r.out.split('&#92;n').find((l) =&gt; l.startsWith('Apply complete')));
  const nhatKy = path.join(realpathSync(path.join(wd, 'state')), '..', 'nhat-ky.jsonl');
  appendFileSync(nhatKy, JSON.stringify({ luc: new Date().toISOString(), plan: bamNay.slice(0, 12), tacGia: meta.author, duyet: hopLe.map((d) =&gt; d.by) }) + '&#92;n');
  console.log(&#96;[nhật ký] ghi: plan &#36;{bamNay.slice(0, 12)}, tác giả &#36;{meta.author}, duyệt &#36;{hopLe.map((d) =&gt; d.by).join(' + ')}&#96;);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [lenh, a, b] = process.argv.slice(2);
  const f = { checkout: () =&gt; (checkout(a, b), 0), plan: () =&gt; plan(a, b), approve: () =&gt; approve(a, b), apply: () =&gt; apply(a) }[lenh];
  if (!f) { console.error('lệnh: checkout | plan | approve | apply'); process.exit(2); }
  process.exit(f());
}</code></pre>

<h3>Read before running: four functions, one gate</h3>
<p>The four functions play the four roles of chapter 11: <code>checkout</code> is like the <code>actions/checkout</code> step (fetch the PR's code); <code>plan</code> is the read-only plan job; <code>approve</code> is the environment's Approve button; <code>apply</code> is the apply job. Notice two details:</p>
<ul>
<li><strong>An approval is tied to the plan's hash</strong>, not to "PR number such-and-such". Running <code>plan</code> again wipes the approval list (<code>duyet.json</code> goes back to <code>[]</code>). That mirrors reality: if you change the code after approval you must be approved again, otherwise "approve first, slip in more later" becomes a back door.</li>
<li><strong><code>apply</code> asks four questions in order</strong> before calling <code>terraform apply</code>: is there a plan? does the plan change anything? does the hash still match? are there enough valid approvers? The fifth gate, "plan still fresh", is not ours: Terraform itself checks it when it receives the plan file.</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is there a plan file and metadata?</div><div class="lz-nsub">No ⇒ blocked, exit code 3.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does the plan change anything?</div><div class="lz-nsub">-detailed-exitcode = 0 ⇒ skip, exit code 0 (nothing to apply).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hash today = hash at plan time?</div><div class="lz-nsub">Different ⇒ blocked: someone (or a corrupt artifact) changed the file after the plan.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Enough valid approvers?</div><div class="lz-nsub">Valid = not the author, and approved the current hash. One is needed; two if the plan replaces or destroys something.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">terraform apply tfplan</div><div class="lz-nsub">Terraform itself refuses if the state changed since the plan ("Saved plan is stale"): exit code 1.</div></div></div>
</div>
<p><strong><code>kiem-workflow.mjs</code></strong> — the workflow design checker. It does not replace <code>actionlint</code>: <code>actionlint</code> checks GitHub Actions syntax and common mistakes; this one checks <em>how a Terraform workflow should be designed</em>.</p>
<pre><code class="language-javascript">// kiem-workflow.mjs — kiểm THIẾT KẾ của workflow Terraform (không phải cú pháp: cú pháp là việc của actionlint).
// Dùng: node kiem-workflow.mjs &lt;thư-mục-chứa-.github/workflows&gt;
// Cần: npm install js-yaml@4
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitHub thật) — đọc YAML bằng js-yaml rồi áp luật thiết kế của bài 11.1/11.2; bỏ qua mọi thứ ngoài tệp YAML');

const goc = path.join(process.argv[2] ?? '.', '.github/workflows');
const cacJob = (wf) =&gt; Object.entries(wf.jobs ?? {});
const lenhCuaJob = (job) =&gt; (job.steps ?? []).map((s) =&gt; s.run ?? '').join('&#92;n');
const dungSecret = (job, ten) =&gt; JSON.stringify(job).includes(&#96;secrets.&#36;{ten}&#96;);

const LUAT = [
  ['PR-TRIGGER', 'plan trên PR dùng pull_request, không dùng pull_request_target', (wf) =&gt;
    Object.keys(wf.on ?? {}).includes('pull_request_target') ? ['pull_request_target chạy trong ngữ cảnh của nhánh gốc (có secret, token ghi): nguy hiểm nếu job checkout mã của PR'] : []],
  ['PERM-NARROW', 'có permissions ở đầu tệp, không write-all, id-token: write chỉ ở job có environment', (wf) =&gt; {
    const l = [];
    if (!wf.permissions) l.push('thiếu permissions ở cấp workflow (mặc định rộng hơn cần)');
    if (wf.permissions === 'write-all') l.push('permissions: write-all');
    if (wf.permissions?.['id-token'] === 'write') l.push('id-token: write ở cấp workflow (mọi job đều xin được token)');
    for (const [ten, job] of cacJob(wf)) if (job.permissions?.['id-token'] === 'write' &amp;&amp; !job.environment) l.push(&#96;job &#36;{ten}: id-token: write mà không có environment&#96;);
    return l;
  }],
  ['WRITE-TOKEN-GATED', 'token ghi (CF_TOKEN_APPLY) chỉ nằm ở job có environment', (wf) =&gt;
    cacJob(wf).filter(([, j]) =&gt; dungSecret(j, 'CF_TOKEN_APPLY') &amp;&amp; !j.environment).map(([t]) =&gt; &#96;job &#36;{t} dùng CF_TOKEN_APPLY nhưng không có environment&#96;)],
  ['APPLY-NEEDS-ENV', 'job có terraform apply phải có environment', (wf) =&gt;
    cacJob(wf).filter(([, j]) =&gt; /terraform apply/.test(lenhCuaJob(j)) &amp;&amp; !j.environment).map(([t]) =&gt; &#96;job &#36;{t} chạy terraform apply mà không có environment (không có người duyệt)&#96;)],
  ['NO-AUTO-APPROVE', 'apply chỉ chạy một tệp plan, không -auto-approve', (wf) =&gt; {
    const l = [];
    for (const [t, j] of cacJob(wf)) for (const dong of lenhCuaJob(j).split('&#92;n').filter((x) =&gt; /terraform apply/.test(x))) {
      if (/-auto-approve/.test(dong)) l.push(&#96;job &#36;{t}: &#36;{dong.trim()} — dùng -auto-approve&#96;);
      else if (!/&#92;btfplan&#92;s*$/.test(dong.trim())) l.push(&#96;job &#36;{t}: "&#36;{dong.trim()}" không kết thúc bằng tệp plan&#96;);
    }
    return l;
  }],
  ['QUEUE-NOT-CANCEL', 'workflow có apply: concurrency xếp hàng, cancel-in-progress: false', (wf) =&gt; {
    const coApply = cacJob(wf).some(([, j]) =&gt; /terraform apply/.test(lenhCuaJob(j)));
    if (!coApply) return [];
    if (!wf.concurrency) return ['thiếu concurrency'];
    return wf.concurrency['cancel-in-progress'] === false ? [] : ['cancel-in-progress không phải false: huỷ lượt apply đang chạy dở là cách hỏng state'];
  }],
  ['PIN-VERSION', 'setup-terraform ghim terraform_version dạng x.y.z', (wf) =&gt; {
    const l = [];
    for (const [t, j] of cacJob(wf)) for (const s of j.steps ?? []) if (String(s.uses ?? '').startsWith('hashicorp/setup-terraform')) {
      const v = String(s.with?.terraform_version ?? '');
      if (!/^&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(v)) l.push(&#96;job &#36;{t}: terraform_version "&#36;{v || '(trống)'}" không ghim&#96;);
    }
    return l;
  }],
];

if (!existsSync(goc)) { console.log(&#96;Không thấy thư mục &#36;{goc}. Viết workflow ở đó trước (Yêu cầu 4), rồi chạy lại.&#96;); process.exit(2); }
let tong = 0;
for (const tep of readdirSync(goc).filter((f) =&gt; f.endsWith('.yml')).sort()) {
  const wf = yaml.load(readFileSync(path.join(goc, tep), 'utf8'));
  console.log(&#96;&#92;n== &#36;{tep}  (khoá cấp cao: &#36;{Object.keys(wf).join(', ')})&#96;);
  for (const [ma, mota, kiem] of LUAT) {
    const loi = kiem(wf);
    tong += loi.length;
    console.log(&#96;   &#36;{loi.length ? 'ĐỎ ' : 'xanh'} &#36;{ma.padEnd(18)} &#36;{mota}&#96;);
    for (const l of loi) console.log(&#96;        - &#36;{l}&#96;);
  }
}
console.log(&#96;&#92;nTổng vi phạm: &#36;{tong}&#96;);
process.exit(tong ? 1 : 0);</code></pre>
<p>The two workflows in <code>khoi-dau/.github/workflows/</code> carry four kinds of flaws that chapter 11 warned about (wrong trigger, broad permissions, write token in the wrong place, apply without an approver). You will find each one with the checker.</p>
<pre><code class="language-yaml">name: terraform-plan
on:
  pull_request_target:
    paths:
      - "infra/**"
permissions: write-all
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    runs-on: ubuntu-24.04
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_APPLY }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: latest
      - run: terraform init -input=false
      - run: terraform plan -input=false -no-color -out=tfplan</code></pre>
<pre><code class="language-yaml">name: terraform-apply
on:
  push:
    branches:
      - main
    paths:
      - "infra/**"
permissions:
  contents: read
  id-token: write
concurrency:
  group: tf-apply-prod
  cancel-in-progress: true
defaults:
  run:
    working-directory: infra
jobs:
  apply:
    runs-on: ubuntu-24.04
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_APPLY }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
      - run: terraform init -input=false
      - run: terraform apply -auto-approve</code></pre>

<h3>Step by step, with evidence</h3>
<p>Each step below has a block of real output, copied from a run of the scenario suite <code>kich-ban.mjs</code> (in the solution part) on the authoring machine (macOS arm64, Terraform 1.5.7, Node 26.8.1). The hashes and ordering change on every run, so your machine will print different hashes; what you compare is the <em>conclusion</em> on the last line of each block. You type by hand with four commands (stand inside <code>labflow/</code>; replace <code>work/doi-ttl</code> with any name you like):</p>
<pre><code class="language-bash">mkdir -p kho &amp;&amp; cp -r infra kho/infra &amp;&amp; cd kho
node ../pipeline.mjs checkout . work/main-1      # fetch the code
node ../pipeline.mjs plan work/main-1 cuong      # read-only plan, "cuong" is the PR author
node ../pipeline.mjs approve work/main-1 mentor  # an approver different from the author
node ../pipeline.mjs apply work/main-1           # runs only if every gate passes
# next PRs: checkout to work/NAME, edit work/NAME/infra/, plan, approve, apply
# after a successful apply, "merge" into kho, or the next checkout will plan to undo the change:
# cp work/NAME/infra/*.tf* infra/</code></pre>
<h4>Step A (K1): first build</h4>
<p>The infrastructure is empty, so the plan says "add 5". The approval gate passes because mentor differs from cuong. The toy infrastructure has exactly five resources: one VPS, one bucket, three DNS records.</p>
<div class="out">== K1. dựng lần đầu (main → hạ tầng trống)
[checkout] work/main-1 (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 5 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 6b1aa4d2996a
[duyệt] mentor duyệt plan 6b1aa4d2996a
[apply] Apply complete! Resources: 5 added, 0 changed, 0 destroyed.
[nhật ký] ghi: plan 6b1aa4d2996a, tác giả cuong, duyệt mentor
   state có: terraform_data.bucket_anh, terraform_data.dns["api"], terraform_data.dns["root"], terraform_data.dns["www"], terraform_data.vps
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<h4>Step B (K2–K5): one PR changes a TTL, three apply attempts</h4>
<p>Change the <code>ttl</code> of <code>api</code> from 300 to 60: the plan says "change 1" (the <code>~</code> symbol, in-place update, no machine replaced). Then try to apply with nobody approving; then let the author approve their own plan; finally let the mentor approve.</p>
<div class="out">== K2. PR "doi-ttl": đổi ttl của api 300 → 60 (kỳ vọng: 1 to change)
[checkout] work/doi-ttl (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 0 · sửa 1 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 0c293fb430ce
   → mã thoát 0, mong đợi 0: ĐÚNG

== K3. apply khi CHƯA ai duyệt
[apply] CHẶN — cần 1 người duyệt hợp lệ, có 0
   → mã thoát 3, mong đợi 3: ĐÚNG

== K4. tác giả tự duyệt plan của mình
[duyệt] cuong duyệt plan 0c293fb430ce
[apply] CHẶN — cần 1 người duyệt hợp lệ, có 0 (tác giả tự duyệt không tính)
   → mã thoát 3, mong đợi 3: ĐÚNG

== K5. mentor duyệt, rồi apply
[duyệt] mentor duyệt plan 0c293fb430ce
[apply] Apply complete! Resources: 0 added, 1 changed, 0 destroyed.
[nhật ký] ghi: plan 0c293fb430ce, tác giả cuong, duyệt mentor
   ttl của api trong state: 60
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<p>The first two blocks exit with code 3 ("gate refused"), not 1 ("error"): keep the two codes distinct so CI can report "waiting for a person" differently from "broken". The last line of K5 reads the state back: the <code>ttl</code> of <code>api</code> really is 60.</p>
<h4>Step C (K6): someone changes the plan file after approval</h4>
<p>The script appends one byte to <code>tfplan</code> after the mentor approves (playing a corrupt artifact or an attacker). The hash gate blocks it before Terraform even sees the file. The right way is to plan again and approve again (K6b).</p>
<div class="out">== K6. PR "them-blog": duyệt xong, có kẻ sửa tệp plan, rồi apply
[checkout] work/them-blog (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 1 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan f2f88fc50b09
[duyệt] mentor duyệt plan f2f88fc50b09
[apply] CHẶN — tệp plan đã bị đổi sau khi plan (băm 19fc9932ade0 ≠ f2f88fc50b09)
   → mã thoát 3, mong đợi 3: ĐÚNG

== K6b. cách đúng sau K6: plan lại, duyệt lại, apply
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 1 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan b320f9b476d7
[duyệt] mentor duyệt plan b320f9b476d7
[apply] Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
[nhật ký] ghi: plan b320f9b476d7, tác giả cuong, duyệt mentor
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — approving "the person", not the plan.</strong> If the approve button only records "mentor agrees with this PR", the plan can change its contents after the mentor clicks while the approval stays valid. An approval must be bound to <em>the exact plan file</em> (in the lab: a SHA-256 hash; in GitHub Actions: the hash of the artifact passed between two jobs, as in lesson 11.1). Change the plan and the approval is gone.</p></div>
<h4>Step D (K7, K7b, K8): two PRs planned from one state, and an empty plan</h4>
<p>Two teammates open two PRs at the same time, each adding one DNS record. Both plans come from the same state and both are approved. When the first PR applies, the state changes; the second PR carries an "old" plan and Terraform refuses it by itself. Do not force it: check out the new main branch, add the record again, plan again, approve again (K7b). Once main matches the infrastructure, the plan is empty and apply skips (K8).</p>
<div class="out">== K7. hai PR cùng plan từ một state, cả hai đã duyệt; apply PR đầu rồi PR sau
[checkout] work/them-docs (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[checkout] work/them-wiki (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 1 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 7a953351d0a1
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 1 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 2bba2258c2f0
[duyệt] mentor duyệt plan 7a953351d0a1
[duyệt] mentor duyệt plan 2bba2258c2f0
   -- apply PR them-docs:
[apply] Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
[nhật ký] ghi: plan 7a953351d0a1, tác giả cuong, duyệt mentor
   -- apply PR them-wiki (plan này lập từ state CŨ):
[apply] terraform apply LỖI:
Error: Saved plan is stale
The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
   → mã thoát 1, mong đợi 1: ĐÚNG

== K7b. cách đúng sau K7: checkout lại từ main mới, thêm wiki, plan lại, duyệt, apply
[checkout] work/them-wiki-2 (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 1 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 3d4607660925
[duyệt] mentor duyệt plan 3d4607660925
[apply] Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
[nhật ký] ghi: plan 3d4607660925, tác giả cuong, duyệt mentor
   → mã thoát 0, mong đợi 0: ĐÚNG

== K8. main đã khớp hạ tầng: plan rỗng thì apply bỏ qua
[checkout] work/main-2 (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Không có thay đổi
[bình luận PR] thêm 0 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 8f68fe1a3054
[apply] bỏ qua — plan không có thay đổi
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<p>The two layers against overlapping runs from lesson 11.1 do not remove this situation: workflow <code>concurrency</code> only ensures that two applies do not run at the same time, and the state lock only blocks at write time; neither knows the plan is old. The stale plan file is the third layer. Atlantis has a condition named <code>undiverged</code> (the PR branch is not behind the base branch), equivalent in purpose but not the same mechanism: the "Saved plan is stale" error at K7 comes from Terraform checking the state itself, while <code>undiverged</code> is Atlantis checking the Git branch (lesson 11.3).</p>
<h4>Step E (K9, K9b): replacing a machine needs two people</h4>
<div class="out">== K9. PR "doi-image": đổi image VPS ⇒ thay thế máy, cần 2 người duyệt; mentor duyệt trước
[checkout] work/doi-image (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 0 · sửa 0 · thay thế 1 · xoá 0
[bình luận PR] CẦN 2 NGƯỜI DUYỆT (có thay thế/xoá)
[bình luận PR] băm plan 5d1e3497a3c9
[duyệt] mentor duyệt plan 5d1e3497a3c9
[apply] CHẶN — cần 2 người duyệt hợp lệ, có 1
   → mã thoát 3, mong đợi 3: ĐÚNG

== K9b. người thứ hai (lead) duyệt rồi apply
[duyệt] lead duyệt plan 5d1e3497a3c9
[apply] Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
[nhật ký] ghi: plan 5d1e3497a3c9, tác giả cuong, duyệt mentor + lead
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<p>The plan says "replace 1", so <code>risky = true</code> and the gate asks for two people. The mentor alone is not enough. The last audit-log line records both approvers, and this is what you hand to an auditor who asks "who allowed this machine to be replaced?".</p>
<h4>Step F (K10, K11): where prevent_destroy saves you, and where it abandons you</h4>
<p>K10 renames the bucket. Because <code>triggers_replace</code> depends on the name, Terraform wants to replace the bucket (destroy then create), and <code>prevent_destroy</code> makes the plan FAIL at once, before there is anything to approve. K11 instead deletes the whole <code>resource</code> block of the bucket from <code>main.tf</code>: with the block gone, <code>prevent_destroy</code> is gone too, the plan runs happily and reports "destroy 1".</p>
<div class="out">== K10. PR "doi-ten-bucket": đổi tên bucket ⇒ phải thay bucket, prevent_destroy chặn NGAY ở plan
[checkout] work/doi-ten-bucket (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[plan] terraform plan LỖI — không có tệp plan để duyệt:
Error: Instance cannot be destroyed
  on main.tf line 43:
  43: resource "terraform_data" "bucket_anh" {
Resource terraform_data.bucket_anh has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
   → mã thoát 1, mong đợi 1: ĐÚNG

== K11. PR "xoa-khoi-bucket": xoá CẢ khối resource bucket (prevent_destroy đi theo khối) ⇒ plan qua, cổng 2 người dừng ở 1 người duyệt
[checkout] work/xoa-khoi-bucket (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 0 · sửa 0 · thay thế 0 · xoá 1
[bình luận PR] CẦN 2 NGƯỜI DUYỆT (có thay thế/xoá)
[bình luận PR] băm plan a93982f4f1c2
[duyệt] mentor duyệt plan a93982f4f1c2
[apply] CHẶN — cần 2 người duyệt hợp lệ, có 1
   → mã thoát 3, mong đợi 3: ĐÚNG</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>prevent_destroy</code> lives inside the very block you are deleting.</strong> It blocks "replace" and blocks <code>terraform destroy</code> while the block is still there, but deleting the whole block from the configuration removes the guard along with it. That is why the gate has the rule "plan has a destroy ⇒ two approvers" (K11), and why chapter 10 has a policy forbidding the deletion of resources labelled prod (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">lesson 10.4</a>). Terraform 1.7 and later has a <code>removed</code> block that detaches a resource from state without destroying it; the authoring machine is 1.5.7, so this lesson does not run it: read the documentation before using it.</p></div>
<h4>Step G (K12): bad formatting means there is no plan to approve</h4>
<div class="out">== K12. PR "lech-dinh-dang": thụt lề sai ⇒ fmt -check đỏ, không có plan để duyệt
[checkout] work/lech-dinh-dang (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[plan] fmt -check ĐỎ — tệp sai định dạng:
main.tf
   → mã thoát 1, mong đợi 1: ĐÚNG</div>
<h4>Step H (K13, K14): check the workflow ITSELF, and why actionlint is not enough</h4>
<p>Run <code>actionlint</code> on both workflow versions: both come out clean, even the one with nine design violations. Then run the design checker.</p>
<div class="out">$ actionlint .github/workflows/plan.yml .github/workflows/apply.yml   (BẢN LỜI GIẢI)
(exit 0)

$ actionlint khoi-dau/.github/workflows/plan.yml khoi-dau/.github/workflows/apply.yml   (BẢN KHỞI ĐẦU, 9 lỗi thiết kế)
(exit 0)</div>
<div class="out">== K13. kiểm thiết kế workflow BẢN KHỞI ĐẦU (có lỗi cố ý)
== apply.yml  (khoá cấp cao: name, on, permissions, concurrency, defaults, jobs)
   ĐỎ  PERM-NARROW        có permissions ở đầu tệp, không write-all, id-token: write chỉ ở job có environment
   ĐỎ  WRITE-TOKEN-GATED  token ghi (CF_TOKEN_APPLY) chỉ nằm ở job có environment
   ĐỎ  APPLY-NEEDS-ENV    job có terraform apply phải có environment
   ĐỎ  NO-AUTO-APPROVE    apply chỉ chạy một tệp plan, không -auto-approve
   ĐỎ  QUEUE-NOT-CANCEL   workflow có apply: concurrency xếp hàng, cancel-in-progress: false
== plan.yml  (khoá cấp cao: name, on, permissions, defaults, jobs)
   ĐỎ  PR-TRIGGER         plan trên PR dùng pull_request, không dùng pull_request_target
   ĐỎ  PERM-NARROW        có permissions ở đầu tệp, không write-all, id-token: write chỉ ở job có environment
   ĐỎ  WRITE-TOKEN-GATED  token ghi (CF_TOKEN_APPLY) chỉ nằm ở job có environment
   ĐỎ  PIN-VERSION        setup-terraform ghim terraform_version dạng x.y.z
Tổng vi phạm: 9
   → mã thoát 1, mong đợi 1: ĐÚNG

== K14. kiểm thiết kế workflow BẢN LỜI GIẢI
Tổng vi phạm: 0
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<p><code>actionlint</code> answers "is this workflow written correctly for GitHub?". It does not answer "should this workflow be written this way?". For example <code>permissions: write-all</code> is perfectly valid syntax. You need both layers of checking, and both run in CI against the workflow files themselves.</p>

<h3>Three-level hints</h3>
<p><strong>Level 1 (direction).</strong> For each gate ask: "if this gate did not exist, who or what would slip through?". K3 blocks forgetting to approve, K4 blocks self-approval, K6 blocks a plan changed after approval, K7 blocks an outdated plan. Write one sentence for each before reading the code.</p>
<p><strong>Level 2.</strong> The workflow checker is red in nine places. Group them by file: <code>plan.yml</code> has the wrong trigger, permissions, token and version; <code>apply.yml</code> has the wrong id-token permission, no environment, uses <code>-auto-approve</code> and cancels a running apply. Fix one rule at a time and rerun the checker after each fix.</p>
<p><strong>Level 3 (close to the solution).</strong> The apply workflow needs three linked parts: a <code>plan</code> job (read key) exports the plan file and its hash; an <code>apply</code> job declares <code>environment: production</code> and <code>needs: plan</code>, receives the write key, checks the hash, then runs <code>terraform apply</code> with the plan file name and no <code>-auto-approve</code>; <code>concurrency</code> at workflow level with <code>cancel-in-progress: false</code>. The sample files are in the solution part.</p>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Done when</th></tr></thead><tbody>
<tr><td>K1–K5 run by hand</td><td>2</td><td>Output shows "Apply complete" at K1 and K5, "CHẶN" (blocked) at K3 and K4, plus a spoken explanation of why exit code 3 differs from 1</td></tr>
<tr><td>Changed plan file and stale plan reproduced</td><td>2</td><td>You have the output of K6 and K7; fixed by planning again and approving again; no forcing flag used</td></tr>
<tr><td>Two-person rule for replace/destroy</td><td>1.5</td><td>K9 blocks at one approver and passes at two; you understand why K11 still needs this rule</td></tr>
<tr><td>Workflow at 0 violations, actionlint clean</td><td>2</td><td>Both outputs clean; no rule switched off "to go green"</td></tr>
<tr><td>Your own risk rule</td><td>1.5</td><td>One blocked run, one allowed run, with output</td></tr>
<tr><td><code>docs/pipeline.md</code></td><td>1</td><td>Key table + boundary + three things not caught (not a verbatim copy of the template)</td></tr>
</tbody></table>

<h3>What if…, and the attacker's corner</h3>
<ul>
<li><strong>What if two approvers share one account?</strong> The lab gate counts names, so different names pass. GitHub counts accounts; two people on one account are still one person. A "two people" rule only means something when identities are truly separate. GitHub has an option that stops the person who triggered the run from approving it (the environment documentation calls it preventing self-reviews: the user who initiated the deployment cannot approve that deployment, even if they are on the required-reviewers list; the label in the UI may differ, so check it when you configure).</li>
<li><strong>What if the plan file's retention expires before the approver clicks?</strong> The sample workflow keeps the artifact for one day. After that apply has no file; you rerun the workflow to get a new plan, and the approver must look again. You must never "rebuild" a plan file from a log. Also remember that the plan file holds resource and variable values in plain text, including values marked <code>sensitive</code> (that mark only hides them on display; it does not encrypt the file). An artifact can be read by everyone who can read the repository, and in a public repository that is everyone, so upload plans only in a private repository, keep <code>retention-days</code> short, and never post a whole plan as a PR comment.</li>
<li><strong>What if apply dies halfway?</strong> Terraform records the part it finished in the state; run plan again to see what remains. The state lock may stick: that belongs to a runbook (an incident handbook) in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">lesson 4.2</a>, not something the pipeline should clear by itself.</li>
<li><strong>An attacker opens a PR that edits the workflow itself.</strong> With the <code>pull_request</code> event, the workflow that runs is the version INSIDE the PR: anyone with write access can write any <code>run:</code> step. Hence the WRITE-TOKEN-GATED rule: the write token never sits at repository level, only in an environment with a reviewer and a branch rule. The 2021 Codecov incident (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">lesson 11.2</a>) is the reason.</li>
<li><strong>An attacker, or a careless person, edits <code>pipeline.mjs</code> in the same PR.</strong> The approver must read the pipeline's diff as carefully as the infrastructure's diff. On GitHub, a CODEOWNERS file (a list of people required to review given folders) can require someone from the platform team to approve the <code>.github/</code> folder.</li>
</ul>
<p><strong>What IaC blocks, and what it does NOT.</strong> This pipeline blocks: an apply nobody approved, an apply from a changed file, an apply from an old file, and a destroy that nobody saw. It does NOT block:</p>
<table><thead><tr><th>Not blocked</th><th>Why</th><th>Who blocks it</th></tr></thead><tbody>
<tr><td>An approver who nods without reading</td><td>The machine counts people, not how carefully they read</td><td>Team culture, a compact plan view, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">policy</a></td></tr>
<tr><td>Someone edits the VPS or the console by hand</td><td>The pipeline only knows what it applied (drift, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">lesson 6.2</a>)</td><td>Scheduled drift checks (lesson 12.3)</td></tr>
<tr><td>Green pipeline, dead system</td><td>Terraform says "applied", not "working". At cuongthai.com on 18/08/2026: build green, push green, swap green, yet an image on the wrong base made the API return 502 for about seven minutes</td><td>Smoke tests after apply and after deploy</td></tr>
<tr><td>A write key on a personal machine</td><td>On 10/10/2026, tests run on a personal machine with the real R2 key left junk on the production bucket (98 files cleaned by hand)</td><td>Write keys only in the environment; personal machines hold test keys only</td></tr>
</tbody></table>
<p>The 2012 Knight Capital incident is a qualitative lesson in the same direction: one of the servers was not updated like the others, and that difference lived quietly until it caused damage. A pipeline that cannot see "off" machines cannot save you; you need an extra step comparing real state with the declared one.</p>

<h3>How it works at a company</h3>
<ul>
<li><strong>A DevOps intern's first week:</strong> you usually get READ access, not apply. The first job is to read the plan in someone else's PR, line by line, especially the <code>-/+</code> and <code>-</code> lines, and ask the mentor whenever you see a replace or a destroy. That is exactly the skill this lab trains.</li>
<li>Outsourcing projects often inherit a Terraform repository someone else wrote. Read <code>.github/workflows/</code> (or <code>Jenkinsfile</code>, <code>.gitlab-ci.yml</code>, <code>azure-pipelines.yml</code>, depending on the client) BEFORE the <code>.tf</code> files: it tells you who may apply, from where, with which key. Every platform has the same three pieces as this lab: a plan step producing a file, an approval gate, and an apply step using exactly that file; learn the platform syntax in <a href="/courses/jenkins-gitlab-ci">jenkins-gitlab-ci</a> and <a href="/courses/azure-devops">azure-devops</a>.</li>
<li>Remote state with a lock, encryption and narrow read access (chapter 4); dev/staging/prod with separate state (chapter 5); no hand edits in the console because hand edits are drift (chapter 6); IaC scanning in the pipeline (chapter 10). Chapter 11 is where they all meet.</li>
<li>The general rule: nobody applies from a laptop; every change has a PR with a plan and a reviewer; the write key opens only after the gate.</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "Why not let everyone run <code>terraform apply</code> from a laptop?"</strong><br>
Model answer: a laptop holds the write key, leaves no trace of who did what, has no second person looking at the plan, and each machine has its own Terraform version and variable set. Moving apply into CI puts the key in one controlled place, gives every apply a log, and puts the plan in front of a reviewer.<br>
Follow-up: "What if CI is compromised?" → narrow, short-lived keys, in an environment with a reviewer (11.2).<br>
Common mistake: answering "because laptops are slow" or "because CI is more convenient".</p>
<p><strong>2. (Fresher) "Why must apply use exactly the plan file that was approved?"</strong><br>
Model answer: between approval and apply, the code or the state may change; if apply plans again, what runs is not what people read. With a plan file, Terraform refuses when the state has changed ("Saved plan is stale").<br>
Follow-up: "What do you do about a stale plan?" → plan again, approve again; never force it.<br>
Common mistake: using <code>-auto-approve</code> "to be fast" and assuming that having a PR is enough.</p>
<p><strong>3. (1–2 years) "Design the keys for a Terraform CI: what do plan and apply each need?"</strong><br>
Model answer: two identities. Plan needs read access only (a Cloudflare token that reads DNS, a read-only R2 key), kept at repository level because a leak is acceptable. Apply needs write access, kept in an environment with a reviewer and a branch rule. For AWS/GCP use OIDC instead of stored keys, with a tightly written <code>sub</code> string.<br>
Follow-up: "Why not one write token for every job?" → every PR from someone with write access can read it.<br>
Common mistake: forgetting that a workflow inside a PR is the PR author's code.</p>
<p><strong>4. (3+ years) "The pipeline is green but the infrastructure is still wrong: which cases, and how do you catch them?"</strong><br>
Model answer: drift from hand edits; an approver who did not read; an apply that succeeded but the service does not run; resources outside the state; a provider bug. Catch them with scheduled drift checks, policy on the plan, smoke tests after apply, and an apply log to trace back.<br>
Follow-up: "How do you measure effectiveness?" → time to detect drift, number of applies correctly stopped by the gate, number of incidents caused by hand edits.<br>
Common mistake: treating "CI green" as "done".</p>

<h3>For cuongthai.com: when is it worth it</h3>
<p>cuongthai.com today runs on one VPS with Docker Compose and the <code>deploy-nha.sh</code> script, building images on the home machine; deploys happen only through one hand-run script with a smoke test afterwards. That is a pipeline with one person sitting at both ends. It grew out of real incidents: on 03/07/2026 and 06/07/2026 two deploy flows raced each other, so it moved to one hand-run script; on 23/09/2026 the script pinned the commit SHA at the start so it would not push 26 undeployed commits by mistake.</p>
<p>For one person and one VPS the sensible level is: plan runs on the PR (read-only, posted as a comment or a summary), apply stays manual or goes through a workflow with an environment. A "two people" gate means nothing yet because there is no second person (said in lesson 11.1). You need this whole lab when: more than one person edits the infrastructure, there is a prod environment where a mistake costs money or data, or an employer wants to see that you understand the mechanism (obviously, for a DevOps intern role).</p>

<h3>🚀 Extra challenge</h3>
<ul>
<li><strong>Two applies at once.</strong> Add <code>provisioner "local-exec" { command = "sleep 3" }</code> to <code>terraform_data.vps</code>, then open two terminals and apply two different plans. Observe the state-lock error, then add <code>-lock-timeout</code> and observe the difference. Compare with lesson 11.1.</li>
<li><strong>An "after-hours" gate.</strong> Add a rule: an apply with a replace is refused from 18:00 to 08:00 unless a flag <code>--khan-cap</code> is passed with a reason. Write one blocked and one allowed scenario. The puzzle: where do you read the time from so the scenarios are repeatable?</li>
<li><strong>Tests for the gate.</strong> Plant a deliberate bug different from the two in the Practice part (for example, count the author as a valid approver) and see whether the suite goes red. If no step goes red, you are missing a scenario: add it.</li>
<li><strong>Simulate GitOps for one folder.</strong> Write a 20-line loop that pulls the repository, compares hashes, reruns <code>plan</code> periodically and prints "drifted" when the plan is not empty; compare with the reconcile loop in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-4-gitops">lesson 11.4</a>.</li>
<li><strong><code>terraform test</code>.</strong> With Terraform 1.6 or later, write a <code>.tftest.hcl</code> file asserting that changing <code>vps_image</code> produces a replacement. The authoring machine is 1.5.7 so this cannot run here; see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">lesson 10.2</a>.</li>
</ul>

<h3>🛠 Project milestone 11</h3>
<p>Work on the topic you registered in Section 0 (LabFlow or your own). Earlier milestones gave you Terraform configuration, modules, import and the chapter-10 gate; this milestone puts <code>plan</code> and <code>apply</code> into GitHub Actions. Chapter 12 will rebuild everything from zero against a stopwatch, and this pipeline is one piece of it (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">lesson 12.3</a>).</p>
<p><strong>Required</strong></p>
<ol>
<li>Two workflows, <code>plan.yml</code> and <code>apply.yml</code>, in your repository: plan on pull request, apply after merge in a job with <code>environment: production</code>, apply of the saved plan file, and <code>concurrency</code> that does not cancel a running apply (an older waiting run may be replaced by a newer one; that is fine because every run plans again from the latest <code>main</code>). <code>actionlint</code> is clean, and the design checker (or an equivalent rule set you wrote) reports 0 violations.</li>
<li>Keys in the right place: a read-only token at repository level; the write token (and the read-write R2 key, if any) in an environment with a reviewer and a branch rule for <code>main</code>. If your infrastructure has AWS or GCP, add OIDC with two identities (read for PRs, write for the environment).</li>
<li>One REAL run on a test zone or test account: open a PR changing one record, see the plan, merge, wait for approval, apply. Paste the run link or a screenshot. If you could not run it (including because your GitHub plan has no reviewers feature, see the box below), write "not run on a real machine" (do not write that it passed).</li>
<li>Your own gate: run <code>pipeline.mjs</code> (or your own version) with at least one risk rule taken from your infrastructure, with output for one block and one pass.</li>
<li><code>docs/pipeline.md</code> in three parts: a table "who holds which key" (columns: key, who can use it, what it can do, lifetime, where it is stored); the boundary "what Terraform owns, what GitOps owns, where tools like Atlantis/HCP fit"; and <strong>three things your pipeline does not catch</strong>.</li>
</ol>
<div class="callout warn"><p><strong>GitHub plan limits for environments (checked against the "Deployments and environments" page on 09/12/2026).</strong> On GitHub Free, Pro and Team, "Required reviewers" are available only for <em>public</em> repositories; private repositories need a higher plan (the page states the limit only for those three plans, so for a private repository check whether you are on Enterprise, or look under Settings → Environments). Wait timers follow the same rule, and on Free, environment secrets also exist only in public repositories. Consequence: a private repository on the Free plan will NOT show the Required reviewers box, and a <code>apply</code> job that declares <code>environment: production</code> runs straight away with nobody approving, so the "approver" gate of this lesson does not exist even though the YAML looks right. Three ways out: (1) use a public repository for the trial, with toy infrastructure and no secret values only, because artifacts and summaries of a public repository are readable by everyone (see the warning in the solution part); (2) use a plan that has the feature; (3) write "not run on a real machine", as item 3 allows. Do not write that someone approved until you have seen the Required reviewers box under Settings → Environments.</p></div>
<p><strong>Stretch (optional)</strong>: a nightly drift check with a scheduled workflow; IaC scanning with Checkov in the pull request; a "sticky" plan comment as in lesson 11.1; <code>terraform test</code> if you use Terraform 1.6 or later.</p>
<table><thead><tr><th>Topic</th><th>What this milestone is, concretely</th></tr></thead><tbody>
<tr><td>LabFlow / SWP391 project site</td><td>A PR changing a DNS record in a test zone; replacing the machine or deleting the image bucket needs two people; a DNS token valid for one zone only</td></tr>
<tr><td>Blog, portfolio</td><td>Plan on the PR for the bucket and DNS; apply on merge; one approver is enough, with the reason written in <code>docs/pipeline.md</code></td></tr>
<tr><td>Node.js API with dev and prod</td><td>Two environments, <code>dev</code> and <code>prod</code>, with separate keys; only <code>prod</code> has a reviewer; dev and prod plans use separate state</td></tr>
<tr><td>Spring Boot service</td><td>The workflow runs the application's own checks first, then plan; the gate blocks changing the database port; the write key is in the environment</td></tr>
<tr><td>Home lab</td><td>A self-hosted runner or a simulation with <code>pipeline.mjs</code>; the rule "destroying a VM needs two people"</td></tr>
<tr><td>Self-chosen</td><td>All five required items above</td></tr>
</tbody></table>
<p><strong>Done when:</strong> <code>actionlint</code> and the design checker are both clean on your workflows; you have output of one gate BLOCK and one PASS with your own rule; you have a link or a screenshot of one real PR → plan → approve → apply run (or a line saying "not run on a real machine"); <code>docs/pipeline.md</code> has all three parts. After this milestone, register your capstone project topic if you have not yet, and reread <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">lesson 12.4</a> to see how this milestone will be timed.</p>

<h3>✅ Reference solution (read only after you have tried)</h3>
<h4>The two fixed workflows</h4>
<p>Four changes to <code>plan.yml</code>: use <code>pull_request</code> instead of <code>pull_request_target</code>; <code>permissions</code> only <code>contents: read</code>; the read token <code>CF_TOKEN_PLAN</code> instead of the write token; pin <code>terraform_version: 1.5.7</code>. Six changes to <code>apply.yml</code>: drop <code>id-token: write</code> at workflow level (Cloudflare needs no OIDC; for AWS put it only in the job that has an environment); split the <code>plan</code> job (read key) from the <code>apply</code> job (write key, <code>environment: production</code>, <code>needs: plan</code>); check the hash before applying; <code>apply</code> with the plan file name; <code>cancel-in-progress: false</code>; an apply log written to the summary (the actor's name goes through an environment variable, never pasted straight into the shell command). The <code>plan</code> job also has one more step, <code>terraform show -no-color tfplan &gt;&gt; "$GITHUB_STEP_SUMMARY"</code> (explained below the files).</p>
<pre><code class="language-yaml">name: terraform-plan
on:
  pull_request:
    paths:
      - "infra/**"
permissions:
  contents: read
concurrency:
  group: tf-plan-&#36;{{ github.event.pull_request.number }}
  cancel-in-progress: true
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    runs-on: ubuntu-24.04
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_PLAN }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - run: terraform fmt -check -recursive
      - run: terraform validate
      - run: terraform plan -input=false -no-color -lock=false -out=tfplan
      - run: terraform show -no-color tfplan &gt;&gt; "$GITHUB_STEP_SUMMARY"</code></pre>
<pre><code class="language-yaml">name: terraform-apply
on:
  push:
    branches:
      - main
    paths:
      - "infra/**"
permissions:
  contents: read
concurrency:
  group: tf-apply-prod
  cancel-in-progress: false
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    runs-on: ubuntu-24.04
    outputs:
      exitcode: &#36;{{ steps.plan.outputs.exitcode }}
      sha256: &#36;{{ steps.plan.outputs.sha256 }}
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_PLAN }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - id: plan
        run: |
          set +e
          terraform plan -input=false -no-color -lock-timeout=2m -detailed-exitcode -out=tfplan
          code=$?
          set -e
          echo "exitcode=$code" &gt;&gt; "$GITHUB_OUTPUT"
          if [ "$code" -eq 1 ]; then exit 1; fi
          echo "sha256=$(sha256sum tfplan | cut -d' ' -f1)" &gt;&gt; "$GITHUB_OUTPUT"
      - run: terraform show -no-color tfplan &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - uses: actions/upload-artifact@v4
        with:
          name: tfplan
          path: infra/tfplan
          retention-days: 1
  apply:
    needs: plan
    if: needs.plan.outputs.exitcode == '2'
    runs-on: ubuntu-24.04
    environment:
      name: production
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_APPLY }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - uses: actions/download-artifact@v4
        with:
          name: tfplan
          path: infra
      - env:
          EXPECTED: &#36;{{ needs.plan.outputs.sha256 }}
        run: echo "$EXPECTED  tfplan" | sha256sum --check
      - run: terraform apply -input=false -lock-timeout=5m tfplan
      - env:
          NGUOI_BAM: &#36;{{ github.actor }}
          SHA_PLAN: &#36;{{ needs.plan.outputs.sha256 }}
        run: echo "apply plan &#36;{SHA_PLAN:0:12} bởi &#36;{NGUOI_BAM}" &gt;&gt; "$GITHUB_STEP_SUMMARY"</code></pre>
<p><strong>Why the <code>terraform show</code> step.</strong> The artifact is a binary plan file, and the person who clicks approve on the environment cannot read it. Without printing the plan to the summary they would see an Approve button with nothing to read, and "the approver reads the plan" would be just a slogan. This plan is made AFTER the merge, so it can differ from the plan on the PR (another PR merged first, or the infrastructure changed); the approver must read the plan in the summary of this very run, not rely on the old plan on the PR. One difference from the lab: the environment approval is tied to THIS run (the <code>apply</code> job of this run), not to the hash of the plan file as <code>pipeline.mjs</code> simulates; protection against the file being changed between the two jobs is the job of the hash check inside the <code>apply</code> job. The summary is also readable by anyone who can read the repository: the policy below applies to it just as to the artifact.</p>
<p><strong>About <code>cancel-in-progress: false</code>.</strong> It only means a running apply is NOT cancelled (cancelling an apply halfway is something nobody wants). By default it does not create a FIFO queue (GitHub now has a separate <code>queue: max</code> option for that): each <code>concurrency</code> group has at most one running run and one pending run; when a new run arrives, the older pending run is cancelled and the new one takes its place. That is still fine, because every run plans again from the latest <code>main</code>, so the replaced run loses no change; just do not expect every merge to produce its own apply run.</p>
<p><strong>About <code>upload-artifact</code>.</strong> The plan file holds resource and variable values in plain text, including values marked <code>sensitive</code>. An artifact can be read by everyone who can read the repository (in a public repository, everyone), so upload only in a private repository, keep <code>retention-days</code> short (the sample uses 1), and never post a whole plan as a PR comment.</p>
<p>The lab uses <code>backend "local"</code>, so the workflows above only run completely once you switch to remote state with a lock (lesson 4.2): a read-only R2 key for the plan job at repository level and a read-write R2 key in the environment, following the table in lesson 11.2. When you do that, change <code>-lock-timeout=2m</code> to <code>-lock=false</code> in the plan job of <code>apply.yml</code>, as lesson 11.2 does: a read-only key cannot write the lock, so the plan would fail. The apply job still takes the lock. That step belongs to the project milestone.</p>
<h4>The "tests for the gate" step (Practice part)</h4>
<p>This is the result of one run of the mutation script on the authoring machine: each time it copies <code>labflow/</code> to a temporary folder, edits exactly one spot of <code>pipeline.mjs</code>, and reruns the scenario suite.</p>
<div class="out">Kịch bản gốc: số người cần = meta.risky ? 2 : 1
gốc (không đột biến)   → 17/17 đúng; bước lệch: (không)
đổi 2 thành 3          → 16/17 đúng; bước lệch: K9b
đổi 2 thành 1          → 14/17 đúng; bước lệch: K9, K9b, K11</div>
<h4>The full scenario suite</h4>
<p><code>kich-ban.mjs</code> runs all 17 steps at once inside the temporary folder <code>.kich-ban/</code> (it deletes and rebuilds that folder itself, so put nothing of yours in it), and each step prints "exit code X, expected Y: ĐÚNG/SAI" (right/wrong). The summary output on the authoring machine:</p>
<div class="out">== Tổng kết
   K1   đạt
   K2   đạt
   K3   đạt
   K4   đạt
   K5   đạt
   K6   đạt
   K6b  đạt
   K7   đạt
   K7b  đạt
   K8   đạt
   K9   đạt
   K9b  đạt
   K10  đạt
   K11  đạt
   K12  đạt
   K13  đạt
   K14  đạt
   17/17 kịch bản ra đúng kết luận mong đợi
   nhật ký apply (6 dòng): 6b1aa4d2996a:mentor  0c293fb430ce:mentor  b320f9b476d7:mentor  7a953351d0a1:mentor  3d4607660925:mentor  5d1e3497a3c9:mentor+lead</div>
<pre><code class="language-javascript">// kich-ban.mjs — chạy 17 bước kiểm qua đường ống thu nhỏ (terraform THẬT), mỗi kịch bản có kết luận mong đợi.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkout, plan, approve, apply } from './pipeline.mjs';

const goc = path.dirname(fileURLToPath(import.meta.url));
const goc2 = path.join(goc, '.kich-ban'); // thư mục tạm riêng của kịch bản, xoá và dựng lại mỗi lần chạy
const kho = path.join(goc2, 'kho');
rmSync(goc2, { recursive: true, force: true });
mkdirSync(kho, { recursive: true });
cpSync(path.join(goc, 'infra'), path.join(kho, 'infra'), { recursive: true });
process.chdir(kho); // từ đây mọi đường dẫn in ra là tương đối so với kho

const ketQua = [];
const sua = (wd, tep, f) =&gt; { const p = path.join(wd, 'infra', tep); writeFileSync(p, f(readFileSync(p, 'utf8'))); };
const themBanGhi = (ten) =&gt; (s) =&gt; s.replace(/}&#92;n$/, &#96;  &#36;{ten} = { type = "CNAME", value = "labflow.example", ttl = 300 }&#92;n}&#92;n&#96;);
const gop = (wd) =&gt; { for (const t of ['main.tf', 'terraform.tfvars']) cpSync(path.join(wd, 'infra', t), path.join('infra', t)); }; // "merge"
function buoc(ma, mota, mong, f) {
  console.log(&#96;&#92;n== &#36;{ma}. &#36;{mota}&#96;);
  const code = f();
  const dung = code === mong;
  ketQua.push([ma, dung]);
  console.log(&#96;   → mã thoát &#36;{code}, mong đợi &#36;{mong}: &#36;{dung ? 'ĐÚNG' : 'SAI'}&#96;);
}
const dsState = () =&gt; execFileSync('terraform', ['state', 'list', '-state=state/terraform.tfstate'], { encoding: 'utf8', env: { ...process.env, CHECKPOINT_DISABLE: '1' } }).trim().split('&#92;n');
const trongState = (addr, truong) =&gt; JSON.parse(readFileSync('state/terraform.tfstate', 'utf8')).resources.flatMap((r) =&gt; r.instances.map((i) =&gt; ({ a: r.name + (i.index_key ? &#96;["&#36;{i.index_key}"]&#96; : ''), i }))).find((x) =&gt; x.a === addr).i.attributes[truong];

// K1 — dựng lần đầu từ main
buoc('K1', 'dựng lần đầu (main → hạ tầng trống)', 0, () =&gt; {
  checkout('.', 'work/main-1');
  let c = plan('work/main-1', 'cuong'); if (c) return c;
  approve('work/main-1', 'mentor');
  c = apply('work/main-1');
  console.log('   state có: ' + dsState().join(', '));
  return c;
});

// K2–K5 — PR đổi TTL
buoc('K2', 'PR "doi-ttl": đổi ttl của api 300 → 60 (kỳ vọng: 1 to change)', 0, () =&gt; {
  checkout('.', 'work/doi-ttl');
  sua('work/doi-ttl', 'terraform.tfvars', (s) =&gt; s.replace('api  = { type = "A", value = "203.0.113.10", ttl = 300 }', 'api  = { type = "A", value = "203.0.113.10", ttl = 60 }'));
  return plan('work/doi-ttl', 'cuong');
});
buoc('K3', 'apply khi CHƯA ai duyệt', 3, () =&gt; apply('work/doi-ttl'));
buoc('K4', 'tác giả tự duyệt plan của mình', 3, () =&gt; { approve('work/doi-ttl', 'cuong'); return apply('work/doi-ttl'); });
buoc('K5', 'mentor duyệt, rồi apply', 0, () =&gt; {
  approve('work/doi-ttl', 'mentor');
  const c = apply('work/doi-ttl'); gop('work/doi-ttl');
  console.log(&#96;   ttl của api trong state: &#36;{trongState('dns["api"]', 'input').value.ttl}&#96;);
  return c;
});

// K6 — sửa tệp plan sau khi đã duyệt
buoc('K6', 'PR "them-blog": duyệt xong, có kẻ sửa tệp plan, rồi apply', 3, () =&gt; {
  checkout('.', 'work/them-blog');
  sua('work/them-blog', 'terraform.tfvars', themBanGhi('blog'));
  plan('work/them-blog', 'cuong'); approve('work/them-blog', 'mentor');
  appendFileSync('work/them-blog/ra/tfplan', 'x'); // kẻ xấu / lỗi artifact: đổi 1 byte sau khi duyệt
  return apply('work/them-blog');
});
buoc('K6b', 'cách đúng sau K6: plan lại, duyệt lại, apply', 0, () =&gt; {
  plan('work/them-blog', 'cuong'); approve('work/them-blog', 'mentor');
  const c = apply('work/them-blog'); gop('work/them-blog'); return c;
});

// K7 — hai PR cùng plan từ một state: plan ôi
buoc('K7', 'hai PR cùng plan từ một state, cả hai đã duyệt; apply PR đầu rồi PR sau', 1, () =&gt; {
  checkout('.', 'work/them-docs'); sua('work/them-docs', 'terraform.tfvars', themBanGhi('docs'));
  checkout('.', 'work/them-wiki'); sua('work/them-wiki', 'terraform.tfvars', themBanGhi('wiki'));
  plan('work/them-docs', 'cuong'); plan('work/them-wiki', 'cuong');
  approve('work/them-docs', 'mentor'); approve('work/them-wiki', 'mentor');
  console.log('   -- apply PR them-docs:'); apply('work/them-docs'); gop('work/them-docs');
  console.log('   -- apply PR them-wiki (plan này lập từ state CŨ):');
  return apply('work/them-wiki');
});
buoc('K7b', 'cách đúng sau K7: checkout lại từ main mới, thêm wiki, plan lại, duyệt, apply', 0, () =&gt; {
  checkout('.', 'work/them-wiki-2'); sua('work/them-wiki-2', 'terraform.tfvars', themBanGhi('wiki'));
  plan('work/them-wiki-2', 'cuong'); approve('work/them-wiki-2', 'mentor');
  const c = apply('work/them-wiki-2'); gop('work/them-wiki-2'); return c;
});

// K8 — không có gì để làm
buoc('K8', 'main đã khớp hạ tầng: plan rỗng thì apply bỏ qua', 0, () =&gt; {
  checkout('.', 'work/main-2'); plan('work/main-2', 'cuong'); return apply('work/main-2');
});

// K9 — thay máy: cần hai người
buoc('K9', 'PR "doi-image": đổi image VPS ⇒ thay thế máy, cần 2 người duyệt; mentor duyệt trước', 3, () =&gt; {
  checkout('.', 'work/doi-image');
  sua('work/doi-image', 'terraform.tfvars', (s) =&gt; s.replace('"ubuntu-24.04"', '"debian-13"   '.trim()));
  plan('work/doi-image', 'cuong'); approve('work/doi-image', 'mentor');
  return apply('work/doi-image');
});
buoc('K9b', 'người thứ hai (lead) duyệt rồi apply', 0, () =&gt; {
  approve('work/doi-image', 'lead'); const c = apply('work/doi-image'); gop('work/doi-image'); return c;
});

// K10 — prevent_destroy chặn ở bước plan
buoc('K10', 'PR "doi-ten-bucket": đổi tên bucket ⇒ phải thay bucket, prevent_destroy chặn NGAY ở plan', 1, () =&gt; {
  checkout('.', 'work/doi-ten-bucket');
  sua('work/doi-ten-bucket', 'terraform.tfvars', (s) =&gt; s.replace('"labflow-anh"', '"labflow-anh-v2"'));
  return plan('work/doi-ten-bucket', 'cuong');
});

// K11 — xoá cả khối: prevent_destroy biến mất cùng khối
buoc('K11', 'PR "xoa-khoi-bucket": xoá CẢ khối resource bucket (prevent_destroy đi theo khối) ⇒ plan qua, cổng 2 người dừng ở 1 người duyệt', 3, () =&gt; {
  checkout('.', 'work/xoa-khoi-bucket');
  sua('work/xoa-khoi-bucket', 'main.tf', (s) =&gt; s.replace(/# Đóng vai bucket R2[&#92;s&#92;S]*?&#92;n}&#92;n&#92;n/, ''));
  plan('work/xoa-khoi-bucket', 'cuong'); approve('work/xoa-khoi-bucket', 'mentor');
  return apply('work/xoa-khoi-bucket');
});

// K12 — fmt
buoc('K12', 'PR "lech-dinh-dang": thụt lề sai ⇒ fmt -check đỏ, không có plan để duyệt', 1, () =&gt; {
  checkout('.', 'work/lech-dinh-dang');
  sua('work/lech-dinh-dang', 'main.tf', (s) =&gt; s.replace('  type = string&#92;n}&#92;n&#92;nvariable "bucket_ten"', '      type = string&#92;n}&#92;n&#92;nvariable "bucket_ten"'));
  return plan('work/lech-dinh-dang', 'cuong');
});

// K13–K14 — kiểm thiết kế workflow
const kiemWf = (thuMuc) =&gt; spawnSync('node', [path.join(goc, 'kiem-workflow.mjs'), thuMuc], { encoding: 'utf8' });
buoc('K13', 'kiểm thiết kế workflow BẢN KHỞI ĐẦU (có lỗi cố ý)', 1, () =&gt; { const r = kiemWf(path.join(goc, 'khoi-dau')); console.log(r.stdout.split('&#92;n').filter((l) =&gt; /^&#92;s+ĐỎ|^==|Tổng/.test(l)).join('&#92;n')); return r.status; });
buoc('K14', 'kiểm thiết kế workflow BẢN LỜI GIẢI', 0, () =&gt; { const r = kiemWf(goc); console.log(r.stdout.split('&#92;n').filter((l) =&gt; /Tổng/.test(l)).join('&#92;n')); return r.status; });

console.log('&#92;n== Tổng kết');
for (const [ma, dung] of ketQua) console.log(&#96;   &#36;{ma.padEnd(4)} &#36;{dung ? 'đạt' : 'LỆCH'}&#96;);
console.log(&#96;   &#36;{ketQua.filter((k) =&gt; k[1]).length}/&#36;{ketQua.length} kịch bản ra đúng kết luận mong đợi&#96;);
console.log('   nhật ký apply (' + readFileSync('nhat-ky.jsonl', 'utf8').trim().split('&#92;n').length + ' dòng): ' + readFileSync('nhat-ky.jsonl', 'utf8').trim().split('&#92;n').map((l) =&gt; { const j = JSON.parse(l); return &#96;&#36;{j.plan}:&#36;{j.duyet.join('+')}&#96;; }).join('  '));</code></pre>
<h4><code>docs/pipeline.md</code> (template, adapt to your infrastructure)</h4>
<table><thead><tr><th>Key</th><th>Who can use it</th><th>What it can do</th><th>Lifetime</th><th>Stored in</th></tr></thead><tbody>
<tr><td>CF_TOKEN_PLAN</td><td>Every job in the repository (including PR jobs)</td><td>Read DNS and zone of the test zone</td><td>90 days</td><td>Repository secret</td></tr>
<tr><td>CF_TOKEN_APPLY</td><td>Only the apply job, after the approver clicks</td><td>Edit DNS of exactly one zone</td><td>90 days</td><td>Secret of the production environment</td></tr>
<tr><td>R2 keys for state</td><td>Read: plan job; read-write: apply job</td><td>Read/write one state bucket</td><td>Has an expiry</td><td>Repository level (read), environment (write)</td></tr>
</tbody></table>
<table><thead><tr><th>Layer</th><th>Owner</th><th>Why</th></tr></thead><tbody>
<tr><td>VPS, DNS, bucket</td><td>Terraform through this pipeline</td><td>Changes slowly, needs a plan and an approver</td></tr>
<tr><td>Machine configuration (SSH, Docker, nginx)</td><td>Ansible (chapters 7–8)</td><td>Configuration inside the machine, not provisioning</td></tr>
<tr><td>Applications inside a Kubernetes cluster (if any)</td><td>GitOps (Argo CD/Flux), lessons 11.4 and 11.5</td><td>Changes often; the reconciler pulls from Git, the cluster key never leaves the cluster</td></tr>
<tr><td>Running plan/apply from PR comments, many people</td><td>Atlantis or HCP Terraform (lesson 11.3), when people step on each other</td><td>Per-directory locks, auditable apply conditions</td></tr>
</tbody></table>
<p>Three things the pipeline does not catch, as ideas for you: (1) hand edits on the VPS or the Cloudflare dashboard after an apply; (2) an approver who nods without reading; (3) an application that dies after a green apply. For each, write "who catches it": scheduled drift checks, policy and plan reading, smoke tests.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do Requirement 4 first (<code>labflow/.github/workflows/</code> must exist). Then inside <code>labflow/</code>, run <code>node kich-ban.mjs</code> once and read the summary line (you need "17/17 kịch bản ra đúng kết luận mong đợi", i.e. all scenarios as expected; without the workflow directory K14 is red and you get 16/17).</li>
<li>Open <code>pipeline.mjs</code>, change <code>meta.risky ? 2 : 1</code> to <code>meta.risky ? 3 : 1</code>, and rerun <code>kich-ban.mjs</code>. Write down the step marked LỆCH (off) and explain why.</li>
<li>Revert, then change it to <code>meta.risky ? 1 : 1</code> (the gate no longer asks for two people) and rerun. Write down the steps marked LỆCH.</li>
<li>Revert. Back up first: <code>cp -r khoi-dau khoi-dau.bak</code>. Run <code>node kiem-workflow.mjs khoi-dau</code>, fix exactly one rule in <code>khoi-dau/.github/workflows/apply.yml</code>, and rerun to see the violation count drop. Then restore <code>khoi-dau/</code> from the backup (if you leave the edited copy, K13 and the "9 violations" figure in later runs will be off).</li>
</ol>
<p><strong>Done when:</strong> in step 2 you name the off step (on the authoring machine it is K9b: only two approvers exist but the gate asks for three) and in step 3 you name three off steps (K9, K9b, K11: the gate lets through what it should block; K9b is off as well because the machine was already replaced at K9). The numbers from one run on the authoring machine are in the solution part; the result of step 4 is a violation count below 9.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">pull request (PR)</span><span class="v">A proposal to merge changes into the main branch so others can review and approve first.</span></div>
<div class="kv"><span class="k">approval gate</span><span class="v">The point where a pipeline stops and waits for a real person to say yes before continuing.</span></div>
<div class="kv"><span class="k">plan file</span><span class="v">The saved estimate; apply executes exactly the contents of that file.</span></div>
<div class="kv"><span class="k">stale plan</span><span class="v">A plan file made from a state that has changed since; Terraform refuses it.</span></div>
<div class="kv"><span class="k">checksum / SHA-256</span><span class="v">A file's fingerprint; change one byte and the hash changes.</span></div>
<div class="kv"><span class="k">least privilege</span><span class="v">Each key is enough for one job, one scope, one lifetime.</span></div>
<div class="kv"><span class="k">audit log</span><span class="v">A record of who did what and when; answers "who allowed this machine to be replaced?".</span></div>
<div class="kv"><span class="k">smoke test</span><span class="v">A few calls to core routes after a deployment to learn whether the system is alive.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A good pipeline turns "remember to be careful" into rules a machine can check: six gates, each stopping one kind of incident, proven by output rather than by words.</li>
<li>An approval must be bound to the exact plan file (the hash), and running plan again invalidates every earlier approval.</li>
<li>Exit code 3 ("gate refused") differs from exit code 1 ("error"): CI must tell "waiting for a person" apart from "broken".</li>
<li>A plan with a replace or a destroy needs two people; <code>prevent_destroy</code> does not help when you delete the whole block from the configuration.</li>
<li><code>actionlint</code> checks syntax and the design checker checks choices; you need both, and both are a simulation or a static check, not a substitute for one real run.</li>
<li>The pipeline cannot catch hand edits, an approver who nods, or a service that dies after a green apply: you need drift checks, policy and smoke tests.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">terraform plan — official CLI page</span><span class="lc-sub">The exact meaning of -out, -detailed-exitcode and -lock-timeout; read it to understand the 0/1/2 exit codes that gate 2 uses.</span></span></a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">GitHub Actions — secure use</span><span class="lc-sub">Why pull_request_target and broad permissions are risky, how to narrow permissions and pin actions.</span></span></a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener"><span class="lc-ico">🔍</span><span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">The workflow syntax checker used in the lab: how to install it, which rules it checks and what it does not check.</span></span></a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener"><span class="lc-ico">🗄️</span><span class="lc-body"><span class="lc-title">Terraform state</span><span class="lc-sub">Why a plan file that embeds state must be protected, and how a changed state makes a plan stale.</span></span></a>
<a class="link-card" href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci"><span class="lc-ico">🔁</span><span class="lc-body"><span class="lc-title">Lesson 11.1 — Plan on PR, apply on merge with approval</span><span class="lc-sub">The origin of the two workflows in this lab; reread "exactly the approved plan" while doing K6 and K7.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.6 · Lab chương 11 + Mốc dự án 11</span>
<h2>Một đường ống từ pull request tới apply: sáu cửa, mười bảy bước thử, và bằng chứng rằng nó chặn đúng chỗ</h2>
<p class="lead">Bạn ghép năm bài của chương 11 thành một đường ống thu nhỏ chạy Terraform THẬT ngay trên máy mình: plan chỉ-đọc, người duyệt phải khác tác giả, apply đúng cái tệp plan đã duyệt, và workflow GitHub Actions bị kiểm cả về thiết kế. Làm xong, bạn có bằng chứng bằng output (không phải niềm tin) rằng mỗi cửa chặn đúng việc nó sinh ra để chặn.</p>

<h3>Bối cảnh: tuần thứ hai thực tập, một PR "chỉ đổi một chuỗi"</h3>
<p>Bạn đang OJT ở một dự án outsourcing. Khách đã có sẵn một repo Terraform, và mọi thay đổi hạ tầng đi qua pull request (PR, yêu cầu gộp mã vào nhánh chính). Tuần thứ hai, một bạn trong nhóm mở PR sửa đúng một dòng: <code>vps_image</code> đổi từ <code>"ubuntu-24.04"</code> sang tên khác. Diff (phần khác biệt) dài đúng một dòng, trông vô hại. Anh mentor hỏi bạn: "Em đọc plan chưa? Dòng này làm gì với cái máy chủ?"</p>
<p>Câu trả lời nằm ở hai ký hiệu <code>-/+</code> trong plan: máy bị XOÁ rồi DỰNG LẠI. Một đường ống tốt không bắt cả nhóm phải nhớ "nhớ đọc kỹ nhé". Nó biến lời nhắc đó thành luật mà máy kiểm được: <em>thay máy thì cần hai người duyệt</em>. Bạn sẽ thấy đúng luật này ở bước K9 phía dưới.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">Environment, và CON NGƯỜI như một biện pháp kiểm soát</a>: environment (môi trường triển khai) của GitHub có thể đòi người duyệt trước khi job chạy và trước khi job nhìn thấy secret. Chương 11 dùng ý đó cho Terraform; lab này kiểm xem bạn đã lắp nó đúng chưa. OIDC (đổi danh tính của job lấy phiên ngắn hạn, khỏi lưu khoá) đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">bài 6.3</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-6-oidc">bài 1.6 của cloud-aws</a>.</p></div>

<h3>Bản đồ: năm bài chương 11 nằm ở đâu trong lab</h3>
<table><thead><tr><th>Bài</th><th>Ý cốt lõi</th><th>Chứng minh bằng</th></tr></thead><tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1 Plan trên PR, apply khi merge có duyệt</a></td><td>plan chỉ-đọc thành tệp; apply đúng tệp đó; tệp ôi bị từ chối; plan rỗng thì bỏ qua</td><td>K2–K8</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2 Chìa khoá trong CI</a></td><td>khoá ghi chỉ mở sau cổng; khoá đọc ở cấp kho; không <code>id-token: write</code> bừa</td><td>K13–K14</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3 Atlantis và HCP Terraform</a></td><td>điều kiện apply (đã duyệt), plan lỗi thời do PR khác merge trước</td><td>K4, K7 (đối chiếu)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-4-gitops">11.4 GitOps</a></td><td>kéo thay vì đẩy; Git là nguồn sự thật cho cụm</td><td><code>docs/pipeline.md</code> (Mốc 11)</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-5-terraform-kubernetes">11.5 Terraform trong cụm</a></td><td>mỗi tầng một chủ: Terraform giữ cụm, GitOps giữ ứng dụng</td><td><code>docs/pipeline.md</code> (Mốc 11)</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Đọc được và chạy được</span><span class="lz-d">fmt -check, validate, plan thành tệp. Lỗi ở đây: không có tệp plan nào để duyệt (K10, K12).</span></div>
<div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">Có gì để làm không?</span><span class="lz-d">plan rỗng (mã 0) thì apply bỏ qua, khỏi làm phiền ai (K8).</span></div>
<div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">Tệp plan còn nguyên</span><span class="lz-d">Băm SHA-256 lúc apply phải bằng băm lúc plan và lúc duyệt (K6).</span></div>
<div class="lz-step"><span class="lz-k">Cửa 4</span><span class="lz-t">Người duyệt hợp lệ</span><span class="lz-d">Khác tác giả; một người, hai người nếu plan có thay thế/xoá (K3, K4, K9, K11).</span></div>
<div class="lz-step"><span class="lz-k">Cửa 5</span><span class="lz-t">Tệp plan còn tươi</span><span class="lz-d">Terraform từ chối plan lập từ một state đã bị ai đó đổi (K7).</span></div>
<div class="lz-step"><span class="lz-k">Cửa 6</span><span class="lz-t">Nhật ký</span><span class="lz-d">Mỗi lần apply ghi: plan nào, ai viết, ai duyệt.</span></div>
</div>
<p>Thứ tự các cửa ở đây là thứ tự chạy trong hàm <code>apply</code> (và trong sơ đồ "Đọc trước khi chạy" bên dưới): kiểm băm trước, hỏi người duyệt sau, vì kiểm băm rẻ và nếu tệp đã bị đổi thì lượt duyệt nào cũng vô nghĩa.</p>
<div class="callout warn"><p><strong>Ba loại nội dung trong bài này (đọc kỹ để khỏi nhầm).</strong> (1) <em>Chạy thật ở máy soạn</em>: mọi lệnh <code>terraform</code> (fmt, validate, plan, apply, lỗi <code>prevent_destroy</code>, lỗi plan ôi) và <code>actionlint</code>, ra output thật. (2) <em>Mô phỏng bằng Node</em>: "người duyệt" là một tệp JSON thay cho environment của GitHub; "băm" thay cho artifact; <code>kiem-workflow.mjs</code> đọc YAML và áp luật thiết kế của bài 11.1/11.2. Output của nó mở đầu bằng dòng <code>MÔ PHỎNG (không phải GitHub thật)</code>. Nó KHÔNG thay cho GitHub: không có runner, không có secret thật, không có hàng đợi concurrency. (3) <em>Chưa chạy trong bài</em>: workflow thật trên GitHub, token Cloudflare thật. Phần đó nằm ở Mốc dự án 11, bạn làm với zone thử của mình.</p></div>

<h3>Yêu cầu</h3>
<ol>
<li>Dựng thư mục <code>labflow/</code> từ các tệp ở "Mã khởi đầu", chạy được bước K1 (dựng hạ tầng lần đầu) bằng tay, đủ bốn lệnh <code>checkout</code>, <code>plan</code>, <code>approve</code>, <code>apply</code>.</li>
<li>Tái hiện và giải thích bằng lời MỘT lý do cho mỗi cửa chặn: chưa duyệt, tự duyệt, tệp plan bị đổi, plan ôi, cần hai người.</li>
<li>Chữa đúng một tình huống "plan ôi": không ép apply, mà checkout lại, plan lại, duyệt lại.</li>
<li>Sửa hai workflow ở <code>khoi-dau/</code> cho đến khi <code>kiem-workflow.mjs</code> báo 0 vi phạm <em>và</em> <code>actionlint</code> vẫn sạch.</li>
<li>Viết <code>docs/pipeline.md</code> (mẫu ở phần lời giải): ai cầm chìa khoá nào, ranh giới Terraform / GitOps / Atlantis, và ba điều đường ống của bạn KHÔNG bắt được.</li>
<li>Thêm vào <code>pipeline.mjs</code> một luật rủi ro của riêng bạn (ví dụ: xoá bất kỳ tài nguyên nào cần hai người) và chứng minh bằng một lần chạy chặn, một lần cho qua.</li>
</ol>

<h3>Mã khởi đầu</h3>
<p>Thư mục làm việc (bạn tự tạo, đặt ở đâu cũng được; lab không chạm gì ngoài nó):</p>
<pre><code class="language-text">labflow/
├── infra/
│   ├── main.tf
│   └── terraform.tfvars
├── .github/workflows/        (bạn sẽ viết ở bước sửa workflow)
├── khoi-dau/.github/workflows/
│   ├── plan.yml              (bản có lỗi cố ý)
│   └── apply.yml             (bản có lỗi cố ý)
├── pipeline.mjs
├── kiem-workflow.mjs
└── kich-ban.mjs              (tuỳ chọn: chạy cả 17 bước một lần, ở phần lời giải)</code></pre>
<p>Cần Terraform (lab được chạy bằng 1.5.7; bản khác chưa được thử ở đây nên output có thể khác vài dòng), Node 22 trở lên, và một lần <code>npm install js-yaml@4</code> trong thư mục <code>labflow/</code> cho bộ kiểm workflow. Trên Windows, <code>pipeline.mjs</code> tạo liên kết tượng trưng (symlink) nên cần quyền phù hợp; cách đơn giản là chạy trong WSL. Chưa cài Terraform thì làm theo <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>.</p>
<p>Yêu cầu 4 và bước K13/K14 cần thêm <code>actionlint</code>. Cài bằng một trong hai cách: <code>brew install actionlint</code> (macOS, Linux có Homebrew), hoặc tải tệp nhị phân ở trang phát hành của dự án (link-card <em>actionlint</em> cuối bài) rồi đặt vào PATH. Kiểm: <code>actionlint -version</code>. Hãy gọi nó bằng đường dẫn tệp, ví dụ <code>actionlint .github/workflows/plan.yml .github/workflows/apply.yml</code>, đừng chạy trần: ngoài một kho Git nó không tự dò ra thư mục workflow.</p>
<div class="callout warn"><p><strong>Thứ tự làm.</strong> Bước K14 của <code>kich-ban.mjs</code> đọc <code>labflow/.github/workflows/</code>, thư mục BẠN viết ở Yêu cầu 4. Nếu chưa viết, bộ kiểm in "Không thấy thư mục …" và thoát mã 2, nên K14 đỏ và bạn chỉ được 16/17. Vì vậy: làm Yêu cầu 4 (viết hai workflow, tham khảo phần lời giải khi cần) TRƯỚC khi chạy <code>kich-ban.mjs</code> lần cuối để lấy "17/17". Chạy sớm hơn để xem các bước K1–K13 thì vẫn được.</p></div>
<p><strong><code>infra/main.tf</code></strong> — hạ tầng đồ chơi, chạy không cần mạng, không cần tài khoản cloud. <code>terraform_data</code> là tài nguyên dựng sẵn của Terraform, đóng vai: bản ghi DNS Cloudflare, VPS, bucket R2. Bucket có <code>prevent_destroy</code> (cấm xoá, đã học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-3-4-lifecycle">bài 3.4</a>).</p>
<pre><code class="language-hcl">terraform {
  required_version = "&gt;= 1.5.0"

  # Lab: state là một tệp TRÊN MÁY BẠN. Lên CI thật phải đổi sang backend từ xa có khoá (bài 4.2).
  backend "local" {
    path = "../state/terraform.tfstate"
  }
}

variable "records" {
  type = map(object({
    type  = string
    value = string
    ttl   = number
  }))
}

variable "vps_image" {
  type = string
}

variable "bucket_ten" {
  type = string
}

# Đóng vai bản ghi DNS Cloudflare: terraform_data không cần provider.
resource "terraform_data" "dns" {
  for_each = var.records
  input = {
    name  = each.key
    type  = each.value.type
    value = each.value.value
    ttl   = each.value.ttl
  }
}

# Đóng vai VPS: đổi image thì phải thay máy (-/+).
resource "terraform_data" "vps" {
  triggers_replace = [var.vps_image]
}

# Đóng vai bucket R2 chứa ảnh: xoá nhầm là mất dữ liệu, nên cấm xoá.
resource "terraform_data" "bucket_anh" {
  triggers_replace = [var.bucket_ten]

  lifecycle {
    prevent_destroy = true
  }
}

output "so_ban_ghi" {
  value = length(var.records)
}</code></pre>
<p><strong><code>infra/terraform.tfvars</code></strong></p>
<pre><code class="language-hcl">vps_image  = "ubuntu-24.04"
bucket_ten = "labflow-anh"

records = {
  root = { type = "A", value = "203.0.113.10", ttl = 300 }
  www  = { type = "CNAME", value = "labflow.example", ttl = 300 }
  api  = { type = "A", value = "203.0.113.10", ttl = 300 }
}</code></pre>
<p><strong><code>pipeline.mjs</code></strong> — đường ống thu nhỏ, khoảng một trăm dòng. Đọc nó từ trên xuống một lượt trước khi chạy; phần giải thích ngay dưới mã.</p>
<pre><code class="language-javascript">// pipeline.mjs — đường ống thu nhỏ: plan → duyệt → apply, chạy Terraform THẬT trên máy bạn.
// Nó đóng vai hai workflow của bài 11.1, nhưng "người duyệt" là một tệp JSON thay cho environment của GitHub.
// Dùng:  node pipeline.mjs checkout &lt;kho&gt; &lt;thư-mục-làm-việc&gt;
//        node pipeline.mjs plan     &lt;thư-mục-làm-việc&gt; &lt;tác-giả&gt;
//        node pipeline.mjs approve  &lt;thư-mục-làm-việc&gt; &lt;người-duyệt&gt;
//        node pipeline.mjs apply    &lt;thư-mục-làm-việc&gt;
// Mã thoát: 0 = xong (hoặc không có gì làm), 1 = một bước kiểm/Terraform lỗi, 3 = cổng duyệt từ chối.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ENV = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };

function tf(wd, args, extra = {}) {
  const r = spawnSync('terraform', args, { cwd: path.join(wd, 'infra'), env: { ...ENV, TF_DATA_DIR: path.join(wd, 'ra', '.terraform') }, encoding: 'utf8', ...extra });
  return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? '') };
}
const sha = (file) =&gt; createHash('sha256').update(readFileSync(file)).digest('hex');
const docJson = (file, dflt) =&gt; (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : dflt);
// lấy khối lỗi đầu tiên của Terraform: dòng "Error:" và vài dòng giải thích sau nó
const khoiLoi = (s, n = 10) =&gt; {
  const ls = s.split('&#92;n').map((l) =&gt; l.replace(/^[│╷╵]&#92;s?/, '').trimEnd());
  const i = ls.findIndex((l) =&gt; l.startsWith('Error:'));
  return (i &lt; 0 ? ls.slice(0, n) : ls.slice(i, i + n)).filter((l) =&gt; l.trim() !== '').join('&#92;n');
};

export function checkout(kho, wd) {
  mkdirSync(path.join(wd, 'ra'), { recursive: true });
  cpSync(path.join(kho, 'infra'), path.join(wd, 'infra'), { recursive: true });
  // state dùng chung giữa mọi bản checkout: đường dẫn "../state/..." trong backend local trỏ vào đây
  mkdirSync(path.join(kho, 'state'), { recursive: true });
  symlinkSync(path.resolve(kho, 'state'), path.join(wd, 'state'));
  console.log(&#96;[checkout] &#36;{wd} (infra/ sao từ kho, state/ trỏ vào state chung của kho)&#96;);
}

export function plan(wd, tacGia) {
  wd = path.resolve(wd);
  const ra = path.join(wd, 'ra');
  let r = tf(wd, ['init', '-input=false', '-no-color']);
  if (r.code !== 0) { console.log('[plan] init LỖI&#92;n' + r.out); return 1; }
  r = tf(wd, ['fmt', '-check', '-recursive', '-no-color']);
  if (r.code !== 0) { console.log('[plan] fmt -check ĐỎ — tệp sai định dạng:&#92;n' + (r.code === 3 ? r.out.trim() : khoiLoi(r.out))); return 1; }
  r = tf(wd, ['validate', '-no-color']);
  if (r.code !== 0) { console.log('[plan] validate ĐỎ&#92;n' + r.out.trim()); return 1; }
  r = tf(wd, ['plan', '-input=false', '-no-color', '-lock=false', '-detailed-exitcode', &#96;-out=&#36;{path.join(ra, 'tfplan')}&#96;]);
  if (r.code === 1) { console.log('[plan] terraform plan LỖI — không có tệp plan để duyệt:&#92;n' + khoiLoi(r.out)); return 1; }
  const j = JSON.parse(tf(wd, ['show', '-json', path.join(ra, 'tfplan')]).out);
  const dem = { add: 0, change: 0, replace: 0, destroy: 0 };
  for (const rc of j.resource_changes ?? []) {
    const a = rc.change.actions.join(',');
    if (a === 'create') dem.add++;
    else if (a === 'update') dem.change++;
    else if (a === 'delete,create' || a === 'create,delete') dem.replace++;
    else if (a === 'delete') dem.destroy++;
  }
  const meta = { author: tacGia, exitcode: r.code, sha256: sha(path.join(ra, 'tfplan')), ...dem, risky: dem.replace + dem.destroy &gt; 0 };
  writeFileSync(path.join(ra, 'meta.json'), JSON.stringify(meta, null, 2));
  writeFileSync(path.join(ra, 'duyet.json'), '[]'); // plan mới ⇒ mọi lượt duyệt cũ mất hiệu lực
  const nhan = { 0: 'Không có thay đổi', 2: 'Có thay đổi' }[r.code];
  const comment = ['&lt;!-- terraform-plan-comment --&gt;', &#96;### Terraform plan: &#36;{nhan}&#96;, &#96;thêm &#36;{dem.add} · sửa &#36;{dem.change} · thay thế &#36;{dem.replace} · xoá &#36;{dem.destroy}&#96;, meta.risky ? 'CẦN 2 NGƯỜI DUYỆT (có thay thế/xoá)' : 'cần 1 người duyệt', &#96;băm plan &#36;{meta.sha256.slice(0, 12)}&#96;].join('&#92;n');
  writeFileSync(path.join(ra, 'comment.md'), comment);
  console.log(comment.split('&#92;n').map((l) =&gt; '[bình luận PR] ' + l).join('&#92;n'));
  return 0;
}

export function approve(wd, nguoi) {
  wd = path.resolve(wd);
  const ra = path.join(wd, 'ra');
  const meta = docJson(path.join(ra, 'meta.json'), null);
  if (!meta) { console.log('[duyệt] chưa có plan để duyệt'); return 1; }
  const ds = docJson(path.join(ra, 'duyet.json'), []).filter((d) =&gt; d.by !== nguoi);
  ds.push({ by: nguoi, sha256: meta.sha256 }); // lượt duyệt gắn với BĂM của plan đã đọc
  writeFileSync(path.join(ra, 'duyet.json'), JSON.stringify(ds, null, 2));
  console.log(&#96;[duyệt] &#36;{nguoi} duyệt plan &#36;{meta.sha256.slice(0, 12)}&#96;);
  return 0;
}

export function apply(wd) {
  wd = path.resolve(wd);
  const ra = path.join(wd, 'ra');
  const meta = docJson(path.join(ra, 'meta.json'), null);
  if (!meta) { console.log('[apply] CHẶN — chưa có plan'); return 3; }
  if (meta.exitcode === 0) { console.log('[apply] bỏ qua — plan không có thay đổi'); return 0; }
  const bamNay = sha(path.join(ra, 'tfplan'));
  const hopLe = docJson(path.join(ra, 'duyet.json'), []).filter((d) =&gt; d.by !== meta.author &amp;&amp; d.sha256 === bamNay);
  const can = meta.risky ? 2 : 1;
  const tuDuyet = docJson(path.join(ra, 'duyet.json'), []).some((d) =&gt; d.by === meta.author);
  if (bamNay !== meta.sha256) { console.log(&#96;[apply] CHẶN — tệp plan đã bị đổi sau khi plan (băm &#36;{bamNay.slice(0, 12)} ≠ &#36;{meta.sha256.slice(0, 12)})&#96;); return 3; }
  if (hopLe.length &lt; can) {
    console.log(&#96;[apply] CHẶN — cần &#36;{can} người duyệt hợp lệ, có &#36;{hopLe.length}&#96; + (tuDuyet ? ' (tác giả tự duyệt không tính)' : ''));
    return 3;
  }
  const r = tf(wd, ['apply', '-input=false', '-no-color', '-lock-timeout=5s', path.join(ra, 'tfplan')]);
  if (r.code !== 0) { console.log('[apply] terraform apply LỖI:&#92;n' + khoiLoi(r.out, 5)); return 1; }
  console.log('[apply] ' + r.out.split('&#92;n').find((l) =&gt; l.startsWith('Apply complete')));
  const nhatKy = path.join(realpathSync(path.join(wd, 'state')), '..', 'nhat-ky.jsonl');
  appendFileSync(nhatKy, JSON.stringify({ luc: new Date().toISOString(), plan: bamNay.slice(0, 12), tacGia: meta.author, duyet: hopLe.map((d) =&gt; d.by) }) + '&#92;n');
  console.log(&#96;[nhật ký] ghi: plan &#36;{bamNay.slice(0, 12)}, tác giả &#36;{meta.author}, duyệt &#36;{hopLe.map((d) =&gt; d.by).join(' + ')}&#96;);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [lenh, a, b] = process.argv.slice(2);
  const f = { checkout: () =&gt; (checkout(a, b), 0), plan: () =&gt; plan(a, b), approve: () =&gt; approve(a, b), apply: () =&gt; apply(a) }[lenh];
  if (!f) { console.error('lệnh: checkout | plan | approve | apply'); process.exit(2); }
  process.exit(f());
}</code></pre>

<h3>Đọc trước khi chạy: bốn hàm, một cái cổng</h3>
<p>Bốn hàm đóng bốn vai của chương 11: <code>checkout</code> giống bước <code>actions/checkout</code> (lấy bản mã của PR); <code>plan</code> là job plan chỉ-đọc; <code>approve</code> là nút Approve của environment; <code>apply</code> là job apply. Chú ý hai chi tiết:</p>
<ul>
<li><strong>Lượt duyệt gắn với băm của plan</strong>, không gắn với "PR số mấy". <code>plan</code> chạy lại thì xoá sạch danh sách duyệt (<code>duyet.json</code> về <code>[]</code>). Giống thực tế: sửa mã sau khi đã được duyệt thì phải duyệt lại, không thì "duyệt xong rồi mới nhét thêm" thành lối đi vòng.</li>
<li><strong><code>apply</code> hỏi bốn câu theo thứ tự</strong> trước khi gọi <code>terraform apply</code>: có plan không? plan có đổi gì không? băm còn khớp không? đủ người duyệt hợp lệ chưa? Cửa thứ năm, "plan còn tươi", không phải của ta: do chính Terraform kiểm khi nhận tệp plan.</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Có tệp plan và meta không?</div><div class="lz-nsub">Không ⇒ chặn, mã thoát 3.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Plan có thay đổi không?</div><div class="lz-nsub">Mã -detailed-exitcode = 0 ⇒ bỏ qua, mã thoát 0 (không có gì để apply).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Băm hôm nay = băm lúc plan?</div><div class="lz-nsub">Khác ⇒ chặn: ai đó (hoặc một artifact hỏng) đã đổi tệp sau khi plan.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đủ người duyệt hợp lệ?</div><div class="lz-nsub">Hợp lệ = không phải tác giả, và duyệt đúng băm đang có. Cần 1; cần 2 nếu plan có thay thế hoặc xoá.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">terraform apply tfplan</div><div class="lz-nsub">Terraform tự từ chối nếu state đã đổi kể từ lúc plan ("Saved plan is stale"): mã thoát 1.</div></div></div>
</div>
<p><strong><code>kiem-workflow.mjs</code></strong> — bộ kiểm thiết kế workflow. Nó không thay <code>actionlint</code>: <code>actionlint</code> kiểm cú pháp và lỗi hay gặp của chính GitHub Actions; còn bộ này kiểm <em>chuyện nên thiết kế thế nào</em> cho workflow Terraform.</p>
<pre><code class="language-javascript">// kiem-workflow.mjs — kiểm THIẾT KẾ của workflow Terraform (không phải cú pháp: cú pháp là việc của actionlint).
// Dùng: node kiem-workflow.mjs &lt;thư-mục-chứa-.github/workflows&gt;
// Cần: npm install js-yaml@4
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitHub thật) — đọc YAML bằng js-yaml rồi áp luật thiết kế của bài 11.1/11.2; bỏ qua mọi thứ ngoài tệp YAML');

const goc = path.join(process.argv[2] ?? '.', '.github/workflows');
const cacJob = (wf) =&gt; Object.entries(wf.jobs ?? {});
const lenhCuaJob = (job) =&gt; (job.steps ?? []).map((s) =&gt; s.run ?? '').join('&#92;n');
const dungSecret = (job, ten) =&gt; JSON.stringify(job).includes(&#96;secrets.&#36;{ten}&#96;);

const LUAT = [
  ['PR-TRIGGER', 'plan trên PR dùng pull_request, không dùng pull_request_target', (wf) =&gt;
    Object.keys(wf.on ?? {}).includes('pull_request_target') ? ['pull_request_target chạy trong ngữ cảnh của nhánh gốc (có secret, token ghi): nguy hiểm nếu job checkout mã của PR'] : []],
  ['PERM-NARROW', 'có permissions ở đầu tệp, không write-all, id-token: write chỉ ở job có environment', (wf) =&gt; {
    const l = [];
    if (!wf.permissions) l.push('thiếu permissions ở cấp workflow (mặc định rộng hơn cần)');
    if (wf.permissions === 'write-all') l.push('permissions: write-all');
    if (wf.permissions?.['id-token'] === 'write') l.push('id-token: write ở cấp workflow (mọi job đều xin được token)');
    for (const [ten, job] of cacJob(wf)) if (job.permissions?.['id-token'] === 'write' &amp;&amp; !job.environment) l.push(&#96;job &#36;{ten}: id-token: write mà không có environment&#96;);
    return l;
  }],
  ['WRITE-TOKEN-GATED', 'token ghi (CF_TOKEN_APPLY) chỉ nằm ở job có environment', (wf) =&gt;
    cacJob(wf).filter(([, j]) =&gt; dungSecret(j, 'CF_TOKEN_APPLY') &amp;&amp; !j.environment).map(([t]) =&gt; &#96;job &#36;{t} dùng CF_TOKEN_APPLY nhưng không có environment&#96;)],
  ['APPLY-NEEDS-ENV', 'job có terraform apply phải có environment', (wf) =&gt;
    cacJob(wf).filter(([, j]) =&gt; /terraform apply/.test(lenhCuaJob(j)) &amp;&amp; !j.environment).map(([t]) =&gt; &#96;job &#36;{t} chạy terraform apply mà không có environment (không có người duyệt)&#96;)],
  ['NO-AUTO-APPROVE', 'apply chỉ chạy một tệp plan, không -auto-approve', (wf) =&gt; {
    const l = [];
    for (const [t, j] of cacJob(wf)) for (const dong of lenhCuaJob(j).split('&#92;n').filter((x) =&gt; /terraform apply/.test(x))) {
      if (/-auto-approve/.test(dong)) l.push(&#96;job &#36;{t}: &#36;{dong.trim()} — dùng -auto-approve&#96;);
      else if (!/&#92;btfplan&#92;s*$/.test(dong.trim())) l.push(&#96;job &#36;{t}: "&#36;{dong.trim()}" không kết thúc bằng tệp plan&#96;);
    }
    return l;
  }],
  ['QUEUE-NOT-CANCEL', 'workflow có apply: concurrency xếp hàng, cancel-in-progress: false', (wf) =&gt; {
    const coApply = cacJob(wf).some(([, j]) =&gt; /terraform apply/.test(lenhCuaJob(j)));
    if (!coApply) return [];
    if (!wf.concurrency) return ['thiếu concurrency'];
    return wf.concurrency['cancel-in-progress'] === false ? [] : ['cancel-in-progress không phải false: huỷ lượt apply đang chạy dở là cách hỏng state'];
  }],
  ['PIN-VERSION', 'setup-terraform ghim terraform_version dạng x.y.z', (wf) =&gt; {
    const l = [];
    for (const [t, j] of cacJob(wf)) for (const s of j.steps ?? []) if (String(s.uses ?? '').startsWith('hashicorp/setup-terraform')) {
      const v = String(s.with?.terraform_version ?? '');
      if (!/^&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(v)) l.push(&#96;job &#36;{t}: terraform_version "&#36;{v || '(trống)'}" không ghim&#96;);
    }
    return l;
  }],
];

if (!existsSync(goc)) { console.log(&#96;Không thấy thư mục &#36;{goc}. Viết workflow ở đó trước (Yêu cầu 4), rồi chạy lại.&#96;); process.exit(2); }
let tong = 0;
for (const tep of readdirSync(goc).filter((f) =&gt; f.endsWith('.yml')).sort()) {
  const wf = yaml.load(readFileSync(path.join(goc, tep), 'utf8'));
  console.log(&#96;&#92;n== &#36;{tep}  (khoá cấp cao: &#36;{Object.keys(wf).join(', ')})&#96;);
  for (const [ma, mota, kiem] of LUAT) {
    const loi = kiem(wf);
    tong += loi.length;
    console.log(&#96;   &#36;{loi.length ? 'ĐỎ ' : 'xanh'} &#36;{ma.padEnd(18)} &#36;{mota}&#96;);
    for (const l of loi) console.log(&#96;        - &#36;{l}&#96;);
  }
}
console.log(&#96;&#92;nTổng vi phạm: &#36;{tong}&#96;);
process.exit(tong ? 1 : 0);</code></pre>
<p>Hai workflow ở <code>khoi-dau/.github/workflows/</code> mang bốn kiểu lỗi mà chương 11 đã cảnh báo (kích hoạt sai, quyền rộng, token ghi để sai chỗ, apply không có người duyệt). Bạn sẽ tìm ra từng lỗi bằng bộ kiểm.</p>
<pre><code class="language-yaml">name: terraform-plan
on:
  pull_request_target:
    paths:
      - "infra/**"
permissions: write-all
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    runs-on: ubuntu-24.04
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_APPLY }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: latest
      - run: terraform init -input=false
      - run: terraform plan -input=false -no-color -out=tfplan</code></pre>
<pre><code class="language-yaml">name: terraform-apply
on:
  push:
    branches:
      - main
    paths:
      - "infra/**"
permissions:
  contents: read
  id-token: write
concurrency:
  group: tf-apply-prod
  cancel-in-progress: true
defaults:
  run:
    working-directory: infra
jobs:
  apply:
    runs-on: ubuntu-24.04
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_APPLY }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
      - run: terraform init -input=false
      - run: terraform apply -auto-approve</code></pre>

<h3>Làm từng bước, kèm bằng chứng</h3>
<p>Mỗi bước dưới đây có một khối output thật, chép từ lần chạy của bộ kịch bản <code>kich-ban.mjs</code> (nằm ở phần lời giải) trên máy soạn (macOS arm64, Terraform 1.5.7, Node 26.8.1). Mã băm và thứ tự thời gian thay đổi mỗi lần chạy, máy bạn sẽ ra băm khác; điều cần so là <em>kết luận</em> ở dòng cuối mỗi khối. Bạn gõ tay bằng bốn lệnh sau (đứng trong <code>labflow/</code>; thay <code>work/doi-ttl</code> bằng tên tuỳ ý):</p>
<pre><code class="language-bash">mkdir -p kho &amp;&amp; cp -r infra kho/infra &amp;&amp; cd kho
node ../pipeline.mjs checkout . work/main-1      # lấy bản mã
node ../pipeline.mjs plan work/main-1 cuong      # plan chỉ-đọc, "cuong" là tác giả PR
node ../pipeline.mjs approve work/main-1 mentor  # người duyệt khác tác giả
node ../pipeline.mjs apply work/main-1           # chỉ chạy nếu qua đủ cửa
# các PR sau: checkout ra work/TEN, sửa work/TEN/infra/, plan, approve, apply
# apply xong phải "merge" về kho, không thì lần checkout sau lập plan đảo ngược thay đổi:
# cp work/TEN/infra/*.tf* infra/</code></pre>
<h4>Bước A (K1): dựng lần đầu</h4>
<p>Hạ tầng đang trống nên plan "thêm 5". Cửa người duyệt cho qua vì mentor khác cuong. Hạ tầng đồ chơi có đúng năm tài nguyên: một VPS, một bucket, ba bản ghi DNS.</p>
<div class="out">== K1. dựng lần đầu (main → hạ tầng trống)
[checkout] work/main-1 (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 5 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 6b1aa4d2996a
[duyệt] mentor duyệt plan 6b1aa4d2996a
[apply] Apply complete! Resources: 5 added, 0 changed, 0 destroyed.
[nhật ký] ghi: plan 6b1aa4d2996a, tác giả cuong, duyệt mentor
   state có: terraform_data.bucket_anh, terraform_data.dns["api"], terraform_data.dns["root"], terraform_data.dns["www"], terraform_data.vps
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<h4>Bước B (K2–K5): một PR đổi TTL, ba lần thử apply</h4>
<p>Đổi <code>ttl</code> của <code>api</code> từ 300 xuống 60: plan "sửa 1" (dấu <code>~</code>, sửa tại chỗ, không thay máy). Rồi thử apply khi chưa ai duyệt; thử cho chính tác giả tự duyệt; cuối cùng cho mentor duyệt.</p>
<div class="out">== K2. PR "doi-ttl": đổi ttl của api 300 → 60 (kỳ vọng: 1 to change)
[checkout] work/doi-ttl (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 0 · sửa 1 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 0c293fb430ce
   → mã thoát 0, mong đợi 0: ĐÚNG

== K3. apply khi CHƯA ai duyệt
[apply] CHẶN — cần 1 người duyệt hợp lệ, có 0
   → mã thoát 3, mong đợi 3: ĐÚNG

== K4. tác giả tự duyệt plan của mình
[duyệt] cuong duyệt plan 0c293fb430ce
[apply] CHẶN — cần 1 người duyệt hợp lệ, có 0 (tác giả tự duyệt không tính)
   → mã thoát 3, mong đợi 3: ĐÚNG

== K5. mentor duyệt, rồi apply
[duyệt] mentor duyệt plan 0c293fb430ce
[apply] Apply complete! Resources: 0 added, 1 changed, 0 destroyed.
[nhật ký] ghi: plan 0c293fb430ce, tác giả cuong, duyệt mentor
   ttl của api trong state: 60
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<p>Hai lần chặn đầu thoát bằng mã 3 ("cổng từ chối") chứ không phải 1 ("lỗi"): phân biệt hai mã để CI báo đúng "đang chờ người" với "hỏng". Dòng cuối của K5 đọc lại state: <code>ttl</code> của <code>api</code> đúng là 60.</p>
<h4>Bước C (K6): ai đó đổi tệp plan sau khi đã duyệt</h4>
<p>Script thêm một byte vào <code>tfplan</code> sau khi mentor duyệt (đóng vai artifact hỏng hoặc kẻ xấu). Cửa băm chặn trước cả khi Terraform thấy tệp. Cách đúng là plan lại, duyệt lại (K6b).</p>
<div class="out">== K6. PR "them-blog": duyệt xong, có kẻ sửa tệp plan, rồi apply
[checkout] work/them-blog (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 1 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan f2f88fc50b09
[duyệt] mentor duyệt plan f2f88fc50b09
[apply] CHẶN — tệp plan đã bị đổi sau khi plan (băm 19fc9932ade0 ≠ f2f88fc50b09)
   → mã thoát 3, mong đợi 3: ĐÚNG

== K6b. cách đúng sau K6: plan lại, duyệt lại, apply
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 1 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan b320f9b476d7
[duyệt] mentor duyệt plan b320f9b476d7
[apply] Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
[nhật ký] ghi: plan b320f9b476d7, tác giả cuong, duyệt mentor
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — duyệt "theo người", không theo plan.</strong> Nếu nút duyệt chỉ ghi "mentor đồng ý PR này", thì plan có thể đổi ruột sau khi mentor bấm mà lượt duyệt vẫn còn hiệu lực. Lượt duyệt phải buộc vào <em>đúng tệp plan</em> (ở lab: băm SHA-256; ở GitHub Actions: băm của artifact được chuyển giữa hai job, như bài 11.1). Đổi plan là mất duyệt.</p></div>
<h4>Bước D (K7, K7b, K8): hai PR cùng plan từ một state, và plan rỗng</h4>
<p>Hai bạn mở hai PR cùng lúc, mỗi bạn thêm một bản ghi DNS. Cả hai plan đều lập từ cùng một state, cả hai đều được duyệt. PR thứ nhất apply xong thì state đổi; PR thứ hai mang plan "cũ" và Terraform tự từ chối. Đừng ép: checkout lại từ nhánh chính mới, thêm lại bản ghi, plan lại, duyệt lại (K7b). Khi nhánh chính đã khớp hạ tầng, plan trống và apply bỏ qua (K8).</p>
<div class="out">== K7. hai PR cùng plan từ một state, cả hai đã duyệt; apply PR đầu rồi PR sau
[checkout] work/them-docs (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[checkout] work/them-wiki (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 1 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 7a953351d0a1
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 1 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 2bba2258c2f0
[duyệt] mentor duyệt plan 7a953351d0a1
[duyệt] mentor duyệt plan 2bba2258c2f0
   -- apply PR them-docs:
[apply] Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
[nhật ký] ghi: plan 7a953351d0a1, tác giả cuong, duyệt mentor
   -- apply PR them-wiki (plan này lập từ state CŨ):
[apply] terraform apply LỖI:
Error: Saved plan is stale
The given plan file can no longer be applied because the state was changed by
another operation after the plan was created.
   → mã thoát 1, mong đợi 1: ĐÚNG

== K7b. cách đúng sau K7: checkout lại từ main mới, thêm wiki, plan lại, duyệt, apply
[checkout] work/them-wiki-2 (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 1 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 3d4607660925
[duyệt] mentor duyệt plan 3d4607660925
[apply] Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
[nhật ký] ghi: plan 3d4607660925, tác giả cuong, duyệt mentor
   → mã thoát 0, mong đợi 0: ĐÚNG

== K8. main đã khớp hạ tầng: plan rỗng thì apply bỏ qua
[checkout] work/main-2 (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Không có thay đổi
[bình luận PR] thêm 0 · sửa 0 · thay thế 0 · xoá 0
[bình luận PR] cần 1 người duyệt
[bình luận PR] băm plan 8f68fe1a3054
[apply] bỏ qua — plan không có thay đổi
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<p>Hai lớp chống chạy đè của bài 11.1 không loại bỏ tình huống này: <code>concurrency</code> của workflow chỉ bảo đảm không có hai lượt apply chạy cùng lúc, còn khoá state chỉ chặn lúc ghi; không lớp nào biết plan đã cũ. Tệp plan ôi là lớp thứ ba. Ở Atlantis có điều kiện <code>undiverged</code> (nhánh PR không tụt sau nhánh gốc), tương đương về mục đích nhưng không phải cùng cơ chế: lỗi "Saved plan is stale" ở K7 do chính Terraform kiểm state, còn <code>undiverged</code> là Atlantis kiểm nhánh Git (bài 11.3).</p>
<h4>Bước E (K9, K9b): thay máy cần hai người</h4>
<div class="out">== K9. PR "doi-image": đổi image VPS ⇒ thay thế máy, cần 2 người duyệt; mentor duyệt trước
[checkout] work/doi-image (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 0 · sửa 0 · thay thế 1 · xoá 0
[bình luận PR] CẦN 2 NGƯỜI DUYỆT (có thay thế/xoá)
[bình luận PR] băm plan 5d1e3497a3c9
[duyệt] mentor duyệt plan 5d1e3497a3c9
[apply] CHẶN — cần 2 người duyệt hợp lệ, có 1
   → mã thoát 3, mong đợi 3: ĐÚNG

== K9b. người thứ hai (lead) duyệt rồi apply
[duyệt] lead duyệt plan 5d1e3497a3c9
[apply] Apply complete! Resources: 1 added, 0 changed, 1 destroyed.
[nhật ký] ghi: plan 5d1e3497a3c9, tác giả cuong, duyệt mentor + lead
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<p>Plan có "thay thế 1" nên <code>risky = true</code>, cổng đòi hai người. Mentor một mình không đủ. Dòng nhật ký cuối ghi cả hai người duyệt, và đây là thứ bạn đưa cho người kiểm toán khi họ hỏi "ai cho phép thay cái máy này?".</p>
<h4>Bước F (K10, K11): prevent_destroy cứu bạn ở đâu, và bỏ rơi bạn ở đâu</h4>
<p>K10 đổi tên bucket. Vì <code>triggers_replace</code> phụ thuộc tên, Terraform định thay bucket (xoá rồi dựng lại), và <code>prevent_destroy</code> làm plan LỖI ngay, trước khi có thứ gì để duyệt. K11 thì xoá cả khối <code>resource</code> của bucket khỏi <code>main.tf</code>: khối đã biến mất thì <code>prevent_destroy</code> biến mất cùng nó, plan chạy ngon lành và báo "xoá 1".</p>
<div class="out">== K10. PR "doi-ten-bucket": đổi tên bucket ⇒ phải thay bucket, prevent_destroy chặn NGAY ở plan
[checkout] work/doi-ten-bucket (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[plan] terraform plan LỖI — không có tệp plan để duyệt:
Error: Instance cannot be destroyed
  on main.tf line 43:
  43: resource "terraform_data" "bucket_anh" {
Resource terraform_data.bucket_anh has lifecycle.prevent_destroy set, but the
plan calls for this resource to be destroyed. To avoid this error and
continue with the plan, either disable lifecycle.prevent_destroy or reduce
the scope of the plan using the -target flag.
   → mã thoát 1, mong đợi 1: ĐÚNG

== K11. PR "xoa-khoi-bucket": xoá CẢ khối resource bucket (prevent_destroy đi theo khối) ⇒ plan qua, cổng 2 người dừng ở 1 người duyệt
[checkout] work/xoa-khoi-bucket (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[bình luận PR] &lt;!-- terraform-plan-comment --&gt;
[bình luận PR] ### Terraform plan: Có thay đổi
[bình luận PR] thêm 0 · sửa 0 · thay thế 0 · xoá 1
[bình luận PR] CẦN 2 NGƯỜI DUYỆT (có thay thế/xoá)
[bình luận PR] băm plan a93982f4f1c2
[duyệt] mentor duyệt plan a93982f4f1c2
[apply] CHẶN — cần 2 người duyệt hợp lệ, có 1
   → mã thoát 3, mong đợi 3: ĐÚNG</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>prevent_destroy</code> sống trong cái khối mà bạn đang xoá.</strong> Nó chặn "thay thế" và chặn <code>terraform destroy</code> khi khối còn đó, nhưng xoá nguyên khối khỏi cấu hình thì chặn đi theo khối. Đây là lý do cổng có luật "plan có xoá ⇒ hai người duyệt" (K11), và là lý do chương 10 có policy cấm xoá tài nguyên có nhãn prod (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">bài 10.4</a>). Terraform 1.7 trở lên có khối <code>removed</code> để gỡ tài nguyên khỏi state mà không phá nó; máy soạn là 1.5.7 nên bài không chạy được, hãy đọc tài liệu trước khi dùng.</p></div>
<h4>Bước G (K12): định dạng sai thì không có plan nào để duyệt</h4>
<div class="out">== K12. PR "lech-dinh-dang": thụt lề sai ⇒ fmt -check đỏ, không có plan để duyệt
[checkout] work/lech-dinh-dang (infra/ sao từ kho, state/ trỏ vào state chung của kho)
[plan] fmt -check ĐỎ — tệp sai định dạng:
main.tf
   → mã thoát 1, mong đợi 1: ĐÚNG</div>
<h4>Bước H (K13, K14): kiểm CHÍNH workflow, và vì sao actionlint chưa đủ</h4>
<p>Chạy <code>actionlint</code> trên hai bản workflow: cả hai đều sạch, kể cả bản có chín vi phạm thiết kế. Rồi chạy bộ kiểm thiết kế.</p>
<div class="out">$ actionlint .github/workflows/plan.yml .github/workflows/apply.yml   (BẢN LỜI GIẢI)
(exit 0)

$ actionlint khoi-dau/.github/workflows/plan.yml khoi-dau/.github/workflows/apply.yml   (BẢN KHỞI ĐẦU, 9 lỗi thiết kế)
(exit 0)</div>
<div class="out">== K13. kiểm thiết kế workflow BẢN KHỞI ĐẦU (có lỗi cố ý)
== apply.yml  (khoá cấp cao: name, on, permissions, concurrency, defaults, jobs)
   ĐỎ  PERM-NARROW        có permissions ở đầu tệp, không write-all, id-token: write chỉ ở job có environment
   ĐỎ  WRITE-TOKEN-GATED  token ghi (CF_TOKEN_APPLY) chỉ nằm ở job có environment
   ĐỎ  APPLY-NEEDS-ENV    job có terraform apply phải có environment
   ĐỎ  NO-AUTO-APPROVE    apply chỉ chạy một tệp plan, không -auto-approve
   ĐỎ  QUEUE-NOT-CANCEL   workflow có apply: concurrency xếp hàng, cancel-in-progress: false
== plan.yml  (khoá cấp cao: name, on, permissions, defaults, jobs)
   ĐỎ  PR-TRIGGER         plan trên PR dùng pull_request, không dùng pull_request_target
   ĐỎ  PERM-NARROW        có permissions ở đầu tệp, không write-all, id-token: write chỉ ở job có environment
   ĐỎ  WRITE-TOKEN-GATED  token ghi (CF_TOKEN_APPLY) chỉ nằm ở job có environment
   ĐỎ  PIN-VERSION        setup-terraform ghim terraform_version dạng x.y.z
Tổng vi phạm: 9
   → mã thoát 1, mong đợi 1: ĐÚNG

== K14. kiểm thiết kế workflow BẢN LỜI GIẢI
Tổng vi phạm: 0
   → mã thoát 0, mong đợi 0: ĐÚNG</div>
<p><code>actionlint</code> trả lời "workflow này viết có đúng cú pháp GitHub không". Nó không trả lời "workflow này có nên viết thế này không". Ví dụ <code>permissions: write-all</code> hoàn toàn hợp lệ về cú pháp. Cần cả hai lớp kiểm, và cả hai chạy trong CI trên chính các tệp workflow.</p>

<h3>Gợi ý ba bậc</h3>
<p><strong>Bậc 1 (hướng nghĩ).</strong> Với mỗi cửa, hỏi: "nếu cửa này không có, kẻ nào hoặc sự cố nào lọt qua?". K3 chặn việc quên duyệt, K4 chặn việc tự duyệt, K6 chặn plan bị đổi sau duyệt, K7 chặn plan lỗi thời. Viết một câu cho mỗi cái trước khi đọc mã.</p>
<p><strong>Bậc 2.</strong> Bộ kiểm workflow đỏ ở chín chỗ. Gom theo tệp: <code>plan.yml</code> sai kích hoạt, quyền, token và phiên bản; <code>apply.yml</code> sai quyền id-token, thiếu environment, dùng <code>-auto-approve</code> và huỷ lượt apply đang chạy. Sửa từng luật một, chạy lại bộ kiểm sau mỗi lần sửa.</p>
<p><strong>Bậc 3 (gần lời giải).</strong> Workflow apply cần ba thứ gắn với nhau: job <code>plan</code> (khoá đọc) xuất tệp plan và băm; job <code>apply</code> khai <code>environment: production</code> và <code>needs: plan</code>, nhận khoá ghi, kiểm băm rồi chạy <code>terraform apply</code> với tên tệp plan, không có <code>-auto-approve</code>; <code>concurrency</code> ở cấp workflow với <code>cancel-in-progress: false</code>. Tệp mẫu nằm ở phần lời giải.</p>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Chạy được K1–K5 bằng tay</td><td>2</td><td>Output có "Apply complete" ở K1 và K5, "CHẶN" ở K3 và K4, kèm lời giải thích mã thoát 3 khác 1</td></tr>
<tr><td>Tái hiện tệp plan bị đổi và plan ôi</td><td>2</td><td>Có output K6 và K7; chữa bằng plan lại, duyệt lại; không dùng cờ ép</td></tr>
<tr><td>Luật hai người cho thay/xoá</td><td>1,5</td><td>K9 chặn ở 1 người, cho qua ở 2 người; hiểu vì sao K11 vẫn cần luật này</td></tr>
<tr><td>Workflow 0 vi phạm, actionlint sạch</td><td>2</td><td>Hai output sạch; không tắt luật nào để "cho xanh"</td></tr>
<tr><td>Luật rủi ro của riêng bạn</td><td>1,5</td><td>Một lần chặn, một lần cho qua, có output</td></tr>
<tr><td><code>docs/pipeline.md</code></td><td>1</td><td>Bảng chìa khoá + ranh giới + ba điều không bắt được (không chép nguyên mẫu)</td></tr>
</tbody></table>

<h3>Nếu… thì sao, và góc kẻ xấu</h3>
<ul>
<li><strong>Nếu hai người duyệt dùng chung một tài khoản?</strong> Cổng lab đếm tên, nên tên khác nhau là qua. GitHub đếm tài khoản; hai người một tài khoản vẫn là một người. Luật "hai người" chỉ có nghĩa khi danh tính thật sự tách. GitHub có tuỳ chọn ngăn chính người kích hoạt tự duyệt ở luật bảo vệ của environment (trang tài liệu environment gọi là ngăn tự duyệt, "prevent self-reviews": người khởi động lượt triển khai không duyệt được lượt đó, dù có trong danh sách người duyệt; nhãn trên giao diện có thể khác, hãy đối chiếu khi cấu hình).</li>
<li><strong>Nếu tệp plan hết hạn lưu trước khi người duyệt bấm?</strong> Workflow mẫu giữ artifact một ngày. Hết hạn thì apply không có tệp, bạn chạy lại workflow để plan mới, và người duyệt phải xem lại. Không được "tái dựng" tệp plan từ log. Và nhớ: tệp plan chứa giá trị tài nguyên và biến ở dạng văn bản rõ, kể cả giá trị đã đánh dấu <code>sensitive</code> (dấu đó chỉ che khi hiển thị, không mã hoá tệp). Artifact đọc được bởi mọi người có quyền đọc kho, và kho public thì ai cũng đọc được, nên chỉ upload plan ở kho private, giữ <code>retention-days</code> ngắn, và không đăng nguyên plan lên bình luận PR.</li>
<li><strong>Nếu apply chết giữa chừng?</strong> Terraform ghi lại phần đã làm vào state; chạy plan lại để thấy phần còn thiếu. Khoá state có thể kẹt: đó là chuyện của runbook (sổ tay xử lý sự cố) ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-4-2-remote">bài 4.2</a>, không phải thứ pipeline nên tự gỡ.</li>
<li><strong>Kẻ xấu mở PR sửa chính workflow.</strong> Với sự kiện <code>pull_request</code>, workflow chạy là bản NẰM TRONG PR: người có quyền ghi viết được bước <code>run:</code> tuỳ ý. Vì vậy luật WRITE-TOKEN-GATED: token ghi không bao giờ nằm ở cấp kho, chỉ ở environment có người duyệt và luật nhánh. Chuyện Codecov năm 2021 (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">bài 11.2</a>) là lý do.</li>
<li><strong>Kẻ xấu hoặc người cẩu thả sửa luôn <code>pipeline.mjs</code> trong PR.</strong> Người duyệt phải đọc diff của chính pipeline như đọc diff của hạ tầng. Ở GitHub, tệp CODEOWNERS (danh sách người bắt buộc duyệt cho từng thư mục) có thể đòi người của nhóm nền tảng duyệt thư mục <code>.github/</code>.</li>
</ul>
<p><strong>IaC chặn được gì, KHÔNG chặn được gì.</strong> Đường ống này chặn: apply không qua người, apply bằng tệp bị đổi, apply bằng tệp cũ, xoá tài nguyên mà không ai nhìn thấy. Nó KHÔNG chặn:</p>
<table><thead><tr><th>Không chặn được</th><th>Vì sao</th><th>Ai chặn</th></tr></thead><tbody>
<tr><td>Người duyệt gật mà không đọc</td><td>Máy đếm số người, không đo mức đọc</td><td>Văn hoá nhóm, plan hiển thị gọn, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-4-policy">policy</a></td></tr>
<tr><td>Ai đó sửa tay trên VPS hoặc trên console</td><td>Pipeline chỉ biết thứ nó đã apply (drift, <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-6-2-drift">bài 6.2</a>)</td><td>Kiểm drift định kỳ (bài 12.3)</td></tr>
<tr><td>Pipeline xanh nhưng hệ thống chết</td><td>Terraform báo "đã áp xong", không báo "chạy tốt". Ở cuongthai.com ngày 18/08/2026: build xanh, đẩy xanh, tráo xanh, mà ảnh sai nền khiến API chết 502 khoảng bảy phút</td><td>Smoke test (kiểm khói) sau apply và sau deploy</td></tr>
<tr><td>Khoá ghi nằm ở máy cá nhân</td><td>Ngày 10/10/2026, chạy test ở máy cá nhân với khoá R2 thật để rác nằm trên bucket production (phải dọn tay 98 tệp)</td><td>Khoá ghi chỉ ở environment; máy cá nhân chỉ có khoá thử</td></tr>
</tbody></table>
<p>Vụ Knight Capital năm 2012 là bài học định tính cùng hướng: một trong các máy chủ không được cập nhật giống những máy còn lại, và khác biệt đó âm thầm sống cho tới khi gây thiệt hại. Một đường ống không thấy những máy "lệch" thì không cứu được; bạn cần thêm bước kiểm trạng thái thật so với bản khai.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tuần đầu của intern DevOps:</strong> bạn thường được cấp quyền ĐỌC, không phải apply. Việc đầu tiên là đọc bản plan trong PR của người khác, đọc đúng từng dòng <code>-/+</code> và <code>-</code>, rồi hỏi mentor khi thấy thay thế hoặc xoá. Chính kỹ năng này lab bạn vừa luyện.</li>
<li>Dự án outsourcing thường nhận lại repo Terraform người khác viết. Đọc <code>.github/workflows/</code> (hoặc <code>Jenkinsfile</code>, <code>.gitlab-ci.yml</code>, <code>azure-pipelines.yml</code>, tuỳ khách) TRƯỚC khi đọc <code>.tf</code>: nó cho bạn biết ai được apply, từ đâu, bằng khoá gì. Các nền tảng khác đều có ba mảnh giống lab này: bước plan sinh tệp, cổng duyệt, bước apply dùng đúng tệp; học cú pháp riêng ở <a href="/courses/jenkins-gitlab-ci">jenkins-gitlab-ci</a> và <a href="/courses/azure-devops">azure-devops</a>.</li>
<li>State từ xa có khoá, mã hoá, quyền đọc hẹp (chương 4); môi trường dev/staging/prod tách state (chương 5); không sửa tay trên console vì sửa tay là drift (chương 6); quét IaC trong pipeline (chương 10). Chương 11 là chỗ tất cả gặp nhau.</li>
<li>Quy tắc chung: không ai apply từ laptop; mọi thay đổi có PR kèm plan và người review; khoá ghi chỉ mở sau cổng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Vì sao không để mọi người <code>terraform apply</code> từ laptop?"</strong><br>
Mẫu trả lời: laptop cầm khoá ghi, không để lại dấu vết ai làm gì, không có người thứ hai nhìn plan, và mỗi máy một phiên bản Terraform, một bộ biến. Đưa apply vào CI thì khoá nằm ở một chỗ có kiểm soát, mỗi lần apply có nhật ký, plan có người duyệt.<br>
Hỏi đào sâu: "CI bị lộ thì sao?" → khoá hẹp, ngắn hạn, ở environment có người duyệt (11.2).<br>
Lỗi hay gặp: trả lời "vì laptop chậm" hoặc "vì CI tiện hơn".</p>
<p><strong>2. (Fresher) "Vì sao apply phải dùng đúng tệp plan đã duyệt?"</strong><br>
Mẫu: giữa lúc duyệt và lúc apply, mã hoặc state có thể đổi; nếu apply chạy lại plan thì thứ được thực thi không phải thứ người ta đã đọc. Với tệp plan, Terraform từ chối khi state đã đổi ("Saved plan is stale").<br>
Hỏi đào sâu: "Plan ôi thì làm gì?" → plan lại, duyệt lại; không ép.<br>
Lỗi hay gặp: dùng <code>-auto-approve</code> "cho nhanh" rồi nghĩ rằng đã có PR là đủ.</p>
<p><strong>3. (1–2 năm) "Thiết kế khoá cho CI Terraform: plan và apply cần gì?"</strong><br>
Mẫu: hai danh tính. Plan chỉ cần quyền đọc (token Cloudflare đọc DNS, khoá R2 chỉ-đọc), đặt ở cấp kho vì lộ cũng chấp nhận được. Apply cần quyền ghi, đặt ở environment có người duyệt và luật nhánh. Với AWS/GCP thì dùng OIDC thay khoá lưu sẵn, với chuỗi <code>sub</code> viết chặt.<br>
Hỏi đào sâu: "Vì sao không dùng một token ghi cho mọi job?" → mọi PR của người có quyền ghi đọc được nó.<br>
Lỗi hay gặp: bỏ qua việc workflow trong PR là mã của người mở PR.</p>
<p><strong>4. (3+ năm) "Pipeline xanh mà hạ tầng vẫn sai: những trường hợp nào, và bạn bắt chúng thế nào?"</strong><br>
Mẫu: drift do sửa tay; người duyệt không đọc; apply thành công nhưng dịch vụ không chạy; tài nguyên nằm ngoài state; provider lỗi. Bắt bằng kiểm drift định kỳ, policy trên plan, smoke test sau apply, và nhật ký apply để lần ngược.<br>
Hỏi đào sâu: "Đo hiệu quả bằng gì?" → thời gian phát hiện drift, số apply bị cổng chặn đúng, số sự cố có nguyên nhân là sửa tay.<br>
Lỗi hay gặp: coi "CI xanh" là "xong".</p>

<h3>Với cuongthai.com: khi nào đáng làm</h3>
<p>Hiện cuongthai.com chạy bằng một VPS, Docker Compose và script <code>deploy-nha.sh</code>, build ảnh ở máy nhà; deploy chỉ bằng một script chạy tay, có smoke-test sau deploy. Đó là một đường ống có một người ngồi cả hai đầu. Nó đã rút ra từ sự cố thật: ngày 03/07/2026 và 06/07/2026 hai luồng deploy đua nhau nên chuyển sang một script chạy tay; ngày 23/09/2026 script chốt SHA của commit ngay lúc bắt đầu để không đẩy nhầm 26 commit chưa deploy.</p>
<p>Với một người và một VPS, mức hợp lý là: plan chạy trên PR (chỉ-đọc, đăng thành bình luận hoặc summary), apply vẫn bằng tay hoặc qua một workflow có environment. Cổng "hai người" chưa có nghĩa vì chưa có người thứ hai (đã nói ở bài 11.1). Bạn chỉ cần cái lab này đầy đủ khi: có hơn một người cùng sửa hạ tầng, có môi trường prod mà sai là mất tiền hoặc mất dữ liệu, hoặc nhà tuyển dụng muốn thấy bạn hiểu cơ chế (hiển nhiên cho vị trí DevOps intern).</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Hai apply cùng lúc.</strong> Thêm <code>provisioner "local-exec" { command = "sleep 3" }</code> vào <code>terraform_data.vps</code>, rồi mở hai terminal apply hai plan khác nhau. Quan sát lỗi khoá state, rồi thêm <code>-lock-timeout</code> và quan sát khác biệt. Đối chiếu với bài 11.1.</li>
<li><strong>Cổng "ngoài giờ".</strong> Thêm luật: apply có thay thế bị từ chối từ 18:00 đến 08:00 trừ khi có cờ <code>--khan-cap</code> kèm lý do. Viết hai kịch bản chặn và cho qua. Bài toán: lấy giờ ở đâu để kịch bản kiểm lặp lại được?</li>
<li><strong>Test cho cổng.</strong> Cài một lỗi cố ý khác với hai lỗi ở phần Thực hành (ví dụ cho tác giả được tính là người duyệt hợp lệ) và xem bộ kịch bản có đỏ không. Nếu không bước nào đỏ, bạn thiếu một kịch bản: thêm nó.</li>
<li><strong>Mô phỏng GitOps cho một thư mục.</strong> Viết vòng lặp 20 dòng kéo kho, so băm, chạy lại <code>plan</code> định kỳ và in "lệch" khi plan khác rỗng; đối chiếu với vòng điều hoà ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-4-gitops">bài 11.4</a>.</li>
<li><strong><code>terraform test</code>.</strong> Với Terraform 1.6 trở lên, viết một tệp <code>.tftest.hcl</code> kiểm rằng đổi <code>vps_image</code> sinh thay thế. Máy soạn là 1.5.7 nên không chạy được; xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-2-test">bài 10.2</a>.</li>
</ul>

<h3>🛠 Mốc dự án 11</h3>
<p>Làm trên đề tài bạn đã đăng ký ở Mục 0 (LabFlow hoặc đề riêng). Các mốc trước cho bạn cấu hình Terraform, module, import và cổng kiểm chương 10; mốc này đặt <code>plan</code> và <code>apply</code> vào GitHub Actions. Chương 12 sẽ dựng lại toàn bộ từ số 0 có bấm giờ, và đường ống này là một mảnh của nó (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-3-ci">bài 12.3</a>).</p>
<p><strong>Bắt buộc</strong></p>
<ol>
<li>Hai workflow <code>plan.yml</code> và <code>apply.yml</code> trong repo của bạn: plan trên pull request, apply sau merge trong job có <code>environment: production</code>, apply đúng tệp plan đã lưu, <code>concurrency</code> không huỷ lượt apply đang chạy (lượt chờ cũ có thể bị lượt mới thay; vẫn ổn vì mỗi lượt plan lại từ <code>main</code> mới nhất). <code>actionlint</code> sạch, và bộ kiểm thiết kế (hoặc luật tương đương bạn tự viết) báo 0 vi phạm.</li>
<li>Khoá đúng chỗ: token chỉ-đọc ở cấp kho, token ghi (và khoá R2 đọc-ghi nếu có) ở environment có người duyệt và luật nhánh <code>main</code>. Nếu hạ tầng của bạn có AWS hoặc GCP, thêm OIDC với hai danh tính (đọc cho PR, ghi cho environment).</li>
<li>Một lượt chạy THẬT trên zone thử hoặc tài khoản thử: mở một PR đổi một bản ghi, thấy plan, merge, chờ duyệt, apply. Dán link lượt chạy hoặc ảnh chụp. Nếu chưa chạy được (kể cả vì gói GitHub của bạn không có người duyệt, xem hộp bên dưới), ghi rõ "chưa chạy trên máy thật" (đừng ghi là đã đạt).</li>
<li>Cổng riêng của bạn: chạy <code>pipeline.mjs</code> (hoặc một bản của bạn) với ít nhất một luật rủi ro lấy từ hạ tầng của bạn, có output một lần chặn và một lần cho qua.</li>
<li><code>docs/pipeline.md</code> gồm ba phần: bảng "ai cầm chìa khoá nào" (cột: khoá, ai dùng được, làm được gì, sống bao lâu, đặt ở đâu); ranh giới "Terraform giữ gì, GitOps giữ gì, công cụ như Atlantis/HCP chen vào chỗ nào"; và <strong>ba điều đường ống của bạn không bắt được</strong>.</li>
</ol>
<div class="callout warn"><p><strong>Điều kiện gói của GitHub cho environment (đối chiếu trang "Deployments and environments" ngày 09/12/2026).</strong> Với GitHub Free, Pro và Team, "Required reviewers" (người duyệt bắt buộc) chỉ có ở kho <em>public</em>; kho private cần gói cao hơn (trang chỉ nêu giới hạn cho ba gói trên, nên với kho private hãy kiểm gói Enterprise hoặc mục Settings → Environments của bạn). Wait timer cũng vậy, và với Free thì environment secrets cũng chỉ có ở kho public. Hệ quả: kho private ở gói Free sẽ KHÔNG thấy ô Required reviewers, và job <code>apply</code> khai <code>environment: production</code> chạy luôn không cần ai duyệt, tức là cổng "người duyệt" của bài này không tồn tại dù YAML trông đúng. Ba cách: (1) dùng kho public cho hạ tầng thử, chỉ với hạ tầng đồ chơi và không có giá trị bí mật, vì artifact và summary của kho public ai cũng đọc được (xem cảnh báo ở phần lời giải); (2) dùng gói có tính năng này; (3) ghi rõ "chưa chạy trên máy thật" như mục 3 cho phép. Đừng ghi là đã có người duyệt khi bạn chưa thấy ô Required reviewers trong Settings → Environments.</p></div>
<p><strong>Nâng cao (tuỳ chọn)</strong>: kiểm drift hằng đêm bằng workflow có lịch; quét IaC bằng Checkov trong pull request; bình luận plan "dính một chỗ" như bài 11.1; <code>terraform test</code> nếu dùng Terraform 1.6 trở lên.</p>
<table><thead><tr><th>Đề tài</th><th>Mốc này cụ thể là</th></tr></thead><tbody>
<tr><td>LabFlow / web đồ án SWP391</td><td>PR đổi bản ghi DNS của zone thử; thay máy hoặc xoá bucket ảnh cần hai người; token DNS chỉ cho một zone</td></tr>
<tr><td>Blog, portfolio</td><td>Plan trên PR cho bucket và DNS; apply khi merge; một người duyệt đủ, ghi lý do trong <code>docs/pipeline.md</code></td></tr>
<tr><td>API Node.js có dev và prod</td><td>Hai environment <code>dev</code> và <code>prod</code> với khoá riêng; chỉ <code>prod</code> có người duyệt; plan của dev và prod tách state</td></tr>
<tr><td>Dịch vụ Spring Boot</td><td>Workflow chạy cả bước kiểm của ứng dụng rồi mới plan; cổng chặn đổi cổng CSDL; khoá ghi ở environment</td></tr>
<tr><td>Phòng lab tại nhà</td><td>Runner tự dựng hoặc mô phỏng bằng <code>pipeline.mjs</code>; luật "xoá máy ảo cần hai người"</td></tr>
<tr><td>Tự chọn</td><td>Đủ năm mục bắt buộc ở trên</td></tr>
</tbody></table>
<p><strong>Đạt khi:</strong> <code>actionlint</code> và bộ kiểm thiết kế đều sạch trên workflow của bạn; bạn có output một lần cổng CHẶN và một lần CHO QUA với luật riêng; có link hoặc ảnh một lượt PR → plan → duyệt → apply thật (hoặc dòng ghi rõ "chưa chạy trên máy thật"); <code>docs/pipeline.md</code> có đủ ba phần. Sau mốc này, đăng ký đề tài dự án cuối khoá của bạn nếu chưa làm, và đọc lại <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-12-4-dien-tap">bài 12.4</a> để thấy mốc này sẽ bị bấm giờ ra sao.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>Hai workflow đã sửa</h4>
<p>Bốn thay đổi cho <code>plan.yml</code>: dùng <code>pull_request</code> thay <code>pull_request_target</code>; <code>permissions</code> chỉ <code>contents: read</code>; token đọc <code>CF_TOKEN_PLAN</code> thay token ghi; ghim <code>terraform_version: 1.5.7</code>. Sáu thay đổi cho <code>apply.yml</code>: bỏ <code>id-token: write</code> ở cấp workflow (với Cloudflare không cần OIDC; AWS thì chỉ đặt ở job có environment); tách job <code>plan</code> (khoá đọc) khỏi job <code>apply</code> (khoá ghi, <code>environment: production</code>, <code>needs: plan</code>); kiểm băm trước khi apply; <code>apply</code> với tên tệp plan; <code>cancel-in-progress: false</code>; nhật ký apply ghi vào summary (tên người bấm đi qua biến môi trường, không chèn thẳng vào lệnh shell). Job <code>plan</code> còn có thêm một bước <code>terraform show -no-color tfplan &gt;&gt; "$GITHUB_STEP_SUMMARY"</code> (xem giải thích dưới tệp).</p>
<pre><code class="language-yaml">name: terraform-plan
on:
  pull_request:
    paths:
      - "infra/**"
permissions:
  contents: read
concurrency:
  group: tf-plan-&#36;{{ github.event.pull_request.number }}
  cancel-in-progress: true
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    runs-on: ubuntu-24.04
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_PLAN }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - run: terraform fmt -check -recursive
      - run: terraform validate
      - run: terraform plan -input=false -no-color -lock=false -out=tfplan
      - run: terraform show -no-color tfplan &gt;&gt; "$GITHUB_STEP_SUMMARY"</code></pre>
<pre><code class="language-yaml">name: terraform-apply
on:
  push:
    branches:
      - main
    paths:
      - "infra/**"
permissions:
  contents: read
concurrency:
  group: tf-apply-prod
  cancel-in-progress: false
defaults:
  run:
    working-directory: infra
jobs:
  plan:
    runs-on: ubuntu-24.04
    outputs:
      exitcode: &#36;{{ steps.plan.outputs.exitcode }}
      sha256: &#36;{{ steps.plan.outputs.sha256 }}
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_PLAN }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - id: plan
        run: |
          set +e
          terraform plan -input=false -no-color -lock-timeout=2m -detailed-exitcode -out=tfplan
          code=$?
          set -e
          echo "exitcode=$code" &gt;&gt; "$GITHUB_OUTPUT"
          if [ "$code" -eq 1 ]; then exit 1; fi
          echo "sha256=$(sha256sum tfplan | cut -d' ' -f1)" &gt;&gt; "$GITHUB_OUTPUT"
      - run: terraform show -no-color tfplan &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - uses: actions/upload-artifact@v4
        with:
          name: tfplan
          path: infra/tfplan
          retention-days: 1
  apply:
    needs: plan
    if: needs.plan.outputs.exitcode == '2'
    runs-on: ubuntu-24.04
    environment:
      name: production
    env:
      CLOUDFLARE_API_TOKEN: &#36;{{ secrets.CF_TOKEN_APPLY }}
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: 1.5.7
          terraform_wrapper: false
      - run: terraform init -input=false
      - uses: actions/download-artifact@v4
        with:
          name: tfplan
          path: infra
      - env:
          EXPECTED: &#36;{{ needs.plan.outputs.sha256 }}
        run: echo "$EXPECTED  tfplan" | sha256sum --check
      - run: terraform apply -input=false -lock-timeout=5m tfplan
      - env:
          NGUOI_BAM: &#36;{{ github.actor }}
          SHA_PLAN: &#36;{{ needs.plan.outputs.sha256 }}
        run: echo "apply plan &#36;{SHA_PLAN:0:12} bởi &#36;{NGUOI_BAM}" &gt;&gt; "$GITHUB_STEP_SUMMARY"</code></pre>
<p><strong>Vì sao có bước <code>terraform show</code>.</strong> Artifact là tệp plan nhị phân, người bấm duyệt environment không đọc được nó. Không in plan ra summary thì họ chỉ thấy nút Approve mà không có gì để đọc, và câu "người duyệt đọc plan" thành khẩu hiệu. Plan này lập SAU merge nên có thể khác plan trên PR (PR khác đã merge trước, hoặc hạ tầng đã đổi); người duyệt phải đọc plan ở summary của chính lượt chạy này, không dựa vào plan cũ trên PR. Một điểm khác với lab: lượt duyệt environment gắn với RUN này (job <code>apply</code> của run này), không gắn với băm của tệp plan như <code>pipeline.mjs</code> mô phỏng; việc chống đổi tệp giữa hai job là của bước kiểm băm trong job <code>apply</code>. Summary cũng đọc được bởi người có quyền đọc kho: chính sách ở dưới áp dụng cho nó như cho artifact.</p>
<p><strong>Về <code>cancel-in-progress: false</code>.</strong> Nó chỉ nghĩa là KHÔNG huỷ lượt apply đang chạy (huỷ giữa chừng một lần apply là điều không ai muốn). Mặc định nó không tạo hàng đợi FIFO (GitHub nay có tuỳ chọn riêng <code>queue: max</code> cho việc đó): mỗi nhóm <code>concurrency</code> có tối đa một lượt đang chạy và một lượt chờ; khi có lượt mới vào, lượt chờ cũ bị huỷ và lượt mới thế chỗ. Vẫn ổn, vì mỗi lượt plan lại từ <code>main</code> mới nhất nên lượt bị thay không làm mất thay đổi nào; chỉ đừng mong mỗi merge sinh một lượt apply riêng.</p>
<p><strong>Về <code>upload-artifact</code>.</strong> Tệp plan chứa giá trị tài nguyên và biến ở dạng văn bản rõ, kể cả giá trị đánh dấu <code>sensitive</code>. Artifact đọc được bởi mọi người có quyền đọc kho (kho public thì ai cũng đọc được), nên chỉ upload ở kho private, giữ <code>retention-days</code> ngắn (mẫu dùng 1) và không đăng nguyên plan lên bình luận PR.</p>
<p>Lab dùng <code>backend "local"</code> nên workflow trên chỉ chạy trọn vẹn khi bạn đổi sang state từ xa có khoá (bài 4.2): khoá R2 chỉ-đọc cho job plan ở cấp kho và khoá R2 đọc-ghi ở environment, theo bảng ở bài 11.2. Khi đó đổi <code>-lock-timeout=2m</code> ở job plan của <code>apply.yml</code> thành <code>-lock=false</code> như bài 11.2: khoá chỉ-đọc không ghi được khoá state nên plan sẽ lỗi. Job apply vẫn giữ khoá. Bước này là việc của Mốc dự án.</p>
<h4>Bước "test cho cổng" (phần Thực hành)</h4>
<p>Đây là kết quả một lần chạy của script đột biến trên máy soạn: mỗi lần nó sao <code>labflow/</code> ra thư mục tạm, sửa đúng một chỗ của <code>pipeline.mjs</code>, rồi chạy lại bộ kịch bản.</p>
<div class="out">Kịch bản gốc: số người cần = meta.risky ? 2 : 1
gốc (không đột biến)   → 17/17 đúng; bước lệch: (không)
đổi 2 thành 3          → 16/17 đúng; bước lệch: K9b
đổi 2 thành 1          → 14/17 đúng; bước lệch: K9, K9b, K11</div>
<h4>Bộ kịch bản đầy đủ</h4>
<p><code>kich-ban.mjs</code> chạy cả 17 bước một lần trong thư mục tạm <code>.kich-ban/</code> (nó tự xoá và dựng lại thư mục này, đừng đặt thứ gì của bạn vào đó), mỗi bước in "mã thoát X, mong đợi Y: ĐÚNG/SAI". Output tổng kết trên máy soạn:</p>
<div class="out">== Tổng kết
   K1   đạt
   K2   đạt
   K3   đạt
   K4   đạt
   K5   đạt
   K6   đạt
   K6b  đạt
   K7   đạt
   K7b  đạt
   K8   đạt
   K9   đạt
   K9b  đạt
   K10  đạt
   K11  đạt
   K12  đạt
   K13  đạt
   K14  đạt
   17/17 kịch bản ra đúng kết luận mong đợi
   nhật ký apply (6 dòng): 6b1aa4d2996a:mentor  0c293fb430ce:mentor  b320f9b476d7:mentor  7a953351d0a1:mentor  3d4607660925:mentor  5d1e3497a3c9:mentor+lead</div>
<pre><code class="language-javascript">// kich-ban.mjs — chạy 17 bước kiểm qua đường ống thu nhỏ (terraform THẬT), mỗi kịch bản có kết luận mong đợi.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkout, plan, approve, apply } from './pipeline.mjs';

const goc = path.dirname(fileURLToPath(import.meta.url));
const goc2 = path.join(goc, '.kich-ban'); // thư mục tạm riêng của kịch bản, xoá và dựng lại mỗi lần chạy
const kho = path.join(goc2, 'kho');
rmSync(goc2, { recursive: true, force: true });
mkdirSync(kho, { recursive: true });
cpSync(path.join(goc, 'infra'), path.join(kho, 'infra'), { recursive: true });
process.chdir(kho); // từ đây mọi đường dẫn in ra là tương đối so với kho

const ketQua = [];
const sua = (wd, tep, f) =&gt; { const p = path.join(wd, 'infra', tep); writeFileSync(p, f(readFileSync(p, 'utf8'))); };
const themBanGhi = (ten) =&gt; (s) =&gt; s.replace(/}&#92;n$/, &#96;  &#36;{ten} = { type = "CNAME", value = "labflow.example", ttl = 300 }&#92;n}&#92;n&#96;);
const gop = (wd) =&gt; { for (const t of ['main.tf', 'terraform.tfvars']) cpSync(path.join(wd, 'infra', t), path.join('infra', t)); }; // "merge"
function buoc(ma, mota, mong, f) {
  console.log(&#96;&#92;n== &#36;{ma}. &#36;{mota}&#96;);
  const code = f();
  const dung = code === mong;
  ketQua.push([ma, dung]);
  console.log(&#96;   → mã thoát &#36;{code}, mong đợi &#36;{mong}: &#36;{dung ? 'ĐÚNG' : 'SAI'}&#96;);
}
const dsState = () =&gt; execFileSync('terraform', ['state', 'list', '-state=state/terraform.tfstate'], { encoding: 'utf8', env: { ...process.env, CHECKPOINT_DISABLE: '1' } }).trim().split('&#92;n');
const trongState = (addr, truong) =&gt; JSON.parse(readFileSync('state/terraform.tfstate', 'utf8')).resources.flatMap((r) =&gt; r.instances.map((i) =&gt; ({ a: r.name + (i.index_key ? &#96;["&#36;{i.index_key}"]&#96; : ''), i }))).find((x) =&gt; x.a === addr).i.attributes[truong];

// K1 — dựng lần đầu từ main
buoc('K1', 'dựng lần đầu (main → hạ tầng trống)', 0, () =&gt; {
  checkout('.', 'work/main-1');
  let c = plan('work/main-1', 'cuong'); if (c) return c;
  approve('work/main-1', 'mentor');
  c = apply('work/main-1');
  console.log('   state có: ' + dsState().join(', '));
  return c;
});

// K2–K5 — PR đổi TTL
buoc('K2', 'PR "doi-ttl": đổi ttl của api 300 → 60 (kỳ vọng: 1 to change)', 0, () =&gt; {
  checkout('.', 'work/doi-ttl');
  sua('work/doi-ttl', 'terraform.tfvars', (s) =&gt; s.replace('api  = { type = "A", value = "203.0.113.10", ttl = 300 }', 'api  = { type = "A", value = "203.0.113.10", ttl = 60 }'));
  return plan('work/doi-ttl', 'cuong');
});
buoc('K3', 'apply khi CHƯA ai duyệt', 3, () =&gt; apply('work/doi-ttl'));
buoc('K4', 'tác giả tự duyệt plan của mình', 3, () =&gt; { approve('work/doi-ttl', 'cuong'); return apply('work/doi-ttl'); });
buoc('K5', 'mentor duyệt, rồi apply', 0, () =&gt; {
  approve('work/doi-ttl', 'mentor');
  const c = apply('work/doi-ttl'); gop('work/doi-ttl');
  console.log(&#96;   ttl của api trong state: &#36;{trongState('dns["api"]', 'input').value.ttl}&#96;);
  return c;
});

// K6 — sửa tệp plan sau khi đã duyệt
buoc('K6', 'PR "them-blog": duyệt xong, có kẻ sửa tệp plan, rồi apply', 3, () =&gt; {
  checkout('.', 'work/them-blog');
  sua('work/them-blog', 'terraform.tfvars', themBanGhi('blog'));
  plan('work/them-blog', 'cuong'); approve('work/them-blog', 'mentor');
  appendFileSync('work/them-blog/ra/tfplan', 'x'); // kẻ xấu / lỗi artifact: đổi 1 byte sau khi duyệt
  return apply('work/them-blog');
});
buoc('K6b', 'cách đúng sau K6: plan lại, duyệt lại, apply', 0, () =&gt; {
  plan('work/them-blog', 'cuong'); approve('work/them-blog', 'mentor');
  const c = apply('work/them-blog'); gop('work/them-blog'); return c;
});

// K7 — hai PR cùng plan từ một state: plan ôi
buoc('K7', 'hai PR cùng plan từ một state, cả hai đã duyệt; apply PR đầu rồi PR sau', 1, () =&gt; {
  checkout('.', 'work/them-docs'); sua('work/them-docs', 'terraform.tfvars', themBanGhi('docs'));
  checkout('.', 'work/them-wiki'); sua('work/them-wiki', 'terraform.tfvars', themBanGhi('wiki'));
  plan('work/them-docs', 'cuong'); plan('work/them-wiki', 'cuong');
  approve('work/them-docs', 'mentor'); approve('work/them-wiki', 'mentor');
  console.log('   -- apply PR them-docs:'); apply('work/them-docs'); gop('work/them-docs');
  console.log('   -- apply PR them-wiki (plan này lập từ state CŨ):');
  return apply('work/them-wiki');
});
buoc('K7b', 'cách đúng sau K7: checkout lại từ main mới, thêm wiki, plan lại, duyệt, apply', 0, () =&gt; {
  checkout('.', 'work/them-wiki-2'); sua('work/them-wiki-2', 'terraform.tfvars', themBanGhi('wiki'));
  plan('work/them-wiki-2', 'cuong'); approve('work/them-wiki-2', 'mentor');
  const c = apply('work/them-wiki-2'); gop('work/them-wiki-2'); return c;
});

// K8 — không có gì để làm
buoc('K8', 'main đã khớp hạ tầng: plan rỗng thì apply bỏ qua', 0, () =&gt; {
  checkout('.', 'work/main-2'); plan('work/main-2', 'cuong'); return apply('work/main-2');
});

// K9 — thay máy: cần hai người
buoc('K9', 'PR "doi-image": đổi image VPS ⇒ thay thế máy, cần 2 người duyệt; mentor duyệt trước', 3, () =&gt; {
  checkout('.', 'work/doi-image');
  sua('work/doi-image', 'terraform.tfvars', (s) =&gt; s.replace('"ubuntu-24.04"', '"debian-13"   '.trim()));
  plan('work/doi-image', 'cuong'); approve('work/doi-image', 'mentor');
  return apply('work/doi-image');
});
buoc('K9b', 'người thứ hai (lead) duyệt rồi apply', 0, () =&gt; {
  approve('work/doi-image', 'lead'); const c = apply('work/doi-image'); gop('work/doi-image'); return c;
});

// K10 — prevent_destroy chặn ở bước plan
buoc('K10', 'PR "doi-ten-bucket": đổi tên bucket ⇒ phải thay bucket, prevent_destroy chặn NGAY ở plan', 1, () =&gt; {
  checkout('.', 'work/doi-ten-bucket');
  sua('work/doi-ten-bucket', 'terraform.tfvars', (s) =&gt; s.replace('"labflow-anh"', '"labflow-anh-v2"'));
  return plan('work/doi-ten-bucket', 'cuong');
});

// K11 — xoá cả khối: prevent_destroy biến mất cùng khối
buoc('K11', 'PR "xoa-khoi-bucket": xoá CẢ khối resource bucket (prevent_destroy đi theo khối) ⇒ plan qua, cổng 2 người dừng ở 1 người duyệt', 3, () =&gt; {
  checkout('.', 'work/xoa-khoi-bucket');
  sua('work/xoa-khoi-bucket', 'main.tf', (s) =&gt; s.replace(/# Đóng vai bucket R2[&#92;s&#92;S]*?&#92;n}&#92;n&#92;n/, ''));
  plan('work/xoa-khoi-bucket', 'cuong'); approve('work/xoa-khoi-bucket', 'mentor');
  return apply('work/xoa-khoi-bucket');
});

// K12 — fmt
buoc('K12', 'PR "lech-dinh-dang": thụt lề sai ⇒ fmt -check đỏ, không có plan để duyệt', 1, () =&gt; {
  checkout('.', 'work/lech-dinh-dang');
  sua('work/lech-dinh-dang', 'main.tf', (s) =&gt; s.replace('  type = string&#92;n}&#92;n&#92;nvariable "bucket_ten"', '      type = string&#92;n}&#92;n&#92;nvariable "bucket_ten"'));
  return plan('work/lech-dinh-dang', 'cuong');
});

// K13–K14 — kiểm thiết kế workflow
const kiemWf = (thuMuc) =&gt; spawnSync('node', [path.join(goc, 'kiem-workflow.mjs'), thuMuc], { encoding: 'utf8' });
buoc('K13', 'kiểm thiết kế workflow BẢN KHỞI ĐẦU (có lỗi cố ý)', 1, () =&gt; { const r = kiemWf(path.join(goc, 'khoi-dau')); console.log(r.stdout.split('&#92;n').filter((l) =&gt; /^&#92;s+ĐỎ|^==|Tổng/.test(l)).join('&#92;n')); return r.status; });
buoc('K14', 'kiểm thiết kế workflow BẢN LỜI GIẢI', 0, () =&gt; { const r = kiemWf(goc); console.log(r.stdout.split('&#92;n').filter((l) =&gt; /Tổng/.test(l)).join('&#92;n')); return r.status; });

console.log('&#92;n== Tổng kết');
for (const [ma, dung] of ketQua) console.log(&#96;   &#36;{ma.padEnd(4)} &#36;{dung ? 'đạt' : 'LỆCH'}&#96;);
console.log(&#96;   &#36;{ketQua.filter((k) =&gt; k[1]).length}/&#36;{ketQua.length} kịch bản ra đúng kết luận mong đợi&#96;);
console.log('   nhật ký apply (' + readFileSync('nhat-ky.jsonl', 'utf8').trim().split('&#92;n').length + ' dòng): ' + readFileSync('nhat-ky.jsonl', 'utf8').trim().split('&#92;n').map((l) =&gt; { const j = JSON.parse(l); return &#96;&#36;{j.plan}:&#36;{j.duyet.join('+')}&#96;; }).join('  '));</code></pre>
<h4><code>docs/pipeline.md</code> (mẫu, đổi theo hạ tầng của bạn)</h4>
<table><thead><tr><th>Khoá</th><th>Ai dùng được</th><th>Làm được gì</th><th>Sống bao lâu</th><th>Đặt ở</th></tr></thead><tbody>
<tr><td>CF_TOKEN_PLAN</td><td>Mọi job trong kho (kể cả job của PR)</td><td>Đọc DNS và zone của zone thử</td><td>90 ngày</td><td>Secret cấp kho</td></tr>
<tr><td>CF_TOKEN_APPLY</td><td>Chỉ job apply, sau khi người duyệt bấm</td><td>Sửa DNS của đúng một zone</td><td>90 ngày</td><td>Secret của environment production</td></tr>
<tr><td>Khoá R2 cho state</td><td>Đọc: job plan; đọc-ghi: job apply</td><td>Đọc/ghi một bucket state</td><td>Có hạn</td><td>Cấp kho (đọc), environment (ghi)</td></tr>
</tbody></table>
<table><thead><tr><th>Tầng</th><th>Ai giữ</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>VPS, DNS, bucket</td><td>Terraform qua pipeline này</td><td>Đổi chậm, cần plan và người duyệt</td></tr>
<tr><td>Cấu hình máy (SSH, Docker, nginx)</td><td>Ansible (chương 7–8)</td><td>Cấu hình trong máy, không phải cấp phát</td></tr>
<tr><td>Ứng dụng trong cụm Kubernetes (nếu có)</td><td>GitOps (Argo CD/Flux), bài 11.4 và 11.5</td><td>Đổi thường xuyên; bộ điều hoà kéo từ Git, chìa khoá cụm không rời cụm</td></tr>
<tr><td>Chạy plan/apply bằng bình luận PR, nhiều người</td><td>Atlantis hoặc HCP Terraform (bài 11.3), khi nhiều người dẫm chân nhau</td><td>Khoá theo thư mục, điều kiện apply kiểm toán được</td></tr>
</tbody></table>
<p>Ba điều đường ống không bắt được, để bạn lấy ý: (1) sửa tay trên VPS hoặc Cloudflare dashboard sau apply; (2) người duyệt gật bừa; (3) ứng dụng chết dù apply xanh. Mỗi điều ghi kèm "ai bắt": kiểm drift định kỳ, policy và đọc plan, smoke test.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm Yêu cầu 4 trước (cần có <code>labflow/.github/workflows/</code>). Rồi trong <code>labflow/</code>, chạy <code>node kich-ban.mjs</code> một lần và đọc dòng tổng kết (cần "17/17 kịch bản ra đúng kết luận mong đợi"; thiếu thư mục workflow thì K14 đỏ, chỉ được 16/17).</li>
<li>Mở <code>pipeline.mjs</code>, đổi <code>meta.risky ? 2 : 1</code> thành <code>meta.risky ? 3 : 1</code>, chạy lại <code>kich-ban.mjs</code>. Ghi tên bước bị đánh dấu LỆCH và giải thích vì sao.</li>
<li>Hoàn nguyên, rồi đổi thành <code>meta.risky ? 1 : 1</code> (cổng không còn đòi hai người) và chạy lại. Ghi tên các bước LỆCH.</li>
<li>Hoàn nguyên. Sao lưu trước: <code>cp -r khoi-dau khoi-dau.bak</code>. Chạy <code>node kiem-workflow.mjs khoi-dau</code>, sửa đúng một luật trong <code>khoi-dau/.github/workflows/apply.yml</code>, chạy lại để thấy số vi phạm giảm. Xong thì hoàn nguyên <code>khoi-dau/</code> từ bản sao lưu (nếu để nguyên bản đã sửa, K13 và số "9 vi phạm" ở các lần chạy sau sẽ lệch).</li>
</ol>
<p><strong>Đạt khi:</strong> ở bước 2 bạn nêu được bước lệch (trên máy soạn là K9b: chỉ có hai người duyệt mà cổng đòi ba) và ở bước 3 nêu được ba bước lệch (K9, K9b, K11: cổng cho qua thứ lẽ ra phải chặn; K9b lệch tiếp vì máy đã bị thay từ K9). Số liệu một lần chạy trên máy soạn nằm ở phần lời giải; kết quả bước 4 là số vi phạm nhỏ hơn 9.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">pull request (PR, yêu cầu gộp mã)</span><span class="v">Đề nghị gộp thay đổi vào nhánh chính, để người khác xem và duyệt trước.</span></div>
<div class="kv"><span class="k">approval gate (cổng duyệt)</span><span class="v">Chỗ pipeline dừng lại chờ người thật bấm đồng ý trước khi tiếp tục.</span></div>
<div class="kv"><span class="k">plan file (tệp plan)</span><span class="v">Bản dự toán lưu thành tệp; apply chạy đúng nội dung tệp đó.</span></div>
<div class="kv"><span class="k">stale plan (plan ôi/lỗi thời)</span><span class="v">Tệp plan lập từ một state đã bị đổi sau đó; Terraform từ chối.</span></div>
<div class="kv"><span class="k">checksum / SHA-256 (băm)</span><span class="v">Dấu vân tay của một tệp; đổi một byte là băm đổi.</span></div>
<div class="kv"><span class="k">least privilege (quyền tối thiểu)</span><span class="v">Mỗi khoá chỉ đủ cho một việc, một phạm vi, một thời hạn.</span></div>
<div class="kv"><span class="k">audit log (nhật ký kiểm toán)</span><span class="v">Sổ ghi ai làm gì, lúc nào; trả lời "ai cho phép thay máy này?".</span></div>
<div class="kv"><span class="k">smoke test (kiểm khói)</span><span class="v">Gọi vài đường cốt lõi sau khi triển khai để biết hệ thống có sống không.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một đường ống tốt biến "nhớ cẩn thận" thành luật máy kiểm được: sáu cửa, mỗi cửa chặn một kiểu sự cố, và bạn chứng minh bằng output chứ không bằng lời.</li>
<li>Lượt duyệt phải buộc vào đúng tệp plan (băm), và plan chạy lại thì mọi lượt duyệt cũ mất hiệu lực.</li>
<li>Mã thoát 3 ("cổng từ chối") khác mã 1 ("lỗi"): CI phải phân biệt "đang chờ người" với "hỏng".</li>
<li>Plan có thay thế hoặc xoá cần hai người; <code>prevent_destroy</code> không cứu khi bạn xoá cả khối khỏi cấu hình.</li>
<li><code>actionlint</code> kiểm cú pháp, bộ kiểm thiết kế kiểm lựa chọn; cần cả hai, và cả hai là mô phỏng/kiểm tĩnh chứ không thay cho một lượt chạy thật.</li>
<li>Pipeline không bắt được sửa tay, người duyệt gật bừa, hay dịch vụ chết sau apply xanh: cần drift check, policy và smoke test.</li>
</ul>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">terraform plan — trang CLI chính thức</span><span class="lc-sub">Nghĩa đúng của -out, -detailed-exitcode và -lock-timeout; đọc để hiểu mã thoát 0/1/2 mà cửa 2 dùng.</span></span></a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">GitHub Actions — dùng an toàn</span><span class="lc-sub">Vì sao pull_request_target và quyền rộng là rủi ro, cách thu hẹp permissions và ghim action.</span></span></a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener"><span class="lc-ico">🔍</span><span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Bộ kiểm cú pháp workflow dùng trong lab: cài đặt, các luật nó kiểm và những gì nó không kiểm.</span></span></a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/language/state" target="_blank" rel="noopener"><span class="lc-ico">🗄️</span><span class="lc-body"><span class="lc-title">State của Terraform</span><span class="lc-sub">Vì sao tệp plan có nhúng state phải được bảo vệ, và state đổi làm plan lỗi thời thế nào.</span></span></a>
<a class="link-card" href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci"><span class="lc-ico">🔁</span><span class="lc-body"><span class="lc-title">Bài 11.1 — Plan trên PR, apply khi merge có duyệt</span><span class="lc-sub">Gốc của hai workflow trong lab; đọc lại phần "đúng plan đã duyệt" khi làm K6 và K7.</span></span></a>
</div>
`,
    },
    {
      title: "11.7 — Chapter 11 quiz|||11.7 — Kiểm tra Chương 11",
      slug: "iac-11-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về plan đã lưu và -auto-approve, mã thoát 2, chính sách tin cậy OIDC, khoá lộ trong lịch sử git, khoá Atlantis, tự đồng bộ Argo CD, base64 và hai tầng state.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Quiz</span>
<h2>A pipeline that holds the keys is only as safe as its smallest gap</h2>
<p class="lead">Eight situations from Chapter 11, in lesson order, 12 minutes. The chapter moved terraform apply off your laptop into CI and showed what that costs and what it needs: a saved plan, exit codes, short-lived keys, locks, GitOps agents and layers. The quiz did not run GitHub Actions, AWS, Atlantis, Argo CD or a cluster. Each answer rests on the chapter's lessons plus a real check with Terraform 1.5.7 (local resources only), git, gitleaks and kubectl (client only), and three small simulations that say so on their first line, all recorded in <code>chay/iac-11-6-quiz/01-kiem-cau-hoi.txt</code>.</p>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: 1–2 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1 Plan on a PR, apply after merge</a> · 3–4 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2 Credentials in CI</a> · 5 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3 Atlantis and HCP Terraform</a> · 6–7 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-4-gitops">11.4 GitOps</a> · 8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-5-terraform-kubernetes">11.5 Terraform and Kubernetes</a>. Two or more wrong: redo the <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-5-lab">11.6 lab</a>.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why apply must take the saved plan file, what Terraform does with a stale file, and what it does when there is no file at all.</li>
<li>I know the three exit codes of plan -detailed-exitcode (0, 2, 1) and why a step run by bash -e turns red on code 2.</li>
<li>I can write the sub of a job that runs on a pull request and the sub of a job that declares an environment, and say which trust policy lets the first one in.</li>
<li>I know why deleting a leaked key from the latest commit is not enough, and what comes first.</li>
<li>I can tell an Atlantis lock from a Terraform state lock, and say which one I may remove and how.</li>
<li>I know what Argo CD does by default when someone edits the cluster by hand, why base64 is not encryption, and why the cluster and its add-ons live in two states.</li>
</ul>
<h3>The thread of Chapter 11</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">11.1</span><span class="lz-t">Gate</span><span class="lz-d">Plan on the PR, apply after merge from the saved plan file, behind a human approval.</span></div>
<div class="lz-step"><span class="lz-k">11.2</span><span class="lz-t">Keys</span><span class="lz-d">Short-lived OIDC sessions, one-job-one-zone tokens, write secrets only behind the gate.</span></div>
<div class="lz-step"><span class="lz-k">11.3</span><span class="lz-t">Secretary</span><span class="lz-d">Atlantis or HCP Terraform run the same gate with their own locks; PR code is untrusted code.</span></div>
<div class="lz-step"><span class="lz-k">11.4</span><span class="lz-t">Pull</span><span class="lz-d">GitOps: an agent inside the cluster pulls Git and converges; Synced does not mean healthy.</span></div>
<div class="lz-step"><span class="lz-k">11.5</span><span class="lz-t">Layers</span><span class="lz-d">Cluster, add-ons and apps change at different speeds; two states, one owner per field.</span></div>
<div class="lz-step"><span class="lz-k">11.6</span><span class="lz-t">Join</span><span class="lz-d">The lab joins the gates into one pipeline with approvals tied to the plan file.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Terraform refuses anything stale, so -auto-approve is safe".</strong> A saved plan file is refused only when the state changed after it was made, and only when you give Terraform the file. Without the file, apply -auto-approve plans again on the spot and applies a plan nobody read; question 1 shows it destroying a record that the reviewer never saw. The habit that closes the gap is always the same: plan -out in one job, apply the file in the next, and let the approval be tied to that file (see <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1</a>).</p></div>
<div class="callout warn"><p><strong>On a real project.</strong> In your first intern week at a project you will probably not write this pipeline; you will read it, and you will see its red checks and its approval button. Learn to tell three reds apart: a gate that refused (waiting for a person), a plan that failed (a real error) and a step that failed only because a non-zero exit code was a normal answer. Interviewers like "your plan is green and a teammate says apply did something else: why?". cuongthai.com (one VPS, Docker Compose, a deploy script run by hand) shows why a gate exists without Terraform: on 03/07/2026 two deploy flows triggered by a push to main raced each other and the feed returned 500; the fix was to drop deploy-on-push and keep one script run by hand in a fixed order. For a single person on a single VPS, plan on the PR is probably enough today; the approval gate and the locks start to pay off when a second person can change the same infrastructure.</p></div>
<h3>📌 Where to read more</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: the plan command</span><span class="lc-sub">The official meaning of -out, -detailed-exitcode and -lock-timeout, the three options behind questions 1, 2 and 5.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions: secure use reference</span><span class="lc-sub">Why secrets, tokens and third-party actions need care, and how to narrow permissions; the base of questions 3 and 4.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Argo CD documentation</span><span class="lc-sub">The official pages on automated sync, prune and self-heal behind question 6.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Kiểm tra</span>
<h2>Đường ống cầm chìa khoá chỉ an toàn bằng khe hở nhỏ nhất của nó</h2>
<p class="lead">Tám tình huống của Chương 11, xếp theo thứ tự bài, làm trong 12 phút. Chương này đưa terraform apply từ laptop lên CI và cho thấy cái giá cùng thứ cần có: tệp plan đã lưu, mã thoát, khoá sống ngắn, khoá (lock), agent GitOps và các tầng. Khi soạn quiz không chạy GitHub Actions, AWS, Atlantis, Argo CD hay cụm nào. Mỗi đáp án dựa trên các bài của chương, kèm một phép kiểm thật với Terraform 1.5.7 (chỉ tài nguyên cục bộ), git, gitleaks và kubectl (chỉ client), cùng ba mô phỏng nhỏ có ghi rõ ở dòng đầu, tất cả ghi ở <code>chay/iac-11-6-quiz/01-kiem-cau-hoi.txt</code>.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1–2 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1 Plan trên PR, apply sau merge</a> · câu 3–4 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-2-oidc">11.2 Thông tin xác thực trong CI</a> · câu 5 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-3-atlantis">11.3 Atlantis và HCP Terraform</a> · câu 6–7 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-4-gitops">11.4 GitOps</a> · câu 8 <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-5-terraform-kubernetes">11.5 Terraform và Kubernetes</a>. Sai từ hai câu trở lên thì làm lại <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-5-lab">lab 11.6</a>.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao apply phải nhận tệp plan đã lưu, Terraform làm gì với tệp cũ (stale), và làm gì khi không có tệp nào.</li>
<li>Tôi biết ba mã thoát của plan -detailed-exitcode (0, 2, 1) và vì sao một bước chạy bằng bash -e bị đỏ khi gặp mã 2.</li>
<li>Tôi viết được sub của job chạy trên pull request (yêu cầu gộp mã) và sub của job khai environment, và nói được chính sách tin cậy nào cho job đầu đi vào.</li>
<li>Tôi biết vì sao xoá khoá lộ khỏi commit mới nhất là chưa đủ, và việc nào làm trước.</li>
<li>Tôi phân biệt được khoá của Atlantis với khoá state của Terraform, và biết cái nào tôi được gỡ, gỡ bằng cách nào.</li>
<li>Tôi biết Argo CD làm gì theo mặc định khi có người sửa tay cụm, vì sao base64 không phải mã hoá, và vì sao cụm với add-on của nó nằm ở hai state.</li>
</ul>
<h3>Mạch của Chương 11</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">11.1</span><span class="lz-t">Cổng</span><span class="lz-d">Plan trên PR, apply sau merge từ tệp plan đã lưu, sau một cú duyệt của người.</span></div>
<div class="lz-step"><span class="lz-k">11.2</span><span class="lz-t">Chìa khoá</span><span class="lz-d">Phiên OIDC sống ngắn, token một việc một zone, khoá ghi chỉ nằm sau cổng.</span></div>
<div class="lz-step"><span class="lz-k">11.3</span><span class="lz-t">Thư ký</span><span class="lz-d">Atlantis hoặc HCP Terraform chạy cùng cổng đó với khoá riêng; mã trong PR là mã chưa tin cậy.</span></div>
<div class="lz-step"><span class="lz-k">11.4</span><span class="lz-t">Kéo</span><span class="lz-d">GitOps: một agent trong cụm kéo Git rồi hội tụ; Synced chưa phải chạy tốt.</span></div>
<div class="lz-step"><span class="lz-k">11.5</span><span class="lz-t">Các tầng</span><span class="lz-d">Cụm, add-on và ứng dụng đổi với nhịp khác nhau; hai state, mỗi trường một chủ.</span></div>
<div class="lz-step"><span class="lz-k">11.6</span><span class="lz-t">Ghép</span><span class="lz-d">Lab ghép các cổng thành một đường ống với lượt duyệt buộc vào tệp plan.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Terraform từ chối mọi thứ cũ, nên -auto-approve là an toàn".</strong> Tệp plan đã lưu chỉ bị từ chối khi state đã đổi sau lúc lập nó, và chỉ khi bạn đưa tệp cho Terraform. Không có tệp thì apply -auto-approve lập plan lại ngay tại chỗ và áp một plan không ai đọc; câu 1 cho thấy nó xoá một bản ghi mà người duyệt chưa từng thấy. Thói quen bịt khe hở này luôn giống nhau: plan -out ở một job, apply tệp ở job sau, và buộc lượt duyệt vào đúng tệp đó (xem <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-11-1-ci">11.1</a>).</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Tuần đầu thực tập ở một dự án, bạn nhiều khả năng không viết đường ống này mà đọc nó, và gặp các check đỏ cùng nút duyệt của nó. Hãy tập phân biệt ba màu đỏ: cổng từ chối (đang chờ một người), plan lỗi (lỗi thật), và một bước đỏ chỉ vì mã thoát khác 0 vốn là câu trả lời bình thường. Người phỏng vấn thích câu "plan xanh mà đồng đội bảo apply làm khác: vì sao?". cuongthai.com (một VPS, Docker Compose, script deploy chạy tay) cho thấy vì sao cần cổng mà không cần Terraform: ngày 03/07/2026 hai quy trình deploy tự chạy khi push lên main đua nhau và feed trả lỗi 500; cách sửa là bỏ deploy-khi-push, giữ một script chạy tay theo trình tự cố định. Với một người trên một VPS, plan trên PR có lẽ đã đủ hôm nay; cổng duyệt và các khoá bắt đầu đáng công khi có người thứ hai được đổi cùng hạ tầng.</p></div>
<h3>📌 Đọc thêm</h3>
<a class="link-card" href="https://developer.hashicorp.com/terraform/cli/commands/plan" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Terraform: lệnh plan</span><span class="lc-sub">Nghĩa chính thức của -out, -detailed-exitcode và -lock-timeout, ba tuỳ chọn đứng sau câu 1, 2 và 5.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions: tài liệu dùng an toàn</span><span class="lc-sub">Vì sao bí mật, token và action của bên thứ ba cần cẩn thận, và cách thu hẹp quyền; nền của câu 3 và 4.</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Argo CD</span><span class="lc-sub">Các trang chính thức về tự đồng bộ, prune và self-heal đứng sau câu 6.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "The reviewer read the PR #12 plan at 9:00: \"Plan: 0 to add, 1 to change, 0 to destroy\". At 9:10 PR #13 was merged into main; it deletes the record \"old\", and its own apply is still waiting for approval, so the state has not changed. At 9:20 the apply job of PR #12 runs terraform apply -auto-approve with no plan file. What does it do?|||Người duyệt đọc plan của PR #12 lúc 9:00: \"Plan: 0 to add, 1 to change, 0 to destroy\". Lúc 9:10 PR #13 được merge vào main; nó xoá bản ghi \"old\", còn lượt apply của nó vẫn đang chờ duyệt nên state chưa đổi. Lúc 9:20 job apply của PR #12 chạy terraform apply -auto-approve, không có tệp plan. Nó làm gì?",
            "options": [
              "It applies exactly the plan read at 9:00; -auto-approve only skips the confirmation question at the end|||Nó áp đúng bản plan đọc lúc 9:00; -auto-approve chỉ bỏ câu hỏi xác nhận ở cuối",
              "It stops with \"Saved plan is stale\", because main changed after the review|||Nó dừng với \"Saved plan is stale\", vì main đã đổi sau lúc duyệt",
              "It makes a brand-new plan from the code on disk, which also destroys \"old\"; nobody read it|||Nó tự lập một plan mới từ mã đang nằm trên đĩa, xoá cả \"old\" mà không ai đọc",
              "It applies the 9:00 plan first and then, in a second pass, the deletion that PR #13 brought|||Nó áp bản plan 9:00 trước, rồi áp thêm phần xoá của PR #13 ở lượt thứ hai"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C. The run for this quiz (Terraform 1.5.7, local files): the reviewed plan said 1 to change; with -auto-approve and no file, Terraform planned again and printed \"Plan: 0 to add, 1 to change, 1 to destroy\", then applied it (case 1c). Option B is the tempting one: a saved plan is refused as stale only when the STATE changed after it was made (case 1b, after another apply) and only when you apply a file; here the state had not changed and no file was given. With the file, Terraform applied just the reviewed change and ignored the newer code (case 1a). A and D are wrong because -auto-approve never reuses an old plan. Lesson 11.1 and lab 11.6 (case K7: the stale plan when two PRs share one state; cases K3–K5: applying only after approval).|||C. Phép chạy cho quiz này (Terraform 1.5.7, tệp cục bộ): plan đã duyệt ghi 1 to change; với -auto-approve và không có tệp, Terraform lập plan lại, in \"Plan: 0 to add, 1 to change, 1 to destroy\" rồi áp luôn (ca 1c). B là phương án dễ chọn nhất: tệp plan chỉ bị từ chối \"stale\" khi STATE đã đổi sau lúc lập (ca 1b, sau một lượt apply khác) và chỉ khi bạn apply một tệp; ở đây state chưa đổi và lệnh không có tệp. Khi có tệp, Terraform chỉ áp đúng thay đổi đã duyệt và bỏ qua mã mới hơn (ca 1a). A và D sai vì -auto-approve không bao giờ dùng lại plan cũ. Bài 11.1 và lab 11.6 (ca K7: plan cũ khi hai PR cùng một state; ca K3–K5: chỉ apply sau khi duyệt)."
          },
          {
            "question": "A PR changes one DNS record. The plan job runs terraform plan -detailed-exitcode -out=tfplan in a step run by bash -e. The job turns red on that very line, no comment is posted, and the log shows no Terraform error message. The plan itself is fine. What happened, and what do you change?|||Một PR đổi một bản ghi DNS. Job plan chạy terraform plan -detailed-exitcode -out=tfplan trong một bước do bash -e chạy. Job đỏ ngay ở dòng đó, không có bình luận nào được đăng, và log không có thông báo lỗi nào của Terraform. Bản thân plan vẫn ổn. Chuyện gì đã xảy ra và bạn sửa gì?",
            "options": [
              "Code 2 means \"valid plan with changes\", but bash -e stops at any non-zero code; capture the code and branch on it|||Mã 2 nghĩa là \"plan hợp lệ, có thay đổi\", còn bash -e dừng ở mọi mã khác 0; hãy bắt mã rồi rẽ nhánh",
              "Exit code 2 means the configuration has an error; fix the .tf file and push again|||Mã thoát 2 nghĩa là cấu hình có lỗi; sửa tệp .tf rồi đẩy lại",
              "Exit code 2 means the state lock is busy; add -lock-timeout=10m and rerun the job|||Mã thoát 2 nghĩa là khoá state đang bận; thêm -lock-timeout=10m rồi chạy lại job",
              "Remove -detailed-exitcode: plan without the flag still tells the pipeline, by its exit code, whether there are changes|||Bỏ -detailed-exitcode: plan không có cờ vẫn cho pipeline biết, qua mã thoát, là có thay đổi hay không"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A. Real run (Terraform 1.5.7): with one change, plan -detailed-exitcode exits 2 and bash -e stopped there without running the next line; the same step with set +e and code=$? printed \"exit code = 2\" and could branch. B is the tempting mistake: a broken configuration gives exit code 1, not 2. C is wrong because a busy lock is an error (1) and shows a lock message. D is wrong: without the flag the same plan with one change exited 0, so the pipeline could no longer tell \"nothing to do\" from \"about to change something\". Lesson 11.1.|||A. Phép chạy thật (Terraform 1.5.7): có một thay đổi thì plan -detailed-exitcode thoát với mã 2 và bash -e dừng ngay, không chạy dòng sau; cùng bước ấy với set +e và code=$? in ra \"mã thoát plan = 2\" và rẽ nhánh được. B là lỗi dễ mắc nhất: cấu hình hỏng cho mã 1, không phải 2. C sai vì khoá bận là lỗi (mã 1) và có thông báo về khoá. D sai: bỏ cờ thì cùng plan một thay đổi thoát mã 0, pipeline không còn phân biệt được \"không có gì làm\" với \"sắp đổi hạ tầng\". Bài 11.1."
          },
          {
            "question": "The role labflow-apply (write access) has a trust policy with StringLike on sub = repo:acme/labflow:*. A teammate with write access opens a PR from a branch of the same repository; their workflow, triggered by pull_request, asks for permissions id-token: write and tries to assume labflow-apply. The job declares no environment. What happens?|||Role labflow-apply (quyền ghi) có chính sách tin cậy dùng StringLike trên sub = repo:acme/labflow:*. Một đồng đội có quyền ghi mở PR từ một nhánh của cùng kho; workflow của họ, chạy theo pull_request, xin permissions id-token: write và thử nhận labflow-apply. Job không khai environment. Chuyện gì xảy ra?",
            "options": [
              "Denied: GitHub gives OIDC tokens only to jobs that run on main after the pull request is merged|||Bị từ chối: GitHub chỉ cấp token OIDC cho job chạy trên main sau khi pull request đã merge",
              "Allowed: the sub is repo:acme/labflow:pull_request and the * matches it; pin the policy to the environment sub|||Được nhận: sub là repo:acme/labflow:pull_request, dấu * khớp nó; hãy siết về sub của environment",
              "Denied: a job without an environment cannot request an OIDC token at all|||Bị từ chối: job không có environment thì không xin được token OIDC",
              "Allowed only if the PR comes from a fork; a branch of the same repository is always denied by the trust policy|||Chỉ được nhận nếu PR đến từ bản fork; nhánh của cùng kho thì luôn bị chính sách tin cậy từ chối"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B. This is a SIMULATION of the trust-policy rules (StringEquals is an exact match, StringLike lets * match many characters), not real AWS IAM: with the wildcard policy the pull_request sub, the environment sub and the main-branch sub are all allowed; with StringEquals on the environment sub only that one is. A and C are wrong: the token is given to any job that asks with id-token: write; what decides is the sub in the policy. D is backwards: the rule has nothing to do with forks (a fork PR gets a read-only token and no secrets, lesson 11.1). The environment gate (branch rule, reviewers) belongs to GitHub, so both halves are needed. Caution: a repository created after 15/07/2026 also carries an immutable ID inside sub, so the exact string above would not match there; print the real claim of a test job before you write the policy (see lesson 11.2). Lesson 11.2.|||B. Đây là MÔ PHỎNG quy tắc của chính sách tin cậy (StringEquals khớp nguyên văn, StringLike cho * khớp nhiều ký tự), không phải AWS IAM thật: với chính sách có dấu sao thì sub pull_request, sub environment và sub nhánh main đều được nhận; với StringEquals trên sub environment thì chỉ một cái được. A và C sai: token được cấp cho mọi job xin với id-token: write; thứ quyết định là sub trong chính sách. D ngược: luật này không liên quan tới fork (PR từ fork chỉ có token chỉ-đọc và không có bí mật, bài 11.1). Cổng của environment (luật nhánh, người duyệt) thuộc về GitHub nên cần cả hai nửa. Lưu ý: kho tạo sau 15/07/2026 có thêm ID bất biến trong sub, nên chuỗi nguyên văn ở trên sẽ không khớp ở kho mới; hãy in claim thật của một job thử trước khi viết chính sách (xem bài 11.2). Bài 11.2."
          },
          {
            "question": "You commit deploy.env with a Cloudflare token in it and push. Ten minutes later you notice, delete the line and commit \"remove token\". At HEAD the file is clean. What do you do next?|||Bạn commit deploy.env có chứa một token Cloudflare rồi push. Mười phút sau bạn phát hiện, xoá dòng đó và commit \"xoá token\". Ở HEAD tệp đã sạch. Bước tiếp theo của bạn là gì?",
            "options": [
              "Nothing: HEAD is clean, a scan of the current files finds no secret, and the commit was only up for ten minutes|||Không cần làm gì: HEAD đã sạch, quét các tệp hiện tại không thấy bí mật, và commit chỉ tồn tại mười phút",
              "Force-push a rewritten history; once the history is clean the same token is safe to keep using|||Force-push một lịch sử đã viết lại; lịch sử sạch rồi thì chính token đó dùng tiếp vẫn an toàn",
              "Move the same token into a repository-level secret and keep using it from there|||Chuyển đúng token đó vào secret cấp kho rồi dùng tiếp từ đó",
              "Revoke the token at the provider now and issue a narrow one; clean the history afterwards|||Thu hồi token ở nhà cung cấp ngay rồi cấp token hẹp hơn; dọn lịch sử sau"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D. Real run (git and gitleaks 8.30.1, a fake token generated at run time and printed masked): at HEAD the token appeared 0 times, yet git log -p still showed it on 2 lines, gitleaks scanning the history reported rule github-pat in the first commit (the fake token in the run has the shape of a GitHub PAT so that gitleaks recognises it; for a real Cloudflare token, if gitleaks has no rule of its own, you depend on a generic rule or a rule you write, so the exposure is the same), and gitleaks scanning only the current files reported nothing. A is exactly that false comfort. B is the tempting one: rewriting history is useful later, but every clone, fork and CI cache made in those ten minutes still holds the token, so revoke first. C keeps a leaked token alive. Lesson 11.2.|||D. Phép chạy thật (git và gitleaks 8.30.1, token giả sinh lúc chạy và in đã che): ở HEAD token xuất hiện 0 lần, nhưng git log -p vẫn thấy nó ở 2 dòng, gitleaks quét lịch sử báo rule github-pat ở commit đầu (token giả trong phép chạy có dạng GitHub PAT để gitleaks nhận ra; với token Cloudflare thật, nếu gitleaks không có rule riêng thì phải dựa vào rule chung hoặc rule tự viết, nên hiện tượng lộ vẫn như vậy), còn gitleaks chỉ quét tệp hiện tại thì không báo gì. A chính là sự yên tâm sai đó. B là phương án dễ chọn nhất: viết lại lịch sử có ích về sau, nhưng mọi bản clone, fork và cache CI tạo ra trong mười phút ấy vẫn giữ token, nên thu hồi trước. C giữ cho token đã lộ tiếp tục sống. Bài 11.2."
          },
          {
            "question": "You comment \"atlantis plan\" on PR #52 for infra/prod. Atlantis answers that the directory is locked by PR #41. Nobody is running anything right now; PR #41 is a colleague's experiment that has been open for two weeks. What is this lock, and what do you do?|||Bạn bình luận \"atlantis plan\" trên PR #52 cho infra/prod. Atlantis trả lời rằng thư mục đang bị khoá bởi PR #41. Lúc này không ai chạy gì; PR #41 là một thử nghiệm của đồng nghiệp đã mở hai tuần. Đây là khoá gì, và bạn làm gì?",
            "options": [
              "Atlantis's own lock on infra/prod, held by PR #41; ask its owner to close or unlock it|||Khoá riêng của Atlantis trên infra/prod, do PR #41 giữ; nhờ chủ PR đóng hoặc mở khoá",
              "A state lock left by a crashed run; find the lock ID and run terraform force-unlock|||Khoá state còn sót lại sau một lượt chạy bị chết; tìm mã khoá rồi chạy terraform force-unlock",
              "The state backend lock; wait for it to free itself, or raise -lock-timeout in the Atlantis workflow|||Khoá của backend state; chờ nó tự nhả, hoặc tăng -lock-timeout trong workflow của Atlantis",
              "A lock on the whole repository; every PR must wait until PR #41 is merged|||Khoá trên cả kho; mọi PR phải chờ tới khi PR #41 được merge"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A. The run for this quiz only illustrates that a state lock is a different thing: terraform plan -lock-timeout=1s on a local state succeeded at once (exit 0), but a local state never has a holder, so this does NOT check anything about Atlantis's lock. The Atlantis lock is a SIMULATION of the rule in the Atlantis docs (a lock per folder and workspace, from the plan until the PR is merged or closed or unlocked): PR #52 is refused while PR #41 holds it and runs once #41 is closed. B is the tempting one: force-unlock fixes the state lock, a different thing, and it is dangerous when a run is really in progress. C is wrong for the same reason; -lock-timeout does not wait out an Atlantis lock. D is wrong: the lock covers one folder and workspace. Lesson 11.3.|||A. Phép chạy cho quiz này chỉ minh hoạ rằng khoá state là chuyện khác: terraform plan -lock-timeout=1s trên state cục bộ thành công ngay (mã 0), nhưng state cục bộ không bao giờ có người giữ khoá, nên phép này KHÔNG kiểm gì về khoá của Atlantis. Khoá Atlantis là MÔ PHỎNG quy tắc trong tài liệu Atlantis (một khoá cho mỗi thư mục và workspace, từ lúc plan tới khi PR được merge hoặc đóng hoặc mở khoá): PR #52 bị từ chối khi PR #41 còn giữ khoá và chạy được sau khi #41 đóng. B là phương án dễ chọn nhất: force-unlock chữa khoá state, một thứ khác, và nguy hiểm nếu có một lượt đang chạy thật. C sai cùng lý do; -lock-timeout không chờ hết được khoá của Atlantis. D sai: khoá chỉ phủ một thư mục và workspace. Bài 11.3."
          },
          {
            "question": "The Argo CD Application labflow-prod has syncPolicy: automated: {} (neither prune nor selfHeal written). Git says replicas: 2. At 14:00 someone runs kubectl scale deployment labflow-api --replicas=10 on the cluster. At 14:10, what do you see?|||Application labflow-prod của Argo CD có syncPolicy: automated: {} (không viết prune lẫn selfHeal). Git ghi replicas: 2. Lúc 14:00 có người chạy kubectl scale deployment labflow-api --replicas=10 trên cụm. Lúc 14:10 bạn thấy gì?",
            "options": [
              "Synced: Argo CD only compares Git with Git, so a change made in the cluster is invisible to it|||Synced: Argo CD chỉ so Git với Git nên thay đổi làm trong cụm nằm ngoài tầm nhìn của nó",
              "OutOfSync (Git 2, cluster 10), and the cluster stays at 10 because selfHeal is off by default|||OutOfSync (Git 2, cụm 10), và cụm vẫn ở 10 vì selfHeal mặc định tắt",
              "Synced again within seconds, because automated always includes selfHeal|||Synced lại trong vài giây, vì automated luôn kèm selfHeal",
              "Degraded: more replicas than Git says counts as an unhealthy application|||Degraded: nhiều bản sao hơn Git ghi bị coi là ứng dụng không khoẻ"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B. This is a SIMULATION of the rules on the Argo CD \"Automated Sync Policy\" page (not a real Argo CD): the file was read with js-yaml and gave prune=false, selfHeal=false; the cluster stayed at 10 and the status was OutOfSync; with selfHeal: true added, the next pass set replicas back to 2. Check it on a real cluster (the Kubernetes course builds one with kind). A is wrong: Argo CD compares Git with the live cluster; that is how OutOfSync appears. C is the tempting mistake: selfHeal is off by default. D mixes up OutOfSync (differs from Git) with Degraded (an object is unhealthy). Lesson 11.4.|||B. Đây là MÔ PHỎNG quy tắc ở trang \"Automated Sync Policy\" của Argo CD (không phải Argo CD thật): tệp được đọc bằng js-yaml cho prune=false, selfHeal=false; cụm vẫn ở 10 và trạng thái là OutOfSync; khi thêm selfHeal: true thì lượt sau đặt replicas về lại 2. Hãy kiểm trên cụm thật (khoá Kubernetes dựng một cụm bằng kind). A sai: Argo CD so Git với cụm đang chạy; OutOfSync xuất hiện từ đó. C là lỗi dễ mắc nhất: selfHeal mặc định tắt. D lẫn OutOfSync (khác Git) với Degraded (một đối tượng không khoẻ). Bài 11.4."
          },
          {
            "question": "A teammate wants to commit secret.yaml to the config repository, with data: DB_PASSWORD: bGFiZmxvdy1kZW1vLWtob25nLXBoYWktbWF0LWtoYXUtdGhhdA==, for the GitOps agent to apply. \"It is encoded, so it is safe.\" What is the right assessment?|||Một đồng đội muốn commit secret.yaml vào kho cấu hình, với data: DB_PASSWORD: bGFiZmxvdy1kZW1vLWtob25nLXBoYWktbWF0LWtoYXUtdGhhdA==, để agent GitOps áp dụng. \"Nó đã được mã hoá nên an toàn.\" Đánh giá đúng là gì?",
            "options": [
              "Safe: base64 is a kind of encryption, and only the agent in the cluster holds the key|||An toàn: base64 là một kiểu mã hoá, và chỉ agent trong cụm giữ khoá",
              "Safe once the repository is private: base64 plus a private repository equals an encrypted secret|||An toàn khi kho ở chế độ riêng tư: base64 cộng với kho riêng tư bằng một bí mật đã mã hoá",
              "Safe, because the pull model of GitOps means the secret never leaves the cluster|||An toàn, vì mô hình kéo của GitOps nghĩa là bí mật không bao giờ rời cụm",
              "Not safe: anyone decodes base64 with one command; seal it, encrypt it with SOPS, or keep it out of Git|||Không an toàn: ai cũng giải được base64 bằng một lệnh; hãy niêm phong hoặc để ngoài Git"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D. Real run (kubectl v1.34.1 client with --dry-run=client, no cluster): kubectl create secret generic produced exactly this kind of manifest with the value in base64, and base64 --decode turned it back into the password with no key at all. A is the false belief. B is the tempting one: a private repository only narrows who can read, but every teammate, every CI job and every old clone still reads it, and deleting it later does not remove it from history. C confuses where the agent runs with what sits in Git. Lesson 11.4 (and 11.5 for secrets in state).|||D. Phép chạy thật (kubectl v1.34.1 client với --dry-run=client, không có cụm): kubectl create secret generic sinh đúng kiểu bản khai này với giá trị dạng base64, và base64 --decode đổi nó về mật khẩu mà không cần khoá nào. A là niềm tin sai. B là phương án dễ chọn nhất: kho riêng tư chỉ thu hẹp người đọc được, nhưng mọi đồng đội, mọi job CI và mọi bản clone cũ vẫn đọc được, và xoá về sau không gỡ nó khỏi lịch sử. C lẫn chỗ agent chạy với thứ nằm trong Git. Bài 11.4 (và 11.5 cho bí mật trong state)."
          },
          {
            "question": "One Terraform configuration creates the cluster and, in the same files, declares provider \"helm\" whose host comes from the cluster resource, plus a helm_release for an ingress add-on. The first apply on your laptop worked. Later the cluster is replaced and a plan in CI fails because the helm provider has no cluster address. What is the best fix?|||Một cấu hình Terraform tạo cụm và, trong cùng các tệp, khai provider \"helm\" có host lấy từ resource cụm, kèm một helm_release cho add-on ingress. Lần apply đầu trên laptop chạy được. Về sau cụm bị thay và plan ở CI lỗi vì provider helm không có địa chỉ cụm. Cách sửa tốt nhất là gì?",
            "options": [
              "Nothing to fix: it worked once, so the CI failure is a network problem on the runner|||Không có gì để sửa: nó đã chạy được một lần nên lỗi ở CI là sự cố mạng của runner",
              "Add depends_on = [the cluster resource] to the helm_release so that the chart always waits for the cluster|||Thêm depends_on = [resource cụm] vào helm_release để chart luôn chờ cụm dựng xong",
              "Split it into two states: one creates the cluster, the other reads its address and installs the add-on|||Tách thành hai state: một cái tạo cụm, cái kia đọc địa chỉ cụm rồi cài add-on",
              "Pin the helm provider to an older version, since the newest one needs the address earlier|||Ghim provider helm ở phiên bản cũ hơn, vì bản mới nhất cần địa chỉ sớm hơn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C. Real run (Terraform 1.5.7, local files; the helm and kubernetes providers themselves did not run, the authoring machine has no cluster): changing the node image made the plan replace the cluster and print the endpoint output as \"(known after apply)\", which is the situation a provider block would be in. A second configuration read the endpoint from the first one's state with terraform_remote_state and planned and applied normally. A is the tempting mistake: the first apply works because the cluster is built first, which is why the design fools people. B does not help: depends_on orders resources, it does not give a provider an address that is still unknown. D is unrelated to the cause. Note: the exact provider error (usually that it cannot connect to the cluster) is inferred from the unknown value and from lesson 11.5; it was not run with a real helm provider. Lesson 11.5.|||C. Phép chạy thật (Terraform 1.5.7, tệp cục bộ; bản thân provider helm và kubernetes không chạy, máy soạn không có cụm): đổi image của node làm plan thay cụm và in output endpoint là \"(known after apply)\", đúng hoàn cảnh mà một khối provider sẽ gặp. Cấu hình thứ hai đọc endpoint từ state của cấu hình thứ nhất bằng terraform_remote_state và plan, apply bình thường. A là lỗi dễ mắc nhất: lần apply đầu chạy được vì cụm được dựng trước, và chính vì vậy thiết kế này đánh lừa người ta. B không giúp: depends_on sắp thứ tự tài nguyên, không đưa cho provider một địa chỉ vẫn chưa biết. D không liên quan tới nguyên nhân. Lưu ý: lỗi cụ thể của provider (thường là báo không kết nối được cụm) được suy từ giá trị chưa biết và bài 11.5, chưa chạy với helm thật. Bài 11.5."
          }
        ]
      },
    },
  ],
};
