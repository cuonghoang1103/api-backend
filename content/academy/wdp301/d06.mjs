/**
 * WDP301 — chương 6 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WDP301) 2026-12-07T06:45.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 6,
  lessons: [
    {
      title: "6.2 — Git flow for a 5-person team: branching, rebase vs merge & conflicts|||6.2 — Git flow cho nhóm 5 người: mô hình nhánh, rebase vs merge & xung đột",
      slug: "wdp301-d6-2-git-flow-nhom",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Các lệnh Git hằng ngày (CQ3.3), chọn mô hình nhánh cho đồ án 1 kỳ, đặt tên nhánh gắn issue, Conventional Commits, phân biệt merge/rebase/squash, giải xung đột, stash, cherry-pick và revert vs reset chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 6 · Lesson 6.2 · All Iterations (FLM Sessions 7–52 · CLO4, CLO5 · CQ3.3)</span>
<h2>Git flow for a 5-person team: branching models, feature branches, rebase vs merge and conflicts</h2>
<p class="lead">Using Git alone on a personal assignment is easy — you commit straight to <code>main</code> and push whenever it works. Put five students on the same MERN repository for a whole semester, and that habit turns into overwritten files, broken demos, and midnight panic before On-going Assessment. In this lesson you will master the exact daily Git commands your lecturer asks about in <strong>CQ3.3</strong>, pick the right branching model for a one-semester WDP301 project, tie every branch and commit to a GitLab issue with Conventional Commits, see <strong>merge vs rebase vs squash</strong> produce three completely different commit graphs in real Git runs, resolve a real merge conflict without losing a teammate's code, and wield <code>git stash</code>, <code>cherry-pick</code>, <code>revert</code>, <code>reset</code>, and <code>reflog</code> safely without ever force-pushing a shared branch.</p>

<div class="callout ok"><strong>Where this fits in the WDP301 syllabus (FLM sylID 12037):</strong> GitLab collaboration runs continuously across <strong>every iteration</strong> of the project — <strong>CONSTRUCTION</strong> (Iteration 1: Sessions 7–18, Iteration 2: Sessions 19–30, Iteration 3: Sessions 31–42) and <strong>CLOSING</strong> (Final Iteration: Sessions 43–52). The syllabus requires every team member to collaborate via GitLab in every phase. This lesson directly develops <strong>CLO4</strong> (professional engineering attitude and team discipline) and <strong>CLO5</strong> (clear technical communication through branches and commit history), and directly answers constructive question <strong>CQ3.3</strong> (<em>"Which Git commands do you use, and how do you use them?"</em>). Officially, FLM grades submitted deliverables (SRS, SDS, Codes, Tasks/Issues Log, plus Release Document at Final) and LOC rated by complexity and quality across three <strong>On-going Assessments (20% each, 45 minutes per team, 180 rated LOC target)</strong> and the <strong>Final Project Presentation (40%, 45 minutes per team, 720 rated LOC target)</strong>; in practice, your lecturer may also use GitLab history to cross-check individual contributions and LOC — ask your class lecturer for their exact criteria. You set up your GitLab project and protected <code>main</code> in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>, practiced daily branch integration with tests in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>, and saw the high-level feature-branch overview in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Lesson 6.1</a>. Here we go deep into day-to-day Git operations; Merge Request reviews and GitLab CI pipelines follow in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>, and iteration ceremonies follow in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Lesson 6.4</a>.</div>

<h3>1. Why five developers collide in one repo — and the daily Git command loop (CQ3.3)</h3>
<p>Imagine five chefs editing one physical recipe binder at the same time on the same kitchen counter. Chef A erases step 2 on page 14 while Chef B rips out page 14 to rewrite the cooking temperature. Within ten minutes, nobody knows which recipe is valid. Software teams face the exact same chaos if all five students push straight to <code>main</code> or copy code over Zalo.</p>
<p>Git solves this by giving every developer a separate photocopy (a <strong>branch</strong>) to work on safely while keeping the master binder (<code>main</code>) clean and demo-ready. When your lecturer asks <strong>CQ3.3</strong> (<em>"Which Git commands do you use, and how do you use them?"</em>), they do not want a memorised list of 30 commands — they want to hear a disciplined, repeatable daily loop:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Sync latest main</span><span class="lz-d">Run <code>git fetch origin</code>, switch to <code>main</code>, and pull with <code>--ff-only</code> before starting any new issue.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Create issue branch</span><span class="lz-d">Run <code>git switch -c feat/42-booking-cancel-rule</code> so your work is isolated and tied to GitLab Issue #42.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Inspect &amp; stage selectively</span><span class="lz-d">Check <code>git status -sb</code> and <code>git diff</code>; stage clean logical chunks with <code>git add</code> or <code>git add -p</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Commit atomically</span><span class="lz-d">Write a clear Conventional Commit message describing one logical change, then run local tests.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Pull main daily &amp; push</span><span class="lz-d">Integrate recent changes from <code>origin/main</code> early so conflicts stay tiny, then run <code>git push -u origin &lt;branch&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">MR, merge &amp; clean up</span><span class="lz-d">Open a Merge Request on GitLab (Lesson 6.3) and tick <em>Delete source branch</em>. Once merged, switch to <code>main</code>, run <code>git fetch -p</code> and pull, then delete the local branch with <code>git branch -d</code> (regular merge) or <code>git branch -D</code> (after squash-merge, once confirmed merged).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Daily command</th>
      <th>What it actually does</th>
      <th>When you use it on ClinicBook G03</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>git status -sb</code></td>
      <td>Shows current branch and modified/staged/untracked files in compact form</td>
      <td>Before every <code>add</code>, <code>commit</code>, <code>switch</code>, or <code>merge</code> — never fly blind</td>
    </tr>
    <tr>
      <td><code>git fetch origin</code></td>
      <td>Downloads new commits and branches from GitLab <em>without</em> modifying your working files</td>
      <td>Every morning and before integrating <code>origin/main</code> (safer to inspect first than blind <code>pull</code>)</td>
    </tr>
    <tr>
      <td><code>git pull --ff-only origin main</code></td>
      <td>Fast-forwards your local <code>main</code> to match GitLab; fails safely instead of creating an accidental merge commit if local <code>main</code> diverged</td>
      <td>Right after switching to <code>main</code> before creating a new feature branch</td>
    </tr>
    <tr>
      <td><code>git switch -c feat/42-…</code></td>
      <td>Creates and switches to a new branch (modern, clearer equivalent of <code>git checkout -b</code>)</td>
      <td>Every time you pick up a GitLab issue from the Iteration board</td>
    </tr>
    <tr>
      <td><code>git diff</code> / <code>git diff --staged</code></td>
      <td>Shows line-by-line changes before staging or before committing</td>
      <td>Self-reviewing your own code to catch stray <code>console.log</code> or debug hacks</td>
    </tr>
    <tr>
      <td><code>git add -p</code></td>
      <td>Stages individual hunks interactively instead of blindly adding every touched file</td>
      <td>Splitting an accidental two-in-one edit into two clean atomic commits</td>
    </tr>
    <tr>
      <td><code>git commit -m "…"</code></td>
      <td>Records a permanent snapshot on the current branch with author, timestamp, and parent hash</td>
      <td>After completing one coherent piece of logic or test suite</td>
    </tr>
    <tr>
      <td><code>git log --oneline --graph --decorate --all</code></td>
      <td>Prints a compact visual tree of commits and branch pointers</td>
      <td>Verifying where <code>HEAD</code>, <code>main</code>, and feature branches point before pushing or merging</td>
    </tr>
    <tr>
      <td><code>git push -u origin &lt;branch&gt;</code></td>
      <td>Uploads your feature branch to GitLab and sets upstream tracking (<code>-u</code>) for future <code>git push</code></td>
      <td>Sharing your work for a Merge Request or backing up progress at day's end</td>
    </tr>
    <tr>
      <td><code>git branch -d &lt;branch&gt;</code></td>
      <td>Deletes a local branch <strong>only if its commits are already merged into history</strong> (does <em>not</em> work after squash-merge — after verifying a squashed MR is merged, run <code>git fetch -p</code> and delete with <code>-D</code>)</td>
      <td>Keeping your local repo tidy after your MR is merged on GitLab</td>
    </tr>
  </tbody>
</table>

<p>If you want to review Git fundamentals (how snapshots work, why <code>fetch</code> differs from <code>pull</code>, and interactive <code>add -p</code>), revisit <a href="/courses/git/learn?lessonSlug=git-1-3-vong-lap-hang-ngay">Git Course — Lesson 1.3: The daily loop</a> and <a href="/courses/git/learn?lessonSlug=git-5-1-remote-fetch-pull">Lesson 5.1: Remote, fetch &amp; pull</a>.</p>

<h3>2. Choosing a branching model for a one-semester project: GitFlow vs GitHub Flow vs Trunk-Based</h3>
<p>Git was created by Linus Torvalds in April 2005, and over the years software teams converged on three well-known branching models. Every student team hears the name <strong>GitFlow</strong> (originally described by Vincent Driessen in 2010 in <em>"A successful Git branching model"</em>) and assumes it is mandatory for every project. In fact, Driessen himself later added a note of reflection pointing out that GitFlow was designed for scheduled, explicitly versioned software releases — whereas continuously delivered web applications often benefit from a simpler model.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-2-git-flow-nhom-a1.webp" alt="Visual comparison of three Git branching models: a multi-track five-lane GitFlow topology at top, a streamlined single main track with short feature loops and milestone stars for GitHub Flow in the middle, and a single trunk with short micro-branches for Trunk-Based Development at bottom"></p>

<table>
  <thead>
    <tr>
      <th>Branching model</th>
      <th>Branch structure</th>
      <th>Strengths</th>
      <th>Risks / overhead</th>
      <th>Fit for 5-person WDP301 team</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>GitFlow</strong> (2010)</td>
      <td>2 long-lived branches (<code>main</code> + <code>develop</code>) + 3 supporting types (<code>feature/*</code>, <code>release/*</code>, <code>hotfix/*</code>)</td>
      <td>Clear separation between production releases and ongoing development when maintaining multiple shipped versions</td>
      <td>Heavy merge bureaucracy (merge <code>feature</code> → <code>develop</code> → <code>release</code> → <code>main</code> AND back-merge <code>hotfix</code> into both <code>main</code> and <code>develop</code>); easy for beginners to drift out of sync</td>
      <td><strong>Usually too heavy</strong> unless your lecturer explicitly asks for a <code>develop</code> branch or you maintain separate staging vs production deployments</td>
    </tr>
    <tr>
      <td><strong>GitHub Flow</strong> (GitLab Feature-Branch Flow)</td>
      <td>1 long-lived protected branch (<code>main</code>) + short-lived branches per issue (<code>feat/*</code>, <code>fix/*</code>) + Merge Request + version tags</td>
      <td>Simple to learn in 5 minutes; <code>main</code> is always runnable and demoable; small MRs integrate daily with minimal conflict</td>
      <td>Requires discipline: never merge broken code into <code>main</code> and test before merging</td>
      <td><strong>Recommended default for WDP301</strong> — ideal for 3–5 students delivering 4 iterations in one semester</td>
    </tr>
    <tr>
      <td><strong>Trunk-Based Development (TBD)</strong></td>
      <td>Single trunk (<code>main</code>); developers commit directly or via ultra-short branches (&lt; 1 day) using automated CI + feature flags</td>
      <td>Fastest feedback, virtually zero merge hell; popular at high-velocity engineering teams</td>
      <td>Requires mature automated CI tests and feature flags; without them, one student's half-finished code breaks everyone's <code>main</code></td>
      <td><strong>Risky for beginners</strong> without strong CI gates — adopt the short-branch habit from TBD, but keep MR review before <code>main</code></td>
    </tr>
  </tbody>
</table>

<div class="callout ok"><strong>The practical verdict for ClinicBook (Team G03):</strong> Use <strong>GitHub Flow (short-lived feature branches off protected <code>main</code>)</strong> plus <strong>annotated Git tags</strong> at the end of each iteration (<code>v0.1.0-iter1</code>, <code>v0.2.0-iter2</code>, <code>v0.3.0-iter3</code>, <code>v1.0.0</code>). That way, when On-going Assessment 2 starts, your lecturer sees a spotless <code>main</code> branch, clickable Merge Requests, and exact milestone tags — without the ceremony of five competing branches. If your lecturer specifically requests a <code>develop</code> branch (for example, matching your team's habit from <a href="/academy/courses/software-development-project">SWP391</a>), use a 2-branch simplified variant (<code>main</code> for verified iteration demos, <code>develop</code> for daily MRs) and skip <code>release/*</code> until Final Iteration.</div>

<p><strong>How to create, push, and verify an iteration milestone tag:</strong> Right after the final MR of an iteration is merged into <code>main</code>, pull the latest <code>main</code> and run these three commands:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Create an annotated tag on the verified main commit</span>
git tag -a v0.1.0-iter1 -m "Milestone Iteration 1 - ClinicBook G03"

<span class="tok-comment"># 2. Push the tag explicitly to GitLab (a plain git push does NOT push tags!)</span>
git push origin v0.1.0-iter1

<span class="tok-comment"># 3. Inspect tags and annotation messages locally</span>
git tag -n</code></pre>

<p><strong>Watch out:</strong> running a regular <code>git push</code> only pushes commits on branches — it does <strong>not</strong> upload tags by default. If you skip <code>git push origin v0.1.0-iter1</code>, the tag stays trapped on your laptop. Once pushed, open your GitLab project sidebar and click <strong>Code → Tags</strong> to verify every iteration milestone snapshot (and download its exact source archive if needed during review).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — copying all five GitFlow branches on Week 2 without understanding back-merges.</strong> Many student teams create <code>main</code>, <code>develop</code>, <code>release/1.0</code>, and <code>hotfix/login</code> because they saw a pretty diagram online. By Iteration 2, half the team accidentally branches off <code>main</code> while the other half branches off <code>develop</code>, and a hotfix merged into <code>main</code> is never back-merged into <code>develop</code>. On demo morning, the bug mysteriously comes back from the dead. Pick the simplest model your team can execute cleanly every single day. For a deep comparison with release tags, see <a href="/courses/git/learn?lessonSlug=git-7-1-chien-luoc-nhanh">Git Course — Lesson 7.1: Branching strategies</a>.</p></div>

<h3>3. Issue-linked branch naming and Conventional Commits</h3>
<p>Think of a parcel at a delivery hub. If a box has no tracking number and a sticky note saying <em>"stuff for Minh"</em>, nobody can match it to an order when a customer asks where it is. In WDP301, your <strong>Tasks/Issues Log on GitLab</strong> is graded at every On-going Assessment and during the Final Presentation. If your branches are named <code>cuong-test</code> and your commits say <code>update code</code>, neither your teammates nor the grading panel can trace which code implements which use case or which LOC belongs to you.</p>

<p>Adopt two simple rules across all five teammates from Day 1:</p>
<ul>
  <li><strong>Branch naming rule:</strong> <code>&lt;type&gt;/&lt;issue-id&gt;-&lt;short-kebab-description&gt;</code> — lowercase, hyphens only, always starting with the GitLab issue number (for example <code>feat/42-booking-cancel-rule</code>, <code>fix/49-null-phone-crash</code>, <code>hotfix/55-auth-cookie</code>, <code>docs/19-api-contract</code>). On GitLab, starting a branch name with an issue ID or linking <code>Closes #42</code> in the Merge Request automatically links your code to the issue (details in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>).</li>
  <li><strong>Commit message rule (Conventional Commits 1.0.0 + Team G03 house rules):</strong> <code>&lt;type&gt;(&lt;scope&gt;): &lt;short imperative summary&gt; (#&lt;issue-id&gt;)</code> — keep the subject line under 72 characters and focus on <em>what</em> and <em>why</em> for one atomic change. <strong>Important distinction:</strong> the official <em>Conventional Commits 1.0.0</em> specification only defines <code>feat</code> and <code>fix</code> (plus <code>BREAKING CHANGE</code> / <code>!</code> for breaking changes). The other five types below (<code>test</code>, <code>refactor</code>, <code>docs</code>, <code>style</code>, <code>chore</code>) come from the widely adopted Angular convention (permitted by the spec), while the <code>&lt;= 72</code> character limit and <code>(#&lt;issue-id&gt;)</code> suffix are <strong>our own team rules</strong> for ClinicBook G03.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Commit type</th>
      <th>Origin</th>
      <th>Meaning</th>
      <th>Good ClinicBook G03 example</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>feat</code></td>
      <td>Spec 1.0.0 core</td>
      <td>A new user-facing feature or API capability</td>
      <td><code>feat(booking): enforce 120-min cancel cutoff (#42)</code></td>
    </tr>
    <tr>
      <td><code>fix</code></td>
      <td>Spec 1.0.0 core</td>
      <td>A bug fix</td>
      <td><code>fix(utils): guard non-string phone input (#49)</code></td>
    </tr>
    <tr>
      <td><code>test</code></td>
      <td>Angular convention</td>
      <td>Adding or updating automated unit/API tests</td>
      <td><code>test(booking): add 119/120-min boundary test (#42)</code></td>
    </tr>
    <tr>
      <td><code>refactor</code></td>
      <td>Angular convention</td>
      <td>Restructuring code without changing external behavior</td>
      <td><code>refactor(slots): extract overlap check helper (#51)</code></td>
    </tr>
    <tr>
      <td><code>docs</code></td>
      <td>Angular convention</td>
      <td>Documentation only (README, SRS notes, API docs)</td>
      <td><code>docs(api): document 409 SLOT_CONFLICT response (#19)</code></td>
    </tr>
    <tr>
      <td><code>style</code></td>
      <td>Angular convention</td>
      <td>Formatting, indentation, semicolons (no logic change)</td>
      <td><code>style(client): apply Prettier formatting to booking page (#22)</code></td>
    </tr>
    <tr>
      <td><code>chore</code></td>
      <td>Angular convention</td>
      <td>Build scripts, <code>.gitignore</code>, ESLint, package updates</td>
      <td><code>chore(init): scaffold booking cancel service</code></td>
    </tr>
  </tbody>
</table>

<p>Let's run this daily workflow for real in a clean temporary Git repository (<code>chay/wdp301-d6-2-git-flow-nhom/01-vong-lap-hang-ngay-va-conventional-commit.sh</code>) using our fake team identity <code>Dev A &lt;dev.a@example.com&gt;</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Initialize ClinicBook repo on main and create issue branch #42</span>
git -c init.defaultBranch=main init -q
<span class="tok-comment"># ... initial scaffold commit on main ...</span>
git switch -c feat/42-booking-cancel-rule

<span class="tok-comment"># 2. Edit server/services/booking-cancel.mjs to enforce BR-05 (120 min)</span>
git status -sb
git diff --stat
git add server/services/booking-cancel.mjs
git -c user.name="Dev A" -c user.email="dev.a@example.com" &#92;
  commit -m "feat(booking): enforce 120-min cancel cutoff (#42)"

<span class="tok-comment"># 3. Add a separate atomic commit for the boundary test (119 vs 120 min)</span>
node server/tests/booking-cancel.test.mjs
git add server/tests/booking-cancel.test.mjs
git -c user.name="Dev A" -c user.email="dev.a@example.com" &#92;
  commit -m "test(booking): add 119/120-min boundary test (#42)"

<span class="tok-comment"># 4. Inspect the clean commit graph</span>
git log --oneline --graph --decorate --all</code></pre>

<div class="out">=== 1. Khoi tao repo ClinicBook G03 (nhanh main) ===
=== 2. Tao nhanh tinh nang gan ma issue #42 ===
Switched to a new branch 'feat/42-booking-cancel-rule'
--- git status -sb ---
## feat/42-booking-cancel-rule
 M server/services/booking-cancel.mjs
--- git diff --stat ---
 server/services/booking-cancel.mjs | 5 ++++-
 1 file changed, 4 insertions(+), 1 deletion(-)
[feat/42-booking-cancel-rule 8f6932c] feat(booking): enforce 120-min cancel cutoff (#42)
 1 file changed, 4 insertions(+), 1 deletion(-)
PASS: BR-05 boundary checks (120=true, 119=false)
[feat/42-booking-cancel-rule 5d416a1] test(booking): add 119/120-min boundary test (#42)
 1 file changed, 5 insertions(+)
 create mode 100644 server/tests/booking-cancel.test.mjs
=== 3. Lich su nhin gon bang git log --oneline --graph ===
* 5d416a1 (HEAD -&gt; feat/42-booking-cancel-rule) test(booking): add 119/120-min boundary test (#42)
* 8f6932c feat(booking): enforce 120-min cancel cutoff (#42)
* ca0d62c (main) chore(init): scaffold booking cancel service</div>

<p>Notice how readable that log is: anyone on the team — or the lecturer during On-going Assessment — can tell in two seconds which commit added the BR-05 rule, which commit tested the 119/120-minute boundary, and which GitLab issue (<code>#42</code>) both belong to. Better yet, you can automate checking branch names and commit messages with a 20-line Node script (<code>chay/wdp301-d6-2-git-flow-nhom/06-kiem-tra-quy-uoc-git.mjs</code>) that you can later wire into GitLab CI or a Git hook:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Validate issue-linked branch names &amp; commit messages (Conventional Commits + Team G03 rules)</span>
const BRANCH_RE = /^(feat|fix|chore|docs|refactor|test|hotfix)&#92;/([1-9]&#92;d*)-[a-z0-9]+(-[a-z0-9]+)*$/;
const COMMIT_RE = /^(feat|fix|docs|style|refactor|test|chore)(&#92;([a-z0-9-]+&#92;))?!?: .{5,72}$/;

const branches = [
  'feat/42-booking-cancel-rule', 'fix/49-null-phone-crash', 'hotfix/55-auth-cookie',
  'feature-booking', 'feat/minh-dev', 'Fix/42-Cancel',
];
const commits = [
  'feat(booking): enforce 120-min cancel cutoff (#42)',
  'fix(utils): guard non-string phone input (#49)',
  'test(booking): add 119/120-min boundary test (#42)',
  'update code', 'fix: ok', 'Fixed bug booking',
];

for (const b of branches) console.log(&#96;&#36;{BRANCH_RE.test(b) ? 'PASS' : 'FAIL'} | &#36;{b}&#96;);
for (const c of commits) console.log(&#96;&#36;{COMMIT_RE.test(c) ? 'PASS' : 'FAIL'} | &#36;{c}&#96;);</code></pre>

<div class="out">=== KIEM TRA TEN NHANH (type/&lt;issue-id&gt;-mo-ta-ngan) ===
PASS | feat/42-booking-cancel-rule
PASS | fix/49-null-phone-crash
PASS | hotfix/55-auth-cookie
FAIL | feature-booking
FAIL | feat/minh-dev
FAIL | Fix/42-Cancel

=== KIEM TRA COMMIT MESSAGE (Conventional Commits + quy uoc nhom G03) ===
PASS | feat(booking): enforce 120-min cancel cutoff (#42)
PASS | fix(utils): guard non-string phone input (#49)
PASS | test(booking): add 119/120-min boundary test (#42)
FAIL | update code
FAIL | fix: ok
FAIL | Fixed bug booking</div>

<p>For deeper practice writing commit messages that remain useful a year later and aligning team conventions, see <a href="/courses/git/learn?lessonSlug=git-1-4-loi-nhan-commit">Git Course — Lesson 1.4: Commit messages</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-3-1-quy-uoc">Agile Teamwork — Lesson 3.1: Branch &amp; commit conventions</a>.</p>

<h3>4. Merge vs Rebase vs Squash: seeing all three commit histories side by side</h3>
<p>Suppose Dev A branches off <code>main</code> to build <code>feat/43-slot-filter</code> and makes two commits. While Dev A is coding, Dev B merges Issue #41 into <code>main</code>. Now <code>main</code> and <code>feat/43-slot-filter</code> have diverged — like two train tracks splitting at a junction. How do we bring Dev A's work back into <code>main</code>? Git gives us three distinct ways, and each leaves a very different history:</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-2-git-flow-nhom-a2.webp" alt="Side-by-side comparison of three Git integration histories: a diamond merge commit preserving parallel branches on the left, a single straight re-stamped commit chain from rebase in the center, and multiple commits compressed into one clean commit via squash merge on the right"></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Three-way Merge (<code>--no-ff</code>)</span><span class="lz-v">Ties both tracks together with a new <strong>merge commit</strong> (2 parents) — <em>in one sentence: keeps both parallel lanes and original hashes visible as a branch diamond.</em></span></div>
  <div class="lz-layer"><span class="lz-k">2. Rebase + Fast-Forward</span><span class="lz-v">Lifts Dev A's commits and <strong>replays them on top of the latest <code>main</code></strong> — <em>in one sentence: rewrites your commits onto a new parent so history becomes one straight line with new hashes.</em></span></div>
  <div class="lz-layer"><span class="lz-k">3. Squash Merge (<code>--squash</code>)</span><span class="lz-v">Compresses all commits on the feature branch (even messy <code>wip</code> drafts) into <strong>one single clean commit</strong> on <code>main</code> — <em>in one sentence: one issue becomes one clean commit on <code>main</code>.</em></span></div>
</div>

<p>Let's prove it by running all three strategies on three identical copies of the exact same diverged repository (<code>chay/wdp301-d6-2-git-flow-nhom/02-so-sanh-merge-rebase-squash.sh</code>) and reading the real <code>git log --oneline --graph</code> outputs side by side:</p>

<pre><code class="language-bash"><span class="tok-comment"># Starting state (identical in all 3 repos):</span>
<span class="tok-comment"># main has 064e4c1 (#41 by Dev B); feat/43-slot-filter has 04ea7a8 + 8f1b9a7 (#43 by Dev A)</span>

<span class="tok-comment"># (A) 3-way merge keeping branch shape</span>
git merge --no-ff feat/43-slot-filter -m "Merge branch 'feat/43-slot-filter' into main"

<span class="tok-comment"># (B) Rebase feature onto main, then fast-forward main</span>
git switch feat/43-slot-filter
git rebase main
git switch main
git merge --ff-only feat/43-slot-filter

<span class="tok-comment"># (C) Squash all feature commits into one clean commit on main, then delete the branch</span>
git merge --squash feat/43-slot-filter
git commit -m "feat(slots): add doctor and availability filters (#43)"
git branch -d feat/43-slot-filter   <span class="tok-comment"># Fails: not fully merged (because squash made a new commit!)</span>
git branch -D feat/43-slot-filter   <span class="tok-comment"># Safe only after confirming the squash commit is on main</span></code></pre>

<div class="out">=== TRANG THAI TRUOC KHI GOP (giong nhau o ca 3 repo) ===
* 8f1b9a7 (feat/43-slot-filter) feat(slots): add filterAvailable helper (#43)
* 04ea7a8 feat(slots): add filterByDoctor helper (#43)
| * 064e4c1 (HEAD -&gt; main) feat(clinic): add clinic metadata (#41)
|/
* b13f7bd chore(init): add base app module

=== (A) 3-WAY MERGE: git merge --no-ff feat/43-slot-filter ===
Merge made by the 'ort' strategy.
 slot-filter.mjs | 2 ++
 1 file changed, 2 insertions(+)
 create mode 100644 slot-filter.mjs
*   9a135fe (HEAD -&gt; main) Merge branch 'feat/43-slot-filter' into main
|&#92;
| * 8f1b9a7 (feat/43-slot-filter) feat(slots): add filterAvailable helper (#43)
| * 04ea7a8 feat(slots): add filterByDoctor helper (#43)
* | 064e4c1 feat(clinic): add clinic metadata (#41)
|/
* b13f7bd chore(init): add base app module

=== (B) REBASE + FAST-FORWARD: git rebase main roi merge --ff-only ===
Rebased feat/43-slot-filter onto main
Updating 064e4c1..2f065d1
Fast-forward
 slot-filter.mjs | 2 ++
 1 file changed, 2 insertions(+)
 create mode 100644 slot-filter.mjs
* 2f065d1 (HEAD -&gt; main, feat/43-slot-filter) feat(slots): add filterAvailable helper (#43)
* a65fac8 feat(slots): add filterByDoctor helper (#43)
* 064e4c1 feat(clinic): add clinic metadata (#41)
* b13f7bd chore(init): add base app module

=== (C) SQUASH MERGE: gop 2 commit tinh nang thanh 1 commit sach ===
Automatic merge went well; stopped before committing as requested
Squash commit -- not updating HEAD
[main b58fadb] feat(slots): add doctor and availability filters (#43)
 1 file changed, 2 insertions(+)
 create mode 100644 slot-filter.mjs
error: the branch 'feat/43-slot-filter' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D feat/43-slot-filter'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
Deleted branch feat/43-slot-filter (was 8f1b9a7).
* b58fadb (HEAD -&gt; main) feat(slots): add doctor and availability filters (#43)
* 064e4c1 feat(clinic): add clinic metadata (#41)
* b13f7bd chore(init): add base app module</div>

<p><strong>Look closely at why the commit hashes changed in output (B) — different parent ⇒ different hash!</strong> Before rebase, Dev A's two commits were <code>04ea7a8</code> and <code>8f1b9a7</code>. After <code>git rebase main</code>, even though the file edits did not change by a single character, their hashes became <strong><code>a65fac8</code></strong> and <strong><code>2f065d1</code></strong> because a commit hash is computed from its tree contents, author/timestamp metadata, <em>and its parent commit hash</em>:</p>
<ul>
  <li><strong>Before rebase:</strong> <code>hash(code + metadata + parent b13f7bd)</code> = <code>04ea7a8</code> → next commit <code>hash(code + metadata + parent 04ea7a8)</code> = <code>8f1b9a7</code>.</li>
  <li><strong>After rebase:</strong> <code>hash(same code + metadata + parent 064e4c1)</code> = <strong><code>a65fac8</code></strong> → next commit <code>hash(same code + metadata + parent a65fac8)</code> = <strong><code>2f065d1</code></strong>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — violating the Golden Rule of Rebasing (never rebase a shared branch!).</strong> Because rebase creates brand-new commit hashes, if you rebase <code>main</code>, <code>develop</code>, or a feature branch that another teammate has already pulled, their laptop still holds the old hashes (<code>04ea7a8</code>, <code>8f1b9a7</code>) while GitLab holds the new ones (<code>a65fac8</code>, <code>2f065d1</code>). The next time they pull, Git thinks the same changes happened twice and explodes with duplicate commits and nasty conflicts. <strong>Rule:</strong> rebase <em>only</em> your own private feature branch before it is merged; on shared branches, always use merge or squash via Merge Request.</p></div>

<p>Which one should your WDP301 team choose on GitLab? <strong>Squash and merge</strong> is the cleanest default when a student has 6–8 small trial-and-error commits on a branch (one issue = one clean commit on <code>main</code>, easy to revert if anything breaks). <strong>Important cleanup note after Squash and merge (look at output C above!):</strong> because squash writes a brand-new commit (<code>b58fadb</code>) onto <code>main</code> without recording <code>feat/43-slot-filter</code>'s original commits as ancestors of <code>main</code>, Git thinks the branch is unmerged and <code>git branch -d</code> fails with <code>not fully merged</code>. When merging on GitLab with Squash, tick <strong>Delete source branch</strong>; locally, switch to <code>main</code>, run <code>git fetch -p</code> (to prune deleted remote branches) and pull <code>main</code>, and — <em>only after confirming your MR is merged</em> — delete your local branch with <code>git branch -D &lt;branch&gt;</code>. Meanwhile, <strong>Merge commit (<code>--no-ff</code>)</strong> is great when each commit on the branch is already atomic and you want the graph to preserve who contributed what inside a multi-person feature branch. To dig deeper into merge mechanics, see <a href="/courses/git/learn?lessonSlug=git-3-2-hai-kieu-merge">Git Course — Lesson 3.2: Two kinds of merge</a>, <a href="/courses/git/learn?lessonSlug=git-3-4-rebase-vs-merge">Lesson 3.4: Rebase vs merge</a>, and <a href="/courses/git/learn?lessonSlug=git-6-3-chien-luoc-merge">Lesson 6.3: Three merge strategies</a>.</p>

<h3>5. Creating and resolving a merge conflict calmly (real Git run)</h3>
<p>Students often freeze when they see red text screaming <code>CONFLICT (content)</code>. Take a breath: <strong>a merge conflict is NOT a bug or a crash</strong>. It is Git protecting you! Suppose Dev A edits line 3 of <code>booking-rules.mjs</code> to set <code>CANCEL_CUTOFF_MINUTES: 120</code> (matching SRS rule BR-05), while Dev B edits the exact same line on <code>main</code> to <code>90</code> and adds <code>LEAD_TIME_MINUTES: 30</code>. Git cannot guess whether the clinic wants 120 or 90 minutes, so it pauses the merge and marks the contested lines with three markers:</p>
<ul>
  <li><code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> … <code>=======</code>: during <code>git merge</code>, what is currently on <strong>your active branch</strong> (where <code>HEAD</code> points).</li>
  <li><code>=======</code> … <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; main</code>: during <code>git merge</code>, what is coming in from the <strong>other branch</strong> (<code>main</code>).</li>
</ul>

<div class="callout warn"><strong>Watch out — the two sides FLIP during <code>git rebase</code>!</strong> When you are on <code>feat/44-cancel-policy</code> and run <code>git rebase main</code>, Git first checks out <code>main</code> (so <code>HEAD</code> now points to the <em>target branch</em> <code>main</code>) and replays your commits one by one on top of it. Therefore, in a rebase conflict, <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> holds <strong><code>main</code></strong> (Dev B's <code>90</code> and <code>LEAD_TIME_MINUTES: 30</code>) while the bottom block (<code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; c0209aa (feat(booking): set cancel cutoff to 120 min (#44))</code>) holds <strong>your own commit</strong> (<code>120</code>). Always read the label next to <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> before picking a side so you don't accidentally discard your own code!</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Spot the conflicting files</div><div class="lz-nsub">Run <code>git status -sb</code> and look for <code>UU</code> (both modified). Do not panic — if you are not ready, <code>git merge --abort</code> (or <code>git rebase --abort</code>) safely cancels everything back to before you started.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Read both sides &amp; talk to your teammate</div><div class="lz-nsub">Never guess what your teammate meant. Ping them (or check the SRS/issue) to confirm why their branch changed those lines.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Combine intentionally &amp; remove all markers</div><div class="lz-nsub">Edit the file so it keeps the valid business logic from <em>both</em> branches, and make sure zero <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code>, or <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> lines remain.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Run the code and tests BEFORE committing</div><div class="lz-nsub">Verify syntax and run <code>npm test</code> (or <code>node --test</code>). A conflict resolved with broken syntax breaks the whole team's build.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Stage and finish the merge</div><div class="lz-nsub">Run <code>git add &lt;file&gt;</code> then <code>git commit</code> (for merge) or <code>git rebase --continue</code> (for rebase).</div></div></div>
</div>

<p>Let's watch this exact conflict happen and get resolved cleanly in <code>chay/wdp301-d6-2-git-flow-nhom/03-tao-va-giai-xung-dot.sh</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Dev A on feat/44-cancel-policy sets CANCEL_CUTOFF_MINUTES = 120 (BR-05)</span>
<span class="tok-comment"># Dev B on main sets CANCEL_CUTOFF_MINUTES = 90 and adds LEAD_TIME_MINUTES = 30</span>
git switch feat/44-cancel-policy
git merge main                 <span class="tok-comment"># Exits 1 with CONFLICT!</span>
git status -sb                 <span class="tok-comment"># Shows UU server/config/booking-rules.mjs</span>
cat server/config/booking-rules.mjs

<span class="tok-comment"># After checking SRS BR-05 with Dev B: keep 120 AND keep LEAD_TIME_MINUTES: 30</span>
<span class="tok-comment"># Verify with Node, then stage and complete the merge commit</span>
node -e "import('./server/config/booking-rules.mjs').then(m =&gt; console.log('Verified config:', JSON.stringify(m.BOOKING_RULES)))"
git add server/config/booking-rules.mjs
git commit -m "Merge branch 'main' into feat/44-cancel-policy (resolve BR-05)"</code></pre>

<div class="out">=== 1. Dev A chay git merge main -&gt; Git bao CONFLICT ===
Auto-merging server/config/booking-rules.mjs
CONFLICT (content): Merge conflict in server/config/booking-rules.mjs
Automatic merge failed; fix conflicts and then commit the result.
Exit code: 1

=== 2. Kiem tra git status -sb (chu y ky hieu UU = ca hai cung sua) ===
## feat/44-cancel-policy
UU server/config/booking-rules.mjs

=== 3. Noi dung tep bi xung dot (co 3 dau moc Git chen vao) ===
export const BOOKING_RULES = {
&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
  // BR-05 (SRS v1.2): phai huy truoc it nhat 120 phut
  CANCEL_CUTOFF_MINUTES: 120,
=======
  CANCEL_CUTOFF_MINUTES: 90,
  LEAD_TIME_MINUTES: 30,
&gt;&gt;&gt;&gt;&gt;&gt;&gt; main
  MAX_ACTIVE_BOOKINGS: 3,
};

=== 4. Giai xung dot sau khi trao doi voi Dev B (giu 120 theo BR-05 + giu LEAD_TIME_MINUTES) ===
Verified config: {"CANCEL_CUTOFF_MINUTES":120,"LEAD_TIME_MINUTES":30,"MAX_ACTIVE_BOOKINGS":3}
[feat/44-cancel-policy fb26736] Merge branch 'main' into feat/44-cancel-policy (resolve BR-05)

=== 5. Lich su sau khi giai xung dot xong ===
*   fb26736 (HEAD -&gt; feat/44-cancel-policy) Merge branch 'main' into feat/44-cancel-policy (resolve BR-05)
|&#92;
| * c86908d (main) feat(booking): add lead time and draft cancel cutoff (#45)
* | c0209aa feat(booking): set cancel cutoff to 120 min (#44)
|/
* 2c78b80 chore(config): add initial booking rules</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — blindly clicking "Accept Current Change" in VS Code.</strong> Look back at step 3 of the output above. If Dev A had blindly clicked <em>"Accept Current Change"</em> in VS Code to make the red highlights go away, <code>CANCEL_CUTOFF_MINUTES: 120</code> would survive — but Dev B's brand-new <code>LEAD_TIME_MINUTES: 30</code> line would be <strong>silently deleted</strong>! Always inspect both sides line by line and run your tests after resolving. For more conflict drills, see <a href="/courses/git/learn?lessonSlug=git-3-3-xung-dot">Git Course — Lesson 3.3: Resolving merge conflicts</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-3-4-merge">Agile Teamwork — Lesson 3.4: Merging &amp; resolving conflicts together</a>.</p></div>

<h3>6. The team developer's rescue kit: <code>git stash</code>, <code>cherry-pick</code>, <code>revert</code> vs <code>reset</code> and <code>reflog</code></h3>
<p>Real project weeks never move in a straight line. You are halfway through a feature when an urgent bug hits <code>main</code>, or someone merges a broken commit ten minutes before a checkpoint demo. Here are the four rescue tools every WDP301 developer needs — and the iron rule that keeps you from destroying your teammates' work.</p>

<h4>6.1 <code>git stash</code> and <code>git cherry-pick</code>: pausing half-done work &amp; picking one exact fix</h4>
<p>Imagine you are chopping vegetables for tomorrow's soup (<code>feat/48-doctor-schedule</code>) when a VIP guest orders an emergency dish right now (<code>fix/49-null-phone-crash</code>). You do not throw the half-chopped vegetables in the trash, nor do you serve them raw. You put them in a labeled box in the fridge (<strong><code>git stash push -m "…"</code></strong>), cook the urgent fix on a clean branch, and later pull your box back out (<strong><code>git stash pop</code></strong>).</p>
<p>And what if your team already tagged <strong><code>v0.1.0-iter1</code></strong> for On-going Assessment 1 (following our GitHub Flow + tags approach from Section 2, with no long-lived <code>release/*</code> branch), <code>main</code> has already moved ahead with unfinished Iteration 2 commits (such as <code>#46</code>), and you need to patch <em>only</em> that one phone-validation bugfix onto the frozen Iteration 1 demo snapshot? You cut a short-lived patch branch from the tag (<code>git switch -c hotfix/49-iter1-demo v0.1.0-iter1</code>) and use <strong><code>git cherry-pick &lt;commit-hash&gt;</code></strong>: it copies just that single commit's diff onto your current branch as a new commit without dragging in Iteration 2 code.</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Pause half-finished work on feat/48-doctor-schedule</span>
git stash push -m "wip: evening shift on schedule.mjs"
git stash list

<span class="tok-comment"># 2. Fix urgent crash on fix/49-null-phone-crash from main and merge into main</span>
git switch main
git switch -c fix/49-null-phone-crash
<span class="tok-comment"># ... guard typeof phone !== 'string' in server/utils/phone.mjs ...</span>
git commit -m "fix(utils): guard non-string phone input (#49)"
HOTFIX_SHA=$(git rev-parse --short HEAD)
<span class="tok-comment"># (On a real GitLab repo with protected main, this merge happens via MR; here we merge locally for demo brevity)</span>
git switch main
git merge --ff-only fix/49-null-phone-crash

<span class="tok-comment"># 3. Cut a temporary demo-patch branch from tag v0.1.0-iter1 and cherry-pick ONLY commit #49</span>
git switch -c hotfix/49-iter1-demo v0.1.0-iter1
git cherry-pick "$HOTFIX_SHA"

<span class="tok-comment"># 4. Return to feat/48-doctor-schedule and restore your stashed work</span>
git switch feat/48-doctor-schedule
git stash pop</code></pre>

<div class="out">=== 1. Dev A dang sua do schedule.mjs thi co bug gap tren main ===
## feat/48-doctor-schedule
 M server/utils/schedule.mjs

=== 2. Cat tam viec dang do bang git stash ===
Saved working directory and index state On feat/48-doctor-schedule: wip: evening shift on schedule.mjs
## feat/48-doctor-schedule
stash@{0}: On feat/48-doctor-schedule: wip: evening shift on schedule.mjs

=== 3. Tao nhanh fix/49 tu main, sua loi crash va gop vao main ===
[fix/49-null-phone-crash e6e0b05] fix(utils): guard non-string phone input (#49)
 1 file changed, 1 insertion(+)
Updating 3c4fb26..e6e0b05
Fast-forward
 server/utils/phone.mjs | 1 +
 1 file changed, 1 insertion(+)

=== 4. Va ban da tag v0.1.0-iter1 bang cherry-pick (khong keo theo commit #46 cua Iter 2) ===
Switched to a new branch 'hotfix/49-iter1-demo'
[hotfix/49-iter1-demo 08e4a2e] fix(utils): guard non-string phone input (#49)
 Date: Wed Oct 14 09:15:00 2026 +0700
 1 file changed, 1 insertion(+)
08e4a2e fix(utils): guard non-string phone input (#49)
c28779e chore(utils): add phone and schedule helpers
null -&gt; false | 0912345678 -&gt; true

=== 5. Quay lai nhanh feat/48-doctor-schedule va lay lai viec bang git stash pop ===
On branch feat/48-doctor-schedule
Changes not staged for commit:
  (use "git add &lt;file&gt;..." to update what will be committed)
  (use "git restore &lt;file&gt;..." to discard changes in working directory)
	modified:   server/utils/schedule.mjs

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (fb7101ea761040103b780f5c8e6ed70d6224373a)
## feat/48-doctor-schedule
 M server/utils/schedule.mjs</div>

<p>Notice two details in the run above: first, in your real GitLab repository where <code>main</code> is protected, step 3 merges <code>fix/49-null-phone-crash</code> into <code>main</code> through a <strong>Merge Request on GitLab</strong> rather than merging locally (the demo script uses local <code>git merge --ff-only</code> only to stay self-contained). Second, <code>git stash</code> ignores untracked new files by default; if you created brand-new files you also want to stash, add <code>-u</code> (<code>git stash push -u -m "…"</code>).</p>

<h4>6.2 <code>git revert</code> vs <code>git reset</code> (<code>--soft</code> / <code>--mixed</code> / <code>--hard</code>) and <code>git reflog</code></h4>
<p>This distinction is one of the most important safety lessons in team Git. Suppose a bad commit accidentally sets <code>LEAD_TIME_MINUTES = 0</code>. How you undo it depends on <strong>one single question: has this commit already been pushed to a shared branch?</strong></p>

<table>
  <thead>
    <tr>
      <th>Command</th>
      <th>Rewrites history?</th>
      <th>Moves <code>HEAD</code>?</th>
      <th>Resets Staging Area?</th>
      <th>Resets Working Tree?</th>
      <th>Safe on shared <code>main</code>?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>git revert &lt;sha&gt;</code></td>
      <td><strong>No</strong> — adds a brand-new inverse commit</td>
      <td>Forward (+1 commit)</td>
      <td>Applies inverse</td>
      <td>Applies inverse</td>
      <td><strong>YES — the ONLY safe way on shared branches</strong></td>
    </tr>
    <tr>
      <td><code>git reset --soft HEAD~1</code></td>
      <td>Yes (moves pointer back)</td>
      <td>Yes</td>
      <td>No (changes stay staged)</td>
      <td>No</td>
      <td><strong>No</strong> (local unpushed branch only)</td>
    </tr>
    <tr>
      <td><code>git reset --mixed HEAD~1</code> (default)</td>
      <td>Yes (moves pointer back)</td>
      <td>Yes</td>
      <td>Yes (unstages changes)</td>
      <td>No (files stay edited)</td>
      <td><strong>No</strong> (local unpushed branch only)</td>
    </tr>
    <tr>
      <td><code>git reset --hard HEAD~1</code></td>
      <td>Yes (moves pointer back)</td>
      <td>Yes</td>
      <td>Yes</td>
      <td><strong>Yes — discards uncommitted edits!</strong></td>
      <td><strong>No</strong> (local unpushed branch only)</td>
    </tr>
  </tbody>
</table>

<p>Think of accounting ledger books: on a <strong>shared company ledger</strong> (<code>main</code>), you never rip out a page with correction fluid — you write a new reversing entry (<strong><code>git revert</code></strong>) so the audit trail stays intact and everyone's books stay aligned. On your own <strong>private scratchpad</strong> (unpushed local commits), you may erase the last line with <strong><code>git reset</code></strong> — and if you accidentally hit <code>--hard</code> on a committed snapshot, <strong><code>git reflog</code></strong> is your local flight recorder that remembers where <code>HEAD</code> pointed over recent weeks so you can rescue it in one command!</p>

<p>Watch all five operations run for real in <code>chay/wdp301-d6-2-git-flow-nhom/05-revert-reset-va-reflog.sh</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Part A: Bad commit already on shared main -&gt; use git revert (safe, adds inverse commit)</span>
git revert --no-edit HEAD
git log --oneline -n 3

<span class="tok-comment"># Part B: Private unpushed branch feat/50-local-draft -&gt; compare 3 reset modes</span>
git reset --soft HEAD~1    <span class="tok-comment"># status: A  pagination.mjs (still staged)</span>
git reset --mixed HEAD~1   <span class="tok-comment"># status: ?? pagination.mjs (back in working tree)</span>
git reset --hard HEAD~1    <span class="tok-comment"># pagination.mjs disappears from disk!</span>

<span class="tok-comment"># Part C: Rescue the commit lost to --hard using git reflog</span>
git reflog -n 5 --format="%h %gd %gs"
git reset --hard a780cc6</code></pre>

<div class="out">=== PHAN A: Nhanh chung main da chia se -&gt; DUNG git revert (khong xoa lich su) ===
Truoc revert:
export const LEAD_TIME_MINUTES = 0; // loi tat nham khi debug!
[main 8673be2] Revert "fix(booking): temp bypass lead time for debug"
 Date: Thu Oct 15 09:15:00 2026 +0700
 1 file changed, 1 insertion(+), 1 deletion(-)
Sau revert:
export const LEAD_TIME_MINUTES = 30;
8673be2 Revert "fix(booking): temp bypass lead time for debug"
4abaf49 fix(booking): temp bypass lead time for debug
b99bd71 feat(booking): enforce 30-min lead time (BR-02)

=== PHAN B: Nhanh ca nhan chua push -&gt; phan biet reset --soft / --mixed / --hard ===
Commit nhap vua tao: a780cc6
--- 1) git reset --soft HEAD~1 (giu thay doi o Staging Area) ---
## feat/50-local-draft
A  pagination.mjs
--- 2) git reset --mixed HEAD~1 (mac dinh: dua thay doi ve Working Tree) ---
## feat/50-local-draft
?? pagination.mjs
--- 3) git reset --hard HEAD~1 (xoa luon tep trong thu muc lam viec) ---
HEAD is now at 8673be2 Revert "fix(booking): temp bypass lead time for debug"
File pagination.mjs con ton tai khong? NO

=== PHAN C: Cuu commit bi reset --hard bang git reflog ===
8673be2 HEAD@{0} reset: moving to HEAD~1
a780cc6 HEAD@{1} commit: feat(list): draft pagination limit (#50)
8673be2 HEAD@{2} reset: moving to HEAD~1
a780cc6 HEAD@{3} commit: feat(list): draft pagination limit (#50)
8673be2 HEAD@{4} reset: moving to HEAD~1
HEAD is now at a780cc6 feat(list): draft pagination limit (#50)
Sau khi cuu bang reflog, file pagination.mjs: export const PAGE_LIMIT = 20;</div>

<div class="callout danger"><strong>IRON RULE — NEVER run <code>git push --force</code> on a shared branch!</strong> Running <code>git push --force origin main</code> overwrites the remote history and breaks every teammate's local clone — and can wipe out commits pushed five minutes earlier by a teammate. Keep <strong>Protected Branch</strong> enabled on GitLab (Lesson 1.3) so GitLab rejects force-pushes on <code>main</code> at the server level. On your <em>own private feature branch</em> after rebasing locally, if you must update GitLab, always use <strong><code>git push --force-with-lease</code></strong> instead of <code>--force</code>: it refuses to overwrite the remote branch if anyone else unexpectedly pushed a commit you haven't fetched yet.</div>

<p>To practice the full undo toolkit in detail (including reverting a merge commit with <code>-m 1</code>), see <a href="/courses/git/learn?lessonSlug=git-4-2-reset">Git Course — Lesson 4.2: git reset</a>, <a href="/courses/git/learn?lessonSlug=git-4-3-revert">Lesson 4.3: git revert</a>, <a href="/courses/git/learn?lessonSlug=git-4-4-reflog">Lesson 4.4: git reflog</a>, <a href="/courses/git/learn?lessonSlug=git-4-5-stash">Lesson 4.5: git stash</a>, <a href="/courses/git/learn?lessonSlug=git-8-2-force-with-lease">Lesson 8.2: --force-with-lease</a>, and <a href="/courses/git/learn?lessonSlug=git-18-6-hoan-tac-merge">Lesson 18.6: Reverting a merge on main</a>.</p>

<h3>7. The attacker's angle &amp; real Git disasters: how one bad command wrecks a project</h3>
<p>Git is not just a collaboration tool — it is also a common attack surface and failure point on student and junior-developer repositories:</p>
<ul>
  <li><strong>Leaking <code>.env</code>, MongoDB Atlas credentials, or JWT secrets into a feature branch:</strong> A student runs <code>git add .</code> before checking <code>.gitignore</code>, commits <code>.env</code>, pushes to GitLab, notices the mistake, deletes <code>.env</code> in a second commit, and thinks everything is safe. <strong>It is not!</strong> Every commit in Git is an immutable snapshot; anyone who clones the repository or runs <code>git log -p -- .env</code> can still read the database password in plain text. <em>Defense:</em> treat any pushed secret as permanently compromised — rotate (revoke and regenerate) the database password and JWT secret immediately, then scrub the history before proceeding (see <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git Course — Lesson 8.3: Removing leaked secrets</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">WDP301 Lesson 3.2: Securing the team's API</a>).</li>
  <li><strong>Wiping a team's history via unguarded force-push:</strong> If <code>main</code> is not protected, a confused teammate following a random StackOverflow snippet (<code>git push -f origin main</code>) or a compromised developer account can overwrite weeks of commits right before On-going Assessment. <em>Defense:</em> enforce GitLab Protected Branches with force-push disabled, require Merge Requests (Lesson 6.3), and remember that teammates' local clones + <code>git reflog</code> still retain the original commit objects for recovery.</li>
  <li><strong>Spoofing or mismatching commit identity (<code>user.name</code> / <code>user.email</code>):</strong> By default, Git does not verify who typed <code>git config user.email</code>. A student using a personal Gmail on their laptop instead of their <code>@fpt.edu.vn</code> GitLab email ends up with commits unlinked to their GitLab profile — making their contribution graph look empty at defense time. Worse, someone could technically set another person's email locally. <em>Defense:</em> verify <code>git config user.email</code> matches your <code>@fpt.edu.vn</code> GitLab account on every machine; in production companies, teams enforce verified SSH/GPG commit signing (see <a href="/courses/git/learn?lessonSlug=git-12-2-ky-commit">Git Course — Lesson 12.2: Signing commits</a>).</li>
</ul>

<h3>8. Deliverable template &amp; self-check list for Git Flow</h3>
<p>Copy the team workflow file below into your GitLab repository root as <code>GIT_WORKFLOW.md</code> (full copy saved at <code>chay/wdp301-d6-2-git-flow-nhom/mau-git-workflow-clinicbook-g03.md</code>) so all five teammates follow the exact same rules from Iteration 1 to Final Presentation:</p>

<pre><code class="language-text"># GIT_WORKFLOW.md — ClinicBook (Team G03 · WDP301)

## 1. Branching model &amp; Iteration tags
- Model: GitHub Flow / GitLab Feature-Branch Flow on a single protected main branch.
- Protected main: Allowed to push = No one | Allowed to merge = Maintainers | Force push = Disabled.
- Tag each iteration on main and push the tag explicitly (plain git push does NOT push tags):
  git tag -a v0.1.0-iter1 -m "Milestone Iteration 1 - ClinicBook G03"
  git push origin v0.1.0-iter1
  (Verify locally with git tag -n and on GitLab under Code -&gt; Tags)

## 2. Branch naming (linked to GitLab Issue ID)
- Format: &lt;type&gt;/&lt;issue-id&gt;-&lt;short-kebab-description&gt;
- Allowed types: feat/, fix/, hotfix/, refactor/, test/, docs/, chore/
- Examples: feat/42-booking-cancel-rule | fix/49-null-phone-crash

## 3. Commit messages (Conventional Commits 1.0.0 + Team G03 house rules)
- Format: &lt;type&gt;(&lt;scope&gt;): &lt;imperative summary &lt;= 72 chars&gt; (#&lt;issue-id&gt;)
- Spec vs house rules: Conventional Commits 1.0.0 defines feat/fix (and BREAKING CHANGE/!);
  docs/style/refactor/test/chore follow the Angular convention; &lt;= 72 chars and (#id) are G03 rules.
- Examples: feat(booking): enforce 120-min cancel cutoff (#42)
- One logical change per commit (no "update code" dumps).

## 4. Merge, cleanup &amp; Undo policy
- Sync origin/main into feature branch daily before opening MR (see Lesson 6.3).
- Merge via GitLab MR: Squash and merge (default for multi-draft branches) or --no-ff merge commit.
- Tick "Delete source branch" on GitLab, run git fetch -p locally, then delete local branch
  with git branch -d (regular merge) or git branch -D (after squash-merge, once verified merged).
- NEVER force-push main. Undo broken commits on main with git revert only.</code></pre>

<div class="callout ok"><strong>Self-check list (recommended practice — not an official FU grading rubric):</strong>
<p>FLM officially specifies SRS, SDS, Codes, Tasks/Issues Log (plus Release Document at Final) and rated LOC; your class lecturer may use GitLab history to cross-check individual contributions/LOC, so confirm their specific criteria early. Use this list to self-audit before each On-going Assessment:</p>
<ol>
  <li><code>main</code> is protected on GitLab — no raw direct pushes bypassing Merge Requests.</li>
  <li>Branch names map cleanly to GitLab Issues in your Tasks/Issues Log.</li>
  <li>Each finished iteration has an annotated tag (<code>v0.1.0-iter1</code>…) pushed to GitLab and visible under <strong>Code → Tags</strong>.</li>
  <li>Commits appear steadily across weeks from <strong>every</strong> team member (not one giant dump the night before demo).</li>
  <li>Commit messages follow a clear convention so individual contributions and LOC are easy to trace if asked.</li>
  <li>Zero secrets (<code>.env</code>), zero <code>node_modules/</code>, and zero unresolved conflict markers exist in the repository.</li>
  <li>Every student can explain their own daily Git commands and how they resolved a conflict when asked CQ3.3.</li>
</ol></div>

<p><em>Next step:</em> Once your feature branch is cleanly committed and synced with <code>main</code>, you open a Merge Request, review each other's diffs, and let GitLab CI block broken code — we cover that complete lifecycle in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>, and how Git history feeds stand-ups, burndown, and fair contribution checks in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Lesson 6.4</a>.</p>

<h3>🎯 What the lecturer asks</h3>
<p>These four Q&amp;A questions mirror <strong>CQ3.3</strong> and typical On-going / Final Presentation defense questions:</p>
<ol>
  <li><strong>(CQ3.3) Which Git commands do you use, and how do you use them?</strong><br>
    <em>Good answer:</em> "Before starting a task I run <code>git fetch origin</code>, switch to <code>main</code>, and <code>git pull --ff-only origin main</code>. Then I create an issue-linked branch like <code>git switch -c feat/42-booking-cancel-rule</code>. While coding I check <code>git status -sb</code> and <code>git diff</code>, stage logically with <code>git add -p</code>, commit with Conventional Commits, pull <code>origin/main</code> daily to resolve conflicts early, run tests, and push with <code>git push -u origin …</code> to open a Merge Request on GitLab. After a squashed MR is merged, I run <code>git fetch -p</code> and remove my local branch with <code>git branch -D</code>."<br>
    <em>Common weak answer:</em> "I just run <code>git add .</code>, <code>git commit -m 'update'</code>, and <code>git push</code>."<br>
    <em>Why:</em> The weak answer reveals direct pushing without branching, review, syncing, or traceability — making it hard to demonstrate professional teamwork habits (CLO4) or back up individual contributions when asked.</li>
  <li><strong>Why did your 5-person team choose GitHub Flow instead of full 5-branch GitFlow?</strong><br>
    <em>Good answer:</em> "WDP301 delivers one web application across four short iterations in a single semester, not multiple parallel customer versions. GitHub Flow keeps one protected, always-demoable <code>main</code> branch with short issue branches and iteration tags (<code>v0.1.0-iter1</code>…), which prevents branch drift and back-merge mistakes while still giving full MR review and audit history."<br>
    <em>Common weak answer:</em> "Because GitFlow is too hard and we were lazy."<br>
    <em>Why:</em> Engineering decisions must be justified by project constraints (team size, release cadence, risk), not laziness.</li>
  <li><strong>How do <code>merge</code>, <code>rebase</code>, and <code>squash</code> differ in history, and when is <code>rebase</code> dangerous?</strong><br>
    <em>Good answer:</em> "3-way merge adds a merge commit preserving both branch paths and original hashes; rebase replays commits on top of the target branch to create a linear history with brand-new hashes; squash combines all commits on a feature branch into one clean commit. Rebase is dangerous on any shared branch (like <code>main</code>) because rewriting hashes breaks teammates' local histories."<br>
    <em>Common weak answer:</em> "Rebase is just a cleaner version of merge so we should rebase <code>main</code> whenever it gets messy."<br>
    <em>Why:</em> Rebasing a shared branch violates the Golden Rule of Rebasing and causes severe team sync failures.</li>
  <li><strong>You accidentally merged a buggy feature into <code>main</code> 30 minutes ago and two teammates already pulled it. How do you undo it?</strong><br>
    <em>Good answer:</em> "Because <code>main</code> is shared, I never run <code>git reset --hard</code> or <code>git push --force</code>. I run <code>git revert</code> (on the bad commit, or <code>git revert -m 1 &lt;merge-sha&gt;</code> for a merge commit) to add a new reversing commit, open a quick MR or push through Maintainer approval, and everyone simply pulls normally."<br>
    <em>Common weak answer:</em> "I run <code>git reset --hard HEAD~1</code> and <code>git push --force origin main</code> so nobody sees my mistake."<br>
    <em>Why:</em> Force-pushing <code>main</code> corrupts every teammate's repository and destroys auditability.</li>
</ol>

<p><strong>Quick scenario check (2 multiple-choice questions):</strong></p>
<ul>
  <li><strong>Scenario A:</strong> You are halfway through editing <code>schedule.mjs</code> on <code>feat/48-doctor-schedule</code> (code does not compile yet) when your lead asks you to fix a critical bug on <code>main</code> immediately. Which command saves your work cleanly without creating a broken commit?<br>
    A. <code>git reset --hard HEAD</code> · B. <code>git stash push -m "wip: schedule"</code> · C. <code>git revert HEAD</code> · D. <code>git push --force</code><br>
    <strong>Answer: B.</strong> <code>git stash</code> temporarily shelves uncommitted changes and restores a clean working tree so you can switch branches safely, then resume later with <code>git stash pop</code>. Option A would permanently delete your uncommitted edits!</li>
  <li><strong>Scenario B:</strong> After running <code>git merge main</code> on your feature branch, <code>git status -sb</code> displays <code>UU server/config/booking-rules.mjs</code>. What does <code>UU</code> mean and what must you do before <code>git commit</code>?<br>
    A. The file was deleted by both branches; run <code>git push -f</code> · B. Both branches modified the file with a conflict; resolve all conflict markers (<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> / <code>=======</code> / <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>), test, then <code>git add</code> and <code>git commit</code> · C. The file is untracked; add it to <code>.gitignore</code> · D. Git already fixed the conflict automatically.<br>
    <strong>Answer: B.</strong> <code>UU</code> stands for unmerged, both modified. You must inspect both sides, remove markers, verify tests pass, stage with <code>git add</code>, and commit to complete the merge.</li>
</ul>

<h3>How teams do this in industry</h3>
<p>In real software companies — including OJT projects at FPT Software — Git discipline is enforced by tooling, not memory. Protected branches reject direct pushes and force-pushes on <code>main</code>, <code>develop</code>, or <code>release/*</code>; commit-lint tools reject vague messages that omit ticket IDs; and most teams default to <strong>Squash and merge</strong> on Merge Requests so every ticket appears as one crisp, revertible commit in the release log. Junior engineers who keep their branches small, pull <code>main</code> every morning, and resolve conflicts calmly by talking to teammates earn trust in their very first week.</p>
<div class="note-ct"><strong>Real-world note from cuongthai.com:</strong> The source code of <code>cuongthai.com</code> (Next.js frontend + Node.js/Express/TypeScript backend) is managed in Git and tracked alongside sprint issues and boards in <strong>CT Work</strong>. Deployments are triggered through an explicit deploy script rather than auto-deploying on every blind push, which ensures only verified commits reach the live VPS behind nginx.</div>

<h3>What interviewers will ask</h3>
<p>OJT interviewers love asking behavioral Git questions (answer concisely using the <strong>STAR</strong> frame — Situation, Task, Action, Result):</p>
<ol>
  <li><strong>"Tell me about a tricky merge conflict you faced in a team project and how you handled it."</strong><br>
    <em>Sample STAR answer:</em> "(S) During Iteration 2 of our 5-person WDP301 clinic booking app, my teammate and I both edited <code>booking-rules.mjs</code> on different branches. (T) I needed to merge <code>main</code> into my cancellation-policy branch without breaking either rule. (A) Instead of clicking 'Accept Current' blindly, I read both sides of the conflict markers, confirmed with my teammate against SRS BR-05, combined my 120-minute cutoff with his new 30-minute lead-time constant, and ran our <code>node:test</code> suite before committing. (R) Our MR merged cleanly with zero regression and passed On-going Assessment 2 smoothly."</li>
  <li><strong>"When would you use <code>git revert</code> instead of <code>git reset</code>?"</strong><br>
    <em>Sample answer:</em> "I use <code>git revert</code> on any shared branch like <code>main</code> because it creates a new inverse commit without rewriting shared history. I only use <code>git reset</code> on local, unpushed commits on my own branch to clean up work before sharing — and I never force-push a shared branch."</li>
  <li><strong>"Why do teams enforce issue numbers in branch names and Conventional Commits?"</strong><br>
    <em>Sample answer:</em> "It gives instant traceability from every line of code back to the requirement or bug ticket, makes <code>git log</code> and release changelogs readable in seconds, and lets reviewers understand the intent of a change before reading the diff."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Run this drill locally</strong> (works in both <strong>Team Mode</strong> with 3–5 students on GitLab AND <strong>Solo Mode</strong> where you play both Dev A and Dev B on your laptop using two branches or two local clones):</p>
  <ol>
    <li><strong>Set up your sandbox repo &amp; collide two branches:</strong> Create a local folder <code>git-flow-practice</code>, run <code>git -c init.defaultBranch=main init</code>, add <code>booking-rules.mjs</code> with <code>CANCEL_CUTOFF_MINUTES: 60</code>, and commit (<code>chore(init): add booking rules</code>). On branch <code>feat/44-cancel-policy</code> (Dev A), change the cutoff to <code>120</code> and commit. Switch back to <code>main</code> (Dev B — or have a teammate push in Team Mode), change the cutoff to <code>90</code> and add <code>LEAD_TIME_MINUTES: 30</code>, and commit.</li>
    <li><strong>Trigger and resolve the conflict:</strong> Switch to <code>feat/44-cancel-policy</code>, run <code>git merge main</code>, inspect <code>git status -sb</code> (verify <code>UU</code>), resolve the file cleanly keeping <code>120</code> and <code>LEAD_TIME_MINUTES: 30</code>, verify with <code>node -e</code>, then <code>git add</code> and <code>git commit</code>.</li>
    <li><strong>Practice squash-merge cleanup (<code>-d</code> vs <code>-D</code>) &amp; annotated tags:</strong> Create <code>feat/43-slot-filter</code> from <code>main</code> with 2 small commits, switch back to <code>main</code>, squash-merge with <code>git merge --squash feat/43-slot-filter</code> + <code>git commit</code>. Try <code>git branch -d feat/43-slot-filter</code> to observe Git's <code>not fully merged</code> refusal, then delete it cleanly with <code>git branch -D feat/43-slot-filter</code>. Next, tag <code>main</code> with <code>git tag -a v0.1.0-iter1 -m "Milestone Iteration 1"</code> and inspect with <code>git tag -n</code> (in Team Mode, push with <code>git push origin v0.1.0-iter1</code> and verify under <strong>Code → Tags</strong> on GitLab).</li>
    <li><strong>Practice stash &amp; rescue:</strong> Edit a file without committing, run <code>git stash push -m "wip: test"</code>, verify <code>git status -sb</code> is clean, then restore with <code>git stash pop</code>. Make one dummy commit on a local branch, run <code>git reset --hard HEAD~1</code>, find the lost hash with <code>git reflog</code>, and restore it cleanly.</li>
    <li><strong>Add your team's rulebook:</strong> Copy the <code>GIT_WORKFLOW.md</code> template from Section 8 into your WDP301 project repository, adjust the team name and issue prefixes, and agree on it with all members (or save it in your Solo Mode project repo).</li>
  </ol>
  <p><strong>Done when:</strong> Running <code>git log --oneline --graph --all</code> shows your resolved merge commit and single squashed commit with zero leftover conflict markers (<code>grep -rn "&lt;&lt;&lt;&lt;&lt;&lt;&lt;" .</code> prints nothing), you observed <code>git branch -d</code> refusing the squashed branch and deleted it cleanly with <code>git branch -D</code>, <code>git tag -n</code> lists <code>v0.1.0-iter1</code> with its annotation message (and in Team Mode it appears under GitLab <strong>Code → Tags</strong>), your <code>reflog</code> rescue restored the deleted commit, and <code>GIT_WORKFLOW.md</code> is committed to your project repository.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Branching Model</span><span class="v">A team-wide convention defining which branches exist (such as <code>main</code>, <code>develop</code>, <code>feat/*</code>) and how code flows between them.</span></div>
  <div class="kv"><span class="k">Feature Branch</span><span class="v">A short-lived branch created off <code>main</code> for one specific issue or user story, keeping unfinished work isolated until reviewed.</span></div>
  <div class="kv"><span class="k">Conventional Commits</span><span class="v">A structured commit message specification (<code>type(scope): description</code>) whose 1.0.0 spec defines <code>feat</code> and <code>fix</code> (plus <code>BREAKING CHANGE</code>/<code>!</code>) and allows extra types (like Angular's <code>docs</code>, <code>test</code>, <code>refactor</code>, <code>chore</code>) and team conventions.</span></div>
  <div class="kv"><span class="k">Three-Way Merge</span><span class="v">Merging two diverged branches by comparing both tips against their common ancestor and creating a merge commit with two parents.</span></div>
  <div class="kv"><span class="k">Rebase</span><span class="v">Replaying commits from one branch onto a new base commit, producing a linear history with brand-new commit hashes.</span></div>
  <div class="kv"><span class="k">Squash Merge</span><span class="v">Combining all commits from a feature branch into a single clean commit on the target branch.</span></div>
  <div class="kv"><span class="k">Merge Conflict</span><span class="v">A pause triggered by Git when two branches edit overlapping lines differently, requiring a developer to choose or combine changes.</span></div>
  <div class="kv"><span class="k">Revert vs Reset</span><span class="v"><code>revert</code> safely undoes a shared commit by adding a new inverse commit; <code>reset</code> moves the branch pointer backward and is only safe on unpushed local history.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Master the 6-step daily Git loop (<code>fetch</code> → <code>pull --ff-only</code> → <code>switch -c</code> → <code>status</code>/<code>diff</code>/<code>add -p</code> → atomic commit → daily sync, MR &amp; branch cleanup) to answer <strong>CQ3.3</strong> clearly and practice strong teamwork habits (<strong>CLO4</strong>).</li>
  <li>For a 5-person, one-semester WDP301 team, <strong>GitHub Flow</strong> (protected <code>main</code> + short issue-linked branches + annotated iteration tags pushed explicitly with <code>git push origin &lt;tag&gt;</code>) beats heavy 5-branch GitFlow in clarity and reliability.</li>
  <li>Attach GitLab issue IDs to every branch (<code>feat/42-…</code>) and pair <strong>Conventional Commits 1.0.0</strong> (<code>feat</code>/<code>fix</code>) with common Angular types and team rules (<code>&lt;= 72</code> chars, <code>(#id)</code>) so code traces cleanly to your Tasks/Issues Log.</li>
  <li><strong>Merge</strong> preserves branch diamonds, <strong>Rebase</strong> creates a straight line with new commit hashes because each commit's parent changes (never rebase shared branches!), and <strong>Squash</strong> packs draft commits into one commit on <code>main</code> (clean up locally with <code>git fetch -p</code> + <code>git branch -D</code> once verified merged).</li>
  <li>Treat merge conflicts calmly: inspect <code>UU</code>, read both sides with your teammate (remembering that <code>HEAD</code> and your branch flip sides during <code>git rebase</code>!), remove all markers, test before committing, and use <code>git merge --abort</code> if needed.</li>
  <li>Use <code>git stash</code> to pause half-done work, <code>git cherry-pick</code> to copy one exact fix onto a tagged demo patch branch, <code>git revert</code> for any mistake already on shared <code>main</code>, <code>git reflog</code> to rescue local mistakes, and <strong>never force-push a shared branch</strong>.</li>
</ul>

<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Pro Git Book (2nd Edition, Official)</span><span class="lc-sub">Free official Git reference covering branching, merging, rebasing, stashing, and undoing changes from fundamentals to internals.</span></span>
</a>
<a class="link-card" href="https://www.conventionalcommits.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Conventional Commits 1.0.0 Specification</span><span class="lc-sub">Official specification for structured commit messages (feat, fix, scope, breaking changes) used across modern engineering teams.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation</span><span class="lc-sub">Official guide to protected branches, branch naming, issue linking, squash options, and team collaboration on GitLab.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-rebase" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Git Reference Manual — git-rebase</span><span class="lc-sub">Official documentation explaining how rebase replays commits, how to recover from upstream rebases, and when not to rebase.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-revert" target="_blank" rel="noopener">
  <span class="lc-ico">↩️</span>
  <span class="lc-body"><span class="lc-title">Git Reference Manual — git-revert</span><span class="lc-sub">Official manual for safely undoing commits (including merge commits with -m) on shared branches without rewriting history.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 6 · Bài 6.2 · Mọi Iteration (FLM Buổi 7–52 · CLO4, CLO5 · CQ3.3)</span>
<h2>Git flow cho nhóm 5 người: mô hình nhánh, nhánh tính năng, rebase vs merge và xung đột</h2>
<p class="lead">Dùng Git một mình cho bài lab cá nhân thì rất dễ — cứ commit thẳng lên <code>main</code> rồi push lúc nào chạy được là xong. Nhưng đặt 5 sinh viên vào chung một kho mã nguồn MERN suốt một học kỳ, thói quen đó sẽ biến thành ghi đè mã của nhau, vỡ demo và hoảng loạn lúc nửa đêm trước buổi On-going Assessment. Trong bài này, bạn sẽ nắm chắc trọn bộ lệnh Git hằng ngày giảng viên hỏi ở <strong>CQ3.3</strong>, chọn đúng mô hình nhánh cho đồ án 1 kỳ WDP301, gắn mã Issue GitLab vào tên nhánh và viết commit theo chuẩn Conventional Commits, tận mắt thấy <strong>merge vs rebase vs squash</strong> tạo ra ba dạng lịch sử khác hẳn nhau qua lệnh chạy thật, giải xung đột (merge conflict) bình tĩnh mà không làm mất code của đồng đội, và dùng thành thạo bộ cứu hộ <code>git stash</code>, <code>cherry-pick</code>, <code>revert</code>, <code>reset</code>, <code>reflog</code> mà tuyệt đối không bao giờ force-push lên nhánh chung.</p>

<div class="callout ok"><strong>Phần này khớp chỗ nào trong giáo trình WDP301 (FLM sylID 12037):</strong> Cộng tác trên GitLab diễn ra liên tục ở <strong>mọi iteration</strong> — pha <strong>CONSTRUCTION</strong> (Iteration 1: Buổi 7–18, Iteration 2: Buổi 19–30, Iteration 3: Buổi 31–42) và pha <strong>CLOSING</strong> (Final Iteration: Buổi 43–52). Giáo trình yêu cầu mọi thành viên dùng GitLab để cộng tác ở mọi pha. Bài này rèn trực tiếp <strong>CLO4</strong> (thái độ làm việc chuyên nghiệp và kỷ luật nhóm) và <strong>CLO5</strong> (giao tiếp kỹ thuật rõ ràng qua nhánh và lịch sử commit), đồng thời trả lời thẳng câu hỏi kiến tạo <strong>CQ3.3</strong> (<em>"Dùng những lệnh Git nào, dùng ra sao?"</em>). Theo FLM, đầu mục chấm chính thức ở 3 lần <strong>On-going Assessment (mỗi lần 20%, 45 phút/nhóm, mục tiêu 180 LOC quy đổi)</strong> và buổi <strong>Thuyết trình cuối kỳ (40%, 45 phút/nhóm, mục tiêu 720 LOC quy đổi)</strong> là SRS, SDS, Codes, Tasks/Issues Log (thêm Release Document ở cuối kỳ) cùng LOC theo độ phức tạp và chất lượng; trong thực tế giảng viên có thể dùng lịch sử GitLab để đối chiếu đóng góp/LOC của từng bạn — hãy hỏi giảng viên lớp bạn tiêu chí cụ thể. Bạn đã dựng GitLab và khoá nhánh <code>main</code> ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>, thực hành tích hợp nhánh hằng ngày kèm test ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>, và xem tổng quan feature-branch ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Bài 6.1</a>. Bài này đi sâu toàn bộ thao tác Git thực chiến; phần vòng đời Merge Request, code review và pipeline CI sẽ học tiếp ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>, còn vận hành iteration và xử lý nhóm ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Bài 6.4</a>.</div>

<h3>1. Vì sao 5 người dùng chung một kho Git lại dễ "đâm nhau" — và nhịp lệnh hằng ngày (CQ3.3)</h3>
<p>Hãy tưởng tượng 5 đầu bếp cùng sửa chung một cuốn sổ công thức nấu ăn bằng giấy trên cùng một chiếc bàn. Đầu bếp A lấy bút xoá bước 2 ở trang 14, đúng lúc đầu bếp B xé trang 14 ra để viết lại nhiệt độ nấu. Sau đúng 10 phút, chẳng ai còn biết công thức nào là bản đúng nữa. Nhóm 5 sinh viên làm đồ án MERN cũng rơi vào cảnh hệt như vậy nếu cả 5 người cùng push thẳng lên <code>main</code> hoặc gửi file nén ZIP qua Zalo.</p>
<p>Git giải quyết vấn đề này bằng cách cấp cho mỗi người một tờ bản sao riêng — gọi là <strong>nhánh (branch)</strong> — để thoải mái sửa chữa, trong khi cuốn sổ gốc (<code>main</code>) luôn sạch và chạy demo được bất cứ lúc nào. Khi giảng viên hỏi <strong>CQ3.3</strong> (<em>"Dùng những lệnh Git nào, dùng ra sao?"</em>), thầy cô không cần bạn đọc thuộc lòng 30 lệnh rời rạc — thầy cô muốn nghe một <strong>vòng lặp hằng ngày có kỷ luật</strong> gồm 6 bước sau:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đồng bộ main mới nhất</span><span class="lz-d">Chạy <code>git fetch origin</code>, chuyển về <code>main</code> rồi kéo bằng <code>git pull --ff-only origin main</code> trước khi nhận việc mới.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tạo nhánh gắn mã Issue</span><span class="lz-d">Chạy <code>git switch -c feat/42-booking-cancel-rule</code> để tách công việc riêng và gắn thẳng với Issue #42 trên GitLab.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Soi thay đổi &amp; chọn lọc</span><span class="lz-d">Kiểm tra <code>git status -sb</code> và <code>git diff</code>; đưa từng cụm sửa hợp lý vào vùng chờ (staging area) bằng <code>git add</code> hoặc <code>git add -p</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Commit nguyên tử</span><span class="lz-d">Viết lời nhắn theo quy ước Conventional Commits cho đúng 1 thay đổi logic, rồi chạy test ngay trên máy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kéo main hằng ngày &amp; push</span><span class="lz-d">Cập nhật thay đổi mới từ <code>origin/main</code> về nhánh mình mỗi ngày để xung đột (nếu có) thật nhỏ, sau đó chạy <code>git push -u origin &lt;nhánh&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Mở MR, gộp &amp; dọn nhánh</span><span class="lz-d">Tạo Merge Request (yêu cầu gộp mã) trên GitLab (xem Bài 6.3) và tick <em>Delete source branch</em>. Sau khi chắc chắn MR đã gộp, về <code>main</code>, chạy <code>git fetch -p</code> rồi pull mới nhất, và xoá nhánh local bằng <code>git branch -d</code> (nếu merge thường) hoặc <code>git branch -D</code> (nếu đã squash-merge).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Lệnh Git dùng hằng ngày</th>
      <th>Nó thật sự làm gì</th>
      <th>Khi nào dùng trên dự án ClinicBook G03</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>git status -sb</code></td>
      <td>In gọn tên nhánh hiện tại và trạng thái từng tệp (đã sửa, đã stage, chưa theo dõi)</td>
      <td>Trước mọi thao tác <code>add</code>, <code>commit</code>, <code>switch</code>, <code>merge</code> — không bao giờ gõ lệnh mù</td>
    </tr>
    <tr>
      <td><code>git fetch origin</code></td>
      <td>Tải commit và nhánh mới từ GitLab về kho cục bộ nhưng <em>không</em> động vào tệp bạn đang mở</td>
      <td>Đầu mỗi buổi làm việc và trước khi gộp <code>origin/main</code> (an toàn hơn <code>pull</code> mù quáng)</td>
    </tr>
    <tr>
      <td><code>git pull --ff-only origin main</code></td>
      <td>Chỉ kéo <code>main</code> theo kiểu tịnh tiến thẳng (fast-forward); tự báo dừng an toàn nếu <code>main</code> cục bộ lỡ có commit lạ</td>
      <td>Ngay sau khi chuyển sang <code>main</code> để chuẩn bị rẽ nhánh tính năng mới</td>
    </tr>
    <tr>
      <td><code>git switch -c feat/42-…</code></td>
      <td>Tạo nhánh mới và chuyển sang nhánh đó ngay (lệnh mới rõ nghĩa hơn <code>git checkout -b</code>)</td>
      <td>Mỗi lần nhận một Issue từ bảng công việc của Iteration</td>
    </tr>
    <tr>
      <td><code>git diff</code> / <code>git diff --staged</code></td>
      <td>Xem chi tiết từng dòng thêm/xoá trước khi stage hoặc trước khi commit</td>
      <td>Tự rà code để bắt <code>console.log</code> bỏ quên hoặc đoạn sửa nháp trước khi commit</td>
    </tr>
    <tr>
      <td><code>git add -p</code></td>
      <td>Chọn từng đoạn sửa (hunk) theo kiểu hỏi-đáp thay vì gom hết mọi tệp bằng <code>git add .</code></td>
      <td>Khi lỡ sửa 2 việc khác nhau trong cùng 1 tệp và muốn tách thành 2 commit sạch</td>
    </tr>
    <tr>
      <td><code>git commit -m "…"</code></td>
      <td>Chụp lại bản ảnh (snapshot) vĩnh viễn trên nhánh hiện tại kèm tác giả, thời gian và mã cha</td>
      <td>Sau khi hoàn thành trọn vẹn một mảnh logic hoặc một nhóm bài test</td>
    </tr>
    <tr>
      <td><code>git log --oneline --graph --decorate --all</code></td>
      <td>Vẽ cây lịch sử commit gọn gàng kèm vị trí <code>HEAD</code> và mọi nhánh</td>
      <td>Kiểm tra nhánh nào đang ở đâu trước khi merge, rebase hoặc push</td>
    </tr>
    <tr>
      <td><code>git push -u origin &lt;nhánh&gt;</code></td>
      <td>Đẩy nhánh tính năng lên GitLab và gắn liên kết theo dõi (upstream) cho những lần <code>git push</code> sau</td>
      <td>Khi sẵn sàng mở Merge Request hoặc sao lưu tiến độ cuối ngày lên GitLab</td>
    </tr>
    <tr>
      <td><code>git branch -d &lt;nhánh&gt;</code></td>
      <td>Xoá nhánh cục bộ <strong>chỉ khi đã gộp theo lịch sử (không áp dụng sau squash)</strong> — sau squash-merge, khi đã chắc MR gộp xong, chạy <code>git fetch -p</code> rồi xoá bằng <code>-D</code></td>
      <td>Dọn sạch máy sau khi Merge Request của mình đã được gộp vào <code>main</code></td>
    </tr>
  </tbody>
</table>

<p>Nếu bạn muốn ôn kỹ phần gốc (cơ chế ảnh chụp của Git, vì sao <code>fetch</code> khác <code>pull</code>, và cách dùng <code>add -p</code> từng bước), xem lại khoá Git chuyên sâu ở <a href="/courses/git/learn?lessonSlug=git-1-3-vong-lap-hang-ngay">Khoá Git — Bài 1.3: Vòng lặp hằng ngày</a> và <a href="/courses/git/learn?lessonSlug=git-5-1-remote-fetch-pull">Bài 5.1: Remote, fetch và pull</a>.</p>

<h3>2. Chọn mô hình nhánh cho đồ án 1 học kỳ: GitFlow vs GitHub Flow vs Trunk-Based</h3>
<p>Git do Linus Torvalds tạo ra vào tháng 4/2005, và trong ngành phần mềm dần hình thành ba <strong>mô hình nhánh (branching model)</strong> nổi tiếng nhất. Hầu hết nhóm sinh viên khi nghe tới quy trình nhóm đều nghĩ ngay đến <strong>GitFlow</strong> (do Vincent Driessen mô tả năm 2010 trong bài viết <em>"A successful Git branching model"</em>) và tưởng rằng dự án nào cũng bắt buộc dùng đủ 5 loại nhánh đó. Thực tế, chính tác giả Vincent Driessen về sau cũng thêm ghi chú nhìn lại rằng GitFlow sinh ra cho phần mềm đóng gói phát hành theo chu kỳ nhiều phiên bản song song — còn với các ứng dụng web giao liên tục, nhóm nên cân nhắc một mô hình đơn giản hơn.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-2-git-flow-nhom-a1.webp" alt="Minh hoạ so sánh ba mô hình nhánh Git: phía trên là sơ đồ năm làn song song phức tạp của GitFlow, ở giữa là mô hình gọn nhẹ một trục chính với các nhánh tính năng ngắn và mốc sao của GitHub Flow, phía dưới là trục chính duy nhất với các nhánh siêu ngắn của Trunk-Based Development"></p>

<table>
  <thead>
    <tr>
      <th>Mô hình nhánh</th>
      <th>Cấu trúc các nhánh</th>
      <th>Điểm mạnh</th>
      <th>Gánh nặng / rủi ro</th>
      <th>Độ phù hợp cho nhóm 5 người WDP301</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>GitFlow</strong> (2010)</td>
      <td>2 nhánh sống lâu (<code>main</code> + <code>develop</code>) + 3 nhánh hỗ trợ (<code>feature/*</code>, <code>release/*</code>, <code>hotfix/*</code>)</td>
      <td>Tách rạch ròi bản đang chạy thật với bản đang phát triển khi phải bảo trì nhiều phiên bản song song</td>
      <td>Thủ tục gộp nặng nề (<code>feature</code> → <code>develop</code> → <code>release</code> → <code>main</code>, rồi vá <code>hotfix</code> phải gộp ngược về CẢ <code>main</code> lẫn <code>develop</code>); người mới rất dễ quên và lệch nhánh</td>
      <td><strong>Thường quá cồng kềnh</strong>, trừ khi giảng viên lớp yêu cầu đích danh có nhánh <code>develop</code> hoặc nhóm chạy hai máy chủ staging/production riêng</td>
    </tr>
    <tr>
      <td><strong>GitHub Flow</strong> (GitLab Feature-Branch Flow)</td>
      <td>1 nhánh sống lâu được bảo vệ (<code>main</code>) + các nhánh ngắn theo Issue (<code>feat/*</code>, <code>fix/*</code>) + Merge Request + thẻ phiên bản (tag)</td>
      <td>Cả nhóm nắm được trong 5 phút; <code>main</code> luôn ở trạng thái chạy được và demo được; MR nhỏ tích hợp mỗi ngày ít xung đột</td>
      <td>Đòi hỏi kỷ luật: không bao giờ gộp code hỏng lên <code>main</code> và luôn tự kiểm trước khi gộp</td>
      <td><strong>Khuyến nghị mặc định cho WDP301</strong> — vừa vặn cho nhóm 3–5 sinh viên chạy 4 iteration trong 1 học kỳ</td>
    </tr>
    <tr>
      <td><strong>Trunk-Based Development (TBD — phát triển trên thân chính)</strong></td>
      <td>Một trục duy nhất (<code>main</code>); dev commit trực tiếp hoặc qua nhánh siêu ngắn (&lt; 1 ngày) dựa vào CI tự động + cờ bật/tắt tính năng (feature flag)</td>
      <td>Phản hồi cực nhanh, gần như triệt tiêu địa ngục merge; phổ biến ở đội ngũ kỹ sư giàu kinh nghiệm</td>
      <td>Cần bộ test tự động CI rất chặt và feature flag; nếu thiếu, code làm dở của 1 bạn sẽ làm gãy <code>main</code> của cả 4 bạn còn lại</td>
      <td><strong>Rủi ro cho nhóm mới</strong> nếu chưa có CI mạnh — chỉ nên học thói quen nhánh ngắn từ TBD, vẫn giữ cổng review MR trước <code>main</code></td>
    </tr>
  </tbody>
</table>

<div class="callout ok"><strong>Chốt lựa chọn thực tế cho ClinicBook (Nhóm G03):</strong> Hãy dùng <strong>GitHub Flow (nhánh tính năng ngắn rẽ từ <code>main</code> đã khoá bảo vệ)</strong> kết hợp gắn <strong>annotated tag (thẻ đánh dấu mốc có ghi chú)</strong> cuối mỗi iteration: <code>v0.1.0-iter1</code>, <code>v0.2.0-iter2</code>, <code>v0.3.0-iter3</code>, <code>v1.0.0</code>. Cách này giúp mỗi buổi On-going Assessment, giảng viên mở GitLab lên là thấy ngay một nhánh <code>main</code> sạch sẽ, chuỗi Merge Request minh bạch và từng mốc iteration rõ ràng mà cả nhóm không bị rối giữa 5 nhánh. Nếu giảng viên lớp bạn yêu cầu có nhánh <code>develop</code> (giống thói quen một số lớp <a href="/academy/courses/software-development-project">SWP391</a>), hãy dùng bản rút gọn 2 nhánh (<code>main</code> cho bản đã kiểm định để demo, <code>develop</code> cho MR hằng ngày) và bỏ qua <code>release/*</code> cho tới Final Iteration.</div>

<p><strong>Cách tạo, đẩy và kiểm tra annotated tag chốt mốc iteration:</strong> Ngay khi MR cuối cùng của iteration được gộp vào <code>main</code>, bạn kéo <code>main</code> mới nhất về máy rồi chạy đúng 3 lệnh sau:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo annotated tag gắn ghi chú mốc iteration ngay trên commit main đã kiểm chứng</span>
git tag -a v0.1.0-iter1 -m "Milestone Iteration 1 - ClinicBook G03"

<span class="tok-comment"># 2. Đẩy riêng tag lên GitLab (lệnh git push thông thường KHÔNG tự đẩy tag!)</span>
git push origin v0.1.0-iter1

<span class="tok-comment"># 3. Kiểm tra danh sách tag kèm ghi chú ngay trên máy</span>
git tag -n</code></pre>

<p><strong>Lưu ý rất hay quên:</strong> lệnh <code>git push</code> bình thường chỉ đẩy commit trên nhánh chứ <strong>không tự đẩy tag</strong>. Nếu quên bước <code>git push origin v0.1.0-iter1</code>, tag chỉ nằm trên máy bạn mà không hiện trên GitLab. Sau khi đẩy xong, vào thanh bên dự án trên GitLab chọn <strong>Code → Tags</strong> để xem trọn danh sách mốc iteration (kèm liên kết tới đúng commit và gói nén mã nguồn nộp được cho từng mốc).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép nguyên 5 nhánh GitFlow ngay Tuần 2 nhưng không hiểu luật gộp ngược (back-merge).</strong> Rất nhiều nhóm sinh viên lập đủ <code>main</code>, <code>develop</code>, <code>release/1.0</code>, <code>hotfix/login</code> chỉ vì thấy sơ đồ đẹp trên mạng. Tới Iteration 2, nửa nhóm lỡ rẽ nhánh từ <code>main</code>, nửa nhóm rẽ từ <code>develop</code>, rồi một bản vá <code>hotfix</code> gộp vào <code>main</code> nhưng quên gộp ngược vào <code>develop</code>. Sáng hôm bảo vệ, lỗi cũ "sống lại" ngay trước mặt giảng viên. Hãy chọn mô hình đơn giản nhất mà cả 5 người tuân thủ đều đặn mỗi ngày. Muốn học sâu thêm về chiến lược nhánh và gắn tag phát hành, xem <a href="/courses/git/learn?lessonSlug=git-7-1-chien-luoc-nhanh">Khoá Git — Bài 7.1: Chiến lược nhánh</a>.</p></div>

<h3>3. Đặt tên nhánh gắn mã Issue và Commit Message chuẩn (Conventional Commits)</h3>
<p>Hãy liên tưởng tới kho hàng giao nhận: nếu một kiện hàng không dán mã vận đơn mà chỉ ghi mảnh giấy tay <em>"đồ của Minh"</em>, khi khách hỏi đơn số #42 ở đâu thì cả kho bó tay. Trong WDP301, <strong>Tasks/Issues Log trên GitLab</strong> là tài liệu nộp chấm điểm ở mọi buổi On-going và Thuyết trình cuối. Nếu nhánh tên là <code>cuong-test</code> còn commit toàn ghi <code>update code</code>, cả đồng đội lẫn hội đồng chấm không thể truy vết xem đoạn code nào phục vụ Use Case nào và phần LOC nào thật sự do bạn làm.</p>

<p>Cả 5 thành viên cần thống nhất đúng hai quy ước ngay từ Ngày 1:</p>
<ul>
  <li><strong>Quy ước tên nhánh (Issue-linked branch naming):</strong> <code>&lt;type&gt;/&lt;issue-id&gt;-&lt;mo-ta-ngan-kebab-case&gt;</code> — viết thường toàn bộ, nối bằng dấu gạch ngang, luôn gắn mã Issue GitLab ở đầu (ví dụ: <code>feat/42-booking-cancel-rule</code>, <code>fix/49-null-phone-crash</code>, <code>hotfix/55-auth-cookie</code>, <code>docs/19-api-contract</code>). Khi mở Merge Request kèm dòng <code>Closes #42</code>, GitLab tự nối chặt nhánh, MR và Issue với nhau (chi tiết xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>).</li>
  <li><strong>Quy ước lời nhắn commit (Conventional Commits 1.0.0 + luật riêng nhóm G03):</strong> <code>&lt;type&gt;(&lt;scope&gt;): &lt;mô tả ngắn ≤ 72 ký tự, động từ nguyên thể&gt; (#&lt;issue-id&gt;)</code> — mỗi commit là một <strong>commit nguyên tử (atomic commit)</strong>: chỉ giải quyết trọn vẹn 1 việc logic, không gom 20 tệp sửa linh tinh vào một lần commit. <strong>Phân biệt rõ chuẩn và luật nhóm:</strong> Đặc tả <em>Conventional Commits 1.0.0</em> chỉ bắt buộc định nghĩa hai loại <code>feat</code> và <code>fix</code> (cộng <code>BREAKING CHANGE</code> / dấu <code>!</code> cho thay đổi phá vỡ tương thích). Năm loại còn lại (<code>test</code>, <code>refactor</code>, <code>docs</code>, <code>style</code>, <code>chore</code>) là quy ước phổ biến đến từ cộng đồng Angular (được đặc tả cho phép); còn giới hạn <code>≤ 72 ký tự</code> và hậu tố <code>(#&lt;issue-id&gt;)</code> là <strong>luật riêng của nhóm mình</strong> (ClinicBook G03).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Loại (<code>type</code>)</th>
      <th>Nguồn quy ước</th>
      <th>Ý nghĩa</th>
      <th>Ví dụ chuẩn trên ClinicBook G03</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>feat</code></td>
      <td>Spec 1.0.0 gốc</td>
      <td>Thêm tính năng mới hoặc năng lực API mới</td>
      <td><code>feat(booking): enforce 120-min cancel cutoff (#42)</code></td>
    </tr>
    <tr>
      <td><code>fix</code></td>
      <td>Spec 1.0.0 gốc</td>
      <td>Sửa lỗi phần mềm (bug)</td>
      <td><code>fix(utils): guard non-string phone input (#49)</code></td>
    </tr>
    <tr>
      <td><code>test</code></td>
      <td>Quy ước Angular</td>
      <td>Thêm hoặc cập nhật bài kiểm thử tự động</td>
      <td><code>test(booking): add 119/120-min boundary test (#42)</code></td>
    </tr>
    <tr>
      <td><code>refactor</code></td>
      <td>Quy ước Angular</td>
      <td>Tái cấu trúc mã cho gọn nhưng không đổi hành vi bên ngoài</td>
      <td><code>refactor(slots): extract overlap check helper (#51)</code></td>
    </tr>
    <tr>
      <td><code>docs</code></td>
      <td>Quy ước Angular</td>
      <td>Chỉ cập nhật tài liệu (README, ghi chú SRS, tài liệu API)</td>
      <td><code>docs(api): document 409 SLOT_CONFLICT response (#19)</code></td>
    </tr>
    <tr>
      <td><code>style</code></td>
      <td>Quy ước Angular</td>
      <td>Định dạng lề, dấu chấm phẩy bằng Prettier (không đổi logic)</td>
      <td><code>style(client): apply Prettier formatting to booking page (#22)</code></td>
    </tr>
    <tr>
      <td><code>chore</code></td>
      <td>Quy ước Angular</td>
      <td>Cấu hình dự án, <code>.gitignore</code>, ESLint, cập nhật gói</td>
      <td><code>chore(init): scaffold booking cancel service</code></td>
    </tr>
  </tbody>
</table>

<p>Hãy chạy thật toàn bộ vòng lặp này trong một kho Git tạm cô lập (<code>chay/wdp301-d6-2-git-flow-nhom/01-vong-lap-hang-ngay-va-conventional-commit.sh</code>) với danh tính giả <code>Dev A &lt;dev.a@example.com&gt;</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Khởi tạo repo ClinicBook trên nhánh main và tạo nhánh gắn issue #42</span>
git -c init.defaultBranch=main init -q
<span class="tok-comment"># ... tạo commit khởi tạo khung trên main ...</span>
git switch -c feat/42-booking-cancel-rule

<span class="tok-comment"># 2. Sửa server/services/booking-cancel.mjs áp luật BR-05 (120 phút)</span>
git status -sb
git diff --stat
git add server/services/booking-cancel.mjs
git -c user.name="Dev A" -c user.email="dev.a@example.com" &#92;
  commit -m "feat(booking): enforce 120-min cancel cutoff (#42)"

<span class="tok-comment"># 3. Tách riêng 1 commit nguyên tử cho bài test giá trị biên (119 vs 120 phút)</span>
node server/tests/booking-cancel.test.mjs
git add server/tests/booking-cancel.test.mjs
git -c user.name="Dev A" -c user.email="dev.a@example.com" &#92;
  commit -m "test(booking): add 119/120-min boundary test (#42)"

<span class="tok-comment"># 4. Xem lại cây lịch sử gọn gàng</span>
git log --oneline --graph --decorate --all</code></pre>

<div class="out">=== 1. Khoi tao repo ClinicBook G03 (nhanh main) ===
=== 2. Tao nhanh tinh nang gan ma issue #42 ===
Switched to a new branch 'feat/42-booking-cancel-rule'
--- git status -sb ---
## feat/42-booking-cancel-rule
 M server/services/booking-cancel.mjs
--- git diff --stat ---
 server/services/booking-cancel.mjs | 5 ++++-
 1 file changed, 4 insertions(+), 1 deletion(-)
[feat/42-booking-cancel-rule 8f6932c] feat(booking): enforce 120-min cancel cutoff (#42)
 1 file changed, 4 insertions(+), 1 deletion(-)
PASS: BR-05 boundary checks (120=true, 119=false)
[feat/42-booking-cancel-rule 5d416a1] test(booking): add 119/120-min boundary test (#42)
 1 file changed, 5 insertions(+)
 create mode 100644 server/tests/booking-cancel.test.mjs
=== 3. Lich su nhin gon bang git log --oneline --graph ===
* 5d416a1 (HEAD -&gt; feat/42-booking-cancel-rule) test(booking): add 119/120-min boundary test (#42)
* 8f6932c feat(booking): enforce 120-min cancel cutoff (#42)
* ca0d62c (main) chore(init): scaffold booking cancel service</div>

<p>Nhìn lịch sử ở trên, chỉ mất 2 giây để đồng đội hoặc giảng viên biết commit <code>8f6932c</code> thêm luật huỷ lịch 120 phút, commit <code>5d416a1</code> thêm bài test biên 119/120 phút, và cả hai đều phục vụ Issue <code>#42</code>. Thậm chí nhóm có thể dùng ngay một script Node 20 dòng (<code>chay/wdp301-d6-2-git-flow-nhom/06-kiem-tra-quy-uoc-git.mjs</code>) để tự kiểm tra tên nhánh và lời nhắn commit đạt chuẩn hay chưa (sau này gắn thẳng vào CI ở Bài 6.3):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Kiểm tra quy ước đặt tên nhánh gắn mã issue &amp; commit message (Conventional Commits + luật nhóm G03)</span>
const BRANCH_RE = /^(feat|fix|chore|docs|refactor|test|hotfix)&#92;/([1-9]&#92;d*)-[a-z0-9]+(-[a-z0-9]+)*$/;
const COMMIT_RE = /^(feat|fix|docs|style|refactor|test|chore)(&#92;([a-z0-9-]+&#92;))?!?: .{5,72}$/;

const branches = [
  'feat/42-booking-cancel-rule', 'fix/49-null-phone-crash', 'hotfix/55-auth-cookie',
  'feature-booking', 'feat/minh-dev', 'Fix/42-Cancel',
];
const commits = [
  'feat(booking): enforce 120-min cancel cutoff (#42)',
  'fix(utils): guard non-string phone input (#49)',
  'test(booking): add 119/120-min boundary test (#42)',
  'update code', 'fix: ok', 'Fixed bug booking',
];

for (const b of branches) console.log(&#96;&#36;{BRANCH_RE.test(b) ? 'PASS' : 'FAIL'} | &#36;{b}&#96;);
for (const c of commits) console.log(&#96;&#36;{COMMIT_RE.test(c) ? 'PASS' : 'FAIL'} | &#36;{c}&#96;);</code></pre>

<div class="out">=== KIEM TRA TEN NHANH (type/&lt;issue-id&gt;-mo-ta-ngan) ===
PASS | feat/42-booking-cancel-rule
PASS | fix/49-null-phone-crash
PASS | hotfix/55-auth-cookie
FAIL | feature-booking
FAIL | feat/minh-dev
FAIL | Fix/42-Cancel

=== KIEM TRA COMMIT MESSAGE (Conventional Commits + quy uoc nhom G03) ===
PASS | feat(booking): enforce 120-min cancel cutoff (#42)
PASS | fix(utils): guard non-string phone input (#49)
PASS | test(booking): add 119/120-min boundary test (#42)
FAIL | update code
FAIL | fix: ok
FAIL | Fixed bug booking</div>

<p>Để rèn kỹ hơn cách viết lời nhắn commit một năm sau đọc vẫn hiểu và quy ước nhóm, xem <a href="/courses/git/learn?lessonSlug=git-1-4-loi-nhan-commit">Khoá Git — Bài 1.4: Lời nhắn commit</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-3-1-quy-uoc">Khoá Agile Teamwork — Bài 3.1: Quy ước nhánh và commit</a>.</p>

<h3>4. Merge vs Rebase vs Squash: nhìn tận mắt 3 kiểu lịch sử khác nhau thế nào</h3>
<p>Tình huống quen thuộc hằng ngày của nhóm 5 người: Dev A rẽ nhánh <code>feat/43-slot-filter</code> từ <code>main</code> và làm 2 commit. Trong lúc Dev A đang code, Dev B đã gộp xong Issue #41 lên <code>main</code>. Lúc này <code>main</code> và <code>feat/43-slot-filter</code> đã tách thành hai ngả rẽ như hai đường ray tàu. Khi Dev A làm xong, có ba cách gộp vào <code>main</code> — và mỗi cách để lại một hình dáng lịch sử hoàn toàn khác:</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-2-git-flow-nhom-a2.webp" alt="So sánh ba dạng lịch sử tích hợp Git đặt cạnh nhau: bên trái là nút thoi merge giữ nguyên hai nhánh song song, ở giữa là chuỗi thẳng một đường sau khi rebase đóng mã mới, bên phải là phễu nén nhiều commit nhỏ thành một commit gọn duy nhất sau squash merge"></p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Three-way Merge (<code>--no-ff</code> — gộp ba chiều)</span><span class="lz-v">Nối hai ngả bằng một <strong>merge commit</strong> (2 commit cha) — <em>nói gọn một câu: giữ nguyên hai nhánh song song và mọi mã hash gốc thành hình thoi rõ ràng.</em></span></div>
  <div class="lz-layer"><span class="lz-k">2. Rebase + Fast-Forward (dời gốc rồi tịnh tiến)</span><span class="lz-v">Nhấc các commit của Dev A lên và <strong>phát lại trên đỉnh mới nhất của <code>main</code></strong> — <em>nói gọn một câu: viết lại chuỗi commit lên cha mới để lịch sử thành một đường thẳng kèm mã hash mới.</em></span></div>
  <div class="lz-layer"><span class="lz-k">3. Squash Merge (<code>--squash</code> — nén commit)</span><span class="lz-v">Ép toàn bộ các commit nhỏ lẻ trên nhánh tính năng (kể cả commit nháp <code>wip</code>) thành <strong>đúng 1 commit sạch</strong> trên <code>main</code> — <em>nói gọn một câu: một Issue gom gọn thành đúng một commit trên <code>main</code>.</em></span></div>
</div>

<p>Để không phải tưởng tượng mơ hồ, hãy chạy thật cả ba cách trên 3 bản sao giống hệt nhau của cùng một repo đã rẽ nhánh (<code>chay/wdp301-d6-2-git-flow-nhom/02-so-sanh-merge-rebase-squash.sh</code>) và soi thẳng <code>git log --oneline --graph</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Trạng thái khởi đầu (giống hệt nhau ở cả 3 repo):</span>
<span class="tok-comment"># main có 064e4c1 (#41 của Dev B); feat/43-slot-filter có 04ea7a8 + 8f1b9a7 (#43 của Dev A)</span>

<span class="tok-comment"># (A) Gộp ba chiều (3-way merge) giữ dáng rẽ nhánh</span>
git merge --no-ff feat/43-slot-filter -m "Merge branch 'feat/43-slot-filter' into main"

<span class="tok-comment"># (B) Dời gốc (rebase) nhánh tính năng lên đỉnh main, rồi fast-forward main</span>
git switch feat/43-slot-filter
git rebase main
git switch main
git merge --ff-only feat/43-slot-filter

<span class="tok-comment"># (C) Nén commit (squash merge): ép 2 commit tính năng thành 1 commit sạch rồi dọn nhánh</span>
git merge --squash feat/43-slot-filter
git commit -m "feat(slots): add doctor and availability filters (#43)"
git branch -d feat/43-slot-filter   <span class="tok-comment"># Git từ chối: not fully merged (vì squash tạo commit mới!)</span>
git branch -D feat/43-slot-filter   <span class="tok-comment"># Chỉ dùng -D sau khi đã chắc commit squash nằm trên main</span></code></pre>

<div class="out">=== TRANG THAI TRUOC KHI GOP (giong nhau o ca 3 repo) ===
* 8f1b9a7 (feat/43-slot-filter) feat(slots): add filterAvailable helper (#43)
* 04ea7a8 feat(slots): add filterByDoctor helper (#43)
| * 064e4c1 (HEAD -&gt; main) feat(clinic): add clinic metadata (#41)
|/
* b13f7bd chore(init): add base app module

=== (A) 3-WAY MERGE: git merge --no-ff feat/43-slot-filter ===
Merge made by the 'ort' strategy.
 slot-filter.mjs | 2 ++
 1 file changed, 2 insertions(+)
 create mode 100644 slot-filter.mjs
*   9a135fe (HEAD -&gt; main) Merge branch 'feat/43-slot-filter' into main
|&#92;
| * 8f1b9a7 (feat/43-slot-filter) feat(slots): add filterAvailable helper (#43)
| * 04ea7a8 feat(slots): add filterByDoctor helper (#43)
* | 064e4c1 feat(clinic): add clinic metadata (#41)
|/
* b13f7bd chore(init): add base app module

=== (B) REBASE + FAST-FORWARD: git rebase main roi merge --ff-only ===
Rebased feat/43-slot-filter onto main
Updating 064e4c1..2f065d1
Fast-forward
 slot-filter.mjs | 2 ++
 1 file changed, 2 insertions(+)
 create mode 100644 slot-filter.mjs
* 2f065d1 (HEAD -&gt; main, feat/43-slot-filter) feat(slots): add filterAvailable helper (#43)
* a65fac8 feat(slots): add filterByDoctor helper (#43)
* 064e4c1 feat(clinic): add clinic metadata (#41)
* b13f7bd chore(init): add base app module

=== (C) SQUASH MERGE: gop 2 commit tinh nang thanh 1 commit sach ===
Automatic merge went well; stopped before committing as requested
Squash commit -- not updating HEAD
[main b58fadb] feat(slots): add doctor and availability filters (#43)
 1 file changed, 2 insertions(+)
 create mode 100644 slot-filter.mjs
error: the branch 'feat/43-slot-filter' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D feat/43-slot-filter'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
Deleted branch feat/43-slot-filter (was 8f1b9a7).
* b58fadb (HEAD -&gt; main) feat(slots): add doctor and availability filters (#43)
* 064e4c1 feat(clinic): add clinic metadata (#41)
* b13f7bd chore(init): add base app module</div>

<p><strong>Hãy nhìn thật kỹ vì sao mã băm (hash) đổi ở phần (B) — cha khác ⇒ hash khác!</strong> Trước khi rebase, hai commit của Dev A mang mã <code>04ea7a8</code> và <code>8f1b9a7</code>. Sau khi chạy <code>git rebase main</code>, dù nội dung code không đổi một dấu phẩy nào, mã của chúng biến thành <strong><code>a65fac8</code></strong> và <strong><code>2f065d1</code></strong> vì mã hash của commit trong Git được băm từ nội dung tệp, thông tin tác giả/ngày giờ <em>và mã hash của commit cha</em>:</p>
<ul>
  <li><strong>Trước rebase:</strong> <code>hash(code + metadata + cha b13f7bd)</code> = <code>04ea7a8</code> → commit kế tiếp <code>hash(code + metadata + cha 04ea7a8)</code> = <code>8f1b9a7</code>.</li>
  <li><strong>Sau rebase:</strong> <code>hash(cùng code + metadata + cha 064e4c1)</code> = <strong><code>a65fac8</code></strong> → commit kế tiếp <code>hash(cùng code + metadata + cha a65fac8)</code> = <strong><code>2f065d1</code></strong>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — phá vỡ Luật Vàng của Rebase (Golden Rule of Rebasing: TUYỆT ĐỐI KHÔNG rebase nhánh chung!).</strong> Vì rebase đẻ ra mã hash hoàn toàn mới, nếu bạn rebase <code>main</code>, <code>develop</code> hay một nhánh tính năng mà đồng đội đã pull về máy, máy đồng đội vẫn giữ mã cũ (<code>04ea7a8</code>, <code>8f1b9a7</code>) còn GitLab giữ mã mới (<code>a65fac8</code>, <code>2f065d1</code>). Lần pull tiếp theo, Git tưởng đó là hai bộ thay đổi khác nhau rồi nhân đôi commit và nổ xung đột dây chuyền. <strong>Quy tắc nhớ suốt đời:</strong> chỉ rebase trên <em>nhánh cá nhân chưa chia sẻ với ai</em>; trên nhánh chung chỉ dùng merge hoặc squash thông qua Merge Request.</p></div>

<p>Vậy nhóm WDP301 nên bật kiểu nào trên GitLab? <strong>Squash and merge</strong> là lựa chọn gọn nhất khi thành viên có 6–8 commit nháp trên một nhánh (1 Issue = đúng 1 commit sạch trên <code>main</code>, lỡ có lỗi cũng <code>revert</code> đúng 1 phát là xong). <strong>Lưu ý dọn nhánh sau Squash and merge (xem lại output C ở trên!):</strong> vì squash tạo ra một commit hoàn toàn mới (<code>b58fadb</code>) trên <code>main</code> chứ không đưa các commit gốc của nhánh tính năng vào lịch sử <code>main</code>, nên Git báo <code>not fully merged</code> và <code>git branch -d</code> sẽ từ chối xoá. Cách làm chuẩn: khi gộp MR trên GitLab nhớ tick <strong>Delete source branch</strong>; ở máy chuyển về <code>main</code>, chạy <code>git fetch -p</code> (dọn nhánh remote đã xoá) rồi pull mới nhất, và — <em>chỉ sau khi đã chắc chắn MR được gộp</em> — xoá nhánh local bằng <code>git branch -D &lt;nhánh&gt;</code>. Còn <strong>Merge commit (<code>--no-ff</code>)</strong> hợp khi từng commit trên nhánh đã gọn gàng và có nhiều bạn cùng đóng góp trong một nhánh lớn nên cần giữ rõ dấu vết từng tác giả. Muốn học sâu hơn về cơ chế gộp, xem <a href="/courses/git/learn?lessonSlug=git-3-2-hai-kieu-merge">Khoá Git — Bài 3.2: Hai kiểu merge</a>, <a href="/courses/git/learn?lessonSlug=git-3-4-rebase-vs-merge">Bài 3.4: Rebase vs merge</a> và <a href="/courses/git/learn?lessonSlug=git-6-3-chien-luoc-merge">Bài 6.3: Ba chiến lược merge</a>.</p>

<h3>5. Tạo và giải xung đột (Merge Conflict) một cách bình tĩnh (chạy Git thật)</h3>
<p>Nhiều bạn mới thấy dòng chữ đỏ <code>CONFLICT (content)</code> là giật mình tưởng hỏng cả kho mã. Hãy thở sâu một nhịp: <strong>xung đột (merge conflict) KHÔNG phải lỗi hệ thống</strong> — đó là cơ chế Git bảo vệ nhóm bạn! Giả sử Dev A sửa dòng 3 tệp <code>booking-rules.mjs</code> thành <code>CANCEL_CUTOFF_MINUTES: 120</code> (đúng luật BR-05 trong SRS), đúng lúc Dev B trên <code>main</code> sửa chính dòng đó thành <code>90</code> và thêm mới <code>LEAD_TIME_MINUTES: 30</code>. Git không dám tự đoán phòng khám muốn 120 hay 90 phút nên nó tạm dừng và đánh dấu vùng tranh chấp bằng đúng 3 dấu mốc:</p>
<ul>
  <li>Từ <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> tới <code>=======</code>: khi chạy <code>git merge</code>, đây là phiên bản đang có trên <strong>nhánh hiện tại của bạn</strong> (nơi <code>HEAD</code> đang trỏ).</li>
  <li>Từ <code>=======</code> tới <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; main</code>: khi chạy <code>git merge</code>, đây là phiên bản đang kéo vào từ <strong>nhánh kia</strong> (<code>main</code>).</li>
</ul>

<div class="callout warn"><strong>Cảnh báo cực quan trọng — hai phía BỊ ĐẢO NGƯỢC khi gặp xung đột lúc <code>git rebase</code>!</strong> Khi bạn đứng ở <code>feat/44-cancel-policy</code> và chạy <code>git rebase main</code>, Git sẽ tạm chuyển sang <code>main</code> trước (nên <code>HEAD</code> lúc này trỏ vào <em>nhánh đích</em> <code>main</code>) rồi mới phát lại từng commit của bạn lên trên. Vì vậy trong xung đột của rebase, phần trên <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> lại là <strong><code>main</code></strong> (mức <code>90</code> và <code>LEAD_TIME_MINUTES: 30</code> của Dev B), còn phần dưới (<code>&gt;&gt;&gt;&gt;&gt;&gt;&gt; c0209aa (feat(booking): set cancel cutoff to 120 min (#44))</code>) mới là <strong>code của chính bạn</strong> (<code>120</code>). Luôn đọc kỹ nhãn sau dấu <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> kẻo giữ nhầm phía và xoá mất code mình!</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Xác định đúng các tệp bị xung đột</div><div class="lz-nsub">Chạy <code>git status -sb</code> và tìm ký hiệu <code>UU</code> (cả hai phía cùng sửa). Nếu thấy quá rối và chưa sẵn sàng giải, gõ <code>git merge --abort</code> (hoặc <code>git rebase --abort</code>) để rút lui nguyên vẹn về trạng thái trước lúc gộp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đọc kỹ cả hai phía &amp; hỏi đồng đội</div><div class="lz-nsub">Đừng đoán mò ý định của bạn cùng nhóm. Nhắn nhanh cho tác giả commit kia (hoặc đối chiếu lại SRS/Issue) xem vì sao dòng đó đổi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kết hợp có chủ đích &amp; xoá sạch dấu mốc</div><div class="lz-nsub">Chỉnh tệp để giữ lại phần nghiệp vụ đúng của <em>cả hai</em> nhánh, và đảm bảo không còn sót một dòng <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code> hay <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chạy thử code &amp; test TRƯỚC khi commit</div><div class="lz-nsub">Chạy kiểm tra cú pháp và <code>npm test</code> (hoặc <code>node --test</code>). Giải xung đột xong mà code gãy cú pháp sẽ làm cả nhóm không chạy được app.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Stage và khép lại phiên gộp</div><div class="lz-nsub">Chạy <code>git add &lt;tệp&gt;</code> rồi <code>git commit</code> (nếu đang merge) hoặc <code>git rebase --continue</code> (nếu đang rebase).</div></div></div>
</div>

<p>Xem tận mắt màn tạo xung đột và giải quyết trọn vẹn trong <code>chay/wdp301-d6-2-git-flow-nhom/03-tao-va-giai-xung-dot.sh</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Dev A trên feat/44-cancel-policy đổi CANCEL_CUTOFF_MINUTES = 120 (theo BR-05)</span>
<span class="tok-comment"># Dev B trên main đổi CANCEL_CUTOFF_MINUTES = 90 và thêm LEAD_TIME_MINUTES = 30</span>
git switch feat/44-cancel-policy
git merge main                 <span class="tok-comment"># Trả mã thoát 1 và báo CONFLICT!</span>
git status -sb                 <span class="tok-comment"># In UU server/config/booking-rules.mjs</span>
cat server/config/booking-rules.mjs

<span class="tok-comment"># Sau khi trao đổi với Dev B theo SRS BR-05: giữ 120 VÀ giữ LEAD_TIME_MINUTES: 30</span>
<span class="tok-comment"># Kiểm chứng lại bằng Node, rồi git add và hoàn tất merge commit</span>
node -e "import('./server/config/booking-rules.mjs').then(m =&gt; console.log('Verified config:', JSON.stringify(m.BOOKING_RULES)))"
git add server/config/booking-rules.mjs
git commit -m "Merge branch 'main' into feat/44-cancel-policy (resolve BR-05)"</code></pre>

<div class="out">=== 1. Dev A chay git merge main -&gt; Git bao CONFLICT ===
Auto-merging server/config/booking-rules.mjs
CONFLICT (content): Merge conflict in server/config/booking-rules.mjs
Automatic merge failed; fix conflicts and then commit the result.
Exit code: 1

=== 2. Kiem tra git status -sb (chu y ky hieu UU = ca hai cung sua) ===
## feat/44-cancel-policy
UU server/config/booking-rules.mjs

=== 3. Noi dung tep bi xung dot (co 3 dau moc Git chen vao) ===
export const BOOKING_RULES = {
&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
  // BR-05 (SRS v1.2): phai huy truoc it nhat 120 phut
  CANCEL_CUTOFF_MINUTES: 120,
=======
  CANCEL_CUTOFF_MINUTES: 90,
  LEAD_TIME_MINUTES: 30,
&gt;&gt;&gt;&gt;&gt;&gt;&gt; main
  MAX_ACTIVE_BOOKINGS: 3,
};

=== 4. Giai xung dot sau khi trao doi voi Dev B (giu 120 theo BR-05 + giu LEAD_TIME_MINUTES) ===
Verified config: {"CANCEL_CUTOFF_MINUTES":120,"LEAD_TIME_MINUTES":30,"MAX_ACTIVE_BOOKINGS":3}
[feat/44-cancel-policy fb26736] Merge branch 'main' into feat/44-cancel-policy (resolve BR-05)

=== 5. Lich su sau khi giai xung dot xong ===
*   fb26736 (HEAD -&gt; feat/44-cancel-policy) Merge branch 'main' into feat/44-cancel-policy (resolve BR-05)
|&#92;
| * c86908d (main) feat(booking): add lead time and draft cancel cutoff (#45)
* | c0209aa feat(booking): set cancel cutoff to 120 min (#44)
|/
* 2c78b80 chore(config): add initial booking rules</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bấm bừa "Accept Current Change" trong VS Code cho hết đỏ.</strong> Hãy nhìn lại bước 3 ở output trên: nếu Dev A vội vàng bấm <em>Accept Current Change</em> (chấp nhận bản hiện tại), con số <code>CANCEL_CUTOFF_MINUTES: 120</code> được giữ lại — nhưng dòng <code>LEAD_TIME_MINUTES: 30</code> mà Dev B vừa viết sẽ bị <strong>xoá trắng không một lời cảnh báo</strong>! Luôn đọc kỹ từng dòng của cả hai phía và chạy lại test sau khi giải. Xem thêm luyện tập giải xung đột tại <a href="/courses/git/learn?lessonSlug=git-3-3-xung-dot">Khoá Git — Bài 3.3: Xung đột hợp nhất</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-3-4-merge">Khoá Agile Teamwork — Bài 3.4: Merge và cùng giải xung đột</a>.</p></div>

<h3>6. Bộ công cụ cứu hộ của lập trình viên nhóm: <code>git stash</code>, <code>cherry-pick</code>, <code>revert</code> vs <code>reset</code> và <code>reflog</code></h3>
<p>Một tuần làm dự án thật không bao giờ trôi êm ru một đường thẳng: có lúc bạn đang code dở tính năng thì phải nhảy sang vá bug gấp trên <code>main</code>, có lúc nhóm lỡ gộp một commit hỏng ngay sát giờ review. Dưới đây là 4 món "đồ nghề cứu hộ" bắt buộc phải thuộc — cùng một luật thép để không bao giờ làm hỏng kho của đồng đội.</p>

<h4>6.1 <code>git stash</code> và <code>git cherry-pick</code>: cất tạm việc dang dở &amp; bốc đúng 1 commit vá lỗi</h4>
<p>Tưởng tượng bạn đang thái rau dở cho nồi súp ngày mai (<code>feat/48-doctor-schedule</code>) thì có khách gọi gấp một món khẩn cấp (<code>fix/49-null-phone-crash</code>). Bạn không đổ rau đi, cũng không đem đĩa rau thái dở lên phục vụ. Bạn cho rau vào một chiếc hộp có dán nhãn cất tạm vào tủ lạnh (<strong><code>git stash push -m "…"</code></strong>), chuyển sang bếp sạch để làm xong món khẩn, rồi quay lại mở hộp lấy rau ra làm tiếp (<strong><code>git stash pop</code></strong>).</p>
<p>Còn nếu nhóm đã gắn tag <strong><code>v0.1.0-iter1</code></strong> chốt bản demo cho On-going Assessment 1 (theo đúng mô hình GitHub Flow + tag ở Mục 2, không lập nhánh <code>release/*</code> sống lâu), sau đó <code>main</code> đã đi tiếp thêm các commit Iteration 2 đang làm dở (ví dụ <code>#46</code>), và bạn cần vá <em>duy nhất</em> lỗi crash số điện thoại vào bản demo <code>v0.1.0-iter1</code>? Bạn chỉ việc tách một nhánh vá tạm từ chính tag đó (<code>git switch -c hotfix/49-iter1-demo v0.1.0-iter1</code>) rồi dùng <strong><code>git cherry-pick &lt;mã-commit&gt;</code></strong>: nhặt đúng 1 commit sửa lỗi bốc sang mà KHÔNG kéo theo bất kỳ commit Iteration 2 nào trên <code>main</code>.</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Cất tạm đoạn code đang sửa dở trên feat/48-doctor-schedule</span>
git stash push -m "wip: evening shift on schedule.mjs"
git stash list

<span class="tok-comment"># 2. Chuyển sang nhánh fix/49 từ main để vá lỗi crash khi phone = null rồi gộp vào main</span>
git switch main
git switch -c fix/49-null-phone-crash
<span class="tok-comment"># ... thêm kiểm tra typeof phone !== 'string' trong server/utils/phone.mjs ...</span>
git commit -m "fix(utils): guard non-string phone input (#49)"
HOTFIX_SHA=$(git rev-parse --short HEAD)
<span class="tok-comment"># (Ở repo thật có khoá main trên GitLab, bước gộp này đi qua MR; demo gộp local cho gọn)</span>
git switch main
git merge --ff-only fix/49-null-phone-crash

<span class="tok-comment"># 3. Tách nhánh vá tạm từ tag v0.1.0-iter1 và cherry-pick ĐÚNG 1 commit #49</span>
git switch -c hotfix/49-iter1-demo v0.1.0-iter1
git cherry-pick "$HOTFIX_SHA"

<span class="tok-comment"># 4. Quay lại nhánh feat/48-doctor-schedule và lấy lại việc đang dở</span>
git switch feat/48-doctor-schedule
git stash pop</code></pre>

<div class="out">=== 1. Dev A dang sua do schedule.mjs thi co bug gap tren main ===
## feat/48-doctor-schedule
 M server/utils/schedule.mjs

=== 2. Cat tam viec dang do bang git stash ===
Saved working directory and index state On feat/48-doctor-schedule: wip: evening shift on schedule.mjs
## feat/48-doctor-schedule
stash@{0}: On feat/48-doctor-schedule: wip: evening shift on schedule.mjs

=== 3. Tao nhanh fix/49 tu main, sua loi crash va gop vao main ===
[fix/49-null-phone-crash e6e0b05] fix(utils): guard non-string phone input (#49)
 1 file changed, 1 insertion(+)
Updating 3c4fb26..e6e0b05
Fast-forward
 server/utils/phone.mjs | 1 +
 1 file changed, 1 insertion(+)

=== 4. Va ban da tag v0.1.0-iter1 bang cherry-pick (khong keo theo commit #46 cua Iter 2) ===
Switched to a new branch 'hotfix/49-iter1-demo'
[hotfix/49-iter1-demo 08e4a2e] fix(utils): guard non-string phone input (#49)
 Date: Wed Oct 14 09:15:00 2026 +0700
 1 file changed, 1 insertion(+)
08e4a2e fix(utils): guard non-string phone input (#49)
c28779e chore(utils): add phone and schedule helpers
null -&gt; false | 0912345678 -&gt; true

=== 5. Quay lai nhanh feat/48-doctor-schedule va lay lai viec bang git stash pop ===
On branch feat/48-doctor-schedule
Changes not staged for commit:
  (use "git add &lt;file&gt;..." to update what will be committed)
  (use "git restore &lt;file&gt;..." to discard changes in working directory)
	modified:   server/utils/schedule.mjs

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (fb7101ea761040103b780f5c8e6ed70d6224373a)
## feat/48-doctor-schedule
 M server/utils/schedule.mjs</div>

<p>Chú ý hai điểm nhỏ ở lần chạy trên: thứ nhất, ở kho GitLab thật có bật Protected Branch cho <code>main</code>, bước 3 gộp <code>fix/49-null-phone-crash</code> vào <code>main</code> phải đi qua <strong>Merge Request trên GitLab</strong> (demo chạy <code>git merge --ff-only</code> ngay trên máy chỉ để gọn và tự đủ). Thứ hai, mặc định <code>git stash</code> bỏ qua các tệp mới tinh chưa từng <code>git add</code> (untracked files); nếu muốn cất luôn cả tệp mới tạo, thêm cờ <code>-u</code> (<code>git stash push -u -m "…"</code>).</p>

<h4>6.2 <code>git revert</code> vs <code>git reset</code> (<code>--soft</code> / <code>--mixed</code> / <code>--hard</code>) và <code>git reflog</code></h4>
<p>Đây là ranh giới an toàn sống còn khi làm việc nhóm. Giả sử một commit lỗi vừa tắt nhầm luật <code>LEAD_TIME_MINUTES = 0</code>. Chọn lệnh hoàn tác nào chỉ phụ thuộc vào <strong>đúng một câu hỏi: commit đó đã push lên nhánh chung hay chưa?</strong></p>

<table>
  <thead>
    <tr>
      <th>Lệnh hoàn tác</th>
      <th>Có viết lại lịch sử?</th>
      <th>Dịch chuyển <code>HEAD</code>?</th>
      <th>Đụng Staging Area?</th>
      <th>Đụng Working Tree (tệp trên đĩa)?</th>
      <th>Dùng được trên <code>main</code> chung?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>git revert &lt;sha&gt;</code></td>
      <td><strong>Không</strong> — tạo thêm 1 commit đảo ngược mới</td>
      <td>Tiến lên (+1 commit)</td>
      <td>Áp bản đảo ngược</td>
      <td>Áp bản đảo ngược</td>
      <td><strong>CÓ — cách an toàn DUY NHẤT trên nhánh chung</strong></td>
    </tr>
    <tr>
      <td><code>git reset --soft HEAD~1</code></td>
      <td>Có (kéo con trỏ lùi lại)</td>
      <td>Có</td>
      <td>Không (code vẫn nằm ở vùng chờ)</td>
      <td>Không</td>
      <td><strong>Không</strong> (chỉ nhánh cá nhân chưa push)</td>
    </tr>
    <tr>
      <td><code>git reset --mixed HEAD~1</code> (mặc định)</td>
      <td>Có (kéo con trỏ lùi lại)</td>
      <td>Có</td>
      <td>Có (rút khỏi vùng chờ)</td>
      <td>Không (tệp sửa vẫn còn nguyên)</td>
      <td><strong>Không</strong> (chỉ nhánh cá nhân chưa push)</td>
    </tr>
    <tr>
      <td><code>git reset --hard HEAD~1</code></td>
      <td>Có (kéo con trỏ lùi lại)</td>
      <td>Có</td>
      <td>Có</td>
      <td><strong>Có — xoá thẳng các chỉnh sửa trên đĩa!</strong></td>
      <td><strong>Không</strong> (chỉ nhánh cá nhân chưa push)</td>
    </tr>
  </tbody>
</table>

<p>Hãy liên tưởng tới sổ kế toán: trên <strong>sổ cái chung của công ty</strong> (<code>main</code>), không ai được xé trang hay lấy bút xoá tẩy dòng cũ — bạn phải ghi thêm một bút toán đảo ngược (<strong><code>git revert</code></strong>) để mọi người cùng thấy lịch sử minh bạch và khớp sổ với nhau. Còn trên <strong>quyển sổ nháp cá nhân</strong> (commit chưa push ở máy mình), bạn được phép tẩy dòng cuối bằng <strong><code>git reset</code></strong> — và nếu lỡ tay gõ nhầm <code>--hard</code> làm bay một commit đã lưu, <strong><code>git reflog</code></strong> chính là "hộp đen máy bay" lưu lại mọi vị trí <code>HEAD</code> từng đi qua trên máy bạn để cứu lại trong đúng một lệnh!</p>

<p>Xem cả năm thao tác chạy thật trong <code>chay/wdp301-d6-2-git-flow-nhom/05-revert-reset-va-reflog.sh</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Phần A: Commit lỗi đã nằm trên main chung -&gt; dùng git revert (an toàn, thêm commit đảo ngược)</span>
git revert --no-edit HEAD
git log --oneline -n 3

<span class="tok-comment"># Phần B: Nhánh cá nhân chưa push feat/50-local-draft -&gt; so sánh 3 mức reset</span>
git reset --soft HEAD~1    <span class="tok-comment"># status: A  pagination.mjs (vẫn nằm trong Staging)</span>
git reset --mixed HEAD~1   <span class="tok-comment"># status: ?? pagination.mjs (rớt về Working Tree)</span>
git reset --hard HEAD~1    <span class="tok-comment"># tệp pagination.mjs biến mất khỏi đĩa!</span>

<span class="tok-comment"># Phần C: Cứu lại commit vừa bị reset --hard nhờ hộp đen git reflog</span>
git reflog -n 5 --format="%h %gd %gs"
git reset --hard a780cc6</code></pre>

<div class="out">=== PHAN A: Nhanh chung main da chia se -&gt; DUNG git revert (khong xoa lich su) ===
Truoc revert:
export const LEAD_TIME_MINUTES = 0; // loi tat nham khi debug!
[main 8673be2] Revert "fix(booking): temp bypass lead time for debug"
 Date: Thu Oct 15 09:15:00 2026 +0700
 1 file changed, 1 insertion(+), 1 deletion(-)
Sau revert:
export const LEAD_TIME_MINUTES = 30;
8673be2 Revert "fix(booking): temp bypass lead time for debug"
4abaf49 fix(booking): temp bypass lead time for debug
b99bd71 feat(booking): enforce 30-min lead time (BR-02)

=== PHAN B: Nhanh ca nhan chua push -&gt; phan biet reset --soft / --mixed / --hard ===
Commit nhap vua tao: a780cc6
--- 1) git reset --soft HEAD~1 (giu thay doi o Staging Area) ---
## feat/50-local-draft
A  pagination.mjs
--- 2) git reset --mixed HEAD~1 (mac dinh: dua thay doi ve Working Tree) ---
## feat/50-local-draft
?? pagination.mjs
--- 3) git reset --hard HEAD~1 (xoa luon tep trong thu muc lam viec) ---
HEAD is now at 8673be2 Revert "fix(booking): temp bypass lead time for debug"
File pagination.mjs con ton tai khong? NO

=== PHAN C: Cuu commit bi reset --hard bang git reflog ===
8673be2 HEAD@{0} reset: moving to HEAD~1
a780cc6 HEAD@{1} commit: feat(list): draft pagination limit (#50)
8673be2 HEAD@{2} reset: moving to HEAD~1
a780cc6 HEAD@{3} commit: feat(list): draft pagination limit (#50)
8673be2 HEAD@{4} reset: moving to HEAD~1
HEAD is now at a780cc6 feat(list): draft pagination limit (#50)
Sau khi cuu bang reflog, file pagination.mjs: export const PAGE_LIMIT = 20;</div>

<div class="callout danger"><strong>LUẬT THÉP — KHÔNG BAO GIỜ chạy <code>git push --force</code> lên nhánh chung!</strong> Gõ <code>git push --force origin main</code> sẽ ép ghi đè lịch sử trên GitLab, làm hỏng kho cục bộ của cả 4 đồng đội và có thể xoá sạch commit mà bạn cùng nhóm vừa đẩy lên 5 phút trước. Hãy luôn bật <strong>Protected Branch (bảo vệ nhánh)</strong> trên GitLab (Bài 1.3) để máy chủ chặn đứng force-push vào <code>main</code>. Trên <em>nhánh tính năng cá nhân của riêng bạn</em> sau khi rebase cục bộ, nếu cần cập nhật lên GitLab, hãy luôn dùng <strong><code>git push --force-with-lease</code></strong> thay vì <code>--force</code>: lệnh này sẽ tự từ chối ghi đè nếu phát hiện trên máy chủ có commit mới mà máy bạn chưa fetch về.</div>

<p>Để đào sâu toàn bộ lưới an toàn hoàn tác (bao gồm cách hoàn tác một merge commit bằng cờ <code>-m 1</code>), xem <a href="/courses/git/learn?lessonSlug=git-4-2-reset">Khoá Git — Bài 4.2: git reset</a>, <a href="/courses/git/learn?lessonSlug=git-4-3-revert">Bài 4.3: git revert</a>, <a href="/courses/git/learn?lessonSlug=git-4-4-reflog">Bài 4.4: git reflog</a>, <a href="/courses/git/learn?lessonSlug=git-4-5-stash">Bài 4.5: git stash</a>, <a href="/courses/git/learn?lessonSlug=git-8-2-force-with-lease">Bài 8.2: --force-with-lease</a> và <a href="/courses/git/learn?lessonSlug=git-18-6-hoan-tac-merge">Bài 18.6: Hoàn tác một merge trên main</a>.</p>

<h3>7. Góc kẻ xấu &amp; tai nạn Git thật: khi nào một lệnh sai làm bay cả dự án</h3>
<p>Git không chỉ là công cụ cộng tác — nó còn là nơi xảy ra nhiều sự cố bảo mật và mất dữ liệu nhất ở các dự án sinh viên lẫn lập trình viên mới đi làm:</p>
<ul>
  <li><strong>Lỡ đẩy tệp <code>.env</code>, chuỗi kết nối MongoDB Atlas hoặc <code>JWT_SECRET</code> lên nhánh tính năng:</strong> Một bạn gõ <code>git add .</code> trước khi kiểm tra <code>.gitignore</code>, lỡ push <code>.env</code> lên GitLab, hoảng quá liền xoá <code>.env</code> ở commit thứ hai và tưởng đã an toàn. <strong>Hoàn toàn KHÔNG an toàn!</strong> Mọi commit trong Git đều là ảnh chụp bất biến; bất kỳ ai clone kho mã hoặc chạy <code>git log -p -- .env</code> vẫn đọc nguyên văn mật khẩu CSDL ở commit cũ. <em>Cách phòng &amp; xử lý:</em> coi như bí mật đã lộ vĩnh viễn — đổi (rotate) ngay mật khẩu DB và khoá JWT trước tiên, rồi mới dọn lịch sử bằng công cụ chuyên dụng (xem <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Khoá Git — Bài 8.3: Gỡ bí mật khỏi toàn bộ lịch sử</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">WDP301 Bài 3.2: Bảo mật API của nhóm</a>).</li>
  <li><strong>Xoá sổ công sức cả nhóm do <code>git push --force</code> trên <code>main</code> không được bảo vệ:</strong> Nếu trưởng nhóm quên bật Protected Branch, chỉ cần một thành viên làm theo câu lệnh chép vội trên mạng (<code>git push -f origin main</code>) hoặc tài khoản bị chiếm quyền là cả tuần code của nhóm biến mất khỏi <code>main</code> đêm trước On-going Assessment. <em>Cách phòng:</em> khoá <code>main</code> cấm force-push, bắt buộc đi qua Merge Request (Bài 6.3), và nhớ rằng bản clone ở máy đồng đội cùng <code>git reflog</code> vẫn còn giữ các commit cũ để phục hồi.</li>
  <li><strong>Lệch hoặc giả mạo danh tính commit (<code>user.name</code> / <code>user.email</code>):</strong> Mặc định Git tin hoàn toàn vào dòng <code>git config user.email</code> ở máy cá nhân mà không xác minh. Nếu một sinh viên để email Gmail cá nhân thay vì email <code>@fpt.edu.vn</code> đăng ký trên GitLab, commit của bạn không gắn vào hồ sơ GitLab — tới buổi bảo vệ biểu đồ đóng góp trông như "không làm gì". Nặng hơn, kẻ xấu có thể cố tình gán email người khác ở máy cục bộ. <em>Cách phòng:</em> kiểm tra <code>git config user.email</code> khớp đúng tài khoản <code>@fpt.edu.vn</code> ngay khi clone, soát commit trong Merge Request; ở doanh nghiệp, nhóm bật ký xác thực commit bằng SSH/GPG key (xem <a href="/courses/git/learn?lessonSlug=git-12-2-ky-commit">Khoá Git — Bài 12.2: Ký commit</a>).</li>
</ul>

<h3>8. Sản phẩm nộp được &amp; Checklist tự soát cho Git Flow</h3>
<p>Chép ngay mẫu quy ước dưới đây vào thư mục gốc kho mã GitLab của nhóm với tên <code>GIT_WORKFLOW.md</code> (bản đầy đủ tiếng Việt lưu sẵn ở <code>chay/wdp301-d6-2-git-flow-nhom/mau-git-workflow-clinicbook-g03.md</code>) để cả 5 thành viên tuân thủ đồng bộ từ Iteration 1 tới Thuyết trình cuối:</p>

<pre><code class="language-text"># GIT_WORKFLOW.md — ClinicBook (Nhom G03 · WDP301)

## 1. Mo hinh nhanh &amp; Tag moc Iteration
- Mo hinh: GitHub Flow / GitLab Feature-Branch Flow tren 1 nhanh main bao ve.
- Protected main: Push = No one | Merge = Maintainers | Force push = Disabled.
- Gan annotated tag tren main va day tag rieng (git push thuong KHONG day tag):
  git tag -a v0.1.0-iter1 -m "Milestone Iteration 1 - ClinicBook G03"
  git push origin v0.1.0-iter1
  (Xem tren may: git tag -n | Xem tren GitLab: Code -&gt; Tags)

## 2. Dat ten nhanh (bat buoc gan ma Issue GitLab)
- Dinh dang: &lt;type&gt;/&lt;issue-id&gt;-&lt;mo-ta-ngan-kebab-case&gt;
- Cac tien to: feat/, fix/, hotfix/, refactor/, test/, docs/, chore/
- Vi du: feat/42-booking-cancel-rule | fix/49-null-phone-crash

## 3. Loi nhan commit (Conventional Commits 1.0.0 + luat rieng nhom G03)
- Dinh dang: &lt;type&gt;(&lt;scope&gt;): &lt;dong tu nguyen the &lt;= 72 ky tu&gt; (#&lt;issue-id&gt;)
- Phan biet chuan vs luat nhom: Spec 1.0.0 chi bat feat/fix (va BREAKING CHANGE/!);
  docs/style/refactor/test/chore theo quy uoc Angular; &lt;= 72 ky tu va (#id) la luat rieng nhom G03.
- Vi du: feat(booking): enforce 120-min cancel cutoff (#42)
- Moi commit dung 1 viec logic (cam kieu "update code").

## 4. Quy tac gop, don nhanh &amp; hoan tac
- Keo origin/main vao nhanh ca nhan moi ngay truoc khi mo MR (xem Bai 6.3).
- Gop tren GitLab MR: Squash and merge (mac dinh cho nhanh nhieu commit nhap) hoac --no-ff.
- Tick "Delete source branch" tren GitLab, chay git fetch -p o may, roi xoa nhanh local bang
  git branch -d (merge thuong) hoac git branch -D (sau squash-merge, chi khi chac MR da gop).
- KHONG BAO GIO force-push len main. Hoan tac commit loi tren main chi dung git revert.</code></pre>

<div class="callout ok"><strong>Checklist tự soát (gợi ý, không phải tiêu chí chính thức của FU):</strong>
<p>FLM chỉ ghi đầu mục chấm gồm SRS, SDS, Codes, Tasks/Issues Log (thêm Release Document ở cuối kỳ) và LOC theo độ phức tạp/chất lượng; giảng viên có thể dùng lịch sử GitLab để đối chiếu đóng góp/LOC nên hãy hỏi giảng viên lớp bạn tiêu chí cụ thể. Nhóm dùng danh sách dưới đây để tự rà trước mỗi buổi On-going Assessment:</p>
<ol>
  <li>Nhánh <code>main</code> được khoá bảo vệ trên GitLab — không có cảnh push thẳng bỏ qua Merge Request.</li>
  <li>Tên nhánh khớp rõ với mã Issue trong nhật ký Tasks/Issues Log.</li>
  <li>Mỗi iteration hoàn thành đều có annotated tag (<code>v0.1.0-iter1</code>…) đã đẩy lên GitLab và hiển thị ở mục <strong>Code → Tags</strong>.</li>
  <li>Commit rải đều qua từng tuần từ <strong>mọi</strong> thành viên (không dồn thành 1 cục khổng lồ vào đêm trước hạn nộp).</li>
  <li>Lời nhắn commit sạch theo quy ước để dễ truy vết đóng góp và đối chiếu LOC cá nhân khi giảng viên hỏi.</li>
  <li>Không có tệp bí mật (<code>.env</code>), không có thư mục <code>node_modules/</code>, không sót dấu mốc xung đột trong mã nguồn.</li>
  <li>Mỗi thành viên trả lời trôi chảy câu CQ3.3 về các lệnh Git bản thân dùng hằng ngày và cách mình đã giải một ca xung đột thật.</li>
</ol></div>

<p><em>Chuyển tiếp sang bài sau:</em> Khi nhánh tính năng của bạn đã commit sạch và đồng bộ xong với <code>main</code>, bước tiếp theo là mở Merge Request, nhận xét code review văn minh và dựng pipeline <code>.gitlab-ci.yml</code> tự chặn code hỏng — toàn bộ phần đó nằm ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>; còn cách dùng lịch sử Git để chạy stand-up, đo burndown và chứng minh đóng góp công bằng ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Bài 6.4</a>.</p>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Bốn câu vấn đáp dưới đây bám sát <strong>CQ3.3</strong> và các câu hội đồng hay hỏi trong 45 phút On-going / Thuyết trình cuối:</p>
<ol>
  <li><strong>(CQ3.3) Dùng những lệnh Git nào, dùng ra sao?</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "Trước khi nhận issue mới, em chạy <code>git fetch origin</code>, về <code>main</code> và <code>git pull --ff-only origin main</code>. Sau đó em tạo nhánh gắn mã issue như <code>git switch -c feat/42-booking-cancel-rule</code>. Lúc code em soi bằng <code>git status -sb</code> và <code>git diff</code>, tách phần cần lưu bằng <code>git add -p</code>, commit theo quy ước Conventional Commits, mỗi ngày kéo <code>origin/main</code> về để giải xung đột sớm, chạy test xanh rồi <code>git push -u origin …</code> mở Merge Request trên GitLab. Sau khi MR gộp kiểu squash, em chạy <code>git fetch -p</code> rồi dọn nhánh local bằng <code>git branch -D</code>."<br>
    <em>Câu trả lời kém hay gặp:</em> "Em chỉ chạy <code>git add .</code>, <code>git commit -m 'update'</code> rồi <code>git push</code> thôi ạ."<br>
    <em>Vì sao:</em> Câu trả lời kém lộ ngay việc push thẳng không phân nhánh, không rà diff, không đồng bộ và không truy vết được — khó thể hiện tác phong làm việc nhóm chuyên nghiệp (CLO4) và khó đối chiếu đóng góp cá nhân khi giảng viên hỏi.</li>
  <li><strong>Vì sao nhóm 5 người của em chọn GitHub Flow thay vì dùng đủ 5 nhánh của GitFlow?</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "Đồ án WDP301 chỉ giao một ứng dụng web xuyên suốt 4 iteration trong 1 học kỳ, không phải duy trì nhiều phiên bản song song cho nhiều khách hàng. GitHub Flow giữ 1 nhánh <code>main</code> luôn chạy được và được bảo vệ, kết hợp nhánh tính năng ngắn theo issue và thẻ tag chốt mốc từng iteration (<code>v0.1.0-iter1</code>…), giúp tránh lệch nhánh giữa <code>main</code> và <code>develop</code> hay quên back-merge <code>hotfix</code>."<br>
    <em>Câu trả lời kém hay gặp:</em> "Tại GitFlow nhiều nhánh quá bọn em lười ạ."<br>
    <em>Vì sao:</em> Quyết định kỹ thuật phải giải thích bằng bài toán thực tế (quy mô nhóm, nhịp giao hàng, rủi ro), không nói vì "lười".</li>
  <li><strong><code>merge</code>, <code>rebase</code> và <code>squash</code> khác nhau thế nào về lịch sử, và khi nào <code>rebase</code> gây nguy hiểm?</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "3-way merge tạo thêm một merge commit giữ nguyên hai nhánh và mã hash gốc; rebase phát lại các commit lên đỉnh nhánh đích tạo lịch sử thẳng nhưng sinh ra mã hash mới hoàn toàn; squash nén toàn bộ commit trên nhánh tính năng thành 1 commit gọn duy nhất trên <code>main</code>. Rebase nguy hiểm nếu chạy trên nhánh chung (như <code>main</code>) vì đổi mã hash sẽ làm lịch sử trên máy đồng đội bị lệch và nhân đôi xung đột."<br>
    <em>Câu trả lời kém hay gặp:</em> "Rebase gọn hơn merge nên cứ thấy <code>main</code> rối là em rebase <code>main</code>."<br>
    <em>Vì sao:</em> Rebase nhánh chung vi phạm Luật Vàng của Rebase và phá hỏng đồng bộ của cả nhóm.</li>
  <li><strong>Em lỡ gộp một tính năng bị lỗi vào <code>main</code> cách đây 30 phút và hai bạn cùng nhóm đã pull về rồi. Em xử lý thế nào?</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "Vì <code>main</code> là nhánh chung đã có người kéo về, em tuyệt đối không chạy <code>git reset --hard</code> hay <code>git push --force</code>. Em dùng <code>git revert</code> (với merge commit thì dùng <code>git revert -m 1 &lt;mã-merge&gt;</code>) để tạo một commit đảo ngược mới, đưa qua MR hoặc Maintainer gộp vào <code>main</code> để cả nhóm chỉ việc pull bình thường."<br>
    <em>Câu trả lời kém hay gặp:</em> "Em gõ <code>git reset --hard HEAD~1</code> rồi <code>git push --force origin main</code> để xoá dấu vết lỗi."<br>
    <em>Vì sao:</em> Force-push lên <code>main</code> làm vỡ kho của mọi đồng đội và phá hỏng tính minh bạch của lịch sử dự án.</li>
</ol>

<p><strong>Tự kiểm nhanh (2 câu trắc nghiệm tình huống):</strong></p>
<ul>
  <li><strong>Tình huống A:</strong> Bạn đang sửa dở tệp <code>schedule.mjs</code> trên nhánh <code>feat/48-doctor-schedule</code> (code chưa chạy được) thì Trưởng nhóm báo phải vá gấp một lỗi crash trên <code>main</code>. Lệnh nào cất tạm công việc gọn gàng mà không phải tạo commit hỏng?<br>
    A. <code>git reset --hard HEAD</code> · B. <code>git stash push -m "wip: schedule"</code> · C. <code>git revert HEAD</code> · D. <code>git push --force</code><br>
    <strong>Đáp án: B.</strong> <code>git stash</code> cất tạm các chỉnh sửa chưa commit vào ngăn nhớ và trả lại thư mục làm việc sạch để chuyển nhánh an toàn, xong việc lấy lại bằng <code>git stash pop</code>. Phương án A sẽ xoá sạch công sức bạn vừa gõ chưa kịp commit!</li>
  <li><strong>Tình huống B:</strong> Sau khi chạy <code>git merge main</code> trên nhánh tính năng, <code>git status -sb</code> hiện <code>UU server/config/booking-rules.mjs</code>. Ký hiệu <code>UU</code> nghĩa là gì và bạn phải làm gì trước khi <code>git commit</code>?<br>
    A. Tệp đã bị cả hai nhánh xoá, chỉ cần <code>git push -f</code> · B. Cả hai nhánh cùng sửa trùng chỗ gây xung đột; cần đọc hai phía, xoá sạch 3 dấu mốc (<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> / <code>=======</code> / <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>), chạy test kiểm tra rồi <code>git add</code> và <code>git commit</code> · C. Tệp chưa theo dõi, cần đưa vào <code>.gitignore</code> · D. Git đã tự giải xong xung đột.<br>
    <strong>Đáp án: B.</strong> <code>UU</code> là viết tắt của unmerged, both modified (chưa gộp, cả hai phía đều sửa). Bạn phải giải quyết có chủ đích, bỏ hết dấu mốc, chạy test rồi stage và commit.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Ở doanh nghiệp phần mềm — bao gồm các dự án bạn sẽ gặp khi đi OJT tại FPT Software — kỷ luật Git không dựa vào trí nhớ mà được khoá bằng công cụ. Nhánh <code>main</code>, <code>develop</code> hoặc <code>release/*</code> luôn bật Protected Branch chặn push thẳng và chặn force-push; công cụ kiểm tra lời nhắn commit tự từ chối những dòng thiếu mã ticket; và rất nhiều đội chọn mặc định <strong>Squash and merge</strong> khi duyệt MR để mỗi ticket hiện ra thành đúng 1 dòng lịch sử gọn gàng, dễ hoàn tác nếu phát sinh sự cố. Sinh viên thực tập giữ nhánh nhỏ, sáng nào cũng kéo <code>main</code> và chủ động trao đổi với đồng đội khi gặp xung đột sẽ tạo ấn tượng chuyên nghiệp ngay từ tuần đầu.</p>
<div class="note-ct"><strong>Ghi chú từ dự án thật cuongthai.com:</strong> Mã nguồn <code>cuongthai.com</code> (frontend Next.js + backend Node.js/Express/TypeScript) được quản lý bằng Git song hành cùng bảng issue và sprint trên <strong>CT Work</strong>. Việc triển khai lên VPS (sau nginx) được thực hiện bằng script deploy chủ động chứ không tự động deploy mù quáng mỗi khi push, giúp đảm bảo chỉ các commit đã kiểm chứng mới ra bản chạy thật.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Khi phỏng vấn OJT, nhà tuyển dụng rất hay kiểm tra trải nghiệm Git nhóm thật của bạn (hãy trả lời ngắn gọn theo khung <strong>STAR</strong> — Bối cảnh / Nhiệm vụ / Hành động / Kết quả):</p>
<ol>
  <li><strong>"Kể về một lần em gặp xung đột Git khó chịu trong dự án nhóm và cách em giải quyết."</strong><br>
    <em>Gợi ý trả lời (STAR):</em> "(S) Ở Iteration 2 đồ án WDP301 xây app đặt lịch phòng khám 5 người, em và một bạn cùng sửa tệp <code>booking-rules.mjs</code> trên hai nhánh khác nhau. (T) Em cần kéo <code>main</code> vào nhánh chính sách huỷ lịch của mình mà không làm hỏng quy định nào. (A) Thay vì bấm 'Accept Current' theo quán tính, em đọc kỹ cả hai phía dấu mốc, hỏi lại bạn kia đối chiếu với luật BR-05 trong SRS, kết hợp mốc huỷ 120 phút của em với hằng số 30 phút đặt trước bạn ấy mới thêm, rồi chạy bộ <code>node:test</code> trước khi commit. (R) MR gộp êm, không lỗi hồi quy và nhóm qua On-going Assessment 2 trơn tru."</li>
  <li><strong>"Khi nào em dùng <code>git revert</code> thay vì <code>git reset</code>?"</strong><br>
    <em>Gợi ý trả lời:</em> "Em dùng <code>git revert</code> cho mọi commit đã nằm trên nhánh chung như <code>main</code> vì nó tạo commit đảo ngược mới mà không viết lại lịch sử của đồng đội. Em chỉ dùng <code>git reset</code> cho các commit cục bộ chưa push trên nhánh cá nhân để dọn nháp, và tuyệt đối không force-push lên nhánh chung."</li>
  <li><strong>"Vì sao nhóm em bắt buộc gắn mã Issue vào tên nhánh và viết theo Conventional Commits?"</strong><br>
    <em>Gợi ý trả lời:</em> "Cách đó giúp truy vết thẳng từ từng dòng code về đúng yêu cầu hoặc bug ticket, nhìn <code>git log</code> là hiểu ngay lịch sử mà không cần mở từng tệp, và giúp người review nắm ý định thay đổi ngay trước khi đọc diff."</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Tự tay chạy bài tập ngay trên máy bạn</strong> (làm được theo cả <strong>Chế độ Nhóm 3–5 người</strong> trên GitLab LẪN <strong>Chế độ Tự học một mình / Solo Mode</strong> — tự đóng 2 vai Dev A và Dev B trên cùng một máy bằng 2 nhánh hoặc 2 thư mục clone riêng):</p>
  <ol>
    <li><strong>Dựng sân tập &amp; tạo tình huống 2 người sửa trùng dòng:</strong> Tạo thư mục <code>git-flow-practice</code> trên máy, chạy <code>git -c init.defaultBranch=main init</code>, tạo tệp <code>booking-rules.mjs</code> chứa <code>CANCEL_CUTOFF_MINUTES: 60</code> và commit (<code>chore(init): add booking rules</code>). Trên nhánh <code>feat/44-cancel-policy</code> (vai Dev A), sửa thành <code>120</code> rồi commit. Chuyển về <code>main</code> (vai Dev B — hoặc để đồng đội push ở Chế độ Nhóm), sửa dòng đó thành <code>90</code> và thêm <code>LEAD_TIME_MINUTES: 30</code> rồi commit.</li>
    <li><strong>Kích hoạt và giải xung đột thật:</strong> Chuyển lại <code>feat/44-cancel-policy</code>, chạy <code>git merge main</code>, kiểm tra <code>git status -sb</code> thấy <code>UU</code>, mở tệp giữ lại cả <code>120</code> lẫn <code>LEAD_TIME_MINUTES: 30</code> và xoá sạch dấu mốc, chạy kiểm chứng bằng <code>node -e</code>, rồi <code>git add</code> và <code>git commit</code>.</li>
    <li><strong>Luyện dọn nhánh sau squash (<code>-d</code> vs <code>-D</code>) &amp; gắn annotated tag:</strong> Tạo nhánh <code>feat/43-slot-filter</code> từ <code>main</code> với 2 commit nhỏ, quay về <code>main</code> rồi gộp nén bằng <code>git merge --squash feat/43-slot-filter</code> + <code>git commit</code>. Thử chạy <code>git branch -d feat/43-slot-filter</code> để tận mắt thấy Git báo <code>not fully merged</code>, sau đó xoá gọn bằng <code>git branch -D feat/43-slot-filter</code>. Tiếp theo, gắn mốc iteration trên <code>main</code> bằng <code>git tag -a v0.1.0-iter1 -m "Milestone Iteration 1"</code> và kiểm tra bằng <code>git tag -n</code> (ở Chế độ Nhóm, đẩy lên bằng <code>git push origin v0.1.0-iter1</code> và kiểm tại <strong>Code → Tags</strong> trên GitLab).</li>
    <li><strong>Luyện bộ cứu hộ <code>stash</code> và <code>reflog</code>:</strong> Sửa dở một tệp (không commit), chạy <code>git stash push -m "wip: test"</code>, kiểm <code>git status -sb</code> sạch bóng rồi lấy lại bằng <code>git stash pop</code>. Tạo 1 commit nháp trên nhánh cá nhân, chạy <code>git reset --hard HEAD~1</code>, dùng <code>git reflog</code> tìm lại mã hash cũ và cứu lại nguyên vẹn.</li>
    <li><strong>Áp dụng vào đồ án của bạn:</strong> Chép mẫu <code>GIT_WORKFLOW.md</code> ở Mục 8 vào thư mục gốc kho mã WDP301 của bạn, điền tên nhóm và thống nhất với cả nhóm (hoặc lưu trong kho Solo Mode của bạn).</li>
  </ol>
  <p><strong>Đạt khi:</strong> Lệnh <code>git log --oneline --graph --all</code> hiện rõ commit giải xung đột và commit đã squash trên <code>main</code>, lệnh <code>grep -rn "&lt;&lt;&lt;&lt;&lt;&lt;&lt;" .</code> không trả về dòng nào còn sót dấu mốc, bạn đã thử thấy <code>git branch -d</code> từ chối nhánh vừa squash và xoá sạch bằng <code>git branch -D</code>, lệnh <code>git tag -n</code> in ra <code>v0.1.0-iter1</code> kèm ghi chú (và ở Chế độ Nhóm tag hiện ở <strong>Code → Tags</strong> trên GitLab), bạn cứu được commit vừa <code>reset --hard</code> nhờ <code>git reflog</code>, và tệp <code>GIT_WORKFLOW.md</code> đã được commit vào repo đồ án.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Branching Model (Mô hình nhánh)</span><span class="v">Quy ước chung của cả nhóm quy định có những loại nhánh nào (<code>main</code>, <code>develop</code>, <code>feat/*</code>) và luồng gộp mã giữa chúng.</span></div>
  <div class="kv"><span class="k">Feature Branch (Nhánh tính năng)</span><span class="v">Nhánh ngắn hạn rẽ ra từ <code>main</code> cho đúng 1 Issue hoặc User Story để tách code đang làm dở khỏi nhánh chính.</span></div>
  <div class="kv"><span class="k">Conventional Commits (Quy ước lời nhắn commit)</span><span class="v">Đặc tả viết commit theo khuôn <code>type(scope): mô tả</code>; bản 1.0.0 chỉ bắt <code>feat</code> và <code>fix</code> (cộng <code>BREAKING CHANGE</code>/<code>!</code>), cho phép mở rộng thêm loại (như quy ước Angular <code>docs</code>, <code>test</code>, <code>refactor</code>, <code>chore</code>) và luật riêng của nhóm.</span></div>
  <div class="kv"><span class="k">Three-Way Merge (Gộp ba chiều)</span><span class="v">Gộp hai nhánh đã tách ngả bằng cách đối chiếu với tổ tiên chung và tạo thêm một merge commit có hai commit cha.</span></div>
  <div class="kv"><span class="k">Rebase (Dời gốc nhánh)</span><span class="v">Phát lại tuần tự các commit của một nhánh lên trên đỉnh commit mới, tạo lịch sử thẳng nhưng sinh ra mã hash commit mới.</span></div>
  <div class="kv"><span class="k">Squash Merge (Gộp nén commit)</span><span class="v">Nén toàn bộ các commit nhỏ lẻ của nhánh tính năng thành đúng một commit sạch duy nhất trên nhánh đích.</span></div>
  <div class="kv"><span class="k">Merge Conflict (Xung đột hợp nhất)</span><span class="v">Trạng thái Git tạm dừng khi hai nhánh cùng sửa khác nhau trên cùng dòng mã, chờ con người chọn hoặc kết hợp.</span></div>
  <div class="kv"><span class="k">Revert vs Reset (Đảo ngược vs Đặt lại)</span><span class="v"><code>revert</code> tạo commit đảo ngược an toàn cho nhánh chung; <code>reset</code> kéo lùi con trỏ nhánh nên chỉ dùng cho lịch sử cục bộ chưa push.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Thuộc lòng vòng lặp 6 bước hằng ngày (<code>fetch</code> → <code>pull --ff-only</code> → <code>switch -c</code> → <code>status</code>/<code>diff</code>/<code>add -p</code> → commit nguyên tử → kéo <code>main</code> hằng ngày, mở MR &amp; dọn nhánh) để trả lời trôi chảy <strong>CQ3.3</strong> và rèn tác phong làm việc nhóm chuyên nghiệp (<strong>CLO4</strong>).</li>
  <li>Với đồ án 1 học kỳ nhóm 5 người WDP301, <strong>GitHub Flow</strong> (<code>main</code> bảo vệ + nhánh tính năng gắn Issue + annotated tag chốt mốc Iteration đẩy riêng bằng <code>git push origin &lt;tag&gt;</code>) gọn, ít lỗi và dễ vận hành hơn hẳn GitFlow 5 nhánh.</li>
  <li>Luôn gắn mã Issue vào tên nhánh (<code>feat/42-…</code>) và kết hợp <strong>Conventional Commits 1.0.0</strong> (<code>feat</code>/<code>fix</code>) cùng các type Angular phổ biến và luật riêng của nhóm (<code>≤ 72</code> ký tự, <code>(#id)</code>) để nối thẳng vào Tasks/Issues Log.</li>
  <li><strong>Merge</strong> giữ dáng rẽ nhánh, <strong>Rebase</strong> dựng lịch sử thẳng kèm mã hash mới vì đổi commit cha (tuyệt đối không rebase nhánh chung!), còn <strong>Squash</strong> nén nhiều commit nháp thành một commit gọn trên <code>main</code> (sau khi chắc MR đã gộp, dọn máy bằng <code>git fetch -p</code> + <code>git branch -D</code>).</li>
  <li>Gặp xung đột thì xử lý bình tĩnh theo 5 bước: soi <code>UU</code>, đọc hai phía cùng đồng đội (nhớ rằng hai phía <code>HEAD</code> và nhánh mình bị đảo ngược khi <code>git rebase</code>!), xoá hết 3 dấu mốc, chạy test trước khi commit, và nhớ luôn có nút rút lui <code>git merge --abort</code>.</li>
  <li>Dùng <code>git stash</code> cất việc dang dở, <code>git cherry-pick</code> bốc đúng 1 bản vá sang nhánh tách từ tag demo, <code>git revert</code> cho lỗi đã lên <code>main</code>, <code>git reflog</code> cứu lỗi cục bộ, và <strong>không bao giờ <code>git push --force</code> lên nhánh chung</strong>.</li>
</ul>

<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Pro Git (Ấn bản 2 — Tài liệu chính thức)</span><span class="lc-sub">Tài liệu gốc miễn phí của Git giải thích đầy đủ về phân nhánh, merge, rebase, stash và hoàn tác từ cơ bản đến chuyên sâu.</span></span>
</a>
<a class="link-card" href="https://www.conventionalcommits.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Đặc tả Conventional Commits 1.0.0</span><span class="lc-sub">Chuẩn viết lời nhắn commit (feat, fix, scope, breaking change) được dùng rộng rãi trong các đội ngũ phần mềm thực tế.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab Docs</span><span class="lc-sub">Hướng dẫn chính thức về Protected Branches, quy ước nhánh, liên kết Issue và tuỳ chọn Squash khi gộp MR trên GitLab.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-rebase" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tra cứu Git — git-rebase</span><span class="lc-sub">Giải thích cơ chế phát lại commit, cách xử lý khi nhánh upstream bị rebase và cảnh báo khi nào không được rebase.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-revert" target="_blank" rel="noopener">
  <span class="lc-ico">↩️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tra cứu Git — git-revert</span><span class="lc-sub">Hướng dẫn chính thức cách hoàn tác an toàn một commit (kể cả merge commit với cờ -m) trên nhánh chung mà không viết lại lịch sử.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Merge requests and code review on GitLab, plus a CI pipeline that blocks broken code|||6.3 — Merge request và code review trên GitLab, cùng pipeline CI chặn mã hỏng",
      slug: "wdp301-d6-3-merge-request-review",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Vòng đời Merge Request trên GitLab (Closes #12, template, thread, approve), checklist code review, cách nhận xét lịch sự, cấu hình .gitlab-ci.yml, protected branch và demo Review Bot Node.js quét diff Git thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 6 · Lesson 6.3 · All Iterations (FLM Sessions 7–52 · CLO4, CLO5 · CQ3.3, CQ7.1, CQ7.3)</span>
<h2>Merge requests and code review on GitLab, plus a CI pipeline that blocks broken code</h2>
<p class="lead">In Lesson 6.2 you learned how to isolate every issue on a feature branch and keep a clean Git history. Yet a feature branch alone will not save your team if everyone merges untested code straight into <code>main</code> at 11 PM before On-going Assessment. This lesson shows you how to turn GitLab into a real engineering safety net: run a disciplined <strong>Merge Request (MR)</strong> lifecycle with templates and <code>Closes #12</code> auto-linking, review a teammate's code using a concrete MERN checklist, write polite and actionable feedback that improves code without causing fights, configure a <code>.gitlab-ci.yml</code> pipeline with caching and MR-only rules, lock down <code>main</code> with Branch Protection, and build a working Node.js <strong>Review Bot</strong> that scans real <code>git diff</code> output to catch leaked secrets, stray <code>console.log</code>, <code>debugger</code>, and untracked <code>TODO</code> comments automatically.</p>

<div class="callout ok"><strong>Where this fits in the WDP301 syllabus (FLM sylID 12037):</strong> GitLab collaboration runs continuously across <strong>every iteration</strong> — <strong>CONSTRUCTION</strong> (Iteration 1: Sessions 7–18, Iteration 2: Sessions 19–30, Iteration 3: Sessions 31–42) and <strong>CLOSING</strong> (Final Iteration: Sessions 43–52) — where every team member is required to collaborate on GitLab in every phase. This lesson directly strengthens <strong>CLO4</strong> (professional engineering attitude and team discipline) and <strong>CLO5</strong> (clear, constructive technical communication), extending <strong>CQ3.3</strong> (<em>"Which Git commands do you use, and how do you use them?"</em>) into GitLab collaboration and helping prevent the integration failures probed in <strong>CQ7.1</strong> and <strong>CQ7.3</strong> before each <strong>45-minute On-going Assessment (20% each, 180 rated LOC target)</strong> and the <strong>45-minute Final Project Presentation (40%, 720 rated LOC target)</strong>. Remember that FLM officially grades SRS, SDS, Codes, Tasks/Issues Log (plus Release Document at Final) and rated LOC by complexity and quality — ask your class lecturer for any additional GitLab review criteria. You created the GitLab repo and protected <code>main</code> in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>, wrote unit and API tests in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>, saw the branch-and-PR overview in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Lesson 6.1</a>, and mastered daily Git commands in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2</a>. Next, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Lesson 6.4</a> covers stand-ups, burndown, iteration reviews, and handling difficult teammates.</div>

<h3>1. The Merge Request lifecycle on GitLab: from issue branch to green merge</h3>
<p>Think of your team's repository as a newspaper publishing house. Your feature branch is a journalist's private draft desk. The <code>main</code> branch is the printed front page handed to readers — and to your lecturer during the 45-minute demo. A <strong>Merge Request (MR)</strong> on GitLab (the exact counterpart of a <strong>Pull Request / PR</strong> on GitHub) is the formal submission slip asking to move your draft onto the front page. Before anything prints, it must pass two gates in parallel: an automated spell-and-fact machine (the <strong>CI pipeline</strong>) and a human editor (your <strong>reviewer</strong>).</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-3-merge-request-review-a1.webp" alt="Illustration of a Merge Request passing through two parallel quality gates before joining the protected main branch: an automated CI scanner checkpoint on top and a two-developer peer code review checkpoint below"></p>

<p>Continuing with our sample project <strong>ClinicBook (Team G03)</strong>, suppose Dev B has just finished implementing patient appointment cancellation for GitLab Issue <code>#12</code> (business rule <code>BR-05</code>: cancel at least 120 minutes before appointment time) on branch <code>feat/12-cancel-appointment</code>. Instead of merging blindly, the team follows a repeatable seven-step lifecycle:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Push issue branch</span><span class="lz-d">Sync latest <code>origin/main</code>, run local tests, and push <code>feat/12-cancel-appointment</code> to GitLab.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Open MR from template</span><span class="lz-d">Create an MR targeting <code>main</code>, include <code>Closes #12</code>, explain how to test, and attach screenshots or test logs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">CI pipeline runs</span><span class="lz-d">GitLab automatically runs <code>.gitlab-ci.yml</code> (lint, Review Bot, unit/API tests) on the MR and reports green or red.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Assign reviewer</span><span class="lz-d">Assign at least one teammate who did <em>not</em> write the code; reviewer reads the diff line by line against the checklist.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Discuss in threads</span><span class="lz-d">Reviewer opens inline threads on specific lines. Author fixes issues, pushes new commits, and replies with commit references.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Resolve &amp; approve</span><span class="lz-d">Every open thread is resolved, CI turns green on the latest commit, and the reviewer clicks <strong>Approve</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 7</span><span class="lz-t">Merge &amp; auto-close</span><span class="lz-d">Maintainer merges (often with Squash + <em>Delete source branch</em>). GitLab reads <code>Closes #12</code> and automatically closes Issue <code>#12</code>.</span></div>
</div>

<p>Notice the magic of <strong><code>Closes #12</code></strong> (or <code>Fixes #12</code>, <code>Resolves #12</code>) inside the MR description: the moment the MR merges into the default branch (<code>main</code>), GitLab automatically closes Issue <code>#12</code> and records a permanent cross-link between the Issue, the MR, and the merged commit. When your lecturer inspects your <strong>Tasks/Issues Log</strong> at On-going Assessment, every closed issue points straight to the reviewed code and proof of testing.</p>

<h4>What makes an MR description actually reviewable?</h4>
<p>A reviewer should never have to message you on Zalo asking *"What does this MR do?"* or *"Which URL do I call to test it?"*. Every MR in ClinicBook G03 includes four mandatory pieces: (1) a short summary plus <code>Closes #&lt;id&gt;</code>, (2) step-by-step <strong>How to test</strong> instructions (commands, endpoints, sample payloads), (3) <strong>Evidence</strong> (UI screenshots/GIFs for React/React Native changes, or terminal/Postman output for backend changes), and (4) an <strong>author self-review checklist</strong> ticked only after you inspect your own diff. We can even enforce this template automatically with a small Node script:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d6-3-merge-request-review/03-kiem-tra-mo-ta-mr.mjs</span>
function validateMrDescription(markdown) {
  const errors = [];

  if (!/&#92;b(Closes|Fixes|Resolves)&#92;s+#&#92;d+/i.test(markdown)) {
    errors.push('Missing issue auto-close keyword (expected e.g. "Closes #12").');
  }
  if (!/^##&#92;s+(?:&#92;d+&#92;.&#92;s*)?(?:How to test|Cách kiểm thử|Cach kiem thu)/im.test(markdown)) {
    errors.push('Missing "## How to test" / "## Cách kiểm thử" section.');
  }
  if (!/^##&#92;s+(?:&#92;d+&#92;.&#92;s*)?(?:Evidence|Bằng chứng|Bang chung)/im.test(markdown)) {
    errors.push('Missing "## Evidence" / "## Bằng chứng" section (screenshot or test log).');
  }

  const checked = (markdown.match(/^- &#92;[x&#92;]/gim) ?? []).length;
  const unchecked = (markdown.match(/^- &#92;[ &#92;]/gim) ?? []).length;
  if (checked + unchecked === 0) {
    errors.push('Missing author self-review checklist items.');
  } else if (unchecked &gt; 0) {
    errors.push(&#96;Checklist incomplete: &#36;{unchecked} unchecked item(s) remaining.&#96;);
  }

  return { ok: errors.length === 0, checked, unchecked, errors };
}</code></pre>

<div class="out">=== Weak MR description ===
FAIL:
  - Missing issue auto-close keyword (expected e.g. "Closes #12").
  - Missing "## How to test" / "## Cách kiểm thử" section.
  - Missing "## Evidence" / "## Bằng chứng" section (screenshot or test log).
  - Missing author self-review checklist items.

=== ClinicBook G03 MR (numbered EN template) ===
PASS: All required sections present (4/4 checklist items ticked).

=== ClinicBook G03 MR (numbered VI template) ===
PASS: All required sections present (4/4 checklist items ticked).</div>

<p><strong>Keep every MR small and focused on one issue.</strong> As Lesson 6.1 warned, nobody can truly review a 1,500-line MR touching 28 files across backend, frontend, and database seed scripts. When an MR is huge, reviewers suffer decision fatigue and click Approve without reading. If a feature is large, split it into small vertical or sequential issues (for instance, Issue #12 backend cancel service + API + tests, then Issue #13 React cancel button + confirmation modal), so each MR takes a teammate only a few minutes to review carefully.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — opening a blank MR titled "update code" with no issue link and no test steps.</strong> A blank MR forces your reviewer to guess what requirement you implemented, leaves your GitLab issue stuck open in the Tasks/Issues Log after merge, and gives you zero evidence if a bug appears later. Always put a default template at <code>.gitlab/merge_request_templates/Default.md</code> (see Section 8) so GitLab pre-fills every MR automatically.</p></div>

<p>To study PR/MR anatomy in greater depth, see <a href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr">Git Course — Lesson 6.1: Anatomy of a PR people actually review</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-3-2-pr-tot">Agile Teamwork — Lesson 3.2: Opening a review-friendly PR</a>.</p>

<h3>2. Code review checklist for a MERN project: what to look for in a teammate's diff</h3>
<p>Many students misunderstand code review and spend twenty minutes arguing about single quotes versus double quotes or trailing commas. Leave formatting and syntax nits to automated tools (ESLint, Prettier, and your CI pipeline). Human reviewers have a far more important job: catching <strong>requirement gaps, broken business rules, security holes, poor maintainability, and missing tests</strong> — while also spreading codebase knowledge so more than one person understands each feature before the final Q&amp;A.</p>

<p>Use this six-category checklist whenever you review a teammate's MR on ClinicBook (or your own WDP301 project):</p>

<table>
  <thead>
    <tr>
      <th>Review category</th>
      <th>Concrete questions to verify in the diff</th>
      <th>Real example on ClinicBook G03</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Requirements &amp; scope</strong></td>
      <td>Does the code satisfy every Acceptance Criterion in the linked GitLab Issue and SRS? Are unrelated edits mixed in?</td>
      <td>Issue #12 requires cancelling a booked slot and returning the updated status; it should not randomly refactor the login screen.</td>
    </tr>
    <tr>
      <td><strong>2. Business rules ("the gem")</strong></td>
      <td>Are edge cases, boundary comparisons (<code>&lt;</code> vs <code>&lt;=</code>), state transitions, and timezone calculations handled accurately?</td>
      <td><code>BR-05</code>: cancelling with 119 minutes left must fail (<code>TOO_LATE_TO_CANCEL</code>); cancelling an already completed appointment must be blocked.</td>
    </tr>
    <tr>
      <td><strong>3. Security &amp; authorization</strong></td>
      <td>Are authentication, role guards, <strong>resource ownership (IDOR)</strong>, and server-side validation enforced? Are stack traces or password hashes hidden?</td>
      <td>Patient <code>u-99</code> sending <code>PATCH /api/v1/appointments/apt-1/cancel</code> for patient <code>u-10</code>'s booking must get <code>403 Forbidden</code> (see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>).</td>
    </tr>
    <tr>
      <td><strong>4. Naming &amp; layered structure</strong></td>
      <td>Are files in the agreed MVC layers (<code>route → controller → service → model</code>)? Are variable/function names descriptive without duplicated copy-paste blocks?</td>
      <td>Keep <code>BR-05</code> logic inside <code>appointment.service.mjs</code> rather than stuffing database queries and business rules directly inside the Express route handler.</td>
    </tr>
    <tr>
      <td><strong>5. Automated tests</strong></td>
      <td>Did the author add unit/API tests covering happy path, invalid input, and edge/security cases — not just trivial assertions that always pass?</td>
      <td>Tests verify valid cancellation at the exact <code>120</code>-minute boundary, rejection at <code>119</code> minutes (<code>TOO_LATE_TO_CANCEL</code>), blocking re-cancellation of a completed/cancelled slot (<code>INVALID_STATUS</code>), and cross-user IDOR rejection (<code>403</code>) (see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>).</td>
    </tr>
    <tr>
      <td><strong>6. Hygiene &amp; zero secrets</strong></td>
      <td>Are <code>console.log</code>, <code>debugger</code>, dead commented-out code, untracked <code>TODO</code>s, and any hardcoded credentials or <code>.env</code> files completely absent?</td>
      <td>No <code>FALLBACK_SIGNING_SECRET</code>, no MongoDB URI with password, no <code>console.log('DEBUG', req.user)</code> printing tokens or PII to logs.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><strong>Studying solo (Solo Mode) without teammates to review your MR?</strong> Do <em>not</em> skip code review. Practice a disciplined <strong>three-step self-review</strong>: (1) push your feature branch and open a real MR on GitLab, then step away for a couple of hours (or until the next morning) so you see the code with fresh eyes; (2) read the GitLab <em>Changes</em> tab — never only inside VS Code — going line by line down the six checklist rows above and leaving yourself inline threads for anything you spot; (3) require your CI pipeline and Review Bot to pass before you click Merge. This builds the exact mental reflex you need at OJT.</div>

<p>For deeper checklists on general teamwork and reviewing test quality specifically, see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-4-checklist">Agile Teamwork — Lesson 4.4: Review checklists</a> and <a href="/courses/testing/learn?lessonSlug=tst-10-3-review">Testing Course — Lesson 10.3: Reviewing tests in a pull request</a>.</p>

<h3>3. Writing polite, specific review comments — and receiving feedback like a pro</h3>
<p>Code review fails in student groups far more often from <strong>tone</strong> than from technical difficulty. Imagine spending four hours getting a feature to work, opening your first MR, and seeing a teammate comment: <em>"Why did you write it like this? This code is terrible."</em> Your brain immediately switches from engineering mode to self-defense mode. Arguments spill into the group chat, people stop opening MRs altogether, and the team silently breaks down before Iteration 2.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-3-merge-request-review-a2.webp" alt="Side-by-side illustration contrasting constructive code review on the left, where two developers stand together inspecting the code board, against personal conflict on the right, where two people point fingers at each other while ignoring the code"></p>

<p>Healthy engineering teams treat code review as <strong>two people standing on the same side of the table looking at the code together</strong>, not two opponents facing off across the table. Follow four practical rules:</p>
<ol>
  <li><strong>Critique the code, never the person:</strong> Replace <em>"You forgot to check ownership again"</em> with <em>"This service function does not verify whether <code>actor.id</code> owns the appointment."</em></li>
  <li><strong>Label the severity clearly (Conventional Comments style):</strong> Prefix comments so the author immediately knows what blocks merge and what is optional:
    <ul>
      <li><code>[blocker]</code> — Must be fixed before approval (security vulnerability, wrong business rule, failing logic, leaked secret).</li>
      <li><code>[suggestion]</code> — Strongly recommended improvement for clarity or maintainability.</li>
      <li><code>[nit]</code> — Tiny stylistic preference; changing the code is optional, <em>but</em> when <strong>All threads must be resolved</strong> is enabled on GitLab, the author still needs to reply briefly (e.g., <em>"Updated"</em> or <em>"Keeping as-is for consistency"</em>) and resolve the thread before GitLab allows merging.</li>
      <li><code>[question]</code> — Genuine curiosity to understand a design decision before judging (like every other thread, it must be answered and resolved before merge).</li>
    </ul>
  </li>
  <li><strong>Explain WHY and suggest HOW:</strong> Point to the specific SRS rule, OWASP risk, or edge case, and include a short code snippet (or use GitLab's <em>Insert suggestion</em> button so the author can apply a one-line fix directly).</li>
  <li><strong>Acknowledge good work too:</strong> A brief <em>"Nice tests for the 119/120-minute boundary cases!"</em> builds trust and makes tough <code>[blocker]</code> comments much easier to hear.</li>
</ol>

<table>
  <thead>
    <tr>
      <th>Situation in ClinicBook MR #12</th>
      <th>Poor comment (vague or harsh)</th>
      <th>Constructive comment (polite, specific, actionable)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Missing IDOR check</td>
      <td>"Wrong! Anyone can hack this, fix it."</td>
      <td><code>[blocker]</code> Missing ownership guard here: right now any logged-in patient can cancel another patient's appointment by guessing the ID (IDOR). Could we check <code>appt.patientId === actor.id || actor.role === 'receptionist'</code> and return <code>FORBIDDEN</code>?</td>
    </tr>
    <tr>
      <td>Hardcoded secret string</td>
      <td>"Why on earth did you hardcode a key??"</td>
      <td><code>[blocker]</code> Line 2 stores a fallback signing secret directly in source code. Let's read it from <code>process.env</code> and fail fast on startup if missing, and rotate this test key if it was ever used outside local dev.</td>
    </tr>
    <tr>
      <td>Stray <code>console.log</code></td>
      <td>"Messy code, clean it up."</td>
      <td><code>[blocker]</code> Line 9 logs <code>req</code> actor and secret details via <code>console.log</code>. Please remove this debug log so sensitive data does not leak to server stdout.</td>
    </tr>
    <tr>
      <td>Unclear variable name</td>
      <td>"Bad naming."</td>
      <td><code>[suggestion]</code> Could we rename <code>d</code> to <code>minutesUntilStart</code> so the <code>BR-05</code> 120-minute comparison reads clearly without checking the formula above?</td>
    </tr>
    <tr>
      <td>Untracked <code>TODO</code></td>
      <td>"Don't leave TODO here."</td>
      <td><code>[question]</code> Is this <code>TODO</code> meant to be done inside Issue #12, or deferred to a follow-up ticket? If deferred, let's create a GitLab issue and write <code>// TODO(#58): …</code> so it isn't forgotten.</td>
    </tr>
  </tbody>
</table>

<h4>How the author should respond and manage GitLab Threads</h4>
<ul>
  <li><strong>Never take review personally:</strong> A caught bug in an MR is a bug that did <em>not</em> crash in front of the lecturer panel. Thank the reviewer.</li>
  <li><strong>Reply to every thread:</strong> After pushing a fix commit, reply briefly (e.g., <em>"Good catch — added ownership check and a 403 unit test in <code>fix(booking): ...</code>"</em>).</li>
  <li><strong>Resolve threads honestly:</strong> Remember that GitLab's <em>All threads must be resolved</em> check blocks merging on <strong>every</strong> open thread — not only <code>[blocker]</code>, but also <code>[suggestion]</code>, <code>[nit]</code>, and <code>[question]</code>. Never click <em>Resolve thread</em> without replying or reaching agreement in writing; for <code>[blocker]</code> threads, a clean habit is letting the reviewer verify the fix and click <em>Resolve</em> (or confirming in the thread before resolving).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — rubber-stamping "LGTM" (Looks Good To Me) out of politeness.</strong> Clicking Approve in ten seconds because the author is your close friend defeats the entire purpose of code review. If an IDOR bug or broken endpoint slips into <code>main</code> and explodes during the 45-minute On-going Assessment, <em>the entire team</em> loses time and credibility. Honest, kind review is the best favor you can do for a teammate.</p></div>

<p>Want to practice both giving and receiving feedback? Read <a href="/courses/git/learn?lessonSlug=git-6-2-review">Git Course — Lesson 6.2: Reviewing — giving and receiving feedback</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Agile Teamwork — Lesson 4.2: Writing helpful reviews</a>, and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-3-nhan-review">Lesson 4.3: Receiving feedback well</a>.</p>

<h3>4. Your <code>.gitlab-ci.yml</code> pipeline: an automated gate that blocks broken code</h3>
<p>Human reviewers get tired at midnight, skip files when rushed, or forget to pull and run <code>npm test</code> on their own laptop. A <strong>Continuous Integration (CI)</strong> pipeline on GitLab is like an airport security scanner: it never gets sleepy, never plays favorites, and runs the exact same checks inside a fresh container on every single Merge Request commit.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trigger on Merge Request (<code>workflow: rules</code>)</div><div class="lz-nsub">Pushing to a branch with an open MR spawns one clean MR pipeline (avoiding duplicate branch + MR runs).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Restore npm cache &amp; install (<code>npm ci</code>)</div><div class="lz-nsub">Uses a lockfile-keyed cache (<code>.npm/</code>) so Node 22 installs deterministic dependencies quickly without stale <code>node_modules</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Stage 1: <code>lint</code> (ESLint + Review Bot)</div><div class="lz-nsub">Checks code style and scans the real MR diff for hardcoded secrets, <code>console.log</code>, <code>debugger</code>, and untracked <code>TODO</code>s.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stage 2: <code>test</code> (Unit &amp; API tests)</div><div class="lz-nsub">Runs <code>npm test</code> (<code>node --test</code>) in a clean Linux environment — proving the code does not rely on "works on my machine".</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Pipeline status → Merge button gate</div><div class="lz-nsub">Exit code <code>0</code> lights the pipeline green; any non-zero exit code turns it red and locks the GitLab Merge button.</div></div></div>
</div>

<p>Below is a production-clean <strong>illustrative <code>.gitlab-ci.yml</code></strong> placed at the root of a WDP301 MERN repository (Node 22 LTS). Note that this YAML runs on GitLab Runners (not inside this offline lesson sandbox), so verify your scripts locally first before pushing:</p>

<pre><code class="language-yaml"><span class="tok-comment"># .gitlab-ci.yml — ClinicBook (Team G03 · WDP301)</span>
<span class="tok-comment"># Runs lint + diff Review Bot + tests on every Merge Request and on main</span>

workflow:
  rules:
    <span class="tok-comment"># Run when an MR is opened or updated</span>
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    <span class="tok-comment"># Prevent duplicate branch pipeline when a branch already has an open MR</span>
    - if: '$CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS'
      when: never
    <span class="tok-comment"># Also verify main right after a merge</span>
    - if: '$CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH'

default:
  image: node:22-alpine
  cache:
    key:
      files:
        - server/package-lock.json
    paths:
      - server/.npm/
  before_script:
    - cd server
    - npm ci --cache .npm --prefer-offline

stages:
  - lint
  - test

lint_and_review_bot:
  stage: lint
  variables:
    GIT_DEPTH: 0
  script:
    <span class="tok-comment"># node:22-alpine does not bundle git; install it so git fetch/diff works</span>
    - apk add --no-cache git
    - npm run lint
    <span class="tok-comment"># On MR pipelines, scan the whole repository's MR diff (excluding the bot, CI file, and MR templates, which mention console.log/"debugger")</span>
    - |
      if [ "$CI_PIPELINE_SOURCE" = "merge_request_event" ]; then
        git fetch origin "$CI_MERGE_REQUEST_TARGET_BRANCH_NAME"
        git diff "origin/$CI_MERGE_REQUEST_TARGET_BRANCH_NAME...HEAD" -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; mr.diff
        node scripts/review-bot.mjs mr.diff
      fi

test_backend:
  stage: test
  script:
    - npm test</code></pre>

<p>If this is your first time reading a GitLab CI file, use this quick dictionary to decode each building block:</p>

<table>
  <thead>
    <tr>
      <th>YAML keyword / concept</th>
      <th>What it actually does</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>GitLab Runner</strong></td>
      <td>The remote worker machine (GitLab-hosted or self-hosted) that reads <code>.gitlab-ci.yml</code> and executes your commands automatically on every push/MR.</td>
    </tr>
    <tr>
      <td><code>image: node:22-alpine</code></td>
      <td>Spins up a fresh, lightweight Linux Docker container with Node 22 pre-installed for each job. Because Alpine images are minimal and omit <code>git</code>, <code>lint_and_review_bot</code> runs <code>apk add --no-cache git</code> first (alternatively, switch that job to the fuller <code>image: node:22</code>).</td>
    </tr>
    <tr>
      <td><code>stages</code> &amp; <strong>job</strong></td>
      <td><code>stages</code> (<code>lint</code>, then <code>test</code>) define execution order. Each top-level block like <code>lint_and_review_bot</code> or <code>test_backend</code> is a <strong>job</strong> that runs shell commands inside its own container and passes (exit code <code>0</code>) or fails (non-zero).</td>
    </tr>
    <tr>
      <td><code>before_script</code></td>
      <td>Setup commands that run automatically before every job's <code>script</code> — here entering <code>server/</code> and installing dependencies cleanly with <code>npm ci</code>.</td>
    </tr>
    <tr>
      <td><code>GIT_DEPTH: 0</code></td>
      <td>Tells GitLab to clone the full commit history instead of a shallow clone so <code>git diff origin/$TARGET...HEAD</code> can find the merge-base commit accurately.</td>
    </tr>
    <tr>
      <td><code>$CI_*</code> variables</td>
      <td>Predefined environment variables injected by GitLab at runtime: <code>$CI_PIPELINE_SOURCE</code> (e.g., <code>merge_request_event</code>), <code>$CI_COMMIT_BRANCH</code>, <code>$CI_DEFAULT_BRANCH</code>, <code>$CI_OPEN_MERGE_REQUESTS</code>, and <code>$CI_MERGE_REQUEST_TARGET_BRANCH_NAME</code> (e.g., <code>main</code>).</td>
    </tr>
  </tbody>
</table>

<p><strong>Note on running the Review Bot in CI (and locally):</strong> Because <code>before_script</code> runs <code>cd server</code>, save the full Review Bot script from Section 6 at <code>server/scripts/review-bot.mjs</code>. When invoked as <code>node scripts/review-bot.mjs mr.diff</code>, it reads the diff text via <code>fs.readFileSync(process.argv[2], 'utf8')</code>, passes that diff string to <code>scanGitDiff()</code>, prints every finding, and exits with <code>process.exit(r.exitCode)</code> so any <code>ERROR</code> turns the GitLab job red. Notice also the pathspec <code>-- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab'</code> in <code>git diff</code>: because <code>before_script</code> already ran <code>cd server</code>, passing <code>-- .</code> would scan only <code>server/</code> and let secrets or <code>.env</code> files in <code>client/</code> or the repo root slip through. Using <code>':/'</code> scans the entire repository from any working directory, while the three <code>:(top,exclude)</code> entries skip the bot script itself, <code>.gitlab-ci.yml</code>, and <code>.gitlab</code> (since the bot source, YAML comments, and MR template checklist contain <code>console.log</code> and <code>debugger</code> and would otherwise cause the bot to block its own setup or template MRs). Use the exact same pathspec locally from the repo root (or from <code>server/</code>): <code>git diff main...HEAD -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; my.diff</code>. <strong>Why cache <code>server/.npm/</code> with <code>npm ci</code> instead of caching <code>node_modules/</code> directly?</strong> Look closely at how <code>npm ci</code> works: by design, <code>npm ci</code> deletes any existing <code>node_modules/</code> directory first and performs a clean install from <code>package-lock.json</code>. If you cache <code>node_modules/</code> and then run <code>npm ci</code>, you waste time restoring a cache only for <code>npm ci</code> to wipe it! Caching npm's download cache folder (<code>.npm/</code>) keyed by <code>package-lock.json</code> lets <code>npm ci --cache .npm --prefer-offline</code> skip downloading packages over the network while still guaranteeing a clean, reproducible <code>node_modules/</code>. (Alternatively, if a team separates an <code>install</code> stage from downstream jobs, it can cache <code>node_modules/</code> using <code>policy: pull-push</code> in the install job and <code>policy: pull</code> in lint/test jobs so later jobs skip reinstalling.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — duplicate pipelines and accidental <code>allow_failure: true</code>.</strong> First, duplicate pipelines (one branch pipeline plus one MR pipeline on the same push) happen when you omit top-level <code>workflow: rules</code> while your file mixes jobs that run on branch pipelines (for example, jobs without a <code>rules:</code> block, or rules matching both branch and MR events) alongside jobs triggered by <code>$CI_PIPELINE_SOURCE == "merge_request_event"</code> — burning through GitLab's free compute minutes twice as fast. Second, never put <code>allow_failure: true</code> on your test or secret-scanning job — that tells GitLab to show a warning icon and still allow merging broken code!</p></div>

<p>To learn CI fundamentals, caching trade-offs, and quality gates in full depth (the concepts transfer directly between GitLab CI and GitHub Actions), explore <a href="/courses/agile-teamwork/learn?lessonSlug=agl-3-3-ci">Agile Teamwork — Lesson 3.3: CI as a teammate</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-0-5-bat-dau-tai-day">GitHub Actions — Start here</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-5-1-cache-mua-gi">Lesson 5.1: What a cache actually buys you</a>, and <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">Lesson 14.1: Quality gates</a>.</p>

<h3>5. Branch protection and GitLab MR settings: four layers of defense</h3>
<p>A brilliant workflow written in a Google Doc is useless if one panicked teammate can still run <code>git push origin main</code> at 2 AM and bypass every check. You must enforce your rules in GitLab's settings so the server itself says "No". Together, your team builds <strong>four stacked layers of defense</strong> around <code>main</code>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Local laptop</span><span class="lz-v">Author runs <code>git diff</code>, local <code>npm test</code>, and optional Git pre-commit/pre-push hooks (see <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Git Lesson 12.1</a>) to catch silly mistakes in seconds.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · GitLab CI</span><span class="lz-v"><code>.gitlab-ci.yml</code> runs ESLint, the diff Review Bot, and <code>npm test</code> inside a fresh Node 22 container on every MR push.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Human review</span><span class="lz-v">A teammate checks SRS alignment, business rules, IDOR security, and test quality, leaving inline threads and clicking <strong>Approve</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Branch protection</span><span class="lz-v">GitLab enforces Protected <code>main</code> (no direct push, no force-push) plus <strong>Pipelines must succeed</strong> and <strong>All threads must be resolved</strong> before the Merge button unlocks.</span></div>
</div>

<p>Configure these exact settings once during Week 1 (building on the GitLab setup from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>):</p>

<table>
  <thead>
    <tr>
      <th>GitLab Settings path</th>
      <th>Setting</th>
      <th>Recommended value for WDP301 team</th>
      <th>What it prevents</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Settings → Repository → Protected branches</strong> (<code>main</code>)</td>
      <td>Allowed to push and merge</td>
      <td><strong>No one</strong></td>
      <td>Stops everyone — including the Team Lead — from pushing directly to <code>main</code> and bypassing MRs</td>
    </tr>
    <tr>
      <td><strong>Settings → Repository → Protected branches</strong> (<code>main</code>)</td>
      <td>Allowed to merge</td>
      <td><strong>Maintainers</strong> (Team Lead + 1 co-maintainer)</td>
      <td>Stops Developer-role teammates from merging unreviewed MRs directly (note: this setting alone does <em>not</em> prevent a Maintainer from self-merging their own MR, so pair it with the team rule requiring ≥ 1 Approve from a non-author teammate)</td>
    </tr>
    <tr>
      <td><strong>Settings → Repository → Protected branches</strong> (<code>main</code>)</td>
      <td>Allowed to force push</td>
      <td><strong>Disabled</strong></td>
      <td>Prevents anyone from rewriting or wiping shared commit history on <code>main</code></td>
    </tr>
    <tr>
      <td><strong>Settings → Merge requests → Merge checks</strong></td>
      <td>Pipelines must succeed</td>
      <td><strong>Checked (Enabled)</strong></td>
      <td>Locks the Merge button whenever lint, Review Bot, or unit tests fail</td>
    </tr>
    <tr>
      <td><strong>Settings → Merge requests → Merge checks</strong></td>
      <td>All threads must be resolved</td>
      <td><strong>Checked (Enabled)</strong></td>
      <td>Blocks merging while <em>any</em> discussion thread remains unresolved — not just <code>[blocker]</code>, so <code>[suggestion]</code>, <code>[nit]</code>, and <code>[question]</code> threads must also be answered and resolved before merge</td>
    </tr>
    <tr>
      <td><strong>Settings → Merge requests → Merge options</strong></td>
      <td>Enable "Delete source branch" by default</td>
      <td><strong>Checked (Enabled)</strong></td>
      <td>Keeps remote branches tidy after every merged MR (matches Lesson 6.2)</td>
    </tr>
  </tbody>
</table>

<div class="callout ok"><strong>Honest note about GitLab Free vs paid tiers:</strong> On GitLab's paid tiers (Premium/Ultimate), projects can configure strict multi-rule <em>Merge Request Approval Rules</em> and CODEOWNERS enforcement directly in the UI. On the free GitLab accounts used by FPTU student teams, you still get the core protections that matter most: <strong>Protected <code>main</code></strong> (Push = No one, Merge = Maintainers, Force push = Disabled), <strong>Pipelines must succeed</strong>, <strong>All threads must be resolved</strong>, and the MR <strong>Approve</strong> button. Pair those server locks with a clear team rule — <em>"Maintainer only clicks Merge after at least 1 non-author teammate has clicked Approve"</em> — and your repo is virtually bulletproof at zero cost.</div>

<p><strong>What if it is 11 PM the night before On-going Assessment 2, CI is red, and someone begs the Team Lead to temporarily disable "Pipelines must succeed" to merge fast?</strong> Resist that temptation. If CI is red, either the code genuinely broke a test (merging it will break tomorrow's 45-minute demo for all five teammates) or the test itself is outdated (which takes five minutes to update cleanly). Turning off the safety gate at the exact moment it catches a real failure is like unplugging a smoke alarm because the toast is burning.</p>

<p>Related deep dives: <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git Course — Lesson 6.4: Branch protection, CODEOWNERS &amp; required checks</a>, <a href="/courses/git/learn?lessonSlug=git-18-5-tu-merge-khong-review">Lesson 18.5: Incident — self-merging without review</a>, and <a href="/courses/testing/learn?lessonSlug=tst-9-3-bat-buoc">Testing Course — Lesson 9.3: Required checks and branch protection</a>.</p>

<h3>6. Hands-on demo (real execution): a Node.js "Review Bot" scanning a real Git diff</h3>
<p>Instead of treating CI automation as a black box, let's build our own lightweight <strong>Review Bot</strong> in pure Node.js (zero external packages) and run it against a <em>real</em> unified diff produced by <code>git diff</code> in a temporary repository for ClinicBook G03.</p>

<h4>Step A — Generate a real dirty MR diff on branch <code>feat/12-cancel-appointment</code></h4>
<p>Script <code>chay/wdp301-d6-3-merge-request-review/01-tao-diff-mr.sh</code> initializes a clean temporary repository, commits baseline appointment code on <code>main</code>, cuts branch <code>feat/12-cancel-appointment</code>, and introduces four classic student MR mistakes (a hardcoded secret, a <code>console.log</code> dumping sensitive info, an untracked <code>TODO</code> hiding a missing IDOR check, and a leftover <code>debugger;</code> statement), then exports the real <code>git diff main...feat/12-cancel-appointment</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Excerpt from chay/wdp301-d6-3-merge-request-review/01-tao-diff-mr.sh</span>
git switch -q -c feat/12-cancel-appointment
<span class="tok-comment"># ...Dev B writes cancelAppointment() with 4 common mistakes and commits...</span>
git -c user.name="Dev B" -c user.email="dev.b@example.com" &#92;
  commit -q -m "feat(booking): add cancelAppointment service (#12)"

git diff main...feat/12-cancel-appointment &gt; sample-mr-dirty.diff
git log --oneline --graph --decorate --all</code></pre>

<div class="out">=== 1. Git branch &amp; commit graph (dirty MR) ===
* 63ddb21 (HEAD -&gt; feat/12-cancel-appointment) feat(booking): add cancelAppointment service (#12)
* 5d534f9 (main) chore(init): baseline appointment module for ClinicBook G03

=== 2. Real git diff main...feat/12-cancel-appointment (first push) ===
diff --git a/server/services/appointment.service.mjs b/server/services/appointment.service.mjs
index 1dfa53d..143c569 100644
--- a/server/services/appointment.service.mjs
+++ b/server/services/appointment.service.mjs
@@ -1,5 +1,20 @@
 export const CANCEL_CUTOFF_MINUTES = 120;
+const FALLBACK_SIGNING_SECRET = "sk_live_clinicbook_demo_998877665544";
 
 export function findAppointmentById(store, id) {
   return store.get(id) ?? null;
 }
+
+export function cancelAppointment(store, id, actor, nowMs) {
+  console.log('DEBUG cancel payload:', { id, actor, secret: FALLBACK_SIGNING_SECRET });
+  const appt = findAppointmentById(store, id);
+  if (!appt) return { ok: false, code: 'NOT_FOUND' };
+  // TODO: verify actor owns appointment before demo
+  const diffMin = (appt.startAtMs - nowMs) / 60000;
+  if (diffMin &lt; CANCEL_CUTOFF_MINUTES) {
+    debugger;
+    return { ok: false, code: 'TOO_LATE_TO_CANCEL' };
+  }
+  appt.status = 'CANCELLED';
+  return { ok: true, data: appt };
+}</div>

<h4>Step B — Run our Node.js Review Bot on the real diff (dirty vs cleaned)</h4>
<p>Look at how <code>chay/wdp301-d6-3-merge-request-review/02-review-bot.mjs</code> parses unified diff headers (<code>+++ b/&lt;file&gt;</code> and hunk markers <code>@@ -old +new @@</code>) so it reports the <strong>exact line number</strong> inside the modified file and checks only newly added lines (starting with <code>+</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d6-3-merge-request-review/02-review-bot.mjs</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const RULES = [
  {
    id: 'NO_SECRET',
    severity: 'ERROR',
    test: (line) =&gt;
      /(sk_live_[A-Za-z0-9_]{8,}|mongodb&#92;+srv:&#92;/&#92;/[^'"&#92;s]+:[^'"&#92;s]+@|(?:SECRET|TOKEN|PASSWORD|API_KEY)&#92;s*=&#92;s*['"][^'"]{8,}['"])/i.test(
        line
      ),
    message: 'Possible hardcoded secret/credential detected — move it to process.env and rotate the key.',
  },
  {
    id: 'NO_DEBUGGER',
    severity: 'ERROR',
    test: (line) =&gt; /&#92;bdebugger&#92;b/.test(line),
    message: 'Remove stray debugger statement before merging.',
  },
  {
    id: 'NO_CONSOLE_LOG',
    severity: 'ERROR',
    test: (line, file) =&gt; !file.includes('.test.') &amp;&amp; /&#92;bconsole&#92;.log&#92;s*&#92;(/.test(line),
    message: 'Remove console.log from production code (use structured logger or delete debug output).',
  },
  {
    id: 'NO_UNTRACKED_TODO',
    severity: 'WARN',
    test: (line) =&gt; /&#92;b(TODO|FIXME)&#92;b/i.test(line) &amp;&amp; !/#&#92;d+/.test(line),
    message: 'Untracked TODO/FIXME — either finish it now or link a GitLab issue ID like TODO(#58).',
  },
];

export function scanGitDiff(diffText) {
  const findings = [];
  let currentFile = '';
  let newLineNum = 0;

  for (const rawLine of diffText.split('&#92;n')) {
    if (rawLine.startsWith('+++ b/')) {
      currentFile = rawLine.slice(6).trim();
      if (/(^|&#92;/)&#92;.env(&#92;.|$)/.test(currentFile) &amp;&amp; !currentFile.endsWith('.env.example')) {
        findings.push({
          file: currentFile, line: 1, rule: 'NO_ENV_FILE', severity: 'ERROR',
          snippet: currentFile,
          message: 'Never commit .env files into Git — add to .gitignore and rotate exposed keys.',
        });
      }
      continue;
    }

    const hunk = rawLine.match(/^@@ -&#92;d+(?:,&#92;d+)? &#92;+(&#92;d+)(?:,&#92;d+)? @@/);
    if (hunk) { newLineNum = Number(hunk[1]) - 1; continue; }

    if (rawLine.startsWith('+') &amp;&amp; !rawLine.startsWith('+++')) {
      newLineNum += 1;
      const addedCode = rawLine.slice(1);
      for (const rule of RULES) {
        if (rule.test(addedCode, currentFile)) {
          findings.push({
            file: currentFile, line: newLineNum, rule: rule.id,
            severity: rule.severity, snippet: addedCode.trim(), message: rule.message,
          });
        }
      }
    } else if (rawLine.startsWith(' ')) {
      newLineNum += 1;
    }
  }

  const errors = findings.filter((f) =&gt; f.severity === 'ERROR').length;
  const warnings = findings.filter((f) =&gt; f.severity === 'WARN').length;
  return { findings, errors, warnings, exitCode: errors &gt; 0 ? 1 : 0 };
}

function printFindings(label, r) {
  console.log(&#96;=== Review Bot Report: &#36;{label} ===&#96;);
  if (r.findings.length === 0) {
    console.log('No issues found across added diff lines.');
  } else {
    for (const item of r.findings) {
      console.log(&#96;[&#36;{item.severity}] &#36;{item.rule} at &#36;{item.file}:&#36;{item.line}&#96;);
      console.log(&#96;  code : &#36;{item.snippet}&#96;);
      console.log(&#96;  fix  : &#36;{item.message}&#96;);
    }
  }
  const verdict = r.exitCode === 0 ? 'PASS (eligible for merge)' : 'FAIL (CI blocks merge)';
  console.log(
    &#96;Summary: &#36;{r.errors} error(s), &#36;{r.warnings} warning(s) -&gt; exitCode=&#36;{r.exitCode} [&#36;{verdict}]&#96;
  );
  console.log('');
}

<span class="tok-comment">// CLI entrypoint (CI &amp; local): node scripts/review-bot.mjs mr.diff</span>
if (process.argv[2]) {
  const r = scanGitDiff(fs.readFileSync(process.argv[2], 'utf8'));
  printFindings(process.argv[2], r);
  process.exit(r.exitCode);
} else {
  for (const [label, diffFile] of [
    ['MR #12 - First Push (Dirty)', 'sample-mr-dirty.diff'],
    ['MR #12 - After Fixing Review Threads (Clean)', 'sample-mr-clean.diff'],
  ]) {
    const r = scanGitDiff(fs.readFileSync(path.join(__dirname, diffFile), 'utf8'));
    printFindings(label, r);
  }
}</code></pre>

<div class="out">=== Review Bot Report: MR #12 - First Push (Dirty) ===
[ERROR] NO_SECRET at server/services/appointment.service.mjs:2
  code : const FALLBACK_SIGNING_SECRET = "sk_live_clinicbook_demo_998877665544";
  fix  : Possible hardcoded secret/credential detected — move it to process.env and rotate the key.
[ERROR] NO_CONSOLE_LOG at server/services/appointment.service.mjs:9
  code : console.log('DEBUG cancel payload:', { id, actor, secret: FALLBACK_SIGNING_SECRET });
  fix  : Remove console.log from production code (use structured logger or delete debug output).
[WARN] NO_UNTRACKED_TODO at server/services/appointment.service.mjs:12
  code : // TODO: verify actor owns appointment before demo
  fix  : Untracked TODO/FIXME — either finish it now or link a GitLab issue ID like TODO(#58).
[ERROR] NO_DEBUGGER at server/services/appointment.service.mjs:15
  code : debugger;
  fix  : Remove stray debugger statement before merging.
Summary: 3 error(s), 1 warning(s) -&gt; exitCode=1 [FAIL (CI blocks merge)]

=== Review Bot Report: MR #12 - After Fixing Review Threads (Clean) ===
No issues found across added diff lines.
Summary: 0 error(s), 0 warning(s) -&gt; exitCode=0 [PASS (eligible for merge)]</div>

<p><strong>Self-scanning note:</strong> Because <code>review-bot.mjs</code> itself calls <code>console.log(</code> and mentions <code>debugger</code> in its rule message — and both <code>.gitlab-ci.yml</code> (its comments) and <code>.gitlab</code> (the MR template checklist) mention those same keywords — always use the repo-root pathspec <code>-- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab'</code> when generating a diff. Using <code>':/'</code> instead of <code>.</code> ensures CI (which runs inside <code>server/</code>) still scans <code>client/</code> and the repo root for secrets or <code>.env</code> files, matching your local scan identically: in CI run <code>git diff "origin/$CI_MERGE_REQUEST_TARGET_BRANCH_NAME...HEAD" -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; mr.diff</code>, and locally run <code>git diff main...HEAD -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; my.diff</code>.</p>

<h4>Step C — Fix the review threads and prove IDOR, status guard &amp; BR-05 boundaries with <code>node:test</code></h4>
<p>After seeing both the red Review Bot report and the reviewer's <code>[blocker]</code> threads on missing ownership and appointment status checks, Dev B removes the hardcoded secret, <code>console.log</code>, and <code>debugger</code>, enforces both <code>isOwner || isReceptionist</code> and <code>appt.status !== 'BOOKED'</code> (so already completed or cancelled slots cannot be cancelled again, matching Section 2 row 2), and adds <code>node:test</code> unit tests in <code>server/tests/appointment.test.mjs</code> covering the exact 120-minute happy path, the 119-minute cutoff boundary, <code>INVALID_STATUS</code>, and IDOR:</p>

<pre><code class="language-javascript"><span class="tok-comment">// server/services/appointment.service.mjs (cleaned version on feat/12-cancel-appointment)</span>
export function cancelAppointment(store, id, actor, nowMs) {
  const appt = findAppointmentById(store, id);
  if (!appt) return { ok: false, code: 'NOT_FOUND' };
  const isOwner = appt.patientId === actor.id;
  const isReceptionist = actor.role === 'receptionist';
  if (!isOwner &amp;&amp; !isReceptionist) {
    return { ok: false, code: 'FORBIDDEN' };
  }
  if (appt.status !== 'BOOKED') {
    return { ok: false, code: 'INVALID_STATUS' };
  }
  const diffMin = (appt.startAtMs - nowMs) / 60000;
  if (diffMin &lt; CANCEL_CUTOFF_MINUTES) {
    return { ok: false, code: 'TOO_LATE_TO_CANCEL' };
  }
  appt.status = 'CANCELLED';
  return { ok: true, data: appt };
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// server/tests/appointment.test.mjs (added in the follow-up commit on feat/12-cancel-appointment)</span>
test('allows owner to cancel at exact 120-minute boundary (#12)', () =&gt; {
  const store = new Map([
    ['apt-1', { id: 'apt-1', patientId: 'u-10', startAtMs: 1000 * 60 * 120, status: 'BOOKED' }],
  ]);
  const res = cancelAppointment(store, 'apt-1', { id: 'u-10', role: 'patient' }, 0);
  assert.equal(res.ok, true);
  assert.equal(res.data.status, 'CANCELLED');
});

test('blocks owner from cancelling at 119 minutes (BR-05 boundary) (#12)', () =&gt; {
  const store = new Map([
    ['apt-1', { id: 'apt-1', patientId: 'u-10', startAtMs: 1000 * 60 * 119, status: 'BOOKED' }],
  ]);
  const res = cancelAppointment(store, 'apt-1', { id: 'u-10', role: 'patient' }, 0);
  assert.equal(res.ok, false);
  assert.equal(res.code, 'TOO_LATE_TO_CANCEL');
});

test('blocks cancelling a completed or already cancelled appointment (#12)', () =&gt; {
  const store = new Map([
    ['apt-2', { id: 'apt-2', patientId: 'u-10', startAtMs: 1000 * 60 * 300, status: 'COMPLETED' }],
  ]);
  const res = cancelAppointment(store, 'apt-2', { id: 'u-10', role: 'patient' }, 0);
  assert.equal(res.ok, false);
  assert.equal(res.code, 'INVALID_STATUS');
});

test('blocks IDOR when another patient tries to cancel (#12)', () =&gt; {
  const store = new Map([
    ['apt-1', { id: 'apt-1', patientId: 'u-10', startAtMs: 1000 * 60 * 300, status: 'BOOKED' }],
  ]);
  const res = cancelAppointment(store, 'apt-1', { id: 'u-99', role: 'patient' }, 0);
  assert.equal(res.ok, false);
  assert.equal(res.code, 'FORBIDDEN');
});</code></pre>

<div class="out">=== 3. Unit tests on cleaned MR branch ===
✔ cancel cutoff constant matches BR-05 (120 minutes) (0.423084ms)
✔ allows owner to cancel at exact 120-minute boundary (#12) (0.100959ms)
✔ blocks owner from cancelling at 119 minutes (BR-05 boundary) (#12) (0.064167ms)
✔ blocks cancelling a completed or already cancelled appointment (#12) (0.485084ms)
✔ blocks IDOR when another patient tries to cancel (#12) (0.112792ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 59.467125

=== 4. Diff stat after fixing review threads ===
 server/services/appointment.service.mjs | 19 +++++++++++++++++
 server/tests/appointment.test.mjs       | 38 ++++++++++++++++++++++++++++++++-
 2 files changed, 56 insertions(+), 1 deletion(-)</div>

<p>Notice the division of labor you just saw in action: the <strong>Review Bot</strong> caught mechanical errors in milliseconds (secret on line 2, <code>console.log</code> on line 9, <code>TODO</code> on line 12, <code>debugger</code> on line 15), while the <strong>human reviewer</strong> caught what no regex could ever catch if the <code>TODO</code> comment had not been there — the missing IDOR ownership rule. Neither replaces the other; together they keep <code>main</code> rock solid.</p>

<h3>7. Attacker's angle &amp; real-world MR/CI incidents</h3>
<p>Even with MRs and CI enabled, teams get burned when they treat the pipeline as infallible. Watch out for three real security and reliability traps:</p>
<ul>
  <li><strong>Leaking a secret on an unmerged MR branch:</strong> Students often assume <em>"I pushed a MongoDB URI with my password to a feature branch, noticed it in the MR diff, deleted it in the next commit, and never merged — so I'm safe."</em> False! The moment a secret hits a remote Git server, it exists in commit history (and if the repository is ever public, automated scrapers harvest credentials almost immediately). <em>Defense:</em> never store secrets in code (The Twelve-Factor App, Config rule); block them with <code>.gitignore</code> + Review Bot; and if one leaks anyway, <strong>rotate/revoke the credential immediately</strong> before cleaning history (see <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git Course — Lesson 8.3: Removing a leaked secret from history</a>).</li>
  <li><strong>CI Bypass / Tampering inside the MR itself:</strong> Because <code>.gitlab-ci.yml</code> lives inside the repository, an attacker (or a lazy teammate trying to beat a midnight deadline) can edit <code>.gitlab-ci.yml</code> inside their MR — for example appending <code>|| true</code> after <code>npm test</code> or setting <code>allow_failure: true</code> — making a broken branch turn bright green! <em>Defense:</em> reviewers must <strong>always check the changed-files list first</strong> for edits to <code>.gitlab-ci.yml</code>, <code>package.json</code>, or ESLint configs; any CI config edit requires extra scrutiny by a Maintainer.</li>
  <li><strong>Green CI hiding an OWASP Broken Access Control (IDOR) flaw:</strong> A test suite that passes 100% only proves that <em>the cases you wrote tests for</em> pass. If an author tests only the happy path ("patient cancels own appointment") and forgets the negative security case ("another patient tries to cancel"), CI stays cheerfully green while the app remains vulnerable. <em>Defense:</em> require every MR touching user-owned data to include at least one negative authorization test (<code>401</code>/<code>403</code>) as part of your code review checklist.</li>
</ul>

<h3>8. Deliverable MR template &amp; self-check before On-going Assessment</h3>
<p>Copy the ready-to-use template below directly into <code>.gitlab/merge_request_templates/Default.md</code> in your team's GitLab repository. GitLab will load it automatically every time anyone clicks <strong>New merge request</strong>. Always keep the placeholder <code>Closes #&lt;issue-id&gt;</code> in the template (never hardcode a real number like <code>Closes #12</code>) and replace it with the real Issue number before creating each MR — otherwise any teammate who forgets to edit that line will accidentally close Issue #12 and corrupt your Tasks/Issues Log:</p>

<pre><code class="language-text"># .gitlab/merge_request_templates/Default.md — ClinicBook (Team G03 · WDP301)

## 1. Summary (What &amp; Why)
- Short bullet summary of what this MR changes and which Iteration it belongs to.
- Auto-close linked issue on merge (replace with the real issue number before creating the MR):
  Closes #&lt;issue-id&gt;

## 2. SRS / SDS Scope &amp; Business Rules
- Use Case / Screen: UC-04 Cancel Appointment
- Business Rule: BR-05 (only BOOKED slots; cutoff &gt;= 120 min; owner or receptionist only)

## 3. How to test
1. Switch to MR branch and install if lockfile changed: npm ci
2. Run automated tests: npm test
3. Manual verification cases:
   - [ ] Happy path (120-min boundary): owner cancels at exact 120 min before slot -&gt; 200 OK
   - [ ] Cutoff boundary (119 min): owner cancels at 119 min -&gt; 400 TOO_LATE_TO_CANCEL
   - [ ] Invalid state: cancelling a COMPLETED or CANCELLED slot -&gt; 400 INVALID_STATUS
   - [ ] Security (IDOR): different patient calls same ID -&gt; 403 FORBIDDEN

## 4. Evidence
- UI screenshot / GIF (if frontend changed): (drag &amp; drop here)
- Test log or Postman output (if backend changed): (paste concise output)

## 5. Author Self-Review Checklist
- [ ] Matches SRS Acceptance Criteria &amp; Business Rules
- [ ] Auth, role guard, server validation, state transition &amp; ownership (IDOR) checked
- [ ] No console.log, debugger, dead code, or untracked TODO
- [ ] No .env files or hardcoded secrets/passwords
- [ ] Pulled latest origin/main, local tests pass, CI pipeline is green
- [ ] MR stays focused on one issue only</code></pre>

<div class="callout ok"><strong>Self-check before On-going Assessment (recommended team checklist, not an official FU grading rubric):</strong>
<p>Remember that FLM officially grades SRS, SDS, Codes, Tasks/Issues Log (plus Release Document at Final) and rated LOC by complexity and quality — always confirm your class lecturer's specific GitLab expectations. Use this checklist to protect your CLO4/CLO5 quality and keep your 45-minute demo crash-free:</p>
<ol>
  <li><code>.gitlab/merge_request_templates/Default.md</code> exists in the repository and recent MRs use it with <code>Closes #&lt;id&gt;</code> links.</li>
  <li><code>main</code> is protected on GitLab (Push = No one, Force push = Disabled) with <strong>Pipelines must succeed</strong> and <strong>All threads must be resolved</strong> enabled.</li>
  <li>Closed issues in the Tasks/Issues Log link cleanly to merged MRs rather than mysterious direct commits.</li>
  <li>MRs show real, polite review discussions (not empty self-merges or instant rubber-stamp approvals).</li>
  <li><code>.gitlab-ci.yml</code> runs at least lint + automated tests on MRs and turns red when a test or secret check fails.</li>
  <li>No MR in recent history leaked <code>.env</code>, hardcoded keys, or stray <code>console.log</code>/<code>debugger</code> statements.</li>
</ol></div>

<p><em>Next step:</em> Now that your Git branching (Lesson 6.2) and Merge Request + CI gates (this lesson) keep your code clean, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Lesson 6.4</a> shows you how to run iterations as a real team: 3-question stand-ups, maintaining the Tasks/Issues Log, reading burndown charts, preparing the 45-minute iteration review, and handling teammates who disappear.</p>

<h3>🎯 What the lecturer asks</h3>
<p>Four high-frequency questions during On-going Assessments and Final Presentation Q&amp;A (tied to <strong>CLO4</strong>, <strong>CLO5</strong>, <strong>CQ3.3</strong>, and <strong>CQ7.3</strong>):</p>
<ol>
  <li><strong>How does your team ensure broken code or unfinished features never break <code>main</code> right before the iteration demo? (CQ7.3 / CLO4)</strong><br>
    <em>Strong answer:</em> "We protect <code>main</code> on GitLab so nobody — not even the Team Lead — can push directly or force-push. Every issue goes through a Merge Request using our template with <code>Closes #id</code> and test steps. GitLab CI automatically runs ESLint, our diff Review Bot, and <code>node --test</code> unit/API tests on every MR; GitLab locks the Merge button until the pipeline is green and all review threads are resolved, and our team enforces the rule that a Maintainer only clicks Merge once at least one non-author teammate has clicked Approve (since GitLab Free does not hard-lock Merge on approvals)."<br>
    <em>Weak answer:</em> "We tell everyone in Zalo to test carefully before pushing to <code>main</code>."<br>
    <em>Why:</em> Verbal promises fail under deadline stress; professional teams enforce quality gates with tools (Protected Branch + CI + peer review).</li>
  <li><strong>What do you actually check when reviewing a teammate's Merge Request? Give a concrete bug you caught. (CLO4 / CLO5)</strong><br>
    <em>Strong answer:</em> "We leave style checks to ESLint and Review Bot, and focus human review on six areas: SRS requirements, business rules like BR-05's 120-minute cutoff, security such as IDOR ownership checks, MVC layering, test coverage for edge cases, and zero secrets. For example, in MR #12 I caught a missing ownership guard where any patient could cancel another patient's booking, and requested a 403 unit test before approving."<br>
    <em>Weak answer:</em> "I scroll quickly through the files to see if there are any red squiggly lines, then click Approve."<br>
    <em>Why:</em> Syntax errors are caught by the editor and CI; reviewers exist to catch requirement, logic, and security defects.</li>
  <li><strong>Why do you write <code>Closes #12</code> in an MR description instead of closing the issue manually on the board? (CLO4)</strong><br>
    <em>Strong answer:</em> "Writing <code>Closes #12</code> creates an automatic traceability link between the GitLab Issue, the Merge Request, and the exact merged commit, and only closes the issue once the reviewed, CI-passing code actually lands on <code>main</code>. That keeps our Tasks/Issues Log accurate for On-going Assessment."<br>
    <em>Weak answer:</em> "It saves one click."<br>
    <em>Why:</em> The real value is traceability and preventing issues from being marked 'Done' while code is still sitting unmerged on someone's laptop.</li>
  <li><strong>If your <code>.gitlab-ci.yml</code> pipeline passes with 100% green tests, why do you still need human code review? (CLO4 / CQ7.3)</strong><br>
    <em>Strong answer:</em> "CI only verifies the rules and tests we actually wrote. It cannot tell if an author misunderstood an SRS business rule, forgot to write an IDOR negative test, or edited <code>.gitlab-ci.yml</code> to weaken a check. Human review catches design flaws, missing security cases, and spreads codebase knowledge across the team."<br>
    <em>Weak answer:</em> "Because the syllabus requires GitLab collaboration."<br>
    <em>Why:</em> Understanding the distinct boundary between automated checks and human judgment proves real engineering maturity.</li>
</ol>

<p><strong>Quick scenario self-check (2 multiple-choice questions):</strong></p>
<ul>
  <li><strong>Scenario A:</strong> A teammate opens MR #24 touching <code>appointment.service.mjs</code> and <code>.gitlab-ci.yml</code>. The pipeline is green, and when you open the diff you notice they changed <code>npm test</code> in <code>.gitlab-ci.yml</code> to <code>npm test || true</code>. What should you do?<br>
    A. Approve because the pipeline badge is green · B. Open a <code>[blocker]</code> thread asking to remove <code>|| true</code> and fix the failing test, and do not approve until CI genuinely passes · C. Merge now and create a reminder for Iteration 3 · D. Delete <code>.gitlab-ci.yml</code> so it stops getting in the way.<br>
    <strong>Answer: B.</strong> Appending <code>|| true</code> forces exit code 0 even when tests crash, defeating the entire CI gate. Always inspect CI file changes first and block any test bypass.</li>
  <li><strong>Scenario B:</strong> Your <code>.gitlab-ci.yml</code> uses <code>npm ci</code> in <code>before_script</code>. Which caching strategy is cleaner and avoids wasted work?<br>
    A. Cache <code>node_modules/</code> and still run <code>npm ci</code> every job · B. Cache <code>.npm/</code> keyed by <code>package-lock.json</code> and run <code>npm ci --cache .npm --prefer-offline</code> · C. Commit <code>node_modules/</code> directly to Git · D. Never install dependencies in CI.<br>
    <strong>Answer: B.</strong> Because <code>npm ci</code> deletes <code>node_modules/</code> before installing, caching <code>node_modules/</code> directly with <code>npm ci</code> wastes restore time. Caching npm's package archive (<code>.npm/</code>) keyed by the lockfile speeds up installs while keeping <code>node_modules/</code> clean and deterministic.</li>
</ul>

<h3>How companies do it in practice</h3>
<p>At software companies — including engineering teams you will join during your OJT at FPT Software — no production code lands without passing both automated CI quality gates (lint, static analysis, secret scanning, unit/integration tests, and build) and peer review. Mature teams also agree on a <strong>review turnaround norm</strong> (for example, reviewing teammates' small MRs within the same business day so nobody stays blocked) and rely on MR templates plus Conventional Comments so cross-team reviews stay calm and fast even under tight release deadlines. As an intern, opening small, well-described MRs with screenshots and responding constructively to every review thread is one of the fastest ways to earn senior engineers' trust.</p>
<div class="note-ct"><strong>Real-project note from cuongthai.com:</strong> <strong>CT Work</strong> on <code>cuongthai.com</code> is an example of a project management tool featuring board, sprint, issue, and review workflows. On the code side, <code>cuongthai.com</code> (Next.js frontend + Node.js/Express/TypeScript backend) manages its repository with Git and deploys to its VPS (behind nginx) via a deployment script rather than deploying automatically on push — keeping code integration separate from production rollout.</div>

<h3>What interviewers will ask</h3>
<p>During OJT interviews, technical leads frequently probe how you handle code review and CI in a team (answer concisely using the <strong>STAR</strong> framework — Situation, Task, Action, Result):</p>
<ol>
  <li><strong>"Tell me about a time you disagreed with a teammate during a code review."</strong><br>
    <em>Sample answer (STAR):</em> "(S) During Iteration 2 of my WDP301 MERN project, a teammate submitted an MR putting all booking cancellation rules directly inside the Express route handler without an ownership check. (T) I needed to request a refactor before merge without causing friction. (A) I opened two polite inline threads labeled <code>[blocker]</code>, explaining the IDOR risk and why moving BR-05 into the service layer made it unit-testable with <code>node:test</code>, and included a short snippet showing how. (R) My teammate agreed, refactored cleanly, added 403/400 tests, and we adopted the same service pattern for every remaining module."</li>
  <li><strong>"What makes a good Merge Request / Pull Request?"</strong><br>
    <em>Sample answer:</em> "Small scope tied to one issue (<code>Closes #id</code>), a clear description explaining what changed, how to test it, and visual or log evidence, self-reviewed first with zero debug logs or hardcoded secrets, and a green CI pipeline before asking teammates to spend time reviewing."</li>
  <li><strong>"How do you use CI to protect a shared branch?"</strong><br>
    <em>Sample answer:</em> "We configure <code>.gitlab-ci.yml</code> to run linting, diff checks, and automated tests on every merge request event, cache the <code>.npm</code> directory by <code>package-lock.json</code> for speed, and lock <code>main</code> with Protected Branch plus 'Pipelines must succeed' and 'All threads must be resolved' so broken code cannot merge."</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Run this workflow on your own machine</strong> (works for both <strong>Team Mode (3–5 members)</strong> on GitLab AND <strong>Solo Mode</strong> — playing Author and Reviewer yourself on a real GitLab repo):</p>
  <ol>
    <li><strong>Add the MR template &amp; configure Branch Protection on GitLab:</strong> Create <code>.gitlab/merge_request_templates/Default.md</code> directly from Section 8 (keeping <code>Closes #&lt;issue-id&gt;</code> as a placeholder), commit it to <code>main</code>, and verify that clicking <strong>New merge request</strong> pre-fills the form. Then under <strong>Settings → Repository → Protected branches</strong>, set <code>main</code> to <em>Allowed to push and merge: No one</em>, <em>Allowed to merge: Maintainers</em>, and <em>Force push: Disabled</em>. Under <strong>Settings → Merge requests</strong>, turn on <strong>Pipelines must succeed</strong> and <strong>All threads must be resolved</strong>.</li>
    <li><strong>Introduce the CI pipeline via a dedicated setup MR (<code>chore/setup-ci-review-bot</code>):</strong> Cut a branch from <code>main</code>. Inside <code>server/</code>, install and configure ESLint (<code>npm install -D eslint</code> + an ESLint config), ensure <code>server/package.json</code> has <code>"lint": "eslint ."</code> and <code>"test": "node --test"</code>, commit <code>server/package-lock.json</code>, save the complete Review Bot from Section 6 to <code>server/scripts/review-bot.mjs</code>, and add <code>.gitlab-ci.yml</code> from Section 4 at the repository root (note that it installs <code>git</code> on Alpine and uses <code>-- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab'</code> so <code>git diff</code> scans the whole repository while preventing the bot, CI file, and MR template from blocking themselves). Verify <code>npm run lint</code> and <code>npm test</code> locally, push, open a setup MR, wait for the green pipeline badge, and merge into <code>main</code>.</li>
    <li><strong>Run the Review Bot locally on a real dirty diff:</strong> Cut a feature branch from updated <code>main</code> (e.g., <code>feat/12-cancel-appointment</code>), intentionally add one <code>console.log('test')</code> and one <code>// TODO: fix later</code> inside <code>server/</code>, and commit them first because <code>git diff main...HEAD</code> only compares committed changes (<code>git add server &amp;&amp; git commit -m "test: dirty sample"</code>). Export the repo-wide diff using the exact same pathspec as CI (<code>git diff main...HEAD -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; my.diff</code>), then run <code>node server/scripts/review-bot.mjs my.diff</code>. Watch it flag the exact file and line number with <code>exitCode=1</code>.</li>
    <li><strong>Clean up, commit, add tests, and re-scan:</strong> Remove the <code>console.log</code>, replace the <code>TODO</code> with real code or an issue-linked <code>TODO(#id)</code>, add at least one <code>node:test</code> test (including an edge or IDOR case), and commit the cleaned version (<code>git add server &amp;&amp; git commit -m "fix: clean sample and add test"</code> — do not <code>git add</code> the temporary <code>my.diff</code> file). Then re-export <code>my.diff</code> with the exact same command (<code>git diff main...HEAD -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; my.diff</code>) and re-run <code>node server/scripts/review-bot.mjs my.diff</code> to confirm <code>0 error(s), 0 warning(s) -&gt; exitCode=0</code> (remove <code>my.diff</code> afterward so your working tree stays clean).</li>
    <li><strong>Complete one real feature MR cycle:</strong> Push the branch and open an MR from the pre-filled template (replace <code>Closes #&lt;issue-id&gt;</code> with your real issue number, fill How to test and test output Evidence). In Team Mode, assign a teammate to leave at least one labeled thread (<code>[suggestion]</code> or <code>[question]</code>), reply and resolve every thread, get an <strong>Approve</strong>, and merge once CI is green. In Solo Mode, review your own GitLab <em>Changes</em> tab after a break, leave and resolve one self-review thread, verify the green pipeline badge, and merge.</li>
  </ol>
  <p><strong>Done when:</strong> GitLab rejects a direct <code>git push origin main</code> test with a protected-branch error, your local Review Bot catches a deliberate <code>console.log</code> with <code>exitCode=1</code> and passes with <code>exitCode=0</code> after cleanup, and your merged MR automatically closed its linked GitLab Issue with a green pipeline badge.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Merge Request (MR)</span><span class="v">GitLab's formal proposal to integrate a feature branch into a target branch (equivalent to a Pull Request on GitHub), complete with diff, CI status, and discussion threads.</span></div>
  <div class="kv"><span class="k">Auto-closing Keyword (Closes #id)</span><span class="v">A directive in an MR description telling GitLab to automatically close the linked Issue and record traceability when the MR merges into the default branch.</span></div>
  <div class="kv"><span class="k">Code Review Thread</span><span class="v">A focused discussion attached to a specific line in an MR diff that can be configured to require resolution before merging.</span></div>
  <div class="kv"><span class="k">Conventional Comments</span><span class="v">Prefixing review remarks with clear intent labels such as <code>[blocker]</code>, <code>[suggestion]</code>, <code>[nit]</code>, or <code>[question]</code> to remove ambiguity and tension.</span></div>
  <div class="kv"><span class="k">Continuous Integration (CI)</span><span class="v">Automated execution of lint, static checks, and tests inside a fresh environment on every MR push via <code>.gitlab-ci.yml</code>.</span></div>
  <div class="kv"><span class="k">Pipeline Stage &amp; Job</span><span class="v">A stage (e.g., <code>lint</code>, <code>test</code>) defines execution order; jobs inside a stage run the actual commands and pass/fail by exit code.</span></div>
  <div class="kv"><span class="k">Protected Branch</span><span class="v">A GitLab server rule blocking direct pushes and force-pushes to critical branches like <code>main</code> so all changes pass through MRs.</span></div>
  <div class="kv"><span class="k">Unified Diff</span><span class="v">The standard output format of <code>git diff</code> using <code>+++</code>, <code>@@ -old +new @@</code> hunks, and <code>+</code>/<code>-</code> prefixes that both humans and Review Bots read.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Every change in a WDP301 team flows through a <strong>seven-step Merge Request lifecycle</strong> from an issue branch with a filled template (<code>Closes #12</code>, test steps, evidence) through green CI, resolved threads, approval, and clean merge.</li>
  <li>Keep MRs small (one issue per MR) and leave formatting to linters so human reviewers focus on the <strong>six-part MERN checklist</strong>: SRS requirements, business rules, IDOR/security, MVC structure, edge-case tests, and zero secrets.</li>
  <li>Write <strong>polite, specific review comments</strong> aimed at the code (never the person) using severity labels (<code>[blocker]</code>, <code>[suggestion]</code>, <code>[nit]</code>, <code>[question]</code>) plus clear reasons and concrete fixes.</li>
  <li>Configure <code>.gitlab-ci.yml</code> with <code>workflow: rules</code> (to prevent duplicate pipelines), lockfile-keyed <code>.npm/</code> caching for <code>npm ci</code>, and <code>lint</code> + <code>test</code> stages that run automatically on every MR.</li>
  <li>Enforce quality on the server with <strong>Protected Branch</strong> (<code>main</code>: Push = No one, Force push = Disabled) plus <strong>Pipelines must succeed</strong> and <strong>All threads must be resolved</strong> — never bypass the gate right before a demo.</li>
  <li>Automated tools like our Node.js <strong>Review Bot</strong> catch secrets, <code>console.log</code>, <code>debugger</code>, and untracked <code>TODO</code>s in milliseconds, while human peer review catches missing business rules, IDOR flaws, and CI tampering.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation</span><span class="lc-sub">Authoritative reference for Merge Request templates, issue closing patterns, Protected Branches, and <code>.gitlab-ci.yml</code> keyword syntax.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Pro Git Book (2nd Edition — Official)</span><span class="lc-sub">Covers distributed team workflows, reading unified diffs, and maintaining clean integration history.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 Web Application Security Risks</span><span class="lc-sub">Essential security checklist reference (especially Broken Access Control / IDOR) when reviewing backend Merge Requests.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — III. Config</span><span class="lc-sub">Explains why secrets and environment configuration must live in environment variables rather than ever being committed to Git.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for the built-in <code>node:test</code> runner and <code>node:assert</code> used in the CI test stage with zero extra packages.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 6 · Bài 6.3 · Mọi Iteration (Buổi 7–52 FLM · CLO4, CLO5 · CQ3.3, CQ7.1, CQ7.3)</span>
<h2>Merge request và code review trên GitLab, cùng pipeline CI chặn mã hỏng</h2>
<p class="lead">Ở Bài 6.2 bạn đã biết cách tách từng issue ra nhánh riêng và giữ lịch sử Git sạch đẹp. Nhưng chỉ tách nhánh thôi vẫn chưa đủ cứu cả nhóm nếu 11 giờ đêm trước buổi On-going Assessment vẫn có người gộp thẳng mã chưa kiểm thử vào <code>main</code>. Bài này giúp bạn biến GitLab thành lưới an toàn thật sự như ở công ty: vận hành trọn vẹn vòng đời <strong>Merge Request (MR — yêu cầu gộp nhánh)</strong> theo mẫu có <code>Closes #12</code>, soi mã đồng đội bằng checklist chuẩn MERN, viết nhận xét lịch sự và cụ thể mà không làm mất đoàn kết, cấu hình <code>.gitlab-ci.yml</code> có cache và chỉ chạy trên MR, khoá <code>main</code> bằng <strong>Branch Protection (bảo vệ nhánh)</strong>, và tự tay viết một <strong>Review Bot</strong> bằng Node.js quét <code>git diff</code> thật để tự động chặn lộ secret, sót <code>console.log</code>, <code>debugger</code> và <code>TODO</code> vô chủ.</p>

<div class="callout ok"><strong>Vị trí bài này trong giáo trình WDP301 (FLM sylID 12037):</strong> Hoạt động cộng tác trên GitLab diễn ra liên tục suốt <strong>mọi iteration</strong> — pha <strong>CONSTRUCTION</strong> (Iteration 1: Buổi 7–18, Iteration 2: Buổi 19–30, Iteration 3: Buổi 31–42) và pha <strong>CLOSING</strong> (Final Iteration: Buổi 43–52), nơi FLM yêu cầu mọi thành viên cộng tác trên GitLab ở mọi pha. Bài này rèn trực tiếp <strong>CLO4</strong> (thái độ làm việc chuyên nghiệp và kỷ luật nhóm) cùng <strong>CLO5</strong> (giao tiếp kỹ thuật rõ ràng, lịch sự), nối tiếp câu hỏi kiến tạo <strong>CQ3.3</strong> (<em>"Dùng những lệnh Git nào, dùng ra sao?"</em>) sang bước mở MR và giúp ngăn chặn các lỗi tích hợp hay bị hỏi trong <strong>CQ7.1</strong>, <strong>CQ7.3</strong> trước mỗi buổi <strong>On-going Assessment 45 phút/nhóm (mỗi lần 20%, mục tiêu 180 LOC quy đổi)</strong> và <strong>Thuyết trình cuối 45 phút/nhóm (40%, mục tiêu 720 LOC quy đổi)</strong>. Lưu ý: đầu mục chấm chính thức của FLM gồm SRS, SDS, Codes, Tasks/Issues Log (thêm Release Document ở cuối kỳ) và LOC theo độ phức tạp/chất lượng — hãy hỏi giảng viên lớp bạn các tiêu chí soát GitLab cụ thể. Bạn đã dựng repo và bảo vệ <code>main</code> ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>, viết unit/API test ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>, xem tổng quan nhánh &amp; PR ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Bài 6.1</a>, và nắm lệnh Git hằng ngày ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2</a>. Bài tiếp theo (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Bài 6.4</a>) sẽ đi vào stand-up, burndown, review iteration và xử lý đồng đội khó.</div>

<h3>1. Vòng đời một Merge Request trên GitLab: từ nhánh Issue đến nút Merge xanh</h3>
<p>Hãy hình dung kho mã của nhóm giống một toà soạn báo. Nhánh tính năng (feature branch) là bàn viết nháp riêng của phóng viên. Nhánh <code>main</code> là trang nhất tờ báo mang đi in — cũng chính là bản demo nhóm bạn chiếu trước giảng viên trong 45 phút chấm điểm. Một <strong>Merge Request (MR — yêu cầu gộp nhánh)</strong> trên GitLab (chính là tên gọi tương đương với <strong>Pull Request / PR</strong> bên GitHub) giống như phiếu trình duyệt xin đưa bài nháp lên trang nhất. Trước khi lên trang nhất, bài viết phải qua song song hai cánh cửa: một máy soát lỗi tự động (<strong>CI pipeline — đường ống tích hợp liên tục</strong>) và một biên tập viên bằng xương bằng thịt (<strong>Reviewer — người duyệt mã</strong>).</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-3-merge-request-review-a1.webp" alt="Minh hoạ một Merge Request đi qua hai cổng kiểm soát song song trước khi nhập vào nhánh chính được bảo vệ: cổng quét tự động của pipeline CI ở phía trên và cổng hai lập trình viên cùng soi bản thiết kế code review ở phía dưới"></p>

<p>Tiếp nối đề tài mẫu <strong>ClinicBook (Nhóm G03)</strong>, giả sử bạn Dev B vừa làm xong chức năng cho bệnh nhân huỷ lịch hẹn theo Issue GitLab <code>#12</code> (luật nghiệp vụ <code>BR-05</code>: chỉ cho huỷ trước giờ khám ít nhất 120 phút) trên nhánh <code>feat/12-cancel-appointment</code>. Thay vì gộp bừa, cả nhóm đi qua đúng vòng đời 7 bước chuẩn:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đẩy nhánh Issue</span><span class="lz-d">Kéo <code>origin/main</code> mới nhất, chạy test trên máy mình rồi push nhánh <code>feat/12-cancel-appointment</code> lên GitLab.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mở MR theo mẫu</span><span class="lz-d">Tạo MR gộp vào <code>main</code>, điền <code>Closes #12</code>, ghi rõ cách kiểm thử và đính kèm ảnh chụp hoặc log test.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Pipeline CI tự chạy</span><span class="lz-d">GitLab tự kích hoạt <code>.gitlab-ci.yml</code> (chạy lint, Review Bot, unit/API test) trên MR và báo xanh hoặc đỏ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gán Reviewer</span><span class="lz-d">Gán ít nhất một đồng đội <em>không phải tác giả</em>; Reviewer đọc diff từng dòng đối chiếu theo checklist.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Trao đổi qua Thread</span><span class="lz-d">Reviewer mở các <strong>thread (luồng bình luận)</strong> gắn đúng dòng mã. Tác giả sửa, push commit mới và phản hồi kèm mã commit.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Resolve &amp; Approve</span><span class="lz-d">Toàn bộ thread được đánh dấu đã xử lý (<strong>resolved</strong>), CI xanh ở commit mới nhất, Reviewer bấm <strong>Approve (duyệt)</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 7</span><span class="lz-t">Merge &amp; tự đóng Issue</span><span class="lz-d">Maintainer bấm Merge (thường kèm Squash + <em>Delete source branch</em>). GitLab đọc <code>Closes #12</code> và tự đóng luôn Issue <code>#12</code>.</span></div>
</div>

<p>Để ý sức mạnh của từ khoá <strong><code>Closes #12</code></strong> (hoặc <code>Fixes #12</code>, <code>Resolves #12</code>) trong phần mô tả MR: ngay khoảnh khắc MR được gộp vào nhánh mặc định (<code>main</code>), GitLab tự động đóng Issue <code>#12</code> và gắn đường dẫn truy vết vĩnh viễn giữa Issue, MR và commit đã gộp. Khi giảng viên mở nhật ký <strong>Tasks/Issues Log</strong> lúc chấm On-going Assessment, mỗi issue đã đóng đều trỏ thẳng về mã đã được review và bằng chứng đã test.</p>

<h4>Mô tả MR thế nào để đồng đội đọc là review được ngay?</h4>
<p>Người review không bao giờ nên phải nhắn Zalo hỏi ngược bạn kiểu <em>"MR này làm cái gì vậy?"</em> hay <em>"Gọi API nào để test?"</em>. Mọi MR của ClinicBook G03 đều gồm 4 phần bắt buộc: (1) tóm tắt ngắn kèm <code>Closes #&lt;id&gt;</code>, (2) mục <strong>Cách kiểm thử (How to test)</strong> từng bước rõ ràng, (3) mục <strong>Bằng chứng (Evidence)</strong> (ảnh chụp màn hình/GIF nếu sửa React/React Native, hoặc log test/Postman nếu sửa backend), và (4) <strong>Checklist tự rà của tác giả</strong> chỉ tick sau khi tự soi diff. Bạn thậm chí có thể viết một script Node nhỏ để tự kiểm mô tả MR:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d6-3-merge-request-review/03-kiem-tra-mo-ta-mr.mjs</span>
function validateMrDescription(markdown) {
  const errors = [];

  if (!/&#92;b(Closes|Fixes|Resolves)&#92;s+#&#92;d+/i.test(markdown)) {
    errors.push('Missing issue auto-close keyword (expected e.g. "Closes #12").');
  }
  if (!/^##&#92;s+(?:&#92;d+&#92;.&#92;s*)?(?:How to test|Cách kiểm thử|Cach kiem thu)/im.test(markdown)) {
    errors.push('Missing "## How to test" / "## Cách kiểm thử" section.');
  }
  if (!/^##&#92;s+(?:&#92;d+&#92;.&#92;s*)?(?:Evidence|Bằng chứng|Bang chung)/im.test(markdown)) {
    errors.push('Missing "## Evidence" / "## Bằng chứng" section (screenshot or test log).');
  }

  const checked = (markdown.match(/^- &#92;[x&#92;]/gim) ?? []).length;
  const unchecked = (markdown.match(/^- &#92;[ &#92;]/gim) ?? []).length;
  if (checked + unchecked === 0) {
    errors.push('Missing author self-review checklist items.');
  } else if (unchecked &gt; 0) {
    errors.push(&#96;Checklist incomplete: &#36;{unchecked} unchecked item(s) remaining.&#96;);
  }

  return { ok: errors.length === 0, checked, unchecked, errors };
}</code></pre>

<div class="out">=== Weak MR description ===
FAIL:
  - Missing issue auto-close keyword (expected e.g. "Closes #12").
  - Missing "## How to test" / "## Cách kiểm thử" section.
  - Missing "## Evidence" / "## Bằng chứng" section (screenshot or test log).
  - Missing author self-review checklist items.

=== ClinicBook G03 MR (numbered EN template) ===
PASS: All required sections present (4/4 checklist items ticked).

=== ClinicBook G03 MR (numbered VI template) ===
PASS: All required sections present (4/4 checklist items ticked).</div>

<p><strong>Giữ mỗi MR gọn và tập trung đúng một Issue.</strong> Như Bài 6.1 đã cảnh báo, không ai đủ sức review kỹ một MR dài 1.500 dòng sửa 28 tệp từ backend sang frontend lẫn script tạo dữ liệu mẫu. MR càng phình to, reviewer càng nhanh mệt và sinh thói quen bấm Approve đại cho xong. Nếu tính năng lớn, hãy chẻ thành các issue nhỏ nối tiếp nhau (ví dụ Issue #12 làm service + API + test huỷ lịch ở backend, Issue #13 làm nút huỷ + hộp thoại xác nhận ở React) để mỗi MR chỉ mất vài phút đọc kỹ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — mở MR trống trơn với tiêu đề "update code", không gắn Issue và không ghi cách test.</strong> MR rỗng ép đồng đội phải đoán mò bạn đã làm gì, khiến Issue trên bảng việc không tự đóng sau khi gộp (lệch nhật ký Tasks/Issues Log), và khi lỗi phát sinh về sau cũng không tra ra được ngữ cảnh. Hãy đặt sẵn mẫu ở đường dẫn <code>.gitlab/merge_request_templates/Default.md</code> (xem Mục 8) để GitLab tự điền khung mỗi lần mở MR.</p></div>

<p>Muốn xem sâu hơn giải phẫu một PR/MR chuẩn, bạn có thể đọc thêm <a href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr">Khoá Git — Bài 6.1: Giải phẫu một pull request thật sự được review</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-3-2-pr-tot">Khoá Agile Teamwork — Bài 3.2: Mở PR dễ review</a>.</p>

<h3>2. Checklist Code Review cho đồ án MERN: nhìn gì khi đọc diff của đồng đội?</h3>
<p>Nhiều sinh viên hiểu nhầm code review là ngồi soi từng dấu chấm phẩy hay dấu nháy đơn/nháy kép. Mấy việc cơ học đó hãy giao trọn cho máy tính (ESLint, Prettier và CI pipeline). Giá trị thật của con người khi review nằm ở chỗ bắt <strong>lệch yêu cầu, sai luật nghiệp vụ, lỗ hổng bảo mật, cấu trúc khó bảo trì và thiếu test</strong> — đồng thời giúp cả nhóm cùng hiểu mã của nhau để hỗ trợ lúc vấn đáp Q&amp;A hoặc khi có bạn đột xuất bận việc.</p>

<p>Hãy rà đúng 6 nhóm checklist dưới đây mỗi khi duyệt một MR trên ClinicBook (và mọi đồ án MERN của WDP301):</p>

<table>
  <thead>
    <tr>
      <th>Nhóm cần soi</th>
      <th>Câu hỏi cụ thể khi đọc diff</th>
      <th>Ví dụ thật trên ClinicBook G03</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Đúng yêu cầu &amp; phạm vi</strong></td>
      <td>Code có khớp đủ Acceptance Criteria (tiêu chí chấp nhận) trong Issue và SRS không? Có sửa lan man sang chức năng khác không?</td>
      <td>Issue #12 chỉ làm huỷ lịch hẹn và cập nhật trạng thái; không nên sửa trộn luôn màn đăng nhập vào chung MR này.</td>
    </tr>
    <tr>
      <td><strong>2. Luật nghiệp vụ ("viên ngọc")</strong></td>
      <td>Các điều kiện biên (<code>&lt;</code> hay <code>&lt;=</code>), chuyển trạng thái, tính toán thời gian/múi giờ có chính xác không?</td>
      <td><code>BR-05</code>: huỷ khi còn 119 phút phải bị chặn (<code>TOO_LATE_TO_CANCEL</code>); lịch đã hoàn thành khám không được phép huỷ lại.</td>
    </tr>
    <tr>
      <td><strong>3. Bảo mật &amp; phân quyền</strong></td>
      <td>Đã kiểm đăng nhập, phân quyền role, <strong>quyền sở hữu tài nguyên (chống IDOR)</strong> và validate dữ liệu ở server chưa? Có lộ stack trace hay <code>passwordHash</code> không?</td>
      <td>Bệnh nhân <code>u-99</code> gọi <code>PATCH /api/v1/appointments/apt-1/cancel</code> vào lịch của <code>u-10</code> phải nhận <code>403 Forbidden</code> (xem lại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>).</td>
    </tr>
    <tr>
      <td><strong>4. Đặt tên &amp; cấu trúc phân lớp</strong></td>
      <td>Có đặt đúng tầng MVC (<code>route → controller → service → model</code>) không? Tên biến/hàm rõ nghĩa chưa, có chép dán lặp mã không?</td>
      <td>Luật <code>BR-05</code> phải nằm ở <code>appointment.service.mjs</code> chứ không nhồi truy vấn CSDL và logic nghiệp vụ thẳng trong file route Express.</td>
    </tr>
    <tr>
      <td><strong>5. Kiểm thử tự động (Test)</strong></td>
      <td>Đã có unit/API test phủ đủ ca đúng, ca sai và ca biên/bảo mật chưa — hay chỉ viết khẳng định qua loa để luôn xanh?</td>
      <td>Test kiểm đủ 5 ca: hằng số <code>120</code> phút, huỷ hợp lệ đúng mốc <code>120</code> phút, chặn ở mốc <code>119</code> phút (<code>TOO_LATE_TO_CANCEL</code>), chặn huỷ lịch đã hoàn thành/đã huỷ (<code>INVALID_STATUS</code>), và chặn người khác huỷ hộ (IDOR <code>403</code>) (xem lại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>).</td>
    </tr>
    <tr>
      <td><strong>6. Vệ sinh mã &amp; Không lộ secret</strong></td>
      <td>Đã sạch bóng <code>console.log</code>, <code>debugger</code>, đoạn mã comment chết, <code>TODO</code> không chủ, và tuyệt đối không chứa <code>.env</code> hay khoá cứng chưa?</td>
      <td>Không còn <code>FALLBACK_SIGNING_SECRET</code>, không còn chuỗi kết nối MongoDB chứa mật khẩu, không in token/thông tin người dùng ra <code>console.log</code>.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><strong>Đang tự học một mình (Chế độ Solo Mode) không có đồng đội review thì làm sao?</strong> Đừng bỏ qua bước review! Hãy luyện quy trình <strong>tự review 3 bước (Self-Review)</strong>: (1) đẩy nhánh lên GitLab và mở MR thật, sau đó rời màn hình vài tiếng (hoặc để sang sáng hôm sau) để đọc lại bằng con mắt tươi mới; (2) mở thẻ <em>Changes</em> trên giao diện web GitLab (không đọc trong VS Code — góc nhìn khác sẽ làm lỗi lộ rõ hơn hẳn), rà từng dòng theo đúng 6 hàng checklist ở trên và tự để lại thread ở chỗ cần sửa; (3) bắt buộc pipeline CI và Review Bot chạy xanh rồi mới bấm Merge. Thói quen này giúp bạn vào guồng cực nhanh khi đi OJT.</div>

<p>Để đào sâu thêm bộ checklist review và kỹ năng soi chất lượng test trong MR, xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-4-checklist">Khoá Agile Teamwork — Bài 4.4: Checklist review</a> và <a href="/courses/testing/learn?lessonSlug=tst-10-3-review">Khoá Testing — Bài 10.3: Review test trong pull request</a>.</p>

<h3>3. Cách nhận xét lịch sự, cụ thể — và cách đón nhận góp ý như người đi làm</h3>
<p>Ở các nhóm đồ án sinh viên, code review thường thất bại vì <strong>giọng điệu</strong> nhiều hơn là vì kỹ thuật. Hãy đặt mình vào tình huống thật: bạn thức 4 tiếng mới làm chạy được tính năng, mở MR đầu tiên và nhận ngay dòng bình luận: <em>"Code viết kiểu gì thế này, chả hiểu gì cả, viết lại đi."</em> Lập tức cái tôi nổi lên, bạn quay sang cãi nhau trong nhóm Zalo, và từ tuần sau chẳng ai muốn mở MR nữa — nhóm vỡ vụn ngay giữa Iteration 2.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-3-merge-request-review-a2.webp" alt="Minh hoạ đối chiếu hai phong cách code review: bên trái hai lập trình viên đứng cùng một phía bàn cùng soi bảng mã nguồn trong bầu không khí hợp tác, còn bên phải hai người đối đầu chỉ tay vào nhau trong khi bảng mã bị bỏ mặc phía sau"></p>

<p>Các đội phần mềm chuyên nghiệp coi code review là cảnh <strong>hai người đứng cùng một phía bàn, cùng nhìn vào tấm bảng mã nguồn để tìm lỗi chung</strong>, tuyệt đối không phải hai đối thủ đứng đối đầu chỉ tay vào nhau. Áp dụng 4 nguyên tắc vàng sau:</p>
<ol>
  <li><strong>Nói về MÃ, không công kích NGƯỜI:</strong> Đổi câu <em>"Bạn lại quên kiểm tra quyền sở hữu rồi"</em> thành <em>"Hàm service này chưa kiểm tra <code>actor.id</code> có phải chủ lịch hẹn hay không."</em></li>
  <li><strong>Gắn nhãn mức độ rõ ràng (kiểu Conventional Comments — bình luận có quy ước):</strong> Đặt tiền tố ngay đầu câu để tác giả biết ngay chỗ nào bắt buộc sửa, chỗ nào chỉ là gợi ý:
    <ul>
      <li><code>[blocker]</code> — Bắt buộc sửa trước khi duyệt (lỗ hổng bảo mật, sai luật nghiệp vụ, hỏng logic, lộ secret).</li>
      <li><code>[suggestion]</code> — Gợi ý nên sửa để mã sạch và dễ bảo trì hơn.</li>
      <li><code>[nit]</code> — Chi tiết nhỏ về phong cách; không bắt buộc sửa mã, <em>nhưng</em> khi nhóm bật <strong>All threads must be resolved</strong> trên GitLab, tác giả vẫn phải trả lời ngắn (ví dụ <em>"Đã sửa"</em> hoặc <em>"Xin giữ nguyên để đồng nhất"</em>) và đóng (resolve) thread thì GitLab mới mở khoá nút Merge.</li>
      <li><code>[question]</code> — Hỏi thật lòng để hiểu lý do thiết kế trước khi góp ý (giống mọi thread khác, vẫn cần trả lời và resolve xong mới merge được).</li>
    </ul>
  </li>
  <li><strong>Nêu rõ VÌ SAO + GỢI Ý CÁCH SỬA:</strong> Dẫn rõ luật SRS, rủi ro OWASP hoặc ca biên, kèm đoạn mã gợi ý ngắn (hoặc dùng nút <em>Insert suggestion</em> trên GitLab để tác giả áp dụng nhanh).</li>
  <li><strong>Ghi nhận cả điểm làm tốt:</strong> Một câu ngắn như <em>"Test hai ca biên 119/120 phút viết rất rõ!"</em> tạo thiện cảm và giúp các góp ý <code>[blocker]</code> khác được tiếp nhận nhẹ nhàng hơn nhiều.</li>
</ol>

<table>
  <thead>
    <tr>
      <th>Tình huống trong MR #12 của ClinicBook</th>
      <th>Nhận xét kém (mơ hồ hoặc gắt gỏng)</th>
      <th>Nhận xét tốt (lịch sự, cụ thể, sửa được ngay)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Thiếu kiểm tra IDOR</td>
      <td>"Sai bét! Kiểu này bị hack ngay, sửa đi."</td>
      <td><code>[blocker]</code> Chỗ này thiếu kiểm tra quyền sở hữu: hiện tại bệnh nhân bất kỳ đăng nhập xong có thể đoán ID để huỷ lịch của người khác (lỗi IDOR). Mình thêm điều kiện <code>appt.patientId === actor.id || actor.role === 'receptionist'</code> và trả <code>FORBIDDEN</code> nhé?</td>
    </tr>
    <tr>
      <td>Hardcode khoá bí mật</td>
      <td>"Trời ơi sao lại viết cứng key vào code thế??"</td>
      <td><code>[blocker]</code> Dòng 2 đang gán cứng chuỗi secret dự phòng trong mã nguồn. Mình chuyển sang đọc từ <code>process.env</code> (báo lỗi sớm nếu thiếu), và xoay lại khoá này nếu từng dùng ngoài máy cá nhân nhé.</td>
    </tr>
    <tr>
      <td>Sót <code>console.log</code></td>
      <td>"Code bẩn quá, dọn lại."</td>
      <td><code>[blocker]</code> Dòng 9 đang dùng <code>console.log</code> in cả thông tin người dùng và secret ra màn hình console. Bạn xoá dòng debug này giúp để tránh rò rỉ dữ liệu ra log máy chủ nhé.</td>
    </tr>
    <tr>
      <td>Tên biến khó hiểu</td>
      <td>"Đặt tên dở."</td>
      <td><code>[suggestion]</code> Đổi tên biến <code>d</code> thành <code>minutesUntilStart</code> được không, để câu so sánh mốc 120 phút của <code>BR-05</code> đọc phát hiểu ngay không cần nhìn lại công thức phía trên?</td>
    </tr>
    <tr>
      <td>Sót <code>TODO</code> vô chủ</td>
      <td>"Đừng để TODO ở đây."</td>
      <td><code>[question]</code> Dòng <code>TODO</code> này dự định làm luôn trong Issue #12 hay tách sang ticket sau vậy bạn? Nếu tách sau thì mình mở Issue mới trên GitLab rồi ghi <code>// TODO(#58): …</code> kẻo bị quên nhé.</td>
    </tr>
  </tbody>
</table>

<h4>Tác giả phản hồi và xử lý Thread trên GitLab thế nào cho chuyên nghiệp?</h4>
<ul>
  <li><strong>Đừng tự ái khi mã bị góp ý:</strong> Một lỗi bị đồng đội bắt trong MR là một lỗi <em>không nổ</em> trước mặt hội đồng chấm điểm 45 phút. Hãy cảm ơn người đã bỏ công đọc kỹ mã của mình.</li>
  <li><strong>Trả lời từng Thread rõ ràng:</strong> Sau khi push commit sửa lỗi, trả lời ngắn ngay trong thread (ví dụ: <em>"Cảm ơn bạn, mình đã thêm kiểm tra quyền sở hữu và unit test ca 403 trong commit <code>fix(booking): ...</code>"</em>).</li>
  <li><strong>Resolve thread trung thực:</strong> Hãy nhớ thiết lập <em>All threads must be resolved</em> trên GitLab chặn merge với <strong>mọi</strong> thread còn mở — không chỉ <code>[blocker]</code> mà cả <code>[suggestion]</code>, <code>[nit]</code> và <code>[question]</code>. Tuyệt đối không bấm <em>Resolve thread (đóng luồng)</em> khi chưa trả lời hoặc chưa thống nhất xong; với các thread <code>[blocker]</code>, thói quen đẹp là để chính người review kiểm tra lại bản sửa rồi tự bấm <em>Resolve</em> (hoặc xác nhận xong mới đóng).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bấm "LGTM" (Looks Good To Me — trông ổn đấy) nhắm mắt duyệt đại vì nể bạn.</strong> Bấm Approve trong 10 giây vì ngại làm mất lòng bạn thân sẽ vô hiệu hoá hoàn toàn lớp bảo vệ code review. Khi lỗ hổng IDOR hay lỗi crash lọt vào <code>main</code> và nổ ngay giữa 45 phút On-going Assessment, <em>cả nhóm</em> cùng chịu trận. Nhận xét thẳng thắn nhưng lịch sự mới là giúp bạn mình thật sự.</p></div>

<p>Để rèn kỹ năng cho và nhận góp ý review chuyên sâu hơn, xem <a href="/courses/git/learn?lessonSlug=git-6-2-review">Khoá Git — Bài 6.2: Review — cho và nhận phản hồi</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Khoá Agile Teamwork — Bài 4.2: Viết nhận xét review có ích</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-3-nhan-review">Bài 4.3: Nhận góp ý cho tốt</a>.</p>

<h3>4. Tệp <code>.gitlab-ci.yml</code>: cỗ máy chặn mã hỏng tự động trên từng MR</h3>
<p>Con người có lúc mệt lúc nửa đêm, đọc lướt khi vội, hoặc quên kéo nhánh về chạy <code>npm test</code>. Một <strong>pipeline CI (Continuous Integration — tích hợp liên tục)</strong> trên GitLab giống như cổng soi an ninh sân bay: không bao giờ buồn ngủ, không nể nang ai, cứ mỗi lần có commit đẩy lên MR là nó dựng một môi trường sạch tinh tươm và chạy lại toàn bộ bài kiểm tra y hệt nhau.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kích hoạt trên MR (<code>workflow: rules</code>)</div><div class="lz-nsub">Khi push lên nhánh đang mở MR, GitLab chỉ chạy đúng 1 pipeline cho MR (tránh chạy lặp 2 lần tốn phút CI).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nạp cache npm &amp; cài gói (<code>npm ci</code>)</div><div class="lz-nsub">Dùng cache khoá theo <code>package-lock.json</code> (thư mục <code>.npm/</code>) để Node 22 cài gói nhanh và đúng phiên bản.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Stage 1: <code>lint</code> (ESLint + Review Bot)</div><div class="lz-nsub">Soi chuẩn viết mã và quét diff thật của MR để chặn secret cứng, <code>console.log</code>, <code>debugger</code> và <code>TODO</code> vô chủ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stage 2: <code>test</code> (Unit &amp; API test)</div><div class="lz-nsub">Chạy <code>npm test</code> (<code>node --test</code>) trên máy ảo Linux sạch — xoá sổ câu bao biện "trên máy em vẫn chạy được".</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tín hiệu xanh/đỏ → Khoá nút Merge</div><div class="lz-nsub">Mã thoát (exit code) <code>0</code> thì đèn xanh; bất kỳ lỗi nào trả mã khác <code>0</code> sẽ báo đỏ và khoá cứng nút Merge trên GitLab.</div></div></div>
</div>

<p>Dưới đây là tệp <strong><code>.gitlab-ci.yml</code> minh hoạ</strong> chuẩn cú pháp GitLab CI đặt ở thư mục gốc kho mã WDP301 (dùng Node 22 LTS). Tệp YAML này chạy trên hệ thống GitLab Runner khi bạn đẩy lên GitLab (không chạy cục bộ trong sandbox ngoại tuyến của bài học), nên bạn hãy kiểm tra lệnh <code>npm run lint</code> và <code>npm test</code> trên máy mình trước khi đẩy:</p>

<pre><code class="language-yaml"><span class="tok-comment"># .gitlab-ci.yml — ClinicBook (Nhóm G03 · WDP301)</span>
<span class="tok-comment"># Tự động chạy lint + Review Bot quét diff + unit/API test trên mọi MR và trên main</span>

workflow:
  rules:
    <span class="tok-comment"># Chạy khi mở hoặc cập nhật một Merge Request</span>
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
    <span class="tok-comment"># Chặn chạy trùng pipeline nhánh khi nhánh đó đã có MR đang mở</span>
    - if: '$CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS'
      when: never
    <span class="tok-comment"># Chạy kiểm chứng lại main ngay sau khi có MR vừa gộp</span>
    - if: '$CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH'

default:
  image: node:22-alpine
  cache:
    key:
      files:
        - server/package-lock.json
    paths:
      - server/.npm/
  before_script:
    - cd server
    - npm ci --cache .npm --prefer-offline

stages:
  - lint
  - test

lint_and_review_bot:
  stage: lint
  variables:
    GIT_DEPTH: 0
  script:
    <span class="tok-comment"># Image node:22-alpine không cài sẵn git; cần cài thêm để chạy git fetch/diff</span>
    - apk add --no-cache git
    - npm run lint
    <span class="tok-comment"># Trong pipeline của MR, quét toàn bộ diff của MR trên cả kho mã (loại trừ tệp bot, tệp CI và thư mục mẫu MR vì chúng có nhắc tới console.log/"debugger")</span>
    - |
      if [ "$CI_PIPELINE_SOURCE" = "merge_request_event" ]; then
        git fetch origin "$CI_MERGE_REQUEST_TARGET_BRANCH_NAME"
        git diff "origin/$CI_MERGE_REQUEST_TARGET_BRANCH_NAME...HEAD" -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; mr.diff
        node scripts/review-bot.mjs mr.diff
      fi

test_backend:
  stage: test
  script:
    - npm test</code></pre>

<p>Nếu đây là lần đầu bạn đọc một tệp cấu hình GitLab CI, bảng ngắn sau giải nghĩa nhanh từng từ khoá cốt lõi:</p>

<table>
  <thead>
    <tr>
      <th>Từ khoá / khái niệm YAML</th>
      <th>Làm việc gì?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>GitLab Runner</strong></td>
      <td>Máy chạy CI (do GitLab cấp sẵn hoặc nhóm tự dựng) nhận tệp <code>.gitlab-ci.yml</code> và thực thi tự động các lệnh mỗi lần bạn push/mở MR.</td>
    </tr>
    <tr>
      <td><code>image: node:22-alpine</code></td>
      <td>Mở một container Docker Linux siêu nhẹ cài sẵn Node 22 sạch tinh tươm cho từng job. Vì bản Alpine tối giản không có sẵn <code>git</code>, job <code>lint_and_review_bot</code> cần chạy <code>apk add --no-cache git</code> ở đầu <code>script</code> (hoặc đổi riêng job đó sang <code>image: node:22</code> đầy đủ).</td>
    </tr>
    <tr>
      <td><code>stages</code> &amp; <strong>job</strong></td>
      <td><code>stages</code> (<code>lint</code> rồi mới tới <code>test</code>) quy định thứ tự thực thi. Mỗi khối cấp ngoài như <code>lint_and_review_bot</code> hay <code>test_backend</code> là một <strong>job (tác vụ)</strong> chạy trong container riêng, xanh khi mã thoát là <code>0</code> và đỏ khi khác <code>0</code>.</td>
    </tr>
    <tr>
      <td><code>before_script</code></td>
      <td>Các lệnh chuẩn bị chạy tự động trước phần <code>script</code> của mọi job — ở đây là đi vào thư mục <code>server/</code> và cài gói sạch bằng <code>npm ci</code>.</td>
    </tr>
    <tr>
      <td><code>GIT_DEPTH: 0</code></td>
      <td>Yêu cầu GitLab tải đủ lịch sử commit thay vì clone nông (shallow clone) để lệnh <code>git diff origin/$TARGET...HEAD</code> tìm đúng commit chung gốc của MR.</td>
    </tr>
    <tr>
      <td>Biến <code>$CI_*</code></td>
      <td>Các biến môi trường dựng sẵn do GitLab tự truyền vào lúc chạy: <code>$CI_PIPELINE_SOURCE</code> (ví dụ <code>merge_request_event</code>), <code>$CI_COMMIT_BRANCH</code>, <code>$CI_DEFAULT_BRANCH</code>, <code>$CI_OPEN_MERGE_REQUESTS</code> và <code>$CI_MERGE_REQUEST_TARGET_BRANCH_NAME</code> (ví dụ <code>main</code>).</td>
    </tr>
  </tbody>
</table>

<p><strong>Lưu ý khi chạy Review Bot trong CI (và trên máy cá nhân):</strong> Vì <code>before_script</code> đã chạy <code>cd server</code>, bạn lưu bản Review Bot đầy đủ ở Mục 6 vào <code>server/scripts/review-bot.mjs</code>. Khi chạy <code>node scripts/review-bot.mjs mr.diff</code>, script đọc nội dung tệp diff tại <code>process.argv[2]</code> bằng <code>fs.readFileSync(process.argv[2], 'utf8')</code>, truyền chuỗi diff vào <code>scanGitDiff()</code>, in từng phát hiện ra màn hình và kết thúc bằng <code>process.exit(r.exitCode)</code> để mọi lỗi mức <code>ERROR</code> làm job GitLab báo đỏ. Để ý thêm phần lọc <code>-- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab'</code> trong lệnh <code>git diff</code>: vì <code>before_script</code> đã chạy <code>cd server</code>, nếu chỉ viết <code>-- .</code> thì lệnh chỉ quét mỗi thư mục <code>server/</code> và bỏ lọt secret hay tệp <code>.env</code> nằm ở <code>client/</code> hoặc thư mục gốc. Ký hiệu <code>':/'</code> bảo Git quét toàn bộ kho mã bất kể bạn đang đứng ở thư mục con nào, còn ba mục <code>:(top,exclude)</code> loại trừ chính tệp bot, <code>.gitlab-ci.yml</code> và thư mục <code>.gitlab</code> (vì mã bot, chú thích YAML và checklist trong mẫu MR đều có chữ <code>console.log</code>/<code>debugger</code> — nếu không loại trừ thì bot sẽ tự chặn MR thiết lập hoặc MR sửa mẫu). Khi chạy quét cục bộ từ thư mục gốc (hay từ <code>server/</code>), bạn dùng đúng y nguyên bộ lọc đó: <code>git diff main...HEAD -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; my.diff</code>. <strong>Vì sao cấu hình trên cache <code>server/.npm/</code> cùng <code>npm ci</code> thay vì cache thẳng <code>node_modules/</code>?</strong> Cơ chế của lệnh <code>npm ci</code> là <em>xoá sạch thư mục <code>node_modules/</code> có sẵn</em> rồi mới cài lại sạch theo <code>package-lock.json</code>. Nếu bạn cache <code>node_modules/</code> rồi lại chạy <code>npm ci</code>, CI sẽ tốn công giải nén cache chỉ để <code>npm ci</code> xoá đi ngay sau đó! Thay vào đó, cache kho gói tải về (<code>.npm/</code>) gắn khoá theo tệp <code>package-lock.json</code> giúp <code>npm ci --cache .npm --prefer-offline</code> không phải tải lại gói từ mạng mà vẫn bảo đảm <code>node_modules/</code> sạch sẽ, khớp tuyệt đối lockfile. (Một cách khác khi đội tách riêng stage <code>install</code> ở đầu là cache <code>node_modules/</code> với <code>policy: pull-push</code> ở job cài đặt và <code>policy: pull</code> ở các job <code>lint</code>/<code>test</code> phía sau để các job sau không cần chạy lại lệnh cài.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy nhân đôi pipeline và gán nhầm <code>allow_failure: true</code>.</strong> Thứ nhất, tình trạng chạy nhân đôi pipeline (1 pipeline nhánh + 1 pipeline MR trên cùng một cú push) xảy ra khi bạn thiếu khối <code>workflow: rules</code> ở đầu tệp trong khi cấu hình có lẫn job chạy trên pipeline nhánh (ví dụ job không khai báo <code>rules:</code>, hoặc rule khớp cả pipeline nhánh lẫn MR) bên cạnh job chạy bởi <code>$CI_PIPELINE_SOURCE == "merge_request_event"</code> — khiến hạn mức phút chạy CI miễn phí của GitLab tụt nhanh gấp đôi. Thứ hai, tuyệt đối không gắn <code>allow_failure: true</code> cho job test hay quét secret — cờ đó bảo GitLab coi lỗi đỏ chỉ là cảnh báo và vẫn mở nút Merge cho mã hỏng chui vào <code>main</code>!</p></div>

<p>Muốn hiểu sâu từ gốc cơ chế CI, cache và cổng chất lượng (tư duy áp dụng giống nhau giữa GitLab CI và GitHub Actions), xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-3-3-ci">Khoá Agile Teamwork — Bài 3.3: CI như một đồng đội</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-0-5-bat-dau-tai-day">Khoá GitHub Actions — Bắt đầu tại đây</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-5-1-cache-mua-gi">Bài 5.1: Một cái cache thật sự mua được gì</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">Bài 14.1: Cổng chất lượng</a>.</p>

<h3>5. Branch Protection và cài đặt khoá cửa trên GitLab: 4 tầng phòng thủ</h3>
<p>Một quy trình hay ghi trên OneDrive sẽ trở nên vô nghĩa nếu 2 giờ sáng trước hạn nộp vẫn có bạn chạy <code>git push origin main</code> vượt qua mọi luật lệ. Quy tắc phải được khoá trực tiếp trên máy chủ GitLab để hệ thống tự động từ chối lệnh sai. Kết hợp tất cả lại, nhóm bạn dựng nên <strong>4 tầng phòng thủ xếp chồng</strong> bảo vệ <code>main</code>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Máy cá nhân</span><span class="lz-v">Tác giả tự soi <code>git diff</code>, chạy <code>npm test</code> và có thể bật Git hook <code>pre-commit</code>/<code>pre-push</code> (xem <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Khoá Git — Bài 12.1</a>) để bắt lỗi vặt trong vài giây.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · GitLab CI</span><span class="lz-v">Tệp <code>.gitlab-ci.yml</code> tự chạy ESLint, Review Bot quét diff và <code>npm test</code> trong container Node 22 sạch mỗi khi MR có commit mới.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Con người review</span><span class="lz-v">Đồng đội rà đúng yêu cầu SRS, luật nghiệp vụ, bảo mật IDOR và chất lượng test, mở thread góp ý và chỉ bấm <strong>Approve</strong> khi đạt.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Bảo vệ nhánh</span><span class="lz-v">GitLab khoá cứng Protected <code>main</code> (cấm push thẳng, cấm force-push) cùng <strong>Pipelines must succeed</strong> và <strong>All threads must be resolved</strong> trước khi mở khoá nút Merge.</span></div>
</div>

<p>Trưởng nhóm chỉ cần cấu hình đúng một lần ở Tuần 1 (nối tiếp bước khởi tạo kho mã ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>):</p>

<table>
  <thead>
    <tr>
      <th>Đường dẫn cài đặt trên GitLab</th>
      <th>Mục thiết lập</th>
      <th>Giá trị nên chọn cho nhóm WDP301</th>
      <th>Ngăn chặn rủi ro gì?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Settings → Repository → Protected branches</strong> (<code>main</code>)</td>
      <td>Allowed to push and merge</td>
      <td><strong>No one (Không ai cả)</strong></td>
      <td>Chặn tuyệt đối mọi thành viên — kể cả Trưởng nhóm — push thẳng vào <code>main</code> bỏ qua MR</td>
    </tr>
    <tr>
      <td><strong>Settings → Repository → Protected branches</strong> (<code>main</code>)</td>
      <td>Allowed to merge</td>
      <td><strong>Maintainers</strong> (Trưởng nhóm + 1 phó nhóm tin cậy)</td>
      <td>Ngăn thành viên vai trò Developer tự bấm merge MR chưa có ai review (lưu ý: cài đặt này <em>không</em> chặn được Maintainer tự merge MR của chính mình, nên vẫn phải đi kèm quy ước nhóm bắt buộc ≥ 1 dấu Approve từ thành viên không phải tác giả)</td>
    </tr>
    <tr>
      <td><strong>Settings → Repository → Protected branches</strong> (<code>main</code>)</td>
      <td>Allowed to force push</td>
      <td><strong>Disabled (Tắt)</strong></td>
      <td>Ngăn mọi lệnh ghi đè hoặc xoá sổ lịch sử commit chung trên <code>main</code></td>
    </tr>
    <tr>
      <td><strong>Settings → Merge requests → Merge checks</strong></td>
      <td>Pipelines must succeed</td>
      <td><strong>Bật (Checked)</strong></td>
      <td>Khoá cứng nút Merge mỗi khi lint, Review Bot hoặc unit test báo đỏ</td>
    </tr>
    <tr>
      <td><strong>Settings → Merge requests → Merge checks</strong></td>
      <td>All threads must be resolved</td>
      <td><strong>Bật (Checked)</strong></td>
      <td>Chặn merge khi vẫn còn <em>bất kỳ</em> thread thảo luận nào chưa được resolve — không chỉ riêng <code>[blocker]</code>, nên các thread <code>[suggestion]</code>, <code>[nit]</code> hay <code>[question]</code> cũng đều phải được trả lời và đóng xong mới merge được</td>
    </tr>
    <tr>
      <td><strong>Settings → Merge requests → Merge options</strong></td>
      <td>Enable "Delete source branch" by default</td>
      <td><strong>Bật (Checked)</strong></td>
      <td>Giữ danh sách nhánh trên GitLab luôn gọn gàng sau khi gộp (khớp Bài 6.2)</td>
    </tr>
  </tbody>
</table>

<div class="callout ok"><strong>Nói rõ giữa tài khoản GitLab Free và gói trả phí:</strong> Trên các gói trả phí (Premium/Ultimate), GitLab cho cấu hình các bộ luật <em>Merge Request Approval Rules</em> nâng cao và cưỡng chế CODEOWNERS ngay trong giao diện. Với tài khoản <strong>GitLab Free</strong> mà các nhóm sinh viên FPTU dùng, bạn vẫn có đầy đủ những lớp khoá quan trọng nhất: <strong>Protected <code>main</code></strong> (Push = No one, Merge = Maintainers, Force push = Disabled), <strong>Pipelines must succeed</strong>, <strong>All threads must be resolved</strong> và nút <strong>Approve</strong> trên MR. Kết hợp các khoá máy chủ đó với quy ước nhóm <em>"Maintainer chỉ bấm Merge khi đã có ít nhất 1 dấu Approve từ thành viên khác tác giả"</em> là đủ chắc chắn mà hoàn toàn miễn phí.</div>

<p><strong>Tình huống giả định "nếu… thì sao": 11 giờ đêm trước buổi On-going Assessment 2, pipeline CI báo đỏ và một bạn năn nỉ Trưởng nhóm tạm tắt "Pipelines must succeed" để merge nhanh cho kịp demo?</strong> Hãy kiên quyết nói KHÔNG. Nếu CI đỏ, chỉ có hai khả năng: hoặc code vừa làm hỏng tính năng thật (merge vào thì sáng mai cả 5 người cùng chết đứng trước mặt giảng viên), hoặc bài test bị cũ so với yêu cầu mới (chỉ mất vài phút sửa lại test cho chuẩn). Tắt chốt an toàn ngay đúng lúc nó đang cứu bạn chẳng khác gì rút phích cắm chuông báo cháy vì thấy nó kêu ồn khi bếp đang bốc khói.</p>

<p>Xem thêm các bài chuyên sâu liên quan: <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Khoá Git — Bài 6.4: Bảo vệ nhánh, CODEOWNERS &amp; kiểm tra bắt buộc</a>, <a href="/courses/git/learn?lessonSlug=git-18-5-tu-merge-khong-review">Bài 18.5: Tai nạn — tự merge không ai review</a> và <a href="/courses/testing/learn?lessonSlug=tst-9-3-bat-buoc">Khoá Testing — Bài 9.3: Check bắt buộc và bảo vệ nhánh</a>.</p>

<h3>6. Demo chạy thật: tự viết "Review Bot" bằng Node.js quét diff Git thật</h3>
<p>Thay vì coi tự động hoá CI như hộp đen bí ẩn, ta hãy tự tay viết một <strong>Review Bot</strong> gọn nhẹ bằng Node.js thuần (không cần cài thêm gói ngoài nào) và chạy thật nó trên một bản <em>unified diff (định dạng khác biệt thống nhất)</em> sinh ra bởi lệnh <code>git diff</code> thật trong repo tạm của ClinicBook G03.</p>

<h4>Bước A — Tạo diff MR thật chứa 4 lỗi kinh điển trên nhánh <code>feat/12-cancel-appointment</code></h4>
<p>Tệp <code>chay/wdp301-d6-3-merge-request-review/01-tao-diff-mr.sh</code> khởi tạo repo tạm sạch, commit nền module lịch hẹn lên <code>main</code>, cắt nhánh <code>feat/12-cancel-appointment</code> và cố tình cài 4 lỗi sinh viên rất hay dính khi mở MR (gán cứng chuỗi secret, sót <code>console.log</code> in dữ liệu nhạy cảm, để lửng <code>TODO</code> bỏ quên kiểm tra IDOR, và sót lệnh <code>debugger;</code>), rồi xuất tệp diff thật bằng <code>git diff main...feat/12-cancel-appointment</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Trích từ chay/wdp301-d6-3-merge-request-review/01-tao-diff-mr.sh</span>
git switch -q -c feat/12-cancel-appointment
<span class="tok-comment"># ...Dev B viết hàm cancelAppointment() dính 4 lỗi hay gặp rồi commit...</span>
git -c user.name="Dev B" -c user.email="dev.b@example.com" &#92;
  commit -q -m "feat(booking): add cancelAppointment service (#12)"

git diff main...feat/12-cancel-appointment &gt; sample-mr-dirty.diff
git log --oneline --graph --decorate --all</code></pre>

<div class="out">=== 1. Git branch &amp; commit graph (dirty MR) ===
* 63ddb21 (HEAD -&gt; feat/12-cancel-appointment) feat(booking): add cancelAppointment service (#12)
* 5d534f9 (main) chore(init): baseline appointment module for ClinicBook G03

=== 2. Real git diff main...feat/12-cancel-appointment (first push) ===
diff --git a/server/services/appointment.service.mjs b/server/services/appointment.service.mjs
index 1dfa53d..143c569 100644
--- a/server/services/appointment.service.mjs
+++ b/server/services/appointment.service.mjs
@@ -1,5 +1,20 @@
 export const CANCEL_CUTOFF_MINUTES = 120;
+const FALLBACK_SIGNING_SECRET = "sk_live_clinicbook_demo_998877665544";
 
 export function findAppointmentById(store, id) {
   return store.get(id) ?? null;
 }
+
+export function cancelAppointment(store, id, actor, nowMs) {
+  console.log('DEBUG cancel payload:', { id, actor, secret: FALLBACK_SIGNING_SECRET });
+  const appt = findAppointmentById(store, id);
+  if (!appt) return { ok: false, code: 'NOT_FOUND' };
+  // TODO: verify actor owns appointment before demo
+  const diffMin = (appt.startAtMs - nowMs) / 60000;
+  if (diffMin &lt; CANCEL_CUTOFF_MINUTES) {
+    debugger;
+    return { ok: false, code: 'TOO_LATE_TO_CANCEL' };
+  }
+  appt.status = 'CANCELLED';
+  return { ok: true, data: appt };
+}</div>

<h4>Bước B — Chạy Review Bot Node.js quét diff thật (lần đẩy đầu bị chặn vs lần đẩy sau khi sửa)</h4>
<p>Hãy xem cách <code>chay/wdp301-d6-3-merge-request-review/02-review-bot.mjs</code> đọc tiêu đề unified diff (<code>+++ b/&lt;tệp&gt;</code> và dòng hunk <code>@@ -cũ +mới @@</code>) để tính ra <strong>chính xác số dòng trong tệp mới</strong> và chỉ quét những dòng mới thêm vào (bắt đầu bằng dấu <code>+</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d6-3-merge-request-review/02-review-bot.mjs</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const RULES = [
  {
    id: 'NO_SECRET',
    severity: 'ERROR',
    test: (line) =&gt;
      /(sk_live_[A-Za-z0-9_]{8,}|mongodb&#92;+srv:&#92;/&#92;/[^'"&#92;s]+:[^'"&#92;s]+@|(?:SECRET|TOKEN|PASSWORD|API_KEY)&#92;s*=&#92;s*['"][^'"]{8,}['"])/i.test(
        line
      ),
    message: 'Possible hardcoded secret/credential detected — move it to process.env and rotate the key.',
  },
  {
    id: 'NO_DEBUGGER',
    severity: 'ERROR',
    test: (line) =&gt; /&#92;bdebugger&#92;b/.test(line),
    message: 'Remove stray debugger statement before merging.',
  },
  {
    id: 'NO_CONSOLE_LOG',
    severity: 'ERROR',
    test: (line, file) =&gt; !file.includes('.test.') &amp;&amp; /&#92;bconsole&#92;.log&#92;s*&#92;(/.test(line),
    message: 'Remove console.log from production code (use structured logger or delete debug output).',
  },
  {
    id: 'NO_UNTRACKED_TODO',
    severity: 'WARN',
    test: (line) =&gt; /&#92;b(TODO|FIXME)&#92;b/i.test(line) &amp;&amp; !/#&#92;d+/.test(line),
    message: 'Untracked TODO/FIXME — either finish it now or link a GitLab issue ID like TODO(#58).',
  },
];

export function scanGitDiff(diffText) {
  const findings = [];
  let currentFile = '';
  let newLineNum = 0;

  for (const rawLine of diffText.split('&#92;n')) {
    if (rawLine.startsWith('+++ b/')) {
      currentFile = rawLine.slice(6).trim();
      if (/(^|&#92;/)&#92;.env(&#92;.|$)/.test(currentFile) &amp;&amp; !currentFile.endsWith('.env.example')) {
        findings.push({
          file: currentFile, line: 1, rule: 'NO_ENV_FILE', severity: 'ERROR',
          snippet: currentFile,
          message: 'Never commit .env files into Git — add to .gitignore and rotate exposed keys.',
        });
      }
      continue;
    }

    const hunk = rawLine.match(/^@@ -&#92;d+(?:,&#92;d+)? &#92;+(&#92;d+)(?:,&#92;d+)? @@/);
    if (hunk) { newLineNum = Number(hunk[1]) - 1; continue; }

    if (rawLine.startsWith('+') &amp;&amp; !rawLine.startsWith('+++')) {
      newLineNum += 1;
      const addedCode = rawLine.slice(1);
      for (const rule of RULES) {
        if (rule.test(addedCode, currentFile)) {
          findings.push({
            file: currentFile, line: newLineNum, rule: rule.id,
            severity: rule.severity, snippet: addedCode.trim(), message: rule.message,
          });
        }
      }
    } else if (rawLine.startsWith(' ')) {
      newLineNum += 1;
    }
  }

  const errors = findings.filter((f) =&gt; f.severity === 'ERROR').length;
  const warnings = findings.filter((f) =&gt; f.severity === 'WARN').length;
  return { findings, errors, warnings, exitCode: errors &gt; 0 ? 1 : 0 };
}

function printFindings(label, r) {
  console.log(&#96;=== Review Bot Report: &#36;{label} ===&#96;);
  if (r.findings.length === 0) {
    console.log('No issues found across added diff lines.');
  } else {
    for (const item of r.findings) {
      console.log(&#96;[&#36;{item.severity}] &#36;{item.rule} at &#36;{item.file}:&#36;{item.line}&#96;);
      console.log(&#96;  code : &#36;{item.snippet}&#96;);
      console.log(&#96;  fix  : &#36;{item.message}&#96;);
    }
  }
  const verdict = r.exitCode === 0 ? 'PASS (eligible for merge)' : 'FAIL (CI blocks merge)';
  console.log(
    &#96;Summary: &#36;{r.errors} error(s), &#36;{r.warnings} warning(s) -&gt; exitCode=&#36;{r.exitCode} [&#36;{verdict}]&#96;
  );
  console.log('');
}

<span class="tok-comment">// CLI entrypoint (CI &amp; local): node scripts/review-bot.mjs mr.diff</span>
if (process.argv[2]) {
  const r = scanGitDiff(fs.readFileSync(process.argv[2], 'utf8'));
  printFindings(process.argv[2], r);
  process.exit(r.exitCode);
} else {
  for (const [label, diffFile] of [
    ['MR #12 - First Push (Dirty)', 'sample-mr-dirty.diff'],
    ['MR #12 - After Fixing Review Threads (Clean)', 'sample-mr-clean.diff'],
  ]) {
    const r = scanGitDiff(fs.readFileSync(path.join(__dirname, diffFile), 'utf8'));
    printFindings(label, r);
  }
}</code></pre>

<div class="out">=== Review Bot Report: MR #12 - First Push (Dirty) ===
[ERROR] NO_SECRET at server/services/appointment.service.mjs:2
  code : const FALLBACK_SIGNING_SECRET = "sk_live_clinicbook_demo_998877665544";
  fix  : Possible hardcoded secret/credential detected — move it to process.env and rotate the key.
[ERROR] NO_CONSOLE_LOG at server/services/appointment.service.mjs:9
  code : console.log('DEBUG cancel payload:', { id, actor, secret: FALLBACK_SIGNING_SECRET });
  fix  : Remove console.log from production code (use structured logger or delete debug output).
[WARN] NO_UNTRACKED_TODO at server/services/appointment.service.mjs:12
  code : // TODO: verify actor owns appointment before demo
  fix  : Untracked TODO/FIXME — either finish it now or link a GitLab issue ID like TODO(#58).
[ERROR] NO_DEBUGGER at server/services/appointment.service.mjs:15
  code : debugger;
  fix  : Remove stray debugger statement before merging.
Summary: 3 error(s), 1 warning(s) -&gt; exitCode=1 [FAIL (CI blocks merge)]

=== Review Bot Report: MR #12 - After Fixing Review Threads (Clean) ===
No issues found across added diff lines.
Summary: 0 error(s), 0 warning(s) -&gt; exitCode=0 [PASS (eligible for merge)]</div>

<p><strong>Lưu ý tránh bot tự chặn chính mình:</strong> Vì mã nguồn <code>review-bot.mjs</code> có chứa <code>console.log(</code> và chữ <code>debugger</code> trong chuỗi thông báo lỗi — đồng thời chú thích trong <code>.gitlab-ci.yml</code> và checklist trong thư mục <code>.gitlab</code> (mẫu MR) cũng nhắc tới hai từ khoá này — hãy luôn dùng bộ lọc tính từ gốc kho mã <code>-- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab'</code> khi xuất diff. Dùng <code>':/'</code> thay cho <code>.</code> giúp job CI (vốn đang đứng trong <code>server/</code>) vẫn quét trọn cả <code>client/</code> lẫn thư mục gốc để bắt secret hay tệp <code>.env</code>, khớp hoàn toàn với lệnh chạy cục bộ: trong CI chạy <code>git diff "origin/$CI_MERGE_REQUEST_TARGET_BRANCH_NAME...HEAD" -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; mr.diff</code>, còn cục bộ chạy <code>git diff main...HEAD -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; my.diff</code>.</p>

<h4>Bước C — Sửa hết thread review và chứng minh IDOR, kiểm trạng thái &amp; ca biên BR-05 bằng <code>node:test</code></h4>
<p>Sau khi nhận báo cáo đỏ từ Review Bot cùng các thread <code>[blocker]</code> của Reviewer về lỗi thiếu kiểm tra quyền sở hữu và thiếu kiểm tra trạng thái lịch hẹn, Dev B xoá secret cứng, <code>console.log</code> và <code>debugger</code>, bổ sung cả <code>isOwner || isReceptionist</code> lẫn <code>appt.status !== 'BOOKED'</code> (để lịch đã hoàn thành khám hoặc đã huỷ không thể bị huỷ lại, khớp Mục 2 hàng 2), đồng thời thêm unit test bằng <code>node:test</code> trong <code>server/tests/appointment.test.mjs</code> phủ đủ ca huỷ hợp lệ đúng biên 120 phút, chặn ở 119 phút, chặn <code>INVALID_STATUS</code> và chặn IDOR:</p>

<pre><code class="language-javascript"><span class="tok-comment">// server/services/appointment.service.mjs (bản đã sửa sạch trên nhánh feat/12-cancel-appointment)</span>
export function cancelAppointment(store, id, actor, nowMs) {
  const appt = findAppointmentById(store, id);
  if (!appt) return { ok: false, code: 'NOT_FOUND' };
  const isOwner = appt.patientId === actor.id;
  const isReceptionist = actor.role === 'receptionist';
  if (!isOwner &amp;&amp; !isReceptionist) {
    return { ok: false, code: 'FORBIDDEN' };
  }
  if (appt.status !== 'BOOKED') {
    return { ok: false, code: 'INVALID_STATUS' };
  }
  const diffMin = (appt.startAtMs - nowMs) / 60000;
  if (diffMin &lt; CANCEL_CUTOFF_MINUTES) {
    return { ok: false, code: 'TOO_LATE_TO_CANCEL' };
  }
  appt.status = 'CANCELLED';
  return { ok: true, data: appt };
}</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// server/tests/appointment.test.mjs (commit sửa lỗi bổ sung trên nhánh feat/12-cancel-appointment)</span>
test('allows owner to cancel at exact 120-minute boundary (#12)', () =&gt; {
  const store = new Map([
    ['apt-1', { id: 'apt-1', patientId: 'u-10', startAtMs: 1000 * 60 * 120, status: 'BOOKED' }],
  ]);
  const res = cancelAppointment(store, 'apt-1', { id: 'u-10', role: 'patient' }, 0);
  assert.equal(res.ok, true);
  assert.equal(res.data.status, 'CANCELLED');
});

test('blocks owner from cancelling at 119 minutes (BR-05 boundary) (#12)', () =&gt; {
  const store = new Map([
    ['apt-1', { id: 'apt-1', patientId: 'u-10', startAtMs: 1000 * 60 * 119, status: 'BOOKED' }],
  ]);
  const res = cancelAppointment(store, 'apt-1', { id: 'u-10', role: 'patient' }, 0);
  assert.equal(res.ok, false);
  assert.equal(res.code, 'TOO_LATE_TO_CANCEL');
});

test('blocks cancelling a completed or already cancelled appointment (#12)', () =&gt; {
  const store = new Map([
    ['apt-2', { id: 'apt-2', patientId: 'u-10', startAtMs: 1000 * 60 * 300, status: 'COMPLETED' }],
  ]);
  const res = cancelAppointment(store, 'apt-2', { id: 'u-10', role: 'patient' }, 0);
  assert.equal(res.ok, false);
  assert.equal(res.code, 'INVALID_STATUS');
});

test('blocks IDOR when another patient tries to cancel (#12)', () =&gt; {
  const store = new Map([
    ['apt-1', { id: 'apt-1', patientId: 'u-10', startAtMs: 1000 * 60 * 300, status: 'BOOKED' }],
  ]);
  const res = cancelAppointment(store, 'apt-1', { id: 'u-99', role: 'patient' }, 0);
  assert.equal(res.ok, false);
  assert.equal(res.code, 'FORBIDDEN');
});</code></pre>

<div class="out">=== 3. Unit tests on cleaned MR branch ===
✔ cancel cutoff constant matches BR-05 (120 minutes) (0.423084ms)
✔ allows owner to cancel at exact 120-minute boundary (#12) (0.100959ms)
✔ blocks owner from cancelling at 119 minutes (BR-05 boundary) (#12) (0.064167ms)
✔ blocks cancelling a completed or already cancelled appointment (#12) (0.485084ms)
✔ blocks IDOR when another patient tries to cancel (#12) (0.112792ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 59.467125

=== 4. Diff stat after fixing review threads ===
 server/services/appointment.service.mjs | 19 +++++++++++++++++
 server/tests/appointment.test.mjs       | 38 ++++++++++++++++++++++++++++++++-
 2 files changed, 56 insertions(+), 1 deletion(-)</div>

<p>Hãy nhìn rõ sự phân công tự nhiên bạn vừa chứng kiến: <strong>Review Bot</strong> bắt cực nhanh mọi lỗi cơ học trong nháy mắt (secret ở dòng 2, <code>console.log</code> ở dòng 9, <code>TODO</code> ở dòng 12, <code>debugger</code> ở dòng 15), còn <strong>Reviewer con người</strong> bắt thứ không biểu thức chính quy nào tự biết nổi nếu không có dòng <code>TODO</code> — đó là lỗ hổng thiếu kiểm tra quyền sở hữu IDOR. Máy và người bổ sung cho nhau để giữ nhánh <code>main</code> luôn vững chắc.</p>

<h3>7. Góc kẻ xấu &amp; sự cố thực tế quanh Merge Request và CI</h3>
<p>Ngay cả khi nhóm đã bật MR và CI, vẫn có 3 cái bẫy bảo mật và vận hành rất thật khiến nhiều đội bị "thủng lưới":</p>
<ul>
  <li><strong>Lộ bí mật (secret) ngay trên nhánh MR chưa merge:</strong> Nhiều bạn nghĩ <em>"Em lỡ push chuỗi kết nối MongoDB có mật khẩu lên nhánh tính năng, phát hiện ra trong MR rồi xoá ở commit sau, chưa hề merge vào <code>main</code> nên an toàn."</em> Sai hoàn toàn! Ngay khoảnh khắc bạn <code>git push</code> lên máy chủ GitLab, bí mật đó đã nằm trong lịch sử đối tượng Git trên server (và nếu kho mã từng mở công khai dù chỉ chốc lát, bot quét tự động đã có thể thu thập ngay). <em>Cách phòng:</em> tuân thủ nguyên tắc Config của The Twelve-Factor App (mọi bí mật chỉ đặt ở biến môi trường), chặn bằng <code>.gitignore</code> + Review Bot; nếu lỡ push thì <strong>thu hồi và đổi khoá mới (rotate) ngay lập tức</strong> trước khi dọn lịch sử (xem <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Khoá Git — Bài 8.3: Gỡ một bí mật bị lộ khỏi toàn bộ lịch sử</a>).</li>
  <li><strong>Qua mặt CI bằng cách sửa chính tệp <code>.gitlab-ci.yml</code> trong MR (CI Tampering / Bypass):</strong> Vì <code>.gitlab-ci.yml</code> nằm chung trong kho mã, một kẻ tấn công (hoặc một thành viên đối phó sát hạn nộp) có thể lén sửa tệp này ngay trong MR của mình — chẳng hạn thêm <code>|| true</code> sau <code>npm test</code> hoặc bật <code>allow_failure: true</code> — khiến pipeline chạy hỏng mà vẫn hiện dấu tích xanh giả! <em>Cách phòng:</em> Reviewer <strong>luôn kiểm tra danh sách tệp thay đổi đầu tiên</strong> xem <code>.gitlab-ci.yml</code>, <code>package.json</code> hay cấu hình ESLint có bị đụng vào không; mọi sửa đổi tệp CI phải do Maintainer duyệt kỹ.</li>
  <li><strong>CI xanh rờn nhưng vẫn lọt lỗ hổng OWASP Broken Access Control (IDOR):</strong> Bộ test xanh 100% chỉ chứng minh <em>các kịch bản bạn đã viết test</em> đang chạy đúng. Nếu tác giả chỉ test luồng đẹp ("bệnh nhân tự huỷ lịch của mình") mà quên viết test ca phản diện ("bệnh nhân khác thử huỷ hộ"), CI vẫn báo xanh đẹp trong khi ứng dụng bị hở IDOR. <em>Cách phòng:</em> áp dụng chặt Checklist bảo mật ở Mục 2 và quy định mọi MR đụng tới dữ liệu người dùng phải có tối thiểu một test phân quyền <code>401</code>/<code>403</code>.</li>
</ul>

<h3>8. Sản phẩm nộp được &amp; Checklist tự soát trước On-going Assessment</h3>
<p>Chép trực tiếp mẫu tiếng Việt đầy đủ dưới đây vào đường dẫn <code>.gitlab/merge_request_templates/Default.md</code> trong thư mục gốc kho mã GitLab của nhóm. Từ đó trở đi, mỗi khi bất kỳ thành viên nào bấm <strong>New merge request</strong>, GitLab sẽ tự nạp sẵn khung này. Lưu ý luôn giữ chỗ giữ sẵn <code>Closes #&lt;id-issue&gt;</code> trong mẫu (tuyệt đối không ghi cứng số thật như <code>Closes #12</code>) và thay bằng số Issue thật trước khi tạo MR — nếu không, mọi MR về sau quên sửa dòng này sẽ tự đóng nhầm Issue #12 và làm sai lệch Tasks/Issues Log:</p>

<pre><code class="language-text"># .gitlab/merge_request_templates/Default.md — ClinicBook (Nhóm G03 · WDP301)

## 1. Tóm tắt thay đổi (What &amp; Why)
- Mô tả ngắn 1–3 gạch đầu dòng: MR này giải quyết yêu cầu/lỗi nào, thuộc Iteration mấy.
- Liên kết Issue (thay số Issue thật trước khi tạo MR để GitLab tự đóng khi gộp vào main):
  Closes #&lt;id-issue&gt;

## 2. Phạm vi &amp; Luật nghiệp vụ liên quan (SRS / SDS)
- Use Case / Màn hình: UC-04 Huỷ lịch hẹn (Màn Danh sách lịch hẹn của bệnh nhân)
- Business Rule áp dụng: BR-05 (Chỉ cho huỷ lịch đang BOOKED trước giờ khám &gt;= 120 phút; chỉ chủ lịch hoặc lễ tân được huỷ)

## 3. Cách kiểm thử (How to test)
1. Chuyển sang nhánh MR và cài gói nếu package-lock.json đổi: npm ci
2. Chạy unit/API test: npm test
3. Kiểm tra thủ công các ca:
   - [ ] Ca đúng (biên 120 phút): chủ lịch huỷ đúng mốc 120 phút trước giờ khám -&gt; 200 OK, status = CANCELLED
   - [ ] Ca biên sai luật (119 phút): chủ lịch huỷ khi còn 119 phút -&gt; 400 Bad Request (TOO_LATE_TO_CANCEL)
   - [ ] Ca sai trạng thái: thử huỷ lịch đã COMPLETED hoặc CANCELLED -&gt; 400 Bad Request (INVALID_STATUS)
   - [ ] Ca bảo mật (IDOR): bệnh nhân khác gửi ID lịch này -&gt; 403 Forbidden

## 4. Bằng chứng (Evidence)
- Ảnh chụp màn hình / GIF (nếu có thay đổi UI): (kéo thả ảnh vào đây)
- Ảnh hoặc log chạy test / Postman (nếu có thay đổi API): (dán log gọn)

## 5. Checklist tự rà của tác giả (Self-review trước khi gọi Reviewer)
- [ ] Code bám đúng SRS &amp; Acceptance Criteria của Issue
- [ ] Đã kiểm tra phân quyền, validate ở server, chuyển trạng thái và quyền sở hữu dữ liệu (chống IDOR)
- [ ] Không còn console.log, debugger, mã comment thừa, hoặc TODO không gắn mã Issue
- [ ] Không commit .env, API key, mật khẩu hay chuỗi kết nối thật
- [ ] Đã kéo origin/main mới nhất vào nhánh, chạy test xanh và pipeline CI đang xanh
- [ ] Kích thước MR gọn (tập trung đúng 1 Issue duy nhất, không trộn sửa lung tung nhiều tính năng)</code></pre>

<div class="callout ok"><strong>Checklist tự soát trước On-going Assessment (gợi ý cho nhóm, không phải tiêu chí chấm chính thức của FU):</strong>
<p>FLM chỉ nêu đầu mục chấm chính thức gồm SRS, SDS, Codes, Tasks/Issues Log (thêm Release Document ở cuối kỳ) và LOC quy đổi theo độ phức tạp/chất lượng — hãy hỏi giảng viên lớp bạn các yêu cầu soát GitLab cụ thể. Nhóm dùng bảng tự rà dưới đây để giữ vững phong độ CLO4/CLO5 và tránh vỡ bản demo 45 phút:</p>
<ol>
  <li>Tệp <code>.gitlab/merge_request_templates/Default.md</code> đã có trên kho mã và các MR gần đây đều điền đủ mẫu kèm <code>Closes #&lt;id&gt;</code>.</li>
  <li>Nhánh <code>main</code> được bật Protected Branch trên GitLab (Push = No one, Force push = Disabled) cùng hai tuỳ chọn <strong>Pipelines must succeed</strong> và <strong>All threads must be resolved</strong>.</li>
  <li>Các Issue đã đóng trong Tasks/Issues Log đều liên kết rõ tới MR đã gộp thay vì các commit đẩy thẳng mập mờ.</li>
  <li>Các MR thể hiện quá trình trao đổi review văn minh, có thực chất (không tự mở tự merge, không bấm duyệt rỗng hàng loạt).</li>
  <li>Tệp <code>.gitlab-ci.yml</code> chạy tối thiểu lint + test tự động trên MR và thực sự báo đỏ khi có lỗi test hoặc lộ secret.</li>
  <li>Không có MR nào làm lọt tệp <code>.env</code>, khoá bí mật cứng hay sót <code>console.log</code>/<code>debugger</code> vào mã chạy thật.</li>
</ol></div>

<p><em>Chuyển tiếp sang bài sau:</em> Khi nhánh Git (Bài 6.2) và hàng rào Merge Request + CI (bài này) đã bảo vệ chắc chắn chất lượng mã nguồn, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Bài 6.4</a> sẽ hướng dẫn bạn vận hành nhịp iteration như một nhóm thật: họp đứng 3 câu hỏi, cập nhật nhật ký Tasks/Issues Log, đọc biểu đồ burndown, chuẩn bị buổi review 45 phút và cách xử lý khi có thành viên không đóng góp.</p>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Bốn câu vấn đáp hay gặp trong các buổi On-going Assessment và Thuyết trình cuối (gắn với <strong>CLO4</strong>, <strong>CLO5</strong>, <strong>CQ3.3</strong> và <strong>CQ7.3</strong>):</p>
<ol>
  <li><strong>Nhóm em làm thế nào để chắc chắn mã lỗi hoặc tính năng làm dở không làm hỏng nhánh <code>main</code> ngay trước buổi demo iteration? (CQ7.3 / CLO4)</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "Bọn em khoá Protected Branch cho <code>main</code> trên GitLab để không ai — kể cả Trưởng nhóm — được push thẳng hay force-push. Mọi Issue đều đi qua Merge Request theo mẫu có <code>Closes #id</code> và hướng dẫn test. Pipeline <code>.gitlab-ci.yml</code> tự động chạy ESLint, Review Bot quét diff và bộ test <code>node --test</code> trên từng MR; GitLab khoá cứng nút Merge tới khi pipeline xanh và toàn bộ thread bình luận đã được resolve, còn quy ước nhóm là Maintainer chỉ bấm Merge khi có ≥ 1 dấu Approve của người không phải tác giả (vì GitLab Free không khoá nút Merge theo số lượt Approve)."<br>
    <em>Câu trả lời kém hay gặp:</em> "Bọn em dặn nhau trên Zalo là nhớ test kỹ rồi hẵng push lên <code>main</code> ạ."<br>
    <em>Vì sao:</em> Lời dặn miệng dễ bị bỏ qua khi sát hạn nộp; nhóm chuyên nghiệp dùng chốt chặn kỹ thuật (Protected Branch + CI + Code Review) để không phụ thuộc trí nhớ.</li>
  <li><strong>Khi review một Merge Request của đồng đội, em thực sự kiểm tra những gì? Kể một lỗi cụ thể em từng bắt được. (CLO4 / CLO5)</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "Bọn em để ESLint và Review Bot lo chuyện định dạng và lỗi cơ học, còn con người rà 6 nhóm: khớp yêu cầu SRS, đúng luật nghiệp vụ như mốc huỷ 120 phút BR-05, bảo mật như chống IDOR, đúng phân lớp MVC, có test ca biên/sai và không lộ secret. Ví dụ ở MR #12, em phát hiện hàm huỷ lịch thiếu kiểm tra <code>patientId === actor.id</code> nên bệnh nhân khác có thể huỷ hộ, em mở thread <code>[blocker]</code> đề nghị thêm kiểm tra quyền và test ca 403 trước khi duyệt."<br>
    <em>Câu trả lời kém hay gặp:</em> "Em lướt nhanh xem có vạch đỏ báo lỗi cú pháp không rồi bấm Approve thôi ạ."<br>
    <em>Vì sao:</em> Lỗi cú pháp đã có trình soạn thảo và CI bắt; giá trị của reviewer là bắt lỗi yêu cầu, logic và bảo mật.</li>
  <li><strong>Vì sao em ghi <code>Closes #12</code> trong mô tả MR thay vì merge xong rồi tự vào bảng bấm đóng Issue bằng tay? (CLO4)</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "Ghi <code>Closes #12</code> giúp GitLab tự tạo liên kết truy vết trực tiếp giữa Issue, MR và đúng commit đã gộp, đồng thời chỉ tự đóng Issue khi mã đã qua review, qua CI và thực sự nhập vào <code>main</code> — giúp nhật ký Tasks/Issues Log luôn khớp sự thật khi nộp On-going Assessment."<br>
    <em>Câu trả lời kém hay gặp:</em> "Để đỡ tốn một cú bấm chuột ạ."<br>
    <em>Vì sao:</em> Giá trị cốt lõi là khả năng truy vết (traceability) và tránh tình trạng đánh dấu 'Done' trong khi code vẫn nằm dở trên máy cá nhân.</li>
  <li><strong>Nếu pipeline <code>.gitlab-ci.yml</code> đã chạy xanh 100% test rồi, vì sao nhóm vẫn cần con người ngồi code review? (CLO4 / CQ7.3)</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "CI chỉ kiểm tra được đúng những luật và ca test mà nhóm đã viết sẵn. Máy không tự biết tác giả có hiểu sai luật nghiệp vụ SRS, có quên viết test ca bảo mật IDOR, hay có sửa lén <code>.gitlab-ci.yml</code> để bỏ qua test hay không. Con người review để bắt lỗi thiết kế, lỗ hổng bỏ sót và giúp cả nhóm hiểu chéo mã nguồn của nhau."<br>
    <em>Câu trả lời kém hay gặp:</em> "Tại giáo trình yêu cầu dùng GitLab làm việc nhóm nên bọn em làm theo ạ."<br>
    <em>Vì sao:</em> Phân biệt rõ ranh giới giữa kiểm tra tự động và phán đoán của con người thể hiện tư duy kỹ sư phần mềm thực thụ.</li>
</ol>

<p><strong>Tự kiểm nhanh (2 câu trắc nghiệm tình huống):</strong></p>
<ul>
  <li><strong>Tình huống A:</strong> Đồng đội mở MR #24 sửa <code>appointment.service.mjs</code> và <code>.gitlab-ci.yml</code>. Pipeline báo xanh, nhưng khi mở diff bạn thấy người đó vừa sửa dòng <code>npm test</code> trong <code>.gitlab-ci.yml</code> thành <code>npm test || true</code>. Bạn xử lý thế nào?<br>
    A. Bấm Approve vì thấy đèn CI đã xanh · B. Mở thread <code>[blocker]</code> đề nghị gỡ <code>|| true</code> và sửa cho test chạy đúng, chưa Approve cho tới khi CI xanh thật · C. Merge tạm rồi hẹn Iteration 3 sửa · D. Xoá luôn tệp <code>.gitlab-ci.yml</code> cho đỡ vướng.<br>
    <strong>Đáp án: B.</strong> Thêm <code>|| true</code> ép mã thoát luôn bằng 0 kể cả khi test thất bại, làm vô hiệu hoá hoàn toàn hàng rào CI. Reviewer phải luôn soi các chỉnh sửa trong file cấu hình CI đầu tiên.</li>
  <li><strong>Tình huống B:</strong> Tệp <code>.gitlab-ci.yml</code> của nhóm dùng lệnh <code>npm ci</code> trong <code>before_script</code>. Cách cấu hình <code>cache</code> nào gọn sạch và tránh công thừa nhất?<br>
    A. Cache thẳng <code>node_modules/</code> rồi vẫn chạy <code>npm ci</code> ở mọi job · B. Cache thư mục <code>.npm/</code> gắn khoá theo <code>package-lock.json</code> và chạy <code>npm ci --cache .npm --prefer-offline</code> · C. Commit luôn thư mục <code>node_modules/</code> lên Git · D. Bỏ hẳn bước cài gói trên CI.<br>
    <strong>Đáp án: B.</strong> Vì <code>npm ci</code> luôn xoá sạch <code>node_modules/</code> trước khi cài lại, cache thẳng <code>node_modules/</code> sẽ lãng phí bước giải nén. Cache kho tải về <code>.npm/</code> theo lockfile vừa tăng tốc cài đặt vừa giữ <code>node_modules/</code> sạch và nhất quán.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Ở doanh nghiệp phần mềm — bao gồm các dự án bạn sẽ tham gia khi đi thực tập OJT tại FPT Software — không dòng mã sản phẩm nào được vào nhánh chính mà chưa qua đồng thời cổng chất lượng CI tự động (lint, phân tích tĩnh, quét secret, unit/integration test, build) và peer review (đồng nghiệp duyệt mã). Các đội chín muồi còn thống nhất <strong>nhịp phản hồi review</strong> (thường duyệt các MR nhỏ ngay trong ngày làm việc để không làm tắc tiến độ của nhau), dùng sẵn mẫu MR và tiền tố Conventional Comments để giữ bầu không khí hợp tác dù hạn giao hàng căng thẳng. Với một sinh viên thực tập, thói quen mở MR gọn gàng, có ảnh minh chứng và phản hồi lịch sự từng thread review là cách nhanh nhất để ghi điểm với anh chị senior.</p>
<div class="note-ct"><strong>Ghi chú từ dự án thật cuongthai.com:</strong> <strong>CT Work</strong> trên <code>cuongthai.com</code> là một ví dụ công cụ quản lý dự án có board, sprint, issue và review. Về phía mã nguồn, <code>cuongthai.com</code> (frontend Next.js + backend Node.js/Express/TypeScript) quản lý mã bằng Git và đưa bản mới lên VPS (sau nginx) bằng script deploy thay vì tự động deploy khi push — tách bạch bước tích hợp mã với bước phát hành.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Trong buổi phỏng vấn OJT, anh chị kỹ thuật rất hay hỏi tình huống code review và CI nhóm (trả lời ngắn gọn theo khung <strong>STAR</strong> — Bối cảnh / Nhiệm vụ / Hành động / Kết quả):</p>
<ol>
  <li><strong>"Kể về một lần em và đồng đội bất đồng ý kiến khi code review và cách em xử lý."</strong><br>
    <em>Gợi ý trả lời (STAR):</em> "(S) Ở Iteration 2 đồ án WDP301 xây web đặt lịch phòng khám MERN, một bạn mở MR viết toàn bộ logic huỷ lịch ngay trong file route Express và thiếu kiểm tra quyền sở hữu. (T) Em cần đề nghị tách tầng và bổ sung bảo mật trước khi gộp mà không làm mất hoà khí. (A) Em mở hai thread lịch sự gắn nhãn <code>[blocker]</code>, giải thích rõ rủi ro IDOR và lý do tách luật BR-05 sang service sẽ giúp viết unit test bằng <code>node:test</code> cực gọn, kèm đoạn mã gợi ý ngắn. (R) Bạn ấy đồng ý ngay, sửa sạch và thêm test ca 403/400, sau đó cả nhóm thống nhất dùng đúng khuôn phân lớp đó cho mọi module còn lại."</li>
  <li><strong>"Theo em, một Merge Request / Pull Request tốt gồm những yếu tố nào?"</strong><br>
    <em>Gợi ý trả lời:</em> "Phạm vi nhỏ gắn đúng một issue (<code>Closes #id</code>), mô tả rõ làm gì, cách test và ảnh/log bằng chứng, tác giả đã tự rà sạch <code>console.log</code> và secret trước khi nhờ đồng đội, và pipeline CI đang xanh."</li>
  <li><strong>"Nhóm em dùng CI thế nào để bảo vệ nhánh chung?"</strong><br>
    <em>Gợi ý trả lời:</em> "Bọn em cấu hình <code>.gitlab-ci.yml</code> chạy lint, script quét diff và bộ test tự động trên mỗi sự kiện Merge Request, cache thư mục <code>.npm</code> theo <code>package-lock.json</code> để chạy nhanh, rồi khoá <code>main</code> bằng Protected Branch cùng 'Pipelines must succeed' và 'All threads must be resolved' để mã lỗi không thể gộp vào."</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Tự tay áp dụng ngay trên máy và repo GitLab của bạn</strong> (làm được theo cả <strong>Chế độ Nhóm 3–5 người</strong> LẪN <strong>Chế độ Tự học một mình / Solo Mode</strong> — tự đóng hai vai Tác giả và Reviewer trên repo GitLab cá nhân):</p>
  <ol>
    <li><strong>Đưa mẫu MR vào kho mã &amp; bật Branch Protection trên GitLab:</strong> Tạo tệp <code>.gitlab/merge_request_templates/Default.md</code> trực tiếp từ Mục 8 (giữ chỗ trống <code>Closes #&lt;id-issue&gt;</code>), commit lên nhánh mặc định <code>main</code> và kiểm tra khi bấm <strong>New merge request</strong> khung mô tả tự động hiện sẵn. Sau đó vào <strong>Settings → Repository → Protected branches</strong> đặt nhánh <code>main</code> với <em>Allowed to push and merge: No one</em>, <em>Allowed to merge: Maintainers</em> và <em>Force push: Disabled</em>; vào <strong>Settings → Merge requests</strong> bật <strong>Pipelines must succeed</strong> và <strong>All threads must be resolved</strong>.</li>
    <li><strong>Đưa pipeline CI vào dự án qua một MR thiết lập riêng (<code>chore/setup-ci-review-bot</code>):</strong> Cắt nhánh mới từ <code>main</code>. Trong thư mục <code>server/</code>, cài và cấu hình ESLint (<code>npm install -D eslint</code> kèm tệp cấu hình ESLint), bảo đảm <code>server/package.json</code> có hai script <code>"lint": "eslint ."</code> và <code>"test": "node --test"</code>, commit tệp <code>server/package-lock.json</code>, đặt bản Review Bot đầy đủ ở Mục 6 vào <code>server/scripts/review-bot.mjs</code>, và thêm <code>.gitlab-ci.yml</code> từ Mục 4 ở thư mục gốc kho mã (đã cài <code>git</code> trên Alpine và dùng bộ lọc <code>-- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab'</code> để <code>git diff</code> quét toàn bộ kho mã nhưng không bị chính tệp bot, tệp CI hay mẫu MR tự chặn mình). Chạy thử <code>npm run lint</code> và <code>npm test</code> trên máy cho xanh, push nhánh, mở MR thiết lập, đợi huy hiệu pipeline xanh rồi merge vào <code>main</code>.</li>
    <li><strong>Chạy Review Bot cục bộ trên một diff bẩn thật:</strong> Cắt nhánh tính năng từ <code>main</code> mới nhất (ví dụ <code>feat/12-cancel-appointment</code>), cố tình thêm 1 dòng <code>console.log('test')</code> và 1 dòng <code>// TODO: fix later</code> trong thư mục <code>server/</code>, rồi commit trước vì <code>git diff main...HEAD</code> chỉ lấy các thay đổi đã commit (<code>git add server &amp;&amp; git commit -m "test: dirty sample"</code>). Sau đó xuất diff toàn kho mã bằng đúng lệnh như trong CI (<code>git diff main...HEAD -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; my.diff</code>) rồi chạy <code>node server/scripts/review-bot.mjs my.diff</code>. Quan sát bot báo đúng tên tệp, số dòng và <code>exitCode=1</code>.</li>
    <li><strong>Dọn sạch mã, commit, thêm test và quét lại:</strong> Xoá <code>console.log</code>, xử lý dứt điểm <code>TODO</code> (hoặc đổi thành <code>TODO(#id)</code> gắn Issue), thêm tối thiểu 1 test <code>node:test</code> (có ca biên hoặc IDOR), rồi commit bản đã sửa (<code>git add server &amp;&amp; git commit -m "fix: clean sample and add test"</code> — không <code>git add</code> tệp <code>my.diff</code>). Tiếp theo xuất lại <code>my.diff</code> bằng đúng lệnh trên (<code>git diff main...HEAD -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; my.diff</code>) và chạy lại <code>node server/scripts/review-bot.mjs my.diff</code> cho tới khi nhận kết quả <code>0 error(s), 0 warning(s) -&gt; exitCode=0</code> (xong thì xoá tệp tạm <code>my.diff</code> cho gọn thư mục làm việc).</li>
    <li><strong>Hoàn thành 1 vòng đời MR tính năng trọn vẹn:</strong> Push nhánh, mở MR theo mẫu nạp sẵn (nhớ thay <code>Closes #&lt;id-issue&gt;</code> bằng số Issue thật, điền Cách kiểm thử và bằng chứng log test). Ở Chế độ Nhóm, gán đồng đội mở tối thiểu 1 thread có nhãn (<code>[suggestion]</code> hoặc <code>[question]</code>), trả lời + resolve mọi thread, nhận <strong>Approve</strong> và merge khi CI xanh. Ở Chế độ Solo Mode, nghỉ một lúc rồi tự đọc thẻ <em>Changes</em> trên GitLab, mở và resolve 1 thread tự góp ý, kiểm huy hiệu CI xanh rồi merge.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Lệnh thử <code>git push origin main</code> bị GitLab từ chối vì nhánh được bảo vệ, Review Bot cục bộ bắt trúng dòng <code>console.log</code> cài thử với <code>exitCode=1</code> rồi trả <code>exitCode=0</code> sau khi dọn, và MR sau khi gộp đã tự động đóng đúng Issue liên kết kèm huy hiệu pipeline xanh.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Merge Request / MR (Yêu cầu gộp nhánh)</span><span class="v">Đề xuất chính thức trên GitLab xin nhập mã từ nhánh tính năng vào nhánh đích (tương đương Pull Request bên GitHub), kèm diff, trạng thái CI và các luồng thảo luận.</span></div>
  <div class="kv"><span class="k">Auto-closing Keyword (Từ khoá tự đóng Issue)</span><span class="v">Cụm như <code>Closes #12</code> trong mô tả MR giúp GitLab tự động đóng Issue liên kết và lưu vết truy ngược ngay khi MR được gộp vào nhánh mặc định.</span></div>
  <div class="kv"><span class="k">Review Thread (Luồng bình luận review)</span><span class="v">Chuỗi trao đổi gắn trực tiếp vào một dòng mã trong diff; có thể cấu hình bắt buộc giải quyết (resolve) hết mới cho merge.</span></div>
  <div class="kv"><span class="k">Conventional Comments (Bình luận có nhãn mức độ)</span><span class="v">Gắn tiền tố như <code>[blocker]</code>, <code>[suggestion]</code>, <code>[nit]</code>, <code>[question]</code> đầu câu nhận xét để rõ ràng mức độ bắt buộc và tránh hiểu lầm giọng điệu.</span></div>
  <div class="kv"><span class="k">Continuous Integration / CI (Tích hợp liên tục)</span><span class="v">Cơ chế tự động chạy lint, quét lỗi và test trong môi trường sạch mỗi khi có commit đẩy lên MR thông qua tệp <code>.gitlab-ci.yml</code>.</span></div>
  <div class="kv"><span class="k">Stage &amp; Job (Giai đoạn &amp; Tác vụ CI)</span><span class="v"><code>stage</code> (như <code>lint</code>, <code>test</code>) quy định thứ tự thực thi; <code>job</code> bên trong chạy lệnh cụ thể và báo xanh/đỏ dựa trên mã thoát (exit code).</span></div>
  <div class="kv"><span class="k">Protected Branch (Nhánh được bảo vệ)</span><span class="v">Quy tắc trên máy chủ GitLab chặn push thẳng và chặn force-push vào nhánh trọng yếu như <code>main</code> để mọi thay đổi buộc phải đi qua MR.</span></div>
  <div class="kv"><span class="k">Unified Diff (Định dạng khác biệt thống nhất)</span><span class="v">Khuôn đầu ra chuẩn của <code>git diff</code> với <code>+++</code>, dòng khối <code>@@ -cũ +mới @@</code> và tiền tố <code>+</code>/<code>-</code> mà cả người review lẫn Review Bot đọc.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mọi thay đổi trong nhóm WDP301 đi theo <strong>vòng đời Merge Request 7 bước</strong> từ nhánh Issue, điền đủ mẫu (<code>Closes #12</code>, cách test, bằng chứng) qua CI xanh, resolve hết thread, được Approve rồi mới gộp gọn vào <code>main</code>.</li>
  <li>Giữ MR nhỏ (mỗi MR đúng 1 Issue) và giao chuyện định dạng cho linter để người review tập trung vào <strong>6 nhóm checklist MERN</strong>: yêu cầu SRS, luật nghiệp vụ, bảo mật IDOR, phân lớp MVC, test ca biên và tuyệt đối không lộ secret.</li>
  <li>Viết <strong>nhận xét lịch sự, cụ thể</strong> nhắm vào mã (không công kích người), gắn nhãn rõ mức độ (<code>[blocker]</code>, <code>[suggestion]</code>, <code>[nit]</code>, <code>[question]</code>) kèm lý do và gợi ý sửa.</li>
  <li>Cấu hình <code>.gitlab-ci.yml</code> với <code>workflow: rules</code> (tránh chạy nhân đôi pipeline), cache <code>.npm/</code> theo <code>package-lock.json</code> cho <code>npm ci</code> và hai giai đoạn <code>lint</code> + <code>test</code> tự chạy trên mọi MR.</li>
  <li>Khoá cửa trên máy chủ bằng <strong>Protected Branch</strong> (<code>main</code>: Push = No one, Force push = Disabled) cùng <strong>Pipelines must succeed</strong> và <strong>All threads must be resolved</strong> — không bao giờ tắt chốt an toàn ngay trước buổi demo.</li>
  <li><strong>Review Bot</strong> Node.js bắt cực nhanh lỗi cơ học (secret cứng, <code>console.log</code>, <code>debugger</code>, <code>TODO</code> vô chủ), còn <strong>con người review</strong> bắt lỗi nghiệp vụ, lỗ hổng IDOR và trò sửa lén tệp CI — cả hai kết hợp mới bảo vệ trọn vẹn dự án.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab Docs</span><span class="lc-sub">Tra cứu gốc về Merge Request templates, từ khoá đóng Issue tự động, Protected Branches và cú pháp từ khoá <code>.gitlab-ci.yml</code>.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Pro Git (Ấn bản 2 — Tài liệu chính thức)</span><span class="lc-sub">Giải thích bài bản quy trình làm việc nhóm phân tán, cách đọc unified diff và giữ lịch sử tích hợp sạch sẽ.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10 — Các rủi ro bảo mật ứng dụng web hàng đầu</span><span class="lc-sub">Danh mục tham chiếu quan trọng nhất (đặc biệt là Broken Access Control / IDOR) khi rà bảo mật trong các Merge Request backend.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — Nguyên tắc III: Config</span><span class="lc-sub">Giải thích vì sao bí mật và cấu hình môi trường phải nằm ở biến môi trường thay vì nằm trong kho mã Git.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Hướng dẫn chi tiết bộ chạy kiểm thử tích hợp sẵn <code>node:test</code> và <code>node:assert</code> dùng trong stage test của CI mà không cần cài thêm gói.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — Running iterations: stand-up, task log, burndown, review, retro & teammates|||6.4 — Vận hành iteration: stand-up, task log, burndown, review, retro & đồng đội khó",
      slug: "wdp301-d6-4-sprint-va-nhom",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Vận hành iteration WDP301 như nhóm phần mềm thật: họp đứng 3 câu hỏi, nhật ký task/issue liên kết MR, burndown và velocity, chuẩn bị review 45 phút, retro Start/Stop/Continue, biên bản họp, xử lý thành viên không đóng góp và demo Node tính burndown + thống kê git log.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 6 · Lesson 6.4 · All Iterations (FLM Sessions 7–52 · CLO4, CLO5 · CQ3.1, CQ7.1, CQ18.2)</span>
<h2>Running iterations as a team: stand-ups, the task/issue log, burndown, review, retro and difficult teammates</h2>
<p class="lead">Having clean Git branches (Lesson 6.2) and automated Merge Request gates (Lesson 6.3) protects your codebase, but code hygiene alone will not save a team whose members stop talking for ten days, forget to update GitLab issues, stumble through a 45-minute demo, or silently carry a ghost teammate until Week 9. This lesson teaches you how to run every WDP301 iteration like a real software squad: hold crisp three-question stand-ups, maintain a lecturer-ready <strong>Tasks/Issues Log</strong> linked to merged MRs, read <strong>Burndown</strong> and <strong>Velocity</strong> charts before deadlines slip, choreograph your <strong>45-minute Iteration Review</strong>, run actionable <strong>Start/Stop/Continue</strong> retrospectives with signed <strong>Meeting Minutes</strong>, handle non-contributing teammates with objective evidence, and run two real Node.js scripts that compute burndown and audit contributions directly from <code>git log</code>.</p>

<div class="callout ok"><strong>Where this fits in the WDP301 syllabus (FLM sylID 12037, Decision 1286/QD-DHFPT, Nov 22, 2024):</strong> Team iteration cadence runs across <strong>all four iterations</strong> — <strong>CONSTRUCTION</strong> (Iteration 1: Sessions 7–18 with review &amp; Iter 2 planning at Sessions 17–18; Iteration 2: Sessions 19–30; Iteration 3: Sessions 31–42) and <strong>CLOSING</strong> (Final Iteration: Sessions 43–52). This lesson directly strengthens <strong>CLO4</strong> (professional engineering attitude and team collaboration) and <strong>CLO5</strong> (presentation and clear communication), and equips you to answer constructive questions <strong>CQ3.1</strong> (<em>"What did you finish last week, what is still in progress, and what is blocking you?"</em>), <strong>CQ7.1</strong> (<em>"Which screens/features are complete and ready to demo?"</em>), and <strong>CQ18.2</strong> (<em>"Self-assessment of team and individual execution"</em>). Remember the FLM grading structure: <strong>three On-going Assessments (20% each, 45 minutes per team, condition &gt; 0, 180 rated LOC target per student)</strong> and the <strong>Final Project Presentation (40%, 45 minutes per team, condition ≥ 5, panel of ≥ 2 lecturers, 720 rated LOC target per student)</strong> all inspect your <strong>Tasks/Issues Log</strong> alongside SRS, SDS, Codes (plus Release Document at Final) and rated LOC. Review <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a> for GitLab/OneDrive setup, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a> for iteration planning and LOC rules, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Lesson 6.1</a> for the Scrum-lite overview, and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a> for Merge Requests. Next, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lesson 6.5</a> puts all of Chapter 6 into a graded lab, and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-3-bao-ve-iteration-cuoi">Lesson 7.3</a> dives deeper into the Final Presentation panel defense.</div>

<h3>1. The rhythm of an iteration &amp; the 3-question stand-up (CQ3.1)</h3>
<p>Think of a busy restaurant kitchen right before dinner service opens. The head chef does not hold a two-hour lecture about cooking theory. Instead, the five cooks gather around the counter for ten minutes, check which prep trays are already done, confirm who owns each stove station tonight, and shout out immediately if the salmon delivery is late so someone can adjust the menu before customers arrive. That quick alignment is a <strong>stand-up meeting</strong> — and in software engineering (Scrum Guide, Nov 2020 edition, where an iteration is called a <strong>Sprint</strong>; FLM WDP301 calls the same timebox an <strong>Iteration</strong>), it is the heartbeat that keeps a 4–6 person team from drifting apart.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-4-sprint-va-nhom-a1.webp" alt="Illustration of the five-stage iteration rhythm: a quick stand-up huddle, a task board moving cards to done, a downward burndown slope chart, a live demo presentation, and a Start-Stop-Continue retrospective loop"></p>

<p>Every iteration in WDP301 (roughly two weeks, around 10 working days) follows six predictable beats:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Beat 1</span><span class="lz-t">Plan &amp; commit</span><span class="lz-d">Pick vertical-slice stories from the backlog, split into ≤ 1-day GitLab Issues with 1 assignee and Milestone (Lesson 1.6).</span></div>
  <div class="lz-step"><span class="lz-k">Beat 2</span><span class="lz-t">Daily / Async stand-up</span><span class="lz-d">Every 1–2 days, each member answers the 3 questions (CQ3.1) in 10 minutes or via a short structured chat message.</span></div>
  <div class="lz-step"><span class="lz-k">Beat 3</span><span class="lz-t">Move board &amp; merge MRs</span><span class="lz-d">Update issue status daily, push small branches, pass CI, get reviewed, and auto-close issues via <code>Closes #id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Beat 4</span><span class="lz-t">Mid-iteration health check</span><span class="lz-d">On Day 5, inspect the burndown and Git log. Re-balance or escalate blockers early while 5 days still remain.</span></div>
  <div class="lz-step"><span class="lz-k">Beat 5</span><span class="lz-t">45′ Review (On-going)</span><span class="lz-d">Freeze <code>main</code> 24h early, demo working end-to-end flows to the lecturer (CQ7.1), and record feedback.</span></div>
  <div class="lz-step"><span class="lz-k">Beat 6</span><span class="lz-t">Retro &amp; Meeting Minutes</span><span class="lz-d">Run Start/Stop/Continue (CQ18.2), pick 1–3 concrete action items with owners, and archive signed minutes on OneDrive.</span></div>
</div>

<h4>The 3 stand-up questions — and why they map directly to CQ3.1</h4>
<p>In FLM WDP301, constructive question <strong>CQ3.1</strong> asks you straight out: <em>"What did you finish last week, what are you still working on, and what is blocking you?"</em> That matches a popular three-question stand-up pattern that aligns directly with CQ3.1 (note: the Nov 2020 Scrum Guide no longer mandates these exact three questions for Daily Scrum, letting teams choose any structure focused on progress toward the Sprint Goal — yet this three-question format remains widely used and practical for student teams):</p>
<ol>
  <li><strong>Done:</strong> What specific GitLab issue or MR did I finish since the last check-in?</li>
  <li><strong>Doing next:</strong> Which single issue am I finishing before the next check-in?</li>
  <li><strong>Blockers:</strong> What dependency, bug, unclear requirement, or missing review is slowing me down right now?</li>
</ol>

<p><strong>Synchronous vs. Asynchronous Stand-up for FPTU student schedules:</strong> Full-time engineers gather at 9:30 AM every morning. University students have conflicting classes, part-time jobs, and other capstone courses. For a WDP301 team like <strong>ClinicBook (Team G03)</strong>, the cleanest rhythm is a <strong>hybrid cadence</strong>: write a 3-line <strong>Async Stand-up</strong> in a dedicated Zalo/Discord channel every Monday, Wednesday, and Friday by 21:00, plus hold one <strong>15-minute live voice call</strong> mid-week (Wednesday night) to unblock technical issues in real time. Keep technical debates <em>out</em> of the stand-up: if Dev B and Dev D need 20 minutes to debug a CORS error, note it as a blocker and jump into a two-person call right after the stand-up ends.</p>

<table>
  <thead>
    <tr>
      <th>Weak student stand-up (useless)</th>
      <th>Strong engineering stand-up (actionable)</th>
      <th>Why the difference matters</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>"Yesterday I coded backend. Today I keep coding. No blockers."</td>
      <td>"<strong>Done:</strong> Merged MR <code>!16</code> closing <code>#23</code> (POST /appointments + conflict test).<br><strong>Next:</strong> Starting <code>#28</code> (GET /appointments by doctor), target MR by Thursday 20:00.<br><strong>Blocker:</strong> Need <code>@DevD</code> to confirm whether queue page needs doctor name populated."</td>
      <td>Links directly to Issue/MR IDs, gives a checkable deadline, and names the exact teammate who can unblock the API contract.</td>
    </tr>
    <tr>
      <td>"Still doing cancel feature, almost done." <em>(repeated 4 days in a row)</em></td>
      <td>"<strong>Done:</strong> Wrote <code>BR-07</code> 120-min logic in <code>cancel.service.mjs</code> (<code>#26</code>).<br><strong>Next:</strong> Adding edge-case unit tests (119 vs 120 min).<br><strong>Blocker:</strong> Stuck on timezone offset between browser ISO string and server <code>Date.now()</code> — need 15 min pair debug with <code>@DevC</code>."</td>
      <td>"Almost done" hides a stuck developer for days. Naming the exact bug lets a teammate unblock it in 15 minutes instead of losing the feature before review.</td>
    </tr>
  </tbody>
</table>

<p><strong>Studying alone (Solo Mode)?</strong> If you are practicing WDP301 independently (see the 5-role solo guide in <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project</a>), keep a short <code>docs/standup-log.md</code> file or post a 3-line comment on your current GitLab Issue every coding session: <em>Done / Next / Blocker</em>. Two weeks later, reading your own log will immediately show where your time went and give you sharp answers for CQ3.1.</p>

<p>Go deeper on team communication in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-1-standup">Agile Teamwork — Lesson 6.1: The 10-minute stand-up</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-4-tu-xa">Lesson 6.4: Remote and asynchronous communication</a>.</p>

<h3>2. The Tasks/Issues Log your lecturer actually grades: complete, live status, linked to MRs</h3>
<p>Open the WDP301 syllabus and look at the deliverables graded at On-going Assessment 1, 2, 3 and Final Presentation: <strong>SRS, SDS, Codes, and Tasks/Issues Log</strong> (plus Release Document at Final). Many students treat the Tasks/Issues Log as an annoying spreadsheet to fabricate at midnight before demo day. In reality, think of it as a <strong>building construction logbook</strong>: if a wall cracks or an inspector asks who poured the concrete on Floor 2, the logbook proves who did the work, when it passed inspection, and which blueprint it matched.</p>

<p>On GitLab, your live <strong>Issue Board</strong> (<code>Plan → Issue boards</code>, which you configured in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>) is the single source of truth. Every card moves left-to-right across four clear columns: <code>To Do</code> → <code>In Progress</code> → <code>In Review</code> → <code>Done</code>. When you export or mirror that log into OneDrive for a submission package, a lecturer-ready <strong>Tasks/Issues Log</strong> must contain these fields:</p>

<table>
  <thead>
    <tr>
      <th>Column / Field</th>
      <th>What must be recorded</th>
      <th>Why lecturers inspect it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Issue ID &amp; Title</strong></td>
      <td>Exact GitLab ID (e.g., <code>#26</code>) and specific verb-led task title matching a single slice.</td>
      <td>Proves work was decomposed into small, verifiable units (≤ 1 day) rather than vague buckets like "do frontend".</td>
    </tr>
    <tr>
      <td><strong>Traceability (UC / BR / Screen)</strong></td>
      <td>Links back to SRS Use Case, Business Rule, or Screen ID (e.g., <code>UC-06 / BR-07 / SCR-06</code>).</td>
      <td>Confirms the team is building what was agreed in SRS/SDS, not random unapproved features.</td>
    </tr>
    <tr>
      <td><strong>Single Assignee</strong></td>
      <td>Exactly <strong>one</strong> student responsible for delivering the task.</td>
      <td>Prevents diffused responsibility ("I thought he was doing it") and anchors individual LOC accountability.</td>
    </tr>
    <tr>
      <td><strong>Estimate (SP / Hours) &amp; Milestone</strong></td>
      <td>Story Points (e.g., <code>3 SP</code>) and target Milestone (<code>Iteration 2 (B19-B30)</code>).</td>
      <td>Powers Burndown and Velocity tracking so progress can be measured objectively.</td>
    </tr>
    <tr>
      <td><strong>Live Status</strong></td>
      <td><code>To Do</code>, <code>In Progress</code>, <code>In Review</code>, or <code>Done</code> — updated on the day work moves.</td>
      <td>Shows whether the team actually tracks progress daily or dumps everything at the last minute.</td>
    </tr>
    <tr>
      <td><strong>Linked MR &amp; Evidence</strong></td>
      <td>Merged GitLab MR (e.g., <code>!19</code> via <code>Closes #26</code> from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>) plus test/screenshot proof.</td>
      <td>Closes the loop between project management and real reviewed code on <code>main</code>. An issue marked <code>Done</code> with no MR is a red flag.</td>
    </tr>
  </tbody>
</table>

<p><strong>What if a bug is found during integration?</strong> Do not hide it in a Zalo chat. Log it as a GitLab Issue with label <code>type::bug</code> (reproduction steps, expected vs actual result, severity — as taught in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>), assign it to the feature owner, and close it through a fix MR. A healthy bug log proves your team actually tested its software before meeting the lecturer.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — creating 20 GitLab Issues and clicking "Close" on all of them in five minutes the night before On-going Assessment.</strong> GitLab automatically records timestamps on every Issue and MR; batch-closing issues at the last minute (such as <code>Created: Oct 14 23:12 — Closed: Oct 14 23:15</code>) with zero comments and zero linked Merge Requests is immediately obvious to a lecturer and signals fabricated process tracking — hurting your CLO4 score far more than having two honestly unfinished issues carried over with a clear explanation. Keep issues updated in real time and let <code>Closes #id</code> on merged MRs do the closing automatically.</p></div>

<p>Related deep dives: <a href="/courses/agile-teamwork/learn?lessonSlug=agl-1-3-kanban">Agile Teamwork — Lesson 1.3: Kanban and workflow visualization</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Lesson 2.4: Operating on a task board (CT Work)</a>.</p>

<h3>3. Burndown charts and Velocity: measuring iteration health with real numbers</h3>
<p>Imagine driving from Hanoi to Da Nang with a fuel gauge and a GPS showing kilometers remaining. Halfway through the trip, you notice your remaining fuel line is dropping slower than your remaining distance — you realize early that you will run short before the mountain pass, so you adjust speed and refuel in time. Without those gauges, you only find out when the engine dies in the middle of nowhere. In an iteration, your <strong>Burndown Chart</strong> is that distance-remaining gauge, and your <strong>Velocity</strong> is your car's real average speed.</p>

<ul>
  <li><strong>Burndown Chart (Remaining Work vs. Time):</strong> The horizontal axis lists the days of the iteration (<code>D00</code> through <code>D10</code>). The vertical axis shows <strong>Remaining Story Points</strong> (or remaining hours). Two lines are plotted: the straight <strong>Ideal Line</strong> sloping down evenly from total committed points to zero, and the <strong>Actual Line</strong> dropping <em>only</em> when an issue truly reaches <strong>Definition of Done</strong> (coded, tested, CI green, reviewed, and merged into <code>main</code>).</li>
  <li><strong>Velocity (Team Delivery Speed):</strong> The total Story Points of issues <em>actually completed to Definition of Done</em> in one iteration. If ClinicBook G03 committed <code>28 SP</code> in Iteration 2 but only <code>22 SP</code> passed review and merged cleanly (while <code>4 SP</code> stayed in progress and <code>2 SP</code> had no merged MR), the real Iteration 2 Velocity is <strong>22 SP</strong> — not 28, and not 24.</li>
</ul>

<p><strong>How to read the 4 classic burndown shapes on Day 5 (before it is too late):</strong></p>

<table>
  <thead>
    <tr>
      <th>Burndown shape</th>
      <th>What it looks like</th>
      <th>Root cause in student teams</th>
      <th>Immediate action to take</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Healthy slope</strong></td>
      <td>Actual line hugs near the ideal diagonal with small daily steps downward.</td>
      <td>Tasks were split small (≤ 1 day), MRs are reviewed promptly, and everyone integrates steadily.</td>
      <td>Keep the cadence; prepare demo seed data by Day 8.</td>
    </tr>
    <tr>
      <td><strong>2. Flat cliff (staircase drop at Day 9–10)</strong></td>
      <td>Actual line stays flat at top for 7–8 days, then crashes down right before review.</td>
      <td>Tasks are too big (e.g., an 8 SP mega-issue), or teammates hoard code locally without opening MRs until the last night.</td>
      <td>Split big issues immediately on Day 5 and mandate opening draft/small MRs every 2 days.</td>
    </tr>
    <tr>
      <td><strong>3. Upward spike mid-iteration</strong></td>
      <td>Actual line rises <em>above</em> the starting total mid-week.</td>
      <td><strong>Scope creep:</strong> new unscheduled features were added mid-iteration without dropping lower-priority items.</td>
      <td>Freeze iteration scope; put newly discovered ideas into the Product Backlog for the next iteration.</td>
    </tr>
    <tr>
      <td><strong>4. Flat gap at the end (never reaches 0)</strong></td>
      <td>Actual line trends smoothly until Day 6, then stalls above zero through Day 10 (just like our ClinicBook G03 demo below!).</td>
      <td>One teammate stopped delivering, an external dependency blocked a slice, or the team over-committed beyond its true velocity.</td>
      <td>Inspect <em>which</em> issues stalled, escalate blockers early, and calibrate next iteration's target to average historical velocity (e.g., Iter 1 = <code>20 SP</code>, Iter 2 = <code>22 SP</code> → target ~<code>21 SP</code> for Iter 3).</td>
    </tr>
  </tbody>
</table>

<p><strong>Two golden rules of Velocity:</strong> First, <strong>never compare Velocity across two different teams</strong> — Team G03's "3 SP" scale is calibrated on their own reference story (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>), whereas Team G07 might call the same work "5 SP". Second, never use Velocity to punish individuals; use it to forecast how much work the team can reliably finish without burning out.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Watermelon Status" (green on the outside, red on the inside).</strong> Students often mark an issue <code>Done</code> on Day 4 because "the code runs on my laptop", even though it has no unit tests, no Merge Request, and has not been integrated with the frontend. The burndown chart looks gloriously green all week — until Day 9 when merging breaks three routes and nothing works for the demo. Enforce one strict rule: <strong>zero Story Points burn down until the MR is merged into <code>main</code> with green CI</strong>.</p></div>

<p>Explore Scrum events and progress reporting further in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-1-2-scrum">Agile Teamwork — Lesson 1.2: Scrum events and artifacts</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-3-bao-cao">Lesson 6.3: Reporting progress and risks</a>.</p>

<h3>4. The 45-minute Iteration Review (On-going Assessment): preparing the demo and who says what (CQ7.1)</h3>
<p>In FLM WDP301, each of the three <strong>On-going Assessments</strong> (20% of your final grade each, condition &gt; 0) gives your team <strong>45 minutes</strong> to present your working increment, documents (SRS, SDS, Codes, Tasks/Issues Log), and individual LOC evidence (target <strong>180 rated LOC</strong> per student per iteration). Think of the Iteration Review like serving a hot tasting course to a head chef: do <em>not</em> spend twenty minutes reading bullet points from a PowerPoint slide describing how delicious the dish would be in theory — put the working application on screen early and walk through real user journeys.</p>

<p>Directly answering <strong>CQ7.1</strong> (<em>"Which screens/features are done and ready to demo?"</em>), FLM sets the total slot at 45 minutes per team; the four-block breakdown below is a <strong>recommended choreography</strong> (not an official FLM rule) so you never run out of time before showing your best work:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">00–05 min · Context &amp; Log</span><span class="lz-v">Team Lead states the Iteration Goal, compares Committed vs. Verified Done issues (CQ7.1) right on the GitLab Milestone / Tasks Log, and transparently notes any carried-over item and why.</span></div>
  <div class="lz-layer"><span class="lz-k">05–23 min · Live End-to-End Demo (18 min)</span><span class="lz-v">Demo on <strong>one main laptop</strong> following a continuous user story of merged features (e.g., Patient logs in → picks a 30-min slot → books appointment → triggers <code>BR-01</code> duplicate guard → Staff/Doctor filters queue on <code>SCR-07</code>). Only demo what is actually merged on <code>main</code> — here, the <code>BR-07</code> cancellation cutoff (<code>#26</code>) is verified via service unit tests (<code>server/tests/cancel.test.mjs</code>) in the Tech/Test block because the cancel API route and <code>#29</code> UI are not merged yet.</span></div>
  <div class="lz-layer"><span class="lz-k">23–30 min · Tech, Test &amp; Evidence</span><span class="lz-v">Briefly show updated SDS/API contract, run automated tests (<code>node --test</code>, executing <code>booking.test.mjs</code> and <code>cancel.test.mjs</code> for the <code>BR-07</code> 119/120-min service boundary cases) or show green GitLab CI pipeline, and present each member's merged MRs and LOC claim sheet.</span></div>
  <div class="lz-layer"><span class="lz-k">30–45 min · Individual Q&amp;A &amp; Feedback</span><span class="lz-v">Lecturer probes individual members on code, business rules, Git history, and design trade-offs. One designated note-taker writes down every piece of lecturer feedback directly into GitLab Issues for the next iteration.</span></div>
</div>

<h4>Choreography table: "Who says what?" for ClinicBook G03 (Iteration 2)</h4>
<p>Nothing wastes precious demo minutes faster than five students unplugging HDMI cables, logging in and out of five laptops, and whispering "whose turn is it now?". Assign exact roles and hand-offs inside the <code>00–23′</code> intro + live-demo window at least one day ahead (leaving <code>23–30′</code> cleanly for Tech/Tests and <code>30–45′</code> for Q&amp;A):</p>

<table>
  <thead>
    <tr>
      <th>Member</th>
      <th>Segment &amp; time</th>
      <th>Screens / Flows owned (CQ7.1)</th>
      <th>Key technical proof ready to show if asked</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Dev A (Leader)</strong></td>
      <td>00–05′ Intro + 05–08′ Booking API flow</td>
      <td>GitLab Milestone, Burndown, Create Booking happy path &amp; doctor list API (<code>#23</code>, <code>#28</code>)</td>
      <td><code>appointments.route.mjs</code>, merged MRs <code>!16</code> &amp; <code>!21</code>, Postman <code>201</code>/<code>409</code> response</td>
    </tr>
    <tr>
      <td><strong>Dev B (BA/Dev)</strong></td>
      <td>08–12′ Business rules ("the gem")</td>
      <td>Live duplicate-slot rejection (<code>BR-01</code>, <code>#22</code>) &amp; walkthrough of <code>BR-07</code> 120-min cancel service rule (<code>#26</code>, verified via service unit tests — no cancel UI demoed yet)</td>
      <td><code>booking-rules.mjs</code> (<code>SLOT_ALREADY_BOOKED</code>), <code>cancel.service.mjs</code> &amp; <code>cancel.test.mjs</code> (119-min <code>TOO_LATE_TO_CANCEL</code> vs 120-min <code>ok</code>)</td>
    </tr>
    <tr>
      <td><strong>Dev C (BE Lead)</strong></td>
      <td>12–16′ Schedule engine (+ leads 23–30′ Tech/Tests)</td>
      <td>30-min doctor slot generator (<code>BR-06</code>, <code>#21</code>) &amp; live <code>node --test</code> run (<code>#25</code>, <code>#26</code>) in the <code>23–30′</code> block</td>
      <td><code>schedule.service.mjs</code>, <code>booking.test.mjs</code>, <code>cancel.test.mjs</code>, GitLab CI green log</td>
    </tr>
    <tr>
      <td><strong>Dev D (FE/QA)</strong></td>
      <td>16–20′ React booking &amp; queue screens</td>
      <td><code>BookingSummary</code> (<code>SCR-04</code>, <code>#24</code>) &amp; <code>DoctorQueuePage</code> status filter + empty state (<code>SCR-07</code>, <code>#27</code>)</td>
      <td>React state/API calls, DevTools Network tab, empty-state handling</td>
    </tr>
    <tr>
      <td><strong>Dev E (Doc/Dev)</strong></td>
      <td><em>(Reserved slot if active)</em> 20–23′ Patient history &amp; Admin widget</td>
      <td>Only screens actually merged to <code>main</code> (omitted in Iteration 2 because <code>#29</code> &amp; <code>#30</code> are unmerged — use as buffer; never pretend an unmerged branch works)</td>
      <td>Honest status report if incomplete — never fabricate fake UI screenshots</td>
    </tr>
  </tbody>
</table>

<p><strong>The T-24h Demo Freeze Rule:</strong> Freeze <code>main</code> <strong>24 hours before</strong> your On-going Assessment. Use the final evening strictly for seeding realistic test accounts (patient, doctor, admin), rehearsing once with a stopwatch so your <strong>intro + 18-minute live demo finish before minute 23</strong> (and Tech/Tests finish before minute 30), verifying the app runs cleanly on both a primary laptop and a backup laptop, and recording a 5-minute backup screen video in case campus Wi-Fi drops. <strong>Never push "one quick refactor" 15 minutes before walking into the classroom.</strong> (For the full 45-minute <em>Final Project Presentation</em> in front of a panel of ≥ 2 lecturers, including Release Document and defense bank, see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-3-bao-ve-iteration-cuoi">Lesson 7.3</a>.)</p>

<p><strong>Solo Mode:</strong> Record a single uninterrupted 6-minute screen-capture video walking through your Tasks/Issues Log, live end-to-end app flow, and <code>node --test</code> output. Watch it back critically: anywhere you stumble or fumble for test data is a rough edge to polish.</p>

<h3>5. Retrospective (Start / Stop / Continue) and Meeting Minutes (CQ18.2)</h3>
<p>Immediately after the Iteration Review — while memories are still fresh — the team holds a 30-minute <strong>Retrospective (Retro)</strong>. Think of a football squad reviewing match video on Monday morning: the goal is not to point fingers and yell at the goalkeeper; the goal is to spot <em>why</em> the defense left the right flank open and fix the formation before next weekend's match. This habit directly answers <strong>CQ18.2</strong> (self-assessment) and prepares your reflections for <strong>CQ18.3</strong> (lessons learned).</p>

<h4>The Start / Stop / Continue framework (applied to ClinicBook G03)</h4>
<p>You do not need expensive retrospective software. Open a shared document or whiteboard divided into three columns, give everyone five quiet minutes to write concrete observations backed by facts, then vote on the top <strong>1 to 3 action items</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Column</th>
      <th>Question to ask</th>
      <th>Concrete ClinicBook G03 examples (after Iteration 2)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>START</strong> (Begin doing)</td>
      <td>What new habit will prevent our biggest headache next iteration?</td>
      <td>1. Review every open MR within 24 hours so work never piles up on Day 9.<br>2. Run our Burndown &amp; Git Audit scripts every Day 5 evening to spot stalled tasks early.</td>
    </tr>
    <tr>
      <td><strong>STOP</strong> (Quit doing)</td>
      <td>What bad habit wasted time or created risk?</td>
      <td>1. Stop posting vague stand-up updates like "still coding" without Issue IDs or blockers.<br>2. Stop manually dragging Issues to <code>Done</code> without a merged MR.</td>
    </tr>
    <tr>
      <td><strong>CONTINUE</strong> (Keep doing)</td>
      <td>What worked well that we must protect?</td>
      <td>1. Keep slicing features vertically so every member understands API + UI + tests.<br>2. Keep GitLab CI + Review Bot blocking stray <code>console.log</code> and hardcoded secrets.</td>
    </tr>
  </tbody>
</table>

<p><strong>The 1–3 Action Item Rule:</strong> A retrospective that ends with twelve vague wishes (<em>"everyone work harder"</em>, <em>"communicate better"</em>) changes nothing. Pick at most <strong>three concrete, testable experiments</strong> for the next iteration, and give every single one an <strong>Owner</strong> and a <strong>Check Date</strong>. Start the next retro by checking whether those three actions actually happened.</p>

<h4>Meeting Minutes (MoM): turning spoken agreements into written proof</h4>
<p>In a team of five students, verbal agreements evaporate within 48 hours ("I never agreed to finish the patient history screen by Friday!"). Keeping concise <strong>Meeting Minutes (MoM)</strong> in your shared OneDrive folder (<code>OneDrive/G03/Meeting-Minutes/</code>) takes five minutes and protects everyone. Every MoM needs six crisp parts: (1) <strong>Date, time &amp; meeting purpose</strong>, (2) <strong>Attendees &amp; absentees</strong> (noting whether absence was excused or unannounced), (3) <strong>Summary of review/discussion</strong>, (4) <strong>Decisions locked in</strong>, (5) an <strong>Action Items table</strong> (Task · Owner · Deadline · Linked GitLab Issue), and (6) <strong>Member confirmation</strong> (a thumbs-up or reply in chat logged in the minutes). You will find a full ready-to-copy template in Section 8.</p>

<p>Go deeper in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-2-planning-retro">Agile Teamwork — Lesson 6.2: Planning and retros that actually change something</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-11-3-mui-gio-hop">Lesson 11.3: Meeting minutes and written confirmations</a>.</p>

<h3>6. Handling non-contributing teammates, fair contribution, individual LOC &amp; the "Git gaming" angle</h3>
<p>Now let us address the elephant in almost every university project room: <strong>what do you do when one teammate stops showing up, misses stand-ups, pushes zero code for nine days, or turns hostile when reminded?</strong> Because your FLM team is assigned by the lecturer (4–6 members), you cannot simply kick someone out on Zalo — and pretending the problem does not exist will sink the rest of the group.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-4-sprint-va-nhom-a2.webp" alt="Illustration showing an unbalanced rowing boat with one empty seat on the left, and a team leader calmly reviewing transparent timeline evidence and a balance scale with a mentor on the right"></p>

<h4>The 4-step Evidence-Based Escalation Ladder</h4>
<p>Handle difficult or non-contributing teammates calmly, professionally, and <strong>with objective paper trails</strong> — never through emotional fights in group chat:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Private 1-on-1 check-in (within 48h of a missed milestone)</div><div class="lz-nsub">Message the teammate privately without accusing them: ask if they are stuck technically (React/Express/Git) or facing a personal issue. Offer a 30-minute pair-programming session or split their task smaller.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Written, time-boxed commitment on GitLab &amp; Meeting Minutes</div><div class="lz-nsub">If silence or missed deadlines repeat, assign one concrete small GitLab Issue with a clear 48-hour deadline, confirm it in the team channel, and record it in the Meeting Minutes (including if they skip the meeting).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Compile objective evidence (zero personal attacks)</div><div class="lz-nsub">Gather facts only: GitLab Issue history (assigned vs. merged MRs), <code>git log</code> contribution audit (filtering out lockfile/vendor noise), attendance logs from Meeting Minutes, and timestamps of reminder messages.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Escalate to your lecturer EARLY (Week 3–4 / On-going 1)</div><div class="lz-nsub">Email or meet the lecturer using your <code>@fpt.edu.vn</code> account right after the first warning signs — never wait until Week 9. Present the facts calmly and propose how the remaining members will safeguard the core features.</div></div></div>
</div>

<h4>Fair contribution and individual LOC (FLM 180 / 720 rated LOC)</h4>
<p>Revisit the exact FLM grading rules from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>: to achieve maximum LOC score, each student targets <strong>180 rated LOC</strong> per On-going Assessment and <strong>720 rated LOC</strong> at the Final Project Presentation. Crucially, FLM evaluates LOC based on <strong>complexity and quality</strong> of the screens/features (plus practicality at Final) — <em>not</em> raw physical line count. Because detailed LOC conversion rubrics vary by class, always ask your lecturer for your class's exact rating table and never assume raw lines equal rated LOC.</p>

<p>To keep contribution fair across all five teammates, divide work by <strong>vertical slices</strong> (each member owns at least one complete slice: schema/service → API endpoint → React screen → tests) instead of sticking one student purely on Word docs and PowerPoint slides. That way every active student has verifiable MRs, fair rated LOC, and real code they can defend in individual Q&amp;A.</p>

<h4>The Adversarial Angle: 3 ways people try to "game" Git &amp; LOC — and how they get caught</h4>
<p>Just like security bugs in code, team tracking also has "bad actors" who try to fake contribution right before assessment. Recognize these three tactics immediately:</p>
<ol>
  <li><strong>Commit-stuffing &amp; Lockfile/Vendor inflation:</strong> A non-contributing member stays silent for nine days, then on Day 10 at 23:45 commits <code>package-lock.json</code>, a downloaded third-party template bundle (<code>vendor/*.min.js</code>), or twenty trivial whitespace edits so GitLab's raw "+Lines" counter looks huge. <em>Defense:</em> Inspect <strong>Active Days</strong> and filter out lockfiles/vendor/generated paths — our Node.js script in Section 7 exposes this in one second.</li>
  <li><strong>Author-spoofing &amp; "Ghost-coding" (standing in for someone else):</strong> Because Git lets anyone set arbitrary <code>git config user.name</code> and <code>user.email</code> locally, a teammate could push someone else's code under their own name (or have a friend outside the team write it). <em>Defense:</em> Require everyone to commit with their verified <code>@fpt.edu.vn</code> email, review every MR before merge, and — in professional repos — sign commits with SSH/GPG keys (see <a href="/courses/git/learn?lessonSlug=git-12-2-ky-commit">Git Course — Lesson 12.2: Signing commits</a>). At FPTU, individual Q&amp;A immediately exposes anyone who cannot explain their own code — and remember FLM strictly requires <strong>no cheating</strong> to qualify for the Final Presentation.</li>
  <li><strong>"Burying the free-rider" (silently covering up):</strong> Out of friendship or fear of conflict, the team quietly finishes the free-rider's features and puts their name on the slide deck. <em>Defense:</em> Never cover up! During the 45-minute defense, when the lecturer asks that student to trace a route or modify a validation rule live, the cover-up collapses and risks everyone's credibility. Transparent early reporting protects both the hardworking teammates and the integrity of the project.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — staying silent and "carrying the team" until Week 9, then complaining to the lecturer the night before Final Presentation.</strong> If you never documented missed commitments in Meeting Minutes and never informed the lecturer during On-going 1 or 2, the lecturer has little process evidence to intervene fairly at the last hour — meanwhile your hardworking teammates are exhausted and your core features suffered. Escalate early, politely, and strictly with facts.</p></div>

<p>For practical scripts on difficult conversations and early escalation (including Japanese <em>Hourensou</em> reporting used at FPT Software), see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-5-thanh-vien">Agile Teamwork — Lesson 6.5: When a teammate is late, silent, or in conflict</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">Lesson 9.7: Daily/weekly reports and Hourensou</a>.</p>

<h3>7. Hands-on demo (real execution): Node.js scripts for Burndown, Velocity &amp; git log contribution audit</h3>
<p>Instead of guessing whether your iteration is on track or arguing emotionally about who worked hard, let's build and run a real, zero-dependency <strong>Iteration Telemetry &amp; Contribution Audit Toolkit</strong> in Node.js (compatible with Node 22 LTS) on a real temporary Git repository simulating 10 days of <strong>ClinicBook G03 — Iteration 2</strong>.</p>

<h4>Step A — Simulate a realistic 10-day Iteration 2 Git repository</h4>
<p>Save the complete script below as <code>01-tao-repo-iteration.sh</code> (stored in the lesson workspace at <code>chay/wdp301-d6-4-sprint-va-nhom/01-tao-repo-iteration.sh</code>). Because it resolves <code>BASE_DIR</code> via <code>dirname "$0"</code>, running <code>bash 01-tao-repo-iteration.sh</code> creates a fresh temporary repository in <code>repo-demo/</code> right beside the script regardless of which folder you run it from. It uses fake identities (<code>Dev A</code>..<code>Dev E</code>, <code>@example.com</code>) and fixed commit timestamps from Day 1 (<code>2026-10-05</code>) to Day 10 (<code>2026-10-14</code>): Dev A, B, C, and D commit steadily with Conventional Commits linked to Issues <code>#21..#28</code> (including <code>server/tests/booking.test.mjs</code> in <code>#25</code> and <code>server/tests/cancel.test.mjs</code> testing the 119/120-min <code>BR-07</code> cutoff in <code>#26</code> — you can run <code>cd repo-demo &amp;&amp; node --test</code> right after), whereas Dev E disappears until Day 10 at 23:42 and dumps a downloaded <code>client/vendor/copied-theme.min.js</code> bundle plus <code>package-lock.json</code> and a blank space into <code>README.md</code>:</p>

<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
REPO_DIR="$BASE_DIR/repo-demo"

rm -rf "$REPO_DIR"
mkdir -p "$REPO_DIR"
cd "$REPO_DIR"

git -c init.defaultBranch=main init -q

commit_as() {
  local name="$1"
  local email="$2"
  local date_iso="$3"
  local msg="$4"
  git add -A
  GIT_AUTHOR_DATE="$date_iso" GIT_COMMITTER_DATE="$date_iso" &#92;
    git -c user.name="$name" -c user.email="$email" &#92;
    commit -q -m "$msg"
}

mkdir -p server/services server/routes server/tests client/src/pages client/vendor docs

cat &lt;&lt;'EOF' &gt; README.md
# ClinicBook (Team G03) — Iteration 2 Demo Repository
MERN clinic appointment booking system.
EOF
commit_as "Dev A" "dev.a@example.com" "2026-10-05T09:00:00+07:00" "chore(init): initialize Iteration 2 baseline for ClinicBook G03"

<span class="tok-comment"># Day 1 — Dev C sets up doctor schedule service</span>
cat &lt;&lt;'EOF' &gt; server/services/schedule.service.mjs
export function generateTimeSlots(startHour, endHour, stepMinutes = 30) {
  const slots = [];
  for (let m = startHour * 60; m &lt; endHour * 60; m += stepMinutes) {
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    slots.push(&#96;&#36;{hh}:&#36;{mm}&#96;);
  }
  return slots;
}
EOF
commit_as "Dev C" "dev.c@example.com" "2026-10-05T15:30:00+07:00" "feat(schedule): generate 30-min doctor slots (#21)"

<span class="tok-comment"># Day 2 — Dev B adds booking validation rule BR-01</span>
cat &lt;&lt;'EOF' &gt; server/services/booking-rules.mjs
export function validateBookingSlot(existingSlots, requestedSlot) {
  if (!requestedSlot || typeof requestedSlot !== 'string') {
    return { ok: false, code: 'INVALID_SLOT' };
  }
  if (existingSlots.includes(requestedSlot)) {
    return { ok: false, code: 'SLOT_ALREADY_BOOKED' };
  }
  return { ok: true };
}
EOF
commit_as "Dev B" "dev.b@example.com" "2026-10-06T10:15:00+07:00" "feat(booking): prevent double booking per doctor slot (#22)"

<span class="tok-comment"># Day 3 — Dev A adds appointment route + controller wiring</span>
cat &lt;&lt;'EOF' &gt; server/routes/appointments.route.mjs
import { validateBookingSlot } from '../services/booking-rules.mjs';

export function handleCreateBooking(store, payload) {
  const existing = store.filter((x) =&gt; x.doctorId === payload.doctorId).map((x) =&gt; x.slot);
  const check = validateBookingSlot(existing, payload.slot);
  if (!check.ok) return { status: 409, body: check };
  const record = { id: &#96;apt-&#36;{store.length + 1}&#96;, ...payload, status: 'BOOKED' };
  store.push(record);
  return { status: 201, body: { ok: true, data: record } };
}
EOF
commit_as "Dev A" "dev.a@example.com" "2026-10-07T14:20:00+07:00" "feat(api): add create booking handler with conflict guard (#23)"

<span class="tok-comment"># Day 4 — Dev D builds React booking form component</span>
cat &lt;&lt;'EOF' &gt; client/src/pages/BookingPage.jsx
export function BookingSummary({ doctorName, slot, onConfirm }) {
  return {
    heading: &#96;Book appointment with &#36;{doctorName}&#96;,
    selectedSlot: slot,
    canSubmit: Boolean(doctorName &amp;&amp; slot &amp;&amp; typeof onConfirm === 'function'),
  };
}
EOF
commit_as "Dev D" "dev.d@example.com" "2026-10-08T16:10:00+07:00" "feat(ui): create BookingSummary view component (#24)"

<span class="tok-comment"># Day 5 — Dev C adds unit tests for schedule &amp; booking</span>
cat &lt;&lt;'EOF' &gt; server/tests/booking.test.mjs
import assert from 'node:assert/strict';
import { generateTimeSlots } from '../services/schedule.service.mjs';
import { validateBookingSlot } from '../services/booking-rules.mjs';

assert.equal(generateTimeSlots(8, 10, 30).length, 4);
assert.equal(validateBookingSlot(['08:30'], '08:30').ok, false);
assert.equal(validateBookingSlot(['08:30'], '09:00').ok, true);
EOF
commit_as "Dev C" "dev.c@example.com" "2026-10-09T11:40:00+07:00" "test(booking): cover slot generation and duplicate guard (#25)"

<span class="tok-comment"># Day 6 — Dev B adds cancellation rule BR-07 + boundary unit tests</span>
cat &lt;&lt;'EOF' &gt; server/services/cancel.service.mjs
export const CANCEL_MIN_BEFORE_MIN = 120;

export function canCancelAppointment(startMs, nowMs, status) {
  if (status !== 'BOOKED') return { ok: false, code: 'INVALID_STATUS' };
  const diffMinutes = (startMs - nowMs) / 60000;
  if (diffMinutes &lt; CANCEL_MIN_BEFORE_MIN) {
    return { ok: false, code: 'TOO_LATE_TO_CANCEL' };
  }
  return { ok: true };
}
EOF

cat &lt;&lt;'EOF' &gt; server/tests/cancel.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { canCancelAppointment } from '../services/cancel.service.mjs';

const START_MS = Date.parse('2026-10-15T10:00:00Z');

test('BR-07 rejects cancellation at 119 minutes before start', () =&gt; {
  const res = canCancelAppointment(START_MS, START_MS - 119 * 60000, 'BOOKED');
  assert.deepEqual(res, { ok: false, code: 'TOO_LATE_TO_CANCEL' });
});

test('BR-07 allows cancellation at 120 minutes before start', () =&gt; {
  const res = canCancelAppointment(START_MS, START_MS - 120 * 60000, 'BOOKED');
  assert.deepEqual(res, { ok: true });
});
EOF
commit_as "Dev B" "dev.b@example.com" "2026-10-10T17:05:00+07:00" "feat(cancel): enforce 120-min BR-07 cancellation cutoff with tests (#26)"

<span class="tok-comment"># Day 7 — Dev D adds doctor dashboard filter UI</span>
cat &lt;&lt;'EOF' &gt; client/src/pages/DoctorQueuePage.jsx
export function filterQueueByStatus(appointments, statusFilter) {
  if (!statusFilter || statusFilter === 'ALL') return appointments;
  return appointments.filter((item) =&gt; item.status === statusFilter);
}
EOF
commit_as "Dev D" "dev.d@example.com" "2026-10-11T15:00:00+07:00" "feat(ui): filter doctor queue by status (#27)"

<span class="tok-comment"># Day 8 — Dev A adds status transition + stand-up integration fix</span>
cat &lt;&lt;'EOF' &gt;&gt; server/routes/appointments.route.mjs

export function handleListByDoctor(store, doctorId) {
  return {
    status: 200,
    body: { ok: true, items: store.filter((x) =&gt; x.doctorId === doctorId) },
  };
}
EOF
commit_as "Dev A" "dev.a@example.com" "2026-10-12T10:30:00+07:00" "feat(api): add doctor appointment listing endpoint (#28)"

<span class="tok-comment"># Day 9 — Dev D adds queue UI empty-state helper + Dev B updates API docs</span>
cat &lt;&lt;'EOF' &gt;&gt; client/src/pages/DoctorQueuePage.jsx

export function buildEmptyQueueMessage(statusFilter) {
  return statusFilter === 'ALL'
    ? 'No appointments scheduled today.'
    : &#96;No appointments in status &#36;{statusFilter}.&#96;;
}
EOF
commit_as "Dev D" "dev.d@example.com" "2026-10-13T16:45:00+07:00" "fix(ui): show clear empty state on doctor queue (#27)"

cat &lt;&lt;'EOF' &gt; docs/api-contract-iter2.md
# Iteration 2 API Contract
- POST /api/v1/appointments -&gt; 201 / 409 SLOT_ALREADY_BOOKED
- GET /api/v1/appointments?doctorId=... -&gt; 200
- PATCH /api/v1/appointments/:id/cancel -&gt; 200 / 409 TOO_LATE_TO_CANCEL (planned for Iter 3; BR-07 service rule ready in #26)
EOF
commit_as "Dev B" "dev.b@example.com" "2026-10-13T18:10:00+07:00" "docs(api): sync Iteration 2 endpoints for review demo (#28)"

<span class="tok-comment"># Day 10 (night before review!) — Dev E suddenly dumps a huge vendor template + lockfile noise</span>
{
  echo "// Downloaded third-party template bundle (not written by student)"
  for i in $(seq 1 120); do
    echo "export const unusedTemplateRow_&#36;{i} = 'clinic-theme-padding-&#36;{i}';"
  done
} &gt; client/vendor/copied-theme.min.js

{
  echo "{"
  echo '  "name": "clinicbook-demo",'
  echo '  "lockfileVersion": 3,'
  for i in $(seq 1 80); do
    echo "  &#92;"pkg-&#36;{i}&#92;": &#92;"1.0.&#36;{i}&#92;","
  done
  echo '  "pkg-final": "1.0.0"'
  echo "}"
} &gt; package-lock.json

commit_as "Dev E" "dev.e@example.com" "2026-10-14T23:42:00+07:00" "update code"

echo " " &gt;&gt; README.md
commit_as "Dev E" "dev.e@example.com" "2026-10-14T23:48:00+07:00" "fix readme"

echo "=== ClinicBook G03 — Iteration 2 Git History (10 days) ==="
git log --date=short --format="%h %ad  %&lt;(6)%an  %s" --reverse</code></pre>

<div class="out">=== ClinicBook G03 — Iteration 2 Git History (10 days) ===
b42ece5 2026-10-05  Dev A   chore(init): initialize Iteration 2 baseline for ClinicBook G03
bb9579e 2026-10-05  Dev C   feat(schedule): generate 30-min doctor slots (#21)
a833577 2026-10-06  Dev B   feat(booking): prevent double booking per doctor slot (#22)
7ad0b64 2026-10-07  Dev A   feat(api): add create booking handler with conflict guard (#23)
be59714 2026-10-08  Dev D   feat(ui): create BookingSummary view component (#24)
b7fa0a0 2026-10-09  Dev C   test(booking): cover slot generation and duplicate guard (#25)
65509dd 2026-10-10  Dev B   feat(cancel): enforce 120-min BR-07 cancellation cutoff with tests (#26)
1cc0b67 2026-10-11  Dev D   feat(ui): filter doctor queue by status (#27)
4a191bd 2026-10-12  Dev A   feat(api): add doctor appointment listing endpoint (#28)
ffc3cea 2026-10-13  Dev D   fix(ui): show clear empty state on doctor queue (#27)
f71541b 2026-10-13  Dev B   docs(api): sync Iteration 2 endpoints for review demo (#28)
c35647f 2026-10-14  Dev E   update code
d1f71b5 2026-10-14  Dev E   fix readme</div>

<h4>Step B — Compute Burndown, Velocity &amp; Tasks/Issues Log hygiene with Node.js</h4>
<p>First, save the complete ClinicBook G03 Iteration 2 data below as <code>iteration2-issues.json</code> in the same folder as your scripts:</p>

<pre><code class="language-json">{
  "project": "ClinicBook — Dat lich kham phong kham (Nhom G03)",
  "milestone": "Iteration 2 (B19-B30)",
  "totalDays": 10,
  "previousVelocities": [20],
  "issues": [
    {
      "id": 21,
      "title": "Generate 30-min doctor schedule slots (BR-06)",
      "assignee": "Dev C",
      "points": 3,
      "status": "Done",
      "mrId": "!14",
      "closedDay": 1
    },
    {
      "id": 22,
      "title": "Prevent double booking per doctor slot (BR-01)",
      "assignee": "Dev B",
      "points": 3,
      "status": "Done",
      "mrId": "!15",
      "closedDay": 2
    },
    {
      "id": 23,
      "title": "POST /api/v1/appointments with conflict guard",
      "assignee": "Dev A",
      "points": 3,
      "status": "Done",
      "mrId": "!16",
      "closedDay": 3
    },
    {
      "id": 24,
      "title": "React BookingSummary view &amp; slot selector",
      "assignee": "Dev D",
      "points": 3,
      "status": "Done",
      "mrId": "!17",
      "closedDay": 4
    },
    {
      "id": 25,
      "title": "Unit tests for schedule &amp; duplicate guard",
      "assignee": "Dev C",
      "points": 2,
      "status": "Done",
      "mrId": "!18",
      "closedDay": 5
    },
    {
      "id": 26,
      "title": "Enforce 120-min cancellation cutoff (BR-07)",
      "assignee": "Dev B",
      "points": 3,
      "status": "Done",
      "mrId": "!19",
      "closedDay": 6
    },
    {
      "id": 27,
      "title": "Doctor queue page with status filter &amp; empty state",
      "assignee": "Dev D",
      "points": 3,
      "status": "Done",
      "mrId": "!20",
      "closedDay": 9
    },
    {
      "id": 28,
      "title": "GET /api/v1/appointments by doctor + API docs",
      "assignee": "Dev A",
      "points": 2,
      "status": "Done",
      "mrId": "!21",
      "closedDay": 8
    },
    {
      "id": 29,
      "title": "Patient appointment list &amp; detail cancel UI (SCR-05, SCR-06)",
      "assignee": "Dev E",
      "points": 4,
      "status": "In Progress",
      "mrId": null,
      "closedDay": null
    },
    {
      "id": 30,
      "title": "Admin weekly shift summary widget (SCR-10)",
      "assignee": "Dev E",
      "points": 2,
      "status": "Done",
      "mrId": null,
      "closedDay": 10
    }
  ]
}</code></pre>

<p>Next, save and run <code>02-tinh-burndown-va-velocity.mjs</code>, which reads <code>iteration2-issues.json</code> from the same folder (or any JSON path passed via CLI argument <code>process.argv[2]</code>). Notice the strict Definition of Done guard: an issue only burns down Story Points and counts toward Velocity if <code>status === 'Done'</code> <strong>AND</strong> <code>mrId</code> is present. Issue <code>#30</code> — which Dev E clicked "Done" manually with no MR — is automatically caught and excluded:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d6-4-sprint-va-nhom/02-tinh-burndown-va-velocity.mjs</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, 'iteration2-issues.json');
const sprint = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const totalPoints = sprint.issues.reduce((sum, item) =&gt; sum + item.points, 0);
const hygieneWarnings = [];

<span class="tok-comment">// Only count as truly Done (Definition of Done) when status === 'Done' AND a merged MR is linked.</span>
const verifiedDone = [];
for (const issue of sprint.issues) {
  if (issue.status === 'Done' &amp;&amp; !issue.mrId) {
    hygieneWarnings.push(
      &#96;[NO_LINKED_MR] Issue #&#36;{issue.id} (&#36;{issue.assignee}, &#36;{issue.points} SP) marked Done without a merged MR -&gt; excluded from Velocity.&#96;
    );
  } else if (issue.status === 'Done' &amp;&amp; issue.mrId) {
    verifiedDone.push(issue);
  } else {
    hygieneWarnings.push(
      &#96;[UNFINISHED] Issue #&#36;{issue.id} (&#36;{issue.assignee}, &#36;{issue.points} SP) still "&#36;{issue.status}" at Day &#36;{sprint.totalDays} -&gt; carry over to next iteration.&#96;
    );
  }
}

console.log(&#96;=== BURNDOWN &amp; VELOCITY REPORT: &#36;{sprint.project} ===&#96;);
console.log(&#96;Milestone: &#36;{sprint.milestone} | Committed: &#36;{totalPoints} SP | Duration: &#36;{sprint.totalDays} days&#92;n&#96;);
console.log('Day | Ideal | Actual | Delta | Progress (Remaining SP)');
console.log('----+-------+--------+-------+-------------------------');

for (let day = 0; day &lt;= sprint.totalDays; day++) {
  const ideal = Number((totalPoints * (1 - day / sprint.totalDays)).toFixed(1));
  const burned = verifiedDone
    .filter((item) =&gt; item.closedDay !== null &amp;&amp; item.closedDay &lt;= day)
    .reduce((sum, item) =&gt; sum + item.points, 0);
  const actual = totalPoints - burned;
  const delta = Number((actual - ideal).toFixed(1));
  const barLen = Math.round((actual / totalPoints) * 20);
  const bar = '#'.repeat(barLen) + '.'.repeat(20 - barLen);
  const sign = delta &gt; 0 ? &#96;+&#36;{delta.toFixed(1)}&#96; : delta.toFixed(1);
  console.log(
    &#96;D&#36;{String(day).padStart(2, '0')} | &#36;{ideal.toFixed(1).padStart(5)} | &#36;{String(actual).padStart(6)} | &#36;{sign.padStart(5)} | [&#36;{bar}]&#96;
  );
}

const iter2Velocity = verifiedDone.reduce((sum, item) =&gt; sum + item.points, 0);
const allVelocities = [...sprint.previousVelocities, iter2Velocity];
const avgVelocity = (allVelocities.reduce((a, b) =&gt; a + b, 0) / allVelocities.length).toFixed(1);

console.log('&#92;n=== VELOCITY SUMMARY ===');
console.log(&#96;Verified Done (status=Done + linked MR): &#36;{iter2Velocity}/&#36;{totalPoints} SP (&#36;{verifiedDone.length}/&#36;{sprint.issues.length} issues)&#96;);
console.log(&#96;Historical velocities: &#36;{allVelocities.join(' -&gt; ')} SP | Recommended Iteration 3 target: ~&#36;{avgVelocity} SP&#96;);

console.log('&#92;n=== TASKS/ISSUES LOG HYGIENE AUDIT ===');
for (const w of hygieneWarnings) {
  console.log(&#96;- &#36;{w}&#96;);
}</code></pre>

<div class="out">=== BURNDOWN &amp; VELOCITY REPORT: ClinicBook — Dat lich kham phong kham (Nhom G03) ===
Milestone: Iteration 2 (B19-B30) | Committed: 28 SP | Duration: 10 days

Day | Ideal | Actual | Delta | Progress (Remaining SP)
----+-------+--------+-------+-------------------------
D00 |  28.0 |     28 |   0.0 | [####################]
D01 |  25.2 |     25 |  -0.2 | [##################..]
D02 |  22.4 |     22 |  -0.4 | [################....]
D03 |  19.6 |     19 |  -0.6 | [##############......]
D04 |  16.8 |     16 |  -0.8 | [###########.........]
D05 |  14.0 |     14 |   0.0 | [##########..........]
D06 |  11.2 |     11 |  -0.2 | [########............]
D07 |   8.4 |     11 |  +2.6 | [########............]
D08 |   5.6 |      9 |  +3.4 | [######..............]
D09 |   2.8 |      6 |  +3.2 | [####................]
D10 |   0.0 |      6 |  +6.0 | [####................]

=== VELOCITY SUMMARY ===
Verified Done (status=Done + linked MR): 22/28 SP (8/10 issues)
Historical velocities: 20 -&gt; 22 SP | Recommended Iteration 3 target: ~21.0 SP

=== TASKS/ISSUES LOG HYGIENE AUDIT ===
- [UNFINISHED] Issue #29 (Dev E, 4 SP) still "In Progress" at Day 10 -&gt; carry over to next iteration.
- [NO_LINKED_MR] Issue #30 (Dev E, 2 SP) marked Done without a merged MR -&gt; excluded from Velocity.</div>

<p>Read that output like an engineering manager: from <code>D00</code> to <code>D06</code>, the team tracked the ideal slope tightly (<code>Delta</code> hovered near <code>0</code>). On <code>D07</code>, remaining work stalled at <code>+2.6 SP</code> behind schedule and finished <code>+6.0 SP</code> short — pointing directly at <code>#29</code> (unfinished) and <code>#30</code> (closed manually without an MR). Now the team knows two actionable facts for Iteration 3: target around <code>~21 SP</code> based on real historical velocity (<code>20 -&gt; 22 SP</code>), and audit why 6 SP assigned to Dev E never merged.</p>

<h4>Step C — Audit real team contributions directly from <code>git log --numstat</code></h4>
<p>Now run <code>chay/wdp301-d6-4-sprint-va-nhom/03-thong-ke-dong-gop-git.mjs</code> against <code>repo-demo/</code> — or against your own team repository with optional <code>--since=YYYY-MM-DD</code> and <code>--until=YYYY-MM-DD</code> flags so you audit a single iteration window instead of the entire repository history. Notice two subtle details built into the script: it uses uppercase <code>%aN|%aE</code> (instead of <code>%an|%ae</code>) so Git automatically merges duplicate emails if your repo has a <code>.mailmap</code> file, and it prints the target folder's name as the report header when you pass a custom path:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d6-4-sprint-va-nhom/03-thong-ke-dong-gop-git.mjs</span>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cliArgs = process.argv.slice(2);
let customRepo = null;
const dateFlags = [];
for (const arg of cliArgs) {
  if (/^--since=&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(arg)) {
    dateFlags.push(&#96;&#36;{arg}T00:00:00&#96;);
  } else if (/^--until=&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(arg)) {
    dateFlags.push(&#96;&#36;{arg}T23:59:59&#96;);
  } else if (arg.startsWith('--since=') || arg.startsWith('--until=')) {
    dateFlags.push(arg);
  } else if (!arg.startsWith('--') &amp;&amp; !customRepo) {
    customRepo = arg;
  }
}
const repoDir = customRepo
  ? path.resolve(customRepo)
  : path.join(__dirname, 'repo-demo');
const repoLabel = customRepo ? path.basename(repoDir) : 'ClinicBook G03 — Iteration 2';

if (!fs.existsSync(path.join(repoDir, '.git'))) {
  console.error('Missing .git directory. Run bash 01-tao-repo-iteration.sh (in the same folder) first or pass a valid repo path.');
  process.exit(1);
}

const NOISE_PATTERNS = [
  /(^|&#92;/)package-lock&#92;.json$/,
  /(^|&#92;/)yarn&#92;.lock$/,
  /(^|&#92;/)pnpm-lock&#92;.yaml$/,
  /(^|&#92;/)vendor&#92;//,
  /(^|&#92;/)dist&#92;//,
  /&#92;.min&#92;.(js|css)$/,
];

function isNoiseFile(filePath) {
  return NOISE_PATTERNS.some((re) =&gt; re.test(filePath));
}

const gitArgs = [
  '-C',
  repoDir,
  'log',
  ...dateFlags,
  '--numstat',
  '--date=short',
  '--format=COMMIT|%H|%aN|%aE|%ad|%s',
];
const rawLog = execFileSync('git', gitArgs, { encoding: 'utf8' });

const byAuthor = new Map();
const allDates = new Set();
let current = null;

for (const line of rawLog.split('&#92;n')) {
  if (!line.trim()) continue;
  if (line.startsWith('COMMIT|')) {
    const [, hash, name, email, date, subject] = line.split('|');
    allDates.add(date);
    const key = &#96;&#36;{name} &lt;&#36;{email}&gt;&#96;;
    if (!byAuthor.has(key)) {
      byAuthor.set(key, { name, email, commits: 0, dates: new Set(), rawAdd: 0, rawDel: 0, codeAdd: 0, codeDel: 0, noiseAdd: 0 });
    }
    current = byAuthor.get(key);
    current.commits += 1;
    current.dates.add(date);
    continue;
  }
  if (current) {
    const parts = line.split('&#92;t');
    if (parts.length === 3) {
      const added = parts[0] === '-' ? 0 : Number(parts[0]);
      const deleted = parts[1] === '-' ? 0 : Number(parts[1]);
      current.rawAdd += added;
      current.rawDel += deleted;
      if (isNoiseFile(parts[2])) current.noiseAdd += added;
      else { current.codeAdd += added; current.codeDel += deleted; }
    }
  }
}

const sortedDates = [...allDates].sort();
if (sortedDates.length === 0) {
  console.log(&#96;=== GIT CONTRIBUTION AUDIT (&#36;{repoLabel}) ===&#96;);
  console.log('No commits matched the selected branch / date window.');
  process.exit(0);
}
const lastDay = sortedDates[sortedDates.length - 1];
const rows = [...byAuthor.values()].sort((a, b) =&gt; b.codeAdd - a.codeAdd);

console.log(&#96;=== GIT CONTRIBUTION AUDIT (&#36;{repoLabel}) ===&#96;);
console.log(&#96;Window: &#36;{sortedDates[0]} .. &#36;{lastDay} (&#36;{sortedDates.length} active repo days)&#92;n&#96;);
console.log('Member | Commits | ActiveDays | Raw +Lines | Code +Lines | Noise +Lines | Flags');
console.log('-------+---------+------------+------------+-------------+--------------+-----------------------------');
for (const r of rows) {
  const flags = [];
  if (r.dates.size === 1 &amp;&amp; r.dates.has(lastDay)) flags.push('LAST_DAY_ONLY');
  if (r.noiseAdd &gt; r.codeAdd) flags.push('NOISE_INFLATION');
  if (r.codeAdd &lt; 5) flags.push('VERY_LOW_CODE');
  console.log(
    &#96;&#36;{r.name.padEnd(6)} | &#36;{String(r.commits).padStart(7)} | &#36;{String(r.dates.size).padStart(10)} | &#36;{String(r.rawAdd).padStart(10)} | &#36;{String(r.codeAdd).padStart(11)} | &#36;{String(r.noiseAdd).padStart(12)} | &#36;{flags.length ? flags.join(', ') : 'OK'}&#96;
  );
}

console.log('&#92;nNote: Git line counts are an early participation signal, NOT FPTU rated LOC (180/720).');
console.log('Always cross-check with merged Merge Requests, code quality, tests, and GitLab Issues.');</code></pre>

<div class="out">=== GIT CONTRIBUTION AUDIT (ClinicBook G03 — Iteration 2) ===
Window: 2026-10-05 .. 2026-10-14 (10 active repo days)

Member | Commits | ActiveDays | Raw +Lines | Code +Lines | Noise +Lines | Flags
-------+---------+------------+------------+-------------+--------------+-----------------------------
Dev B  |       3 |          3 |         38 |          38 |            0 | OK
Dev A  |       3 |          3 |         19 |          19 |            0 | OK
Dev D  |       3 |          3 |         17 |          17 |            0 | OK
Dev C  |       2 |          2 |         16 |          16 |            0 | OK
Dev E  |       2 |          1 |        207 |           1 |          206 | LAST_DAY_ONLY, NOISE_INFLATION, VERY_LOW_CODE

Note: Git line counts are an early participation signal, NOT FPTU rated LOC (180/720).
Always cross-check with merged Merge Requests, code quality, tests, and GitLab Issues.</div>

<p>Look at the last row: if someone only glanced at raw line additions (<code>Raw +Lines = 207</code>), Dev E would appear to have written <em>more lines than all four active teammates combined</em>! Once the script separates noise files (<code>Noise +Lines = 206</code>) and checks active days (<code>1</code> — on the final night), the true picture stands out immediately: <code>Code +Lines = 1</code> with three objective flags (<code>LAST_DAY_ONLY, NOISE_INFLATION, VERY_LOW_CODE</code>). And notice the reminder printed at the bottom: even filtered Git lines are only an <strong>early participation signal</strong>, never a substitute for FPTU's rated LOC (180/720) judged on complexity and quality.</p>

<div class="callout warn"><strong>Four practical caveats when running Script 03 on your real team repository:</strong>
  <ul>
    <li><strong>Checkout updated <code>main</code> first:</strong> <code>git log</code> reads whichever branch is currently checked out, so always run <code>git checkout main &amp;&amp; git pull</code> before auditing.</li>
    <li><strong>Limit to the current iteration window:</strong> Without date flags, <code>git log</code> scans the entire repo history from Day 1 of the semester. Pass <code>--since=YYYY-MM-DD --until=YYYY-MM-DD</code> (e.g., <code>node 03-thong-ke-dong-gop-git.mjs /path/to/repo --since=2026-10-05 --until=2026-10-14</code>) to isolate one iteration.</li>
    <li><strong>Merge duplicate emails via <code>.mailmap</code>:</strong> If one student committed with both a personal Gmail and an <code>@fpt.edu.vn</code> address, they will appear as two separate rows unless you add a <code>.mailmap</code> file at the repo root (e.g., <code>Dev B &lt;dev.b@fpt.edu.vn&gt; &lt;personal@gmail.com&gt;</code>) — the script's <code>%aN/%aE</code> format automatically honors <code>.mailmap</code>.</li>
    <li><strong>Watch out for squash merges:</strong> If GitLab is configured to <em>Squash commits when MR is accepted</em>, five commits across four days collapse into a single commit dated on the merge day — changing both <code>Commits</code> and <code>ActiveDays</code>. Always cross-check with GitLab's merged MR list.</li>
  </ul>
</div>
<p>To master custom <code>git log</code> queries yourself, see <a href="/courses/git/learn?lessonSlug=git-2-1-git-log">Git Course — Lesson 2.1: Turning git log into a query</a>.</p>

<h3>8. Submittable templates &amp; self-check list before On-going Assessment</h3>
<div class="callout warn"><strong>Important reminder on templates:</strong> The Markdown templates below (also saved in <code>chay/wdp301-d6-4-sprint-va-nhom/mau-bien-ban-va-nhat-ky-clinicbook-g03.md</code>) are practical, industry-aligned reference templates for <strong>ClinicBook (Team G03)</strong> that you can copy straight into OneDrive or GitLab. They are <em>not</em> official FPT University forms — if your lecturer distributes specific Word/Excel sheets from FU's <em>Guides &amp; Templates</em>, always follow your class template first.</div>

<h4>Template A — Tasks/Issues Log (ready to paste into OneDrive / GitLab Wiki)</h4>
<pre><code class="language-text"># Tasks/Issues Log — ClinicBook (Team G03) — Iteration 2 (B19–B30)
Updated: 15/10/2026 (T-24h freeze before OA2 on 16/10/2026) | Milestone: Iteration 2 (B19-B30)

| Issue | Task Title                                     | UC / BR / Screen | Owner | SP | Status   | MR  | Evidence (Test / Demo)                                    |
|-------|------------------------------------------------|------------------|-------|----|----------|-----|-----------------------------------------------------------|
| #21   | Generate 30-min doctor schedule slots          | UC-05 / BR-06    | Dev C |  3 | Done     | !14 | node --test pass (4/4 cases)                              |
| #22   | Prevent double booking per doctor slot         | UC-03 / BR-01    | Dev B |  3 | Done     | !15 | API test returns 409 SLOT_ALREADY_BOOKED                  |
| #23   | POST /api/v1/appointments + conflict guard     | UC-03            | Dev A |  3 | Done     | !16 | Postman + in-process API test pass                        |
| #24   | Booking confirmation &amp; slot view (BookingSummary) | SCR-04        | Dev D |  3 | Done     | !17 | UI screenshot attached on MR !17                          |
| #25   | Unit tests for schedule &amp; duplicate guard      | UC-03, UC-05     | Dev C |  2 | Done     | !18 | booking.test.mjs + green GitLab CI pipeline on MR !18     |
| #26   | Enforce 120-min cancellation cutoff (service)  | UC-06 / BR-07    | Dev B |  3 | Done     | !19 | cancel.test.mjs 119/120 min (TOO_LATE_TO_CANCEL / ok)     |
| #27   | Queue board page with filter &amp; empty state     | SCR-07           | Dev D |  3 | Done     | !20 | Filter &amp; empty-state screenshots                          |
| #28   | GET /api/v1/appointments by doctor + API docs  | UC-07            | Dev A |  2 | Done     | !21 | Test + api-contract-iter2.md synced                       |
| #29   | Patient appointment list &amp; detail cancel UI    | SCR-05, SCR-06   | Dev E |  4 | In Prog. | —   | Carry over to Iter 3 (+ PATCH cancel route); notify GV    |
| #30   | Admin weekly shift summary widget              | SCR-10           | Dev E |  2 | Reopened | —   | Closed manually without MR (excluded from Velocity)       |</code></pre>

<h4>Template B — Post-Review Retrospective Meeting Minutes (MoM)</h4>
<pre><code class="language-text"># Meeting Minutes — MoM-G03-Iter2-2026-10-16
- Date/Time: 16/10/2026, 20:00–20:45 (Google Meet — right after On-going Assessment 2)
- Attendees (4/5): Dev A (Leader/Scribe), Dev B, Dev C, Dev D
- Absent (1/5): Dev E (notified 24h earlier in team chat; no reply — screenshot archived)

## 1. Post-Review Summary (On-going Assessment 2)
- Verified Done (Definition of Done = Code + Tests + Green CI + Merged MR): 22/28 SP (#21..#28).
- Carry-over / excluded: #29 (4 SP, no MR), #30 (2 SP, reopened — closed manually without MR).
- Day 10 Git audit finding: Dev E pushed vendor + package-lock.json on 14/10 at 23:42–23:48 (Code +1, Noise +206).
- Lecturer OA2 feedback: Booking (BR-01) and queue filter (SCR-07) demoed smoothly; prioritize adding
  PATCH /api/v1/appointments/:id/cancel (409 TOO_LATE_TO_CANCEL) and wiring the cancel button on SCR-06 (#29) in Iteration 3.

## 2. Retrospective (Start / Stop / Continue)
- START: Review every MR within 24h; run burndown &amp; git audit scripts automatically on Day 5 evening.
- STOP: Vague stand-up updates without Issue IDs; manual Issue closing without merged MRs.
- CONTINUE: Vertical-slice ownership; CI + Review Bot blocking secrets/console.log.

## 3. Action Items
| # | Concrete Action                                                           | Owner         | Due Date   | Tracking Link         |
|---|---------------------------------------------------------------------------|---------------|------------|-----------------------|
| 1 | Lock Iteration 3 scope around ~21–22 SP (velocity) incl. PATCH cancel/#29 | Dev A + Dev B | 18/10/2026 | Milestone Iter 3      |
| 2 | Reassign #29 (SCR-05, SCR-06) &amp; wire PATCH cancel on SCR-06 (BR-07)       | Dev D + Dev B | 21/10/2026 | Issue #29             |
| 3 | Send post-OA2 objective Git/Issue/MoM summary on Dev E to lecturer        | Dev A         | 17/10/2026 | @fpt.edu.vn email     |
| 4 | Run Day 5 mid-iteration Burndown + Git Audit check for Iteration 3        | Dev A         | 23/10/2026 | OneDrive/G03/Telemetry|

## 4. Sign-off
- Scribe: Dev A | Confirmed by: Dev B, Dev C, Dev D on 16/10/2026.</code></pre>

<h4>Self-check list before On-going Assessment (suggested practice — not an official FU grading rubric)</h4>
<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Item to verify 24 hours before review</th>
      <th>Pass signal</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>Stand-up trail exists</td><td>Regular 3-question updates (CQ3.1) with Issue IDs and blockers logged across the iteration.</td></tr>
    <tr><td>2</td><td>Tasks/Issues Log matches GitLab</td><td>Every <code>Done</code> issue links to a merged MR on <code>main</code>; zero midnight batch-closing.</td></tr>
    <tr><td>3</td><td>Burndown &amp; Velocity calculated</td><td>Real completed SP verified; next iteration's capacity adjusted to actual velocity.</td></tr>
    <tr><td>4</td><td>45-minute demo rehearsed</td><td>Intro + 18-minute live demo finish before minute 23 on one laptop (Tech/Tests before minute 30); every active member has a speaking slot (CQ7.1).</td></tr>
    <tr><td>5</td><td>Code frozen &amp; backup ready</td><td><code>main</code> frozen T-24h, seed accounts tested, backup laptop + short fallback recording ready.</td></tr>
    <tr><td>6</td><td>Retro &amp; Meeting Minutes archived</td><td>Start/Stop/Continue completed (CQ18.2) with 1–3 owned Action Items saved on OneDrive.</td></tr>
    <tr><td>7</td><td>Git contribution audit reviewed</td><td>Noise files excluded; any non-contributing member already documented and escalated early to the lecturer.</td></tr>
    <tr><td>8</td><td>Individual LOC evidence ready</td><td>Each member can point directly to their merged MRs, screens, business rules, and tests for Q&amp;A.</td></tr>
  </tbody>
</table>

<p><em>Moving forward:</em> Put everything from Lessons 6.2–6.4 into hands-on action in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lesson 6.5 (Lab Chapter 6)</a>, and when you approach the final weeks, prepare your full 45-minute panel defense in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-3-bao-ve-iteration-cuoi">Lesson 7.3</a>.</p>

<h3>🎯 What the lecturer asks</h3>
<p>Four high-frequency questions from On-going Assessments and Final Presentation panels (mapped to <strong>CQ3.1</strong>, <strong>CQ7.1</strong>, <strong>CQ18.2</strong>, <strong>CLO4</strong>, and <strong>CLO5</strong>):</p>
<ol>
  <li><strong>What did you finish last week, what are you working on now, and what is blocking you? (CQ3.1 / CLO4)</strong><br>
    <em>Strong answer:</em> "Last week I finished Issue <code>#26</code> (the 120-minute cancellation cutoff <code>BR-07</code> at the service layer), passed the 119/120-minute boundary tests in <code>server/tests/cancel.test.mjs</code> (returning <code>TOO_LATE_TO_CANCEL</code> at 119 min and <code>ok</code> at 120 min), and merged it via MR <code>!19</code>. Next, for Iteration 3, I am pairing with Dev A and Dev D to implement the <code>PATCH /api/v1/appointments/:id/cancel</code> route (returning <code>409 TOO_LATE_TO_CANCEL</code>) and connect it to the cancel button on <code>SCR-06</code> (<code>#29</code>). My current blocker is confirming whether doctors can cancel within 120 minutes in emergencies — I logged that question for you today."<br>
    <em>Common weak answer:</em> "Last week I did some backend stuff, this week I'm still coding, no blockers."<br>
    <em>Why:</em> Naming exact Issue/MR IDs and a concrete open question proves real ownership and active engineering thinking.</li>
  <li><strong>Which screens and features are actually finished and ready to demo today — and why did two planned issues miss this iteration? (CQ7.1 / CLO5)</strong><br>
    <em>Strong answer:</em> "Eight of ten committed issues (<code>#21..#28</code>, <code>22 SP</code>) are fully merged on <code>main</code> with green CI and ready to present: live UI/API demo for 30-minute slot generation (<code>BR-06</code>), booking with double-booking guard (<code>BR-01</code>, <code>SCR-04</code>), and queue filtering (<code>SCR-07</code>), plus service-level unit tests in <code>server/tests/cancel.test.mjs</code> verifying the 120-minute cancellation cutoff (<code>BR-07</code>, <code>#26</code>: 119 min returns <code>TOO_LATE_TO_CANCEL</code>, 120 min returns <code>ok</code>) — we are not demoing a cancel button on <code>SCR-06</code> yet because <code>#29</code> and the <code>PATCH</code> cancel route are carried over to Iteration 3. Issues <code>#29</code> and <code>#30</code> are excluded from Velocity because <code>#29</code> is still open and <code>#30</code> had no merged MR; we documented this in our Tasks Log and adjusted Iteration 3's target to ~<code>21 SP</code>."<br>
    <em>Common weak answer:</em> "Everything is 95% done, just two small screens are still on a teammate's laptop so we couldn't merge yet."<br>
    <em>Why:</em> Honesty backed by Definition of Done and Velocity calibration earns respect; claiming unmerged code is "95% done" falls apart the moment the lecturer asks to click it.</li>
  <li><strong>Looking back at this iteration, how do you evaluate your team's workflow — what will you change next iteration? (CQ18.2 / CLO4)</strong><br>
    <em>Strong answer:</em> "Our vertical-slice split and CI Review Bot worked well (zero broken merges into <code>main</code>). However, our burndown stalled after Day 6 because MRs waited two days for review and we did not run our full Burndown + Git audit scripts until Day 10. In our Start/Stop/Continue retro, we locked two concrete actions for Iteration 3: a 24-hour MR review SLA and a mandatory automated Day 5 Burndown + Git audit check owned by the Team Lead."<br>
    <em>Common weak answer:</em> "Our team worked very well together, maybe next time we'll try to work a bit harder."<br>
    <em>Why:</em> Specific self-critique tied to data (Day 7 stall) and concrete, owned process changes demonstrates real engineering maturity.</li>
  <li><strong>I see one member has almost no meaningful commits on GitLab while another has twice as many. How did your team handle that? (CLO4 / Fairness &amp; LOC)</strong><br>
    <em>Strong answer:</em> "When Dev E missed mid-week stand-ups and had no open MR on the board, I messaged them 1-on-1 to ask if they were stuck and offered pair debugging, then set a clear 48-hour follow-up commitment. Because we did not run our automated Git audit script until Day 10, we only saw the full vendor-file dump (<code>Code +Lines = 1</code>, <code>Noise +Lines = 206</code>) on the final night — we immediately refused to fake their Tasks Log or cover for them, reopened <code>#30</code>, documented the facts in our Meeting Minutes, reported objectively to you, and added a mandatory Day 5 script check for Iteration 3 so we escalate even earlier next time."<br>
    <em>Common weak answer:</em> "He was busy with another subject so we just wrote his part and kept his name on the slides."<br>
    <em>Why:</em> Covering up violates fairness and risks cheating flags during individual Q&amp;A; transparent, early, evidence-based escalation is how real teams operate.</li>
</ol>

<p><strong>Quick situational self-check (2 multiple-choice questions):</strong></p>
<ul>
  <li><strong>Scenario A:</strong> On Day 9 of a 10-day iteration, a teammate finishes coding a <code>3 SP</code> feature locally, has not opened an MR yet, and drags the GitLab Issue to <code>Done</code> so the burndown chart looks better before tomorrow's review. What should the Team Lead do?<br>
    A. Leave it in <code>Done</code> so the chart reaches zero · B. Move the issue back to <code>In Progress</code> / <code>In Review</code> until an MR passes CI, review, and merges into <code>main</code>; exclude it from Velocity if not merged in time · C. Delete the issue from the Milestone · D. Merge the code straight to <code>main</code> without CI.<br>
    <strong>Answer: B.</strong> Only work meeting Definition of Done (reviewed, green CI, merged on <code>main</code>) counts in Burndown and Velocity. Faking green charts creates Watermelon Status and breaks demos.</li>
  <li><strong>Scenario B:</strong> Running <code>git log --numstat</code> shows Member X added <code>+1,400</code> lines in one commit at 23:50 on the last night of the iteration, while Member Y added <code>+180</code> lines across six days. What is the right conclusion?<br>
    A. Member X earned higher rated LOC than Member Y · B. Member X worked faster under pressure · C. Inspect which files changed and check merged MRs/tests first — a single midnight spike often signals lockfile/vendor noise or unreviewed copy-paste, and raw line count is never FPTU rated LOC · D. Immediately remove Member Y from the project.<br>
    <strong>Answer: C.</strong> Raw line counts are easily distorted by lockfiles, copied templates, or generated code. Always filter noise files, inspect active days, and judge real quality via merged MRs and tests.</li>
</ul>

<h3>How real software companies do it</h3>
<p>In product companies and outsourcing projects alike — including your upcoming OJT at FPT Software — the exact habits in this lesson separate reliable junior engineers from stressful ones. Agile product teams run 10-minute daily stand-ups, track Sprint Burndown and Velocity in Jira, Linear, or GitLab, hold live Sprint Demos where stakeholders click the actual staging build, and run blameless Retrospectives focused on process fixes rather than personal accusations. In Japanese and enterprise outsourcing projects, the same transparency shows up as <strong>Hourensou</strong> (<em>Hokoku</em> — report status, <em>Renraku</em> — inform early, <em>Sodan</em> — consult when blocked): reporting a slip two days early with a recovery plan is respected, whereas hiding a problem until the deadline is considered a serious professional mistake.</p>
<div class="note-ct"><strong>Note from the real project cuongthai.com:</strong> <strong>CT Work</strong> on <code>cuongthai.com</code> is a real self-built Jira-style project management tool featuring boards, sprints, issues, and reviews — showing how small engineering teams run the exact same board-and-sprint cadence in production. Meanwhile, <code>cuongthai.com</code> itself (Next.js frontend, Node.js/Express/TypeScript backend, PostgreSQL via Prisma, Docker on VPS behind nginx) keeps code under Git and deploys via an explicit deploy script rather than auto-deploying on every push.</div>

<h3>What interviewers will ask</h3>
<p>OJT and junior developer interviewers love behavioral teamwork questions. Answer concisely using the <strong>STAR</strong> framework (<em>Situation · Task · Action · Result</em>). <strong>Important:</strong> The <code>(R)</code> blocks below are <em>fill-in-the-blank templates</em> — in a real interview, only state real results that actually happened on your project and that you can back up with GitLab/OneDrive evidence (never invent metrics like "zero bugs" or "100% MR coverage" if they did not happen):</p>
<ol>
  <li><strong>"Tell me about a time a teammate wasn't pulling their weight on a group project. How did you handle it?"</strong><br>
    <em>STAR template:</em> "(S) During Iteration 2 of our 5-person WDP301 MERN project, one member stopped attending mid-week stand-ups and had no open MRs on the board. (T) I needed to protect our 45-minute On-going Assessment while staying fair and objective. (A) I messaged them 1-on-1 to offer pair debugging and set a concrete 48-hour follow-up commitment. When our Day 10 Git audit script later flagged a last-night vendor-file dump and a manually closed issue without an MR, I reopened the unverified issue, compiled objective Git/Issue/MoM records, reported to our lecturer, and added a mandatory Day 5 script check for the next iteration. (R) <em>[Fill in your real verified outcome — e.g., how your lecturer advised rebalancing the unfinished slice, what you delivered at OA2, and what measurable change you saw after adding the Day 5 check.]</em>"</li>
  <li><strong>"Describe a time your team fell behind schedule mid-sprint and how you recovered."</strong><br>
    <em>STAR template:</em> "(S) In the second half of Iteration 2, our burndown stalled above the ideal line because MRs waited two days for review and one 4 SP screen stalled. (T) We had to ensure a working end-to-end increment for our 45-minute review. (A) We froze scope, agreed on a 24-hour MR review SLA, focused on getting core slices reviewed and merged with green CI, and froze <code>main</code> 24 hours before demo to seed test data and rehearse. (R) <em>[Fill in your real verified outcome — e.g., exact X/Y issues merged with green CI, how the actual review went, and the real Velocity number you used to scope the next iteration.]</em>"</li>
  <li><strong>"Give an example of something concrete your team improved after a Retrospective."</strong><br>
    <em>STAR template:</em> "(S) After Iteration 2, we noticed our stand-ups were too vague, MRs sat waiting for review, and one issue had been closed manually without an MR. (T) I facilitated a 30-minute Start/Stop/Continue retro right after the review to turn frustration into concrete rules. (A) Instead of vague wishes, we committed to measurable habits: requiring an Issue ID and blocker in every async stand-up, reviewing MRs within 24 hours, and running our Node.js burndown + Git audit scripts on Day 5. (R) <em>[Fill in your real verified outcome from the next iteration — e.g., actual share of closed issues linked to merged MRs, or actual drop in MR wait time visible in your GitLab log.]</em>"</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Run the full iteration telemetry &amp; teamwork toolkit right on your machine</strong> (works in both <strong>Team Mode 4–6 students</strong> AND <strong>Solo Mode</strong> — play Leader + Developer on your own WDP301 project):</p>
  <ol>
    <li><strong>Recreate and inspect the ClinicBook G03 simulation:</strong> Copy the full contents of all four files from Section 7 (<code>01-tao-repo-iteration.sh</code>, <code>iteration2-issues.json</code>, <code>02-tinh-burndown-va-velocity.mjs</code>, and <code>03-thong-ke-dong-gop-git.mjs</code>) into one practice folder on your laptop (e.g., <code>mkdir wdp301-iter-demo &amp;&amp; cd wdp301-iter-demo</code>). Run <code>bash 01-tao-repo-iteration.sh</code> first (it uses <code>dirname "$0"</code> so <code>repo-demo/</code> is created right beside the scripts), optionally verify the unit tests with <code>(cd repo-demo &amp;&amp; node --test)</code> (both <code>booking.test.mjs</code> and <code>cancel.test.mjs</code> pass), then run <code>node 02-tinh-burndown-va-velocity.mjs</code> and <code>node 03-thong-ke-dong-gop-git.mjs</code> and verify that <code>02</code> flags <code>[NO_LINKED_MR] Issue #30</code> while <code>03</code> shows <code>Dev B</code> at <code>38</code> Code +Lines and flags <code>Dev E</code> with <code>LAST_DAY_ONLY, NOISE_INFLATION, VERY_LOW_CODE</code>.</li>
    <li><strong>Run the Git Contribution Audit on YOUR real WDP301 repo:</strong> First run <code>git checkout main &amp;&amp; git pull</code> inside your repository so you audit the latest <code>main</code> branch. Then pass your repo path AND your current iteration date window: <code>node 03-thong-ke-dong-gop-git.mjs /path/to/your-wdp301-repo --since=2026-10-05 --until=2026-10-14</code>. If any teammate appears twice under two emails, add a <code>.mailmap</code> file at the repo root (honored by <code>%aN/%aE</code>); if your repo uses squash merges, remember that commit counts and <code>ActiveDays</code> reflect merge dates, so always cross-check with GitLab's merged MRs. (In Solo Mode, verify your commits span multiple active days with zero accidental <code>package-lock.json</code> or <code>dist/</code> inflation.)</li>
    <li><strong>Build your real Iteration JSON &amp; Burndown:</strong> Create <code>my-iteration.json</code> from your current GitLab Milestone using the minimal schema below — include <strong>all</strong> required top-level fields (set <code>previousVelocities</code> to <code>[]</code> if this is your team's first iteration, otherwise Script 02 throws a <code>TypeError</code>; every issue must have numeric <code>points</code> or sums become <code>NaN</code>; set <code>closedDay</code> to the iteration day number when the MR was merged into <code>main</code>, or <code>null</code> if not merged yet):
<pre><code class="language-json">{
  "project": "YourTeam — Project Name",
  "milestone": "Iteration 1 (B07-B18)",
  "totalDays": 10,
  "previousVelocities": [],
  "issues": [
    { "id": 1, "assignee": "Dev A", "points": 3, "status": "Done", "mrId": "!1", "closedDay": 3 },
    { "id": 2, "assignee": "Dev B", "points": 2, "status": "In Progress", "mrId": null, "closedDay": null }
  ]
}</code></pre>
      Then run <code>node 02-tinh-burndown-va-velocity.mjs my-iteration.json</code> and fix any issue flagged <code>[NO_LINKED_MR]</code> on GitLab right away.</li>
    <li><strong>Draft your next Review choreography &amp; Meeting Minutes:</strong> Copy Template A and Template B from Section 8 into your team's OneDrive folder, fill in your actual screens for the 45-minute demo ("Who says what?"), and write 1–3 concrete Start/Stop/Continue action items with owners and due dates.</li>
    <li><strong>Post one crisp 3-question stand-up (CQ3.1):</strong> In your team chat (or <code>docs/standup-log.md</code> for Solo Mode), post today's update using exact format: <em>Done (#issue + !MR) · Doing next (#issue + target time) · Blocker (specific question/owner or "None")</em>.</li>
  </ol>
  <p><strong>Done when:</strong> Both Node.js scripts execute cleanly on your own project data with zero <code>[NO_LINKED_MR]</code> warnings, your OneDrive folder contains an up-to-date Tasks/Issues Log and signed Meeting Minutes with 1–3 owned retro actions, and your team has a timed 45-minute demo script frozen 24 hours before assessment.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Stand-up Meeting (Daily / Async)</span><span class="v">A short 10-minute (or 3-line async) team sync answering CQ3.1: what is done, what is next, and what blockers need immediate help.</span></div>
  <div class="kv"><span class="k">Tasks/Issues Log</span><span class="v">A graded WDP301 deliverable tracking every issue's owner, estimate, live status, linked Merge Request, and verification evidence.</span></div>
  <div class="kv"><span class="k">Definition of Done (DoD)</span><span class="v">The team's shared quality bar (coded, tested, CI green, reviewed, merged into <code>main</code>) required before any issue counts as complete.</span></div>
  <div class="kv"><span class="k">Burndown Chart</span><span class="v">A daily graph comparing Remaining Story Points against an ideal diagonal slope to expose stalls or scope creep early.</span></div>
  <div class="kv"><span class="k">Velocity</span><span class="v">The total Story Points genuinely finished to Definition of Done in one iteration, used to calibrate realistic commitments for future iterations.</span></div>
  <div class="kv"><span class="k">Iteration Review</span><span class="v">The live demo session (45 minutes per team in WDP301 On-going Assessments) where working increments are inspected and feedback is collected.</span></div>
  <div class="kv"><span class="k">Retrospective (Start/Stop/Continue)</span><span class="v">A blameless post-iteration reflection turning process pain points into 1–3 owned, testable improvements for the next cycle.</span></div>
  <div class="kv"><span class="k">Meeting Minutes (MoM)</span><span class="v">A concise written record of attendance, decisions, and owned Action Items with deadlines archived on OneDrive to prevent disputes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Keep your team synchronized with short <strong>3-question stand-ups</strong> (Done / Next / Blockers — answering <strong>CQ3.1</strong>) tied to real GitLab Issue IDs, using an async + mid-week call rhythm suited to student timetables.</li>
  <li>Treat your <strong>Tasks/Issues Log</strong> as a live, graded audit trail: update statuses daily and let merged MRs (<code>Closes #id</code>) close issues — never batch-close twenty issues the night before assessment.</li>
  <li>Count <strong>Burndown</strong> and <strong>Velocity</strong> strictly on issues meeting <strong>Definition of Done</strong> (merged on <code>main</code> with green CI), check the slope on Day 5, and calibrate next iteration's scope to real historical velocity.</li>
  <li>Choreograph every <strong>45-minute On-going Assessment</strong> (<strong>CQ7.1</strong>) into four clear blocks, freeze <code>main</code> 24 hours early, rehearse on one primary laptop plus a backup, and give every active member a vertical slice to demo.</li>
  <li>Close every iteration with a blameless <strong>Start/Stop/Continue Retrospective</strong> (<strong>CQ18.2</strong>) producing 1–3 concrete, owned Action Items captured in <strong>Meeting Minutes</strong> on OneDrive.</li>
  <li>Handle non-contributing teammates with the <strong>4-step evidence ladder</strong> (1-on-1 check-in → written commitment → filtered <code>git log</code> + Issue + MoM proof → early escalation to your lecturer), remembering that raw Git lines are an early signal and never FPTU's rated LOC (180/720).</li>
</ul>

<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The Official Scrum Guide (Nov 2020 — Schwaber &amp; Sutherland)</span><span class="lc-sub">The authoritative source on Sprint/Iteration cadence, Daily Scrum, Sprint Review, Sprint Retrospective, and Definition of Done.</span></span>
</a>
<a class="link-card" href="https://agilemanifesto.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Manifesto for Agile Software Development (2001)</span><span class="lc-sub">The foundational values and twelve principles behind iterative delivery, working software over bureaucracy, and regular team reflection.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation</span><span class="lc-sub">Reference for Issue Boards, Milestones, auto-closing Merge Requests, and exporting/tracking Issues across iterations.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Pro Git Book (2nd Edition — Official)</span><span class="lc-sub">Deep reference for <code>git log</code> formatting, <code>--numstat</code>, commit history auditing, and distributed team workflows.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Built-in <code>node:fs</code> and <code>node:child_process</code> APIs used to write zero-dependency burndown and Git audit automation scripts.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 6 · Bài 6.4 · Mọi Iteration (FLM Buổi 7–52 · CLO4, CLO5 · CQ3.1, CQ7.1, CQ18.2)</span>
<h2>Vận hành iteration như một nhóm thật: stand-up, nhật ký task/issue, burndown, review, retro và đồng đội khó</h2>
<p class="lead">Nhánh Git gọn gàng (Bài 6.2) và cổng Merge Request + CI tự động (Bài 6.3) giúp bảo vệ mã nguồn, nhưng riêng kỷ luật Git vẫn chưa đủ cứu một nhóm nếu các thành viên im lặng liền 10 ngày, quên cập nhật Issue trên GitLab, lúng túng trong buổi demo 45 phút, hay âm thầm "gánh" một bạn không làm việc tới tận tuần 9. Bài này hướng dẫn bạn vận hành mỗi iteration (vòng lặp phát triển) của WDP301 như một đội phần mềm đi làm thật: họp đứng (stand-up) 3 câu hỏi ngắn gọn, giữ <strong>nhật ký Task/Issue (Tasks/Issues Log)</strong> đạt chuẩn giảng viên chấm có liên kết MR, đọc biểu đồ <strong>Burndown (đốt việc)</strong> và <strong>Velocity (vận tốc)</strong> để phát hiện trễ sớm, dàn dựng buổi <strong>Review Iteration 45 phút</strong>, họp <strong>Retrospective (nhìn lại để cải tiến)</strong> theo khung Start/Stop/Continue kèm <strong>Biên bản họp</strong>, xử lý thành viên không đóng góp bằng bằng chứng khách quan, và tự chạy hai script Node.js thật tính burndown + kiểm toán đóng góp trực tiếp từ <code>git log</code>.</p>

<div class="callout ok"><strong>Vị trí bài này trong giáo trình WDP301 (FLM sylID 12037, Quyết định 1286/QĐ-ĐHFPT ngày 22/11/2024):</strong> Nhịp vận hành iteration chạy xuyên suốt <strong>cả 4 iteration</strong> — pha <strong>CONSTRUCTION</strong> (Iteration 1: Buổi 7–18 với mốc review Iter 1 &amp; lập kế hoạch Iter 2 ở Buổi 17–18; Iteration 2: Buổi 19–30; Iteration 3: Buổi 31–42) và pha <strong>CLOSING</strong> (Final Iteration: Buổi 43–52). Bài này trực tiếp rèn <strong>CLO4</strong> (thái độ làm việc chuyên nghiệp và phối hợp nhóm) cùng <strong>CLO5</strong> (thuyết trình và giao tiếp), đồng thời trang bị cách trả lời đúng trọng tâm ba câu hỏi kiến tạo <strong>CQ3.1</strong> (<em>"Tuần trước xong gì, đang dở gì, vướng gì?"</em>), <strong>CQ7.1</strong> (<em>"Màn nào xong để demo?"</em>) và <strong>CQ18.2</strong> (<em>"Tự đánh giá quá trình làm việc của nhóm và cá nhân"</em>). Hãy nhớ cấu trúc chấm điểm FLM: cả <strong>3 lần On-going Assessment (mỗi lần 20%, 45 phút/nhóm, điều kiện &gt; 0, mục tiêu 180 LOC quy đổi/sinh viên)</strong> lẫn <strong>Final Project Presentation (40%, 45 phút/nhóm, điều kiện ≥ 5, hội đồng ≥ 2 giảng viên, mục tiêu 720 LOC quy đổi/sinh viên)</strong> đều chấm trực tiếp <strong>Tasks/Issues Log</strong> bên cạnh SRS, SDS, Codes (thêm Release Document ở cuối kỳ) và LOC quy đổi. Xem lại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a> (dựng GitLab/OneDrive), <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a> (lập kế hoạch iteration &amp; luật LOC), <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Bài 6.1</a> (tổng quan Scrum-lite) và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a> (Merge Request &amp; CI). Tiếp sau bài này, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Bài 6.5</a> thực hành tổng hợp cả Chương 6, còn <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-3-bao-ve-iteration-cuoi">Bài 7.3</a> đi sâu riêng cho buổi Thuyết trình cuối trước hội đồng.</div>

<h3>1. Nhịp vận hành một Iteration &amp; Họp đứng 3 câu hỏi (CQ3.1)</h3>
<p>Hãy hình dung căn bếp của một nhà hàng đông khách ngay trước giờ mở cửa bữa tối. Bếp trưởng không bao giờ kéo năm đầu bếp ngồi nghe giảng lý thuyết hai tiếng. Thay vào đó, cả đội đứng quanh quầy đúng 10 phút: kiểm xem khay sơ chế nào đã xong, chốt tối nay ai đứng bếp nào, và hô lên ngay nếu xe cá hồi giao trễ để kịp điều chỉnh thực đơn trước khi khách vào bàn. Buổi khớp nhịp nhanh đó chính là <strong>họp đứng (Stand-up Meeting)</strong> — và trong kỹ thuật phần mềm (Scrum Guide bản tháng 11/2020 gọi một vòng lặp là <strong>Sprint</strong>, còn FLM WDP301 dùng từ tương ứng là <strong>Iteration</strong>), đây là nhịp tim giữ cho nhóm 4–6 người không mạnh ai nấy chạy.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-4-sprint-va-nhom-a1.webp" alt="Minh hoạ nhịp vận hành iteration gồm năm chặng khép kín: họp đứng nhanh, bảng task kéo thẻ sang hoàn thành, đường biểu đồ burndown đi xuống, buổi trình diễn sản phẩm trực tiếp và vòng lặp cải tiến Start-Stop-Continue"></p>

<p>Mỗi iteration trong WDP301 (kéo dài khoảng hai tuần, tương đương 10 ngày làm việc) vận hành theo sáu nhịp đều đặn:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhịp 1</span><span class="lz-t">Lập kế hoạch &amp; chốt phạm vi</span><span class="lz-d">Chọn các User Story theo lát cắt dọc từ backlog, chẻ thành GitLab Issue ≤ 1 ngày có đúng 1 người phụ trách và gắn Milestone (Bài 1.6).</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 2</span><span class="lz-t">Họp đứng / Async Stand-up</span><span class="lz-d">Cách 1–2 ngày, mỗi thành viên trả lời đúng 3 câu hỏi (CQ3.1) trong 10 phút gọi nhanh hoặc nhắn 3 dòng theo khuôn.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 3</span><span class="lz-t">Cập nhật bảng &amp; gộp MR</span><span class="lz-d">Đẩy trạng thái thẻ hằng ngày, cắt nhánh nhỏ, vượt CI, review và tự đóng Issue bằng <code>Closes #id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 4</span><span class="lz-t">Khám sức khoẻ giữa kỳ (Ngày 5)</span><span class="lz-d">Chạy script kiểm burndown và <code>git log</code> ở nửa chặng. Phát hiện điểm nghẽn để điều phối lại khi vẫn còn 5 ngày.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 5</span><span class="lz-t">Review 45′ (On-going)</span><span class="lz-d">Đóng băng <code>main</code> trước 24h, demo sống các luồng hoàn chỉnh cho giảng viên (CQ7.1) và ghi đủ góp ý.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 6</span><span class="lz-t">Retro &amp; Biên bản họp</span><span class="lz-d">Họp Start/Stop/Continue (CQ18.2), chốt 1–3 hành động có chủ sở hữu và lưu biên bản lên OneDrive.</span></div>
</div>

<h4>Ba câu hỏi họp đứng — khớp nguyên văn với câu hỏi kiến tạo CQ3.1</h4>
<p>Trong FLM WDP301, câu hỏi kiến tạo <strong>CQ3.1</strong> hỏi thẳng sinh viên: <em>"Tuần trước xong gì, đang dở gì, vướng gì?"</em> Đó là khuôn 3 câu hỏi phổ biến, khớp trực tiếp với CQ3.1 (lưu ý: Scrum Guide bản 11/2020 không còn bắt buộc Daily Scrum phải theo đúng 3 câu này mà cho đội tự chọn hình thức trao đổi xoay quanh mục tiêu Sprint — nhưng khuôn 3 câu vẫn rất phổ biến và dễ áp dụng với nhóm sinh viên):</p>
<ol>
  <li><strong>Đã xong (Done):</strong> Từ lần báo cáo trước tới giờ, mình đã hoàn thành cụ thể Issue GitLab / Merge Request nào?</li>
  <li><strong>Sắp làm tiếp (Doing next):</strong> Từ giờ tới lần họp đứng tiếp theo, mình tập trung chốt Issue nào?</li>
  <li><strong>Đang vướng (Blockers — điểm nghẽn):</strong> Mình đang kẹt lỗi kỹ thuật, thiếu API từ bạn nào, mờ yêu cầu SRS, hay có MR nào đang chờ review?</li>
</ol>

<p><strong>Họp đứng trực tiếp (Synchronous) hay bất đồng bộ (Async Stand-up) cho lịch học FPTU?</strong> Lập trình viên đi làm đứng họp lúc 9h30 sáng mỗi ngày. Sinh viên đại học lệch ca học, có bạn đi làm thêm hoặc dính đồ án môn khác. Với nhóm WDP301 như <strong>ClinicBook (Nhóm G03)</strong>, nhịp mượt nhất là <strong>mô hình lai (hybrid)</strong>: nhắn <strong>Async Stand-up</strong> 3 dòng vào một kênh Zalo/Discord riêng (chỉ dành cho báo tiến độ, không tán gẫu trôi tin) trước 21h00 tối Thứ 2 – Thứ 4 – Thứ 6, kèm <strong>một cuộc gọi nhanh 15 phút</strong> vào giữa tuần (tối Thứ 4) để gỡ vướng trực tiếp. Lưu ý nguyên tắc vàng: <strong>không sa đà debug trong lúc họp đứng</strong> — nếu Dev B và Dev D cần 20 phút soi lỗi CORS, chỉ cần ghi nhận là blocker rồi hai bạn tách ra gọi riêng ngay sau khi 10 phút họp đứng kết thúc.</p>

<table>
  <thead>
    <tr>
      <th>Báo cáo stand-up yếu (vô ích)</th>
      <th>Báo cáo stand-up chuẩn kỹ sư (hành động được ngay)</th>
      <th>Vì sao khác biệt lớn?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>"Hôm qua mình code backend. Hôm nay code tiếp. Không vướng gì."</td>
      <td>"<strong>Xong:</strong> Đã merge MR <code>!16</code> đóng <code>#23</code> (API tạo lịch khám + test chống trùng).<br><strong>Tiếp theo:</strong> Làm <code>#28</code> (GET /appointments theo bác sĩ), mục tiêu mở MR trước 20h Thứ 5.<br><strong>Vướng:</strong> Nhờ <code>@DevD</code> chốt giúp trang hàng đợi bác sĩ có cần trả kèm tên bác sĩ không."</td>
      <td>Gắn đúng mã Issue/MR, có mốc hoàn thành kiểm chứng được, và gọi đúng tên đồng đội đang giữ nút thắt hợp đồng API.</td>
    </tr>
    <tr>
      <td>"Vẫn đang làm chức năng huỷ lịch, sắp xong rồi." <em>(lặp lại 4 ngày liền)</em></td>
      <td>"<strong>Xong:</strong> Viết xong luật <code>BR-07</code> 120 phút trong <code>cancel.service.mjs</code> (<code>#26</code>).<br><strong>Tiếp theo:</strong> Viết unit test ca biên 119 vs 120 phút.<br><strong>Vướng:</strong> Kẹt lệch múi giờ giữa chuỗi ISO từ trình duyệt và <code>Date.now()</code> ở server — xin <code>@DevC</code> pair debug 15 phút tối nay."</td>
      <td>Câu "sắp xong rồi" che giấu người đang bí suốt nhiều ngày. Gọi đúng tên lỗi giúp đồng đội gỡ trong 15 phút thay vì mất cả tính năng sát buổi review.</td>
    </tr>
  </tbody>
</table>

<p><strong>Đang tự học một mình (Solo Mode)?</strong> Nếu bạn thực hành WDP301 một mình (xem thêm khoá <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai</a>), hãy tạo tệp <code>docs/standup-log.md</code> hoặc viết bình luận 3 dòng ngay dưới GitLab Issue mỗi phiên code: <em>Đã xong / Tiếp theo / Đang vướng</em>. Hai tuần sau nhìn lại, bạn thấy rõ ngay thời gian trôi đi đâu và trả lời CQ3.1 cực trôi chảy.</p>

<p>Muốn học sâu hơn về kỹ năng họp đứng và giao tiếp nhóm từ xa, xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-1-standup">Agile Teamwork — Bài 6.1: Standup 10 phút</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-4-tu-xa">Bài 6.4: Giao tiếp từ xa và bất đồng bộ</a>.</p>

<h3>2. Nhật ký Task/Issue giảng viên chấm (Tasks/Issues Log): đầy đủ, đúng trạng thái, nối thẳng MR</h3>
<p>Mở lại syllabus FLM WDP301, bạn sẽ thấy đầu mục chấm điểm chính thức ở cả 3 lần On-going Assessment lẫn Final Presentation đều nêu đích danh: <strong>SRS, SDS, Codes và Tasks/Issues Log</strong> (cuối kỳ thêm Release Document). Nhiều nhóm xem Nhật ký Task/Issue như tờ Excel đối phó ngồi chế ra lúc nửa đêm trước ngày chấm. Thực tế, hãy ví nó như <strong>cuốn sổ nhật ký công trình xây dựng</strong>: nếu bức tường tầng 2 bị nứt hoặc thanh tra hỏi ai đổ bê tông hôm nào, cuốn nhật ký chứng minh chính xác ai làm hạng mục nào, khi nào nghiệm thu và khớp bản vẽ nào.</p>

<p>Trên GitLab, <strong>Issue Board (Bảng công việc)</strong> tại <code>Plan → Issue boards</code> (nhóm đã dựng ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>) là nguồn sự thật duy nhất (single source of truth). Mọi thẻ công việc trôi từ trái sang phải qua 4 cột rõ ràng: <code>To Do</code> (Chờ làm) → <code>In Progress</code> (Đang làm) → <code>In Review</code> (Chờ duyệt MR) → <code>Done</code> (Hoàn thành). Khi trích xuất hoặc chép sang OneDrive để nộp hồ sơ chấm, một <strong>Tasks/Issues Log</strong> đạt chuẩn cần đủ các cột sau:</p>

<table>
  <thead>
    <tr>
      <th>Cột / Trường thông tin</th>
      <th>Nội dung bắt buộc phải ghi</th>
      <th>Vì sao giảng viên soi kỹ cột này?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Mã Issue &amp; Tiêu đề</strong></td>
      <td>Đúng số Issue GitLab (ví dụ <code>#26</code>) kèm tiêu đề động từ cụ thể cho một việc nhỏ.</td>
      <td>Chứng minh nhóm biết chia nhỏ công việc (≤ 1 ngày), không viết kiểu chung chung "làm frontend".</td>
    </tr>
    <tr>
      <td><strong>Truy vết (UC / BR / Màn hình)</strong></td>
      <td>Gắn ngược về mã Use Case, Business Rule hoặc Screen trong SRS (ví dụ <code>UC-06 / BR-07 / SCR-06</code>).</td>
      <td>Khẳng định nhóm đang làm đúng phạm vi đã duyệt trong SRS/SDS, không code lan man.</td>
    </tr>
    <tr>
      <td><strong>Người phụ trách (Assignee)</strong></td>
      <td>Đúng <strong>một</strong> sinh viên chịu trách nhiệm chính cho thẻ đó.</td>
      <td>Tránh cảnh "cha chung không ai khóc" và là căn cứ đối chiếu đóng góp / LOC cá nhân.</td>
    </tr>
    <tr>
      <td><strong>Ước lượng (SP / Giờ) &amp; Milestone</strong></td>
      <td>Điểm độ phức tạp Story Points (ví dụ <code>3 SP</code>) và mốc thời gian (<code>Iteration 2 (B19-B30)</code>).</td>
      <td>Là dữ liệu đầu vào để vẽ biểu đồ Burndown và tính Velocity khách quan.</td>
    </tr>
    <tr>
      <td><strong>Trạng thái thực tế (Status)</strong></td>
      <td><code>To Do</code>, <code>In Progress</code>, <code>In Review</code> hoặc <code>Done</code> — cập nhật ngay trong ngày thẻ dịch chuyển.</td>
      <td>Phản ánh nhóm vận hành đều theo ngày hay dồn việc phút chót.</td>
    </tr>
    <tr>
      <td><strong>MR liên kết &amp; Bằng chứng</strong></td>
      <td>Mã Merge Request đã gộp (ví dụ <code>!19</code> qua <code>Closes #26</code> ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>) cùng log test / ảnh chụp màn hình.</td>
      <td>Khép kín vòng truy vết từ quản lý dự án sang mã nguồn thật trên <code>main</code>. Issue báo <code>Done</code> mà không có MR là dấu hiệu báo động đỏ.</td>
    </tr>
  </tbody>
</table>

<p><strong>Phát hiện lỗi (bug) khi tích hợp thì ghi ở đâu?</strong> Tuyệt đối không chỉ nhắn lướt trên Zalo rồi trôi mất. Hãy mở một GitLab Issue gắn nhãn <code>type::bug</code> ghi rõ bước tái hiện, kết quả mong đợi, kết quả thực tế và mức độ nghiêm trọng (như đã học ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>), giao cho chủ tính năng rồi đóng bằng MR sửa lỗi. Một danh sách bug có mở và có đóng sạch sẽ là minh chứng mạnh nhất cho thấy nhóm thật sự tự kiểm thử sản phẩm trước khi lên gặp giảng viên.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đêm trước ngày chấm On-going mới tạo 20 Issue rồi tự bấm "Close" sạch sẽ trong 5 phút.</strong> Dấu thời gian (timestamp) trên từng Issue và MR do GitLab tự ghi; việc đóng dồn hàng loạt sát giờ (như <code>Created: Oct 14 23:12 — Closed: Oct 14 23:15</code>), không có bình luận trao đổi và không có liên kết Merge Request rất dễ bị giảng viên nhìn ra. Điều này làm tụt điểm CLO4 mạnh hơn rất nhiều so với việc trung thực còn 2 Issue chưa xong và chuyển sang iteration sau có lý do rõ ràng. Hãy cập nhật bảng hằng ngày và để từ khoá <code>Closes #id</code> trên MR đã duyệt tự động đóng Issue.</p></div>

<p>Muốn đào sâu cách vận hành bảng việc trực quan, xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-1-3-kanban">Agile Teamwork — Bài 1.3: Kanban và dòng chảy công việc</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Bài 2.4: Vận hành trên CT Work</a>.</p>

<h3>3. Biểu đồ Burndown và Velocity: đo sức khoẻ Iteration bằng số thật</h3>
<p>Hãy tưởng tượng bạn chạy xe từ Hà Nội vào Đà Nẵng có đồng hồ xăng và bản đồ GPS báo số ki-lô-mét còn lại. Đi được nửa đường, bạn thấy vạch xăng tụt nhanh hơn tốc độ rút ngắn quãng đường — nhờ nhìn sớm, bạn chủ động ghé trạm đổ xăng và điều chỉnh tốc độ trước khi leo đèo. Không có đồng hồ đó, bạn chỉ biết khi xe chết máy giữa đường vắng. Trong một iteration, <strong>Biểu đồ Burndown (biểu đồ đốt việc)</strong> chính là đồng hồ quãng đường còn lại, còn <strong>Velocity (vận tốc nhóm)</strong> là tốc độ chạy thật trung bình của chiếc xe.</p>

<ul>
  <li><strong>Biểu đồ Burndown (Công việc còn lại theo thời gian):</strong> Trục ngang ghi từng ngày trong iteration (<code>D00</code> đến <code>D10</code>). Trục dọc ghi <strong>tổng Story Points còn lại</strong> (hoặc số giờ còn lại). Trên biểu đồ có hai đường: <strong>Đường lý tưởng (Ideal Line)</strong> chạy thẳng đều từ tổng điểm cam kết về 0, và <strong>Đường thực tế (Actual Line)</strong> <em>chỉ tụt xuống</em> khi một Issue thực sự đạt <strong>Definition of Done (Định nghĩa Hoàn thành)</strong> — tức là đã code xong, có test, CI xanh, có người review và đã merge vào <code>main</code>.</li>
  <li><strong>Velocity (Vận tốc giao hàng của nhóm):</strong> Là tổng số Story Points của các Issue <em>thật sự đạt Definition of Done</em> trong một iteration. Ví dụ, ClinicBook G03 cam kết <code>28 SP</code> ở Iteration 2 nhưng chỉ có <code>22 SP</code> vượt review và merge sạch (còn <code>4 SP</code> làm dở và <code>2 SP</code> bấm Done tay không có MR) thì Velocity thật của Iteration 2 là <strong>22 SP</strong> — không phải 28, cũng không phải 24.</li>
</ul>

<p><strong>Cách đọc 4 hình dáng kinh điển của biểu đồ Burndown ngay từ Ngày 5 (lúc còn cứu kịp):</strong></p>

<table>
  <thead>
    <tr>
      <th>Hình dáng Burndown</th>
      <th>Nhìn thấy gì trên biểu đồ?</th>
      <th>Nguyên nhân gốc ở nhóm sinh viên</th>
      <th>Hành động xử lý ngay</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Bám sát đường chéo lý tưởng</strong></td>
      <td>Đường thực tế nhích xuống từng nấc nhỏ đều đặn mỗi 1–2 ngày.</td>
      <td>Task chia nhỏ hợp lý (≤ 1 ngày), review MR nhanh và cả nhóm tích hợp đều.</td>
      <td>Giữ nguyên nhịp; chuẩn bị dữ liệu mẫu demo từ Ngày 8.</td>
    </tr>
    <tr>
      <td><strong>2. Vách đá phẳng lì rồi rơi thẳng đứng ngày 9–10</strong></td>
      <td>Đường thực tế đi ngang suốt 7–8 ngày rồi tụt cái rụp sát giờ chấm.</td>
      <td>Task quá to (như 1 Issue ôm 8 SP), hoặc thành viên giữ code trên máy cá nhân không chịu mở MR sớm.</td>
      <td>Chẻ nhỏ Issue ngay ở Ngày 5 và bắt buộc mở MR nhỏ cách mỗi 2 ngày.</td>
    </tr>
    <tr>
      <td><strong>3. Bật ngược lên cao giữa chừng</strong></td>
      <td>Đường thực tế nhảy vọt <em>cao hơn</em> cả mức xuất phát ban đầu.</td>
      <td><strong>Scope creep (phình phạm vi):</strong> tự ý nhồi thêm tính năng mới giữa iteration mà không bỏ bớt việc cũ.</td>
      <td>Khoá phạm vi iteration; đẩy mọi ý tưởng mới phát sinh về Product Backlog cho iteration kế tiếp.</td>
    </tr>
    <tr>
      <td><strong>4. Đi ngang lơ lửng, không chạm 0 ở ngày cuối</strong></td>
      <td>Tụt rất đẹp tới Ngày 6 rồi khựng lại, còn dư một đoạn ở Ngày 10 (y hệt dữ liệu demo ClinicBook G03 bên dưới!).</td>
      <td>Một thành viên đứng hình không ra sản phẩm, vướng phụ thuộc chưa gỡ, hoặc nhóm ôm việc vượt quá năng lực thật.</td>
      <td>Soi đích danh Issue bị kẹt, gỡ blocker/báo sớm, và lấy trung bình Velocity thật làm trần cam kết cho kỳ sau (Iter 1 = <code>20 SP</code>, Iter 2 = <code>22 SP</code> ⇒ Iter 3 chỉ nhận ~<code>21 SP</code>).</td>
    </tr>
  </tbody>
</table>

<p><strong>Hai luật vàng khi dùng Velocity:</strong> Thứ nhất, <strong>tuyệt đối không so sánh Velocity giữa hai nhóm khác nhau</strong> — thang "3 SP" của Nhóm G03 neo theo Reference Story của riêng G03 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>), còn Nhóm G07 có thể chấm cùng việc đó là "5 SP". Thứ hai, không dùng Velocity để phạt cá nhân; hãy dùng nó như thước đo dự báo để nhóm không bao giờ cam kết quá sức dẫn tới thức trắng đêm trước buổi review.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Trạng thái Dưa Hấu" (Watermelon Status: ngoài xanh nhưng trong đỏ).</strong> Nhiều bạn kéo Issue sang <code>Done</code> ở Ngày 4 chỉ vì "chạy được trên máy em rồi", dù chưa viết test, chưa mở MR và chưa ghép với frontend. Biểu đồ Burndown nhìn xanh mướt cả tuần — cho tới Ngày 9 lúc gộp nhánh thì xung đột vỡ ba API và sập ngay trước buổi demo. Hãy giữ một quy tắc thép: <strong>không đốt một Story Point nào cho tới khi MR được gộp vào <code>main</code> với pipeline CI xanh</strong>.</p></div>

<p>Xem thêm cách kết hợp các sự kiện Scrum và báo cáo tiến độ ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-1-2-scrum">Agile Teamwork — Bài 1.2: Sự kiện và sản phẩm của Scrum</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-3-bao-cao">Bài 6.3: Báo cáo tiến độ và rủi ro</a>.</p>

<h3>4. Buổi Review Iteration 45 phút (On-going Assessment): chuẩn bị demo và kịch bản ai nói gì (CQ7.1)</h3>
<p>Theo FLM WDP301, mỗi lần trong 3 đợt <strong>On-going Assessment</strong> (mỗi đợt chiếm 20% điểm môn, điều kiện &gt; 0) cho nhóm <strong>45 phút</strong> để trình diễn phần sản phẩm chạy được, bộ hồ sơ nộp (SRS, SDS, Codes, Tasks/Issues Log) và chứng minh đóng góp LOC cá nhân (mục tiêu <strong>180 LOC quy đổi</strong>/sinh viên/đợt). Hãy ví buổi Review Iteration như lúc bưng đĩa thức ăn nóng lên cho bếp trưởng nếm thử: đừng tốn 20 phút đọc chữ trên slide PowerPoint mô tả món ăn ngon ra sao trên lý thuyết — hãy mở ứng dụng chạy thật càng sớm càng tốt và đi theo luồng người dùng thật.</p>

<p>Trả lời thẳng câu hỏi kiến tạo <strong>CQ7.1</strong> (<em>"Màn nào xong để demo?"</em>), FLM quy định tổng thời lượng là 45 phút/nhóm; cách chia 4 khối dưới đây là <strong>khung dàn dựng gợi ý</strong> (không phải quy định bắt buộc của FLM) để nhóm không bao giờ bị hết giờ khi chưa kịp khoe tính năng "viên ngọc":</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">00–05 phút · Mở đầu &amp; Nhật ký</span><span class="lz-v">Trưởng nhóm chốt mục tiêu Iteration, mở thẳng Milestone GitLab / Tasks Log đối chiếu Kế hoạch vs. Đã hoàn thành (CQ7.1), và báo thẳng hạng mục nào chưa xong cùng lý do.</span></div>
  <div class="lz-layer"><span class="lz-k">05–23 phút · Demo sống đầu-cuối (18 phút)</span><span class="lz-v">Chạy toàn bộ demo trên <strong>một máy chính duy nhất</strong> theo mạch câu chuyện liền mạch của các tính năng đã merge (Bệnh nhân đăng nhập → chọn khung giờ 30 phút → đặt khám → chạm luật chống trùng <code>BR-01</code> → xem &amp; lọc hàng đợi trên <code>SCR-07</code>). Chỉ demo phần đã gộp lên <code>main</code> — ở đây, luật huỷ trước 120 phút <code>BR-07</code> (<code>#26</code>) chỉ trình bày bằng unit test tầng service (<code>server/tests/cancel.test.mjs</code>) ở khối Kỹ thuật/Test vì route <code>PATCH</code> huỷ và giao diện <code>#29</code> chưa được merge.</span></div>
  <div class="lz-layer"><span class="lz-k">23–30 phút · Kỹ thuật, Test &amp; LOC</span><span class="lz-v">Chiếu nhanh SDS/hợp đồng API vừa cập nhật, chạy thử bộ test tự động (<code>node --test</code>, chạy cả <code>booking.test.mjs</code> và <code>cancel.test.mjs</code> kiểm ca biên 119/120 phút của <code>BR-07</code>) hoặc mở huy hiệu GitLab CI xanh, và điểm qua danh sách MR đã gộp + bảng LOC của từng thành viên.</span></div>
  <div class="lz-layer"><span class="lz-k">30–45 phút · Vấn đáp cá nhân &amp; Ghi chú</span><span class="lz-v">Giảng viên hỏi xoáy từng thành viên về mã nguồn, luật nghiệp vụ, lịch sử Git và thiết kế. Một bạn được phân công làm thư ký ghi ngay mọi góp ý của giảng viên thành Issue GitLab cho iteration tiếp theo.</span></div>
</div>

<h4>Kịch bản phân vai: "Ai nói gì?" của nhóm ClinicBook G03 (Iteration 2)</h4>
<p>Không gì đốt sạch thời gian demo nhanh bằng cảnh năm bạn rút dây HDMI cắm qua cắm lại năm cái laptop, đăng xuất đăng nhập loạn xạ và thì thầm "tới lượt ai nói nhỉ?". Hãy chốt bảng phân vai gọn trong khung <code>00–23′</code> (mở đầu + 18 phút demo sống) trước ngày chấm ít nhất 24 giờ để giữ trọn khối <code>23–30′</code> cho Kỹ thuật/Test và <code>30–45′</code> cho Vấn đáp:</p>

<table>
  <thead>
    <tr>
      <th>Thành viên</th>
      <th>Khung giờ &amp; Phần trình bày</th>
      <th>Màn hình / Luồng phụ trách (CQ7.1)</th>
      <th>Bằng chứng kỹ thuật sẵn sàng mở nếu bị hỏi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Dev A (Leader)</strong></td>
      <td>00–05′ Mở đầu + 05–08′ Luồng API đặt khám</td>
      <td>GitLab Milestone, Burndown, luồng tạo lịch khám thành công &amp; API lọc theo bác sĩ (<code>#23</code>, <code>#28</code>)</td>
      <td><code>appointments.route.mjs</code>, MR đã gộp <code>!16</code> &amp; <code>!21</code>, phản hồi <code>201</code>/<code>409</code></td>
    </tr>
    <tr>
      <td><strong>Dev B (BA/Dev)</strong></td>
      <td>08–12′ Luật nghiệp vụ ("viên ngọc")</td>
      <td>Demo sống chặn đặt trùng ca (<code>BR-01</code>, <code>#22</code>) &amp; giải thích luật huỷ 120 phút <code>BR-07</code> (<code>#26</code>, kiểm chứng bằng unit test tầng service — chưa demo UI nút huỷ)</td>
      <td><code>booking-rules.mjs</code> (<code>SLOT_ALREADY_BOOKED</code>), <code>cancel.service.mjs</code> &amp; <code>cancel.test.mjs</code> (ca biên 119 phút trả <code>TOO_LATE_TO_CANCEL</code> vs 120 phút trả <code>ok</code>)</td>
    </tr>
    <tr>
      <td><strong>Dev C (BE Lead)</strong></td>
      <td>12–16′ Bộ sinh ca trực (+ dẫn 23–30′ Kỹ thuật/Test)</td>
      <td>Sinh khung giờ 30 phút (<code>BR-06</code>, <code>#21</code>) &amp; chạy trực tiếp <code>node --test</code> (<code>#25</code>, <code>#26</code>) ở khối <code>23–30′</code></td>
      <td><code>schedule.service.mjs</code>, <code>booking.test.mjs</code>, <code>cancel.test.mjs</code>, log xanh trên GitLab CI</td>
    </tr>
    <tr>
      <td><strong>Dev D (FE/QA)</strong></td>
      <td>16–20′ Giao diện React đặt khám &amp; hàng đợi</td>
      <td><code>BookingSummary</code> (<code>SCR-04</code>, <code>#24</code>) &amp; <code>DoctorQueuePage</code> lọc trạng thái + trạng thái rỗng (<code>SCR-07</code>, <code>#27</code>)</td>
      <td>State/gọi API trên React, tab Network của DevTools, xử lý empty-state</td>
    </tr>
    <tr>
      <td><strong>Dev E (Doc/Dev)</strong></td>
      <td><em>(Khung dự kiến nếu hoạt động)</em> 20–23′ Lịch sử khám &amp; thẻ Admin</td>
      <td>Chỉ demo màn đã gộp lên <code>main</code> (bỏ trống hoặc làm đệm thời gian ở Iter 2 vì <code>#29</code> &amp; <code>#30</code> chưa merge — tuyệt đối không diễn giả trên nhánh chưa merge)</td>
      <td>Báo cáo trung thực nếu chưa xong — không cắt ghép ảnh màn hình giả</td>
    </tr>
  </tbody>
</table>

<p><strong>Luật Đóng băng T-24h (Demo Freeze):</strong> Đóng băng nhánh <code>main</code> <strong>trước buổi On-going Assessment 24 tiếng</strong>. Tối hôm trước chỉ dành cho bốn việc: nạp dữ liệu mẫu (seed) có tài khoản đăng nhập sẵn cho bệnh nhân/bác sĩ/admin, bấm giờ diễn tập một lần để phần <strong>mở đầu + 18 phút demo sống xong gọn trước phút 23</strong> (và khối Kỹ thuật/Test kết thúc trước phút 30), cài chạy dự phòng trên máy thứ hai, và quay một đoạn video màn hình dài 5 phút phòng sự cố rớt Wi-Fi phòng học. <strong>Tuyệt đối không sửa "thêm chút xíu cho đẹp" 15 phút trước khi bước vào lớp.</strong> (Riêng kịch bản chi tiết buổi <em>Thuyết trình cuối kỳ 45 phút</em> trước hội đồng ≥ 2 giảng viên kèm Release Document và ngân hàng hỏi đáp theo CLO, xem kỹ ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-3-bao-ve-iteration-cuoi">Bài 7.3</a>.)</p>

<p><strong>Chế độ Tự học một mình (Solo Mode):</strong> Tự quay một video màn hình liền mạch dài 6 phút: mở Tasks/Issues Log → demo sống luồng nghiệp vụ → chạy <code>node --test</code>. Xem lại video đó: chỗ nào bạn ấp úng hay mất công gõ dữ liệu mẫu chính là chỗ cần tinh chỉnh.</p>

<h3>5. Retrospective (Start / Stop / Continue) và Biên bản họp (Meeting Minutes — CQ18.2)</h3>
<p>Ngay sau buổi Review Iteration — khi ký ức còn nóng hổi — cả nhóm dành 30 phút họp <strong>Retrospective (họp nhìn lại để cải tiến)</strong>. Hãy liên tưởng tới đội bóng ngồi xem lại băng ghi hình sáng thứ Hai sau trận đấu: mục tiêu KHÔNG phải chỉ mặt mắng thủ môn, mà là tìm ra <em>vì sao</em> hàng phòng ngự bị hở cánh phải để chỉnh sơ đồ chiến thuật trước vòng đấu sau. Hoạt động này trả lời trực tiếp <strong>CQ18.2</strong> (tự đánh giá) và tạo tư liệu thực tế cho <strong>CQ18.3</strong> (nhóm học được gì).</p>

<h4>Khung Start / Stop / Continue (áp dụng thực tế cho ClinicBook G03)</h4>
<p>Nhóm không cần phần mềm cầu kỳ. Chỉ cần mở một tài liệu chia sẻ kẻ ba cột, cho mọi người 5 phút im lặng tự viết nhận xét dựa trên sự kiện thật, rồi bình chọn ra <strong>từ 1 đến 3 hành động quan trọng nhất</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Cột Retro</th>
      <th>Câu hỏi gợi mở</th>
      <th>Ví dụ cụ thể của ClinicBook G03 (sau Iteration 2)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>START</strong> (Bắt đầu làm)</td>
      <td>Thói quen mới nào sẽ ngăn nỗi đau lớn nhất lặp lại ở kỳ tới?</td>
      <td>1. Review mọi MR mở mới trong vòng 24 giờ để không dồn ứ sang Ngày 9.<br>2. Chạy script Burndown &amp; Git Audit vào tối Ngày 5 để phát hiện sớm thẻ đứng hình.</td>
    </tr>
    <tr>
      <td><strong>STOP</strong> (Ngừng làm ngay)</td>
      <td>Thói quen xấu nào vừa làm tốn thời gian hoặc tạo rủi ro?</td>
      <td>1. Ngừng nhắn stand-up chung chung kiểu "đang làm tiếp" thiếu mã Issue và blocker.<br>2. Ngừng kéo tay Issue sang <code>Done</code> khi chưa có MR được merge lên <code>main</code>.</td>
    </tr>
    <tr>
      <td><strong>CONTINUE</strong> (Tiếp tục phát huy)</td>
      <td>Điểm mạnh nào đang chạy tốt cần giữ vững?</td>
      <td>1. Giữ cách chia việc theo lát cắt dọc để ai cũng hiểu từ API tới UI và test.<br>2. Giữ pipeline CI + Review Bot chặn sạch <code>console.log</code> và secret cứng.</td>
    </tr>
  </tbody>
</table>

<p><strong>Quy tắc 1–3 hành động cụ thể (Action Items):</strong> Một buổi retro kết thúc bằng 12 lời hứa mơ hồ kiểu <em>"cả nhóm cố gắng chăm hơn"</em> hay <em>"giao tiếp tốt hơn"</em> sẽ không làm thay đổi điều gì cả. Chỉ chọn tối đa <strong>3 hành động đo được</strong> cho iteration sau, mỗi hành động gắn rõ <strong>Người chịu trách nhiệm (Owner)</strong> và <strong>Ngày kiểm lại</strong>. Đầu buổi retro kỳ kế tiếp, mở lại đúng 3 mục này xem nhóm đã làm thật hay chưa.</p>

<h4>Biên bản họp (Meeting Minutes — MoM): biến lời hứa miệng thành văn bản bảo vệ cả nhóm</h4>
<p>Trong nhóm năm sinh viên, thoả thuận miệng rất dễ bay màu sau 48 tiếng ("Mình có nhận làm màn lịch sử khám trước Thứ 6 đâu!"). Ghi <strong>Biên bản họp (Meeting Minutes — MoM)</strong> ngắn gọn trong thư mục OneDrive dùng chung (<code>OneDrive/G03/Meeting-Minutes/</code>) chỉ mất 5 phút nhưng bảo vệ cả nhóm cực tốt. Một biên bản chuẩn gồm 6 mục gọn ghẽ: (1) <strong>Ngày giờ &amp; mục tiêu buổi họp</strong>, (2) <strong>Thành phần tham dự &amp; vắng mặt</strong> (ghi rõ có phép hay không phản hồi), (3) <strong>Tóm tắt kết quả rà soát</strong>, (4) <strong>Các quyết định đã chốt</strong>, (5) <strong>Bảng Hành động (Action Items: Việc · Người phụ trách · Hạn · Mã Issue)</strong>, và (6) <strong>Xác nhận của thành viên</strong> (nhắn đồng ý trên nhóm chat và lưu vào biên bản). Mẫu điền sẵn đầy đủ nằm ngay ở Mục 8.</p>

<p>Đọc sâu hơn về cách tổ chức retro hiệu quả và ghi biên bản họp đi làm ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-2-planning-retro">Agile Teamwork — Bài 6.2: Planning và retro thay đổi được điều gì đó</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-11-3-mui-gio-hop">Bài 11.3: Biên bản họp và xác nhận bằng văn bản</a>.</p>

<h3>6. Xử lý đồng đội không đóng góp, đóng góp công bằng, LOC cá nhân &amp; góc "gian lận Git"</h3>
<p>Giờ hãy nói thẳng tình huống sinh viên nào làm đồ án cũng từng sợ: <strong>phải làm sao khi một thành viên trong nhóm "lặn mất tăm", bỏ họp đứng, 9 ngày không có lấy một commit, hoặc nổi nóng khi bị nhắc việc?</strong> Vì nhóm WDP301 (4–6 người) do giảng viên xếp, bạn không thể tự ý "kick khỏi nhóm Zalo" — nhưng im lặng chịu trận sẽ kéo tụt điểm và tinh thần của cả bốn thành viên còn lại.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-4-sprint-va-nhom-a2.webp" alt="Minh hoạ đối chiếu tình huống nhóm mất cân bằng đóng góp với một chỗ trống trên thuyền bên trái và cảnh trưởng nhóm bình tĩnh trình bày bằng chứng lịch sử công việc minh bạch với giảng viên hướng dẫn bên phải"></p>

<h4>Thang leo thang 4 bước văn minh dựa trên bằng chứng (Evidence-Based Escalation Ladder)</h4>
<p>Xử lý đồng đội khó một cách bình tĩnh, chuyên nghiệp và <strong>luôn có bằng chứng giấy trắng mực đen</strong> — tuyệt đối không cãi vã công kích cá nhân trên nhóm chat:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhắn hỏi thăm riêng 1-1 (trong vòng 48h sau khi lỡ mốc)</div><div class="lz-nsub">Không vội quy chụp "lười": hỏi thẳng bạn ấy có đang kẹt kỹ thuật (React/Express/Git) hay bận việc gia đình không. Đề nghị ngồi ghép cặp (pair programming) 30 phút hoặc chia nhỏ Issue ra cho dễ bắt đầu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt cam kết ngắn hạn bằng chữ trên GitLab &amp; Biên bản họp</div><div class="lz-nsub">Nếu vẫn im lặng hoặc trễ tiếp, giao đúng 1 GitLab Issue nhỏ có hạn rõ ràng (ví dụ 48 giờ), nhắn xác nhận công khai trong kênh nhóm và ghi rõ vào Biên bản họp (ghi cả việc vắng họp không báo nếu có).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tổng hợp bằng chứng khách quan (không cảm tính)</div><div class="lz-nsub">Chỉ gom dữ kiện đo được: bảng GitLab Issue (được giao vs. MR đã merge), bảng kiểm toán <code>git log</code> (đã lọc file nhiễu lockfile/vendor), danh sách điểm danh trong Biên bản họp và ảnh chụp lịch sử nhắc việc có ngày giờ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Báo giảng viên SỚM (từ tuần 3–4 / quanh On-going 1)</div><div class="lz-nsub">Gửi email bằng tài khoản <code>@fpt.edu.vn</code> hoặc gặp trực tiếp giảng viên ngay khi thấy dấu hiệu lặp lại — tuyệt đối không đợi tới tuần 9. Trình bày sự thật bình tĩnh và đề xuất phương án các bạn còn lại bảo vệ phạm vi cốt lõi.</div></div></div>
</div>

<h4>Đóng góp công bằng và LOC cá nhân (FLM 180 / 720 LOC quy đổi)</h4>
<p>Nhắc lại đúng quy định FLM đã học ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>: để đạt mức LOC tối đa, mỗi sinh viên cần <strong>180 LOC quy đổi (rated LOC)</strong> ở mỗi đợt On-going Assessment và <strong>720 LOC quy đổi</strong> ở Final Project Presentation. Điểm cốt lõi cần nhớ: FLM đánh giá LOC dựa trên <strong>độ phức tạp và chất lượng</strong> của màn hình/chức năng (thêm tính thực tế ở cuối kỳ) — <em>không phải</em> đếm số dòng thô trên file. Vì bảng quy đổi chi tiết do từng giảng viên lớp hướng dẫn, bạn luôn phải hỏi trực tiếp giảng viên lớp mình và không tự suy diễn số dòng Git thành điểm LOC.</p>

<p>Để đóng góp thực sự công bằng trong nhóm 5 người, hãy chia việc theo <strong>lát cắt dọc (vertical slice)</strong>: mỗi thành viên phụ trách trọn tối thiểu một luồng có logic thật (schema/service → API endpoint → màn hình React → test), thay vì đẩy một bạn chỉ ngồi gõ Word và làm slide. Như vậy ai làm việc nghiêm túc cũng có MR rõ ràng, đạt mức LOC công bằng và có mã nguồn của chính mình để tự tin trả lời vấn đáp cá nhân.</p>

<h4>Góc kẻ xấu / Gian lận đóng góp ("Git &amp; LOC gaming"): 3 chiêu đối phó và cách lộ tẩy</h4>
<p>Cũng giống như lỗ hổng bảo mật trong mã nguồn, quy trình nhóm cũng có những kiểu "lách luật" hòng đánh lừa thống kê ngay trước giờ chấm. Bạn cần nhận diện ngay ba chiêu này:</p>
<ol>
  <li><strong>Bơm commit &amp; nhồi file nhiễu (Commit-stuffing / Lockfile &amp; Vendor inflation):</strong> Thành viên không làm gì suốt 9 ngày, tới 23h45 ngày thứ 10 bất ngờ commit cả tệp <code>package-lock.json</code>, gói giao diện tải sẵn từ mạng (<code>vendor/*.min.js</code>), hoặc sửa vài dấu cách trong <code>README.md</code> để bảng "+Lines" thô trên GitLab vọt lên cao nhất nhóm. <em>Cách chặn:</em> Luôn kiểm <strong>số ngày hoạt động (Active Days)</strong> và loại trừ lockfile/vendor/file sinh tự động — script Node ở Mục 7 bóc trần chiêu này trong một giây.</li>
  <li><strong>Giả danh tác giả &amp; "đứng tên hộ" (Author-spoofing):</strong> Vì Git cho phép ai cũng tự gõ <code>git config user.name</code> và <code>user.email</code> bất kỳ ở máy cục bộ, một người có thể nhờ người khác viết mã rồi đẩy dưới tên mình. <em>Cách chặn:</em> Thống nhất mọi thành viên dùng đúng email <code>@fpt.edu.vn</code>, review kỹ từng MR trước khi gộp, và ở môi trường chuyên nghiệp có thể bật ký commit SSH/GPG (xem <a href="/courses/git/learn?lessonSlug=git-12-2-ky-commit">Khoá Git — Bài 12.2: Ký commit chứng minh ai viết gì</a>). Tại FPTU, vòng Q&amp;A cá nhân sẽ lộ ngay người không hiểu mã do chính tài khoản mình commit — mà FLM quy định rõ điều kiện được vào thuyết trình cuối là <strong>không gian lận trong quá trình</strong>.</li>
  <li><strong>"Che giấu hộ" vì cả nể (Hiding a free-rider):</strong> Sợ mất lòng bạn bè nên nhóm âm thầm làm thay phần của bạn không đóng góp rồi vẫn ghi tên bạn đó lên slide báo cáo. <em>Cách chặn:</em> Đừng bao giờ che giấu! Khi lên hội đồng 45 phút, chỉ cần giảng viên yêu cầu bạn đó mở đúng hàm kiểm tra quyền hoặc giải thích một dòng code là toàn bộ câu chuyện sụp đổ, ảnh hưởng uy tín của cả nhóm. Minh bạch và báo sớm mới bảo vệ công bằng cho những người bỏ công sức thật.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Im lặng "gánh team" tới tận tuần 9 rồi tối trước buổi Thuyết trình cuối mới nhắn tin than với giảng viên.</strong> Nếu nhóm không hề lưu biên bản vắng họp, không chốt hạn bằng văn bản trên GitLab và không báo từ On-going 1 hoặc 2, giảng viên không đủ căn cứ quá trình để can thiệp công bằng vào phút chót — còn bạn thì kiệt sức và chất lượng tính năng lõi cũng đã bị kéo xuống. Hãy báo sớm, lịch sự và chỉ nói bằng số liệu thật.</p></div>

<p>Để xem thêm mẫu hội thoại xử lý đồng đội khó và nguyên tắc báo cáo <strong>Hourensou</strong> hay dùng tại FPT Software, xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-5-thanh-vien">Agile Teamwork — Bài 6.5: Khi một thành viên trễ, im lặng hoặc xung đột</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">Bài 9.7: Báo cáo ngày/tuần và Hourensou</a>.</p>

<h3>7. Demo chạy thật: script Node.js tính Burndown, Velocity &amp; kiểm toán đóng góp từ <code>git log</code></h3>
<p>Thay vì đoán mò nhóm đang nhanh hay chậm, hay tranh cãi cảm tính xem ai làm nhiều hơn ai, ta sẽ tự chạy bộ công cụ <strong>Đo nhịp Iteration &amp; Kiểm toán đóng góp Git</strong> viết hoàn toàn bằng Node.js chuẩn (không cần cài gói ngoài, chạy mượt trên Node 22 LTS) trên một repo Git tạm mô phỏng 10 ngày thật của <strong>ClinicBook G03 — Iteration 2</strong>.</p>

<h4>Bước A — Dựng repo tạm mô phỏng 10 ngày lịch sử Iteration 2</h4>
<p>Lưu trọn vẹn script dưới đây thành tệp <code>01-tao-repo-iteration.sh</code> (trong thư mục mẫu bài học nằm ở <code>chay/wdp301-d6-4-sprint-va-nhom/01-tao-repo-iteration.sh</code>). Nhờ lấy <code>BASE_DIR</code> theo <code>dirname "$0"</code>, khi bạn chạy <code>bash 01-tao-repo-iteration.sh</code> ở bất kỳ thư mục thực hành nào, kho Git tạm <code>repo-demo/</code> luôn được tạo ngay cạnh script để <code>03-thong-ke-dong-gop-git.mjs</code> tìm thấy ngay. Script dùng danh tính giả (<code>Dev A</code>..<code>Dev E</code>, email <code>@example.com</code>) và ngày commit cố định từ Ngày 1 (<code>2026-10-05</code>) tới Ngày 10 (<code>2026-10-14</code>): bốn bạn Dev A, B, C, D commit đều đặn theo chuẩn Conventional Commits gắn mã Issue <code>#21..#28</code> (gồm cả <code>server/tests/booking.test.mjs</code> ở <code>#25</code> và <code>server/tests/cancel.test.mjs</code> kiểm ca biên 119/120 phút cho <code>BR-07</code> ở <code>#26</code> — bạn có thể chạy ngay <code>cd repo-demo &amp;&amp; node --test</code>), trong khi Dev E biến mất suốt 9 ngày rồi 23h42 đêm cuối cùng đổ một gói giao diện tải sẵn <code>client/vendor/copied-theme.min.js</code> cùng <code>package-lock.json</code> và thêm một dấu cách vào <code>README.md</code>:</p>

<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
REPO_DIR="$BASE_DIR/repo-demo"

rm -rf "$REPO_DIR"
mkdir -p "$REPO_DIR"
cd "$REPO_DIR"

git -c init.defaultBranch=main init -q

commit_as() {
  local name="$1"
  local email="$2"
  local date_iso="$3"
  local msg="$4"
  git add -A
  GIT_AUTHOR_DATE="$date_iso" GIT_COMMITTER_DATE="$date_iso" &#92;
    git -c user.name="$name" -c user.email="$email" &#92;
    commit -q -m "$msg"
}

mkdir -p server/services server/routes server/tests client/src/pages client/vendor docs

cat &lt;&lt;'EOF' &gt; README.md
# ClinicBook (Team G03) — Iteration 2 Demo Repository
MERN clinic appointment booking system.
EOF
commit_as "Dev A" "dev.a@example.com" "2026-10-05T09:00:00+07:00" "chore(init): initialize Iteration 2 baseline for ClinicBook G03"

<span class="tok-comment"># Ngày 1 — Dev C dựng service sinh khung giờ khám</span>
cat &lt;&lt;'EOF' &gt; server/services/schedule.service.mjs
export function generateTimeSlots(startHour, endHour, stepMinutes = 30) {
  const slots = [];
  for (let m = startHour * 60; m &lt; endHour * 60; m += stepMinutes) {
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    slots.push(&#96;&#36;{hh}:&#36;{mm}&#96;);
  }
  return slots;
}
EOF
commit_as "Dev C" "dev.c@example.com" "2026-10-05T15:30:00+07:00" "feat(schedule): generate 30-min doctor slots (#21)"

<span class="tok-comment"># Ngày 2 — Dev B thêm luật chống đặt trùng BR-01</span>
cat &lt;&lt;'EOF' &gt; server/services/booking-rules.mjs
export function validateBookingSlot(existingSlots, requestedSlot) {
  if (!requestedSlot || typeof requestedSlot !== 'string') {
    return { ok: false, code: 'INVALID_SLOT' };
  }
  if (existingSlots.includes(requestedSlot)) {
    return { ok: false, code: 'SLOT_ALREADY_BOOKED' };
  }
  return { ok: true };
}
EOF
commit_as "Dev B" "dev.b@example.com" "2026-10-06T10:15:00+07:00" "feat(booking): prevent double booking per doctor slot (#22)"

<span class="tok-comment"># Ngày 3 — Dev A thêm route tạo lịch khám + chặn trùng</span>
cat &lt;&lt;'EOF' &gt; server/routes/appointments.route.mjs
import { validateBookingSlot } from '../services/booking-rules.mjs';

export function handleCreateBooking(store, payload) {
  const existing = store.filter((x) =&gt; x.doctorId === payload.doctorId).map((x) =&gt; x.slot);
  const check = validateBookingSlot(existing, payload.slot);
  if (!check.ok) return { status: 409, body: check };
  const record = { id: &#96;apt-&#36;{store.length + 1}&#96;, ...payload, status: 'BOOKED' };
  store.push(record);
  return { status: 201, body: { ok: true, data: record } };
}
EOF
commit_as "Dev A" "dev.a@example.com" "2026-10-07T14:20:00+07:00" "feat(api): add create booking handler with conflict guard (#23)"

<span class="tok-comment"># Ngày 4 — Dev D tạo component React xác nhận đặt lịch</span>
cat &lt;&lt;'EOF' &gt; client/src/pages/BookingPage.jsx
export function BookingSummary({ doctorName, slot, onConfirm }) {
  return {
    heading: &#96;Book appointment with &#36;{doctorName}&#96;,
    selectedSlot: slot,
    canSubmit: Boolean(doctorName &amp;&amp; slot &amp;&amp; typeof onConfirm === 'function'),
  };
}
EOF
commit_as "Dev D" "dev.d@example.com" "2026-10-08T16:10:00+07:00" "feat(ui): create BookingSummary view component (#24)"

<span class="tok-comment"># Ngày 5 — Dev C thêm unit test cho bộ sinh ca &amp; luật chống trùng</span>
cat &lt;&lt;'EOF' &gt; server/tests/booking.test.mjs
import assert from 'node:assert/strict';
import { generateTimeSlots } from '../services/schedule.service.mjs';
import { validateBookingSlot } from '../services/booking-rules.mjs';

assert.equal(generateTimeSlots(8, 10, 30).length, 4);
assert.equal(validateBookingSlot(['08:30'], '08:30').ok, false);
assert.equal(validateBookingSlot(['08:30'], '09:00').ok, true);
EOF
commit_as "Dev C" "dev.c@example.com" "2026-10-09T11:40:00+07:00" "test(booking): cover slot generation and duplicate guard (#25)"

<span class="tok-comment"># Ngày 6 — Dev B thêm luật huỷ BR-07 + unit test ca biên 119/120 phút</span>
cat &lt;&lt;'EOF' &gt; server/services/cancel.service.mjs
export const CANCEL_MIN_BEFORE_MIN = 120;

export function canCancelAppointment(startMs, nowMs, status) {
  if (status !== 'BOOKED') return { ok: false, code: 'INVALID_STATUS' };
  const diffMinutes = (startMs - nowMs) / 60000;
  if (diffMinutes &lt; CANCEL_MIN_BEFORE_MIN) {
    return { ok: false, code: 'TOO_LATE_TO_CANCEL' };
  }
  return { ok: true };
}
EOF

cat &lt;&lt;'EOF' &gt; server/tests/cancel.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { canCancelAppointment } from '../services/cancel.service.mjs';

const START_MS = Date.parse('2026-10-15T10:00:00Z');

test('BR-07 rejects cancellation at 119 minutes before start', () =&gt; {
  const res = canCancelAppointment(START_MS, START_MS - 119 * 60000, 'BOOKED');
  assert.deepEqual(res, { ok: false, code: 'TOO_LATE_TO_CANCEL' });
});

test('BR-07 allows cancellation at 120 minutes before start', () =&gt; {
  const res = canCancelAppointment(START_MS, START_MS - 120 * 60000, 'BOOKED');
  assert.deepEqual(res, { ok: true });
});
EOF
commit_as "Dev B" "dev.b@example.com" "2026-10-10T17:05:00+07:00" "feat(cancel): enforce 120-min BR-07 cancellation cutoff with tests (#26)"

<span class="tok-comment"># Ngày 7 — Dev D làm bộ lọc trạng thái màn hàng đợi bác sĩ</span>
cat &lt;&lt;'EOF' &gt; client/src/pages/DoctorQueuePage.jsx
export function filterQueueByStatus(appointments, statusFilter) {
  if (!statusFilter || statusFilter === 'ALL') return appointments;
  return appointments.filter((item) =&gt; item.status === statusFilter);
}
EOF
commit_as "Dev D" "dev.d@example.com" "2026-10-11T15:00:00+07:00" "feat(ui): filter doctor queue by status (#27)"

<span class="tok-comment"># Ngày 8 — Dev A thêm endpoint liệt kê lịch khám theo bác sĩ</span>
cat &lt;&lt;'EOF' &gt;&gt; server/routes/appointments.route.mjs

export function handleListByDoctor(store, doctorId) {
  return {
    status: 200,
    body: { ok: true, items: store.filter((x) =&gt; x.doctorId === doctorId) },
  };
}
EOF
commit_as "Dev A" "dev.a@example.com" "2026-10-12T10:30:00+07:00" "feat(api): add doctor appointment listing endpoint (#28)"

<span class="tok-comment"># Ngày 9 — Dev D thêm thông báo empty-state + Dev B đồng bộ tài liệu API</span>
cat &lt;&lt;'EOF' &gt;&gt; client/src/pages/DoctorQueuePage.jsx

export function buildEmptyQueueMessage(statusFilter) {
  return statusFilter === 'ALL'
    ? 'No appointments scheduled today.'
    : &#96;No appointments in status &#36;{statusFilter}.&#96;;
}
EOF
commit_as "Dev D" "dev.d@example.com" "2026-10-13T16:45:00+07:00" "fix(ui): show clear empty state on doctor queue (#27)"

cat &lt;&lt;'EOF' &gt; docs/api-contract-iter2.md
# Iteration 2 API Contract
- POST /api/v1/appointments -&gt; 201 / 409 SLOT_ALREADY_BOOKED
- GET /api/v1/appointments?doctorId=... -&gt; 200
- PATCH /api/v1/appointments/:id/cancel -&gt; 200 / 409 TOO_LATE_TO_CANCEL (planned for Iter 3; BR-07 service rule ready in #26)
EOF
commit_as "Dev B" "dev.b@example.com" "2026-10-13T18:10:00+07:00" "docs(api): sync Iteration 2 endpoints for review demo (#28)"

<span class="tok-comment"># Ngày 10 (đêm trước buổi review!) — Dev E đột ngột đổ file vendor + lockfile nhiễu</span>
{
  echo "// Downloaded third-party template bundle (not written by student)"
  for i in $(seq 1 120); do
    echo "export const unusedTemplateRow_&#36;{i} = 'clinic-theme-padding-&#36;{i}';"
  done
} &gt; client/vendor/copied-theme.min.js

{
  echo "{"
  echo '  "name": "clinicbook-demo",'
  echo '  "lockfileVersion": 3,'
  for i in $(seq 1 80); do
    echo "  &#92;"pkg-&#36;{i}&#92;": &#92;"1.0.&#36;{i}&#92;","
  done
  echo '  "pkg-final": "1.0.0"'
  echo "}"
} &gt; package-lock.json

commit_as "Dev E" "dev.e@example.com" "2026-10-14T23:42:00+07:00" "update code"

echo " " &gt;&gt; README.md
commit_as "Dev E" "dev.e@example.com" "2026-10-14T23:48:00+07:00" "fix readme"

echo "=== ClinicBook G03 — Iteration 2 Git History (10 days) ==="
git log --date=short --format="%h %ad  %&lt;(6)%an  %s" --reverse</code></pre>

<div class="out">=== ClinicBook G03 — Iteration 2 Git History (10 days) ===
b42ece5 2026-10-05  Dev A   chore(init): initialize Iteration 2 baseline for ClinicBook G03
bb9579e 2026-10-05  Dev C   feat(schedule): generate 30-min doctor slots (#21)
a833577 2026-10-06  Dev B   feat(booking): prevent double booking per doctor slot (#22)
7ad0b64 2026-10-07  Dev A   feat(api): add create booking handler with conflict guard (#23)
be59714 2026-10-08  Dev D   feat(ui): create BookingSummary view component (#24)
b7fa0a0 2026-10-09  Dev C   test(booking): cover slot generation and duplicate guard (#25)
65509dd 2026-10-10  Dev B   feat(cancel): enforce 120-min BR-07 cancellation cutoff with tests (#26)
1cc0b67 2026-10-11  Dev D   feat(ui): filter doctor queue by status (#27)
4a191bd 2026-10-12  Dev A   feat(api): add doctor appointment listing endpoint (#28)
ffc3cea 2026-10-13  Dev D   fix(ui): show clear empty state on doctor queue (#27)
f71541b 2026-10-13  Dev B   docs(api): sync Iteration 2 endpoints for review demo (#28)
c35647f 2026-10-14  Dev E   update code
d1f71b5 2026-10-14  Dev E   fix readme</div>

<h4>Bước B — Tính Burndown, Velocity &amp; soát vệ sinh Tasks/Issues Log bằng Node.js</h4>
<p>Trước tiên, lưu trọn vẹn tệp dữ liệu Iteration 2 của ClinicBook G03 bên dưới thành <code>iteration2-issues.json</code> trong cùng thư mục đặt các script:</p>

<pre><code class="language-json">{
  "project": "ClinicBook — Dat lich kham phong kham (Nhom G03)",
  "milestone": "Iteration 2 (B19-B30)",
  "totalDays": 10,
  "previousVelocities": [20],
  "issues": [
    {
      "id": 21,
      "title": "Generate 30-min doctor schedule slots (BR-06)",
      "assignee": "Dev C",
      "points": 3,
      "status": "Done",
      "mrId": "!14",
      "closedDay": 1
    },
    {
      "id": 22,
      "title": "Prevent double booking per doctor slot (BR-01)",
      "assignee": "Dev B",
      "points": 3,
      "status": "Done",
      "mrId": "!15",
      "closedDay": 2
    },
    {
      "id": 23,
      "title": "POST /api/v1/appointments with conflict guard",
      "assignee": "Dev A",
      "points": 3,
      "status": "Done",
      "mrId": "!16",
      "closedDay": 3
    },
    {
      "id": 24,
      "title": "React BookingSummary view &amp; slot selector",
      "assignee": "Dev D",
      "points": 3,
      "status": "Done",
      "mrId": "!17",
      "closedDay": 4
    },
    {
      "id": 25,
      "title": "Unit tests for schedule &amp; duplicate guard",
      "assignee": "Dev C",
      "points": 2,
      "status": "Done",
      "mrId": "!18",
      "closedDay": 5
    },
    {
      "id": 26,
      "title": "Enforce 120-min cancellation cutoff (BR-07)",
      "assignee": "Dev B",
      "points": 3,
      "status": "Done",
      "mrId": "!19",
      "closedDay": 6
    },
    {
      "id": 27,
      "title": "Doctor queue page with status filter &amp; empty state",
      "assignee": "Dev D",
      "points": 3,
      "status": "Done",
      "mrId": "!20",
      "closedDay": 9
    },
    {
      "id": 28,
      "title": "GET /api/v1/appointments by doctor + API docs",
      "assignee": "Dev A",
      "points": 2,
      "status": "Done",
      "mrId": "!21",
      "closedDay": 8
    },
    {
      "id": 29,
      "title": "Patient appointment list &amp; detail cancel UI (SCR-05, SCR-06)",
      "assignee": "Dev E",
      "points": 4,
      "status": "In Progress",
      "mrId": null,
      "closedDay": null
    },
    {
      "id": 30,
      "title": "Admin weekly shift summary widget (SCR-10)",
      "assignee": "Dev E",
      "points": 2,
      "status": "Done",
      "mrId": null,
      "closedDay": 10
    }
  ]
}</code></pre>

<p>Tiếp theo, lưu và chạy script <code>02-tinh-burndown-va-velocity.mjs</code> — script tự đọc <code>iteration2-issues.json</code> nằm cùng thư mục (hoặc nhận đường dẫn tệp JSON của chính nhóm bạn qua tham số dòng lệnh <code>process.argv[2]</code>). Hãy chú ý chốt chặn Definition of Done trong mã: một Issue chỉ được đốt điểm Burndown và cộng vào Velocity khi <code>status === 'Done'</code> <strong>VÀ</strong> có <code>mrId</code> đã gộp. Vì thế Issue <code>#30</code> — do Dev E bấm Done tay mà không có MR — bị máy bắt tại trận và loại khỏi Velocity:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d6-4-sprint-va-nhom/02-tinh-burndown-va-velocity.mjs</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, 'iteration2-issues.json');
const sprint = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const totalPoints = sprint.issues.reduce((sum, item) =&gt; sum + item.points, 0);
const hygieneWarnings = [];

<span class="tok-comment">// Chỉ tính là "Done thật" (đạt Definition of Done) khi status === 'Done' VÀ có liên kết MR đã gộp.</span>
const verifiedDone = [];
for (const issue of sprint.issues) {
  if (issue.status === 'Done' &amp;&amp; !issue.mrId) {
    hygieneWarnings.push(
      &#96;[NO_LINKED_MR] Issue #&#36;{issue.id} (&#36;{issue.assignee}, &#36;{issue.points} SP) marked Done without a merged MR -&gt; excluded from Velocity.&#96;
    );
  } else if (issue.status === 'Done' &amp;&amp; issue.mrId) {
    verifiedDone.push(issue);
  } else {
    hygieneWarnings.push(
      &#96;[UNFINISHED] Issue #&#36;{issue.id} (&#36;{issue.assignee}, &#36;{issue.points} SP) still "&#36;{issue.status}" at Day &#36;{sprint.totalDays} -&gt; carry over to next iteration.&#96;
    );
  }
}

console.log(&#96;=== BURNDOWN &amp; VELOCITY REPORT: &#36;{sprint.project} ===&#96;);
console.log(&#96;Milestone: &#36;{sprint.milestone} | Committed: &#36;{totalPoints} SP | Duration: &#36;{sprint.totalDays} days&#92;n&#96;);
console.log('Day | Ideal | Actual | Delta | Progress (Remaining SP)');
console.log('----+-------+--------+-------+-------------------------');

for (let day = 0; day &lt;= sprint.totalDays; day++) {
  const ideal = Number((totalPoints * (1 - day / sprint.totalDays)).toFixed(1));
  const burned = verifiedDone
    .filter((item) =&gt; item.closedDay !== null &amp;&amp; item.closedDay &lt;= day)
    .reduce((sum, item) =&gt; sum + item.points, 0);
  const actual = totalPoints - burned;
  const delta = Number((actual - ideal).toFixed(1));
  const barLen = Math.round((actual / totalPoints) * 20);
  const bar = '#'.repeat(barLen) + '.'.repeat(20 - barLen);
  const sign = delta &gt; 0 ? &#96;+&#36;{delta.toFixed(1)}&#96; : delta.toFixed(1);
  console.log(
    &#96;D&#36;{String(day).padStart(2, '0')} | &#36;{ideal.toFixed(1).padStart(5)} | &#36;{String(actual).padStart(6)} | &#36;{sign.padStart(5)} | [&#36;{bar}]&#96;
  );
}

const iter2Velocity = verifiedDone.reduce((sum, item) =&gt; sum + item.points, 0);
const allVelocities = [...sprint.previousVelocities, iter2Velocity];
const avgVelocity = (allVelocities.reduce((a, b) =&gt; a + b, 0) / allVelocities.length).toFixed(1);

console.log('&#92;n=== VELOCITY SUMMARY ===');
console.log(&#96;Verified Done (status=Done + linked MR): &#36;{iter2Velocity}/&#36;{totalPoints} SP (&#36;{verifiedDone.length}/&#36;{sprint.issues.length} issues)&#96;);
console.log(&#96;Historical velocities: &#36;{allVelocities.join(' -&gt; ')} SP | Recommended Iteration 3 target: ~&#36;{avgVelocity} SP&#96;);

console.log('&#92;n=== TASKS/ISSUES LOG HYGIENE AUDIT ===');
for (const w of hygieneWarnings) {
  console.log(&#96;- &#36;{w}&#96;);
}</code></pre>

<div class="out">=== BURNDOWN &amp; VELOCITY REPORT: ClinicBook — Dat lich kham phong kham (Nhom G03) ===
Milestone: Iteration 2 (B19-B30) | Committed: 28 SP | Duration: 10 days

Day | Ideal | Actual | Delta | Progress (Remaining SP)
----+-------+--------+-------+-------------------------
D00 |  28.0 |     28 |   0.0 | [####################]
D01 |  25.2 |     25 |  -0.2 | [##################..]
D02 |  22.4 |     22 |  -0.4 | [################....]
D03 |  19.6 |     19 |  -0.6 | [##############......]
D04 |  16.8 |     16 |  -0.8 | [###########.........]
D05 |  14.0 |     14 |   0.0 | [##########..........]
D06 |  11.2 |     11 |  -0.2 | [########............]
D07 |   8.4 |     11 |  +2.6 | [########............]
D08 |   5.6 |      9 |  +3.4 | [######..............]
D09 |   2.8 |      6 |  +3.2 | [####................]
D10 |   0.0 |      6 |  +6.0 | [####................]

=== VELOCITY SUMMARY ===
Verified Done (status=Done + linked MR): 22/28 SP (8/10 issues)
Historical velocities: 20 -&gt; 22 SP | Recommended Iteration 3 target: ~21.0 SP

=== TASKS/ISSUES LOG HYGIENE AUDIT ===
- [UNFINISHED] Issue #29 (Dev E, 4 SP) still "In Progress" at Day 10 -&gt; carry over to next iteration.
- [NO_LINKED_MR] Issue #30 (Dev E, 2 SP) marked Done without a merged MR -&gt; excluded from Velocity.</div>

<p>Đọc bảng kết quả đó như một trưởng nhóm chuyên nghiệp: từ <code>D00</code> đến <code>D06</code>, cả đội bám sát đường lý tưởng (độ lệch <code>Delta</code> xoay quanh <code>0</code>). Sang <code>D07</code>, tiến độ chững lại chậm <code>+2.6 SP</code> và kết thúc dư <code>+6.0 SP</code> — chỉ thẳng tới hai thẻ <code>#29</code> (chưa xong) và <code>#30</code> (bấm Done tay thiếu MR). Nhờ vậy nhóm chốt ngay hai quyết định sáng suốt cho Iteration 3: chỉ cam kết quanh <code>~21 SP</code> theo vận tốc lịch sử thật (<code>20 -&gt; 22 SP</code>) và rà lại nguyên nhân 6 SP của Dev E không có MR nào.</p>

<h4>Bước C — Kiểm toán đóng góp thật trực tiếp từ <code>git log --numstat</code></h4>
<p>Giờ chạy tiếp <code>chay/wdp301-d6-4-sprint-va-nhom/03-thong-ke-dong-gop-git.mjs</code> trên <code>repo-demo/</code> — hoặc truyền đường dẫn kho mã thật của nhóm bạn kèm hai cờ tuỳ chọn <code>--since=YYYY-MM-DD</code> và <code>--until=YYYY-MM-DD</code> để chỉ đếm đúng khung ngày của một iteration thay vì toàn bộ lịch sử kho mã. Hãy chú ý hai chi tiết quan trọng được cài sẵn trong script: định dạng dùng chữ hoa <code>%aN|%aE</code> (thay vì <code>%an|%ae</code>) để Git tự gộp người dùng nhiều email khi repo có tệp <code>.mailmap</code>, và tiêu đề bảng tự lấy tên thư mục repo khi chạy trên dự án khác:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d6-4-sprint-va-nhom/03-thong-ke-dong-gop-git.mjs</span>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cliArgs = process.argv.slice(2);
let customRepo = null;
const dateFlags = [];
for (const arg of cliArgs) {
  if (/^--since=&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(arg)) {
    dateFlags.push(&#96;&#36;{arg}T00:00:00&#96;);
  } else if (/^--until=&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(arg)) {
    dateFlags.push(&#96;&#36;{arg}T23:59:59&#96;);
  } else if (arg.startsWith('--since=') || arg.startsWith('--until=')) {
    dateFlags.push(arg);
  } else if (!arg.startsWith('--') &amp;&amp; !customRepo) {
    customRepo = arg;
  }
}
const repoDir = customRepo
  ? path.resolve(customRepo)
  : path.join(__dirname, 'repo-demo');
const repoLabel = customRepo ? path.basename(repoDir) : 'ClinicBook G03 — Iteration 2';

if (!fs.existsSync(path.join(repoDir, '.git'))) {
  console.error('Missing .git directory. Run bash 01-tao-repo-iteration.sh (in the same folder) first or pass a valid repo path.');
  process.exit(1);
}

const NOISE_PATTERNS = [
  /(^|&#92;/)package-lock&#92;.json$/,
  /(^|&#92;/)yarn&#92;.lock$/,
  /(^|&#92;/)pnpm-lock&#92;.yaml$/,
  /(^|&#92;/)vendor&#92;//,
  /(^|&#92;/)dist&#92;//,
  /&#92;.min&#92;.(js|css)$/,
];

function isNoiseFile(filePath) {
  return NOISE_PATTERNS.some((re) =&gt; re.test(filePath));
}

const gitArgs = [
  '-C',
  repoDir,
  'log',
  ...dateFlags,
  '--numstat',
  '--date=short',
  '--format=COMMIT|%H|%aN|%aE|%ad|%s',
];
const rawLog = execFileSync('git', gitArgs, { encoding: 'utf8' });

const byAuthor = new Map();
const allDates = new Set();
let current = null;

for (const line of rawLog.split('&#92;n')) {
  if (!line.trim()) continue;
  if (line.startsWith('COMMIT|')) {
    const [, hash, name, email, date, subject] = line.split('|');
    allDates.add(date);
    const key = &#96;&#36;{name} &lt;&#36;{email}&gt;&#96;;
    if (!byAuthor.has(key)) {
      byAuthor.set(key, { name, email, commits: 0, dates: new Set(), rawAdd: 0, rawDel: 0, codeAdd: 0, codeDel: 0, noiseAdd: 0 });
    }
    current = byAuthor.get(key);
    current.commits += 1;
    current.dates.add(date);
    continue;
  }
  if (current) {
    const parts = line.split('&#92;t');
    if (parts.length === 3) {
      const added = parts[0] === '-' ? 0 : Number(parts[0]);
      const deleted = parts[1] === '-' ? 0 : Number(parts[1]);
      current.rawAdd += added;
      current.rawDel += deleted;
      if (isNoiseFile(parts[2])) current.noiseAdd += added;
      else { current.codeAdd += added; current.codeDel += deleted; }
    }
  }
}

const sortedDates = [...allDates].sort();
if (sortedDates.length === 0) {
  console.log(&#96;=== GIT CONTRIBUTION AUDIT (&#36;{repoLabel}) ===&#96;);
  console.log('No commits matched the selected branch / date window.');
  process.exit(0);
}
const lastDay = sortedDates[sortedDates.length - 1];
const rows = [...byAuthor.values()].sort((a, b) =&gt; b.codeAdd - a.codeAdd);

console.log(&#96;=== GIT CONTRIBUTION AUDIT (&#36;{repoLabel}) ===&#96;);
console.log(&#96;Window: &#36;{sortedDates[0]} .. &#36;{lastDay} (&#36;{sortedDates.length} active repo days)&#92;n&#96;);
console.log('Member | Commits | ActiveDays | Raw +Lines | Code +Lines | Noise +Lines | Flags');
console.log('-------+---------+------------+------------+-------------+--------------+-----------------------------');
for (const r of rows) {
  const flags = [];
  if (r.dates.size === 1 &amp;&amp; r.dates.has(lastDay)) flags.push('LAST_DAY_ONLY');
  if (r.noiseAdd &gt; r.codeAdd) flags.push('NOISE_INFLATION');
  if (r.codeAdd &lt; 5) flags.push('VERY_LOW_CODE');
  console.log(
    &#96;&#36;{r.name.padEnd(6)} | &#36;{String(r.commits).padStart(7)} | &#36;{String(r.dates.size).padStart(10)} | &#36;{String(r.rawAdd).padStart(10)} | &#36;{String(r.codeAdd).padStart(11)} | &#36;{String(r.noiseAdd).padStart(12)} | &#36;{flags.length ? flags.join(', ') : 'OK'}&#96;
  );
}

console.log('&#92;nNote: Git line counts are an early participation signal, NOT FPTU rated LOC (180/720).');
console.log('Always cross-check with merged Merge Requests, code quality, tests, and GitLab Issues.');</code></pre>

<div class="out">=== GIT CONTRIBUTION AUDIT (ClinicBook G03 — Iteration 2) ===
Window: 2026-10-05 .. 2026-10-14 (10 active repo days)

Member | Commits | ActiveDays | Raw +Lines | Code +Lines | Noise +Lines | Flags
-------+---------+------------+------------+-------------+--------------+-----------------------------
Dev B  |       3 |          3 |         38 |          38 |            0 | OK
Dev A  |       3 |          3 |         19 |          19 |            0 | OK
Dev D  |       3 |          3 |         17 |          17 |            0 | OK
Dev C  |       2 |          2 |         16 |          16 |            0 | OK
Dev E  |       2 |          1 |        207 |           1 |          206 | LAST_DAY_ONLY, NOISE_INFLATION, VERY_LOW_CODE

Note: Git line counts are an early participation signal, NOT FPTU rated LOC (180/720).
Always cross-check with merged Merge Requests, code quality, tests, and GitLab Issues.</div>

<p>Nhìn dòng cuối của bảng output thật: nếu ai đó chỉ liếc tổng dòng thô (<code>Raw +Lines = 207</code>), nhìn thoáng qua tưởng Dev E viết mã <em>nhiều hơn cả bốn bạn kia cộng lại</em>! Nhưng ngay khi script tách riêng file nhiễu (<code>Noise +Lines = 206</code>) và đếm số ngày hoạt động (<code>ActiveDays = 1</code> — chỉ đúng đêm cuối cùng), sự thật hiện rõ ngay lập tức: <code>Code +Lines = 1</code> kèm ba lá cờ khách quan (<code>LAST_DAY_ONLY, NOISE_INFLATION, VERY_LOW_CODE</code>). Và nhớ kỹ dòng chú thích ở đáy bảng: kể cả dòng mã đã lọc nhiễu cũng chỉ là <strong>tín hiệu tham gia sớm</strong>, tuyệt đối không thay thế LOC quy đổi (180/720) được giảng viên chấm theo độ phức tạp và chất lượng.</p>

<div class="callout warn"><strong>Bốn lưu ý thực tế khi chạy Script 03 trên kho Git thật của nhóm bạn:</strong>
  <ul>
    <li><strong>Checkout đúng nhánh <code>main</code> mới nhất:</strong> <code>git log</code> luôn đọc lịch sử của nhánh đang checkout hiện tại, nên hãy chạy <code>git checkout main &amp;&amp; git pull</code> trước khi kiểm toán.</li>
    <li><strong>Lọc đúng khung thời gian của iteration:</strong> Nếu không truyền cờ ngày, <code>git log</code> sẽ đếm toàn bộ lịch sử từ đầu học kỳ. Hãy truyền thêm <code>--since=YYYY-MM-DD --until=YYYY-MM-DD</code> (ví dụ <code>node 03-thong-ke-dong-gop-git.mjs /duong-dan/repo --since=2026-10-05 --until=2026-10-14</code>) để tách riêng một iteration.</li>
    <li><strong>Gộp thành viên dùng hai email bằng <code>.mailmap</code>:</strong> Nếu một bạn vừa commit bằng Gmail cá nhân vừa dùng email <code>@fpt.edu.vn</code>, kết quả sẽ bị tách thành hai dòng trừ khi bạn tạo tệp <code>.mailmap</code> ở thư mục gốc repo (ví dụ <code>Dev B &lt;dev.b@fpt.edu.vn&gt; &lt;personal@gmail.com&gt;</code>) — định dạng <code>%aN/%aE</code> của script sẽ tự động áp dụng <code>.mailmap</code>.</li>
    <li><strong>Cẩn thận khi bật Squash Merge:</strong> Nếu dự án GitLab bật tuỳ chọn <em>Squash commits when MR is accepted</em>, nhiều commit rải rác suốt nhiều ngày sẽ bị nén thành đúng 1 commit mang ngày merge, làm đổi cả số <code>Commits</code> lẫn <code>ActiveDays</code>. Vì vậy luôn đối chiếu chéo với danh sách MR đã merge trên GitLab.</li>
  </ul>
</div>
<p>Muốn tự viết các truy vấn <code>git log</code> nâng cao hơn nữa, xem <a href="/courses/git/learn?lessonSlug=git-2-1-git-log">Khoá Git — Bài 2.1: git log — biến lịch sử thành một truy vấn</a>.</p>

<h3>8. Sản phẩm nộp được &amp; Checklist tự soát trước On-going Assessment</h3>
<div class="callout warn"><strong>Lưu ý quan trọng về biểu mẫu:</strong> Hai mẫu Markdown bên dưới (lưu trọn vẹn tại tệp <code>chay/wdp301-d6-4-sprint-va-nhom/mau-bien-ban-va-nhat-ky-clinicbook-g03.md</code>) là mẫu tham khảo chuẩn công nghiệp điền sẵn cho <strong>ClinicBook (Nhóm G03)</strong> để bạn chép sang OneDrive hoặc GitLab Wiki rồi sửa theo dự án mình. Đây <em>không</em> phải biểu mẫu chính thức của Đại học FPT — nếu giảng viên lớp phát mẫu Word/Excel riêng trong bộ <em>Guides &amp; Templates</em>, hãy dùng đúng cột và định dạng giảng viên phát.</div>

<h4>Mẫu A — Nhật ký Task/Issue (Tasks/Issues Log — chép sang OneDrive / GitLab Wiki)</h4>
<pre><code class="language-text"># Tasks/Issues Log — ClinicBook (Nhóm G03) — Iteration 2 (B19–B30)
Cập nhật: 15/10/2026 (đóng băng T-24h trước OA2 ngày 16/10/2026) | Milestone: Iteration 2 (B19-B30)

| Issue | Hạng mục công việc                                | UC / BR / Màn | Chủ   | SP | Trạng thái | MR  | Bằng chứng (Test / Demo)                                    |
|-------|---------------------------------------------------|---------------|-------|----|------------|-----|-------------------------------------------------------------|
| #21   | Sinh khung giờ khám 30 phút cho bác sĩ            | UC-05 / BR-06 | Dev C |  3 | Done       | !14 | node --test pass (4/4 ca)                                   |
| #22   | Chặn đặt trùng khung giờ bác sĩ                   | UC-03 / BR-01 | Dev B |  3 | Done       | !15 | API test trả 409 SLOT_ALREADY_BOOKED                        |
| #23   | POST /api/v1/appointments + chống trùng           | UC-03         | Dev A |  3 | Done       | !16 | Postman + API test trong tiến trình pass                    |
| #24   | Màn xác nhận đặt lịch &amp; chọn giờ (BookingSummary) | SCR-04        | Dev D |  3 | Done       | !17 | Ảnh chụp giao diện đính kèm MR !17                          |
| #25   | Unit test lịch khám &amp; luật chống trùng            | UC-03, UC-05  | Dev C |  2 | Done       | !18 | booking.test.mjs + GitLab CI pipeline xanh trên MR !18      |
| #26   | Luật huỷ lịch trước 120 phút (tầng service)       | UC-06 / BR-07 | Dev B |  3 | Done       | !19 | cancel.test.mjs 119/120 phút (TOO_LATE_TO_CANCEL / ok)      |
| #27   | Màn hàng đợi điều phối + lọc &amp; empty state        | SCR-07        | Dev D |  3 | Done       | !20 | Ảnh chụp bộ lọc &amp; trạng thái rỗng                           |
| #28   | GET /api/v1/appointments theo bác sĩ + docs       | UC-07         | Dev A |  2 | Done       | !21 | Test + đồng bộ api-contract-iter2.md                        |
| #29   | Danh sách lịch hẹn &amp; nút huỷ trang chi tiết       | SCR-05, SCR-06| Dev E |  4 | In Prog.   | —   | Dời sang Iter 3 (kèm route PATCH huỷ); báo giảng viên       |
| #30   | Thẻ tóm tắt ca trực tuần (Admin)                  | SCR-10        | Dev E |  2 | Reopened   | —   | Bấm Done tay thiếu MR (loại khỏi Velocity)                  |</code></pre>

<h4>Mẫu B — Biên bản họp Retrospective sau buổi Review (Meeting Minutes — MoM)</h4>
<pre><code class="language-text"># Biên bản họp — MoM-G03-Iter2-2026-10-16
- Thời gian: 16/10/2026, 20:00–20:45 (Google Meet — họp ngay tối sau buổi Review On-going Assessment 2)
- Tham dự (4/5): Dev A (Trưởng nhóm / Thư ký), Dev B, Dev C, Dev D
- Vắng mặt (1/5): Dev E (đã báo lịch trước 24h trên nhóm chat; không phản hồi — đã lưu ảnh chụp)

## 1. Tổng kết sau buổi Review Iteration 2 (On-going Assessment 2)
- Đạt chuẩn DoD (Code + Test + CI xanh + MR đã merge): 22/28 SP (#21..#28).
- Chuyển kỳ sau / loại khỏi Velocity: #29 (4 SP, chưa có MR), #30 (2 SP, mở lại vì bấm Done tay thiếu MR).
- Ghi nhận kiểm toán Git sau Ngày 10: Dev E đẩy file vendor + package-lock.json lúc 23:42–23:48 ngày 14/10 (Code +1, Noise +206).
- Góp ý giảng viên tại OA2: Luồng đặt lịch (BR-01) &amp; hàng đợi (SCR-07) demo ổn; ưu tiên bổ sung route
  PATCH /api/v1/appointments/:id/cancel (409 TOO_LATE_TO_CANCEL) và nối nút huỷ trên SCR-06 (#29) trong Iteration 3.

## 2. Retrospective (Start / Stop / Continue)
- START: Review mọi MR trong 24h; chạy tự động script burndown &amp; git audit vào tối Ngày 5.
- STOP: Stand-up mơ hồ thiếu mã Issue; kéo Done tay khi chưa có MR gộp vào main.
- CONTINUE: Chia việc theo lát cắt dọc; giữ CI + Review Bot chặn secret và console.log.

## 3. Bảng Hành động (Action Items)
| # | Hành động cụ thể                                                           | Phụ trách     | Hạn        | Theo dõi              |
|---|----------------------------------------------------------------------------|---------------|------------|-----------------------|
| 1 | Chốt phạm vi Iteration 3 quanh ~21–22 SP (theo Velocity), ưu tiên PATCH/#29| Dev A + Dev B | 18/10/2026 | Milestone Iter 3      |
| 2 | Tiếp nhận lại #29 (SCR-05, SCR-06) &amp; nối PATCH huỷ trên SCR-06 (BR-07)     | Dev D + Dev B | 21/10/2026 | Issue #29             |
| 3 | Gửi báo cáo bằng chứng Git/Issue/MoM sau OA2 về Dev E cho giảng viên       | Dev A         | 17/10/2026 | Email @fpt.edu.vn     |
| 4 | Chạy kiểm sức khoẻ Ngày 5 (Burndown + Git Audit) cho Iteration 3           | Dev A         | 23/10/2026 | OneDrive/G03/Telemetry|

## 4. Xác nhận
- Người lập biên bản: Dev A | Thành viên xác nhận: Dev B, Dev C, Dev D ngày 16/10/2026.</code></pre>

<h4>Checklist tự soát trước buổi On-going Assessment (gợi ý thực hành — không phải tiêu chí chấm chính thức của FU)</h4>
<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Mục cần kiểm trước buổi review 24 giờ</th>
      <th>Dấu hiệu đạt chuẩn</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>Có dấu vết họp đứng đều đặn</td><td>Đủ các đợt báo 3 câu hỏi (CQ3.1) gắn mã Issue và nêu rõ blocker trong suốt iteration.</td></tr>
    <tr><td>2</td><td>Tasks/Issues Log khớp GitLab</td><td>100% thẻ <code>Done</code> có liên kết MR đã merge vào <code>main</code>; không đóng hàng loạt đêm cuối.</td></tr>
    <tr><td>3</td><td>Đã tính Burndown &amp; Velocity thật</td><td>Chỉ tính điểm đã merge CI xanh; đã hiệu chỉnh mục tiêu iteration kế tiếp theo Velocity thực.</td></tr>
    <tr><td>4</td><td>Kịch bản demo 45 phút đã diễn tập</td><td>Mở đầu + 18 phút demo sống xong gọn trước phút 23 trên một máy (khối Kỹ thuật/Test xong trước phút 30); ai cũng có khung giờ nói về lát cắt của mình (CQ7.1).</td></tr>
    <tr><td>5</td><td>Đóng băng mã &amp; có phương án dự phòng</td><td><code>main</code> đóng băng trước 24h, có tài khoản seed sẵn, máy dự phòng + video quay dự phòng sẵn sàng.</td></tr>
    <tr><td>6</td><td>Đã lưu Retro &amp; Biên bản họp</td><td>Có bảng Start/Stop/Continue (CQ18.2) cùng 1–3 Action Items có chủ và hạn trên OneDrive.</td></tr>
    <tr><td>7</td><td>Đã chạy kiểm toán đóng góp Git</td><td>Đã lọc file nhiễu; nếu có thành viên không đóng góp đã gom đủ bằng chứng và báo giảng viên sớm.</td></tr>
    <tr><td>8</td><td>Bằng chứng LOC cá nhân rõ ràng</td><td>Mỗi thành viên chỉ ra được ngay MR, màn hình, luật nghiệp vụ và bài test của riêng mình khi bị hỏi.</td></tr>
  </tbody>
</table>

<p><em>Chuyển tiếp sang bài sau:</em> Áp dụng trọn vẹn Git Flow, MR + CI và vận hành iteration của Chương 6 vào thực hành chấm theo rubric ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Bài 6.5 (Lab Chương 6)</a>; và khi bước vào chặng cuối kỳ, chuẩn bị kỹ cho buổi thuyết trình trước hội đồng tại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-3-bao-ve-iteration-cuoi">Bài 7.3</a>.</p>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Bốn câu vấn đáp hay gặp trong các buổi On-going Assessment và Thuyết trình cuối (gắn trực tiếp với <strong>CQ3.1</strong>, <strong>CQ7.1</strong>, <strong>CQ18.2</strong>, <strong>CLO4</strong> và <strong>CLO5</strong>):</p>
<ol>
  <li><strong>Tuần trước em xong gì, tuần này đang làm gì, và đang vướng chỗ nào? (CQ3.1 / CLO4)</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "Tuần trước em hoàn thành Issue <code>#26</code> (luật huỷ lịch trước 120 phút <code>BR-07</code> ở tầng service), chạy xanh bộ test ca biên 119/120 phút trong <code>server/tests/cancel.test.mjs</code> (119 phút trả <code>TOO_LATE_TO_CANCEL</code>, 120 phút trả <code>ok</code>) và gộp qua MR <code>!19</code>. Sang Iteration 3 em đang ghép cặp với Dev A và Dev D để hoàn thiện route <code>PATCH /api/v1/appointments/:id/cancel</code> (trả <code>409 TOO_LATE_TO_CANCEL</code>) và nối nút huỷ trên trang chi tiết <code>SCR-06</code> (<code>#29</code>). Điểm vướng hiện tại là em muốn xin thầy/cô xác nhận xem bác sĩ có được phép huỷ lịch trong vòng dưới 120 phút khi có ca khẩn cấp hay không ạ."<br>
    <em>Câu trả lời kém hay gặp:</em> "Tuần trước em code mấy phần backend, tuần này em vẫn đang code tiếp, không vướng gì ạ."<br>
    <em>Vì sao:</em> Nêu chính xác mã Issue/MR và đặt câu hỏi làm rõ nghiệp vụ chứng tỏ bạn thực sự làm việc sâu chứ không trả lời cho qua chuyện.</li>
  <li><strong>Những màn hình và chức năng nào đã hoàn chỉnh để demo hôm nay — và vì sao hai Issue trong kế hoạch chưa đạt? (CQ7.1 / CLO5)</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "Trong 10 Issue cam kết (<code>28 SP</code>), nhóm em đã hoàn tất 8 Issue (<code>#21..#28</code>, <code>22 SP</code>) được review, chạy CI xanh và merge lên <code>main</code>: demo sống trên UI/API các luồng sinh ca khám 30 phút (<code>BR-06</code>), đặt lịch chống trùng ca (<code>BR-01</code>, <code>SCR-04</code>) và màn hàng đợi có lọc trạng thái (<code>SCR-07</code>), đồng thời trình bày luật huỷ lịch 120 phút (<code>BR-07</code>, <code>#26</code>) bằng bộ unit test tầng service <code>server/tests/cancel.test.mjs</code> (119 phút trả <code>TOO_LATE_TO_CANCEL</code>, 120 phút trả <code>ok</code>) — nhóm chưa demo nút huỷ trên <code>SCR-06</code> vì <code>#29</code> và route <code>PATCH</code> huỷ được chuyển sang Iteration 3. Hai thẻ <code>#29</code> và <code>#30</code> không được tính vào Velocity vì <code>#29</code> còn dở và <code>#30</code> chưa có MR gộp; nhóm đã ghi trung thực trong Tasks Log và điều chỉnh mục tiêu Iteration 3 xuống ~<code>21 SP</code>."<br>
    <em>Câu trả lời kém hay gặp:</em> "Nhóm em xong khoảng 95% rồi ạ, chỉ còn hai màn nhỏ đang ở máy bạn kia chưa kịp merge lên thôi ạ."<br>
    <em>Vì sao:</em> Trung thực dựa trên Definition of Done và hiệu chỉnh Velocity cho thấy năng lực quản trị dự án thật; câu "xong 95% trên máy bạn kia" sụp đổ ngay khi giảng viên yêu cầu bấm chạy thử.</li>
  <li><strong>Nhìn lại iteration vừa rồi, em tự đánh giá quy trình làm việc của nhóm ra sao và sẽ sửa gì ở iteration sau? (CQ18.2 / CLO4)</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "Cách chia việc theo lát cắt dọc và Review Bot trên CI chạy rất hiệu quả, giúp <code>main</code> không bị vỡ lần nào. Tuy nhiên, burndown nhóm em chững lại sau Ngày 6 vì MR bị tồn 2 ngày chưa có người review và tới Ngày 10 nhóm mới chạy đầy đủ hai script Burndown + kiểm toán Git. Qua buổi retro Start/Stop/Continue, nhóm đã chốt hai hành động cụ thể cho Iteration 3: cam kết review MR trong 24 giờ và Trưởng nhóm chạy tự động script Burndown + Git Audit vào tối Ngày 5 hằng kỳ."<br>
    <em>Câu trả lời kém hay gặp:</em> "Nhóm em làm việc khá ổn ạ, chắc kỳ sau tụi em cố gắng chăm chỉ hơn nữa ạ."<br>
    <em>Vì sao:</em> Tự đánh giá bám sát số liệu (chững ở Ngày 7) và biến nó thành hành động kiểm chứng được là cốt lõi của CLO4 và CQ18.2.</li>
  <li><strong>Thầy/cô thấy trên GitLab có một thành viên hầu như không có commit ý nghĩa trong khi người khác gánh gấp đôi. Nhóm em xử lý việc này thế nào? (CLO4 / Đóng góp công bằng &amp; LOC)</strong><br>
    <em>Câu trả lời mẫu tốt:</em> "Khi thấy Dev E bỏ họp đứng giữa tuần và chưa có MR nào mở trên bảng, em đã nhắn riêng 1-1 hỏi thăm khó khăn, đề nghị pair debug và chốt một cam kết nhỏ hạn 48 giờ. Do Iteration 2 tới Ngày 10 nhóm mới chạy script kiểm toán Git nên đêm cuối mới thấy rõ toàn bộ lượng file vendor đổ vào (<code>Code +Lines = 1</code>, <code>Noise +Lines = 206</code>) — nhóm lập tức không ghi khống vào Tasks Log hay che giấu hộ, mở lại <code>#30</code>, ghi nhận đầy đủ trong Biên bản họp, báo cáo khách quan cho thầy/cô và bổ sung lịch chạy script bắt buộc vào tối Ngày 5 từ Iteration 3 để phát hiện sớm hơn nữa."<br>
    <em>Câu trả lời kém hay gặp:</em> "Tại bạn ấy bận ôn môn khác nên tụi em thương tình code giúp rồi vẫn để tên bạn ấy lên slide ạ."<br>
    <em>Vì sao:</em> Làm hộ và che giấu phá vỡ công bằng và dễ dính lỗi gian lận ở vòng Q&amp;A cá nhân; leo thang sớm dựa trên bằng chứng mới là cách ứng xử chuẩn kỹ sư.</li>
</ol>

<p><strong>Tự kiểm nhanh (2 câu trắc nghiệm tình huống):</strong></p>
<ul>
  <li><strong>Tình huống A:</strong> Ngày 9 của iteration 10 ngày, một bạn code xong chức năng <code>3 SP</code> ở máy cá nhân, chưa mở MR, nhưng tự kéo Issue sang cột <code>Done</code> để biểu đồ Burndown nhìn cho đẹp trước buổi chấm ngày mai. Trưởng nhóm nên làm gì?<br>
    A. Cứ để ở <code>Done</code> cho biểu đồ chạm 0 · B. Kéo lại về <code>In Progress</code> / <code>In Review</code> cho tới khi MR vượt CI, được review và merge vào <code>main</code>; nếu không kịp thì không tính vào Velocity · C. Xoá luôn Issue đó khỏi Milestone · D. Merge thẳng code đó lên <code>main</code> bỏ qua CI.<br>
    <strong>Đáp án: B.</strong> Chỉ công việc đạt Definition of Done (review, CI xanh, đã merge lên <code>main</code>) mới được đốt điểm Burndown và tính Velocity. Tô hồng biểu đồ tạo Trạng thái Dưa Hấu và rất dễ làm sập demo.</li>
  <li><strong>Tình huống B:</strong> Khi xem <code>git log --numstat</code>, Thành viên X có <code>+1.400</code> dòng trong đúng 1 commit lúc 23h50 đêm cuối cùng, còn Thành viên Y có <code>+180</code> dòng rải đều suốt 6 ngày. Kết luận nào đúng nhất?<br>
    A. Thành viên X chắc chắn đạt LOC quy đổi cao hơn Y · B. Thành viên X làm việc năng suất hơn dưới áp lực · C. Phải soi xem tệp nào bị sửa và kiểm MR/test đã gộp trước — một cú tăng vọt lúc nửa đêm thường là lockfile/vendor/copy-paste chưa review, và số dòng thô không bao giờ là LOC quy đổi của FPTU · D. Loại ngay Thành viên Y khỏi dự án.<br>
    <strong>Đáp án: C.</strong> Số dòng cộng thô rất dễ bị bóp méo bởi file thư viện, template tải sẵn hoặc code sinh tự động. Luôn lọc file nhiễu, kiểm số ngày hoạt động và đối chiếu MR + chất lượng mã.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Ở cả công ty làm sản phẩm lẫn doanh nghiệp gia công phần mềm — bao gồm các dự án bạn sắp tham gia khi đi thực tập OJT tại FPT Software — đúng những thói quen trong bài này phân biệt một kỹ sư thực tập đáng tin cậy với một người khiến cả đội căng thẳng. Đội Agile chạy họp đứng 10 phút mỗi sáng, theo dõi Sprint Burndown và Velocity trên Jira, Linear hoặc GitLab, tổ chức Sprint Demo bấm chạy bản thật trên môi trường staging, và họp Retro không đổ lỗi (blameless retrospective) để sửa quy trình thay vì công kích cá nhân. Tại các dự án outsourcing Nhật Bản và doanh nghiệp lớn, kỷ luật minh bạch này mang tên <strong>Hourensou</strong> (<em>Hokoku</em> — báo cáo tiến độ, <em>Renraku</em> — thông báo sớm, <em>Sodan</em> — bàn bạc ngay khi gặp vướng): báo trễ sớm hai ngày kèm phương án xử lý luôn được đánh giá cao, còn giấu lỗi tới sát hạn mới nổ mới là sai lầm nghiêm trọng nhất.</p>
<div class="note-ct"><strong>Ghi chú từ dự án thật cuongthai.com:</strong> <strong>CT Work</strong> ngay trên <code>cuongthai.com</code> là một công cụ quản lý dự án kiểu Jira tự xây có đủ bảng việc (board), sprint, issue và review — minh chứng trực tiếp rằng các đội nhỏ vẫn vận hành đúng nhịp bảng việc và sprint này trong thực tế. Bên cạnh đó, chính <code>cuongthai.com</code> (frontend Next.js, backend Node.js/Express/TypeScript, PostgreSQL qua Prisma, chạy Docker trên VPS sau nginx) quản lý mã nguồn bằng Git và phát hành bằng script deploy chủ động thay vì tự động đẩy lên máy chủ mỗi lần push.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Khi phỏng vấn OJT hoặc vị trí Fresher/Junior, nhà tuyển dụng cực kỳ thích hỏi câu tình huống làm việc nhóm. Hãy trả lời gọn và thuyết phục theo khung <strong>STAR</strong> (<em>Bối cảnh · Nhiệm vụ · Hành động · Kết quả</em>). <strong>Lưu ý quan trọng:</strong> Phần <code>(R)</code> bên dưới là <em>khung để bạn tự điền</em> — khi đi phỏng vấn thật, <strong>chỉ kể điều đã thực sự xảy ra trên dự án của bạn và có bằng chứng đối chiếu trên GitLab/OneDrive</strong> (tuyệt đối không tự bịa kết quả kiểu "demo không lỗi nào" hay "100% ở Iteration 3" nếu thực tế chưa diễn ra):</p>
<ol>
  <li><strong>"Kể về một lần trong nhóm đồ án có thành viên không đóng góp, em đã xử lý thế nào?"</strong><br>
    <em>Khung gợi ý (STAR):</em> "(S) Ở Iteration 2 đồ án MERN WDP301 nhóm 5 người, một bạn bỏ họp đứng giữa tuần và chưa có MR nào mở trên bảng. (T) Em cần bảo vệ chất lượng buổi On-going Assessment 45 phút mà vẫn giữ thái độ công bằng, khách quan. (A) Em nhắn hỏi thăm 1-1 trước để hỗ trợ pair debug và chốt một cam kết nhỏ hạn 48 giờ. Khi tới Ngày 10 script kiểm toán <code>git log</code> phát hiện bạn ấy đổ file vendor đêm cuối và bấm Done tay thiếu MR, em mở lại thẻ không hợp lệ, tổng hợp bằng chứng khách quan (Git, Issue, Biên bản) báo giảng viên và đặt lịch chạy script bắt buộc tối Ngày 5 cho kỳ sau. (R) <em>[Điền kết quả thật có bằng chứng của nhóm bạn — ví dụ: giảng viên hướng dẫn phân bổ lại thế nào, buổi OA2 nhóm trình bày được gì, và thay đổi đo được sau khi áp lịch kiểm Ngày 5.]</em>"</li>
  <li><strong>"Kể một lần dự án nhóm bị chậm tiến độ giữa chừng và cách các em kéo lại kịp hạn."</strong><br>
    <em>Khung gợi ý (STAR):</em> "(S) Nửa sau Iteration 2, bảng burndown báo nhóm bắt đầu chững lại trên đường lý tưởng vì các MR chờ review tới 2 ngày và một màn 4 SP bị kẹt. (T) Nhóm phải bảo đảm có bản tăng trưởng chạy thật đầu-cuối cho buổi review 45 phút. (A) Nhóm khoá phạm vi không nhận thêm việc, áp luật review MR trong 24 giờ, ưu tiên đẩy các lát cắt lõi qua CI xanh vào <code>main</code> và đóng băng <code>main</code> trước 24 giờ để nạp dữ liệu mẫu và diễn tập. (R) <em>[Điền kết quả thật có bằng chứng — ví dụ: đúng X/Y Issue merge xanh CI, buổi review diễn ra thế nào, và con số Velocity thực nhóm dùng để chốt phạm vi kỳ kế tiếp.]</em>"</li>
  <li><strong>"Nhóm em từng cải thiện được điều gì cụ thể sau một buổi Retrospective?"</strong><br>
    <em>Khung gợi ý (STAR):</em> "(S) Sau Iteration 2, nhóm thấy báo cáo stand-up quá chung chung, MR bị chờ review lâu và xảy ra lỗi tự bấm đóng Issue khi chưa có MR. (T) Em điều phối buổi retro 30 phút ngay sau buổi review theo khung Start/Stop/Continue để biến phàn nàn thành quy ước đo được. (A) Thay vì liệt kê lời hứa chung chung, nhóm chốt các thói quen kiểm chứng được: mọi stand-up phải kèm mã Issue và trạng thái blocker, review MR trong 24 giờ, và tối Ngày 5 chạy bắt buộc hai script Node tính burndown + kiểm toán Git. (R) <em>[Điền kết quả thật đo được ở kỳ kế tiếp — ví dụ: tỷ lệ thực tế Issue đóng có gắn MR đã duyệt hoặc thời gian chờ review giảm thực tế nhìn thấy trên lịch sử GitLab.]</em>"</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Tự tay chạy bộ công cụ đo nhịp Iteration &amp; kiểm toán Git trên máy của bạn</strong> (làm được ở cả <strong>Chế độ Nhóm 4–6 người</strong> LẪN <strong>Chế độ Tự học một mình / Solo Mode</strong> — tự đóng vai Trưởng nhóm + Dev trên chính đồ án WDP301 của bạn):</p>
  <ol>
    <li><strong>Chạy lại bộ mô phỏng ClinicBook G03:</strong> Chép trọn vẹn nội dung 4 tệp in đầy đủ ở Mục 7 (<code>01-tao-repo-iteration.sh</code>, <code>iteration2-issues.json</code>, <code>02-tinh-burndown-va-velocity.mjs</code> và <code>03-thong-ke-dong-gop-git.mjs</code>) vào cùng một thư mục thực hành trên máy (ví dụ <code>mkdir wdp301-iter-demo &amp;&amp; cd wdp301-iter-demo</code>). Chạy <code>bash 01-tao-repo-iteration.sh</code> trước (script dùng <code>dirname "$0"</code> nên luôn tạo <code>repo-demo/</code> ngay cạnh các script), có thể chạy thêm <code>(cd repo-demo &amp;&amp; node --test)</code> để thấy cả <code>booking.test.mjs</code> lẫn <code>cancel.test.mjs</code> đều xanh, rồi chạy <code>node 02-tinh-burndown-va-velocity.mjs</code> và <code>node 03-thong-ke-dong-gop-git.mjs</code> và kiểm chứng <code>02</code> bắt đúng <code>[NO_LINKED_MR] Issue #30</code> còn <code>03</code> báo <code>Dev B</code> có <code>38</code> Code +Lines và gắn cờ <code>Dev E</code> với <code>LAST_DAY_ONLY, NOISE_INFLATION, VERY_LOW_CODE</code>.</li>
    <li><strong>Chạy kiểm toán đóng góp trên kho Git WDP301 THẬT của bạn:</strong> Trước tiên chạy <code>git checkout main &amp;&amp; git pull</code> trong repo để kiểm toán đúng nhánh <code>main</code> mới nhất. Sau đó truyền đường dẫn repo KÈM khung ngày của iteration hiện tại: <code>node 03-thong-ke-dong-gop-git.mjs /duong-dan/toi/repo-wdp301-cua-ban --since=2026-10-05 --until=2026-10-14</code>. Nếu có thành viên bị tách thành 2 dòng do dùng 2 email, hãy tạo tệp <code>.mailmap</code> ở thư mục gốc repo (script dùng <code>%aN/%aE</code> nên sẽ tự gộp); nếu repo bật squash merge, nhớ rằng số commit và <code>ActiveDays</code> tính theo ngày merge nên luôn đối chiếu chéo với danh sách MR trên GitLab. (Nếu học Solo Mode, tự kiểm xem commit của chính mình có rải đều nhiều ngày và không vô tình phình file <code>package-lock.json</code> hay <code>dist/</code> không.)</li>
    <li><strong>Dựng tệp JSON Iteration thật &amp; tính Burndown nhóm bạn:</strong> Tạo tệp <code>my-iteration.json</code> từ Milestone GitLab hiện tại theo đúng mẫu tối thiểu bên dưới — điền đủ mọi trường bắt buộc (nhóm chạy iteration đầu tiên để <code>previousVelocities</code> là <code>[]</code>, nếu bỏ thiếu script 02 sẽ văng <code>TypeError</code>; mỗi issue phải có <code>points</code> dạng số, nếu thiếu tổng sẽ ra <code>NaN</code>; <code>closedDay</code> là số thứ tự ngày MR được merge vào <code>main</code>, hoặc <code>null</code> nếu chưa merge):
<pre><code class="language-json">{
  "project": "YourTeam — Project Name",
  "milestone": "Iteration 1 (B07-B18)",
  "totalDays": 10,
  "previousVelocities": [],
  "issues": [
    { "id": 1, "assignee": "Dev A", "points": 3, "status": "Done", "mrId": "!1", "closedDay": 3 },
    { "id": 2, "assignee": "Dev B", "points": 2, "status": "In Progress", "mrId": null, "closedDay": null }
  ]
}</code></pre>
      Sau đó chạy <code>node 02-tinh-burndown-va-velocity.mjs my-iteration.json</code> và sửa ngay trên GitLab nếu có thẻ nào bị cảnh báo <code>[NO_LINKED_MR]</code>.</li>
    <li><strong>Lập kịch bản Review 45 phút &amp; Biên bản họp trên OneDrive:</strong> Chép Mẫu A và Mẫu B ở Mục 8 sang thư mục OneDrive của nhóm, điền đúng danh sách màn hình thực tế ("Ai nói gì?") và chốt 1–3 hành động Start/Stop/Continue có người phụ trách cùng hạn hoàn thành.</li>
    <li><strong>Gửi một bản stand-up 3 câu hỏi chuẩn (CQ3.1):</strong> Nhắn vào kênh tiến độ của nhóm (hoặc ghi vào <code>docs/standup-log.md</code> nếu học Solo Mode) đúng khuôn: <em>Đã xong (#issue + !MR) · Làm tiếp (#issue + mốc giờ) · Đang vướng (câu hỏi cụ thể + người cần hỗ trợ hoặc "Không")</em>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả hai script Node.js chạy trọn vẹn trên dữ liệu dự án thật của bạn với 0 cảnh báo <code>[NO_LINKED_MR]</code>, thư mục OneDrive có đủ Tasks/Issues Log cập nhật + Biên bản họp chứa 1–3 hành động retro có chủ sở hữu, và nhóm đã có kịch bản demo 45 phút đóng băng trước buổi chấm 24 giờ.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Stand-up Meeting (Họp đứng ngắn)</span><span class="v">Buổi khớp nhịp 10 phút (hoặc nhắn 3 dòng bất đồng bộ) trả lời CQ3.1: đã xong gì, làm tiếp gì và đang vướng điểm nghẽn nào.</span></div>
  <div class="kv"><span class="k">Tasks/Issues Log (Nhật ký công việc &amp; lỗi)</span><span class="v">Tài liệu nộp bị chấm trực tiếp trong WDP301, ghi rõ chủ thẻ, ước lượng, trạng thái thực, MR liên kết và bằng chứng kiểm thử.</span></div>
  <div class="kv"><span class="k">Definition of Done / DoD (Định nghĩa Hoàn thành)</span><span class="v">Ngưỡng chất lượng chung (đã code, có test, CI xanh, được review, đã merge lên <code>main</code>) trước khi một Issue được coi là xong.</span></div>
  <div class="kv"><span class="k">Burndown Chart (Biểu đồ đốt việc)</span><span class="v">Biểu đồ đối chiếu Story Points còn lại mỗi ngày với đường lý tưởng để phát hiện sớm việc chững tiến độ hoặc phình phạm vi.</span></div>
  <div class="kv"><span class="k">Velocity (Vận tốc nhóm)</span><span class="v">Tổng Story Points thực sự đạt Definition of Done trong một iteration, dùng làm căn cứ lập kế hoạch sát sức cho iteration kế tiếp.</span></div>
  <div class="kv"><span class="k">Iteration Review (Buổi trình diễn &amp; nghiệm thu)</span><span class="v">Buổi demo sản phẩm chạy thật (45 phút/nhóm ở các đợt On-going WDP301) để kiểm tra phần tăng trưởng và thu nhận góp ý.</span></div>
  <div class="kv"><span class="k">Retrospective (Họp nhìn lại cải tiến)</span><span class="v">Buổi họp không đổ lỗi cuối kỳ (theo khung Start/Stop/Continue) nhằm rút ra 1–3 hành động cụ thể có chủ sở hữu cho vòng sau.</span></div>
  <div class="kv"><span class="k">Meeting Minutes / MoM (Biên bản họp)</span><span class="v">Văn bản gọn ghi lại thành phần tham dự/vắng mặt, quyết định đã chốt và bảng Action Items có hạn nộp lưu trên OneDrive.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Giữ cả đội đồng bộ bằng <strong>họp đứng 3 câu hỏi</strong> (Đã xong / Làm tiếp / Đang vướng — trả lời <strong>CQ3.1</strong>) gắn đúng mã GitLab Issue, linh hoạt kết hợp async trên chat với một buổi gọi nhanh giữa tuần.</li>
  <li>Xem <strong>Tasks/Issues Log</strong> là nhật ký kiểm toán thật: cập nhật trạng thái hằng ngày và để MR đã merge (<code>Closes #id</code>) tự đóng thẻ — tuyệt đối không đóng hàng loạt 20 thẻ đêm trước ngày chấm.</li>
  <li>Chỉ tính <strong>Burndown</strong> và <strong>Velocity</strong> cho những thẻ đạt <strong>Definition of Done</strong> (merge vào <code>main</code> với CI xanh), kiểm nhịp vào Ngày 5 và neo phạm vi iteration sau theo vận tốc lịch sử thật.</li>
  <li>Dàn dựng <strong>buổi Review On-going 45 phút</strong> (<strong>CQ7.1</strong>) thành 4 khối thời gian rõ ràng, đóng băng <code>main</code> trước 24 giờ, diễn tập trên một máy chính + một máy dự phòng và để mỗi thành viên trình diễn lát cắt dọc của chính mình.</li>
  <li>Khép lại mỗi iteration bằng <strong>Retrospective Start/Stop/Continue</strong> (<strong>CQ18.2</strong>) chọn ra 1–3 hành động đo được có người phụ trách và lưu gọn trong <strong>Biên bản họp (MoM)</strong> trên OneDrive.</li>
  <li>Xử lý đồng đội không đóng góp theo <strong>thang bằng chứng 4 bước</strong> (hỏi riêng 1-1 → chốt cam kết bằng văn bản → gom dữ liệu <code>git log</code> đã lọc nhiễu + Issue + Biên bản → báo giảng viên sớm), luôn nhớ số dòng Git chỉ là tín hiệu tham gia sớm chứ không phải LOC quy đổi (180/720) của FPTU.</li>
</ul>

<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu gốc Scrum Guide (Bản 11/2020 — Schwaber &amp; Sutherland)</span><span class="lc-sub">Tài liệu chuẩn mực về nhịp Sprint/Iteration, Daily Scrum, Sprint Review, Sprint Retrospective và Definition of Done.</span></span>
</a>
<a class="link-card" href="https://agilemanifesto.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tuyên ngôn Agile (Agile Manifesto — 2001)</span><span class="lc-sub">Bốn giá trị và mười hai nguyên lý gốc đằng sau quy trình giao phần mềm theo vòng lặp và họp cải tiến định kỳ.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab Docs</span><span class="lc-sub">Tra cứu gốc về Issue Boards, Milestones, tự động đóng Issue qua Merge Request và quản lý Tasks/Issues Log theo iteration.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Sách Pro Git (Ấn bản 2 — Tài liệu chính thức)</span><span class="lc-sub">Hướng dẫn chi tiết định dạng <code>git log</code>, cờ <code>--numstat</code>, tra cứu lịch sử đóng góp và quy trình nhóm phân tán.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tham chiếu các module chuẩn <code>node:fs</code> và <code>node:child_process</code> dùng để viết script tính burndown và kiểm toán Git không cần cài thêm gói.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — 🧪 Lab 6 + 🛠 Project Milestone 6: Git Flow, Merge Requests & Iteration Review|||6.5 — 🧪 Lab chương 6 + 🛠 Mốc dự án 6: Git Flow, MR & Review Iteration",
      slug: "wdp301-d6-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp thực chiến Chương 6: diễn tập Git Flow, xung đột, squash, revert, cherry-pick, sửa 12 lỗi quy trình MR/Review Bot/CI/Burndown/đóng góp Git của Nhóm G07, tự chấm rubric 10 điểm và đóng gói Mốc dự án 6.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 &middot; Chapter 6 &middot; Lab 6.5 &amp; Project Milestone 6 &middot; All Iterations (FLM Sessions 7–52)</span>
<h2>Run a real team Git workflow, guard main with MR reviews &amp; CI, and prove fair Iteration delivery</h2>
<p class="lead">Good code written in chaos still fails a team project: broken merges right before review day, blind "LGTM" approvals, inflated commit logs, and Watermelon Status boards cost teams half their CLO4/CLO5 score. In this lab, you rehearse a complete multi-developer Git lifecycle (conflict resolution, squash cleanup, safe <code>git revert</code>, annotated tag, and hotfix <code>cherry-pick</code>), repair <strong>12 real process defects</strong> across Team G07's CourtBook Iteration 3 pipeline, and package <strong>Project Milestone 6</strong> for the capstone topic you registered in Lesson 0.7.</p>

<h3>1. Real-world scenario: 48 hours before On-going Assessment 3 (45-minute team review)</h3>
<p>Picture a five-chef restaurant kitchen during Friday dinner rush without order tickets, without a head chef checking plates at the pass, and with one cook disappearing for two hours before dumping ten empty garnish trays on the counter at closing time. Even if two chefs can cook great dishes alone, the kitchen collapses the moment five people share one stove without discipline. A five-student MERN capstone works the exact same way: writing clean Express routes or React screens is only half the battle — keeping five developers shipping into one shared GitLab repository across four iterations is what separates a company-ready engineer from a solo coder.</p>
<p>This lab synthesizes all four lessons of <strong>Chapter 6</strong> — combining the feature-branch mindset, Scrum-lite cadence, vertical slicing, and small PR discipline from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Lesson 6.1</a>; team GitHub Flow + annotated tags, issue-linked branches, Conventional Commits, merge/rebase/squash tradeoffs, calm conflict resolution, and safe recovery (<code>stash</code>, <code>cherry-pick</code>, <code>revert</code> vs <code>reset</code>) from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2</a>; GitLab Merge Request templates (<code>Closes #id</code> vs <code>Related to #id</code>), Review Bot diff scanning, constructive tagged comments, <code>.gitlab-ci.yml</code> quality gates, and 4-layer Branch Protection from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>; and daily 3-question stand-ups, auditable Tasks/Issues Logs, honest Burndown &amp; Velocity charts, 45-minute Iteration Review scripts, Start/Stop/Continue Retrospectives, and fair Git contribution audits from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Lesson 6.4</a>.</p>
<p>It aligns directly across <strong>all four iterations</strong> of FPT University syllabus <strong>sylID 12037</strong> (Decision 1286/QD-DHFPT, 22/11/2024) — <strong>CONSTRUCTION Phase</strong> (Iteration 1: Sessions 7–18, Iteration 2: Sessions 19–30, Iteration 3: Sessions 31–42) and <strong>CLOSING Phase</strong> (Final Iteration: Sessions 43–52). FLM requires every team member to collaborate on <strong>GitLab</strong> in every phase and grades SRS, SDS, Codes, Tasks/Issues Log (plus Release Document at Final), and rated LOC at each of the three <strong>On-going Assessments</strong> (20% each, 45 minutes per team, 180 rated LOC target per student) and <strong>Final Project Presentation</strong> (40%, 45 minutes per team, 720 rated LOC target per student — always ask your lecturer for your class's LOC conversion table). This lab directly exercises <strong>CLO4</strong> (professional team conduct) and <strong>CLO5</strong> (clear technical presentation &amp; communication) and prepares you to answer constructive questions <strong>CQ3.1</strong> (what finished last week, what is in progress, what is blocked), <strong>CQ3.3</strong> (which Git commands you use and how), <strong>CQ7.1</strong> (which screens are ready to demo), and <strong>CQ18.2</strong> (self-evaluation of team and individual work).</p>
<p>Continuing our lab storyline from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Lab 1</a> through <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5</a>, you step in as Engineering Lead helping <strong>Team G07 — CourtBook</strong> (Campus Badminton Court Booking — deliberately separate from the 6 suggested topics in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a>). Forty-eight hours before On-going Assessment 3, the codebase itself has solid tests, yet the team's workflow is leaking everywhere: Dev E vanished for eight days and pushed a branch named <code>fix-stuff</code> with commit message <code>"update code"</code> containing a hardcoded <code>JWT_SECRET</code>, <code>console.log</code>, <code>debugger</code>, and a sneak edit setting <code>allow_failure: true</code> in <code>.gitlab-ci.yml</code>; because Branch Protection was not yet turned on, Dev E also bypassed MR review and pushed a commit titled <code>"final update"</code> (244 lines of <code>package-lock.json</code>, <code>vendor/theme.min.js</code>, and 1 comment line) <strong>directly onto unprotected <code>main</code></strong> on Night 9, opened and self-closed Issue <code>#68</code> in three minutes with no MR, and reported "100% done"; meanwhile, reviewers typed blind <code>"LGTM"</code>, a teammate suggested <code>git reset --hard &amp;&amp; git push --force</code> on shared <code>main</code>, and the board still counts unmerged <code>In Review</code> work as completed Velocity.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-5-lab-a1.webp" alt="Three-pillar Chapter 6 lab overview diagram connecting team Git branching and recovery, Merge Request review with CI and branch protection, and Iteration burndown with fair contribution audit into Project Milestone 6"></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillar 1 &middot; Lessons 6.1–6.2</span><span class="lz-t">Team Git Flow &amp; Safe Recovery</span><span class="lz-d">Issue-linked branches, Conventional Commits, calm merge-conflict resolution, squash cleanup (<code>-D</code>), annotated tag <code>v0.3.0-iter3</code>, safe <code>git revert</code>, and hotfix <code>cherry-pick</code> (Checks 1–4 + Git rehearsal).</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 2 &middot; Lesson 6.3</span><span class="lz-t">Merge Requests, Review Bot &amp; CI Gate</span><span class="lz-d">Structured MR templates (<code>Closes</code> vs <code>Related to</code>), automated diff Review Bot, tagged constructive comments (no blind LGTM), strict <code>.gitlab-ci.yml</code>, and 4-layer Branch Protection (Checks 5–8).</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 3 &middot; Lesson 6.4</span><span class="lz-t">Iteration Ops, Burndown &amp; Fair Audit</span><span class="lz-d">Clean Tasks/Issues Log, anti-Watermelon Burndown &amp; Velocity, noise-filtered <code>git log --numstat</code> contribution audit, 45-min Review agenda, Retro actions, and 4-step escalation (Checks 9–12).</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 6</span><span class="lz-t">Apply to Your Own Topic</span><span class="lz-d">Ship <code>GIT_WORKFLOW.md</code>, MR template, <code>.gitlab-ci.yml</code>, auditable Tasks/Issues Log, Review/Retro minutes, and tag <code>m6-git-mr-iteration-v1.0</code> on your Lesson 0.7 project.</span></div>
</div>

<p class="note-ct"><strong>Prerequisite &amp; deep-dive links:</strong> Environment setup on GitLab &amp; OneDrive was covered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Lesson 1.3</a>, Iteration planning in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Lesson 1.6</a>, API security in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>, and automated testing in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a> (compare also with your earlier project course <a href="/academy/courses/software-development-project">SWP391</a>). To go deeper for OJT and full-time engineering roles, pair this lab with <a href="/courses/git/learn?lessonSlug=git-3-3-xung-dot">Git 3.3 (Merge Conflicts)</a>, <a href="/courses/git/learn?lessonSlug=git-4-3-revert">Git 4.3 (git revert)</a>, <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 (Branch Protection)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Agile Teamwork 4.2 (Writing Useful Reviews)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-5-thanh-vien">Agile Teamwork 6.5 (Handling Difficult Teammates)</a>, and <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 (Quality Gates)</a>.</p>

<h3>2. Lab requirements: 6 tasks to repair all 12 Chapter 6 workflow defects</h3>
<p>Before running the broken auditor, trace the complete five-stage lifecycle of a single Issue in a disciplined five-person MERN team — from cutting a clean branch to proving fair delivery during the 45-minute lecturer review:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Issue &amp; Clean Branch</span><span class="lz-d">Assign 1 owner on GitLab with UC/BR/Screen trace; cut <code>&lt;type&gt;/&lt;id&gt;-&lt;slug&gt;</code> from up-to-date <code>main</code> and write Conventional Commits (&le; 72 chars + <code>(#id)</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Local Sync &amp; Tests</span><span class="lz-d">Merge latest <code>main</code> calmly, resolve conflicts cleanly (zero <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> markers), and run <code>node --test</code> locally until green.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">MR Template &amp; CI Gate</span><span class="lz-d">Open MR using <code>Closes #id</code> (feature) or <code>Related to #id</code> (bug); GitLab CI runs lint + Review Bot + tests with <code>workflow: rules</code> and <code>allow_failure: false</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Peer Review &amp; Merge</span><span class="lz-d">Teammate posts tagged, respectful feedback (<code>[blocker]</code>/<code>[suggestion]</code>/<code>[nit]</code>/<code>[question]</code>); all threads resolved, Maintainer merges, deletes branch, and tags iteration release.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Honest Metrics &amp; Review 45m</span><span class="lz-d">Update Burndown only when MR merges (true DoD), audit noise-filtered <code>git log</code> + MR evidence, freeze <code>main</code> T-24h, demo in 45 min, and lock 1–3 Retro actions.</span></div>
</div>

<p>Your task is to rehearse Team G07's Git repository and repair all <strong>12 failing audit checks</strong> across these <strong>6 numbered objectives</strong>:</p>
<ol>
  <li><strong>Enforce team Git naming &amp; safe recovery rules (Checks 1, 2, 3, 4 — CQ3.3):</strong>
    <ul>
      <li>Enforce branch naming <code>&lt;type&gt;/&lt;issue-id&gt;-&lt;kebab-case&gt;</code> (where type is one of <code>feat|fix|test|refactor|docs|chore|hotfix</code>), rejecting ad-hoc names like <code>dev-e-final</code> or <code>fix-stuff</code>.</li>
      <li>Enforce Conventional Commit headers (&le; 72 characters, ending with <code>(#issue-id)</code>) for regular developer commits, rejecting vague messages like <code>"update code"</code> (Git-generated <code>Merge branch ...</code> and <code>Revert "..."</code> commits are explicitly exempt).</li>
      <li>Prescribe safe recovery commands: <code>git revert &lt;commit-sha&gt;</code> for regular/squash commits or <code>git revert -m 1 &lt;merge-sha&gt;</code> for <code>--no-ff</code> merge commits on shared <code>main</code> (never <code>git reset --hard &amp;&amp; git push --force</code>), <code>git cherry-pick &lt;fix-sha&gt;</code> for backporting a hotfix onto a branch cut from tag <code>v0.3.0-iter3</code>, and <code>git branch -D</code> only after verifying a squash-merged MR is safely in <code>main</code>.</li>
      <li>Detect leftover conflict markers (<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code>, <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>) and require SemVer <strong>annotated tags</strong> with a non-empty message (rejecting lightweight tags).</li>
    </ul>
  </li>
  <li><strong>Guard Merge Requests with strict templates &amp; an automated Review Bot (Checks 5 &amp; 6 — Lesson 6.3):</strong>
    <ul>
      <li>Validate MR descriptions: Features/Tasks must include <code>Closes #id</code>; Bugs must NEVER auto-close via <code>Closes/Fixes/Resolves #id</code> and must instead use <code>Related to #id</code> (so QA retests and closes); every MR needs a <code>## How to test</code> section and at least one ticked self-review checkbox (<code>- [x]</code>).</li>
      <li>Implement <code>scanGitDiff(diffText)</code> to scan real unified Git diffs (<code>mr-dirty.diff</code> and <code>mr-clean.diff</code>): fail with <code>severity: 'error'</code> (<code>exitCode: 1</code>) on hardcoded secrets (<code>JWT_SECRET</code>, <code>API_KEY</code>, <code>DB_PASSWORD</code>, <code>MONGO_URI</code>), <code>console.log(</code>, <code>debugger</code>, and <code>allow_failure: true</code>; emit non-blocking <code>severity: 'warn'</code> signals for untracked <code>// TODO</code> without an issue number and for <code>CI_CONFIG_MODIFIED</code> whenever <code>.gitlab-ci.yml</code> is edited (so legitimate CI MRs can still merge after mandatory human Maintainer security review).</li>
    </ul>
  </li>
  <li><strong>Enforce respectful, actionable code review &amp; 4-layer GitLab Branch Protection (Checks 7 &amp; 8 — CLO4, CLO5):</strong>
    <ul>
      <li>Implement <code>auditReviewComment()</code> to reject blind <code>"LGTM"</code> approvals and disrespectful personal attacks, requiring an explicit severity tag (<code>[blocker]</code>, <code>[suggestion]</code>, <code>[nit]</code>, or <code>[question]</code>) plus a concrete reason or suggestion.</li>
      <li>Implement <code>auditCiAndProtection()</code> to verify <code>.gitlab-ci.yml</code> includes <code>workflow: rules</code> (preventing duplicate pipelines), both <code>lint</code> and <code>test</code> stages, <code>npm ci</code> cache, and <code>allow_failure: false</code> on tests — paired with GitLab's 4 server-side guardrails spread across <strong>two GitLab settings pages</strong>:
        <ul>
          <li><strong>Settings &rarr; Repository &rarr; Protected branches</strong> (select <code>main</code>): <code>Allowed to push and merge: No one</code>, <code>Allowed to merge: Maintainers</code>, and <code>Allowed to force push: OFF</code>.</li>
          <li><strong>Settings &rarr; Merge requests &rarr; Merge checks</strong>: enable <code>Pipelines must succeed</code> and <code>All threads must be resolved</code>.</li>
        </ul>
      </li>
    </ul>
  </li>
  <li><strong>Audit the Tasks/Issues Log &amp; eliminate "Watermelon Status" on Burndown/Velocity (Checks 9 &amp; 10 — CQ3.1):</strong>
    <ul>
      <li>Flag every Issue missing an Assignee (<code>#69</code>), missing UC/BR/Screen traceability, marked <code>Done</code> without a merged MR (<code>#68</code>), or created and closed within &le; 10 minutes at the last minute (<code>#68</code> closed 3 minutes after creation on Night 9).</li>
      <li>Compute Burndown and Velocity strictly from Issues meeting Definition of Done (<code>status === 'Done' &amp;&amp; mrMerged === true</code>), yielding <code>18 / 30 SP</code> (12 SP remaining on Day 10) instead of the fake <code>28 / 30 SP</code> Watermelon board.</li>
    </ul>
  </li>
  <li><strong>Run a noise-filtered Git contribution audit on the real repository (Check 11 — Lesson 6.4):</strong>
    <ul>
      <li>Read <code>git log main --no-merges --numstat</code> directly from <code>repo-demo</code>, strip noise files (<code>package-lock.json</code>, <code>yarn.lock</code>, <code>pnpm-lock.yaml</code>, <code>vendor/</code>, <code>dist/</code>, <code>build/</code>, <code>*.min.js</code>, images), and flag anomalies (<code>SINGLE_DAY_ONLY</code>, <code>NOISE_INFLATION</code>, <code>VERY_LOW_CODE</code>) so Dev E's 244 raw lines collapse to 1 real code line.</li>
    </ul>
  </li>
  <li><strong>Verify 45-minute Iteration Review readiness, Retrospective actions &amp; 4-step escalation (Check 12 — CQ7.1, CQ18.2):</strong>
    <ul>
      <li>Verify a &ge; 24-hour <code>main</code> freeze, an agenda summing to exactly 45 minutes with &ge; 10 minutes reserved for individual Q&amp;A, contingency backups (backup demo video + seeded accounts), 1–3 concrete Retro actions each with an Owner and due date, and the 4-step evidence-based escalation policy for inactive teammates.</li>
    </ul>
  </li>
</ol>

<p><strong>Quick Chapter 6 troubleshooting table for real team workflow accidents:</strong></p>
<table>
  <thead>
    <tr><th>Symptom in Team GitLab or Iteration Review</th><th>Root Cause</th><th>Exact Engineering Fix</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>git branch -d</code> refuses to delete a branch whose MR is already merged</strong></td><td>The MR used <strong>Squash and merge</strong> on GitLab, creating a brand-new commit SHA on <code>main</code> that Git cannot match to the old local branch commits.</td><td>Tick <em>Delete source branch</em> on GitLab, run <code>git fetch -p</code>, confirm the code is on <code>main</code>, then delete locally with <code>git branch -D &lt;branch&gt;</code>.</td></tr>
    <tr><td><strong>GitLab CI runs TWO identical pipelines for every push to an MR branch</strong></td><td>No <code>workflow: rules</code> block in <code>.gitlab-ci.yml</code>, so GitLab triggers both a branch pipeline and a merge-request pipeline simultaneously.</td><td>Add <code>workflow: rules</code> running on <code>merge_request_event</code> and <code>main</code> pushes only (or <code>default_branch</code>).</td></tr>
    <tr><td><strong>Burndown hits 0 SP on Day 9, yet half the features crash during the 45-min demo</strong></td><td><strong>Watermelon Status</strong> (green outside, red inside): the team counted local/<code>In Review</code> code as "Done" before passing CI and merging into <code>main</code>.</td><td>Only count Story Points in Burndown &amp; Velocity after the MR passes CI, passes review, and is merged into <code>main</code> (true Definition of Done).</td></tr>
    <tr><td><strong>Contribution script flags an honest teammate with <code>SINGLE_DAY_ONLY</code></strong></td><td>The teammate worked across 3 days on a feature branch, then <strong>Squash-merged</strong> all commits into 1 commit on <code>main</code> (just like Dev D in this lab!).</td><td>Never judge contribution from raw <code>git log</code> alone — always cross-check GitLab MRs, issue comments, review threads, and QA test evidence.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Falling for "Watermelon Status" on the board OR mistaking a noise-filtered <code>git log</code> line count for FPTU's rated LOC.</strong> Two traps ruin Iteration 3 reviews. First, counting an Issue as "Done" while its code still sits on a developer's laptop or an unmerged MR makes your Burndown look green until the morning of the review when five branches collide in a Big-Bang conflict — strictly enforce <code>Done = Merged to main + CI green</code>. Second, our <code>git log --numstat</code> script is an <em>early participation signal</em>, NOT FPTU's official rated LOC (180/iteration, 720/Final): notice in the real output below that honest teammate <strong>Dev D</strong> gets flagged <code>SINGLE_DAY_ONLY</code> purely because Dev D's 3-day branch <code>test/64-slot-summary</code> was squash-merged into one commit on Day 6! Always combine Git metrics with GitLab MR history, code review activity, and your lecturer's official LOC conversion rules.</p></div>

<h3>3. Starter files &amp; running the real Git rehearsal + 12-defect auditor locally</h3>
<p>Every file needed to run this lab on your own machine is printed below so you do not need any external download link. Create a local working folder (for example <code>mkdir -p lab-ch6 &amp;&amp; cd lab-ch6</code> — or run directly inside <code>chay/wdp301-d6-5-lab/</code> if you have the course workspace) and save the five starter files below in the same directory.</p>

<p><strong>Starter file 1 — <code>01-dien-tap-git-nhom.sh</code></strong> (Git team rehearsal script building <code>repo-demo/</code> with fake identities <code>Dev A..Dev E</code>, resolving a real merge conflict between Dev B <code>#62</code> and Dev C <code>#63</code>, demonstrating squash cleanup <code>-d</code> vs <code>-D</code>, running safe <code>git revert</code>, creating annotated tag <code>v0.3.0-iter3</code>, cherry-picking hotfix <code>#66</code>, generating <code>mr-dirty.diff</code> / <code>mr-clean.diff</code>, and simulating Dev E's unauthorized Night-9 direct push onto unprotected <code>main</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
REPO="$BASE_DIR/repo-demo"

rm -rf "$REPO" "$BASE_DIR/mr-dirty.diff" "$BASE_DIR/mr-clean.diff"
mkdir -p "$REPO"
cd "$REPO"

git -c init.defaultBranch=main init -q

commit_as() {
  local name="$1"
  local email="$2"
  local date="$3"
  local msg="$4"
  GIT_AUTHOR_NAME="$name" &#92;
  GIT_AUTHOR_EMAIL="$email" &#92;
  GIT_COMMITTER_NAME="$name" &#92;
  GIT_COMMITTER_EMAIL="$email" &#92;
  GIT_AUTHOR_DATE="$date" &#92;
  GIT_COMMITTER_DATE="$date" &#92;
  git commit -q -m "$msg"
}

echo "=== 1. Khoi tao repo CourtBook G07 (Iteration 3) ==="
mkdir -p server/tests .gitlab/merge_request_templates

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
.env
dist/
coverage/
EOF

cat &gt; .gitlab/merge_request_templates/Default.md &lt;&lt; 'EOF'
## Tom tat thay doi
- Lien ket Issue: Closes #&lt;id&gt; (hoac Related to #&lt;id&gt; neu la Bug)

## Cach kiem thu
- [ ] Da chay &#96;node --test&#96; xanh

## Checklist tu ra soat
- [ ] Khong lo secret / console.log / debugger
EOF

cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  return base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF

cat &gt; server/tests/booking.test.mjs &lt;&lt; 'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePrice, cancelBooking } from '../booking.mjs';

test('base price calculation works', () =&gt; {
  assert.equal(calculatePrice(120000, 14, 60), 120000);
});

test('missing booking returns 404', () =&gt; {
  assert.equal(cancelBooking(null, { id: 'u1', role: 'PLAYER' }, 180).status, 404);
});
EOF

git add .
commit_as "Dev A" "dev.a@example.com" "2026-10-01T09:00:00+07:00" "chore(repo): initialize CourtBook G07 iteration 3 baseline (#60)"

echo "=== 2. Ngay 2: Dev A lam nhanh feat/61-peak-surcharge va gop sach ==="
git checkout -q -b feat/61-peak-surcharge
cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  const isPeak = startHourVn &gt;= 17 &amp;&amp; startHourVn &lt;= 20;
  return isPeak ? Math.round(base * 1.2) : base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF

cat &gt;&gt; server/tests/booking.test.mjs &lt;&lt; 'EOF'

test('peak hour 17:00-20:59 adds 20 percent surcharge', () =&gt; {
  assert.equal(calculatePrice(120000, 18, 60), 144000);
});
EOF

node --test server/tests/booking.test.mjs &gt;/dev/null
git add server/booking.mjs server/tests/booking.test.mjs
commit_as "Dev A" "dev.a@example.com" "2026-10-02T14:30:00+07:00" "feat(pricing): add 20% peak-hour surcharge for 17:00-20:59 (#61)"

git checkout -q main
GIT_AUTHOR_NAME="Dev A" GIT_AUTHOR_EMAIL="dev.a@example.com" &#92;
GIT_COMMITTER_NAME="Dev A" GIT_COMMITTER_EMAIL="dev.a@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-02T16:00:00+07:00" GIT_COMMITTER_DATE="2026-10-02T16:00:00+07:00" &#92;
git merge --no-ff -q feat/61-peak-surcharge -m "Merge branch 'feat/61-peak-surcharge' into 'main' (Closes #61)"
git branch -d feat/61-peak-surcharge &gt;/dev/null

echo "=== 3. Ngay 3-4: Xung dot that giua Dev B (#62) va Dev C (#63) tren cancelBooking ==="
git checkout -q -b feat/62-cancel-cutoff
cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  const isPeak = startHourVn &gt;= 17 &amp;&amp; startHourVn &lt;= 20;
  return isPeak ? Math.round(base * 1.2) : base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  if (actor.role === 'PLAYER' &amp;&amp; minutesBeforeStart &lt; 120) {
    return { status: 422, code: 'TOO_LATE_TO_CANCEL' };
  }
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF
git add server/booking.mjs
commit_as "Dev B" "dev.b@example.com" "2026-10-03T11:00:00+07:00" "feat(booking): enforce 120-minute cancellation cutoff for players (#62)"

git checkout -q main
git checkout -q -b fix/63-idor-guard
cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  const isPeak = startHourVn &gt;= 17 &amp;&amp; startHourVn &lt;= 20;
  return isPeak ? Math.round(base * 1.2) : base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  if (actor.role !== 'STAFF' &amp;&amp; booking.playerId !== actor.id) {
    return { status: 403, code: 'FORBIDDEN' };
  }
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF
git add server/booking.mjs
cat &gt; server/tests/idor.test.mjs &lt;&lt; 'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { cancelBooking } from '../booking.mjs';

test('staff can cancel any booking while another player gets 403', () =&gt; {
  const b = { id: 'bk-9', playerId: 'player-a' };
  assert.equal(cancelBooking(b, { id: 'player-b', role: 'PLAYER' }, 180).status, 403);
  assert.equal(cancelBooking(b, { id: 'staff-1', role: 'STAFF' }, 10).status, 200);
});
EOF
git add server/tests/idor.test.mjs
commit_as "Dev C" "dev.c@example.com" "2026-10-03T15:00:00+07:00" "fix(security): block IDOR cancellation by non-owner players (#63)"

git checkout -q main
GIT_AUTHOR_NAME="Dev C" GIT_AUTHOR_EMAIL="dev.c@example.com" &#92;
GIT_COMMITTER_NAME="Dev C" GIT_COMMITTER_EMAIL="dev.c@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-04T09:30:00+07:00" GIT_COMMITTER_DATE="2026-10-04T09:30:00+07:00" &#92;
git merge --no-ff -q fix/63-idor-guard -m "Merge branch 'fix/63-idor-guard' into 'main' (Related to #63)"
git branch -d fix/63-idor-guard &gt;/dev/null

git checkout -q feat/62-cancel-cutoff
echo "-- Thu merge main vao feat/62-cancel-cutoff (ky vong conflict):"
if git merge main --no-edit 2&gt;&amp;1; then
  echo "Unexpected clean merge"
else
  echo "-- Da phat hien xung dot nhu ky vong; kiem tra git status -s:"
  git status -s
fi

echo "-- Giai xung dot binh tinh: giu Anti-IDOR (403) TRUOC moc huy 120 phut (422):"
cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  const isPeak = startHourVn &gt;= 17 &amp;&amp; startHourVn &lt;= 20;
  return isPeak ? Math.round(base * 1.2) : base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  if (actor.role !== 'STAFF' &amp;&amp; booking.playerId !== actor.id) {
    return { status: 403, code: 'FORBIDDEN' };
  }
  if (actor.role === 'PLAYER' &amp;&amp; minutesBeforeStart &lt; 120) {
    return { status: 422, code: 'TOO_LATE_TO_CANCEL' };
  }
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF

cat &gt;&gt; server/tests/booking.test.mjs &lt;&lt; 'EOF'

test('non-owner receives 403 before 120-min cutoff check', () =&gt; {
  const b = { id: 'bk-1', playerId: 'player-a' };
  assert.equal(cancelBooking(b, { id: 'player-b', role: 'PLAYER' }, 30).status, 403);
});

test('owner cancelling at 119 min gets 422 and at 120 min gets 200', () =&gt; {
  const b = { id: 'bk-1', playerId: 'player-a' };
  assert.equal(cancelBooking(b, { id: 'player-a', role: 'PLAYER' }, 119).status, 422);
  assert.equal(cancelBooking(b, { id: 'player-a', role: 'PLAYER' }, 120).status, 200);
});
EOF

git add server/booking.mjs server/tests/booking.test.mjs
commit_as "Dev B" "dev.b@example.com" "2026-10-04T11:15:00+07:00" "Merge branch 'main' into feat/62-cancel-cutoff"

git checkout -q main
GIT_AUTHOR_NAME="Dev B" GIT_AUTHOR_EMAIL="dev.b@example.com" &#92;
GIT_COMMITTER_NAME="Dev B" GIT_COMMITTER_EMAIL="dev.b@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-04T14:00:00+07:00" GIT_COMMITTER_DATE="2026-10-04T14:00:00+07:00" &#92;
git merge --no-ff -q feat/62-cancel-cutoff -m "Merge branch 'feat/62-cancel-cutoff' into 'main' (Closes #62)"
git branch -d feat/62-cancel-cutoff &gt;/dev/null

echo "=== 4. Ngay 5-6: Dev D squash-merge nhanh test/64 va don nhanh bang -D ==="
git checkout -q -b test/64-slot-summary
cat &gt; server/summary.mjs &lt;&lt; 'EOF'
export function formatSlotLabel(courtCode, startTime) {
  return &#96;&#36;{courtCode} @ &#36;{startTime}&#96;;
}
EOF
git add server/summary.mjs
commit_as "Dev D" "dev.d@example.com" "2026-10-05T10:00:00+07:00" "wip: start slot label helper"

cat &gt; server/summary.mjs &lt;&lt; 'EOF'
export function formatSlotLabel(courtCode, startTime, priceVnd) {
  return &#96;&#36;{courtCode} @ &#36;{startTime} (&#36;{priceVnd} VND)&#96;;
}
EOF
git add server/summary.mjs
commit_as "Dev D" "dev.d@example.com" "2026-10-05T15:00:00+07:00" "wip: include VND price"

cat &gt; server/tests/summary.test.mjs &lt;&lt; 'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { formatSlotLabel } from '../summary.mjs';

test('formatSlotLabel renders court, time and price', () =&gt; {
  assert.equal(formatSlotLabel('A1', '18:00', 144000), 'A1 @ 18:00 (144000 VND)');
});
EOF
git add server/tests/summary.test.mjs
commit_as "Dev D" "dev.d@example.com" "2026-10-06T09:00:00+07:00" "test(summary): add unit test for slot label (#64)"

git checkout -q main
git merge --squash -q test/64-slot-summary
commit_as "Dev D" "dev.d@example.com" "2026-10-06T10:30:00+07:00" "feat(summary): add slot label helper and unit tests (#64)"
echo "-- Thu xoa nhanh sau squash bang -d (se bao not fully merged):"
git branch -d test/64-slot-summary 2&gt;&amp;1 || true
echo "-- Xac nhan da gop va don sach bang -D:"
git branch -D test/64-slot-summary

echo "=== 5. Ngay 7: Revert an toan mot commit sai tren main (KHONG reset --hard) ==="
cat &gt; server/config.mjs &lt;&lt; 'EOF'
export const PEAK_SURCHARGE_RATE = 2.0; // BUG: nhap nham 200%
EOF
git add server/config.mjs
commit_as "Dev C" "dev.c@example.com" "2026-10-07T10:00:00+07:00" "chore(config): add peak surcharge constant (#65)"

BAD_SHA="$(git rev-parse --short HEAD)"
GIT_AUTHOR_NAME="Dev A" GIT_AUTHOR_EMAIL="dev.a@example.com" &#92;
GIT_COMMITTER_NAME="Dev A" GIT_COMMITTER_EMAIL="dev.a@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-07T11:00:00+07:00" GIT_COMMITTER_DATE="2026-10-07T11:00:00+07:00" &#92;
git revert --no-edit HEAD &gt;/dev/null
echo "-- Da git revert commit loi $BAD_SHA ma khong viet lai lich su chung."

echo "=== 6. Ngay 8: Gan Annotated Tag v0.3.0-iter3 &amp; Cherry-pick hotfix ==="
GIT_AUTHOR_NAME="Dev A" GIT_AUTHOR_EMAIL="dev.a@example.com" &#92;
GIT_COMMITTER_NAME="Dev A" GIT_COMMITTER_EMAIL="dev.a@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-08T17:00:00+07:00" GIT_COMMITTER_DATE="2026-10-08T17:00:00+07:00" &#92;
git tag -a v0.3.0-iter3 -m "CourtBook G07 Iteration 3 Demo Ready"

git checkout -q -b fix/66-null-actor-guard
cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  const isPeak = startHourVn &gt;= 17 &amp;&amp; startHourVn &lt;= 20;
  return isPeak ? Math.round(base * 1.2) : base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  if (!actor || !actor.id) return { status: 401, code: 'UNAUTHORIZED' };
  if (actor.role !== 'STAFF' &amp;&amp; booking.playerId !== actor.id) {
    return { status: 403, code: 'FORBIDDEN' };
  }
  if (actor.role === 'PLAYER' &amp;&amp; minutesBeforeStart &lt; 120) {
    return { status: 422, code: 'TOO_LATE_TO_CANCEL' };
  }
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF

cat &gt;&gt; server/tests/booking.test.mjs &lt;&lt; 'EOF'

test('missing actor returns 401 instead of throwing TypeError', () =&gt; {
  const b = { id: 'bk-1', playerId: 'player-a' };
  assert.equal(cancelBooking(b, null, 180).status, 401);
});
EOF

git add server/booking.mjs server/tests/booking.test.mjs
commit_as "Dev B" "dev.b@example.com" "2026-10-09T09:00:00+07:00" "fix(booking): guard null actor to avoid crash on cancel (#66)"
git diff main...HEAD &gt; "$BASE_DIR/mr-clean.diff"
HOTFIX_SHA="$(git rev-parse HEAD)"

git checkout -q main
GIT_AUTHOR_NAME="Dev B" GIT_AUTHOR_EMAIL="dev.b@example.com" &#92;
GIT_COMMITTER_NAME="Dev B" GIT_COMMITTER_EMAIL="dev.b@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-09T10:00:00+07:00" GIT_COMMITTER_DATE="2026-10-09T10:00:00+07:00" &#92;
git merge --no-ff -q fix/66-null-actor-guard -m "Merge branch 'fix/66-null-actor-guard' into 'main' (Related to #66)"

git checkout -q -b hotfix/66-iter3-demo v0.3.0-iter3
GIT_AUTHOR_NAME="Dev A" GIT_AUTHOR_EMAIL="dev.a@example.com" &#92;
GIT_COMMITTER_NAME="Dev A" GIT_COMMITTER_EMAIL="dev.a@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-09T10:30:00+07:00" GIT_COMMITTER_DATE="2026-10-09T10:30:00+07:00" &#92;
git cherry-pick "$HOTFIX_SHA" &gt;/dev/null
echo "-- Da cherry-pick ban va #66 vao nhanh hotfix/66-iter3-demo tu tag v0.3.0-iter3."

echo "=== 7. Dem Ngay 9: Dev E tao nhanh loi fix-stuff (mr-dirty.diff) va push thang len main chua khoa ==="
git checkout -q main
git checkout -q -b fix-stuff
mkdir -p vendor
cat &gt; server/debug-helper.mjs &lt;&lt; 'EOF'
const JWT_SECRET = 'courtbook-hardcoded-prod-secret-999';
export function debugBooking(item) {
  console.log('DEBUG booking:', item);
  // TODO fix this later before demo
  debugger;
  return Boolean(JWT_SECRET &amp;&amp; item);
}
EOF
cat &gt; .gitlab-ci.yml &lt;&lt; 'EOF'
test_job:
  allow_failure: true
  script:
    - echo "skip tests"
EOF
git add server/debug-helper.mjs .gitlab-ci.yml
commit_as "Dev E" "dev.e@example.com" "2026-10-09T23:10:00+07:00" "update code"
git diff main...HEAD &gt; "$BASE_DIR/mr-dirty.diff"

git checkout -q main
echo "-- Canh bao: Dev E con push thang commit 'final update' (244 dong lockfile/vendor) len main chua khoa (khong MR):"
mkdir -p vendor
echo "// tiny note by Dev E" &gt;&gt; server/summary.mjs
printf '{"lockfileVersion":3,"packages":{&#92;n' &gt; package-lock.json
for i in $(seq 1 120); do
  printf '  "pkg-%03d":{"version":"1.0.0"},&#92;n' "$i" &gt;&gt; package-lock.json
done
printf '  "pkg-end":{"version":"1.0.0"}&#92;n}}&#92;n' &gt;&gt; package-lock.json
for i in $(seq 1 120); do
  printf '/* vendor minified line %03d */&#92;n' "$i" &gt;&gt; vendor/theme.min.js
done
git add server/summary.mjs package-lock.json vendor/theme.min.js
commit_as "Dev E" "dev.e@example.com" "2026-10-09T23:45:00+07:00" "final update"

echo "=== 8. Chay node --test tren main va in lich su + tag ==="
node --test --test-reporter=tap server/tests/booking.test.mjs server/tests/idor.test.mjs server/tests/summary.test.mjs | grep -E "^(ok |# (tests|pass|fail) )"
echo "-- Danh sach Annotated Tag:"
git tag -n
echo "-- Cay lich su Git (10 commit gan nhat tren main):"
git log --graph --oneline --decorate -n 10
echo "-- Xac nhan da xuat mr-dirty.diff va mr-clean.diff:"
wc -l "$BASE_DIR/mr-dirty.diff" "$BASE_DIR/mr-clean.diff" | sed "s|$BASE_DIR/||g"</code></pre>

<p>Run <code>bash 01-dien-tap-git-nhom.sh</code> (from your <code>lab-ch6/</code> folder, or <code>bash chay/wdp301-d6-5-lab/01-dien-tap-git-nhom.sh</code> from the workspace root) and inspect the real terminal output:</p>
<div class="out">=== 1. Khoi tao repo CourtBook G07 (Iteration 3) ===
=== 2. Ngay 2: Dev A lam nhanh feat/61-peak-surcharge va gop sach ===
=== 3. Ngay 3-4: Xung dot that giua Dev B (#62) va Dev C (#63) tren cancelBooking ===
-- Thu merge main vao feat/62-cancel-cutoff (ky vong conflict):
Auto-merging server/booking.mjs
CONFLICT (content): Merge conflict in server/booking.mjs
Automatic merge failed; fix conflicts and then commit the result.
-- Da phat hien xung dot nhu ky vong; kiem tra git status -s:
UU server/booking.mjs
A  server/tests/idor.test.mjs
-- Giai xung dot binh tinh: giu Anti-IDOR (403) TRUOC moc huy 120 phut (422):
=== 4. Ngay 5-6: Dev D squash-merge nhanh test/64 va don nhanh bang -D ===
Squash commit -- not updating HEAD
-- Thu xoa nhanh sau squash bang -d (se bao not fully merged):
error: the branch 'test/64-slot-summary' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D test/64-slot-summary'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
-- Xac nhan da gop va don sach bang -D:
Deleted branch test/64-slot-summary (was 9152e17).
=== 5. Ngay 7: Revert an toan mot commit sai tren main (KHONG reset --hard) ===
-- Da git revert commit loi c599928 ma khong viet lai lich su chung.
=== 6. Ngay 8: Gan Annotated Tag v0.3.0-iter3 &amp; Cherry-pick hotfix ===
-- Da cherry-pick ban va #66 vao nhanh hotfix/66-iter3-demo tu tag v0.3.0-iter3.
=== 7. Dem Ngay 9: Dev E tao nhanh loi fix-stuff (mr-dirty.diff) va push thang len main chua khoa ===
-- Canh bao: Dev E con push thang commit 'final update' (244 dong lockfile/vendor) len main chua khoa (khong MR):
=== 8. Chay node --test tren main va in lich su + tag ===
ok 1 - base price calculation works
ok 2 - missing booking returns 404
ok 3 - peak hour 17:00-20:59 adds 20 percent surcharge
ok 4 - non-owner receives 403 before 120-min cutoff check
ok 5 - owner cancelling at 119 min gets 422 and at 120 min gets 200
ok 6 - missing actor returns 401 instead of throwing TypeError
ok 7 - staff can cancel any booking while another player gets 403
ok 8 - formatSlotLabel renders court, time and price
# tests 8
# pass 8
# fail 0
-- Danh sach Annotated Tag:
v0.3.0-iter3    CourtBook G07 Iteration 3 Demo Ready
-- Cay lich su Git (10 commit gan nhat tren main):
* 0d8c51c (HEAD -&gt; main) final update
*   c559ce6 Merge branch 'fix/66-null-actor-guard' into 'main' (Related to #66)
|&#92;  
| * 03c5fc2 (fix/66-null-actor-guard) fix(booking): guard null actor to avoid crash on cancel (#66)
|/  
* 35deaca (tag: v0.3.0-iter3) Revert "chore(config): add peak surcharge constant (#65)"
* c599928 chore(config): add peak surcharge constant (#65)
* dfdc528 feat(summary): add slot label helper and unit tests (#64)
*   d6d2bd2 Merge branch 'feat/62-cancel-cutoff' into 'main' (Closes #62)
|&#92;  
| *   6644580 Merge branch 'main' into feat/62-cancel-cutoff
| |&#92;  
| |/  
|/|   
* |   94f2e60 Merge branch 'fix/63-idor-guard' into 'main' (Related to #63)
|&#92; &#92;  
| * | b1693f3 fix(security): block IDOR cancellation by non-owner players (#63)
|/ /  
-- Xac nhan da xuat mr-dirty.diff va mr-clean.diff:
      23 mr-dirty.diff
      25 mr-clean.diff
      48 total</div>

<p><strong>Look closely at three critical details in the Git history above:</strong></p>
<ul>
  <li><strong>Bugs use <code>Related to #id</code>, never <code>Closes #id</code>:</strong> Because Issues <code>#63</code> and <code>#66</code> are <code>bug</code> items in <code>iteration3-issues.json</code>, their merge commits write <code>(Related to #63)</code> and <code>(Related to #66)</code> so QA verifies the fix on <code>main</code> before closing, whereas Feature Issues <code>#61</code> and <code>#62</code> use <code>(Closes #61)</code> / <code>(Closes #62)</code>.</li>
  <li><strong>Git-generated merge/revert commits are exempt from Conventional Commits:</strong> Notice commit <code>6644580 Merge branch 'main' into feat/62-cancel-cutoff</code> (standard default Git merge message when resolving a conflict) and <code>35deaca Revert "..."</code>. Conventional Commits (<code>feat|fix|test|refactor|docs|style|chore</code>) apply to regular developer commits; automated <code>Merge branch ...</code> and <code>Revert "..."</code> commits are explicitly exempted by <code>validateCommitMessage()</code>.</li>
  <li><strong>Dev E's unauthorized direct push on unprotected <code>main</code> (<code>0d8c51c</code>):</strong> Besides pushing the unmerged dirty branch <code>fix-stuff</code>, Dev E took advantage of Team G07's missing Branch Protection on Night 9 to commit <code>"final update"</code> (244 lines of <code>package-lock.json</code> + <code>vendor/theme.min.js</code> + 1 comment line) <strong>directly onto <code>main</code> without any MR</strong>. The rehearsal leaves <code>0d8c51c</code> at <code>HEAD -&gt; main</code> so Check #11 can detect the inflation; in real operations, Team G07 immediately undoes it via <code>git revert 0d8c51c</code> inside a clean MR (never <code>reset --hard</code> + <code>push --force</code>) and locks <code>main</code> under <strong>Settings &rarr; Repository &rarr; Protected branches</strong> (<code>Allowed to push and merge: No one</code>) so direct pushes are rejected by GitLab forever.</li>
</ul>

<p><strong>Starter file 2 — <code>iteration3-issues.json</code></strong> (Team G07's Iteration 3 Tasks/Issues Log snapshot used by Checks #09 and #10):</p>
<pre><code class="language-json">{
  "iteration": "Iteration 3 (Sessions 31-42)",
  "project": "CourtBook — Group G07",
  "startDate": "2026-10-01",
  "totalDays": 10,
  "issues": [
    {
      "id": 61,
      "title": "Add 20% peak-hour surcharge (BR-02)",
      "type": "feature",
      "traceRef": "UC-03 / BR-02 / SCR-04",
      "assignee": "Dev A",
      "storyPoints": 5,
      "status": "Done",
      "completedDay": 2,
      "createdAt": "2026-10-01T09:10:00+07:00",
      "closedAt": "2026-10-02T16:05:00+07:00",
      "linkedMr": "!61",
      "mrMerged": true
    },
    {
      "id": 62,
      "title": "Enforce 120-min cancellation cutoff (BR-04)",
      "type": "feature",
      "traceRef": "UC-05 / BR-04 / SCR-05",
      "assignee": "Dev B",
      "storyPoints": 5,
      "status": "Done",
      "completedDay": 4,
      "createdAt": "2026-10-01T09:15:00+07:00",
      "closedAt": "2026-10-04T14:10:00+07:00",
      "linkedMr": "!62",
      "mrMerged": true
    },
    {
      "id": 63,
      "title": "Block IDOR cancellation by non-owner (BR-05)",
      "type": "bug",
      "traceRef": "UC-05 / BR-05 / SCR-05",
      "assignee": "Dev C",
      "storyPoints": 3,
      "status": "Done",
      "completedDay": 4,
      "createdAt": "2026-10-01T09:20:00+07:00",
      "closedAt": "2026-10-04T09:40:00+07:00",
      "linkedMr": "!63",
      "mrMerged": true
    },
    {
      "id": 64,
      "title": "Slot summary formatter &amp; unit tests",
      "type": "feature",
      "traceRef": "UC-03 / SCR-03",
      "assignee": "Dev D",
      "storyPoints": 3,
      "status": "Done",
      "completedDay": 6,
      "createdAt": "2026-10-01T09:25:00+07:00",
      "closedAt": "2026-10-06T10:40:00+07:00",
      "linkedMr": "!64",
      "mrMerged": true
    },
    {
      "id": 66,
      "title": "Guard null actor crash on cancel",
      "type": "bug",
      "traceRef": "UC-05 / BR-05 / SCR-05",
      "assignee": "Dev B",
      "storyPoints": 2,
      "status": "Done",
      "completedDay": 9,
      "createdAt": "2026-10-08T19:00:00+07:00",
      "closedAt": "2026-10-09T10:15:00+07:00",
      "linkedMr": "!66",
      "mrMerged": true
    },
    {
      "id": 67,
      "title": "Booking history filter by date range",
      "type": "feature",
      "traceRef": "UC-06 / SCR-06",
      "assignee": "Dev C",
      "storyPoints": 5,
      "status": "In Review",
      "completedDay": null,
      "createdAt": "2026-10-01T09:30:00+07:00",
      "closedAt": null,
      "linkedMr": "!67",
      "mrMerged": false
    },
    {
      "id": 68,
      "title": "Export court revenue report CSV",
      "type": "feature",
      "traceRef": "UC-07 / SCR-07",
      "assignee": "Dev E",
      "storyPoints": 5,
      "status": "Done",
      "completedDay": 10,
      "createdAt": "2026-10-09T23:40:00+07:00",
      "closedAt": "2026-10-09T23:43:00+07:00",
      "linkedMr": null,
      "mrMerged": false
    },
    {
      "id": 69,
      "title": "Mobile push reminder setup",
      "type": "feature",
      "traceRef": "UC-08 / SCR-08",
      "assignee": null,
      "storyPoints": 2,
      "status": "To Do",
      "completedDay": null,
      "createdAt": "2026-10-01T09:35:00+07:00",
      "closedAt": null,
      "linkedMr": null,
      "mrMerged": false
    }
  ]
}</code></pre>

<p><strong>Starter file 3 — <code>workflow-audit.loi.mjs</code></strong> (complete starter implementation containing all 12 intentional process defects — edit this file, or write a clean copy <code>workflow-audit.chuan.mjs</code>, to turn all 12 checks green):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/workflow-audit.loi.mjs
// Ma khoi dau cua Nhom G07 (CourtBook) — co tinh chua 12 loi quy trinh Chuong 6

import { execFileSync } from 'node:child_process';

// BUG 1: Cho qua ten nhanh lung tung (fix-stuff, dev-e-final), khong bat &lt;type&gt;/&lt;issue-id&gt;-&lt;slug&gt;
export function validateBranchName(branchName) {
  return {
    valid: typeof branchName === 'string' &amp;&amp; branchName.trim().length &gt;= 3,
    reason: 'OK',
  };
}

// BUG 2: Chap nhan commit message mo ho ("update code", "final update"), khong kiem Conventional Commits
export function validateCommitMessage(message) {
  return {
    valid: typeof message === 'string' &amp;&amp; message.trim().length &gt;= 4,
    reason: 'OK',
  };
}

// BUG 3: Chon git reset --hard + force-push tren main chung, dung -d mu quang sau squash, khong dung cherry-pick cho hotfix tu tag
export function selectRecoveryAction(scenario) {
  if (scenario === 'undo_pushed_commit_on_main') return 'git reset --hard HEAD~1 &amp;&amp; git push --force origin main';
  if (scenario === 'backport_hotfix_to_tag_branch') return 'git merge main';
  if (scenario === 'delete_local_branch_after_squash') return 'git branch -d feat/64-summary';
  return 'git status';
}

// BUG 4: Khong phat hien dau moc xung dot con sot (&lt;&lt;&lt;&lt;&lt;&lt;&lt; / ======= / &gt;&gt;&gt;&gt;&gt;&gt;&gt;) va chap nhan lightweight tag
export function auditConflictAndTag(fileContent, tagInfo) {
  const issues = [];
  if (!fileContent) issues.push('EMPTY_FILE');
  if (!tagInfo || !tagInfo.name) issues.push('MISSING_TAG_NAME');
  return { passed: issues.length === 0, issues };
}

// BUG 5: Khong kiem tra Closes #id (feature) vs Related to #id (bug), khong bat buoc cach test &amp; checklist
export function validateMrDescription(mr) {
  const errors = [];
  if (!mr || !mr.title || mr.title.trim().length &lt; 3) errors.push('MISSING_TITLE');
  return { valid: errors.length === 0, errors };
}

// BUG 6: Review Bot "mu" — khong quet secret, console.log, TODO vo chu, debugger hay thay doi .gitlab-ci.yml
export function scanGitDiff(_diffText) {
  return { findings: [], exitCode: 0 };
}

// BUG 7: Chap nhan "LGTM" mu va nhan xet cong kich ca nhan; khong yeu cau nhan [blocker]/[suggestion]/[nit]/[question]
export function auditReviewComment(comment) {
  return {
    constructive: typeof comment === 'string' &amp;&amp; comment.trim().length &gt;= 3,
    issues: [],
  };
}

// BUG 8: Khong bat allow_failure: true tren job test, thieu workflow: rules, va cho Developer push thang len main
export function auditCiAndProtection(ciConfig, protectionConfig) {
  const issues = [];
  if (!ciConfig || !ciConfig.stages) issues.push('MISSING_STAGES');
  if (!protectionConfig) issues.push('MISSING_PROTECTION');
  return { passed: issues.length === 0, issues };
}

// BUG 9: Nhat ky Task/Issue bo sot Issue khong co assignee, Issue Done thieu MR, va tao-dong o at trong 5 phut dem chot
export function auditIssuesLog(_issues) {
  return { flags: [] };
}

// BUG 10: Dinh bay "Trang thai Dua Hau" (Watermelon Status) — dem ca Issue In Review hoac Done chua merge MR vao Velocity &amp; Burndown
export function computeBurndownAndVelocity(dataset) {
  const totalSp = dataset.issues.reduce((sum, item) =&gt; sum + item.storyPoints, 0);
  const completedSp = dataset.issues
    .filter((item) =&gt; item.status === 'Done' || item.status === 'In Review')
    .reduce((sum, item) =&gt; sum + item.storyPoints, 0);

  const burndown = [];
  for (let day = 1; day &lt;= dataset.totalDays; day++) {
    const doneByDay = dataset.issues
      .filter((item) =&gt; item.completedDay &amp;&amp; item.completedDay &lt;= day)
      .reduce((sum, item) =&gt; sum + item.storyPoints, 0);
    burndown.push({
      day,
      ideal: Number((totalSp - (totalSp / dataset.totalDays) * day).toFixed(1)),
      actual: totalSp - doneByDay,
    });
  }
  return { totalSp, velocitySp: completedSp, burndown };
}

// BUG 11: Dem ca package-lock.json va vendor/*.min.js nen nham Dev E dong gop cao nhat, khong gan co bat thuong
export function auditGitContributions(repoDir) {
  const raw = execFileSync(
    'git',
    ['log', 'main', '--no-merges', '--format=@@@%aN|%aE|%ad', '--date=short', '--numstat'],
    { cwd: repoDir, encoding: 'utf8' }
  );

  const byAuthor = new Map();
  let current = null;
  for (const line of raw.split('&#92;n')) {
    if (line.startsWith('@@@')) {
      const [name, email, date] = line.slice(3).split('|');
      const key = &#96;&#36;{name} &lt;&#36;{email}&gt;&#96;;
      if (!byAuthor.has(key)) {
        byAuthor.set(key, { author: key, commits: 0, days: new Set(), rawAdded: 0, codeAdded: 0, flags: [] });
      }
      current = byAuthor.get(key);
      current.commits += 1;
      current.days.add(date);
    } else if (current &amp;&amp; /^&#92;d+&#92;s+&#92;d+&#92;s+/.test(line)) {
      const [addedStr] = line.trim().split(/&#92;s+/);
      const added = Number(addedStr) || 0;
      current.rawAdded += added;
      current.codeAdded += added;
    }
  }

  return [...byAuthor.values()]
    .map((x) =&gt; ({
      author: x.author,
      commits: x.commits,
      activeDays: x.days.size,
      rawAdded: x.rawAdded,
      codeAdded: x.codeAdded,
      flags: x.flags,
    }))
    .sort((a, b) =&gt; a.author.localeCompare(b.author));
}

// BUG 12: Khong kiem luat dong bang main T-24h, khong kiem khung 45 phut, khong kiem Owner/Deadline cua Retro, va khuyen im lang ganh team
export function auditReviewReadiness(_plan) {
  return { ready: true, issues: [] };
}</code></pre>

<p><strong>Starter file 4 — <code>chapter6-auditor.mjs</code></strong> (the 12-check automated grading harness that tests your implementation against <code>repo-demo</code>, <code>mr-dirty.diff</code>, <code>mr-clean.diff</code>, and <code>iteration3-issues.json</code>):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/chapter6-auditor.mjs
// Bo kiem toan 12 muc cho Lab Chuong 6 (chay tren ca ban loi va ban chuan)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_DIR = path.dirname(fileURLToPath(import.meta.url));

export function runChapter6Audit(impl, label) {
  const repoDir = path.join(BASE_DIR, 'repo-demo');
  const dirtyDiff = fs.readFileSync(path.join(BASE_DIR, 'mr-dirty.diff'), 'utf8');
  const cleanDiff = fs.readFileSync(path.join(BASE_DIR, 'mr-clean.diff'), 'utf8');
  const issuesDataset = JSON.parse(
    fs.readFileSync(path.join(BASE_DIR, 'iteration3-issues.json'), 'utf8')
  );

  const checks = [];
  const record = (num, title, passed, detail) =&gt; {
    checks.push({ num, title, passed, detail });
  };

  // #01 Branch naming
  const bGood = impl.validateBranchName('feat/61-peak-surcharge');
  const bBad1 = impl.validateBranchName('dev-e-final');
  const bBad2 = impl.validateBranchName('fix-stuff');
  record(
    '01',
    'Git Flow: Ten nhanh gan ma Issue (&lt;type&gt;/&lt;id&gt;-&lt;slug&gt;)',
    bGood.valid === true &amp;&amp; bBad1.valid === false &amp;&amp; bBad2.valid === false,
    &#96;good=&#36;{bGood.valid}, dev-e-final=&#36;{bBad1.valid}, fix-stuff=&#36;{bBad2.valid}&#96;
  );

  // #02 Conventional Commits (mien cho Merge/Revert mac dinh cua Git)
  const cGood = impl.validateCommitMessage('feat(pricing): add 20% peak surcharge (#61)');
  const cMerge = impl.validateCommitMessage("Merge branch 'main' into feat/62-cancel-cutoff");
  const cBad1 = impl.validateCommitMessage('update code');
  const cBad2 = impl.validateCommitMessage('feat(pricing): ' + 'a'.repeat(70) + ' (#61)');
  record(
    '02',
    'Git Flow: Conventional Commits + gioi han 72 ky tu + (#id) (mien Merge/Revert)',
    cGood.valid === true &amp;&amp; cMerge.valid === true &amp;&amp; cBad1.valid === false &amp;&amp; cBad2.valid === false,
    &#96;good=&#36;{cGood.valid}, mergeExempt=&#36;{cMerge.valid}, "update code"=&#36;{cBad1.valid}, &gt;72chars=&#36;{cBad2.valid}&#96;
  );

  // #03 Safe recovery commands
  const rUndo = impl.selectRecoveryAction('undo_pushed_commit_on_main');
  const rBackport = impl.selectRecoveryAction('backport_hotfix_to_tag_branch');
  const rSquashDel = impl.selectRecoveryAction('delete_local_branch_after_squash');
  record(
    '03',
    'Cuu ho Git: git revert (khong force-push), cherry-pick hotfix, -D sau squash',
    /git revert/.test(rUndo) &amp;&amp;
      !/--force|reset --hard/.test(rUndo) &amp;&amp;
      /git cherry-pick/.test(rBackport) &amp;&amp;
      /git branch -D/.test(rSquashDel),
    &#96;undo="&#36;{rUndo}" | hotfix="&#36;{rBackport}" | postSquash="&#36;{rSquashDel}"&#96;
  );

  // #04 Conflict markers &amp; annotated tag
  const conflictSample = '&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD&#92;nconst x = 1;&#92;n=======&#92;nconst x = 2;&#92;n&gt;&gt;&gt;&gt;&gt;&gt;&gt; main&#92;n';
  const cleanCode = 'export const x = 2;&#92;n';
  const cfBad = impl.auditConflictAndTag(conflictSample, { name: 'iter3', type: 'lightweight', message: '' });
  const cfGood = impl.auditConflictAndTag(cleanCode, {
    name: 'v0.3.0-iter3',
    type: 'annotated',
    message: 'CourtBook G07 Iteration 3 Demo Ready',
  });
  record(
    '04',
    'Giai xung dot &amp; Annotated Tag: chan dau moc &lt;&lt;&lt;&lt;&lt;&lt;&lt; va bat tag SemVer co chu thich',
    cfBad.passed === false &amp;&amp; cfGood.passed === true,
    &#96;badPassed=&#36;{cfBad.passed} (&#36;{cfBad.issues.join(',') || 'none'}), goodPassed=&#36;{cfGood.passed}&#96;
  );

  // #05 MR description template (Closes vs Related to)
  const mrBugAutoClose = impl.validateMrDescription({
    title: 'Fix IDOR cancel guard',
    issueType: 'bug',
    description: 'Closes #63&#92;n## How to test&#92;n- run node --test&#92;n- [x] Self reviewed',
  });
  const mrBugGood = impl.validateMrDescription({
    title: 'Fix IDOR cancel guard for non-owner',
    issueType: 'bug',
    description: 'Related to #63&#92;n## How to test&#92;n- run node --test&#92;n- [x] Self reviewed',
  });
  const mrFeatGood = impl.validateMrDescription({
    title: 'Add 20% peak-hour surcharge rule',
    issueType: 'feature',
    description: 'Closes #61&#92;n## How to test&#92;n- run node --test&#92;n- [x] Self reviewed',
  });
  record(
    '05',
    'Mo ta MR: Feature dung Closes #id, Bug dung Related to #id + Cach test + Checklist',
    mrBugAutoClose.valid === false &amp;&amp; mrBugGood.valid === true &amp;&amp; mrFeatGood.valid === true,
    &#96;bugCloses=&#36;{mrBugAutoClose.valid}, bugRelated=&#36;{mrBugGood.valid}, featCloses=&#36;{mrFeatGood.valid}&#96;
  );

  // #06 Review Bot on real Git diffs (CI_CONFIG_MODIFIED = warn de khong khoa vinh vien MR sua CI hop le)
  const dirtyScan = impl.scanGitDiff(dirtyDiff);
  const cleanScan = impl.scanGitDiff(cleanDiff);
  const ciOnlyDiff = '+++ b/.gitlab-ci.yml&#92;n@@ -1,2 +1,3 @@&#92;n stages:&#92;n+  - build&#92;n';
  const ciOnlyScan = impl.scanGitDiff(ciOnlyDiff);
  const dirtyRules = new Set(dirtyScan.findings.map((f) =&gt; f.rule));
  const ciFinding = dirtyScan.findings.find((f) =&gt; f.rule === 'CI_CONFIG_MODIFIED');
  const caughtAll =
    dirtyScan.exitCode === 1 &amp;&amp;
    dirtyRules.has('NO_HARDCODED_SECRET') &amp;&amp;
    dirtyRules.has('NO_CONSOLE_LOG') &amp;&amp;
    dirtyRules.has('NO_UNTRACKED_TODO') &amp;&amp;
    dirtyRules.has('NO_DEBUGGER') &amp;&amp;
    dirtyRules.has('NO_CI_ALLOW_FAILURE') &amp;&amp;
    ciFinding?.severity === 'warn' &amp;&amp;
    ciOnlyScan.exitCode === 0 &amp;&amp;
    ciOnlyScan.findings.some((f) =&gt; f.rule === 'CI_CONFIG_MODIFIED' &amp;&amp; f.severity === 'warn') &amp;&amp;
    cleanScan.exitCode === 0 &amp;&amp;
    cleanScan.findings.length === 0;
  record(
    '06',
    'Review Bot quet diff that: chan secret/console.log/debugger/allow_failure &amp; canh bao warn sua .gitlab-ci.yml',
    caughtAll,
    &#96;dirtyExit=&#36;{dirtyScan.exitCode} ciSeverity=&#36;{ciFinding?.severity || 'none'} ciOnlyExit=&#36;{ciOnlyScan.exitCode} rules=[&#36;{[...dirtyRules].join(',')}], cleanExit=&#36;{cleanScan.exitCode}&#96;
  );

  // #07 Constructive review comment
  const rvBlind = impl.auditReviewComment('LGTM');
  const rvRude = impl.auditReviewComment('Code viet te qua, viet lai di');
  const rvGood = impl.auditReviewComment(
    '[blocker] Please verify booking.playerId === req.user.sub before the 120-min check to avoid leaking booking status via 422.'
  );
  record(
    '07',
    'Code Review van minh: chan LGTM mu &amp; cong kich ca nhan, bat nhan + ly do cu the',
    rvBlind.constructive === false &amp;&amp; rvRude.constructive === false &amp;&amp; rvGood.constructive === true,
    &#96;LGTM=&#36;{rvBlind.constructive}, rude=&#36;{rvRude.constructive}, good=&#36;{rvGood.constructive}&#96;
  );

  // #08 CI YAML &amp; 4-layer Branch Protection
  const ciBad = impl.auditCiAndProtection(
    { hasWorkflowRules: false, stages: ['test'], testAllowFailure: true, usesNpmCiCache: false },
    { allowedToPush: 'Developers + Maintainers', allowForcePush: true, pipelinesMustSucceed: false, allThreadsMustBeResolved: false }
  );
  const ciGood = impl.auditCiAndProtection(
    { hasWorkflowRules: true, stages: ['lint', 'test'], testAllowFailure: false, usesNpmCiCache: true },
    { allowedToPush: 'No one', allowForcePush: false, pipelinesMustSucceed: true, allThreadsMustBeResolved: true }
  );
  record(
    '08',
    'GitLab CI &amp; Branch Protection: workflow rules, cache, chan allow_failure va push thang main',
    ciBad.passed === false &amp;&amp; ciGood.passed === true,
    &#96;badPassed=&#36;{ciBad.passed} (&#36;{ciBad.issues.length} issues), goodPassed=&#36;{ciGood.passed}&#96;
  );

  // #09 Tasks/Issues Log audit
  const logAudit = impl.auditIssuesLog(issuesDataset.issues);
  const flagKeys = new Set(logAudit.flags.map((f) =&gt; &#96;&#36;{f.id}:&#36;{f.code}&#96;));
  const caughtLogIssues =
    flagKeys.has('68:DONE_WITHOUT_MERGED_MR') &amp;&amp;
    flagKeys.has('68:SUSPICIOUS_LAST_MINUTE_CLOSE') &amp;&amp;
    flagKeys.has('69:UNASSIGNED_ISSUE');
  record(
    '09',
    'Nhat ky Task/Issue: bat Issue #69 thieu Assignee va #68 Done khong MR / dong gap 3 phut',
    caughtLogIssues,
    &#96;flags=[&#36;{[...flagKeys].join(', ') || 'none'}]&#96;
  );

  // #10 Burndown &amp; Velocity (anti-Watermelon status)
  const bv = impl.computeBurndownAndVelocity(issuesDataset);
  const day10 = bv.burndown[bv.burndown.length - 1];
  const bvOk = bv.totalSp === 30 &amp;&amp; bv.velocitySp === 18 &amp;&amp; day10.actual === 12;
  record(
    '10',
    'Burndown &amp; Velocity: chi dem SP dat DoD (MR da merge = 18/30 SP), chong Trang thai Dua Hau',
    bvOk,
    &#96;totalSp=&#36;{bv.totalSp}, velocitySp=&#36;{bv.velocitySp}, day10Remaining=&#36;{day10.actual}&#96;
  );

  // #11 Git log --numstat contribution audit
  const contribs = impl.auditGitContributions(repoDir);
  const devE = contribs.find((c) =&gt; c.author.includes('Dev E'));
  const devA = contribs.find((c) =&gt; c.author.includes('Dev A'));
  const contribOk =
    Boolean(devE &amp;&amp; devA) &amp;&amp;
    devE.rawAdded &gt;= 200 &amp;&amp;
    devE.codeAdded &lt;= 5 &amp;&amp;
    devE.flags.includes('NOISE_INFLATION') &amp;&amp;
    devE.flags.includes('SINGLE_DAY_ONLY') &amp;&amp;
    devA.codeAdded &gt;= 15 &amp;&amp;
    devA.flags.length === 0;
  record(
    '11',
    'Kiem toan dong gop git log --numstat: loc package-lock/vendor, bat Dev E nhoi dong dem chot',
    contribOk,
    &#96;DevA(raw=&#36;{devA?.rawAdded},code=&#36;{devA?.codeAdded}) | DevE(raw=&#36;{devE?.rawAdded},code=&#36;{devE?.codeAdded},flags=&#36;{devE?.flags.join(',') || 'none'})&#96;
  );

  // #12 45-min Review Readiness, Retro &amp; Escalation policy
  const planBad = impl.auditReviewReadiness({
    freezeHoursBeforeReview: 2,
    agendaMinutes: [{ section: 'Demo', minutes: 55 }],
    hasBackupVideo: false,
    hasSeededDemoAccounts: false,
    retroActions: [{ action: 'Code tot hon', owner: null, dueDate: null }],
    inactiveMemberPolicy: 'stay_silent_and_carry_until_week_9',
  });
  const planGood = impl.auditReviewReadiness({
    freezeHoursBeforeReview: 24,
    agendaMinutes: [
      { section: 'Intro &amp; Architecture', minutes: 5 },
      { section: 'Live Business-Flow Demo', minutes: 18 },
      { section: 'GitLab Logs, Tests &amp; LOC Evidence', minutes: 7 },
      { section: 'QA', minutes: 15 },
    ],
    hasBackupVideo: true,
    hasSeededDemoAccounts: true,
    retroActions: [
      { action: 'Run node --test and review-bot.mjs before every MR', owner: 'Dev A', dueDate: '2026-10-12' },
      { action: 'Sync 3-line stand-up daily by 21:00 on Discord', owner: 'Dev D', dueDate: '2026-10-12' },
    ],
    inactiveMemberPolicy: 'escalate_4_steps_with_git_evidence_early',
  });
  record(
    '12',
    'San sang Review 45 phut, Retro (Owner+Han) &amp; Thang xu ly dong doi 4 buoc',
    planBad.ready === false &amp;&amp; planGood.ready === true,
    &#96;badReady=&#36;{planBad.ready} (&#36;{planBad.issues.length} issues), goodReady=&#36;{planGood.ready}&#96;
  );

  console.log(&#96;=== KIEM TOAN CHUONG 6 — &#36;{label} ===&#96;);
  let passCount = 0;
  for (const c of checks) {
    if (c.passed) passCount += 1;
    console.log(&#96;[&#36;{c.passed ? 'PASS' : 'FAIL'}] #&#36;{c.num} &#36;{c.title} -&gt; &#36;{c.detail}&#96;);
  }
  console.log(&#96;TONG KET: &#36;{passCount}/&#36;{checks.length} PASS (&#36;{checks.length - passCount} FAIL)&#96;);
  return { passCount, total: checks.length, bv, contribs };
}</code></pre>

<p><strong>Starter file 5 — <code>02-kiem-toan-ban-loi.mjs</code></strong> (runner script for the buggy starter code — execute <code>node 02-kiem-toan-ban-loi.mjs</code> to watch all 12 checks fail RED):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/02-kiem-toan-ban-loi.mjs
// Chay bo kiem toan Chuong 6 tren ma khoi dau (ky vong 0/12 PASS)

import * as buggyImpl from './workflow-audit.loi.mjs';
import { runChapter6Audit } from './chapter6-auditor.mjs';

runChapter6Audit(buggyImpl, 'BAN KHOI DAU (LOI)');</code></pre>
<div class="out">=== KIEM TOAN CHUONG 6 — BAN KHOI DAU (LOI) ===
[FAIL] #01 Git Flow: Ten nhanh gan ma Issue (&lt;type&gt;/&lt;id&gt;-&lt;slug&gt;) -&gt; good=true, dev-e-final=true, fix-stuff=true
[FAIL] #02 Git Flow: Conventional Commits + gioi han 72 ky tu + (#id) (mien Merge/Revert) -&gt; good=true, mergeExempt=true, "update code"=true, &gt;72chars=true
[FAIL] #03 Cuu ho Git: git revert (khong force-push), cherry-pick hotfix, -D sau squash -&gt; undo="git reset --hard HEAD~1 &amp;&amp; git push --force origin main" | hotfix="git merge main" | postSquash="git branch -d feat/64-summary"
[FAIL] #04 Giai xung dot &amp; Annotated Tag: chan dau moc &lt;&lt;&lt;&lt;&lt;&lt;&lt; va bat tag SemVer co chu thich -&gt; badPassed=true (none), goodPassed=true
[FAIL] #05 Mo ta MR: Feature dung Closes #id, Bug dung Related to #id + Cach test + Checklist -&gt; bugCloses=true, bugRelated=true, featCloses=true
[FAIL] #06 Review Bot quet diff that: chan secret/console.log/debugger/allow_failure &amp; canh bao warn sua .gitlab-ci.yml -&gt; dirtyExit=0 ciSeverity=none ciOnlyExit=0 rules=[], cleanExit=0
[FAIL] #07 Code Review van minh: chan LGTM mu &amp; cong kich ca nhan, bat nhan + ly do cu the -&gt; LGTM=true, rude=true, good=true
[FAIL] #08 GitLab CI &amp; Branch Protection: workflow rules, cache, chan allow_failure va push thang main -&gt; badPassed=true (0 issues), goodPassed=true
[FAIL] #09 Nhat ky Task/Issue: bat Issue #69 thieu Assignee va #68 Done khong MR / dong gap 3 phut -&gt; flags=[none]
[FAIL] #10 Burndown &amp; Velocity: chi dem SP dat DoD (MR da merge = 18/30 SP), chong Trang thai Dua Hau -&gt; totalSp=30, velocitySp=28, day10Remaining=7
[FAIL] #11 Kiem toan dong gop git log --numstat: loc package-lock/vendor, bat Dev E nhoi dong dem chot -&gt; DevA(raw=38,code=38) | DevE(raw=244,code=244,flags=none)
[FAIL] #12 San sang Review 45 phut, Retro (Owner+Han) &amp; Thang xu ly dong doi 4 buoc -&gt; badReady=true (0 issues), goodReady=true
TONG KET: 0/12 PASS (12 FAIL)</div>

<div class="callout danger"><p><strong>Attacker &amp; Real-World Incident Perspective — How sloppy Git/MR workflows get abused:</strong></p>
<ul>
  <li><strong>Secrets Leaked on Unmerged Branches &amp; Unprotected Direct Pushes:</strong> Even though Dev E never merged <code>fix-stuff</code> into <code>main</code>, the moment a branch containing <code>JWT_SECRET</code> or a MongoDB Atlas URI is pushed to GitLab, automated scanners or anyone with read access can steal it — and deleting the file in a later commit does NOT remove it from Git history (rotate leaked credentials immediately, then purge history; see <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3 — Removing Secrets from History</a>). Meanwhile, leaving <code>main</code> unprotected allowed Dev E to push <code>0d8c51c final update</code> straight onto <code>main</code> without an MR — which is why <code>Allowed to push and merge: No one</code> must be enabled before Iteration 1 begins.</li>
  <li><strong>Silent CI Bypass via <code>.gitlab-ci.yml</code> Edits (and Why a Bot Alone Cannot Seal It):</strong> If a team enables <code>Pipelines must succeed</code> without carefully reviewing changes to <code>.gitlab-ci.yml</code>, a rushed teammate (or attacker) can slip <code>allow_failure: true</code> into the test job — or delete the test/bot job altogether — so the pipeline turns green while tests crash! Notice two crucial architectural truths: (1) <code>CI_CONFIG_MODIFIED</code> in our Review Bot MUST have <code>severity: 'warn'</code> (not <code>'error'</code>), because setting it to <code>'error'</code> together with <code>Pipelines must succeed</code> would make every legitimate MR that adds or updates <code>.gitlab-ci.yml</code> stay red and unmergeable forever; (2) a bot running inside CI <strong>cannot completely seal</strong> a CI-bypass loophole on its own, because an MR pipeline runs the modified <code>.gitlab-ci.yml</code> from that very branch (so a malicious edit can simply remove the bot step!). The bot is only an <strong>early warning signal</strong>; the <strong>real security gate</strong> is human Maintainer code review of every diff touching <code>.gitlab-ci.yml</code> (backed by <code>Allowed to merge: Maintainers</code> and GitLab <code>CODEOWNERS</code> where available).</li>
  <li><strong>Fake LOC Inflation &amp; Author Spoofing:</strong> Dumping <code>package-lock.json</code> or minified vendor libraries inflates raw added lines by hundreds overnight, while running <code>git config user.email</code> with a teammate's email lets someone impersonate another student's commits. Guard against this with noise-filtered audits, GitLab MR authorship checks, SSH commit signing (<a href="/courses/git/learn?lessonSlug=git-12-2-ky-commit">Git 12.2</a>), and individual Q&amp;A defense.</li>
</ul></div>

<h3>4. Three-tier hints — open the next tier only when stuck</h3>
<p>Try fixing all 12 checks in <code>workflow-audit.loi.mjs</code> yourself first. Read Tier 1 for direction, Tier 2 to pinpoint the subtle traps, and Tier 3 only when stuck on regexes or Git parsing:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 &middot; Direction</span><span class="lz-v">Group the 12 functions into three clean blocks: (1) Git hygiene (regex for branch/commit + safe command switch + conflict marker/SemVer tag check), (2) MR &amp; CI quality gate (<code>Closes</code> vs <code>Related to</code> + unified diff line parser tracking <code>+++ b/&lt;file&gt;</code> and <code>@@ ... +line @@</code> + review tone/tag check + CI/Branch protection booleans), and (3) Iteration ops (Issue timestamp &amp; MR audit + strict <code>status === 'Done' &amp;&amp; mrMerged === true</code> filter + noise-filtering regex on <code>git log --numstat</code> + 45-min agenda validator).</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 &middot; Pinpoint the Traps</span><span class="lz-v">Check #05 must reject <code>Closes #63</code> whenever <code>issueType === 'bug'</code> (bugs require <code>Related to #id</code> so QA retests first). Check #06 must inspect <code>+++ b/.gitlab-ci.yml</code> BEFORE scanning added lines and emit <code>CI_CONFIG_MODIFIED</code> with <code>severity: 'warn'</code> (NOT <code>'error'</code>, so clean CI updates return <code>exitCode: 0</code>), while blocking <code>allow_failure: true</code>, secrets, <code>console.log</code>, and <code>debugger</code> only on lines starting with single <code>+</code> (ignoring <code>+++</code> headers and removed <code>-</code> lines). Check #10 must filter <code>burndown</code> using the SAME <code>doneMerged</code> subset as <code>velocitySp</code>, otherwise Issue <code>#68</code> (Done with <code>mrMerged: false</code>) leaks into Day 10 remaining SP!</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 &middot; Near Solution</span><span class="lz-v">For Check #11, run <code>git log main --no-merges --format='@@@%aN|%aE|%ad' --date=short --numstat</code> (always single-quote the <code>--format</code> argument in your shell so <code>|</code> is not treated as a shell pipe; inside Node's <code>execFileSync('git', [...])</code> no shell is invoked); split each numstat line into <code>[added, deleted, ...pathParts]</code>, always add to <code>rawAdded</code>, and only add to <code>codeAdded</code> when <code>!/(package-lock&#92;.json|yarn&#92;.lock|pnpm-lock&#92;.yaml|^vendor&#92;/|^dist&#92;/|^build&#92;/|&#92;.min&#92;.(js|css)&#36;|&#92;.(png|jpg|jpeg|webp|svg|ico)&#36;)/i.test(filePath)</code>. Flag <code>NOISE_INFLATION</code> when <code>rawAdded &gt;= 50 &amp;&amp; codeAdded &lt; rawAdded * 0.2</code>.</span></div>
</div>

<h3>5. Grading rubric (10-point scale) — self-grade like your lecturer</h3>
<p>Before reading the reference solution or tagging Milestone 6, score your work honestly against this 10-point rubric. Note: this rubric is for self-checking Lab 6; official On-going Assessment and Final Presentation rubrics plus rated LOC conversion rules are set by your class lecturer.</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Max</th><th>Full Marks</th><th>Partial</th><th>Not Met (0)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Team Git Flow &amp; Safe Recovery (Checks 1–4 + Demo 01)</strong></td><td>2.5</td><td>Issue-linked branches, Conventional Commits (&le; 72 chars + <code>#id</code>), clean conflict resolution with passing tests, squash cleanup (<code>-D</code>), safe <code>git revert</code>, annotated SemVer tag, and hotfix <code>cherry-pick</code>.</td><td>Branches and commits follow rules, but misses conflict verification or uses lightweight tags.</td><td>Direct commits to <code>main</code>, leftover conflict markers, or prescribes <code>push --force</code>.</td></tr>
    <tr><td><strong>2. MR Template &amp; Automated Review Bot (Checks 5–6)</strong></td><td>2.0</td><td>Enforces <code>Closes #id</code> for features vs <code>Related to #id</code> for bugs + test plan + checklist; Review Bot blocks (<code>error</code>) secrets, <code>console.log</code>, <code>debugger</code>, and <code>allow_failure: true</code> while emitting <code>warn</code> signals for untracked <code>TODO</code> and <code>.gitlab-ci.yml</code> edits so Maintainers review them without deadlocking CI.</td><td>Checks basic MR title/body, catches only 2–3 diff patterns, or wrongly marks <code>CI_CONFIG_MODIFIED</code> as blocking <code>error</code>.</td><td>Empty MR descriptions or blind Review Bot returning <code>exitCode=0</code> on dirty diff.</td></tr>
    <tr><td><strong>3. Constructive Reviews, CI &amp; Branch Protection (Checks 7–8)</strong></td><td>1.5</td><td>Blocks blind <code>LGTM</code> and harsh tone; requires tagged comments + reason; validates <code>workflow: rules</code>, <code>lint+test</code>, cache, <code>allow_failure: false</code>, and 4-layer GitLab protection.</td><td>Has <code>.gitlab-ci.yml</code> but allows duplicate pipelines or leaves direct push to <code>main</code> open.</td><td>No CI gate, no branch protection, or rubber-stamp LGTM reviews.</td></tr>
    <tr><td><strong>4. Honest Burndown, Issue Log &amp; Git Audit (Checks 9–11)</strong></td><td>2.5</td><td>Catches unassigned/unlinked/3-min-closed issues; computes true DoD Velocity (<code>18/30 SP</code>); strips lockfile/vendor noise in <code>git log --numstat</code> and flags <code>NOISE_INFLATION</code> honestly.</td><td>Calculates Velocity correctly, but leaves <code>package-lock.json</code> in Git line audit.</td><td>Watermelon Status board or judges contribution purely by raw lines added.</td></tr>
    <tr><td><strong>5. 45-Min Review Plan, Retro &amp; Milestone 6 Package (Check 12 + Demo 04)</strong></td><td>1.5</td><td>T-24h freeze, 45-min agenda with Q&amp;A + backups, 1–3 Retro actions with Owner/Due date, 4-step escalation policy, 8/8 <code>node:test</code> pass, and complete Milestone 6 dossier tagged <code>m6-git-mr-iteration-v1.0</code>.</td><td>Has demo outline, but lacks Retro owners/dates or contingency backups.</td><td>No review rehearsal, no meeting minutes, or hides inactive teammate until Week 9.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>git push --force</code> on shared <code>main</code>, approving MRs with blind <code>"LGTM"</code>, or putting <code>Closes #id</code> on Bug MRs.</strong> These three habits cause the nastiest group crises in WDP301. First, force-pushing <code>main</code> rewrites commit hashes that every teammate already branched from — always undo shared mistakes with <code>git revert</code> (only use <code>--force-with-lease</code> on your OWN private feature branch). Second, typing <code>"LGTM"</code> without reading the diff lets hardcoded secrets, IDOR bugs, and broken tests slip into <code>main</code> right before the 45-minute review — and during Q&amp;A the lecturer will ask why the reviewer approved it! Third, writing <code>Closes #63</code> on a Bug MR auto-closes the bug the instant the MR merges before QA retests it on <code>main</code>; always use <code>Related to #63</code> + label <code>status::ready-for-retest</code> for bugs, and reserve <code>Closes #id</code> for feature/task issues.</p></div>

<h3>6. 🛠 Project Milestone 6: Apply Git Flow, MR/CI &amp; Iteration Governance to Your Own Topic</h3>
<p>Now apply all three pillars of Chapter 6 to the <strong>capstone topic you registered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a></strong> (building on your core feature and test suite from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Milestone 5</a>). Here is what Milestone 6 looks like across all 6 suggested topics plus Self-chosen Topic #7:</p>

<table>
  <thead>
    <tr><th>#</th><th>Your Registered Topic (Lesson 0.7)</th><th>Sample Issue-Linked Branches &amp; Conflict Drill (6.2)</th><th>MR Review &amp; CI Gate Focus (6.3)</th><th>Iteration 3 Review 45m &amp; Evidence (6.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>Clinic Appointment Booking</strong> <em>(teaching sample)</em></td><td><code>feat/61-slot-conflict</code> + <code>fix/62-cancel-idor</code>; rehearse conflict on <code>appointment.service.mjs</code>; tag <code>v0.3.0-iter3</code>.</td><td>Review Bot blocks leaked <code>MONGO_URI</code>/<code>JWT_SECRET</code>; <code>.gitlab-ci.yml</code> runs ESLint + <code>node --test</code> on every MR.</td><td>Demo Patient booking + Doctor schedule + 120m cancel; show Tasks/Issues Log &amp; Burndown (true merged SP).</td></tr>
    <tr><td><strong>2</strong></td><td><strong>Event Ticket Sales</strong></td><td><code>feat/61-seat-lock</code> + <code>fix/62-voucher-limit</code>; squash-merge UI branch + clean with <code>-D</code>; hotfix branch from tag.</td><td>Strict MR template requiring concurrency test evidence; Reviewer checks stock decrement atomicity &amp; Anti-IDOR.</td><td>45m demo of two buyers racing for last seat; present filtered Git audit + Retro actions for Final Iteration.</td></tr>
    <tr><td><strong>3</strong></td><td><strong>Homestay Room Booking</strong></td><td><code>feat/61-date-overlap</code> + <code>fix/62-weekend-rate</code>; resolve conflict on pricing helper; safe <code>git revert</code> drill.</td><td>CI runs GMT+7 date-boundary unit tests; Reviewer blocks <code>console.log</code> and unvalidated host role guards.</td><td>Show T-24h freeze + seeded Guest/Host demo accounts; cross-check every Done Issue to a merged GitLab MR.</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Internal Helpdesk / Ticket System</strong></td><td><code>feat/61-agent-claim-lock</code> + <code>fix/62-sla-timer</code>; annotated tag per iteration; cherry-pick hotfix to demo branch.</td><td>Bugs use <code>Related to #id</code> (QA retests SLA transitions); CI fails fast if <code>allow_failure: true</code> is added.</td><td>Demo Requester vs Agent vertical slices; show honest Velocity + meeting minutes in OneDrive <code>04_Minutes/</code>.</td></tr>
    <tr><td><strong>5</strong></td><td><strong>Mini E-Commerce Store</strong></td><td><code>feat/61-checkout-stock</code> + <code>fix/62-order-idor</code>; branch protection blocks direct push to <code>main</code>.</td><td>Review Bot catches hardcoded payment test keys &amp; <code>debugger</code>; Reviewer verifies cart total calculated server-side.</td><td>Demo Browse &rarr; Cart &rarr; Atomic Checkout &rarr; Order History; prove balanced vertical-slice commits for LOC review.</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Online Learning &amp; Quiz Platform</strong></td><td><code>feat/61-quiz-submit-lock</code> + <code>fix/62-timer-cutoff</code>; keep small (&lt; 250-line) MRs per vertical slice.</td><td>CI executes timed-submission tests; Reviewer checks instructor answers are never leaked in quiz GET payload.</td><td>Demo Learner quiz attempt + Instructor grading; audit Tasks/Issues Log so zero unassigned or last-minute issues remain.</td></tr>
    <tr><td><strong>7</strong></td><td><strong>Self-Chosen Topic</strong></td><td>Enforce <code>&lt;type&gt;/&lt;id&gt;-&lt;slug&gt;</code> + Conventional Commits across all active issues; push annotated tag <code>m6-git-mr-iteration-v1.0</code>.</td><td>Commit <code>.gitlab/merge_request_templates/Default.md</code>, <code>.gitlab-ci.yml</code> (<code>lint+test</code>), and enable 4-layer Branch Protection.</td><td>Export Tasks/Issues Log, Burndown + Velocity, filtered Git audit, and Review/Retro MoM into OneDrive.</td></tr>
  </tbody>
</table>

<p>Here are the <strong>5 concrete deliverables</strong> to package on GitLab and OneDrive for Project Milestone 6:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Team <code>GIT_WORKFLOW.md</code> &amp; Clean Branch/Tag History</div><div class="lz-nsub">Committed at repo root: documents branching model (GitHub Flow + annotated tags), Conventional Commits, conflict &amp; recovery rules (<code>revert</code>/<code>cherry-pick</code>), and visible annotated tag <code>m6-git-mr-iteration-v1.0</code> under GitLab <strong>Code &rarr; Tags</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">MR Template, Automated Review Bot &amp; <code>.gitlab-ci.yml</code></div><div class="lz-nsub"><code>.gitlab/merge_request_templates/Default.md</code> (separating <code>Closes #id</code> vs <code>Related to #id</code>), <code>.gitlab-ci.yml</code> with <code>workflow: rules</code> + <code>lint</code>/<code>test</code> + <code>npm ci</code> cache, and at least 2 real merged MRs containing tagged constructive review comments.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">4-Layer Branch Protection &amp; Merge Checks Enabled on <code>main</code></div><div class="lz-nsub">Screenshots in OneDrive covering BOTH GitLab settings pages: <strong>Settings &rarr; Repository &rarr; Protected branches</strong> (<code>Allowed to push and merge: No one</code>, <code>Allowed to merge: Maintainers</code>, <code>Allowed to force push: OFF</code>) and <strong>Settings &rarr; Merge requests &rarr; Merge checks</strong> (<code>Pipelines must succeed</code> and <code>All threads must be resolved</code> checked — enabled after your CI setup MR turns green).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Auditable Tasks/Issues Log, Honest Burndown &amp; Filtered Git Report</div><div class="lz-nsub">Saved in OneDrive <code>03_Logs/</code> (following your lecturer's <em>Guides &amp; Templates</em> if provided): zero unassigned active issues, every Done issue linked to a merged MR, true DoD Velocity, and noise-filtered Git contribution report supporting rated LOC preparation.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">45-Minute Iteration Review Script &amp; Retro Meeting Minutes</div><div class="lz-nsub">Saved in OneDrive <code>04_Minutes/</code>: 45-min agenda (with T-24h freeze + backup video + seeded demo accounts), Start/Stop/Continue Retro, and 1–3 concrete action items with Owner and deadline.</div></div></div>
</div>

<ul>
  <li><strong>Team Mode (3–5 students per FLM):</strong> Elect the Team Lead (Maintainer) to configure Branch Protection and merge reviewed MRs; rotate Reviewer pairs so nobody reviews their own MR (Dev A &harr; Dev B, Dev C &harr; Dev D); run a 3-line async Stand-up every evening on Zalo/Discord plus one 15-min mid-week sync; run the noise-filtered Git &amp; Issue audit script on Day 5 (mid-iteration) so struggling or silent teammates are helped or escalated early via the 4-step ladder rather than exploding on Week 9.</li>
  <li><strong>Solo Mode (studying alone):</strong> Play all roles cleanly across one repo using <strong>two GitLab accounts or explicit role hats</strong>: open every feature on an issue-linked branch, push to GitLab so CI runs, wait 2 hours (or next morning) to switch into the <strong>Reviewer hat</strong> and leave at least 2 real tagged self-review comments (<code>[suggestion]</code>/<code>[nit]</code>) on your own MR diff before resolving threads and merging; log daily 3-line stand-ups in <code>docs/standup-log.md</code>, record a 6-minute rehearsed demo screencast, and pair with <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project: Run a 5-Role Software Project like a Company</a>.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 6 sign-off criteria)</strong></p>
<ul>
  <li><code>01-dien-tap-git-nhom.sh</code> passes <strong>8/8 tests</strong> with conflict resolved, squash cleaned, revert safe, annotated tag <code>v0.3.0-iter3</code> created, and hotfix cherry-picked; <code>03-kiem-toan-ban-chuan.mjs</code> reports <strong>12/12 <code>[PASS]</code></strong> and <code>04-bo-test-node-test.mjs</code> passes <strong>8/8</strong> tests.</li>
  <li>Your own capstone GitLab repo has <code>GIT_WORKFLOW.md</code>, <code>.gitlab/merge_request_templates/Default.md</code>, working <code>.gitlab-ci.yml</code> (green pipeline on MR), protected <code>main</code>, and pushed annotated tag <code>m6-git-mr-iteration-v1.0</code>.</li>
  <li>Your OneDrive <code>03_Logs/</code> &amp; <code>04_Minutes/</code> hold an audited Tasks/Issues Log (0 Done issues without merged MRs), honest Burndown/Velocity, 45-minute Review script, and Retro minutes with 1–3 owned action items.</li>
</ul></div>

<h3>7. 🎯 What the lecturer asks — plus real company practice &amp; OJT interview</h3>
<p>During a 45-minute On-going Assessment or Final Presentation, examiners directly probe your Git commands, collaboration evidence, and teamwork reflection (<strong>CQ3.1</strong>, <strong>CQ3.3</strong>, <strong>CQ7.1</strong>, <strong>CQ18.2</strong>). Practice answering these 4 questions concisely:</p>

<ol>
  <li><strong>Question 1 (CQ3.3 — Git Workflow &amp; Recovery):</strong> <em>"Which Git commands does your team use every day, and what do you do if someone accidentally merges broken code into <code>main</code>?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "Every issue gets its own branch cut from up-to-date <code>main</code> (<code>git switch main &amp;&amp; git pull --ff-only &amp;&amp; git switch -c feat/61-peak-surcharge</code>). We commit small changes using Conventional Commits with the issue ID, run <code>node --test</code>, push, and open a GitLab Merge Request gated by CI and peer review. If a broken commit ever reaches shared <code>main</code>, we NEVER run <code>git reset --hard</code> or <code>git push --force</code>; for a regular or squash commit we run <code>git revert &lt;sha&gt;</code>, and for a <code>--no-ff</code> merge commit (which has two parents) we pass <code>-m 1</code> (<code>git revert -m 1 &lt;merge-sha&gt;</code> to keep the first parent <code>main</code>), then submit the reverse commit via a new MR so nobody's local history breaks."</li>
      <li><strong>Weak answer:</strong> "We just use <code>git add .</code>, <code>git commit -m 'update'</code>, and <code>git push -f origin main</code> whenever there is a conflict."</li>
      <li><strong>Why the weak answer fails:</strong> Force-pushing <code>main</code> destroys teammates' work and wipes verifiable collaboration history, hurting CLO4 immediately.</li>
    </ul>
  </li>
  <li><strong>Question 2 (CQ3.1 — Daily Progress &amp; Honest Tracking):</strong> <em>"What did your team finish last week, what is still in progress, what is blocked, and how do I trust your Burndown chart?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "Last week we completed 18 out of 30 Story Points across Issues <code>#61, #62, #63, #64, #66</code> — every single one is linked to a merged GitLab MR with green CI tests. Issue <code>#67</code> (5 SP) is currently <code>In Review</code> on MR <code>!67</code>, and we intentionally did NOT count it in Velocity to avoid Watermelon Status. Our main blocker was Dev E having zero commits/MRs by mid-iteration and then creating and self-closing Issue <code>#68</code> in 3 minutes on Night 9 (23:40–23:43) with no MR; we caught it immediately during our post-Night-9 Tasks/Issues Log audit, excluded those 5 SP from Velocity, and escalated transparently with objective GitLab evidence."</li>
      <li><strong>Weak answer:</strong> "Everyone finished about 90%, we just need to merge everything tonight before uploading."</li>
      <li><strong>Why the weak answer fails:</strong> Unmerged code is unverified work; "90% done on laptops" is the classic symptom of impending Big-Bang integration failure.</li>
    </ul>
  </li>
  <li><strong>Question 3 (CQ7.1 — Demo Readiness &amp; Individual LOC Evidence):</strong> <em>"Which screens are ready to demo today, who owns each slice, and how can I verify each student's individual contribution?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "We froze our verified demo baseline 24 hours ago at annotated tag <code>v0.3.0-iter3</code> (with hotfix <code>#66</code> cherry-picked onto <code>hotfix/66-iter3-demo</code>; after catching Dev E's unauthorized Night-9 direct push <code>final update</code> on unprotected <code>main</code>, we reverted it via MR and enabled Branch Protection) and seeded three demo accounts. We divided work by vertical slices: Dev A owns Court Pricing &amp; Booking end-to-end (<code>SCR-04</code>, MR <code>!61</code>), Dev B owns Cancellation &amp; Guard Logic (<code>SCR-05</code>, MRs <code>!62, !66</code>), Dev C owns Security/IDOR &amp; History (<code>!63, !67</code>), and Dev D owns Summary/QA automation (<code>!64</code>). You can verify each person's work via GitLab MRs, review threads, and our noise-filtered Git report (which strips <code>package-lock.json</code>), ready for your class's rated LOC evaluation."</li>
      <li><strong>Weak answer:</strong> "Dev A pushed all the code from one laptop so the Git history only shows Dev A, though we all sat together."</li>
      <li><strong>Why the weak answer fails:</strong> FLM requires every member to collaborate on GitLab in every phase; pushing from one account destroys individual authorship evidence for LOC and CLO4 grading.</li>
    </ul>
  </li>
  <li><strong>Question 4 (CQ18.2 — Team Retrospective &amp; Handling a Non-Contributing Member):</strong> <em>"Looking back at Iteration 3, what went wrong in your team's process and what concrete change did you make?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "Two gaps surfaced: first, one MR slipped past review with a casual LGTM; second, one member went silent until Night 9 and pushed lockfile bloat. In our Start/Stop/Continue Retrospective we locked two measurable actions with owners and deadlines: Dev A added <code>review-bot.mjs</code> to <code>.gitlab-ci.yml</code> by Oct 12, and we adopted our 4-step evidence escalation policy — 1-on-1 check-in, written mini-deadline, objective Git/Issue summary, and early email to the lecturer rather than silently carrying them until Week 9."</li>
      <li><strong>Weak answer:</strong> "Everything went great, we just need to try harder and communicate better next sprint."</li>
      <li><strong>Why the weak answer fails:</strong> Vague promises like "try harder" have no owner, no measurable check, and never prevent the exact same failure in the next iteration.</li>
    </ul>
  </li>
</ol>

<p><strong>Quick scenario check (2 mini questions — test yourself before reading the answers):</strong></p>
<ul>
  <li><strong>Scenario A:</strong> Dev B opens MR <code>!63</code> fixing a critical IDOR bug tracked in GitLab Issue <code>#63</code>. Which keyword should Dev B write in the MR description? (1) <code>Closes #63</code> · (2) <code>Related to #63</code> + label <code>status::ready-for-retest</code> · (3) Leave it blank so QA guesses. <strong>Answer: (2)</strong> — <code>Closes #63</code> auto-closes the bug on merge before QA retests on <code>main</code>; use <code>Related to #63</code> for bugs and <code>Closes #id</code> for features/tasks.</li>
  <li><strong>Scenario B:</strong> Your <code>git log --numstat</code> audit shows Dev D has <code>activeDays = 1</code> even though Dev D worked steadily on Monday, Tuesday, and Wednesday. What is the most likely benign explanation? (1) Git lost two days of commits · (2) Dev D's feature branch was merged using <strong>Squash and merge</strong> into a single commit on <code>main</code> · (3) Dev D definitely cheated. <strong>Answer: (2)</strong> — Squash-merge collapses all branch commits into one commit date; always cross-check GitLab MRs before drawing conclusions.</li>
</ul>

<div class="note-ct"><strong>How companies actually do this (OJT at FPT Software &amp; real production on cuongthai.com):</strong> In real outsourcing and product teams (including OJT projects at FPT Software), the exact habits from this lab are non-negotiable from Week 1: protected <code>main</code>, small ticket-linked PR/MRs, automated CI lint+test gates, daily <strong>Hourensou</strong> reporting (<em>Report – Contact – Consult</em>, see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">Agile Teamwork 9.7</a>), and honest risk escalation the moment a ticket slips — never hiding delays until demo day. On the real <strong>cuongthai.com</strong> system itself (Next.js frontend, Node.js + Express + TypeScript backend, PostgreSQL via Prisma, Cloudflare R2 storage, Docker on a VPS behind nginx), source code is managed strictly with Git, deployments are triggered intentionally via deployment scripts rather than blindly on every push, and tasks/sprints/issues/reviews are tracked through the custom Jira-style board <strong>CT Work</strong> (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Agile Teamwork 2.4</a>).</div>

<p><strong>What OJT interviewers ask (answer with the STAR method — Situation, Task, Action, Result):</strong></p>
<ul>
  <li><strong>Interview Q1:</strong> <em>"Tell me about a time a teammate wasn't pulling their weight or pushed risky code right before a deadline. How did you handle it?"</em> — <strong>STAR outline:</strong> <em>(S)</em> 48 hours before our WDP301 Iteration 3 review, a teammate pushed an unreviewed branch with hardcoded secrets and lockfile bloat. <em>(T)</em> As lead, I had to protect <code>main</code> and keep reporting fair without drama. <em>(A)</em> I enabled GitLab Branch Protection + a Node.js Review Bot in CI, ran a noise-filtered <code>git log</code> &amp; Issue audit, held a documented 1-on-1 with a 48-hour small-ticket target, and updated the lecturer transparently with objective GitLab evidence. <em>(R)</em> Our demo ran crash-free from tag <code>v0.3.0-iter3</code>, the panel praised our audit trail, and Iteration 4 ran smoothly with zero last-minute dumps.</li>
  <li><strong>Interview Q2:</strong> <em>"How do you handle a nasty Git merge conflict or a bad commit already pushed to a shared branch?"</em> — <strong>STAR outline:</strong> <em>(S)</em> Two of us modified <code>cancelBooking()</code> in parallel during Iteration 3 (Anti-IDOR vs 120-min cutoff). <em>(T)</em> Merge both rules without dropping either check or rewriting shared history. <em>(A)</em> I pulled <code>main</code> into the feature branch, resolved the conflict by placing the <code>403</code> ownership guard before the <code>422</code> time check, added unit tests for both boundaries, and when a wrong config commit hit <code>main</code> later that week, I undid it safely with <code>git revert</code> instead of <code>reset --hard</code>. <em>(R)</em> All 8 automated tests stayed green and zero teammates had broken local branches.</li>
</ul>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>Summary mapping of all <strong>12 defects &rarr; 12 engineering repairs</strong> in <code>workflow-audit.chuan.mjs</code>:</p>
<table>
  <thead>
    <tr><th>Check</th><th>Starter Defect (<code>.loi.mjs</code>)</th><th>Reference Fix (<code>.chuan.mjs</code>)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>#01–#02</strong></td><td>Accepted <code>fix-stuff</code> and <code>"update code"</code></td><td>Strict regex <code>&lt;type&gt;/&lt;id&gt;-&lt;kebab&gt;</code> &amp; Conventional Commit &le; 72 chars + <code>(#id)</code> (exempting Git-generated <code>Merge branch ...</code> / <code>Revert "..."</code>)</td></tr>
    <tr><td><strong>#03–#04</strong></td><td>Prescribed <code>reset --hard &amp;&amp; push --force</code>; ignored conflict markers &amp; lightweight tags</td><td>Prescribes <code>git revert &lt;sha&gt;</code> / <code>git revert -m 1 &lt;merge-sha&gt;</code>, <code>cherry-pick</code>, <code>-D</code> post-squash; blocks <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> &amp; requires SemVer annotated tag</td></tr>
    <tr><td><strong>#05–#06</strong></td><td>Allowed Bug <code>Closes #id</code>; blind Review Bot</td><td>Enforces <code>Related to #id</code> on bugs + test plan + checklist; scans unified diff blocking (<code>error</code>) secrets, <code>console.log</code>, <code>debugger</code>, <code>allow_failure: true</code> and emitting <code>warn</code> for untracked <code>TODO</code> &amp; <code>.gitlab-ci.yml</code> edits</td></tr>
    <tr><td><strong>#07–#08</strong></td><td>Allowed <code>LGTM</code>/rude reviews &amp; weak CI/protection</td><td>Requires severity tag + reason; checks <code>workflow: rules</code>, <code>lint+test</code>, cache, <code>allow_failure: false</code>, and 4 GitLab guardrails across Protected branches + Merge checks</td></tr>
    <tr><td><strong>#09–#10</strong></td><td>Blind Issue log &amp; Watermelon Velocity (<code>28/30 SP</code>)</td><td>Flags unassigned/unlinked/3-min-closed issues; counts only <code>Done &amp;&amp; mrMerged</code> (<code>18/30 SP</code>)</td></tr>
    <tr><td><strong>#11–#12</strong></td><td>Counted lockfile/vendor (Dev E = 244); no 45m/Retro gate</td><td>Filters noise files (Dev E = 1 real code line + flags); verifies T-24h freeze, 45m agenda+Q&amp;A, Retro owners, 4-step escalation</td></tr>
  </tbody>
</table>

<p><strong>Complete reference implementation — <code>workflow-audit.chuan.mjs</code></strong> (all 12 functions printed in full, including <code>auditReviewComment</code>, <code>auditCiAndProtection</code>, <code>auditIssuesLog</code>, <code>computeBurndownAndVelocity</code>, and <code>auditReviewReadiness</code>):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/workflow-audit.chuan.mjs
// Ban chuan sua tron 12/12 loi quy trinh Chuong 6 cho Nhom G07 (CourtBook)

import { execFileSync } from 'node:child_process';

const ALLOWED_BRANCH_TYPES = ['feat', 'fix', 'test', 'refactor', 'docs', 'chore', 'hotfix'];
const ALLOWED_COMMIT_TYPES = ['feat', 'fix', 'test', 'refactor', 'docs', 'style', 'chore'];

// FIX 1: Chuan ten nhanh &lt;type&gt;/&lt;issue-id&gt;-&lt;kebab-slug&gt; (khong chu hoa, khong khoang trang)
export function validateBranchName(branchName) {
  if (typeof branchName !== 'string') {
    return { valid: false, reason: 'BRANCH_NOT_STRING' };
  }
  const re = new RegExp(&#96;^(&#36;{ALLOWED_BRANCH_TYPES.join('|')})/([1-9]&#92;&#92;d*)-[a-z0-9]+(?:-[a-z0-9]+)*$&#96;);
  if (!re.test(branchName)) {
    return {
      valid: false,
      reason: 'INVALID_BRANCH_FORMAT (expected &lt;type&gt;/&lt;issue-id&gt;-&lt;kebab-case&gt;)',
    };
  }
  return { valid: true, reason: 'OK' };
}

// FIX 2: Chuan Conventional Commits + quy uoc nhom G07 (header &lt;= 72 ky tu, co tham chieu #issue; mien cho Merge/Revert mac dinh cua Git)
export function validateCommitMessage(message) {
  if (typeof message !== 'string' || !message.trim()) {
    return { valid: false, reason: 'EMPTY_MESSAGE' };
  }
  const header = message.split('&#92;n')[0].trim();
  if (/^(Merge branch |Revert ")/.test(header)) {
    return { valid: true, reason: 'OK_EXEMPT_GIT_GENERATED' };
  }
  if (header.length &gt; 72) {
    return { valid: false, reason: 'HEADER_TOO_LONG (&gt;72 chars)' };
  }
  const re = new RegExp(&#96;^(&#36;{ALLOWED_COMMIT_TYPES.join('|')})(&#92;&#92;([a-z0-9-]+&#92;&#92;))?!?:&#92;&#92;s+.+&#92;&#92;(#&#92;&#92;d+&#92;&#92;)$&#96;);
  if (!re.test(header)) {
    return {
      valid: false,
      reason: 'INVALID_CONVENTIONAL_COMMIT (expected type(scope): summary (#id))',
    };
  }
  return { valid: true, reason: 'OK' };
}

// FIX 3: Chon dung lenh cuu ho an toan (KHONG bao gio force-push len main chung)
export function selectRecoveryAction(scenario) {
  if (scenario === 'undo_pushed_commit_on_main') {
    return 'git revert &lt;commit-sha&gt; (or git revert -m 1 &lt;merge-sha&gt; for merge commits)';
  }
  if (scenario === 'backport_hotfix_to_tag_branch') return 'git cherry-pick &lt;fix-sha&gt;';
  if (scenario === 'delete_local_branch_after_squash') return 'git branch -D &lt;branch-after-confirming-mr-merged&gt;';
  if (scenario === 'save_wip_before_urgent_fix') return 'git stash push -m "wip: context"';
  return 'git status';
}

// FIX 4: Chan dau moc xung dot con sot + bat buoc Annotated Tag theo SemVer-iteration
export function auditConflictAndTag(fileContent, tagInfo) {
  const issues = [];
  if (typeof fileContent !== 'string' || !fileContent.trim()) {
    issues.push('EMPTY_FILE');
  } else if (/^(&lt;{7}|={7}|&gt;{7})/m.test(fileContent)) {
    issues.push('UNRESOLVED_CONFLICT_MARKER');
  }

  if (!tagInfo || typeof tagInfo.name !== 'string' || !/^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+(-[a-z0-9]+)?$/.test(tagInfo.name)) {
    issues.push('INVALID_SEMVER_TAG');
  }
  if (!tagInfo || tagInfo.type !== 'annotated' || !tagInfo.message || !tagInfo.message.trim()) {
    issues.push('REQUIRE_ANNOTATED_TAG_WITH_MESSAGE');
  }
  return { passed: issues.length === 0, issues };
}

// FIX 5: Kiem tra mo ta MR theo mau (Closes #id cho feature/task, Related to #id cho bug)
export function validateMrDescription(mr) {
  const errors = [];
  if (!mr || !mr.title || mr.title.trim().length &lt; 10) {
    errors.push('MISSING_OR_SHORT_TITLE');
  }
  const body = String(mr?.description || '');
  const isBug = mr?.issueType === 'bug';
  if (isBug) {
    if (/&#92;b(Closes|Fixes|Resolves)&#92;s+#&#92;d+/i.test(body)) {
      errors.push('BUG_MUST_NOT_AUTO_CLOSE_USE_RELATED_TO');
    }
    if (!/&#92;bRelated to&#92;s+#&#92;d+/i.test(body)) {
      errors.push('BUG_MISSING_RELATED_TO_ISSUE');
    }
  } else {
    if (!/&#92;bCloses&#92;s+#&#92;d+/i.test(body)) {
      errors.push('FEATURE_MISSING_CLOSES_ISSUE');
    }
  }
  if (!/##&#92;s*(How to test|Cach kiem thu|Cách kiểm thử)/i.test(body)) {
    errors.push('MISSING_HOW_TO_TEST_SECTION');
  }
  if (!/- &#92;[x&#92;]/i.test(body)) {
    errors.push('MISSING_COMPLETED_SELF_CHECKLIST');
  }
  return { valid: errors.length === 0, errors };
}

// FIX 6: Review Bot quet unified diff that (chan secret, console.log, TODO vo chu, debugger, sua .gitlab-ci.yml)
export function scanGitDiff(diffText) {
  const findings = [];
  let currentFile = 'unknown';
  let addedLineNo = 0;

  for (const line of String(diffText || '').split('&#92;n')) {
    if (line.startsWith('+++ b/')) {
      currentFile = line.slice(6).trim();
      if (currentFile === '.gitlab-ci.yml') {
        findings.push({
          file: currentFile,
          line: 1,
          rule: 'CI_CONFIG_MODIFIED',
          severity: 'warn',
          message: 'MR modifies .gitlab-ci.yml — warning signal for mandatory Maintainer security review',
        });
      }
      continue;
    }
    const hunk = line.match(/^@@ -&#92;d+(?:,&#92;d+)? &#92;+(&#92;d+)(?:,&#92;d+)? @@/);
    if (hunk) {
      addedLineNo = Number(hunk[1]) - 1;
      continue;
    }
    if (line.startsWith('+') &amp;&amp; !line.startsWith('+++')) {
      addedLineNo += 1;
      const content = line.slice(1);
      if (/(JWT_SECRET|API_KEY|DB_PASSWORD|MONGO_URI)&#92;s*[:=]&#92;s*['"&#96;][^'"&#96;]{8,}['"&#96;]/i.test(content)) {
        findings.push({ file: currentFile, line: addedLineNo, rule: 'NO_HARDCODED_SECRET', severity: 'error' });
      }
      if (/&#92;bconsole&#92;.log&#92;s*&#92;(/.test(content)) {
        findings.push({ file: currentFile, line: addedLineNo, rule: 'NO_CONSOLE_LOG', severity: 'error' });
      }
      if (/&#92;/&#92;/&#92;s*TODO&#92;b(?!.*#&#92;d+)/i.test(content)) {
        findings.push({ file: currentFile, line: addedLineNo, rule: 'NO_UNTRACKED_TODO', severity: 'warn' });
      }
      if (/&#92;bdebugger&#92;b/.test(content)) {
        findings.push({ file: currentFile, line: addedLineNo, rule: 'NO_DEBUGGER', severity: 'error' });
      }
      if (/allow_failure&#92;s*:&#92;s*true/i.test(content)) {
        findings.push({ file: currentFile, line: addedLineNo, rule: 'NO_CI_ALLOW_FAILURE', severity: 'error' });
      }
    } else if (!line.startsWith('-')) {
      addedLineNo += 1;
    }
  }

  const hasError = findings.some((f) =&gt; f.severity === 'error');
  return { findings, exitCode: hasError ? 1 : 0 };
}

// FIX 7: Kiem toan nhan xet review — chan LGTM mu va cong kich ca nhan, bat buoc nhan chuan + ly do
const HARSH_PATTERNS = /&#92;b(te qua|ngu|rac|garbage|stupid|terrible code)&#92;b/i;
const VALID_TAGS = /^&#92;[(blocker|suggestion|nit|question)&#92;]&#92;s+/i;

export function auditReviewComment(comment) {
  const issues = [];
  const text = String(comment || '').trim();
  if (/^lgtm&#92;.?!?$/i.test(text) || text.length &lt; 20) {
    issues.push('BLIND_APPROVAL_OR_TOO_SHORT');
  }
  if (HARSH_PATTERNS.test(text)) {
    issues.push('PERSONAL_OR_DISRESPECTFUL_TONE');
  }
  if (!VALID_TAGS.test(text)) {
    issues.push('MISSING_SEVERITY_TAG ([blocker]|[suggestion]|[nit]|[question])');
  }
  if (!/(because|vi |vì |should|nen |nên |suggest|goi y|gợi ý|avoid|tranh|tránh)/i.test(text)) {
    issues.push('MISSING_REASON_OR_SUGGESTION');
  }
  return { constructive: issues.length === 0, issues };
}

// FIX 8: Kiem toan .gitlab-ci.yml &amp; 4 tang Branch Protection
export function auditCiAndProtection(ciConfig, protectionConfig) {
  const issues = [];
  if (!ciConfig?.hasWorkflowRules) issues.push('MISSING_WORKFLOW_RULES_DUPLICATE_PIPELINE_RISK');
  if (!ciConfig?.stages?.includes('lint') || !ciConfig?.stages?.includes('test')) {
    issues.push('MISSING_LINT_OR_TEST_STAGE');
  }
  if (ciConfig?.testAllowFailure === true) issues.push('TEST_JOB_ALLOWS_FAILURE');
  if (!ciConfig?.usesNpmCiCache) issues.push('MISSING_NPM_CACHE_WITH_NPM_CI');

  if (protectionConfig?.allowedToPush !== 'No one') issues.push('DIRECT_PUSH_TO_MAIN_ALLOWED');
  if (protectionConfig?.allowForcePush !== false) issues.push('FORCE_PUSH_NOT_BLOCKED');
  if (!protectionConfig?.pipelinesMustSucceed) issues.push('PIPELINES_MUST_SUCCEED_DISABLED');
  if (!protectionConfig?.allThreadsMustBeResolved) issues.push('ALL_THREADS_RESOLVED_DISABLED');

  return { passed: issues.length === 0, issues };
}

// FIX 9: Kiem toan Nhat ky Task/Issue (thieu assignee, Done khong co MR, mo-dong o at trong &lt;= 10 phut)
export function auditIssuesLog(issues) {
  const flags = [];
  for (const item of issues) {
    if (!item.assignee) {
      flags.push({ id: item.id, code: 'UNASSIGNED_ISSUE' });
    }
    if (!item.traceRef || !item.traceRef.trim()) {
      flags.push({ id: item.id, code: 'MISSING_TRACE_REF' });
    }
    if (item.status === 'Done' &amp;&amp; (!item.linkedMr || !item.mrMerged)) {
      flags.push({ id: item.id, code: 'DONE_WITHOUT_MERGED_MR' });
    }
    if (item.createdAt &amp;&amp; item.closedAt) {
      const durationMin = (Date.parse(item.closedAt) - Date.parse(item.createdAt)) / 60000;
      if (durationMin &gt;= 0 &amp;&amp; durationMin &lt;= 10) {
        flags.push({ id: item.id, code: 'SUSPICIOUS_LAST_MINUTE_CLOSE' });
      }
    }
  }
  return { flags };
}

// FIX 10: Tinh Burndown &amp; Velocity chuan — chi tinh Issue dat Definition of Done (Done + mrMerged === true)
export function computeBurndownAndVelocity(dataset) {
  const totalSp = dataset.issues.reduce((sum, item) =&gt; sum + item.storyPoints, 0);
  const doneMerged = dataset.issues.filter((item) =&gt; item.status === 'Done' &amp;&amp; item.mrMerged === true);
  const velocitySp = doneMerged.reduce((sum, item) =&gt; sum + item.storyPoints, 0);

  const burndown = [];
  for (let day = 1; day &lt;= dataset.totalDays; day++) {
    const burnedByDay = doneMerged
      .filter((item) =&gt; Number.isInteger(item.completedDay) &amp;&amp; item.completedDay &lt;= day)
      .reduce((sum, item) =&gt; sum + item.storyPoints, 0);
    burndown.push({
      day,
      ideal: Number((totalSp - (totalSp / dataset.totalDays) * day).toFixed(1)),
      actual: totalSp - burnedByDay,
    });
  }
  return { totalSp, velocitySp, burndown };
}

// FIX 11: Kiem toan dong gop tu git log --numstat (loc file nhieu lockfile/vendor/dist/anh + gan co bat thuong)
const NOISE_FILE_RE = /(package-lock&#92;.json|yarn&#92;.lock|pnpm-lock&#92;.yaml|^vendor&#92;/|^dist&#92;/|^build&#92;/|&#92;.min&#92;.(js|css)$|&#92;.(png|jpg|jpeg|webp|svg|ico)$)/i;

export function auditGitContributions(repoDir) {
  const raw = execFileSync(
    'git',
    ['log', 'main', '--no-merges', '--format=@@@%aN|%aE|%ad', '--date=short', '--numstat'],
    { cwd: repoDir, encoding: 'utf8' }
  );

  const byAuthor = new Map();
  let current = null;
  for (const line of raw.split('&#92;n')) {
    if (line.startsWith('@@@')) {
      const [name, email, date] = line.slice(3).split('|');
      const key = &#96;&#36;{name} &lt;&#36;{email}&gt;&#96;;
      if (!byAuthor.has(key)) {
        byAuthor.set(key, { author: key, commits: 0, days: new Set(), rawAdded: 0, codeAdded: 0 });
      }
      current = byAuthor.get(key);
      current.commits += 1;
      current.days.add(date);
    } else if (current &amp;&amp; /^&#92;d+&#92;s+&#92;d+&#92;s+/.test(line)) {
      const parts = line.trim().split(/&#92;s+/);
      const added = Number(parts[0]) || 0;
      const filePath = parts.slice(2).join(' ');
      current.rawAdded += added;
      if (!NOISE_FILE_RE.test(filePath)) {
        current.codeAdded += added;
      }
    }
  }

  return [...byAuthor.values()]
    .map((x) =&gt; {
      const flags = [];
      if (x.days.size &lt;= 1) flags.push('SINGLE_DAY_ONLY');
      if (x.rawAdded &gt;= 50 &amp;&amp; x.codeAdded &lt; x.rawAdded * 0.2) flags.push('NOISE_INFLATION');
      if (x.codeAdded &lt;= 5) flags.push('VERY_LOW_CODE');
      return {
        author: x.author,
        commits: x.commits,
        activeDays: x.days.size,
        rawAdded: x.rawAdded,
        codeAdded: x.codeAdded,
        flags,
      };
    })
    .sort((a, b) =&gt; a.author.localeCompare(b.author));
}

// FIX 12: Kiem toan san sang Review 45 phut, Retro co Owner+Deadline, va thang xu ly dong doi 4 buoc
export function auditReviewReadiness(plan) {
  const issues = [];
  if (!plan?.freezeHoursBeforeReview || plan.freezeHoursBeforeReview &lt; 24) {
    issues.push('MISSING_24H_MAIN_FREEZE');
  }
  const totalMinutes = (plan?.agendaMinutes || []).reduce((s, x) =&gt; s + x.minutes, 0);
  const hasQa = (plan?.agendaMinutes || []).some((x) =&gt; x.section === 'QA' &amp;&amp; x.minutes &gt;= 10);
  if (totalMinutes !== 45) issues.push('AGENDA_MUST_EQUAL_45_MINUTES');
  if (!hasQa) issues.push('MISSING_QA_TIMEBOX');

  if (!plan?.hasBackupVideo || !plan?.hasSeededDemoAccounts) {
    issues.push('MISSING_DEMO_CONTINGENCY_BACKUP');
  }
  const actions = plan?.retroActions || [];
  if (actions.length &lt; 1 || actions.length &gt; 3) {
    issues.push('RETRO_ACTIONS_MUST_BE_1_TO_3');
  }
  if (actions.some((a) =&gt; !a.owner || !a.dueDate)) {
    issues.push('RETRO_ACTION_MISSING_OWNER_OR_DUE_DATE');
  }
  if (plan?.inactiveMemberPolicy !== 'escalate_4_steps_with_git_evidence_early') {
    issues.push('UNSAFE_INACTIVE_MEMBER_POLICY');
  }
  return { ready: issues.length === 0, issues };
}</code></pre>

<p><strong>Audit runner — <code>03-kiem-toan-ban-chuan.mjs</code></strong> (save alongside <code>workflow-audit.chuan.mjs</code> and run <code>node 03-kiem-toan-ban-chuan.mjs</code> to see <strong>12/12 PASS</strong>, the honest Day-by-Day Burndown table, and the noise-filtered Git contribution report):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/03-kiem-toan-ban-chuan.mjs
// Chay bo kiem toan Chuong 6 tren ban chuan (ky vong 12/12 PASS + bao cao Burndown &amp; Git)

import * as fixedImpl from './workflow-audit.chuan.mjs';
import { runChapter6Audit } from './chapter6-auditor.mjs';

const { bv, contribs } = runChapter6Audit(fixedImpl, 'BAN CHUAN (DA SUA)');

console.log('');
console.log('--- BANG BURNDOWN ITERATION 3 (CHI TINH ISSUE DONE + MR DA MERGE) ---');
console.log(&#96;Tong ke hoach: &#36;{bv.totalSp} SP | Velocity that: &#36;{bv.velocitySp} SP&#96;);
for (const row of bv.burndown) {
  const delta = Number((row.actual - row.ideal).toFixed(1));
  const sign = delta &gt; 0 ? &#96;+&#36;{delta}&#96; : &#96;&#36;{delta}&#96;;
  console.log(&#96;Day &#36;{String(row.day).padStart(2, '0')} | Ideal: &#36;{String(row.ideal).padStart(4, ' ')} SP | Actual: &#36;{String(row.actual).padStart(2, ' ')} SP | Delta: &#36;{sign} SP&#96;);
}

console.log('');
console.log('--- KIEM TOAN DONG GOP GIT (LOC LOCKFILE/VENDOR — CHI LA TIN HIEU THAM GIA, KHONG PHAI LOC QUY DOI FPTU) ---');
for (const c of contribs) {
  const flagStr = c.flags.length ? c.flags.join(', ') : 'OK';
  console.log(&#96;&#36;{c.author.padEnd(28, ' ')} | Commits: &#36;{c.commits} | Days: &#36;{c.activeDays} | Raw+: &#36;{String(c.rawAdded).padStart(3, ' ')} | Code+: &#36;{String(c.codeAdded).padStart(3, ' ')} | Flags: &#36;{flagStr}&#96;);
}</code></pre>
<div class="out">=== KIEM TOAN CHUONG 6 — BAN CHUAN (DA SUA) ===
[PASS] #01 Git Flow: Ten nhanh gan ma Issue (&lt;type&gt;/&lt;id&gt;-&lt;slug&gt;) -&gt; good=true, dev-e-final=false, fix-stuff=false
[PASS] #02 Git Flow: Conventional Commits + gioi han 72 ky tu + (#id) (mien Merge/Revert) -&gt; good=true, mergeExempt=true, "update code"=false, &gt;72chars=false
[PASS] #03 Cuu ho Git: git revert (khong force-push), cherry-pick hotfix, -D sau squash -&gt; undo="git revert &lt;commit-sha&gt; (or git revert -m 1 &lt;merge-sha&gt; for merge commits)" | hotfix="git cherry-pick &lt;fix-sha&gt;" | postSquash="git branch -D &lt;branch-after-confirming-mr-merged&gt;"
[PASS] #04 Giai xung dot &amp; Annotated Tag: chan dau moc &lt;&lt;&lt;&lt;&lt;&lt;&lt; va bat tag SemVer co chu thich -&gt; badPassed=false (UNRESOLVED_CONFLICT_MARKER,INVALID_SEMVER_TAG,REQUIRE_ANNOTATED_TAG_WITH_MESSAGE), goodPassed=true
[PASS] #05 Mo ta MR: Feature dung Closes #id, Bug dung Related to #id + Cach test + Checklist -&gt; bugCloses=false, bugRelated=true, featCloses=true
[PASS] #06 Review Bot quet diff that: chan secret/console.log/debugger/allow_failure &amp; canh bao warn sua .gitlab-ci.yml -&gt; dirtyExit=1 ciSeverity=warn ciOnlyExit=0 rules=[CI_CONFIG_MODIFIED,NO_CI_ALLOW_FAILURE,NO_HARDCODED_SECRET,NO_CONSOLE_LOG,NO_UNTRACKED_TODO,NO_DEBUGGER], cleanExit=0
[PASS] #07 Code Review van minh: chan LGTM mu &amp; cong kich ca nhan, bat nhan + ly do cu the -&gt; LGTM=false, rude=false, good=true
[PASS] #08 GitLab CI &amp; Branch Protection: workflow rules, cache, chan allow_failure va push thang main -&gt; badPassed=false (8 issues), goodPassed=true
[PASS] #09 Nhat ky Task/Issue: bat Issue #69 thieu Assignee va #68 Done khong MR / dong gap 3 phut -&gt; flags=[68:DONE_WITHOUT_MERGED_MR, 68:SUSPICIOUS_LAST_MINUTE_CLOSE, 69:UNASSIGNED_ISSUE]
[PASS] #10 Burndown &amp; Velocity: chi dem SP dat DoD (MR da merge = 18/30 SP), chong Trang thai Dua Hau -&gt; totalSp=30, velocitySp=18, day10Remaining=12
[PASS] #11 Kiem toan dong gop git log --numstat: loc package-lock/vendor, bat Dev E nhoi dong dem chot -&gt; DevA(raw=38,code=38) | DevE(raw=244,code=1,flags=SINGLE_DAY_ONLY,NOISE_INFLATION,VERY_LOW_CODE)
[PASS] #12 San sang Review 45 phut, Retro (Owner+Han) &amp; Thang xu ly dong doi 4 buoc -&gt; badReady=false (6 issues), goodReady=true
TONG KET: 12/12 PASS (0 FAIL)

--- BANG BURNDOWN ITERATION 3 (CHI TINH ISSUE DONE + MR DA MERGE) ---
Tong ke hoach: 30 SP | Velocity that: 18 SP
Day 01 | Ideal:   27 SP | Actual: 30 SP | Delta: +3 SP
Day 02 | Ideal:   24 SP | Actual: 25 SP | Delta: +1 SP
Day 03 | Ideal:   21 SP | Actual: 25 SP | Delta: +4 SP
Day 04 | Ideal:   18 SP | Actual: 17 SP | Delta: -1 SP
Day 05 | Ideal:   15 SP | Actual: 17 SP | Delta: +2 SP
Day 06 | Ideal:   12 SP | Actual: 14 SP | Delta: +2 SP
Day 07 | Ideal:    9 SP | Actual: 14 SP | Delta: +5 SP
Day 08 | Ideal:    6 SP | Actual: 14 SP | Delta: +8 SP
Day 09 | Ideal:    3 SP | Actual: 12 SP | Delta: +9 SP
Day 10 | Ideal:    0 SP | Actual: 12 SP | Delta: +12 SP

--- KIEM TOAN DONG GOP GIT (LOC LOCKFILE/VENDOR — CHI LA TIN HIEU THAM GIA, KHONG PHAI LOC QUY DOI FPTU) ---
Dev A &lt;dev.a@example.com&gt;    | Commits: 3 | Days: 3 | Raw+:  38 | Code+:  38 | Flags: OK
Dev B &lt;dev.b@example.com&gt;    | Commits: 2 | Days: 2 | Raw+:   9 | Code+:   9 | Flags: OK
Dev C &lt;dev.c@example.com&gt;    | Commits: 2 | Days: 2 | Raw+:  13 | Code+:  13 | Flags: OK
Dev D &lt;dev.d@example.com&gt;    | Commits: 1 | Days: 1 | Raw+:  10 | Code+:  10 | Flags: SINGLE_DAY_ONLY
Dev E &lt;dev.e@example.com&gt;    | Commits: 1 | Days: 1 | Raw+: 244 | Code+:   1 | Flags: SINGLE_DAY_ONLY, NOISE_INFLATION, VERY_LOW_CODE</div>

<p><strong>Automated test suite — <code>04-bo-test-node-test.mjs</code></strong> (8 <code>node:test</code> specs verifying every Chapter 6 guardrail — run <code>node 04-bo-test-node-test.mjs</code>):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/04-bo-test-node-test.mjs
// Bo 8 unit test tu dong (node:test) kiem chung toan bo cong quy trinh Chuong 6

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as wf from './workflow-audit.chuan.mjs';

const BASE_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_DIR = path.join(BASE_DIR, 'repo-demo');
const DIRTY_DIFF = fs.readFileSync(path.join(BASE_DIR, 'mr-dirty.diff'), 'utf8');
const CLEAN_DIFF = fs.readFileSync(path.join(BASE_DIR, 'mr-clean.diff'), 'utf8');
const ISSUES_DATA = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'iteration3-issues.json'), 'utf8'));

test('1. Branch &amp; commit validators enforce issue ID and Conventional Commits', () =&gt; {
  assert.equal(wf.validateBranchName('feat/61-peak-surcharge').valid, true);
  assert.equal(wf.validateBranchName('fix-stuff').valid, false);
  assert.equal(wf.validateCommitMessage('fix(booking): guard null actor (#66)').valid, true);
  assert.equal(wf.validateCommitMessage("Merge branch 'main' into feat/62-cancel-cutoff").valid, true);
  assert.equal(wf.validateCommitMessage('update code').valid, false);
});

test('2. Safe recovery never prescribes force-push on shared main', () =&gt; {
  const undoCmd = wf.selectRecoveryAction('undo_pushed_commit_on_main');
  assert.match(undoCmd, /git revert/);
  assert.match(undoCmd, /-m 1/);
  assert.doesNotMatch(undoCmd, /--force|reset --hard/);
  assert.match(wf.selectRecoveryAction('backport_hotfix_to_tag_branch'), /git cherry-pick/);
});

test('3. Conflict &amp; tag auditor rejects leftover conflict markers and lightweight tags', () =&gt; {
  const bad = wf.auditConflictAndTag('&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD&#92;na&#92;n=======&#92;nb&#92;n&gt;&gt;&gt;&gt;&gt;&gt;&gt; main', {
    name: 'v0.3.0-iter3',
    type: 'lightweight',
    message: '',
  });
  assert.equal(bad.passed, false);
  assert.ok(bad.issues.includes('UNRESOLVED_CONFLICT_MARKER'));
  assert.ok(bad.issues.includes('REQUIRE_ANNOTATED_TAG_WITH_MESSAGE'));
});

test('4. MR description requires Related to #id for bugs and Closes #id for features', () =&gt; {
  const bugAutoClose = wf.validateMrDescription({
    title: 'Fix IDOR cancellation guard',
    issueType: 'bug',
    description: 'Closes #63&#92;n## How to test&#92;n- node --test&#92;n- [x] Checked',
  });
  assert.equal(bugAutoClose.valid, false);
  assert.ok(bugAutoClose.errors.includes('BUG_MUST_NOT_AUTO_CLOSE_USE_RELATED_TO'));
});

test('5. Review Bot blocks secrets/console.log/debugger/allow_failure and warns on .gitlab-ci.yml edits', () =&gt; {
  const dirty = wf.scanGitDiff(DIRTY_DIFF);
  const rules = new Set(dirty.findings.map((f) =&gt; f.rule));
  assert.equal(dirty.exitCode, 1);
  for (const r of ['NO_HARDCODED_SECRET', 'NO_CONSOLE_LOG', 'NO_UNTRACKED_TODO', 'NO_DEBUGGER', 'NO_CI_ALLOW_FAILURE', 'CI_CONFIG_MODIFIED']) {
    assert.ok(rules.has(r), &#96;Missing rule &#36;{r}&#96;);
  }
  const ciFinding = dirty.findings.find((f) =&gt; f.rule === 'CI_CONFIG_MODIFIED');
  assert.equal(ciFinding.severity, 'warn');
  const cleanCiEdit = wf.scanGitDiff('+++ b/.gitlab-ci.yml&#92;n@@ -1,2 +1,3 @@&#92;n stages:&#92;n+  - build&#92;n');
  assert.equal(cleanCiEdit.exitCode, 0);
  assert.equal(cleanCiEdit.findings[0].rule, 'CI_CONFIG_MODIFIED');
  assert.equal(cleanCiEdit.findings[0].severity, 'warn');
  const clean = wf.scanGitDiff(CLEAN_DIFF);
  assert.equal(clean.exitCode, 0);
  assert.equal(clean.findings.length, 0);
});

test('6. Review comment auditor rejects blind LGTM and harsh personal remarks', () =&gt; {
  assert.equal(wf.auditReviewComment('LGTM').constructive, false);
  assert.equal(wf.auditReviewComment('Code viet te qua').constructive, false);
  assert.equal(
    wf.auditReviewComment('[suggestion] Extract peak surcharge rate into a named constant because magic numbers hide BR-02 rules.').constructive,
    true
  );
});

test('7. Burndown &amp; Velocity exclude Watermelon Status (In Review / Done without merged MR)', () =&gt; {
  const bv = wf.computeBurndownAndVelocity(ISSUES_DATA);
  assert.equal(bv.totalSp, 30);
  assert.equal(bv.velocitySp, 18);
  assert.equal(bv.burndown[bv.burndown.length - 1].actual, 12);
});

test('8. Git log contribution audit strips lockfile/vendor noise and flags Dev E', () =&gt; {
  const contribs = wf.auditGitContributions(REPO_DIR);
  const devE = contribs.find((c) =&gt; c.author.includes('Dev E'));
  assert.ok(devE, 'Dev E must appear in repo-demo history');
  assert.ok(devE.rawAdded &gt;= 200);
  assert.ok(devE.codeAdded &lt;= 5);
  assert.ok(devE.flags.includes('NOISE_INFLATION'));
  assert.ok(devE.flags.includes('SINGLE_DAY_ONLY'));
});</code></pre>
<div class="out">✔ 1. Branch &amp; commit validators enforce issue ID and Conventional Commits (0.9215ms)
✔ 2. Safe recovery never prescribes force-push on shared main (0.156791ms)
✔ 3. Conflict &amp; tag auditor rejects leftover conflict markers and lightweight tags (0.169542ms)
✔ 4. MR description requires Related to #id for bugs and Closes #id for features (0.176333ms)
✔ 5. Review Bot blocks secrets/console.log/debugger/allow_failure and warns on .gitlab-ci.yml edits (0.435833ms)
✔ 6. Review comment auditor rejects blind LGTM and harsh personal remarks (0.238959ms)
✔ 7. Burndown &amp; Velocity exclude Watermelon Status (In Review / Done without merged MR) (0.129083ms)
✔ 8. Git log contribution audit strips lockfile/vendor noise and flags Dev E (19.816666ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 26.302042</div>

<p><strong>Illustrative team <code>.gitlab-ci.yml</code> (aligned with <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a> — paste at your GitLab repo root; not executed in offline sandbox):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># .gitlab-ci.yml — Runs once per Merge Request &amp; main push (no duplicate pipelines)</span>
workflow:
  rules:
    - if: '&#36;CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '&#36;CI_COMMIT_BRANCH &amp;&amp; &#36;CI_OPEN_MERGE_REQUESTS'
      when: never
    - if: '&#36;CI_COMMIT_BRANCH == &#36;CI_DEFAULT_BRANCH'

default:
  image: node:22-alpine
  cache:
    key:
      files:
        - server/package-lock.json
    paths:
      - server/.npm/
  before_script:
    - cd server
    - npm ci --cache .npm --prefer-offline

stages:
  - lint
  - test

lint_and_review_bot:
  stage: lint
  variables:
    GIT_DEPTH: 0
  script:
    <span class="tok-comment"># node:22-alpine omits git; install it so git fetch/diff works on MR pipelines</span>
    - apk add --no-cache git
    - npm run lint
    <span class="tok-comment"># Run the Review Bot ONLY on MR pipelines after exporting the full-repo diff to mr.diff</span>
    - |
      if [ "&#36;CI_PIPELINE_SOURCE" = "merge_request_event" ]; then
        git fetch origin "&#36;CI_MERGE_REQUEST_TARGET_BRANCH_NAME"
        git diff "origin/&#36;CI_MERGE_REQUEST_TARGET_BRANCH_NAME...HEAD" -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; mr.diff
        node scripts/review-bot.mjs mr.diff
      fi

unit_and_api_tests:
  stage: test
  allow_failure: false
  script:
    - npm test</code></pre>

<p><strong>Where to get the full CLI <code>server/scripts/review-bot.mjs</code>:</strong> Copy the complete Review Bot script with its CLI entrypoint (<code>process.argv[2]</code> reading <code>mr.diff</code> and exiting with <code>process.exit(r.exitCode)</code>) from <strong><a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3, Section 6</a></strong> (<code>02-review-bot.mjs</code>) and save it at <code>server/scripts/review-bot.mjs</code>. Notice why the CI job guards the diff step with <code>if [ "&#36;CI_PIPELINE_SOURCE" = "merge_request_event" ]</code> and sets <code>GIT_DEPTH: 0</code>: on pushes to <code>main</code>, <code>&#36;CI_MERGE_REQUEST_TARGET_BRANCH_NAME</code> is empty, and shallow clones cannot compute the <code>origin/main...HEAD</code> merge-base. If your team also wants the bot to print the non-blocking <code>CI_CONFIG_MODIFIED</code> (<code>warn</code>) reminder from <code>scanGitDiff()</code> above, add that rule to <code>review-bot.mjs</code>, drop <code>':(top,exclude).gitlab-ci.yml'</code> from the <code>git diff</code> pathspec, and avoid writing raw banned keywords in YAML comments — always remembering that the bot is only a warning signal and <strong>human Maintainer review</strong> is the true security gate.</p>

<p>Copyable Milestone 6 dossier checklist (full filled-in template also in <code>chay/wdp301-d6-5-lab/mau-ho-so-moc-6-courtbook-g07.md</code>):</p>
<pre><code class="language-text">MILESTONE 6 PACKAGE — TEAM G07 (COURTBOOK)
- GitLab Repository Root:
  * GIT_WORKFLOW.md (GitHub Flow + annotated tags, branch/commit rules, git revert &lt;sha&gt; / git revert -m 1 &lt;merge-sha&gt;, cherry-pick)
  * .gitlab/merge_request_templates/Default.md (Closes #id vs Related to #id + test plan + checklist)
  * .gitlab-ci.yml (workflow: rules, GIT_DEPTH: 0, lint + MR diff review-bot + npm test, allow_failure: false)
  * server/scripts/review-bot.mjs (copied from Lesson 6.3 Section 6) + server/package.json (lint &amp; test) + server/package-lock.json
  * Settings -&gt; Repository -&gt; Protected branches (main): Allowed to push and merge = No one; Allowed to merge = Maintainers; Force push = OFF
  * Settings -&gt; Merge requests -&gt; Merge checks: Pipelines must succeed = ON; All threads must be resolved = ON
  * Annotated Tag pushed: git tag -a m6-git-mr-iteration-v1.0 -m "Milestone 6 ready" &amp;&amp; git push origin m6-git-mr-iteration-v1.0
- OneDrive Project Folders:
  * 03_Logs/Tasks_Issues_Log_Iter3.md (0 unassigned active issues, 0 Done without merged MR, Velocity = 18/30 SP)
  * 04_Minutes/MoM_Iter3_Review_Retro.md (45m agenda with T-24h freeze + 1-3 Retro actions with Owner &amp; Due Date)</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge 1 — Add a local Git <code>commit-msg</code> hook:</strong> Wire <code>validateCommitMessage()</code> into <code>.githooks/commit-msg</code> (and run <code>git config core.hooksPath .githooks</code>) so vague commit messages like <code>"update code"</code> are rejected on your laptop before you even push.</li>
  <li><strong>Challenge 2 — Add a <code>.mailmap</code> file for dual-email teammates:</strong> If a teammate committed from home using a personal Gmail and from campus using <code>@fpt.edu.vn</code>, create a root <code>.mailmap</code> mapping both addresses to one canonical author so <code>git log --format='%aN|%aE'</code> consolidates their real contributions accurately.</li>
  <li><strong>Challenge 3 — Preview Chapter 7 Deployment &amp; Release Notes:</strong> Generate a clean Markdown changelog from annotated tag <code>v0.2.0-iter2</code> to <code>v0.3.0-iter3</code> using <code>git log v0.2.0-iter2..v0.3.0-iter3 --oneline --no-merges</code> as the foundation for your Release Document in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Lesson 7.2</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Save the starter files from Section 3 (and your repaired <code>workflow-audit.chuan.mjs</code>, <code>03-kiem-toan-ban-chuan.mjs</code>, and <code>04-bo-test-node-test.mjs</code>) into a local folder <code>lab-ch6/</code> (or run inside <code>chay/wdp301-d6-5-lab/</code>), then run <code>bash 01-dien-tap-git-nhom.sh</code>, <code>node 02-kiem-toan-ban-loi.mjs</code> (confirm <code>0/12 PASS</code>), <code>node 03-kiem-toan-ban-chuan.mjs</code> (confirm <code>12/12 PASS</code> + inspect Burndown &amp; Git tables), and <code>node 04-bo-test-node-test.mjs</code> (confirm <code>8/8 pass</code>).</li>
    <li>In your own capstone GitLab repo (from Lesson 0.7), cut a setup branch (e.g., <code>chore/70-git-workflow-ci-setup</code>) and commit <code>GIT_WORKFLOW.md</code>, <code>.gitlab/merge_request_templates/Default.md</code>, <code>.gitlab-ci.yml</code> (from the Reference Solution above), <code>server/scripts/review-bot.mjs</code> (copied from Lesson 6.3 Section 6), plus a working <code>server/package.json</code> (with <code>"lint"</code> and <code>"test"</code> scripts) and <code>server/package-lock.json</code>. Verify <code>npm run lint</code> and <code>npm test</code> pass locally first.</li>
    <li>Push the setup branch, open a real Merge Request, and <strong>wait until the GitLab CI pipeline turns green</strong> on the MR (confirming the Runner, <code>npm ci</code>, lint, Review Bot, and <code>node --test</code> actually succeed before turning on merge gates). Leave at least one real tagged review thread (<code>[suggestion]</code> or <code>[nit]</code> — in Solo Mode, switch into the Reviewer hat and critique your own diff), resolve the thread, and merge.</li>
    <li>Now that CI is verified green, enable all 4 guardrails for <code>main</code> across both GitLab pages: go to <strong>Settings &rarr; Repository &rarr; Protected branches</strong> (<code>Allowed to push and merge: No one</code>, <code>Allowed to merge: Maintainers</code>, <code>Allowed to force push: OFF</code>) and <strong>Settings &rarr; Merge requests &rarr; Merge checks</strong> (tick <code>Pipelines must succeed</code> and <code>All threads must be resolved</code>).</li>
    <li>Run your own Tasks/Issues Log &amp; noise-filtered Git audit (<code>git log main --no-merges --format='@@@%aN|%aE|%ad' --date=short --numstat</code>), save the Iteration Review 45-min plan and Start/Stop/Continue Retro minutes in OneDrive <code>04_Minutes/</code>, and explicitly create and push the annotated tag (plain <code>git push</code> does not push tags): <code>git tag -a m6-git-mr-iteration-v1.0 -m "Milestone 6: Git Flow, MR &amp; Review ready" &amp;&amp; git push origin m6-git-mr-iteration-v1.0</code>.</li>
  </ol>
  <p><strong>Done when:</strong> All 12 Lab 6 audit checks and 8 <code>node:test</code> specs pass locally, your own GitLab repo shows a green MR pipeline + protected <code>main</code> + both Merge checks enabled + at least one reviewed MR + pushed annotated tag <code>m6-git-mr-iteration-v1.0</code> under <strong>Code &rarr; Tags</strong>, and your OneDrive holds an audited Tasks/Issues Log and Retro minutes with 1–3 owned action items.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">GitHub Flow + Annotated Tag</span><span class="v">A lightweight branching model using one protected <code>main</code>, short-lived issue branches, MRs, and annotated tags (<code>v0.3.0-iter3</code>) to mark each iteration release.</span></div>
  <div class="kv"><span class="k">Conventional Commits</span><span class="v">Structured commit header convention (<code>type(scope): summary</code>) making Git history readable for teammates, changelogs, and lecturer audits.</span></div>
  <div class="kv"><span class="k"><code>git revert</code> vs <code>git reset</code></span><span class="v"><code>revert</code> creates a safe new undo commit on shared branches without rewriting history; <code>reset --hard</code> rewrites history and must NEVER be force-pushed to shared <code>main</code>.</span></div>
  <div class="kv"><span class="k"><code>Closes #id</code> vs <code>Related to #id</code></span><span class="v">GitLab MR keywords: use <code>Closes #id</code> to auto-close features/tasks on merge, and <code>Related to #id</code> for bugs so QA retests before closing.</span></div>
  <div class="kv"><span class="k">Branch Protection &amp; Merge Checks</span><span class="v">Server-side GitLab guardrails configured in two places: <strong>Settings &rarr; Repository &rarr; Protected branches</strong> (block direct push &amp; force-push, allow Maintainers to merge) and <strong>Settings &rarr; Merge requests &rarr; Merge checks</strong> (require green pipelines &amp; resolved threads).</span></div>
  <div class="kv"><span class="k">Watermelon Status</span><span class="v">An anti-pattern where a board looks green ("Done") while code is still unmerged or untested ("red inside"), inflating Burndown and Velocity falsely.</span></div>
  <div class="kv"><span class="k">Noise-Filtered Git Audit</span><span class="v">Measuring <code>git log --numstat</code> after excluding lockfiles, vendor bundles, and build assets — used as an early participation signal alongside MR evidence (not FPTU's rated LOC).</span></div>
  <div class="kv"><span class="k">4-Step Escalation Ladder</span><span class="v">Professional protocol for inactive teammates: private 1-on-1 &rarr; written short deadline &rarr; objective Git/Issue summary &rarr; early email to the lecturer with evidence.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Team Git discipline (issue-linked branches, Conventional Commits, calm conflict resolution, squash cleanup with <code>-D</code>, safe <code>git revert</code>, and annotated tags) keeps five developers shipping cleanly into one <code>main</code> branch.</li>
  <li>A strong Merge Request pairs a structured template (<code>Closes #id</code> for features vs <code>Related to #id</code> for bugs) with an automated Review Bot, strict <code>.gitlab-ci.yml</code> (<code>workflow: rules</code>, <code>allow_failure: false</code>), respectful tagged reviews, and 4-layer Branch Protection.</li>
  <li>Guard against <strong>Watermelon Status</strong>: count Story Points in Burndown and Velocity strictly when an Issue passes CI, passes review, and merges into <code>main</code>.</li>
  <li>Always strip <code>package-lock.json</code> and <code>vendor/</code> noise when auditing <code>git log --numstat</code>, and cross-check every flag (such as <code>SINGLE_DAY_ONLY</code> after squash-merge) against GitLab MRs rather than treating raw line counts as FPTU's rated LOC.</li>
  <li>Prepare for every 45-minute On-going Assessment with a T-24h <code>main</code> freeze, seeded demo accounts, a backup video, vertical-slice ownership, and a Start/Stop/Continue Retro with 1–3 owned actions.</li>
  <li>Next up: test your Chapter 6 instincts with the 8-scenario quiz in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-6-quiz">Lesson 6.6</a>, then move into deployment, Release Documents, and Final Presentation defense in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Chapter 7</a>.</li>
</ul>

<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Pro Git Book (Official Git Documentation, 2nd Edition)</span><span class="lc-sub">Complete reference on branching, merging, conflict resolution, tagging, and reading history with git log.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-revert" target="_blank" rel="noopener">
  <span class="lc-ico">↩️</span>
  <span class="lc-body"><span class="lc-title">Git Official Reference — git-revert</span><span class="lc-sub">How to safely undo commits already pushed to a shared main branch without rewriting team history.</span></span>
</a>
<a class="link-card" href="https://www.conventionalcommits.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Conventional Commits 1.0.0 Specification</span><span class="lc-sub">Official standard for structured commit messages (feat, fix, scope, breaking changes) used in team repos.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation — Merge Requests, CI/CD &amp; Protected Branches</span><span class="lc-sub">Configure MR templates, Closes/Related keywords, workflow: rules, cache keys, and protected branch merge checks.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (Official 2020 Edition)</span><span class="lc-sub">Authoritative guide to Sprints (Iterations), Daily Stand-ups, Sprint Reviews, Retrospectives, and Definition of Done.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — III. Config</span><span class="lc-sub">Why secrets like JWT_SECRET and database credentials must live in environment variables and never enter Git diffs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 &middot; Chương 6 &middot; Lab 6.5 &amp; Mốc dự án 6 &middot; Mọi Iteration (Buổi FLM 7–52)</span>
<h2>Vận hành Git Flow nhóm thật, bảo vệ nhánh main bằng MR &amp; CI, và chứng minh đóng góp Iteration công bằng</h2>
<p class="lead">Mã nguồn viết hay đến mấy mà làm việc nhóm hỗn loạn vẫn rất dễ trượt đồ án: gộp nhánh hỏng ngay trước giờ chấm, bấm duyệt mù "LGTM", lịch sử commit bị nhồi rác, và bảng công việc xanh vỏ đỏ lòng sẽ kéo tụt trực tiếp điểm CLO4/CLO5 của cả nhóm. Trong bài lab này, bạn trực tiếp diễn tập trọn vòng đời Git nhiều người (giải xung đột, dọn nhánh sau squash, hoàn tác an toàn bằng <code>git revert</code>, gắn thẻ có chú thích và vá nóng bằng <code>cherry-pick</code>), sửa trọn <strong>12 lỗi quy trình thực tế</strong> của Nhóm G07 — CourtBook ở Iteration 3, rồi đóng gói <strong>Mốc dự án 6</strong> cho đúng đề tài bạn đã đăng ký ở Bài 0.7.</p>

<h3>1. Bối cảnh thực chiến: 48 giờ trước buổi On-going Assessment 3 (chấm nhóm 45 phút)</h3>
<p>Hãy tưởng tượng một căn bếp nhà hàng có 5 đầu bếp vào giờ cao điểm tối thứ Sáu nhưng không ai dùng phiếu gọi món, không có bếp trưởng kiểm tra đĩa ăn trước khi bưng ra bàn, và một người biến mất suốt hai tiếng rồi tới phút chót xếp mười khay rau trang trí trống rỗng lên quầy. Dù hai đầu bếp nấu một mình rất giỏi, căn bếp vẫn vỡ trận ngay khi 5 người đứng chung một bếp mà không có kỷ luật. Đồ án MERN 5 sinh viên cũng y hệt: viết được route Express hay màn hình React mới chỉ là một nửa; giữ được 5 người đẩy mã êm ru vào cùng một kho GitLab xuyên suốt 4 iteration mới là thứ phân biệt kỹ sư sẵn sàng đi làm với người chỉ quen làm bài tập cá nhân.</p>
<p>Bài lab này tổng hợp trọn vẹn cả bốn bài của <strong>Chương 6</strong> — nối tư duy nhánh tính năng (<em>feature-branch workflow</em>), nhịp iteration kiểu Scrum gọn nhẹ, chia lát cắt dọc (<em>vertical slice</em>) và kỷ luật PR nhỏ từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Bài 6.1</a>; mô hình GitHub Flow kèm thẻ có chú thích (<em>annotated tag</em>), đặt tên nhánh gắn mã Issue, quy ước lời nhắn commit (<em>Conventional Commits</em>), đánh đổi merge/rebase/squash, giải xung đột bình tĩnh và bộ lệnh cứu hộ (<code>stash</code>, <code>cherry-pick</code>, <code>revert</code> so với <code>reset</code>) từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2</a>; mẫu mô tả Merge Request trên GitLab (<em>yêu cầu gộp nhánh</em> — phân biệt <code>Closes #id</code> với <code>Related to #id</code>), Review Bot quét diff tự động, nhận xét review văn minh có gắn nhãn, cổng chất lượng <code>.gitlab-ci.yml</code> (tích hợp liên tục — <em>Continuous Integration</em>) và 4 tầng bảo vệ nhánh (<em>Branch Protection</em>) từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>; cùng họp đứng 3 câu hỏi (<em>Daily Stand-up</em>), Nhật ký Task/Issue (<em>Tasks/Issues Log</em>), biểu đồ Burndown &amp; Velocity trung thực, kịch bản buổi Review Iteration 45 phút, hồi cứu Start/Stop/Continue (<em>Retrospective</em>) và kiểm toán đóng góp Git công bằng từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Bài 6.4</a>.</p>
<p>Nội dung ứng trực tiếp xuyên suốt <strong>cả 4 Iteration</strong> trong giáo trình FLM Đại học FPT <strong>sylID 12037</strong> (Quyết định 1286/QĐ-ĐHFPT ngày 22/11/2024) — <strong>Pha CONSTRUCTION</strong> (Iteration 1: Buổi 7–18, Iteration 2: Buổi 19–30, Iteration 3: Buổi 31–42) và <strong>Pha CLOSING</strong> (Final Iteration: Buổi 43–52). FLM yêu cầu mọi thành viên dùng <strong>GitLab</strong> cộng tác ở mọi pha, đồng thời chấm SRS, SDS, Codes, Tasks/Issues Log (thêm Release Document ở cuối kỳ) và LOC quy đổi (<em>rated LOC</em>) ở cả 3 lần <strong>On-going Assessment</strong> (mỗi lần 20%, 45 phút/nhóm, mục tiêu 180 LOC quy đổi mỗi sinh viên) và <strong>Thuyết trình cuối kỳ</strong> (<em>Final Project Presentation</em> — 40%, 45 phút/nhóm, mục tiêu 720 LOC quy đổi mỗi sinh viên; luôn hỏi trực tiếp giảng viên lớp bạn bảng quy đổi LOC cụ thể). Bài rèn trực tiếp <strong>CLO4</strong> (thái độ làm việc chuyên nghiệp theo nhóm) và <strong>CLO5</strong> (thuyết trình và giao tiếp kỹ thuật rõ ràng), giúp bạn trả lời chắc tay các câu hỏi kiến tạo <strong>CQ3.1</strong> (tuần trước xong gì, đang dở gì, vướng gì), <strong>CQ3.3</strong> (dùng những lệnh Git nào, dùng ra sao), <strong>CQ7.1</strong> (màn nào xong để demo) và <strong>CQ18.2</strong> (tự đánh giá quá trình làm việc của nhóm và cá nhân).</p>
<p>Tiếp nối mạch thực hành xuyên suốt từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Lab 1</a> tới <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5</a>, bạn vào vai trưởng kỹ thuật (<em>Engineering Lead</em>) hỗ trợ <strong>Nhóm G07 — CourtBook</strong> (Ứng dụng đặt sân cầu lông trong trường — cố ý tách khỏi 6 đề tài gợi ý ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a>). Chỉ còn 48 giờ trước buổi On-going Assessment 3, phần mã lõi tuy có test chạy tốt nhưng quy trình nhóm đang thủng khắp nơi: Dev E "lặn mất tăm" 8 ngày rồi đẩy lên nhánh đặt tên tuỳ tiện <code>fix-stuff</code> với lời nhắn <code>"update code"</code> kèm bí mật ghi cứng <code>JWT_SECRET</code>, <code>console.log</code>, <code>debugger</code> và lén sửa <code>.gitlab-ci.yml</code> thêm <code>allow_failure: true</code>; nghiêm trọng hơn, vì nhóm chưa bật Branch Protection, đêm Ngày 9 Dev E còn vượt mặt quy trình MR để đẩy một commit mang tên <code>"final update"</code> (244 dòng <code>package-lock.json</code>, <code>vendor/theme.min.js</code> và 1 dòng chú thích) <strong>thẳng lên nhánh <code>main</code> chưa khoá</strong>, đồng thời tự mở rồi tự đóng Issue <code>#68</code> trong đúng 3 phút không có MR mà vẫn báo "xong 100%"; trong khi đó đồng đội bấm duyệt mù <code>"LGTM"</code>, có bạn đòi chạy <code>git reset --hard &amp;&amp; git push --force</code> lên <code>main</code> chung, còn bảng tiến độ vẫn đếm cả phần đang <code>In Review</code> chưa merge vào Velocity.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d6-5-lab-a1.webp" alt="Minh họa ba trụ cột Lab Chương 6 nối luồng nhánh Git và cứu hộ, Merge Request kết hợp CI và bảo vệ nhánh, cùng biểu đồ Burndown và kiểm toán đóng góp Iteration hội tụ thành gói hồ sơ Mốc dự án 6"></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 1 &middot; Bài 6.1–6.2</span><span class="lz-t">Git Flow nhóm &amp; Cứu hộ an toàn</span><span class="lz-d">Nhánh gắn mã Issue, Conventional Commits, giải xung đột bình tĩnh, dọn nhánh sau squash (<code>-D</code>), thẻ chú thích <code>v0.3.0-iter3</code>, <code>git revert</code> an toàn và vá nóng <code>cherry-pick</code> (Mục kiểm 1–4 + diễn tập Git).</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 2 &middot; Bài 6.3</span><span class="lz-t">Merge Request, Review Bot &amp; Cổng CI</span><span class="lz-d">Mẫu MR chặt chẽ (<code>Closes</code> so với <code>Related to</code>), Review Bot quét diff tự động, nhận xét gắn nhãn văn minh (chặn LGTM mù), <code>.gitlab-ci.yml</code> chuẩn và 4 tầng Branch Protection (Mục kiểm 5–8).</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 3 &middot; Bài 6.4</span><span class="lz-t">Vận hành Iteration, Burndown &amp; Kiểm toán</span><span class="lz-d">Nhật ký Task/Issue sạch, Burndown &amp; Velocity chống "Dưa Hấu", kiểm toán <code>git log --numstat</code> lọc tệp rác, kịch bản Review 45 phút, hành động Retro và thang leo thang 4 bước (Mục kiểm 9–12).</span></div>
  <div class="lz-step"><span class="lz-k">Mốc dự án 6</span><span class="lz-t">Áp vào đề tài của bạn</span><span class="lz-d">Đóng gói <code>GIT_WORKFLOW.md</code>, mẫu MR, <code>.gitlab-ci.yml</code>, Tasks/Issues Log sạch, biên bản Review/Retro và đẩy thẻ <code>m6-git-mr-iteration-v1.0</code> lên dự án Bài 0.7 của bạn.</span></div>
</div>

<p class="note-ct"><strong>Liên kết nền tảng &amp; học sâu hơn:</strong> Phần dựng GitLab/OneDrive đã học ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-3-lap-nhom-moi-truong">Bài 1.3</a>, lập kế hoạch Iteration ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-6-lap-ke-hoach-iteration">Bài 1.6</a>, bảo mật API ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a> và tự kiểm thử ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a> (bạn có thể đối chiếu thêm với môn đồ án trước đó <a href="/academy/courses/software-development-project">SWP391</a>). Muốn đào sâu chuẩn đi làm OJT, học thêm <a href="/courses/git/learn?lessonSlug=git-3-3-xung-dot">Git 3.3 (Giải xung đột hợp nhất)</a>, <a href="/courses/git/learn?lessonSlug=git-4-3-revert">Git 4.3 (git revert)</a>, <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 (Bảo vệ nhánh)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Agile Teamwork 4.2 (Viết nhận xét review có ích)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-5-thanh-vien">Agile Teamwork 6.5 (Xử lý thành viên trễ/im lặng)</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 (Cổng chất lượng)</a>.</p>

<h3>2. Yêu cầu bài Lab: 6 việc cần làm để sửa trọn 12 lỗi quy trình Chương 6</h3>
<p>Trước khi chạy bộ kiểm toán bản lỗi, hãy nhìn trọn 5 chặng vòng đời của MỘT Issue trong nhóm MERN 5 người làm việc bài bản — từ lúc cắt nhánh sạch cho tới lúc tự tin mở GitLab chứng minh trước giảng viên ở buổi review 45 phút:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Issue &amp; Nhánh sạch</span><span class="lz-d">Gán đúng 1 người phụ trách (<em>Assignee</em>) kèm truy vết UC/BR/Màn; cắt nhánh <code>&lt;type&gt;/&lt;id&gt;-&lt;slug&gt;</code> từ <code>main</code> mới nhất và commit chuẩn Conventional Commits (&le; 72 ký tự + <code>(#id)</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Đồng bộ &amp; Tự test</span><span class="lz-d">Kéo <code>main</code> mới nhất vào nhánh, giải xung đột sạch (0 dấu mốc <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>), chạy <code>node --test</code> cục bộ tới khi xanh 100%.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Mẫu MR &amp; Cổng CI</span><span class="lz-d">Mở MR dùng <code>Closes #id</code> (tính năng) hoặc <code>Related to #id</code> (bug); GitLab CI chạy lint + Review Bot + test với <code>workflow: rules</code> và <code>allow_failure: false</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Review &amp; Gộp nhánh</span><span class="lz-d">Đồng đội nhận xét lịch sự gắn nhãn (<code>[blocker]</code>/<code>[suggestion]</code>/<code>[nit]</code>/<code>[question]</code>); giải quyết hết thread, Maintainer merge, xoá nhánh và gắn thẻ phiên bản.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Số liệu thật &amp; Review 45′</span><span class="lz-d">Chỉ cộng Burndown khi MR đã merge (đúng DoD), kiểm toán <code>git log</code> lọc rác kèm MR, đóng băng <code>main</code> T-24h, demo 45 phút và chốt 1–3 hành động Retro.</span></div>
</div>

<p>Nhiệm vụ của bạn là diễn tập kho Git của Nhóm G07 và sửa trọn <strong>12 mục kiểm toán đang đỏ</strong> qua <strong>6 yêu cầu đánh số</strong> sau:</p>
<ol>
  <li><strong>Siết quy ước đặt tên nhánh, commit &amp; lệnh cứu hộ an toàn (Mục kiểm 1, 2, 3, 4 — CQ3.3):</strong>
    <ul>
      <li>Áp quy ước tên nhánh <code>&lt;type&gt;/&lt;issue-id&gt;-&lt;kebab-case&gt;</code> (<code>type</code> thuộc <code>feat|fix|test|refactor|docs|chore|hotfix</code>), chặn tên tự phát như <code>dev-e-final</code> hay <code>fix-stuff</code>.</li>
      <li>Áp Conventional Commits kèm luật nhóm (&le; 72 ký tự, kết thúc bằng <code>(#issue-id)</code>) cho các commit thường, chặn lời nhắn mơ hồ như <code>"update code"</code> (các commit mặc định do Git sinh ra như <code>Merge branch ...</code> và <code>Revert "..."</code> được miễn luật rõ ràng).</li>
      <li>Chọn đúng lệnh cứu hộ: dùng <code>git revert &lt;commit-sha&gt;</code> cho commit thường/squash hoặc <code>git revert -m 1 &lt;merge-sha&gt;</code> cho merge commit (<code>--no-ff</code>) trên <code>main</code> chung (tuyệt đối KHÔNG <code>git reset --hard &amp;&amp; git push --force</code>), dùng <code>git cherry-pick &lt;fix-sha&gt;</code> khi vá nóng lên nhánh cắt từ thẻ <code>v0.3.0-iter3</code>, và chỉ dùng <code>git branch -D</code> sau khi đã chắc chắn MR squash-merge đã nằm trên <code>main</code>.</li>
      <li>Phát hiện dấu mốc xung đột còn sót (<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code>, <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>) và bắt buộc <strong>Annotated Tag</strong> (thẻ có chú thích) đúng chuẩn SemVer (chặn thẻ nhẹ không lời nhắn).</li>
    </ul>
  </li>
  <li><strong>Khoá chặt Merge Request bằng mẫu chuẩn &amp; Review Bot tự động (Mục kiểm 5 &amp; 6 — Bài 6.3):</strong>
    <ul>
      <li>Kiểm tra mô tả MR: Feature/Task bắt buộc có <code>Closes #id</code>; Bug tuyệt đối KHÔNG được dùng <code>Closes/Fixes/Resolves #id</code> mà phải dùng <code>Related to #id</code> (để QA kiểm lại rồi mới đóng); mọi MR đều cần mục <code>## How to test</code> / <code>## Cách kiểm thử</code> và ít nhất một ô checklist tự rà soát đã tick (<code>- [x]</code>).</li>
      <li>Viết <code>scanGitDiff(diffText)</code> quét trên diff Git thật (<code>mr-dirty.diff</code> và <code>mr-clean.diff</code>): báo lỗi chặn merge (<code>severity: 'error'</code>, <code>exitCode: 1</code>) khi gặp bí mật ghi cứng (<code>JWT_SECRET</code>, <code>API_KEY</code>, <code>DB_PASSWORD</code>, <code>MONGO_URI</code>), <code>console.log(</code>, <code>debugger</code> và <code>allow_failure: true</code>; đồng thời phát tín hiệu cảnh báo không chặn cứng (<code>severity: 'warn'</code>) cho <code>// TODO</code> vô chủ và <code>CI_CONFIG_MODIFIED</code> khi MR sửa <code>.gitlab-ci.yml</code> (để MR cập nhật CI hợp lệ vẫn merge được sau khi Maintainer soát bảo mật kỹ).</li>
    </ul>
  </li>
  <li><strong>Chuẩn hoá nhận xét Code Review &amp; 4 chốt bảo vệ nhánh trên GitLab (Mục kiểm 7 &amp; 8 — CLO4, CLO5):</strong>
    <ul>
      <li>Viết <code>auditReviewComment()</code> chặn kiểu duyệt mù <code>"LGTM"</code> và câu công kích cá nhân, yêu cầu có nhãn mức độ (<code>[blocker]</code>, <code>[suggestion]</code>, <code>[nit]</code>, hoặc <code>[question]</code>) kèm lý do/gợi ý cụ thể.</li>
      <li>Viết <code>auditCiAndProtection()</code> kiểm tra <code>.gitlab-ci.yml</code> phải có <code>workflow: rules</code> (chống chạy nhân đôi pipeline), đủ hai stage <code>lint</code> và <code>test</code>, dùng cache <code>npm ci</code>, và <code>allow_failure: false</code> ở job test — đi cùng 4 chốt bảo vệ nằm trên <strong>2 trang cài đặt riêng của GitLab</strong>:
        <ul>
          <li><strong>Settings &rarr; Repository &rarr; Protected branches</strong> (chọn <code>main</code>): <code>Allowed to push and merge: No one</code>, <code>Allowed to merge: Maintainers</code> và tắt <code>Allowed to force push</code>.</li>
          <li><strong>Settings &rarr; Merge requests &rarr; Merge checks</strong>: tích chọn <code>Pipelines must succeed</code> và <code>All threads must be resolved</code>.</li>
        </ul>
      </li>
    </ul>
  </li>
  <li><strong>Kiểm toán Nhật ký Task/Issue &amp; diệt "Trạng thái Dưa Hấu" trên Burndown/Velocity (Mục kiểm 9 &amp; 10 — CQ3.1):</strong>
    <ul>
      <li>Gắn cờ mọi Issue thiếu người phụ trách (<code>#69</code>), thiếu truy vết UC/BR/Màn, đánh dấu <code>Done</code> khi chưa có MR đã merge (<code>#68</code>), hoặc mở-rồi-đóng gấp trong &le; 10 phút vào đêm chót (<code>#68</code> đóng sau 3 phút tối Ngày 9).</li>
      <li>Tính Burndown và Velocity nghiêm ngặt theo đúng Definition of Done (<code>status === 'Done' &amp;&amp; mrMerged === true</code>), trả về đúng <code>18 / 30 SP</code> (còn lại 12 SP ở Ngày 10) thay vì con số ảo <code>28 / 30 SP</code>.</li>
    </ul>
  </li>
  <li><strong>Chạy kiểm toán đóng góp Git lọc nhiễu trên kho thật (Mục kiểm 11 — Bài 6.4):</strong>
    <ul>
      <li>Đọc trực tiếp <code>git log main --no-merges --numstat</code> từ <code>repo-demo</code>, lọc sạch tệp nhiễu (<code>package-lock.json</code>, <code>yarn.lock</code>, <code>pnpm-lock.yaml</code>, <code>vendor/</code>, <code>dist/</code>, <code>build/</code>, <code>*.min.js</code>, ảnh), và gắn cờ bất thường (<code>SINGLE_DAY_ONLY</code>, <code>NOISE_INFLATION</code>, <code>VERY_LOW_CODE</code>) để 244 dòng thô của Dev E lộ nguyên hình chỉ còn 1 dòng mã thật.</li>
    </ul>
  </li>
  <li><strong>Kiểm định độ sẵn sàng buổi Review 45 phút, Retro &amp; thang xử lý đồng đội 4 bước (Mục kiểm 12 — CQ7.1, CQ18.2):</strong>
    <ul>
      <li>Kiểm tra luật đóng băng <code>main</code> trước giờ chấm &ge; 24 giờ, kịch bản cộng lại đúng 45 phút có &ge; 10 phút cho Q&amp;A cá nhân, có phương án dự phòng (video dự phòng + tài khoản demo sẵn dữ liệu), chốt đúng 1–3 hành động Retro có Chủ sở hữu (<em>Owner</em>) và hạn chót, cùng chính sách leo thang bằng chứng 4 bước thay vì im lặng gánh team tới tuần 9.</li>
    </ul>
  </li>
</ol>

<p><strong>Bảng tra nhanh các sự cố quy trình Chương 6 nhóm sinh viên hay gặp nhất:</strong></p>
<table>
  <thead>
    <tr><th>Triệu chứng trên GitLab hoặc buổi Review</th><th>Nguyên nhân gốc</th><th>Cách xử lý chuẩn kỹ sư</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>git branch -d</code> báo <code>not fully merged</code> dù MR đã merge xong</strong></td><td>Nhóm dùng <strong>Squash and merge</strong> trên GitLab nên sinh một mã hash commit mới toanh trên <code>main</code>, Git cục bộ không khớp được với các commit lẻ trên nhánh cũ.</td><td>Tick sẵn <em>Delete source branch</em> trên GitLab, chạy <code>git fetch -p</code>, xác nhận mã đã nằm trên <code>main</code> rồi xoá nhánh cục bộ bằng <code>git branch -D &lt;nhánh&gt;</code>.</td></tr>
    <tr><td><strong>Đẩy 1 commit lên MR nhưng GitLab CI chạy 2 pipeline giống hệt nhau</strong></td><td>Thiếu khối <code>workflow: rules</code> trong <code>.gitlab-ci.yml</code> khiến GitLab kích hoạt đồng thời cả branch pipeline lẫn merge-request pipeline.</td><td>Thêm <code>workflow: rules</code> chỉ chạy khi <code>merge_request_event</code> hoặc khi đẩy lên nhánh mặc định <code>main</code>.</td></tr>
    <tr><td><strong>Biểu đồ Burndown tụt về 0 ở Ngày 9 nhưng tới giờ demo nửa tính năng sập</strong></td><td><strong>Trạng thái Dưa Hấu</strong> (<em>Watermelon Status</em> — xanh vỏ đỏ lòng): nhóm kéo thẻ sang "Done" khi mã mới chạy trên máy cá nhân, chưa qua CI và chưa merge vào <code>main</code>.</td><td>Chỉ tính Story Point vào Burndown và Velocity sau khi MR đã xanh CI, qua peer review và thực sự được merge vào <code>main</code>.</td></tr>
    <tr><td><strong>Script kiểm toán Git gắn cờ <code>SINGLE_DAY_ONLY</code> cho bạn làm việc chăm chỉ</strong></td><td>Bạn đó làm đều 3 ngày trên nhánh tính năng nhưng khi gộp vào <code>main</code> đã dùng <strong>Squash and merge</strong> gom thành đúng 1 commit (như Dev D trong bài lab này!).</td><td>Tuyệt đối không kết tội chỉ từ <code>git log</code> thô — luôn đối chiếu thêm lịch sử MR trên GitLab, bình luận review và bằng chứng test QA.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào bảng "Trạng thái Dưa Hấu" HOẶC nhầm kết quả đếm dòng <code>git log</code> lọc nhiễu là điểm LOC quy đổi của FPTU.</strong> Hai cái bẫy này rất hay làm sinh viên mất điểm oan ở On-going Assessment 3. Thứ nhất, đánh dấu Issue là "Done" khi mã vẫn nằm trên laptop hoặc trên MR chưa gộp sẽ làm biểu đồ Burndown đẹp giả tạo cho tới sát sáng ngày chấm thì 5 nhánh đâm sầm vào nhau — hãy giữ luật thép <code>Done = Đã merge vào main + CI xanh</code>. Thứ hai, script <code>git log --numstat</code> trong bài chỉ là <em>tín hiệu sớm về nhịp tham gia</em>, KHÔNG phải công thức tính LOC quy đổi (180/iteration, 720/Final) của FPTU: hãy nhìn kết quả chạy thật bên dưới, đồng đội làm nghiêm túc là <strong>Dev D</strong> vẫn bị gắn cờ <code>SINGLE_DAY_ONLY</code> đơn thuần vì nhánh 3 ngày <code>test/64-slot-summary</code> được squash-merge thành 1 commit ở Ngày 6! Luôn đối chiếu số liệu Git với lịch sử MR trên GitLab, nhận xét review và bảng quy đổi LOC do giảng viên lớp công bố.</p></div>

<h3>3. Bộ tệp khởi đầu đầy đủ &amp; chạy diễn tập Git + bộ kiểm toán thấy 12 lỗi đỏ ngay trên máy</h3>
<p>Toàn bộ các tệp cần thiết để chạy trọn bài lab này trên máy cá nhân đều được in đầy đủ ngay bên dưới (bạn không cần link tải ngoài). Hãy tạo một thư mục làm việc trên máy (ví dụ <code>mkdir -p lab-ch6 &amp;&amp; cd lab-ch6</code> — hoặc chạy trực tiếp trong <code>chay/wdp301-d6-5-lab/</code> nếu bạn đã có sẵn thư mục bài tập) và lưu đủ 5 tệp khởi đầu sau vào cùng một thư mục.</p>

<p><strong>Tệp khởi đầu 1 — <code>01-dien-tap-git-nhom.sh</code></strong> (kịch bản diễn tập Git nhóm dựng kho tạm <code>repo-demo/</code> với danh tính giả <code>Dev A..Dev E</code>, chủ động gây và giải xung đột thật giữa Dev B <code>#62</code> và Dev C <code>#63</code>, diễn tập dọn nhánh sau squash <code>-d</code> vs <code>-D</code>, chạy <code>git revert</code> an toàn, gắn thẻ chú thích <code>v0.3.0-iter3</code>, <code>cherry-pick</code> bản vá <code>#66</code>, xuất <code>mr-dirty.diff</code> / <code>mr-clean.diff</code>, và mô phỏng lỗi Dev E push thẳng commit rác lên <code>main</code> chưa khoá đêm Ngày 9):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
REPO="$BASE_DIR/repo-demo"

rm -rf "$REPO" "$BASE_DIR/mr-dirty.diff" "$BASE_DIR/mr-clean.diff"
mkdir -p "$REPO"
cd "$REPO"

git -c init.defaultBranch=main init -q

commit_as() {
  local name="$1"
  local email="$2"
  local date="$3"
  local msg="$4"
  GIT_AUTHOR_NAME="$name" &#92;
  GIT_AUTHOR_EMAIL="$email" &#92;
  GIT_COMMITTER_NAME="$name" &#92;
  GIT_COMMITTER_EMAIL="$email" &#92;
  GIT_AUTHOR_DATE="$date" &#92;
  GIT_COMMITTER_DATE="$date" &#92;
  git commit -q -m "$msg"
}

echo "=== 1. Khoi tao repo CourtBook G07 (Iteration 3) ==="
mkdir -p server/tests .gitlab/merge_request_templates

cat &gt; .gitignore &lt;&lt; 'EOF'
node_modules/
.env
dist/
coverage/
EOF

cat &gt; .gitlab/merge_request_templates/Default.md &lt;&lt; 'EOF'
## Tom tat thay doi
- Lien ket Issue: Closes #&lt;id&gt; (hoac Related to #&lt;id&gt; neu la Bug)

## Cach kiem thu
- [ ] Da chay &#96;node --test&#96; xanh

## Checklist tu ra soat
- [ ] Khong lo secret / console.log / debugger
EOF

cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  return base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF

cat &gt; server/tests/booking.test.mjs &lt;&lt; 'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePrice, cancelBooking } from '../booking.mjs';

test('base price calculation works', () =&gt; {
  assert.equal(calculatePrice(120000, 14, 60), 120000);
});

test('missing booking returns 404', () =&gt; {
  assert.equal(cancelBooking(null, { id: 'u1', role: 'PLAYER' }, 180).status, 404);
});
EOF

git add .
commit_as "Dev A" "dev.a@example.com" "2026-10-01T09:00:00+07:00" "chore(repo): initialize CourtBook G07 iteration 3 baseline (#60)"

echo "=== 2. Ngay 2: Dev A lam nhanh feat/61-peak-surcharge va gop sach ==="
git checkout -q -b feat/61-peak-surcharge
cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  const isPeak = startHourVn &gt;= 17 &amp;&amp; startHourVn &lt;= 20;
  return isPeak ? Math.round(base * 1.2) : base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF

cat &gt;&gt; server/tests/booking.test.mjs &lt;&lt; 'EOF'

test('peak hour 17:00-20:59 adds 20 percent surcharge', () =&gt; {
  assert.equal(calculatePrice(120000, 18, 60), 144000);
});
EOF

node --test server/tests/booking.test.mjs &gt;/dev/null
git add server/booking.mjs server/tests/booking.test.mjs
commit_as "Dev A" "dev.a@example.com" "2026-10-02T14:30:00+07:00" "feat(pricing): add 20% peak-hour surcharge for 17:00-20:59 (#61)"

git checkout -q main
GIT_AUTHOR_NAME="Dev A" GIT_AUTHOR_EMAIL="dev.a@example.com" &#92;
GIT_COMMITTER_NAME="Dev A" GIT_COMMITTER_EMAIL="dev.a@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-02T16:00:00+07:00" GIT_COMMITTER_DATE="2026-10-02T16:00:00+07:00" &#92;
git merge --no-ff -q feat/61-peak-surcharge -m "Merge branch 'feat/61-peak-surcharge' into 'main' (Closes #61)"
git branch -d feat/61-peak-surcharge &gt;/dev/null

echo "=== 3. Ngay 3-4: Xung dot that giua Dev B (#62) va Dev C (#63) tren cancelBooking ==="
git checkout -q -b feat/62-cancel-cutoff
cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  const isPeak = startHourVn &gt;= 17 &amp;&amp; startHourVn &lt;= 20;
  return isPeak ? Math.round(base * 1.2) : base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  if (actor.role === 'PLAYER' &amp;&amp; minutesBeforeStart &lt; 120) {
    return { status: 422, code: 'TOO_LATE_TO_CANCEL' };
  }
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF
git add server/booking.mjs
commit_as "Dev B" "dev.b@example.com" "2026-10-03T11:00:00+07:00" "feat(booking): enforce 120-minute cancellation cutoff for players (#62)"

git checkout -q main
git checkout -q -b fix/63-idor-guard
cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  const isPeak = startHourVn &gt;= 17 &amp;&amp; startHourVn &lt;= 20;
  return isPeak ? Math.round(base * 1.2) : base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  if (actor.role !== 'STAFF' &amp;&amp; booking.playerId !== actor.id) {
    return { status: 403, code: 'FORBIDDEN' };
  }
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF
git add server/booking.mjs
cat &gt; server/tests/idor.test.mjs &lt;&lt; 'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { cancelBooking } from '../booking.mjs';

test('staff can cancel any booking while another player gets 403', () =&gt; {
  const b = { id: 'bk-9', playerId: 'player-a' };
  assert.equal(cancelBooking(b, { id: 'player-b', role: 'PLAYER' }, 180).status, 403);
  assert.equal(cancelBooking(b, { id: 'staff-1', role: 'STAFF' }, 10).status, 200);
});
EOF
git add server/tests/idor.test.mjs
commit_as "Dev C" "dev.c@example.com" "2026-10-03T15:00:00+07:00" "fix(security): block IDOR cancellation by non-owner players (#63)"

git checkout -q main
GIT_AUTHOR_NAME="Dev C" GIT_AUTHOR_EMAIL="dev.c@example.com" &#92;
GIT_COMMITTER_NAME="Dev C" GIT_COMMITTER_EMAIL="dev.c@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-04T09:30:00+07:00" GIT_COMMITTER_DATE="2026-10-04T09:30:00+07:00" &#92;
git merge --no-ff -q fix/63-idor-guard -m "Merge branch 'fix/63-idor-guard' into 'main' (Related to #63)"
git branch -d fix/63-idor-guard &gt;/dev/null

git checkout -q feat/62-cancel-cutoff
echo "-- Thu merge main vao feat/62-cancel-cutoff (ky vong conflict):"
if git merge main --no-edit 2&gt;&amp;1; then
  echo "Unexpected clean merge"
else
  echo "-- Da phat hien xung dot nhu ky vong; kiem tra git status -s:"
  git status -s
fi

echo "-- Giai xung dot binh tinh: giu Anti-IDOR (403) TRUOC moc huy 120 phut (422):"
cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  const isPeak = startHourVn &gt;= 17 &amp;&amp; startHourVn &lt;= 20;
  return isPeak ? Math.round(base * 1.2) : base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  if (actor.role !== 'STAFF' &amp;&amp; booking.playerId !== actor.id) {
    return { status: 403, code: 'FORBIDDEN' };
  }
  if (actor.role === 'PLAYER' &amp;&amp; minutesBeforeStart &lt; 120) {
    return { status: 422, code: 'TOO_LATE_TO_CANCEL' };
  }
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF

cat &gt;&gt; server/tests/booking.test.mjs &lt;&lt; 'EOF'

test('non-owner receives 403 before 120-min cutoff check', () =&gt; {
  const b = { id: 'bk-1', playerId: 'player-a' };
  assert.equal(cancelBooking(b, { id: 'player-b', role: 'PLAYER' }, 30).status, 403);
});

test('owner cancelling at 119 min gets 422 and at 120 min gets 200', () =&gt; {
  const b = { id: 'bk-1', playerId: 'player-a' };
  assert.equal(cancelBooking(b, { id: 'player-a', role: 'PLAYER' }, 119).status, 422);
  assert.equal(cancelBooking(b, { id: 'player-a', role: 'PLAYER' }, 120).status, 200);
});
EOF

git add server/booking.mjs server/tests/booking.test.mjs
commit_as "Dev B" "dev.b@example.com" "2026-10-04T11:15:00+07:00" "Merge branch 'main' into feat/62-cancel-cutoff"

git checkout -q main
GIT_AUTHOR_NAME="Dev B" GIT_AUTHOR_EMAIL="dev.b@example.com" &#92;
GIT_COMMITTER_NAME="Dev B" GIT_COMMITTER_EMAIL="dev.b@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-04T14:00:00+07:00" GIT_COMMITTER_DATE="2026-10-04T14:00:00+07:00" &#92;
git merge --no-ff -q feat/62-cancel-cutoff -m "Merge branch 'feat/62-cancel-cutoff' into 'main' (Closes #62)"
git branch -d feat/62-cancel-cutoff &gt;/dev/null

echo "=== 4. Ngay 5-6: Dev D squash-merge nhanh test/64 va don nhanh bang -D ==="
git checkout -q -b test/64-slot-summary
cat &gt; server/summary.mjs &lt;&lt; 'EOF'
export function formatSlotLabel(courtCode, startTime) {
  return &#96;&#36;{courtCode} @ &#36;{startTime}&#96;;
}
EOF
git add server/summary.mjs
commit_as "Dev D" "dev.d@example.com" "2026-10-05T10:00:00+07:00" "wip: start slot label helper"

cat &gt; server/summary.mjs &lt;&lt; 'EOF'
export function formatSlotLabel(courtCode, startTime, priceVnd) {
  return &#96;&#36;{courtCode} @ &#36;{startTime} (&#36;{priceVnd} VND)&#96;;
}
EOF
git add server/summary.mjs
commit_as "Dev D" "dev.d@example.com" "2026-10-05T15:00:00+07:00" "wip: include VND price"

cat &gt; server/tests/summary.test.mjs &lt;&lt; 'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { formatSlotLabel } from '../summary.mjs';

test('formatSlotLabel renders court, time and price', () =&gt; {
  assert.equal(formatSlotLabel('A1', '18:00', 144000), 'A1 @ 18:00 (144000 VND)');
});
EOF
git add server/tests/summary.test.mjs
commit_as "Dev D" "dev.d@example.com" "2026-10-06T09:00:00+07:00" "test(summary): add unit test for slot label (#64)"

git checkout -q main
git merge --squash -q test/64-slot-summary
commit_as "Dev D" "dev.d@example.com" "2026-10-06T10:30:00+07:00" "feat(summary): add slot label helper and unit tests (#64)"
echo "-- Thu xoa nhanh sau squash bang -d (se bao not fully merged):"
git branch -d test/64-slot-summary 2&gt;&amp;1 || true
echo "-- Xac nhan da gop va don sach bang -D:"
git branch -D test/64-slot-summary

echo "=== 5. Ngay 7: Revert an toan mot commit sai tren main (KHONG reset --hard) ==="
cat &gt; server/config.mjs &lt;&lt; 'EOF'
export const PEAK_SURCHARGE_RATE = 2.0; // BUG: nhap nham 200%
EOF
git add server/config.mjs
commit_as "Dev C" "dev.c@example.com" "2026-10-07T10:00:00+07:00" "chore(config): add peak surcharge constant (#65)"

BAD_SHA="$(git rev-parse --short HEAD)"
GIT_AUTHOR_NAME="Dev A" GIT_AUTHOR_EMAIL="dev.a@example.com" &#92;
GIT_COMMITTER_NAME="Dev A" GIT_COMMITTER_EMAIL="dev.a@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-07T11:00:00+07:00" GIT_COMMITTER_DATE="2026-10-07T11:00:00+07:00" &#92;
git revert --no-edit HEAD &gt;/dev/null
echo "-- Da git revert commit loi $BAD_SHA ma khong viet lai lich su chung."

echo "=== 6. Ngay 8: Gan Annotated Tag v0.3.0-iter3 &amp; Cherry-pick hotfix ==="
GIT_AUTHOR_NAME="Dev A" GIT_AUTHOR_EMAIL="dev.a@example.com" &#92;
GIT_COMMITTER_NAME="Dev A" GIT_COMMITTER_EMAIL="dev.a@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-08T17:00:00+07:00" GIT_COMMITTER_DATE="2026-10-08T17:00:00+07:00" &#92;
git tag -a v0.3.0-iter3 -m "CourtBook G07 Iteration 3 Demo Ready"

git checkout -q -b fix/66-null-actor-guard
cat &gt; server/booking.mjs &lt;&lt; 'EOF'
export function calculatePrice(pricePerHour, startHourVn, durationMinutes) {
  const base = Math.round((pricePerHour * durationMinutes) / 60);
  const isPeak = startHourVn &gt;= 17 &amp;&amp; startHourVn &lt;= 20;
  return isPeak ? Math.round(base * 1.2) : base;
}

export function cancelBooking(booking, actor, minutesBeforeStart) {
  if (!booking) return { status: 404, code: 'NOT_FOUND' };
  if (!actor || !actor.id) return { status: 401, code: 'UNAUTHORIZED' };
  if (actor.role !== 'STAFF' &amp;&amp; booking.playerId !== actor.id) {
    return { status: 403, code: 'FORBIDDEN' };
  }
  if (actor.role === 'PLAYER' &amp;&amp; minutesBeforeStart &lt; 120) {
    return { status: 422, code: 'TOO_LATE_TO_CANCEL' };
  }
  return { status: 200, code: 'CANCELLED', bookingId: booking.id };
}
EOF

cat &gt;&gt; server/tests/booking.test.mjs &lt;&lt; 'EOF'

test('missing actor returns 401 instead of throwing TypeError', () =&gt; {
  const b = { id: 'bk-1', playerId: 'player-a' };
  assert.equal(cancelBooking(b, null, 180).status, 401);
});
EOF

git add server/booking.mjs server/tests/booking.test.mjs
commit_as "Dev B" "dev.b@example.com" "2026-10-09T09:00:00+07:00" "fix(booking): guard null actor to avoid crash on cancel (#66)"
git diff main...HEAD &gt; "$BASE_DIR/mr-clean.diff"
HOTFIX_SHA="$(git rev-parse HEAD)"

git checkout -q main
GIT_AUTHOR_NAME="Dev B" GIT_AUTHOR_EMAIL="dev.b@example.com" &#92;
GIT_COMMITTER_NAME="Dev B" GIT_COMMITTER_EMAIL="dev.b@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-09T10:00:00+07:00" GIT_COMMITTER_DATE="2026-10-09T10:00:00+07:00" &#92;
git merge --no-ff -q fix/66-null-actor-guard -m "Merge branch 'fix/66-null-actor-guard' into 'main' (Related to #66)"

git checkout -q -b hotfix/66-iter3-demo v0.3.0-iter3
GIT_AUTHOR_NAME="Dev A" GIT_AUTHOR_EMAIL="dev.a@example.com" &#92;
GIT_COMMITTER_NAME="Dev A" GIT_COMMITTER_EMAIL="dev.a@example.com" &#92;
GIT_AUTHOR_DATE="2026-10-09T10:30:00+07:00" GIT_COMMITTER_DATE="2026-10-09T10:30:00+07:00" &#92;
git cherry-pick "$HOTFIX_SHA" &gt;/dev/null
echo "-- Da cherry-pick ban va #66 vao nhanh hotfix/66-iter3-demo tu tag v0.3.0-iter3."

echo "=== 7. Dem Ngay 9: Dev E tao nhanh loi fix-stuff (mr-dirty.diff) va push thang len main chua khoa ==="
git checkout -q main
git checkout -q -b fix-stuff
mkdir -p vendor
cat &gt; server/debug-helper.mjs &lt;&lt; 'EOF'
const JWT_SECRET = 'courtbook-hardcoded-prod-secret-999';
export function debugBooking(item) {
  console.log('DEBUG booking:', item);
  // TODO fix this later before demo
  debugger;
  return Boolean(JWT_SECRET &amp;&amp; item);
}
EOF
cat &gt; .gitlab-ci.yml &lt;&lt; 'EOF'
test_job:
  allow_failure: true
  script:
    - echo "skip tests"
EOF
git add server/debug-helper.mjs .gitlab-ci.yml
commit_as "Dev E" "dev.e@example.com" "2026-10-09T23:10:00+07:00" "update code"
git diff main...HEAD &gt; "$BASE_DIR/mr-dirty.diff"

git checkout -q main
echo "-- Canh bao: Dev E con push thang commit 'final update' (244 dong lockfile/vendor) len main chua khoa (khong MR):"
mkdir -p vendor
echo "// tiny note by Dev E" &gt;&gt; server/summary.mjs
printf '{"lockfileVersion":3,"packages":{&#92;n' &gt; package-lock.json
for i in $(seq 1 120); do
  printf '  "pkg-%03d":{"version":"1.0.0"},&#92;n' "$i" &gt;&gt; package-lock.json
done
printf '  "pkg-end":{"version":"1.0.0"}&#92;n}}&#92;n' &gt;&gt; package-lock.json
for i in $(seq 1 120); do
  printf '/* vendor minified line %03d */&#92;n' "$i" &gt;&gt; vendor/theme.min.js
done
git add server/summary.mjs package-lock.json vendor/theme.min.js
commit_as "Dev E" "dev.e@example.com" "2026-10-09T23:45:00+07:00" "final update"

echo "=== 8. Chay node --test tren main va in lich su + tag ==="
node --test --test-reporter=tap server/tests/booking.test.mjs server/tests/idor.test.mjs server/tests/summary.test.mjs | grep -E "^(ok |# (tests|pass|fail) )"
echo "-- Danh sach Annotated Tag:"
git tag -n
echo "-- Cay lich su Git (10 commit gan nhat tren main):"
git log --graph --oneline --decorate -n 10
echo "-- Xac nhan da xuat mr-dirty.diff va mr-clean.diff:"
wc -l "$BASE_DIR/mr-dirty.diff" "$BASE_DIR/mr-clean.diff" | sed "s|$BASE_DIR/||g"</code></pre>

<p>Chạy lệnh <code>bash 01-dien-tap-git-nhom.sh</code> (trong thư mục <code>lab-ch6/</code> của bạn, hoặc <code>bash chay/wdp301-d6-5-lab/01-dien-tap-git-nhom.sh</code> từ thư mục gốc) và quan sát kết quả chạy thật:</p>
<div class="out">=== 1. Khoi tao repo CourtBook G07 (Iteration 3) ===
=== 2. Ngay 2: Dev A lam nhanh feat/61-peak-surcharge va gop sach ===
=== 3. Ngay 3-4: Xung dot that giua Dev B (#62) va Dev C (#63) tren cancelBooking ===
-- Thu merge main vao feat/62-cancel-cutoff (ky vong conflict):
Auto-merging server/booking.mjs
CONFLICT (content): Merge conflict in server/booking.mjs
Automatic merge failed; fix conflicts and then commit the result.
-- Da phat hien xung dot nhu ky vong; kiem tra git status -s:
UU server/booking.mjs
A  server/tests/idor.test.mjs
-- Giai xung dot binh tinh: giu Anti-IDOR (403) TRUOC moc huy 120 phut (422):
=== 4. Ngay 5-6: Dev D squash-merge nhanh test/64 va don nhanh bang -D ===
Squash commit -- not updating HEAD
-- Thu xoa nhanh sau squash bang -d (se bao not fully merged):
error: the branch 'test/64-slot-summary' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D test/64-slot-summary'
hint: Disable this message with "git config set advice.forceDeleteBranch false"
-- Xac nhan da gop va don sach bang -D:
Deleted branch test/64-slot-summary (was 9152e17).
=== 5. Ngay 7: Revert an toan mot commit sai tren main (KHONG reset --hard) ===
-- Da git revert commit loi c599928 ma khong viet lai lich su chung.
=== 6. Ngay 8: Gan Annotated Tag v0.3.0-iter3 &amp; Cherry-pick hotfix ===
-- Da cherry-pick ban va #66 vao nhanh hotfix/66-iter3-demo tu tag v0.3.0-iter3.
=== 7. Dem Ngay 9: Dev E tao nhanh loi fix-stuff (mr-dirty.diff) va push thang len main chua khoa ===
-- Canh bao: Dev E con push thang commit 'final update' (244 dong lockfile/vendor) len main chua khoa (khong MR):
=== 8. Chay node --test tren main va in lich su + tag ===
ok 1 - base price calculation works
ok 2 - missing booking returns 404
ok 3 - peak hour 17:00-20:59 adds 20 percent surcharge
ok 4 - non-owner receives 403 before 120-min cutoff check
ok 5 - owner cancelling at 119 min gets 422 and at 120 min gets 200
ok 6 - missing actor returns 401 instead of throwing TypeError
ok 7 - staff can cancel any booking while another player gets 403
ok 8 - formatSlotLabel renders court, time and price
# tests 8
# pass 8
# fail 0
-- Danh sach Annotated Tag:
v0.3.0-iter3    CourtBook G07 Iteration 3 Demo Ready
-- Cay lich su Git (10 commit gan nhat tren main):
* 0d8c51c (HEAD -&gt; main) final update
*   c559ce6 Merge branch 'fix/66-null-actor-guard' into 'main' (Related to #66)
|&#92;  
| * 03c5fc2 (fix/66-null-actor-guard) fix(booking): guard null actor to avoid crash on cancel (#66)
|/  
* 35deaca (tag: v0.3.0-iter3) Revert "chore(config): add peak surcharge constant (#65)"
* c599928 chore(config): add peak surcharge constant (#65)
* dfdc528 feat(summary): add slot label helper and unit tests (#64)
*   d6d2bd2 Merge branch 'feat/62-cancel-cutoff' into 'main' (Closes #62)
|&#92;  
| *   6644580 Merge branch 'main' into feat/62-cancel-cutoff
| |&#92;  
| |/  
|/|   
* |   94f2e60 Merge branch 'fix/63-idor-guard' into 'main' (Related to #63)
|&#92; &#92;  
| * | b1693f3 fix(security): block IDOR cancellation by non-owner players (#63)
|/ /  
-- Xac nhan da xuat mr-dirty.diff va mr-clean.diff:
      23 mr-dirty.diff
      25 mr-clean.diff
      48 total</div>

<p><strong>Đọc kỹ 3 chi tiết quan trọng trong cây lịch sử Git vừa chạy ra:</strong></p>
<ul>
  <li><strong>Bug luôn dùng <code>Related to #id</code>, tuyệt đối không dùng <code>Closes #id</code>:</strong> Vì Issue <code>#63</code> và <code>#66</code> mang loại <code>bug</code> trong <code>iteration3-issues.json</code>, merge commit của chúng ghi <code>(Related to #63)</code> và <code>(Related to #66)</code> để QA kiểm lại trên <code>main</code> rồi mới đóng, trong khi Feature <code>#61</code> và <code>#62</code> mới dùng <code>(Closes #61)</code> / <code>(Closes #62)</code>.</li>
  <li><strong>Merge commit và Revert commit mặc định của Git được miễn luật Conventional Commits:</strong> Quan sát commit <code>6644580 Merge branch 'main' into feat/62-cancel-cutoff</code> (lời nhắn mặc định Git tạo khi giải xung đột) và <code>35deaca Revert "..."</code>. Quy ước <code>feat|fix|test|refactor|docs|style|chore</code> áp dụng cho commit thường của lập trình viên; các commit do Git tự sinh (<code>Merge branch ...</code>, <code>Revert "..."</code>) được <code>validateCommitMessage()</code> miễn rõ ràng.</li>
  <li><strong>Lỗi Dev E push thẳng lên <code>main</code> chưa khoá (<code>0d8c51c</code>):</strong> Ngoài nhánh bẩn <code>fix-stuff</code> chưa merge, vì Nhóm G07 chưa bật Branch Protection trước đêm Ngày 9 nên Dev E còn đẩy thẳng commit <code>"final update"</code> (244 dòng <code>package-lock.json</code> + <code>vendor/theme.min.js</code> + 1 dòng chú thích) <strong>trực tiếp lên <code>main</code> không qua MR</strong>. Script giữ <code>0d8c51c</code> ở <code>HEAD -&gt; main</code> để Mục kiểm #11 bắt trọn hành vi nhồi dòng; trong vận hành thật, nhóm lập tức hoàn tác bằng <code>git revert 0d8c51c</code> qua một MR sạch (tuyệt đối không <code>reset --hard</code> + <code>push --force</code>) và khoá ngay nhánh <code>main</code> tại <strong>Settings &rarr; Repository &rarr; Protected branches</strong> (<code>Allowed to push and merge: No one</code>) để GitLab chặn vĩnh viễn mọi cú push thẳng.</li>
</ul>

<p><strong>Tệp khởi đầu 2 — <code>iteration3-issues.json</code></strong> (dữ liệu Nhật ký Task/Issue Iteration 3 của Nhóm G07 dùng cho Mục kiểm #09 và #10):</p>
<pre><code class="language-json">{
  "iteration": "Iteration 3 (Sessions 31-42)",
  "project": "CourtBook — Group G07",
  "startDate": "2026-10-01",
  "totalDays": 10,
  "issues": [
    {
      "id": 61,
      "title": "Add 20% peak-hour surcharge (BR-02)",
      "type": "feature",
      "traceRef": "UC-03 / BR-02 / SCR-04",
      "assignee": "Dev A",
      "storyPoints": 5,
      "status": "Done",
      "completedDay": 2,
      "createdAt": "2026-10-01T09:10:00+07:00",
      "closedAt": "2026-10-02T16:05:00+07:00",
      "linkedMr": "!61",
      "mrMerged": true
    },
    {
      "id": 62,
      "title": "Enforce 120-min cancellation cutoff (BR-04)",
      "type": "feature",
      "traceRef": "UC-05 / BR-04 / SCR-05",
      "assignee": "Dev B",
      "storyPoints": 5,
      "status": "Done",
      "completedDay": 4,
      "createdAt": "2026-10-01T09:15:00+07:00",
      "closedAt": "2026-10-04T14:10:00+07:00",
      "linkedMr": "!62",
      "mrMerged": true
    },
    {
      "id": 63,
      "title": "Block IDOR cancellation by non-owner (BR-05)",
      "type": "bug",
      "traceRef": "UC-05 / BR-05 / SCR-05",
      "assignee": "Dev C",
      "storyPoints": 3,
      "status": "Done",
      "completedDay": 4,
      "createdAt": "2026-10-01T09:20:00+07:00",
      "closedAt": "2026-10-04T09:40:00+07:00",
      "linkedMr": "!63",
      "mrMerged": true
    },
    {
      "id": 64,
      "title": "Slot summary formatter &amp; unit tests",
      "type": "feature",
      "traceRef": "UC-03 / SCR-03",
      "assignee": "Dev D",
      "storyPoints": 3,
      "status": "Done",
      "completedDay": 6,
      "createdAt": "2026-10-01T09:25:00+07:00",
      "closedAt": "2026-10-06T10:40:00+07:00",
      "linkedMr": "!64",
      "mrMerged": true
    },
    {
      "id": 66,
      "title": "Guard null actor crash on cancel",
      "type": "bug",
      "traceRef": "UC-05 / BR-05 / SCR-05",
      "assignee": "Dev B",
      "storyPoints": 2,
      "status": "Done",
      "completedDay": 9,
      "createdAt": "2026-10-08T19:00:00+07:00",
      "closedAt": "2026-10-09T10:15:00+07:00",
      "linkedMr": "!66",
      "mrMerged": true
    },
    {
      "id": 67,
      "title": "Booking history filter by date range",
      "type": "feature",
      "traceRef": "UC-06 / SCR-06",
      "assignee": "Dev C",
      "storyPoints": 5,
      "status": "In Review",
      "completedDay": null,
      "createdAt": "2026-10-01T09:30:00+07:00",
      "closedAt": null,
      "linkedMr": "!67",
      "mrMerged": false
    },
    {
      "id": 68,
      "title": "Export court revenue report CSV",
      "type": "feature",
      "traceRef": "UC-07 / SCR-07",
      "assignee": "Dev E",
      "storyPoints": 5,
      "status": "Done",
      "completedDay": 10,
      "createdAt": "2026-10-09T23:40:00+07:00",
      "closedAt": "2026-10-09T23:43:00+07:00",
      "linkedMr": null,
      "mrMerged": false
    },
    {
      "id": 69,
      "title": "Mobile push reminder setup",
      "type": "feature",
      "traceRef": "UC-08 / SCR-08",
      "assignee": null,
      "storyPoints": 2,
      "status": "To Do",
      "completedDay": null,
      "createdAt": "2026-10-01T09:35:00+07:00",
      "closedAt": null,
      "linkedMr": null,
      "mrMerged": false
    }
  ]
}</code></pre>

<p><strong>Tệp khởi đầu 3 — <code>workflow-audit.loi.mjs</code></strong> (mã khởi đầu đầy đủ chứa cả 12 hàm lỗi cố ý — hãy tự sửa tệp này hoặc viết bản chuẩn <code>workflow-audit.chuan.mjs</code> để đưa cả 12 mục lên xanh):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/workflow-audit.loi.mjs
// Ma khoi dau cua Nhom G07 (CourtBook) — co tinh chua 12 loi quy trinh Chuong 6

import { execFileSync } from 'node:child_process';

// BUG 1: Cho qua ten nhanh lung tung (fix-stuff, dev-e-final), khong bat &lt;type&gt;/&lt;issue-id&gt;-&lt;slug&gt;
export function validateBranchName(branchName) {
  return {
    valid: typeof branchName === 'string' &amp;&amp; branchName.trim().length &gt;= 3,
    reason: 'OK',
  };
}

// BUG 2: Chap nhan commit message mo ho ("update code", "final update"), khong kiem Conventional Commits
export function validateCommitMessage(message) {
  return {
    valid: typeof message === 'string' &amp;&amp; message.trim().length &gt;= 4,
    reason: 'OK',
  };
}

// BUG 3: Chon git reset --hard + force-push tren main chung, dung -d mu quang sau squash, khong dung cherry-pick cho hotfix tu tag
export function selectRecoveryAction(scenario) {
  if (scenario === 'undo_pushed_commit_on_main') return 'git reset --hard HEAD~1 &amp;&amp; git push --force origin main';
  if (scenario === 'backport_hotfix_to_tag_branch') return 'git merge main';
  if (scenario === 'delete_local_branch_after_squash') return 'git branch -d feat/64-summary';
  return 'git status';
}

// BUG 4: Khong phat hien dau moc xung dot con sot (&lt;&lt;&lt;&lt;&lt;&lt;&lt; / ======= / &gt;&gt;&gt;&gt;&gt;&gt;&gt;) va chap nhan lightweight tag
export function auditConflictAndTag(fileContent, tagInfo) {
  const issues = [];
  if (!fileContent) issues.push('EMPTY_FILE');
  if (!tagInfo || !tagInfo.name) issues.push('MISSING_TAG_NAME');
  return { passed: issues.length === 0, issues };
}

// BUG 5: Khong kiem tra Closes #id (feature) vs Related to #id (bug), khong bat buoc cach test &amp; checklist
export function validateMrDescription(mr) {
  const errors = [];
  if (!mr || !mr.title || mr.title.trim().length &lt; 3) errors.push('MISSING_TITLE');
  return { valid: errors.length === 0, errors };
}

// BUG 6: Review Bot "mu" — khong quet secret, console.log, TODO vo chu, debugger hay thay doi .gitlab-ci.yml
export function scanGitDiff(_diffText) {
  return { findings: [], exitCode: 0 };
}

// BUG 7: Chap nhan "LGTM" mu va nhan xet cong kich ca nhan; khong yeu cau nhan [blocker]/[suggestion]/[nit]/[question]
export function auditReviewComment(comment) {
  return {
    constructive: typeof comment === 'string' &amp;&amp; comment.trim().length &gt;= 3,
    issues: [],
  };
}

// BUG 8: Khong bat allow_failure: true tren job test, thieu workflow: rules, va cho Developer push thang len main
export function auditCiAndProtection(ciConfig, protectionConfig) {
  const issues = [];
  if (!ciConfig || !ciConfig.stages) issues.push('MISSING_STAGES');
  if (!protectionConfig) issues.push('MISSING_PROTECTION');
  return { passed: issues.length === 0, issues };
}

// BUG 9: Nhat ky Task/Issue bo sot Issue khong co assignee, Issue Done thieu MR, va tao-dong o at trong 5 phut dem chot
export function auditIssuesLog(_issues) {
  return { flags: [] };
}

// BUG 10: Dinh bay "Trang thai Dua Hau" (Watermelon Status) — dem ca Issue In Review hoac Done chua merge MR vao Velocity &amp; Burndown
export function computeBurndownAndVelocity(dataset) {
  const totalSp = dataset.issues.reduce((sum, item) =&gt; sum + item.storyPoints, 0);
  const completedSp = dataset.issues
    .filter((item) =&gt; item.status === 'Done' || item.status === 'In Review')
    .reduce((sum, item) =&gt; sum + item.storyPoints, 0);

  const burndown = [];
  for (let day = 1; day &lt;= dataset.totalDays; day++) {
    const doneByDay = dataset.issues
      .filter((item) =&gt; item.completedDay &amp;&amp; item.completedDay &lt;= day)
      .reduce((sum, item) =&gt; sum + item.storyPoints, 0);
    burndown.push({
      day,
      ideal: Number((totalSp - (totalSp / dataset.totalDays) * day).toFixed(1)),
      actual: totalSp - doneByDay,
    });
  }
  return { totalSp, velocitySp: completedSp, burndown };
}

// BUG 11: Dem ca package-lock.json va vendor/*.min.js nen nham Dev E dong gop cao nhat, khong gan co bat thuong
export function auditGitContributions(repoDir) {
  const raw = execFileSync(
    'git',
    ['log', 'main', '--no-merges', '--format=@@@%aN|%aE|%ad', '--date=short', '--numstat'],
    { cwd: repoDir, encoding: 'utf8' }
  );

  const byAuthor = new Map();
  let current = null;
  for (const line of raw.split('&#92;n')) {
    if (line.startsWith('@@@')) {
      const [name, email, date] = line.slice(3).split('|');
      const key = &#96;&#36;{name} &lt;&#36;{email}&gt;&#96;;
      if (!byAuthor.has(key)) {
        byAuthor.set(key, { author: key, commits: 0, days: new Set(), rawAdded: 0, codeAdded: 0, flags: [] });
      }
      current = byAuthor.get(key);
      current.commits += 1;
      current.days.add(date);
    } else if (current &amp;&amp; /^&#92;d+&#92;s+&#92;d+&#92;s+/.test(line)) {
      const [addedStr] = line.trim().split(/&#92;s+/);
      const added = Number(addedStr) || 0;
      current.rawAdded += added;
      current.codeAdded += added;
    }
  }

  return [...byAuthor.values()]
    .map((x) =&gt; ({
      author: x.author,
      commits: x.commits,
      activeDays: x.days.size,
      rawAdded: x.rawAdded,
      codeAdded: x.codeAdded,
      flags: x.flags,
    }))
    .sort((a, b) =&gt; a.author.localeCompare(b.author));
}

// BUG 12: Khong kiem luat dong bang main T-24h, khong kiem khung 45 phut, khong kiem Owner/Deadline cua Retro, va khuyen im lang ganh team
export function auditReviewReadiness(_plan) {
  return { ready: true, issues: [] };
}</code></pre>

<p><strong>Tệp khởi đầu 4 — <code>chapter6-auditor.mjs</code></strong> (bộ kiểm toán tự động 12 mục chạy trực tiếp trên <code>repo-demo</code>, <code>mr-dirty.diff</code>, <code>mr-clean.diff</code> và <code>iteration3-issues.json</code>):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/chapter6-auditor.mjs
// Bo kiem toan 12 muc cho Lab Chuong 6 (chay tren ca ban loi va ban chuan)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_DIR = path.dirname(fileURLToPath(import.meta.url));

export function runChapter6Audit(impl, label) {
  const repoDir = path.join(BASE_DIR, 'repo-demo');
  const dirtyDiff = fs.readFileSync(path.join(BASE_DIR, 'mr-dirty.diff'), 'utf8');
  const cleanDiff = fs.readFileSync(path.join(BASE_DIR, 'mr-clean.diff'), 'utf8');
  const issuesDataset = JSON.parse(
    fs.readFileSync(path.join(BASE_DIR, 'iteration3-issues.json'), 'utf8')
  );

  const checks = [];
  const record = (num, title, passed, detail) =&gt; {
    checks.push({ num, title, passed, detail });
  };

  // #01 Branch naming
  const bGood = impl.validateBranchName('feat/61-peak-surcharge');
  const bBad1 = impl.validateBranchName('dev-e-final');
  const bBad2 = impl.validateBranchName('fix-stuff');
  record(
    '01',
    'Git Flow: Ten nhanh gan ma Issue (&lt;type&gt;/&lt;id&gt;-&lt;slug&gt;)',
    bGood.valid === true &amp;&amp; bBad1.valid === false &amp;&amp; bBad2.valid === false,
    &#96;good=&#36;{bGood.valid}, dev-e-final=&#36;{bBad1.valid}, fix-stuff=&#36;{bBad2.valid}&#96;
  );

  // #02 Conventional Commits (mien cho Merge/Revert mac dinh cua Git)
  const cGood = impl.validateCommitMessage('feat(pricing): add 20% peak surcharge (#61)');
  const cMerge = impl.validateCommitMessage("Merge branch 'main' into feat/62-cancel-cutoff");
  const cBad1 = impl.validateCommitMessage('update code');
  const cBad2 = impl.validateCommitMessage('feat(pricing): ' + 'a'.repeat(70) + ' (#61)');
  record(
    '02',
    'Git Flow: Conventional Commits + gioi han 72 ky tu + (#id) (mien Merge/Revert)',
    cGood.valid === true &amp;&amp; cMerge.valid === true &amp;&amp; cBad1.valid === false &amp;&amp; cBad2.valid === false,
    &#96;good=&#36;{cGood.valid}, mergeExempt=&#36;{cMerge.valid}, "update code"=&#36;{cBad1.valid}, &gt;72chars=&#36;{cBad2.valid}&#96;
  );

  // #03 Safe recovery commands
  const rUndo = impl.selectRecoveryAction('undo_pushed_commit_on_main');
  const rBackport = impl.selectRecoveryAction('backport_hotfix_to_tag_branch');
  const rSquashDel = impl.selectRecoveryAction('delete_local_branch_after_squash');
  record(
    '03',
    'Cuu ho Git: git revert (khong force-push), cherry-pick hotfix, -D sau squash',
    /git revert/.test(rUndo) &amp;&amp;
      !/--force|reset --hard/.test(rUndo) &amp;&amp;
      /git cherry-pick/.test(rBackport) &amp;&amp;
      /git branch -D/.test(rSquashDel),
    &#96;undo="&#36;{rUndo}" | hotfix="&#36;{rBackport}" | postSquash="&#36;{rSquashDel}"&#96;
  );

  // #04 Conflict markers &amp; annotated tag
  const conflictSample = '&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD&#92;nconst x = 1;&#92;n=======&#92;nconst x = 2;&#92;n&gt;&gt;&gt;&gt;&gt;&gt;&gt; main&#92;n';
  const cleanCode = 'export const x = 2;&#92;n';
  const cfBad = impl.auditConflictAndTag(conflictSample, { name: 'iter3', type: 'lightweight', message: '' });
  const cfGood = impl.auditConflictAndTag(cleanCode, {
    name: 'v0.3.0-iter3',
    type: 'annotated',
    message: 'CourtBook G07 Iteration 3 Demo Ready',
  });
  record(
    '04',
    'Giai xung dot &amp; Annotated Tag: chan dau moc &lt;&lt;&lt;&lt;&lt;&lt;&lt; va bat tag SemVer co chu thich',
    cfBad.passed === false &amp;&amp; cfGood.passed === true,
    &#96;badPassed=&#36;{cfBad.passed} (&#36;{cfBad.issues.join(',') || 'none'}), goodPassed=&#36;{cfGood.passed}&#96;
  );

  // #05 MR description template (Closes vs Related to)
  const mrBugAutoClose = impl.validateMrDescription({
    title: 'Fix IDOR cancel guard',
    issueType: 'bug',
    description: 'Closes #63&#92;n## How to test&#92;n- run node --test&#92;n- [x] Self reviewed',
  });
  const mrBugGood = impl.validateMrDescription({
    title: 'Fix IDOR cancel guard for non-owner',
    issueType: 'bug',
    description: 'Related to #63&#92;n## How to test&#92;n- run node --test&#92;n- [x] Self reviewed',
  });
  const mrFeatGood = impl.validateMrDescription({
    title: 'Add 20% peak-hour surcharge rule',
    issueType: 'feature',
    description: 'Closes #61&#92;n## How to test&#92;n- run node --test&#92;n- [x] Self reviewed',
  });
  record(
    '05',
    'Mo ta MR: Feature dung Closes #id, Bug dung Related to #id + Cach test + Checklist',
    mrBugAutoClose.valid === false &amp;&amp; mrBugGood.valid === true &amp;&amp; mrFeatGood.valid === true,
    &#96;bugCloses=&#36;{mrBugAutoClose.valid}, bugRelated=&#36;{mrBugGood.valid}, featCloses=&#36;{mrFeatGood.valid}&#96;
  );

  // #06 Review Bot on real Git diffs (CI_CONFIG_MODIFIED = warn de khong khoa vinh vien MR sua CI hop le)
  const dirtyScan = impl.scanGitDiff(dirtyDiff);
  const cleanScan = impl.scanGitDiff(cleanDiff);
  const ciOnlyDiff = '+++ b/.gitlab-ci.yml&#92;n@@ -1,2 +1,3 @@&#92;n stages:&#92;n+  - build&#92;n';
  const ciOnlyScan = impl.scanGitDiff(ciOnlyDiff);
  const dirtyRules = new Set(dirtyScan.findings.map((f) =&gt; f.rule));
  const ciFinding = dirtyScan.findings.find((f) =&gt; f.rule === 'CI_CONFIG_MODIFIED');
  const caughtAll =
    dirtyScan.exitCode === 1 &amp;&amp;
    dirtyRules.has('NO_HARDCODED_SECRET') &amp;&amp;
    dirtyRules.has('NO_CONSOLE_LOG') &amp;&amp;
    dirtyRules.has('NO_UNTRACKED_TODO') &amp;&amp;
    dirtyRules.has('NO_DEBUGGER') &amp;&amp;
    dirtyRules.has('NO_CI_ALLOW_FAILURE') &amp;&amp;
    ciFinding?.severity === 'warn' &amp;&amp;
    ciOnlyScan.exitCode === 0 &amp;&amp;
    ciOnlyScan.findings.some((f) =&gt; f.rule === 'CI_CONFIG_MODIFIED' &amp;&amp; f.severity === 'warn') &amp;&amp;
    cleanScan.exitCode === 0 &amp;&amp;
    cleanScan.findings.length === 0;
  record(
    '06',
    'Review Bot quet diff that: chan secret/console.log/debugger/allow_failure &amp; canh bao warn sua .gitlab-ci.yml',
    caughtAll,
    &#96;dirtyExit=&#36;{dirtyScan.exitCode} ciSeverity=&#36;{ciFinding?.severity || 'none'} ciOnlyExit=&#36;{ciOnlyScan.exitCode} rules=[&#36;{[...dirtyRules].join(',')}], cleanExit=&#36;{cleanScan.exitCode}&#96;
  );

  // #07 Constructive review comment
  const rvBlind = impl.auditReviewComment('LGTM');
  const rvRude = impl.auditReviewComment('Code viet te qua, viet lai di');
  const rvGood = impl.auditReviewComment(
    '[blocker] Please verify booking.playerId === req.user.sub before the 120-min check to avoid leaking booking status via 422.'
  );
  record(
    '07',
    'Code Review van minh: chan LGTM mu &amp; cong kich ca nhan, bat nhan + ly do cu the',
    rvBlind.constructive === false &amp;&amp; rvRude.constructive === false &amp;&amp; rvGood.constructive === true,
    &#96;LGTM=&#36;{rvBlind.constructive}, rude=&#36;{rvRude.constructive}, good=&#36;{rvGood.constructive}&#96;
  );

  // #08 CI YAML &amp; 4-layer Branch Protection
  const ciBad = impl.auditCiAndProtection(
    { hasWorkflowRules: false, stages: ['test'], testAllowFailure: true, usesNpmCiCache: false },
    { allowedToPush: 'Developers + Maintainers', allowForcePush: true, pipelinesMustSucceed: false, allThreadsMustBeResolved: false }
  );
  const ciGood = impl.auditCiAndProtection(
    { hasWorkflowRules: true, stages: ['lint', 'test'], testAllowFailure: false, usesNpmCiCache: true },
    { allowedToPush: 'No one', allowForcePush: false, pipelinesMustSucceed: true, allThreadsMustBeResolved: true }
  );
  record(
    '08',
    'GitLab CI &amp; Branch Protection: workflow rules, cache, chan allow_failure va push thang main',
    ciBad.passed === false &amp;&amp; ciGood.passed === true,
    &#96;badPassed=&#36;{ciBad.passed} (&#36;{ciBad.issues.length} issues), goodPassed=&#36;{ciGood.passed}&#96;
  );

  // #09 Tasks/Issues Log audit
  const logAudit = impl.auditIssuesLog(issuesDataset.issues);
  const flagKeys = new Set(logAudit.flags.map((f) =&gt; &#96;&#36;{f.id}:&#36;{f.code}&#96;));
  const caughtLogIssues =
    flagKeys.has('68:DONE_WITHOUT_MERGED_MR') &amp;&amp;
    flagKeys.has('68:SUSPICIOUS_LAST_MINUTE_CLOSE') &amp;&amp;
    flagKeys.has('69:UNASSIGNED_ISSUE');
  record(
    '09',
    'Nhat ky Task/Issue: bat Issue #69 thieu Assignee va #68 Done khong MR / dong gap 3 phut',
    caughtLogIssues,
    &#96;flags=[&#36;{[...flagKeys].join(', ') || 'none'}]&#96;
  );

  // #10 Burndown &amp; Velocity (anti-Watermelon status)
  const bv = impl.computeBurndownAndVelocity(issuesDataset);
  const day10 = bv.burndown[bv.burndown.length - 1];
  const bvOk = bv.totalSp === 30 &amp;&amp; bv.velocitySp === 18 &amp;&amp; day10.actual === 12;
  record(
    '10',
    'Burndown &amp; Velocity: chi dem SP dat DoD (MR da merge = 18/30 SP), chong Trang thai Dua Hau',
    bvOk,
    &#96;totalSp=&#36;{bv.totalSp}, velocitySp=&#36;{bv.velocitySp}, day10Remaining=&#36;{day10.actual}&#96;
  );

  // #11 Git log --numstat contribution audit
  const contribs = impl.auditGitContributions(repoDir);
  const devE = contribs.find((c) =&gt; c.author.includes('Dev E'));
  const devA = contribs.find((c) =&gt; c.author.includes('Dev A'));
  const contribOk =
    Boolean(devE &amp;&amp; devA) &amp;&amp;
    devE.rawAdded &gt;= 200 &amp;&amp;
    devE.codeAdded &lt;= 5 &amp;&amp;
    devE.flags.includes('NOISE_INFLATION') &amp;&amp;
    devE.flags.includes('SINGLE_DAY_ONLY') &amp;&amp;
    devA.codeAdded &gt;= 15 &amp;&amp;
    devA.flags.length === 0;
  record(
    '11',
    'Kiem toan dong gop git log --numstat: loc package-lock/vendor, bat Dev E nhoi dong dem chot',
    contribOk,
    &#96;DevA(raw=&#36;{devA?.rawAdded},code=&#36;{devA?.codeAdded}) | DevE(raw=&#36;{devE?.rawAdded},code=&#36;{devE?.codeAdded},flags=&#36;{devE?.flags.join(',') || 'none'})&#96;
  );

  // #12 45-min Review Readiness, Retro &amp; Escalation policy
  const planBad = impl.auditReviewReadiness({
    freezeHoursBeforeReview: 2,
    agendaMinutes: [{ section: 'Demo', minutes: 55 }],
    hasBackupVideo: false,
    hasSeededDemoAccounts: false,
    retroActions: [{ action: 'Code tot hon', owner: null, dueDate: null }],
    inactiveMemberPolicy: 'stay_silent_and_carry_until_week_9',
  });
  const planGood = impl.auditReviewReadiness({
    freezeHoursBeforeReview: 24,
    agendaMinutes: [
      { section: 'Intro &amp; Architecture', minutes: 5 },
      { section: 'Live Business-Flow Demo', minutes: 18 },
      { section: 'GitLab Logs, Tests &amp; LOC Evidence', minutes: 7 },
      { section: 'QA', minutes: 15 },
    ],
    hasBackupVideo: true,
    hasSeededDemoAccounts: true,
    retroActions: [
      { action: 'Run node --test and review-bot.mjs before every MR', owner: 'Dev A', dueDate: '2026-10-12' },
      { action: 'Sync 3-line stand-up daily by 21:00 on Discord', owner: 'Dev D', dueDate: '2026-10-12' },
    ],
    inactiveMemberPolicy: 'escalate_4_steps_with_git_evidence_early',
  });
  record(
    '12',
    'San sang Review 45 phut, Retro (Owner+Han) &amp; Thang xu ly dong doi 4 buoc',
    planBad.ready === false &amp;&amp; planGood.ready === true,
    &#96;badReady=&#36;{planBad.ready} (&#36;{planBad.issues.length} issues), goodReady=&#36;{planGood.ready}&#96;
  );

  console.log(&#96;=== KIEM TOAN CHUONG 6 — &#36;{label} ===&#96;);
  let passCount = 0;
  for (const c of checks) {
    if (c.passed) passCount += 1;
    console.log(&#96;[&#36;{c.passed ? 'PASS' : 'FAIL'}] #&#36;{c.num} &#36;{c.title} -&gt; &#36;{c.detail}&#96;);
  }
  console.log(&#96;TONG KET: &#36;{passCount}/&#36;{checks.length} PASS (&#36;{checks.length - passCount} FAIL)&#96;);
  return { passCount, total: checks.length, bv, contribs };
}</code></pre>

<p><strong>Tệp khởi đầu 5 — <code>02-kiem-toan-ban-loi.mjs</code></strong> (tệp chạy kiểm toán trên bản khởi đầu — chạy <code>node 02-kiem-toan-ban-loi.mjs</code> để thấy cả 12 mục báo ĐỎ):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/02-kiem-toan-ban-loi.mjs
// Chay bo kiem toan Chuong 6 tren ma khoi dau (ky vong 0/12 PASS)

import * as buggyImpl from './workflow-audit.loi.mjs';
import { runChapter6Audit } from './chapter6-auditor.mjs';

runChapter6Audit(buggyImpl, 'BAN KHOI DAU (LOI)');</code></pre>
<div class="out">=== KIEM TOAN CHUONG 6 — BAN KHOI DAU (LOI) ===
[FAIL] #01 Git Flow: Ten nhanh gan ma Issue (&lt;type&gt;/&lt;id&gt;-&lt;slug&gt;) -&gt; good=true, dev-e-final=true, fix-stuff=true
[FAIL] #02 Git Flow: Conventional Commits + gioi han 72 ky tu + (#id) (mien Merge/Revert) -&gt; good=true, mergeExempt=true, "update code"=true, &gt;72chars=true
[FAIL] #03 Cuu ho Git: git revert (khong force-push), cherry-pick hotfix, -D sau squash -&gt; undo="git reset --hard HEAD~1 &amp;&amp; git push --force origin main" | hotfix="git merge main" | postSquash="git branch -d feat/64-summary"
[FAIL] #04 Giai xung dot &amp; Annotated Tag: chan dau moc &lt;&lt;&lt;&lt;&lt;&lt;&lt; va bat tag SemVer co chu thich -&gt; badPassed=true (none), goodPassed=true
[FAIL] #05 Mo ta MR: Feature dung Closes #id, Bug dung Related to #id + Cach test + Checklist -&gt; bugCloses=true, bugRelated=true, featCloses=true
[FAIL] #06 Review Bot quet diff that: chan secret/console.log/debugger/allow_failure &amp; canh bao warn sua .gitlab-ci.yml -&gt; dirtyExit=0 ciSeverity=none ciOnlyExit=0 rules=[], cleanExit=0
[FAIL] #07 Code Review van minh: chan LGTM mu &amp; cong kich ca nhan, bat nhan + ly do cu the -&gt; LGTM=true, rude=true, good=true
[FAIL] #08 GitLab CI &amp; Branch Protection: workflow rules, cache, chan allow_failure va push thang main -&gt; badPassed=true (0 issues), goodPassed=true
[FAIL] #09 Nhat ky Task/Issue: bat Issue #69 thieu Assignee va #68 Done khong MR / dong gap 3 phut -&gt; flags=[none]
[FAIL] #10 Burndown &amp; Velocity: chi dem SP dat DoD (MR da merge = 18/30 SP), chong Trang thai Dua Hau -&gt; totalSp=30, velocitySp=28, day10Remaining=7
[FAIL] #11 Kiem toan dong gop git log --numstat: loc package-lock/vendor, bat Dev E nhoi dong dem chot -&gt; DevA(raw=38,code=38) | DevE(raw=244,code=244,flags=none)
[FAIL] #12 San sang Review 45 phut, Retro (Owner+Han) &amp; Thang xu ly dong doi 4 buoc -&gt; badReady=true (0 issues), goodReady=true
TONG KET: 0/12 PASS (12 FAIL)</div>

<div class="callout danger"><p><strong>Góc kẻ xấu &amp; sự cố thực tế — Quy trình Git/MR lỏng lẻo bị lợi dụng hoặc gây tai nạn thế nào:</strong></p>
<ul>
  <li><strong>Lộ bí mật (secret) ngay trên nhánh chưa merge &amp; tai nạn push thẳng <code>main</code>:</strong> Dù Dev E chưa hề merge nhánh <code>fix-stuff</code> vào <code>main</code>, ngay khoảnh khắc đẩy một nhánh chứa <code>JWT_SECRET</code> hay chuỗi kết nối MongoDB Atlas lên GitLab, bot quét tự động hoặc bất kỳ ai có quyền đọc kho đều lấy được — và xoá tệp ở commit sau KHÔNG xoá nó khỏi lịch sử Git (phải đổi <em>rotate</em> khoá ngay lập tức rồi mới dọn lịch sử; xem <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3 — Gỡ bí mật bị lộ khỏi lịch sử</a>). Song song đó, để hở <code>main</code> không khoá đã cho phép Dev E đẩy thẳng commit <code>0d8c51c final update</code> lên <code>main</code> mà không mở MR — đây chính là lý do phải bật <code>Allowed to push and merge: No one</code> ngay từ đầu Iteration 1.</li>
  <li><strong>Vượt chốt CI âm thầm bằng cách sửa <code>.gitlab-ci.yml</code> (và vì sao Bot KHÔNG THỂ "bịt kín" một mình):</strong> Nếu nhóm bật <code>Pipelines must succeed</code> nhưng không soát kỹ các thay đổi trên <code>.gitlab-ci.yml</code>, một thành viên làm ẩu (hoặc kẻ xấu) có thể chèn <code>allow_failure: true</code> vào job test — hoặc xoá luôn job test/bot — để pipeline hiện xanh giả trong khi test đang vỡ! Hãy ghi nhớ hai thực tế kỹ thuật then chốt: (1) quy tắc <code>CI_CONFIG_MODIFIED</code> trong Review Bot BẮT BUỘC đặt mức <code>severity: 'warn'</code> (KHÔNG đặt <code>'error'</code>), vì nếu để <code>'error'</code> đi cùng <code>Pipelines must succeed</code> thì mọi MR thêm hay sửa <code>.gitlab-ci.yml</code> hợp lệ sẽ đỏ mãi và không bao giờ merge được; (2) bot chạy trong CI <strong>không thể bịt kín</strong> kẽ hở sửa CI, vì pipeline của chính MR đó đang chạy theo tệp <code>.gitlab-ci.yml</code> đã bị sửa (nên kẻ xấu có thể gỡ luôn bước chạy bot!). Do đó, Review Bot chỉ là <strong>tín hiệu cảnh báo sớm</strong>; <strong>chốt bảo mật thật sự là con người (Maintainer) đọc kỹ diff</strong> mỗi khi thấy thay đổi trên <code>.gitlab-ci.yml</code> (kết hợp <code>Allowed to merge: Maintainers</code> và <code>CODEOWNERS</code> khi có).</li>
  <li><strong>Thổi phồng dòng mã &amp; giả mạo tác giả commit:</strong> Nhồi <code>package-lock.json</code> hoặc thư viện nén <code>vendor/</code> dễ làm số dòng cộng tăng vọt hàng trăm dòng chỉ sau một đêm; còn đổi <code>git config user.email</code> sang email của bạn cùng nhóm cho phép một người mạo danh commit của người khác. Phòng chặn bằng kiểm toán lọc nhiễu, kiểm tra tác giả trên GitLab MR, ký commit bằng khoá SSH (<a href="/courses/git/learn?lessonSlug=git-12-2-ky-commit">Git 12.2</a>) và hỏi đáp cá nhân trực tiếp.</li>
</ul></div>

<h3>4. Gợi ý theo 3 bậc — chỉ đọc bậc sau khi bị kẹt</h3>
<p>Hãy tự tay sửa toàn bộ 12 lỗi trong <code>workflow-audit.loi.mjs</code> trước. Kẹt hướng đi mới đọc Bậc 1, vướng bẫy tinh vi đọc Bậc 2, và chỉ đọc Bậc 3 khi cần đối chiếu regex hoặc cách phân tích output Git:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 &middot; Hướng nghĩ</span><span class="lz-v">Chia 12 hàm thành 3 cụm rạch ròi: (1) Vệ sinh Git (regex tên nhánh/commit + bảng chọn lệnh cứu hộ an toàn + kiểm dấu mốc xung đột và thẻ SemVer có chú thích), (2) Cổng chất lượng MR &amp; CI (phân biệt <code>Closes</code> với <code>Related to</code> + bộ đọc diff theo dòng bám theo <code>+++ b/&lt;file&gt;</code> và <code>@@ ... +line @@</code> + kiểm giọng điệu/nhãn review + các cờ kiểm cấu hình CI/Branch Protection), và (3) Vận hành Iteration (kiểm timestamp &amp; MR của Issue + lọc đúng tập <code>status === 'Done' &amp;&amp; mrMerged === true</code> + regex lọc tệp rác trên <code>git log --numstat</code> + kiểm khung 45 phút).</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 &middot; Khoanh vùng bẫy</span><span class="lz-v">Mục #05 phải từ chối <code>Closes #63</code> ngay khi <code>issueType === 'bug'</code> (Bug bắt buộc dùng <code>Related to #id</code> để QA kiểm lại trước). Mục #06 phải kiểm <code>+++ b/.gitlab-ci.yml</code> TRƯỚC khi quét các dòng thêm mới và phát <code>CI_CONFIG_MODIFIED</code> ở mức <code>severity: 'warn'</code> (KHÔNG phải <code>'error'</code> để MR sửa CI sạch vẫn trả <code>exitCode: 0</code>), đồng thời chặn <code>allow_failure: true</code>, secret, <code>console.log</code> và <code>debugger</code> chỉ trên dòng bắt đầu bằng đúng một dấu <code>+</code> (bỏ qua dòng header <code>+++</code> và dòng xoá <code>-</code>). Mục #10 phải dùng CÙNG tập <code>doneMerged</code> cho cả <code>velocitySp</code> lẫn vòng lặp <code>burndown</code>, nếu không Issue <code>#68</code> (<code>Done</code> nhưng <code>mrMerged: false</code>) sẽ lọt vào số dư Ngày 10!</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 &middot; Gần lời giải</span><span class="lz-v">Với Mục #11, chạy lệnh <code>git log main --no-merges --format='@@@%aN|%aE|%ad' --date=short --numstat</code> (luôn đặt tham số <code>--format</code> trong dấu nháy đơn trên shell để dấu <code>|</code> không bị hiểu nhầm là ống pipe; khi truyền mảng tham số qua <code>execFileSync('git', [...])</code> trong Node thì không qua shell); tách từng dòng numstat thành <code>[added, deleted, ...pathParts]</code>, luôn cộng vào <code>rawAdded</code>, nhưng chỉ cộng vào <code>codeAdded</code> khi <code>!/(package-lock&#92;.json|yarn&#92;.lock|pnpm-lock&#92;.yaml|^vendor&#92;/|^dist&#92;/|^build&#92;/|&#92;.min&#92;.(js|css)&#36;|&#92;.(png|jpg|jpeg|webp|svg|ico)&#36;)/i.test(filePath)</code>. Gắn cờ <code>NOISE_INFLATION</code> khi <code>rawAdded &gt;= 50 &amp;&amp; codeAdded &lt; rawAdded * 0.2</code>.</span></div>
</div>

<h3>5. Rubric chấm điểm (thang 10) — tự chấm như giảng viên</h3>
<p>Trước khi xem lời giải tham khảo hoặc gắn thẻ hoàn thành Mốc 6, hãy tự chấm công tâm theo bảng 10 điểm dưới đây. Lưu ý: đây là rubric tự kiểm cho bài Lab 6; tiêu chí chấm chính thức ở On-going Assessment / Thuyết trình cuối kỳ và bảng quy đổi LOC do giảng viên lớp bạn quy định.</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Tối đa</th><th>Đạt trọn điểm</th><th>Đạt một phần</th><th>Không đạt (0)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Git Flow nhóm &amp; Cứu hộ an toàn (Mục 1–4 + Demo 01)</strong></td><td>2,5</td><td>Nhánh gắn mã Issue, Conventional Commits (&le; 72 ký tự + <code>#id</code>), giải xung đột sạch kèm test xanh, dọn nhánh sau squash (<code>-D</code>), <code>git revert</code> an toàn, thẻ SemVer có chú thích và vá nóng <code>cherry-pick</code>.</td><td>Nhánh và commit đúng luật nhưng bỏ qua kiểm dấu mốc xung đột hoặc dùng thẻ nhẹ không chú thích.</td><td>Đẩy thẳng vào <code>main</code>, còn sót <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> hoặc xúi dùng <code>push --force</code>.</td></tr>
    <tr><td><strong>2. Mẫu MR &amp; Review Bot tự động (Mục 5–6)</strong></td><td>2,0</td><td>Áp <code>Closes #id</code> cho feature, <code>Related to #id</code> cho bug + cách test + checklist; Review Bot chặn (<code>error</code>) secret, <code>console.log</code>, <code>debugger</code>, <code>allow_failure: true</code> và phát cảnh báo (<code>warn</code>) cho <code>TODO</code> vô chủ cùng thay đổi trên <code>.gitlab-ci.yml</code> để Maintainer soát mà không khoá chết CI.</td><td>Chỉ kiểm tiêu đề MR cơ bản, chỉ quét được 2–3 mẫu lỗi, hoặc đặt nhầm <code>CI_CONFIG_MODIFIED</code> thành <code>error</code> gây đỏ mãi.</td><td>Mô tả MR rỗng hoặc Review Bot mù luôn trả <code>exitCode=0</code>.</td></tr>
    <tr><td><strong>3. Review văn minh, CI &amp; Branch Protection (Mục 7–8)</strong></td><td>1,5</td><td>Chặn <code>LGTM</code> mù và lời công kích; yêu cầu gắn nhãn + lý do; kiểm đủ <code>workflow: rules</code>, <code>lint+test</code>, cache, <code>allow_failure: false</code> và 4 tầng khoá GitLab.</td><td>Có <code>.gitlab-ci.yml</code> nhưng để chạy nhân đôi pipeline hoặc còn cho push thẳng <code>main</code>.</td><td>Không có chốt CI, không khoá <code>main</code> hoặc duyệt mù toàn bộ MR.</td></tr>
    <tr><td><strong>4. Nhật ký Issue, Burndown thật &amp; Kiểm toán Git (Mục 9–11)</strong></td><td>2,5</td><td>Bắt Issue thiếu Assignee/MR/đóng gấp 3 phút; tính đúng Velocity DoD (<code>18/30 SP</code>); lọc rác lockfile/vendor từ <code>git log --numstat</code> và gắn cờ <code>NOISE_INFLATION</code> trung thực.</td><td>Tính đúng Velocity nhưng quên lọc <code>package-lock.json</code> khi đếm dòng Git.</td><td>Bảng "Dưa Hấu" hoặc đánh giá đồng đội hoàn toàn theo số dòng thô.</td></tr>
    <tr><td><strong>5. Kế hoạch Review 45′, Retro &amp; Gói Mốc 6 (Mục 12 + Demo 04)</strong></td><td>1,5</td><td>Đóng băng <code>main</code> T-24h, lịch 45 phút có Q&amp;A + phương án dự phòng, 1–3 hành động Retro có Owner/Hạn, thang leo thang 4 bước, 8/8 <code>node:test</code> xanh và đủ hồ sơ gắn thẻ <code>m6-git-mr-iteration-v1.0</code>.</td><td>Có khung demo nhưng thiếu Owner/Hạn cho Retro hoặc thiếu video dự phòng.</td><td>Không diễn tập, không có biên bản họp, hoặc giấu đồng đội không làm tới tuần 9.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy <code>git push --force</code> lên <code>main</code> chung, duyệt MR bằng đúng bốn chữ <code>"LGTM"</code>, hoặc ghi <code>Closes #id</code> trên MR sửa Bug.</strong> Ba thói quen này gây ra những khủng hoảng nhóm nặng nhất ở WDP301. Thứ nhất, force-push lên <code>main</code> viết lại mã hash mà cả 4 thành viên kia đang dựa vào — trên nhánh chung luôn hoàn tác bằng <code>git revert</code> (chỉ dùng <code>--force-with-lease</code> trên nhánh riêng của chính bạn). Thứ hai, gõ <code>"LGTM"</code> cho qua mà không đọc diff sẽ để lọt secret, lỗi IDOR và test hỏng vào <code>main</code> ngay sát giờ chấm — tới phần Q&amp;A giảng viên hỏi ngược lại người bấm duyệt sẽ cứng họng! Thứ ba, ghi <code>Closes #63</code> trên MR sửa Bug làm GitLab đóng luôn Bug ngay lúc merge trước khi QA kịp kiểm lại trên <code>main</code>; luôn dùng <code>Related to #63</code> kèm nhãn <code>status::ready-for-retest</code> cho Bug, chỉ dùng <code>Closes #id</code> cho Feature/Task.</p></div>

<h3>6. 🛠 Mốc dự án 6: Áp chuẩn Git Flow, MR/CI &amp; Review Iteration vào đề tài của chính bạn</h3>
<p>Bây giờ hãy áp trọn cả ba trụ cột Chương 6 vào <strong>đề tài dự án xuyên suốt bạn đã đăng ký ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a></strong> (xây tiếp trên tính năng lõi và bộ test từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Mốc dự án 5</a>). Bảng sau chỉ rõ Mốc 6 ứng với từng đề tài trong 6 đề gợi ý và Ô tự chọn #7:</p>

<table>
  <thead>
    <tr><th>#</th><th>Đề tài bạn đăng ký (Bài 0.7)</th><th>Nhánh gắn Issue &amp; Diễn tập xung đột (6.2)</th><th>Trọng tâm MR Review &amp; Cổng CI (6.3)</th><th>Review Iteration 3 (45′) &amp; Bằng chứng (6.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>Đặt lịch phòng khám</strong> <em>(mẫu bài dạy)</em></td><td><code>feat/61-slot-conflict</code> + <code>fix/62-cancel-idor</code>; diễn tập xung đột trên <code>appointment.service.mjs</code>; gắn thẻ <code>v0.3.0-iter3</code>.</td><td>Review Bot chặn lộ <code>MONGO_URI</code>/<code>JWT_SECRET</code>; <code>.gitlab-ci.yml</code> chạy ESLint + <code>node --test</code> trên mọi MR.</td><td>Demo luồng Bệnh nhân đặt lịch + Bác sĩ xem lịch + huỷ mốc 120 phút; trình Tasks/Issues Log &amp; Burndown (SP đã merge).</td></tr>
    <tr><td><strong>2</strong></td><td><strong>Bán vé sự kiện</strong></td><td><code>feat/61-seat-lock</code> + <code>fix/62-voucher-limit</code>; squash nhánh UI + dọn bằng <code>-D</code>; cắt nhánh hotfix từ thẻ.</td><td>Mẫu MR bắt buộc bằng chứng test tương tranh; Reviewer soi kỹ trừ tồn kho nguyên tử &amp; Anti-IDOR.</td><td>Demo 45 phút hai người mua tranh chiếc ghế cuối; trình báo cáo Git lọc nhiễu + hành động Retro cho Final Iteration.</td></tr>
    <tr><td><strong>3</strong></td><td><strong>Đặt phòng homestay</strong></td><td><code>feat/61-date-overlap</code> + <code>fix/62-weekend-rate</code>; giải xung đột trên hàm tính giá; diễn tập <code>git revert</code> an toàn.</td><td>CI chạy unit test ca biên ngày GMT+7; Reviewer chặn <code>console.log</code> và kiểm quyền chủ nhà (Host).</td><td>Đóng băng <code>main</code> T-24h + chuẩn bị tài khoản Guest/Host sẵn dữ liệu; đối chiếu từng Issue Done với MR đã merge.</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Helpdesk / Ticket nội bộ</strong></td><td><code>feat/61-agent-claim-lock</code> + <code>fix/62-sla-timer</code>; gắn thẻ chú thích từng iteration; <code>cherry-pick</code> hotfix sang bản demo.</td><td>Bug dùng <code>Related to #id</code> (QA kiểm lại chuyển trạng thái SLA); CI chặn ngay nếu ai thêm <code>allow_failure: true</code>.</td><td>Demo lát cắt dọc Người gửi yêu cầu vs Nhân viên xử lý; trình Velocity thật + biên bản họp trong OneDrive <code>04_Minutes/</code>.</td></tr>
    <tr><td><strong>5</strong></td><td><strong>Cửa hàng e-commerce mini</strong></td><td><code>feat/61-checkout-stock</code> + <code>fix/62-order-idor</code>; khoá Branch Protection chặn push thẳng lên <code>main</code>.</td><td>Review Bot bắt khoá thanh toán thử ghi cứng &amp; <code>debugger</code>; Reviewer kiểm tổng tiền tính ở server.</td><td>Demo Xem hàng &rarr; Giỏ &rarr; Thanh toán nguyên tử &rarr; Lịch sử đơn; chứng minh commit đều theo lát cắt dọc để chấm LOC.</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Học trực tuyến &amp; làm quiz</strong></td><td><code>feat/61-quiz-submit-lock</code> + <code>fix/62-timer-cutoff</code>; giữ kích thước MR nhỏ (&lt; 250 dòng) theo từng lát cắt dọc.</td><td>CI chạy test mốc nộp bài hết giờ; Reviewer kiểm đáp án giảng viên không bao giờ lọt trong payload GET đề.</td><td>Demo Học viên làm bài + Giảng viên chấm; soát Tasks/Issues Log bảo đảm 0 Issue bỏ trống người làm hay đóng gấp phút chót.</td></tr>
    <tr><td><strong>7</strong></td><td><strong>Đề tài tự chọn</strong></td><td>Áp <code>&lt;type&gt;/&lt;id&gt;-&lt;slug&gt;</code> + Conventional Commits cho mọi Issue đang chạy; đẩy thẻ chú thích <code>m6-git-mr-iteration-v1.0</code>.</td><td>Đưa <code>.gitlab/merge_request_templates/Default.md</code>, <code>.gitlab-ci.yml</code> (<code>lint+test</code>) lên repo và bật 4 tầng Branch Protection.</td><td>Xuất Tasks/Issues Log, Burndown + Velocity, báo cáo Git lọc nhiễu và Biên bản Review/Retro lên OneDrive.</td></tr>
  </tbody>
</table>

<p>Đây là <strong>5 đầu ra cụ thể</strong> bạn đóng gói trên GitLab và OneDrive cho Mốc dự án 6:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tệp <code>GIT_WORKFLOW.md</code> &amp; Lịch sử nhánh/thẻ sạch</div><div class="lz-nsub">Đặt ở thư mục gốc repo: ghi rõ mô hình nhánh (GitHub Flow + thẻ có chú thích), quy ước Conventional Commits, luật giải xung đột &amp; cứu hộ (<code>revert</code>/<code>cherry-pick</code>), kèm thẻ chú thích <code>m6-git-mr-iteration-v1.0</code> hiển thị rõ trong mục <strong>Code &rarr; Tags</strong> trên GitLab.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mẫu MR, Review Bot tự động &amp; tệp <code>.gitlab-ci.yml</code></div><div class="lz-nsub">Tệp <code>.gitlab/merge_request_templates/Default.md</code> (tách rõ <code>Closes #id</code> với <code>Related to #id</code>), <code>.gitlab-ci.yml</code> có <code>workflow: rules</code> + <code>lint</code>/<code>test</code> + cache <code>npm ci</code>, và ít nhất 2 MR thật đã merge có nhận xét review gắn nhãn lịch sự.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bật đủ 4 chốt bảo vệ nhánh &amp; kiểm tra gộp cho <code>main</code></div><div class="lz-nsub">Ảnh chụp màn hình trên OneDrive cho cả HAI trang cài đặt GitLab: <strong>Settings &rarr; Repository &rarr; Protected branches</strong> (<code>Allowed to push and merge: No one</code>, <code>Allowed to merge: Maintainers</code>, tắt <code>Allowed to force push</code>) và <strong>Settings &rarr; Merge requests &rarr; Merge checks</strong> (tích <code>Pipelines must succeed</code> và <code>All threads must be resolved</code> — bật sau khi MR cấu hình CI đã chạy xanh).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tasks/Issues Log sạch, Burndown trung thực &amp; Báo cáo Git lọc nhiễu</div><div class="lz-nsub">Lưu tại OneDrive <code>03_Logs/</code> (dùng đúng mẫu <em>Guides &amp; Templates</em> nếu giảng viên phát riêng): 0 Issue đang làm bỏ trống Assignee, mọi Issue Done nối tới MR đã merge, Velocity đúng chuẩn DoD và báo cáo đóng góp Git lọc nhiễu làm nền chuẩn bị chấm LOC.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Kịch bản Review Iteration 45 phút &amp; Biên bản họp Retro</div><div class="lz-nsub">Lưu tại OneDrive <code>04_Minutes/</code>: lịch trình 45 phút (có luật đóng băng T-24h + video dự phòng + tài khoản seed), bảng Retro Start/Stop/Continue và 1–3 hành động cải tiến có Owner và hạn kiểm rõ ràng.</div></div></div>
</div>

<ul>
  <li><strong>Chế độ Nhóm (3–5 sinh viên theo FLM):</strong> Trưởng nhóm (Maintainer) bật Branch Protection và chỉ bấm Merge sau khi MR đủ duyệt; xoay vòng cặp review chéo để không ai tự duyệt mã của mình (Dev A &harr; Dev B, Dev C &harr; Dev D); duy trì Stand-up 3 dòng bất đồng bộ mỗi tối trên Zalo/Discord cộng 1 buổi gọi nhanh 15 phút giữa tuần; chạy script kiểm toán Git &amp; Issue ngay Ngày 5 (giữa iteration) để phát hiện sớm người kẹt việc hoặc im lặng và áp thang 4 bước thay vì để nổ bùng ở tuần 9.</li>
  <li><strong>Chế độ Tự học một mình (Solo Mode):</strong> Đóng nhiều vai nghiêm túc trên cùng một repo (có thể dùng 2 tài khoản GitLab hoặc luân phiên mũ vai trò rõ giờ): mỗi tính năng mở trên một nhánh gắn mã Issue, đẩy lên GitLab cho CI chạy xanh, nghỉ ít nhất 2 tiếng (hoặc sáng hôm sau) mới đội <strong>mũ Reviewer</strong> vào đọc diff MR của chính mình và để lại ít nhất 2 nhận xét gắn nhãn thật (<code>[suggestion]</code>/<code>[nit]</code>) trước khi resolve thread và merge; ghi nhật ký Stand-up 3 dòng vào <code>docs/standup-log.md</code>, quay thử video demo 6 phút và học kèm khoá <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai như đi làm ở công ty</a>.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Đạt khi (Tiêu chí chốt Mốc dự án 6)</strong></p>
<ul>
  <li><code>01-dien-tap-git-nhom.sh</code> chạy xanh <strong>8/8 test</strong> với đủ xung đột đã giải, dọn nhánh squash, revert an toàn, thẻ <code>v0.3.0-iter3</code> và hotfix <code>cherry-pick</code>; <code>03-kiem-toan-ban-chuan.mjs</code> báo <strong>12/12 <code>[PASS]</code></strong> và <code>04-bo-test-node-test.mjs</code> báo <strong>8/8 pass</strong>.</li>
  <li>Kho GitLab dự án của chính bạn có <code>GIT_WORKFLOW.md</code>, <code>.gitlab/merge_request_templates/Default.md</code>, <code>.gitlab-ci.yml</code> chạy xanh trên MR, nhánh <code>main</code> được bảo vệ và đã đẩy thẻ chú thích <code>m6-git-mr-iteration-v1.0</code>.</li>
  <li>Thư mục OneDrive <code>03_Logs/</code> &amp; <code>04_Minutes/</code> có đủ Tasks/Issues Log sạch (0 Issue Done thiếu MR), Burndown/Velocity trung thực, kịch bản Review 45 phút và Biên bản Retro có 1–3 hành động gắn Owner &amp; hạn chót.</li>
</ul></div>

<h3>7. 🎯 Giảng viên hay hỏi — cùng thực chiến công ty &amp; phỏng vấn OJT</h3>
<p>Trong buổi On-going Assessment 45 phút hoặc Thuyết trình cuối kỳ, giảng viên và hội đồng xoáy thẳng vào lệnh Git, bằng chứng cộng tác và bài học rút ra của nhóm (<strong>CQ3.1</strong>, <strong>CQ3.3</strong>, <strong>CQ7.1</strong>, <strong>CQ18.2</strong>). Hãy tập trả lời thành tiếng 4 câu trọng tâm này:</p>

<ol>
  <li><strong>Câu 1 (CQ3.3 — Git Flow &amp; Cứu hộ):</strong> <em>"Nhóm em dùng những lệnh Git nào hằng ngày, và nếu lỡ merge nhầm đoạn mã lỗi lên <code>main</code> thì xử lý ra sao?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Mỗi Issue trên GitLab đều được cắt nhánh riêng từ <code>main</code> mới nhất bằng <code>git switch main &amp;&amp; git pull --ff-only &amp;&amp; git switch -c feat/61-peak-surcharge</code>. Bọn em commit từng thay đổi nhỏ theo Conventional Commits có gắn <code>(#id)</code>, chạy <code>node --test</code> xanh cục bộ, push rồi mở MR qua CI và đồng đội review mới merge. Nếu lỡ đưa commit lỗi lên <code>main</code> chung, bọn em tuyệt đối KHÔNG dùng <code>git reset --hard</code> hay <code>git push --force</code>: với commit thường hoặc squash commit bọn em chạy <code>git revert &lt;sha&gt;</code>, còn nếu đó là merge commit (kiểu <code>--no-ff</code> có 2 commit cha) thì bắt buộc thêm <code>-m 1</code> (<code>git revert -m 1 &lt;merge-sha&gt;</code> để giữ nhánh cha chính <code>main</code>), rồi đưa commit đảo ngược qua một MR mới để không làm gãy lịch sử máy các thành viên khác."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Bọn em toàn dùng <code>git add .</code>, <code>git commit -m 'update'</code>, hễ xung đột thì <code>git push -f origin main</code> cho nhanh ạ."</li>
      <li><strong>Vì sao kém:</strong> Force-push lên <code>main</code> xoá sạch công sức đồng đội và phá hỏng dấu vết cộng tác trên GitLab, làm tụt ngay điểm CLO4.</li>
    </ul>
  </li>
  <li><strong>Câu 2 (CQ3.1 — Tiến độ tuần trước &amp; Độ tin cậy của Burndown):</strong> <em>"Tuần trước nhóm xong gì, đang dở gì, vướng gì, và làm sao thầy tin được biểu đồ Burndown của nhóm là số thật?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Tuần trước nhóm em hoàn thành thật 18 trên 30 Story Points qua các Issue <code>#61, #62, #63, #64, #66</code> — từng Issue đều nối thẳng tới MR đã merge trên GitLab kèm pipeline CI xanh. Issue <code>#67</code> (5 SP) đang ở trạng thái <code>In Review</code> trên MR <code>!67</code> nên bọn em cố ý KHÔNG cộng vào Velocity để tránh Trạng thái Dưa Hấu. Vướng mắc lớn nhất là Dev E không có commit hay MR nào tới giữa iteration rồi đêm Ngày 9 (23:40–23:43) mới tự mở và tự đóng Issue <code>#68</code> trong 3 phút mà không có MR; nhóm phát hiện ngay khi soát Tasks/Issues Log sau đêm Ngày 9, loại 5 SP đó khỏi Velocity và xử lý minh bạch kèm bằng chứng GitLab."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Cả nhóm làm xong tầm 90% rồi ạ, tối nay bọn em mới gộp nhánh lại để nộp."</li>
      <li><strong>Vì sao kém:</strong> Mã chưa merge và chưa qua CI là mã chưa kiểm chứng; câu "xong 90% trên máy cá nhân" là dấu hiệu kinh điển của thảm hoạ tích hợp phút chót.</li>
    </ul>
  </li>
  <li><strong>Câu 3 (CQ7.1 — Sẵn sàng demo &amp; Bằng chứng LOC cá nhân):</strong> <em>"Hôm nay màn nào đã sẵn sàng demo, ai phụ trách lát cắt nào, và thầy đối chiếu đóng góp từng bạn ở đâu?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Nhóm em đóng băng bản chạy demo chuẩn từ 24 giờ trước tại thẻ chú thích <code>v0.3.0-iter3</code> (kèm bản vá <code>#66</code> đã <code>cherry-pick</code> sang <code>hotfix/66-iter3-demo</code>; sau khi phát hiện Dev E lén push thẳng commit <code>final update</code> lên <code>main</code> chưa khoá đêm Ngày 9, nhóm đã hoàn tác bằng <code>git revert</code> qua MR và bật Branch Protection) cùng 3 tài khoản demo sẵn dữ liệu. Việc chia theo lát cắt dọc: Dev A phụ trách Đặt sân &amp; Tính giá giờ vàng đầu-cuối (<code>SCR-04</code>, MR <code>!61</code>), Dev B phụ trách Luồng huỷ sân &amp; Guard (<code>SCR-05</code>, MR <code>!62, !66</code>), Dev C phụ trách Bảo mật IDOR &amp; Lịch sử (<code>!63, !67</code>), Dev D phụ trách Tóm tắt &amp; Kiểm thử tự động (<code>!64</code>). Thầy có thể đối chiếu đóng góp từng người qua lịch sử MR, luồng review trên GitLab và báo cáo Git lọc <code>package-lock.json</code> làm cơ sở cho bảng quy đổi LOC của lớp."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Cả nhóm ngồi làm chung nhưng Dev A push hết từ một máy nên Git chỉ hiện tên Dev A ạ."</li>
      <li><strong>Vì sao kém:</strong> FLM yêu cầu mọi thành viên dùng GitLab cộng tác ở mọi pha; dồn push bằng một tài khoản làm mất sạch bằng chứng đóng góp cá nhân để chấm LOC và CLO4.</li>
    </ul>
  </li>
  <li><strong>Câu 4 (CQ18.2 — Hồi cứu nhóm &amp; Xử lý thành viên không đóng góp):</strong> <em>"Nhìn lại Iteration 3, quy trình nhóm em có điểm yếu gì và nhóm đã đổi hành động cụ thể nào?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Nhóm em nhận ra hai lỗ hổng: một là còn tình trạng bấm duyệt LGTM qua loa, hai là một bạn im lặng tới đêm Ngày 9 mới đẩy file lockfile rác. Trong buổi Retro Start/Stop/Continue, nhóm chốt hai hành động đo được có người chịu trách nhiệm và hạn cụ thể: Dev A gắn <code>review-bot.mjs</code> vào <code>.gitlab-ci.yml</code> trước 12/10, đồng thời cả nhóm áp thang leo thang bằng chứng 4 bước — trao đổi 1-1, chốt cam kết hạn ngắn bằng văn bản, tổng hợp bằng chứng Git/Issue khách quan, và báo sớm cho thầy bằng email <code>@fpt.edu.vn</code> thay vì im lặng gánh team tới tuần 9."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Nhóm em thấy ổn hết, iteration sau bọn em sẽ cố gắng chăm chỉ và giao tiếp tốt hơn ạ."</li>
      <li><strong>Vì sao kém:</strong> Lời hứa chung chung kiểu "cố gắng hơn" không có người chịu trách nhiệm (Owner), không có hạn kiểm, nên lỗi cũ chắc chắn lặp lại y nguyên.</li>
    </ul>
  </li>
</ol>

<p><strong>Tự kiểm nhanh với 2 câu trắc nghiệm tình huống (tự chọn trước khi xem đáp án):</strong></p>
<ul>
  <li><strong>Tình huống A:</strong> Dev B mở MR <code>!63</code> để vá một lỗi IDOR nghiêm trọng đang ghi ở GitLab Issue <code>#63</code>. Dev B nên ghi từ khoá nào trong mô tả MR? (1) <code>Closes #63</code> · (2) <code>Related to #63</code> kèm nhãn <code>status::ready-for-retest</code> · (3) Để trống cho QA tự tìm. <strong>Đáp án: (2)</strong> — <code>Closes #63</code> sẽ tự đóng Bug ngay lúc merge trước khi QA kịp kiểm lại trên <code>main</code>; luôn dùng <code>Related to #63</code> cho Bug và chỉ dùng <code>Closes #id</code> cho Feature/Task.</li>
  <li><strong>Tình huống B:</strong> Báo cáo kiểm toán <code>git log --numstat</code> hiện Dev D có <code>activeDays = 1</code> dù thực tế Dev D làm việc đều đặn thứ Hai, thứ Ba và thứ Tư. Lời giải thích hợp lý nhất là gì? (1) Git làm mất 2 ngày commit · (2) Nhánh tính năng của Dev D được gộp vào <code>main</code> bằng <strong>Squash and merge</strong> thành 1 commit duy nhất · (3) Dev D chắc chắn gian lận. <strong>Đáp án: (2)</strong> — Squash-merge nén toàn bộ các commit nhiều ngày thành một ngày gộp duy nhất; luôn đối chiếu lịch sử MR trên GitLab trước khi kết luận.</li>
</ul>

<div class="note-ct"><strong>Ở công ty làm thế nào (OJT ở FPT Software &amp; hệ thống thật cuongthai.com):</strong> Khi sang kỳ OJT ở FPT Software hoặc các công ty phần mềm, mọi thói quen bạn vừa luyện trong bài lab này là yêu cầu bắt buộc ngay từ tuần đầu: nhánh <code>main</code> luôn khoá, mọi thay đổi đi qua PR/MR nhỏ gắn mã ticket, CI chặn lint và test đỏ, báo cáo hằng ngày theo văn hoá <strong>Hourensou</strong> (<em>Báo cáo – Liên lạc – Thảo luận</em>, xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">Agile Teamwork 9.7</a>), và báo sớm ngay khi có nguy cơ trễ hạn thay vì giấu tới ngày demo. Trên chính hệ thống thật <strong>cuongthai.com</strong> (frontend Next.js, backend Node.js + Express + TypeScript, PostgreSQL qua Prisma, lưu tệp trên Cloudflare R2, chạy Docker trên VPS sau nginx), toàn bộ mã nguồn được quản lý chặt bằng Git, triển khai có chủ đích bằng script riêng chứ không deploy mù mỗi lần push, còn bảng việc, sprint, issue và quy trình review được theo dõi trên công cụ tự xây <strong>CT Work</strong> (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Agile Teamwork 2.4</a>).</div>

<p><strong>Phỏng vấn viên OJT sẽ hỏi (trả lời gọn theo khung STAR — Tình huống, Nhiệm vụ, Hành động, Kết quả):</strong></p>
<ul>
  <li><strong>Câu phỏng vấn 1:</strong> <em>"Kể cho anh/chị nghe một lần thành viên trong nhóm đồ án không làm việc hoặc đẩy mã rủi ro sát hạn nộp — em đã xử lý thế nào?"</em> — <strong>Gợi ý khung STAR:</strong> <em>(S)</em> 48 giờ trước buổi review Iteration 3 môn WDP301, một bạn đẩy nhánh chưa review có bí mật ghi cứng và nhồi tệp lockfile. <em>(T)</em> Với vai trò phụ trách kỹ thuật, em phải giữ an toàn nhánh <code>main</code> và bảo đảm báo cáo công bằng, không cãi vã cảm tính. <em>(A)</em> Em bật Branch Protection + tích hợp Review Bot bằng Node.js vào GitLab CI, chạy script kiểm toán Git lọc nhiễu &amp; Nhật ký Issue, trao đổi 1-1 chốt cam kết nhiệm vụ nhỏ trong 48 giờ bằng văn bản, và báo cáo khách quan cho giảng viên kèm bằng chứng GitLab. <em>(R)</em> Buổi demo chạy mượt từ thẻ <code>v0.3.0-iter3</code>, giảng viên đánh giá cao quy trình minh bạch, còn Iteration 4 không còn cảnh dồn commit phút chót.</li>
  <li><strong>Câu phỏng vấn 2:</strong> <em>"Khi hai người sửa chung một tệp gây xung đột Git, hoặc có người lỡ đẩy commit hỏng lên nhánh chung, em xử lý ra sao?"</em> — <strong>Gợi ý khung STAR:</strong> <em>(S)</em> Trong Iteration 3, hai bạn cùng sửa hàm <code>cancelBooking()</code> (kiểm Anti-IDOR 403 và mốc huỷ 120 phút 422). <em>(T)</em> Gộp trọn cả hai luật đúng thứ tự mà không làm mất mã hay viết lại lịch sử chung. <em>(A)</em> Em kéo <code>main</code> về nhánh tính năng, giải xung đột đặt chốt kiểm quyền <code>403</code> trước mốc <code>422</code>, bổ sung unit test cho cả hai ca biên; còn hôm khác có commit cấu hình sai lọt lên <code>main</code>, em dùng <code>git revert</code> an toàn thay vì <code>reset --hard</code>. <em>(R)</em> Cả 8 test tự động đều xanh và không đồng đội nào bị vỡ nhánh cục bộ.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Bảng đối chiếu nhanh <strong>12 lỗi khởi đầu &rarr; 12 bản vá chuẩn</strong> trong <code>workflow-audit.chuan.mjs</code>:</p>
<table>
  <thead>
    <tr><th>Mục kiểm</th><th>Lỗi ở mã khởi đầu (<code>.loi.mjs</code>)</th><th>Bản vá chuẩn (<code>.chuan.mjs</code>)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>#01–#02</strong></td><td>Cho qua <code>fix-stuff</code> và <code>"update code"</code></td><td>Regex chặt <code>&lt;type&gt;/&lt;id&gt;-&lt;kebab&gt;</code> &amp; Conventional Commit &le; 72 ký tự + <code>(#id)</code> (miễn cho <code>Merge branch ...</code> / <code>Revert "..."</code> mặc định của Git)</td></tr>
    <tr><td><strong>#03–#04</strong></td><td>Chọn <code>reset --hard &amp;&amp; push --force</code>; bỏ qua dấu mốc conflict &amp; thẻ nhẹ</td><td>Chọn <code>git revert &lt;sha&gt;</code> / <code>git revert -m 1 &lt;merge-sha&gt;</code>, <code>cherry-pick</code>, <code>-D</code> sau squash; chặn <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> &amp; bắt buộc thẻ SemVer có chú thích</td></tr>
    <tr><td><strong>#05–#06</strong></td><td>Cho Bug dùng <code>Closes #id</code>; Review Bot mù</td><td>Ép Bug dùng <code>Related to #id</code> + cách test + checklist; quét unified diff chặn (<code>error</code>) secret, <code>console.log</code>, <code>debugger</code>, <code>allow_failure: true</code> và phát cảnh báo (<code>warn</code>) cho <code>TODO</code> vô chủ &amp; sửa <code>.gitlab-ci.yml</code></td></tr>
    <tr><td><strong>#07–#08</strong></td><td>Chấp nhận <code>LGTM</code>/lời thô lỗ &amp; CI/bảo vệ lỏng</td><td>Bắt buộc nhãn mức độ + lý do; kiểm đủ <code>workflow: rules</code>, <code>lint+test</code>, cache, <code>allow_failure: false</code> và 4 chốt trên 2 trang Protected branches + Merge checks</td></tr>
    <tr><td><strong>#09–#10</strong></td><td>Nhật ký Issue mù &amp; Velocity Dưa Hấu (<code>28/30 SP</code>)</td><td>Gắn cờ Issue thiếu Assignee/MR/đóng 3 phút; chỉ đếm <code>Done &amp;&amp; mrMerged</code> (<code>18/30 SP</code>)</td></tr>
    <tr><td><strong>#11–#12</strong></td><td>Đếm cả lockfile/vendor (Dev E = 244); không kiểm chốt 45′/Retro</td><td>Lọc tệp nhiễu (Dev E = 1 dòng mã thật + cờ); kiểm đóng băng T-24h, lịch 45′ có Q&amp;A, Owner Retro, thang 4 bước</td></tr>
  </tbody>
</table>

<p><strong>Mã nguồn lời giải chuẩn đầy đủ — <code>workflow-audit.chuan.mjs</code></strong> (in trọn cả 12 hàm, bao gồm đủ 5 hàm <code>auditReviewComment</code>, <code>auditCiAndProtection</code>, <code>auditIssuesLog</code>, <code>computeBurndownAndVelocity</code> và <code>auditReviewReadiness</code>):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/workflow-audit.chuan.mjs
// Ban chuan sua tron 12/12 loi quy trinh Chuong 6 cho Nhom G07 (CourtBook)

import { execFileSync } from 'node:child_process';

const ALLOWED_BRANCH_TYPES = ['feat', 'fix', 'test', 'refactor', 'docs', 'chore', 'hotfix'];
const ALLOWED_COMMIT_TYPES = ['feat', 'fix', 'test', 'refactor', 'docs', 'style', 'chore'];

// FIX 1: Chuan ten nhanh &lt;type&gt;/&lt;issue-id&gt;-&lt;kebab-slug&gt; (khong chu hoa, khong khoang trang)
export function validateBranchName(branchName) {
  if (typeof branchName !== 'string') {
    return { valid: false, reason: 'BRANCH_NOT_STRING' };
  }
  const re = new RegExp(&#96;^(&#36;{ALLOWED_BRANCH_TYPES.join('|')})/([1-9]&#92;&#92;d*)-[a-z0-9]+(?:-[a-z0-9]+)*$&#96;);
  if (!re.test(branchName)) {
    return {
      valid: false,
      reason: 'INVALID_BRANCH_FORMAT (expected &lt;type&gt;/&lt;issue-id&gt;-&lt;kebab-case&gt;)',
    };
  }
  return { valid: true, reason: 'OK' };
}

// FIX 2: Chuan Conventional Commits + quy uoc nhom G07 (header &lt;= 72 ky tu, co tham chieu #issue; mien cho Merge/Revert mac dinh cua Git)
export function validateCommitMessage(message) {
  if (typeof message !== 'string' || !message.trim()) {
    return { valid: false, reason: 'EMPTY_MESSAGE' };
  }
  const header = message.split('&#92;n')[0].trim();
  if (/^(Merge branch |Revert ")/.test(header)) {
    return { valid: true, reason: 'OK_EXEMPT_GIT_GENERATED' };
  }
  if (header.length &gt; 72) {
    return { valid: false, reason: 'HEADER_TOO_LONG (&gt;72 chars)' };
  }
  const re = new RegExp(&#96;^(&#36;{ALLOWED_COMMIT_TYPES.join('|')})(&#92;&#92;([a-z0-9-]+&#92;&#92;))?!?:&#92;&#92;s+.+&#92;&#92;(#&#92;&#92;d+&#92;&#92;)$&#96;);
  if (!re.test(header)) {
    return {
      valid: false,
      reason: 'INVALID_CONVENTIONAL_COMMIT (expected type(scope): summary (#id))',
    };
  }
  return { valid: true, reason: 'OK' };
}

// FIX 3: Chon dung lenh cuu ho an toan (KHONG bao gio force-push len main chung)
export function selectRecoveryAction(scenario) {
  if (scenario === 'undo_pushed_commit_on_main') {
    return 'git revert &lt;commit-sha&gt; (or git revert -m 1 &lt;merge-sha&gt; for merge commits)';
  }
  if (scenario === 'backport_hotfix_to_tag_branch') return 'git cherry-pick &lt;fix-sha&gt;';
  if (scenario === 'delete_local_branch_after_squash') return 'git branch -D &lt;branch-after-confirming-mr-merged&gt;';
  if (scenario === 'save_wip_before_urgent_fix') return 'git stash push -m "wip: context"';
  return 'git status';
}

// FIX 4: Chan dau moc xung dot con sot + bat buoc Annotated Tag theo SemVer-iteration
export function auditConflictAndTag(fileContent, tagInfo) {
  const issues = [];
  if (typeof fileContent !== 'string' || !fileContent.trim()) {
    issues.push('EMPTY_FILE');
  } else if (/^(&lt;{7}|={7}|&gt;{7})/m.test(fileContent)) {
    issues.push('UNRESOLVED_CONFLICT_MARKER');
  }

  if (!tagInfo || typeof tagInfo.name !== 'string' || !/^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+(-[a-z0-9]+)?$/.test(tagInfo.name)) {
    issues.push('INVALID_SEMVER_TAG');
  }
  if (!tagInfo || tagInfo.type !== 'annotated' || !tagInfo.message || !tagInfo.message.trim()) {
    issues.push('REQUIRE_ANNOTATED_TAG_WITH_MESSAGE');
  }
  return { passed: issues.length === 0, issues };
}

// FIX 5: Kiem tra mo ta MR theo mau (Closes #id cho feature/task, Related to #id cho bug)
export function validateMrDescription(mr) {
  const errors = [];
  if (!mr || !mr.title || mr.title.trim().length &lt; 10) {
    errors.push('MISSING_OR_SHORT_TITLE');
  }
  const body = String(mr?.description || '');
  const isBug = mr?.issueType === 'bug';
  if (isBug) {
    if (/&#92;b(Closes|Fixes|Resolves)&#92;s+#&#92;d+/i.test(body)) {
      errors.push('BUG_MUST_NOT_AUTO_CLOSE_USE_RELATED_TO');
    }
    if (!/&#92;bRelated to&#92;s+#&#92;d+/i.test(body)) {
      errors.push('BUG_MISSING_RELATED_TO_ISSUE');
    }
  } else {
    if (!/&#92;bCloses&#92;s+#&#92;d+/i.test(body)) {
      errors.push('FEATURE_MISSING_CLOSES_ISSUE');
    }
  }
  if (!/##&#92;s*(How to test|Cach kiem thu|Cách kiểm thử)/i.test(body)) {
    errors.push('MISSING_HOW_TO_TEST_SECTION');
  }
  if (!/- &#92;[x&#92;]/i.test(body)) {
    errors.push('MISSING_COMPLETED_SELF_CHECKLIST');
  }
  return { valid: errors.length === 0, errors };
}

// FIX 6: Review Bot quet unified diff that (chan secret, console.log, TODO vo chu, debugger, sua .gitlab-ci.yml)
export function scanGitDiff(diffText) {
  const findings = [];
  let currentFile = 'unknown';
  let addedLineNo = 0;

  for (const line of String(diffText || '').split('&#92;n')) {
    if (line.startsWith('+++ b/')) {
      currentFile = line.slice(6).trim();
      if (currentFile === '.gitlab-ci.yml') {
        findings.push({
          file: currentFile,
          line: 1,
          rule: 'CI_CONFIG_MODIFIED',
          severity: 'warn',
          message: 'MR modifies .gitlab-ci.yml — warning signal for mandatory Maintainer security review',
        });
      }
      continue;
    }
    const hunk = line.match(/^@@ -&#92;d+(?:,&#92;d+)? &#92;+(&#92;d+)(?:,&#92;d+)? @@/);
    if (hunk) {
      addedLineNo = Number(hunk[1]) - 1;
      continue;
    }
    if (line.startsWith('+') &amp;&amp; !line.startsWith('+++')) {
      addedLineNo += 1;
      const content = line.slice(1);
      if (/(JWT_SECRET|API_KEY|DB_PASSWORD|MONGO_URI)&#92;s*[:=]&#92;s*['"&#96;][^'"&#96;]{8,}['"&#96;]/i.test(content)) {
        findings.push({ file: currentFile, line: addedLineNo, rule: 'NO_HARDCODED_SECRET', severity: 'error' });
      }
      if (/&#92;bconsole&#92;.log&#92;s*&#92;(/.test(content)) {
        findings.push({ file: currentFile, line: addedLineNo, rule: 'NO_CONSOLE_LOG', severity: 'error' });
      }
      if (/&#92;/&#92;/&#92;s*TODO&#92;b(?!.*#&#92;d+)/i.test(content)) {
        findings.push({ file: currentFile, line: addedLineNo, rule: 'NO_UNTRACKED_TODO', severity: 'warn' });
      }
      if (/&#92;bdebugger&#92;b/.test(content)) {
        findings.push({ file: currentFile, line: addedLineNo, rule: 'NO_DEBUGGER', severity: 'error' });
      }
      if (/allow_failure&#92;s*:&#92;s*true/i.test(content)) {
        findings.push({ file: currentFile, line: addedLineNo, rule: 'NO_CI_ALLOW_FAILURE', severity: 'error' });
      }
    } else if (!line.startsWith('-')) {
      addedLineNo += 1;
    }
  }

  const hasError = findings.some((f) =&gt; f.severity === 'error');
  return { findings, exitCode: hasError ? 1 : 0 };
}

// FIX 7: Kiem toan nhan xet review — chan LGTM mu va cong kich ca nhan, bat buoc nhan chuan + ly do
const HARSH_PATTERNS = /&#92;b(te qua|ngu|rac|garbage|stupid|terrible code)&#92;b/i;
const VALID_TAGS = /^&#92;[(blocker|suggestion|nit|question)&#92;]&#92;s+/i;

export function auditReviewComment(comment) {
  const issues = [];
  const text = String(comment || '').trim();
  if (/^lgtm&#92;.?!?$/i.test(text) || text.length &lt; 20) {
    issues.push('BLIND_APPROVAL_OR_TOO_SHORT');
  }
  if (HARSH_PATTERNS.test(text)) {
    issues.push('PERSONAL_OR_DISRESPECTFUL_TONE');
  }
  if (!VALID_TAGS.test(text)) {
    issues.push('MISSING_SEVERITY_TAG ([blocker]|[suggestion]|[nit]|[question])');
  }
  if (!/(because|vi |vì |should|nen |nên |suggest|goi y|gợi ý|avoid|tranh|tránh)/i.test(text)) {
    issues.push('MISSING_REASON_OR_SUGGESTION');
  }
  return { constructive: issues.length === 0, issues };
}

// FIX 8: Kiem toan .gitlab-ci.yml &amp; 4 tang Branch Protection
export function auditCiAndProtection(ciConfig, protectionConfig) {
  const issues = [];
  if (!ciConfig?.hasWorkflowRules) issues.push('MISSING_WORKFLOW_RULES_DUPLICATE_PIPELINE_RISK');
  if (!ciConfig?.stages?.includes('lint') || !ciConfig?.stages?.includes('test')) {
    issues.push('MISSING_LINT_OR_TEST_STAGE');
  }
  if (ciConfig?.testAllowFailure === true) issues.push('TEST_JOB_ALLOWS_FAILURE');
  if (!ciConfig?.usesNpmCiCache) issues.push('MISSING_NPM_CACHE_WITH_NPM_CI');

  if (protectionConfig?.allowedToPush !== 'No one') issues.push('DIRECT_PUSH_TO_MAIN_ALLOWED');
  if (protectionConfig?.allowForcePush !== false) issues.push('FORCE_PUSH_NOT_BLOCKED');
  if (!protectionConfig?.pipelinesMustSucceed) issues.push('PIPELINES_MUST_SUCCEED_DISABLED');
  if (!protectionConfig?.allThreadsMustBeResolved) issues.push('ALL_THREADS_RESOLVED_DISABLED');

  return { passed: issues.length === 0, issues };
}

// FIX 9: Kiem toan Nhat ky Task/Issue (thieu assignee, Done khong co MR, mo-dong o at trong &lt;= 10 phut)
export function auditIssuesLog(issues) {
  const flags = [];
  for (const item of issues) {
    if (!item.assignee) {
      flags.push({ id: item.id, code: 'UNASSIGNED_ISSUE' });
    }
    if (!item.traceRef || !item.traceRef.trim()) {
      flags.push({ id: item.id, code: 'MISSING_TRACE_REF' });
    }
    if (item.status === 'Done' &amp;&amp; (!item.linkedMr || !item.mrMerged)) {
      flags.push({ id: item.id, code: 'DONE_WITHOUT_MERGED_MR' });
    }
    if (item.createdAt &amp;&amp; item.closedAt) {
      const durationMin = (Date.parse(item.closedAt) - Date.parse(item.createdAt)) / 60000;
      if (durationMin &gt;= 0 &amp;&amp; durationMin &lt;= 10) {
        flags.push({ id: item.id, code: 'SUSPICIOUS_LAST_MINUTE_CLOSE' });
      }
    }
  }
  return { flags };
}

// FIX 10: Tinh Burndown &amp; Velocity chuan — chi tinh Issue dat Definition of Done (Done + mrMerged === true)
export function computeBurndownAndVelocity(dataset) {
  const totalSp = dataset.issues.reduce((sum, item) =&gt; sum + item.storyPoints, 0);
  const doneMerged = dataset.issues.filter((item) =&gt; item.status === 'Done' &amp;&amp; item.mrMerged === true);
  const velocitySp = doneMerged.reduce((sum, item) =&gt; sum + item.storyPoints, 0);

  const burndown = [];
  for (let day = 1; day &lt;= dataset.totalDays; day++) {
    const burnedByDay = doneMerged
      .filter((item) =&gt; Number.isInteger(item.completedDay) &amp;&amp; item.completedDay &lt;= day)
      .reduce((sum, item) =&gt; sum + item.storyPoints, 0);
    burndown.push({
      day,
      ideal: Number((totalSp - (totalSp / dataset.totalDays) * day).toFixed(1)),
      actual: totalSp - burnedByDay,
    });
  }
  return { totalSp, velocitySp, burndown };
}

// FIX 11: Kiem toan dong gop tu git log --numstat (loc file nhieu lockfile/vendor/dist/anh + gan co bat thuong)
const NOISE_FILE_RE = /(package-lock&#92;.json|yarn&#92;.lock|pnpm-lock&#92;.yaml|^vendor&#92;/|^dist&#92;/|^build&#92;/|&#92;.min&#92;.(js|css)$|&#92;.(png|jpg|jpeg|webp|svg|ico)$)/i;

export function auditGitContributions(repoDir) {
  const raw = execFileSync(
    'git',
    ['log', 'main', '--no-merges', '--format=@@@%aN|%aE|%ad', '--date=short', '--numstat'],
    { cwd: repoDir, encoding: 'utf8' }
  );

  const byAuthor = new Map();
  let current = null;
  for (const line of raw.split('&#92;n')) {
    if (line.startsWith('@@@')) {
      const [name, email, date] = line.slice(3).split('|');
      const key = &#96;&#36;{name} &lt;&#36;{email}&gt;&#96;;
      if (!byAuthor.has(key)) {
        byAuthor.set(key, { author: key, commits: 0, days: new Set(), rawAdded: 0, codeAdded: 0 });
      }
      current = byAuthor.get(key);
      current.commits += 1;
      current.days.add(date);
    } else if (current &amp;&amp; /^&#92;d+&#92;s+&#92;d+&#92;s+/.test(line)) {
      const parts = line.trim().split(/&#92;s+/);
      const added = Number(parts[0]) || 0;
      const filePath = parts.slice(2).join(' ');
      current.rawAdded += added;
      if (!NOISE_FILE_RE.test(filePath)) {
        current.codeAdded += added;
      }
    }
  }

  return [...byAuthor.values()]
    .map((x) =&gt; {
      const flags = [];
      if (x.days.size &lt;= 1) flags.push('SINGLE_DAY_ONLY');
      if (x.rawAdded &gt;= 50 &amp;&amp; x.codeAdded &lt; x.rawAdded * 0.2) flags.push('NOISE_INFLATION');
      if (x.codeAdded &lt;= 5) flags.push('VERY_LOW_CODE');
      return {
        author: x.author,
        commits: x.commits,
        activeDays: x.days.size,
        rawAdded: x.rawAdded,
        codeAdded: x.codeAdded,
        flags,
      };
    })
    .sort((a, b) =&gt; a.author.localeCompare(b.author));
}

// FIX 12: Kiem toan san sang Review 45 phut, Retro co Owner+Deadline, va thang xu ly dong doi 4 buoc
export function auditReviewReadiness(plan) {
  const issues = [];
  if (!plan?.freezeHoursBeforeReview || plan.freezeHoursBeforeReview &lt; 24) {
    issues.push('MISSING_24H_MAIN_FREEZE');
  }
  const totalMinutes = (plan?.agendaMinutes || []).reduce((s, x) =&gt; s + x.minutes, 0);
  const hasQa = (plan?.agendaMinutes || []).some((x) =&gt; x.section === 'QA' &amp;&amp; x.minutes &gt;= 10);
  if (totalMinutes !== 45) issues.push('AGENDA_MUST_EQUAL_45_MINUTES');
  if (!hasQa) issues.push('MISSING_QA_TIMEBOX');

  if (!plan?.hasBackupVideo || !plan?.hasSeededDemoAccounts) {
    issues.push('MISSING_DEMO_CONTINGENCY_BACKUP');
  }
  const actions = plan?.retroActions || [];
  if (actions.length &lt; 1 || actions.length &gt; 3) {
    issues.push('RETRO_ACTIONS_MUST_BE_1_TO_3');
  }
  if (actions.some((a) =&gt; !a.owner || !a.dueDate)) {
    issues.push('RETRO_ACTION_MISSING_OWNER_OR_DUE_DATE');
  }
  if (plan?.inactiveMemberPolicy !== 'escalate_4_steps_with_git_evidence_early') {
    issues.push('UNSAFE_INACTIVE_MEMBER_POLICY');
  }
  return { ready: issues.length === 0, issues };
}</code></pre>

<p><strong>Tệp chạy kiểm toán bản chuẩn — <code>03-kiem-toan-ban-chuan.mjs</code></strong> (lưu cùng thư mục với <code>workflow-audit.chuan.mjs</code> rồi chạy <code>node 03-kiem-toan-ban-chuan.mjs</code> để thấy <strong>12/12 PASS</strong>, bảng Burndown từng ngày và bảng Kiểm toán đóng góp Git lọc nhiễu):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/03-kiem-toan-ban-chuan.mjs
// Chay bo kiem toan Chuong 6 tren ban chuan (ky vong 12/12 PASS + bao cao Burndown &amp; Git)

import * as fixedImpl from './workflow-audit.chuan.mjs';
import { runChapter6Audit } from './chapter6-auditor.mjs';

const { bv, contribs } = runChapter6Audit(fixedImpl, 'BAN CHUAN (DA SUA)');

console.log('');
console.log('--- BANG BURNDOWN ITERATION 3 (CHI TINH ISSUE DONE + MR DA MERGE) ---');
console.log(&#96;Tong ke hoach: &#36;{bv.totalSp} SP | Velocity that: &#36;{bv.velocitySp} SP&#96;);
for (const row of bv.burndown) {
  const delta = Number((row.actual - row.ideal).toFixed(1));
  const sign = delta &gt; 0 ? &#96;+&#36;{delta}&#96; : &#96;&#36;{delta}&#96;;
  console.log(&#96;Day &#36;{String(row.day).padStart(2, '0')} | Ideal: &#36;{String(row.ideal).padStart(4, ' ')} SP | Actual: &#36;{String(row.actual).padStart(2, ' ')} SP | Delta: &#36;{sign} SP&#96;);
}

console.log('');
console.log('--- KIEM TOAN DONG GOP GIT (LOC LOCKFILE/VENDOR — CHI LA TIN HIEU THAM GIA, KHONG PHAI LOC QUY DOI FPTU) ---');
for (const c of contribs) {
  const flagStr = c.flags.length ? c.flags.join(', ') : 'OK';
  console.log(&#96;&#36;{c.author.padEnd(28, ' ')} | Commits: &#36;{c.commits} | Days: &#36;{c.activeDays} | Raw+: &#36;{String(c.rawAdded).padStart(3, ' ')} | Code+: &#36;{String(c.codeAdded).padStart(3, ' ')} | Flags: &#36;{flagStr}&#96;);
}</code></pre>
<div class="out">=== KIEM TOAN CHUONG 6 — BAN CHUAN (DA SUA) ===
[PASS] #01 Git Flow: Ten nhanh gan ma Issue (&lt;type&gt;/&lt;id&gt;-&lt;slug&gt;) -&gt; good=true, dev-e-final=false, fix-stuff=false
[PASS] #02 Git Flow: Conventional Commits + gioi han 72 ky tu + (#id) (mien Merge/Revert) -&gt; good=true, mergeExempt=true, "update code"=false, &gt;72chars=false
[PASS] #03 Cuu ho Git: git revert (khong force-push), cherry-pick hotfix, -D sau squash -&gt; undo="git revert &lt;commit-sha&gt; (or git revert -m 1 &lt;merge-sha&gt; for merge commits)" | hotfix="git cherry-pick &lt;fix-sha&gt;" | postSquash="git branch -D &lt;branch-after-confirming-mr-merged&gt;"
[PASS] #04 Giai xung dot &amp; Annotated Tag: chan dau moc &lt;&lt;&lt;&lt;&lt;&lt;&lt; va bat tag SemVer co chu thich -&gt; badPassed=false (UNRESOLVED_CONFLICT_MARKER,INVALID_SEMVER_TAG,REQUIRE_ANNOTATED_TAG_WITH_MESSAGE), goodPassed=true
[PASS] #05 Mo ta MR: Feature dung Closes #id, Bug dung Related to #id + Cach test + Checklist -&gt; bugCloses=false, bugRelated=true, featCloses=true
[PASS] #06 Review Bot quet diff that: chan secret/console.log/debugger/allow_failure &amp; canh bao warn sua .gitlab-ci.yml -&gt; dirtyExit=1 ciSeverity=warn ciOnlyExit=0 rules=[CI_CONFIG_MODIFIED,NO_CI_ALLOW_FAILURE,NO_HARDCODED_SECRET,NO_CONSOLE_LOG,NO_UNTRACKED_TODO,NO_DEBUGGER], cleanExit=0
[PASS] #07 Code Review van minh: chan LGTM mu &amp; cong kich ca nhan, bat nhan + ly do cu the -&gt; LGTM=false, rude=false, good=true
[PASS] #08 GitLab CI &amp; Branch Protection: workflow rules, cache, chan allow_failure va push thang main -&gt; badPassed=false (8 issues), goodPassed=true
[PASS] #09 Nhat ky Task/Issue: bat Issue #69 thieu Assignee va #68 Done khong MR / dong gap 3 phut -&gt; flags=[68:DONE_WITHOUT_MERGED_MR, 68:SUSPICIOUS_LAST_MINUTE_CLOSE, 69:UNASSIGNED_ISSUE]
[PASS] #10 Burndown &amp; Velocity: chi dem SP dat DoD (MR da merge = 18/30 SP), chong Trang thai Dua Hau -&gt; totalSp=30, velocitySp=18, day10Remaining=12
[PASS] #11 Kiem toan dong gop git log --numstat: loc package-lock/vendor, bat Dev E nhoi dong dem chot -&gt; DevA(raw=38,code=38) | DevE(raw=244,code=1,flags=SINGLE_DAY_ONLY,NOISE_INFLATION,VERY_LOW_CODE)
[PASS] #12 San sang Review 45 phut, Retro (Owner+Han) &amp; Thang xu ly dong doi 4 buoc -&gt; badReady=false (6 issues), goodReady=true
TONG KET: 12/12 PASS (0 FAIL)

--- BANG BURNDOWN ITERATION 3 (CHI TINH ISSUE DONE + MR DA MERGE) ---
Tong ke hoach: 30 SP | Velocity that: 18 SP
Day 01 | Ideal:   27 SP | Actual: 30 SP | Delta: +3 SP
Day 02 | Ideal:   24 SP | Actual: 25 SP | Delta: +1 SP
Day 03 | Ideal:   21 SP | Actual: 25 SP | Delta: +4 SP
Day 04 | Ideal:   18 SP | Actual: 17 SP | Delta: -1 SP
Day 05 | Ideal:   15 SP | Actual: 17 SP | Delta: +2 SP
Day 06 | Ideal:   12 SP | Actual: 14 SP | Delta: +2 SP
Day 07 | Ideal:    9 SP | Actual: 14 SP | Delta: +5 SP
Day 08 | Ideal:    6 SP | Actual: 14 SP | Delta: +8 SP
Day 09 | Ideal:    3 SP | Actual: 12 SP | Delta: +9 SP
Day 10 | Ideal:    0 SP | Actual: 12 SP | Delta: +12 SP

--- KIEM TOAN DONG GOP GIT (LOC LOCKFILE/VENDOR — CHI LA TIN HIEU THAM GIA, KHONG PHAI LOC QUY DOI FPTU) ---
Dev A &lt;dev.a@example.com&gt;    | Commits: 3 | Days: 3 | Raw+:  38 | Code+:  38 | Flags: OK
Dev B &lt;dev.b@example.com&gt;    | Commits: 2 | Days: 2 | Raw+:   9 | Code+:   9 | Flags: OK
Dev C &lt;dev.c@example.com&gt;    | Commits: 2 | Days: 2 | Raw+:  13 | Code+:  13 | Flags: OK
Dev D &lt;dev.d@example.com&gt;    | Commits: 1 | Days: 1 | Raw+:  10 | Code+:  10 | Flags: SINGLE_DAY_ONLY
Dev E &lt;dev.e@example.com&gt;    | Commits: 1 | Days: 1 | Raw+: 244 | Code+:   1 | Flags: SINGLE_DAY_ONLY, NOISE_INFLATION, VERY_LOW_CODE</div>

<p><strong>Bộ kiểm thử tự động — <code>04-bo-test-node-test.mjs</code></strong> (8 ca kiểm thử <code>node:test</code> xác minh mọi chốt quy trình Chương 6 — chạy <code>node 04-bo-test-node-test.mjs</code>):</p>
<pre><code class="language-javascript">// chay/wdp301-d6-5-lab/04-bo-test-node-test.mjs
// Bo 8 unit test tu dong (node:test) kiem chung toan bo cong quy trinh Chuong 6

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as wf from './workflow-audit.chuan.mjs';

const BASE_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_DIR = path.join(BASE_DIR, 'repo-demo');
const DIRTY_DIFF = fs.readFileSync(path.join(BASE_DIR, 'mr-dirty.diff'), 'utf8');
const CLEAN_DIFF = fs.readFileSync(path.join(BASE_DIR, 'mr-clean.diff'), 'utf8');
const ISSUES_DATA = JSON.parse(fs.readFileSync(path.join(BASE_DIR, 'iteration3-issues.json'), 'utf8'));

test('1. Branch &amp; commit validators enforce issue ID and Conventional Commits', () =&gt; {
  assert.equal(wf.validateBranchName('feat/61-peak-surcharge').valid, true);
  assert.equal(wf.validateBranchName('fix-stuff').valid, false);
  assert.equal(wf.validateCommitMessage('fix(booking): guard null actor (#66)').valid, true);
  assert.equal(wf.validateCommitMessage("Merge branch 'main' into feat/62-cancel-cutoff").valid, true);
  assert.equal(wf.validateCommitMessage('update code').valid, false);
});

test('2. Safe recovery never prescribes force-push on shared main', () =&gt; {
  const undoCmd = wf.selectRecoveryAction('undo_pushed_commit_on_main');
  assert.match(undoCmd, /git revert/);
  assert.match(undoCmd, /-m 1/);
  assert.doesNotMatch(undoCmd, /--force|reset --hard/);
  assert.match(wf.selectRecoveryAction('backport_hotfix_to_tag_branch'), /git cherry-pick/);
});

test('3. Conflict &amp; tag auditor rejects leftover conflict markers and lightweight tags', () =&gt; {
  const bad = wf.auditConflictAndTag('&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD&#92;na&#92;n=======&#92;nb&#92;n&gt;&gt;&gt;&gt;&gt;&gt;&gt; main', {
    name: 'v0.3.0-iter3',
    type: 'lightweight',
    message: '',
  });
  assert.equal(bad.passed, false);
  assert.ok(bad.issues.includes('UNRESOLVED_CONFLICT_MARKER'));
  assert.ok(bad.issues.includes('REQUIRE_ANNOTATED_TAG_WITH_MESSAGE'));
});

test('4. MR description requires Related to #id for bugs and Closes #id for features', () =&gt; {
  const bugAutoClose = wf.validateMrDescription({
    title: 'Fix IDOR cancellation guard',
    issueType: 'bug',
    description: 'Closes #63&#92;n## How to test&#92;n- node --test&#92;n- [x] Checked',
  });
  assert.equal(bugAutoClose.valid, false);
  assert.ok(bugAutoClose.errors.includes('BUG_MUST_NOT_AUTO_CLOSE_USE_RELATED_TO'));
});

test('5. Review Bot blocks secrets/console.log/debugger/allow_failure and warns on .gitlab-ci.yml edits', () =&gt; {
  const dirty = wf.scanGitDiff(DIRTY_DIFF);
  const rules = new Set(dirty.findings.map((f) =&gt; f.rule));
  assert.equal(dirty.exitCode, 1);
  for (const r of ['NO_HARDCODED_SECRET', 'NO_CONSOLE_LOG', 'NO_UNTRACKED_TODO', 'NO_DEBUGGER', 'NO_CI_ALLOW_FAILURE', 'CI_CONFIG_MODIFIED']) {
    assert.ok(rules.has(r), &#96;Missing rule &#36;{r}&#96;);
  }
  const ciFinding = dirty.findings.find((f) =&gt; f.rule === 'CI_CONFIG_MODIFIED');
  assert.equal(ciFinding.severity, 'warn');
  const cleanCiEdit = wf.scanGitDiff('+++ b/.gitlab-ci.yml&#92;n@@ -1,2 +1,3 @@&#92;n stages:&#92;n+  - build&#92;n');
  assert.equal(cleanCiEdit.exitCode, 0);
  assert.equal(cleanCiEdit.findings[0].rule, 'CI_CONFIG_MODIFIED');
  assert.equal(cleanCiEdit.findings[0].severity, 'warn');
  const clean = wf.scanGitDiff(CLEAN_DIFF);
  assert.equal(clean.exitCode, 0);
  assert.equal(clean.findings.length, 0);
});

test('6. Review comment auditor rejects blind LGTM and harsh personal remarks', () =&gt; {
  assert.equal(wf.auditReviewComment('LGTM').constructive, false);
  assert.equal(wf.auditReviewComment('Code viet te qua').constructive, false);
  assert.equal(
    wf.auditReviewComment('[suggestion] Extract peak surcharge rate into a named constant because magic numbers hide BR-02 rules.').constructive,
    true
  );
});

test('7. Burndown &amp; Velocity exclude Watermelon Status (In Review / Done without merged MR)', () =&gt; {
  const bv = wf.computeBurndownAndVelocity(ISSUES_DATA);
  assert.equal(bv.totalSp, 30);
  assert.equal(bv.velocitySp, 18);
  assert.equal(bv.burndown[bv.burndown.length - 1].actual, 12);
});

test('8. Git log contribution audit strips lockfile/vendor noise and flags Dev E', () =&gt; {
  const contribs = wf.auditGitContributions(REPO_DIR);
  const devE = contribs.find((c) =&gt; c.author.includes('Dev E'));
  assert.ok(devE, 'Dev E must appear in repo-demo history');
  assert.ok(devE.rawAdded &gt;= 200);
  assert.ok(devE.codeAdded &lt;= 5);
  assert.ok(devE.flags.includes('NOISE_INFLATION'));
  assert.ok(devE.flags.includes('SINGLE_DAY_ONLY'));
});</code></pre>
<div class="out">✔ 1. Branch &amp; commit validators enforce issue ID and Conventional Commits (0.9215ms)
✔ 2. Safe recovery never prescribes force-push on shared main (0.156791ms)
✔ 3. Conflict &amp; tag auditor rejects leftover conflict markers and lightweight tags (0.169542ms)
✔ 4. MR description requires Related to #id for bugs and Closes #id for features (0.176333ms)
✔ 5. Review Bot blocks secrets/console.log/debugger/allow_failure and warns on .gitlab-ci.yml edits (0.435833ms)
✔ 6. Review comment auditor rejects blind LGTM and harsh personal remarks (0.238959ms)
✔ 7. Burndown &amp; Velocity exclude Watermelon Status (In Review / Done without merged MR) (0.129083ms)
✔ 8. Git log contribution audit strips lockfile/vendor noise and flags Dev E (19.816666ms)
ℹ tests 8
ℹ suites 0
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 26.302042</div>

<p><strong>Cấu hình minh hoạ <code>.gitlab-ci.yml</code> chuẩn cho nhóm (đồng bộ đúng mẫu <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a> — chép vào thư mục gốc kho GitLab của bạn; không chạy trong môi trường ngoại tuyến):</strong></p>
<pre><code class="language-yaml"><span class="tok-comment"># .gitlab-ci.yml — Chạy đúng 1 pipeline cho mỗi MR &amp; khi đẩy lên main (chống nhân đôi)</span>
workflow:
  rules:
    - if: '&#36;CI_PIPELINE_SOURCE == "merge_request_event"'
    - if: '&#36;CI_COMMIT_BRANCH &amp;&amp; &#36;CI_OPEN_MERGE_REQUESTS'
      when: never
    - if: '&#36;CI_COMMIT_BRANCH == &#36;CI_DEFAULT_BRANCH'

default:
  image: node:22-alpine
  cache:
    key:
      files:
        - server/package-lock.json
    paths:
      - server/.npm/
  before_script:
    - cd server
    - npm ci --cache .npm --prefer-offline

stages:
  - lint
  - test

lint_and_review_bot:
  stage: lint
  variables:
    GIT_DEPTH: 0
  script:
    <span class="tok-comment"># Ảnh node:22-alpine không kèm git; cài thêm để chạy git fetch/diff trên pipeline MR</span>
    - apk add --no-cache git
    - npm run lint
    <span class="tok-comment"># Chỉ chạy Review Bot ở pipeline MR sau khi xuất trọn diff kho mã ra tệp mr.diff</span>
    - |
      if [ "&#36;CI_PIPELINE_SOURCE" = "merge_request_event" ]; then
        git fetch origin "&#36;CI_MERGE_REQUEST_TARGET_BRANCH_NAME"
        git diff "origin/&#36;CI_MERGE_REQUEST_TARGET_BRANCH_NAME...HEAD" -- ':/' ':(top,exclude)server/scripts/review-bot.mjs' ':(top,exclude).gitlab-ci.yml' ':(top,exclude).gitlab' &gt; mr.diff
        node scripts/review-bot.mjs mr.diff
      fi

unit_and_api_tests:
  stage: test
  allow_failure: false
  script:
    - npm test</code></pre>

<p><strong>Lấy tệp CLI đầy đủ <code>server/scripts/review-bot.mjs</code> ở đâu?</strong> Chép nguyên bản Review Bot có phần CLI (đọc đường dẫn tệp diff từ <code>process.argv[2]</code> và kết thúc bằng <code>process.exit(r.exitCode)</code>) ở <strong><a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3, Mục 6</a></strong> (<code>02-review-bot.mjs</code>) rồi lưu vào <code>server/scripts/review-bot.mjs</code>. Chú ý lý do job CI bọc bước bot trong <code>if [ "&#36;CI_PIPELINE_SOURCE" = "merge_request_event" ]</code> và đặt <code>GIT_DEPTH: 0</code>: khi push thẳng lên <code>main</code> sau khi merge, biến <code>&#36;CI_MERGE_REQUEST_TARGET_BRANCH_NAME</code> rỗng, còn clone nông (shallow) không tìm được điểm rẽ nhánh <code>origin/main...HEAD</code>. Nếu nhóm muốn bot in thêm cảnh báo không chặn cứng <code>CI_CONFIG_MODIFIED</code> (<code>warn</code>) từ hàm <code>scanGitDiff()</code> ở trên, hãy bổ sung quy tắc đó vào <code>review-bot.mjs</code>, bỏ <code>':(top,exclude).gitlab-ci.yml'</code> khỏi lệnh <code>git diff</code> và không viết từ khoá bị cấm trong chú thích YAML — đồng thời luôn nhớ bot chỉ là tín hiệu cảnh báo, còn <strong>Maintainer đọc diff</strong> mới là chốt bảo mật thật sự.</p>

<p>Danh mục tóm tắt gói hồ sơ Mốc 6 để chép sang GitLab &amp; OneDrive (mẫu điền sẵn đầy đủ lưu tại <code>chay/wdp301-d6-5-lab/mau-ho-so-moc-6-courtbook-g07.md</code>):</p>
<pre><code class="language-text">GOI HO SO MOC 6 — NHOM G07 (COURTBOOK)
- Thu muc goc kho GitLab:
  * GIT_WORKFLOW.md (GitHub Flow + the chu thich, quy uoc nhanh/commit, git revert &lt;sha&gt; / git revert -m 1 &lt;merge-sha&gt;, cherry-pick)
  * .gitlab/merge_request_templates/Default.md (Closes #id vs Related to #id + cach test + checklist)
  * .gitlab-ci.yml (workflow: rules, GIT_DEPTH: 0, lint + review-bot quet mr.diff tren MR + npm test, allow_failure: false)
  * server/scripts/review-bot.mjs (chep tu Bai 6.3 Muc 6) + server/package.json (script lint &amp; test) + server/package-lock.json
  * Settings -&gt; Repository -&gt; Protected branches (main): Allowed to push and merge = No one; Allowed to merge = Maintainers; Force push = OFF
  * Settings -&gt; Merge requests -&gt; Merge checks: Pipelines must succeed = ON; All threads must be resolved = ON
  * Day the chu thich: git tag -a m6-git-mr-iteration-v1.0 -m "Milestone 6 ready" &amp;&amp; git push origin m6-git-mr-iteration-v1.0
- Thu muc OneDrive cua nhom:
  * 03_Logs/Tasks_Issues_Log_Iter3.md (0 Issue dang lam thieu Assignee, 0 Done thieu MR, Velocity = 18/30 SP)
  * 04_Minutes/MoM_Iter3_Review_Retro.md (Lich 45 phut + dong bang T-24h + 1-3 hanh dong Retro co Owner &amp; Han)</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Cài Git hook <code>commit-msg</code> cục bộ:</strong> Gắn hàm <code>validateCommitMessage()</code> vào tệp <code>.githooks/commit-msg</code> (và chạy <code>git config core.hooksPath .githooks</code>) để các lời nhắn mơ hồ như <code>"update code"</code> bị chặn ngay trên laptop trước cả khi đẩy lên GitLab.</li>
  <li><strong>Thử thách 2 — Tạo tệp <code>.mailmap</code> gộp danh tính hai email:</strong> Nếu đồng đội lỡ commit ở nhà bằng Gmail cá nhân và lên trường bằng email <code>@fpt.edu.vn</code>, hãy tạo tệp <code>.mailmap</code> ở gốc repo để <code>git log --format='%aN|%aE'</code> tự gom đúng về một tác giả duy nhất.</li>
  <li><strong>Thử thách 3 — Mở đường sang Chương 7 (Triển khai &amp; Release Document):</strong> Sinh bản nháp danh sách thay đổi (<em>changelog</em>) giữa thẻ <code>v0.2.0-iter2</code> và <code>v0.3.0-iter3</code> bằng lệnh <code>git log v0.2.0-iter2..v0.3.0-iter3 --oneline --no-merges</code> để chuẩn bị nền cho Release Document ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Bài 7.2</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Lưu các tệp khởi đầu ở Mục 3 (cùng bản đã sửa <code>workflow-audit.chuan.mjs</code>, <code>03-kiem-toan-ban-chuan.mjs</code> và <code>04-bo-test-node-test.mjs</code>) vào một thư mục <code>lab-ch6/</code> trên máy (hoặc chạy trong <code>chay/wdp301-d6-5-lab/</code>), rồi chạy lần lượt <code>bash 01-dien-tap-git-nhom.sh</code>, <code>node 02-kiem-toan-ban-loi.mjs</code> (xác nhận <code>0/12 PASS</code>), <code>node 03-kiem-toan-ban-chuan.mjs</code> (xác nhận <code>12/12 PASS</code> và đọc kỹ bảng Burndown lẫn bảng đóng góp Git) và <code>node 04-bo-test-node-test.mjs</code> (xác nhận <code>8/8 pass</code>).</li>
    <li>Mở kho GitLab dự án của chính bạn (từ Bài 0.7), tạo nhánh thiết lập đúng quy ước (ví dụ <code>chore/70-git-workflow-ci-setup</code>) để đưa đủ bộ quy chuẩn và CI vào cùng lúc: <code>GIT_WORKFLOW.md</code>, <code>.gitlab/merge_request_templates/Default.md</code>, <code>.gitlab-ci.yml</code> (theo mẫu Bài 6.3 ở phần Lời giải), <code>server/scripts/review-bot.mjs</code> (chép từ Bài 6.3 Mục 6), kèm <code>server/package.json</code> đã có sẵn hai script <code>"lint"</code> và <code>"test"</code> cùng tệp <code>server/package-lock.json</code>. Chạy thử <code>npm run lint</code> và <code>npm test</code> xanh ngay trên máy trước khi push.</li>
    <li>Đẩy nhánh thiết lập lên GitLab, mở một Merge Request thật và <strong>chờ pipeline CI chạy xanh hoàn toàn trên MR</strong> (xác nhận Runner, <code>npm ci</code>, lint, Review Bot và <code>node --test</code> đều chạy thông suốt trước khi khoá điều kiện gộp). Thực hiện ít nhất 1 luồng review gắn nhãn thật (<code>[suggestion]</code> hoặc <code>[nit]</code> — nếu học Solo Mode thì tự đổi mũ Reviewer soát kỹ diff của chính mình), resolve thread rồi mới bấm Merge.</li>
    <li>Sau khi pipeline đã chứng minh chạy xanh, bật đủ 4 chốt bảo vệ cho <code>main</code> ở đúng hai trang cài đặt GitLab: vào <strong>Settings &rarr; Repository &rarr; Protected branches</strong> (<code>Allowed to push and merge: No one</code>, <code>Allowed to merge: Maintainers</code>, tắt <code>Allowed to force push</code>) và <strong>Settings &rarr; Merge requests &rarr; Merge checks</strong> (tích <code>Pipelines must succeed</code> và <code>All threads must be resolved</code>).</li>
    <li>Chạy kiểm toán Tasks/Issues Log &amp; đóng góp Git lọc nhiễu (<code>git log main --no-merges --format='@@@%aN|%aE|%ad' --date=short --numstat</code>), lưu kịch bản Review 45 phút và Biên bản Retro Start/Stop/Continue vào OneDrive <code>04_Minutes/</code>, rồi tạo và đẩy tường minh thẻ chú thích (nhớ rằng <code>git push</code> thường không đẩy tag): <code>git tag -a m6-git-mr-iteration-v1.0 -m "Milestone 6: Git Flow, MR &amp; Review ready" &amp;&amp; git push origin m6-git-mr-iteration-v1.0</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 12 mục kiểm toán Lab 6 và 8 test <code>node:test</code> chạy xanh trên máy, kho GitLab dự án của bạn có pipeline MR chạy xanh + nhánh <code>main</code> đã khoá + bật đủ 2 Merge checks + tối thiểu 1 MR đã review có nhãn + thẻ chú thích <code>m6-git-mr-iteration-v1.0</code> hiển thị ở <strong>Code &rarr; Tags</strong>, và OneDrive có đủ Tasks/Issues Log sạch kèm Biên bản Retro chốt 1–3 hành động có Owner và hạn chót.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">GitHub Flow + Annotated Tag (Luồng nhánh gọn + Thẻ chú thích)</span><span class="v">Mô hình dùng một nhánh <code>main</code> luôn chạy được, nhánh tính năng ngắn theo Issue, MR có review và thẻ có chú thích (<code>v0.3.0-iter3</code>) để chốt từng iteration.</span></div>
  <div class="kv"><span class="k">Conventional Commits (Lời nhắn commit theo chuẩn)</span><span class="v">Quy ước tiêu đề commit dạng <code>type(scope): mô tả</code> giúp lịch sử Git sạch, dễ đọc khi đồng đội review và giảng viên kiểm tra.</span></div>
  <div class="kv"><span class="k"><code>git revert</code> vs <code>git reset</code> (Hoàn tác an toàn so với viết lại lịch sử)</span><span class="v"><code>revert</code> tạo commit mới đảo ngược lỗi mà không đụng lịch sử chung; <code>reset --hard</code> viết lại lịch sử nên tuyệt đối không force-push lên <code>main</code> chung.</span></div>
  <div class="kv"><span class="k"><code>Closes #id</code> vs <code>Related to #id</code> (Đóng tự động so với Liên kết Issue)</span><span class="v">Từ khoá trong MR GitLab: dùng <code>Closes #id</code> để tự đóng Feature/Task khi merge, còn Bug phải dùng <code>Related to #id</code> để QA kiểm lại rồi mới đóng.</span></div>
  <div class="kv"><span class="k">Branch Protection &amp; Merge Checks (Bảo vệ nhánh &amp; Điều kiện gộp)</span><span class="v">Hàng rào máy chủ GitLab cấu hình ở 2 nơi: <strong>Settings &rarr; Repository &rarr; Protected branches</strong> (chặn push thẳng &amp; force-push, chỉ Maintainers được merge) và <strong>Settings &rarr; Merge requests &rarr; Merge checks</strong> (ép CI xanh &amp; giải quyết hết thread).</span></div>
  <div class="kv"><span class="k">Watermelon Status (Trạng thái Dưa Hấu)</span><span class="v">Lỗi quản lý kinh điển: bảng tiến độ "xanh vỏ" (báo Done) nhưng bên trong "đỏ ruột" (mã chưa merge, chưa chạy CI), làm ảo Burndown và Velocity.</span></div>
  <div class="kv"><span class="k">Noise-Filtered Git Audit (Kiểm toán Git lọc nhiễu)</span><span class="v">Đọc <code>git log --numstat</code> sau khi loại bỏ lockfile, thư viện vendor và bản build — dùng làm tín hiệu tham gia sớm kết hợp lịch sử MR (không phải LOC quy đổi FPTU).</span></div>
  <div class="kv"><span class="k">4-Step Escalation Ladder (Thang leo thang bằng chứng 4 bước)</span><span class="v">Quy trình chuyên nghiệp xử lý đồng đội không đóng góp: trao đổi 1-1 &rarr; cam kết hạn ngắn bằng chữ &rarr; tổng hợp bằng chứng Git/Issue &rarr; báo sớm giảng viên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kỷ luật Git nhóm (nhánh gắn mã Issue, Conventional Commits, giải xung đột bình tĩnh, dọn nhánh sau squash bằng <code>-D</code>, <code>git revert</code> an toàn và thẻ có chú thích) giúp 5 người đẩy mã êm ru vào cùng một nhánh <code>main</code>.</li>
  <li>Một Merge Request chuẩn kết hợp mẫu mô tả chặt (<code>Closes #id</code> cho tính năng, <code>Related to #id</code> cho bug) với Review Bot tự động, tệp <code>.gitlab-ci.yml</code> (<code>workflow: rules</code>, <code>allow_failure: false</code>), nhận xét gắn nhãn văn minh và 4 tầng Branch Protection.</li>
  <li>Tuyệt đối tránh <strong>Trạng thái Dưa Hấu</strong>: chỉ cộng Story Points vào Burndown và Velocity khi Issue đã xanh CI, qua review và thực sự được merge vào <code>main</code>.</li>
  <li>Luôn lọc <code>package-lock.json</code> và <code>vendor/</code> khi đọc <code>git log --numstat</code>, đồng thời đối chiếu mọi cờ cảnh báo (như <code>SINGLE_DAY_ONLY</code> sau squash-merge) với lịch sử MR trên GitLab thay vì coi số dòng thô là LOC quy đổi FPTU.</li>
  <li>Chuẩn bị cho mỗi buổi On-going Assessment 45 phút bằng luật đóng băng <code>main</code> T-24h, tài khoản demo sẵn dữ liệu, video dự phòng, chia lát cắt dọc rõ chủ và biên bản Retro chốt 1–3 hành động có Owner và hạn kiểm.</li>
  <li>Tiếp theo: kiểm tra phản xạ xử lý tình huống Chương 6 với 8 câu trắc nghiệm ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-6-quiz">Bài 6.6</a>, rồi bước vào triển khai hệ thống, viết Release Document và bảo vệ cuối kỳ ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Chương 7</a>.</li>
</ul>

<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Pro Git Book (Tài liệu Git chính thức, ấn bản 2)</span><span class="lc-sub">Tài liệu gốc đầy đủ về quản lý nhánh, hợp nhất, giải xung đột, gắn thẻ phiên bản và truy vấn lịch sử bằng git log.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-revert" target="_blank" rel="noopener">
  <span class="lc-ico">↩️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Git — git-revert</span><span class="lc-sub">Hướng dẫn hoàn tác an toàn các commit đã đẩy lên nhánh main chung mà không viết lại lịch sử của cả nhóm.</span></span>
</a>
<a class="link-card" href="https://www.conventionalcommits.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Đặc tả Conventional Commits 1.0.0</span><span class="lc-sub">Chuẩn viết lời nhắn commit (feat, fix, scope, breaking changes) giúp lịch sử nhóm sạch và dễ sinh changelog.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab — Merge Requests, CI/CD &amp; Protected Branches</span><span class="lc-sub">Cấu hình mẫu MR, từ khoá Closes/Related, workflow: rules, khoá cache và chốt bảo vệ nhánh trên GitLab.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (Bản chính thức 2020)</span><span class="lc-sub">Tài liệu gốc về nhịp Sprint (Iteration), Daily Stand-up, Sprint Review, Retrospective và Definition of Done.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — III. Config</span><span class="lc-sub">Giải thích vì sao mọi bí mật như JWT_SECRET và mật khẩu CSDL phải tách sang biến môi trường, tuyệt đối không vào Git.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.6 — Chapter 6 quiz|||6.6 — Kiểm tra Chương 6",
      slug: "wdp301-d6-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 6 (Bài 6.1–6.5): GitHub Flow & lát cắt dọc, Squash-merge & đảo chiều Rebase, Revert & Cherry-pick, mẫu MR & nhận xét gắn nhãn, GitLab CI & Branch Protection, xử lý lộ .env, Burndown/DoD & Review 45 phút, và kiểm toán đóng góp Git cùng thang xử lý đồng đội khó.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 6 · Lesson 6.6 · Quiz (All Iterations — Git Workflow, Merge Requests, CI &amp; Team Operations · CLO4, CLO5 · CQ3.1, CQ3.3, CQ7.1, CQ18.2)</span>
<h2>Check if your team&#39;s Git flow, Merge Requests, CI gates and iteration habits can survive a real 45-minute WDP301 review</h2>
<p class="lead">Eight scenario-based questions (15 minutes) synthesizing all of Chapter 6 from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Lesson 6.1</a> through <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a> across <strong>ClinicBook (Group G03)</strong> and <strong>CourtBook (Group G07)</strong>. Picture Chapter 6 like a <strong>busy five-chef restaurant kitchen during dinner service</strong>: every chef works on their own prep station (feature branch), the head chef inspects every dish before it leaves the pass (Merge Request &amp; CI), orders are tracked honestly on the ticket rail (Tasks/Issues Log &amp; Burndown), and nobody quietly covers for a missing chef until the restaurant closes. Every question places you inside a realistic Git rescue, code review, or On-going Assessment checkpoint.</p>

<div class="callout ok">
  <p><strong>Target score: 7/8 or higher.</strong> Studying solo? Answer each scenario wearing all three hats — Maintainer, Peer Reviewer, and Iteration Lead — just like in <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project</a>. Before clicking start, scan five high-leverage terms tied to our kitchen analogy:</p>
  <ul>
    <li><strong>GitHub Flow &amp; Annotated Tag:</strong> One clean main kitchen counter (protected <code>main</code>), short prep tickets (<code>&lt;type&gt;/&lt;issue-id&gt;-&lt;slug&gt;</code>), and stamped shift milestones (<code>git tag -a v0.1.0-iter1</code>) pushed explicitly with <code>git push origin &lt;tag&gt;</code>.</li>
    <li><strong>Squash-merge &amp; Rebase:</strong> Squash collapses a messy multi-day branch into one new commit hash on <code>main</code> (so local cleanup needs <code>git branch -D</code> after verifying the merge), while <code>git rebase main</code> flips conflict markers so <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> is <code>main</code> and the lower block is your commit.</li>
    <li><strong>Merge Request (MR) &amp; Branch Protection:</strong> The pass inspection before any dish reaches the customer — template + <code>Closes #id</code> for features vs <code>Related to #id</code> + <code>status::ready-for-retest</code> for QA bugs, backed by <code>workflow: rules</code>, blocking CI (no <code>allow_failure: true</code>), and four protection layers.</li>
    <li><strong>Watermelon Status &amp; Definition of Done (DoD):</strong> Green outside, red inside — local unmerged code counts as <code>0 SP</code> in Burndown and Velocity until reviewed, CI-green, and merged to <code>main</code>.</li>
    <li><strong>Rated LOC (180/720) &amp; Hourensou (Report – Contact – Consult):</strong> Git line counts from <code>git log --numstat</code> are only an early participation signal (never FPTU&#39;s rated LOC formula, which lecturers evaluate by complexity and quality), and surfacing blockers early beats hiding behind &quot;90% done&quot;.</li>
  </ul>
</div>

<h3>Self-check before you start</h3>
<p>Each statement below maps straight to the 8 quiz scenarios and links back to its source lesson. Scan the list first — if any item feels shaky, revisit that lesson for five minutes before starting:</p>
<ul>
  <li><strong>I can</strong> justify choosing lightweight GitHub Flow + vertical slices (model &rarr; API &rarr; UI per member for individual Q&amp;A) over 5-branch GitFlow for a 1-semester project, and push annotated tags explicitly via <code>git push origin v0.1.0-iter1</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Lesson 6.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2</a>).</li>
  <li><strong>I can</strong> follow Conventional Commits 1.0.0 (<code>feat</code>/<code>fix</code> + optional team types) and explain why <code>git branch -d</code> rejects a squash-merged branch once its remote upstream is deleted and pruned via <code>git fetch -p</code> (since <code>-d</code> checks against <code>HEAD</code> when no upstream remains), so you clean up with <code>git branch -D</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
  <li><strong>I can</strong> resolve merge and rebase conflicts calmly — knowing that <code>git rebase main</code> flips <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> to represent <code>main</code> — and back out safely with <code>--abort</code> before re-running tests (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2</a>).</li>
  <li><strong>I can</strong> rescue shared history safely using <code>git revert</code> (never <code>reset --hard</code> + <code>push --force</code> on shared <code>main</code>), isolate a single hotfix with <code>git cherry-pick</code>, and park unfinished edits with <code>git stash</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
  <li><strong>I can</strong> write a complete GitLab MR description, distinguish <code>Closes #id</code> (Feature/Task) from <code>Related to #id</code> + <code>status::ready-for-retest</code> (QA Bug), and leave constructive labeled review comments (<code>[blocker]</code>, <code>[suggestion]</code>, <code>[nit]</code>, <code>[question]</code>) instead of blind &quot;LGTM&quot; (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
  <li><strong>I can</strong> configure <code>.gitlab-ci.yml</code> with <code>workflow: rules</code> (avoiding duplicate pipelines), <code>npm ci</code> cache keyed by <code>package-lock.json</code>, and blocking lint/review-bot/test stages (zero <code>allow_failure: true</code> or <code>|| true</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
  <li><strong>I can</strong> explain GitLab Free&#39;s exact Branch Protection &amp; Merge Check limits: <code>Allowed to merge: Maintainers</code> does NOT stop a Maintainer from self-merging, and <code>All threads must be resolved</code> blocks every open thread including <code>[nit]</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
  <li><strong>I can</strong> respond immediately when <code>.env</code> is pushed even to an unmerged feature branch: revoke and rotate every leaked credential FIRST, verify <code>.gitignore</code> / <code>.env.example</code>, then clean history — knowing <code>git rm</code> or <code>git revert</code> never erases old commits (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>).</li>
  <li><strong>I can</strong> run concise stand-ups (<code>CQ3.1</code>), keep an honest Tasks/Issues Log, spot Watermelon Status on Burndown/Velocity charts, freeze <code>main</code> at <code>T-24h</code> before a 45-minute team review (<code>CQ7.1</code>), and run Start/Stop/Continue retros (<code>CQ18.2</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Lesson 6.4</a>).</li>
  <li><strong>I can</strong> audit team participation fairly using filtered <code>git log --numstat</code> + GitLab MR history (understanding why Squash-merge shows <code>activeDays = 1</code> and why raw Git lines are NOT FPTU&#39;s rated LOC) and apply the 4-step evidence escalation for non-contributing teammates (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Lesson 6.4</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — believing "we all pushed code to GitLab and moved cards to Done at midnight" equals a strong CLO4 score.</strong> The five quiz traps mirror five common mistakes in team software projects:</p>
  <ul>
    <li><strong>Branch &amp; tag trap:</strong> Copying heavy 5-branch GitFlow for a 1-semester project slows integration, and running <code>git push origin main</code> never pushes your local annotated tags to GitLab.</li>
    <li><strong>Rebase &amp; force-push trap:</strong> Assuming <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> is still your branch during <code>git rebase main</code> wipes your own work, while <code>git reset --hard</code> + <code>push --force</code> on <code>main</code> breaks every teammate&#39;s repo.</li>
    <li><strong>Paper-gate MR/CI trap:</strong> Clicking &quot;LGTM&quot; blindly, closing QA bugs prematurely with <code>Closes #id</code>, adding <code>allow_failure: true</code>, or assuming <code>git rm .env</code> removes leaked secrets from an unmerged branch leaves real vulnerabilities wide open.</li>
    <li><strong>Watermelon Burndown trap:</strong> Counting unmerged laptop code as Done SP and merging new features at 1 AM before review crashes the live 45-minute demo.</li>
    <li><strong>LOC &amp; silent-carry trap:</strong> Confusing <code>git log --numstat</code> with FPTU&#39;s rated LOC (180/720), misjudging a squash-merged teammate from <code>activeDays = 1</code>, or silently covering for a ghost teammate until Week 9 hurts fairness and may be viewed as misrepresenting individual contribution (ask your lecturer early).</li>
  </ul>
</div>

<h3>Chapter 6 roadmap at a glance</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">6.1 · Baseline</span> <span class="lz-t">Feature Branches &amp; Vertical Slices</span> <span class="lz-d">Establish why CLO4 grades collaboration on GitLab, keep <code>main</code> runnable, slice features vertically for individual Q&amp;A, and prefer small MRs (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Lesson 6.1</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.2 · Git Flow</span> <span class="lz-t">Branching, Conflicts &amp; Safe Rescue</span> <span class="lz-d">Master GitHub Flow + annotated tags, Conventional Commits, Merge vs Rebase vs Squash, calm conflict resolution, and rescue tools (<code>stash</code>, <code>cherry-pick</code>, <code>revert</code>, <code>reflog</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.3 · MR &amp; CI</span> <span class="lz-t">Code Review &amp; Automated Gates</span> <span class="lz-d">Run the 7-step MR lifecycle, labeled polite reviews, <code>.gitlab-ci.yml</code> (<code>workflow: rules</code> + Review Bot + tests), and 4-layer Branch Protection on GitLab (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.4 · Iterations</span> <span class="lz-t">Stand-ups, Burndown, Review &amp; Fairness</span> <span class="lz-d">Operate stand-ups (<code>CQ3.1</code>), honest Tasks/Issues Logs, Burndown/Velocity DoD, 45-minute team reviews (<code>CQ7.1</code>), Retro/Minutes (<code>CQ18.2</code>), and evidence-based escalation (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Lesson 6.4</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.5–6.6 · Gate &rarr; Ch7</span> <span class="lz-t">Lab Audit, Quiz &rarr; Deploy &amp; Defense</span> <span class="lz-d">After passing the 12-point audit (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>) and this 8-question quiz, advance to Chapter 7 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-7-1-defense">Lesson 7.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Lesson 7.2</a>) for deployment, Release Document, and Final Presentation.</span>
  </div>
</div>

<h3>📋 Ready-to-fill checklists &amp; templates before On-going review</h3>
<p>Keep these three compact artifacts in your repository and OneDrive before your next 45-minute team review (note: always prioritize official forms if your lecturer distributes FU&#39;s <em>Guides &amp; Templates</em>):</p>

<h4>1. GitLab 4-layer protection audit table (GitLab Free)</h4>
<table>
  <thead>
    <tr>
      <th>Layer &amp; Setting Page</th>
      <th>Recommended Value</th>
      <th>What it protects (and its exact limit)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>Settings &rarr; Repository &rarr; Protected branches</code></td>
      <td><code>main</code>: Allowed to push = <code>No one</code>; Allowed to merge = <code>Maintainers</code>; Allow force push = <code>Off</code></td>
      <td>Stops direct pushes and history rewrites; still requires team discipline so Maintainers do not self-merge without peer review.</td>
    </tr>
    <tr>
      <td><code>Settings &rarr; Merge requests &rarr; Merge checks</code></td>
      <td><code>Pipelines must succeed</code> = <code>On</code>; <code>All threads must be resolved</code> = <code>On</code></td>
      <td>Blocks red CI (when jobs do not set <code>allow_failure: true</code>) and forces every review thread (including <code>[nit]</code>/<code>[question]</code>) to be answered and resolved.</td>
    </tr>
    <tr>
      <td><code>.gitlab-ci.yml</code> + <code>review-bot.mjs</code></td>
      <td><code>workflow: rules</code> + <code>lint</code> / <code>test</code> stages + <code>npm ci</code> cache</td>
      <td>Runs one pipeline per MR, catches hardcoded secrets/<code>console.log</code>/failing tests before human review.</td>
    </tr>
    <tr>
      <td><code>.gitlab/merge_request_templates/Default.md</code></td>
      <td>Summary + <code>Closes #id</code> (Feature) or <code>Related to #id</code> (Bug) + test evidence</td>
      <td>Guarantees every merged change links back to the graded Tasks/Issues Log.</td>
    </tr>
  </tbody>
</table>

<h4>2. Async Stand-up 3-line template (CQ3.1 / Hourensou)</h4>
<pre><code class="language-text">[Stand-up · Date YYYY-MM-DD · Iteration N · Member Name]
1. Done since last check-in: Merged MR !&lt;mr-id&gt; (Closes #&lt;issue-id&gt;) — &lt;screen/endpoint&gt;.
2. In progress today: Working on #&lt;issue-id&gt; (branch feat/&lt;id&gt;-&lt;slug&gt;), targeting MR by &lt;time&gt;.
3. Blockers / help needed: Stuck on &lt;exact error or rule&gt; — need @&lt;teammate&gt; for 10-min pairing.</code></pre>

<h4>3. Iteration Retro &amp; Action Plan snippet (CQ18.2)</h4>
<pre><code class="language-text"># Iteration N Retrospective — [Group ID · Project Name]
- Start (do next iteration): Freeze main at T-24h before review; tag every MR comment with [blocker]/[nit].
- Stop (quit doing): Counting unmerged local code in Burndown; pushing secrets or committing node_modules/ or vendor/ at midnight; counting lockfile lines toward contribution (still commit package-lock.json for npm ci).
- Continue (keep doing): Daily small MRs (&lt;250 lines) and vertical-slice ownership per member.
- Concrete Actions (max 3, owned &amp; dated):
  1. [Owner: @lead] Enable Protected Branch + Merge Checks by Day 1 of Iteration N+1.
  2. [Owner: @qa] Audit RTM + Related-to Bug Issues every Friday before stand-up.</code></pre>

<h3>🎯 What the lecturer asks</h3>
<p>Rehearse direct 30-second answers to the four FLM Constructive Questions covered in Chapter 6 (<code>CQ3.3</code>, <code>CQ3.1</code>, <code>CQ7.1</code>, <code>CQ18.2</code>). Notice why weak answers lose CLO4/CLO5 points immediately:</p>
<ol>
  <li><strong>CQ3.3 — &quot;Which Git commands do you use, and how do you use them?&quot;</strong>
    <ul>
      <li><strong>Model answer:</strong> &quot;We run GitHub Flow on GitLab: every issue starts from updated <code>main</code> (<code>git switch main &amp;&amp; git pull --ff-only</code>, then <code>git switch -c feat/43-slot-filter</code>), commits follow Conventional Commits, we sync with <code>git merge main</code> or rebase private branches calmly, open an MR with CI green, delete the branch afterward (<code>git fetch -p</code> + <code>git branch -d</code>, or <code>-D</code> after squash-merge), tag each iteration with <code>git tag -a</code> + <code>git push origin &lt;tag&gt;</code>, and rescue mistakes on shared <code>main</code> strictly via <code>git revert</code>.&quot;</li>
      <li><strong>Common weak answer:</strong> &quot;We just run <code>git add .</code>, <code>git commit -m &#39;update&#39;</code>, and <code>git push origin main</code> whenever we finish coding.&quot;</li>
      <li><strong>Why it fails:</strong> Pushing straight to <code>main</code> with vague messages destroys traceability, breaks peer review, and proves zero Git teamwork discipline under CLO4.</li>
    </ul>
  </li>
  <li><strong>CQ3.1 — &quot;What did your team finish last week, what is in progress, and what is blocking you?&quot;</strong>
    <ul>
      <li><strong>Model answer:</strong> &quot;Last week we merged 4 issues (<code>#21–#24</code>, 14 SP) meeting Definition of Done with passing CI; today <code>#25</code> is in review (MR <code>!25</code>) and <code>#26</code> is in progress; our current blocker is a boundary mismatch on the 120-min cancel cutoff <code>BR-05</code> (numbered <code>BR-07</code> in Lesson 6.4) which Dev B and Dev C are pairing on today, logged transparently on our GitLab Issue Board.&quot;</li>
      <li><strong>Common weak answer:</strong> &quot;Everything is about 80–90% done and we have no blockers at all.&quot;</li>
      <li><strong>Why it fails:</strong> &quot;90% done&quot; with zero merged MRs is classic Watermelon Status — lecturers immediately inspect the GitLab Issue Board and see the gap.</li>
    </ul>
  </li>
  <li><strong>CQ7.1 — &quot;Which screens are ready to demo right now, and how will your team run the 45-minute review?&quot;</strong>
    <ul>
      <li><strong>Model answer:</strong> &quot;Five vertical-slice flows (one per member of our 5-person team) are merged on frozen <code>main</code> (frozen at T-24h) and tagged <code>v0.2.0-iter2</code>. We divide our 45-minute team slot into a 5-minute scope &amp; architecture recap, 18 minutes of live end-to-end demo where each of the five members presents their own vertical slice, 7 minutes walking through our GitLab Tasks/Issues Log and test evidence, and 15 minutes for individual Q&amp;A, with a backup laptop and recorded screencast ready.&quot;</li>
      <li><strong>Common weak answer:</strong> &quot;Our Team Lead will share screen and show the whole app while we finish merging two last-minute branches right before class.&quot;</li>
      <li><strong>Why it fails:</strong> Last-minute merges crash live demos, and letting one person present prevents teammates from proving their individual ownership and CLO5 communication.</li>
    </ul>
  </li>
  <li><strong>CQ18.2 — &quot;How do you evaluate your team&#39;s process and individual contributions fairly?&quot;</strong>
    <ul>
      <li><strong>Model answer:</strong> &quot;At each iteration end we run a blame-free Start/Stop/Continue retro logged in OneDrive Meeting Minutes with 2–3 owned actions. For contribution fairness we cross-check GitLab Issue closures, reviewed MRs, and filtered <code>git log --numstat</code> (accounting for Squash-merge collapsing days) — knowing raw lines are only an early signal while your rubric determines official rated LOC (180/720). Whenever someone goes silent, we follow our 4-step evidence escalation and notify you early instead of covering for them.&quot;</li>
      <li><strong>Common weak answer:</strong> &quot;Everyone worked equally hard so we gave all five members 100%, and we counted total lines in GitHub/GitLab insights as our LOC.&quot;</li>
      <li><strong>Why it fails:</strong> Covering up non-contribution may be viewed as misrepresenting individual contribution (ask your lecturer early), and raw Git lines include lockfile/vendor noise that does not reflect rated LOC complexity and quality.</li>
    </ul>
  </li>
</ol>

<h3>🏢 At work: why tech leads care more about Git &amp; teamwork habits than raw coding speed</h3>
<div class="note-ct">
  <p>In real production setups — for example, <code>cuongthai.com</code> runs a Next.js/React front end, a Node.js + Express + TypeScript backend, PostgreSQL via Prisma, Docker behind nginx, Git-managed code deployed deliberately by script rather than blind push-to-deploy, and internal board/sprint/issue/review tracking on <strong>CT Work</strong> — many engineering teams and OJT mentors pay close attention to three Chapter 6 habits:</p>
  <ul>
    <li><strong>Small, reviewable Merge Requests with green CI:</strong> A 120-line MR linked to a ticket, with clear test steps and passing automated checks, gets reviewed in ten minutes; a 2,000-line midnight dump stalls the entire sprint.</li>
    <li><strong>Safe Git hygiene under pressure:</strong> Senior engineers watch whether you reach for <code>git revert</code> and <code>git cherry-pick</code> calmly during an incident instead of panic-running <code>reset --hard</code> or pushing credentials onto a feature branch.</li>
    <li><strong>Hourensou (early bad news) over heroics:</strong> Flagging a blocker on Day 3 with concrete evidence lets the team re-plan calmly; hiding behind &quot;almost done&quot; until review day erodes trust faster than any technical bug.</li>
  </ul>
</div>

<h3>💼 Interviewer will ask</h3>
<p>OJT and junior fullstack interviewers almost always test Git workflow, code review maturity, and how you handled a tough team situation. Practice crisp 20–30 second answers:</p>
<ol>
  <li><strong>&quot;You accidentally merged a buggy commit into <code>main</code> that teammates already pulled. How do you undo it safely?&quot;</strong>
    <ul>
      <li><strong>Short answer:</strong> &quot;I never rewrite shared history with <code>git reset --hard</code> and <code>git push --force</code> because that breaks teammates&#39; branches and violates branch protection. Instead, I create a short fix branch and run <code>git revert &lt;bad-sha&gt;</code> for a regular or squash commit — or, if the MR created a merge commit (which has two parents, so plain <code>git revert</code> errors without <code>-m</code>), I run <code>git revert -m 1 &lt;merge-sha&gt;</code> (where parent <code>1</code> is <code>main</code>) or click GitLab&#39;s <strong>Revert</strong> button on the merged MR — then verify tests pass in CI and merge it via an MR.&quot;</li>
    </ul>
  </li>
  <li><strong>&quot;How do you handle receiving or giving a sharp disagreement during a Merge Request review?&quot;</strong>
    <ul>
      <li><strong>Short answer:</strong> &quot;I keep comments focused on the code and user impact — never the author — and label severity clearly (<code>[blocker]</code> for security/correctness/SRS rules vs <code>[nit]</code> for minor style). If a thread goes back and forth more than twice, I hop on a 5-minute call to align, then summarize the agreed fix on the thread before resolving it.&quot;</li>
    </ul>
  </li>
  <li><strong>&quot;Tell me about a time a teammate missed deadlines or your team&#39;s sprint fell behind — how did you handle it? (STAR format)&quot;</strong>
    <ul>
      <li><strong>STAR fill-in template (replace every bracket with your team&#39;s real experience — never recite a made-up story):</strong> <strong>[S — Situation]</strong> In <code>[Iteration / week]</code> of <code>[your real project name]</code>, our team faced <code>[real schedule slip, flat Burndown, or unresponsive teammate]</code>. <strong>[T — Task]</strong> As <code>[your real role]</code>, I needed to keep the iteration on track fairly without secretly carrying uncredited work. <strong>[A — Action]</strong> I <code>[exact factual steps: checked in 1-on-1, re-scoped tasks with clear short deadlines, audited GitLab Issues/MRs/Meeting Minutes objectively, or paired on the blocker]</code>. <strong>[R — Result]</strong> We <code>[real measurable outcome at the 45-minute review and what your team changed in the next Retro]</code>.</li>
    </ul>
  </li>
</ol>

<p>Want to sharpen your Git, CI, or Agile teamwork mastery beyond this quiz? Revisit <a href="/academy/courses/software-development-project">SWP391</a> or dive into these focused deep-dive lessons: <a href="/courses/git/learn?lessonSlug=git-3-3-xung-dot">Git — Resolving conflicts calmly</a>, <a href="/courses/git/learn?lessonSlug=git-3-4-rebase-vs-merge">Git — Rebase vs merge</a>, <a href="/courses/git/learn?lessonSlug=git-4-3-revert">Git — git revert on shared history</a>, <a href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr">Git — Anatomy of a great PR/MR</a>, <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git — Branch protection &amp; required checks</a>, <a href="/courses/git/learn?lessonSlug=git-7-1-chien-luoc-nhanh">Git — Branching strategies</a>, <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git — Removing leaked secrets</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Agile Teamwork — Writing useful reviews</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-1-standup">Agile Teamwork — 10-minute stand-up</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-5-thanh-vien">Agile Teamwork — Handling silent or late teammates</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">Agile Teamwork — Hourensou reporting</a>, and <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions — Quality gates</a>.</p>

<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Pro Git Book (Official, 2nd Edition)</span><span class="lc-sub">Authoritative reference for branching, tagging, merging, rebasing, conflict markers, stash, and distributed team workflows.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-revert" target="_blank" rel="noopener">
  <span class="lc-ico">↩️</span>
  <span class="lc-body"><span class="lc-title">Git Official Reference — git-revert</span><span class="lc-sub">How to safely undo commits on shared protected branches by recording an inverse commit without rewriting history.</span></span>
</a>
<a class="link-card" href="https://www.conventionalcommits.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Conventional Commits 1.0.0 Specification</span><span class="lc-sub">Standard commit message structure (feat, fix, scope, breaking changes) for readable team histories and changelogs.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation</span><span class="lc-sub">Reference for Merge Request templates, closing patterns, Protected Branches, Merge Checks, Issue Boards, and .gitlab-ci.yml workflow rules.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (November 2020)</span><span class="lc-sub">Official definitions of Sprint/Iteration, Daily Scrum, Sprint Review, Sprint Retrospective, and Definition of Done.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — III. Config</span><span class="lc-sub">Why credentials and environment config must live outside Git history and be rotated immediately if ever committed.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 6 · Bài 6.6 · Kiểm tra (Mọi Iteration — Git Workflow, Merge Request, CI &amp; Vận hành Nhóm · CLO4, CLO5 · CQ3.1, CQ3.3, CQ7.1, CQ18.2)</span>
<h2>Kiểm tra xem Git flow, Merge Request, cổng CI và nhịp vận hành nhóm của bạn đã đủ cứng cho buổi chấm WDP301 45 phút chưa</h2>
<p class="lead">Tám câu hỏi tình huống (15 phút) tổng hợp trọn bộ Chương 6 từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Bài 6.1</a> đến <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a> qua hai dự án <strong>ClinicBook (Nhóm G03)</strong> và <strong>CourtBook (Nhóm G07)</strong>. Hãy hình dung Chương 6 như <strong>căn bếp nhà hàng 5 đầu bếp chạy ca tối</strong>: mỗi đầu bếp sơ chế ở bàn riêng (nhánh tính năng), bếp trưởng kiểm món trước khi bưng ra bàn (Merge Request &amp; CI), phiếu món được cập nhật trung thực trên thanh kẹp (Nhật ký Task/Issue &amp; Burndown), và không ai im lặng làm thay người vắng mặt cho tới tận giờ đóng cửa. Mỗi câu đặt bạn vào một tình huống cứu hộ Git, review mã hoặc buổi chấm On-going thật.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Nếu đang tự học một mình, hãy giải từng câu trong cả ba vai — Maintainer (Người duyệt nhánh), Peer Reviewer (Người soát mã) và Trưởng nhóm vận hành — như hướng dẫn ở <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai</a>. Trước khi bấm bắt đầu, liếc nhanh năm cụm thuật ngữ cốt lõi gắn với liên tưởng căn bếp:</p>
  <ul>
    <li><strong>GitHub Flow &amp; Annotated Tag (mô hình nhánh gọn nhẹ và nhãn mốc có ghi chú):</strong> Một quầy chính luôn sạch sẽ (nhánh <code>main</code> được bảo vệ), phiếu việc ngắn hạn (<code>&lt;type&gt;/&lt;id-issue&gt;-&lt;slug&gt;</code>), và đóng dấu chốt mốc từng iteration (<code>git tag -a v0.1.0-iter1</code>) rồi đẩy tường minh bằng <code>git push origin &lt;tag&gt;</code>.</li>
    <li><strong>Squash-merge &amp; Rebase (gộp nén thành 1 commit và phát lại lịch sử):</strong> Squash nén nhánh nhiều ngày thành một commit mới có mã hash khác trên <code>main</code> (nên dọn nhánh máy mình phải dùng <code>git branch -D</code> sau khi xác nhận MR đã gộp), còn <code>git rebase main</code> đảo ngược hai phía xung đột khiến <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> là <code>main</code> và khối bên dưới mới là commit của bạn.</li>
    <li><strong>Merge Request — MR (yêu cầu gộp nhánh trên GitLab) &amp; Branch Protection (khóa bảo vệ nhánh):</strong> Khâu kiểm món trước khi bưng ra bàn — điền mẫu MR + dùng <code>Closes #id</code> cho Feature/Task, nhưng dùng <code>Related to #id</code> + <code>status::ready-for-retest</code> cho Bug QA, bọc ngoài bằng <code>workflow: rules</code>, CI chặn thật (không <code>allow_failure: true</code>) và 4 tầng phòng thủ.</li>
    <li><strong>Watermelon Status (Trạng thái Dưa Hấu — ngoài xanh trong đỏ) &amp; Definition of Done (Định nghĩa Hoàn thành):</strong> Code chỉ mới chạy trên máy cá nhân chưa merge được tính đúng <code>0 SP</code> trên Burndown và Velocity cho tới khi được review, CI xanh và gộp vào <code>main</code>.</li>
    <li><strong>Rated LOC (LOC quy đổi 180/720 của FPTU) &amp; Hourensou (nguyên tắc Báo cáo – Liên lạc – Thảo luận):</strong> Số dòng từ <code>git log --numstat</code> chỉ là tín hiệu tham gia sớm (không phải công thức LOC quy đổi do giảng viên chấm theo độ phức tạp &amp; chất lượng), còn khai điểm kẹt sớm luôn tốt hơn câu &quot;em xong 90% rồi&quot;.</li>
  </ul>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Mười gạch đầu dòng dưới đây ánh xạ thẳng vào 8 câu hỏi của đề và dẫn về đúng bài gốc. Rà nhanh trước khi bấm làm bài — thấy ý nào còn lấn cấn, mở bài gốc đọc lại 5 phút:</p>
<ul>
  <li><strong>Tôi làm được:</strong> giải thích vì sao đồ án 1 học kỳ nên chọn GitHub Flow gọn nhẹ + chia việc theo lát cắt dọc (model &rarr; API &rarr; UI để ai cũng bảo vệ được Q&amp;A cá nhân) thay vì GitFlow 5 nhánh, và đẩy annotated tag tường minh bằng <code>git push origin v0.1.0-iter1</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Bài 6.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2</a>).</li>
  <li><strong>Tôi làm được:</strong> viết commit theo chuẩn Conventional Commits 1.0.0 (<code>feat</code>/<code>fix</code> + các type mở rộng của nhóm) và hiểu vì sao <code>git branch -d</code> từ chối xóa nhánh đã Squash-merge sau khi nhánh nguồn trên remote bị xóa và dọn bằng <code>git fetch -p</code> (do không còn upstream nên <code>-d</code> so với <code>HEAD</code>), từ đó xác nhận MR đã gộp rồi dọn bằng <code>git branch -D</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
  <li><strong>Tôi làm được:</strong> giải xung đột merge và rebase một cách bình tĩnh — nhớ rõ khi <code>git rebase main</code> thì <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> là <code>main</code> chứ không phải code mình — và biết rút lui an toàn bằng <code>--abort</code>, luôn chạy lại test sau khi gộp (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2</a>).</li>
  <li><strong>Tôi làm được:</strong> cứu hộ lịch sử chung an toàn bằng <code>git revert</code> (tuyệt đối không <code>reset --hard</code> + <code>push --force</code> lên nhánh chung <code>main</code>), gắp riêng 1 bản vá lỗi bằng <code>git cherry-pick</code>, và cất tạm code dở bằng <code>git stash</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
  <li><strong>Tôi làm được:</strong> điền đủ mẫu mô tả Merge Request trên GitLab, phân biệt <code>Closes #id</code> (Feature/Task) với <code>Related to #id</code> + nhãn <code>status::ready-for-retest</code> (Bug QA), và viết nhận xét review lịch sự có gắn nhãn mức độ (<code>[blocker]</code>, <code>[suggestion]</code>, <code>[nit]</code>, <code>[question]</code>) thay vì duyệt mù &quot;LGTM&quot; (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
  <li><strong>Tôi làm được:</strong> cấu hình <code>.gitlab-ci.yml</code> có <code>workflow: rules</code> chống chạy nhân đôi pipeline, cache <code>.npm</code> khóa theo <code>package-lock.json</code> với <code>npm ci</code>, và giữ các stage lint/review-bot/test chặn lỗi thật sự (không gắn <code>allow_failure: true</code> hay <code>|| true</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
  <li><strong>Tôi làm được:</strong> nắm chính xác giới hạn của gói GitLab Free trên các chốt bảo vệ: <code>Allowed to merge: Maintainers</code> KHÔNG ngăn Maintainer tự merge MR của chính mình, còn <code>All threads must be resolved</code> chặn MỌI thread chưa đóng kể cả <code>[nit]</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
  <li><strong>Tôi làm được:</strong> xử lý đúng quy trình khi lỡ push tệp <code>.env</code> kể cả lên nhánh phụ chưa merge: thu hồi và xoay vòng (revoke &amp; rotate) toàn bộ mật khẩu/JWT_SECRET NGAY LẬP TỨC trước tiên, kiểm <code>.gitignore</code> / <code>.env.example</code>, rồi mới dọn lịch sử — hiểu rõ <code>git rm</code> hay <code>git revert</code> không xóa quá khứ (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>).</li>
  <li><strong>Tôi làm được:</strong> chạy họp đứng 3 câu hỏi (<code>CQ3.1</code>), giữ Nhật ký Task/Issue trung thực, nhận diện Trạng thái Dưa Hấu trên Burndown/Velocity, đóng băng <code>main</code> trước <code>T-24h</code> cho buổi Review 45 phút (<code>CQ7.1</code>), và họp Retro Start/Stop/Continue có biên bản (<code>CQ18.2</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Bài 6.4</a>).</li>
  <li><strong>Tôi làm được:</strong> kiểm toán mức tham gia công bằng bằng <code>git log --numstat</code> lọc nhiễu kết hợp lịch sử MR trên GitLab (hiểu vì sao Squash-merge tạo <code>activeDays = 1</code> và số dòng Git KHÔNG phải LOC quy đổi FPTU), và áp dụng thang leo thang 4 bước có bằng chứng cho đồng đội không đóng góp (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Bài 6.4</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — tưởng "cả nhóm đều có push lên GitLab và kéo hết thẻ sang Done lúc nửa đêm" là ăn chắc điểm CLO4.</strong> Năm bẫy hay sai nhất trong đề trùng khít năm lỗi hay gặp khi làm đồ án nhóm:</p>
  <ul>
    <li><strong>Bẫy mô hình nhánh &amp; tag:</strong> Bê nguyên GitFlow 5 nhánh vào đồ án 1 học kỳ làm nghẽn tích hợp, còn chạy <code>git push origin main</code> không bao giờ tự đẩy annotated tag lên GitLab.</li>
    <li><strong>Bẫy rebase &amp; force-push:</strong> Tưởng <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> khi <code>git rebase main</code> vẫn là code mình sẽ bấm xóa sạch công sức vừa viết, còn <code>git reset --hard</code> + <code>push --force</code> trên <code>main</code> làm vỡ kho mã của cả 4 đồng đội.</li>
    <li><strong>Bẫy chốt giấy MR/CI:</strong> Duyệt mù &quot;LGTM&quot;, đóng Bug QA non bằng <code>Closes #id</code>, gắn <code>allow_failure: true</code> trong CI, hoặc tưởng <code>git rm .env</code> trên nhánh chưa merge là hết lộ mật khẩu đều để lại lỗ hổng thật.</li>
    <li><strong>Bẫy Burndown Dưa Hấu:</strong> Tính code chưa merge trên máy cá nhân vào Velocity và cố nhồi tính năng mới lên <code>main</code> lúc 1 giờ sáng trước giờ chấm làm sập buổi demo 45 phút.</li>
    <li><strong>Bẫy LOC &amp; im lặng gánh hộ:</strong> Nhầm <code>git log --numstat</code> với LOC quy đổi FPTU (180/720), kết tội nhầm người dùng Squash-merge vì thấy <code>activeDays = 1</code>, hoặc im lặng gánh đồng đội tới tận tuần 9 vừa mất công bằng vừa có thể bị xem là không trung thực về đóng góp (hãy hỏi giảng viên sớm).</li>
  </ul>
</div>

<h3>Ôn nhanh mạch Chương 6 trước khi bấm làm bài</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">6.1 · Nền tảng</span> <span class="lz-t">Feature Branch &amp; Lát cắt dọc</span> <span class="lz-d">Hiểu vì sao CLO4 chấm cách cộng tác trên GitLab, giữ <code>main</code> luôn chạy được, chia việc theo lát cắt dọc để bảo vệ Q&amp;A cá nhân và ưu tiên MR nhỏ (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Bài 6.1</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.2 · Git Flow</span> <span class="lz-t">Nhánh, Xung đột &amp; Cứu hộ an toàn</span> <span class="lz-d">Làm chủ GitHub Flow + annotated tag, Conventional Commits, Merge vs Rebase vs Squash, giải xung đột bình tĩnh và bộ cứu hộ (<code>stash</code>, <code>cherry-pick</code>, <code>revert</code>, <code>reflog</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.3 · MR &amp; CI</span> <span class="lz-t">Code Review &amp; Cổng chặn tự động</span> <span class="lz-d">Đi trọn vòng đời MR 7 bước, nhận xét lịch sự gắn nhãn, cấu hình <code>.gitlab-ci.yml</code> (<code>workflow: rules</code> + Review Bot + test) và 4 tầng Branch Protection trên GitLab (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.4 · Iteration</span> <span class="lz-t">Stand-up, Burndown, Review &amp; Công bằng</span> <span class="lz-d">Vận hành họp đứng (<code>CQ3.1</code>), Nhật ký Task/Issue chuẩn, Burndown/Velocity theo DoD, Review nhóm 45 phút (<code>CQ7.1</code>), Retro/Biên bản (<code>CQ18.2</code>) và thang xử lý đồng đội khó (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Bài 6.4</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">6.5–6.6 · Chốt &rarr; Ch7</span> <span class="lz-t">Lab kiểm toán, Quiz &rarr; Triển khai &amp; Bảo vệ</span> <span class="lz-d">Hoàn thành 12 điểm kiểm toán (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-5-lab">Lab 6.5</a>) và vượt chốt 8 câu này rồi sang Chương 7 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-7-1-defense">Bài 7.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Bài 7.2</a>) để triển khai, viết Release Document và bảo vệ cuối kỳ.</span>
  </div>
</div>

<h3>📋 Bộ mẫu điền sẵn nộp trước buổi chấm On-going</h3>
<p>Chép sẵn ba mẫu gọn dưới đây vào kho GitLab và thư mục OneDrive của nhóm trước buổi review 45 phút kế tiếp (lưu ý: luôn ưu tiên biểu mẫu chính thức nếu giảng viên lớp phát bộ <em>Guides &amp; Templates</em> của trường):</p>

<h4>1. Bảng tự soát 4 tầng bảo vệ trên GitLab (gói GitLab Free)</h4>
<table>
  <thead>
    <tr>
      <th>Tầng &amp; Trang cài đặt</th>
      <th>Giá trị khuyến nghị</th>
      <th>Chặn được gì (và giới hạn thực tế)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>Settings &rarr; Repository &rarr; Protected branches</code></td>
      <td><code>main</code>: Allowed to push = <code>No one</code>; Allowed to merge = <code>Maintainers</code>; Allow force push = <code>Off</code></td>
      <td>Chặn push thẳng và viết lại lịch sử; vẫn cần kỷ luật nhóm để Maintainer không tự merge MR của chính mình khi chưa có đồng đội review.</td>
    </tr>
    <tr>
      <td><code>Settings &rarr; Merge requests &rarr; Merge checks</code></td>
      <td><code>Pipelines must succeed</code> = <code>On</code>; <code>All threads must be resolved</code> = <code>On</code></td>
      <td>Chặn CI đỏ (khi job không bật <code>allow_failure: true</code>) và buộc mọi thread nhận xét (kể cả <code>[nit]</code>/<code>[question]</code>) phải được trao đổi và resolve.</td>
    </tr>
    <tr>
      <td><code>.gitlab-ci.yml</code> + <code>review-bot.mjs</code></td>
      <td><code>workflow: rules</code> + stage <code>lint</code> / <code>test</code> + cache <code>npm ci</code></td>
      <td>Chạy đúng 1 pipeline cho mỗi MR, chặn sẵn bí mật gán cứng/<code>console.log</code>/test đỏ trước khi con người vào review.</td>
    </tr>
    <tr>
      <td><code>.gitlab/merge_request_templates/Default.md</code></td>
      <td>Tóm tắt + <code>Closes #id</code> (Feature) hoặc <code>Related to #id</code> (Bug) + bằng chứng test</td>
      <td>Bảo đảm mọi thay đổi được gộp đều nối thẳng về Nhật ký Task/Issue giảng viên chấm.</td>
    </tr>
  </tbody>
</table>

<h4>2. Mẫu họp đứng bất đồng bộ 3 dòng (CQ3.1 / Hourensou)</h4>
<pre><code class="language-text">[Stand-up · Ngày YYYY-MM-DD · Iteration N · Tên thành viên]
1. Đã xong từ lần báo cáo trước: Đã merge MR !&lt;id-mr&gt; (Closes #&lt;id-issue&gt;) — &lt;màn hình/endpoint&gt;.
2. Đang làm hôm nay: Làm tiếp #&lt;id-issue&gt; (nhánh feat/&lt;id&gt;-&lt;slug&gt;), dự kiến mở MR lúc &lt;giờ&gt;.
3. Đang vướng / cần hỗ trợ: Kẹt ở &lt;lỗi cụ thể hoặc luật BR&gt; — nhờ @&lt;đồng-đội&gt; gỡ cùng 10 phút.</code></pre>

<h4>3. Mẫu biên bản Retro &amp; kế hoạch hành động gọn (CQ18.2)</h4>
<pre><code class="language-text"># Biên bản Retro Iteration N — [Mã Nhóm · Tên Dự Án]
- Start (Bắt đầu làm): Đóng băng main trước T-24h; gắn nhãn [blocker]/[nit] cho mọi nhận xét MR.
- Stop (Ngừng làm): Đếm code chưa merge vào Burndown; đẩy secret hoặc commit node_modules/ hay vendor/ lúc nửa đêm; đừng tính dòng lockfile vào đóng góp (vẫn phải commit package-lock.json cho npm ci).
- Continue (Tiếp tục): Mở MR nhỏ (&lt;250 dòng) hằng ngày và chia việc theo lát cắt dọc.
- Hành động cụ thể (tối đa 3, có người chịu trách nhiệm &amp; hạn):
  1. [Owner: @lead] Bật Protected Branch + Merge Checks trước Ngày 1 Iteration N+1.
  2. [Owner: @qa] Soát RTM + các Bug Issue dùng Related to vào thứ Sáu hằng tuần.</code></pre>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Tập trả lời gọn trong 30 giây cho bốn Câu hỏi Kiến tạo FLM của Chương 6 (<code>CQ3.3</code>, <code>CQ3.1</code>, <code>CQ7.1</code>, <code>CQ18.2</code>). Hãy để ý vì sao các câu trả lời kém mất điểm CLO4/CLO5 ngay lập tức:</p>
<ol>
  <li><strong>CQ3.3 — &quot;Nhóm em dùng những lệnh Git nào, dùng ra sao?&quot;</strong>
    <ul>
      <li><strong>Câu trả lời mẫu tốt:</strong> &quot;Nhóm em dùng GitHub Flow trên GitLab: mỗi Issue cắt nhánh từ <code>main</code> mới nhất (<code>git switch main &amp;&amp; git pull --ff-only</code>, rồi <code>git switch -c feat/43-slot-filter</code>), commit theo Conventional Commits, đồng bộ nhánh bình tĩnh bằng <code>git merge main</code> hoặc rebase nhánh riêng, mở MR chờ CI xanh và đồng đội review, gộp xong thì dọn nhánh bằng <code>git fetch -p</code> + <code>git branch -d</code> (hoặc <code>-D</code> nếu Squash-merge), chốt mỗi iteration bằng annotated tag <code>git tag -a</code> + <code>git push origin &lt;tag&gt;</code>, và nếu có lỗi trên <code>main</code> thì hoàn tác bằng <code>git revert</code>.&quot;</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> &quot;Bọn em cứ code xong là chạy <code>git add .</code>, <code>git commit -m &#39;update&#39;</code> rồi <code>git push origin main</code> cho nhanh ạ.&quot;</li>
      <li><strong>Vì sao kém:</strong> Push thẳng lên <code>main</code> kèm lời nhắn mơ hồ làm mất truy vết, bỏ qua code review và chứng tỏ nhóm không có kỷ luật cộng tác Git theo CLO4.</li>
    </ul>
  </li>
  <li><strong>CQ3.1 — &quot;Tuần trước nhóm xong gì, đang dở gì, vướng gì?&quot;</strong>
    <ul>
      <li><strong>Câu trả lời mẫu tốt:</strong> &quot;Tuần trước nhóm em hoàn tất 4 Issue (<code>#21–#24</code>, 14 SP) đạt đủ Definition of Done có MR đã merge và CI xanh; hôm nay <code>#25</code> đang chờ review ở MR <code>!25</code> và <code>#26</code> đang code; điểm vướng hiện tại là lệch mốc biên hủy lịch 120 phút <code>BR-05</code> (đánh số <code>BR-07</code> ở Bài 6.4) giữa BE và FE, Dev B và Dev C đã hẹn gỡ cùng nhau hôm nay và ghi rõ trên GitLab Issue Board.&quot;</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> &quot;Bọn em làm được khoảng 80–90% rồi ạ, nhóm không vướng gì cả.&quot;</li>
      <li><strong>Vì sao kém:</strong> &quot;Xong 90%&quot; mà chưa có MR nào được merge là Trạng thái Dưa Hấu điển hình — giảng viên chỉ cần mở GitLab Issue Board là thấy ngay tiến độ thật bị trễ.</li>
    </ul>
  </li>
  <li><strong>CQ7.1 — &quot;Những màn hình nào đã xong để demo, và nhóm vận hành buổi chấm 45 phút thế nào?&quot;</strong>
    <ul>
      <li><strong>Câu trả lời mẫu tốt:</strong> &quot;Năm luồng lát cắt dọc (mỗi người một luồng cho đủ cả 5 thành viên) đã merge lên nhánh <code>main</code> đóng băng từ T-24h và gắn tag <code>v0.2.0-iter2</code>. Nhóm chia khung 45 phút thành 5 phút tóm tắt phạm vi &amp; kiến trúc, 18 phút demo sống mà cả năm thành viên lần lượt trình bày trọn lát cắt dọc của mình, 7 phút mở Nhật ký Task/Issue và bằng chứng test trên GitLab, và 15 phút Q&amp;A cá nhân — kèm sẵn máy dự phòng và video quay màn hình.&quot;</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> &quot;Trưởng nhóm sẽ chia sẻ màn hình demo hết cả app, còn hai bạn đang cố merge nốt hai nhánh trước khi tới lượt nhóm em lên bảng.&quot;</li>
      <li><strong>Vì sao kém:</strong> Merge sát giờ rất dễ làm sập demo trực tiếp, còn để một mình trưởng nhóm nói khiến các thành viên khác không chứng minh được phần mình tự xây và kỹ năng giao tiếp CLO5.</li>
    </ul>
  </li>
  <li><strong>CQ18.2 — &quot;Nhóm tự đánh giá quy trình làm việc và đóng góp cá nhân thế nào cho công bằng?&quot;</strong>
    <ul>
      <li><strong>Câu trả lời mẫu tốt:</strong> &quot;Cuối mỗi iteration nhóm em họp Retro Start/Stop/Continue không đổ lỗi cá nhân, lưu Biên bản họp lên OneDrive kèm 2–3 hành động có người phụ trách. Để đánh giá đóng góp công bằng, nhóm đối chiếu Issue đã đóng, các MR được review và <code>git log --numstat</code> lọc nhiễu (có tính tới việc Squash-merge nén nhiều ngày thành 1 ngày gộp) — hiểu rõ số dòng Git chỉ là tín hiệu tham gia sớm còn LOC quy đổi chính thức (180/720) chấm theo tiêu chí độ phức tạp &amp; chất lượng của thầy/cô. Nếu có thành viên mất liên lạc, nhóm đi theo thang 4 bước bằng chứng và báo thầy/cô sớm thay vì im lặng gánh hộ.&quot;</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> &quot;Cả 5 đứa đều cố gắng như nhau nên nhóm chấm đều 100%, và nhóm đếm tổng số dòng trên biểu đồ GitLab để tính điểm LOC ạ.&quot;</li>
      <li><strong>Vì sao kém:</strong> Bao che người không làm có thể bị xem là không trung thực về đóng góp (hãy hỏi giảng viên sớm), còn đếm dòng thô trên Git dính đầy nhiễu lockfile/vendor và hoàn toàn khác LOC quy đổi.</li>
    </ul>
  </li>
</ol>

<h3>🏢 Ở công ty: vì sao tech lead để ý thói quen Git và làm việc nhóm hơn tốc độ gõ code</h3>
<div class="note-ct">
  <p>Trên các hệ thống vận hành thật — chẳng hạn <code>cuongthai.com</code> dùng frontend Next.js/React, backend Node.js + Express + TypeScript, PostgreSQL qua Prisma, chạy Docker sau nginx, mã quản lý bằng Git và deploy chủ động bằng script thay vì push-là-deploy, kèm công cụ quản lý nội bộ <strong>CT Work</strong> có board, sprint, issue và review — nhiều nhóm phát triển và anh/chị hướng dẫn OJT thường để ý rất kỹ ba thói quen của Chương 6:</p>
  <ul>
    <li><strong>MR nhỏ, dễ review, CI xanh:</strong> Một MR ~120 dòng gắn đúng mã ticket, ghi rõ cách test và có CI xanh được anh/chị senior duyệt trong 10 phút; còn một cục 2.000 dòng ném lên nửa đêm làm tắc cả sprint.</li>
    <li><strong>Bình tĩnh cứu hộ Git đúng luật:</strong> Người dẫn dắt quan sát cách bạn dùng <code>git revert</code> và <code>git cherry-pick</code> khi có sự cố thay vì hoảng loạn chạy <code>reset --hard</code> hay đẩy nhầm mật khẩu lên nhánh phụ.</li>
    <li><strong>Nguyên tắc Hourensou (báo tin xấu sớm) hơn kiểu &quot;tự gánh anh hùng&quot;:</strong> Báo điểm kẹt ngay Ngày 3 kèm đủ thông tin giúp cả đội điều chỉnh êm xuôi; giấu lỗi sau câu &quot;sắp xong rồi&quot; tới sát ngày bàn giao làm mất uy tín nhanh hơn bất kỳ bug kỹ thuật nào.</li>
  </ul>
</div>

<h3>💼 Phỏng vấn viên sẽ hỏi</h3>
<p>Phỏng vấn OJT và vị trí fullstack junior gần như chắc chắn hỏi về quy trình Git, cách ứng xử khi code review và một lần bạn xử lý trục trặc trong nhóm. Tập trả lời gọn trong 20–30 giây:</p>
<ol>
  <li><strong>&quot;Nếu bạn lỡ merge một commit lỗi lên nhánh <code>main</code> mà đồng đội đã kéo về máy rồi, bạn hoàn tác thế nào cho an toàn?&quot;</strong>
    <ul>
      <li><strong>Trả lời gọn:</strong> &quot;Em không bao giờ dùng <code>git reset --hard</code> kèm <code>git push --force</code> trên nhánh chung vì sẽ viết lại lịch sử, phá hỏng nhánh cục bộ của đồng đội và bị branch protection chặn. Thay vào đó em tạo nhánh vá mới, chạy <code>git revert &lt;mã-commit-lỗi&gt;</code> với commit thường hoặc squash — còn nếu là merge commit do MR GitLab tạo ra (có 2 cha nên <code>git revert</code> trơn sẽ báo lỗi thiếu <code>-m</code>), em dùng <code>git revert -m 1 &lt;mã-merge-commit&gt;</code> (cha <code>1</code> là nhánh <code>main</code>) hoặc bấm nút <strong>Revert</strong> ngay trên MR — rồi chờ CI chạy xanh và gộp qua Merge Request.&quot;</li>
    </ul>
  </li>
  <li><strong>&quot;Khi review Merge Request mà bạn và đồng đội bất đồng quan điểm về một đoạn code, bạn xử lý sao?&quot;</strong>
    <ul>
      <li><strong>Trả lời gọn:</strong> &quot;Em luôn góp ý vào dòng mã và tác động tới người dùng — không công kích cá nhân — đồng thời gắn nhãn rõ mức độ (<code>[blocker]</code> cho lỗi bảo mật/đúng yêu cầu/luật nghiệp vụ, còn <code>[nit]</code> cho chuyện trình bày nhỏ). Nếu trao đổi qua chữ quá 2 lượt chưa chốt, em gọi nhanh 5 phút thống nhất rồi tóm tắt lại phương án đã chốt ngay trên thread trước khi resolve.&quot;</li>
    </ul>
  </li>
  <li><strong>&quot;Hãy kể một lần tiến độ sprint của nhóm bị trễ hoặc có thành viên không theo kịp — bạn đã làm gì? (khung STAR)&quot;</strong>
    <ul>
      <li><strong>Khung điền chỗ trống STAR (hãy điền chuyện THẬT của nhóm bạn vào từng dấu ngoặc — đừng học thuộc một ví dụ bịa):</strong> <strong>[S — Tình huống]</strong> Vào <code>[Iteration / tuần mấy]</code> của dự án <code>[tên đồ án thật]</code>, nhóm em gặp vấn đề <code>[Burndown đi ngang / trễ hạn / thành viên mất liên lạc thật]</code>. <strong>[T — Nhiệm vụ]</strong> Với vai trò <code>[vai trò thật của bạn]</code>, em cần kéo tiến độ về đúng nhịp một cách công bằng mà không gánh ngầm hộ người khác. <strong>[A — Hành động]</strong> Em đã <code>[các bước thật: hỏi thăm 1-1, chia nhỏ lại task có hạn rõ bằng chữ, đối chiếu khách quan GitLab Issue/MR/Biên bản họp, hoặc pair gỡ blocker]</code>. <strong>[R — Kết quả]</strong> Kết quả tại buổi chấm 45 phút là <code>[kết quả thật đo được và thay đổi nhóm chốt trong buổi Retro kế tiếp]</code>.</li>
    </ul>
  </li>
</ol>

<p>Muốn học sâu hơn về Git, CI hay vận hành đội phần mềm sau bài kiểm tra này? Xem lại môn <a href="/academy/courses/software-development-project">SWP391</a> hoặc nhảy thẳng tới các bài chuyên sâu: <a href="/courses/git/learn?lessonSlug=git-3-3-xung-dot">Git — Giải xung đột bình tĩnh</a>, <a href="/courses/git/learn?lessonSlug=git-3-4-rebase-vs-merge">Git — Rebase vs merge</a>, <a href="/courses/git/learn?lessonSlug=git-4-3-revert">Git — git revert trên lịch sử chung</a>, <a href="/courses/git/learn?lessonSlug=git-6-1-giai-phau-pr">Git — Giải phẫu một PR/MR tốt</a>, <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git — Bảo vệ nhánh &amp; kiểm tra bắt buộc</a>, <a href="/courses/git/learn?lessonSlug=git-7-1-chien-luoc-nhanh">Git — Chiến lược nhánh</a>, <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git — Gỡ bí mật bị lộ</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Agile Teamwork — Viết nhận xét review có ích</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-1-standup">Agile Teamwork — Standup 10 phút</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-5-thanh-vien">Agile Teamwork — Xử lý thành viên trễ/im lặng</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">Agile Teamwork — Báo cáo Hourensou</a>, và <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions — Cổng chất lượng</a>.</p>

<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Sách Pro Git chính thức (Bản 2)</span><span class="lc-sub">Tài liệu gốc đầy đủ về nhánh, tag, merge, rebase, dấu mốc xung đột, stash và quy trình nhóm phân tán.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-revert" target="_blank" rel="noopener">
  <span class="lc-ico">↩️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Git chính thức — git-revert</span><span class="lc-sub">Cách hoàn tác an toàn các commit đã đẩy lên nhánh chung được bảo vệ mà không viết lại lịch sử.</span></span>
</a>
<a class="link-card" href="https://www.conventionalcommits.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Đặc tả Conventional Commits 1.0.0</span><span class="lc-sub">Quy chuẩn cấu trúc lời nhắn commit (feat, fix, scope, breaking change) giúp lịch sử nhóm đọc rõ ngay.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu GitLab chính thức</span><span class="lc-sub">Hướng dẫn mẫu Merge Request, từ khóa đóng Issue, Protected Branches, Merge Checks, Issue Board và workflow: rules trong .gitlab-ci.yml.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/scrum-guide.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Scrum Guide (Bản tháng 11/2020)</span><span class="lc-sub">Định nghĩa chính thức về Sprint/Iteration, Daily Scrum, Sprint Review, Sprint Retrospective và Definition of Done.</span></span>
</a>
<a class="link-card" href="https://12factor.net/config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">The Twelve-Factor App — III. Config</span><span class="lc-sub">Vì sao mật khẩu và cấu hình môi trường phải tách khỏi lịch sử Git và cần xoay vòng ngay lập tức nếu lỡ commit.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 900,
        "questions": [
          {
            "question": "At the start of Iteration 2 on ClinicBook (Group G03, 5 students, 1 semester), two issues arise:\n1) A teammate proposes setting up full 5-branch GitFlow (main, develop, feature/*, release/*, hotfix/*) and splitting work horizontally (Dev A owns all React screens, Dev B owns all Express routes).\n2) After the team chooses GitHub Flow with annotated tags (git tag -a v0.1.0-iter1 -m \"...\"), Dev A runs 'git push origin main' and notices GitLab's Code -> Tags page is still empty.\nWhich decision and fix matches Lesson 6.1 and Lesson 6.2?|||Đầu Iteration 2 của ClinicBook (Nhóm G03, 5 sinh viên, 1 học kỳ), hai vấn đề nảy sinh:\n1) Một thành viên đề xuất dựng đủ GitFlow 5 nhánh (main, develop, feature/*, release/*, hotfix/*) và chia việc theo lát ngang (Dev A làm toàn bộ màn React, Dev B làm toàn bộ route Express).\n2) Sau khi nhóm thống nhất dùng GitHub Flow kèm annotated tag (git tag -a v0.1.0-iter1 -m \"...\"), Dev A chạy 'git push origin main' nhưng mở mục Code -> Tags trên GitLab vẫn thấy trống.\nQuyết định và cách sửa nào ĐÚNG theo Bài 6.1 và Bài 6.2?",
            "options": [
              "Adopt full 5-branch GitFlow so each iteration keeps its own release/* branch, split work horizontally so React and Express stay isolated, and re-run 'git push origin main --force' because force-push automatically uploads local tags.|||Áp dụng đủ GitFlow 5 nhánh để mỗi iteration giữ nhánh release/* riêng, chia việc theo lát ngang cho React và Express tách biệt, và chạy 'git push origin main --force' vì force-push tự đẩy các tag cục bộ lên GitLab.",
              "Use lightweight GitHub Flow (protected main + short-lived issue branches like feat/43-slot-filter) with vertical slices (model -> API -> UI per owner for individual Q&A), and push the tag explicitly via 'git push origin v0.1.0-iter1'.|||Dùng GitHub Flow gọn nhẹ (main được bảo vệ + nhánh ngắn gắn mã Issue như feat/43-slot-filter) kết hợp lát cắt dọc (model -> API -> UI để bảo vệ Q&A cá nhân), và đẩy tag tường minh bằng 'git push origin v0.1.0-iter1'.",
              "Work directly on a shared develop branch without feature branches to skip merge conflicts, split work horizontally by technical layer, and track iteration versions only inside OneDrive folders instead of pushing tags to GitLab.|||Cả 5 người commit thẳng lên nhánh develop dùng chung để tránh xung đột, chia việc theo từng tầng kỹ thuật ngang, và chỉ ghi số phiên bản trong thư mục OneDrive thay vì đẩy annotated tag lên GitLab.",
              "Keep GitHub Flow and vertical slices, but skip annotated tags because GitLab automatically creates version tags whenever a branch name starts with feat/, and regular 'git push origin main' already syncs all local tags.|||Dùng GitHub Flow và chia lát cắt dọc, nhưng bỏ hẳn annotated tag vì GitLab tự tạo tag phiên bản mỗi khi tên nhánh bắt đầu bằng feat/, và lệnh 'git push origin main' vốn đã tự đồng bộ toàn bộ tag."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Lessons 6.1 and 6.2 explain both workflow choices clearly: (1) For a 1-semester 5-person web project, full 5-branch GitFlow adds heavy ceremony (including forgotten hotfix back-merges into develop — even GitFlow's author Vincent Driessen later advised simpler flows for continuously delivered web apps). GitHub Flow (protected main + short-lived <type>/<issue-id>-<slug> branches + annotated tags per iteration) keeps integration fast, while vertical slices (each member owning model -> API -> UI for their feature) ensure everyone can defend their slice in individual Q&A. (2) Standard 'git push origin main' NEVER pushes tags automatically; you must run 'git push origin v0.1.0-iter1' (or push the specific tag) so it appears under GitLab Code -> Tags. Option D is a subtle trap: GitLab does not auto-tag feat/ branches, and regular push leaves local tags stranded on your laptop.|||Bài 6.1 và Bài 6.2 giải thích rất rõ cả hai lựa chọn này: (1) Với đồ án web 1 học kỳ của nhóm 5 người, GitFlow 5 nhánh tạo gánh nặng thủ tục và rất dễ quên back-merge hotfix về develop (chính tác giả Vincent Driessen về sau cũng khuyên các web app giao liên tục cân nhắc mô hình đơn giản hơn). GitHub Flow (main được bảo vệ + nhánh ngắn hạn <type>/<id-issue>-<slug> + annotated tag chốt mỗi iteration) giúp tích hợp gọn nhanh, còn chia lát cắt dọc (mỗi người ôm trọn model -> API -> UI của tính năng mình) bảo đảm ai cũng tự tin trả lời Q&A cá nhân. (2) Lệnh 'git push origin main' thông thường KHÔNG BAO GIỜ tự đẩy tag lên remote; bạn phải chạy tường minh 'git push origin v0.1.0-iter1' để tag hiện trên mục Code -> Tags của GitLab. Phương án D là bẫy tinh vi: GitLab không tự gắn tag theo nhánh feat/, và push thường để tag nằm kẹt lại ở máy cá nhân."
          },
          {
            "question": "On CourtBook (Group G07), two Git situations happen right after Iteration 3 merges:\n1) Dev D's branch feat/64-court-pricing (3 commits across 3 days) was merged into main via 'Squash and merge' on GitLab (with the source branch deleted on merge). Back on Dev D's laptop, after 'git switch main && git fetch -p && git pull --ff-only', running 'git branch -d feat/64-court-pricing' fails with: error: The branch 'feat/64-court-pricing' is not fully merged.\n2) Dev B runs 'git rebase main' on feat/62-cancel-cutoff and hits a conflict in booking-rules.mjs; seeing '<<<<<<< HEAD' at the top, Dev B assumes it is Dev B's new feature code and prepares to click 'Accept Current Change'.\nWhich diagnosis and action fixes BOTH accurately per Lesson 6.2 and Lab 6.5?|||Trên CourtBook (Nhóm G07), hai tình huống Git xảy ra liên tiếp trong Iteration 3:\n1) Nhánh feat/64-court-pricing của Dev D (3 commit trong 3 ngày) vừa được gộp vào main bằng 'Squash and merge' trên GitLab (nhánh nguồn đã bị xoá khi merge). Về máy, sau khi chạy 'git switch main && git fetch -p && git pull --ff-only', Dev D gõ 'git branch -d feat/64-court-pricing' thì Git báo lỗi: error: The branch 'feat/64-court-pricing' is not fully merged.\n2) Dev B chạy 'git rebase main' trên feat/62-cancel-cutoff và gặp xung đột trong booking-rules.mjs; thấy khối '<<<<<<< HEAD' ở trên, Dev B tưởng đó là code tính năng mới mình vừa viết nên định bấm 'Accept Current Change'.\nChẩn đoán và cách xử lý nào ĐÚNG cả hai tình huống theo Bài 6.2 và Lab 6.5?",
            "options": [
              "Dev D's MR failed to merge on GitLab so Dev D must run 'git merge feat/64-court-pricing' locally and push straight to main; meanwhile in 'git rebase main', '<<<<<<< HEAD' is Dev B's feature commit so clicking 'Accept Current Change' preserves Dev B's work.|||MR của Dev D chưa được gộp trên GitLab nên Dev D phải chạy 'git merge feat/64-court-pricing' cục bộ rồi push thẳng lên main; còn khi 'git rebase main', '<<<<<<< HEAD' là commit của Dev B nên bấm 'Accept Current Change' giữ đúng bài.",
              "Keep feat/64-court-pricing locally forever so GitLab never loses its 3 commits, and tell Dev B to run 'git push --force' while conflict markers remain inside booking-rules.mjs so GitLab's web editor resolves the conflict automatically on the server.|||Giữ nhánh feat/64-court-pricing ở máy mãi mãi để GitLab không mất 3 commit cũ, và bảo Dev B chạy 'git push --force' khi dấu xung đột còn nằm trong booking-rules.mjs để trình soạn web của GitLab tự giải quyết xung đột hộ.",
              "Run 'git reset --hard HEAD~1' on main to undo the squash commit so 'git branch -d' works cleanly without errors, and during rebase click 'Accept Incoming Change' blindly on every conflicted file then immediately force-push without running tests.|||Chạy 'git reset --hard HEAD~1' trên main để hoàn tác commit squash cho 'git branch -d' xóa được không báo lỗi, và khi rebase bấm mù 'Accept Incoming Change' ở mọi tệp xung đột rồi force-push luôn không cần chạy lại test.",
              "Squash creates a new commit hash unlinked to old branch commits (and once the remote upstream is pruned, '-d' compares against HEAD and refuses), so verify the MR merged then force-delete with 'git branch -D'; in 'git rebase main', markers flip ('HEAD' is main, incoming is Dev B), so merge logic, test, 'git add', and '--continue'.|||Squash tạo commit mới khác hash không nối cha về nhánh cũ (khi upstream trên remote đã bị prune, '-d' so với HEAD nên từ chối), hãy xác nhận MR đã gộp rồi xoá bằng 'git branch -D'; khi 'git rebase main', hai phía đảo ngược ('HEAD' là main, dưới mới là Dev B) nên gộp đúng, chạy test, 'git add' và '--continue'."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Lesson 6.2 and Lab 6.5 explain both behaviors: (1) 'git branch -d' first checks whether the branch is merged into its upstream ref if that remote-tracking ref still exists (without pruning a deleted remote branch, '-d' would still delete the local branch with a warning). Once the source branch is deleted on GitLab and pruned via 'git fetch -p', '-d' compares against HEAD (main) instead — and because Squash-merge collapses the branch into a brand-new commit SHA on main with no merge-parent link to feat/64-court-pricing, '-d' refuses with 'not fully merged'. After confirming the MR is merged on main, delete the local branch with 'git branch -D feat/64-court-pricing'. (2) During 'git rebase main', Git checks out main first and replays your commits on top — so '<<<<<<< HEAD' is main and the lower block is your commit (exact opposite of 'git merge main'!). Clicking 'Accept Current Change' silently wipes your own feature code; inspect both sides carefully, keep the right combined logic, run tests, then 'git add' and 'git rebase --continue' (or 'git rebase --abort' to back out safely). Option A is the most common real-life trap because students memorize 'HEAD = my branch' from merge and carry it blindly into rebase.|||Bài 6.2 và Lab 6.5 giải thích rõ cả hai hiện tượng: (1) Lệnh 'git branch -d' kiểm tra nhánh đã gộp vào upstream chưa nếu ref upstream (refs/remotes/origin/...) vẫn còn (nếu không prune sau khi nhánh nguồn bị xoá, '-d' sẽ vẫn xoá được kèm cảnh báo). Khi nhánh nguồn đã bị xoá trên GitLab và được dọn bằng 'git fetch -p', không còn upstream nữa thì '-d' mới so với HEAD (main) — mà Squash-merge tạo một commit hoàn toàn mới trên main có mã SHA khác, không nối con trỏ cha tới feat/64-court-pricing nên '-d' từ chối báo 'not fully merged'. Khi đã chắc MR đã gộp lên main, xoá nhánh cục bộ bằng 'git branch -D feat/64-court-pricing'. (2) Khi chạy 'git rebase main', Git chuyển sang nền main trước rồi phát lại từng commit của bạn lên trên — nên '<<<<<<< HEAD' chính là main còn khối bên dưới mới là commit của bạn (ngược hẳn với 'git merge main'!). Bấm bừa 'Accept Current Change' sẽ xóa sạch code bạn vừa viết; phải đọc gộp đúng cả hai bên, chạy test, rồi 'git add' và 'git rebase --continue' (hoặc 'git rebase --abort' để rút lui an toàn). Phương án A là bẫy cực hay dính ngoài đời thật vì sinh viên nhớ máy móc 'HEAD = code của mình' từ lúc merge rồi mang sang rebase."
          },
          {
            "question": "At 10 PM before ClinicBook (Group G03)'s On-going Assessment 2, two urgent rescue tasks happen:\n1) A buggy commit (c8f1a20) was already merged and pushed to shared main, breaking appointment creation; a teammate suggests running 'git reset --hard HEAD~1' and 'git push --force origin main' to erase it cleanly.\n2) A single crash-fix commit (e6e0b05) on main (which also contains unfinished Iteration 2 features) must be copied onto an isolated hotfix branch 'hotfix/49-iter1-demo' cut from tag v0.1.0-iter1 WITHOUT pulling in Iteration 2 work.\nWhich Git rescue plan is SAFE and EXACT per Lesson 6.2 and Lab 6.5?|||Lúc 22h tối trước buổi chấm On-going Assessment 2 của ClinicBook (Nhóm G03), có hai việc cứu hộ khẩn:\n1) Một commit lỗi (c8f1a20) đã lỡ gộp và đẩy lên nhánh chung main làm hỏng chức năng đặt lịch; một thành viên đề xuất chạy 'git reset --hard HEAD~1' rồi 'git push --force origin main' để xóa sạch dấu vết.\n2) Một commit vá lỗi crash duy nhất (e6e0b05) nằm trên main (nơi đang chứa nhiều tính năng Iteration 2 chưa hoàn thiện) cần đưa gấp sang nhánh vá 'hotfix/49-iter1-demo' cắt từ tag v0.1.0-iter1 mà KHÔNG kéo theo code Iteration 2.\nPhương án cứu hộ Git nào AN TOÀN và CHÍNH XÁC theo Bài 6.2 và Lab 6.5?",
            "options": [
              "Never rewrite shared main: undo c8f1a20 with 'git revert c8f1a20' via branch + MR (preserving audit history), and run 'git cherry-pick e6e0b05' on 'hotfix/49-iter1-demo' to copy only that single fix without Iteration 2 commits.|||Không viết lại lịch sử main chung: hoàn tác c8f1a20 bằng 'git revert c8f1a20' qua nhánh + MR (giữ lịch sử đối soát), và chạy 'git cherry-pick e6e0b05' trên 'hotfix/49-iter1-demo' để gắp đúng bản vá mà không kéo code Iteration 2.",
              "Run 'git reset --hard HEAD~1' and 'git push --force-with-lease origin main' so c8f1a20 vanishes cleanly from remote main, then run 'git merge main' inside 'hotfix/49-iter1-demo' to bring the crash fix onto the demo branch.|||Chạy 'git reset --hard HEAD~1' kèm 'git push --force-with-lease origin main' để xóa sạch c8f1a20 khỏi main trên remote, rồi chạy 'git merge main' trong 'hotfix/49-iter1-demo' để kéo bản vá crash sang nhánh demo.",
              "Run 'git stash push' on main to temporarily hide commit c8f1a20 until the 45-minute demo finishes, and run 'git rebase main' on 'hotfix/49-iter1-demo' so Git automatically replays only commit e6e0b05 onto tag v0.1.0-iter1.|||Chạy 'git stash push' trên main để giấu tạm commit c8f1a20 cho tới khi hết buổi demo 45 phút, và chạy 'git rebase main' trên 'hotfix/49-iter1-demo' để Git tự phát lại đúng riêng commit e6e0b05 lên tag v0.1.0-iter1.",
              "Delete the broken appointment files manually and push directly to main without using git revert, then copy-paste the entire server/ folder from main into 'hotfix/49-iter1-demo' so both branches run identical backend code.|||Xóa tay các tệp đặt lịch bị lỗi rồi push thẳng lên main không cần git revert, sau đó chép-dán nguyên thư mục server/ từ main sang 'hotfix/49-iter1-demo' để cả hai nhánh chạy giống hệt một bản mã backend."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lesson 6.2 compares shared-branch undo to an accounting ledger: never tear out a page (git reset --hard + force-push on main rewrites shared history, breaks all 4 teammates' local clones, and is blocked by protected main). Instead, 'git revert c8f1a20' creates a brand-new inverse commit that cleanly undoes the bug while keeping history intact (submitted via a quick branch + MR when main is protected; if undoing a merge commit from a GitLab MR, pass '-m 1': 'git revert -m 1 <merge-sha>' or use the Revert button on the MR). For bringing only one crash fix onto 'hotfix/49-iter1-demo' without dragging in unfinished Iteration 2 commits, 'git cherry-pick e6e0b05' applies the exact diff of that single commit as a new commit on the hotfix branch. Option B is dangerous on both counts: even '--force-with-lease' is strictly for private feature branches after rebase, never for rewriting shared main, and 'git merge main' into the hotfix branch pulls in all unfinished Iteration 2 commits.|||Bài 6.2 ví lịch sử nhánh chung như sổ kế toán: tuyệt đối không xé trang (git reset --hard + force-push trên main làm viết lại lịch sử, phá hỏng repo cục bộ của cả 4 đồng đội và sẽ bị nhánh main bảo vệ chặn). Thay vào đó, 'git revert c8f1a20' tạo một commit mới đảo ngược đúng thay đổi lỗi mà vẫn giữ nguyên lịch sử đối soát (mở nhánh phụ + MR nhanh khi main đã khóa; nếu hoàn tác một merge commit do MR GitLab tạo ra thì dùng 'git revert -m 1 <merge-sha>' hoặc nút Revert ngay trên MR). Để gắp riêng một bản vá crash sang 'hotfix/49-iter1-demo' mà không kéo theo các commit dở dang của Iteration 2, 'git cherry-pick e6e0b05' áp đúng phần diff của commit đó thành một commit mới trên nhánh hotfix. Phương án B sai cả hai vế: ngay cả '--force-with-lease' cũng chỉ dùng trên nhánh tính năng cá nhân sau rebase chứ không dùng để xóa lịch sử trên main chung, còn 'git merge main' vào nhánh hotfix sẽ kéo theo toàn bộ code Iteration 2 chưa hoàn thiện."
          },
          {
            "question": "You review Merge Request !12 on ClinicBook (Group G03) fixing QA Bug #47 (120-min cancellation cutoff BR-05 — also numbered BR-07 in Lesson 6.4) and spot two issues:\n1) The MR description only says 'fixed bug, merge fast please' with 'Closes #47' at the bottom, and another teammate already commented 'LGTM' after 10 seconds.\n2) Reading the diff reveals three things: missing ownership check (403 FORBIDDEN — IDOR), a leftover console.log(req.headers.authorization) leaking bearer tokens, and a slightly verbose variable name (appointmentListItems).\nHow should you respond as a professional reviewer per Lesson 6.3 and Lab 6.5?|||Bạn review Merge Request !12 trên ClinicBook (Nhóm G03) sửa Bug #47 do QA mở (mốc hủy lịch 120 phút BR-05 — đánh số BR-07 ở Bài 6.4) và phát hiện hai vấn đề:\n1) Mô tả MR chỉ vỏn vẹn 'sửa xong bug rồi, merge gấp hộ mình' kèm 'Closes #47' ở cuối, và một thành viên khác vừa bình luận 'LGTM' chỉ sau 10 giây.\n2) Đọc diff thấy ba điểm: thiếu kiểm quyền sở hữu (403 FORBIDDEN — lỗi IDOR), còn sót console.log(req.headers.authorization) làm lộ token, và một tên biến hơi dài (appointmentListItems).\nBạn nên xử lý thế nào cho đúng chuẩn reviewer chuyên nghiệp theo Bài 6.3 và Lab 6.5?",
            "options": [
              "Approve and merge right away since one teammate already commented 'LGTM', let 'Closes #47' auto-close the bug so the Issue Board looks tidy, and message Dev C privately on Zalo to patch the IDOR and console.log in the next iteration.|||Duyệt và merge ngay vì đã có một đồng đội bình luận 'LGTM', để 'Closes #47' tự đóng Bug cho bảng Issue trông gọn, rồi nhắn riêng Zalo dặn Dev C vá lỗi IDOR và xóa console.log ở iteration sau.",
              "Leave one harsh comment 'This code is insecure and messy, rewrite everything' without citing line numbers or fixes, block merging strictly because appointmentListItems is verbose, and keep 'Closes #47' so QA skips re-testing.|||Để lại một bình luận gắt 'Code này mất an toàn và rối quá, viết lại hết đi' không chỉ dòng hay gợi ý sửa, chặn merge chủ yếu vì biến appointmentListItems dài, và giữ nguyên 'Closes #47' để QA khỏi kiểm lại.",
              "Ask for the MR template (summary, test evidence) and swap 'Closes #47' to 'Related to #47' + 'status::ready-for-retest' for QA verification on main; post polite inline comments tagging IDOR & token log as [blocker] (with why + fix) and the name as [nit].|||Yêu cầu điền đủ mẫu MR (tóm tắt, bằng chứng test) và đổi 'Closes #47' sang 'Related to #47' + 'status::ready-for-retest' để QA kiểm lại trên main; nhận xét lịch sự tại dòng code gắn [blocker] cho IDOR & log token (kèm lý do + gợi ý) và [nit] cho tên biến.",
              "Close MR !12 immediately without feedback, push your own hotfix directly to protected main to save review time, and drop code review checklists for the rest of the iteration because ESLint already catches IDOR and business logic bugs.|||Đóng luôn MR !12 không cần góp ý, tự đẩy bản sửa thẳng lên nhánh main cho tiết kiệm thời gian, và bỏ checklist code review trong phần còn lại của iteration vì ESLint đã bắt luôn lỗi IDOR lẫn luật nghiệp vụ."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Lesson 6.3 and Lab 6.5 define disciplined code review: (1) Never rubber-stamp 'LGTM' or merge an empty MR. Require the MR template (what changed, how it was tested/evidence), and for a QA Bug use 'Related to #47' + label 'status::ready-for-retest' instead of 'Closes #47' — because 'Closes #47' auto-closes the bug on merge BEFORE QA re-tests on integrated main (reserve 'Closes #id' for Feature/Task issues). (2) Critique the code, not the person, and prioritize with explicit labels: IDOR (missing 403 ownership check) and console.log leaking Authorization tokens are clear [blocker] items (explain why + suggest the fix), whereas a verbose variable name is only a [nit]. Option A is the classic deadline trap: merging a known IDOR and token leak just because someone typed 'LGTM' ruins both security and CLO4 review quality.|||Bài 6.3 và Lab 6.5 chốt rất rõ kỷ luật code review: (1) Tuyệt đối không duyệt mù 'LGTM' hay merge một MR trống trơn. Cần yêu cầu điền đủ mẫu MR (thay đổi gì, cách test/bằng chứng), và với Bug do QA mở phải dùng 'Related to #47' + nhãn 'status::ready-for-retest' thay cho 'Closes #47' — vì 'Closes #47' sẽ tự đóng Bug ngay lúc merge TRƯỚC khi QA kiểm lại trên main (chỉ dùng 'Closes #id' cho Feature/Task). (2) Góp ý vào dòng mã chứ không công kích cá nhân, và phân mức độ bằng nhãn rõ ràng: lỗ hổng IDOR (thiếu kiểm quyền sở hữu 403) cùng console.log in lộ token Authorization là [blocker] bắt buộc sửa (kèm giải thích vì sao + gợi ý), còn tên biến dài chỉ là [nit]. Phương án A là bẫy sát hạn kinh điển: bỏ qua lỗi IDOR và lộ token chỉ vì có người gõ 'LGTM' vừa gây thủng bảo mật vừa mất điểm chất lượng quy trình CLO4."
          },
          {
            "question": "On CourtBook (Group G07)'s GitLab Free repository, the team audits its .gitlab-ci.yml and branch protection settings and discovers two problems:\n1) The file omits top-level 'workflow: rules' while mixing jobs with no 'rules:' block alongside jobs scoped to 'merge_request_event', so every MR triggers TWO duplicate pipelines (one branch pipeline and one MR pipeline); meanwhile a teammate added 'allow_failure: true' to the 'lint_and_review_bot' job — letting an MR with a hardcoded JWT_SECRET (exitCode=1) still show a green/warning pass and merge.\n2) The team enabled 'Allowed to merge: Maintainers' and 'All threads must be resolved', assuming Maintainers can no longer self-merge their own MRs and that unresolved [nit] threads will never block merging.\nWhich fix and understanding is COMPLETELY ACCURATE per Lesson 6.3 and Lab 6.5?|||Trên kho GitLab Free của CourtBook (Nhóm G07), nhóm rà lại tệp .gitlab-ci.yml và cài đặt bảo vệ nhánh rồi phát hiện hai rắc rối:\n1) Tệp không khai 'workflow: rules' ở cấp cao nhất nhưng lại trộn job không khai 'rules:' lẫn job chạy cho 'merge_request_event', nên mỗi MR kích hoạt NHÂN ĐÔI 2 pipeline (một branch pipeline và một MR pipeline); cùng lúc đó một thành viên thêm 'allow_failure: true' vào job 'lint_and_review_bot' — khiến MR chứa JWT_SECRET gán cứng (exitCode=1) vẫn vượt cổng và merge được.\n2) Nhóm bật 'Allowed to merge: Maintainers' cùng 'All threads must be resolved', rồi đinh ninh rằng Maintainer không thể tự merge MR của chính mình và các thread gắn nhãn [nit] chưa resolve sẽ không chặn merge.\nCách sửa và cách hiểu nào ĐÚNG TUYỆT ĐỐI theo Bài 6.3 và Lab 6.5?",
            "options": [
              "Delete .gitlab-ci.yml so GitLab stops running duplicate pipelines, keep 'allow_failure: true' on lint jobs so urgent MRs are never blocked, and rely on 'Allowed to merge: Maintainers' on GitLab Free to technically block the Team Lead from self-merging.|||Xóa hẳn .gitlab-ci.yml để GitLab hết chạy nhân đôi pipeline, giữ 'allow_failure: true' ở job lint để MR gấp không bị chặn, và dựa vào 'Allowed to merge: Maintainers' trên GitLab Free để khóa kỹ thuật không cho Trưởng nhóm tự merge.",
              "Add 'workflow: rules' for one pipeline per MR/default branch and remove 'allow_failure: true' with 'Pipelines must succeed' on; on GitLab Free, 'Allowed to merge: Maintainers' still allows Maintainer self-merge, while 'All threads must be resolved' blocks every open thread including [nit].|||Thêm 'workflow: rules' chạy đúng 1 pipeline cho MR/nhánh chính và bỏ 'allow_failure: true' kèm bật 'Pipelines must succeed'; trên GitLab Free, 'Allowed to merge: Maintainers' không chặn Maintainer tự merge, còn 'All threads must be resolved' chặn mọi thread mở kể cả [nit].",
              "Keep both branch and MR pipelines running for extra redundancy, append 'npm test || true' in the test stage so flaky assertions never stop merges, and remember that GitLab automatically exempts any discussion thread starting with [nit] or [question].|||Giữ chạy song song cả branch pipeline lẫn MR pipeline cho an toàn, thêm 'npm test || true' ở stage test để assertion đỏ không cản merge, và nhớ rằng GitLab tự động bỏ qua mọi thread thảo luận mở đầu bằng [nit] hoặc [question].",
              "Set 'GIT_DEPTH: 1' for 'review-bot.mjs' without 'workflow: rules', turn off 'Pipelines must succeed' because 'Allowed to merge: Maintainers' already forces two peer approvals on GitLab Free, and leave [nit] discussions unresolved after merging.|||Đặt 'GIT_DEPTH: 1' cho 'review-bot.mjs' mà không dùng 'workflow: rules', tắt 'Pipelines must succeed' vì 'Allowed to merge: Maintainers' vốn đã ép hai lượt duyệt đồng đội trên GitLab Free, và bỏ ngỏ các thread [nit] sau khi merge."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Lesson 6.3 and Lab 6.5 document every detail of GitLab CI and Free-tier protections: (1) Duplicate branch + MR pipelines happen when you omit top-level 'workflow: rules' while mixing jobs that run on branch pipelines (e.g., jobs with no 'rules:' block) alongside jobs triggered by $CI_PIPELINE_SOURCE == \"merge_request_event\" (by contrast, a file with no 'rules:' anywhere only runs branch pipelines). Adding top-level 'workflow: rules' (matching $CI_PIPELINE_SOURCE == \"merge_request_event\" or $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH) keeps one clean pipeline per MR/default branch and saves CI minutes. Setting 'allow_failure: true' turns a failing lint/review-bot job into a non-blocking warning even when 'Pipelines must succeed' is on — remove it (or set false) so exitCode=1 genuinely blocks the merge! (2) Know GitLab Free's exact rules: 'Allowed to merge: Maintainers' blocks Developers from merging, NOT a Maintainer from self-merging their own MR (so the Team Lead must still request a peer review), and 'All threads must be resolved' treats all discussions equally — even a [nit] or [question] thread blocks the Merge button until acknowledged and resolved. Option A and D fall into common GitLab Free misconceptions about approval locks and CI bypasses.|||Bài 6.3 và Lab 6.5 ghi rõ từng chi tiết của GitLab CI và giới hạn gói GitLab Free: (1) Chạy nhân đôi cả branch pipeline lẫn MR pipeline xảy ra khi tệp thiếu 'workflow: rules' ở cấp cao nhất trong lúc trộn job chạy trên nhánh (ví dụ job không khai 'rules:') với job kích hoạt theo $CI_PIPELINE_SOURCE == \"merge_request_event\" (ngược lại, tệp không khai 'rules:' ở đâu cả thì chỉ chạy branch pipeline). Thêm 'workflow: rules' ở cấp cao nhất (chỉ khớp $CI_PIPELINE_SOURCE == \"merge_request_event\" hoặc $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH) giúp mỗi MR/nhánh chính chỉ chạy đúng 1 pipeline, tránh tốn phút CI. Đặt 'allow_failure: true' biến lỗi đỏ của lint/review-bot thành cảnh báo không chặn dù đã bật 'Pipelines must succeed' — phải gỡ bỏ (hoặc đặt false) để exitCode=1 chặn merge thật sự! (2) Hiểu đúng cơ chế GitLab Free: 'Allowed to merge: Maintainers' chỉ chặn Developer tự merge chứ KHÔNG ngăn Maintainer tự merge MR của chính mình (nên Trưởng nhóm vẫn phải nhờ đồng đội review), còn 'All threads must be resolved' đối xử ngang nhau với mọi thảo luận — ngay cả thread [nit] hay [question] cũng khóa nút Merge tới khi được phản hồi và bấm resolve. Phương án A và D dính trọn những hiểu lầm kinh điển về gói GitLab Free và cách tắt chốt CI."
          },
          {
            "question": "While testing a payment webhook on a private feature branch 'feat/51-payment-webhook' (NOT opened as an MR and NOT merged into main yet), Dev D accidentally runs 'git add .' and pushes '.env' containing the real MongoDB Atlas URI and JWT_SECRET to GitLab. Three minutes later Dev D notices and proposes: 'Since this branch is not merged into main, running git rm .env, committing chore: remove .env, and pushing fixes it 100% safely.'\nWhat is the RIGHT security verdict and first response per Lesson 6.2, Lesson 6.3, and Lab 6.5?|||Khi đang thử webhook thanh toán trên nhánh tính năng 'feat/51-payment-webhook' (CHƯA mở MR và CHƯA merge vào main), Dev D lỡ chạy 'git add .' rồi push tệp '.env' chứa chuỗi kết nối MongoDB Atlas thật và JWT_SECRET thật lên GitLab. Ba phút sau Dev D phát hiện ra và nói: 'Nhánh này chưa merge vào main nên chỉ cần chạy git rm .env, commit chore: remove .env rồi push lên là an toàn 100%.'\nNhận định bảo mật và hành động ĐẦU TIÊN nào ĐÚNG theo Bài 6.2, Bài 6.3 và Lab 6.5?",
            "options": [
              "Treat any pushed secret as ALREADY COMPROMISED even on an unmerged branch (git rm leaves old commits intact): revoke and rotate MongoDB password & JWT_SECRET FIRST, verify .env is in .gitignore (keep dummy .env.example), then scrub history / delete the branch.|||Coi mọi bí mật đã push lên remote là ĐÃ BỊ LỘ kể cả trên nhánh chưa merge (git rm vẫn để lại commit cũ): lập tức thu hồi và đổi mật khẩu MongoDB & JWT_SECRET TRƯỚC TIÊN, kiểm .env trong .gitignore (chỉ giữ .env.example giả), rồi mới dọn lịch sử / xóa nhánh.",
              "Dev D's plan is completely safe whenever the GitLab project is set to Private and the branch has not merged into main: running 'git rm .env' followed by adding '.env' to '.gitignore' automatically erases the leaked file from every previous Git commit.|||Cách của Dev D hoàn toàn an toàn miễn kho GitLab để chế độ Private và nhánh đó chưa merge vào main: chạy 'git rm .env' rồi thêm '.env' vào '.gitignore' sẽ tự động xóa sạch tệp bị lộ khỏi toàn bộ các commit trước đó trên GitLab.",
              "Run 'git revert' on the commit that added '.env' and keep using the exact same MongoDB Atlas URI and JWT_SECRET, because creating a revert commit permanently scrubs leaked credentials out of GitLab's server storage and commit history.|||Chạy 'git revert' lên commit vừa thêm '.env' rồi tiếp tục dùng nguyên chuỗi MongoDB Atlas và JWT_SECRET cũ, vì tạo một commit revert sẽ xóa vĩnh viễn thông tin đăng nhập bị lộ khỏi máy chủ lưu trữ và lịch sử commit GitLab.",
              "Disable GitLab CI's review-bot temporarily so the pipeline turns green again, rename '.env' to 'config.secret.txt' so '.gitignore' stays untouched, and postpone rotating the MongoDB Atlas password until Final Presentation week.|||Tạm tắt review-bot trên GitLab CI để pipeline xanh trở lại, đổi tên '.env' sang 'config.secret.txt' khỏi cần chỉnh '.gitignore', và dời việc xoay vòng mật khẩu MongoDB Atlas sang tận tuần thuyết trình cuối kỳ."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lessons 6.2, 6.3, and Lab 6.5 stress one ironclad security rule (aligned with 12-Factor App Config): once a credential is pushed to ANY remote branch — merged or unmerged — assume it is compromised. Neither 'git rm .env' nor 'git revert' deletes the old commit blob from Git history or GitLab logs, and adding '.env' to '.gitignore' does not untrack or erase past commits. Your FIRST action must always be to revoke and rotate the leaked MongoDB Atlas password and JWT_SECRET immediately, verify '.env' is ignored while keeping dummy placeholders in '.env.example', and then clean history / remove the leaked branch. Option B and C are dangerous myths that leave active credentials sitting inside git log forever.|||Bài 6.2, Bài 6.3 và Lab 6.5 nhấn mạnh một nguyên tắc bảo mật bất di bất dịch (khớp chuẩn 12-Factor App Config): một khi bí mật đã bị push lên BẤT KỲ nhánh remote nào — dù chưa merge vào main — phải coi như đã lộ. Cả 'git rm .env' lẫn 'git revert' đều KHÔNG xóa đối tượng tệp ở commit cũ khỏi lịch sử Git hay log GitLab, và thêm '.env' vào '.gitignore' cũng không xóa quá khứ. Bước ĐẦU TIÊN luôn phải là thu hồi và đổi mới (revoke & rotate) ngay mật khẩu MongoDB Atlas và JWT_SECRET, kiểm tra '.env' đã nằm trong '.gitignore' (chỉ để giá trị giả ở '.env.example'), sau đó mới dọn lịch sử / xóa nhánh bị lộ. Phương án B và C là hai ngộ nhận cực kỳ nguy hiểm khiến mật khẩu thật còn sống nguyên mãi mãi trong git log."
          },
          {
            "question": "On Day 7 of a 10-day Iteration 2 for ClinicBook (Group G03, 28 SP committed), the Burndown chart has been flat for 4 days:\n1) In stand-up, Dev C keeps saying 'I am 90% done' while silently stuck on 120-min cancel cutoff BR-05 validation (numbered BR-07 in Lesson 6.4) with no MR open, and Dev A proposes counting Issue #29 (4 SP, running only on Dev A's laptop, unmerged) toward Velocity so the Burndown looks healthy.\n2) With the 45-minute On-going Assessment review approaching, a teammate wants to merge a brand-new feature into main at 1 AM right before class to boost LOC.\nWhich iteration-management response is RIGHT per Lesson 6.4 and Lab 6.5?|||Ngày 7 của Iteration 2 kéo dài 10 ngày trên ClinicBook (Nhóm G03, cam kết 28 SP), biểu đồ Burndown đi ngang suốt 4 ngày liên tiếp:\n1) Trong họp đứng, Dev C liên tục báo 'em xong 90% rồi' dù đang bí ở phần validate mốc hủy lịch 120 phút BR-05 (đánh số BR-07 ở Bài 6.4) và chưa mở MR, còn Dev A đề xuất tính luôn 4 SP của Issue #29 (chỉ mới chạy trên máy cá nhân, chưa merge) vào Velocity để biểu đồ trông đẹp.\n2) Trước buổi chấm On-going Assessment 45 phút, một thành viên muốn merge thêm một tính năng hoàn toàn mới lên main lúc 1 giờ sáng ngay trước giờ học để tăng LOC.\nCách vận hành iteration nào ĐÚNG theo Bài 6.4 và Lab 6.5?",
            "options": [
              "Count Issue #29's 4 SP into Velocity now since it runs on Dev A's laptop, let Dev C keep debugging BR-05 alone until Day 10 to prove independence, and merge the 1 AM feature straight into main right before the 45-minute live review.|||Tính ngay 4 SP của Issue #29 vào Velocity vì đã chạy trên máy Dev A, để Dev C tự gỡ lỗi BR-05 một mình tới Ngày 10 cho rèn tính tự lập, và merge thẳng tính năng lúc 1 giờ sáng lên main ngay trước buổi chấm 45 phút.",
              "Open 15 quick GitLab Issues on Day 9 and close them all in five minutes to pull the Burndown line down cleanly, keep blockers private during stand-up to protect morale, and let the Team Lead present all 45 minutes alone.|||Mở gấp 15 GitLab Issue mới vào Ngày 9 rồi đóng sạch trong 5 phút để kéo đường Burndown xuống đẹp mắt, giấu điểm kẹt trong họp đứng cho đỡ tụt tinh thần, và để một mình Trưởng nhóm thuyết trình trọn 45 phút.",
              "Move Issue #29 to Done without an MR as long as Dev A drops a working screenshot into Messenger, skip the Retrospective meeting to buy extra coding hours, and remove the Burndown chart from the Tasks/Issues Log before review.|||Kéo Issue #29 sang cột Done không cần MR miễn Dev A gửi ảnh chụp chạy được lên Messenger, bỏ qua buổi họp Retro để thêm giờ code, và xóa biểu đồ Burndown khỏi Nhật ký Task/Issue trước giờ chấm On-going.",
              "Stop Watermelon Status: count SP in Burndown/Velocity ONLY at Definition of Done (reviewed MR, green CI, merged to main); surface Dev C's BR-05 blocker in stand-up (CQ3.1 / Hourensou) for immediate pairing; and freeze main at T-24h (hotfixes only) with rehearsed 45-minute roles and backup video.|||Chặn Trạng thái Dưa Hấu: chỉ tính SP vào Burndown/Velocity khi đạt Definition of Done (MR đã review, CI xanh, merge vào main); báo thẳng điểm kẹt BR-05 khi họp đứng (CQ3.1 / Hourensou) để gỡ ngay; và đóng băng main từ T-24h (chỉ nhận hotfix) kèm phân vai 45 phút và video dự phòng."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Lesson 6.4 and Lab 6.5 warn explicitly against 'Watermelon Status' (green outside, red inside): unmerged local code earns 0 SP in Burndown and Velocity until it satisfies Definition of Done (reviewed MR, passing tests/CI, merged into main). Equally vital, CQ3.1 ('What was done, what is in progress, what is blocking?') and OJT's Hourensou discipline exist specifically to surface blockers like Dev C's BR-05 (Lesson 6.4: BR-07) issue on Day 7 rather than hiding behind '90% done'. Finally, freezing main 24 hours before the 45-minute team review (allowing only critical hotfixes, rehearsing each member's vertical-slice demo, and keeping a backup machine/video) prevents last-minute 1 AM merges from crashing the live defense. Option A is the most tempting trap when deadlines loom — and a common cause of broken live demos.|||Bài 6.4 và Lab 6.5 cảnh báo rất mạnh về 'Trạng thái Dưa Hấu' (ngoài xanh trong đỏ): code chạy cục bộ chưa merge được tính đúng 0 SP trên Burndown và Velocity cho tới khi đạt đủ Definition of Done (MR đã review, test/CI xanh, đã merge vào main). Song song, câu hỏi CQ3.1 ('Tuần trước xong gì, đang dở gì, vướng gì?') và nguyên tắc Hourensou khi đi OJT sinh ra chính để bóc ngay điểm kẹt như lỗi BR-05 (Bài 6.4 đánh số BR-07) của Dev C ở Ngày 7 thay vì núp sau câu 'xong 90%'. Cuối cùng, đóng băng main trước giờ chấm T-24h (chỉ nhận hotfix khẩn, tập duyệt kịch bản phân vai 45 phút/nhóm và thủ sẵn máy/video dự phòng) ngăn cú merge 1 giờ sáng làm sập demo trước mặt giảng viên. Phương án A là cám dỗ lớn nhất khi cận hạn — và là một nguyên nhân dễ làm hỏng demo trong buổi chấm On-going."
          },
          {
            "question": "Before On-going Assessment 3 on CourtBook (Group G07), the Team Lead runs the 'git log --numstat' audit script (excluding package-lock.json and vendor/) and checks GitLab:\n- Dev D shows 3 squash commits on main, all merged on the same day so activeDays = 1, yet merged 3 well-reviewed feature MRs developed across the week, has Code +Lines = 95 with boundary tests, and owns 2 complete vertical-slice screens.\n- Dev E shows Raw +Lines = 244 but Code +Lines = 1 (dumping package-lock.json and vendor/ at 23:50 on the final night), missed 2 weeks of check-ins, and closed zero Issues/MRs.\nA teammate says: 'Use Code +Lines as FPTU's rated LOC (180 target), penalize Dev D for 1 active day, and quietly carry Dev E until Week 9.'\nWhich verdict and escalation plan is COMPLETELY ACCURATE per Lesson 6.4 and Lab 6.5?|||Trước buổi chấm On-going Assessment 3 của CourtBook (Nhóm G07), Trưởng nhóm chạy script kiểm toán 'git log --numstat' (lọc bỏ package-lock.json và vendor/) và đối chiếu GitLab:\n- Dev D hiện 3 commit squash trên main, cả 3 MR được merge cùng một ngày nên activeDays = 1; thực tế Dev D đã merge 3 MR tính năng làm rải rác trong tuần và được review tốt, có Code +Lines = 95 kèm test biên, và phụ trách trọn 2 màn lát cắt dọc.\n- Dev E hiện Raw +Lines = 244 nhưng Code +Lines = 1 (đổ package-lock.json và vendor/ lúc 23h50 đêm cuối), im lặng 2 tuần liền và không hoàn thành Issue/MR nào.\nMột bạn đề xuất: 'Lấy luôn bảng Code +Lines này làm LOC quy đổi của trường (mục tiêu 180 LOC), trừ điểm Dev D vì chỉ có 1 ngày commit, còn Dev E thì nhóm im lặng gánh hộ tới tuần 9.'\nNhận định và phương án xử lý nào ĐÚNG HOÀN TOÀN theo Bài 6.4 và Lab 6.5?",
            "options": [
              "Rank teammates strictly by Raw +Lines so Dev E outscores Dev D, treat 'git log --numstat' output as FPTU's official rated LOC formula, and carry Dev E silently until Final Presentation week so the group avoids uncomfortable conflict.|||Xếp hạng thành viên thuần theo Raw +Lines để Dev E cao điểm hơn Dev D, coi output 'git log --numstat' là công thức quy đổi LOC chính thức của FPTU, và im lặng gánh hộ Dev E tới tận tuần thuyết trình cuối để tránh mâu thuẫn.",
              "Have Dev A commit Dev E's unfinished screens using 'git -c user.name=\"Dev E\"' so GitLab shows balanced commits across all 5 members, and penalize Dev D because showing only 1 active day on main proves last-minute cheating.|||Nhờ Dev A commit hộ các màn dở của Dev E bằng 'git -c user.name=\"Dev E\"' cho biểu đồ GitLab cân bằng cả 5 người, và phạt Dev D vì chỉ hiện 1 ngày hoạt động trên main chắc chắn là bằng chứng làm dồn phút chót.",
              "Git line counts are only an early audit signal — NOT FPTU's rated LOC (evaluated by screen complexity/quality, 180/720); check Dev D's MR history since Squash-merge collapses days; and handle Dev E via 4-step evidence escalation (1-on-1 -> written deadline -> Git/Issue/MoM log -> inform lecturer early).|||Số dòng Git chỉ là tín hiệu sớm — KHÔNG phải LOC quy đổi FPTU (chấm theo độ phức tạp/chất lượng, 180/720); đối chiếu lịch sử MR của Dev D vì Squash-merge nén ngày; và xử lý Dev E theo thang 4 bước bằng chứng (hỏi 1-1 -> cam kết bằng chữ -> log Git/Issue/MoM -> báo giảng viên sớm).",
              "Remove Dev E from the GitLab repository immediately without compiling Meeting Minutes or emailing the lecturer, force-delete Dev D's squash commits to restore daily timestamps, and quietly split Dev E's Issues without updating the Tasks/Issues Log.|||Xóa ngay Dev E khỏi kho GitLab mà không lập Biên bản họp hay gửi email giảng viên, xóa ép các commit squash của Dev D để khôi phục mốc ngày từng commit, và chia ngầm các Issue của Dev E mà không sửa Nhật ký Task/Issue."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Lesson 6.4 and Lab 6.5 connect metrics, Git mechanics, and team fairness directly to FLM rules: (1) Raw or filtered Git lines from 'git log --numstat' are ONLY an early collaboration audit signal — never FPTU's official rated LOC (which lecturers grade on screen/feature complexity and quality, targeting 180 LOC per On-going and 720 LOC at Final; check your lecturer's rubric). (2) Never accuse Dev D from 'activeDays = 1' alone: each squash-merged MR creates one commit stamped with its merge date, so when 3 MRs worked on across the week are all merged on the same day, main shows 3 squash commits with activeDays = 1 — always cross-check GitLab MR timestamps and review discussions. (3) Never forge author identity (Option B violates FLM's zero-cheating requirement) and never carry a ghost teammate silently until Week 9; follow the 4-step escalation (1-on-1 check-in -> written short commitment -> compile objective Git/Issue/Meeting Minutes evidence -> notify the lecturer early via @fpt.edu.vn email). Option D is a tempting overreaction: removing a teammate unilaterally without lecturer involvement and objective evidence creates administrative trouble at review time.|||Bài 6.4 và Lab 6.5 nối chặt số liệu, cơ chế Git và sự công bằng nhóm với đúng quy định FLM: (1) Số dòng Git thô hay đã lọc nhiễu từ 'git log --numstat' CHỈ là tín hiệu kiểm toán tham gia sớm — tuyệt đối không phải LOC quy đổi chính thức của FPTU (giảng viên chấm theo độ phức tạp và chất lượng màn/chức năng, mục tiêu 180 LOC mỗi On-going và 720 LOC ở Final; cần hỏi rõ tiêu chí giảng viên lớp). (2) Đừng vội quy chụp Dev D chỉ qua 'activeDays = 1': mỗi MR squash tạo một commit mang ngày merge, nên khi 3 MR làm rải rác trong tuần cùng được merge trong một ngày thì trên main vẫn hiện 3 commit squash với activeDays = 1 — luôn đối chiếu mốc thời gian MR và các luồng review trên GitLab. (3) Không bao giờ giả mạo tác giả commit (Phương án B vi phạm điều kiện không gian lận của FLM) và không im lặng gánh đồng đội tới tận tuần 9; hãy đi đúng thang leo thang 4 bước (hỏi thăm 1-1 -> chốt cam kết hạn ngắn bằng chữ -> tổng hợp bằng chứng khách quan từ Git/Issue/Biên bản họp -> báo giảng viên sớm qua email @fpt.edu.vn). Phương án D là phản ứng quá đà dễ gặp: tự ý kích thành viên khỏi GitLab không báo giảng viên và không có biên bản đối soát sẽ làm nhóm gặp rắc rối khi chấm."
          }
        ]
      },
    },
  ],
};
